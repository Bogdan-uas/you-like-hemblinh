import { COLORS_ORDER_INDEX } from "./colors.js";
import { totalSecondPlaces, totalThirdPlaces } from "./placings.jsx";
import { OFFICIAL_STAGE3_AUTO_COUNT, OFFICIAL_STAGE2_AUTO_COUNT, OFFICIAL_TEAM_COUNT } from "./gameConstants.js";
import {
    TEAM_RATINGS_LS_KEY,
    DEFAULT_STATS_PANELS_STATE,
    STATS_PANELS_LS_KEY,
    STATS_PANELS_MAX_ENTRIES,
    TOURNAMENT_NUMBER_LS_KEY,
    TEAM_RATINGS_SNAPSHOT_LS_KEY,
    RESTART_EXTRAS_LS_KEY,
    LAST_TOURNAMENT_CHANGES_LS_KEY,
    LEADERBOARD_SORT_LS_KEY,
    RATING_BASED_STATS_LS_KEY,
    RATING_BASED_PICK_LS_KEY,
} from "./storageKeys.js";
import { STAT_KEYS, DEFAULT_TEAM_STAT_VALUES } from "./teamStats.js";
import { regionIndexOfTeam, ewcHomeOf } from "./ewcHomes.js";
import { isOpsEvent } from "./eventKinds.js";

export const clampMin0 = (n) => Math.max(0, Number.isFinite(n) ? n : 0);

export const buildDefaultTeamRatings = (teams) => {
    const out = {};
    teams.forEach((t, idx) => {
        if (idx < 16) out[t.id] = 1150;
        else if (idx < 32) out[t.id] = 1100;
        else out[t.id] = 1050;
    });
    return out;
};

export const loadTeamRatings = (teams) => {
    try {
        const raw = localStorage.getItem(TEAM_RATINGS_LS_KEY);
        if (!raw) return buildDefaultTeamRatings(teams);
        const parsed = JSON.parse(raw);
        const out = buildDefaultTeamRatings(teams);
        teams.forEach((t) => {
            const v = parsed?.[t.id];
            if (typeof v === "number" && Number.isFinite(v)) out[t.id] = clampMin0(v);
        });
        return out;
    } catch {
        return buildDefaultTeamRatings(teams);
    }
};

export const buildModalStatsKey = ({ modalContext, currentModalMatch, hallRecordId, tournamentNumber, isPlayed }) => {
    if (!modalContext || !currentModalMatch) return null;

    const teamsPart = `${currentModalMatch.slotA?.id ?? "?"}-${currentModalMatch.slotB?.id ?? "?"}`;
    const placePart =
        modalContext.type === "swiss"
            ? `${modalContext.stageKey}:${modalContext.net}`
            : modalContext.type === "qualifier"
                ? `qualifier:${modalContext.group}:${modalContext.stage}`
                : modalContext.type === "cstGroup"
                    ? `cst:${modalContext.group}`
                    : modalContext.type === "pemGroup"
                        ? `pemGroup:${modalContext.group}:${modalContext.stage}`
                        : modalContext.type === "ecl"
                            ? `ecl:${modalContext.stage}`
                            : modalContext.type === "skyline"
                            ? `skyline:${modalContext.stage}`
                            : modalContext.type === "pgxCm" || modalContext.type === "pgxIm" || modalContext.type === "essLq" || modalContext.type === "essCh" || modalContext.type === "essFin" || modalContext.type === "swcSc" || modalContext.type === "swcMain" || modalContext.type === "ewcOq" || modalContext.type === "ewcMain" || modalContext.type === "pmsGroups" || modalContext.type === "pmsShowdown" || modalContext.type === "pmsFinal" || modalContext.type === "pmWorld" || isOpsEvent(modalContext.type)
                            ? `${modalContext.type}:${modalContext.stage}`
                            : modalContext.type === "pemStage1"
                                ? `pemStage1:${modalContext.group}:${modalContext.stage}`
                                : modalContext.type === "gccLeague"
                                    ? `gccLeague:${modalContext.matchday}`
                                    : `${modalContext.kind === "cst" ? "cstPlayoffs" : modalContext.kind === "pem" ? "pemPlayoffs" : modalContext.kind === "pemBig" ? "pemBigPlayoffs" : modalContext.kind === "gpl" ? "gplPlayoffs" : modalContext.kind === "gcc" ? "gccPlayoffs" : modalContext.kind === "pgx" ? "pgxPlayoffs" : "playoffs"}:${modalContext.stage}`;
    const originPart = modalContext.isArchivedHallOfFame
        ? `hall:${hallRecordId ?? ""}:`
        : `t${tournamentNumber}:`;

    return `${originPart}${placePart}:${modalContext.matchId}:${teamsPart}:${isPlayed ? "finished" : "pre"}`;
};

