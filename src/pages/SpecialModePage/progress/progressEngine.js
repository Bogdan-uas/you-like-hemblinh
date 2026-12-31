import { applyTaskRun, emptyTaskHistory, normalizeTaskHistory } from "./tasks.js";
import { COMEBACK_NAMES, comebackSizeOf } from "../logic/comebacks.js";
import { withOfficialCities } from "../logic/officialHosts.js";
import {
    ACHIEVEMENTS,
    FAVORITE_CHANCE,
    FLAWLESS_MIN,
    LONG_SHOT_CHANCE,
    PERFECT_ROUND_MIN,
    PROGRESS_VERSION,
    XP_CURVE,
    migrateCurveXp,
    STREAK_STEP,
    TIERS,
    UPSET_CHANCE,
    XP,
    achievementXp,
    REWARD_XP,
    bounceBackXp,
    busyDayXp,
    championXp,
    dailyWarmUpXp,
    deciderXp,
    flawlessXp,
    grandFinalXp,
    longShotXp,
    perfectRoundXp,
    pickStreakXp,
    sharpEyeXp,
    sweepXp,
    upsetXp,
    isTiered,
    isOpenFormatStage,
    levelInfo,
    progressStageOf,
    CIRCUIT_IDS,
    LEGENDARY_IDS,
    LOGO_PRIZE,
    PANTHEON,
    pantheonProgress,
    SECRET_ID,
    achievementById,
    SIX_SEVEN_POINTS,
    SIX_SEVEN_XP,
} from "./progressConfig.js";
import { resolvePickPerks } from "./pickPerks.js";
import { emptyShowman, emptyTree, migrateShowman, migrateTree, perksOf, skillRankCount } from "./skillTree.js";
import { emptyGTree, gamblingPerksOf } from "./gamblingTree.js";
import { emptyGBoost } from "./gamblingBoosters.js";
import { emptyGStats, floorGStat, gStatValue, resetGStat } from "./gamblingStats.js";
import { getTournamentTypeConfig, PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, EWC_TYPE_ID, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { formatTournamentNumber, isCityNamedType, recordNameOf, withRomanSeasons } from "../logic/tournamentNames.js";
import { OFFICIAL_SEASON_TYPE, familyOfRecord, isFinalRecord, deriveSeasons } from "../logic/seasonRecords.js";
import { recordPlacingAwards } from "../logic/placingsHistory.js";
import { placingValue } from "../logic/seasonStandings.js";
import { TOURNAMENT_TIERS } from "../logic/tournamentTiers.jsx";
import { getAnniversaryTheme } from "../logic/winnersAndPickem.js";

export const emptyStats = () => ({
    seriesPlayed: 0,
    correctPicks: 0,
    upsetPicks: 0,
    streak: 0,
    bestStreak: 0,
    overtimes: 0,
    grandFinals: 0,
    eventsFinished: 0,
    mainFinished: 0,
    pickemWon: 0,
    pgxCities: [],
    maxNumber: 0,
    mainTypes: [],
    mainWinners: [],
    setsPlayed: 0,
    comebacks: 0,
    sweeps: 0,
    deciders: 0,
    longShots: 0,
    favoritesCorrect: 0,
    grandFinalsCorrect: 0,
    erSets: 0,
    penaltySets: 0,
    bagels: 0,
    coldStreak: 0,
    pickemPoints: 0,
    perkPoints: 0,
    insurancePaid: 0,
    neededCuts: 0,
    pickemStreak: 0,
    bestPickemStreak: 0,
    championsGuessed: 0,
    perfectRounds: 0,
    champions: [],
    tierCounts: {},
    kindCounts: {},
    eventKinds: [],
    daysPlayed: 0,
    lastDay: null,
    closeSets: 0,
    shieldSaves: 0,
    boostXp: 0,
    overtimeBonusPoints: 0,
    knockoutBonusPoints: 0,
    championStreak: 0,
    eventCounts: {},
    seasonRun: null,
    seasonsCompleted: 0,
    seasonEvents: 0,
    seasonOpeners: 0,
    showpieceSeasons: 0,
    premierSeasons: 0,
    winningSeasons: 0,
    seasonFinalesGuessed: 0,
    seasonChampionList: [],
    seasonChampionHistory: [],
    bestSeasonPoints: 0,
    bestSeasonPickem: 0,
    seasonPickemStreak: 0,
    bestSeasonPickemStreak: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    dayLog: {},
    restUsed: {},
    logos: {},
});

export const BACKFILL_STAT_KEYS_BY_VERSION = {
    3: ["closeSets", "eventCounts", "championStreak", "mainWinners"],
    5: [],
    6: [
        "seasonRun",
        "seasonsCompleted",
        "seasonEvents",
        "seasonOpeners",
        "showpieceSeasons",
        "winningSeasons",
        "seasonFinalesGuessed",
        "seasonChampionList",
        "seasonChampionHistory",
        "bestSeasonPoints",
        "bestSeasonPickem",
        "seasonPickemStreak",
        "bestSeasonPickemStreak",
    ],
    7: ["premierSeasons"],
    8: [],
    9: [],
    10: ["logos"],
};

export const BACKFILL_STAT_KEYS = [
    "setsPlayed",
    "comebacks",
    "sweeps",
    "deciders",
    "grandFinalsCorrect",
    "erSets",
    "penaltySets",
    "bagels",
    "pickemPoints",
    "pickemStreak",
    "bestPickemStreak",
    "championsGuessed",
    "champions",
    "tierCounts",
    "kindCounts",
    "eventKinds",
    "daysPlayed",
    "lastDay",
];

export const emptyProgress = () => ({
    v: PROGRESS_VERSION,
    curve: XP_CURVE,
    rewards: REWARD_XP,
    tree: emptyTree(),
    xp: 0,
    stats: emptyStats(),
    achievements: {},
    event: null,
    activePick: null,
    pendingSummary: null,
    lastSummary: null,
    catchUpDone: false,
    taskHistory: emptyTaskHistory(),
    gstats: emptyGStats(),
    gtree: emptyGTree(),
    gboost: emptyGBoost(),
    showman: emptyShowman(),
});

const migrateRewards = (state) => {
    const rewards = state.rewards ?? 1;
    if (rewards >= REWARD_XP) return state;
    let missing = 0;
    const achievements = {};
    Object.entries(state.achievements || {}).forEach(([id, record]) => {
        const a = ACHIEVEMENTS.find((item) => item.id === id);
        const old = !record || !a ? 0 : rewards < 2 ? record.tier ?? 0 : record.legacy ?? 0;
        const steps = a ? Math.min(old, isTiered(a) ? a.tiers.length : 1) : 0;
        for (let t = 0; t < steps; t++) missing += achievementXp(a, t) - achievementXp(a, t, true);
        if (record && "legacy" in record) {
            const rest = { ...record };
            delete rest.legacy;
            achievements[id] = rest;
        } else achievements[id] = record;
    });
    const boost = missing > 0 ? perksOf(state).achievementBoost : 0;
    const gained = missing + (boost ? Math.round((missing * boost) / 100) : 0);
    const shift = (event) => (gained && event && typeof event === "object" && Number.isFinite(event.startXp) ? { ...event, startXp: event.startXp + gained } : event);
    const eventStash = state.eventStash && typeof state.eventStash === "object" ? Object.fromEntries(Object.entries(state.eventStash).map(([slot, event]) => [slot, shift(event)])) : state.eventStash;
    return { ...state, rewards: REWARD_XP, achievements, xp: (Number(state.xp) || 0) + gained, event: shift(state.event), eventStash };
};

const migrateCurve = (state) => {
    if ((state.curve ?? 1) >= XP_CURVE) return state;
    const oldXp = Math.max(0, Number(state.xp) || 0);
    const xp = migrateCurveXp(oldXp);
    const shiftEvent = (event) =>
        event && typeof event === "object" && Number.isFinite(event.startXp) ? { ...event, startXp: Math.max(0, xp - Math.max(0, oldXp - event.startXp)) } : event;
    const stash = state.eventStash && typeof state.eventStash === "object" ? Object.fromEntries(Object.entries(state.eventStash).map(([slot, event]) => [slot, shiftEvent(event)])) : state.eventStash;
    const last = state.lastSummary;
    const lastSummary =
        last && typeof last === "object" && Number.isFinite(last.endXp) && Number.isFinite(last.startXp)
            ? (() => {
                  const endXp = migrateCurveXp(last.endXp);
                  return { ...last, endXp, startXp: Math.max(0, endXp - Math.max(0, last.endXp - last.startXp)) };
              })()
            : last;
    return { ...state, curve: XP_CURVE, xp, event: shiftEvent(state.event), eventStash: stash, lastSummary };
};

export const normalizeProgress = (raw) => {
    const base = emptyProgress();
    if (!raw || typeof raw !== "object") return base;
    const legacyPending = raw.pendingSummary && typeof raw.pendingSummary === "object" ? raw.pendingSummary : null;
    return migrateRewards(migrateShowman(migrateTree(migrateCurve({
        ...base,
        ...raw,
        phantomTrial: undefined,
        v: raw.v ?? 1,
        curve: raw.curve ?? 1,
        rewards: raw.rewards ?? 1,
        tree: raw.tree && typeof raw.tree === "object" ? raw.tree : null,
        stats: { ...base.stats, ...(raw.stats || {}), dayLog: withRomanSeasons(withOfficialCities(raw.stats?.dayLog ?? base.stats.dayLog)) },
        achievements: { ...(raw.achievements || {}) },
        lastSummary: withRomanSeasons(withOfficialCities(legacyPending ?? raw.lastSummary ?? null)),
        pendingSummary: legacyPending ? legacyPending.id : raw.pendingSummary ?? null,
        taskHistory: normalizeTaskHistory(raw.taskHistory, raw.tasks),
        gstats: { ...base.gstats, ...(raw.gstats && typeof raw.gstats === "object" ? raw.gstats : {}) },
        gtree: raw.gtree && typeof raw.gtree === "object" ? raw.gtree : base.gtree,
        gboost: raw.gboost && typeof raw.gboost === "object" ? raw.gboost : base.gboost,
        showman: raw.showman && typeof raw.showman === "object" ? raw.showman : null,
        ...((raw.v ?? 1) < 9 && raw.pantheon && !pantheonProgress(raw.achievements || {}).complete ? { pantheon: null, pantheonPaid: true } : {}),
    }))));
};

let gainCounter = 0;
export const makeGain = (source, label, xp, detail = "") => ({ id: `${Date.now().toString(36)}-${(gainCounter++).toString(36)}`, source, label, xp, detail, at: Date.now() });

const newEvent = (xp) => ({ startXp: xp, gains: [], series: 0, correctCount: 0, simulated: false, insuranceUsed: 0, shieldsUsed: 0, rounds: {}, lastCorrect: null, perkUses: [] });

const withEvent = (state) => (state.event ? state : { ...state, event: newEvent(state.xp) });

export const pushGains = (state, gains) => {
    if (!gains.length) return state;
    const xp = gains.reduce((sum, g) => sum + g.xp, 0);
    const event = state.event ? { ...state.event, gains: [...state.event.gains, ...gains] } : state.event;
    return { ...state, xp: state.xp + xp, event };
};

export const withBoost = (gains, state, detail) => {
    const boost = perksOf(state).xpBoost;
    if (!boost || !gains.length) return gains;
    const extra = Math.round((gains.reduce((sum, g) => sum + g.xp, 0) * boost) / 100);
    return extra > 0 ? [...gains, makeGain("boost", `Experience (+${boost}%)`, extra, detail)] : gains;
};

export const boostXpOf = (gains) => gains.filter((g) => g.source === "boost" || g.source === "achievementBoost").reduce((sum, g) => sum + g.xp, 0);

const achievementSteps = (achievements) =>
    Object.entries(achievements).reduce((sum, [id, record]) => (id === "completionist" || id === SECRET_ID || achievementById[id]?.hidden ? sum : sum + (record?.tier ?? 0)), 0);

const WORLD_TOUR_TYPES = ["official", "pemSmall", "pemBig", "gpl", "pbs", "pgxGm", "ess"];

const statValue = (state, key) => {
    const stats = state.stats;
    if (key === "pgxCityCount") return stats.pgxCities?.length ?? 0;
    if (key === "mainTypeCount") return (stats.mainTypes || []).filter((type) => WORLD_TOUR_TYPES.includes(type)).length;
    if (key === "championCount") return stats.champions?.length ?? 0;
    if (key === "seasonChampionCount") return stats.seasonChampionList?.length ?? 0;
    if (key === "bestSeasonPoints") return Math.max(stats.bestSeasonPoints ?? 0, stats.seasonRun?.points ?? 0);
    if (key === "bestSeasonPickem") return Math.max(stats.bestSeasonPickem ?? 0, stats.seasonRun?.pickemWon ?? 0);
    if (key === "level") return levelInfo(state.xp).level;
    if (key === "xpTotal") return state.xp;
    if (key === "achievementSteps") return achievementSteps(state.achievements);
    if (key.startsWith("g:")) return gStatValue(state.gstats, key.slice(2));
    if (key.startsWith("tier:")) return stats.tierCounts?.[key.slice(5)] ?? 0;
    if (key.startsWith("kind:")) return stats.kindCounts?.[key.slice(5)] ?? 0;
    if (key.startsWith("event:")) return stats.eventCounts?.[key.slice(6)] ?? 0;
    if (key === "eventKindCount") return stats.eventKinds?.length ?? 0;
    if (key === "perkMilestones") return skillRankCount(state);
    if (key === "circuitGolds") return CIRCUIT_IDS.filter((id) => (state.achievements[id]?.tier ?? 0) >= 3).length;
    if (key === "legendaryUnlocked") return LEGENDARY_IDS.filter((id) => (state.achievements[id]?.tier ?? 0) > 0).length;
    return stats[key] ?? 0;
};

export const achievementValue = statValue;

const unlockGain = (a, tierIndex) => {
    const tier = isTiered(a) ? TIERS[tierIndex] : null;
    return { ...makeGain("achievement", `${a.name}${tier ? ` · ${tier.label}` : ""}`, achievementXp(a, tierIndex), "Achievement"), unlock: { id: a.id, tier: tier ? tierIndex : -1 } };
};

export const gainXp = (list) => list.reduce((sum, g) => sum + g.xp, 0);

export const finishWithTasks = (evaluated, levelBefore, baseGains, facts) => {
    const gambling = facts.game === "gambling";
    const run = applyTaskRun(evaluated.state, {
        ...facts,
        taskBoost: gambling ? gamblingPerksOf(evaluated.state).gTaskBoost : perksOf(evaluated.state).taskBoost,
        taskFocus: gambling ? null : perksOf(evaluated.state).focusKind,
        xp: gainXp(baseGains) + gainXp(evaluated.gains),
        achSteps: evaluated.unlocked.length,
        levelUps: Math.max(0, levelInfo(evaluated.state.xp).level - levelBefore),
    });
    if (!run.gains.length) return { state: run.state, gains: evaluated.gains, unlocked: evaluated.unlocked };
    const boostXp = run.gains.reduce((sum, g) => sum + (g.task?.boostXp ?? 0), 0);
    const boosted = boostXp ? { ...run.state, stats: { ...run.state.stats, boostXp: (run.state.stats.boostXp ?? 0) + boostXp } } : run.state;
    const again = evaluateAchievements(pushGains(boosted, run.gains), new Set());
    return { state: again.state, gains: [...run.gains, ...evaluated.gains, ...again.gains], unlocked: [...evaluated.unlocked, ...again.unlocked] };
};

export const evaluateAchievements = (input, flags) => {
    let state = input;
    const unlocked = [];
    const gains = [];
    for (let pass = 0; pass < 6; pass++) {
        const achievements = { ...state.achievements };
        const passGains = [];
        const at = new Date().toISOString();
        for (const a of ACHIEVEMENTS) {
            const current = achievements[a.id]?.tier ?? 0;
            if (isTiered(a)) {
                const value = statValue({ ...state, achievements }, a.stat);
                const reached = a.tiers.filter((t) => value >= t).length;
                for (let t = current; t < reached; t++) {
                    unlocked.push({ id: a.id, tier: t });
                    passGains.push(unlockGain(a, t));
                }
                if (reached > current) achievements[a.id] = { ...achievements[a.id], tier: reached, at, seen: false };
            } else if (!current) {
                const hit = a.once != null ? statValue({ ...state, achievements }, a.stat) >= a.once : flags.has(a.id);
                if (hit) {
                    unlocked.push({ id: a.id, tier: -1 });
                    passGains.push(unlockGain(a, 0));
                    achievements[a.id] = { tier: 1, at, seen: false };
                }
            }
        }
        if (!passGains.length) break;
        const boost = perksOf(state).achievementBoost;
        const extra = boost ? Math.round((passGains.reduce((sum, g) => sum + g.xp, 0) * boost) / 100) : 0;
        const boostGains = extra > 0 ? [makeGain("achievementBoost", `Collector's Eye (+${boost}%)`, extra, "Achievement")] : [];
        state = pushGains({ ...state, achievements, stats: { ...state.stats, boostXp: (state.stats.boostXp ?? 0) + extra } }, [...passGains, ...boostGains]);
        gains.push(...passGains, ...boostGains);
    }
    if (!state.pantheon && pantheonProgress(state.achievements).complete) {
        if (state.pantheonPaid) {
            state = { ...state, pantheon: { at: new Date().toISOString(), seen: false, again: true } };
        } else {
            const award = makeGain("pantheon", PANTHEON.name, PANTHEON.xp, `${PANTHEON.name} award`);
            state = pushGains({ ...state, pantheon: { at: new Date().toISOString(), seen: false }, pantheonPaid: true }, [award]);
            gains.push(award);
        }
    }
    return { state, unlocked, gains };
};

const withLogoPrize = (state) => {
    if (state.logoPrize || Object.keys(state.stats.logos ?? {}).length < LOGO_PRIZE.count) return { state, unlocked: [], gains: [] };
    const prize = makeGain("logoPrize", "All 64 logos collected", LOGO_PRIZE.xp, "Logo collection");
    const evaluated = evaluateAchievements(pushGains({ ...state, logoPrize: { at: new Date().toISOString() } }, [prize]), new Set());
    return { ...evaluated, gains: [prize, ...evaluated.gains] };
};

const keepPantheon = (input, achievements) => (input.pantheon && !pantheonProgress(achievements).complete ? { pantheon: null, lost: PANTHEON.xp } : { pantheon: input.pantheon ?? null, lost: 0 });

export const overtimeBlocks = (left, right) => {
    const top = Math.max(left ?? 0, right ?? 0);
    return top >= 16 ? Math.ceil((top - 13) / 3) : 0;
};

export const basePickemPoints = (bestOf, correct, pickedSets) => (correct ? bestOf : bestOf === 1 ? 0 : (pickedSets || 0) * 2);

export const dayKey = (ms) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export const dayStart = (key) => {
    const [y, m, d] = String(key).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1).getTime();
};

