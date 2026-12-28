import { useScene } from "../../../../components/FitBox/compact.js";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import { useEffect, useRef, useState } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import css from "./Lotus.module.css";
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
import { ER_TO_WIN, erStateOf, liveTagOf, nextSetView, roundTotalOf, rowTagOf, seededDots, useCueFlow, useRoundWon, winnerSideOf } from "./hudFlow.js";
import { trShort } from "../../../../i18n/translate.js";

const STREAK_MIN = 5;
const GOLDEN_STREAK = 10;
const MAX_PETALS = 12;
const KOI = [
    { from: 5, top: 72, swim: 9, at: -3.9, sway: 1.5 },
    { from: 7, top: 3, swim: 11.5, at: -7.6, sway: 1.8 },
    { from: 9, top: 76, swim: 8, at: -6.4, sway: 1.35 },
];
const MORPH_MS = 480;
const INTRO_MS = 4400;
const EASE = [0.22, 1, 0.36, 1];
const STAMP = [0.3, 1.5, 0.5, 1];

const PETAL = "M0 0 C-10 -13 -10 -33 0 -50 C10 -33 10 -13 0 0 Z";
const BLOOM_PETALS = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);
const ROLL_MS = 400;
const ENSO = Array.from({ length: 24 }, (_, i) => {
    const r = 42 - (i % 3) * 0.6;
    const at = (deg) => `${(Math.cos((deg * Math.PI) / 180) * r).toFixed(2)} ${(Math.sin((deg * Math.PI) / 180) * r).toFixed(2)}`;
    return { d: `M${at(i * 15 - 84)} A${r} ${r} 0 0 1 ${at(i * 15 - 72)}`, width: 5 + (i % 4) * 0.9 };
});
const ENSO_TRACK = ENSO.map(({ d }) => d).join(" ");
const ENSO_WIDTHS = [...new Set(ENSO.map(({ width }) => width))];
const INTRO_PETALS = seededDots(26, 21.17, 47.91);

const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": pemTextOn(team?.color),
});

export const LotusMark = ({ className = "" }) => (
    <svg className={`${css.mark} ${className}`} viewBox="-26 -30 52 34" aria-hidden="true">
        {[-48, 48, 0].map((angle) => (
            <path key={angle} d="M0 0 C-6 -8 -6 -19 0 -28 C6 -19 6 -8 0 0 Z" transform={`rotate(${angle})`} />
        ))}
        <path d="M-17 2 H17" className={css.mark_line} />
    </svg>
);

const Roller = ({ side, small = false }) => (
    <span className={`${css.roller} ${side === "right" ? css.roller_right : ""} ${small ? css.roller_small : ""}`} aria-hidden="true">
        <span className={css.roller_cap} />
        <span className={css.roller_body} />
        <span className={`${css.roller_cap} ${css.roller_cap_bottom}`} />
    </span>
);

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        <AnimatePresence initial={false}>
            {result ? (
                <motion.span key={result} className={css.pen_mark} initial={{ scale: 1.6, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: -4 }} transition={{ duration: 0.35, delay: 0.1, ease: STAMP }}>
                    {result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </motion.span>
            ) : null}
        </AnimatePresence>
    </span>
);

const InkDots = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => (
    <span className={`${css.ink} ${side === "right" ? css.ink_right : ""}`} style={{ opacity, ...teamVars(team) }}>
        {kind === "pens"
            ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
            : Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.ink_dot}>
                    <span className={`${css.ink_fill} ${i < lit ? css.ink_lit : ""}`} />
                </span>
            ))}
    </span>
);

const SetSeals = ({ total, lit, side }) => (
    <span className={`${css.set_seals} ${side === "right" ? css.set_seals_right : ""}`} aria-hidden="true">
        {Array.from({ length: Math.max(1, total) }, (_, i) => (
            <span key={i} className={css.set_seal}>
                <span className={`${css.set_seal_fill} ${i < lit ? css.set_seal_on : ""}`} />
            </span>
        ))}
    </span>
);

