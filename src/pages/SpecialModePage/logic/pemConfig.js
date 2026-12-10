import { PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID } from "./tournamentTypes.jsx";

export const PEM_PLAYOFFS_BEST_OF = { qf: 5, sf: 5, thirdPlace: 5, gf: 7 };

export const PEM_BIG_PLAYOFFS_BEST_OF = { qf: 5, sf: 7, thirdPlace: 7, gf: 9 };

export const NIGHTFALL_PLAYOFFS_BEST_OF = { qf: 3, sf: 5, thirdPlace: 5, gf: 7 };

const PEM_MIN_NEEDED_PICKEM = 67;
const PEM_MAX_NEEDED_PICKEM = 110;

const PEM_BIG_MIN_NEEDED_PICKEM = 92;
const PEM_BIG_MAX_NEEDED_PICKEM = 150;


export const PEM_QUALIFIED_HIGHLIGHT = { boxShadow: "0 0 10px rgba(255, 215, 0, 0.9)", borderColor: "#ffd700" };

const PEM_SERIES = {
    [PEM_SMALL_TYPE_ID]: {
        label: "PEM Small Tournament",
        longLabel: "Pro Extreme Masters Small Tournament",
        sizeWord: "Small",
        mainEventCount: 12,
        qualifierCount: 32,
        secondEvent: "cst",
        stage1: false,
        mainShape: "groups",
        playoffsKind: "pem",
        winsKey: "tier1Wins",
        statsKeyPrefix: "pem",
        hallIdPrefix: "pem-small",
        neededPickem: [PEM_MIN_NEEDED_PICKEM, PEM_MAX_NEEDED_PICKEM],
    },
    [PEM_BIG_TYPE_ID]: {
        label: "PEM Big Tournament",
        longLabel: "Pro Extreme Masters Big Tournament",
        sizeWord: "Big",
        mainEventCount: 16,
        qualifierCount: 32,
        secondEvent: "ecl",
        stage1: true,
        mainShape: "groups",
        playoffsKind: "pemBig",
        winsKey: "pemBigWins",
        statsKeyPrefix: "pemBig",
        hallIdPrefix: "pem-big",
        neededPickem: [PEM_BIG_MIN_NEEDED_PICKEM, PEM_BIG_MAX_NEEDED_PICKEM],
    },
    [FIVEFOLD_MASTERS_TYPE_ID]: {
        label: "Fivefold Masters",
        longLabel: "Fivefold Masters",
        sizeWord: "Big",
        twinOf: PEM_BIG_TYPE_ID,
        mainEventCount: 16,
        qualifierCount: 32,
        secondEvent: "ecl",
        stage1: true,
        mainShape: "fivefold",
        playoffsKind: null,
        winsKey: "fivefoldWins",
        statsKeyPrefix: "fivefold",
        hallIdPrefix: "fivefold-masters",
        neededPickem: [PEM_BIG_MIN_NEEDED_PICKEM, PEM_BIG_MAX_NEEDED_PICKEM],
    },
    [NIGHTFALL_MASTERS_TYPE_ID]: {
        label: "Nightfall Masters",
        longLabel: "Nightfall Masters",
        sizeWord: "Small",
        twinOf: PEM_SMALL_TYPE_ID,
        mainEventCount: 12,
        qualifierCount: 32,
        secondEvent: "cst",
        stage1: false,
        mainShape: "nightfall",
        playoffsKind: "nightfall",
        winsKey: "nightfallWins",
        statsKeyPrefix: "nightfall",
        hallIdPrefix: "nightfall-masters",
        neededPickem: [PEM_MIN_NEEDED_PICKEM, PEM_MAX_NEEDED_PICKEM],
    },
};

export const pemHudOf = (type) => (type === FIVEFOLD_MASTERS_TYPE_ID ? "official" : type === NIGHTFALL_MASTERS_TYPE_ID ? "nightfall" : "pem");

export const isPemBigClassType = (type) => type === PEM_BIG_TYPE_ID || type === FIVEFOLD_MASTERS_TYPE_ID;

export const isPemTwinType = (type) => type === FIVEFOLD_MASTERS_TYPE_ID || type === NIGHTFALL_MASTERS_TYPE_ID;

export const isPemSeriesType = (type) => Object.hasOwn(PEM_SERIES, type);

export const getPemSeriesConfig = (type) => PEM_SERIES[type] ?? PEM_SERIES[PEM_SMALL_TYPE_ID];