export const shiftDay = (key, days) => {
    const d = new Date(dayStart(key));
    d.setDate(d.getDate() + days);
    return dayKey(d.getTime());
};

export const daysBetween = (fromKey, toKey) => Math.round((dayStart(toKey) - dayStart(fromKey)) / 86400000);

export const monthOfDay = (key) => String(key).split("-").slice(0, 2).join("-");

const MOMENTUM_SOURCES = new Set(["streak", "bounceBack", "daily", "pickemStreak"]);
const FRESH_SKIPPED = new Set(["daily", "momentum", "warmHands"]);

const SHARE_PERKS = [
    { perk: "giantSlayer", label: "Giant Slayer", sources: new Set(["upset", "longShot"]) },
    { perk: "marathon", label: "Marathon", sources: new Set(["sweep", "decider", "grandFinal", "overtime", "extendedRounds", "penalties"]) },
    { perk: "podium", label: "Podium", sources: new Set(["finish", "pickemWon", "margin", "pickemStreak", "champion", "perfectRound", "flawless", "sharpEye", "firstTime", "anniversary"]) },
];

const withShareGains = (gains, perks, detail) => {
    const extra = SHARE_PERKS.map(({ perk, label, sources }) => {
        const pct = perks[perk];
        if (!pct) return null;
        const xp = Math.round((gains.filter((g) => sources.has(g.source)).reduce((sum, g) => sum + g.xp, 0) * pct) / 100);
        return xp > 0 ? makeGain(perk, `${label} (+${pct}%)`, xp, detail) : null;
    }).filter(Boolean);
    return extra.length ? [...gains, ...extra] : gains;
};

