import { useEffect, useRef, useState } from "react";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCaretLeft, FaCaretRight, FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark, FaFire } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Faceoff.module.css";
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
import {
    STINGER_MIN_MS,
    buildPemSetChips,
    getPemHalfIndex,
    getPemPenaltyWindow,
    isFreshPemSeries,
    isPemExtendedRoundNow,
    otPreviewRound,
    otPreviewState,
    pemOvertimeName,
    pemSetLabel,
    pemTextOn,
    useOtMorphPreview,
} from "./pemHud.js";
import { trShort } from "../../../../i18n/translate.js";

const REGULATION_ROUNDS = 24;
const OT_ROUNDS = 6;
const STREAK_MIN = 5;
const MORPH_MS = 480;
const ROUND_BANNER_MS = 1500;
const INTRO_MS = 3600;
const EASE = [0.22, 1, 0.36, 1];
const ORANGE = "#ff5500";
const OT_FILL = "#f2a516";
const ER_FILL = "#2f9bff";

const roundTotal = (s) => REGULATION_ROUNDS + (s.isOvertime ? Math.max(1, s.overtimeBlock ?? 1) * OT_ROUNDS : 0);

const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": pemTextOn(team?.color),
});

const arcPath = (r, from, to) => {
    const point = (angle) => `${(28 + r * Math.cos(angle)).toFixed(2)} ${(28 + r * Math.sin(angle)).toFixed(2)}`;
    return `M${point(from)} A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${point(to)}`;
};

const Ring = ({ total, lit, animated = true }) => {
    const count = Math.max(1, total);
    const step = (Math.PI * 2) / count;
    const gap = count > 1 ? 0.34 : 0;
    return (
        <svg className={css.ring} viewBox="0 0 56 56" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => {
                const from = -Math.PI / 2 + i * step + gap / 2;
                const d = count === 1 ? "M28 3 A25 25 0 1 1 27.99 3" : arcPath(25, from, from + step - gap);
                return (
                    <g key={i}>
                        <path d={d} className={css.ring_track} />
                        <motion.path d={d} className={css.ring_lit} initial={false} animate={{ opacity: i < lit ? 1 : 0 }} transition={{ duration: animated ? 0.45 : 0, ease: EASE }} />
                    </g>
                );
            })}
        </svg>
    );
};

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        <AnimatePresence initial={false}>
            {result ? (
                <motion.span
                    key={result}
                    className={css.pen_mark}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.1, ease: [0.3, 1.5, 0.5, 1] }}
                >
                    {result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </motion.span>
            ) : null}
        </AnimatePresence>
    </span>
);

const Pips = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => (
    <span className={`${css.pips} ${side === "right" ? css.pips_right : ""} ${total > 5 ? css.pips_many : ""}`} style={{ opacity, ...teamVars(team) }}>
        {kind === "pens"
            ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
            : Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.pip}>
                    <span className={`${css.pip_fill} ${i < lit ? css.pip_lit : ""}`} />
                </span>
            ))}
    </span>
);

const subOf = ({ roundWon, streak, finale, setsTotal, setsLit }) => {
    if (finale === "won") return { key: "victory", tone: "won", text: "Victory" };
    if (finale === "lost") return { key: "defeat", tone: "lost", text: "Defeat" };
    if (roundWon) return { key: `won-${roundWon}`, tone: "won", text: "Won the round" };
    if (streak >= STREAK_MIN) return { key: "streak", tone: "streak", text: `${streak} round streak`, fire: true };
    if (!setsTotal) return { key: "none", tone: "plain", text: "\u00a0" };
    return { key: "sets", tone: "plain", text: setsTotal > 1 ? `${setsLit} / ${setsTotal} sets` : "Single set" };
};

