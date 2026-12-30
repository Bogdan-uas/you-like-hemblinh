import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Northlight.module.css";
import { FitText } from "./FitText.jsx";
import pcss from "../../progress/Progress.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { InlineCondition } from "../../components/ConditionBadges.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import base from "../../SpecialModePage.module.css";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { PemCircle } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
import { HudTrophy } from "./HudTrophies.jsx";
import { buildPemSetChips, getPemPenaltyWindow, isFreshPemSeries, isPemExtendedRoundNow, otPreviewRound, otPreviewState, pemTextOn, useOtMorphPreview } from "./pemHud.js";
import { DuelSign } from "./DuelSign.jsx";
import { ER_TO_WIN, erStateOf, halfTextOf, liveTagOf, nextSetView, roundTotalOf, rowTagOf, seededDots, useCueFlow, useMorphTag, useRoundWon, winnerSideOf } from "./hudFlow.js";
import { trShort } from "../../../../i18n/translate.js";

const STREAK_MIN = 5;
const MORPH_MS = 480;
const INTRO_MS = 4300;
const EASE = [0.22, 1, 0.36, 1];

const CRYSTAL = "M0 -10 L5.5 -4.5 L5.5 4.5 L0 10 L-5.5 4.5 L-5.5 -4.5 Z";
const CRYSTAL_LIT = "M0 -10 L5.5 -4.5 L0 0 Z M0 0 L-5.5 4.5 L-5.5 -4.5 Z";
const NORTH_STAR = "M0 -14 L2.6 -2.6 L14 0 L2.6 2.6 L0 14 L-2.6 2.6 L-14 0 L-2.6 -2.6 Z";
const NORTH_STAR_SMALL = "M0 -7 L1.4 -1.4 L7 0 L1.4 1.4 L0 7 L-1.4 1.4 L-7 0 L-1.4 -1.4 Z";
const SHARD = "M0 -9 L2.2 0 L0 9 L-2.2 0 Z";
const COMPASS_TICKS = Array.from({ length: 24 }, (_, i) => {
    const angle = ((i + 1) * 15 * Math.PI) / 180;
    const inner = i % 6 === 5 ? 30 : 32.5;
    const at = (r) => `${(Math.sin(angle) * r).toFixed(2)} ${(-Math.cos(angle) * r).toFixed(2)}`;
    return `M${at(inner)} L${at(36.5)}`;
});
const FROST_SHARDS = [0, 60, 120, 180, 240, 300];
const BURST_SHARDS = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2 + 0.15;
    const reach = 1 + (i % 3) * 0.28;
    return { x: Math.cos(angle) * 120 * reach, y: Math.sin(angle) * 70 * reach, s: 0.7 + (i % 4) * 0.22, d: (i % 4) * 0.05, r: (angle * 180) / Math.PI + 90 };
});
const INTRO_SNOW = seededDots(54).map((flake, i) => ({ ...flake, fall: 24 + (i % 5) * 10 }));

const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": pemTextOn(team?.color),
});

export const NorthlightMark = ({ className = "" }) => (
    <svg className={`${css.mark} ${className}`} viewBox="-16 -16 32 32" aria-hidden="true">
        <path d={NORTH_STAR_SMALL} transform="rotate(45)" className={css.mark_star} />
        <path d={NORTH_STAR} />
    </svg>
);

const Lives = ({ lives, finale, animated }) => {
    const shown = finale === "lost" ? Math.max(0, lives.count - 1) : lives.count;
    return (
        <span className={css.lives} title={`${shown} ${shown === 1 ? "life" : "lives"} left`}>
            {Array.from({ length: lives.total }, (_, i) => (
                <svg key={i} className={css.life} viewBox="-8 -11 16 22">
                    <path d={CRYSTAL} className={css.life_track} />
                    <motion.g
                        initial={false}
                        animate={i < shown ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: i < lives.count ? 1.9 : 0.4, y: i < lives.count ? -6 : 0 }}
                        transition={{ duration: animated && i < lives.count && i >= shown ? 0.7 : animated ? 0.3 : 0, delay: animated && i < lives.count && i >= shown ? 0.45 : 0, ease: EASE }}
                    >
                        <path d={CRYSTAL} className={css.life_fill} />
                        <path d={CRYSTAL_LIT} className={css.life_lit} />
                    </motion.g>
                </svg>
            ))}
        </span>
    );
};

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

