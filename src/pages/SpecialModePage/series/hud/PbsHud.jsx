import { useEffect, useLayoutEffect, useRef, useState, cloneElement } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCaretLeft, FaCaretRight, FaCrosshairs, FaFlagCheckered, FaTrophy } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import css from "./Pbs.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import base from "../../SpecialModePage.module.css";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { readableOnDark } from "../../logic/colors.js";
import { PemCircle, PemTrophy } from "./PemParts.jsx";
import { BlastFluid, BlastCoins } from "./BlastFluid.jsx";
import {
    STINGER_MIN_MS,
    buildPemSetChips,
    getErStatus,
    getPemPenaltyWindow,
    isFreshPemSeries,
    otPreviewRound,
    otPreviewState,
    pemOvertimeName,
    pemSetLabel,
    pemTextOn,
    STREAK_MIN,
    streakTier,
    useOtMorphPreview,
} from "./pemHud.js";

const REGULATION_ROUNDS = 24;
const OT_ROUNDS = 6;
const ER_TO_WIN = 4;
const MORPH_MS = 480;
const INTRO_MS = 3400;
const WON_MS = 1500;
const NAMES_MS = 3400;
const SET_WIN_HOLD_MS = 30000;
const STING_SET_MS = 3000;
const STING_SERIES_MS = 3800;
const STING_OUT_MS = 460;
const EASE = [0.22, 1, 0.36, 1];
const HEX = /^#[0-9a-f]{6}$/i;
const SET_ACTIONS = ["NEXT_SET", "NEXT_SET_AFTER_PENALTIES"];

export const Fit = ({ children }) => {
    const ref = useRef(null);
    const fitKey = typeof children === "string" || typeof children === "number" ? String(children) : children;

    useLayoutEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        const fit = () => {
            node.style.fontSize = "";
            const parent = node.parentElement;
            const pad = parent ? parseFloat(getComputedStyle(parent).paddingLeft) + parseFloat(getComputedStyle(parent).paddingRight) : 0;
            const room = Math.max(0, (parent?.clientWidth ?? 0) - pad);
            let scale = 100;
            for (let i = 0; i < 4 && room > 0 && node.scrollWidth > room; i++) {
                scale = Math.floor(scale * (room / node.scrollWidth) * 10) / 10;
                node.style.fontSize = `${scale}%`;
            }
        };
        fit();
        let alive = true;
        document.fonts?.ready?.then(() => alive && fit());
        document.fonts?.addEventListener?.("loadingdone", fit);
        return () => {
            alive = false;
            document.fonts?.removeEventListener?.("loadingdone", fit);
        };
    }, [fitKey]);

    return (
        <span ref={ref} className={css.fit}>
            {children}
        </span>
    );
};

const teamVars = (team) => {
    const color = team?.color ?? "#8b909e";
    return {
        "--team": color,
        "--team-gradient": team?.gradient ?? color,
        "--team-ink": HEX.test(color) ? readableOnDark(color) : color,
        "--team-text": pemTextOn(color),
    };
};

const roundTotal = (s) => REGULATION_ROUNDS + (s.isOvertime ? Math.max(1, s.overtimeBlock ?? 1) * OT_ROUNDS : 0);

const Segments = ({ kind, team, total, lit = 0, results = [], nextIndex = null, side }) => {
    if (kind === "pens") {
        return (
            <span className={css.segments} data-kind="pens" data-side={side}>
                {getPemPenaltyWindow(results, total).map(({ index, result }) => (
                    <span key={index} className={css.pen} data-result={result ?? "none"} data-next={index === nextIndex ? "true" : "false"}>
                        {result === "success" ? <FaCheck aria-hidden="true" /> : result === "fail" ? <FaXmark aria-hidden="true" /> : null}
                    </span>
                ))}
            </span>
        );
    }
    return (
        <span className={css.segments} data-side={side} style={teamVars(team)}>
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.segment} data-lit={i < lit ? "true" : "false"} />
            ))}
        </span>
    );
};

const PbsStreak = ({ value = 0, animated = true }) => (
    <AnimatePresence initial={false}>
        {value >= STREAK_MIN ? (
            <motion.span
                key="streak"
                className={css.streak_tile}
                data-tier={streakTier(value)}
                initial={animated ? { y: -18, opacity: 0 } : false}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0, transition: { duration: 0.26, ease: "easeIn" } }}
                transition={{ duration: 0.36, ease: EASE }}
            >
                <span className={css.streak_small}>Streak</span>
                <span className={css.streak_digits}>
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                            key={value}
                            className={css.streak_big}
                            initial={animated ? { y: 12, opacity: 0 } : false}
                            animate={{ y: 0, opacity: 1 }}
                            exit={animated ? { y: -12, opacity: 0 } : undefined}
                            transition={{ duration: 0.24, ease: EASE }}
                        >
                            {value}
                        </motion.span>
                    </AnimatePresence>
                </span>
            </motion.span>
        ) : null}
    </AnimatePresence>
);

const EDGE_RUN = { open: { peak: 4.6, ms: 520 }, closed: { peak: 3.4, ms: 420 }, fast: { peak: 2.2, ms: 240 } };

const POINT_ICONS = { set: FaFlagCheckered, match: FaTrophy, shoot: FaCrosshairs };

