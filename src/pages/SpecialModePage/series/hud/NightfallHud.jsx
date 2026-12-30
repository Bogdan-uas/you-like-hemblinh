import { useEffect, useRef, useState } from "react";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import IntroHome from "../../worldMap/IntroHome.jsx";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Nightfall.module.css";
import { FitText } from "./FitText.jsx";
import pcss from "../../progress/Progress.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import base from "../../SpecialModePage.module.css";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { PemCircle } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
import { HudTrophy } from "./HudTrophies.jsx";
import { buildPemSetChips, getPemPenaltyWindow, isFreshPemSeries, isPemExtendedRoundNow, otPreviewRound, otPreviewState, pemTextOn, useOtMorphPreview } from "./pemHud.js";
import { DuelSign } from "./DuelSign.jsx";
import { CUE_DELAY_MS, ER_TO_WIN, ROUND_LAND_MS, erStateOf, liveTagOf, nextSetView, roundTotalOf, rowTagOf, seededDots, useCueFlow, useLaggedScore, useMorphTag, useRoundWon, winnerSideOf } from "./hudFlow.js";
import { trShort } from "../../../../i18n/translate.js";

const STREAK_MIN = 5;
const MORPH_MS = 480;
const INTRO_MS = 4200;
const EASE = [0.22, 1, 0.36, 1];
const ARC_END = 50;
const ARC_CTRL = 2;
const GEO = {
    full: { w: 920, x0: 175, x1: 745, score: 84 },
    compact: { w: 600, x0: 128, x1: 472, score: 60 },
};
const arcPathOf = ({ x0, x1 }) => `M${x0} ${ARC_END} Q${(x0 + x1) / 2} ${ARC_CTRL} ${x1} ${ARC_END}`;
const arcAt = (t, { x0, x1 }) => {
    const p = Math.max(0, Math.min(1, t));
    return { x: x0 + (x1 - x0) * p, y: ARC_END * (1 - p) * (1 - p) + 2 * (1 - p) * p * ARC_CTRL + ARC_END * p * p };
};

const STAR = "M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z";
const BURST = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2 + 0.2;
    const reach = 1 + (i % 3) * 0.3;
    return { x: Math.cos(angle) * 150 * reach, y: Math.sin(angle) * 62 * reach, s: 0.6 + (i % 4) * 0.22, d: (i % 4) * 0.05 };
});
const INTRO_STARS = seededDots(70);
const INTRO_LINKS = INTRO_STARS.slice(0, 14).map((star, i) => {
    let best = null;
    INTRO_STARS.forEach((other, j) => {
        if (j === i) return;
        const d = Math.hypot((other.x - star.x) * 1.6, (other.y - star.y) * 0.62);
        if (!best || d < best.d) best = { j, d };
    });
    return [i, best.j];
}).filter(([a, b], i, all) => all.findIndex(([c, d]) => (c === b && d === a) || (c === a && d === b)) === i);

const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": pemTextOn(team?.color),
});

export const NightfallMark = ({ className = "" }) => (
    <svg className={`${css.mark} ${className}`} viewBox="-16 -16 32 32" aria-hidden="true">
        <path d="M6 -13 A13 13 0 1 0 13 6 A10 10 0 1 1 6 -13 Z" />
        <path d={STAR} transform="translate(7 -6) scale(0.45)" className={css.mark_star} />
    </svg>
);

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        <AnimatePresence initial={false}>
            {result ? (
                <motion.span key={result} className={css.pen_mark} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, delay: 0.1, ease: [0.3, 1.5, 0.5, 1] }}>
                    {result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </motion.span>
            ) : null}
        </AnimatePresence>
    </span>
);

const Lights = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => (
    <span className={`${css.lights} ${side === "right" ? css.lights_right : ""}`} style={{ opacity, ...teamVars(team) }}>
        {kind === "pens"
            ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
            : Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.light}>
                    <span className={`${css.light_on} ${i < lit ? css.light_lit : ""}`} />
                </span>
            ))}
    </span>
);

const Constellation = ({ total, lit, side }) => {
    const count = Math.max(1, total);
    const gap = 17;
    const width = (count - 1) * gap + 14;
    return (
        <svg className={`${css.const} ${side === "right" ? css.const_right : ""}`} viewBox={`-7 -8 ${width} 16`} style={{ width }} aria-hidden="true">
            {Array.from({ length: count - 1 }, (_, i) => (
                <line key={i} x1={i * gap + 5} x2={(i + 1) * gap - 5} y1="0" y2="0" className={`${css.const_line} ${i + 1 < lit ? css.const_line_lit : ""}`} />
            ))}
            {Array.from({ length: count }, (_, i) => (
                <g key={i} transform={`translate(${i * gap} 0)`}>
                    <path d={STAR} transform="scale(0.62)" className={css.const_star} />
                    <path d={STAR} className={`${css.const_star_lit} ${i < lit ? css.const_star_on : ""}`} />
                </g>
            ))}
        </svg>
    );
};

