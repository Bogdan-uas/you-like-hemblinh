import { SKYLINES_TYPE_ID } from "./skylines.jsx";
import { officialLongNameOf, officialNameOf } from "./officialHosts.js";
import { TOURNAMENT_NUMBERS_LS_KEY, TOURNAMENT_BANS_LS_KEY, CURRENT_TOURNAMENT_TYPE_LS_KEY } from "./storageKeys.js";

export const PEM_SMALL_TYPE_ID = "PEM Small Tournament";
export const PEM_BIG_TYPE_ID = "PEM Big Tournament";
export const CST_TYPE_ID = "Champions Series Tour";
export const ECL_TYPE_ID = "Elite Competition League";
export const GPL_TYPE_ID = "Global Pro League";
export const GCC_TYPE_ID = "Global Challenger Cup";
export const PBS_TYPE_ID = "Premier Bounty Series";
export const PGX_GM_TYPE_ID = "PGX Grandmasters";
export const PGX_IM_TYPE_ID = "PGX International Masters";
export const PGX_CM_TYPE_ID = "PGX Candidate Masters";
export const ESS_TYPE_ID = "Elite Star Series";
export const ESS_CH_TYPE_ID = "Elite Star Series Challenger";
export const ESS_LQ_TYPE_ID = "Elite Star Series Ladder Qualifier";
export const SWC_TYPE_ID = "Stormdraft World Championship";
export const SWC_SC_TYPE_ID = "Stormdraft World Championship Storm Chase";
export const EWC_TYPE_ID = "Esports World Cup";
export const EWC_OQ_TYPE_ID = "Esports World Cup Open Qualifier";
export const PREMIER_GROUPS_TYPE_ID = "Premier Season Groups";
export const PREMIER_SHOWDOWN_TYPE_ID = "Premier Season Showdown";
export const PREMIER_FINAL_TYPE_ID = "Premier Season Final";
export const PREMIER_WORLD_TYPE_ID = "Premier World Final";

export const PREMIER_CIRCUIT_READY = true;

export const FIVEFOLD_MASTERS_TYPE_ID = "Fivefold Masters";
export const NIGHTFALL_MASTERS_TYPE_ID = "Nightfall Masters";
export const LOTUS_TYPE_ID = "Lotus Asia Championship";
export const LOTUS_CH_TYPE_ID = "Lotus Challenger";
export const STORMDRAFT_CLASH_TYPE_ID = "Stormdraft Clash";
export const NORTHLIGHT_TYPE_ID = "Northlight Masters";
export const FACEOFF_ELO_TYPE_ID = "Faceoff Elo Clash";
export const COMPASS_TYPE_ID = "Compass Crown";
export const FORTUNE_TYPE_ID = "Fortune Cup";
export const CLUTCH_ISLAND_TYPE_ID = "Clutch Island";

export const ROTATION_TIER1_READY = [FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, LOTUS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID];

export const TIER1_BEST_OF = {
    low: { sf: 5, gf: 7 },
    high: { qf: 5, sf: 7, gf: 9 },
};