const Koi = ({ top, swim, at, sway }) => (
    <motion.span className={css.koi_fade} style={{ top }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.9 }}>
        <span className={css.koi} style={{ animationDuration: `${swim}s`, animationDelay: `${at}s` }}>
            <svg className={css.koi_svg} viewBox="0 0 64 26" style={{ animationDuration: `${sway}s` }}>
                <path className={css.koi_fin} d="M44 7 C40 1 34 -1 30 0 C33 4 36 7 40 8.5 Z M44 19 C40 25 34 27 30 26 C33 22 36 19 40 17.5 Z" />
                <path className={css.koi_tail} style={{ animationDuration: `${sway / 2}s` }} d="M14 13 C8 10 3 4 -1 3 C1.5 8 2.5 11 2.5 13 C2.5 15 1.5 18 -1 23 C3 22 8 16 14 13 Z" />
                <path className={css.koi_body} d="M61 13 C57 5 41 3.5 29 7.5 C21 10 15 12 10 13 C15 14 21 16 29 18.5 C41 22.5 57 21 61 13 Z" />
                <path className={css.koi_patch} d="M54 8.6 C49 5.8 43.5 7 44 11.6 C46 15.6 52 15 55.5 12 Z M38 6.2 C31.5 7 28.5 10.6 31 14.2 C35.5 17.4 40 14 39.6 9.4 Z M23 10.2 C19 11.6 19 14.8 22.6 15.4 C26 15.2 26.6 11.6 23 10.2 Z" />
                <circle className={css.koi_eye} cx="56" cy="9.6" r="1.1" />
                <circle className={css.koi_eye} cx="56" cy="16.4" r="1.1" />
            </svg>
        </span>
    </motion.span>
);

const StreakPond = ({ streak, animated }) => (
    <motion.span className={css.pond} data-still={!animated || undefined} aria-hidden="true" initial={animated ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.8 }}>
        <span className={css.pond_wash} />
        <span className={css.pond_waves} />
        <AnimatePresence initial={false}>
            {KOI.filter(({ from }) => streak >= from).map((koi) => (
                <Koi key={koi.from} {...koi} />
            ))}
        </AnimatePresence>
    </motion.span>
);

const StreakLotus = ({ streak, animated }) => {
    const petals = Math.min(streak, MAX_PETALS);
    return (
        <motion.span className={css.bloom_ring} data-still={!animated || undefined} aria-hidden="true" initial="closed" animate="open" exit="gone">
            <span className={css.bloom_ring_breath}>
                {Array.from({ length: petals }, (_, i) => {
                    const angle = (i * 360) / petals;
                    return (
                        <motion.span
                            key={i}
                            className={css.ring_petal}
                            variants={{
                                closed: animated ? { rotate: angle - 50, scale: 0, opacity: 0 } : { rotate: angle, scale: 1, opacity: 1 },
                                open: { rotate: angle, scale: 1, opacity: 1, transition: { duration: animated ? 0.7 : 0, ease: STAMP, delay: animated ? (i % STREAK_MIN) * 0.05 : 0 } },
                                gone: { rotate: angle + 40, scale: 0.2, opacity: 0, transition: { duration: 0.4, ease: "easeIn" } },
                            }}
                        >
                            <svg className={css.ring_petal_svg} viewBox="-18 -52 36 52">
                                <path d="M0 0 C-19 -12 -21 -34 0 -51 C21 -34 19 -12 0 0 Z" />
                                <path className={css.ring_petal_heart} d="M0 -8 C-11 -16 -11 -32 0 -43 C11 -32 11 -16 0 -8 Z" />
                            </svg>
                        </motion.span>
                    );
                })}
            </span>
        </motion.span>
    );
};

