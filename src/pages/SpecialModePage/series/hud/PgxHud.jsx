import { useEffect, useRef, useState, cloneElement } from "react";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, animate, useInView, useMotionValue, useTransform } from "framer-motion";
import { FaCaretLeft, FaCaretRight, FaCrown, FaFire } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { GiChessBishop, GiChessKing, GiChessKnight, GiChessPawn, GiChessQueen, GiChessRook } from "react-icons/gi";
import css from "./Pgx.module.css";
import { FitText } from "./FitText.jsx";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import pem from "./PemHud.module.css";
import base from "../../SpecialModePage.module.css";
import { isGambleHeld } from "../../logic/settings.js";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { PemCircle, PemTrophy } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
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

const REGULATION_ROUNDS = 24;
const OT_ROUNDS = 6;
const STREAK_MIN = 5;
const BAR_W = 782;
const BAR_H = 80;
const TAB_W = 236;
const TAB_H = 42;
const MORPH_MS = 480;
const INTRO_MS = 3400;
const EASE = [0.22, 1, 0.36, 1];
const SWEEP = [0.7, 0, 0.3, 1];
const OT_TAB = "#f39a1e";
const HEAT_COLS = Array.from({ length: 32 }, (_, i) => ({
    h: Math.pow(1 - i / 32, 0.75) * (0.7 + ((i * 47) % 31) / 100),
    dur: `${1000 + ((i * 131) % 700)}ms`,
    delay: `${-((i * 173) % 1400)}ms`,
    bx: `${i * 10}px`,
}));
const HEAT_COLORS = ["#5c0812", "#8f0d1b", "#c81024", "#ee1d2a", "#ff4520", "#ff7a1c", "#ffac2e", "#ffd84a", "#fff3b0"];
const HEAT_LEVELS = 6;

const HEAT_CELL = 5;
const HEAT_GRID = 12;
const HEAT_SIZE = HEAT_CELL * HEAT_GRID;
const heatTiles = new Map();

const heatTile = (level) => {
    if (heatTiles.has(level)) return heatTiles.get(level);
    const canvas = (size) => Object.assign(document.createElement("canvas"), { width: size, height: size });
    const cells = canvas(HEAT_SIZE);
    const cellCtx = cells.getContext("2d");
    for (let y = 0; y < HEAT_GRID; y++) {
        for (let x = 0; x < HEAT_GRID; x++) {
            const r = (((Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233) * 43758.5453) % 1) + 1) % 1;
            cellCtx.fillStyle = HEAT_COLORS[Math.min(HEAT_COLORS.length - 1, Math.floor(Math.pow(r, 1.5 - level * 0.16) * (6 + level)))];
            cellCtx.fillRect(x * HEAT_CELL, y * HEAT_CELL, HEAT_CELL, HEAT_CELL);
        }
    }
    const tiled = canvas(HEAT_SIZE * 3);
    const tiledCtx = tiled.getContext("2d");
    for (let i = 0; i < 9; i++) tiledCtx.drawImage(cells, (i % 3) * HEAT_SIZE, Math.floor(i / 3) * HEAT_SIZE);
    const blurred = canvas(HEAT_SIZE * 3);
    const blurredCtx = blurred.getContext("2d");
    blurredCtx.filter = "blur(1.6px)";
    blurredCtx.drawImage(tiled, 0, 0);
    const out = canvas(HEAT_SIZE);
    out.getContext("2d").drawImage(blurred, HEAT_SIZE, HEAT_SIZE, HEAT_SIZE, HEAT_SIZE, 0, 0, HEAT_SIZE, HEAT_SIZE);
    const url = `url("${out.toDataURL()}")`;
    heatTiles.set(level, url);
    return url;
};

const heatStyle = (value) => {
    const level = Math.min(HEAT_LEVELS - 1, Math.max(0, value - STREAK_MIN));
    return {
        "--heat": 0.9 + level * 0.1,
        "--heat-glow": 0.4 + level * 0.12,
        "--spd": 1 - level * 0.05,
        "--heat-tile": heatTile(level),
    };
};

const roundTotal = (s) => REGULATION_ROUNDS + (s.isOvertime ? Math.max(1, s.overtimeBlock ?? 1) * OT_ROUNDS : 0);

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        <AnimatePresence initial={false}>
            {result ? (
                <motion.span
                    key={result}
                    className={css.pen_mark}
                    initial={{ scale: 0, rotate: -120, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.1, ease: [0.3, 1.5, 0.5, 1] }}
                >
                    {result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </motion.span>
            ) : null}
        </AnimatePresence>
    </span>
);

const Pills = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => {
    if (kind === "pens") {
        return (
            <span className={`${css.pills} ${css.pills_pens} ${side === "right" ? css.pills_right : ""}`} style={{ opacity }}>
                {getPemPenaltyWindow(results, total).map(({ index, result }) => (
                    <Pen key={index} result={result} next={index === nextIndex} />
                ))}
            </span>
        );
    }
    return (
        <span className={`${css.pills} ${side === "right" ? css.pills_right : ""} ${total > 5 ? css.pills_many : ""}`} style={{ opacity }}>
            {Array.from({ length: total }, (_, i) => (
                <span
                    key={i}
                    className={`${css.pill} ${i < lit ? css.pill_lit : ""}`}
                    style={{ "--pill-fill": team?.gradient ?? team?.color, "--team-color": team?.color }}
                />
            ))}
        </span>
    );
};

const SetDots = ({ total, lit }) =>
    total > 0 ? (
        <span className={css.dots}>
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`${css.dot} ${lit > i ? css.dot_won : ""}`} />
            ))}
        </span>
    ) : null;

const Heat = ({ value = 0, animated = true }) => (
    <AnimatePresence initial={false}>
        {value >= STREAK_MIN ? (
            <motion.span
                key="heat"
                className={css.heat_wrap}
                style={heatStyle(value)}
                initial={animated ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
            >
                <span className={css.heat_glow} />
                <span className={css.heat}>
                    {HEAT_COLS.map((c, i) => (
                        <span key={i} className={css.heat_col} style={{ "--h": c.h, "--dur": c.dur, "--delay": c.delay, "--bx": c.bx }} />
                    ))}
                </span>
            </motion.span>
        ) : null}
    </AnimatePresence>
);

const StreakCount = ({ value = 0, animated = true }) => (
    <AnimatePresence initial={false}>
        {value >= STREAK_MIN ? (
            <motion.span
                key="streak"
                className={css.streak}
                initial={animated ? { opacity: 0, scale: 0.6 } : false}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.3, ease: EASE }}
            >
                <FaFire className={css.streak_icon} aria-hidden="true" />
                <motion.span
                    key={value}
                    className={css.streak_value}
                    initial={animated ? { scale: 1.8 } : false}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.4, ease: EASE }}
                >
                    {value}
                </motion.span>
                in a row
            </motion.span>
        ) : null}
    </AnimatePresence>
);