const Splits = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => (
    <span className={`${css.splits} ${side === "right" ? css.splits_right : ""}`} style={{ opacity, ...teamVars(team) }}>
        {kind === "pens"
            ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
            : Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.split}>
                    <span className={`${css.split_fill} ${i < lit ? css.split_lit : ""}`} />
                </span>
            ))}
    </span>
);

const SetTally = ({ total, lit }) => (
    <span className={css.tally}>
        {Array.from({ length: Math.max(1, total) }, (_, i) => (
            <svg key={i} className={css.tally_crystal} viewBox="-8 -11 16 22" aria-hidden="true">
                <path d={CRYSTAL} className={css.tally_track} />
                <path d={CRYSTAL} className={`${css.tally_fill} ${i < lit ? css.tally_lit : ""}`} />
            </svg>
        ))}
    </span>
);

const Wing = ({ side, team, lead = false, streak = 0, roundWon = null, finale = null, celebrate = false, result = null, cheat = false, animated = true }) => {
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.wing} ${side === "right" ? css.wing_right : ""} ${lead ? css.wing_lead : ""} ${finale ? css[`wing_${finale}`] : ""}`} style={teamVars(team)}>
            <span className={css.wing_ice} aria-hidden="true">
                <span className={css.wing_facet} />
                {finale === "won" ? <motion.span className={css.wing_fill} initial={celebrate ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.15, ease: EASE }} /> : null}
                <AnimatePresence>
                    {onStreak ? (
                        <motion.span key="aura" className={css.wing_aura} initial={animated ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }} transition={{ duration: 0.45 }}>
                            <span className={css.wing_aura_band} />
                        </motion.span>
                    ) : null}
                </AnimatePresence>
                {roundWon && animated ? <span key={roundWon} className={css.wing_sweep} /> : null}
                <span className={css.wing_stripe} />
            </span>
            <span className={css.avatar}>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="northlight" />
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.wing_name}>
                {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                <span className={css.name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <AnimatePresence>
                    {onStreak ? (
                        <motion.span key="badge" className={css.streak_badge} title={`${streak} rounds in a row`} initial={animated ? { opacity: 0, scale: 0.4 } : false} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }} transition={{ duration: 0.4, ease: [0.3, 1.4, 0.5, 1] }}>
                            <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span key={streak} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                                    {streak}
                                </motion.span>
                            </AnimatePresence>
                        </motion.span>
                    ) : null}
                </AnimatePresence>
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Slab = ({ side, team, score, lead = false, streak = 0, roundWon = null, finale = null, animated = true }) => (
    <span className={`${css.slab} ${side === "right" ? css.slab_right : ""} ${lead ? css.slab_lead : ""} ${finale === "lost" ? css.slab_lost : ""}`} style={teamVars(team)}>
        {streak >= STREAK_MIN && !finale ? (
            <span className={css.frost_ring} aria-hidden="true">
                <span className={css.frost_spin}>
                    {FROST_SHARDS.map((angle) => (
                        <span key={angle} className={css.frost_shard} style={{ transform: `rotate(${angle}deg) translateY(-25px)` }} />
                    ))}
                </span>
            </span>
        ) : null}
        {roundWon && animated ? <span key={roundWon} className={css.score_ring} aria-hidden="true" /> : null}
        {animated ? (
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={score} className={css.score} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: 90, opacity: 0, transition: { duration: 0.18, ease: "easeIn" } }} transition={{ duration: 0.34, ease: EASE }}>
                    {score}
                </motion.span>
            </AnimatePresence>
        ) : (
            <span className={css.score}>{score}</span>
        )}
    </span>
);

const Shelf = ({ side, team, setsTotal = 0, setsLit = 0, finale = null, result = null, lives = null, splits = null, condition = null, animated = true }) => {
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, setsTotal);
    return (
        <div className={`${css.shelf} ${side === "right" ? css.shelf_right : ""} ${finale === "lost" ? css.shelf_lost : ""}`} style={teamVars(team)}>
            {lives ? <Lives lives={lives} finale={finale} animated={animated} /> : null}
            {lives ? <span className={css.shelf_line} aria-hidden="true" /> : null}
            <SetTally total={setsTotal} lit={lit} />
            {condition ?? <span className={css.shelf_gap} />}
            {splits}
        </div>
    );
};

const Compass = ({ share, animated }) => {
    const p = Math.max(0, Math.min(1, share));
    const lit = Math.round(p * COMPASS_TICKS.length);
    return (
        <svg className={css.compass} viewBox="-42 -42 84 84" aria-hidden="true">
            <circle r="38" className={css.compass_face} />
            <path d={COMPASS_TICKS.join(" ")} className={css.compass_tick} />
            {animated ? (
                COMPASS_TICKS.map((d, i) => <path key={d} d={d} className={`${css.compass_tick_lit} ${i < lit ? css.compass_tick_on : ""}`} />)
            ) : (
                <path d={COMPASS_TICKS.slice(0, lit).join(" ") || "M0 0"} className={`${css.compass_tick_lit} ${css.compass_tick_on}`} />
            )}
            <g className={`${css.needle} ${animated ? css.needle_live : ""}`} style={{ transform: `rotate(${p * 360}deg)` }}>
                <path d="M0 -27 L3.4 0 L-3.4 0 Z" className={css.needle_north} />
                <path d="M0 27 L3.4 0 L-3.4 0 Z" className={css.needle_south} />
            </g>
            <circle r="38" className={css.compass_rim} />
        </svg>
    );
};

const SnowBurst = ({ team }) => (
    <span className={css.burst} style={teamVars(team)} aria-hidden="true">
        <motion.span className={css.burst_flash} initial={{ opacity: 0.95, scale: 0.5 }} animate={{ opacity: 0, scale: 1.7 }} transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }} />
        <svg className={css.burst_svg} viewBox="-200 -100 400 200">
            {BURST_SHARDS.map((shard, i) => (
                <motion.g key={i} initial={{ x: 0, y: 0, scale: shard.s * 1.5, opacity: 1, rotate: shard.r }} animate={{ x: shard.x, y: shard.y, scale: shard.s * 0.45, opacity: 0, rotate: shard.r + 90 }} transition={{ duration: 1.1, delay: 0.16 + shard.d, ease: [0.15, 0.8, 0.3, 1] }}>
                    <path d={SHARD} className={css.burst_shard} />
                </motion.g>
            ))}
        </svg>
    </span>
);

const Iceberg = ({ centre, animated }) => (
    <div className={`${css.berg} ${css[`berg_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
        <span className={css.berg_glow} aria-hidden="true" />
        <span className={css.berg_medal}>
            <Compass share={centre.progress ? centre.progress.lit / Math.max(1, centre.progress.total) : 0} animated={animated} />
            {centre.tone === "gg" ? <motion.span className={css.berg_disc} aria-hidden="true" initial={centre.celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.55, ease: EASE }} /> : null}
            <span className={css.berg_value}>
                {animated ? (
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={`${centre.tone === "gg"}-${centre.big}`} className={css.berg_number} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5, transition: { duration: 0.15 } }} transition={{ duration: 0.24, ease: EASE }}>
                            <Fit>{centre.big}</Fit>
                        </motion.span>
                    </AnimatePresence>
                ) : (
                    <span className={css.berg_number}>
                        <Fit>{centre.big}</Fit>
                    </span>
                )}
            </span>
        </span>
        <span className={css.berg_label}>{centre.small}</span>
        {centre.foot ? <span className={css.berg_foot}>{centre.foot}</span> : null}
    </div>
);

const useAsideFits = () => {
    const footRef = useRef(null);
    const asideRef = useRef(null);
    const [low, setLow] = useState(false);
    useLayoutEffect(() => {
        const foot = footRef.current;
        const inner = asideRef.current;
        if (!foot || !inner) return undefined;
        const check = () => {
            const style = getComputedStyle(foot);
            const centre = parseFloat(style.getPropertyValue("--g-centre")) || 136;
            const room = foot.clientWidth / 2 - centre / 2 - (parseFloat(style.paddingRight) || 0);
            setLow(inner.offsetWidth > room + 1);
        };
        check();
        const observer = new ResizeObserver(check);
        observer.observe(inner);
        observer.observe(foot);
        return () => observer.disconnect();
    }, []);
    return { footRef, asideRef, low };
};

const Footer = ({ tag, morphKey = null, link = null, aside = null, animated = true }) => {
    const { footRef, asideRef, low } = useAsideFits();
    return (
    <div ref={footRef} data-chip-base className={`${css.foot} ${low ? css.foot_low : ""}`}>
        {tag ? (
        <span className={css.foot_slot}>
            <AnimatePresence initial={false} custom={morphKey === tag.key} mode={animated ? "sync" : "wait"}>
                <motion.span
                    key={tag.key}
                    className={`${css.foot_tag} ${css[`foot_${tag.tone}`] ?? ""}`}
                    style={tag.team ? teamVars(tag.team) : undefined}
                    variants={{
                        hidden: { x: -18, opacity: 0 },
                        shown: { x: 0, opacity: 1, transition: { duration: 0.3, delay: tag.delay ?? 0, ease: EASE } },
                        gone: (instant) => (instant ? { opacity: 0, transition: { duration: 0 } } : { x: 18, opacity: 0, transition: { duration: 0.2, ease: "easeIn" } }),
                    }}
                    initial={morphKey === tag.key ? false : "hidden"}
                    animate="shown"
                    exit="gone"
                >
                    <span className={css.foot_flag} aria-hidden="true" />
                    <span className={css.foot_text}>
                        <Fit>{tag.tone === "shoot" ? `${tag.side === "left" ? "▲" : "▼"} ${tag.text}` : tag.text}</Fit>
                    </span>
                </motion.span>
            </AnimatePresence>
        </span>
        ) : null}
        {link}
        {aside ? (
            <span className={css.foot_aside}>
                <span ref={asideRef} className={css.foot_aside_inner}>
                    {aside}
                </span>
            </span>
        ) : null}
    </div>
    );
};

export const NorthlightGlacier = ({ left, right, centre, alert = false, ot = false, extended = false, tag = null, morphKey = null, link = null, aside = null, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const animated = left.animated !== false;
    const burst = centre.tone === "gg" && centre.celebrate !== false;
    return (
        <div className={css.glacier_wrap}>
            <div className={`${css.glacier} ${alert ? css.glacier_alert : ""} ${ot ? css.glacier_ot : ""} ${extended ? css.glacier_extended : ""}`}>
                <Wing side="left" lead={leftScore > rightScore} {...left} />
                <Slab side="left" lead={leftScore > rightScore} {...left} />
                <Slab side="right" lead={rightScore > leftScore} {...right} />
                <Wing side="right" lead={rightScore > leftScore} {...right} />
                <Shelf side="left" {...left} />
                <Shelf side="right" {...right} />
                <span className={css.waterline} aria-hidden="true">
                    <span className={css.waterline_flow} />
                </span>
                <span className={css.alert} aria-hidden="true">
                    <span className={css.alert_ribbon} data-edge="top" />
                    <span className={css.alert_ribbon} data-edge="water" />
                </span>
                <Iceberg centre={centre} animated={animated} />
                {burst ? <SnowBurst team={centre.team} /> : null}
                {children}
            </div>
            {tag || aside ? <Footer tag={tag} morphKey={morphKey} link={link} aside={aside} animated={animated} /> : null}
        </div>
    );
};

const Panel = ({ cue: shown }) => (
    <AnimatePresence>
        {shown ? (
            <motion.div
                key={shown.key}
                className={`${css.panel} ${css[`panel_${shown.kind}`] ?? ""}`}
                style={shown.team ? teamVars(shown.team) : undefined}
                aria-hidden="true"
                initial={{ rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                exit={{ rotateX: 90, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }}
                transition={{ duration: 0.5, ease: EASE }}
            >
                <span className={css.panel_tint} />
                <span className={css.panel_top}>
                    {shown.team ? <PemCircle team={shown.team} className={css.panel_circle} /> : <NorthlightMark className={css.panel_mark} />}
                    <span className={css.panel_head}>
                        <Fit>{shown.head}</Fit>
                    </span>
                </span>
                <span className={css.panel_shelf}>
                    {shown.blocks.map((block, i) => (
                        <motion.span key={i} className={css.panel_cell} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.3, delay: 0.3 + i * 0.1, ease: EASE }}>
                            <span className={css.panel_label}>{block.label}</span>
                            <span className={css.panel_value}>{block.value}</span>
                        </motion.span>
                    ))}
                </span>
                <NorthlightMark className={css.panel_tip} />
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate }) => {
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final" };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate, progress: { total: 1, lit: 1 } };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: penaltyAttempt, small: suddenDeath ? "Sudden" : "Attempt" };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "ER", small: "Tiebreak" };
    const total = roundTotalOf(s);
    return {
        tone: point ? "alert" : isPemExtendedRoundNow(s) ? "extended" : s.isOvertime ? "ot" : "normal",
        big: displayedRound,
        small: "Round",
        foot: s.isOvertime ? "Overtime" : halfTextOf(s),
        progress: { total, lit: Number(displayedRound) || 0 },
    };
};

export const NorthlightSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live });
    return (
        <div ref={rowRef} className={`${css.hud} ${css.sets_wrap}`}>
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
                            className={`${css.set} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
                            style={chip.winnerTeam ? { "--set-color": chip.winnerTeam.color } : undefined}
                        >
                            <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
                            {chip.result ? (
                                <span className={css.set_value}>
                                    {chip.result.headStart ? "Adv." : `${chip.result.leftScore}-${chip.result.rightScore}`}
                                    {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                                </span>
                            ) : chip.status === "current" ? (
                                <span className={`${css.set_value} ${css.set_live}`}>
                                    <span className={css.set_dot} />
                                    Live
                                </span>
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

const Caption = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.caption}>
        <span className={css.caption_live}>
            <span className={css.caption_dot} aria-hidden="true" />
            Live
        </span>
        {pemType && pemType !== "none" ? (
            <span className={css.caption_trophy}>
                <HudTrophy type={pemType} size={22} />
            </span>
        ) : (
            <NorthlightMark className={css.caption_mark} />
        )}
        <span className={css.caption_event}>
            {eventName}
            <span className={css.caption_number}>{eventNumber}</span>
        </span>
        {stageText ? (
            <span className={css.caption_stage}>
                <FitText>{stageText}</FitText>
            </span>
        ) : null}
    </div>
);

export function NorthlightScorebug({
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
    const roundWon = useRoundWon(s);
    const flow = useCueFlow(s, setsToWin);
    const toNextSet = flow.swapped === "NEXT_SET" || flow.swapped === "NEXT_SET_AFTER_PENALTIES";
    const toNextOt = flow.swapped === "NEXT_OT";
    const board = toNextSet ? nextSetView(s) : toNextOt ? otPreviewState(s) : s;
    const boardRound = toNextSet ? 1 : toNextOt ? otPreviewRound(s) : displayedRound;
    const morphKey = useMorphTag(s);
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = winnerSideOf(s);
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const splitsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <Splits kind="pens" side={side} team={team} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <Splits side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? board.roundWins ?? 0 : board.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        roundWon: roundWon?.side === side && !flow.cue && !s.banner ? roundWon.key : null,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
        lives: s.nlLives ? { total: s.nlLives.total ?? 3, count: s.nlLives[side] ?? 0 } : null,
        splits: splitsFor(side),
        condition: <InlineCondition hud="northlight" side={side} seriesState={s} />,
    });

    const tag = liveTagOf({ s, view, point, overtimeToWin, winnerTeam, celebrate });

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Caption eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <NorthlightGlacier
                left={sideProps("left")}
                right={sideProps("right")}
                centre={liveCentre({ s: board, setsToWin, displayedRound: boardRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate })}
                alert={!!point && !s.banner && !flow.swapped}
                ot={!!board.isOvertime && !s.banner}
                extended={isPemExtendedRoundNow(view) && !s.banner}
                tag={tag}
                morphKey={morphKey}
                aside={setsToWin > 1 || perksShown ? <NorthlightSets live chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="faceoff" hud={css} seriesState={s} />} /> : null}
            >
                <Panel cue={flow.cue} />
            </NorthlightGlacier>
        </div>
    );
}