const withMomentum = (gains, perks, detail) => {
    if (!perks.momentum) return gains;
    const base = gains.filter((g) => MOMENTUM_SOURCES.has(g.source)).reduce((sum, g) => sum + g.xp, 0);
    const extra = Math.round((base * perks.momentum) / 100);
    return extra > 0 ? [...gains, makeGain("momentum", `Momentum (+${perks.momentum}%)`, extra, detail)] : gains;
};

export const weekOfDay = (key) => {
    const start = new Date(dayStart(key));
    const monday = new Date(start.getFullYear(), start.getMonth(), start.getDate() - ((start.getDay() + 6) % 7));
    return `w${dayKey(monday.getTime())}`;
};

export const restPeriodOf = (key, perks) => (perks?.ironStreak ? weekOfDay(key) : monthOfDay(key));

const stepDailyStreak = (stats, day, perks) => {
    const prev = stats.lastDay;
    const current = Math.max(1, stats.dailyStreak || 0);
    if (!prev) return { streak: 1, rests: [] };
    const gap = daysBetween(prev, day);
    if (gap <= 1) return { streak: gap === 1 ? current + 1 : current, rests: [] };
    const missed = Array.from({ length: gap - 1 }, (_, i) => shiftDay(prev, i + 1));
    if (!perks.restDays || missed.length > perks.restDays * (perks.ironStreak ? 10 : 2)) return { streak: 1, rests: [] };
    const need = missed.reduce((acc, key) => ({ ...acc, [restPeriodOf(key, perks)]: (acc[restPeriodOf(key, perks)] ?? 0) + 1 }), {});
    const fits = Object.entries(need).every(([month, count]) => (stats.restUsed?.[month] ?? 0) + count <= perks.restDays);
    return fits ? { streak: current + 1, rests: missed } : { streak: 1, rests: [] };
};

export const dailyStreakStatus = (stats, perks, now = Date.now()) => {
    const today = dayKey(now);
    if (!stats?.lastDay) return { streak: 0, today: false, next: 1, rests: 0, restKeys: [], lost: 0 };
    if (stats.lastDay === today) return { streak: Math.max(1, stats.dailyStreak || 1), today: true, next: null, rests: 0, restKeys: [], lost: 0 };
    const step = stepDailyStreak(stats, today, perks);
    const alive = step.streak > 1;
    return { streak: alive ? step.streak - 1 : 0, today: false, next: step.streak, rests: step.rests.length, restKeys: alive ? step.rests : [], lost: alive ? 0 : stats.dailyStreak || 0 };
};

export const restDaysLeft = (stats, perks, now = Date.now()) => Math.max(0, (perks.restDays || 0) - (stats?.restUsed?.[restPeriodOf(dayKey(now), perks)] ?? 0));

export const restShortfall = (stats, perks, now = Date.now()) => {
    if (!stats?.lastDay || !perks.restDays) return null;
    const missed = Array.from({ length: Math.max(0, daysBetween(stats.lastDay, dayKey(now)) - 1) }, (_, i) => restPeriodOf(shiftDay(stats.lastDay, i + 1), perks));
    for (const period of new Set(missed)) {
        const count = missed.filter((entry) => entry === period).length;
        const left = Math.max(0, perks.restDays - (stats.restUsed?.[period] ?? 0));
        if (count > left) return { missed: count, left };
    }
    return null;
};

export const addDayLog = (stats, day, patch) => {
    const log = { ...(stats.dayLog || {}) };
    const entry = { ...(log[day] || {}) };
    Object.entries(patch).forEach(([key, value]) => {
        if (key === "e") entry.e = [...(entry.e || []), value];
        else if (typeof value === "number" && key !== "d") entry[key] = (entry[key] ?? 0) + value;
        else entry[key] = value;
    });
    log[day] = entry;
    return log;
};

export const playedOn = (entry) => (entry?.s ?? 0) > 0 || !!entry?.gd;

export const rebuildDailyStreaks = (dayLog, today = null) => {
    const days = Object.keys(dayLog || {}).filter((key) => playedOn(dayLog[key]) || dayLog[key]?.r).sort((a, b) => dayStart(a) - dayStart(b));
    let run = 0;
    let best = 0;
    let prev = null;
    days.forEach((key) => {
        const played = playedOn(dayLog[key]);
        run = prev && daysBetween(prev, key) === 1 ? run + (played ? 1 : 0) : played ? 1 : 0;
        best = Math.max(best, run);
        prev = key;
    });
    const last = days[days.length - 1] ?? null;
    const alive = last && today ? daysBetween(last, today) <= 1 : !!last;
    return { current: alive ? run : 0, best, last };
};

const PERK_LABELS = {
    gfBonus: "Grand Final bonus",
    upsetBonus: "Upset bonus",
    longShotBonus: "Long shot bonus",
    streakBonus: "Streak bonus",
    comebackBonus: "Comeback bonus",
    sweepBonus: "Sweep bonus",
    overtimeBonus: "Overtime bonus",
    deciderBonus: "Decider bonus",
    knockoutBonus: "Knockout bonus",
    longSeriesBonus: "Long series bonus",
    closeSetBonus: "Close set bonus",
    bagelBonus: "Bagel bonus",
    dominationBonus: "Domination bonus",
    insurance: "Pick'em Insurance",
    allIn: "All-in",
    hotHand: "Hot hand",
    bonusMissed: "Bonus skill not activated",
};

export const perkUseLabel = (type) => PERK_LABELS[type] ?? type;

export const stepPlayedDay = (stats, day, perks, gains, detail, flags) => {
    if (stats.lastDay === day) return false;
    const daily = stepDailyStreak(stats, day, perks);
    stats.lastDay = day;
    stats.daysPlayed += 1;
    stats.dailyStreak = daily.streak;
    stats.bestDailyStreak = Math.max(stats.bestDailyStreak ?? 0, daily.streak);
    if (daily.rests.length) {
        const restUsed = { ...(stats.restUsed || {}) };
        let log = stats.dayLog;
        daily.rests.forEach((key) => {
            restUsed[restPeriodOf(key, perks)] = (restUsed[restPeriodOf(key, perks)] ?? 0) + 1;
            log = addDayLog({ dayLog: log }, key, { r: 1 });
        });
        stats.restUsed = restUsed;
        stats.dayLog = log;
        flags.add("dayOff");
    }
    const warmUp = dailyWarmUpXp(daily.streak);
    gains.push(makeGain("daily", daily.streak > 1 ? `Daily warm-up (day ${daily.streak})` : "Daily warm-up", warmUp, detail));
    const warmHands = perks.warmUpPct ? Math.round((warmUp * perks.warmUpPct) / 100) : 0;
    if (warmHands > 0) gains.push(makeGain("warmHands", `Warm Hands (+${perks.warmUpPct}%)`, warmHands, detail));
    stats.dayLog = addDayLog(stats, day, { w: warmUp, d: daily.streak });
    return true;
};