export const TOURNAMENT_TYPES = [
    {
        id: "Official",
        label: "Official",
        tier: "official",
        highlightCard: true,
        fields: [
            { key: "stage1", label: "Qualifiers to Stage I", multi: true, exactCount: 32 },
            { key: "stage2Auto", label: "Auto-qualifiers for Stage II", multi: true, exactCount: 16 },
            { key: "stage3Auto", label: "Auto-qualifiers for Stage III", multi: true, exactCount: 16 },
            { key: "stage2All", label: "All teams to Stage II", multi: true, exactCount: 32 },
            { key: "stage3All", label: "All teams to Stage III", multi: true, exactCount: 32 },
            { key: "playoffs", label: "All 16 playoffs qualifiers", multi: true, exactCount: 16 },
            { key: "winner", label: "Winner", multi: false },
            { key: "second", label: "2nd place", multi: false },
            { key: "third", label: "3rd place", multi: false },
            { key: "fourth", label: "4th place", multi: false },
            { key: "rest", label: "Top 5-16", multi: true, exactCount: 12 },
        ],
    },
    {
        id: PEM_SMALL_TYPE_ID,
        label: "PEM Small Tournament",
        longLabel: "Pro Extreme Masters Small Tournament",
        tier: "tier1",
    },
    {
        id: PEM_BIG_TYPE_ID,
        label: "PEM Big Tournament",
        longLabel: "Pro Extreme Masters Big Tournament",
        tier: "tier1",
    },
    {
        id: FIVEFOLD_MASTERS_TYPE_ID,
        label: "Fivefold Masters",
        tier: "tier1",
        twinOf: PEM_BIG_TYPE_ID,
    },
    {
        id: NIGHTFALL_MASTERS_TYPE_ID,
        label: "Nightfall Masters",
        tier: "tier1",
        twinOf: PEM_SMALL_TYPE_ID,
    },
    {
        id: STORMDRAFT_CLASH_TYPE_ID,
        label: "Stormdraft Clash",
        tier: "tier1",
    },
    {
        id: NORTHLIGHT_TYPE_ID,
        label: "Northlight Masters",
        tier: "tier1",
    },
    {
        id: LOTUS_TYPE_ID,
        label: "Lotus Asia Championship",
        tier: "tier1",
    },
    {
        id: FACEOFF_ELO_TYPE_ID,
        label: "Faceoff Elo Clash",
        tier: "tier1",
    },
    {
        id: COMPASS_TYPE_ID,
        label: "Compass Crown",
        tier: "tier1",
    },
    {
        id: FORTUNE_TYPE_ID,
        label: "Fortune Cup",
        tier: "tier1",
    },
    {
        id: CLUTCH_ISLAND_TYPE_ID,
        label: "Clutch Island",
        tier: "tier1",
    },
    {
        id: GPL_TYPE_ID,
        label: "Global Pro League",
        tier: "tier1",
    },
    {
        id: PBS_TYPE_ID,
        label: "Premier Bounty Series",
        tier: "tier1",
        numberPrefix: "Season ",
    },
    {
        id: PGX_GM_TYPE_ID,
        label: "PGX Grandmasters",
        tier: "tier1",
    },
    {
        id: ESS_TYPE_ID,
        label: "Elite Star Series",
        tier: "tier1",
    },
    {
        id: SWC_TYPE_ID,
        label: "Stormdraft World Championship",
        tier: "tier1",
    },
    {
        id: EWC_TYPE_ID,
        label: "Esports World Cup",
        tier: "tier1",
    },
];

const EVENT_TOURNAMENT_TYPES = [
    { id: CST_TYPE_ID, label: "Champions Series Tour", tier: "tier2" },
    { id: ECL_TYPE_ID, label: "Elite Competition League", tier: "tier2" },
    { id: GCC_TYPE_ID, label: "Global Challenger Cup", tier: "tier2" },
    { id: SKYLINES_TYPE_ID, label: "Official Skylines", tier: "tier2" },
    { id: PGX_IM_TYPE_ID, label: "PGX International Masters", tier: "tier15" },
    { id: PGX_CM_TYPE_ID, label: "PGX Candidate Masters", tier: "qualifier" },
    { id: ESS_CH_TYPE_ID, label: "Elite Star Series Challenger", tier: "tier15" },
    { id: ESS_LQ_TYPE_ID, label: "Elite Star Series Ladder Qualifier", tier: "qualifier" },
    { id: SWC_SC_TYPE_ID, label: "Stormdraft World Championship Storm Chase", tier: "qualifier" },
    { id: EWC_OQ_TYPE_ID, label: "Esports World Cup Open Qualifier", tier: "qualifier" },
    { id: LOTUS_CH_TYPE_ID, label: "Lotus Challenger", tier: "tier15" },
];

const PREMIER_TOURNAMENT_TYPES = [
    { id: PREMIER_GROUPS_TYPE_ID, label: "Premier Season Groups", tier: "qualifier" },
    { id: PREMIER_SHOWDOWN_TYPE_ID, label: "Premier Season Showdown", tier: "tier15" },
    { id: PREMIER_FINAL_TYPE_ID, label: "Premier Season Final", tier: "tier1" },
    { id: PREMIER_WORLD_TYPE_ID, label: "Premier World Final", tier: "tier1" },
];

export const NUMBERED_TOURNAMENT_TYPES = [...TOURNAMENT_TYPES, ...EVENT_TOURNAMENT_TYPES, ...PREMIER_TOURNAMENT_TYPES];

export const PICKABLE_TOURNAMENT_TYPES = [...TOURNAMENT_TYPES, ...PREMIER_TOURNAMENT_TYPES];

export const getTournamentTypeConfig = (id) =>
    NUMBERED_TOURNAMENT_TYPES.find((type) => type.id === id) || TOURNAMENT_TYPES[0];

export const tournamentLabelOf = (typeId, number) =>
    (typeId == null || typeId === "Official") && number != null && number !== "" ? officialNameOf(number) : getTournamentTypeConfig(typeId).label;

export const tournamentLongLabelOf = (typeId, number) => {
    if ((typeId == null || typeId === "Official") && number != null && number !== "") return officialLongNameOf(number);
    const config = getTournamentTypeConfig(typeId);
    return config.longLabel ?? config.label;
};