const Half = ({ side, team, score, setsTotal, setsLit, pills = null, momentum = 0, finale = null, celebrate = false, result = null, glow = null, cheat = false, animated = true }) => (
    <div
        className={`${css.half} ${side === "right" ? css.half_right : ""} ${finale ? css[`half_${finale}`] : ""} ${finale && celebrate ? css.play : ""} ${glow ? css[`glow_${glow}`] : ""}`}
        style={{ "--team-color": team?.color ?? "#8b909e", "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e" }}
    >
        <span className={css.half_bg} aria-hidden="true">
            <span className={css.half_glow} />
            <Heat value={momentum} animated={animated} />
            {finale === "won" ? <span className={css.half_fill} /> : null}
        </span>
        <span className={css.logo}>
            <PemCircle team={team} className={css.circle} />
            <HudPick side={side} hud="pgx" />
            {result ? (
                <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span>
            ) : null}
        </span>
        <span className={css.info}>
            {pills}
            <span className={css.name}>
                {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                <span className={css.name_text}>
                    <Fit>{team?.name}</Fit>
                </span>
            </span>
            <span className={css.status}>
                <SetDots total={setsTotal} lit={setsLit} />
                <StreakCount value={momentum} animated={animated} />
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </span>
        <span className={css.score_box}>
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={score}
                    className={css.score}
                    initial={animated ? { scale: 1.8, opacity: 0, filter: "blur(6px)" } : false}
                    animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                    exit={animated ? { scale: 0.5, opacity: 0, filter: "blur(4px)" } : undefined}
                    transition={{ duration: 0.38, ease: EASE }}
                >
                    {score}
                </motion.span>
            </AnimatePresence>
            {animated && score > 0 ? <span key={`ping-${score}`} className={css.score_ping} aria-hidden="true" /> : null}
        </span>
    </div>
);

const GG_IN = { opacity: 0, y: 10 };
const GG_REST = { opacity: 1, y: 0 };
const ROW_GG_DELAY = 0.15;

const Centre = ({ tone, big, bigKey = null, small, team, celebrate = true, delay = ROW_GG_DELAY, onSmallClick = null }) => (
    <div
        className={`${css.centre} ${css[`centre_${tone}`] ?? ""} ${tone === "gg" && celebrate ? css.centre_play : ""}`}
        style={tone === "gg" ? { "--gg-fill": team?.gradient ?? team?.color, color: pemTextOn(team?.color) } : undefined}
    >
        {big != null ? (
            <motion.span
                key={`b-${tone}-${bigKey ?? (typeof big === "string" || typeof big === "number" ? big : "node")}`}
                className={css.centre_big}
                initial={tone === "gg" ? (celebrate ? GG_IN : false) : { opacity: 0, y: 6 }}
                animate={GG_REST}
                transition={tone === "gg" ? (celebrate ? { duration: 0.6, delay, ease: EASE } : { duration: 0 }) : { duration: 0.22, ease: EASE }}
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
                <motion.span key={`s-${small}`} className={css.centre_small} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={tone === "gg" && celebrate ? { duration: 0.5, delay: delay + 0.18 } : { duration: 0.2 }}>
                    {small}
                </motion.span>
            )
        ) : null}
        {tone === "gg" ? <span className={pem.gg_shine} aria-hidden="true" /> : null}
    </div>
);

const OfficialFrame = () => (
    <span className={css.off_frame} aria-hidden="true">
        <span className={css.off_glint} />
        <span className={css.off_glow} />
    </span>
);

const barTurnOf = (angle) => {
    const at = ((angle % 360) + 360) % 360;
    return at <= 90 ? at : at >= 270 ? at - 360 : 90;
};

const cardTurnOf = (angle) => {
    const at = ((angle % 360) + 360) % 360;
    return at > 90 && at < 270 ? at - 180 : 90;
};

const rigTurnOf = (angle) => ((angle + 90) % 180) - 90;

const edgeOf = (angle) => Math.abs(Math.sin((angle * Math.PI) / 180));

const useFlipTurn = (deck) => {
    const angle = useMotionValue(0);
    const [face, setFace] = useState(null);
    const targetRef = useRef(0);
    const keyRef = useRef(null);
    const key = deck?.key ?? null;

    useEffect(() => {
        if (keyRef.current === key) return;
        const swap = keyRef.current !== null && key !== null;
        keyRef.current = key;
        if (swap) {
            setFace(deck);
            return;
        }
        const from = angle.get();
        const moving = angle.isAnimating();
        const clearAt = targetRef.current - 90;
        targetRef.current += 180;
        const target = targetRef.current;
        const landed = () => {
            if (keyRef.current === null && targetRef.current === target) setFace(null);
        };
        if (deck && from >= clearAt) setFace(deck);
        else if (deck) {
            const stop = angle.on("change", (now) => {
                if (now < clearAt) return;
                stop();
                if (keyRef.current === key) setFace(deck);
            });
        }
        if (moving) animate(angle, target, { type: "spring", visualDuration: FLIP_OUT + FLIP_IN, bounce: 0, restDelta: 0.5, restSpeed: 5, onComplete: landed });
        else animate(angle, [from, from + 90, target], { duration: FLIP_OUT + FLIP_IN, times: [0, FLIP_OUT / (FLIP_OUT + FLIP_IN), 1], ease: ["easeIn", "easeOut"], onComplete: landed });
    }, [key, deck, angle]);

    return { angle, face };
};

const FlipRig = ({ angle, className, children }) => {
    const rotateX = useTransform(angle, rigTurnOf);

    return (
        <motion.div className={className} style={{ transformPerspective: FLIP_PERSPECTIVE, rotateX }}>
            {children}
        </motion.div>
    );
};

const FlipNudge = ({ angle, className, children }) => {
    const y = useTransform(angle, (value) => 5 * edgeOf(value));
    const scale = useTransform(angle, (value) => 1 - 0.025 * edgeOf(value));

    return (
        <motion.div className={className} style={{ y, scale }}>
            {children}
        </motion.div>
    );
};

const FlipBar = ({ angle, className, children }) => {
    const rotateX = useTransform(angle, barTurnOf);

    return (
        <motion.div className={className} style={{ transformPerspective: FLIP_PERSPECTIVE, rotateX }}>
            {children}
        </motion.div>
    );
};

export const PgxBar = ({ left, right, centre, alert = false, className = "", official = false, angle = null, hang = null, children = null }) => {
    const still = useMotionValue(0);
    const turn = angle ?? still;
    const Bar = official ? FlipBar : "div";
    return (
        <div className={`${css.bar_wrap} ${className}`}>
            {official ? (
                <FlipRig angle={turn} className={css.off_rig}>
                    <OfficialFrame />
                </FlipRig>
            ) : null}
            {hang}
            <Bar
                className={`${css.bar} ${alert ? css.bar_alert : ""}`}
                {...(official ? { angle: turn } : null)}
            >
                <Half side="left" {...left} />
                <Centre {...centre} />
                <Half side="right" {...right} />
            </Bar>
            {children}
        </div>
    );
};

const WIPE_WAIT_MS = 450;
const WIPE_HOLD_MS = 1300;
const WIPE_IN = 0.56;
const WIPE_OUT = 0.62;
const WIPE_LAG = 0.08;
const WIPE_X = 1100;
const WIPE_CLEAR = WIPE_HOLD_MS / 1000 + 0.3;

const useSeriesWipe = (active) => {
    const [stage, setStage] = useState("idle");

    useEffect(() => {
        if (!active) return undefined;
        const timer = setTimeout(() => setStage("in"), WIPE_WAIT_MS);
        return () => {
            clearTimeout(timer);
            setStage("idle");
        };
    }, [active]);

    useEffect(() => {
        if (stage !== "full") return undefined;
        const timer = setTimeout(() => setStage("out"), WIPE_HOLD_MS);
        return () => clearTimeout(timer);
    }, [stage]);

    return { stage, setStage, held: active && (stage === "idle" || stage === "in") };
};