export const applySeries = (input, seriesInfo) => {
    let state = withEvent(input);
    const pick = state.activePick;
    const info = {
        ...seriesInfo,
        bestOf: pick?.bestOf ?? seriesInfo.bestOf,
        stage: pick?.stage ?? seriesInfo.stage ?? null,
        knockout: pick?.knockout ?? seriesInfo.knockout ?? false,
        roundKey: pick?.roundKey ?? seriesInfo.roundKey ?? null,
    };
    const at = info.at ?? Date.now();
    const perks = perksOf(state);
    const stats = { ...state.stats };
    const flags = new Set();
    const gains = [];
    const detail = info.detail ?? `${pick?.label ? `${pick.label} — ` : ""}${info.pickedName ?? "?"} ${info.pickedSets}:${info.otherSets} ${info.otherName ?? "?"}`;
    const sets = info.sets || [];
    const setsWon = sets.map((set) => set.winner === "left");
    const correct = !info.tie && info.pickedSets > info.otherSets;
    const chance = pick?.chance ?? null;
    const base = basePickemPoints(info.bestOf, correct, info.pickedSets);
    const setScores = sets.map((set) => ({ left: set.left ?? 0, right: set.right ?? 0 }));
    const resolved = resolvePickPerks({ correct, bestOf: info.bestOf, base, setsWon, setScores, perks: pick });
    const points = resolved.points;

    gains.push(makeGain("series", "Series played", XP.series + XP.extraSet * Math.max(0, sets.length - 1), detail));
    if (points > 0) gains.push(makeGain("pickem", `Pick'em points (${points})`, points * XP.pickemPoint, detail));

    const upset = correct && chance != null && chance <= UPSET_CHANCE;
    const longShot = correct && chance != null && chance <= LONG_SHOT_CHANCE;
    const comebackSize = correct ? comebackSizeOf(info.bestOf, setsWon) : 0;
    const comeback = comebackSize > 0;
    const sweep = correct && info.bestOf >= 3 && setsWon.length > 0 && setsWon.every(Boolean);
    const decider = !info.tie && info.bestOf >= 3 && sets.length >= info.bestOf;
    if (longShot) gains.push(makeGain("longShot", `Long shot (${Math.round(chance * 100)}%)`, longShotXp(chance), detail));
    else if (upset) gains.push(makeGain("upset", `Upset pick (${Math.round(chance * 100)}%)`, upsetXp(chance), detail));
    if (comeback) gains.push(makeGain("comeback", COMEBACK_NAMES[comebackSize], XP.comeback[comebackSize], detail));
    if (sweep) gains.push(makeGain("sweep", `Sweep (Best of ${info.bestOf})`, sweepXp(info.bestOf), detail));
    if (decider) gains.push(makeGain("decider", `Down to the wire (Best of ${info.bestOf})`, deciderXp(info.bestOf), detail));
    if (info.stage === "gf") gains.push(makeGain("grandFinal", "Grand Final", grandFinalXp(info.bestOf), detail));

    let blocks = 0;
    let overtimeSets = 0;
    sets.forEach((set) => {
        const b = overtimeBlocks(set.left, set.right);
        blocks += b;
        if (b > 0) overtimeSets += 1;
        if (b >= 2) flags.add("doubleTrouble");
        if (b >= 3) flags.add("tripleThreat");
        if (Math.max(set.left ?? 0, set.right ?? 0) >= 25 && !set.er) flags.add("endlessSet");
        if (!set.er && Math.max(set.left ?? 0, set.right ?? 0) === 13 && Math.min(set.left ?? 0, set.right ?? 0) === 11) stats.closeSets = (stats.closeSets ?? 0) + 1;
        if (set.er) {
            gains.push(makeGain("extendedRounds", "Extended Rounds", XP.extendedRounds, detail));
            flags.add("tiebreaker");
            stats.erSets += 1;
        }
        if (set.pens) {
            gains.push(makeGain("penalties", "Penalties", XP.penalties, detail));
            flags.add("spotKick");
            stats.penaltySets += 1;
        }
        if (Math.max(set.left, set.right) === 13 && Math.min(set.left, set.right) === 0) {
            gains.push(makeGain("bagel", `Bagel (${set.left}-${set.right})`, XP.bagel, detail));
            flags.add("bagel");
            stats.bagels += 1;
        }
    });
    if (blocks) gains.push(makeGain("overtime", blocks === 1 ? "Overtime" : `Overtimes ×${blocks}`, XP.overtime * blocks, detail));
    if (sets.length >= 2 && overtimeSets === sets.length) flags.add("nailBiter");

    const event = { ...state.event, perkUses: [...(state.event.perkUses || [])] };
    stats.seriesPlayed += 1;
    stats.setsPlayed += sets.length;
    stats.overtimes += blocks;
    stats.pickemPoints += points;
    if (info.stage === "gf") stats.grandFinals += 1;
    if (correct) {
        const bounce = perks.bounceBack ? bounceBackXp(stats.coldStreak ?? 0) : 0;
        if (bounce > 0) gains.push(makeGain("bounceBack", `Bounce back (after ${stats.coldStreak} wrong picks)`, bounce, detail));
        stats.correctPicks += 1;
        stats.streak += 1;
        stats.coldStreak = 0;
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
        if (stats.streak % STREAK_STEP === 0) gains.push(makeGain("streak", `Pick streak (${stats.streak} in a row)`, pickStreakXp(stats.streak), detail));
        if (info.stage === "gf") stats.grandFinalsCorrect += 1;
        if (chance != null && chance >= FAVORITE_CHANCE) stats.favoritesCorrect += 1;
        if (chance != null && chance >= 0.48 && chance <= 0.52) flags.add("coinFlip");
    } else {
        stats.coldStreak += 1;
        if (stats.coldStreak >= 6) flags.add("roughPatch");
        if (stats.streak > 0 && (event.shieldsUsed ?? 0) < perks.streakShield) {
            event.shieldsUsed = (event.shieldsUsed ?? 0) + 1;
            event.perkUses.push({ type: "streakShield", points: 0, detail });
            flags.add("secondWind");
            stats.shieldSaves = (stats.shieldSaves ?? 0) + 1;
        } else {
            stats.streak = 0;
        }
    }
    if (upset) {
        stats.upsetPicks += 1;
        event.upsets = (event.upsets ?? 0) + 1;
    }
    if (blocks >= 3) flags.add("endurance");
    if (blocks >= 8) flags.add("theEpic");
    if (sets.filter((set) => set.pens).length >= 2) flags.add("penaltyDrama");
    if (!info.tie && info.bestOf === 7 && sets.length === 7) flags.add("sevenWonders");
    if (sets.length >= 2 && sets.every((set) => !set.er && Math.abs((set.left ?? 0) - (set.right ?? 0)) >= 8)) flags.add("blowout");
    const hour = new Date(at).getHours();
    if (hour < 5) flags.add("nightOwl");
    else if (hour < 8) flags.add("earlyBird");
    if (longShot) stats.longShots += 1;
    if (comeback) stats.comebacks += 1;
    if (sweep) stats.sweeps += 1;
    if (decider) stats.deciders += 1;
    if (longShot) flags.add("againstAllOdds");
    if (correct && info.stage === "gf" && chance != null && chance <= UPSET_CHANCE) flags.add("underdogChampion");

    const top = Math.max(info.pickedSets, info.otherSets);
    const low = Math.min(info.pickedSets, info.otherSets);
    if (!info.tie && info.bestOf === 5 && top === 3 && low === 2) {
        const winnerSide = info.pickedSets > info.otherSets ? "left" : "right";
        if (sets[0]?.winner && sets[1]?.winner && sets[0].winner !== winnerSide && sets[1].winner !== winnerSide) flags.add("reverseSweep");
    }
    if (!info.tie && info.bestOf === 9 && top === 5 && low === 4) flags.add("fullDistance");
    if (!info.tie && info.bestOf >= 7 && low === 0 && top > 0) flags.add("cleanSweep");

    resolved.uses.forEach((use) => event.perkUses.push({ ...use, detail }));
    (resolved.missed || []).forEach((miss) => event.perkUses.push({ type: "bonusMissed", bonus: miss.type, reason: miss.reason, points: 0, detail }));
    const bonusPoints = resolved.uses.filter((use) => use.type !== "insurance").reduce((sum, use) => sum + use.points, 0);
    stats.perkPoints += resolved.uses.reduce((sum, use) => sum + use.points, 0);
    stats.overtimeBonusPoints = (stats.overtimeBonusPoints ?? 0) + resolved.uses.filter((use) => use.type === "overtimeBonus").reduce((sum, use) => sum + use.points, 0);
    stats.knockoutBonusPoints = (stats.knockoutBonusPoints ?? 0) + resolved.uses.filter((use) => use.type === "knockoutBonus").reduce((sum, use) => sum + use.points, 0);
    if (bonusPoints >= 3) flags.add("luckyCharm");
    if (resolved.insurance === "paid") {
        stats.insurancePaid += 1;
        flags.add("insured");
        event.insurancePaid = (event.insurancePaid ?? 0) + 1;
        if (event.insurancePaid >= 3) flags.add("fullyInsured");
    }
    if (resolved.insurance === "returned") {
        event.insuranceUsed = Math.max(0, (event.insuranceUsed ?? 0) - 1);
        event.perkUses.push({ type: "insuranceReturned", points: 0, detail });
    }

    const day = dayKey(at);
    const seriesToday = stats.dayLog?.[day]?.s ?? 0;
    stepPlayedDay(stats, day, perks, gains, detail, flags);
    const live = seriesInfo.at == null;
    const busy = live && perks.busyDay ? busyDayXp(seriesToday + 1) : 0;
    if (busy > 0) gains.push(makeGain("busyDay", `Busy day (${seriesToday + 1} series)`, busy, detail));
    if (live && seriesToday + 1 >= 50) flags.add("busyDay");
    stats.dayLog = addDayLog(stats, day, { s: 1, c: correct ? 1 : 0, p: points });

    event.series += 1;
    event.correctCount = (event.correctCount ?? 0) + (correct ? 1 : 0);
    event.lastCorrect = correct;
    if (info.stage === "gf") event.finalCorrect = correct;
    event.lastChance = chance;
    if (info.knockout && info.roundKey) {
        const round = event.rounds[info.roundKey] ?? { total: 0, correct: 0 };
        event.rounds = { ...event.rounds, [info.roundKey]: { total: round.total + 1, correct: round.correct + (correct ? 1 : 0) } };
    }

    const momentumGains = withMomentum(withShareGains(gains, perks, detail), perks, detail);
    const fresh = seriesToday < perks.freshSeries && perks.freshPct ? Math.round((momentumGains.filter((g) => !FRESH_SKIPPED.has(g.source)).reduce((sum, g) => sum + g.xp, 0) * perks.freshPct) / 100) : 0;
    const allGains = withBoost(fresh > 0 ? [...momentumGains, makeGain("fresh", `Fresh Legs (+${perks.freshPct}%)`, fresh, detail)] : momentumGains, state, detail);
    stats.boostXp = (stats.boostXp ?? 0) + boostXpOf(allGains);
    const levelBefore = levelInfo(state.xp).level;
    const xpBefore = state.xp;
    state = pushGains({ ...state, stats, event, activePick: null }, allGains);
    const isBagel = (set) => Math.max(set.left ?? 0, set.right ?? 0) === 13 && Math.min(set.left ?? 0, set.right ?? 0) === 0;
    const evaluated = finishWithTasks(evaluateAchievements(state, flags), levelBefore, allGains, {
        kind: "series",
        bestOf: info.bestOf,
        knockout: !!info.knockout,
        gf: info.stage === "gf",
        correct,
        chance,
        upset,
        longShot,
        points,
        sets: sets.length,
        setsWon: setsWon.filter(Boolean).length,
        sweep,
        comeback,
        comebackSize,
        decider,
        overtimes: blocks,
        otSets: overtimeSets,
        maxOtSet: sets.reduce((max, set) => Math.max(max, overtimeBlocks(set.left, set.right)), 0),
        er: sets.filter((set) => set.er).length,
        pens: sets.filter((set) => set.pens).length,
        bagels: sets.filter(isBagel).length,
        closeSets: sets.filter((set) => !set.er && Math.max(set.left ?? 0, set.right ?? 0) === 13 && Math.min(set.left ?? 0, set.right ?? 0) === 11).length,
        blowoutSets: sets.filter((set) => !set.er && Math.abs((set.left ?? 0) - (set.right ?? 0)) >= 8).length,
        insured: !!pick?.insured,
        insurancePaid: resolved.insurance === "paid",
        bonusPoints,
        streak: stats.streak,
    });
    const dayXp = evaluated.state.xp - xpBefore;
    const logged = { ...evaluated.state, stats: { ...evaluated.state.stats, dayLog: addDayLog(evaluated.state.stats, day, { x: dayXp }) } };
    return {
        state: logged,
        gains: [...allGains, ...evaluated.gains],
        unlocked: evaluated.unlocked,
        pick: { points, base, insurance: resolved.insurance, payout: resolved.payout, uses: resolved.uses, missed: resolved.missed || [] },
    };
};

