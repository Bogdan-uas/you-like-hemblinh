import { DIFFICULTIES, ROLL_CURVES } from "./config.js";
import { BOOSTERS, MAGNET_POWER, PARACHUTE_FLOOR, RISKS, lastStreakBonus } from "./mechanics.js";

const MARGIN = 1.15;
const STREAK_LOOKAHEAD = 40;
const FUTURE_WEIGHT = 0.5;

const rawCache = new Map();
const shapedCache = new Map();

const rawDistOf = (difficulty) => {
    if (rawCache.has(difficulty)) return rawCache.get(difficulty);
    const curve = ROLL_CURVES[difficulty] ?? ROLL_CURVES.Normal;
    const [min, max] = (DIFFICULTIES[difficulty] ?? DIFFICULTIES.Normal).multiplier;
    const centers = curve.jitter ? [-1, -0.5, 0, 0.5, 1].map((j) => curve.center + j * curve.jitter) : [curve.center];
    const clip = (v) => Math.max(Math.min(v, max), min);
    const out = [];
    centers.forEach((center) => {
        for (let i = -80; i <= 80; i++) {
            const z = i / 20;
            const w = Math.exp((-z * z) / 2);
            const v = center + z * curve.spread;
            if (v < 0) out.push([clip(v), w / 2], [clip(v / 2), w / 2]);
            else out.push([clip(v), w]);
        }
    });
    const total = out.reduce((sum, [, w]) => sum + w, 0);
    const dist = out.map(([v, w]) => [v, w / total]);
    rawCache.set(difficulty, dist);
    return dist;
};

const distOf = (difficulty, risk) => {
    const key = `${difficulty}|${risk}`;
    if (shapedCache.has(key)) return shapedCache.get(key);
    const r = RISKS[risk] ?? RISKS.normal;
    const [min] = (DIFFICULTIES[difficulty] ?? DIFFICULTIES.Normal).multiplier;
    const dist = rawDistOf(difficulty)
        .map(([raw, w]) => {
            let x = 1 + (raw - 1) * (raw > 1 ? r.win : r.loss);
            if (risk === "wild") x = Math.max(x, Math.min(min, 0));
            return [x, w];
        })
        .sort((a, b) => a[0] - b[0]);
    const middle = [];
    let cdf = 0;
    const g = (f) => 3 * f * f - 2 * f * f * f;
    dist.forEach(([x, w]) => {
        middle.push([x, g(cdf + w) - g(cdf)]);
        cdf += w;
    });
    const value = { dist, middle };
    shapedCache.set(key, value);
    return value;
};

const below = (dist, t) => dist.reduce((sum, [x, w]) => sum + w * Math.max(0, t - x), 0);
const above = (dist, t) => dist.reduce((sum, [x, w]) => sum + w * Math.max(0, x - t), 0);
const winChance = (dist) => dist.reduce((sum, [x, w]) => sum + (x > 1 ? w : 0), 0);

export const streakBonusAt = (wins, ctx) => (wins >= ctx.start ? Math.min(ctx.step * (wins - ctx.start + 1), ctx.cap) : 0);

const avgOf = (range) => (range[0] + range[1]) / 2;

const gainOf = (key, ctx) => {
    const { dist, middle } = distOf(ctx.difficulty, ctx.risk);
    if (key === "parachute") return below(dist, PARACHUTE_FLOOR);
    if (key === "mulligan") return below(dist, 1);
    if (key === "steady") return Math.max(0, below(dist, 1) - below(middle, 1) - 0.5 * (above(dist, 1) - above(middle, 1)));
    if (key === "magnet") {
        const d = DIFFICULTIES[ctx.difficulty] ?? {};
        const jackpot = d.jackpot ? d.jackpot.chance * (avgOf(d.jackpot.range) - 1) : 0;
        const superjackpot = d.superjackpot ? d.superjackpot.chance * (ctx.superMul ?? 1) * (avgOf(d.superjackpot.range) - 1) : 0;
        return (MAGNET_POWER - 1) * (ctx.jackpotMul ?? 1) * (jackpot + superjackpot);
    }
    const p = winChance(dist);
    if (key === "kindling") {
        let sum = 0;
        for (let k = 1; k <= STREAK_LOOKAHEAD; k++) sum += (k === 1 ? 1 : FUTURE_WEIGHT) * p ** k * (streakBonusAt(ctx.wins + 2 + k, ctx) - streakBonusAt(ctx.wins + k, ctx));
        return sum;
    }
    if (key === "guard") {
        const bonus = streakBonusAt(ctx.wins, ctx);
        const kept = dist.reduce((total, [x, w]) => total + (x < 1 ? w * (bonus - lastStreakBonus(x, bonus)) : 0), 0);
        let sum = 0;
        for (let k = 1; k <= STREAK_LOOKAHEAD; k++) sum += FUTURE_WEIGHT * p ** k * (streakBonusAt(ctx.wins + k, ctx) - streakBonusAt(k, ctx));
        return kept + (1 - p) * sum;
    }
    return 0;
};

export const boosterShareOf = (key, ctx) => {
    const base = BOOSTERS[key]?.share ?? 0.05;
    if (!ctx?.difficulty || !["parachute", "mulligan", "steady", "magnet", "kindling", "guard"].includes(key)) return base;
    const gain = gainOf(key, ctx);
    return Math.max(base, (MARGIN * gain) / (1 + gain));
};

export const boosterCostOf = (key, points, buys = 0, perks = null, ctx = null) => {
    const raw = Math.max(5, Math.round(points * boosterShareOf(key, ctx) * (1 + 0.5 * buys)));
    return Math.max(5, Math.round(raw * (1 - (perks?.gBoosterCost ?? 0) / 100)));
};

export const boosterBlockOf = (key, ctx) => {
    if (!ctx) return null;
    if (key === "magnet") {
        const d = DIFFICULTIES[ctx.difficulty] ?? {};
        if (!d.jackpot && !d.superjackpot) return "There are no jackpots on this difficulty";
        if (!(ctx.jackpotMul > 0)) return "Safe bets can't hit jackpots";
    }
    if (key === "guard" && !(ctx.wins > 0)) return "Win a bet first to have a streak to guard";
    if (key === "kindling" && streakBonusAt(ctx.wins + 1, ctx) >= ctx.cap) return "Your streak bonus is already at its cap";
    if (key === "extra" && !ctx.betLimit) return "This run has no bet limit";
    return null;
};

export const DEFAULT_BOOSTER_SLOTS = ["shield", "reroll", "double"];

export const boosterSlotsOf = (slots) => {
    const valid = Array.isArray(slots) ? slots.filter((key) => BOOSTERS[key]) : [];
    const unique = [...new Set(valid)];
    return unique.length === 3 ? unique : DEFAULT_BOOSTER_SLOTS;
};
