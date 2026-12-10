import { buildDefaultTeamRatings, clampMin0 } from "./teamData.js";

export const RATING_REBALANCE_LS_KEY = "specialMode_ratingRebalance_v1";
export const REBALANCE_TARGET_SPREAD = 115;

const EMPTY = { plan: null, done: {} };

export const loadRatingRebalance = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(RATING_REBALANCE_LS_KEY) || "null");
        if (!parsed || typeof parsed !== "object") return EMPTY;
        const plan = parsed.plan && ["base", "center", "scale"].every((key) => Number.isFinite(parsed.plan[key])) ? parsed.plan : null;
        const done = parsed.done && typeof parsed.done === "object" ? parsed.done : {};
        return { plan, done };
    } catch {
        return EMPTY;
    }
};

export const saveRatingRebalance = (value) => {
    try {
        localStorage.setItem(RATING_REBALANCE_LS_KEY, JSON.stringify(value));
    } catch {
        console.error("Couldn't save the rating rebalance");
    }
};

export const clearRatingRebalance = () => {
    try {
        localStorage.removeItem(RATING_REBALANCE_LS_KEY);
    } catch {
        console.error("Couldn't clear the rating rebalance");
    }
};

export const buildRebalancePlan = (teams, ratings) => {
    const defaults = buildDefaultTeamRatings(teams);
    const values = teams.map((team) => Number(ratings?.[team.id]) || 0);
    const count = Math.max(1, values.length);
    const base = teams.reduce((sum, team) => sum + defaults[team.id], 0) / count;
    const center = values.reduce((sum, value) => sum + value, 0) / count;
    const spread = Math.sqrt(values.reduce((sum, value) => sum + (value - center) ** 2, 0) / count);
    const scale = spread > REBALANCE_TARGET_SPREAD ? REBALANCE_TARGET_SPREAD / spread : 1;
    return { base, center, scale };
};

export const rebalancedRatingOf = (plan, rating) =>
    Math.round(clampMin0(plan.base + ((Number(rating) || 0) - plan.center) * plan.scale));
