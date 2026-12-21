export const STORAGE_KEY = "gamblingGameState";

export const DIFFICULTIES = {
    Easy: {
        start: [500, 1000],
        goal: [5000, 10000],
        multiplier: [0, 2.8],
    },
    Normal: {
        start: [400, 800],
        goal: [9000, 15000],
        multiplier: [0, 2.75],
    },
    Challenging: {
        start: [300, 700],
        goal: [12000, 20000],
        multiplier: [0, 2.6],
    },
    Advanced: {
        start: [200, 600],
        goal: [15000, 25000],
        multiplier: [0, 2.5],
        jackpot: { chance: 0.0015, range: [4, 10] },
    },
    Hard: {
        start: [100, 400],
        goal: [15000, 30000],
        multiplier: [-0.05, 2.4],
        jackpot: { chance: 0.003, range: [4, 10] },
    },
    Brutal: {
        start: [100, 300],
        goal: [20000, 45000],
        multiplier: [-0.1, 2.3],
        jackpot: { chance: 0.004, range: [5, 11] },
    },
    Insane: {
        start: [100, 250],
        goal: [25000, 50000],
        multiplier: [-0.2, 2.2],
        unstableMin: true,
        jackpot: { chance: 0.004, range: [6, 12] },
    },
    Impossible: {
        start: [80, 200],
        goal: [40000, 75000],
        multiplier: [-0.3, 2.2],
        unstableMin: true,
        jackpot: { chance: 0.005, range: [10, 18] },
        superjackpot: { chance: 0.001, range: [20, 40] },
    },
    "Tuff Luck": {
        start: [50, 150],
        goal: [50000, 100000],
        multiplier: [-0.4, 2.2],
        unstableMin: true,
        jackpot: { chance: 0.005, range: [8, 20] },
        superjackpot: { chance: 0.0015, range: [20, 70] },
    },
    "LUCK GOD": {
        start: [25, 25],
        goal: [75000, 500000],
        multiplier: [-0.5, 2.5],
        unstableMin: true,
        jackpot: { chance: 0.006, range: [5, 25] },
        superjackpot: { chance: 0.003, range: [30, 100] },
    },
    "Eternal Madness": {
        start: [25, 100],
        goal: [500000, 999999999999999e+6],
        multiplier: [-0.5, 2.5],
        unstableMin: true,
        jackpot: { chance: 0.01, range: [10, 50] },
        superjackpot: { chance: 0.005, range: [100, 200] },
    },
};

const DIFFICULTY_NAMES = { Challenging: "Tricky" };

export const difficultyName = (key) => DIFFICULTY_NAMES[key] ?? key;

export const STREAK_BONUS_CAPS = {
    Easy: 1.0,
    Normal: 1.0,
    Challenging: 1.2,
    Advanced: 1.4,
    Hard: 1.6,
    Brutal: 1.8,
    Insane: 1.8,
    Impossible: 1.9,
    "Tuff Luck": 2.0,
    "LUCK GOD": 2.0,
    "Eternal Madness": 99999,
};

export const RULES_VERSION = 4;

export const ROLL_CURVES = {
    Easy: { center: 1.19, spread: 0.7, jitter: 0 },
    Normal: { center: 1.18, spread: 0.7, jitter: 0 },
    Challenging: { center: 1.16, spread: 0.7, jitter: 0 },
    Advanced: { center: 1.15, spread: 0.7, jitter: 0 },
    Hard: { center: 1.14, spread: 0.7, jitter: 0 },
    Brutal: { center: 1.13, spread: 0.7, jitter: 0 },
    Insane: { center: 1.125, spread: 0.7, jitter: 0.1 },
    Impossible: { center: 1.1, spread: 0.7, jitter: 0.1 },
    "Tuff Luck": { center: 1.08, spread: 0.7, jitter: 0.1 },
    "LUCK GOD": { center: 1.075, spread: 0.7, jitter: 0.1 },
    "Eternal Madness": { center: 1.05, spread: 0.7, jitter: 0.1 },
};

export const SKILL_STRENGTH = {
    Easy: 0.6,
    Normal: 0.5,
    Challenging: 0.42,
    Advanced: 0.36,
    Hard: 0.31,
    Brutal: 0.27,
    Insane: 0.24,
    Impossible: 0.22,
    "Tuff Luck": 0.2,
    "LUCK GOD": 0.18,
    "Eternal Madness": 0.15,
};

export const SERIES_HOUSE_EDGE = {
    Easy: 0,
    Normal: 0.02,
    Challenging: 0.03,
    Advanced: 0.04,
    Hard: 0.05,
    Brutal: 0.06,
    Insane: 0.07,
    Impossible: 0.08,
    "Tuff Luck": 0.09,
    "LUCK GOD": 0.1,
    "Eternal Madness": 0.12,
};

export const BEST_OF = {
    Easy: 1,
    Normal: 1,
    Challenging: 1,
    Advanced: 1,
    Hard: 3,
    Brutal: 3,
    Insane: 3,
    Impossible: 5,
    "Tuff Luck": 5,
    "LUCK GOD": 7,
    "Eternal Madness": 9,
};
