import {
    makeBracketMatch,
    advanceBracket,
    canOpenBracketMatch,
    findCurrentBracketMatch,
    findNextBracketMatch,
    isBracketFinished,
    bracketMatchPoints,
    getMatchWinnerTeam,
    getMatchLoserTeam,
} from "./brackets.js";
import { bracketOrder } from "./playoffs.js";
import { ECL_STAGE_ORDER, ECL_ROUTES, ECL_COLUMN_TITLES, eclSlotSource } from "./ecl.jsx";
import { toBaseTeam } from "./teams.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { STORMDRAFT_CLASH_TYPE_ID } from "./tournamentTypes.jsx";

export { STORMDRAFT_CLASH_TYPE_ID };

export const CLASH_FIELD = 12;
export const CLASH_STAGES = ECL_STAGE_ORDER;
const CLASH_SIZES = { uo: 8, uqf: 4, lr1: 4, lr2: 4, lr3: 2, usf: 2, lsf: 2, lf: 1, uf: 1, cf: 1, gf: 1 };

export const CLASH_STAGE_LABELS = {
    uo: "Opening Round",
    uqf: "Upper Quarterfinal",
    usf: "Upper Semifinal",
    uf: "Upper Final",
    lr1: "Lower Round 1",
    lr2: "Lower Round 1",
    lr3: "Lower Round 2",
    lsf: "Lower Semifinal",
    lf: "Lower Final",
    cf: "Consolidation Final",
    gf: "Grand Final",
};

export const CLASH_COLUMN_TITLES = { ...ECL_COLUMN_TITLES, lr2: "Lower Round 1", lr3: "Lower Round 2" };

const CLASH_BEST_OF = { uo: 3, uqf: 3, lr1: 3, lr2: 3, lr3: 3, usf: 3, lsf: 3, uf: 5, lf: 5, cf: 5, gf: 7 };

export const getBestOfForClash = (stage) => CLASH_BEST_OF[stage] ?? 3;

export const isSingleClashStage = (stage) => CLASH_SIZES[stage] === 1;

export const CLASH_RATING_WEIGHTS = { uo: 1.12, uqf: 1.28, lr1: 1.08, lr2: 1.12, lr3: 1.2, usf: 1.6, lsf: 1.5, uf: 1.9, lf: 1.8, cf: 2.1, gf: 4.0 };
export const CLASH_BATTLE_STAKES = { uo: 0.3, uqf: 0.4, lr1: 0.3, lr2: 0.3, lr3: 0.4, usf: 0.55, lsf: 0.55, uf: 0.7, lf: 0.65, cf: 0.8, gf: 1 };
export const CLASH_BIG_STAGE_GAINS = { usf: { winner: 3 }, lsf: { winner: 3 }, uf: { winner: 4 }, lf: { winner: 4, loser: 3 }, cf: { winner: 5, loser: 4 }, gf: { winner: 6, loser: 5 } };
export const CLASH_UPPER_STAGES = ["uo", "uqf", "usf", "uf", "gf"];
export const CLASH_ELIMINATION_STAGES = ["lr2", "lr3", "lsf", "lf", "cf", "gf"];

const mk = (stage, i) => makeBracketMatch(`sdc-${stage}-${i + 1}`, "C", stage);

const markBye = (bracket, stage, idx, team) => {
    const arr = [...bracket[stage]];
    arr[idx] = { ...arr[idx], played: true, bye: true, winnerTeamId: team.id, loserTeamId: null };
    bracket[stage] = arr;
    advanceBracket(ECL_ROUTES, bracket, stage, idx, team, null);
};

const isSourceEmpty = (bracket, stage, idx, slotKey) => {
    const source = eclSlotSource(stage, idx, slotKey);
    if (!source) return false;
    const match = bracket?.[source.stage]?.[source.idx];
    if (!match?.played) return false;
    return !(source.want === "loser" ? getMatchLoserTeam(match) : getMatchWinnerTeam(match));
};

