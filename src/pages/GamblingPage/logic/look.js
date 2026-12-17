import {
    DIFFICULTIES,
    STREAK_BONUS_CAPS,
    SERIES_REWARDS_BO1,
    SERIES_REWARDS_BO1_CHALLENGING_ADVANCED,
    SERIES_REWARDS_BO3,
    SERIES_REWARDS_BO5,
    SERIES_REWARDS_BO7,
    SERIES_REWARDS_BO9,
} from "./config.js";
import { seriesTableOf } from "./mechanics.js";

export const DIFFICULTY_KEYS = Object.keys(DIFFICULTIES);

export const DIFFICULTY_LOOK = {
    Easy: { accent: "#3cc25a", accent2: "#1f7a34" },
    Normal: { accent: "#66a0fe", accent2: "#2f5fc4" },
    Challenging: { accent: "#2bb3a3", accent2: "#12665d" },
    Advanced: { accent: "#747bff", accent2: "#3d43b8" },
    Hard: { accent: "#ff9b42", accent2: "#c25a0c" },
    Brutal: { accent: "#e0504f", accent2: "#8f1f1f" },
    Insane: { accent: "#d04fc4", accent2: "#7a1f74" },
    Impossible: { accent: "#6a4bc4", accent2: "#2a1760" },
    "Tuff Luck": { accent: "#4c9a3a", accent2: "#1c4314" },
    "LUCK GOD": { accent: "#ffd23c", accent2: "#c48a00", ink: "#2e2f42" },
    "Eternal Madness": { accent: "#4a1d5a", accent2: "#07030a" },
};

export const lookStyle = (difficulty) => {
    const look = DIFFICULTY_LOOK[difficulty] ?? DIFFICULTY_LOOK.Advanced;
    return { "--accent": look.accent, "--accent-2": look.accent2, "--accent-ink": look.ink ?? "#fff" };
};

export const SETS_TO_WIN = {
    Easy: 1,
    Normal: 1,
    Challenging: 1,
    Advanced: 1,
    Hard: 2,
    Brutal: 2,
    Insane: 2,
    Impossible: 3,
    "Tuff Luck": 3,
    "LUCK GOD": 4,
    "Eternal Madness": 5,
};

export const bestOfLabel = (difficulty) => `Best-of-${(SETS_TO_WIN[difficulty] ?? 2) * 2 - 1}`;

export const rewardsTableOf = (difficulty, rules = 1) => {
    if (rules >= 2) return seriesTableOf(difficulty);
    if (difficulty === "LUCK GOD") return SERIES_REWARDS_BO7;
    if (difficulty === "Eternal Madness") return SERIES_REWARDS_BO9;
    if (["Impossible", "Tuff Luck"].includes(difficulty)) return SERIES_REWARDS_BO5;
    if (["Challenging", "Advanced"].includes(difficulty)) return SERIES_REWARDS_BO1_CHALLENGING_ADVANCED;
    if (["Easy", "Normal"].includes(difficulty)) return SERIES_REWARDS_BO1;
    return SERIES_REWARDS_BO3;
};

export const streakCapOf = (difficulty) => STREAK_BONUS_CAPS[difficulty] ?? 1;

export const streakCapText = (difficulty, digits = 2) => {
    const cap = streakCapOf(difficulty);
    return cap >= 1000 ? "No cap" : `+${cap.toFixed(digits)}x`;
};

export const titleClassOf = (difficulty, css) =>
    difficulty === "LUCK GOD" ? css.rainbowText : difficulty === "Eternal Madness" ? css.eternalMadnessText : "";

export const fmt = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString("en-US") : "—");

const SHORT_UNITS = [
    [1e21, "Sx"],
    [1e18, "Qi"],
    [1e15, "Q"],
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "k"],
];

export const fmtShort = (n) => {
    if (!Number.isFinite(n)) return "—";
    const a = Math.abs(n);
    for (const [v, u] of SHORT_UNITS) {
        if (a >= v * 0.9995) {
            const x = a / v;
            const text = x >= 99.95 ? String(Math.round(x)) : x >= 9.995 ? x.toFixed(1) : x.toFixed(2);
            return `${n < 0 ? "−" : ""}${text.includes(".") ? text.replace(/\.?0+$/, "") : text}${u}`;
        }
    }
    return fmt(n);
};

export const sizeOf = (n) => {
    const len = fmt(n).length;
    return len <= 9 ? undefined : len <= 13 ? "m" : len <= 18 ? "s" : "xs";
};

export const fmtRange = ([a, b]) => (a === b ? fmtShort(a) : `${fmtShort(a)} – ${fmtShort(b)}`);

export const fmtX = (x, digits = 2) => (Number.isFinite(x) ? `${x.toFixed(digits)}x` : "—");

export const multTone = (x, inSeries = false) => {
    if (x === null || x === undefined || !Number.isFinite(x)) return "none";
    if (x <= 0) return "wipe";
    if (x <= 0.1) return "superfail";
    if (x < 1) return "fail";
    if (inSeries) return x === 1 ? "mid" : "win";
    if (x <= 1.2) return "mid";
    if (x > 3) return "gold";
    return "win";
};

export const goalRatio = (points, goal) => (goal > 0 ? Math.max(0, Math.min(points / goal, 1)) : 0);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dailyLabel = (dayKey) => {
    const [y, m, d] = String(dayKey).split("-").map(Number);
    return y && m && d ? `${MONTHS[m - 1]} ${d}` : "Today";
};
