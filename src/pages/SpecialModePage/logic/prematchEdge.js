const GAP_CAP = 0.06;
const RUSTY_BADGE_FROM = 0.012;

const rhythmAt = (prematch, rounds) => prematch.rhythm * Math.max(0, 1 - rounds / prematch.fade);

export const prematchGapAt = (prematch, rounds) =>
    prematch ? Math.max(-GAP_CAP, Math.min(GAP_CAP, prematch.steady + rhythmAt(prematch, rounds))) : 0;

export const roundsPlayedIn = (s) =>
    (s?.finishedSets ?? []).reduce((sum, set) => sum + (set.headStart ? 0 : (set.leftScore ?? 0) + (set.rightScore ?? 0)), 0) + (s?.roundWins ?? 0) + (s?.roundLosses ?? 0);

export const isStillRusty = (s, side) => {
    const prematch = s?.matchCtx?.prematch;
    if (!prematch?.rhythm || !prematch.factors[side].some(([key, stage]) => key === "rhythm" && stage === 0)) return false;
    const gap = rhythmAt(prematch, roundsPlayedIn(s));
    return Math.abs(gap) >= RUSTY_BADGE_FROM && (gap > 0 ? "right" : "left") === side;
};

export const prematchMetaOf = (ctx, leftId, rightId) => {
    const factors = ctx?.prematch?.factors;
    return factors ? { [leftId]: factors.left, [rightId]: factors.right } : null;
};

export const hasPrematchFactors = (factors) => Boolean(factors?.left.length || factors?.right.length);