const Card = ({ side, team, setsTotal = 0, setsLit = 0, streak = 0, roundWon = null, finale = null, celebrate = false, result = null, cheat = false, animated = true }) => {
    const sub = subOf({ roundWon, streak, finale, setsTotal, setsLit });
    const dir = side === "left" ? 1 : -1;
    return (
        <div className={`${css.card} ${side === "right" ? css.card_right : ""} ${finale ? css[`card_${finale}`] : ""}`} style={teamVars(team)}>
            <span className={css.card_accent} aria-hidden="true" />
            {finale === "won" ? (
                <motion.span
                    className={css.card_glow}
                    aria-hidden="true"
                    initial={celebrate ? { opacity: 0, x: -40 * dir } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                />
            ) : null}
            <span className={css.avatar}>
                <Ring total={setsTotal || 1} lit={finale === "won" && setsTotal <= 1 ? 1 : setsLit} animated={animated} />
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="faceoff" />
                {result ? (
                    <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span>
                ) : null}
            </span>
            <span className={css.card_text}>
                <span className={css.card_name_row}>
                    {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                    <span className={css.card_name}>
                        <Fit>{team?.name}</Fit>
                    </span>
                </span>
                <span className={css.card_sub}>
                    <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                            key={sub.key}
                            className={`${css.sub} ${css[`sub_${sub.tone}`] ?? ""}`}
                            initial={animated ? { y: "100%", opacity: 0 } : false}
                            animate={{ y: "0%", opacity: 1 }}
                            exit={animated ? { y: "-100%", opacity: 0, transition: { duration: 0.18, ease: "easeIn" } } : { opacity: 0, transition: { duration: 0 } }}
                            transition={{ duration: 0.3, ease: EASE }}
                        >
                            {sub.fire ? <FaFire className={css.sub_fire} aria-hidden="true" /> : null}
                            {sub.text}
                        </motion.span>
                    </AnimatePresence>
                </span>
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Score = ({ value, lead, animated = true, finale = null, side = null, team = null }) => (
    <span className={`${css.score_box} ${lead ? css.score_lead : ""} ${finale ? css[`score_${finale}`] : ""} ${side ? css[`score_${side}`] : ""}`} style={team ? teamVars(team) : undefined}>
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
                key={value}
                className={css.score}
                initial={animated ? { y: "55%", opacity: 0 } : false}
                animate={{ y: "0%", opacity: 1 }}
                exit={animated ? { y: "-55%", opacity: 0 } : undefined}
                transition={{ duration: 0.32, ease: EASE }}
            >
                {value}
            </motion.span>
        </AnimatePresence>
    </span>
);

const Centre = ({ tone, big, bigKey = null, small, team, progress = null, celebrate = true, onSmallClick = null }) => (
    <div className={`${css.centre} ${css[`centre_${tone}`] ?? ""}`} style={tone === "gg" ? { "--gg-fill": team?.gradient ?? team?.color, color: pemTextOn(team?.color) } : undefined}>
        {tone === "gg" ? (
            <motion.span className={css.gg_fill} aria-hidden="true" initial={celebrate ? { scaleY: 0 } : false} animate={{ scaleY: 1 }} transition={{ duration: 0.5, ease: EASE }} />
        ) : null}
        {big != null ? (
            <motion.span
                key={`b-${tone}-${bigKey ?? (typeof big === "string" || typeof big === "number" ? big : "node")}`}
                className={css.centre_big}
                initial={tone === "gg" ? (celebrate ? { scale: 1.6, opacity: 0 } : false) : { opacity: 0, y: 6 }}
                animate={tone === "gg" ? { scale: 1, opacity: 1 } : { opacity: 1, y: 0 }}
                transition={tone === "gg" ? { duration: 0.45, delay: celebrate ? 0.18 : 0, ease: [0.3, 1.4, 0.5, 1] } : { duration: 0.22, ease: EASE }}
            >
                <Fit>{big}</Fit>
            </motion.span>
        ) : null}
        {small ? (
            onSmallClick ? (
                <button type="button" className={`${css.centre_small} ${css.centre_link}`} onClick={onSmallClick} title="Show this round in the Extended Rounds">
                    {small}
                </button>
            ) : (
                <span className={css.centre_small}>{small}</span>
            )
        ) : null}
        {progress != null ? (
            <span className={css.progress} aria-hidden="true">
                <motion.span className={css.progress_fill} initial={false} animate={{ scaleX: Math.max(0, Math.min(1, progress)) }} transition={{ duration: 0.5, ease: EASE }} />
            </span>
        ) : null}
    </div>
);

const OffWing = ({ side, team, setsTotal = 0, setsLit = 0, streak = 0, roundWon = null, finale = null, celebrate = false, result = null, cheat = false, animated = true }) => {
    const sub = subOf({ roundWon, streak, finale, setsTotal, setsLit });
    const dir = side === "left" ? 1 : -1;
    const gems = setsTotal;
    const litGems = finale === "won" && setsTotal <= 1 ? 1 : setsLit;
    return (
        <div className={`${css.ow} ${side === "right" ? css.ow_right : ""} ${finale ? css[`ow_${finale}`] : ""}`} style={teamVars(team)}>
            <span className={css.ow_skin} aria-hidden="true">
                <span className={css.ow_blade} />
                {finale === "won" ? (
                    <motion.span
                        className={css.ow_flare}
                        initial={celebrate ? { opacity: 0, x: -60 * dir } : false}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease: EASE }}
                    />
                ) : null}
                {finale === "won" && celebrate ? (
                    <motion.span
                        className={css.ow_sweep}
                        initial={{ x: dir > 0 ? "-120%" : "360%", opacity: 1 }}
                        animate={{ x: dir > 0 ? "360%" : "-120%", opacity: 1 }}
                        transition={{ duration: 0.95, delay: 0.32, ease: [0.45, 0, 0.25, 1] }}
                    />
                ) : null}
            </span>
            <span className={css.ow_avatar}>
                <PemCircle team={team} className={css.ow_circle} />
                <HudPick side={side} hud="faceoff" />
                {result ? (
                    <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span>
                ) : null}
            </span>
            <span className={css.ow_text}>
                <span className={css.ow_name}>
                    {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                    <span className={css.ow_name_text}>
                        <Fit>{team?.name}</Fit>
                    </span>
                </span>
                <span className={css.ow_line}>
                    <span className={css.ow_gems} aria-hidden="true">
                        {Array.from({ length: gems }, (_, i) => (
                            <motion.span
                                key={i}
                                className={css.ow_gem}
                                initial={false}
                                animate={{ opacity: i < litGems ? 1 : 0.2, scale: i < litGems ? 1 : 0.8 }}
                                transition={{ duration: animated ? 0.4 : 0, ease: EASE }}
                            />
                        ))}
                    </span>
                    <span className={css.ow_sub}>
                        <AnimatePresence initial={false} mode="popLayout">
                            <motion.span
                                key={sub.key}
                                className={`${css.sub} ${css[`sub_${sub.tone}`] ?? ""}`}
                                initial={animated ? { y: "100%", opacity: 0 } : false}
                                animate={{ y: "0%", opacity: 1 }}
                                exit={animated ? { y: "-100%", opacity: 0, transition: { duration: 0.18, ease: "easeIn" } } : { opacity: 0, transition: { duration: 0 } }}
                                transition={{ duration: 0.3, ease: EASE }}
                            >
                                {sub.fire ? <FaFire className={css.sub_fire} aria-hidden="true" /> : null}
                                {sub.text}
                            </motion.span>
                        </AnimatePresence>
                    </span>
                </span>
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const GG_SHARDS = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2 + 0.18;
    const reach = 1 + (i % 3) * 0.28;
    return { x: Math.cos(angle) * 190 * reach, y: Math.sin(angle) * 74 * reach, r: (angle * 180) / Math.PI + 90, d: (i % 4) * 0.04 };
});

const GgBurst = ({ team }) => (
    <span className={css.ggb} style={teamVars(team)} aria-hidden="true">
        <motion.span className={css.ggb_flash} initial={{ opacity: 0.9, scale: 0.6 }} animate={{ opacity: 0, scale: 1.25 }} transition={{ duration: 0.75, delay: 0.14, ease: "easeOut" }} />
        <motion.span className={css.ggb_ring} initial={{ opacity: 0.95, scale: 0.7 }} animate={{ opacity: 0, scale: 3.1 }} transition={{ duration: 0.9, delay: 0.16, ease: [0.2, 0.7, 0.3, 1] }} />
        <motion.span className={`${css.ggb_ring} ${css.ggb_ring_2}`} initial={{ opacity: 0.9, scale: 0.7 }} animate={{ opacity: 0, scale: 2.4 }} transition={{ duration: 0.9, delay: 0.34, ease: [0.2, 0.7, 0.3, 1] }} />
        {GG_SHARDS.map((shard, i) => (
            <motion.span
                key={i}
                className={css.ggb_shard}
                initial={{ x: 0, y: 0, rotate: shard.r, opacity: 1, scale: 1.1 }}
                animate={{ x: shard.x, y: shard.y, rotate: shard.r, opacity: 0, scale: 0.35 }}
                transition={{ duration: 0.85, delay: 0.18 + shard.d, ease: [0.15, 0.8, 0.3, 1] }}
            />
        ))}
    </span>
);

export const FaceoffBar = ({ left, right, centre, alert = false, className = "", official = false, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const Side = official ? OffWing : Card;
    const burst = official && centre.tone === "gg" && centre.celebrate !== false;
    return (
        <div className={`${css.bar_wrap} ${className}`}>
            <div className={`${css.bar} ${centre.tone === "gg" ? css.bar_gg : ""}`}>
                <span className={`${css.bar_alert} ${alert ? css.bar_alert_on : ""}`} aria-hidden="true" />
                <Side side="left" {...left} />
                <Score value={left.score} lead={leftScore >= rightScore} animated={left.animated !== false} finale={left.finale} side="left" team={left.team} />
                <Centre {...centre} />
                <Score value={right.score} lead={rightScore >= leftScore} animated={right.animated !== false} finale={right.finale} side="right" team={right.team} />
                <Side side="right" {...right} />
                {burst ? <GgBurst team={centre.team} /> : null}
            </div>
            {children}
        </div>
    );
};

const Strip = ({ left, right, tag, morphKey = null }) => (
    <div className={css.strip}>
        <span className={css.strip_side}>{left}</span>
        <span className={css.strip_slot}>
            <AnimatePresence initial={false} custom={morphKey === tag.key}>
                <motion.span
                    key={tag.key}
                    className={`${css.tag} ${css[`tag_${tag.tone}`] ?? ""}`}
                    style={tag.team ? teamVars(tag.team) : undefined}
                    variants={{
                        hidden: { y: -12, opacity: 0 },
                        shown: { y: 0, opacity: 1, transition: { duration: 0.3, delay: tag.delay ?? 0, ease: EASE } },
                        gone: (instant) => (instant ? { opacity: 0, transition: { duration: 0 } } : { y: 12, opacity: 0, transition: { duration: 0.2, ease: "easeIn" } }),
                    }}
                    initial={morphKey === tag.key ? false : "hidden"}
                    animate="shown"
                    exit="gone"
                >
                    {tag.tone === "plain" || tag.tone === "extended" ? null : <span className={css.tag_dot} aria-hidden="true" />}
                    <span className={css.tag_text}>
                        <Fit>{tag.text}</Fit>
                    </span>
                </motion.span>
            </AnimatePresence>
        </span>
        <span className={`${css.strip_side} ${css.strip_side_right}`}>{right}</span>
    </div>
);

const faceoffCue = (s, setsToWin) => {
    const total = setsToWin * 2 - 1;
    const set = s.setNumber ?? 1;
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const block = s.isOvertime ? Math.max(0, s.overtimeBlock ?? 0) : 0;

    if (s.tiebreakerPhase === "extended" || s.pendingAction?.type === "START_EXTENDED") {
        return {
            key: `er-${set}`,
            fill: ER_FILL,
            head: `Still tied ${rw}-${rl}`,
            blocks: [
                { value: "Extended Rounds", label: "Next up" },
                { value: 4, label: "First to" },
            ],
        };
    }

    const action = s.pendingAction;
    if (!action) return null;

    if (action.type === "NEXT_SET" || action.type === "NEXT_SET_AFTER_PENALTIES") {
        const pens = action.type === "NEXT_SET_AFTER_PENALTIES";
        const leftWon = pens ? (s.penaltyLeftScore ?? 0) > (s.penaltyRightScore ?? 0) : rw >= rl;
        const winner = leftWon ? s.leftTeam : s.rightTeam;
        return {
            key: action.executeAt,
            team: winner,
            head: `${winner?.name} won ${pemSetLabel(set, total)}`,
            blocks: [
                pens ? { value: `${s.penaltyLeftScore ?? 0}-${s.penaltyRightScore ?? 0}`, label: "Penalties" } : { value: `${rw}-${rl}`, label: "Set score" },
                { value: pemSetLabel(set + 1, total), label: "Next up" },
            ],
        };
    }

    if (action.type === "NEXT_OT") {
        return {
            key: action.executeAt,
            fill: OT_FILL,
            head: `Tied ${rw}-${rl}`,
            blocks: [
                { value: pemOvertimeName(block + 1), label: "Next up" },
                { value: 16 + block * 3, label: "First to" },
            ],
        };
    }

    return null;
};

const OffPanel = ({ shown, fill, ink }) => (
    <motion.div
        key={shown.key}
        className={css.op}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.26, ease: "easeIn" } }}
        transition={{ duration: 0.16 }}
    >
        <motion.span className={css.op_side} initial={{ x: -70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.42, ease: EASE }}>
            <span className={css.op_skin} style={{ background: fill }} />
            {shown.team ? <PemCircle team={shown.team} className={css.op_circle} /> : null}
            <span className={css.op_head} style={{ color: ink }}>
                <Fit>{shown.head}</Fit>
            </span>
        </motion.span>
        <motion.span className={css.op_core} initial={{ scale: 0.55, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, delay: 0.08, ease: [0.3, 1.4, 0.5, 1] }}>
            <span className={css.op_value}>
                <Fit>{shown.blocks[0]?.value}</Fit>
            </span>
            <span className={css.op_label}>{shown.blocks[0]?.label}</span>
        </motion.span>
        <motion.span className={`${css.op_side} ${css.op_side_right}`} initial={{ x: 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.42, delay: 0.12, ease: EASE }}>
            <span className={css.op_skin} />
            <span className={css.op_block}>
                <span className={css.op_value}>
                    <Fit>{shown.blocks[1]?.value}</Fit>
                </span>
                <span className={css.op_label}>{shown.blocks[1]?.label}</span>
            </span>
        </motion.span>
    </motion.div>
);

const Panel = ({ seriesState, setsToWin, official = false }) => {
    const action = seriesState.pendingAction;
    const [timed, setTimed] = useState(null);

    useEffect(() => {
        if (!action?.executeAt) return undefined;
        const remaining = action.executeAt - Date.now();
        const cue = faceoffCue(seriesState, setsToWin);
        if (!cue || remaining < STINGER_MIN_MS) return undefined;
        const at = action.executeAt;
        setTimed({ ...cue, at });
        const timer = setTimeout(() => setTimed(null), Math.max(0, remaining - 60));
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    const extended = seriesState.tiebreakerPhase === "extended" ? faceoffCue(seriesState, setsToWin) : null;
    const shown = (timed && action?.executeAt === timed.at ? timed : null) ?? extended;
    const fill = shown ? shown.fill ?? shown.team?.gradient ?? shown.team?.color : null;
    const ink = shown ? pemTextOn(shown.fill ?? shown.team?.color) : null;

    if (official) return <AnimatePresence>{shown ? <OffPanel shown={shown} fill={fill} ink={ink} /> : null}</AnimatePresence>;

    return (
        <AnimatePresence>
            {shown ? (
                <motion.div
                    key={shown.key}
                    className={css.panel}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.985, transition: { duration: 0.26, ease: "easeIn" } }}
                    transition={{ duration: 0.36, ease: EASE }}
                >
                    <span className={css.panel_head} style={{ background: fill, color: ink }}>
                        {shown.team ? <PemCircle team={shown.team} className={css.panel_circle} /> : null}
                        <span className={css.panel_head_text}>
                            <Fit>{shown.head}</Fit>
                        </span>
                    </span>
                    {shown.blocks.map((block, i) => (
                        <motion.span
                            key={i}
                            className={css.panel_block}
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: 0.16 + i * 0.08, ease: EASE }}
                        >
                            <span className={css.panel_value}>
                                <Fit>{block.value}</Fit>
                            </span>
                            <span className={css.panel_label}>{block.label}</span>
                        </motion.span>
                    ))}
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

const halfText = (s) => (getPemHalfIndex(s) === 0 ? "First half" : "Second half");

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate = true }) => {
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final" };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: `Attempt ${penaltyAttempt}`, small: suddenDeath ? "Sudden death" : "Penalties" };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "Extended", small: "Tiebreaker" };
    const total = roundTotal(s);
    return { tone: point ? "alert" : isPemExtendedRoundNow(s) ? "extended" : "normal", big: `Round ${displayedRound}`, small: `of ${total}`, progress: (Number(displayedRound) || 0) / total };
};

export const FaceoffSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, official = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live });
    return (
        <div ref={rowRef} className={`${css.hud} ${css.sets_wrap} ${official === true || official === "faceoff" ? css.oh : ""}`}>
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
                                    {chip.result.leftScore}-{chip.result.rightScore}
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

const OffTop = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.ot}>
        <span className={css.ot_plate}>
            <span className={css.top_live}>
                <span className={css.top_live_dot} aria-hidden="true" />
                Live
            </span>
            {pemType && pemType !== "none" ? (
                <span className={css.top_trophy}>
                    <HudTrophy type={pemType} size={26} />
                </span>
            ) : null}
            <span className={css.ot_event}>
                {eventName}
                <span className={css.top_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.ot_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </span>
    </div>
);