const Side = ({ side, team, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, cheat = false, ink = null, animated = true }) => {
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, setsTotal);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.side} ${side === "right" ? css.side_right : ""} ${finale ? css[`side_${finale}`] : ""}`} data-streak={onStreak || undefined} data-golden={(onStreak && streak >= GOLDEN_STREAK) || undefined} style={teamVars(team)}>
            {finale === "won" ? <motion.span className={css.side_wash} aria-hidden="true" initial={celebrate ? { opacity: 0, scaleX: 0.3 } : false} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 0.9, ease: EASE }} /> : null}
            <AnimatePresence>{onStreak ? <StreakPond key="pond" streak={streak} animated={animated} /> : null}</AnimatePresence>
            <span className={css.avatar}>
                <AnimatePresence>{onStreak ? <StreakLotus key="lotus" streak={streak} animated={animated} /> : null}</AnimatePresence>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="lotus" />
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.side_text}>
                <span className={css.name_row}>
                    {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                    <span className={css.name}>
                        <Fit>{team?.name}</Fit>
                    </span>
                    <SetSeals total={setsTotal} lit={lit} side={side} />
                </span>
                <span className={css.ink_row}>
                    {ink}
                    <AnimatePresence>
                        {onStreak ? (
                            <motion.span key="streak" className={css.streak} title={`${streak} rounds in a row`} initial={animated ? { opacity: 0, scale: 1.5, rotate: -10 } : false} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }} transition={{ duration: 0.4, ease: STAMP }}>
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.span key={streak} className={css.streak_count} initial={{ y: 9, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -9, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                                        {streak}
                                    </motion.span>
                                </AnimatePresence>
                                <span className={css.streak_label}>in a row</span>
                            </motion.span>
                        ) : null}
                    </AnimatePresence>
                </span>
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Seal = ({ side, score, lead, animated = true, finale = null, stamped = null, team }) => {
    const className = `${css.seal} ${lead ? css.seal_lead : ""} ${finale ? css[`seal_${finale}`] : ""}`;
    const tilt = side === "right" ? 3 : -3;
    if (!animated) {
        return (
            <span className={`${css.seal_slot} ${side === "right" ? css.seal_slot_right : ""}`} style={teamVars(team)}>
                <span className={className} style={{ transform: `rotate(${tilt}deg)` }}>
                    <span className={css.seal_frame} aria-hidden="true" />
                    <span className={css.seal_value}>{score}</span>
                </span>
            </span>
        );
    }
    return (
        <span className={`${css.seal_slot} ${side === "right" ? css.seal_slot_right : ""}`} style={teamVars(team)}>
            {stamped ? <span key={`splash-${stamped}`} className={css.splash} aria-hidden="true" /> : null}
            <motion.span
                key={stamped ?? "seal"}
                className={className}
                initial={stamped ? { scale: 1.45, rotate: tilt * 5, opacity: 0.4 } : false}
                animate={{ scale: 1, rotate: tilt, opacity: 1 }}
                transition={{ duration: 0.38, ease: STAMP }}
            >
                <span className={css.seal_frame} aria-hidden="true" />
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={score} className={css.seal_value} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.3, transition: { duration: 0.14 } }} transition={{ duration: 0.26, ease: EASE }}>
                        {score}
                    </motion.span>
                </AnimatePresence>
            </motion.span>
        </span>
    );
};

const Enso = ({ share, animated }) => {
    const lit = Math.round(Math.max(0, Math.min(1, share)) * ENSO.length);
    return (
        <svg className={css.enso} viewBox="-50 -50 100 100" aria-hidden="true">
            <path d={ENSO_TRACK} className={css.enso_track} />
            {animated
                ? ENSO.map(({ d, width }, i) => <path key={d} d={d} className={`${css.enso_lit} ${i < lit ? css.enso_on : ""}`} style={{ strokeWidth: width }} />)
                : ENSO_WIDTHS.map((width) => {
                    const d = ENSO.slice(0, lit).filter((stroke) => stroke.width === width).map((stroke) => stroke.d).join(" ");
                    return d ? <path key={width} d={d} className={`${css.enso_lit} ${css.enso_on}`} style={{ strokeWidth: width }} /> : null;
                })}
        </svg>
    );
};

const Bloom = ({ team }) => (
    <span className={css.bloom} style={teamVars(team)} aria-hidden="true">
        <motion.span className={css.bloom_flash} initial={{ opacity: 0.95, scale: 0.5 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }} />
        <svg className={css.bloom_svg} viewBox="-150 -150 300 300">
            {BLOOM_PETALS.map((angle, i) => (
                <motion.g key={angle} initial={{ rotate: angle - 30, scale: 0.4, opacity: 1 }} animate={{ rotate: angle + 12, scale: 2.4, opacity: 0 }} transition={{ duration: 1.15, delay: 0.16 + (i % 2) * 0.08, ease: [0.15, 0.8, 0.3, 1] }}>
                    <path d={PETAL} className={css.bloom_petal} />
                </motion.g>
            ))}
        </svg>
    </span>
);

const Centre = ({ centre, animated }) => (
    <div className={`${css.centre} ${css[`centre_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
        <Enso share={centre.share ?? 0} animated={animated} />
        {centre.tone === "gg" ? <motion.span className={css.centre_disc} aria-hidden="true" initial={centre.celebrate ? { scale: 0, rotate: -30 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.55, ease: STAMP }} /> : null}
        <span className={css.centre_text}>
            <span className={css.centre_small}>{centre.small}</span>
            {animated ? (
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={`${centre.tone === "gg"}-${centre.big}`} className={css.centre_big} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.15, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: EASE }}>
                        <Fit>{centre.big}</Fit>
                    </motion.span>
                </AnimatePresence>
            ) : (
                <span className={css.centre_big}>
                    <Fit>{centre.big}</Fit>
                </span>
            )}
        </span>
    </div>
);

const noteLine = (tag) => (tag.tone === "shoot" ? `${tag.side === "left" ? "◂ " : ""}${tag.text}${tag.side === "right" ? " ▸" : ""}` : tag.text);

const Note = ({ tag, link = null }) => (
    <span className={css.note_slot}>
        <span className={`${css.note} ${css[`note_${tag.tone}`] ?? ""}`} style={tag.team ? teamVars(tag.team) : undefined}>
            <span className={css.note_text}>
                <Fit>{noteLine(tag)}</Fit>
            </span>
        </span>
        {link}
    </span>
);

const StatusScroll = ({ status }) => {
    const [shown, setShown] = useState(status);
    const [open, setOpen] = useState(true);
    const latestRef = useRef(status);

    useEffect(() => {
        latestRef.current = status;
    });

    useEffect(() => {
        if (status.roll === shown.roll) {
            setOpen(true);
            return undefined;
        }
        setOpen(false);
        const timer = setTimeout(() => {
            setShown(latestRef.current);
            setOpen(true);
        }, ROLL_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status.roll]);

    const tag = status.roll === shown.roll ? status.tag : shown.tag;
    const roll = status.roll === shown.roll ? status.roll : shown.roll;
    return (
        <div className={css.sub} data-open={open} data-kind={roll.split("-")[0]} style={tag.team ? teamVars(tag.team) : undefined}>
            <span className={css.sub_paper} />
            <span className={`${css.sub_roll} ${css.sub_roll_left}`}>
                <Roller side="left" small />
            </span>
            <span className={`${css.sub_roll} ${css.sub_roll_right}`}>
                <Roller side="right" small />
            </span>
            <span className={css.sub_text}>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={tag.key} className={`${css.sub_line} ${css[`sub_line_${tag.tone}`] ?? ""}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5, transition: { duration: 0.13, ease: "easeIn" } }} transition={{ duration: 0.22, ease: EASE }}>
                        {noteLine(tag)}
                    </motion.span>
                </AnimatePresence>
            </span>
        </div>
    );
};

