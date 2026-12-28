import * as colors from "../pages/SpecialModePage/logic/colors.js";

const NAME = /^(VS|GG|XP|MVP|OT|ER|BO\d*|Bo\d+|Pick'em|#\d+|[IVX]+|\d+(st|nd|rd|th))$/;
export const PROPER = /\b(?:PEM|PGX|GPL|EWC|ESS|SWC|CST|ECL|GCC|PBS|LAC|Pro Extreme Masters|Grandmasters|International Masters|Candidate Masters|Global Pro League|Global Challenger|Champions Series|Elite Competition|Elite Star Series|Stormdraft|Esports World Cup|Premier|Fivefold|Nightfall|Lotus|Northlight|Faceoff|Fortune Cup|Compass Crown|Clutch Island|Official|Paragon|Dominion|Pantheon|Fortuna|PlayHouse|Phantom|Wendel)\b/;

export const KEPT = new Set(["BO", "TBD", "Team", "TEAM", "LVL", "XP", "VS", "GG", "OT", "ER", "MVP", "PEM", "PGX", "GPL", "EWC", "ESS", "SWC", "CST", "ECL", "GCC", "PBS"]);

const teamNames = new Set(Object.values(colors).flatMap((value) => (value && typeof value === "object" ? Object.values(value) : [])).map((entry) => entry?.name).filter((name) => typeof name === "string"));

export const isTeamName = (key) => teamNames.has(key);

export const isName = (key) => {
    if (NAME.test(key)) return true;
    if (isTeamName(key)) return true;
    return PROPER.test(key) && key.split(" ").length <= 6 && !/[a-z] (your|the|a|to|for) /.test(key);
};
