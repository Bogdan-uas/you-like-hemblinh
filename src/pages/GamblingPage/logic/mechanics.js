import { randomUniform, randomNormal } from "d3-random";
import { BEST_OF, DIFFICULTIES, ROLL_CURVES, RULES_VERSION, SKILL_STRENGTH } from "./config.js";

export const hashString = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

export const seededRng = (seed) => {
    let a = typeof seed === "number" ? seed >>> 0 : hashString(String(seed));
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const RISKS = {
    safe: { label: "Safe", win: 0.5, loss: 0.55, jackpot: 0, text: "Wins and losses shrink about halfway toward 1.00x. No jackpots or big-bet bonuses." },
    normal: { label: "Normal", win: 1, loss: 1, jackpot: 1, text: "The multiplier just as the difficulty rolls it." },
    wild: { label: "Wild", win: 1.4, loss: 1.7, jackpot: 1.5, text: "Wins and losses grow away from 1.00x, losses even more. 1.5× jackpot chances." },
};

export const RISK_KEYS = Object.keys(RISKS);

const OLD_SAFE = { win: 0.6, loss: 0.45, text: "Wins and losses shrink toward 1.00x, losses even more. No jackpots." };

export const riskOf = (key, rules = RULES_VERSION) => {
    const r = RISKS[key] ?? RISKS.normal;
    return key === "safe" && rules < 4 ? { ...r, ...OLD_SAFE } : r;
};

export const bigBetEdgesOn = (risk, rules = RULES_VERSION) => rules < 4 || risk !== "safe";

export const BET_LIMIT_BASE = 60;
export const BET_LIMIT_PER_DOUBLING = 8;

export const betLimitOf = (goal, start) => Math.round((BET_LIMIT_BASE + BET_LIMIT_PER_DOUBLING * Math.log2(Math.max(goal / Math.max(start, 1), 1))) / 5) * 5;

export const BOOSTERS = {
    shield: { label: "Shield", icon: "🛡️", share: 0.06, text: "Your next bet loses only half as much." },
    reroll: { label: "Re-roll", icon: "🎲", share: 0.1, text: "Your next bet rolls twice and keeps the better multiplier." },
    double: { label: "Double Down", icon: "⏫", share: 0.04, text: "Your next bet doubles its change, win or lose." },
    parachute: { label: "Parachute", icon: "🪂", share: 0.02, text: "Your next bet can't roll below 0.50x.", unlock: { level: 10, cost: 5 } },
    guard: { label: "Streak Guard", icon: "🧷", share: 0.03, text: "If your next bet loses, your win streak and its bonus stay alive.", unlock: { level: 20, cost: 10 } },
    kindling: { label: "Kindling", icon: "🪵", share: 0.03, text: "If your next bet wins, it adds 3 wins to your streak instead of 1.", unlock: { level: 35, cost: 20 } },
    magnet: { label: "Magnet", icon: "🧲", share: 0.02, text: "Your next bet is 3× as likely to hit a Jackpot or Super Jackpot.", unlock: { level: 50, cost: 40 } },
    steady: { label: "Steady Aim", icon: "⚖️", share: 0.03, text: "Your next bet rolls three times and keeps the middle multiplier.", unlock: { level: 100, cost: 80 } },
    extra: { label: "Extra Time", icon: "⏳", share: 0.15, text: "Adds 5 bets to this run's bet limit right away.", unlock: { level: 250, cost: 150 }, instant: true },
    mulligan: { label: "Mulligan", icon: "🎟️", share: 0.05, text: "If your next bet loses, you get all the lost points back.", unlock: { level: 1000, cost: 400 } },
};

export const BOOSTER_KEYS = Object.keys(BOOSTERS);
export const STARTER_BOOSTERS = ["shield", "reroll", "double"];
export const UNLOCKABLE_BOOSTERS = BOOSTER_KEYS.filter((key) => BOOSTERS[key].unlock);
export const BOOSTER_SLOTS = 3;
export const EXTRA_TIME_BETS = 5;
export const MAGNET_POWER = 3;
export const PARACHUTE_FLOOR = 0.5;
export const BOOSTER_COOLDOWN = 3;

export const boosterPrice = (key, points, buys = 0) =>
    Math.max(5, Math.round(points * BOOSTERS[key].share * (1 + 0.5 * buys)));

export const MODIFIERS = {
    hothands: { label: "Hot Hands", icon: "🔥", text: "The win streak bonus starts at 4 wins in a row instead of 5." },
    steady: { label: "Steady Hand", icon: "🎯", text: "Every multiplier is pulled 10% closer to 1.00x." },
    glass: { label: "Glass Cannon", icon: "💥", text: "Winning multipliers get +0.25x, losing ones −0.20x." },
    thick: { label: "Thick Skin", icon: "🪨", text: "No normal multiplier can fall below 0.10x." },
    roller: { label: "High Roller", icon: "💰", text: "Bets of at least 75% of your points get +0.08x, but not on Safe." },
    compound: { label: "Compound", icon: "📈", text: "Every 10th bet of the run gets +0.20x." },
    cashback: { label: "Cashback", icon: "💸", text: "Every losing bet gives 4% of it back." },
    fever: { label: "Jackpot Fever", icon: "🎰", text: "Jackpot and Super Jackpot chances are 1.5× as high.", needsJackpot: true },
    bigstage: { label: "Big Stage", icon: "🏟️", text: "Won Extended series pay 25% more.", extendedOnly: true },
};

const OLD_TWIST_TEXT = {
    hothands: "The win streak bonus starts at 3 wins in a row instead of 5.",
    glass: "Winning multipliers get +0.20x, losing ones −0.20x.",
    thick: "No normal multiplier can fall below 0.40x.",
    roller: "Bets of at least half your points get +0.15x.",
    compound: "Every 10th bet of the run gets +0.50x.",
    cashback: "Every losing bet gives 10% of it back.",
    fever: "Jackpot and Super Jackpot chances are doubled.",
};

export const twistOf = (key, rules = RULES_VERSION) => {
    const m = MODIFIERS[key];
    if (!m) return null;
    if (rules < 2 && OLD_TWIST_TEXT[key]) return { ...m, text: OLD_TWIST_TEXT[key] };
    return rules < 4 && key === "roller" ? { ...m, text: "Bets of at least 75% of your points get +0.08x." } : m;
};

const TWIST_VALUES = {
    1: { hotStart: 3, glassWin: 0.2, glassLoss: 0.2, thick: 0.4, roller: 0.15, rollerAt: 0.5, compound: 0.5, cashback: 0.1, fever: 2 },
    2: { hotStart: 4, glassWin: 0.25, glassLoss: 0.2, thick: 0.1, roller: 0.08, rollerAt: 0.75, compound: 0.2, cashback: 0.04, fever: 1.5 },
};

export const twistValuesOf = (rules = RULES_VERSION) => TWIST_VALUES[rules < 2 ? 1 : 2];

export const MODIFIER_EVERY = 15;
export const MODIFIER_MAX = 3;

const modifierFits = (key, difficulty, mode) => {
    const m = MODIFIERS[key];
    const d = DIFFICULTIES[difficulty] ?? {};
    if (m.needsJackpot && !d.jackpot && !d.superjackpot) return false;
    if (m.extendedOnly && mode !== "extended") return false;
    return true;
};

export const offerModifiers = (seed, owned, difficulty, mode, count = 3, avoid = []) => {
    const rng = seededRng(seed);
    const all = Object.keys(MODIFIERS).filter((k) => !owned.includes(k) && modifierFits(k, difficulty, mode));
    const fresh = all.filter((k) => !avoid.includes(k));
    const rest = all.filter((k) => avoid.includes(k));
    const out = [];
    while (out.length < count && fresh.length) out.push(fresh.splice(Math.floor(rng() * fresh.length), 1)[0]);
    while (out.length < count && rest.length) out.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    return out;
};


export const twistEveryOf = (perks) => MODIFIER_EVERY - (perks?.gTwistEvery ?? 0);
export const twistMaxOf = (perks) => MODIFIER_MAX + (perks?.gTwistSlot ? 1 : 0);
export const twistChoicesOf = (perks) => 3 + (perks?.gTwistChoice ? 1 : 0);
export const boosterCooldownOf = (perks) => (perks?.gArmory ? 0 : Math.max(0, BOOSTER_COOLDOWN - (perks?.gCooldown ?? 0)));
export const perkedBoosterPrice = (key, points, buys, perks) => Math.max(5, Math.round(boosterPrice(key, points, buys) * (1 - (perks?.gBoosterCost ?? 0) / 100)));

export const nextTwistIn = (runBets, owned, perks = null) =>
    owned >= twistMaxOf(perks) ? null : twistEveryOf(perks) - (runBets % twistEveryOf(perks));

export const rollMultiplier = (config, { rng = Math.random, jackpotMul = 1, superMul = 1, rules = 1, curve = null } = {}) => {
    const {
        multiplier: [min, max],
        unstableMin,
        jackpot,
        superjackpot,
    } = config;
    if (superjackpot && rng() < superjackpot.chance * jackpotMul * superMul) {
        const [a, b] = superjackpot.range;
        return { raw: a + rng() * (b - a), jackpotType: "superjackpot" };
    }
    if (jackpot && rng() < jackpot.chance * jackpotMul) {
        const [a, b] = jackpot.range;
        return { raw: a + rng() * (b - a), jackpotType: "jackpot" };
    }
    const uniform = randomUniform.source(rng);
    const normal = randomNormal.source(rng);
    if (rules >= 2 && curve) {
        const center = curve.center + (curve.jitter ? uniform(-curve.jitter, curve.jitter)() : 0);
        let sample = normal(center, curve.spread)();
        if (sample < 0 && rng() < 0.5) sample = sample / 2;
        return { raw: Math.max(Math.min(sample, max), min), jackpotType: null };
    }
    if (unstableMin) {
        const randomMin = uniform(min, Math.max(0, min + (max - min) / 3))();
        const mean = (max + randomMin) / 1.8;
        const stdev = Math.abs(max - randomMin) / 4.2;
        let sample = normal(mean, stdev)();
        if (sample < 0 && rng() < 0.7) sample = sample / 2;
        return { raw: Math.max(Math.min(sample, max), min), jackpotType: null };
    }
    const mean = (min + max) / 1.7;
    const stdev = Math.abs(max - min) / 4.8;
    let sample = normal(mean, stdev)();
    if (sample < 0 && rng() < 0.8) sample = sample / 3;
    return { raw: Math.max(Math.min(sample, max), min), jackpotType: null };
};

const r2 = (v) => Math.round(v * 100) / 100;
const signedX = (d) => `${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(2)}x`;

export const shapeMultiplier = (raw, { risk, modifiers, min, betShare, betIndex, perks = {}, rules = RULES_VERSION }, effects) => {
    const tv = twistValuesOf(rules);
    let x = raw;
    let before = x;
    const r = riskOf(risk, rules);
    const edges = bigBetEdgesOn(risk, rules);
    if (r.win !== 1 || r.loss !== 1) {
        const loss = risk === "wild" && perks.gDaredevil ? r.loss - (r.loss - 1) * perks.gDaredevil : r.loss;
        x = 1 + (x - 1) * (x > 1 ? r.win : loss);
        if (risk === "wild") {
            if (x > 1 && perks.gWildWin) x = 1 + (x - 1) * (1 + perks.gWildWin / 100);
            if (x < 1 && perks.gWildLoss) x = 1 - (1 - x) * (1 - perks.gWildLoss / 100);
            x = Math.max(x, Math.min(min, 0));
        }
        if (risk === "safe") {
            if (x > 1 && perks.gSafeWin) x = 1 + (x - 1) * (1 + perks.gSafeWin / 100);
            if (x < 1 && perks.gSafeLoss) x = 1 - (1 - x) * (1 - perks.gSafeLoss / 100);
        }
        x = r2(x);
        if (x !== before) effects.push(`${r.label} ${signedX(x - before)}`);
    }
    if (modifiers.includes("steady")) {
        before = x;
        x = r2(1 + (x - 1) * 0.9);
        if (x !== before) effects.push(`Steady Hand ${signedX(x - before)}`);
    }
    if (modifiers.includes("glass") && x !== 1) {
        before = x;
        x = r2(x > 1 ? x + tv.glassWin : x - tv.glassLoss);
        effects.push(`Glass Cannon ${signedX(x - before)}`);
    }
    if (edges && modifiers.includes("roller") && betShare >= tv.rollerAt) {
        x += tv.roller;
        effects.push(`High Roller ${signedX(tv.roller)}`);
    }
    if (edges && perks.gBigBet && betShare >= 0.5) {
        x += perks.gBigBet;
        effects.push(`Heavy Hitter +${perks.gBigBet.toFixed(2)}x`);
    }
    if (edges && perks.gAllInEdge && betShare >= 1) {
        x += perks.gAllInEdge;
        effects.push(`All or Nothing +${perks.gAllInEdge.toFixed(2)}x`);
    }
    if (modifiers.includes("compound") && betIndex % 10 === 0) {
        x += tv.compound;
        effects.push(`Compound ${signedX(tv.compound)}`);
    }
    if (modifiers.includes("thick") && r2(x) < tv.thick) {
        effects.push(`Thick Skin ${signedX(tv.thick - r2(x))}`);
        x = tv.thick;
    }
    return x;
};

export const riskJackpotOf = (risk, perks = {}) => (risk === "safe" && perks.gIceCold ? perks.gIceCold : RISKS[risk]?.jackpot ?? 1);

const UNSCALED_PERKS = new Set(["gXpBoost", "gDailyXp", "gRunXp", "gThrillXp", "gSeriesXp", "gTaskBoost", "gTaskRerolls", "gExtraDaily", "gGrinder", "gBanker", "gTwistEvery", "gTwistChoice", "gTwistSlot", "gDirector", "gArmory", "gRefundMax", "gRefundAll"]);
const COUNT_PERKS = new Set(["gStreakStart", "gStreakShield", "gCooldown"]);
const ABOVE_PERKS = { gShieldPower: 50, gDoublePower: 2 };

export const skillStrengthOf = (difficulty, rules = 2) => (rules >= 2 ? SKILL_STRENGTH[difficulty] ?? 1 : 1);

export const difficultyPerks = (perks, difficulty, rules = 2) => {
    if (rules < 2) return perks;
    const k = skillStrengthOf(difficulty, rules);
    return Object.fromEntries(
        Object.entries(perks).map(([id, v]) => {
            if (!v || UNSCALED_PERKS.has(id) || typeof v !== "number") return [id, v];
            if (COUNT_PERKS.has(id)) return [id, Math.round(v * k)];
            if (id in ABOVE_PERKS) return [id, v > ABOVE_PERKS[id] ? Math.round((ABOVE_PERKS[id] + (v - ABOVE_PERKS[id]) * k) * 100) / 100 : v];
            return [id, Math.round(v * k * 100) / 100];
        })
    );
};

export const LAST_BONUS_SHARE = 0.5;

export const lastStreakBonus = (x, bonus) => (bonus > 0 && x > 0 && x < 1 ? Math.min(bonus, Math.floor((1 - x) * LAST_BONUS_SHARE * 100 + 1e-6) / 100) : 0);

export const LOST_BETS_KEPT = 10;
export const BULK_REFUND_MORE = 2;
export const BULK_REFUND_PER_BET = 2;

export const refundsOf = (perks) => (perks?.gRefund ? Math.round((1 + (perks.gRefundMax ?? 0)) * (perks.gRefundAll ? BULK_REFUND_MORE : 1)) : 0);

export const refundCostOf = (used, count) => Math.floor((used + count) / BULK_REFUND_PER_BET) - Math.floor(used / BULK_REFUND_PER_BET);

export const refundOf = (loss, perks) => Math.max(1, Math.round((loss * (perks?.gRefund ?? 0)) / 100));

export const curveOf = (difficulty) => ROLL_CURVES[difficulty] ?? null;

export const streakStartOf = (modifiers, rules = RULES_VERSION) => (modifiers.includes("hothands") ? twistValuesOf(rules).hotStart : 5);

export const DAILY_KEY = "gamblingDaily";
export const DAILY_POOL = ["Normal", "Challenging", "Advanced", "Hard", "Brutal", "Insane", "Impossible"];

const pad = (n) => String(n).padStart(2, "0");
export const dayKeyOf = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const dailySetup = (dayKey) => {
    const rng = seededRng(`daily:${dayKey}`);
    const difficulty = DAILY_POOL[Math.floor(rng() * DAILY_POOL.length)];
    const d = DIFFICULTIES[difficulty];
    const start = Math.round(d.start[0] + rng() * (d.start[1] - d.start[0]));
    const goal = Math.round(d.goal[0] + rng() * (d.goal[1] - d.goal[0]));
    const pool = Object.keys(MODIFIERS).filter((k) => modifierFits(k, difficulty, "standard"));
    const modifier = pool[Math.floor(rng() * pool.length)];
    return { dayKey, difficulty, start, goal, modifier };
};

export const loadDaily = () => {
    try {
        const value = JSON.parse(localStorage.getItem(DAILY_KEY) || "{}");
        return value && typeof value === "object" ? value : {};
    } catch {
        return {};
    }
};

export const saveDailyEntry = (dayKey, entry) => {
    const all = loadDaily();
    all[dayKey] = { ...(all[dayKey] ?? {}), ...entry };
    try {
        localStorage.setItem(DAILY_KEY, JSON.stringify(all));
    } catch (error) {
        console.error("Couldn't save the Daily Challenge:", error);
    }
    return all;
};

export const dailyWinStreak = (all, today = new Date()) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (all[dayKeyOf(day)]?.status !== "won") day.setDate(day.getDate() - 1);
    let n = 0;
    while (all[dayKeyOf(day)]?.status === "won") {
        n += 1;
        day.setDate(day.getDate() - 1);
    }
    return n;
};

export const UNLOCK_LEVELS = {
    Challenging: 3,
    Advanced: 6,
    Hard: 10,
    Brutal: 15,
    Insane: 20,
    Impossible: 30,
    "Tuff Luck": 40,
    "LUCK GOD": 50,
    "Eternal Madness": 60,
};

const ORDER = Object.keys(DIFFICULTIES);

export const unlockOf = (key, level, hall) => {
    const need = UNLOCK_LEVELS[key];
    if (!need) return { open: true };
    const prev = ORDER[ORDER.indexOf(key) - 1];
    const open = level >= need || hall.some((r) => r.difficulty === prev && r.won) || hall.some((r) => r.difficulty === key);
    return { open, need, prev };
};