const Ground = ({ side, team, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, cheat = false, lights = null }) => {
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, setsTotal);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.ground} ${side === "right" ? css.ground_right : ""} ${finale ? css[`ground_${finale}`] : ""}`} style={teamVars(team)}>
            <AnimatePresence>
                {onStreak ? (
                    <motion.span key="glow" className={css.ground_glow} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }} transition={{ duration: 0.5 }} />
                ) : null}
            </AnimatePresence>
            {finale === "won" ? <motion.span className={css.ground_win} aria-hidden="true" initial={celebrate ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.2 }} /> : null}
            <span className={css.avatar}>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="nightfall" />
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.ground_text}>
                <span className={css.name_row}>
                    {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                    <span className={css.name}>
                        <Fit>{team?.name}</Fit>
                    </span>
                    <Constellation total={setsTotal} lit={lit} side={side} />
                    <AnimatePresence>
                        {onStreak ? (
                            <motion.span key="streak" className={css.streak} title={`${streak} rounds in a row`} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }} transition={{ duration: 0.4, ease: [0.3, 1.4, 0.5, 1] }}>
                                <svg viewBox="-11 -11 22 22" className={css.streak_star} aria-hidden="true">
                                    <path d={STAR} />
                                </svg>
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.span key={streak} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                                        {streak}
                                    </motion.span>
                                </AnimatePresence>
                            </motion.span>
                        ) : null}
                    </AnimatePresence>
                </span>
                {lights}
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Score = ({ side, value, lead, animated = true, finale = null, team, lag = 0, instant = false }) => {
    const shown = useLaggedScore(value, lag);
    return (
        <span className={`${css.score_box} ${side === "right" ? css.score_right : ""} ${lead ? css.score_lead : ""} ${finale ? css[`score_${finale}`] : ""}`} style={teamVars(team)}>
            {animated ? (
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                        key={shown}
                        className={css.score}
                        initial={{ y: instant ? "0%" : "60%", opacity: instant ? 1 : 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-40%", opacity: 0, transition: { duration: instant ? 0 : 0.14 } }}
                        transition={{ duration: 0.36, ease: EASE }}
                    >
                        {shown}
                    </motion.span>
                </AnimatePresence>
            ) : (
                <span className={css.score}>{shown}</span>
            )}
        </span>
    );
};

const Moon = ({ centre, animated, instant, at }) => {
    const gg = centre.mode === "gg";
    return (
        <span
            className={`${css.moon} ${animated && !instant ? css.moon_glide : ""} ${css[`moon_${centre.mode}`] ?? ""}`}
            style={{ ...(gg ? teamVars(centre.team) : null), transform: `translate(${at.x - 22}px, ${at.y - 22}px)` }}
        >
            <span className={css.moon_halo} aria-hidden="true" />
            <span className={css.moon_face} aria-hidden="true" />
            {gg ? <motion.span className={css.moon_disc} aria-hidden="true" initial={centre.celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.55, delay: 0.3, ease: EASE }} /> : null}
            <span className={css.moon_text}>
                {animated ? (
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={`${centre.mode}-${centre.value}`} className={css.moon_value} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2, transition: { duration: 0.15 } }} transition={{ duration: 0.28, ease: EASE }}>
                            {centre.value}
                        </motion.span>
                    </AnimatePresence>
                ) : (
                    <span className={css.moon_value}>{centre.value}</span>
                )}
                {centre.label ? <span className={css.moon_label}>{centre.label}</span> : null}
            </span>
        </span>
    );
};

const ArcDots = ({ path, className }) => (
    <>
        <path d={path} pathLength="28" strokeDasharray="0 1" className={className} strokeWidth="3" />
        <path d={path} pathLength="28" strokeDasharray="0 7" className={className} strokeWidth="5" />
    </>
);

const Sky = ({ centre, animated, instant, geo }) => {
    const share = centre.share ?? 0.5;
    const at = arcAt(share, geo);
    const litX = centre.mode === "round" ? at.x : centre.mode === "gg" || centre.mode === "board" ? geo.w : 0;
    const path = arcPathOf(geo);
    const glide = animated && !instant ? css.arc_glide : "";
    return (
        <span className={css.sky_clip}>
            <svg className={css.arc} style={{ width: geo.w }} viewBox={`0 0 ${geo.w} 74`} aria-hidden="true">
                <ArcDots path={path} className={css.arc_dot} />
            </svg>
            <span className={`${css.arc_lit} ${glide}`} style={{ width: geo.w, transform: `translateX(${litX - geo.w}px)` }} aria-hidden="true">
                <svg className={`${css.arc} ${glide}`} style={{ width: geo.w, transform: `translateX(${geo.w - litX}px)` }} viewBox={`0 0 ${geo.w} 74`}>
                    <ArcDots path={path} className={css.arc_dot_lit} />
                </svg>
            </span>
            <Moon centre={centre} animated={animated} instant={instant} at={at} />
        </span>
    );
};

const ShootingStar = ({ side }) => {
    const from = { x: 460, y: 6 };
    const to = { x: side === "left" ? GEO.full.score : GEO.full.w - GEO.full.score, y: 40 };
    const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
    return (
        <>
            <span className={css.shoot} style={{ "--from": `translate(${from.x}px, ${from.y}px)`, "--to": `translate(${to.x}px, ${to.y}px)`, animationDuration: `${ROUND_LAND_MS}ms` }} aria-hidden="true">
                <span className={css.shoot_tail} style={{ transform: `rotate(${angle}deg)` }} />
                <span className={css.shoot_head} />
            </span>
            <span className={css.land} style={{ left: to.x, top: to.y }} aria-hidden="true">
                <span className={css.land_glow} style={{ animationDelay: `${ROUND_LAND_MS - 30}ms` }} />
                <span className={css.land_ring} style={{ animationDelay: `${ROUND_LAND_MS - 30}ms` }} />
            </span>
        </>
    );
};

const Starburst = ({ team }) => (
    <span className={css.burst} style={teamVars(team)} aria-hidden="true">
        <motion.span className={css.burst_flash} initial={{ opacity: 0.9, scale: 0.4 }} animate={{ opacity: 0, scale: 1.8 }} transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }} />
        <svg className={css.burst_svg} viewBox="-200 -100 400 200">
            {BURST.map((star, i) => (
                <motion.g key={i} initial={{ x: 0, y: 0, scale: star.s * 1.4, opacity: 1, rotate: 0 }} animate={{ x: star.x, y: star.y, scale: star.s * 0.4, opacity: 0, rotate: 140 }} transition={{ duration: 1.1, delay: 0.34 + star.d, ease: [0.15, 0.8, 0.3, 1] }}>
                    <path d={STAR} className={css.burst_star} />
                </motion.g>
            ))}
        </svg>
    </span>
);

const TagBody = ({ tag }) => (
    <>
        {tag.tone === "shoot" && tag.side === "left" ? <span className={css.tag_arrow}>◂</span> : <span className={css.tag_star} aria-hidden="true" />}
        <span className={css.tag_text}>
            <Fit>{tag.text}</Fit>
        </span>
        {tag.tone === "shoot" && tag.side === "right" ? <span className={css.tag_arrow}>▸</span> : <span className={css.tag_star} aria-hidden="true" />}
    </>
);

const Tag = ({ tag, morphKey = null, link = null, animated = true }) => (
    <span className={css.tag_slot}>
        {animated ? (
            <AnimatePresence initial={false} custom={morphKey === tag.key}>
                <motion.span
                    key={tag.key}
                    className={`${css.tag} ${css[`tag_${tag.tone}`] ?? ""}`}
                    style={tag.team ? teamVars(tag.team) : undefined}
                    variants={{
                        hidden: { opacity: 0, scale: 0.92 },
                        shown: { opacity: 1, scale: 1, transition: { duration: 0.34, delay: tag.delay ?? 0, ease: EASE } },
                        gone: (instant) => (instant ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 1.06, transition: { duration: 0.2, ease: "easeIn" } }),
                    }}
                    initial={morphKey === tag.key ? false : "hidden"}
                    animate="shown"
                    exit="gone"
                >
                    <TagBody tag={tag} />
                </motion.span>
            </AnimatePresence>
        ) : (
            <span className={`${css.tag} ${css[`tag_${tag.tone}`] ?? ""}`} style={tag.team ? teamVars(tag.team) : undefined}>
                <TagBody tag={tag} />
            </span>
        )}
        {link}
    </span>
);

export const NightfallBand = ({ left, right, centre, alert = false, ot = false, extended = false, roundWon = null, tag = null, morphKey = null, link = null, compact = false, covered = false, lag = 0, children = null }) => {
    const geo = compact ? GEO.compact : GEO.full;
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const gg = centre.mode === "gg";
    const animated = left.animated !== false;
    const winSide = gg ? (left.finale === "won" ? "left" : right.finale === "won" ? "right" : null) : null;
    return (
        <div className={`${css.band} ${gg ? css.band_gg : ""} ${extended ? css.band_extended : ""} ${compact ? css.band_compact : ""}`}>
            <span className={css.sky} aria-hidden="true" />
            <span className={`${css.dawn} ${ot ? css.dawn_on : ""}`} aria-hidden="true" />
            {gg ? (
                <motion.span
                    className={`${css.flood} ${winSide === "right" ? css.flood_right : ""}`}
                    style={teamVars(centre.team)}
                    aria-hidden="true"
                    initial={centre.celebrate ? { opacity: 0, scaleX: 0.2 } : false}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 1, ease: EASE }}
                />
            ) : null}
            <span className={`${css.aurora} ${alert ? css.aurora_on : ""}`} aria-hidden="true">
                <span className={css.aurora_veil} />
            </span>
            <Sky centre={centre} animated={animated} instant={covered} geo={geo} />
            <span className={css.horizon} aria-hidden="true">
                <span className={css.horizon_glow} />
            </span>
            <Score side="left" value={left.score} lead={leftScore >= rightScore} animated={animated} finale={left.finale} team={left.team} lag={lag} instant={covered} />
            <Score side="right" value={right.score} lead={rightScore >= leftScore} animated={animated} finale={right.finale} team={right.team} lag={lag} instant={covered} />
            <Ground side="left" {...left} />
            <Ground side="right" {...right} />
            {tag ? <Tag tag={tag} morphKey={morphKey} link={link} animated={animated} /> : null}
            {roundWon ? <ShootingStar key={roundWon.key} side={roundWon.side} /> : null}
            {gg && centre.celebrate !== false ? <Starburst team={centre.team} /> : null}
            {children}
        </div>
    );
};

const Panel = ({ cue: shown }) => {
    return (
        <AnimatePresence>
            {shown ? (
                <motion.div
                    key={shown.key}
                    className={`${css.panel} ${css[`panel_${shown.kind}`] ?? ""}`}
                    style={shown.team ? teamVars(shown.team) : undefined}
                    aria-hidden="true"
                    initial={{ opacity: 0, scaleY: 0.2 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0.6, transition: { duration: 0.26, ease: "easeIn" } }}
                    transition={{ duration: 0.5, ease: EASE }}
                >
                    <span className={css.panel_stars} />
                    <motion.span className={css.panel_head} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.25, ease: EASE }}>
                        {shown.team ? <PemCircle team={shown.team} className={css.panel_circle} /> : <NightfallMark className={css.panel_mark} />}
                        <span className={css.panel_head_text}>
                            <Fit>{shown.head}</Fit>
                        </span>
                    </motion.span>
                    <span className={css.panel_blocks}>
                        {shown.blocks.map((block, i) => (
                            <motion.span key={i} className={css.panel_block} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.36 + i * 0.1, ease: EASE }}>
                                <span className={css.panel_label}>{block.label}</span>
                                <span className={css.panel_value}>
                                    <Fit>{block.value}</Fit>
                                </span>
                            </motion.span>
                        ))}
                    </span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

const liveCentre = ({ s, displayedRound, penaltyAttempt, suddenDeath, winnerTeam, celebrate, setsToWin }) => {
    if (s.banner) {
        if (s.banner.tie) return { mode: "draw", value: "=", label: "Draw", share: 0.5 };
        return { mode: "gg", value: "GG", label: setsToWin > 1 ? `${Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0)}-${Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0)}` : `${s.roundWins}-${s.roundLosses}`, team: winnerTeam, celebrate, share: 0.5 };
    }
    if (s.tiebreakerPhase === "penalties") return { mode: suddenDeath ? "sudden" : "pens", value: penaltyAttempt, label: suddenDeath ? "Sudden" : "Pen", share: 0.5 };
    if (s.tiebreakerPhase === "extended") return { mode: "er", value: "ER", label: "Tiebreak", share: 0.5 };
    const total = roundTotalOf(s);
    const round = Number(displayedRound) || 0;
    return { mode: "round", value: displayedRound, label: "Round", share: Math.max(0, round - 1) / Math.max(1, total - 1) };
};

export const NightfallSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live });
    return (
        <div ref={rowRef} className={`${css.hud} ${css.sets_wrap} ${live && chips.length ? css.sets_live : ""}`}>
            <div className={`${css.sets} ${extra ? pcss.hud_anchor : ""}`}>
                {extra}
                <span data-chip className={`${css.set} ${css.set_bo}`}>
                    <span className={css.set_label}>Best of</span>
                    <span className={css.set_value}>{bestOf}</span>
                </span>
                {chips.map((chip, i) => {
                    const Tag = onSelect ? "button" : "span";
                    const selected = selectedIndex === i;
                    return (
                        <Tag
                            key={chip.set}
                            data-chip
                            data-fresh={freshOf(i)}
                            type={onSelect ? "button" : undefined}
                            disabled={onSelect ? selected : undefined}
                            onClick={onSelect ? () => onSelect(i) : undefined}
                            className={`${css.set} ${css.set_node} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
                            style={chip.winnerTeam ? { "--set-color": chip.winnerTeam.color } : undefined}
                        >
                            <svg className={css.set_star} viewBox="-11 -11 22 22" aria-hidden="true">
                                <path d={STAR} />
                            </svg>
                            <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
                            {chip.result ? (
                                <span className={css.set_value}>
                                    {chip.result.headStart ? "Advantage" : `${chip.result.leftScore}-${chip.result.rightScore}`}
                                    {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                                </span>
                            ) : chip.status === "current" ? (
                                <span className={`${css.set_value} ${css.set_live}`}>Live</span>
                            ) : (
                                <span className={css.set_value}>-</span>
                            )}
                            {freshOf(i) ? <span className={css.set_fx} aria-hidden="true" /> : null}
                        </Tag>
                    );
                })}
            </div>
        </div>
    );
};