export const NorthlightRow = ({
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
    condition = null,
}) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const ggTeam = ggBanner?.team ?? null;
    const finaleSide = ggBanner && !ggBanner.tie ? (leftGlow ? "left" : rightGlow ? "right" : null) : null;
    const finaleFor = (side) => (finaleSide ? (finaleSide === side ? "won" : "lost") : null);
    const label = String(leftLabel || rightLabel || "").replace(/!+$/, "");
    const winner = winnerSide === "left" ? leftTeam : winnerSide === "right" ? rightTeam : null;
    const attempts = penalties ? Math.max(penalties.leftResults?.length ?? 0, penalties.rightResults?.length ?? 0) : 0;

    const centre = ggBanner
        ? ggBanner.tie
            ? { tone: "final", big: "Draw", small: "Final" }
            : { tone: "gg", big: "GG", small: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView, progress: { total: 1, lit: 1 } }
        : penalties
            ? { tone: "tiebreak", big: attempts, small: attempts === 1 ? "Attempt" : "Attempts" }
            : { tone: label ? "alert" : extended ? "extended" : "normal", big: roundNumber, small: "Round", progress: { total: Math.max(24, Number(roundNumber) || 0), lit: Number(roundNumber) || 0 } };

    const tag = rowTagOf({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber });

    const splitsFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        const team = side === "left" ? leftTeam : rightTeam;
        if (penalties) {
            return <Splits kind="pens" side={side} team={team} total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)} results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []} opacity={opacity} />;
        }
        return <Splits side={side} team={team} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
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
        splits: splitsFor(side),
        condition: condition ? <InlineCondition hud="northlight" side={side} code={condition} /> : null,
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <NorthlightGlacier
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