export const recordTier = (record) => {
    const event = record?.event;
    if (!event) return "official";
    if (event === "qualifier" || event === "pgxCm" || event === "essLq" || event === "swcSc" || event === "ewcOq" || event === "pmsGroups") return "qualifier";
    if (["cst", "ecl", "gcc", "skylines"].includes(event)) return "tier2";
    if (event === "essCh" || event === "pgxIm" || event === "pmsShowdown" || event === "lotusCh") return "tier15";
    return "tier1";
};

export const mainKindOf = (record) => {
    const event = record?.event;
    if (!event) return "official";
    if (event === "main") return record.type === PEM_BIG_TYPE_ID || record.type === FIVEFOLD_MASTERS_TYPE_ID ? "pemBig" : "pemSmall";
    if (["gpl", "pbs", "pgxGm", "ess", "swc", "ewc", "pmsFinal", "pmWorld", "sdClash", "nlMain", "lotusMain", "eloMain", "fortuneMain", "compassMain", "islandMain"].includes(event)) return event;
    return null;
};

const circuitOf = (record) => {
    const event = record?.event;
    if (!event) return "official";
    if (event === "main") return "pem";
    if (event === "pgxGm") return "pgx";
    if (["gpl", "pbs", "ess", "swc", "ewc", "skylines", "gcc", "pmsFinal", "pmWorld", "sdClash", "nlMain", "eloMain", "fortuneMain", "compassMain", "islandMain"].includes(event)) return event;
    if (event === "lotusCh" || event === "lotusMain") return "lotus";
    return null;
};

const eventKindOf = (record) => (record?.event ? `${record.event}${record.event === "main" ? `:${mainKindOf(record)}` : ""}` : "official");

export const recordName = (record) => {
    if (!record) return "Tournament";
    const config = getTournamentTypeConfig(record.type);
    const number = formatTournamentNumber(record.type, record.number);
    if (record.event === "qualifier" && record.owner) return `${config.label} Open Qualifier ${number}`;
    if (record.event === "qualifier") return `${isCityNamedType(record.type) ? recordNameOf(record) : config.label} Qualifier ${number}`;
    if (record.city) return `${config.label} ${record.city} ${number}`;
    return `${record.event && !isCityNamedType(record.type) ? config.label : recordNameOf(record)} ${number}`;
};

const isAnniversaryNumber = (number) => Number(number) >= 5 && !!getAnniversaryTheme(Number(number));

const winnerOf = (record) => record?.results?.winner ?? null;

const championPickOf = (record, event) => (winnerOf(record) ? event?.finalCorrect ?? event?.lastCorrect ?? null : null);

const withLogo = (logos, record) => {
    const id = String(winnerOf(record).id);
    const known = logos?.[id];
    return { ...logos, [id]: { at: record.finishedAt ?? null, by: recordName(record), ...known, n: (known?.n ?? 0) + 1 } };
};

const pbsChampionBounty = (record) => {
    const winner = winnerOf(record);
    const gf = record?.playoffs?.gf?.[0];
    return winner ? gf?.pbsMeta?.after?.[winner.id]?.bounty ?? 0 : 0;
};

const storyFlags = (record) => {
    const flags = new Set();
    const winner = winnerOf(record);
    if (record.event === "essLq") {
        Object.values(record.ladder?.ladders || {}).forEach((ladder) => {
            const bottom = ladder?.[ladder?.order?.[0]]?.[0];
            const top = ladder?.top?.[0];
            const champion = top?.played ? [top.slotA, top.slotB].find((t) => t?.id === top.winnerTeamId) : null;
            if (champion && bottom && [bottom.slotA?.id, bottom.slotB?.id].includes(champion.id)) flags.add("fromTheBottom");
        });
    }
    if (record.event === "ewcOq") {
        const playIn = new Set((record.openQualifier?.playIn?.teams || []).map((t) => String(t.id)));
        if ((record.qualifiers || []).some((t) => playIn.has(String(t.id)))) flags.add("fromTheBottom");
    }
    if (record.event === "pgxCm") {
        const playIn = new Set((record.candidate?.playIn?.teams || []).map((t) => t.id));
        if ((record.qualifiers || []).some((t) => playIn.has(t.id))) flags.add("fromTheBottom");
    }
    if (winner) {
        if (record.event === "ess" && (record.chQualified || []).some((t) => t.id === winner.id)) flags.add("allTheWayUp");
        if (record.event === "swc" && (record.scQualified || []).some((t) => t.id === winner.id)) flags.add("allTheWayUp");
        if (record.event === "ewc" && (record.oqQualified || []).some((t) => t.id === winner.id)) flags.add("allTheWayUp");
        if (record.event === "pgxGm" && record.imChampion?.id === winner.id) flags.add("allTheWayUp");
        if (record.event === "pmsFinal" && (record.fromShowdown || []).some((t) => String(t.id) === String(winner.id))) flags.add("backFromTheBrink");
        if (record.event === "pmWorld") {
            const finalSpot = (record.spots || []).find((spot) => spot.key === "final");
            if (finalSpot?.team && String(finalSpot.team.id) === String(winner.id)) flags.add("premierDouble");
            if ((record.fill || []).some((t) => String(t.id) === String(winner.id))) flags.add("openInvitation");
        }
        if (record.event === "lotusMain" && (record.eventState?.challengerQualified || []).some((t) => String(t.id) === String(winner.id))) flags.add("allTheWayUp");
        if ((record.event === "main" || record.event === "pbs") && (record.qualifiedTeamIds || []).map(String).includes(String(winner.id))) flags.add("allTheWayUp");
        if (record.event === "pbs") {
            if (pbsChampionBounty(record) >= 150) flags.add("bountyKing");
            const opener = (record.playoffs?.ro32 || []).find((m) => [m?.slotA?.id, m?.slotB?.id].map(String).includes(String(winner.id)));
            if (opener?.pbsMeta?.before && (opener.pbsMeta.before[winner.id]?.bounty ?? 0) === 0) flags.add("ragsToRiches");
        }
    }
    return flags;
};