const Top = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.top}>
        <span className={css.top_live}>
            <span className={css.top_live_dot} aria-hidden="true" />
            Live
        </span>
        <span className={css.top_sep} aria-hidden="true" />
        {pemType && pemType !== "none" ? (
            <span className={css.top_trophy}>
                <HudTrophy type={pemType} size={22} />
            </span>
        ) : (
            <NightfallMark className={css.top_mark} />
        )}
        <span className={css.top_event}>
            {eventName}
            <span className={css.top_number}>{eventNumber}</span>
        </span>
        {stageText ? (
            <>
                <span className={css.top_sep} aria-hidden="true" />
                <span className={css.top_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            </>
        ) : null}
    </div>
);

export function NightfallScorebug({
    seriesState,
    setsToWin,
    displayedRound,
    eventName,
    eventNumber,
    stageText,
    point,
    activeCheat,
    finalRoundMinis,
    displayedMiniSquares,
    penaltyAttempt,
    suddenDeath,
    penaltyAttempts,
    overtimeToWin,
    entrance = false,
    pemType = null,
}) {
    const perksShown = useHudPerksShown();
    const s = seriesState;
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const squaresShown = preview ? 10 : displayedMiniSquares;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current;
    const roundWon = useRoundWon(s, CUE_DELAY_MS);
    const flow = useCueFlow(s, setsToWin);
    const toNextSet = flow.swapped === "NEXT_SET" || flow.swapped === "NEXT_SET_AFTER_PENALTIES";
    const toNextOt = flow.swapped === "NEXT_OT";
    const sky = toNextSet ? nextSetView(s) : toNextOt ? otPreviewState(s) : s;
    const skyRound = toNextSet ? 1 : toNextOt ? otPreviewRound(s) : displayedRound;
    const starFlies = s.tiebreakerPhase === "idle" && !s.banner && !flow.cue;
    const morphKey = useMorphTag(s);
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = winnerSideOf(s);
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const lightsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <Lights kind="pens" side={side} team={team} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <Lights side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? sky.roundWins ?? 0 : sky.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
        lights: lightsFor(side),
    });

    const tag = liveTagOf({ s, view, point, overtimeToWin, winnerTeam, celebrate });

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Top eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="nightfall" seriesState={s} />
            <NightfallBand
                left={sideProps("left")}
                right={sideProps("right")}
                centre={liveCentre({ s: sky, displayedRound: skyRound, penaltyAttempt, suddenDeath, winnerTeam, celebrate, setsToWin })}
                alert={!!point && !s.banner && !flow.swapped}
                ot={!!sky.isOvertime && !s.banner}
                covered={flow.covered}
                lag={starFlies ? ROUND_LAND_MS : 0}
                extended={isPemExtendedRoundNow(view) && !s.banner}
                roundWon={roundWon && starFlies ? roundWon : null}
                tag={tag}
                morphKey={morphKey}
            >
                <Panel cue={flow.cue} />
            </NightfallBand>
            {setsToWin > 1 || perksShown ? <NightfallSets live chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="faceoff" hud={css} seriesState={s} />} /> : null}
        </div>
    );
}