const SeriesWipe = ({ stage, setStage, team, side, caption }) => {
    if (!team || stage === "idle" || stage === "done") return null;
    const dir = side === "right" ? -1 : 1;
    const out = stage === "out";
    const move = (order) => ({
        initial: { x: -dir * WIPE_X },
        animate: { x: out ? dir * WIPE_X : 0 },
        transition: { duration: out ? WIPE_OUT : WIPE_IN, ease: SWEEP, delay: (out ? 2 - order : order) * WIPE_LAG },
    });
    const word = (i) => ({
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.42, ease: EASE, delay: WIPE_IN + i * 0.1 },
    });

    return (
        <div className={css.wipe} aria-hidden="true">
            <span className={css.wipe_skew}>
                <motion.span className={css.wipe_blue} {...move(0)} onAnimationComplete={() => setStage((now) => (now === "out" ? "done" : now))} />
                <motion.span className={css.wipe_navy} {...move(1)} />
                <motion.span className={css.wipe_team} style={{ background: team.gradient ?? team.color }} {...move(2)} onAnimationComplete={() => setStage((now) => (now === "in" ? "full" : now))} />
            </span>
            <motion.span className={css.wipe_words} style={{ color: pemTextOn(team.color) }} {...move(2)}>
                <motion.span className={css.wipe_logo} {...word(0)}>
                    <PemCircle team={team} className={css.wipe_circle} />
                </motion.span>
                <span className={css.wipe_text}>
                    <motion.span className={css.wipe_name} {...word(1)}>
                        <Fit>{`Team ${team.name}`}</Fit>
                    </motion.span>
                    <motion.span className={css.wipe_caption} {...word(2)}>
                        {caption}
                    </motion.span>
                </span>
            </motion.span>
        </div>
    );
};

const pgxCue = (s, setsToWin) => {
    const total = setsToWin * 2 - 1;
    const set = s.setNumber ?? 1;
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const block = s.isOvertime ? Math.max(0, s.overtimeBlock ?? 0) : 0;

    if (s.tiebreakerPhase === "extended" || s.pendingAction?.type === "START_EXTENDED") {
        return {
            key: `er-${set}`,
            tone: "er",
            head: "Tiebreaker",
            cols: [
                { value: `${rw}-${rl}`, label: "Still tied" },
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
            tone: "set",
            team: winner,
            head: `${pemSetLabel(set, total)} complete`,
            cols: [
                pens
                    ? { value: `${s.penaltyLeftScore ?? 0}-${s.penaltyRightScore ?? 0}`, label: "Penalties" }
                    : { value: `${rw}-${rl}`, label: "Set score" },
                { value: winner?.name, label: "Set winner", team: winner },
                { value: pemSetLabel(set + 1, total), label: "Next up" },
            ],
        };
    }

    if (action.type === "NEXT_OT") {
        return {
            key: action.executeAt,
            tone: "ot",
            ot: true,
            head: "Overtime",
            tagTop: pemOvertimeName(block + 1),
            tagBottom: `First to ${16 + block * 3}`,
            cols: [
                { value: `${rw}-${rl}`, label: "Tied" },
                { value: pemOvertimeName(block + 1), label: "Next up" },
                { value: 16 + block * 3, label: "First to" },
            ],
        };
    }

    return null;
};

const PANEL_HEAD = {
    set: null,
    ot: `linear-gradient(90deg, #c46a0c 0%, ${OT_TAB} 100%)`,
    er: "linear-gradient(90deg, #0f6fd6 0%, #1e9bff 100%)",
};

const PANEL_REST = {
    left: 0,
    width: BAR_W,
    top: 0,
    height: BAR_H,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: "#141d28",
};

const panelVariants = {
    hidden: { ...PANEL_REST, clipPath: "inset(0% 50% 0% 50%)", opacity: 1 },
    shown: { ...PANEL_REST, clipPath: "inset(0% 0% 0% 0%)", opacity: 1, transition: { duration: 0.42, ease: SWEEP } },
    morph: {
        clipPath: "inset(0% 0% 0% 0%)",
        left: (BAR_W - TAB_W) / 2,
        width: TAB_W,
        top: BAR_H,
        height: TAB_H,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        backgroundColor: OT_TAB,
        transition: { duration: MORPH_MS / 1000, ease: SWEEP },
    },
    gone: (instant) =>
        instant ? { opacity: 0, transition: { duration: 0 } } : { clipPath: "inset(0% 50% 0% 50%)", transition: { duration: 0.32, ease: SWEEP } },
};

const layerVariants = (visibleIn) => ({
    hidden: { opacity: visibleIn === "shown" ? 1 : 0 },
    shown: { opacity: visibleIn === "shown" ? 1 : 0 },
    morph: { opacity: visibleIn === "morph" ? 1 : 0, transition: { duration: 0.2, delay: visibleIn === "morph" ? 0.2 : 0 } },
    gone: { opacity: visibleIn === "morph" ? 1 : 0 },
});

const colVariants = (i) => ({
    hidden: { opacity: 0, y: 10 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE, delay: 0.18 + i * 0.07 } },
    morph: { opacity: 0, transition: { duration: 0.15 } },
    gone: { opacity: 0 },
});