const Wing = ({ side, team, pane = null, wonLabel = "Round win", pointLabel = "", pointIcon = "set", fast = false, animated = true }) => {
    const [track, setTrack] = useState({ pane, last: pane, opened: !!pane, wipes: 0, won: wonLabel, point: pointLabel, icon: pointIcon, roll: "none" });
    if (track.pane !== pane || (pane === "won" && track.won !== wonLabel) || (pane === "point" && (track.point !== pointLabel || track.icon !== pointIcon))) {
        const roll = !animated
            ? "none"
            : track.pane === "point" && pane === "won"
            ? "out"
            : track.pane === "won" && pane === "name" && track.roll === "out"
            ? "back"
            : track.pane === pane
            ? track.roll
            : "none";
        setTrack({
            pane,
            last: pane ?? track.last,
            opened: track.opened || !!pane,
            roll,
            wipes: track.pane && pane && track.pane !== pane && roll === "none" ? track.wipes + 1 : track.wipes,
            won: pane === "won" ? wonLabel : track.won,
            point: pane === "point" ? pointLabel : track.point,
            icon: pane === "point" ? pointIcon : track.icon,
        });
    }
    const state = pane ? "open" : track.opened ? "closed" : "idle";
    const quick = fast && state === "closed";
    const edgeRef = useRef(null);
    const edgeRunRef = useRef(null);
    const stateRef = useRef(state);
    const Icon = POINT_ICONS[track.icon] ?? FaFlagCheckered;

    useLayoutEffect(() => {
        if (stateRef.current === state) return;
        stateRef.current = state;
        const el = edgeRef.current;
        if (!el || !animated) return;
        const from = getComputedStyle(el).transform;
        edgeRunRef.current?.cancel();
        const run = quick ? EDGE_RUN.fast : EDGE_RUN[state === "open" ? "open" : "closed"];
        edgeRunRef.current = el.animate(
            [{ transform: from === "none" ? "scaleX(1)" : from }, { transform: `scaleX(${run.peak})`, offset: 0.42 }, { transform: "scaleX(1)" }],
            { duration: run.ms, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        );
    }, [state, animated, quick]);

    return (
        <span className={css.wing} data-side={side} data-state={state} data-fast={quick ? "true" : "false"} data-pane={pane ?? track.last ?? "none"} data-roll={track.roll} data-still={animated ? "false" : "true"} style={teamVars(team)} aria-hidden="true">
            <span className={css.wing_run}>
                <span className={css.pane} data-kind="name">
                    <span className={css.pane_text}><Fit>{team?.name}</Fit></span>
                </span>
                <span className={css.pane} data-kind="won">
                    <span className={css.pane_shine} />
                    <span className={css.pane_text}><Fit>{track.won}</Fit></span>
                </span>
                <span className={css.pane} data-kind="point">
                    <span className={css.pane_text}><Fit>{track.point}</Fit></span>
                    <span className={css.point_block}>
                        <span className={css.point_pulse} />
                        <Icon aria-hidden="true" />
                    </span>
                </span>
                <span className={css.roll}>
                    <span className={css.roll_inner}>
                        <span className={css.pane_shine} />
                        <span className={`${css.pane_text} ${css.roll_text}`}><Fit>{track.won}</Fit></span>
                    </span>
                </span>
                {track.wipes > 0 ? <span key={track.wipes} className={css.wing_wipe} /> : null}
                <span ref={edgeRef} className={css.wing_edge} />
            </span>
        </span>
    );
};
const Side = ({ side, team, score, setsTotal, setsLit, finale, celebrate, result, glow, cheat = false, animated = true }) => (
    <div className={css.side} data-side={side} data-finale={finale ?? "none"} data-play={finale && celebrate ? "true" : "false"} data-glow={glow ?? "none"} style={teamVars(team)}>
        <span className={css.fill} aria-hidden="true" />
        <span className={css.logo}>
            <PemCircle team={team} className={css.circle} />
            {result ? <span className={css.result} data-result={result}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            {cheat ? (
                <span className={css.cheat_anchor}>
                    <span className={`${base.cheat_indicator} ${side === "left" ? base.cheat_indicator_left : base.cheat_indicator_right}`} aria-hidden="true" />
                </span>
            ) : null}
        </span>
        <span className={css.score_cell}>
            <span className={css.pips}>
                {Array.from({ length: setsTotal }, (_, i) => (
                    <span key={i} className={css.pip} data-won={setsLit > i ? "true" : "false"} />
                ))}
            </span>
            <span className={css.score_box}>
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                        key={score}
                        className={css.score}
                        initial={animated ? { y: "62%", opacity: 0 } : false}
                        animate={{ y: 0, opacity: 1 }}
                        exit={animated ? { y: "-62%", opacity: 0 } : undefined}
                        transition={{ duration: 0.26, ease: EASE }}
                    >
                        {score}
                    </motion.span>
                </AnimatePresence>
            </span>
        </span>
    </div>
);

const Centre = ({ tone, top, big, sub, team, onSubClick = null }) => (
    <div className={css.centre} data-tone={tone} style={tone === "gg" ? teamVars(team) : undefined}>
        <span className={css.centre_top}>{top ? <Fit>{top}</Fit> : null}</span>
        <span className={css.centre_main}>
            {big != null && big !== "" ? (
                <span key={`${tone}-${typeof big === "string" || typeof big === "number" ? big : "node"}`} className={css.centre_big}>
                    <Fit>{big}</Fit>
                </span>
            ) : null}
            {sub ? (
                onSubClick ? (
                    <button type="button" className={`${css.centre_sub} ${css.centre_link}`} onClick={onSubClick} title="Show this round in the Extended Rounds">
                        {sub}
                    </button>
                ) : (
                    <span className={css.centre_sub}>{sub}</span>
                )
            ) : null}
        </span>
    </div>
);

export const PbsBar = ({ left, right, centre, wings = null, className = "" }) => (
    <div className={`${css.bar} ${className}`}>
        {wings?.left ?? <Wing side="left" team={left.team} animated={false} />}
        {wings?.right ?? <Wing side="right" team={right.team} animated={false} />}
        <div className={css.plate}>
            <Side side="left" {...left} />
            <Centre {...centre} />
            <Side side="right" {...right} />
        </div>
    </div>
);

const pbsCue = (s, setsToWin) => {
    const total = setsToWin * 2 - 1;
    const set = s.setNumber ?? 1;
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const block = s.isOvertime ? Math.max(0, s.overtimeBlock ?? 0) : 0;

    if (s.tiebreakerPhase === "extended" || s.pendingAction?.type === "START_EXTENDED") {
        return { key: `er-${set}`, tag: "Extended Rounds", score: `${rw}-${rl}` };
    }

    const action = s.pendingAction;
    if (!action) return null;

    if (SET_ACTIONS.includes(action.type)) {
        if (Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0) >= setsToWin) return null;
        return { key: action.executeAt, tag: pemSetLabel(set + 1, total), score: `${s.playerWonSets ?? 0}-${s.playerLostSets ?? 0}`, at: action.executeAt };
    }

    if (action.type === "NEXT_OT") {
        return { key: action.executeAt, tag: pemOvertimeName(block + 1), score: `${rw}-${rl}`, at: action.executeAt };
    }

    return null;
};

const Countdown = ({ at }) => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 200);
        return () => clearInterval(timer);
    }, []);

    const left = Math.max(0, Math.ceil((at - now) / 1000));
    return <span className={css.next_timer}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</span>;
};

