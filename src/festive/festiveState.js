import { useSyncExternalStore } from "react";
import { festiveOf } from "./calendar.js";
import { festiveToday, readFestiveSettings } from "./today.js";

export const FESTIVE_SETTINGS_EVENT = "festive-settings";

const build = () => {
    const settings = readFestiveSettings();
    const date = festiveToday();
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