const Panel = ({ seriesState, setsToWin }) => {
    const action = seriesState.pendingAction;
    const [timed, setTimed] = useState(null);
    const [morphAt, setMorphAt] = useState(null);
    const lastOtRef = useRef(false);

    useEffect(() => {
        if (!action?.executeAt) return undefined;
        const remaining = action.executeAt - Date.now();
        const cue = pgxCue(seriesState, setsToWin);
        if (!cue || remaining < STINGER_MIN_MS) return undefined;
        const at = action.executeAt;
        setTimed({ ...cue, at });
        const timer = setTimeout(() => setTimed(null), remaining);
        const morphTimer = cue.ot ? setTimeout(() => setMorphAt(at), Math.max(0, remaining - MORPH_MS)) : null;
        return () => {
            clearTimeout(timer);
            clearTimeout(morphTimer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    const extended = seriesState.tiebreakerPhase === "extended" ? pgxCue(seriesState, setsToWin) : null;
    const shown = (timed && action?.executeAt === timed.at ? timed : null) ?? extended;
    if (shown) lastOtRef.current = !!shown.ot;
    const morphing = !!shown?.ot && morphAt === shown.at;

    return (
        <AnimatePresence custom={lastOtRef.current}>
            {shown ? (
                <motion.div
                    key={shown.key}
                    className={css.panel}
                    aria-hidden="true"
                    variants={panelVariants}
                    initial="hidden"
                    animate={morphing ? "morph" : "shown"}
                    exit="gone"
                    style={{ "--head-fill": PANEL_HEAD[shown.tone] ?? shown.team?.gradient ?? shown.team?.color }}
                >
                    <motion.span className={css.panel_main} variants={layerVariants("shown")}>
                        <span className={css.panel_head} style={shown.team ? { color: pemTextOn(shown.team.color) } : undefined}>
                            <span>{shown.head}</span>
                            <span className={css.panel_mark}>PGX</span>
                        </span>
                        <span className={css.panel_body}>
                            {shown.cols.map((col, i) => (
                                <motion.span key={i} className={`${css.panel_col} ${i === 1 ? css.panel_col_mid : ""}`} variants={colVariants(i)}>
                                    <span className={css.panel_value}>
                                        {col.team ? <PemCircle team={col.team} className={css.panel_circle} /> : null}
                                        <span className={css.panel_value_text}>
                                            <Fit>{col.value}</Fit>
                                        </span>
                                    </span>
                                    <span className={css.panel_label}>{col.label}</span>
                                </motion.span>
                            ))}
                        </span>
                    </motion.span>
                    {shown.tagTop ? (
                        <motion.span className={`${css.panel_tag} ${css.tag_ot}`} variants={layerVariants("morph")}>
                            <span className={css.tag_top}>
                                <Fit>{shown.tagTop}</Fit>
                            </span>
                            <span className={css.tag_bottom}>
                                <Fit>{shown.tagBottom}</Fit>
                            </span>
                        </motion.span>
                    ) : null}
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

const FLIP_OUT = 0.17;
const FLIP_IN = 0.22;
const FLIP_MS = (FLIP_OUT + FLIP_IN) * 1000;
const FACE_MS = 740;
const SERIES_FACE_MS = 1100;
const ER_FACE_MS = 1050;
const PENS_WAIT_MS = 1300;
const FLIP_PERSPECTIVE = 900;

const winsFace = (team, win) => ({ tone: "dark", look: "win", team, win, name: team?.name, word: "Wins" });
const redFace = (text, look, mark = null) => ({ tone: "red", look, text, mark });
const sideOfTeam = (s, team) => (team && s.rightTeam && team.name === s.rightTeam.name ? "right" : "left");
const darkFace = (name, look) => ({ tone: "dark", look, name });
const lightFace = (text, look, mark = null) => ({ tone: "light", look, text, mark });

const rollMarkOf = (s) => `${s.miniWins ?? 0}|${s.miniLosses ?? 0}|${s.lastMultiplierLeft ?? ""}|${s.lastMultiplierRight ?? ""}`;

const roundSideOf = (prev, s) => {
    if ((prev.setNumber ?? 1) !== (s.setNumber ?? 1)) return null;
    const dw = (s.roundWins ?? 0) - (prev.roundWins ?? 0);
    const dl = (s.roundLosses ?? 0) - (prev.roundLosses ?? 0);
    return dw === 1 && dl === 0 ? "left" : dl === 1 && dw === 0 ? "right" : null;
};

const deckOf = (s, prev, setsToWin, point) => {
    const total = setsToWin * 2 - 1;
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const cue = pgxCue(s, setsToWin);

    if (cue?.tone === "set") {
        const [score, , next] = cue.cols;
        return { key: `set-${cue.key}`, hold: true, seed: s.setNumber ?? 1, faces: [winsFace(cue.team, sideOfTeam(s, cue.team)), lightFace(pemSetLabel(s.setNumber ?? 1, total), "set", "check"), lightFace(String(score.value).replace("-", " - "), "score"), lightFace(`Next up · ${next.value}`, "next", "next")] };
    }
    if (cue?.tone === "ot") {
        return { key: `ot-${cue.key}`, hold: true, faces: [darkFace(cue.tagTop, "duel"), lightFace(`Tied ${rw} - ${rl}`, "tied"), lightFace(cue.tagBottom, "first", "next")] };
    }
    if (cue?.tone === "er") {
        return { key: cue.key, faceMs: ER_FACE_MS, faces: [darkFace("Tiebreaker", "duel")] };
    }
    if (s.banner && !prev.banner) {
        if (s.banner.tie) return { key: "draw", stay: true, faceMs: SERIES_FACE_MS, faces: [darkFace("Draw", "tied"), lightFace(`${rw} - ${rl}`, "tied")] };
        const leftWon = (s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0);
        const team = leftWon ? s.leftTeam : s.rightTeam;
        const win = leftWon ? "left" : "right";
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const score = setsToWin > 1 ? `${won} - ${lost}` : `${rw} - ${rl}`;
        return {
            key: "gg",
            stay: true,
            faceMs: SERIES_FACE_MS,
            faces: [
                { ...winsFace(team, win), tone: "champ" },
                { tone: "champ", look: "series", team, win, text: `${setsToWin > 1 ? "Series" : "Match"} ${score}`, mark: "check" },
            ],
        };
    }
    if (s.tiebreakerPhase !== "idle" || s.banner) return null;
    const side = roundSideOf(prev, s);
    if (!side) return null;
    return {
        key: `r-${s.setNumber ?? 1}-${rw}-${rl}`,
        mark: rollMarkOf(s),
        seed: rw + rl,
        faces: point
            ? [winsFace(side === "left" ? s.leftTeam : s.rightTeam, side), redFace(`Round ${rw + rl}`, "round", "check"), redFace(point.label, "point", "next")]
            : [winsFace(side === "left" ? s.leftTeam : s.rightTeam, side), lightFace(`Round ${rw + rl}`, "round", "check"), lightFace(`${rw} - ${rl}`, "score")],
    };
};

const useFlipDeck = (s, extra, setsToWin, point, enabled, fast = false) => {
    const [, bump] = useState(0);
    const deckRef = useRef(null);
    const baseRef = useRef({ s, extra });
    const liveRef = useRef({ s, extra });
    const doneRef = useRef(null);
    const heldRef = useRef(false);
    const waitRef = useRef(null);
    const [, wake] = useState(0);

    useEffect(() => {
        liveRef.current = { s, extra };
    });

    let deck = enabled ? deckRef.current : null;
    if (deck?.key.startsWith("r-") && (fast || isGambleHeld())) {
        doneRef.current = deck.key;
        deck = null;
        heldRef.current = false;
    }
    if (deck?.mark != null && rollMarkOf(s) !== deck.mark) {
        doneRef.current = deck.key;
        deck = null;
        heldRef.current = false;
    }
    if (enabled) {
        let next = deckOf(s, liveRef.current.s, setsToWin, point);
        if (deck?.hold && next?.key !== deck.key) {
            deck = null;
            baseRef.current = { s, extra };
            next = deckOf(s, s, setsToWin, point);
        }
        if (next?.hold && s.pendingAction?.executeAt && s.pendingAction.executeAt - Date.now() < STINGER_MIN_MS && next.key !== deck?.key) doneRef.current = next.key;
        if (next?.key.startsWith("r-") && next.key !== deck?.key && next.key !== doneRef.current && (fast || isGambleHeld())) {
            doneRef.current = next.key;
            next = null;
        }
        if (next && next.key !== deck?.key && next.key !== doneRef.current && s.tiebreakerPhase === "penalties" && s.penaltyResolved && waitRef.current?.key !== next.key) {
            waitRef.current = { key: next.key, at: Date.now() + PENS_WAIT_MS, deck: next };
        }
        const pending = waitRef.current;
        if (pending && !deck && pending.key !== doneRef.current) next = Date.now() >= pending.at ? pending.deck : null;
        if (next && next.key !== deck?.key && next.key !== doneRef.current) {
            if (deck || heldRef.current) baseRef.current = liveRef.current;
            deck = next;
        }
    }
    deckRef.current = deck;
    if (deck) heldRef.current = !deck.hold;
    if (!deck && !heldRef.current) baseRef.current = { s, extra };

    const waitKey = waitRef.current && !deck && waitRef.current.key !== doneRef.current ? waitRef.current : null;

    useEffect(() => {
        if (!waitKey) return undefined;
        const timer = setTimeout(() => wake((n) => n + 1), Math.max(0, waitKey.at - Date.now()) + 10);
        return () => clearTimeout(timer);
    }, [waitKey]);

    const key = deck?.key ?? null;
    const timed = deck && !deck.hold && !deck.stay ? FLIP_MS + deck.faces.length * (deck.faceMs ?? FACE_MS) : null;

    useEffect(() => {
        if (!key || !timed) return undefined;
        const timer = setTimeout(() => {
            if (deckRef.current?.key !== key) return;
            doneRef.current = key;
            deckRef.current = null;
            bump((n) => n + 1);
        }, timed);
        return () => clearTimeout(timer);
    }, [key, timed]);

    useEffect(() => {
        if (key || !heldRef.current) return undefined;
        const timer = setTimeout(() => {
            heldRef.current = false;
            bump((n) => n + 1);
        }, FLIP_MS + 90);
        return () => clearTimeout(timer);
    }, [key]);

    const holding = !!deck || heldRef.current;
    const held = holding ? baseRef.current : waitKey ? { s: { ...s, banner: null }, extra } : { s, extra };
    return { deck, shown: held.s, extra: held.extra };
};

const DECK_MARKS = {
    check: <FaCheck aria-hidden="true" />,
    next: <FaCaretRight aria-hidden="true" />,
};

const DECK_PIECES = { king: GiChessKing, queen: GiChessQueen, knight: GiChessKnight, rook: GiChessRook, bishop: GiChessBishop, pawn: GiChessPawn };

const DECK_DOODLES = {
    x: [[[9, 9], [31, 31]], [[31, 8], [8, 32]]],
    zig: [[[9, 9], [29, 13], [11, 21], [31, 27], [15, 33]]],
    tri: [[[20, 7], [33, 31], [7, 30], [20, 7]]],
    chev: [[[6, 10], [15, 20], [6, 30]], [[19, 10], [28, 20], [19, 30]]],
    check: [[[7, 21], [16, 30], [34, 9]]],
    crown: [[[7, 30], [9, 12], [16, 21], [20, 8], [24, 21], [31, 12], [33, 30], [7, 30]]],
    eq: [[[8, 15], [32, 14]], [[8, 26], [32, 25]]],
    spark: [[[20, 5], [20, 35]], [[6, 20], [34, 20]], [[11, 11], [29, 29]]],
    slash: [[[10, 31], [24, 9]], [[19, 33], [33, 11]]],
    plus: [[[20, 7], [20, 33]], [[7, 20], [33, 20]]],
    dash: [[[7, 24], [33, 16]]],
    arrow: [[[13, 8], [28, 20], [13, 32]]],
};

const FILLERS = ["plus", "slash", "arrow", "spark", "dash", "zig", "tri", "x", "eq", "chev"];

const DRAW_SPEED = 330;
const STROKE_GAP = 0.05;

const DOODLE_SEGS = Object.fromEntries(
    Object.entries(DECK_DOODLES).map(([name, strokes]) => {
        let at = 0;
        const segs = [];
        strokes.forEach((points) => {
            points.slice(1).forEach(([x2, y2], i) => {
                const [x1, y1] = points[i];
                const len = Math.hypot(x2 - x1, y2 - y1);
                const dur = len / DRAW_SPEED;
                segs.push({ x: (x1 / 40) * 100, y: (y1 / 40) * 100, len: (len / 40) * 100, angle: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, at, dur });
                at += dur;
            });
            at += STROKE_GAP;
        });
        return [name, segs];
    }),
);

const DECK_LOOKS = {
    win: { crown: true, loser: ["knight", "rook", "bishop", "queen"], winner: ["crown", "zig"], beaten: ["x", "tri"] },
    series: { crown: true, loser: ["rook", "queen", "knight"], winner: ["crown", "check"], beaten: ["slash", null] },
    round: { left: ["rook", "bishop", "knight", "queen"], right: ["pawn", "knight", "bishop", "rook"], doodles: [["chev", null], ["check", "tri"]] },
    score: { left: ["bishop", "knight", "rook"], right: ["queen", "pawn", "rook", "knight"], doodles: [["tri", null], [null, "slash"]] },
    point: { left: ["pawn", "knight", "rook"], right: ["king", "queen"], doodles: [["chev", "zig"], ["x", null]] },
    set: { left: ["rook", "queen"], right: ["king", "bishop"], doodles: [["chev", null], ["check", "zig"]] },
    next: { left: ["knight", "bishop"], right: ["pawn", "rook"], doodles: [["chev", null], [null, "tri"]] },
    duel: { left: ["knight", "rook"], right: ["bishop", "queen"], doodles: [["zig", null], ["spark", null]] },
    tied: { left: ["pawn", "bishop"], right: ["rook", "pawn"], doodles: [["eq", null], ["eq", null]] },
    first: { left: ["rook", "knight"], right: ["queen", "king"], doodles: [[null, "tri"], ["check", null]] },
};

const SIDES = ["left", "right"];

const fillOf = (seed, i) => [0, 7, 3, 5].map((o) => FILLERS[(seed * 3 + i * 4 + o) % FILLERS.length]);

const artOf = (look, seed, win) => {
    const conf = DECK_LOOKS[look] ?? DECK_LOOKS.round;
    if (conf.crown && win) {
        const loser = conf.loser[seed % conf.loser.length];
        return SIDES.map((side, i) => ({ ...(side === win ? { piece: "king", doodles: conf.winner } : { piece: loser, doodles: conf.beaten, lean: true }), fill: fillOf(seed, i) }));
    }
    const pick = (pool, n) => pool[(seed + n) % pool.length];
    const left = pick(conf.left ?? DECK_LOOKS.round.left, 0);
    let right = pick(conf.right ?? DECK_LOOKS.round.right, 0);
    if (right === left) right = pick(conf.right ?? DECK_LOOKS.round.right, 1);
    const doodles = conf.doodles ?? DECK_LOOKS.round.doodles;
    return [
        { piece: left, doodles: doodles[0], fill: fillOf(seed, 0) },
        { piece: right, doodles: doodles[1], fill: fillOf(seed, 1) },
    ];
};

const FPS = 60;
const HOLD = (p) => (p < 1 ? 0 : 1);
const outCubic = (p) => 1 - (1 - p) ** 3;
const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

const sampled = (duration, delay, fn) => {
    const count = Math.max(2, Math.round(duration * FPS) + 1);
    const frames = Array.from({ length: count }, (_, k) => fn((k / (count - 1)) * duration));
    const keys = Object.fromEntries(Object.keys(frames[0]).map((key) => [key, frames.map((f) => f[key])]));
    return { keys, transition: { duration, delay, ease: HOLD, times: frames.map((_, k) => k / (count - 1)) } };
};

const RISE = 0.12;
const SETTLE = 0.1;

const snapOf = (dir, lean, delay) =>
    sampled(RISE + SETTLE, delay, (t) => {
        if (t <= RISE) {
            const e = outCubic(t / RISE);
            return { y: 118 * (1 - e) - 5 * e, x: dir * 6 * (1 - e), rotate: dir * 7 * (1 - e), scaleY: 1.08 - 0.11 * e, opacity: t > 0 ? 1 : 0 };
        }
        const e = inOut((t - RISE) / SETTLE);
        return { y: -5 * (1 - e), x: 0, rotate: lean * e, scaleY: 0.97 + 0.03 * e, opacity: 1 };
    });

const chunks = (dur) => {
    const n = Math.max(1, Math.round(dur * FPS));
    return (p) => (p >= 1 ? 1 : Math.floor(p * n) / n);
};

const Doodle = ({ name, slot, delay }) => (
    <span className={`${css.deck_doodle} ${css[`deck_doodle_${slot}`]}`}>
        {DOODLE_SEGS[name].map((seg, i) => (
            <span key={i} className={css.deck_seg} style={{ left: `${seg.x}%`, top: `${seg.y}%`, width: `${seg.len}%`, transform: `rotate(${seg.angle}deg)` }}>
                <motion.span className={css.deck_ink} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: delay + seg.at, duration: seg.dur, ease: chunks(seg.dur) }} />
            </span>
        ))}
    </span>
);

const SIDE_EXIT = { exit: { opacity: 0, transition: { duration: 0.08 } } };

const DeckSide = ({ side, art, team, delay }) => {
    const Piece = DECK_PIECES[art.piece];
    const dir = side === "left" ? -1 : 1;
    const [outer, inner] = art.doodles;
    const snap = snapOf(dir, art.lean ? dir * 9 : 0, delay);
    return (
        <motion.span className={`${css.deck_side} ${css[`deck_side_${side}`]}`} variants={SIDE_EXIT}>
            <span className={css.deck_cluster}>
                <motion.span
                    className={`${css.deck_piece} ${css[`deck_piece_${art.piece}`] ?? ""} ${team ? css.deck_piece_team : ""}`}
                    style={team ? { "--team-color": team.color } : undefined}
                    initial={{ y: 118, x: dir * 6, rotate: dir * 7, scaleY: 1.08, opacity: 0 }}
                    animate={snap.keys}
                    transition={snap.transition}
                >
                    <span className={css.deck_boil}>
                        <Piece />
                    </span>
                </motion.span>
                {outer ? <Doodle name={outer} slot="out" delay={delay + 0.02} /> : null}
                {inner ? <Doodle name={inner} slot="in" delay={delay + 0.13} /> : null}
            </span>
            {["inner", "outer"].map((zone, z) => (
                <span key={zone} className={`${css.deck_fill} ${css[`deck_fill_${zone}`]}`}>
                    {art.fill.slice(z * 2, z * 2 + 2).map((name, k) => (
                        <span key={k} className={css.deck_fill_item}>
                            <Doodle name={name} slot="fill" delay={delay + 0.18 + z * 0.06 + k * 0.1} />
                        </span>
                    ))}
                </span>
            ))}
        </motion.span>
    );
};

const ROW = { enter: {}, show: {}, exit: {} };

const TEXT = {
    enter: (first) => (first ? { opacity: 1, y: 0, scaleX: 1, scaleY: 1 } : { opacity: 0, y: 26, scaleX: 1, scaleY: 0 }),
    show: { opacity: 1, y: 0, scaleX: 1, scaleY: 1, transition: { duration: 0.26, ease: EASE } },
    exit: { opacity: 0, y: -26, scaleY: 0, transition: { duration: 0.26, ease: EASE } },
};

const TONE_TEXT = { dark: css.deck_row_dark, light: css.deck_row_light, red: css.deck_row_red, champ: css.deck_row_champ };

const DeckFaces = ({ faces, faceMs = FACE_MS, seed = 0 }) => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (index >= faces.length - 1) return undefined;
        const timer = setTimeout(() => setIndex((i) => i + 1), index === 0 ? FLIP_MS + faceMs : faceMs);
        return () => clearTimeout(timer);
    }, [index, faces.length, faceMs]);

    const face = faces[Math.min(index, faces.length - 1)];
    const lead = faces.find((f) => f.team) ?? null;
    const art = artOf(face.look, seed + index, face.win);
    const start = index === 0 ? FLIP_OUT + 0.08 : 0.08;

    return (
        <>
            <span className={css.deck_dark} style={lead ? { "--team-color": lead.team.color, "--win-x": lead.win === "right" ? "100%" : "0%" } : undefined} />
            <motion.span className={css.deck_light} initial={false} animate={{ opacity: face.tone === "light" ? 1 : 0 }} transition={{ duration: 0 }} />
            <motion.span className={css.deck_red} initial={false} animate={{ opacity: face.tone === "red" ? 1 : 0 }} transition={{ duration: 0 }} />
            {face.tone === "champ" ? (
                <span className={css.deck_champ} style={{ "--team-color": face.team?.color ?? lead?.team?.color, "--team-fill": face.team?.gradient ?? face.team?.color ?? lead?.team?.color, "--win-x": face.win === "right" ? "100%" : "0%" }}>
                    <motion.span className={css.deck_champ_sheen} initial={{ x: "-130%" }} animate={{ x: "130%" }} transition={{ delay: index === 0 ? FLIP_OUT + 0.1 : 0.1, duration: 0.9, ease: [0.4, 0, 0.2, 1] }} />
                </span>
            ) : null}
            <svg className={css.deck_defs} aria-hidden="true">
                <defs>
                    <linearGradient id="pgx-deck-ivory" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffffff" />
                        <stop offset="0.46" stopColor="#d4d7de" />
                        <stop offset="0.54" stopColor="#7c808a" />
                        <stop offset="1" stopColor="#eceef2" />
                    </linearGradient>
                    <linearGradient id="pgx-deck-onyx" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#62646e" />
                        <stop offset="0.46" stopColor="#24252b" />
                        <stop offset="0.54" stopColor="#09090c" />
                        <stop offset="1" stopColor="#34363d" />
                    </linearGradient>
                </defs>
            </svg>
            <AnimatePresence>
                <motion.span key={index} className={`${css.deck_row} ${TONE_TEXT[face.tone] ?? ""}`} variants={ROW} initial="enter" animate="show" exit="exit">
                    <DeckSide side="left" art={art[0]} team={face.win === "left" ? face.team ?? lead?.team : null} delay={start} />
                    <motion.span className={css.deck_text} variants={TEXT} custom={index === 0}>
                        <Fit>
                            {face.name ? (
                                <>
                                    {face.name}
                                    {face.word ? <span className={css.deck_word}>{face.word}</span> : null}
                                </>
                            ) : (
                                <>
                                    {face.mark === "next" ? <span className={css.deck_mark}>{DECK_MARKS.next}</span> : null}
                                    {face.text}
                                    {face.mark === "check" ? <span className={css.deck_mark}>{DECK_MARKS.check}</span> : null}
                                </>
                            )}
                        </Fit>
                    </motion.span>
                    <DeckSide side="right" art={art[1]} team={face.win === "right" ? face.team ?? lead?.team : null} delay={start + 0.07} />
                </motion.span>
            </AnimatePresence>
        </>
    );
};

const FlipDeck = ({ angle, face }) => {
    const rotateX = useTransform(angle, cardTurnOf);
    const visibility = useTransform(rotateX, (value) => (value === 90 ? "hidden" : "visible"));

    return face ? (
        <motion.div className={css.deck} aria-hidden="true" style={{ transformPerspective: FLIP_PERSPECTIVE, rotateX, visibility }}>
            <DeckFaces key={face.key} faces={face.faces} faceMs={face.faceMs} seed={face.seed} />
        </motion.div>
    ) : null;
};

const roundBig = (round, total) => (
    <>
        Round {round}
        <span className={css.centre_total}>/{total}</span>
    </>
);

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate = true, delay }) => {
    const total = roundTotal(s);
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final" };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate, delay };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: `Attempt ${penaltyAttempt}`, small: suddenDeath ? "Sudden death" : "Penalties" };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "Extended Rounds", small: "Tiebreaker" };
    if (point) return { tone: "alert", big: roundBig(displayedRound, total), bigKey: `r${displayedRound}`, small: point.label };
    const extended = isPemExtendedRoundNow(s);
    return {
        tone: extended ? "extended" : "normal",
        big: roundBig(displayedRound, total),
        bigKey: `r${displayedRound}`,
        small: extended ? "Extended Round" : getPemHalfIndex(s) === 0 ? "First half" : "Second half",
    };
};

export const PgxSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, official = null }) => (
    <div className={`${css.hud} ${css.sets_wrap} ${official === true || official === "pgx" ? css.off : ""}`}>
        {extra}
        <div className={css.sets}>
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
                        style={{ "--set-color": chip.winnerTeam?.color ?? "transparent", "--set-fill": chip.winnerTeam?.gradient ?? chip.winnerTeam?.color ?? "transparent" }}
                    >
                        <span className={css.set_label}>{chip.label === "DEC" ? "Decider" : `Set ${chip.set}`}</span>
                        {chip.result ? (
                            <span className={css.set_value}>
                                <span className={css.set_win} />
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
                    </Tag>
                );
            })}
        </div>
        {extra ? cloneElement(extra, { ghost: true }) : null}
    </div>
);