export const NightfallRow = ({
    leftTeam,
    rightTeam,
    leftScore,
    rightScore,
    squaresTotal = 0,
    leftSquares = 0,
    rightSquares = 0,
    setLinesTotal = 0,
    leftSets = 0,
    rightSets = 0,
    leftGlow = false,
    rightGlow = false,
    leftOpacity = 1,
    rightOpacity = 1,
    penalties = null,
    leftLabel = "",
    rightLabel = "",
    roundNumber = null,
    winnerSide = null,
    extended = null,
    ggBanner = null,
    leftMomentumStreak = null,
    rightMomentumStreak = null,
}) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const ggTeam = ggBanner?.team ?? null;
    const finaleSide = ggBanner && !ggBanner.tie ? (leftGlow ? "left" : rightGlow ? "right" : null) : null;
    const finaleFor = (side) => (finaleSide ? (finaleSide === side ? "won" : "lost") : null);
    const label = String(leftLabel || rightLabel || "").replace(/!+$/, "");
    const winner = winnerSide === "left" ? leftTeam : winnerSide === "right" ? rightTeam : null;
    const attempts = penalties ? Math.max(penalties.leftResults?.length ?? 0, penalties.rightResults?.length ?? 0) : 0;
    const round = Number(roundNumber) || 0;

    const centre = ggBanner
        ? ggBanner.tie
            ? { mode: "draw", value: "=", label: "Draw", share: 0.5 }
            : { mode: "gg", value: "GG", label: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView, share: 0.5 }
        : penalties
            ? { mode: "pens", value: attempts, label: attempts === 1 ? "Attempt" : "Attempts", share: 0.5 }
            : { mode: "round", value: roundNumber, label: "Round", share: Math.max(0, round - 1) / Math.max(23, round - 1) };

    const tag = rowTagOf({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber });

    const lightsFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        const team = side === "left" ? leftTeam : rightTeam;
        if (penalties) {
            return <Lights kind="pens" side={side} team={team} total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)} results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []} opacity={opacity} />;
        }
        return <Lights side={side} team={team} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        streak: (side === "left" ? leftMomentumStreak : rightMomentumStreak) ?? 0,
        finale: finaleFor(side),
        celebrate: inView,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        animated: false,
        lights: lightsFor(side),
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <NightfallBand
                    left={sideProps("left")}
                    right={sideProps("right")}
                    centre={centre}
                    alert={!!label && !ggBanner}
                    extended={!!extended && !ggBanner}
                    tag={tag}
                    morphKey={tag.key}
                    link={
                        extended?.onClick ? (
                            <button type="button" className={css.er_link} onClick={extended.onClick} title="Show this round in the Extended Rounds">
                                Extended Round
                            </button>
                        ) : null
                    }
                />
            </div>
        </div>
    );
};

