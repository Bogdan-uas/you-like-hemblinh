import { useSyncExternalStore } from "react";

const CARE_LS_KEY = "specialMode_trophyCare_v1";
const DAY_MS = 86400000;
const MINUTE_MS = 60000;
const FIRST_VISIT_DAYS = 28;
const DUST_DAYS = 4;
const WEB_DAYS = [8, 14, 21];

const EMPTY = {};
const listeners = new Set();
let store = null;

const read = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(CARE_LS_KEY));
        if (saved && Number.isFinite(saved.start)) return { start: saved.start, night: !!saved.night, teams: saved.teams ?? {} };
    } catch {
        return null;
    }
    return null;
};

const write = (next) => {
    store = next;
    try {
        localStorage.setItem(CARE_LS_KEY, JSON.stringify(next));
    } catch {
        store = next;
    }
    listeners.forEach((listener) => listener());
};

const current = () => {
    if (!store || localStorage.getItem(CARE_LS_KEY) == null) {
        store = read() ?? { start: Math.floor(Date.now() / MINUTE_MS), night: false, teams: {} };
        try {
            localStorage.setItem(CARE_LS_KEY, JSON.stringify(store));
        } catch {
            return store;
        }
    }
    return store;
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const snapshot = () => store ?? current();

export const useTrophyCare = (teamId) => {
    const { start, night, teams } = useSyncExternalStore(subscribe, snapshot);
    return { start, night, cared: teams[teamId] ?? EMPTY };
};

export const refreshTrophyCare = () => {
    store = null;
    current();
};

export const hashOf = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    h ^= h >>> 15;
    h = Math.imul(h, 2246822519);
    return (h ^ (h >>> 13)) >>> 0;
};

export const careIdOf = (item) => (item.record?.id != null ? `${item.key}:${item.record.id}` : item.id);

export const neglectOf = (item, { start, cared }, now) => {
    const hash = hashOf(careIdOf(item));
    const born = Math.max(item.time || 0, start * MINUTE_MS - ((hash % 1000) / 1000) ** 3 * FIRST_VISIT_DAYS * DAY_MS);
    const [seen, polished] = (cared[careIdOf(item)] ?? []).map((minutes) => minutes * MINUTE_MS);
    const patience = 0.8 + (((hash >>> 10) % 100) / 100) * 0.4;
    const daysFrom = (time) => (now - time) / DAY_MS / patience;
    const alone = daysFrom(seen || born);
    return {
        dusty: daysFrom(polished || born) >= DUST_DAYS,
        web: WEB_DAYS.filter((days) => alone >= days).length,
    };
};

export const careFor = (teamId, items, { polish = false } = {}) => {
    const { teams, ...rest } = current();
    const now = Math.floor(Date.now() / MINUTE_MS);
    const cared = { ...teams[teamId] };
    items.forEach((item) => {
        const id = careIdOf(item);
        cared[id] = [now, polish ? now : cared[id]?.[1] || 0];
    });
    write({ ...rest, teams: { ...teams, [teamId]: cared } });
};

export const setRoomNight = (night) => write({ ...current(), night });