export const toggleStatsPanelEntry = (memory, key, side) => {
    const { [key]: current, ...rest } = memory;
    const base = current ?? DEFAULT_STATS_PANELS_STATE;
    return { ...rest, [key]: { ...base, [side]: !base[side] } };
};

export const loadStatsPanelMemory = () => {
    try {
        const raw = localStorage.getItem(STATS_PANELS_LS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
};

export const saveStatsPanelMemory = (memory) => {
    try {
        const keys = Object.keys(memory);
        const trimmed =
            keys.length > STATS_PANELS_MAX_ENTRIES
                ? Object.fromEntries(keys.slice(-STATS_PANELS_MAX_ENTRIES).map((k) => [k, memory[k]]))
                : memory;
        localStorage.setItem(STATS_PANELS_LS_KEY, JSON.stringify(trimmed));
    } catch {
        console.error("Couldn't save the stats panels state");
    }
};

export const loadTournamentNumber = () => {
    try {
        const raw = localStorage.getItem(TOURNAMENT_NUMBER_LS_KEY);
        if (raw === null) return 0;

        const parsed = parseInt(raw, 10);
        return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
    } catch {
        return 0;
    }
};

export const saveTournamentNumber = (value) => {
    try {
        localStorage.setItem(TOURNAMENT_NUMBER_LS_KEY, String(value));
    } catch {
        console.error("Couldn't save the tournament number")
    }
};

export const saveTeamRatings = (ratings) => {
    try {
        localStorage.setItem(TEAM_RATINGS_LS_KEY, JSON.stringify(ratings));
    } catch {
        console.error("Couldn't save teams' ratings")
    }
};

export const saveRatingsSnapshot = (ratings) => {
    try {
        localStorage.setItem(TEAM_RATINGS_SNAPSHOT_LS_KEY, JSON.stringify(ratings));
    } catch {
        console.error("Couldn't set teams' snapshot")
    }
};

export const loadRatingsSnapshot = () => {
    try {
        const raw = localStorage.getItem(TEAM_RATINGS_SNAPSHOT_LS_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const clearRatingsSnapshot = () => {
    try {
        localStorage.removeItem(TEAM_RATINGS_SNAPSHOT_LS_KEY);
    } catch {
        console.error("Couldn't remove teams' snapshot")
    }
};

export const saveRestartExtras = (extras) => {
    try {
        localStorage.setItem(RESTART_EXTRAS_LS_KEY, JSON.stringify(extras));
    } catch {
        console.error("Couldn't save the restart data")
    }
};

export const loadRestartExtras = () => {
    try {
        const raw = localStorage.getItem(RESTART_EXTRAS_LS_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const clearRestartExtras = () => {
    try {
        localStorage.removeItem(RESTART_EXTRAS_LS_KEY);
    } catch {
        console.error("Couldn't remove the restart data")
    }
};

export const loadLastTournamentChanges = () => {
    try {
        const raw = localStorage.getItem(LAST_TOURNAMENT_CHANGES_LS_KEY);
        return raw === null ? undefined : JSON.parse(raw);
    } catch {
        return undefined;
    }
};

export const saveLastTournamentChanges = (changes) => {
    try {
        localStorage.setItem(LAST_TOURNAMENT_CHANGES_LS_KEY, JSON.stringify(changes ?? null));
    } catch {
        console.error("Couldn't save the last tournament's changes")
    }
};

export const buildTournamentChangesFromHallRecord = (record, currentRatings) => {
    if (!record || !currentRatings) return null;

    const pointsDelta = {};
    const seen = new Set();
    const walk = (node) => {
        if (!node || typeof node !== "object" || seen.has(node)) return;
        seen.add(node);

        const meta = node.ratingMeta;
        if (meta?.before && meta?.after) {
            Object.keys(meta.before).forEach((id) => {
                const before = meta.before[id]?.points;
                const after = meta.after[id]?.points;
                if (Number.isFinite(before) && Number.isFinite(after)) pointsDelta[id] = (pointsDelta[id] ?? 0) + after - before;
            });
        }

        const bonus = node.pbsMeta?.bountyBonus;
        if (bonus?.teamId != null && Number.isFinite(bonus.points)) pointsDelta[bonus.teamId] = (pointsDelta[bonus.teamId] ?? 0) + bonus.points;

        Object.keys(node).forEach((key) => {
            if (key !== "ratingMeta" && key !== "pbsMeta") walk(node[key]);
        });
    };
    walk(record);

    if (!Object.keys(pointsDelta).length) return null;

    const after = { ...currentRatings };
    const before = { ...currentRatings };
    Object.entries(pointsDelta).forEach(([id, delta]) => {
        before[id] = (after[id] ?? 0) - delta;
    });

    return { before, after };
};

export const getTournamentChangesById = (teams, changes) => {
    if (!changes?.before || !changes?.after) return null;

    const { rankById: rankBefore } = buildLeaderboard(teams, changes.before);
    const { rankById: rankAfter } = buildLeaderboard(teams, changes.after);
    const out = {};
    teams.forEach((team) => {
        out[team.id] = {
            points: (changes.after[team.id] ?? 0) - (changes.before[team.id] ?? 0),
            places: (rankBefore[team.id] ?? 0) - (rankAfter[team.id] ?? 0),
        };
    });
    return out;
};

export const buildLeaderboard = (teams, ratings) => {
    const baseIndexById = {};
    teams.forEach((t, i) => (baseIndexById[t.id] = i));

    const sorted = [...teams].sort((a, b) => {
        const pa = ratings?.[a.id] ?? 0;
        const pb = ratings?.[b.id] ?? 0;
        if (pb !== pa) return pb - pa;
        return (baseIndexById[a.id] ?? 0) - (baseIndexById[b.id] ?? 0);
    });

    const rankById = {};
    sorted.forEach((t, i) => (rankById[t.id] = i + 1));

    return { sorted, rankById, baseIndexById };
};

export const LEADERBOARD_SORT_OPTIONS = [
    { value: "points", label: "Points (default)" },
    { value: "trophies", label: "Trophies and first places" },
    { value: "seconds", label: "Second Places" },
    { value: "thirds", label: "Third Places" },
    { value: "stats", label: "Stats" },
    { value: "regions", label: "Regions" },
];

export const LEADERBOARD_SORT_VALUES = LEADERBOARD_SORT_OPTIONS.map((o) => o.value);
export const DEFAULT_LEADERBOARD_SORT = "points";
export const LEADERBOARD_RESHUFFLE_MS = 700;
export const LEADERBOARD_RESHUFFLE_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

export const loadLeaderboardSortMode = () => {
    try {
        const saved = localStorage.getItem(LEADERBOARD_SORT_LS_KEY);
        return LEADERBOARD_SORT_VALUES.includes(saved) ? saved : DEFAULT_LEADERBOARD_SORT;
    } catch {
        return DEFAULT_LEADERBOARD_SORT;
    }
};

export const saveLeaderboardSortMode = (mode) => {
    try {
        localStorage.setItem(LEADERBOARD_SORT_LS_KEY, mode);
    } catch {
        console.error("Couldn't save the leaderboard sorting");
    }
};

const getTeamStatPoints = (stats) => {
    const total = STAT_KEYS.reduce((sum, key) => {
        const value = stats?.[key];
        return sum + (Number.isFinite(value) ? value : DEFAULT_TEAM_STAT_VALUES[key] ?? 0);
    }, 0);
    return Math.round(total * 100) / 100;
};

export const getTeamStatAverage = (stats) =>
    Math.round((getTeamStatPoints(stats) / STAT_KEYS.length) * 100) / 100;

const RATING_BASED_STAT_RANGES = {
    clutch: [30, 85],
    composure: [32, 82],
    bigStage: [0, 80],
    otStamina: [38, 74],
    upsetPedigree: [8, 48],
    bounceBack: [36, 76],
    antiTilt: [34, 80],
    finisher: [30, 86],
    elimNerve: [32, 80],
    unbeatenNerve: [35, 78],
    battleTested: [10, 88],
    topSeed: [30, 84],
    streakBreaker: [36, 74],
    unbeatenStreakBreaker: [34, 72],
    bo1Nerve: [36, 76],
    marathon: [34, 80],
    finalPedigree: [0, 70],
    favNerve: [32, 82],
    giantHunter: [30, 70],
    earlyForm: [38, 76],
    endurance: [34, 78],
};

const RATING_BASED_POINTS_WEIGHT = 0.75;

export const RATING_BASED_FAR_OFF_DISTANCE = 25;

export const getRatingBasedStrength = (teamId, teams, ratings, rankById) => {
    const own = Number(ratings?.[teamId]) || 0;
    const others = teams.filter((t) => t.id !== teamId).map((t) => Number(ratings?.[t.id]) || 0);
    const below = others.reduce((sum, points) => sum + (points < own ? 1 : points === own ? 0.5 : 0), 0);
    const pointsNorm = others.length ? below / others.length : 0.5;

    const rank = rankById?.[teamId] ?? teams.length;
    const rankNorm = teams.length > 1 ? 1 - (rank - 1) / (teams.length - 1) : 0.5;

    const strength = RATING_BASED_POINTS_WEIGHT * pointsNorm + (1 - RATING_BASED_POINTS_WEIGHT) * rankNorm;
    return Math.max(0, Math.min(1, strength));
};

export const estimateStatsFromStrength = (strength) =>
    Object.fromEntries(
        STAT_KEYS.map((key) => {
            const [low, high] = RATING_BASED_STAT_RANGES[key] ?? [0, 100];
            return [key, Math.round(low + (high - low) * strength)];
        })
    );

export const getStatsDistance = (stats, estimate, keys = STAT_KEYS) =>
    keys.length
        ? keys.reduce((sum, key) => sum + Math.abs((Number(stats?.[key]) || 0) - (Number(estimate?.[key]) || 0)), 0) / keys.length
        : 0;

export const loadRatingBasedPick = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(RATING_BASED_PICK_LS_KEY) || "null");
        const keys = Array.isArray(parsed) ? parsed.filter((key) => STAT_KEYS.includes(key)) : null;
        return keys ?? [...STAT_KEYS];
    } catch {
        return [...STAT_KEYS];
    }
};

export const saveRatingBasedPick = (keys) => {
    try {
        localStorage.setItem(RATING_BASED_PICK_LS_KEY, JSON.stringify(keys));
    } catch {
        return;
    }
};

export const loadRatingBasedStatsTeamIds = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(RATING_BASED_STATS_LS_KEY) || "{}");
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
};

export const saveRatingBasedStatsTeamIds = (ids) => {
    try {
        localStorage.setItem(RATING_BASED_STATS_LS_KEY, JSON.stringify(ids));
    } catch {
        console.error("Couldn't save the rating-based stats teams");
    }
};

export const PLACEMENT_COLORS = {
    1: "gold",
    2: "silver",
    3: "#cd7f32",
    4: "#4fc3f7",
    5: "#40e0d0",
    6: "#ba68c8",
    7: "#ff5e2d",
    8: "#81c784",
    9: "#f9e4a1",
    10: "#b0bec5",
};

export const TROPHY_WEIGHTS = { wins: 100, ewcWins: 90, pmWorldWins: 85, pemBigWins: 70, fivefoldWins: 70, nightfallWins: 50, clashWins: 50, northlightWins: 50, lotusWins: 50, pmsFinalWins: 50, gplWins: 70, pbsWins: 60, tier1Wins: 50, pgxWins: 50, essWins: 45, eloClashWins: 45, compassWins: 45, swcWins: 40, fortuneWins: 40, islandWins: 40, tier15Wins: 30, tier2Wins: 15 };
export const SECOND_PLACE_WEIGHTS = { seconds: 50, ewcSeconds: 35, tier1Seconds: 30, tier15Seconds: 15, tier2Seconds: 8 };
export const THIRD_PLACE_WEIGHTS = { thirds: 30, ewcThirds: 21, tier1Thirds: 18, tier15Thirds: 9, tier2Thirds: 5 };

export const weightedPlacings = (p, weights) => Object.entries(weights).reduce((sum, [key, weight]) => sum + (Number(p?.[key]) || 0) * weight, 0);

export const sortLeaderboardTeams = (teams, { mode, ratings, placings, stats }) => {
    const fallbackIndexById = {};
    teams.forEach((t, i) => (fallbackIndexById[t.id] = i));

    const colorsIndex = (t) => COLORS_ORDER_INDEX[t.key] ?? fallbackIndexById[t.id] ?? 0;
    const points = (t) => ratings?.[t.id] ?? 0;

    const countryBest = {};
    if (mode === "regions") {
        teams.forEach((t) => {
            const code = ewcHomeOf(t)?.code ?? "~";
            countryBest[code] = Math.max(countryBest[code] ?? -Infinity, points(t));
        });
    }
    const countryCodes = Object.keys(countryBest).sort();

    const primaryById = {};
    teams.forEach((t) => {
        const p = placings?.[t.id];
        switch (mode) {
            case "trophies": primaryById[t.id] = [weightedPlacings(p, TROPHY_WEIGHTS), p?.wins ?? 0, p?.ewcWins ?? 0, p?.pmWorldWins ?? 0, (p?.pemBigWins ?? 0) + (p?.fivefoldWins ?? 0) + (p?.gplWins ?? 0), p?.pbsWins ?? 0, (p?.tier1Wins ?? 0) + (p?.nightfallWins ?? 0) + (p?.clashWins ?? 0) + (p?.northlightWins ?? 0) + (p?.lotusWins ?? 0) + (p?.pgxWins ?? 0) + (p?.pmsFinalWins ?? 0), (p?.essWins ?? 0) + (p?.eloClashWins ?? 0) + (p?.compassWins ?? 0), (p?.swcWins ?? 0) + (p?.fortuneWins ?? 0) + (p?.islandWins ?? 0), p?.tier15Wins ?? 0, p?.tier2Wins ?? 0]; break;
            case "seconds": primaryById[t.id] = [weightedPlacings(p, SECOND_PLACE_WEIGHTS), p?.seconds ?? 0, p?.ewcSeconds ?? 0, p?.tier1Seconds ?? 0, p?.tier15Seconds ?? 0, p?.tier2Seconds ?? 0, totalSecondPlaces(p)]; break;
            case "thirds": primaryById[t.id] = [weightedPlacings(p, THIRD_PLACE_WEIGHTS), p?.thirds ?? 0, p?.ewcThirds ?? 0, p?.tier1Thirds ?? 0, p?.tier15Thirds ?? 0, p?.tier2Thirds ?? 0, totalThirdPlaces(p)]; break;
            case "stats": primaryById[t.id] = getTeamStatPoints(stats?.[t.id]); break;
            case "regions": {
                const code = ewcHomeOf(t)?.code ?? "~";
                primaryById[t.id] = [-regionIndexOfTeam(t), countryBest[code], -countryCodes.indexOf(code)];
                break;
            }
            default: primaryById[t.id] = 0;
        }
    });

    const compareKeys = (a, b) => {
        if (!Array.isArray(a)) return (b ?? 0) - (a ?? 0);
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return b[i] - a[i];
        }
        return 0;
    };

    return [...teams].sort((a, b) => {
        const primaryDiff = compareKeys(primaryById[a.id], primaryById[b.id]);
        if (primaryDiff !== 0) return primaryDiff;

        const pointsDiff = points(b) - points(a);
        if (pointsDiff !== 0) return pointsDiff;

        return colorsIndex(a) - colorsIndex(b);
    });
};

export const classifyTeamsForStages = (teams, ratings) => {
    const { sorted } = buildLeaderboard(teams, ratings);
    return {
        stage3Seeds: sorted.slice(0, OFFICIAL_STAGE3_AUTO_COUNT).map((t) => ({ ...t })),
        stage2Seeds: sorted.slice(OFFICIAL_STAGE3_AUTO_COUNT, OFFICIAL_STAGE3_AUTO_COUNT + OFFICIAL_STAGE2_AUTO_COUNT).map((t) => ({ ...t })),
        stage1Seeds: sorted.slice(OFFICIAL_STAGE3_AUTO_COUNT + OFFICIAL_STAGE2_AUTO_COUNT, OFFICIAL_TEAM_COUNT).map((t) => ({ ...t })),
    };
};

export const formatOrdinal = (n) => {
    const v = n % 100;
    if (v >= 11 && v <= 13) return `${n}th`;
    switch (n % 10) {
        case 1: return `${n}st`;
        case 2: return `${n}nd`;
        case 3: return `${n}rd`;
        default: return `${n}th`;
    }
};