export const NightfallBoard = ({ leftTeam, rightTeam, leftScore, rightScore, setLinesTotal = 0, leftSets = 0, rightSets = 0, leftGlow = false, rightGlow = false, roundsPlayed = null, roundsLabel = "Rounds", ggBanner = null }) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { mode: "gg", value: "GG", label: "Series", team: ggTeam, celebrate: false, share: 0.5 }
        : roundsPlayed != null
            ? { mode: "board", value: roundsPlayed, label: roundsLabel, share: 0.5 }
            : { mode: "er", value: "ER", label: "Extended", share: 0.5 };
    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        finale: ggBanner && !ggBanner.tie ? ((side === "left" ? leftGlow : rightGlow) ? "won" : "lost") : null,
        animated: false,
    });

    return (
        <div className={`${css.hud} ${css.board}`}>
            <NightfallBand left={sideProps("left")} right={sideProps("right")} centre={centre} compact />
        </div>
    );
};

const StarChart = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => {
    const count = rounds.length;
    return (
        <div className={`${css.hud} ${css.chart}`}>
            <svg className={css.chart_arc} viewBox="0 0 920 150" preserveAspectRatio="none" aria-hidden="true">
                <path d="M60 140 Q460 -60 860 140" className={css.chart_path} />
            </svg>
            {rounds.map((round, i) => {
                const t = count > 1 ? i / (count - 1) : 0.5;
                const x = 60 + 800 * (0.08 + 0.84 * t);
                const tt = (x - 60) / 800;
                const y = 140 * (1 - tt) * (1 - tt) + 2 * (1 - tt) * tt * -60 + 140 * tt * tt;
                const revealed = i < revealedCount && !!round.winner;
                const isNext = !revealed && i === revealedCount;
                const team = round.winner === "left" ? leftTeam : rightTeam;
                const isClinch = revealed && clinchIndex === i;
                const faded = revealed && !!decidedWinner && round.winner !== decidedWinner;
                const clickable = revealed && !!onTileClick && !!round.roundKey;
                const Node = clickable ? motion.button : motion.span;
                return (
                    <Node
                        key={round.label}
                        type={clickable ? "button" : undefined}
                        data-ext-round-key={round.roundKey ?? undefined}
                        onClick={clickable ? () => onTileClick(round) : undefined}
                        title={revealed ? (clickable ? `Go to Round ${round.roundNumber}` : `${round.title}: Team ${team?.name}`) : round.title}
                        className={`${css.node} ${revealed ? css.node_on : ""} ${isNext ? css.node_next : ""} ${isClinch ? css.node_clinch : ""} ${clickable ? css.node_link : ""}`}
                        style={{ left: `${(x / 920) * 100}%`, top: y, ...(revealed ? teamVars(team) : {}) }}
                        initial={animate ? { opacity: 0, scale: 0.4 } : false}
                        animate={{ opacity: faded ? 0.45 : 1, scale: 1 }}
                        transition={{ duration: 0.45, delay: animate ? 0.15 + i * 0.07 : 0, ease: EASE }}
                    >
                        <span className={css.node_star}>
                            <svg viewBox="-11 -11 22 22" aria-hidden="true">
                                <path d={STAR} className={css.node_star_track} />
                                <motion.path d={STAR} className={css.node_star_fill} initial={false} animate={{ opacity: revealed ? 1 : 0, scale: revealed ? 1 : 0.2 }} transition={{ duration: animate ? 0.5 : 0, ease: [0.3, 1.4, 0.5, 1] }} />
                            </svg>
                            {revealed ? <PemCircle team={team} className={css.node_circle} /> : <span className={css.node_q}>?</span>}
                        </span>
                        <span className={css.node_label}>{round.label}</span>
                        {revealed ? <span className={css.node_name}>{team?.name}</span> : null}
                        {revealed && round.miniLeft != null && round.miniRight != null ? (
                            <span className={css.node_minis}>
                                {round.miniLeft}:{round.miniRight}
                            </span>
                        ) : null}
                        {showRoundNumbers && round.roundNumber != null ? <span className={css.node_round}>Round {round.roundNumber}</span> : null}
                        {isClinch ? <span className={css.node_clinch_tag}>Clinched</span> : null}
                    </Node>
                );
            })}
        </div>
    );
};