const resolveByes = (bracket) => {
    let changed = true;
    while (changed) {
        changed = false;
        CLASH_STAGES.forEach((stage) => {
            (bracket[stage] || []).forEach((match, idx) => {
                if (match.played || (match.slotA && match.slotB) || (!match.slotA && !match.slotB)) return;
                const emptySlot = match.slotA ? "slotB" : "slotA";
                if (!isSourceEmpty(bracket, stage, idx, emptySlot)) return;
                markBye(bracket, stage, idx, match.slotA ?? match.slotB);
                changed = true;
            });
        });
    }
    return bracket;
};

export const buildStormdraftClash = (teams12, extra = {}) => {
    const field = teams12.slice(0, CLASH_FIELD).map(toBaseTeam);
    const bracket = { group: "C", teams: field, size: CLASH_FIELD };
    CLASH_STAGES.forEach((stage) => {
        bracket[stage] = Array.from({ length: CLASH_SIZES[stage] }, (_, i) => mk(stage, i));
    });
    bracketOrder.forEach(([a, b], i) => {
        bracket.uo[i].slotA = field[a] ?? null;
        bracket.uo[i].slotB = field[b] ?? null;
    });
    bracketOrder.forEach(([a, b], i) => {
        if (a < CLASH_FIELD && b >= CLASH_FIELD && field[a]) markBye(bracket, "uo", i, field[a]);
    });
    resolveByes(bracket);
    return { ...extra, kind: "sdClash", phase: "bracket", teams: field, bracket };
};

const withHeadStart = (bracket) => {
    const gf = bracket.gf?.[0];
    if (!gf || gf.played || !gf.slotA || !gf.slotB || gf.headStart) return bracket;
    const ufWinner = getMatchWinnerTeam(bracket.uf?.[0]);
    if (!ufWinner) return bracket;
    const side = String(gf.slotA.id) === String(ufWinner.id) ? "slotA" : "slotB";
    return { ...bracket, gf: [{ ...gf, headStart: side }] };
};

export const locateClashMatch = (ev, matchId) => {
    for (const stage of CLASH_STAGES) {
        const idx = (ev?.bracket?.[stage] || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "bracket", group: "C", stage, idx, match: ev.bracket[stage][idx] };
    }
    return null;
};

