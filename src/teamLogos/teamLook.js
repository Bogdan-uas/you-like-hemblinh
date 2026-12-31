import { LOOKS } from "./looks.js";

export const keyOf = (team) => String(team?.name ?? "").toLowerCase();

export const lookOf = (team) => (team?.color ? LOOKS[keyOf(team)] ?? null : null);

export const isOwnCloth = (team) => lookOf(team)?.on.toLowerCase() === team.color.slice(0, 7).toLowerCase();

const lightness = (hex) =>
    [1, 3, 5]
        .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
        .reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);

export const inkOn = (hex) => (lightness(hex) > 0.26 ? "#1f2030" : "#ffffff");