export const NightfallErTrack = (props) => <StarChart {...props} />;

export const NightfallExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const sideBlock = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <div className={`${css.er_side} ${side === "right" ? css.er_side_right : ""} ${er.decided ? (er.decided === side ? css.er_side_won : css.er_side_lost) : ""}`} style={teamVars(team)}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.er_side_circle} />
                </HudPickSpot>
                <span className={css.er_side_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={score} className={css.er_side_score} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3, ease: EASE }}>
                        {score}
                    </motion.span>
                </AnimatePresence>
                <Constellation total={ER_TO_WIN} lit={Math.min(score, ER_TO_WIN)} side={side} />
            </div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <span className={css.er_sky} aria-hidden="true" />
            <motion.div className={css.er_panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <div className={css.er_head}>
                    {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={26} /> : <NightfallMark className={css.top_mark} />}
                    <span className={css.er_event}>
                        {eventName}
                        <span className={css.top_number}>{eventNumber}</span>
                    </span>
                    <span className={css.er_kicker}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                <div className={css.er_stage}>
                    {sideBlock("left")}
                    <div className={css.er_chart}>
                        <StarChart rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                        <span className={css.er_compared}>
                            <span className={css.er_compared_label}>Compared</span>
                            {er.revealedCount} / {er.total}
                        </span>
                    </div>
                    {sideBlock("right")}
                </div>
                <span className={css.er_horizon} aria-hidden="true" />
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div>
    );
};