export const NorthlightBoard = ({ leftTeam, rightTeam, leftScore, rightScore, setLinesTotal = 0, leftSets = 0, rightSets = 0, leftGlow = false, rightGlow = false, roundsPlayed = null, roundsLabel = "Rounds", ggBanner = null }) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { tone: "gg", big: "GG", small: "Series", team: ggTeam, celebrate: false, progress: { total: 1, lit: 1 } }
        : roundsPlayed != null
            ? { tone: "normal", big: roundsPlayed, small: roundsLabel, progress: { total: 1, lit: 1 } }
            : { tone: "tiebreak", big: "ER", small: "Extended" };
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
            <NorthlightGlacier left={sideProps("left")} right={sideProps("right")} centre={centre} />
        </div>
    );
};

const ResultsGrid = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null, leftScore = null, rightScore = null }) => {
    const shownCount = Math.min(revealedCount, rounds.length);
    const totalOf = (side) => rounds.slice(0, shownCount).filter((round) => round.winner === side).length;
    const totals = { left: leftScore ?? totalOf("left"), right: rightScore ?? totalOf("right") };
    return (
        <div className={`${css.hud} ${css.grid}`} style={{ "--cols": rounds.length }}>
            <div className={`${css.grid_line} ${css.grid_head_line}`}>
                <span className={`${css.grid_cell} ${css.grid_team}`}>Team</span>
                {rounds.map((round, i) => (
                    <span key={round.label} className={`${css.grid_cell} ${clinchIndex === i && i < shownCount ? css.grid_head_clinch : ""}`}>
                        {round.label}
                        {showRoundNumbers && round.roundNumber != null ? <span className={css.grid_round}>R{round.roundNumber}</span> : null}
                    </span>
                ))}
                <span className={`${css.grid_cell} ${css.grid_total}`}>Total</span>
            </div>
            {["left", "right"].map((side) => {
                const team = side === "left" ? leftTeam : rightTeam;
                return (
                    <div key={side} className={`${css.grid_line} ${decidedWinner ? (decidedWinner === side ? css.grid_line_won : css.grid_line_lost) : ""}`} style={teamVars(team)}>
                        <span className={`${css.grid_cell} ${css.grid_team}`}>
                            <HudPickSpot side={side} hud="small">
                                <PemCircle team={team} className={css.grid_circle} />
                            </HudPickSpot>
                            <span className={css.grid_name}>
                                <Fit>{team?.name}</Fit>
                            </span>
                        </span>
                        {rounds.map((round, i) => {
                            const revealed = i < shownCount && !!round.winner;
                            const own = revealed && round.winner === side;
                            const clickable = own && !!onTileClick && !!round.roundKey;
                            const Cell = clickable ? "button" : "span";
                            return (
                                <Cell
                                    key={round.label}
                                    type={clickable ? "button" : undefined}
                                    data-ext-round-key={own ? round.roundKey ?? undefined : undefined}
                                    onClick={clickable ? () => onTileClick(round) : undefined}
                                    title={clickable ? `Go to Round ${round.roundNumber}` : undefined}
                                    className={`${css.grid_cell} ${css.grid_mark} ${clickable ? css.grid_link : ""} ${!revealed && i === shownCount ? css.grid_next : ""}`}
                                >
                                    <AnimatePresence initial={false}>
                                        {revealed ? (
                                            <motion.span key="mark" className={own ? css.grid_win : css.grid_dash} initial={animate ? { rotateX: -90, opacity: 0 } : false} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.35, ease: EASE }}>
                                                {own ? (
                                                    <svg viewBox="-8 -11 16 22" aria-hidden="true">
                                                        <path d={CRYSTAL} />
                                                    </svg>
                                                ) : (
                                                    "–"
                                                )}
                                                {own && round.miniLeft != null ? <span className={css.grid_minis}>{round.miniLeft}:{round.miniRight}</span> : null}
                                            </motion.span>
                                        ) : null}
                                    </AnimatePresence>
                                </Cell>
                            );
                        })}
                        <span className={`${css.grid_cell} ${css.grid_total}`}>
                            <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span key={totals[side]} initial={animate ? { rotateX: -90, opacity: 0 } : false} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: 90, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                                    {totals[side]}
                                </motion.span>
                            </AnimatePresence>
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

export const NorthlightErTrack = (props) => <ResultsGrid {...props} />;

export const NorthlightExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <span className={css.er_aurora} aria-hidden="true" />
            <motion.div className={css.er_panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <div className={css.er_title}>
                    {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={24} /> : <NorthlightMark className={css.caption_mark} />}
                    <span className={css.er_event}>
                        {eventName}
                        <span className={css.caption_number}>{eventNumber}</span>
                    </span>
                    <span className={css.er_kind}>Extended Rounds · Results</span>
                    <span className={css.er_count}>
                        Compared {er.revealedCount} / {er.total}
                    </span>
                </div>
                <div className={css.er_sub}>
                    <span>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                    <span>First to {ER_TO_WIN}</span>
                </div>
                <ResultsGrid rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} leftScore={er.leftScore} rightScore={er.rightScore} />
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: 90, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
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

export const NorthlightDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <div
                key={side.side}
                className={`${css.duel_slab} ${side.side === "right" ? css.duel_slab_right : ""} ${side.good === true ? css.duel_win : side.good === false ? css.duel_loss : ""}`}
                style={teamVars(side.team)}
            >
                <span className={css.duel_ice} aria-hidden="true" />
                <span className={css.duel_text}>
                    <span className={css.duel_name}>{side.team?.name}</span>
                    <span className={css.duel_caption}>{lowerFirst(side.caption)}</span>
                </span>
                <span className={css.duel_value}>{side.value.toFixed(2)}</span>
            </div>
        ))}
        <span className={css.duel_compass} data-winner={winner} aria-hidden="true">
            {winner === "tie" ? (
                <DuelSign winner="tie" size={20} />
            ) : (
                <svg className={css.duel_needle} viewBox="-20 -20 40 40">
                    <path d="M0 -15 L4.4 0 L-4.4 0 Z" className={css.duel_needle_tip} />
                    <path d="M0 15 L4.4 0 L-4.4 0 Z" className={css.duel_needle_tail} />
                </svg>
            )}
        </span>
    </div>
);