const OfficialCrest = ({ eventName, eventNumber, stageText, pemType, city, angle }) => (
    <FlipNudge angle={angle} className={`${css.top} ${css.crest_row}`}>
        <span className={`${css.crest_plate} ${css.crest_plate_left}`}>
            <span className={css.crest_kicker}>{city ?? "Official"}</span>
            <span className={css.crest_title}>
                <Fit>
                    {eventName} <span className={css.crest_number}>{eventNumber}</span>
                </Fit>
            </span>
        </span>
        <span className={css.crest}>
            <span className={css.crest_shield} aria-hidden="true" />
            <span className={css.crest_trophy}>
                <PemTrophy type={pemType} size={36} />
            </span>
        </span>
        <span className={`${css.crest_plate} ${css.crest_plate_right}`}>
            <span className={css.crest_kicker}>
                <span className={css.crest_live} aria-hidden="true" />
                Live
            </span>
            <span className={css.crest_title}>
                <Fit>{stageText}</Fit>
            </span>
        </span>
    </FlipNudge>
);

const TopTab = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.top}>
        <span className={css.top_tab}>
            {pemType !== "pgxCm" ? (
                <span className={css.top_trophy}>
                    <PemTrophy type={pemType} size={22} />
                </span>
            ) : null}
            <span className={css.top_event}>{eventName}</span>
            <span className={css.top_number}>{eventNumber}</span>
            {stageText ? (
                <>
                    <span className={css.top_sep} />
                    <span className={css.top_stage}>
                        <FitText>{stageText}</FitText>
                    </span>
                </>
            ) : null}
        </span>
    </div>
);

