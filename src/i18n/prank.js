import { festiveToday, readFestiveSettings } from "../festive/today.js";

export const JOKE = "gamblish";
export const JOKE_FOUND_KEY = "site_language_found";
const PRANK_KEY = "site_language_prank";
const PROGRESS_KEY = "specialMode_progress_v1";
const PLAIN_PAGES = /^\/(privacy|reset-password|admin)(\/|$)/;

export const isPlainPage = () => PLAIN_PAGES.test(window.location.pathname);

const read = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const write = (key, value) => {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
};

export const isJokeFound = () => read(JOKE_FOUND_KEY) === "1";

export const findJoke = () => write(JOKE_FOUND_KEY, "1");

const hasPlayed = () => {
    try {
        return JSON.parse(read(PROGRESS_KEY) ?? "null")?.xp > 0;
    } catch {
        return false;
    }
};

const prankOf = () => {
    const [year, on] = (read(PRANK_KEY) ?? "").split(":");
    return { year, isOn: on === "on", isDue: on === "due" };
};

const isPrankDay = () => {
    const today = festiveToday();
    const { look, events } = readFestiveSettings();
    return today.getMonth() === 3 && today.getDate() === 1 && look && events;
};

export const notePrankDue = () => isPrankDay() && write(PRANK_KEY, `${festiveToday().getFullYear()}:due`);

export const endPrank = () => {
    const { year, isOn } = prankOf();
    if (isOn) write(PRANK_KEY, year);
};

export const checkPrank = () => {
    const year = String(festiveToday().getFullYear());
    const isDay = isPrankDay();
    const prank = prankOf();
    if (prank.isOn) {
        if (isDay && prank.year === year) return "on";
        endPrank();
        return "over";
    }
    const isDue = prank.isDue && prank.year === year;
    if (!isDay || (prank.year === year && !isDue)) return null;
    if (isPlainPage() || (!isDue && !hasPlayed())) return "later";
    return write(PRANK_KEY, `${year}:on`) && findJoke() ? "on" : null;
};