const NextUp = ({ seriesState: s, setsToWin }) => {
    const action = s.pendingAction;
    const [timed, setTimed] = useState(null);

    useEffect(() => {
        if (!action?.executeAt) return undefined;
        const remaining = action.executeAt - Date.now();
        const cue = pbsCue(s, setsToWin);
        if (!cue || remaining < STINGER_MIN_MS) return undefined;
        const at = action.executeAt;
        setTimed({ ...cue, at });
        const timer = setTimeout(() => setTimed(null), remaining);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    const extended = s.tiebreakerPhase === "extended" ? pbsCue(s, setsToWin) : null;
    const shown = (timed && action?.executeAt === timed.at ? timed : null) ?? extended;

    return (
        <AnimatePresence>
            {shown ? (
                <motion.div
                    key={shown.key}
                    className={css.next}
                    aria-hidden="true"
                    initial={{ x: 44, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 44, opacity: 0, transition: { duration: 0.24, ease: "easeIn" } }}
                    transition={{ duration: 0.42, ease: EASE, opacity: { duration: 0.09 } }}
                >
                    <span className={css.next_head}>
                        <span className={css.next_label}>Next up</span>
                        <motion.span className={css.next_tag} initial={{ x: -18, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.34, delay: 0.14, ease: EASE }}>
                            <Fit>{shown.tag}</Fit>
                        </motion.span>
                    </span>
                    <span className={css.next_row}>
                        <span className={css.next_block} style={teamVars(s.leftTeam)}>
                            <PemCircle team={s.leftTeam} className={css.next_circle} />
                        </span>
                        <span className={css.next_score}>{shown.score}</span>
                        <span className={css.next_block} style={teamVars(s.rightTeam)}>
                            <PemCircle team={s.rightTeam} className={css.next_circle} />
                        </span>
                    </span>
                    {shown.at ? <Countdown at={shown.at} /> : null}
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

const liveCentre = ({ s, setsToWin, displayedRound, leftMinis, rightMinis, penaltyAttempt, suddenDeath, winnerTeam, setOver }) => {
    const total = roundTotal(s);
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", top: "Final", big: "Draw" };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", top: setsToWin > 1 ? `Series ${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, big: "GG", team: winnerTeam };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: "tiebreak", top: suddenDeath ? "Sudden death" : "Penalties", big: `Attempt ${penaltyAttempt}` };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", top: "Tiebreaker", big: "ER" };
    return { tone: "normal", top: `Round ${displayedRound} / ${total}`, big: setOver ? "-" : `${leftMinis}:${rightMinis}` };
};

const SetChip = ({ chip, index, selected, onSelect, animated }) => {
    const Tag = onSelect ? "button" : "span";
    const done = !!chip.result;
    const [track, setTrack] = useState({ done, fresh: false });
    if (track.done !== done) setTrack({ done, fresh: done && animated });
    const extra = chip.result?.extra ?? null;

    return (
        <Tag
            type={onSelect ? "button" : undefined}
            disabled={onSelect ? selected : undefined}
            onClick={onSelect ? () => onSelect(index) : undefined}
            className={`${css.set} ${selected ? css.set_selected : ""}`}
            data-status={chip.status}
            data-extra={extra ? "true" : "false"}
            data-fresh={track.fresh ? "true" : "false"}
            style={teamVars(chip.winnerTeam)}
            title={chip.winnerTeam ? `${chip.label === "DEC" ? "Decider" : `Set ${chip.set}`}: Team ${chip.winnerTeam.name}` : undefined}
        >
            <span className={css.set_label}>{chip.label === "DEC" ? "Decider" : `Set ${chip.set}`}</span>
            {chip.result ? (
                <span className={css.set_body}>
                    {chip.winnerTeam ? <PemCircle team={chip.winnerTeam} className={css.set_circle} /> : null}
                    <span className={css.set_score}>
                        {chip.result.leftScore}-{chip.result.rightScore}
                    </span>
                </span>
            ) : chip.status === "current" ? (
                <span className={css.set_body}>
                    <span className={css.set_live}>
                        <span className={css.set_dot} />
                        Live
                    </span>
                </span>
            ) : (
                <span className={css.set_body}>
                    <span className={css.set_dash}>-</span>
                </span>
            )}
            {extra ? <span className={css.set_extra}>{extra.label} {extra.left}-{extra.right}</span> : null}
            <span className={css.set_sweep} aria-hidden="true" />
        </Tag>
    );
};

export const PbsSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, animated = false }) => (
    <div className={`${css.hud} ${css.sets}`} data-count={chips.length > 7 ? "many" : chips.length > 5 ? "more" : "few"}>
        {extra}
        <span className={css.strip}>
            <span className={`${css.set} ${css.set_bo}`}>
                <span className={css.set_label}>Best of</span>
                <span className={css.set_value}>{bestOf}</span>
            </span>
            {chips.map((chip, i) => (
                <SetChip key={chip.set} chip={chip} index={i} selected={selectedIndex === i} onSelect={onSelect} animated={animated} />
            ))}
        </span>
        {extra ? cloneElement(extra, { ghost: true }) : null}
    </div>
);
const useFace = (holdA, holdB, enabled) => {
    const [face, setFace] = useState("a");

    useEffect(() => {
        if (!enabled) {
            setFace("a");
            return undefined;
        }
        const timer = setTimeout(() => setFace((now) => (now === "a" ? "b" : "a")), face === "a" ? holdA : holdB);
        return () => clearTimeout(timer);
    }, [face, holdA, holdB, enabled]);

    return enabled ? face : "a";
};

const Rotor = ({ face = "a", a, b = null, className = "" }) => (
    <span className={`${css.rotor} ${className}`} data-face={face}>
        <span className={css.rotor_a}>{a}</span>
        {b ? <span className={css.rotor_b}>{b}</span> : null}
    </span>
);

const setResultOf = (s) => {
    const chip = buildPemSetChips(s).find((item) => item.set === (s.setNumber ?? 1));
    const leftScore = chip?.result?.leftScore ?? s.roundWins ?? 0;
    const rightScore = chip?.result?.rightScore ?? s.roundLosses ?? 0;
    const side = chip?.winnerTeam ? (chip.winnerTeam.id === s.leftTeam?.id ? "left" : "right") : leftScore >= rightScore ? "left" : "right";
    return { side, team: side === "left" ? s.leftTeam : s.rightTeam, leftScore, rightScore, extra: chip?.result?.extra ?? null };
};

const setWinLabel = (set, setsToWin) => {
    const name = pemSetLabel(set, setsToWin * 2 - 1);
    return name === "Decider" ? "Decider win" : `${name} win`;
};

const useWingPhase = (s, ready, setsToWin) => {
    const [phase, setPhase] = useState(null);
    const [fast, setFast] = useState(false);
    const timerRef = useRef(null);
    const phaseRef = useRef(null);
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const action = s.pendingAction;
    const prevRef = useRef([rw, rl]);
    const set = s.setNumber ?? 1;
    const block = s.isOvertime ? Math.max(1, s.overtimeBlock ?? 1) : 0;
    const startKey = s.banner || action ? null : s.tiebreakerPhase === "penalties" ? `pens-${set}` : s.tiebreakerPhase === "idle" ? `set-${set}-${block}` : null;
    const startRef = useRef(isFreshPemSeries(s) ? null : startKey);
    const taken = (s.miniWins ?? 0) + (s.miniLosses ?? 0) + (s.penaltyLeftResults?.length ?? 0) + (s.penaltyRightResults?.length ?? 0);
    const takenRef = useRef(taken);

    const show = (value, ms) => {
        clearTimeout(timerRef.current);
        phaseRef.current = value;
        setFast(false);
        setPhase(value);
        timerRef.current = setTimeout(() => {
            phaseRef.current = null;
            setPhase(null);
        }, ms);
    };

    useEffect(() => {
        const [pw, pl] = prevRef.current;
        prevRef.current = [rw, rl];
        const side = rw === pw + 1 && rl === pl ? "left" : rl === pl + 1 && rw === pw ? "right" : null;
        if (!side || s.banner || s.tiebreakerPhase !== "idle") return;
        if (s.pendingAction && s.pendingAction.type !== "NEXT_OT") return;
        show({ kind: "won", side, label: "Round win" }, WON_MS);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rw, rl]);

    useEffect(() => {
        if (!action?.executeAt || s.banner || !SET_ACTIONS.includes(action.type)) return;
        const remaining = action.executeAt - Date.now();
        if (remaining < STINGER_MIN_MS) return;
        show({ kind: "won", side: setResultOf(s).side, label: setWinLabel(set, setsToWin), held: true }, remaining + SET_WIN_HOLD_MS);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    useEffect(() => {
        if (!ready || startKey == null || startKey === startRef.current) return;
        startRef.current = startKey;
        show({ kind: "names" }, NAMES_MS);
    }, [ready, startKey]);

    useEffect(() => {
        const before = takenRef.current;
        takenRef.current = taken;
        if (taken <= before || s.pendingAction || s.banner) return;
        const kind = phaseRef.current?.kind;
        if (kind !== "won" && kind !== "names") return;
        clearTimeout(timerRef.current);
        phaseRef.current = null;
        setFast(true);
        setPhase(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [taken]);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    return { phase, fast };
};

const useStingCue = (s, setsToWin, winnerTeam, celebrate) => {
    const [cue, setCue] = useState(null);
    const timersRef = useRef([]);
    const action = s.pendingAction;
    const finalKey = winnerTeam && celebrate ? `gg-${winnerTeam.id}` : null;

    const play = (next, ms) => {
        timersRef.current.forEach(clearTimeout);
        setCue({ ...next, out: false });
        timersRef.current = [
            setTimeout(() => setCue((now) => (now ? { ...now, out: true } : now)), Math.max(0, ms - STING_OUT_MS)),
            setTimeout(() => setCue(null), ms),
        ];
    };

    useEffect(() => {
        if (!action?.executeAt || s.banner || !SET_ACTIONS.includes(action.type)) return;
        const remaining = action.executeAt - Date.now();
        if (remaining < 2200) return;
        const result = setResultOf(s);
        const name = pemSetLabel(s.setNumber ?? 1, setsToWin * 2 - 1);
        play(
            {
                key: action.executeAt,
                team: result.team,
                small: `${name} winner`,
                score: `${result.leftScore} - ${result.rightScore}`,
                extra: result.extra ? `${result.extra.label} ${result.extra.left}-${result.extra.right}` : null,
            },
            Math.min(STING_SET_MS, remaining - 150),
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    useEffect(() => {
        if (!finalKey) return;
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        play({ key: finalKey, team: winnerTeam, small: "Series winner", score: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins ?? 0} - ${s.roundLosses ?? 0}`, series: true }, STING_SERIES_MS);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [finalKey]);

    useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

    return cue;
};

const Sting = ({ cue, coins = false }) => (
    <div className={css.sting} data-on={cue ? "true" : "false"} data-series={cue?.series ? "true" : "false"} data-out={cue?.out ? "true" : "false"} style={teamVars(cue?.team)} aria-hidden="true">
        <BlastFluid
            panel
            active={!!cue}
            leaving={!!cue?.out}
            fallback={
                cue ? (
                    <span key={cue.key}>
                        <span className={css.sting_block} data-row="0" />
                        <span className={css.sting_block} data-row="1" />
                        <span className={css.sting_block} data-row="2" />
                        <span className={css.sting_flash} />
                    </span>
                ) : null
            }
        />
        {cue ? (
            <div key={cue.key} className={css.sting_inner}>
                {coins ? <BlastCoins leaving={!!cue.out} /> : null}
                <span className={css.sting_dash} />
                <span className={css.sting_cross} />
                <span className={css.sting_box}>
                    <span className={css.sting_coin}>
                        <PemCircle team={cue.team} className={css.sting_circle} />
                    </span>
                </span>
                <span className={css.sting_text}>
                    <span className={css.sting_line}>
                        <span className={css.sting_small}>{cue.small}</span>
                    </span>
                    <span className={css.sting_line}>
                        <span className={css.sting_name}><Fit>Team {cue.team?.name}</Fit></span>
                    </span>
                    <span className={css.sting_line}>
                        <span className={css.sting_score}>
                            {cue.score}
                            {cue.extra ? <span className={css.sting_extra}>{cue.extra}</span> : null}
                        </span>
                    </span>
                </span>
            </div>
        ) : null}
    </div>
);
export function PbsScorebug({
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
    ready = true,
}) {
    const perksShown = useHudPerksShown();
    const s = seriesState;
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const roundShown = preview ? otPreviewRound(s) : displayedRound;
    const squaresShown = preview ? 10 : displayedMiniSquares;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current;
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = s.banner && !s.banner.tie ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null;
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);
    const setOver = !!s.pendingAction && SET_ACTIONS.includes(s.pendingAction.type);
    const { phase, fast } = useWingPhase(s, ready, setsToWin);
    const stingCue = useStingCue(s, setsToWin, winnerTeam, celebrate);
    const hasStrip = setsToWin > 1;
    const leftFace = useFace(9000, 3400, hasStrip && !!stageText && !setOver && !s.banner);

    const live = s.tiebreakerPhase === "idle" && !s.banner && !preview && !s.pendingAction;
    const streakOf = (side) => (s.tiebreakerPhase === "idle" && !s.banner && !preview && !setOver ? s.liveStats?.[side]?.momentum ?? 0 : 0);
    const leftMinis = finalRoundMinis && !preview ? finalRoundMinis.left : view.miniWins ?? 0;
    const rightMinis = finalRoundMinis && !preview ? finalRoundMinis.right : view.miniLosses ?? 0;

    const paneFor = (side) => {
        if (s.banner) return s.banner.tie ? "name" : side === winnerSide ? "won" : "name";
        if (phase?.kind === "won") return phase.side === side ? "won" : null;
        if (setOver) return setResultOf(s).side === side ? "won" : null;
        if (phase?.kind === "names") return "name";
        if (isPens && !s.penaltyResolved && s.penaltyTurn === side) return "point";
        if (live && (point?.side === side || point?.side === "both")) return "point";
        return null;
    };

    const wingFor = (side) => (
        <Wing
            side={side}
            team={side === "left" ? s.leftTeam : s.rightTeam}
            pane={paneFor(side)}
            wonLabel={s.banner ? "Winner" : phase?.kind === "won" ? phase.label : setOver ? setWinLabel(s.setNumber ?? 1, setsToWin) : "Round win"}
            pointLabel={isPens ? "Shoots" : point?.label ?? ""}
            pointIcon={isPens ? "shoot" : /set/i.test(point?.label ?? "") ? "set" : "match"}
            fast={fast}
            animated={celebrate || !s.banner}
        />
    );

    const sideProps = (side) => ({
        cheat: isCheatTargeting(activeCheat, side),
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? view.roundWins ?? 0 : view.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        finale: finaleFor(side),
        celebrate,
    });

    const segmentsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = side === "left" ? s.penaltyLeftResults : s.penaltyRightResults;
            return <Segments kind="pens" side={side} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        return <Segments side={side} team={team} total={squaresShown} lit={side === "left" ? leftMinis : rightMinis} />;
    };

    let tag = null;
    if (isPens && !s.penaltyResolved) {
        const side = s.penaltyTurn;
        tag = { key: `shoot-${side}`, text: `Team ${(side === "left" ? s.leftTeam : s.rightTeam)?.name} shoots` };
    } else if (s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner && !s.pendingAction) {
        const block = Math.max(1, s.overtimeBlock ?? 1);
        tag = { key: `ot-${block}`, text: `${pemOvertimeName(block)} - First to ${overtimeToWin}` };
    }

    const stageSlab = (
        <span className={css.stage_slab}>
            <Fit>{stageText}</Fit>
        </span>
    );

    return (
        <div className={`${css.hud} ${css.scorebug} ${entrance ? css.entrance : ""}`} data-bo1={hasStrip ? "false" : "true"}>
            <div className={css.top}>
                <div className={css.corner_left}>
                    {hasStrip ? (
                        <Rotor face={leftFace} a={<PbsSets chips={buildPemSetChips(s)} bestOf={setsToWin * 2 - 1} animated />} b={stageText ? stageSlab : null} />
                    ) : (
                        <Rotor a={stageSlab} className={css.rotor_single} />
                    )}
                    {perksShown ? (
                        <span className={css.perks}>
                            <HudInsurance variant="pbs" hud={css} seriesState={s} />
                        </span>
                    ) : null}
                </div>
                <PbsBar
                    left={sideProps("left")}
                    right={sideProps("right")}
                    centre={liveCentre({ s: view, setsToWin, displayedRound: roundShown, leftMinis, rightMinis, penaltyAttempt, suddenDeath, winnerTeam, setOver })}
                    wings={{ left: wingFor("left"), right: wingFor("right") }}
                />
                <div className={css.corner_right}>
                    <div className={css.brand}>
                        {pemType === "none" ? null : (
                            <span className={css.brand_mark}>
                                <PemTrophy type={pemType} size={40} />
                            </span>
                        )}
                        <span className={css.brand_name}>
                            <span className={css.brand_text}>
                                <Fit>
                                    {eventName}
                                    <span className={css.brand_number}>{eventNumber}</span>
                                </Fit>
                            </span>
                        </span>
                    </div>
                    <NextUp seriesState={s} setsToWin={setsToWin} />
                </div>
                <Sting cue={stingCue} coins={pemType === "pbs"} />
            </div>
            <div className={css.under}>
                <div className={css.under_side} data-side="left">
                    {segmentsFor("left")}
                    <span className={css.streak}>
                        <PbsStreak value={streakOf("left")} />
                    </span>
                </div>
                <div className={css.tag_slot}>
                    <AnimatePresence initial={false}>
                        {tag ? (
                            <motion.span key={tag.key} className={css.tag} initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.3, ease: [0.7, 0, 0.2, 1] }}>
                                <Fit>{tag.text}</Fit>
                            </motion.span>
                        ) : null}
                    </AnimatePresence>
                </div>
                <div className={css.under_side} data-side="right">
                    {segmentsFor("right")}
                    <span className={css.streak}>
                        <PbsStreak value={streakOf("right")} />
                    </span>
                </div>
            </div>
        </div>
    );
}