const SEASON_FULL_EVENTS = 8;

const seasonTagOf = (record) => (record?.season && !record.exhibition && !record.season.exhibition && Number.isFinite(Number(record.season.number)) ? record.season : null);

const freshSeasonRun = (number) => ({ number, records: 0, pickemWon: 0, pickemLost: 0, points: 0, finals: [], values: {} });

const seasonChampionOf = (values, officialWinner) =>
    Object.entries(values || {})
        .filter(([, value]) => value > 0)
        .sort((a, b) => b[1] - a[1] || (b[0] === officialWinner) - (a[0] === officialWinner) || a[0].localeCompare(b[0]))[0]?.[0] ?? null;

const finishSeasonStats = (next, run, officialWinner, finaleGuessed, flags) => {
    next.seasonsCompleted = (next.seasonsCompleted ?? 0) + 1;
    if (run.finals.some((final) => final.type === EWC_TYPE_ID)) next.showpieceSeasons = (next.showpieceSeasons ?? 0) + 1;
    if (run.finals.some((final) => final.type === PREMIER_WORLD_TYPE_ID)) next.premierSeasons = (next.premierSeasons ?? 0) + 1;
    if (finaleGuessed) next.seasonFinalesGuessed = (next.seasonFinalesGuessed ?? 0) + 1;
    if (run.pickemWon > run.pickemLost) next.winningSeasons = (next.winningSeasons ?? 0) + 1;
    next.bestSeasonPoints = Math.max(next.bestSeasonPoints ?? 0, run.points);
    next.bestSeasonPickem = Math.max(next.bestSeasonPickem ?? 0, run.pickemWon);
    const champion = seasonChampionOf(run.values, officialWinner);
    if (champion) {
        if (!(next.seasonChampionList || []).includes(champion)) next.seasonChampionList = [...(next.seasonChampionList || []), champion];
        const history = [...(next.seasonChampionHistory || []), champion].slice(-3);
        next.seasonChampionHistory = history;
        if (history.length >= 2 && history[history.length - 1] === history[history.length - 2]) flags.add("titleDefence");
        if (history.length === 3 && history.every((id) => id === history[0])) flags.add("era");
    }
    const finals = run.finals;
    if (finals.length < SEASON_FULL_EVENTS) return;
    if (run.pickemLost === 0) flags.add("perfectSeason");
    if (finals.every((final) => final.pickem)) flags.add("cleanSheet");
    if (finals.every((final) => final.champion)) flags.add("calledIt");
    if (champion && officialWinner) flags.add(champion === officialWinner ? "doubleCrown" : "splitCrowns");
    const winners = finals.map((final) => final.winner).filter(Boolean);
    if (winners.length === finals.length && new Set(winners).size === winners.length) flags.add("spreadTheWealth");
    const wins = winners.reduce((acc, id) => ({ ...acc, [id]: (acc[id] ?? 0) + 1 }), {});
    if (Object.values(wins).some((count) => count >= 4)) flags.add("dominantForce");
    if (champion && !winners.includes(champion)) flags.add("consistency");
    if (finals.slice(-3).every((final) => final.pickem)) flags.add("strongFinish");
    if (!finals[0].pickem && !finals[1].pickem && finals[finals.length - 1].pickem) flags.add("turnaround");
};

const applySeasonStats = (next, record, event, flags) => {
    const tag = seasonTagOf(record);
    if (!tag) return null;
    const number = Number(tag.number);
    const previous = next.seasonRun?.number === number ? next.seasonRun : null;
    const run = previous ? { ...previous, finals: [...previous.finals], values: { ...previous.values } } : freshSeasonRun(number);
    run.records += 1;
    if (record.pickemWon) run.pickemWon += 1;
    else run.pickemLost += 1;
    run.points += record.achievedPickemPoints ?? 0;
    recordPlacingAwards(record).forEach(({ teamId, key }) => {
        const value = placingValue(key);
        if (value) run.values[teamId] = (run.values[teamId] ?? 0) + value;
    });
    const stageEvent = [PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID].includes(familyOfRecord(record));
    const final = isFinalRecord(record);
    const complete = final && familyOfRecord(record) === OFFICIAL_SEASON_TYPE;
    const opener = final && !complete && Number(tag.slot) === 1;
    if (final && !stageEvent) {
        const winner = winnerOf(record);
        run.finals.push({ type: familyOfRecord(record), pickem: !!record.pickemWon, champion: !!championPickOf(record, event), winner: winner?.id != null ? String(winner.id) : null });
        next.seasonEvents = (next.seasonEvents ?? 0) + 1;
        next.seasonPickemStreak = record.pickemWon ? (next.seasonPickemStreak ?? 0) + 1 : 0;
        next.bestSeasonPickemStreak = Math.max(next.bestSeasonPickemStreak ?? 0, next.seasonPickemStreak);
        if (opener) {
            next.seasonOpeners = (next.seasonOpeners ?? 0) + 1;
            if (record.pickemWon) flags.add("openingNight");
        }
    }
    if (complete) {
        const winner = winnerOf(record);
        finishSeasonStats(next, run, winner?.id != null ? String(winner.id) : null, !!championPickOf(record, event), flags);
        next.seasonRun = null;
    } else {
        next.seasonRun = run;
    }
    return { final, opener, complete, streak: final ? next.seasonPickemStreak : 0 };
};

const withSeasonTags = (records) => {
    if (!records.some((record) => !record.season && !record.exhibition && familyOfRecord(record))) return records;
    const { past, current } = deriveSeasons(records);
    const tags = new Map();
    [...past, current].forEach((season) => season.runs.forEach((run, index) => run.recordIds.forEach((id) => tags.set(id, { number: season.number, slot: index + 1 }))));
    return records.map((record) => (record.season || record.exhibition || !tags.has(record.id) ? record : { ...record, season: tags.get(record.id) }));
};

const eventGains = (record, event, stats, perks) => {
    const tier = recordTier(record);
    const tierLabel = TOURNAMENT_TIERS[tier]?.label ?? tier;
    const name = recordName(record);
    const gains = [makeGain("finish", `Tournament finished (${tierLabel})`, XP.finish[tier], name)];
    const needed = record.neededPickemPoints ?? 0;
    const achieved = record.achievedPickemPoints ?? 0;
    if (record.pickemWon) {
        gains.push(makeGain("pickemWon", "Pick'em challenge won", XP.pickemWon[tier], `${achieved} out of ${needed} needed Pick'em points`));
        const margin = Math.min(XP.marginMax, Math.max(0, achieved - needed) * XP.marginPerPoint);
        if (margin > 0) gains.push(makeGain("margin", `Pick'em margin (+${achieved - needed})`, margin, name));
        const streak = (stats.pickemStreak ?? 0) + 1;
        if (streak >= 2) gains.push(makeGain("pickemStreak", `Pick'em win streak (${streak} in a row)`, XP.pickemStreak * Math.min(streak, XP.pickemStreakMax), name));
    }
    if (championPickOf(record, event) ?? event?.lastCorrect) {
        const chance = Number.isFinite(event.lastChance) ? event.lastChance : null;
        gains.push(makeGain("champion", chance != null && chance < 0.5 ? `Champion guessed (${Math.round(chance * 100)}%)` : "Champion guessed", championXp(chance), name));
    }
    const perfect = Object.entries(event?.rounds || {}).filter(([, r]) => r.total >= PERFECT_ROUND_MIN && r.correct === r.total);
    perfect.forEach(([key, r]) => gains.push(makeGain("perfectRound", `Perfect round (${key.split("|").pop()}, ${r.total} matches)`, perfectRoundXp(r.total), name)));
    const flawless = (event?.series ?? 0) >= FLAWLESS_MIN && event.correctCount === event.series;
    if (flawless) gains.push(makeGain("flawless", `Flawless Pick'em (${event.series}/${event.series})`, flawlessXp(event.series), name));
    const sharp = perks?.sharpEye ? sharpEyeXp(event?.correctCount ?? 0, event?.series ?? 0) : 0;
    if (sharp > 0) gains.push(makeGain("sharpEye", `Sharp eye (${event.correctCount}/${event.series} correct)`, sharp, name));
    const kind = eventKindOf(record);
    if (!(stats.eventKinds || []).includes(kind)) gains.push(makeGain("firstTime", "First time", XP.firstTime, name));
    if (isAnniversaryNumber(record.number)) gains.push(makeGain("anniversary", `Anniversary tournament (#${record.number})`, XP.anniversary, name));
    return { gains, perfect: perfect.length, flawless };
};