const Top = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.top}>
        <span className={css.top_live}>
            <span className={css.top_live_dot} aria-hidden="true" />
            Live
        </span>
        {pemType && pemType !== "none" ? (
            <span className={css.top_trophy}>
                <HudTrophy type={pemType} size={22} />
            </span>
        ) : null}
        <span className={css.top_event}>
            {eventName}
            <span className={css.top_number}>{eventNumber}</span>
        </span>
        {stageText ? (
            <span className={css.top_stage}>
                <FitText>{stageText}</FitText>
            </span>
        ) : null}
    </div>
);

const useRoundWon = (s) => {
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const gamble = `${s.miniWins ?? 0}|${s.miniLosses ?? 0}|${s.lastMultiplierLeft ?? ""}|${s.lastMultiplierRight ?? ""}|${s.roundNumber ?? 0}`;
    const prevRef = useRef([rw, rl, gamble]);
    const [won, setWon] = useState(null);

    useEffect(() => {
        const [pw, pl, pg] = prevRef.current;
        prevRef.current = [rw, rl, gamble];
        const side = rw === pw + 1 && rl === pl ? "left" : rl === pl + 1 && rw === pw ? "right" : null;
        if (side && !s.banner && s.tiebreakerPhase === "idle") {
            const key = `${side}-${s.setNumber ?? 1}-${rw}-${rl}`;
            setWon({ side, key });
            const timer = setTimeout(() => setWon((cur) => (cur?.key === key ? null : cur)), ROUND_BANNER_MS);
            return () => clearTimeout(timer);
        }
        if (rw !== pw || rl !== pl || gamble !== pg) setWon(null);
        return undefined;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rw, rl, gamble]);

    return won;
};

