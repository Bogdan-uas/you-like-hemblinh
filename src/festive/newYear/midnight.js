import { useSyncExternalStore } from "react";
import { festiveToday, readFestiveSettings } from "../today.js";
import { FESTIVE_SETTINGS_EVENT, notifyFestiveSettings } from "../festiveState.js";

const SEEN_KEY = "new_year_seen";
const SOON_MS = 5 * 60000;
const LEAD_MS = 10400;
const JUST_NOW_MS = 60000;
const RECHECK_MS = 10 * 60000;
const LATE_LEAD = 1;
const SETTLE_MS = 1300;
const BEAT_MS = 10000;
const SLEPT_MS = 60000;
const AWAKE_EVENTS = ["pointermove", "pointerdown", "keydown"];
const QUIET_PAGES = /^\/(admin|reset-password)/;

const IDLE = { phase: "idle" };

const midnightAfter = (now) => new Date(now.getFullYear() + 1, 0, 1).getTime();

const seenYear = () => {
    try {
        return Number(localStorage.getItem(SEEN_KEY)) || 0;
    } catch {
        return 0;
    }
};

const markSeen = (year) => {
    try {
        localStorage.setItem(SEEN_KEY, String(year));
    } catch {
        return;
    }
};

const isWelcome = () => readFestiveSettings().look && !QUIET_PAGES.test(window.location.pathname);

const isDue = (now) => now.getMonth() === 0 && now.getDate() === 1 && seenYear() < now.getFullYear();

let state = IDLE;
let timer = null;
const listeners = new Set();

const set = (next) => {
    if (next.phase === state.phase && next.year === state.year) return;
    state = next;
    listeners.forEach((listener) => listener());
};

const showNow = (year, lead, late = false) => set({ phase: "show", year, lead, late, from: performance.now() });

const check = (fresh = false) => {
    clearTimeout(timer);
    if (state.phase === "show") return;
    if (document.hidden || !isWelcome()) {
        set(IDLE);
        timer = document.hidden ? null : setTimeout(check, RECHECK_MS);
        return;
    }
    const now = festiveToday();
    if (isDue(now)) {
        const isRecent = now.getTime() - new Date(now.getFullYear(), 0, 1).getTime() < JUST_NOW_MS;
        if (fresh === true || state.phase === "wait" || isRecent) {
            showNow(now.getFullYear(), LATE_LEAD, true);
            return;
        }
    }
    const left = midnightAfter(now) - now.getTime();
    if (left <= LEAD_MS) {
        showNow(now.getFullYear() + 1, left / 1000);
        return;
    }
    const isSoon = left <= SOON_MS;
    set(isSoon ? { phase: "soon", year: now.getFullYear() + 1 } : IDLE);
    timer = setTimeout(check, Math.min(RECHECK_MS, left - (isSoon ? LEAD_MS : SOON_MS)));
};

export const secondsLeft = () => {
    const now = festiveToday();
    return Math.max(0, Math.ceil((midnightAfter(now) - now.getTime()) / 1000));
};

export const reachMidnight = () => {
    if (state.phase !== "show") return;
    markSeen(state.year);
    notifyFestiveSettings();
};

export const endNight = () => {
    if (state.phase !== "show") return;
    set(IDLE);
    check();
};

const onVisibility = () => {
    if (!document.hidden) {
        check(true);
        return;
    }
    if (state.phase === "show" && seenYear() < state.year) set(IDLE);
    check();
};

const onAwake = () => {
    AWAKE_EVENTS.forEach((name) => window.removeEventListener(name, onAwake, true));
    if (!document.hidden) check(true);
};

const watchSleep = () => {
    let last = Date.now();
    setInterval(() => {
        const now = Date.now();
        if (now - last > SLEPT_MS && !document.hidden) AWAKE_EVENTS.forEach((name) => window.addEventListener(name, onAwake, true));
        last = now;
    }, BEAT_MS);
};

if (typeof window !== "undefined") {
    watchSleep();
    if (!document.hidden && isWelcome() && isDue(festiveToday())) {
        state = { phase: "wait" };
        timer = setTimeout(check, SETTLE_MS);
    } else check(true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(FESTIVE_SETTINGS_EVENT, () => state.phase !== "show" && state.phase !== "wait" && check());
}

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useNewYear = () => useSyncExternalStore(subscribe, () => state);

export const useNewYearShowing = () => useSyncExternalStore(subscribe, () => state.phase === "show" || state.phase === "wait");
