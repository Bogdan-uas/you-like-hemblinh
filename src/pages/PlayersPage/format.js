import { getAllTeams64 } from "../SpecialModePage/logic/teams.js";

const UNITS = ["B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No"];

export const TEAMS = getAllTeams64();

const teamById = new Map(TEAMS.map((team) => [team.id, team]));

export const teamOf = (id) => teamById.get(id) ?? null;

export const numberText = (value) => {
    if (!(value > 0)) return "0";
    if (value < 1e9) return Math.floor(value).toLocaleString("en-US");
    const step = Math.min(UNITS.length - 1, Math.floor(Math.log10(value) / 3) - 3);
    return `${Number((value / 10 ** (step * 3 + 9)).toFixed(1)).toLocaleString("en-US")} ${UNITS[step]}`;
};

export const shareText = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : null);

export const dayText = (at) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const slugText = (name) => name.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase().replace(/[ ._-]+/g, "-");