export const LotusScroll = ({ left, right, centre, alert = false, ot = false, extended = false, stamped = null, tag = null, link = null, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const animated = left.animated !== false;
    return (
        <div className={css.scroll_wrap}>
            <div className={`${css.scroll} ${alert ? css.scroll_alert : ""} ${ot ? css.scroll_ot : ""} ${extended ? css.scroll_extended : ""}`}>
                <Roller side="left" />
                <div className={`${css.paper} ${tag ? css.paper_noted : ""}`}>
                    <span className={css.paper_fibre} aria-hidden="true" />
                    <span className={css.paper_alert} aria-hidden="true" />
                    <Side side="left" {...left} />
                    <Seal side="left" {...left} lead={leftScore >= rightScore} stamped={stamped?.side === "left" ? stamped.key : null} />
                    <Centre centre={centre} animated={animated} />
                    <Seal side="right" {...right} lead={rightScore >= leftScore} stamped={stamped?.side === "right" ? stamped.key : null} />
                    <Side side="right" {...right} />
                    {tag ? <Note tag={tag} link={link} /> : null}
                    {children}
                </div>
                <Roller side="right" />
                {centre.tone === "gg" && centre.celebrate !== false ? <Bloom team={centre.team} /> : null}
            </div>
        </div>
    );
};

const Panel = ({ cue: shown }) => (
    <AnimatePresence>
        {shown ? (
            <motion.div key={shown.key} className={`${css.panel} ${css[`panel_${shown.kind}`] ?? ""}`} style={shown.team ? teamVars(shown.team) : undefined} aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.3 } }}>
                <motion.span className={css.panel_paper} initial={{ scaleX: 0.03 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0.03, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }} />
                <motion.span className={css.panel_roll} initial={{ x: 0 }} animate={{ x: -428 }} exit={{ x: 0, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }}>
                    <Roller side="left" small />
                </motion.span>
                <motion.span className={css.panel_roll} initial={{ x: 0 }} animate={{ x: 428 }} exit={{ x: 0, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }}>
                    <Roller side="right" small />
                </motion.span>
                <motion.span className={css.panel_body} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.3, delay: 0.36 }}>
                    <span className={css.panel_head}>
                        {shown.team ? <PemCircle team={shown.team} className={css.panel_circle} /> : <LotusMark className={css.panel_mark} />}
                        <span className={css.panel_head_text}>
                            <Fit>{shown.head}</Fit>
                        </span>
                    </span>
                    {shown.blocks.map((block, i) => (
                        <motion.span key={i} className={css.panel_block} initial={{ opacity: 0, scale: 1.4, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -2 }} transition={{ duration: 0.34, delay: 0.5 + i * 0.12, ease: STAMP }}>
                            <span className={css.panel_label}>{block.label}</span>
                            <span className={css.panel_value}>
                                <Fit>{block.value}</Fit>
                            </span>
                        </motion.span>
                    ))}
                </motion.span>
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate }) => {
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final", share: 1 };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate, share: 1 };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: penaltyAttempt, small: suddenDeath ? "Sudden" : "Attempt", share: 0 };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "ER", small: "Tiebreak", share: 0 };
    const total = roundTotalOf(s);
    return { tone: point ? "alert" : isPemExtendedRoundNow(s) ? "extended" : "normal", big: displayedRound, small: "Round", share: (Number(displayedRound) || 0) / Math.max(1, total) };
};

