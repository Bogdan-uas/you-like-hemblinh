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

export const SERIES_REWARDS_BO1 = {
    "1-0": +120,
    "0-1": -40,
};

export const SERIES_REWARDS_BO1_CHALLENGING_ADVANCED = {
    "1-0": +180,
    "0-1": -50,
};

export const SERIES_REWARDS_BO3 = {
    "2-0": +250,
    "2-1": +150,
    "1-2": -40,
    "0-2": -65,
};

export const SERIES_REWARDS_BO5 = {
    "3-0": +350,
    "3-1": +250,
    "3-2": +200,
    "2-3": -45,
    "1-3": -65,
    "0-3": -80,
};

export const SERIES_REWARDS_BO7 = {
    "4-0": +400,
    "4-1": +325,
    "4-2": +250,
    "4-3": +200,
    "3-4": -45,
    "2-4": -60,
    "1-4": -75,
    "0-4": -95,
};

export const SERIES_REWARDS_BO9 = {
    "5-0": +800,
    "5-1": +650,
    "5-2": +450,
    "5-3": +300,
    "5-4": +200,
    "4-5": -35,
    "3-5": -50,
    "2-5": -75,
    "1-5": -85,
    "0-5": -99.9,
};

export const SERIES_APPLY_DELAY = 6000;
export const SERIES_RESET_WINDOW = 15000;

export const RULES_VERSION = 3;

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

export const SERIES_ROLL_WIN = {
    Easy: 0.5,
    Normal: 0.5,
    Challenging: 0.5,
    Advanced: 0.5,
    Hard: 0.5,
    Brutal: 0.5,
    Insane: 0.5,
    Impossible: 0.5,
    "Tuff Luck": 0.5,
    "LUCK GOD": 0.5,
    "Eternal Madness": 0.5,
};

export const SERIES_EDGE_WEIGHT = 0.15;

export const SERIES_WINS_V2 = {
    1: { "1-0": 100 },
    3: { "2-0": 150, "2-1": 80 },
    5: { "3-0": 250, "3-1": 150, "3-2": 80 },
    7: { "4-0": 350, "4-1": 230, "4-2": 150, "4-3": 80 },
    9: { "5-0": 500, "5-1": 350, "5-2": 230, "5-3": 150, "5-4": 80 },
};

export const SERIES_HOUSE_EDGE = {
    Easy: 0,
    Normal: 0.03,
    Challenging: 0.05,
    Advanced: 0.07,
    Hard: 0.08,
    Brutal: 0.1,
    Insane: 0.12,
    Impossible: 0.14,
    "Tuff Luck": 0.16,
    "LUCK GOD": 0.18,
    "Eternal Madness": 0.2,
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
