import { BEST_OF, SERIES_HOUSE_EDGE } from "./config.js";

export const ROLLS_TO_WIN = 5;
export const ROUNDS_TO_WIN = 13;
export const MAX_ROUNDS = 24;
export const OT_ROUNDS_TO_WIN = 4;
export const OT_MAX_ROUNDS = 6;
export const OT_BLOCK = 3;
export const SERIES_COOLDOWN = 10;
export const MIN_STAKE = 50;
export const SERIES_PAUSE = 4000;
export const SERIES_END_PAUSE = 3500;
export const SERIES_APPLY_DELAY = 6000;
export const SERIES_RESULT_LINGER = 15000;
export const SERIES_ROLL_DELAY = 50;
const ROLL_EDGE_WEIGHT = 0.02;
export const ROLL_EDGE_MAX = 0.006;
const CUSHION_MAX = 0.5;

const PAYOUTS = {
    1: { "1-0": 100 },
    3: { "2-0": 100, "2-1": 60 },
    5: { "3-0": 100, "3-1": 75, "3-2": 45 },
    7: { "4-0": 100, "4-1": 85, "4-2": 65, "4-3": 40 },
    9: { "5-0": 100, "5-1": 90, "5-2": 75, "5-3": 55, "5-4": 35 },
};

export const edgeChance = (v) => `${Math.round(v * ROLL_EDGE_WEIGHT * 10000) / 100}%`;

export const bestOfOf = (difficulty) => BEST_OF[difficulty] ?? 3;

export const setsToWinOf = (difficulty) => (bestOfOf(difficulty) + 1) / 2;

export const seriesTableOf = (difficulty) => {
    const wins = PAYOUTS[bestOfOf(difficulty)] ?? PAYOUTS[3];
    const keep = 1 - (SERIES_HOUSE_EDGE[difficulty] ?? 0);
    const table = {};
    Object.entries(wins).forEach(([key, pct]) => {
        table[key] = Math.round(pct * keep);
    });
    Object.entries(wins)
        .reverse()
        .forEach(([key, pct]) => {
            const [a, b] = key.split("-");
            table[`${b}-${a}`] = b === "0" ? -100 : -pct;
        });
    return table;
};

export const seriesPercentOf = (base, { modifiers = [], perks = {}, sweep = false } = {}) => {
    if (base > 0) {
        const more = (modifiers.includes("bigstage") ? 0.25 : 0) + (perks.gHeadliner ?? 0) * 0.25 + (perks.gSeriesPay ?? 0) / 100 + (sweep ? (perks.gSweepPay ?? 0) / 100 : 0);
        return Math.round(base * (1 + more));
    }
    if (base < 0) {
        const cut = Math.min(CUSHION_MAX, (perks.gSeriesCushion ?? 0) / 100 + (perks.gSurvivor ?? 0) * 0.5);
        return Math.round(base * (1 - cut) * 10) / 10;
    }
    return base;
};

export const newSeries = (setsToWin, stake) => ({
    setsToWin,
    stake,
    won: 0,
    lost: 0,
    rw: 0,
    rl: 0,
    mw: 0,
    ml: 0,
    ot: 0,
    ow: 0,
    ol: 0,
    history: [],
    rolls: 0,
    phase: "live",
    resume: null,
});

export const targetOf = (s) => ROUNDS_TO_WIN + (s?.ot ?? 0) * OT_BLOCK;

export const isDeciderSet = (s) => s.setsToWin > 1 && s.won === s.setsToWin - 1 && s.lost === s.setsToWin - 1;

export const rollChanceOf = (s, perks = {}) => {
    const edge = (perks.gHomeEdge ?? 0) + (s.ot ? perks.gOvertimeEdge ?? 0 : 0) + (isDeciderSet(s) ? perks.gDecider ?? 0 : 0);
    return 0.5 + Math.min(ROLL_EDGE_MAX, edge * ROLL_EDGE_WEIGHT);
};

export const seriesRollX = (won, [min, max], rng = Math.random) => Math.round((won ? 1.01 + rng() * (max - 1.01) : min + rng() * (0.99 - min)) * 100) / 100;

export const seriesRollMessage = (x) => {
    if (x < 0) return "💀 That's a complete disaster, but at least it's only in the series!";
    if (x === 0) return "☠️ Total wipeout — but lucky it's only in the series!";
    if (x <= 0.1) return "Imagine, you get it on your whole score 😭!";
    if (x < 1) return "That's a loss 😢!";
    return "That's a win👏!";
};