export const PbsRow = ({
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

    const centre = ggBanner
        ? ggBanner.tie
            ? { tone: "final", top: "Final", big: "Draw" }
            : { tone: "gg", top: `Round ${roundNumber ?? ""}`.trim(), big: "GG", team: ggTeam }
        : penalties
            ? { tone: "tiebreak", top: "Penalties", big: `${attempts} ${attempts === 1 ? "Attempt" : "Attempts"}` }
            : label
                ? { tone: "alert", top: label, big: `Round ${roundNumber}` }
                : {
                    tone: extended ? "extended" : "normal",
                    top: `Round ${roundNumber}`,
                    big: winner ? (
                        <span className={css.winner}>
                            {winnerSide === "left" ? <FaCaretLeft aria-hidden="true" /> : null}
                            {winner.name}
                            {winnerSide === "right" ? <FaCaretRight aria-hidden="true" /> : null}
                        </span>
                    ) : "",
                    sub: extended ? "Extended Round" : null,
                    onSubClick: extended?.onClick ?? null,
                };

    const glowFor = (side) => {
        const own = side === "left" ? leftGlow : rightGlow;
        const other = side === "left" ? rightGlow : leftGlow;
        return own ? "won" : finaleSide && other ? "lost" : null;
    };

    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        finale: finaleFor(side),
        celebrate: inView,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        glow: glowFor(side),
        animated: false,
    });

    const segmentsFor = (side) => {
        if (penalties) {
            return <Segments kind="pens" side={side} total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)} results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []} />;
        }
        if (squaresTotal > 0) return <Segments side={side} team={side === "left" ? leftTeam : rightTeam} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} />;
        return <span className={css.segments} />;
    };

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <PbsBar
                    left={sideProps("left")}
                    right={sideProps("right")}
                    centre={centre}
                    wings={{
                        left: <Wing side="left" team={leftTeam} pane="name" animated={false} />,
                        right: <Wing side="right" team={rightTeam} pane="name" animated={false} />,
                    }}
                />
                <div className={css.under}>
                    <div className={css.under_side} data-side="left" style={{ opacity: leftOpacity }}>
                        {segmentsFor("left")}
                        {leftMomentumStreak ? (
                            <span className={css.streak}>
                                <PbsStreak value={leftMomentumStreak} animated={false} />
                            </span>
                        ) : null}
                    </div>
                    <div className={css.tag_slot} />
                    <div className={css.under_side} data-side="right" style={{ opacity: rightOpacity }}>
                        {segmentsFor("right")}
                        {rightMomentumStreak ? (
                            <span className={css.streak}>
                                <PbsStreak value={rightMomentumStreak} animated={false} />
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const PbsBoard = ({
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
}) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { tone: "gg", top: `Team ${ggTeam?.name}`, big: "GG", team: ggTeam }
        : roundsPlayed != null
            ? { tone: "normal", top: `${roundsLabel} played`, big: roundsPlayed }
            : { tone: "tiebreak", top: "Extended Rounds", big: "ER" };
    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        glow: (side === "left" ? leftGlow : rightGlow) ? "won" : null,
        animated: false,
    });

    return (
        <div className={`${css.hud} ${css.board}`}>
            <PbsBar
                left={sideProps("left")}
                right={sideProps("right")}
                centre={centre}
                wings={{
                    left: <Wing side="left" team={leftTeam} pane="name" animated={false} />,
                    right: <Wing side="right" team={rightTeam} pane="name" animated={false} />,
                }}
            />
        </div>
    );
};

