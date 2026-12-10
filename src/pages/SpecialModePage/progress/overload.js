import { useSyncExternalStore } from "react";
import { OVERLOAD_ALL_STATS, PROGRESS_LS_KEY, levelInfo } from "./progressConfig.js";
import { normalizeProgress } from "./progressEngine.js";
import { perksOf } from "./skillTree.js";
import { DEFAULT_TEAM_STAT_VALUES, STAT_KEYS } from "../logic/teamStats.js";

export const OVERLOAD_LS_KEY = "specialMode_overload_v1";

const STAT_BASE_MAX = 100;

const EMPTY = { teams: [], stats: [], seen: { teams: 0, stats: 0 } };

const readJson = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
        return null;
    }
};

const normalize = (raw) => {
    const teams = Array.isArray(raw?.teams) ? [...new Set(raw.teams.map(String))] : [];
    const stats = Array.isArray(raw?.stats) ? [...new Set(raw.stats.filter((key) => STAT_KEYS.includes(key)))] : [];
    const seenTeams = Math.max(0, Math.floor(Number(raw?.seen?.teams) || 0));
    const seenStats = Math.max(0, Math.floor(Number(raw?.seen?.stats) || 0));
    return { teams, stats, seen: { teams: seenTeams, stats: seenStats } };
};

const initialState = () => {
    const state = normalizeProgress(readJson(PROGRESS_LS_KEY));
    return { perks: perksOf(state), level: levelInfo(state.xp).level };
};

export const overloadAllowanceFor = (perks) => {
    return {
        teams: perks.overloadTeams || 0,
        stats: Math.min(OVERLOAD_ALL_STATS, perks.overloadStats || 0),
        pct: perks.overloadPct || 0,
        allStats: (perks.overloadStats || 0) >= OVERLOAD_ALL_STATS,
    };
};

const initial = initialState();
let perks = initial.perks;
let level = initial.level;
let picks = normalize(readJson(OVERLOAD_LS_KEY) ?? EMPTY);
let ui = { open: false, reason: null };
let snapshot = null;
let capsById = {};
const listeners = new Set();

const save = () => {
    try {
        localStorage.setItem(OVERLOAD_LS_KEY, JSON.stringify(picks));
    } catch {
        return;
    }
};

const effectiveOf = () => {
    const allowance = overloadAllowanceFor(perks);
    const teams = picks.teams.slice(0, allowance.teams);
    const stats = allowance.allStats ? [...STAT_KEYS] : picks.stats.slice(0, allowance.stats);
    return { allowance, teams, stats };
};

const rebuild = () => {
    const effective = effectiveOf();
    const { allowance, teams, stats } = effective;
    const needsChoice = allowance.teams > picks.seen.teams || allowance.stats > picks.seen.stats;
    capsById = {};
    if (allowance.pct > 0 && stats.length) {
        const set = Object.fromEntries(stats.map((key) => [key, STAT_BASE_MAX + allowance.pct]));
        teams.forEach((id) => {
            capsById[id] = set;
        });
    }
    snapshot = { level, picks, ui, ...effective, needsChoice };
};

let notifyQueued = false;

const notify = () => {
    notifyQueued = false;
    listeners.forEach((listener) => listener());
};

const publish = () => {
    rebuild();
    if (notifyQueued) return;
    notifyQueued = true;
    queueMicrotask(notify);
};

const clampSeen = () => {
    const allowance = overloadAllowanceFor(perks);
    const seen = {
        teams: Math.min(picks.seen.teams, allowance.teams),
        stats: Math.min(picks.seen.stats, allowance.stats),
    };
    if (seen.teams === picks.seen.teams && seen.stats === picks.seen.stats) return;
    picks = { ...picks, seen };
    save();
};

clampSeen();
rebuild();

export const subscribeOverload = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const getOverload = () => snapshot;

export const useOverload = () => useSyncExternalStore(subscribeOverload, getOverload);

