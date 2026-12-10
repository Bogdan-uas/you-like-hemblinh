import { LEADERBOARD_DIVIDERS_LS_KEY } from "./storageKeys.js";
import { getPemSeriesConfig } from "./pemConfig.js";
import { PEM_BIG_STAGE2_AUTO_COUNT } from "./pemStage1.jsx";
import { GPL_STAGE2_AUTO_COUNT, GPL_TEAM_COUNT, GPL_GCC_DIRECT_COUNT } from "./gpl.js";
import { OPEN_QUALIFIER_CONFIG } from "./qualifier.jsx";
import { PBS_POT_SIZE } from "./pbsConfig.js";
import { OFFICIAL_STAGE3_AUTO_COUNT, OFFICIAL_STAGE2_AUTO_COUNT, OFFICIAL_TEAM_COUNT } from "./gameConstants.js";
import { ACTIVE_TOURNAMENT_TYPE, PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, CST_TYPE_ID, ECL_TYPE_ID, GPL_TYPE_ID, GCC_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, getTournamentTypeConfig } from "./tournamentTypes.jsx";
import { CLASH_FIELD } from "./clash.jsx";
import { NORTHLIGHT_FIELD } from "./northlight.jsx";
import { LOTUS_DIRECT, LOTUS_CH_FROM, LOTUS_CH_FIELD } from "./lotus.jsx";
import { ELO_FIELD } from "./eloClash.jsx";
import { COMPASS_FIELD } from "./compass.jsx";
import { FORTUNE_FIELD } from "./fortune.jsx";
import { ISLAND_FIELD } from "./clutchIsland.jsx";
import { PREMIER_GROUPS_FIELD, PREMIER_SHOWDOWN_DIRECT } from "./premier.jsx";

const pemCutoffs = (type) => {
    const { mainEventCount, qualifierCount, label, secondEvent } = getPemSeriesConfig(type);
    const qualifierLabel = `${label} Qualifier`;
    return { mainEventCount, qualifierCount, label, qualifierLabel, secondLabel: getTournamentTypeConfig(secondEvent === "ecl" ? ECL_TYPE_ID : CST_TYPE_ID).label };
};

const small = pemCutoffs(PEM_SMALL_TYPE_ID);
const big = pemCutoffs(PEM_BIG_TYPE_ID);
const fivefold = pemCutoffs(FIVEFOLD_MASTERS_TYPE_ID);
const nightfall = pemCutoffs(NIGHTFALL_MASTERS_TYPE_ID);

const NOT_PLAYING = "Teams NOT playing";
const labelOf = (typeId) => getTournamentTypeConfig(typeId).label;
const singleEventSet = (typeId, field, extra = []) => ({
    value: typeId,
    label: labelOf(typeId),
    tier: "tier1",
    dividers: [...extra, { rank: field + 1, above: labelOf(typeId), below: NOT_PLAYING, notPlayingBelow: true }],
});

