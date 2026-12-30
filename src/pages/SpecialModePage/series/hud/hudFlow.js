import { useEffect, useRef, useState } from "react";
import { STINGER_MIN_MS, getErStatus, getPemHalfIndex, isPemExtendedRoundNow, pemOvertimeName, pemSetLabel } from "./pemHud.js";

export const REGULATION_ROUNDS = 24;
export const OT_ROUNDS = 6;
export const ER_TO_WIN = 4;
export const ER_ROUNDS = 6;

export const roundTotalOf = (s) => REGULATION_ROUNDS + (s.isOvertime ? Math.max(1, s.overtimeBlock ?? 1) * OT_ROUNDS : 0);

export const halfTextOf = (s) => (getPemHalfIndex(s) === 0 ? "First half" : "Second half");

export const winnerSideOf = (s) => (s.banner && !s.banner.tie ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null);

export const useRoundWon = (s, holdMs = 1500) => {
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
            const timer = setTimeout(() => setWon((cur) => (cur?.key === key ? null : cur)), holdMs);
            return () => clearTimeout(timer);
        }
        if (rw !== pw || rl !== pl || gamble !== pg) setWon(null);
        return undefined;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rw, rl, gamble]);

    return won;
};

export const cueOf = (s, setsToWin) => {
    const total = setsToWin * 2 - 1;
    const set = s.setNumber ?? 1;
    const rw = s.roundWins ?? 0;
    const rl = s.roundLosses ?? 0;
    const block = s.isOvertime ? Math.max(0, s.overtimeBlock ?? 0) : 0;

    if (s.tiebreakerPhase === "extended" || s.pendingAction?.type === "START_EXTENDED") {
        return { key: `er-${set}`, kind: "er", head: `Still tied ${rw}-${rl}`, blocks: [{ value: "Extended Rounds", label: "Next up" }, { value: ER_TO_WIN, label: "First to" }] };
    }

    const action = s.pendingAction;
    if (!action) return null;

    if (action.type === "NEXT_SET" || action.type === "NEXT_SET_AFTER_PENALTIES") {
        const pens = action.type === "NEXT_SET_AFTER_PENALTIES";
        const leftWon = pens ? (s.penaltyLeftScore ?? 0) > (s.penaltyRightScore ?? 0) : rw >= rl;
        const winner = leftWon ? s.leftTeam : s.rightTeam;
        return {
            key: action.executeAt,
            kind: "set",
            side: leftWon ? "left" : "right",
            team: winner,
            head: `${winner?.name} won ${pemSetLabel(set, total)}`,
            blocks: [
                pens ? { value: `${s.penaltyLeftScore ?? 0}-${s.penaltyRightScore ?? 0}`, label: "Penalties" } : { value: `${rw}-${rl}`, label: "Set score" },
                { value: pemSetLabel(set + 1, total), label: "Next up" },
            ],
        };
    }

    if (action.type === "NEXT_OT") {
        return { key: action.executeAt, kind: "ot", head: `Tied ${rw}-${rl}`, blocks: [{ value: pemOvertimeName(block + 1), label: "Next up" }, { value: 16 + block * 3, label: "First to" }] };
    }

    return null;
};

export const ROUND_LAND_MS = 620;
export const CUE_DELAY_MS = 1250;
const CUE_COVER_MS = 520;
const CUE_LEAD_MS = 60;

