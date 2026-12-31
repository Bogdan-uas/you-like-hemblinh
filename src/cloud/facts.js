import { SECRET_ACHIEVEMENTS, PROGRESS_LS_KEY } from "../pages/SpecialModePage/progress/progressConfig.js";
import { GAMBLING_DIFFICULTY_ORDER } from "../pages/SpecialModePage/progress/gamblingStats.js";
import { normalizeProgress } from "../pages/SpecialModePage/progress/progressEngine.js";
import { wornOf } from "../pages/SpecialModePage/progress/skillTree.js";
import { compactPlacings, recordPlacingAwards } from "../pages/SpecialModePage/logic/placingsHistory.js";
import { TEAM_PLACINGS_LS_KEY } from "../pages/SpecialModePage/logic/storageKeys.js";
import { recordTitle } from "../pages/SpecialModePage/logic/trophyCase.js";

const SECRETS = new Set(SECRET_ACHIEVEMENTS.map(({ id }) => id));

const parse = (text) => {
    try {
        return JSON.parse(text || "null");
    } catch {
        return null;
    }
};

const championOf = (record) => {
    const team = String(record.results.winner.id);
    return {
        title: recordTitle(record),
        team,
        award: recordPlacingAwards(record).find(({ teamId }) => teamId === team)?.key ?? null,
        number: Number(record.number) || 0,
        at: record.finishedAt,
    };
};

export const factsOfSave = ({ local, keys, summary }, recent = []) => {
    const progress = normalizeProgress(parse(local[PROGRESS_LS_KEY]));
    const { stats, gstats } = progress;
    const cleared = Array.isArray(gstats.cleared) ? gstats.cleared : [];
    return {
        xp: summary.xp,
        worn: wornOf(progress),
        pantheon: progress.pantheon?.at ?? null,
        achievements: Object.fromEntries(
            Object.entries(progress.achievements)
                .filter(([id, record]) => !SECRETS.has(id) && record?.tier > 0)
                .map(([id, { tier }]) => [id, tier]),
        ),
        special: {
            season: summary.season,
            tournaments: Math.max(keys.hall.length, stats.eventsFinished),
            series: stats.seriesPlayed,
            correct: stats.correctPicks,
            pickemWon: stats.pickemWon,
            champions: stats.championsGuessed,
            upsets: stats.upsetPicks,
            comebacks: stats.comebacks,
            perfectRounds: stats.perfectRounds,
            bestStreak: stats.bestStreak,
            bestDailyStreak: stats.bestDailyStreak,
            daysPlayed: stats.daysPlayed,
        },
        gambling: {
            runs: Math.max(keys.runs.length, gstats.runs),
            won: gstats.runsWon,
            extendedWon: gstats.extendedWins,
            cleared: cleared.length,
            hardest: GAMBLING_DIFFICULTY_ORDER.findLast((name) => cleared.includes(name)) ?? null,
            bestGoal: gstats.bestGoal,
            biggestWin: gstats.biggestWin,
            bestStreak: gstats.bestStreak,
            bestRunStreak: gstats.bestRunStreak,
            jackpots: gstats.jackpots,
            superJackpots: gstats.superJackpots,
            dailies: gstats.dailies,
            dailyWins: gstats.dailyWins,
            bestDailyStreak: gstats.bestDailyStreak,
            series: gstats.series,
            seriesWon: gstats.seriesWon,
        },
        teams: Object.fromEntries(
            Object.entries(parse(local[TEAM_PLACINGS_LS_KEY]) ?? {})
                .map(([id, placings]) => [id, compactPlacings(placings)])
                .filter(([, placings]) => Object.keys(placings).length),
        ),
        logos: Object.fromEntries(Object.entries(stats.logos).map(([id, { n }]) => [id, n])),
        champions: recent.map(championOf),
    };
};