const ErCard = ({ round, index, revealed, next, clinch, faded, lateMs, leftTeam, rightTeam, animate, showRound, onTileClick }) => {
    const team = round.winner === "left" ? leftTeam : rightTeam;
    const clickable = revealed && !!onTileClick && !!round.roundKey;
    const Card = clickable ? "button" : "span";
    const hasMinis = round.miniLeft != null && round.miniRight != null;
    const [track, setTrack] = useState({ revealed, fresh: false });
    if (track.revealed !== revealed) setTrack({ revealed, fresh: revealed && animate });

    return (
        <div
            className={css.er_slot}
            data-ext-round-key={round.roundKey ?? undefined}
            data-next={next ? "true" : "false"}
            data-faded={faded ? "true" : "false"}
            data-clinch={clinch ? "true" : "false"}
            data-fresh={track.fresh ? "true" : "false"}
            data-tall={showRound ? "true" : "false"}
            style={{ ...teamVars(revealed ? team : null), "--late": `${lateMs}ms` }}
        >
            <span className={css.er_clinch_slot}>
                {clinch ? <span className={css.er_clinch}>Clinched</span> : null}
            </span>
            <Card
                type={clickable ? "button" : undefined}
                onClick={clickable ? () => onTileClick(round) : undefined}
                title={revealed ? (clickable ? `Go to Round ${round.roundNumber}` : `${round.title}: Team ${team?.name}`) : undefined}
                className={css.er_card}
                data-link={clickable ? "true" : "false"}
            >
                <span className={css.er_label}>{round.label}</span>
                {revealed ? (
                    <span className={css.er_face}>
                        <PemCircle team={team} className={css.er_circle} />
                        <span className={css.er_name}><Fit>{team?.name}</Fit></span>
                        {hasMinis ? <span className={css.er_minis}>{round.miniLeft}:{round.miniRight}</span> : null}
                        {showRound && round.roundNumber != null ? <span className={css.er_round}>Round {round.roundNumber}</span> : null}
                    </span>
                ) : (
                    <span className={css.er_face}>
                        <span className={css.er_unknown}>{index + 1}</span>
                    </span>
                )}
                <span className={css.er_sweep} aria-hidden="true" />
            </Card>
            <span className={css.er_tally} data-shown={revealed ? "true" : "false"}>
                {revealed ? round.tallyLeft : "-"}
                <span className={css.er_tally_sep}>:</span>
                {revealed ? round.tallyRight : "-"}
            </span>
        </div>
    );
};