export const overloadCapsOf = (teamId) => (teamId == null ? null : capsById[String(teamId)] ?? null);

export const overloadCapOf = (teamId, key, base = STAT_BASE_MAX) => overloadCapsOf(teamId)?.[key] ?? base;

export const capFromInfo = (info, key, base = STAT_BASE_MAX) => (info?.pct > 0 && info.stats?.includes(key) ? base + info.pct : base);

export const capStatsToLimits = (stats, caps) => {
    if (!stats) return stats;
    const out = { ...stats };
    STAT_KEYS.forEach((key) => {
        const limit = caps?.[key] ?? STAT_BASE_MAX;
        if (Number.isFinite(out[key]) && out[key] > limit) out[key] = limit;
    });
    return out;
};

export const overloadInfoOf = (state, teamId) =>
    teamId != null && state?.allowance?.pct > 0 && state.stats.length && state.teams.includes(String(teamId))
        ? { pct: state.allowance.pct, stats: state.stats }
        : null;

export const seedWithLimits = (teamStats, leftId, rightId) => {
    const caps = { left: overloadCapsOf(leftId), right: overloadCapsOf(rightId) };
    return {
        caps,
        left: capStatsToLimits({ ...DEFAULT_TEAM_STAT_VALUES, ...(teamStats?.[leftId] ?? {}), momentum: 0 }, caps.left),
        right: capStatsToLimits({ ...DEFAULT_TEAM_STAT_VALUES, ...(teamStats?.[rightId] ?? {}), momentum: 0 }, caps.right),
    };
};

export const overloadMetaOf = (matchCtx, leftId, rightId) => {
    const out = {};
    [[leftId, matchCtx?.overload?.left], [rightId, matchCtx?.overload?.right]].forEach(([id, set]) => {
        const keys = Object.keys(set ?? {});
        if (id == null || !keys.length) return;
        out[id] = { pct: Math.round(set[keys[0]] - STAT_BASE_MAX), stats: keys };
    });
    return Object.keys(out).length ? out : null;
};

const allowanceKey = (value) => {
    const allowance = overloadAllowanceFor(value);
    return `${allowance.teams}|${allowance.stats}|${allowance.pct}`;
};

export const setOverloadPerks = (nextPerks, nextLevel = level) => {
    if (!nextPerks) return;
    const changed = allowanceKey(nextPerks) !== allowanceKey(perks) || nextLevel !== level;
    perks = nextPerks;
    level = nextLevel;
    if (!changed) return;
    clampSeen();
    const allowance = overloadAllowanceFor(perks);
    if (ui.open && !allowance.teams && !allowance.stats) ui = { open: false, reason: null };
    publish();
};

export const saveOverloadPicks = ({ teams, stats }) => {
    const allowance = overloadAllowanceFor(perks);
    const keptTeams = [...new Set((teams ?? []).map(String))].slice(0, allowance.teams);
    const keptStats = allowance.allStats
        ? picks.stats
        : [...new Set((stats ?? []).filter((key) => STAT_KEYS.includes(key)))].slice(0, allowance.stats);
    picks = { teams: keptTeams, stats: keptStats, seen: { teams: allowance.teams, stats: allowance.stats } };
    save();
    ui = { open: false, reason: null };
    publish();
};

export const markOverloadSeen = () => {
    const allowance = overloadAllowanceFor(perks);
    picks = { ...picks, seen: { teams: allowance.teams, stats: allowance.stats } };
    save();
    ui = { open: false, reason: null };
    publish();
};

export const openOverloadScreen = (reason = "manual") => {
    const allowance = overloadAllowanceFor(perks);
    if (!allowance.teams && !allowance.stats) return;
    ui = { open: true, reason };
    publish();
};

export const closeOverloadScreen = () => {
    ui = { open: false, reason: null };
    publish();
};

export const resetOverload = () => {
    picks = normalize(EMPTY);
    save();
    publish();
};