export function FaceoffScorebug({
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
    official = false,
}) {
    const perksShown = useHudPerksShown();
    const s = seriesState;
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const roundShown = preview ? otPreviewRound(s) : displayedRound;
    const squaresShown = preview ? 10 : displayedMiniSquares;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current;
    const roundWon = useRoundWon(s);
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = s.banner && !s.banner.tie ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null;
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const pipsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <Pips kind="pens" side={side} team={team} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <Pips side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? s.roundWins ?? 0 : s.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        roundWon: roundWon?.side === side && !preview && !s.banner ? roundWon.key : null,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
    });

    const prevActionRef = useRef(s.pendingAction?.type ?? null);
    const nextTagKey = s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner ? `ot-${Math.max(1, s.overtimeBlock ?? 1)}` : null;
    const fromMorph = prevActionRef.current === "NEXT_OT" && !s.pendingAction;
    const morphTagRef = useRef(null);
    if (fromMorph && nextTagKey) morphTagRef.current = nextTagKey;

    useEffect(() => {
        prevActionRef.current = s.pendingAction?.type ?? null;
    });

    let tag;
    if (s.banner && !s.banner.tie) {
        tag = { key: "gg", tone: "gg", text: `Team ${winnerTeam?.name} wins the series`, team: winnerTeam, delay: celebrate ? 0.45 : 0 };
    } else if (s.banner) {
        tag = { key: "draw", tone: "plain", text: "Series drawn" };
    } else if (isPens && !s.penaltyResolved) {
        const side = s.penaltyTurn;
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        tag = { key: `shoot-${side}`, tone: "shoot", text: side === "left" ? `◀ Team ${team?.name} shoots` : `Team ${team?.name} shoots ▶`, team };
    } else if (point && s.tiebreakerPhase === "idle") {
        tag = { key: `point-${point.label}`, tone: "alert", text: point.label };
    } else if (s.isOvertime && s.tiebreakerPhase === "idle" && s.pendingAction?.type !== "NEXT_OT") {
        const block = Math.max(1, s.overtimeBlock ?? 1);
        tag = { key: `ot-${block}`, tone: "ot", text: `${pemOvertimeName(block)} · First to ${overtimeToWin}` };
    } else if (s.tiebreakerPhase === "extended") {
        tag = { key: "er", tone: "plain", text: "Extended Rounds" };
    } else if (isPens) {
        tag = { key: "pens", tone: "plain", text: "Penalties" };
    } else {
        tag = { key: `half-${halfText(view)}-${isPemExtendedRoundNow(view)}`, tone: isPemExtendedRoundNow(view) ? "extended" : "plain", text: isPemExtendedRoundNow(view) ? "Extended round" : halfText(view) };
    }

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""} ${official ? css.oh : ""}`}>
            {setsToWin > 1 || perksShown ? <FaceoffSets live chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="faceoff" hud={css} seriesState={s} />} /> : null}
            {official ? (
                <OffTop eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            ) : (
                <Top eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            )}
            <LiveCondition hud={official ? "faceoff_off" : "faceoff"} seriesState={s} />
            <FaceoffBar
                official={official}
                left={sideProps("left")}
                right={sideProps("right")}
                centre={liveCentre({ s: view, setsToWin, displayedRound: roundShown, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate })}
                alert={!!point}
            >
                <Strip left={pipsFor("left")} right={pipsFor("right")} tag={tag} morphKey={morphTagRef.current} />
                <Panel seriesState={s} setsToWin={setsToWin} official={official} />
            </FaceoffBar>
        </div>
    );
}

export const FaceoffRow = ({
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
    official = null,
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
            : { tone: "gg", big: "GG", small: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView }
        : penalties
            ? { tone: "tiebreak", big: `${attempts} ${attempts === 1 ? "Attempt" : "Attempts"}`, small: "Penalties" }
            : {
                tone: label ? "alert" : extended ? "extended" : "normal",
                big: winner ? (
                    <span className={css.winner}>
                        {winnerSide === "left" ? <FaCaretLeft aria-hidden="true" /> : null}
                        {winner.name}
                        {winnerSide === "right" ? <FaCaretRight aria-hidden="true" /> : null}
                    </span>
                ) : `Round ${roundNumber}`,
                small: `Round ${roundNumber}`,
            };

    const tag = ggBanner && !ggBanner.tie
        ? { key: "gg", tone: "gg", text: `Team ${ggTeam?.name} wins the series`, team: ggTeam }
        : penalties
            ? { key: "pens", tone: "plain", text: "Penalties" }
            : label
                ? { key: "point", tone: "alert", text: label }
                : extended
                    ? { key: "ext", tone: "extended", text: "Extended round" }
                    : { key: "round", tone: "plain", text: winner ? `Team ${winner.name} won the round` : `Round ${roundNumber}` };

    const pipsFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        const team = side === "left" ? leftTeam : rightTeam;
        if (penalties) {
            return (
                <Pips
                    kind="pens"
                    side={side}
                    team={team}
                    total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)}
                    results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []}
                    opacity={opacity}
                />
            );
        }
        return <Pips side={side} team={team} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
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
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row} ${official === "faceoff" ? css.oh : ""}`}>
                <FaceoffBar left={sideProps("left")} right={sideProps("right")} centre={centre} alert={!!label} official={official === "faceoff"}>
                    <Strip left={pipsFor("left")} right={pipsFor("right")} tag={tag} morphKey={tag.key} />
                    {extended?.onClick ? (
                        <button type="button" className={css.er_link} onClick={extended.onClick} title="Show this round in the Extended Rounds">
                            Extended Round
                        </button>
                    ) : null}
                </FaceoffBar>
            </div>
        </div>
    );
};

