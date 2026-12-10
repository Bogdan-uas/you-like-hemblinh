import { EXTENDED_ROUNDS_TOTAL } from "../logic/series.js";

const SUDDEN_DEATH_AFTER = 5;

export const importanceOf = (...labels) =>
    Math.max(
        0,
        ...labels.map((label) => {
            const text = String(label ?? "").toLowerCase();
            if (!text || text.includes("group")) return 0;
            if (/grand final|rooftop final|^finals?$/.test(text)) return 1;
            if (/(upper|lower) semifinal/.test(text)) return 0.55;
            if (/semifinal|third place|upper final|lower final|consolidation final/.test(text)) return 0.75;
            return 0;
        }),
    );

export const isDeciderSet = (s, setsToWin) => (s.playerWonSets ?? 0) === setsToWin - 1 && (s.playerLostSets ?? 0) === setsToWin - 1;

export const closenessOf = (s, decider) => {
    if (s.tiebreakerPhase === "penalties") {
        const shots = Math.max(s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);
        return shots > SUDDEN_DEATH_AFTER ? 1 : 0.9;
    }
    if (s.tiebreakerPhase === "extended") return 0.78 + 0.06 * Math.min(1, (s.extRoundRevealIndex ?? 0) / EXTENDED_ROUNDS_TOTAL);
    const wins = s.roundWins ?? 0;
    const losses = s.roundLosses ?? 0;
    const low = Math.min(wins, losses);
    const gap = Math.abs(wins - losses);
    if (s.isOvertime) {
        const block = Math.max(1, s.overtimeBlock || 1);
        const target = 13 + block * 3;
        const decidingRound = wins === losses && wins === target - 1;
        return Math.min(0.72, 0.46 + 0.08 * (block - 1)) + (decidingRound ? 0.04 : 0);
    }
    if (low >= 12 && gap === 0) return 0.36;
    if (low >= 11 && gap <= 1) return gap === 1 ? 0.24 : 0.2;
    if (decider && low >= 9 && gap <= 2) return 0.06 + (low - 9) * 0.04;
    return 0;
};

export const tensionPowerOf = (closeness, importance, decider) =>
    closeness <= 0 || importance <= 0 ? 0 : Math.min(1, closeness * (0.6 + 0.4 * importance) + (decider ? 0.1 : 0));

export const reliefPowerOf = (peak, matchOver) => Math.min(1, peak + (matchOver ? 0.12 : 0));

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export const leanOf = (s) => {
    if (s.tiebreakerPhase === "penalties") {
        const pending = Math.sign((s.penaltyRightResults?.length ?? 0) - (s.penaltyLeftResults?.length ?? 0)) * 0.5;
        return clamp(((s.penaltyLeftScore ?? 0) - (s.penaltyRightScore ?? 0) + pending) / 2, -1, 1);
    }
    if (s.tiebreakerPhase === "extended") return clamp(((s.extRoundLeftScore ?? 0) - (s.extRoundRightScore ?? 0)) / 3, -1, 1);
    return clamp(((s.roundWins ?? 0) - (s.roundLosses ?? 0)) / 2, -1, 1);
};

export const tensionLayersOf = (power) => ({
    fields: power > 0 ? 0.35 + 0.65 * power : 0,
    bands: power > 0 ? 0.25 + 0.75 * power : 0,
    reach: power,
});