const statusRollOf = (s) => {
    if (s.banner) return "gg";
    if (s.tiebreakerPhase === "extended") return "er";
    if (s.tiebreakerPhase === "penalties") return "pens";
    return s.isOvertime ? `ot-${Math.max(1, s.overtimeBlock ?? 1)}` : "regular";
};

export const LotusSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null }) => (
    <div className={`${css.hud} ${css.sets_wrap}`}>
        <div className={`${css.sets} ${extra ? pcss.hud_anchor : ""}`}>
            {extra}
            <span className={`${css.set} ${css.set_bo}`}>
                <span className={css.set_label}>Best of</span>
                <span className={css.set_value}>{bestOf}</span>
            </span>
            {chips.map((chip, i) => {
                const Tag = onSelect ? "button" : "span";
                const selected = selectedIndex === i;
                return (
                    <Tag
                        key={chip.set}
                        type={onSelect ? "button" : undefined}
                        disabled={onSelect ? selected : undefined}
                        onClick={onSelect ? () => onSelect(i) : undefined}
                        className={`${css.set} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
                        style={chip.winnerTeam ? { "--set-color": chip.winnerTeam.color } : undefined}
                    >
                        <span className={css.set_cord} aria-hidden="true" />
                        <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
                        {chip.result ? (
                            <span className={css.set_value}>
                                {chip.result.headStart ? "Adv." : `${chip.result.leftScore}-${chip.result.rightScore}`}
                                {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                            </span>
                        ) : chip.status === "current" ? (
                            <span className={`${css.set_value} ${css.set_live}`}>Live</span>
                        ) : (
                            <span className={css.set_value}>-</span>
                        )}
                        {chip.status === "done" ? <span className={css.set_stamp} aria-hidden="true" /> : null}
                    </Tag>
                );
            })}
        </div>
    </div>
);

const Plaque = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.plaque_wrap}>
        <div className={css.plaque}>
            <span className={css.plaque_live}>Live</span>
            {pemType && pemType !== "none" ? (
                <span className={css.plaque_trophy}>
                    <HudTrophy type={pemType} size={22} />
                </span>
            ) : (
                <LotusMark className={css.plaque_mark} />
            )}
            <span className={css.plaque_event}>
                {eventName}
                <span className={css.plaque_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.plaque_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </div>
        <span className={css.cord} aria-hidden="true" />
        <span className={`${css.cord} ${css.cord_right}`} aria-hidden="true" />
    </div>
);

export function LotusScorebug({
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
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = winnerSideOf(s);
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const inkFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <InkDots kind="pens" side={side} team={team} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <InkDots side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? board.roundWins ?? 0 : board.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
        ink: inkFor(side),
    });

    const status = {
        roll: statusRollOf(view),
        tag: liveTagOf({ s: preview ? { ...view, pendingAction: null } : s, view, point: preview ? null : point, overtimeToWin: preview ? 16 + (view.overtimeBlock - 1) * 3 : overtimeToWin, winnerTeam, celebrate }),
    };

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Plaque eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="lotus" seriesState={s} />
            <LotusScroll
                left={sideProps("left")}
                right={sideProps("right")}
                centre={liveCentre({ s: board, setsToWin, displayedRound: boardRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate })}
                alert={!!point && !s.banner && !flow.swapped}
                ot={!!board.isOvertime && !s.banner}
                extended={isPemExtendedRoundNow(board) && !s.banner}
                stamped={roundWon && !flow.cue && !s.banner ? roundWon : null}
            >
                <Panel cue={flow.cue} />
            </LotusScroll>
            <StatusScroll status={status} />
            {setsToWin > 1 || perksShown ? <LotusSets chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="faceoff" hud={css} seriesState={s} />} /> : null}
        </div>
    );
}

export const LotusRow = ({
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
            ? { tone: "final", big: "Draw", small: "Final", share: 1 }
            : { tone: "gg", big: "GG", small: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView, share: 1 }
        : penalties
            ? { tone: "tiebreak", big: attempts, small: attempts === 1 ? "Attempt" : "Attempts", share: 0 }
            : { tone: label ? "alert" : extended ? "extended" : "normal", big: roundNumber, small: "Round", share: round / Math.max(24, round) };

    const tag = rowTagOf({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber });

    const inkFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        const team = side === "left" ? leftTeam : rightTeam;
        if (penalties) {
            return <InkDots kind="pens" side={side} team={team} total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)} results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []} opacity={opacity} />;
        }
        return <InkDots side={side} team={team} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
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
        ink: inkFor(side),
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <LotusScroll
                    left={sideProps("left")}
                    right={sideProps("right")}
                    centre={centre}
                    alert={!!label && !ggBanner}
                    extended={!!extended && !ggBanner}
                    tag={tag}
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

export const LotusBoard = ({ leftTeam, rightTeam, leftScore, rightScore, setLinesTotal = 0, leftSets = 0, rightSets = 0, leftGlow = false, rightGlow = false, roundsPlayed = null, roundsLabel = "Rounds", ggBanner = null }) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { tone: "gg", big: "GG", small: "Series", team: ggTeam, celebrate: false, share: 1 }
        : roundsPlayed != null
            ? { tone: "normal", big: roundsPlayed, small: roundsLabel, share: 1 }
            : { tone: "tiebreak", big: "ER", small: "Extended", share: 0 };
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
            <LotusScroll left={sideProps("left")} right={sideProps("right")} centre={centre} />
        </div>
    );
};

const SealRow = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={`${css.hud} ${css.stamps}`}>
        {rounds.map((round, i) => {
            const revealed = i < revealedCount && !!round.winner;
            const isNext = !revealed && i === revealedCount;
            const team = round.winner === "left" ? leftTeam : rightTeam;
            const isClinch = revealed && clinchIndex === i;
            const faded = revealed && !!decidedWinner && round.winner !== decidedWinner;
            const clickable = revealed && !!onTileClick && !!round.roundKey;
            const Slot = clickable ? "button" : "span";
            return (
                <Slot
                    key={round.label}
                    type={clickable ? "button" : undefined}
                    data-ext-round-key={round.roundKey ?? undefined}
                    onClick={clickable ? () => onTileClick(round) : undefined}
                    title={revealed ? (clickable ? `Go to Round ${round.roundNumber}` : `${round.title}: Team ${team?.name}`) : round.title}
                    className={`${css.stamp_slot} ${isNext ? css.stamp_next : ""} ${clickable ? css.stamp_link : ""} ${isClinch ? css.stamp_clinch : ""}`}
                    style={revealed ? teamVars(team) : undefined}
                >
                    <span className={css.stamp_label}>{round.label}</span>
                    <span className={css.stamp_box}>
                        <AnimatePresence initial={false}>
                            {revealed ? (
                                <motion.span key="stamp" className={css.stamp} initial={animate ? { scale: 1.6, rotate: -18, opacity: 0 } : false} animate={{ scale: 1, rotate: i % 2 ? 4 : -4, opacity: faded ? 0.45 : 1 }} transition={{ duration: 0.4, ease: STAMP }}>
                                    <PemCircle team={team} className={css.stamp_circle} />
                                </motion.span>
                            ) : (
                                <motion.span key="blank" className={css.stamp_blank} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                                    ?
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </span>
                    <span className={css.stamp_name}>{revealed ? team?.name : " "}</span>
                    {revealed && round.miniLeft != null && round.miniRight != null ? (
                        <span className={css.stamp_minis}>
                            {round.miniLeft}:{round.miniRight}
                        </span>
                    ) : null}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.stamp_minis}>Round {round.roundNumber}</span> : null}
                    {isClinch ? <span className={css.stamp_clinch_tag}>Clinched</span> : null}
                </Slot>
            );
        })}
    </div>
);

export const LotusErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <Roller side="left" small />
        <div className={css.er_track_paper}>
            <SealRow {...props} />
        </div>
        <Roller side="right" small />
    </div>
);

export const LotusExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const end = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <div className={`${css.er_end} ${er.decided ? (er.decided === side ? css.er_end_won : css.er_end_lost) : ""}`} style={teamVars(team)}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.er_end_circle} />
                </HudPickSpot>
                <span className={css.er_end_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.er_end_seal}>
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={score} initial={{ opacity: 0, scale: 1.5, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: STAMP }}>
                            {score}
                        </motion.span>
                    </AnimatePresence>
                </span>
            </div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <span className={css.er_waves} aria-hidden="true" />
            <motion.div className={css.er_panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <Plaque eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <div className={css.er_scroll}>
                    <Roller side="left" />
                    <motion.div className={css.er_paper} initial={{ scaleX: 0.05 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, ease: EASE }}>
                        <span className={css.paper_fibre} aria-hidden="true" />
                        <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                        <div className={css.er_body}>
                            {end("left")}
                            <SealRow rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                            {end("right")}
                        </div>
                        <span className={css.er_compared}>
                            Compared {er.revealedCount} / {er.total}
                        </span>
                    </motion.div>
                    <Roller side="right" />
                </div>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_cord} aria-hidden="true" />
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

export const LotusDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <motion.div
                key={side.side}
                className={`${css.ema} ${side.side === "right" ? css.ema_right : ""} ${side.good === true ? css.ema_win : side.good === false ? css.ema_loss : ""}`}
                style={teamVars(side.team)}
                initial={{ opacity: 0, rotate: side.side === "right" ? 6 : -6, y: -10 }}
                animate={{ opacity: 1, rotate: side.side === "right" ? 2 : -2, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
            >
                <span className={css.ema_string} aria-hidden="true" />
                <span className={css.ema_team}>{side.team?.name}</span>
                <span className={css.ema_value}>
                    {side.good === true ? (
                        <svg className={css.ema_brush} viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M3 22 C14 8 40 5 62 7 C86 4 108 6 117 12 C112 16 118 20 110 26 C92 31 70 27 52 30 C34 33 14 31 3 22 Z" />
                        </svg>
                    ) : null}
                    <span className={css.ema_number}>{side.value.toFixed(2)}</span>
                </span>
                <span className={css.ema_caption}>{lowerFirst(side.caption)}</span>
                {side.good === true ? (
                    <motion.span className={css.ema_stamp} aria-hidden="true" initial={{ opacity: 0, scale: 1.8, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} transition={{ duration: 0.35, delay: 0.35, ease: STAMP }}>
                        <FaCheck />
                    </motion.span>
                ) : null}
            </motion.div>
        ))}
        <span className={css.duel_knot} data-winner={winner} aria-hidden="true">
            <DuelSign winner={winner} size={17} />
        </span>
    </div>
);

export function LotusIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone, official = false }) {
    const { vw } = useScene();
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
    const out = { duration: 0.22, ease: "easeIn" };
    const roll = { duration: 0.5, ease: EASE };

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="lotus-intro" className={`${css.hud} ${css.intro}`} onClick={() => setOpen(false)} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.5 } }}>
                    <span className={css.intro_waves} aria-hidden="true" />
                    <span className={css.intro_petals} aria-hidden="true">
                        {INTRO_PETALS.map((petal, i) => (
                            <motion.svg key={i} className={css.intro_petal} viewBox="-12 -52 24 54" style={{ left: `${petal.x}%`, top: `${petal.y * 0.4 - 10}%` }} initial={{ opacity: 0, y: 0, rotate: petal.x * 3 }} animate={{ opacity: [0, 0.8, 0.8, 0], y: 340 + petal.y * 2, rotate: petal.x * 3 + 160 }} transition={{ duration: INTRO_MS / 1000, delay: petal.d * 2, ease: "linear" }}>
                                <path d={PETAL} />
                            </motion.svg>
                        ))}
                    </span>
                    <div className={css.intro_scroll}>
                        <motion.span className={css.intro_paper} initial={{ scaleX: 0.04 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0.04, transition: roll }} transition={{ duration: 1, delay: 0.25, ease: EASE }}>
                            <span className={css.paper_fibre} />
                        </motion.span>
                        <motion.span className={css.intro_roll} initial={{ x: 0 }} animate={{ x: vw(-46) }} exit={{ x: 0, transition: roll }} transition={{ duration: 1, delay: 0.25, ease: EASE }}>
                            <Roller side="left" />
                        </motion.span>
                        <motion.span className={css.intro_roll} initial={{ x: 0 }} animate={{ x: vw(46) }} exit={{ x: 0, transition: roll }} transition={{ duration: 1, delay: 0.25, ease: EASE }}>
                            <Roller side="right" />
                        </motion.span>
                        <motion.div className={css.intro_body} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.4, delay: 0.95 }}>
                            <span className={css.intro_kicker}>
                                <LotusMark className={css.intro_mark} />
                                {official ? "Official match" : "Lotus match"}
                            </span>
                            <span className={css.intro_event}>
                                {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={44} /> : null}
                                {eventName}
                                <span className={css.plaque_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_sub}>
                                {stageText} · Best of {setsToWin * 2 - 1}
                            </span>
                            <div className={css.intro_teams}>
                                {[
                                    ["left", left],
                                    ["right", right],
                                ].map(([side, team], i) => (
                                    <motion.div key={side} className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 1.2 + i * 0.12, ease: EASE }}>
                                        <motion.span className={css.intro_seal} initial={{ scale: 1.7, rotate: side === "left" ? -20 : 20, opacity: 0 }} animate={{ scale: 1, rotate: side === "left" ? -4 : 4, opacity: 1 }} transition={{ duration: 0.4, delay: 1.45 + i * 0.12, ease: STAMP }}>
                                            <HudPickSpot side={side} hud="intro">
                                                <PemCircle team={team} className={css.intro_circle} />
                                            </HudPickSpot>
                                        </motion.span>
                                        <span className={css.intro_name}>
                                            <Fit>{team?.name}</Fit>
                                        </span>
                                        <IntroHome team={team} className={css.intro_home} />
                                    </motion.div>
                                ))}
                                <motion.span className={css.intro_vs} initial={{ opacity: 0, scale: 2, rotate: -25 }} animate={{ opacity: 1, scale: 1, rotate: -6 }} transition={{ duration: 0.4, delay: 1.85, ease: STAMP }}>
                                    VS
                                </motion.span>
                            </div>
                            <span className={css.intro_cord}>
                                <motion.span className={css.intro_cord_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 2000) / 1000, delay: 1.9, ease: "linear" }} />
                            </span>
                        </motion.div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