export function PgxScorebug({
    fast = false,
    seriesState,
    setsToWin,
    displayedRound,
    eventName,
    eventNumber,
    stageText,
    pemType,
    point,
    activeCheat,
    finalRoundMinis,
    displayedMiniSquares,
    penaltyAttempt,
    suddenDeath,
    penaltyAttempts,
    overtimeToWin,
    entrance = false,
    official = false,
    officialCity = null,
}) {
    const perksShown = useHudPerksShown();
    const flip = useFlipDeck(seriesState, { displayedRound, point, finalRoundMinis, displayedMiniSquares }, setsToWin, point, official, fast);
    const turn = useFlipTurn(flip.deck);
    const s = flip.shown;
    ({ displayedRound, point, finalRoundMinis, displayedMiniSquares } = flip.extra);
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const roundShown = preview ? otPreviewRound(s) : displayedRound;
    const squaresShown = preview ? 10 : displayedMiniSquares;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current && !official;
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = s.banner && !s.banner.tie ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null;
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const wipe = useSeriesWipe(celebrate && !!winnerSide);
    const winsCaption = setsToWin > 1 ? "Wins the series" : "Wins the match";
    const finaleFor = (side) => (winnerSide && !wipe.held ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const pillsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <Pills kind="pens" side={side} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <Pills side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? s.roundWins ?? 0 : s.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        pills: pillsFor(side),
        momentum: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
    });

    const prevActionRef = useRef(s.pendingAction?.type ?? null);
    const nextTagKey = s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner ? `ot-${Math.max(1, s.overtimeBlock ?? 1)}` : null;
    const fromMorph = prevActionRef.current === "NEXT_OT" && !s.pendingAction;
    const morphTagRef = useRef(null);
    if (fromMorph && nextTagKey && !official) morphTagRef.current = nextTagKey;

    useEffect(() => {
        prevActionRef.current = s.pendingAction?.type ?? null;
    });

    let tag = null;
    if (s.banner && !s.banner.tie && official) {
        tag = null;
    } else if (s.banner && !s.banner.tie) {
        if (!celebrate || wipe.stage === "out" || wipe.stage === "done") tag = { key: "gg", tone: "gg", top: winsCaption, bottom: `Team ${winnerTeam?.name}`, team: winnerTeam, delay: celebrate ? 0.6 : 0 };
    } else if (isPens && !s.penaltyResolved) {
        const side = s.penaltyTurn;
        tag = { key: `shoot-${side}`, tone: "shoot", top: side === "left" ? "◀ Shoots" : "Shoots ▶", bottom: `Team ${(side === "left" ? s.leftTeam : s.rightTeam)?.name}`, team: side === "left" ? s.leftTeam : s.rightTeam };
    } else if (s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner && s.pendingAction?.type !== "NEXT_OT") {
        const block = Math.max(1, s.overtimeBlock ?? 1);
        tag = { key: `ot-${block}`, tone: "ot", top: pemOvertimeName(block), bottom: `First to ${overtimeToWin}` };
    }

    const centreNow = liveCentre({ s: view, setsToWin, displayedRound: roundShown, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate, delay: WIPE_CLEAR });
    const beforeWipeRef = useRef(null);
    if (!s.banner) beforeWipeRef.current = { centre: centreNow, alert: !!point, tag };
    const before = wipe.held ? beforeWipeRef.current : null;
    if (before) tag = before.tag?.tone === "shoot" ? null : before.tag;

    const tagStyle = (t) =>
        t.tone === "gg"
            ? { background: t.team?.gradient ?? t.team?.color, color: pemTextOn(t.team?.color) }
            : t.tone === "shoot"
                ? { "--team-color": t.team?.color }
                : undefined;

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""} ${official ? css.off : ""}`} style={{ "--fill-at": "0ms", "--fin-at": `${WIPE_CLEAR * 1000}ms` }}>
            {setsToWin > 1 || perksShown ? <PgxSets chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="pgx" hud={css} seriesState={s} />} /> : null}
            {official ? <LiveCondition hud="pgx_off" seriesState={s} /> : null}
            {official ? (
                <OfficialCrest eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} city={officialCity} angle={turn.angle} />
            ) : (
                <TopTab eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            )}
            {official ? null : <LiveCondition hud="pgx" seriesState={s} />}
            <PgxBar
                left={sideProps("left")}
                right={sideProps("right")}
                centre={before?.centre ?? centreNow}
                alert={before ? before.alert : !!point}
                className={css.bar_wrap_tab}
                official={official}
                angle={turn.angle}
                hang={
                    <>
                        <motion.span className={css.tab_hint} aria-hidden="true" initial={false} animate={{ opacity: official && !!flip.deck && !!tag ? 1 : 0 }} transition={{ duration: 0.18, delay: official && !!flip.deck ? 0.08 : FLIP_OUT + FLIP_IN }} />
                        <div className={css.tab_slot}>
                            <motion.div className={css.tab_tuck} initial={false} animate={{ y: official && flip.deck ? "calc(-100% + 3px)" : "0%" }} transition={{ duration: 0.18, ease: "easeInOut", delay: official && flip.deck ? 0 : FLIP_OUT + FLIP_IN }}>
                                <AnimatePresence initial={false} custom={fromMorph}>
                                    {tag ? (
                                        <motion.span
                                            key={tag.key}
                                            className={`${css.tag} ${css[`tag_${tag.tone}`] ?? ""}`}
                                            style={tagStyle(tag)}
                                            variants={{
                                                hidden: { y: "-100%" },
                                                shown: { y: "0%", transition: { duration: tag.delay ? 0.5 : 0.34, delay: tag.delay ?? 0, ease: EASE } },
                                                gone: (instant) => (instant ? { opacity: 0, transition: { duration: 0 } } : { y: "-100%", transition: { duration: 0.26, ease: "easeIn" } }),
                                            }}
                                            initial={morphTagRef.current === tag.key ? false : "hidden"}
                                            animate="shown"
                                            exit="gone"
                                        >
                                            <span className={css.tag_top}>
                                                <Fit>{tag.top}</Fit>
                                            </span>
                                            <span className={css.tag_bottom}>
                                                <Fit>{tag.bottom}</Fit>
                                            </span>
                                            {tag.tone === "gg" ? <span className={pem.gg_shine} aria-hidden="true" /> : null}
                                        </motion.span>
                                    ) : null}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    </>
                }
            >
                {official ? <FlipDeck angle={turn.angle} face={turn.face} /> : (
                    <>
                        <Panel seriesState={s} setsToWin={setsToWin} />
                        <SeriesWipe stage={wipe.stage} setStage={wipe.setStage} team={winnerTeam} side={winnerSide} caption={winsCaption} />
                    </>
                )}
            </PgxBar>
        </div>
    );
}

export const PgxRow = ({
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
            : label
                ? { tone: "alert", big: `Round ${roundNumber}`, small: label }
                : {
                    tone: extended ? "extended" : "normal",
                    big: winner ? (
                        <span className={css.winner}>
                            {winnerSide === "left" ? <FaCaretLeft aria-hidden="true" /> : null}
                            {winner.name}
                            {winnerSide === "right" ? <FaCaretRight aria-hidden="true" /> : null}
                        </span>
                    ) : `Round ${roundNumber}`,
                    small: extended ? "Extended Round" : `Round ${roundNumber}`,
                    onSmallClick: extended?.onClick ?? null,
                };

    const glowFor = (side) => {
        const own = side === "left" ? leftGlow : rightGlow;
        const other = side === "left" ? rightGlow : leftGlow;
        return own ? "won" : finaleSide && other ? "lost" : null;
    };

    const pillsFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        if (penalties) {
            return (
                <Pills
                    kind="pens"
                    side={side}
                    total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)}
                    results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []}
                    opacity={opacity}
                />
            );
        }
        if (squaresTotal > 0) return <Pills side={side} team={side === "left" ? leftTeam : rightTeam} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
        return <span className={css.pills} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        pills: pillsFor(side),
        momentum: (side === "left" ? leftMomentumStreak : rightMomentumStreak) ?? 0,
        finale: finaleFor(side),
        celebrate: inView,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        glow: glowFor(side),
        animated: false,
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row} ${official === "pgx" ? css.off : ""}`}>
                <PgxBar left={sideProps("left")} right={sideProps("right")} centre={centre} alert={!!label} official={official === "pgx"} />
            </div>
        </div>
    );
};

