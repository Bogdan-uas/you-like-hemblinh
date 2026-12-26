import { PAGE_STATE_OVERFLOW_LS_KEY } from "../pages/SpecialModePage/logic/pageStateStore.js";
import { STORAGE_KEY } from "../pages/SpecialModePage/logic/storageKeys.js";

const PREFIXES = ["specialMode_", "specialPage", "gambling", "home_", "festive_pile"];
const SINGLE_KEYS = ["pendingSeriesApply", "seriesEndTime"];
const DEVICE_KEYS = [PAGE_STATE_OVERFLOW_LS_KEY, STORAGE_KEY];

export const isSavedKey = (key) =>
    !DEVICE_KEYS.includes(key) && (SINGLE_KEYS.includes(key) || PREFIXES.some((prefix) => key.startsWith(prefix)));

export const readLocalEntries = () =>
    Object.fromEntries(
        Object.keys(localStorage)
            .filter(isSavedKey)
            .sort()
            .map((key) => [key, localStorage.getItem(key)]),
    );

export const replaceLocalEntries = (entries) => {
    Object.keys(localStorage)
        .filter(isSavedKey)
        .forEach((key) => localStorage.removeItem(key));
    Object.entries(entries)
        .filter(([key, value]) => isSavedKey(key) && typeof value === "string")
        .forEach(([key, value]) => localStorage.setItem(key, value));
};
