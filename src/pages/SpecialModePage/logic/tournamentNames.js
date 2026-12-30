import { FACEOFF_ELO_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, GPL_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, PBS_TYPE_ID, PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, getTournamentTypeConfig } from "./tournamentTypes.jsx";
import { nameCityOf, officialLongNameOf, officialNameOf } from "./officialHosts.js";
import { hostCityFor, hostOfRecord } from "./hostCities.js";

const ROMAN = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
];

export const romanOf = (value) => {
    let n = Math.floor(Number(value));
    if (!(n > 0)) return String(value ?? "");
    let out = "";
    for (const [size, mark] of ROMAN) {
        while (n >= size) {
            out += mark;
            n -= size;
        }
    }
    return out;
};

const PATTERNS = {
    [PEM_SMALL_TYPE_ID]: (city) => `PEM ${city} Small`,
    [PEM_BIG_TYPE_ID]: (city) => `PEM ${city} Big`,
    [FIVEFOLD_MASTERS_TYPE_ID]: (city) => `Fivefold Masters ${city}`,
    [NIGHTFALL_MASTERS_TYPE_ID]: (city) => `Nightfall Masters ${city}`,
    [FACEOFF_ELO_TYPE_ID]: (city) => `Faceoff ${city} Elo Clash`,
};

const isOfficialType = (typeId) => typeId == null || typeId === "Official";

const hasNumber = (number) => number != null && number !== "" && Number(number) > 0;

const SEASON_TYPES = new Set([GPL_TYPE_ID, PBS_TYPE_ID]);

export const isSeasonNumberedType = (typeId) => SEASON_TYPES.has(typeId);

export const isCityNamedType = (typeId) => !!PATTERNS[typeId];

export const tournamentNameOf = (typeId, number, city = null) => {
    if (isOfficialType(typeId)) return hasNumber(number) ? officialNameOf(number) : "Official";
    const pattern = PATTERNS[typeId];
    const where = pattern ? city ?? (hasNumber(number) ? hostCityFor(typeId, number)?.city : null) : null;
    if (where) return pattern(nameCityOf(where));
    return getTournamentTypeConfig(typeId).label;
};

export const tournamentNumberOf = (typeId, number) => {
    return isSeasonNumberedType(typeId) ? `Season ${romanOf(number)}` : `#${number}`;
};

export const tournamentTitleOf = (typeId, number, city = null) => `${tournamentNameOf(typeId, number, city)} ${tournamentNumberOf(typeId, number)}`;

const ARABIC_SEASON = /\b(Premier Bounty Series(?: Open Qualifier)?|Global Pro League) Season (\d+)/g;

export const withRomanSeasons = (value) => {
    const text = JSON.stringify(value);
    if (!text?.includes(" Season ")) return value;
    return JSON.parse(text.replace(ARABIC_SEASON, (_, name, number) => `${name} Season ${romanOf(number)}`));
};

const LONG_PEM = { [PEM_SMALL_TYPE_ID]: "Small", [PEM_BIG_TYPE_ID]: "Big" };

export const tournamentLongNameOf = (typeId, number, city = null) => {
    if (isOfficialType(typeId)) return hasNumber(number) ? officialLongNameOf(number) : "Official";
    if (LONG_PEM[typeId]) {
        const where = city ?? (hasNumber(number) ? hostCityFor(typeId, number)?.city : null);
        return where ? `Pro Extreme Masters ${nameCityOf(where)} ${LONG_PEM[typeId]}` : getTournamentTypeConfig(typeId).longLabel;
    }
    if (PATTERNS[typeId]) return tournamentNameOf(typeId, number, city);
    const config = getTournamentTypeConfig(typeId);
    return config.longLabel ?? config.label;
};

export { nameCityOf };

export { tournamentNameOf as tournamentLabelOf, tournamentLongNameOf as tournamentLongLabelOf, tournamentNumberOf as formatTournamentNumber };

export const recordCityOf = (record) => hostOfRecord(record)?.city ?? null;

export const recordNameOf = (record) => tournamentNameOf(record?.event ? record.type : null, record?.number, isCityNamedType(record?.type) ? recordCityOf(record) : null);
