import {
    makeBracketMatch,
    canOpenBracketMatch,
    findCurrentBracketMatch,
    findNextBracketMatch,
    advanceBracket,
    isBracketFinished,
    bracketMatchPoints,
    getMatchWinnerTeam,
    getMatchLoserTeam,
} from "./brackets.js";
import { bracketOrder } from "./playoffs.js";
import { ECL_STAGE_ORDER, ECL_ROUTES, ECL_COLUMN_TITLES, eclStageLabel, isSingleEclStage, eclSlotSource } from "./ecl.jsx";
import { toBaseTeam } from "./teams.js";
import { NIGHTFALL_PLAYOFFS_BEST_OF } from "./pemConfig.js";
import { FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID } from "./tournamentTypes.jsx";

export { FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID };

export const FM_STAGE_ORDER = ECL_STAGE_ORDER;
export const FM_COLUMN_TITLES = ECL_COLUMN_TITLES;

export const FM_GROUP = "M";

export const fivefoldSlotSource = eclSlotSource;

const FM_STAGE_SIZES = { uo: 8, uqf: 4, lr1: 4, lr2: 4, lr3: 2, usf: 2, lsf: 2, lf: 1, uf: 1, cf: 1, gf: 1 };

const FM_BEST_OF = { uo: 3, uqf: 3, lr1: 3, lr2: 3, lr3: 3, usf: 5, lsf: 5, uf: 7, lf: 7, cf: 7, gf: 9 };

export const getBestOfForFivefoldMain = (stage) => FM_BEST_OF[stage] ?? 3;

export const fivefoldStageLabel = (stage) => eclStageLabel(stage);

export const isSingleFivefoldStage = (stage) => isSingleEclStage(stage);

export const FM_RATING_WEIGHTS = { uo: 1.49, uqf: 1.71, lr1: 1.4, lr2: 1.55, lr3: 1.62, usf: 2.25, lsf: 2.1, uf: 2.7, lf: 2.5, cf: 2.93, gf: 4.5 };
export const FM_BATTLE_STAKES = { uo: 0.35, uqf: 0.45, lr1: 0.35, lr2: 0.4, lr3: 0.45, usf: 0.6, lsf: 0.6, uf: 0.75, lf: 0.7, cf: 0.8, gf: 1 };
export const FM_BIG_STAGE_GAINS = {
    usf: { winner: 4 },
    lsf: { winner: 4 },
    uf: { winner: 5 },
    lf: { winner: 5, loser: 4 },
    cf: { winner: 6, loser: 5 },
    gf: { winner: 8, loser: 7 },
};
export const FM_UPPER_STAGES = ["uo", "uqf", "usf", "uf", "gf"];
export const FM_ELIMINATION_STAGES = ["lr1", "lr2", "lr3", "lsf", "lf", "cf", "gf"];

export const buildFivefoldMain = (teams16) => {
    const bracket = { group: "M", teams: teams16.map(toBaseTeam) };
    FM_STAGE_ORDER.forEach((stage) => {
        bracket[stage] = Array.from({ length: FM_STAGE_SIZES[stage] }, (_, i) =>
            makeBracketMatch(`fm-${stage}-${i + 1}`, "M", stage)
        );
    });
    bracketOrder.forEach(([a, b], i) => {
        bracket.uo[i].slotA = bracket.teams[a] ?? null;
        bracket.uo[i].slotB = bracket.teams[b] ?? null;
    });
    return bracket;
};

export const canOpenFivefoldMatch = (bracket, stage, idx) => canOpenBracketMatch(FM_STAGE_ORDER, bracket, stage, idx);

export const findCurrentFivefoldMatch = (bracket) => findCurrentBracketMatch(FM_STAGE_ORDER, bracket);

export const findNextFivefoldMatch = (bracket, current) => findNextBracketMatch(FM_STAGE_ORDER, bracket, current);

export const advanceFivefoldMain = (bracket, stage, idx, winner, loser) => advanceBracket(ECL_ROUTES, bracket, stage, idx, winner, loser);

export const isFivefoldMainFinished = (bracket) => !!bracket && isBracketFinished(FM_STAGE_ORDER, bracket);

export const getFivefoldMatches = (bracket) => FM_STAGE_ORDER.flatMap((stage) => bracket?.[stage] || []);

export const fivefoldMatchPoints = (match) => bracketMatchPoints(match, getBestOfForFivefoldMain(match?.stage));

export const FM_PICKEM_ROUNDS = [
    { stage: "uo", label: "Upper Round 1" },
    { stage: "uqf", label: "Upper Quarterfinals" },
    { stage: "lr1", label: "Lower Rounds 1" },
    { stage: "lr2", label: "Lower Rounds 2" },
    { stage: "lr3", label: "Lower Rounds 3" },
    { stage: "usf", label: "Upper Semifinals" },
    { stage: "lsf", label: "Lower Semifinals" },
    { stage: "lf", label: "the Lower Final" },
    { stage: "uf", label: "the Upper Final" },
    { stage: "cf", label: "the Consolidation Final" },
    { stage: "gf", label: "the Grand Final" },
].map((round) => ({ ...round, key: `fm_${round.stage}`, total: FM_STAGE_SIZES[round.stage] }));