const closeSet = (s, wonSet) => {
    const won = s.won + (wonSet ? 1 : 0);
    const lost = s.lost + (wonSet ? 0 : 1);
    const history = [...s.history, { set: s.history.length + 1, wins: s.rw, losses: s.rl, won: wonSet }];
    if (won >= s.setsToWin || lost >= s.setsToWin) return { state: { ...s, won, lost, history, phase: "over", resume: null }, event: "series", wonSet };
    const after = { ...s, won, lost, history, rw: 0, rl: 0, mw: 0, ml: 0, ot: 0, ow: 0, ol: 0, phase: "live", resume: null };
    return { state: { ...s, won, lost, history, phase: "pause", resume: after }, event: "set", wonSet };
};

export const stepSeries = (s, won) => {
    const rolls = s.rolls + 1;
    const mw = s.mw + (won ? 1 : 0);
    const ml = s.ml + (won ? 0 : 1);
    if (mw < ROLLS_TO_WIN && ml < ROLLS_TO_WIN) return { state: { ...s, rolls, mw, ml }, event: "roll" };
    const took = mw >= ROLLS_TO_WIN;
    const base = { ...s, rolls, mw: 0, ml: 0, rw: s.rw + (took ? 1 : 0), rl: s.rl + (took ? 0 : 1) };
    if (s.ot) {
        const next = { ...base, ow: s.ow + (took ? 1 : 0), ol: s.ol + (took ? 0 : 1) };
        if (next.ow === OT_ROUNDS_TO_WIN || next.ol === OT_ROUNDS_TO_WIN) return { ...closeSet(next, next.ow > next.ol), took };
        if (next.ow === OT_ROUNDS_TO_WIN - 1 && next.ol === OT_ROUNDS_TO_WIN - 1) {
            return { state: { ...next, phase: "pause", resume: { ...next, ot: s.ot + 1, ow: 0, ol: 0, phase: "live", resume: null } }, event: "otTie", took };
        }
        return { state: next, event: "round", took };
    }
    if (base.rw === ROUNDS_TO_WIN - 1 && base.rl === ROUNDS_TO_WIN - 1) {
        return { state: { ...base, phase: "pause", resume: { ...base, ot: 1, ow: 0, ol: 0, phase: "live", resume: null } }, event: "overtime", took };
    }
    if (base.rw === ROUNDS_TO_WIN || base.rl === ROUNDS_TO_WIN) return { ...closeSet(base, base.rw > base.rl), took };
    return { state: base, event: "round", took };
};

export const seriesOutcomeOf = (s, difficulty, { modifiers = [], perks = {} } = {}) => {
    const base = seriesTableOf(difficulty)[`${s.won}-${s.lost}`] ?? 0;
    const percent = seriesPercentOf(base, { modifiers, perks, sweep: s.setsToWin >= 2 && s.lost === 0 });
    const change = Math.max(-s.stake, Math.round((s.stake * percent) / 100));
    return { isWin: s.won > s.lost, percent, change, stake: s.stake };
};

export const seriesView = (s) => {
    const target = targetOf(s);
    const threshold = target - 1;
    const live = !!s && s.phase !== "done";
    const setPointWins = !!s && s.rw === threshold && s.rl < threshold;
    const setPointLosses = !!s && s.rl === threshold && s.rw < threshold;
    return {
        isSeriesActive: live,
        setsToWin: s?.setsToWin ?? 0,
        playerWonSets: s?.won ?? 0,
        playerLostSets: s?.lost ?? 0,
        roundWins: s?.rw ?? 0,
        roundLosses: s?.rl ?? 0,
        miniWins: s?.mw ?? 0,
        miniLosses: s?.ml ?? 0,
        isOvertime: !!s?.ot,
        overtimeBlock: s?.ot ?? 0,
        roundNumber: (s?.ow ?? 0) + (s?.ol ?? 0) + 1,
        overtimeTarget: target,
        setHistory: s?.history ?? [],
        seriesStake: s?.stake ?? 0,
        seriesRolls: s?.rolls ?? 0,
        seriesBanner: s?.phase === "over" ? (s.won > s.lost ? "YOU WON!" : "YOU LOST!") : null,
        loserOpacity: s?.phase === "over" ? (s.won > s.lost ? "loss" : "win") : null,
        isSetPointWins: setPointWins,
        isSetPointLosses: setPointLosses,
        isSeriesPointWins: setPointWins && s.won === s.setsToWin - 1,
        isSeriesPointLosses: setPointLosses && s.lost === s.setsToWin - 1,
        seriesBusy: !!s && (s.phase === "pause" || s.phase === "over"),
    };
};
