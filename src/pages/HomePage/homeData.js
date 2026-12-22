import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useProgress } from "../SpecialModePage/progress/progressStore.js";
import { levelInfo } from "../SpecialModePage/progress/progressConfig.js";
import { dailyStreakStatus } from "../SpecialModePage/progress/progressEngine.js";
import { perksOf } from "../SpecialModePage/progress/skillTree.js";
import { useSeason, seasonPosition } from "../SpecialModePage/logic/seasons.js";
import { getTournamentTypeConfig, loadTournamentNumbers } from "../SpecialModePage/logic/tournamentTypes.jsx";
import { formatTournamentNumber, tournamentLongLabelOf } from "../SpecialModePage/logic/tournamentNames.js";
import { slotHostOf } from "../SpecialModePage/logic/hostCities.js";
import { TOURNAMENT_NUMBER_LS_KEY } from "../SpecialModePage/logic/storageKeys.js";
import { readHallOfFame } from "../SpecialModePage/logic/hallOfFameDb.js";
import { recordTitle } from "../SpecialModePage/logic/trophyCase.js";
import { peekHallOfFame, preloadHallOfFame, subscribeHallOfFame } from "../GamblingPage/logic/hallOfFame.js";
import { DIFFICULTIES, STORAGE_KEY, difficultyName } from "../GamblingPage/logic/config.js";
import { dailySetup, dailyWinStreak, dayKeyOf, loadDaily } from "../GamblingPage/logic/mechanics.js";

const nextNumberOf = (typeId) => {
    try {
        if (typeId === "Official") return (Number(localStorage.getItem(TOURNAMENT_NUMBER_LS_KEY)) || 0) + 1;
        return (Number(loadTournamentNumbers()?.[typeId]) || 0) + 1;
    } catch {
        return 1;
    }
};

export const useNextUp = () => {
    const season = useSeason();
    return useMemo(() => {
        const position = seasonPosition(season);
        const slot = season?.slots?.find((item) => item.status !== "done") ?? null;
        if (!position || !slot) return null;
        const number = nextNumberOf(slot.typeId);
        const host = slotHostOf(slot, number);
        return {
            season: position.number,
            label: position.label,
            live: position.live,
            tier: getTournamentTypeConfig(slot.typeId).tier,
            title: `${tournamentLongLabelOf(slot.typeId, number, host?.city)} ${formatTournamentNumber(slot.typeId, number)}`,
        };
    }, [season]);
};

export const useSpecialFacts = () => {
    const { progress } = useProgress();
    return useMemo(() => {
        const level = levelInfo(progress.xp).level;
        const streak = dailyStreakStatus(progress.stats, perksOf(progress));
        return { level, streak: streak.streak, playedToday: streak.today, xp: progress.xp };
    }, [progress]);
};

export const useHallRecords = () => {
    const [records, setRecords] = useState(null);
    useEffect(() => {
        let alive = true;
        readHallOfFame()
            .then((list) => alive && setRecords(list))
            .catch(() => alive && setRecords([]));
        return () => {
            alive = false;
        };
    }, []);
    return records;
};

export const championsOf = (records, count = 4) =>
    (records ?? [])
        .filter((record) => record?.results?.winner?.name)
        .slice(0, count)
        .map((record) => ({ id: record.id, team: record.results.winner.name, color: record.results.winner.color ?? null, title: recordTitle(record) }));

export const lastPickemOf = (records) => {
    const record = (records ?? []).find((item) => Number.isFinite(item?.achievedPickemPoints) && Number.isFinite(item?.neededPickemPoints));
    return record ? { title: recordTitle(record), got: record.achievedPickemPoints, needed: record.neededPickemPoints, won: !!record.pickemWon } : null;
};

const subscribeRuns = (listener) => {
    preloadHallOfFame();
    return subscribeHallOfFame(listener);
};

export const useGamblingRuns = () => useSyncExternalStore(subscribeRuns, peekHallOfFame, peekHallOfFame);

const DIFFICULTY_ORDER = Object.keys(DIFFICULTIES);

export const gamblingFactsOf = (runs) => {
    const won = runs.filter((run) => run.won);
    const hardest = won.reduce((best, run) => (DIFFICULTY_ORDER.indexOf(run.difficulty) > DIFFICULTY_ORDER.indexOf(best?.difficulty) ? run : best), null);
    const biggest = runs.reduce((best, run) => ((run.biggestWin ?? 0) > (best?.biggestWin ?? 0) ? run : best), null);
    return {
        played: runs.length,
        won: won.length,
        hardest: hardest ? difficultyName(hardest.difficulty) : null,
        biggestWin: biggest?.biggestWin > 0 ? biggest.biggestWin : null,
        jackpots: runs.reduce((sum, run) => sum + (run.jackpots ?? 0) + (run.superJackpots ?? 0), 0),
    };
};

export const readActiveRun = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (!saved?.difficulty || !(saved.goalPoints > 0)) return null;
        return { difficulty: difficultyName(saved.difficulty), points: Math.round(saved.currentPoints ?? 0), goal: Math.round(saved.goalPoints), daily: !!saved.dailyKey };
    } catch {
        return null;
    }
};

export const readDaily = () => {
    const key = dayKeyOf();
    const all = loadDaily();
    const setup = dailySetup(key);
    return { difficulty: difficultyName(setup.difficulty), status: all[key]?.status ?? null, streak: dailyWinStreak(all) };
};

export const LUCKY_COIN_KEY = "home_luckyCoin";

export const readLuckyCoin = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(LUCKY_COIN_KEY) || "null");
        return saved && saved.day === dayKeyOf() ? saved : null;
    } catch {
        return null;
    }
};

export const saveLuckyCoin = (entry) => {
    try {
        localStorage.setItem(LUCKY_COIN_KEY, JSON.stringify({ ...entry, day: dayKeyOf() }));
    } catch {
        return;
    }
};

export const HOME_PASS_EVENT = "home:passTrick";

export const emitPassTrick = (type) => window.dispatchEvent(new CustomEvent(HOME_PASS_EVENT, { detail: { type } }));
