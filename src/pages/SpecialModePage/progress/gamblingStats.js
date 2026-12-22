export const GAMBLING_DIFFICULTY_ORDER = ["Easy", "Normal", "Challenging", "Advanced", "Hard", "Brutal", "Insane", "Impossible", "Tuff Luck", "LUCK GOD", "Eternal Madness"];

export const isHardOrHarder = (difficulty) => GAMBLING_DIFFICULTY_ORDER.indexOf(difficulty) >= GAMBLING_DIFFICULTY_ORDER.indexOf("Hard");

export const emptyGStats = () => ({
    runs: 0,
    runsWon: 0,
    cleared: [],
    hardWins: 0,
    extendedWins: 0,
    bestGoal: 0,
    runStreak: 0,
    bestRunStreak: 0,
    byDifficulty: {},
    bets: 0,
    betWins: 0,
    streak: 0,
    bestStreak: 0,
    jackpots: 0,
    superJackpots: 0,
    bestX: 0,
    biggestWin: 0,
    earned: 0,
    lost: 0,
    allInStreak: 0,
    betBatch: 0,
    runId: null,
    runJackpots: 0,
    runAllIn: false,
    series: 0,
    seriesWon: 0,
    seriesSweeps: 0,
    overtimes: 0,
    sets: 0,
    setsWon: 0,
    boosters: 0,
    boosterKinds: {},
    boosterSpent: 0,
    shieldSaves: 0,
    refunds: 0,
    refundPoints: 0,
    rerollSaves: 0,
    twists: 0,
    twistKinds: {},
    riskBets: {},
    wildWins: 0,
    safeWins: 0,
    dailies: 0,
    dailyWins: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastDailyWin: null,
    dailyWinDays: [],
    xp: 0,
    hallSeeded: false,
});

export const gStatValue = (g, key) => {
    if (!g) return 0;
    if (key === "clearedCount") return Array.isArray(g.cleared) ? g.cleared.length : 0;
    if (key === "twistKindCount") return Object.keys(g.twistKinds || {}).length;
    const value = g[key];
    return Number.isFinite(value) ? value : 0;
};

const bump = (map, key, by = 1) => ({ ...(map || {}), [key]: ((map || {})[key] ?? 0) + by });

const byDifficultyAfter = (map, difficulty, won) => {
    const row = map?.[difficulty] ?? { runs: 0, won: 0 };
    return { ...(map || {}), [difficulty]: { runs: row.runs + 1, won: row.won + (won ? 1 : 0) } };
};

export const runIntoGStats = (g, run) => {
    const won = !!run.won;
    const next = { ...g };
    next.runs += 1;
    next.byDifficulty = byDifficultyAfter(g.byDifficulty, run.difficulty, won);
    if (won) {
        next.runsWon += 1;
        next.cleared = g.cleared.includes(run.difficulty) ? g.cleared : [...g.cleared, run.difficulty];
        if (isHardOrHarder(run.difficulty)) next.hardWins += 1;
        if (run.mode === "extended") next.extendedWins += 1;
        next.bestGoal = Math.max(g.bestGoal, run.goal ?? 0);
        next.runStreak = g.runStreak + 1;
        next.bestRunStreak = Math.max(g.bestRunStreak, next.runStreak);
    } else {
        next.runStreak = 0;
    }
    return next;
};

export const gstatsFromHall = (hall) => {
    let g = emptyGStats();
    const runs = [...(Array.isArray(hall) ? hall : [])].filter((r) => r && r.difficulty).sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
    runs.forEach((run) => {
        g = runIntoGStats(g, run);
        g.bets += run.bets ?? 0;
        g.betWins += run.wins ?? 0;
        g.jackpots += run.jackpots ?? 0;
        g.superJackpots += run.superJackpots ?? 0;
        g.bestX = Math.max(g.bestX, Math.round((run.bestX ?? 0) * 100));
        g.biggestWin = Math.max(g.biggestWin, run.biggestWin ?? 0);
        g.earned += run.earned ?? 0;
        g.lost += run.lost ?? 0;
        g.bestStreak = Math.max(g.bestStreak, run.longestWin ?? 0);
        g.series += run.seriesPlayed ?? 0;
        g.seriesWon += run.seriesWon ?? 0;
        Object.entries(run.boosters || {}).forEach(([key, n]) => {
            g.boosters += n;
            g.boosterKinds = bump(g.boosterKinds, key, n);
        });
        g.boosterSpent += run.boosterSpent ?? 0;
        (run.modifiers || []).forEach((key) => {
            g.twists += 1;
            g.twistKinds = bump(g.twistKinds, key);
        });
        Object.entries(run.riskBets || {}).forEach(([key, n]) => {
            g.riskBets = bump(g.riskBets, key, n);
        });
        if (run.daily) {
            g.dailies += 1;
            if (run.won) g.dailyWins += 1;
        }
    });
    return { ...g, hallSeeded: true };
};

export const resetGStat = (g, key) => {
    if (key === "clearedCount") return { ...g, cleared: [] };
    if (key === "twistKindCount") return { ...g, twistKinds: {} };
    return { ...g, [key]: 0 };
};

export const floorGStat = (g, key, value) => {
    if (key === "clearedCount") return { ...g, cleared: (g.cleared || []).slice(0, value) };
    if (key === "twistKindCount") return { ...g, twistKinds: Object.fromEntries(Object.entries(g.twistKinds || {}).slice(0, value)) };
    return { ...g, [key]: value };
};