export const LEADERBOARD_DIVIDER_SETS = [
    {
        value: ACTIVE_TOURNAMENT_TYPE,
        label: "Official (default)",
        tier: "official",
        dividers: [
            { rank: OFFICIAL_STAGE3_AUTO_COUNT + 1, above: "Autoqualifiers to Stage III", below: "Autoqualifiers to Stage II" },
            { rank: OFFICIAL_STAGE3_AUTO_COUNT + OFFICIAL_STAGE2_AUTO_COUNT + 1, above: "Autoqualifiers to Stage II", below: "Qualifiers to Stage I" },
            { rank: OFFICIAL_TEAM_COUNT + 1, above: "Qualifiers to Stage I", below: "Official Skylines" },
        ],
    },
    {
        value: PEM_SMALL_TYPE_ID,
        label: small.label,
        tier: "tier1",
        dividers: [
            { rank: small.mainEventCount + 1, above: `Autoqualifiers to ${small.label}`, below: small.qualifierLabel },
            { rank: small.mainEventCount + small.qualifierCount + 1, above: small.qualifierLabel, below: small.secondLabel },
        ],
    },
    {
        value: PEM_BIG_TYPE_ID,
        label: big.label,
        tier: "tier1",
        dividers: [
            { rank: PEM_BIG_STAGE2_AUTO_COUNT + 1, above: "Autoqualifiers to Stage II", below: "Autoqualifiers to Stage I" },
            { rank: big.mainEventCount + 1, above: "Autoqualifiers to Stage I", below: big.qualifierLabel },
            { rank: big.mainEventCount + big.qualifierCount + 1, above: big.qualifierLabel, below: big.secondLabel },
        ],
    },
    {
        value: FIVEFOLD_MASTERS_TYPE_ID,
        label: fivefold.label,
        tier: "tier1",
        dividers: [
            { rank: PEM_BIG_STAGE2_AUTO_COUNT + 1, above: "Autoqualifiers to the Main Bracket", below: "Autoqualifiers to Stage I" },
            { rank: fivefold.mainEventCount + 1, above: "Autoqualifiers to Stage I", below: fivefold.qualifierLabel },
            { rank: fivefold.mainEventCount + fivefold.qualifierCount + 1, above: fivefold.qualifierLabel, below: fivefold.secondLabel },
        ],
    },
    {
        value: NIGHTFALL_MASTERS_TYPE_ID,
        label: nightfall.label,
        tier: "tier1",
        dividers: [
            { rank: nightfall.mainEventCount + 1, above: `Autoqualifiers to ${nightfall.label}`, below: nightfall.qualifierLabel },
            { rank: nightfall.mainEventCount + nightfall.qualifierCount + 1, above: nightfall.qualifierLabel, below: nightfall.secondLabel },
        ],
    },
    {
        value: GPL_TYPE_ID,
        label: getTournamentTypeConfig(GPL_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: GPL_STAGE2_AUTO_COUNT + 1, above: "Autoqualifiers to Stage II", below: "Qualifiers to Stage I" },
            { rank: GPL_TEAM_COUNT + 1, above: "Qualifiers to Stage I", below: getTournamentTypeConfig(GCC_TYPE_ID).label },
            { rank: GPL_TEAM_COUNT + GPL_GCC_DIRECT_COUNT + 1, above: getTournamentTypeConfig(GCC_TYPE_ID).label, below: "Open Qualifier" },
            { rank: OPEN_QUALIFIER_CONFIG.gpl.playInFrom + 1, above: "Open Qualifier", below: "Play-in" },
        ],
    },
    {
        value: PBS_TYPE_ID,
        label: getTournamentTypeConfig(PBS_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: PBS_POT_SIZE + 1, above: "High-Seed Pot", below: "Low-Seed Pot" },
            { rank: OPEN_QUALIFIER_CONFIG.pbs.directFrom + 1, above: "Low-Seed Pot", below: "Open Qualifier" },
            { rank: OPEN_QUALIFIER_CONFIG.pbs.playInFrom + 1, above: "Open Qualifier", below: "Play-in" },
        ],
    },
    {
        value: PGX_GM_TYPE_ID,
        label: getTournamentTypeConfig(PGX_GM_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: 16, above: "PGX Grandmasters", below: "PGX International Masters" },
            { rank: 27, above: "Main Bracket", below: "Entry Round" },
            { rank: 33, above: "PGX International Masters", below: "Candidate Masters: Group Stage" },
            { rank: 41, above: "Candidate Masters: Group Stage", below: "Candidate Masters: Play-ins" },
        ],
    },
    {
        value: ESS_TYPE_ID,
        label: getTournamentTypeConfig(ESS_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: 7, above: "Elite Star Series", below: "Challenger" },
            { rank: 19, above: "Challenger", below: "Ladder Qualifier" },
        ],
    },
    {
        value: SWC_TYPE_ID,
        label: getTournamentTypeConfig(SWC_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: 5, above: "Taking a break", below: "Stormdraft World Championship" },
            { rank: 11, above: "Stormdraft World Championship", below: "Storm Chase" },
            { rank: 43, above: "Storm Chase", below: NOT_PLAYING, notPlayingBelow: true },
        ],
    },
    {
        value: EWC_TYPE_ID,
        label: getTournamentTypeConfig(EWC_TYPE_ID).label,
        tier: "tier1",
        dividers: [
            { rank: 29, above: "Esports World Cup", below: "Open Qualifier" },
            { rank: 57, above: "Open Qualifier", below: "Play-in" },
        ],
    },
    {
        value: LOTUS_TYPE_ID,
        label: labelOf(LOTUS_TYPE_ID),
        tier: "tier1",
        dividers: [
            { rank: LOTUS_DIRECT + 1, above: labelOf(LOTUS_TYPE_ID), below: labelOf(LOTUS_CH_TYPE_ID) },
            { rank: LOTUS_CH_FROM + LOTUS_CH_FIELD + 1, above: labelOf(LOTUS_CH_TYPE_ID), below: NOT_PLAYING, notPlayingBelow: true },
        ],
    },
    singleEventSet(STORMDRAFT_CLASH_TYPE_ID, CLASH_FIELD, [{ rank: 5, above: "Skip the Opening Round", below: "Opening Round" }]),
    singleEventSet(NORTHLIGHT_TYPE_ID, NORTHLIGHT_FIELD),
    singleEventSet(FACEOFF_ELO_TYPE_ID, ELO_FIELD),
    singleEventSet(COMPASS_TYPE_ID, COMPASS_FIELD, [{ rank: 2, above: "Starts as the King", below: "In the queue" }]),
    singleEventSet(FORTUNE_TYPE_ID, FORTUNE_FIELD),
    singleEventSet(CLUTCH_ISLAND_TYPE_ID, ISLAND_FIELD),
    {
        value: PREMIER_GROUPS_TYPE_ID,
        label: `${labelOf(PREMIER_GROUPS_TYPE_ID)} & Showdown`,
        tier: "qualifier",
        dividers: [
            { rank: PREMIER_GROUPS_FIELD + 1, above: labelOf(PREMIER_GROUPS_TYPE_ID), below: labelOf(PREMIER_SHOWDOWN_TYPE_ID) },
            { rank: PREMIER_SHOWDOWN_DIRECT.to + 1, above: labelOf(PREMIER_SHOWDOWN_TYPE_ID), below: NOT_PLAYING, notPlayingBelow: true },
        ],
    },
];

export const DEFAULT_LEADERBOARD_DIVIDERS = ACTIVE_TOURNAMENT_TYPE;
const DIVIDER_VALUES = LEADERBOARD_DIVIDER_SETS.map((set) => set.value);

export const getLeaderboardDividers = (value) =>
    (LEADERBOARD_DIVIDER_SETS.find((set) => set.value === value) ?? LEADERBOARD_DIVIDER_SETS[0]).dividers;

export const loadLeaderboardDividerSet = () => {
    try {
        const saved = localStorage.getItem(LEADERBOARD_DIVIDERS_LS_KEY);
        return DIVIDER_VALUES.includes(saved) ? saved : DEFAULT_LEADERBOARD_DIVIDERS;
    } catch {
        return DEFAULT_LEADERBOARD_DIVIDERS;
    }
};

export const saveLeaderboardDividerSet = (value) => {
    try {
        localStorage.setItem(LEADERBOARD_DIVIDERS_LS_KEY, value);
    } catch {
        console.error("Couldn't save the leaderboard dividers");
    }
};
