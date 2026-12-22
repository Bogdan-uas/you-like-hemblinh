import { useSyncExternalStore } from "react";
import { festiveOf } from "./calendar.js";

const SETTINGS_KEY = "specialMode_settings_v1";
const DATE_KEY = "festive_date";
export const FESTIVE_SETTINGS_EVENT = "festive-settings";

const readSettings = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null") ?? {};
        return { look: saved.festiveLook !== false, events: saved.festiveEvents !== false };
    } catch {
        return { look: true, events: true };
    }
};

const today = () => {
    if (import.meta.env.DEV) {
        const forced = localStorage.getItem(DATE_KEY);
        if (forced) {
            const [day, hour] = forced.split("T");
            const [y, m, d] = day.split("-").map(Number);
            if (y && m && d) return new Date(y, m - 1, d, hour ? Number(hour) : 12);
        }
    }
    return new Date();
};

const build = () => {
    const settings = readSettings();
    const date = today();
    const festive = festiveOf(date);
    return {
        ...festive,
        date,
        dayKey: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
        evening: date.getHours() >= 18 || date.getHours() < 5,
        look: settings.look,
        eventsOn: settings.events,
        event: settings.events ? festive.holiday : null,
    };
};

let snapshot = build();
const listeners = new Set();

const refresh = () => {
    const next = build();
    if (
        next.dayKey === snapshot.dayKey &&
        next.theme === snapshot.theme &&
        next.evening === snapshot.evening &&
        next.look === snapshot.look &&
        next.eventsOn === snapshot.eventsOn &&
        next.holiday?.daysLeft === snapshot.holiday?.daysLeft
    )
        return;
    snapshot = next;
    listeners.forEach((listener) => listener());
};

if (typeof window !== "undefined") {
    window.addEventListener(FESTIVE_SETTINGS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    setInterval(refresh, 60000);
}

export const subscribeFestive = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const getFestive = () => snapshot;

export const useFestive = () => useSyncExternalStore(subscribeFestive, getFestive);

export const notifyFestiveSettings = () => {
    if (typeof window !== "undefined") window.dispatchEvent(new Event(FESTIVE_SETTINGS_EVENT));
};
