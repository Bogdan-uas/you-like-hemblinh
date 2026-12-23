import { MINI_CODE_LENGTH } from "./series.js";

const otherSide = (side) => (side === "left" ? "right" : side === "right" ? "left" : side ?? null);

const mirrorMinis = (code) => {
    if (typeof code !== "string") return code;
    const pairLength = MINI_CODE_LENGTH * 2;
    let mirrored = "";
    for (let i = 0; i + pairLength <= code.length; i += pairLength) {
        mirrored += code.slice(i + MINI_CODE_LENGTH, i + pairLength) + code.slice(i, i + MINI_CODE_LENGTH);
    }
    return mirrored;
};

const mirrorCondition = (code) => {
    const [left = "", right = ""] = code.split("/");
    return `${right}/${left}`;
};

const mirrorRound = (round) => ({
    ...round,
    miniLeft: round.miniRight,
    miniRight: round.miniLeft,
    minis: mirrorMinis(round.minis),
    scoreLeft: round.scoreRight,
    scoreRight: round.scoreLeft,
    winner: otherSide(round.winner),
    momentumSide: otherSide(round.momentumSide),
    ...(typeof round.cond === "string" ? { cond: mirrorCondition(round.cond) } : {}),
});

const mirrorPenalties = (penalties) => ({
    ...penalties,
    leftResults: penalties.rightResults,
    rightResults: penalties.leftResults,
    leftScore: penalties.rightScore,
    rightScore: penalties.leftScore,
    ...(penalties.preScore ? { preScore: { ...penalties.preScore, left: penalties.preScore.right, right: penalties.preScore.left } } : {}),
});

const mirrorExtendedRounds = (extendedRounds) => ({
    ...extendedRounds,
    firstHalf: otherSide(extendedRounds.firstHalf),
    secondHalf: otherSide(extendedRounds.secondHalf),
    overtimes: (extendedRounds.overtimes ?? []).map((item) => ({ ...item, winner: otherSide(item.winner) })),
    ...(extendedRounds.penalties ? { penalties: mirrorPenalties(extendedRounds.penalties) } : {}),
});

const mirrorSet = (set) => ({
    ...set,
    wins: set.losses,
    losses: set.wins,
    won: set.tie ? set.won : !set.won,
    firstHalfLeft: set.firstHalfRight,
    firstHalfRight: set.firstHalfLeft,
    ...(set.extendedRounds ? { extendedRounds: mirrorExtendedRounds(set.extendedRounds) } : {}),
    ...(Array.isArray(set.roundLog) ? { roundLog: set.roundLog.map(mirrorRound) } : {}),
});

const mirroredHistories = new WeakMap();

export const mirrorSetHistory = (history) => {
    if (!history) return [];
    if (!mirroredHistories.has(history)) mirroredHistories.set(history, history.map(mirrorSet));
    return mirroredHistories.get(history);
};

const swapPairs = (source, pairs) => {
    const swapped = { ...source };
    pairs.forEach(([left, right]) => {
        if (left in source || right in source) {
            swapped[left] = source[right];
            swapped[right] = source[left];
        }
    });
    return swapped;
};

const deepMirrors = new WeakMap();

export const mirrorDeep = (value) => {
    if (typeof value === "string") return value === "left" || value === "right" ? otherSide(value) : value;
    if (!value || typeof value !== "object") return value;
    if (!deepMirrors.has(value)) {
        deepMirrors.set(
            value,
            Array.isArray(value)
                ? value.map(mirrorDeep)
                : Object.fromEntries(Object.entries(value).map(([key, item]) => [mirrorDeep(key), mirrorDeep(item)])),
        );
    }
    return deepMirrors.get(value);
};

const FINISHED_SET_PAIRS = [
    ["leftScore", "rightScore"],
    ["extendedRoundLeftScore", "extendedRoundRightScore"],
    ["penaltyLeftScore", "penaltyRightScore"],
];

const SERIES_PAIRS = [
    ["leftTeam", "rightTeam"],
    ["playerWonSets", "playerLostSets"],
    ["firstHalfLeft", "firstHalfRight"],
    ["lastMultiplierLeft", "lastMultiplierRight"],
    ["roundWins", "roundLosses"],
    ["miniWins", "miniLosses"],
    ["otWins", "otLosses"],
    ["extRoundLeftScore", "extRoundRightScore"],
    ["penaltyLeftResults", "penaltyRightResults"],
    ["penaltyLeftScore", "penaltyRightScore"],
];

const SERIES_SIDED = [
    "lastPenaltyAttacker",
    "penaltyTurn",
    "penaltyPreScore",
    "setEdge",
    "headStart",
    "festiveTwist",
    "nlLives",
    "throne",
    "initialStats",
    "liveStats",
    "matchCtx",
    "condition",
    "lastRoundLoserSide",
    "bounceBackArmedSide",
];

const mirroredSeries = new WeakMap();

export const mirrorSeriesState = (state) => {
    if (!mirroredSeries.has(state)) {
        const mirrored = swapPairs(state, SERIES_PAIRS);
        SERIES_SIDED.forEach((key) => {
            if (key in state) mirrored[key] = mirrorDeep(state[key]);
        });
        if (state.finishedSets) mirrored.finishedSets = state.finishedSets.map((set) => swapPairs(set, FINISHED_SET_PAIRS));
        if (state.extendedRounds) mirrored.extendedRounds = mirrorExtendedRounds(state.extendedRounds);
        if (state.miniLog) mirrored.miniLog = { ...state.miniLog, minis: mirrorMinis(state.miniLog.minis) };
        mirrored.engineState = state;
        mirroredSeries.set(state, mirrored);
    }
    return mirroredSeries.get(state);
};

const mirroredLogs = new WeakMap();

export const mirrorRoundLog = (log) => {
    const known = mirroredLogs.get(log);
    if (known && known.length === log.length && known.last === log[log.length - 1]) return known.rounds;
    const rounds = log.map(mirrorRound);
    mirroredLogs.set(log, { length: log.length, last: log[log.length - 1], rounds });
    return rounds;
};