export const updateClashMatch = (ev, matchId, update) => {
    const spot = locateClashMatch(ev, matchId);
    if (!spot) return ev;
    const arr = [...ev.bracket[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return { ...ev, bracket: { ...ev.bracket, [spot.stage]: arr } };
};

export const advanceClash = (ev, spot, winner, loser) => {
    const holder = { ...ev.bracket };
    CLASH_STAGES.forEach((stage) => {
        holder[stage] = [...(holder[stage] || [])];
    });
    advanceBracket(ECL_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    resolveByes(holder);
    return { ...ev, bracket: withHeadStart(holder) };
};

export const progressClash = (ev) => (ev?.phase === "bracket" && isBracketFinished(CLASH_STAGES, ev.bracket) ? { ...ev, phase: "done" } : ev);

export const canOpenClashMatch = (ev, holder, stage, idx) => ev?.phase === "bracket" && !holder?.[stage]?.[idx]?.bye && canOpenBracketMatch(CLASH_STAGES, holder, stage, idx);

export const findCurrentClashMatch = (ev) => (ev?.phase === "bracket" ? findCurrentBracketMatch(CLASH_STAGES, ev.bracket) : null);

export const findNextClashMatch = (holder, current) => findNextBracketMatch(CLASH_STAGES, holder, current);

export const getClashMatches = (ev) => CLASH_STAGES.flatMap((stage) => ev?.bracket?.[stage] || []).filter((match) => !match.bye);

export const clashMatchPoints = (match) => bracketMatchPoints(match, getBestOfForClash(match?.stage));

export const getClashResults = (ev) => ({
    winner: getMatchWinnerTeam(ev?.bracket?.gf?.[0]),
    runnerUp: getMatchLoserTeam(ev?.bracket?.gf?.[0]),
    thirdPlace: getMatchLoserTeam(ev?.bracket?.cf?.[0]),
    fourthPlace: getMatchLoserTeam(ev?.bracket?.lf?.[0]),
});

export const getClashPlaces = (ev) => {
    const r = getClashResults(ev);
    const losersOf = (stage) => (ev?.bracket?.[stage] || []).filter((m) => !m.bye).map(getMatchLoserTeam).filter(Boolean);
    return [r.winner, r.runnerUp, r.thirdPlace, r.fourthPlace, ...losersOf("lsf"), ...losersOf("lr3"), ...losersOf("lr2")].filter(Boolean);
};

export const CLASH_PICKEM_ROUNDS = [
    { stage: "uo", label: "Opening Rounds", total: 4 },
    { stage: "uqf", label: "Upper Quarterfinals", total: 4 },
    { stage: "lr2", label: "Lower Rounds 1", total: 4 },
    { stage: "lr3", label: "Lower Rounds 2", total: 2 },
    { stage: "usf", label: "Upper Semifinals", total: 2 },
    { stage: "lsf", label: "Lower Semifinals", total: 2 },
    { stage: "lf", label: "the Lower Final", total: 1 },
    { stage: "uf", label: "the Upper Final", total: 1 },
    { stage: "cf", label: "the Consolidation Final", total: 1 },
    { stage: "gf", label: "the Grand Final", total: 1 },
].map((round) => ({ ...round, key: `sdc_${round.stage}` }));

const OUT = "flies out of the Stormdraft Clash";

export const getClashStakeTexts = (stage) => {
    switch (stage) {
        case "uo": return { winner: <>goes to the <b>Upper Quarterfinals</b></>, loser: <>drops to <b>Lower Round 1</b></> };
        case "uqf": return { winner: <>goes to the <b>Upper Semifinals</b></>, loser: <>drops to <b>Lower Round 1</b></> };
        case "usf": return { winner: <>goes to the <b>Upper Final</b></>, loser: <>drops to the <b>Lower Semifinals</b></> };
        case "uf": return { winner: <>goes to the <b>Grand Final</b> and starts it <b>one set up</b></>, loser: <>drops to the <b>Consolidation Final</b></> };
        case "lr2": return { winner: <>goes to <b>Lower Round 2</b></>, loser: OUT };
        case "lr3": return { winner: <>goes to the <b>Lower Semifinals</b></>, loser: OUT };
        case "lsf": return { winner: <>goes to the <b>Lower Final</b></>, loser: OUT };
        case "lf": return { winner: <>goes to the <b>Consolidation Final</b></>, loser: <>finishes <b>4th</b></> };
        case "cf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>earns <b>Third Place Medal</b>!</> };
        case "gf": return { winner: <><b>WINS</b> the Stormdraft Clash!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const CLASH_CONNECTOR_SOURCE = eclSlotSource;

export const getRandomClashNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.clash);

export const clashMatchNumberOf = (ev, matchId) => {
    const spot = locateClashMatch(ev, matchId);
    if (!spot || isSingleClashStage(spot.stage)) return null;
    return (ev.bracket[spot.stage] || []).slice(0, spot.idx + 1).filter((match) => !match.bye).length;
};

export const clashOps = {
    event: "sdClash",
    typeId: STORMDRAFT_CLASH_TYPE_ID,
    prefix: "sdc",
    main: true,
    hud: "swc",
    qualifiedCount: 0,
    winsKey: "clashWins",
    locate: locateClashMatch,
    update: updateClashMatch,
    advance: advanceClash,
    progress: progressClash,
    matches: getClashMatches,
    places: getClashPlaces,
    results: getClashResults,
    bestOf: getBestOfForClash,
    matchPoints: clashMatchPoints,
    isSingle: isSingleClashStage,
    stakeTexts: getClashStakeTexts,
    stageLabels: CLASH_STAGE_LABELS,
    ratingWeights: CLASH_RATING_WEIGHTS,
    battleStakes: CLASH_BATTLE_STAKES,
    bigStageGains: CLASH_BIG_STAGE_GAINS,
    upperStages: CLASH_UPPER_STAGES,
    eliminationStages: CLASH_ELIMINATION_STAGES,
    pickemRounds: CLASH_PICKEM_ROUNDS,
    matchNumberOf: clashMatchNumberOf,
};