export const useCueFlow = (s, setsToWin, { delay = CUE_DELAY_MS } = {}) => {
    const action = s.pendingAction;
    const [flow, setFlow] = useState(null);

    useEffect(() => {
        if (!action?.executeAt) return undefined;
        const remaining = action.executeAt - Date.now();
        const cue = cueOf(s, setsToWin);
        if (!cue || remaining < STINGER_MIN_MS) return undefined;
        const at = action.executeAt;
        const type = action.type;
        const end = Math.max(0, remaining - CUE_LEAD_MS);
        const wait = remaining - delay >= STINGER_MIN_MS + CUE_COVER_MS ? delay : 0;
        const timers = [setTimeout(() => setFlow({ at, type, cue, stage: "in" }), wait)];
        if (wait + CUE_COVER_MS < end) timers.push(setTimeout(() => setFlow({ at, type, cue, stage: "covered" }), wait + CUE_COVER_MS));
        timers.push(setTimeout(() => setFlow((prev) => (prev?.at === at ? { ...prev, stage: prev.stage === "covered" ? "out" : "skipped" } : prev)), end));
        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [action?.executeAt]);

    const live = flow && action?.executeAt === flow.at ? flow : null;
    const shown = live && (live.stage === "in" || live.stage === "covered") ? { ...live.cue, at: live.at } : null;
    const extended = s.tiebreakerPhase === "extended" ? cueOf(s, setsToWin) : null;
    return {
        cue: shown ?? extended,
        covered: live?.stage === "covered",
        swapped: live?.stage === "covered" || live?.stage === "out" ? live.type : null,
    };
};

export const nextSetView = (s) => ({
    ...s,
    roundWins: 0,
    roundLosses: 0,
    roundNumber: 1,
    miniWins: 0,
    miniLosses: 0,
    isOvertime: false,
    overtimeBlock: 0,
    tiebreakerPhase: "idle",
    liveStats: null,
});

export const useLaggedScore = (value, lag = 0) => {
    const [shown, setShown] = useState(value);

    useEffect(() => {
        if (value === shown) return undefined;
        if (!lag || value !== shown + 1) {
            setShown(value);
            return undefined;
        }
        const timer = setTimeout(() => setShown(value), lag);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, lag]);

    return lag ? shown : value;
};

export const useMorphTag = (s) => {
    const prevActionRef = useRef(s.pendingAction?.type ?? null);
    const nextTagKey = s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner ? `ot-${Math.max(1, s.overtimeBlock ?? 1)}` : null;
    const fromMorph = prevActionRef.current === "NEXT_OT" && !s.pendingAction;
    const morphTagRef = useRef(null);
    if (fromMorph && nextTagKey) morphTagRef.current = nextTagKey;

    useEffect(() => {
        prevActionRef.current = s.pendingAction?.type ?? null;
    });

    return morphTagRef.current;
};

export const liveTagOf = ({ s, view, point, overtimeToWin, winnerTeam, celebrate }) => {
    const isPens = s.tiebreakerPhase === "penalties";
    if (s.banner && !s.banner.tie) return { key: "gg", tone: "gg", text: `Team ${winnerTeam?.name} wins the series`, team: winnerTeam, delay: celebrate ? 0.5 : 0 };
    if (s.banner) return { key: "draw", tone: "plain", text: "Series drawn" };
    if (isPens && !s.penaltyResolved) {
        const side = s.penaltyTurn;
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        return { key: `shoot-${side}`, tone: "shoot", side, text: `Team ${team?.name} shoots`, team };
    }
    if (point && s.tiebreakerPhase === "idle") return { key: `point-${point.label}`, tone: "alert", text: point.label };
    if (s.isOvertime && s.tiebreakerPhase === "idle" && s.pendingAction?.type !== "NEXT_OT") {
        const block = Math.max(1, s.overtimeBlock ?? 1);
        return { key: `ot-${block}`, tone: "ot", text: `${pemOvertimeName(block)} · First to ${overtimeToWin}` };
    }
    if (s.tiebreakerPhase === "extended") return { key: "er", tone: "plain", text: "Extended Rounds" };
    if (isPens) return { key: "pens", tone: "plain", text: "Penalties" };
    const extended = isPemExtendedRoundNow(view);
    return { key: `half-${halfTextOf(view)}-${extended}`, tone: extended ? "extended" : "plain", text: extended ? "Extended round" : `${halfTextOf(view)} · of ${roundTotalOf(view)}` };
};

export const rowTagOf = ({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber }) => {
    if (ggBanner && !ggBanner.tie) return { key: "gg", tone: "gg", text: `Team ${ggTeam?.name} wins the series`, team: ggTeam };
    if (ggBanner) return { key: "draw", tone: "plain", text: "Series drawn" };
    if (penalties) return { key: "pens", tone: "plain", text: "Penalties" };
    if (label) return { key: "point", tone: "alert", text: label };
    if (extended) return { key: "ext", tone: "extended", text: "Extended round" };
    if (winner) return { key: "round", tone: "won", text: `Team ${winner.name} won the round`, team: winner };
    return { key: "round", tone: "plain", text: `Round ${roundNumber}` };
};

export const erStateOf = (seriesState, details, setsToWin) => {
    const { leftTeam, rightTeam, extRoundLeftScore: leftScore, extRoundRightScore: rightScore, extRoundRevealIndex: revealIndex, extRoundCommentaryShown: introShown, banner } = seriesState;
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
    return { leftScore: leftScore ?? 0, rightScore: rightScore ?? 0, total, decided, revealedCount, status };
};

export const seededDots = (count, seedA = 12.9898, seedB = 78.233) =>
    Array.from({ length: count }, (_, i) => {
        const a = Math.sin(i * seedA) * 43758.5453;
        const b = Math.sin(i * seedB) * 12543.1234;
        return { x: (a - Math.floor(a)) * 100, y: (b - Math.floor(b)) * 100, s: 0.4 + ((i * 7) % 10) / 12, d: (i % 9) * 0.08 };
    });