export const formatTournamentNumber = (typeId, number) =>
    `${getTournamentTypeConfig(typeId).numberPrefix ?? "#"}${number}`;

export const HALL_FORM_TOURNAMENT_TYPES = TOURNAMENT_TYPES.filter((type) => Array.isArray(type.fields));

export const loadTournamentNumbers = () => {
    try {
        const raw = localStorage.getItem(TOURNAMENT_NUMBERS_LS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
};

export const saveTournamentNumbers = (numbers) => {
    try {
        localStorage.setItem(TOURNAMENT_NUMBERS_LS_KEY, JSON.stringify(numbers));
    } catch {
        /* ignore */
    }
};

export const ACTIVE_TOURNAMENT_TYPE = "Official";

const isKnownTournamentType = (id) => TOURNAMENT_TYPES.some((type) => type.id === id);

const isPickableTournamentType = (id) => PICKABLE_TOURNAMENT_TYPES.some((type) => type.id === id);

export const loadCurrentTournamentType = () => {
    try {
        const saved = localStorage.getItem(CURRENT_TOURNAMENT_TYPE_LS_KEY);
        return isPickableTournamentType(saved) ? saved : ACTIVE_TOURNAMENT_TYPE;
    } catch {
        return ACTIVE_TOURNAMENT_TYPE;
    }
};

export const saveCurrentTournamentType = (type) => {
    try {
        localStorage.setItem(CURRENT_TOURNAMENT_TYPE_LS_KEY, type);
    } catch {
        console.error("Couldn't save the current tournament");
    }
};

export const TOURNAMENT_BAN_ROLLS = 2;

export const TOURNAMENT_BAN_EXCEPTIONS = [
    { id: ACTIVE_TOURNAMENT_TYPE, rolls: 3 },
    { id: SWC_TYPE_ID, rolls: 3 },
    { id: EWC_TYPE_ID, rolls: 4 },
];

export const getTournamentBanRolls = (id) =>
    TOURNAMENT_BAN_EXCEPTIONS.find((exception) => exception.id === id)?.rolls ?? TOURNAMENT_BAN_ROLLS;

export const DEFAULT_TOURNAMENT_BANS = { bans: {}, lastEnded: null };

export const loadTournamentBans = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(TOURNAMENT_BANS_LS_KEY) || "null");
        const bans = Object.fromEntries(
            Object.entries(parsed?.bans ?? {}).filter(([id, rolls]) => isKnownTournamentType(id) && Number.isInteger(rolls) && rolls > 0)
        );
        return { bans, lastEnded: typeof parsed?.lastEnded === "string" ? parsed.lastEnded : null };
    } catch {
        return DEFAULT_TOURNAMENT_BANS;
    }
};

export const saveTournamentBans = (tournamentBans) => {
    try {
        localStorage.setItem(TOURNAMENT_BANS_LS_KEY, JSON.stringify(tournamentBans));
    } catch {
        console.error("Couldn't save the tournament bans");
    }
};

export const applyTournamentBan = (tournamentBans, id, endedKey) => {
    if (!isKnownTournamentType(id) || tournamentBans?.lastEnded === endedKey) return tournamentBans;

    const bans = Object.fromEntries(
        Object.entries(tournamentBans?.bans ?? {})
            .map(([bannedId, rolls]) => [bannedId, rolls - 1])
            .filter(([, rolls]) => rolls > 0)
    );
    const rolls = getTournamentBanRolls(id);
    if (rolls > 0) bans[id] = rolls;

    return { bans, lastEnded: endedKey };
};

export const getTournamentBanList = (tournamentBans) =>
    TOURNAMENT_TYPES
        .filter((type) => (tournamentBans?.bans?.[type.id] ?? 0) > 0)
        .map((type) => ({ type, rolls: tournamentBans.bans[type.id] }));

const pickRandomItem = (items) => items[Math.floor(Math.random() * items.length)];

export const pickTournamentType = (tournamentBans = DEFAULT_TOURNAMENT_BANS) => {
    const allIds = TOURNAMENT_TYPES.map((type) => type.id);
    const allowedIds = allIds.filter((id) => !(tournamentBans?.bans?.[id] > 0));
    return pickRandomItem(allowedIds.length > 0 ? allowedIds : allIds);
};

export const normalizeTournamentRef = (value) => {
    if (!value || typeof value !== "object") return null;

    const number = Number(value.number);
    if (!Number.isInteger(number)) return null;

    return {
        type: typeof value.type === "string" && value.type ? value.type : ACTIVE_TOURNAMENT_TYPE,
        number,
    };
};