export function NorthlightIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone, official = false }) {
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
    const lives = seriesState.nlLives;
    const out = { duration: 0.22, ease: "easeIn" };

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="northlight-intro" className={`${css.hud} ${css.intro}`} onClick={() => setOpen(false)} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.35 } }}>
                    <span className={css.intro_aurora} aria-hidden="true" />
                    <span className={`${css.intro_aurora} ${css.intro_aurora_2}`} aria-hidden="true" />
                    <span className={css.intro_snow} aria-hidden="true">
                        {INTRO_SNOW.map((flake, i) => (
                            <motion.span
                                key={i}
                                className={css.intro_flake}
                                style={{ left: `${flake.x}%`, top: `${flake.y}%` }}
                                initial={{ opacity: 0, scale: 0, y: -flake.fall }}
                                animate={{ opacity: 0.85, scale: flake.s, y: flake.fall }}
                                transition={{ opacity: { duration: 0.6, delay: 0.1 + flake.d }, scale: { duration: 0.6, delay: 0.1 + flake.d }, y: { duration: INTRO_MS / 1000, delay: flake.d, ease: "linear" } }}
                            />
                        ))}
                    </span>
                    <motion.div className={css.intro_sheet} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30, transition: out }} transition={{ duration: 0.6, delay: 0.15, ease: EASE }}>
                        <div className={css.intro_sheet_head}>
                            <span className={css.intro_kicker}>
                                <NorthlightMark className={css.intro_mark} />
                                {official ? "Official match" : "Northlight match"} · Start list
                            </span>
                            <span className={css.intro_event}>
                                {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={40} /> : null}
                                {eventName}
                                <span className={css.caption_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_sub}>
                                {stageText} · Best of {setsToWin * 2 - 1}
                            </span>
                        </div>
                        <div className={css.intro_cols}>
                            <span>Bib</span>
                            <span>Team</span>
                            <span>{lives ? "Lives" : ""}</span>
                        </div>
                        {[
                            ["left", left],
                            ["right", right],
                        ].map(([side, team], i) => (
                            <motion.div key={side} className={css.intro_lane} style={teamVars(team)} initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -80, opacity: 0, transition: out }} transition={{ duration: 0.6, delay: 0.75 + i * 0.22, ease: EASE }}>
                                <span className={css.intro_bib}>{i + 1}</span>
                                <span className={css.intro_stripe} aria-hidden="true" />
                                <HudPickSpot side={side} hud="intro">
                                    <PemCircle team={team} className={css.intro_circle} />
                                </HudPickSpot>
                                <span className={css.intro_name}>
                                    <Fit>{team?.name}</Fit>
                                </span>
                                <span className={css.intro_home}>
                                    <IntroHome team={team} />
                                </span>
                                <span className={css.intro_lives}>{lives ? <Lives lives={{ total: lives.total ?? 3, count: lives[side] ?? 0 }} finale={null} animated /> : null}</span>
                            </motion.div>
                        ))}
                        <motion.div className={css.intro_start} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.4, delay: 1.5 }}>
                            <span className={css.intro_start_text}>The northern lights are rising</span>
                            <span className={css.intro_start_track}>
                                <motion.span className={css.intro_start_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 1700) / 1000, delay: 1.6, ease: "linear" }} />
                            </span>
                        </motion.div>
                    </motion.div>
                    <motion.span className={css.intro_star} aria-hidden="true" initial={{ opacity: 0, scale: 0.4, rotate: -45 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 1, delay: 0.3, ease: EASE }}>
                        <svg viewBox="-16 -16 32 32">
                            <path d={NORTH_STAR_SMALL} transform="rotate(45)" className={css.mark_star} />
                            <path d={NORTH_STAR} />
                        </svg>
                    </motion.span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