export const PgxBoard = ({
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
        pills: <span className={css.pills} />,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        glow: (side === "left" ? leftGlow : rightGlow) ? "won" : null,
        animated: false,
    });

    return (
        <div className={`${css.hud} ${css.board} ${official === "pgx" ? css.off : ""}`}>
            <PgxBar left={sideProps("left")} right={sideProps("right")} centre={centre} official={official === "pgx"} />
        </div>
    );
};

export function PgxIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType, onDone, official = false }) {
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

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div
                    key="pgx-intro"
                    className={`${css.hud} ${css.intro} ${official ? css.off : ""}`}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.25, delay: 0.45 } }}
                    transition={{ duration: 0.2 }}
                >
                    <span className={css.intro_beam} aria-hidden="true" />
                    <span className={`${css.intro_beam} ${css.intro_beam_2}`} aria-hidden="true" />
                    <div className={css.intro_stage}>
                        <motion.div
                            className={css.intro_head}
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -24, transition: { duration: 0.25, ease: "easeIn" } }}
                            transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
                        >
                            {pemType !== "pgxCm" ? (
                            <motion.span
                                className={css.intro_trophy}
                                initial={{ scale: 0.3, rotate: -12, opacity: 0 }}
                                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                transition={{ duration: 0.55, delay: 0.2, ease: [0.3, 1.5, 0.5, 1] }}
                            >
                                <PemTrophy type={pemType} size={52} />
                            </motion.span>
                            ) : null}
                            <motion.span
                                className={css.intro_event}
                                initial={{ letterSpacing: "0.6em", opacity: 0, filter: "blur(8px)" }}
                                animate={{ letterSpacing: "0.04em", opacity: 1, filter: "blur(0px)" }}
                                transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
                            >
                                {eventName}
                                <motion.span
                                    className={css.top_number}
                                    initial={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3, delay: 0.95, ease: [0.3, 1.5, 0.5, 1] }}
                                >
                                    {eventNumber}
                                </motion.span>
                            </motion.span>
                            <motion.span
                                className={css.intro_info}
                                initial={{ clipPath: "inset(0% 50% 0% 50%)" }}
                                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                                transition={{ duration: 0.45, delay: 0.75, ease: SWEEP }}
                            >
                                <span className={css.intro_info_head}>Best of {setsToWin * 2 - 1}</span>
                                <span className={css.intro_info_body}>{stageText}</span>
                            </motion.span>
                        </motion.div>
                        <div className={css.intro_teams}>
                            {["left", "right"].map((side) => {
                                const team = side === "left" ? seriesState.leftTeam : seriesState.rightTeam;
                                const from = side === "left" ? -520 : 520;
                                return (
                                    <motion.div
                                        key={side}
                                        className={`${css.intro_card} ${side === "right" ? css.intro_card_right : ""}`}
                                        style={{ "--team-color": team?.color ?? "#8b909e", "--team-gradient": team?.gradient ?? team?.color }}
                                        initial={{ x: from, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: from * 0.7, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
                                        transition={{ type: "spring", stiffness: 210, damping: 24, delay: 1.0 }}
                                    >
                                        <span className={css.intro_glow} aria-hidden="true" />
                                        <span className={css.intro_logo}>
                                            <HudPickSpot side={side} hud="intro">
                                                <PemCircle team={team} className={css.intro_circle} />
                                            </HudPickSpot>
                                        </span>
                                        <span className={css.intro_name}>
                                            <span className={css.intro_prefix}>Team</span>
                                            <span className={css.intro_name_text}>
                                                <Fit>{team?.name}</Fit>
                                            </span>
                                            <IntroHome team={team} className={css.intro_home} />
                                        </span>
                                    </motion.div>
                                );
                            })}
                            <motion.span
                                className={css.intro_vs}
                                initial={{ opacity: 0, scale: 0.2, rotate: -90 }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }}
                                transition={{ duration: 0.45, delay: 1.35, ease: [0.3, 1.5, 0.5, 1] }}
                            >
                                VS
                            </motion.span>
                        </div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