const FM_ELIMINATED_TEXT = "flies out of this tournament";

export const getFivefoldStakeTexts = (stage) => {
    switch (stage) {
        case "uo": return { winner: <>goes to <b>Upper Quarterfinals</b></>, loser: <>drops to <b>Lower Round 1</b></> };
        case "uqf": return { winner: <>goes to <b>Upper Semifinals</b></>, loser: <>drops to <b>Lower Round 2</b></> };
        case "usf": return { winner: <>goes to the <b>Upper Final</b></>, loser: <>drops to <b>Lower Semifinals</b></> };
        case "uf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>drops to the <b>Consolidation Final</b></> };
        case "lr1": return { winner: <>goes to <b>Lower Round 2</b></>, loser: FM_ELIMINATED_TEXT };
        case "lr2": return { winner: <>goes to <b>Lower Round 3</b></>, loser: FM_ELIMINATED_TEXT };
        case "lr3": return { winner: <>goes to <b>Lower Semifinals</b></>, loser: FM_ELIMINATED_TEXT };
        case "lsf": return { winner: <>goes to the <b>Lower Final</b></>, loser: FM_ELIMINATED_TEXT };
        case "lf": return { winner: <>goes to the <b>Consolidation Final</b></>, loser: <>finishes <b>4th</b></> };
        case "cf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>earns <b>Third Place Medal</b>!</> };
        case "gf": return { winner: <><b>WINS</b> the Fivefold Masters!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const getFivefoldResults = (bracket) => ({
    winner: getMatchWinnerTeam(bracket?.gf?.[0]),
    runnerUp: getMatchLoserTeam(bracket?.gf?.[0]),
    thirdPlace: getMatchLoserTeam(bracket?.cf?.[0]),
    fourthPlace: getMatchLoserTeam(bracket?.lf?.[0]),
});

export const getFivefoldPlaces = (bracket) => {
    const results = getFivefoldResults(bracket);
    const losersOf = (stage) => (bracket?.[stage] || []).map(getMatchLoserTeam).filter(Boolean);
    return [results.winner, results.runnerUp, results.thirdPlace, results.fourthPlace, ...losersOf("lsf"), ...losersOf("lr3"), ...losersOf("lr2"), ...losersOf("lr1")].filter(Boolean);
};

const shuffle = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

export const NIGHTFALL_GROUPS = ["A", "B", "C", "D"];

export { NIGHTFALL_PLAYOFFS_BEST_OF };

const NIGHTFALL_QF_PAIRS = [["A", "B"], ["C", "D"], ["B", "A"], ["D", "C"]];

export const splitNightfallGroups = (teams16) => {
    const base = teams16.map(toBaseTeam);
    const pots = [0, 1, 2, 3].map((p) => shuffle(base.slice(p * 4, p * 4 + 4)));
    return Object.fromEntries(NIGHTFALL_GROUPS.map((group, g) => [group, pots.map((pot) => pot[g]).filter(Boolean)]));
};

export const nightfallGroupPlaces = (bracket) => [getMatchWinnerTeam(bracket?.uf?.[0]), getMatchWinnerTeam(bracket?.lr2?.[0])];

export const isNightfallGroupsFinished = (stage1) => !!stage1 && NIGHTFALL_GROUPS.every((group) => isBracketFinished(["uo", "lr1", "uf", "lr2"], stage1[group]));

const makeNightfallPlayoffsMatch = (stage, i, slotA = null, slotB = null) => ({
    id: `${stage}-${i + 1}`,
    stage,
    pem: true,
    nightfall: true,
    slotA,
    slotB,
    played: false,
    scoreLeft: null,
    scoreRight: null,
    winnerTeamId: null,
    loserTeamId: null,
    pickTeamId: null,
    setHistory: [],
});

export const buildNightfallPlayoffs = (stage1) => {
    const seed = (team) => (team ? toBaseTeam(team) : null);
    return {
        kind: "nightfall",
        ro16: [],
        qf: NIGHTFALL_QF_PAIRS.map(([first, second], i) => makeNightfallPlayoffsMatch("qf", i, seed(nightfallGroupPlaces(stage1?.[first])[0]), seed(nightfallGroupPlaces(stage1?.[second])[1]))),
        sf: [0, 1].map((i) => makeNightfallPlayoffsMatch("sf", i)),
        thirdPlace: [makeNightfallPlayoffsMatch("thirdPlace", 0)],
        gf: [makeNightfallPlayoffsMatch("gf", 0)],
    };
};

export const getNightfallStage1StakeTexts = (stage) => {
    switch (stage) {
        case "uo": return { winner: <>goes to the <b>Winners&apos; Match</b></>, loser: <>drops to the <b>Elimination Match</b></> };
        case "uf": return { winner: <>wins the group and goes to <b>Quarterfinals</b></>, loser: <>drops to the <b>Decider Match</b></> };
        case "lr1": return { winner: <>goes to the <b>Decider Match</b></>, loser: "flies out of this tournament" };
        case "lr2": return { winner: <>finishes 2nd and goes to <b>Quarterfinals</b></>, loser: "flies out of this tournament" };
        default: return { winner: null, loser: null };
    }
};