export const PbsErTrack = ({
    rounds,
    revealedCount = rounds.length,
    clinchIndex = null,
    decidedWinner = null,
    leftTeam,
    rightTeam,
    animate = true,
    showRoundNumbers = false,
    onTileClick = null,
    live = false,
}) => (
    <div className={`${css.hud} ${css.er_track}`}>
        {rounds.map((round, i) => {
            const revealed = i < revealedCount && !!round.winner;
            return (
                <ErCard
                    key={round.label}
                    round={round}
                    index={i}
                    revealed={revealed}
                    next={live && !revealed && i === revealedCount}
                    clinch={revealed && clinchIndex === i}
                    faded={revealed && !!decidedWinner && round.winner !== decidedWinner}
                    lateMs={animate && clinchIndex !== null && i > clinchIndex ? (i - clinchIndex) * 220 : 0}
                    leftTeam={leftTeam}
                    rightTeam={rightTeam}
                    animate={animate}
                    showRound={showRoundNumbers}
                    onTileClick={onTileClick}
                />
            );
        })}
    </div>
);

export const PbsExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const {
        leftTeam,
        rightTeam,
        roundWins,
        roundLosses,
        extRoundLeftScore: leftScore,
        extRoundRightScore: rightScore,
        extRoundRevealIndex: revealIndex,
        extRoundCommentaryShown: introShown,
        banner,
    } = seriesState;
    const total = details.rounds.length;
    const allRevealed = revealIndex >= total;
    const decided = allRevealed && leftScore !== rightScore ? (leftScore > rightScore ? "left" : "right") : null;
    const revealedCount = introShown ? revealIndex : 0;
    const status = getErStatus({
        rounds: details.rounds,
        revealIndex,
        introShown,
        resolved: seriesState.tiebreakerBigSymbol === "=" || !!banner || seriesState.playerWonSets + seriesState.playerLostSets >= seriesState.setNumber,
        leftScore,
        rightScore,
        leftTeam,
        rightTeam,
        setNumber: seriesState.setNumber,
        setsToWin,
        seriesOver: !!banner,
    });

    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: (side === "left" ? leftScore : rightScore) ?? 0,
        setsTotal: ER_TO_WIN,
        setsLit: Math.min((side === "left" ? leftScore : rightScore) ?? 0, ER_TO_WIN),
        finale: decided ? (decided === side ? "won" : "lost") : null,
        celebrate: true,
    });

    const wing = (side) => (
        <Wing side={side} team={side === "left" ? leftTeam : rightTeam} pane={decided === side ? "won" : "name"} wonLabel="ER win" />
    );

    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <BlastFluid calm />
            {pemType === "pbs" ? <BlastCoins /> : null}
            <span className={css.intro_dash} aria-hidden="true" />
            <span className={css.intro_cross} aria-hidden="true" />
            <motion.div className={css.er_panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.46, ease: EASE }}>
                <div className={css.er_head}>
                    {pemType === "none" ? null : (
                        <span className={css.er_trophy}>
                            <PemTrophy type={pemType} size={30} />
                        </span>
                    )}
                    <span className={css.er_event}>
                        {eventName}
                        <span className={css.brand_number}>{eventNumber}</span>
                    </span>
                    <span className={css.er_tag}>Extended Rounds - First to {ER_TO_WIN}</span>
                </div>
                <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                <div className={css.er_bar}>
                    <PbsBar
                        left={sideProps("left")}
                        right={sideProps("right")}
                        centre={{ tone: "tiebreak", top: "Compared", big: `${revealedCount} / ${total}` }}
                        wings={{ left: wing("left"), right: wing("right") }}
                    />
                </div>
                <PbsErTrack
                    rounds={details.rounds}
                    revealedCount={revealedCount}
                    clinchIndex={details.clinchIndex}
                    decidedWinner={decided}
                    leftTeam={leftTeam}
                    rightTeam={rightTeam}
                    live={!!introShown}
                />
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={status.key}
                            className={css.er_status}
                            style={teamVars(status.team)}
                            data-team={status.team ? "true" : "false"}
                            initial={{ opacity: 0, x: -24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.28, ease: EASE }}
                        >
                            <span className={css.er_status_block}>
                                {status.team ? <PemCircle team={status.team} className={css.er_status_circle} /> : "ER"}
                            </span>
                            <span className={css.er_status_body}>
                                <span className={css.er_status_label}>{status.label}</span>
                                <span className={css.er_status_text}>{status.text}</span>
                            </span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div>
    );
};
export function PbsIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType, onDone }) {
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

    const stageParts = String(stageText ?? "").split(" | ");
    const headline = stageParts[stageParts.length - 1] ?? "";
    const stageSub = stageParts.slice(0, -1).join(" · ");
    const [firstWord, ...restWords] = headline.split(" ");
    const out = { duration: 0.2, ease: "easeIn" };

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="pbs-intro" className={`${css.hud} ${css.intro}`} onClick={() => setOpen(false)} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0.999, transition: { duration: 0.7 } }}>
                    <BlastFluid
                        fallback={[0, 1, 2, 3, 4].map((i) => (
                            <motion.span
                                key={i}
                                className={css.intro_strip}
                                style={{ "--row": i }}
                                initial={false}
                                animate={{ x: 0 }}
                                exit={{ x: i % 2 ? "-101%" : "101%", transition: { duration: 0.46, delay: 0.16 + (i % 3) * 0.05, ease: [0.7, 0, 0.84, 0] } }}
                            />
                        ))}
                    />
                    {pemType === "pbs" ? <BlastCoins /> : null}
                    <motion.span className={css.intro_dash} initial={{ opacity: 0, scale: 1.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.34, delay: 0.46, ease: EASE }} aria-hidden="true" />
                    <motion.span className={css.intro_cross} initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.42, delay: 0.52, ease: EASE }} aria-hidden="true" />
                    <div className={css.intro_stage}>
                        <motion.div className={css.intro_head} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.4, delay: 0.12, ease: EASE }}>
                            {pemType === "none" ? null : (
                                <span className={css.intro_trophy}>
                                    <PemTrophy type={pemType} size={34} />
                                </span>
                            )}
                            <span className={css.intro_event}>
                                {eventName}
                                <span className={css.brand_number}>{eventNumber}</span>
                            </span>
                            {stageSub ? <span className={css.intro_sub}>{stageSub}</span> : null}
                        </motion.div>
                        <div className={css.intro_title}>
                            <motion.span className={css.intro_title_in} initial={{ y: "104%" }} animate={{ y: 0 }} exit={{ y: "-104%", transition: out }} transition={{ duration: 0.56, delay: 0.2, ease: EASE }}>
                                <span className={css.intro_title_a}>{firstWord}</span>
                                {restWords.length ? <span> {restWords.join(" ")}</span> : null}
                            </motion.span>
                        </div>
                        <div className={css.intro_row}>
                            {["left", "right"].map((side) => {
                                const team = side === "left" ? seriesState.leftTeam : seriesState.rightTeam;
                                const from = side === "left" ? -150 : 150;
                                return (
                                    <motion.span
                                        key={side}
                                        className={css.intro_team}
                                        data-side={side}
                                        style={teamVars(team)}
                                        initial={{ x: from, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: from * 0.6, opacity: 0, transition: out }}
                                        transition={{ duration: 0.52, delay: 0.38, ease: EASE }}
                                    >
                                        <span className={css.intro_tile}>
                                            <PemCircle team={team} className={css.intro_circle} />
                                        </span>
                                        <span className={css.intro_name}>
                                            <span className={css.intro_name_text}>Team {team?.name}</span>
                                            <IntroHome team={team} className={css.intro_home} />
                                        </span>
                                    </motion.span>
                                );
                            })}
                            <motion.span className={css.intro_mid} initial={{ opacity: 0, scale: 1.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.36, delay: 0.62, ease: EASE }}>
                                <span className={css.intro_bo}>Best of {setsToWin * 2 - 1}</span>
                                <span className={css.intro_vs}>VS</span>
                            </motion.span>
                        </div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}