const applyRecordStats = (stats, record, event) => {
    const next = { ...stats, tierCounts: { ...(stats.tierCounts || {}) }, kindCounts: { ...(stats.kindCounts || {}) } };
    const flags = new Set();
    const tier = recordTier(record);
    next.eventsFinished += 1;
    next.tierCounts[tier] = (next.tierCounts[tier] ?? 0) + 1;
    if (record.pickemWon) {
        next.pickemWon += 1;
        next.pickemStreak = (next.pickemStreak ?? 0) + 1;
        next.bestPickemStreak = Math.max(next.bestPickemStreak ?? 0, next.pickemStreak);
    } else {
        next.pickemStreak = 0;
    }
    const championPick = championPickOf(record, event);
    if (championPick) {
        next.championsGuessed += 1;
        next.logos = withLogo(next.logos, record);
        next.championStreak = (next.championStreak ?? 0) + 1;
        if (next.championStreak >= 3) flags.add("hatTrick");
        if (next.championStreak >= 6) flags.add("propheticRun");
    } else if (championPick === false) {
        next.championStreak = 0;
    }
    if (event?.neededCut) next.neededCuts += 1;
    next.maxNumber = Math.max(next.maxNumber, Number(record.number) || 0);
    const kind = eventKindOf(record);
    if (!next.eventKinds.includes(kind)) next.eventKinds = [...next.eventKinds, kind];
    const eventKey = record?.event ?? "official";
    next.eventCounts = { ...(next.eventCounts || {}), [eventKey]: (next.eventCounts?.[eventKey] ?? 0) + 1 };
    const circuit = circuitOf(record);
    if (circuit) next.kindCounts[circuit] = (next.kindCounts[circuit] ?? 0) + 1;
    const mainKind = mainKindOf(record);
    if (mainKind) {
        const before = next.mainFinished;
        next.mainFinished += 1;
        if (!next.mainTypes.includes(mainKind)) next.mainTypes = [...next.mainTypes, mainKind];
        const winner = winnerOf(record);
        if (winner) {
            const id = String(winner.id);
            if (!next.champions.includes(id)) {
                if (before >= 5) flags.add("newBlood");
                next.champions = [...next.champions, id];
            }
            next.mainWinners = [...next.mainWinners, id].slice(-5);
            const last = next.mainWinners;
            const last3 = last.slice(-3);
            if (last.length >= 2 && last[last.length - 1] === last[last.length - 2]) flags.add("backToBack");
            if (last3.length === 3 && last3.every((w) => w === last3[0])) flags.add("dynasty");
            if (last.length === 5 && new Set(last).size === 5) flags.add("openEra");
            if (last.length === 5 && last.every((w) => w === last[0])) flags.add("dynastySupreme");
        }
    }
    if (record.event === "pgxGm" && record.city && !next.pgxCities.includes(record.city)) next.pgxCities = [...next.pgxCities, record.city];
    const season = applySeasonStats(next, record, event, flags);
    return { stats: next, flags, season };
};

export const applyEventFinish = (input, record) => {
    let state = withEvent(input);
    const event = state.event;
    const finishPerks = perksOf(state);
    const { gains, perfect, flawless } = eventGains(record, event, state.stats, finishPerks);
    const { stats, flags, season } = applyRecordStats(state.stats, record, event);
    storyFlags(record).forEach((f) => flags.add(f));
    const needed = record.neededPickemPoints ?? 0;
    const achieved = record.achievedPickemPoints ?? 0;
    if (record.pickemWon && achieved - needed === 1) flags.add("byAHair");
    if (record.pickemWon && achieved === needed) flags.add("photoFinish");
    if (!record.pickemWon && needed - achieved === 1) flags.add("soClose");
    if (record.pickemWon && needed > 0 && achieved >= needed * 1.5) flags.add("crushingIt");
    if (event.series > 0 && !event.simulated) flags.add("handsOn");
    if (perfect) flags.add("perfectRound");
    if (flawless && event.series >= 8) flags.add("clairvoyant");
    if (isAnniversaryNumber(record.number)) flags.add("partyTime");
    if (event.series >= 60) flags.add("longHaul");
    if (record.pickemWon && needed > 0 && achieved >= needed * 2) flags.add("untouchable");
    if ((event.correctCount ?? 0) >= 40) flags.add("sharpEye");
    if ((event.upsets ?? 0) >= 3) flags.add("upsetNight");

    const sixSeven = record.pickemSixSeven ? [makeGain("sixSeven", "6 7", SIX_SEVEN_XP, `${achieved - SIX_SEVEN_POINTS} + ${SIX_SEVEN_POINTS} Pick'em points`)] : [];
    const allGains = [...withBoost(withMomentum(withShareGains(gains, finishPerks, recordName(record)), finishPerks, recordName(record)), state, recordName(record)), ...sixSeven];
    const levelBefore = levelInfo(state.xp).level;
    const xpBefore = state.xp;
    const finishDay = dayKey(Date.parse(record.finishedAt ?? "") || Date.now());
    state = pushGains({ ...state, stats: { ...stats, perfectRounds: stats.perfectRounds + perfect, boostXp: (stats.boostXp ?? 0) + boostXpOf(allGains) } }, allGains);
    const evaluated = finishWithTasks(evaluateAchievements(state, flags), levelBefore, allGains, {
        kind: "event",
        tier: recordTier(record),
        pickemWon: !!record.pickemWon,
        champion: !!championPickOf(record, event),
        perfect,
        flawless: !!flawless && (event?.series ?? 0) >= 8,
        margin: achieved - needed,
        eventPoints: achieved,
        eventSeries: event?.series ?? 0,
        eventCorrect: event?.correctCount ?? 0,
        seasonFinal: !!season?.final,
        seasonOpener: !!season?.opener,
        seasonComplete: !!season?.complete,
        seasonStreak: season?.streak ?? 0,
    });
    const prized = withLogoPrize(evaluated.state);
    state = { ...prized.state, stats: { ...prized.state.stats, dayLog: addDayLog(prized.state.stats, finishDay, { x: prized.state.xp - xpBefore, e: recordName(record) }) } };
    const summary = {
        id: record.id ?? `${Date.now()}`,
        name: recordName(record),
        tier: recordTier(record),
        startXp: event.startXp,
        endXp: state.xp,
        gains: state.event.gains,
        finishedAt: record.finishedAt ?? new Date().toISOString(),
        perks: { neededCut: event.neededCut ?? null, uses: event.perkUses ?? [], insuranceUsed: event.insuranceUsed ?? 0 },
        logo: Object.keys(stats.logos).length > Object.keys(input.stats.logos ?? {}).length ? { team: String(winnerOf(record).id), count: Object.keys(stats.logos).length } : null,
    };
    return {
        state: { ...state, event: null, activePick: null, pendingSummary: summary.id, lastSummary: summary },
        gains: [...allGains, ...evaluated.gains, ...prized.gains],
        unlocked: [...evaluated.unlocked, ...prized.unlocked],
        summary,
    };
};

const isMatchLike = (value) =>
    value && typeof value === "object" && !Array.isArray(value) && "pickTeamId" in value && "winnerTeamId" in value && "slotA" in value;

