import { PROGRESS_LS_KEY, curveXpOf, levelInfo } from "../pages/SpecialModePage/progress/progressConfig.js";
import { SEASON_LS_KEY } from "../pages/SpecialModePage/logic/storageKeys.js";

const parse = (text) => {
    try {
        return JSON.parse(text || "null");
    } catch {
        return null;
    }
};

const BROWSERS = [
    ["Edg/", "Edge"],
    ["OPR/", "Opera"],
    ["SamsungBrowser", "Samsung Internet"],
    ["Firefox/", "Firefox"],
    ["Chrome/", "Chrome"],
    ["CriOS", "Chrome"],
    ["Safari/", "Safari"],
];

const SYSTEMS = [
    ["Android", "Android"],
    ["iPhone", "iPhone"],
    ["iPad", "iPad"],
    ["Windows", "Windows"],
    ["Mac OS", "Mac"],
    ["CrOS", "ChromeOS"],
    ["Linux", "Linux"],
];

const nameIn = (list) => list.find(([mark]) => navigator.userAgent.includes(mark))?.[1];

export const deviceName = () => [nameIn(BROWSERS) ?? "Browser", nameIn(SYSTEMS)].filter(Boolean).join(" on ");

export const summaryOfEntries = (entries, keys) => {
    const xp = Math.floor(curveXpOf(parse(entries[PROGRESS_LS_KEY])));
    return {
        level: levelInfo(xp).level,
        xp,
        season: parse(entries[SEASON_LS_KEY])?.number ?? 0,
        tournaments: keys.hall.length,
        runs: keys.runs.length,
        device: deviceName(),
    };
};

const COUNTED = ["xp", "season", "tournaments", "runs"];

export const isBehind = (mine, other) => COUNTED.some((name) => (mine?.[name] ?? 0) < (other?.[name] ?? 0));