const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export const NightfallDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        <span className={css.duel_horizon} aria-hidden="true" />
        {sides.map((side) => (
            <motion.div
                key={side.side}
                className={`${css.duel_side} ${side.side === "right" ? css.duel_side_right : ""} ${side.good === true ? css.duel_win : side.good === false ? css.duel_loss : ""}`}
                style={teamVars(side.team)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: side.side === "right" ? 0.08 : 0, ease: EASE }}
            >
                <span className={css.duel_value}>{side.value.toFixed(2)}</span>
                <span className={css.duel_caption}>
                    <span className={css.duel_team}>{side.team?.name}</span> {lowerFirst(side.caption)}
                </span>
            </motion.div>
        ))}
        <motion.span className={css.duel_moon} data-winner={winner} aria-hidden="true" initial={{ opacity: 0, scale: 0.5, rotate: winner === "right" ? 180 : 0 }} animate={{ opacity: 1, scale: 1, rotate: winner === "right" ? 180 : 0 }} transition={{ duration: 0.4, delay: 0.15, ease: [0.3, 1.4, 0.5, 1] }}>
            {winner === "tie" ? <DuelSign winner="tie" size={22} /> : <NightfallMark className={css.duel_mark} />}
        </motion.span>
    </div>
);

export function NightfallIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone, official = false }) {
    const [open, setOpen] = useState(() => isFreshPemSeries(seriesState));

    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => setOpen(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) onDone?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const left = seriesState.leftTeam;
    const right = seriesState.rightTeam;
    const out = { duration: 0.25, ease: "easeIn" };

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="nightfall-intro" className={`${css.hud} ${css.intro}`} onClick={() => setOpen(false)} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.3 } }}>
                    <span className={css.intro_sky} aria-hidden="true">
                        {INTRO_STARS.map((star, i) => (
                            <motion.span key={i} className={css.intro_star} style={{ left: `${star.x}%`, top: `${star.y * 0.62}%` }} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 0.9, scale: star.s }} transition={{ duration: 0.6, delay: 0.15 + star.d, ease: EASE }} />
                        ))}
                        <svg className={css.intro_links} viewBox="0 0 100 62" preserveAspectRatio="none">
                            {INTRO_LINKS.map(([a, b], i) => (
                                <motion.line key={i} x1={INTRO_STARS[a].x} y1={INTRO_STARS[a].y * 0.62} x2={INTRO_STARS[b].x} y2={INTRO_STARS[b].y * 0.62} initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ duration: 0.5, delay: 1 + i * 0.12 }} />
                            ))}
                        </svg>
                    </span>
                    <span className={css.intro_moon_well} aria-hidden="true">
                        <motion.span className={css.intro_moon} initial={{ y: "105%" }} animate={{ y: "0%" }} exit={{ y: "-8%", opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 1.6, delay: 0.25, ease: EASE }}>
                            <span className={css.intro_moon_glow} />
                        </motion.span>
                    </span>
                    <motion.span className={css.intro_horizon} aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.9, delay: 0.1, ease: EASE }}>
                        <motion.span className={css.intro_horizon_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 1700) / 1000, delay: 1.5, ease: "linear" }} />
                    </motion.span>
                    <motion.div className={css.intro_head} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14, transition: out }} transition={{ duration: 0.6, delay: 0.9, ease: EASE }}>
                        <span className={css.intro_kicker}>
                            <NightfallMark className={css.intro_mark} />
                            {official ? "Official match" : "Nightfall match"}
                        </span>
                        <span className={css.intro_event}>
                            {pemType && pemType !== "none" ? (
                                <span className={css.intro_trophy}>
                                    <HudTrophy type={pemType} size={42} />
                                </span>
                            ) : null}
                            {eventName}
                            <span className={css.top_number}>{eventNumber}</span>
                        </span>
                        <span className={css.intro_sub}>
                            {stageText} · Best of {setsToWin * 2 - 1}
                        </span>
                    </motion.div>
                    {[
                        ["left", left],
                        ["right", right],
                    ].map(([side, team], i) => (
                        <div key={side} className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`} style={teamVars(team)}>
                            <motion.span className={css.intro_team_glow} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.9, delay: 0.9 + i * 0.15 }} />
                            <span className={css.intro_team_well}>
                                <motion.span className={css.intro_team_rise} initial={{ y: "110%" }} animate={{ y: "0%" }} exit={{ y: "110%", transition: { duration: 0.35, ease: "easeIn" } }} transition={{ duration: 0.9, delay: 0.7 + i * 0.15, ease: EASE }}>
                                    <HudPickSpot side={side} hud="intro">
                                        <PemCircle team={team} className={css.intro_circle} />
                                    </HudPickSpot>
                                    <span className={css.intro_name}>
                                        <Fit>{team?.name}</Fit>
                                    </span>
                                </motion.span>
                            </span>
                            <motion.span className={css.intro_reflect} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.6, delay: 1.3 + i * 0.15 }} />
                            <motion.span style={{ position: "absolute", inset: 0, pointerEvents: "none" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.5, delay: 1.25 + i * 0.15 }}>
                                <IntroHome team={team} under="left" style={{ top: "auto", bottom: -44, marginTop: 0, left: side === "left" ? 0 : "auto", right: side === "left" ? "auto" : 0 }} />
                            </motion.span>
                        </div>
                    ))}
                    <motion.span className={css.intro_caption} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.5, delay: 1.6 }}>
                        The night is about to begin
                    </motion.span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