const collectMatchGroups = (root) => {
    const groups = [];
    const seen = new Set();
    const visit = (node, depth) => {
        if (!node || typeof node !== "object" || depth > 9) return;
        if (Array.isArray(node)) {
            const matches = node.filter(isMatchLike);
            if (matches.length) {
                const fresh = matches.filter((m) => {
                    const key = `${m.id}|${m.stage ?? ""}|${m.slotA?.id ?? ""}|${m.slotB?.id ?? ""}`;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                if (fresh.length) groups.push(fresh);
            }
            node.forEach((child) => {
                if (!isMatchLike(child)) visit(child, depth + 1);
            });
            return;
        }
        if (isMatchLike(node)) return;
        Object.entries(node).forEach(([key, child]) => {
            if (key === "slotA" || key === "slotB" || key === "teams" || key === "setHistory" || key === "statsMeta" || key === "ratingMeta") return;
            visit(child, depth + 1);
        });
    };
    visit(root, 0);
    return groups;
};

const historySets = (match) =>
    (match.setHistory || []).map((entry) => {
        const tied = entry.wins === entry.losses && !entry.tie;
        const pens = !!entry.extendedRounds?.penalties;
        return { left: entry.wins ?? 0, right: entry.losses ?? 0, pens, er: tied && !pens ? true : pens, winner: entry.won ? "left" : "right" };
    });

const oldestFirst = (records) => [...(records || [])].sort((a, b) => (Date.parse(a.finishedAt ?? "") || 0) - (Date.parse(b.finishedAt ?? "") || 0));

const historyPickOf = (record) => {
    const event = { finalCorrect: null, lastCorrect: null };
    collectMatchGroups(record).flat().forEach((m) => {
        if (!m.played || !m.pickTeamId) return;
        event.lastCorrect = m.winnerTeamId === m.pickTeamId && !m.isTie;
        if (progressStageOf({ type: record.event, stage: m.stage }) === "gf") event.finalCorrect = event.lastCorrect;
    });
    return championPickOf(record, event);
};

export const logosOfHistory = (records) => oldestFirst(records).reduce((logos, record) => (winnerOf(record) && historyPickOf(record) ? withLogo(logos, record) : logos), {});

export const computeCatchUp = (records) => {
    const sorted = withSeasonTags(oldestFirst(records));
    let state = emptyProgress();
    const rows = [];
    const unlockedAll = [];
    for (const record of sorted) {
        const startXp = state.xp;
        const at = Date.parse(record.finishedAt ?? "") || Date.now();
        state = migrateTree({ ...state, tree: null, event: newEvent(state.xp), activePick: null });
        if (record.neededPerk) state.event.neededCut = record.neededPerk;
        let lastCorrect = null;
        collectMatchGroups(record).forEach((group, groupIndex) => {
            const knockout = group.every((m) => m.net == null && m.stage != null && !isOpenFormatStage(m.stage)) && !record.league?.matchdays;
            for (const m of group) {
                if (!m.played || !m.pickTeamId) continue;
                const pickedIsA = m.slotA?.id === m.pickTeamId;
                const pickedSets = pickedIsA ? (m.scoreLeft ?? 0) : (m.scoreRight ?? 0);
                const otherSets = pickedIsA ? (m.scoreRight ?? 0) : (m.scoreLeft ?? 0);
                const bestOf = Math.max(1, Math.max(pickedSets, otherSets) * 2 - 1);
                const stage = progressStageOf({ type: record.event, stage: m.stage });
                const roundKey = knockout ? `${groupIndex}|${m.stage ?? "round"}` : null;
                state = { ...state, activePick: { ...(m.perks || {}), chance: null, bestOf, stage, knockout, roundKey } };
                const result = applySeries(state, { pickedSets, otherSets, tie: !!m.isTie, bestOf, sets: historySets(m), at, detail: "" });
                state = result.state;
                unlockedAll.push(...result.unlocked);
                if (stage === "gf") lastCorrect = m.winnerTeamId === m.pickTeamId && !m.isTie;
            }
        });
        if (lastCorrect != null) state = { ...state, event: { ...state.event, lastCorrect } };
        const finished = applyEventFinish({ ...state, event: { ...state.event, simulated: true } }, record);
        state = { ...finished.state, pendingSummary: null, lastSummary: null };
        unlockedAll.push(...finished.unlocked);
        rows.push({ id: record.id, name: recordName(record), xp: state.xp - startXp, finishedAt: record.finishedAt });
    }
    return {
        state: { ...state, stats: { ...state.stats, streak: 0, coldStreak: 0, pickemStreak: state.stats.pickemStreak }, catchUpDone: true, v: PROGRESS_VERSION },
        summary: { rows, xp: state.xp, unlocked: unlockedAll, records: sorted.length },
    };
};

const NO_HISTORY_FLAGS = new Set(["busyDay", "dayOff"]);

const payLogoPrize = (input) => {
    const startXp = input.xp;
    const { state, gains } = withLogoPrize({ ...input, event: null });
    const event = input.event ? { ...input.event, startXp: (input.event.startXp ?? startXp) + state.xp - startXp } : input.event;
    return { state: { ...state, event }, gains, startXp, endXp: state.xp };
};

export const computeBackfill = (current, records) => {
    const fromVersion = current.v ?? 1;
    if (fromVersion === 9) return payLogoPrize({ ...current, stats: { ...current.stats, logos: logosOfHistory(records) }, v: PROGRESS_VERSION });
    const history = computeCatchUp(records).state;
    const stats = { ...current.stats };
    const keys = [
        ...(fromVersion < 2 ? BACKFILL_STAT_KEYS : []),
        ...Object.entries(BACKFILL_STAT_KEYS_BY_VERSION).filter(([version]) => Number(version) > fromVersion).flatMap(([, list]) => list),
    ];
    keys.forEach((key) => {
        stats[key] = history.stats[key];
    });
    if (fromVersion < 8) {
        const historyLog = Object.fromEntries(Object.entries(history.stats.dayLog || {}).filter(([, entry]) => entry.s > 0).map(([key, entry]) => [key, { s: entry.s, c: entry.c ?? 0, p: entry.p ?? 0, ...(entry.e ? { e: entry.e } : {}) }]));
        const log = { ...historyLog, ...(current.stats.dayLog || {}) };
        if (current.stats.lastDay && !log[current.stats.lastDay]) log[current.stats.lastDay] = { s: 1 };
        const rebuilt = rebuildDailyStreaks(log);
        stats.dayLog = log;
        stats.dailyStreak = rebuilt.current;
        stats.bestDailyStreak = Math.max(rebuilt.best, current.stats.bestDailyStreak ?? 0);
    }
    const event = current.event;
    let state = { ...current, stats, event: null, v: PROGRESS_VERSION };
    const startXp = state.xp;
    const achievements = { ...state.achievements };
    const gains = [];
    const at = new Date().toISOString();
    ACHIEVEMENTS.forEach((a) => {
        if (!a.since || a.since <= fromVersion || isTiered(a) || achievements[a.id]?.tier || NO_HISTORY_FLAGS.has(a.id)) return;
        if (!history.achievements[a.id]?.tier) return;
        achievements[a.id] = { tier: 1, at, seen: false };
        gains.push(unlockGain(a, 0));
    });
    state = pushGains({ ...state, achievements }, gains);
    const evaluated = evaluateAchievements(state, new Set());
    const prized = withLogoPrize(evaluated.state);
    state = prized.state;
    const allGains = [...gains, ...evaluated.gains, ...prized.gains];
    const gained = state.xp - startXp;
    state = { ...state, event: event ? { ...event, startXp: (event.startXp ?? startXp) + gained } : null };
    return { state, gains: allGains, startXp, endXp: state.xp };
};

const DERIVED_STATS = new Set(["level", "xpTotal", "achievementSteps"]);

const resetStat = (stats, key) => {
    if (!key || DERIVED_STATS.has(key)) return stats;
    if (key.startsWith("tier:")) return { ...stats, tierCounts: { ...(stats.tierCounts || {}), [key.slice(5)]: 0 } };
    if (key.startsWith("kind:")) return { ...stats, kindCounts: { ...(stats.kindCounts || {}), [key.slice(5)]: 0 } };
    if (key === "pgxCityCount") return { ...stats, pgxCities: [] };
    if (key === "mainTypeCount") return { ...stats, mainTypes: [] };
    if (key === "championCount") return { ...stats, champions: [] };
    return { ...stats, [key]: 0 };
};

export const achievementEarnedXp = (a, record) => {
    const tier = record?.tier ?? 0;
    if (!tier) return 0;
    if (!isTiered(a)) return achievementXp(a);
    let sum = 0;
    for (let t = 0; t < tier; t++) sum += achievementXp(a, t);
    return sum;
};

export const resetAchievements = (input, ids) => {
    const achievements = { ...input.achievements };
    let stats = { ...input.stats };
    let gstats = { ...emptyGStats(), ...(input.gstats || {}) };
    let removed = 0;
    ACHIEVEMENTS.filter((a) => ids.includes(a.id)).forEach((a) => {
        removed += achievementEarnedXp(a, achievements[a.id]);
        delete achievements[a.id];
        if (isTiered(a) && a.stat.startsWith("g:")) gstats = resetGStat(gstats, a.stat.slice(2));
        else if (isTiered(a)) stats = resetStat(stats, a.stat);
    });
    const { pantheon, lost } = keepPantheon(input, achievements);
    removed += lost;
    const xp = Math.max(0, input.xp - removed);
    const event = input.event ? { ...input.event, startXp: Math.max(0, (input.event.startXp ?? input.xp) - removed) } : input.event;
    return { state: { ...input, xp, stats, gstats, achievements, event, pantheon, pantheonPaid: lost ? false : input.pantheonPaid }, removed };
};

const setStatFloor = (stats, key, value) => {
    if (!key || DERIVED_STATS.has(key)) return stats;
    if (key.startsWith("tier:")) return { ...stats, tierCounts: { ...(stats.tierCounts || {}), [key.slice(5)]: value } };
    if (key.startsWith("kind:")) return { ...stats, kindCounts: { ...(stats.kindCounts || {}), [key.slice(5)]: value } };
    if (key === "pgxCityCount") return { ...stats, pgxCities: (stats.pgxCities || []).slice(0, value) };
    if (key === "championCount") return { ...stats, champions: (stats.champions || []).slice(0, value) };
    return { ...stats, [key]: value };
};

export const lowerAchievementTier = (input, id, toTier) => {
    const a = ACHIEVEMENTS.find((item) => item.id === id);
    const record = input.achievements[id];
    if (!a || !isTiered(a) || !record || toTier < 1 || toTier >= record.tier) return { state: input, removed: 0 };
    let removed = 0;
    for (let t = toTier; t < record.tier; t++) removed += achievementXp(a, t);
    const achievements = { ...input.achievements, [id]: { ...record, tier: toTier, seen: true } };
    const gambling = a.stat.startsWith("g:");
    const stats = gambling ? input.stats : setStatFloor({ ...input.stats }, a.stat, a.tiers[toTier - 1]);
    const gstats = gambling ? floorGStat({ ...emptyGStats(), ...(input.gstats || {}) }, a.stat.slice(2), a.tiers[toTier - 1]) : input.gstats;
    const { pantheon, lost } = keepPantheon(input, achievements);
    removed += lost;
    const xp = Math.max(0, input.xp - removed);
    const event = input.event ? { ...input.event, startXp: Math.max(0, (input.event.startXp ?? input.xp) - removed) } : input.event;
    return { state: { ...input, xp, stats, gstats, achievements, event, pantheon, pantheonPaid: lost ? false : input.pantheonPaid }, removed };
};

export const recheckAchievements = (input) => {
    const startXp = input.xp;
    const checked = evaluateAchievements({ ...input, event: null }, new Set());
    const prized = withLogoPrize(checked.state);
    const evaluated = { state: prized.state, gains: [...checked.gains, ...prized.gains] };
    const gained = evaluated.state.xp - startXp;
    const event = input.event ? { ...input.event, startXp: (input.event.startXp ?? startXp) + gained } : input.event;
    return { state: { ...evaluated.state, event }, gains: evaluated.gains, startXp, endXp: evaluated.state.xp };
};