export const FaceoffBoard = ({
    leftTeam,
    rightTeam,
    leftScore,
    rightScore,
    setLinesTotal = 0,
    leftSets = 0,
    rightSets = 0,
    leftGlow = false,
    rightGlow = false,
    roundsPlayed = null,
    roundsLabel = "Rounds",
    ggBanner = null,
    official = null,
}) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { tone: "gg", big: "GG", small: `Team ${ggTeam?.name}`, team: ggTeam, celebrate: false }
        : roundsPlayed != null
            ? { tone: "normal", big: roundsPlayed, small: `${roundsLabel} played` }
            : { tone: "tiebreak", big: "ER", small: "Extended Rounds" };
    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        animated: false,
    });

    return (
        <div className={`${css.hud} ${css.board} ${official === "faceoff" ? css.oh : ""}`}>
            <FaceoffBar left={sideProps("left")} right={sideProps("right")} centre={centre} official={official === "faceoff"} />
        </div>
    );
};

export function FaceoffIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone, official = false }) {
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

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div
                    key="faceoff-intro"
                    className={`${css.hud} ${css.intro} ${official ? css.oh : ""}`}
                    style={{ "--left-color": left?.color ?? ORANGE, "--right-color": right?.color ?? "#2f9bff" }}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.35 } }}
                    transition={{ duration: 0.25 }}
                >
                    <span className={`${css.intro_glow} ${css.intro_glow_left}`} aria-hidden="true" />
                    <span className={`${css.intro_glow} ${css.intro_glow_right}`} aria-hidden="true" />
                    <span className={css.intro_grid} aria-hidden="true" />
                    <div className={css.intro_stage}>
                        <motion.div
                            className={css.intro_head}
                            initial={{ opacity: 0, y: -24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16, transition: { duration: 0.22, ease: "easeIn" } }}
                            transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
                        >
                            <span className={css.intro_kicker}>{official ? "Official match" : "Match room"}</span>
                            <span className={css.intro_event}>
                                {pemType && pemType !== "none" ? (
                                    <span className={css.intro_trophy}>
                                        <HudTrophy type={pemType} size={44} />
                                    </span>
                                ) : null}
                                {eventName}
                                <span className={css.top_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_sub}>
                                {stageText} · Best of {setsToWin * 2 - 1}
                            </span>
                        </motion.div>
                        <div className={css.intro_teams}>
                            {[
                                ["left", left],
                                ["right", right],
                            ].map(([side, team], i) => (
                                <motion.div
                                    key={side}
                                    className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`}
                                    style={teamVars(team)}
                                    initial={{ y: 70, opacity: 0, scale: 0.94 }}
                                    animate={{ y: 0, opacity: 1, scale: 1 }}
                                    exit={{ y: 40, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }}
                                    transition={{ duration: 0.6, delay: 0.55 + i * 0.12, ease: EASE }}
                                >
                                    <span className={css.intro_team_accent} aria-hidden="true" />
                                    <span className={css.intro_avatar}>
                                        <Ring total={1} lit={1} animated={false} />
                                        <HudPickSpot side={side} hud="intro">
                                            <PemCircle team={team} className={css.intro_circle} />
                                        </HudPickSpot>
                                    </span>
                                    <span className={css.intro_name} style={{ position: "relative" }}>
                                        <span className={css.intro_name_text}>
                                            <Fit>{team?.name}</Fit>
                                        </span>
                                    </span>
                                    <span className={css.intro_ready}>
                                        <FaCheck aria-hidden="true" />
                                        Ready
                                    </span>
                                    <IntroHome team={team} under="left" style={{ top: "auto", bottom: 14, marginTop: 0, left: official ? 48 : 18, right: "auto" }} />
                                </motion.div>
                            ))}
                            <motion.span
                                className={css.intro_vs}
                                initial={{ opacity: 0, scale: 1.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                                transition={{ duration: 0.4, delay: 1.1, ease: [0.3, 1.4, 0.5, 1] }}
                            >
                                VS
                            </motion.span>
                        </div>
                        <motion.div
                            className={css.intro_bar}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, transition: { duration: 0.2 } }}
                            transition={{ duration: 0.4, delay: 1.3, ease: EASE }}
                        >
                            <span className={css.intro_bar_text}>Match is starting</span>
                            <span className={css.intro_bar_track}>
                                <motion.span
                                    className={css.intro_bar_fill}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: (INTRO_MS - 1500) / 1000, delay: 1.4, ease: "linear" }}
                                />
                            </span>
                        </motion.div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
