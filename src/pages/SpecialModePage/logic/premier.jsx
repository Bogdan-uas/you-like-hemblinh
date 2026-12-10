import { clashOps } from "./clash.jsx";
import { northlightOps } from "./northlight.jsx";
import { lotusOps, lotusChallengerOps } from "./lotus.jsx";
import { eloOps } from "./eloClash.jsx";
import { fortuneOps } from "./fortune.jsx";
import { compassOps } from "./compass.jsx";
import { islandOps } from "./clutchIsland.jsx";
import { getTournamentTypeConfig, PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "./tournamentTypes.jsx";
import { buildBracketRoutes, buildBracketConnectorLinks, advanceBracket, makeBracketMatch, canOpenBracketMatch, findCurrentBracketMatch, findNextBracketMatch, isBracketFinished, getMatchWinnerTeam, getMatchLoserTeam, bracketMatchPoints } from "./brackets.js";
import { toBaseTeam } from "./teams.js";

export const PREMIER_GROUP_KEYS = ["A", "B", "C", "D"];
export const PREMIER_FINAL_GROUP_KEYS = ["A", "B"];

export const PREMIER_GROUPS_FIELD = 16;
export const PREMIER_SHOWDOWN_DIRECT = { from: 16, to: 22 };
export const PREMIER_WORLD_FIELD = 8;

export const PREMIER_EVENTS = {
    groups: "pmsGroups",
    showdown: "pmsShowdown",
    final: "pmsFinal",
    world: "pmWorld",
};

export const PREMIER_BEST_OF = {
    groups: { opening: 3, upperFinal: 3, lowerFinal: 3, consolidation: 3, groupFinal: 5, qualification: 5 },
    showdown: { round16: 3, quarterfinal: 3, semifinal: 3 },
    final: { opening: 3, upperFinal: 3, lowerFinal: 3, quarterfinal: 5, semifinal: 5, third: 5, grandFinal: 7 },
    world: { opening: 3, upperFinal: 3, lowerFinal: 3, quarterfinal: 5, semifinal: 7, third: 7, grandFinal: 9 },
};

const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
};

export const drawPotGroups = (teams, keys) => {
    const size = keys.length;
    const pots = Array.from({ length: Math.ceil(teams.length / size) }, (_, p) => shuffle(teams.slice(p * size, p * size + size)));
    return Object.fromEntries(keys.map((key, i) => [key, pots.map((pot) => pot[i]).filter(Boolean)]));
};

const recordOf = (records, event, type = null) =>
    [...(records || [])].reverse().find((record) => record?.event === event && (!type || (Array.isArray(type) ? type.includes(record.type) : record.type === type))) ?? null;

const winnerOf = (record) => record?.results?.winner ?? null;

export const premierGroupsSeeds = (sortedBase) => {
    const field = sortedBase.slice(0, PREMIER_GROUPS_FIELD);
    return { field, groups: drawPotGroups(field, PREMIER_GROUP_KEYS) };
};

export const premierShowdownSeeds = (sortedBase, records) => {
    const groupsRecord = recordOf(records, PREMIER_EVENTS.groups);
    return {
        direct: sortedBase.slice(PREMIER_SHOWDOWN_DIRECT.from, PREMIER_SHOWDOWN_DIRECT.to),
        fromGroups: groupsRecord ? groupsRecord.eliminated || [] : null,
    };
};

export const premierShowdownField = (sortedBase, records) => {
    const seeds = premierShowdownSeeds(sortedBase, records);
    const fromGroups = seeds.fromGroups ?? sortedBase.slice(6, PREMIER_GROUPS_FIELD);
    const ids = new Set(fromGroups.map((team) => String(team.id)));
    const direct = seeds.direct.filter((team) => !ids.has(String(team.id)));
    const order = new Map(sortedBase.map((team, index) => [String(team.id), index]));
    const field = [...fromGroups, ...direct].sort((a, b) => (order.get(String(a.id)) ?? 999) - (order.get(String(b.id)) ?? 999));
    return { fromGroups, direct, field };
};

export const premierFinalSeeds = (records) => {
    const groupsRecord = recordOf(records, PREMIER_EVENTS.groups);
    const showdownRecord = recordOf(records, PREMIER_EVENTS.showdown);
    return {
        fromGroups: groupsRecord ? groupsRecord.qualifiers || [] : null,
        fromShowdown: showdownRecord ? showdownRecord.qualifiers || [] : null,
    };
};

export const PREMIER_WORLD_SPOTS = [
    { key: "final", label: "Premier Season Final winner", event: PREMIER_EVENTS.final, type: null },
    { key: "pemBig", label: "PEM Big Tournament or Fivefold Masters winner", event: "main", type: [PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID] },
    { key: "pemSmall", label: "PEM Small Tournament or Nightfall Masters winner", event: "main", type: [PEM_SMALL_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID] },
];

export const premierWorldSeeds = (sortedBase, records) => {
    const spots = PREMIER_WORLD_SPOTS.map((spot) => {
        const record = recordOf(records, spot.event, spot.type);
        return { ...spot, label: record && Array.isArray(spot.type) ? `${getTournamentTypeConfig(record.type).label} winner` : spot.label, team: winnerOf(record) };
    });
    const qualified = [];
    const seen = new Set();
    spots.forEach((spot) => {
        if (!spot.team || seen.has(String(spot.team.id))) return;
        seen.add(String(spot.team.id));
        qualified.push(spot.team);
    });
    const pending = spots.filter((spot) => !spot.team).length;
    const fill = sortedBase.filter((team) => !seen.has(String(team.id))).slice(0, Math.max(0, PREMIER_WORLD_FIELD - qualified.length - pending));
    return { spots, qualified, pending, fill };
};

const mkMatch = (id, group, stage, slotA = null, slotB = null, extra = {}) => ({ ...makeBracketMatch(id, group, stage, extra), slotA, slotB });

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const PMS_GROUPS_ELIMINATED = "is out of the Premier Season Groups";
const PMS_TO_SHOWDOWN = <>drops to the <b>Premier Season Showdown</b></>;

export const PMS_GROUP_STAGES = ["uo", "uf", "lf", "cf", "gf"];
const PMS_GROUP_SIZES = { uo: 2, uf: 1, lf: 1, cf: 1, gf: 1 };

export const premierGroupSlotSource = (stage, idx, slotKey) => {
    const second = slotKey === "slotB";
    switch (stage) {
        case "uf": return { stage: "uo", idx: second ? 1 : 0, want: "winner" };
        case "lf": return { stage: "uo", idx: second ? 1 : 0, want: "loser" };
        case "cf": return second ? { stage: "lf", idx: 0, want: "winner" } : { stage: "uf", idx: 0, want: "loser" };
        case "gf": return second ? { stage: "cf", idx: 0, want: "winner" } : { stage: "uf", idx: 0, want: "winner" };
        default: return null;
    }
};

const PMS_GROUP_ROUTES = buildBracketRoutes(PMS_GROUP_STAGES, PMS_GROUP_SIZES, premierGroupSlotSource);

export const PMS_GROUP_CONNECTOR_LINKS = buildBracketConnectorLinks(PMS_GROUP_STAGES, PMS_GROUP_SIZES, premierGroupSlotSource);
export const PMS_QUALIFICATION_PAIRS = [["A", "B"], ["C", "D"]];

const buildPremierGslGroup = (group, teams4) => {
    const bracket = { group, teams: teams4.map((team) => (team ? toBaseTeam(team) : null)) };
    PMS_GROUP_STAGES.forEach((stage) => {
        bracket[stage] = (stage === "uo" ? [0, 1] : [0]).map((i) => mkMatch(`pmsg${group}-${stage}-${i + 1}`, group, stage));
    });
    [[0, 3], [1, 2]].forEach(([a, b], i) => {
        bracket.uo[i].slotA = bracket.teams[a] ?? null;
        bracket.uo[i].slotB = bracket.teams[b] ?? null;
    });
    return bracket;
};

export const buildPremierGroups = (groups, extra = {}) => {
    const built = Object.fromEntries(PREMIER_GROUP_KEYS.map((key) => [key, buildPremierGslGroup(key, groups[key] || [])]));
    return {
        ...extra,
        phase: "groups",
        teams: PREMIER_GROUP_KEYS.flatMap((key) => built[key].teams).filter(Boolean),
        groups: built,
        qualification: null,
        qualified: [],
        eliminated: [],
    };
};

const groupWinner = (bracket) => getMatchWinnerTeam(bracket?.gf?.[0]);
const groupRunnerUp = (bracket) => getMatchLoserTeam(bracket?.gf?.[0]);

const isPremierGroupStageFinished = (pg) => PREMIER_GROUP_KEYS.every((key) => isBracketFinished(PMS_GROUP_STAGES, pg?.groups?.[key]));

export const isPremierGroupsFinished = (pg) => !!pg?.qualification && (pg.qualification.qm || []).every((match) => match.played);

const buildQualification = (groups) => ({
    group: "Q",
    qm: PMS_QUALIFICATION_PAIRS.map(([first, second], i) =>
        mkMatch(`pmsgQ-qm-${i + 1}`, "Q", "qm", toBaseTeam(groupRunnerUp(groups[first])), toBaseTeam(groupRunnerUp(groups[second])), { pair: [first, second] }),
    ),
});

export const getPremierGroupsQualifiers = (pg) => [
    ...PREMIER_GROUP_KEYS.map((key) => groupWinner(pg?.groups?.[key])),
    ...(pg?.qualification?.qm || []).map(getMatchWinnerTeam),
].filter(Boolean);

export const progressPremierGroups = (pg) => {
    if (pg.phase === "groups" && isPremierGroupStageFinished(pg)) return { ...pg, phase: "qualification", qualification: buildQualification(pg.groups) };
    if (pg.phase === "qualification" && isPremierGroupsFinished(pg)) {
        const qualified = getPremierGroupsQualifiers(pg).map(toBaseTeam);
        const ids = new Set(qualified.map((team) => String(team.id)));
        return { ...pg, phase: "done", qualified, eliminated: pg.teams.filter((team) => !ids.has(String(team.id))).map(toBaseTeam) };
    }
    return pg;
};

const premierGroupsHolders = (pg) =>
    [
        ...PREMIER_GROUP_KEYS.map((group) => ({ section: "groups", group, holder: pg?.groups?.[group], stages: PMS_GROUP_STAGES })),
        { section: "qualification", group: "Q", holder: pg?.qualification, stages: ["qm"] },
    ].filter(({ holder }) => !!holder);

export const getPremierGroupsMatches = (pg) => premierGroupsHolders(pg).flatMap(({ holder, stages }) => stages.flatMap((stage) => holder?.[stage] || []));

export const locatePremierGroupsMatch = (pg, matchId) => {
    for (const { section, group, holder, stages } of premierGroupsHolders(pg)) {
        for (const stage of stages) {
            const idx = (holder?.[stage] || []).findIndex((match) => match.id === matchId);
            if (idx >= 0) return { section, group, stage, idx, match: holder[stage][idx] };
        }
    }
    return null;
};

const holderOf = (pg, section, group) => (section === "qualification" ? pg.qualification : pg.groups?.[group]);

const patchHolder = (pg, section, group, holder) => (section === "qualification" ? { ...pg, qualification: holder } : { ...pg, groups: { ...pg.groups, [group]: holder } });

export const updatePremierGroupsMatch = (pg, matchId, update) => {
    const spot = locatePremierGroupsMatch(pg, matchId);
    if (!spot) return pg;
    const holder = holderOf(pg, spot.section, spot.group);
    const arr = [...holder[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return patchHolder(pg, spot.section, spot.group, { ...holder, [spot.stage]: arr });
};

export const advancePremierGroups = (pg, spot, winner, loser) => {
    if (spot.section === "qualification") return pg;
    const holder = { ...holderOf(pg, spot.section, spot.group) };
    PMS_GROUP_STAGES.forEach((stage) => {
        holder[stage] = [...holder[stage]];
    });
    advanceBracket(PMS_GROUP_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    return patchHolder(pg, spot.section, spot.group, holder);
};

const orderOf = (section) => (section === "qualification" ? ["qm"] : PMS_GROUP_STAGES);

export const premierGroupsSlotSource = (section) => (section === "groups" ? premierGroupSlotSource : () => null);

export const canOpenPremierGroupsMatch = (pg, section, holder, stage, idx) =>
    (section === "qualification" ? pg?.phase === "qualification" : pg?.phase === "groups") && canOpenBracketMatch(orderOf(section), holder, stage, idx);

export const findCurrentPremierGroupsMatch = (pg, group = null) => {
    if (pg?.phase === "qualification") return findCurrentBracketMatch(["qm"], pg.qualification);
    if (pg?.phase === "groups") return group ? findCurrentBracketMatch(PMS_GROUP_STAGES, pg.groups?.[group]) : null;
    return null;
};

export const findNextPremierGroupsMatch = (holder, section, current) => findNextBracketMatch(orderOf(section), holder, current);

const PMS_GROUPS_BEST_OF = {
    uo: PREMIER_BEST_OF.groups.opening,
    uf: PREMIER_BEST_OF.groups.upperFinal,
    lf: PREMIER_BEST_OF.groups.lowerFinal,
    cf: PREMIER_BEST_OF.groups.consolidation,
    gf: PREMIER_BEST_OF.groups.groupFinal,
    qm: PREMIER_BEST_OF.groups.qualification,
};

export const getBestOfForPremierGroups = (stage) => PMS_GROUPS_BEST_OF[stage] ?? 3;

export const premierGroupsMatchPoints = (match) => bracketMatchPoints(match, getBestOfForPremierGroups(match?.stage));

export const isSinglePremierGroupsStage = (stage) => ["uf", "lf", "cf", "gf"].includes(stage);

export const getPremierGroupsPlaces = (pg) => {
    const losersOf = (holders, stage) => holders.flatMap((holder) => (holder?.[stage] || []).map(getMatchLoserTeam).filter(Boolean));
    const groups = PREMIER_GROUP_KEYS.map((group) => pg?.groups?.[group]);
    return [...getPremierGroupsQualifiers(pg), ...losersOf([pg?.qualification], "qm"), ...losersOf(groups, "cf"), ...losersOf(groups, "lf")];
};

export const PMS_GROUPS_STAGE_LABELS = { uo: "Opening Round", uf: "Upper Final", lf: "Lower Final", cf: "Consolidation Final", gf: "Group Final", qm: "Qualification Match" };

export const PMS_GROUPS_RATING_WEIGHTS = { uo: 0.66, uf: 0.72, lf: 0.66, cf: 0.72, gf: 0.82, qm: 0.84 };
export const PMS_GROUPS_BATTLE_STAKES = { uo: 0.16, uf: 0.24, lf: 0.18, cf: 0.26, gf: 0.38, qm: 0.42 };
export const PMS_GROUPS_BIG_STAGE_GAINS = { gf: { winner: 2 }, qm: { winner: 2 } };
export const PMS_GROUPS_UPPER_STAGES = ["uo", "uf", "gf", "qm"];
export const PMS_GROUPS_ELIMINATION_STAGES = ["lf", "cf", "qm"];

export const PMS_GROUPS_PICKEM_ROUNDS = [
    { stage: "uo", label: "Opening Rounds", total: 8 },
    { stage: "uf", label: "Upper Finals", total: 4 },
    { stage: "lf", label: "Lower Finals", total: 4 },
    { stage: "cf", label: "Consolidation Finals", total: 4 },
    { stage: "gf", label: "Group Finals", total: 4 },
    { stage: "qm", label: "Qualification Matches", total: 2 },
].map((round) => ({ ...round, key: `pmsg_${round.stage}` }));

export const getPremierGroupsStakeTexts = (stage) => {
    switch (stage) {
        case "uo": return { winner: <>goes to the <b>Upper Final</b></>, loser: <>drops to the <b>Lower Final</b></> };
        case "uf": return { winner: <>goes to the <b>Group Final</b></>, loser: <>drops to the <b>Consolidation Final</b></> };
        case "lf": return { winner: <>goes to the <b>Consolidation Final</b></>, loser: PMS_TO_SHOWDOWN };
        case "cf": return { winner: <>goes to the <b>Group Final</b></>, loser: PMS_TO_SHOWDOWN };
        case "gf": return { winner: <><b>qualifies</b> to the Premier Season Final!</>, loser: <>goes to the <b>Qualification Match</b></> };
        case "qm": return { winner: <><b>qualifies</b> to the Premier Season Final!</>, loser: PMS_TO_SHOWDOWN };
        default: return { winner: null, loser: PMS_GROUPS_ELIMINATED };
    }
};

const PMS_NEEDED_PICKEM = { groups: [44, 64], showdown: [22, 34], final: [32, 46], world: [36, 52] };

export const getRandomPremierNeededPickemPoints = (event) => randomBetween(...(PMS_NEEDED_PICKEM[event] ?? PMS_NEEDED_PICKEM.groups));

export const premierStageLabel = (type, stage) => (type === "pmsGroups" ? PMS_GROUPS_STAGE_LABELS[stage] ?? "" : type === "pmsShowdown" ? PMS_SHOWDOWN_STAGE_LABELS[stage] ?? "" : type === "pmsFinal" || type === "pmWorld" ? PMS_FINALS_STAGE_LABELS[stage] ?? "" : PREMIER_OPS[type]?.stageLabels?.[stage] ?? "");

const PMS_SHOWDOWN_ELIMINATED = "is out of the Premier Season Showdown";

export const PMS_SHOWDOWN_STAGES = ["r16", "qf", "sf"];
const PMS_SHOWDOWN_SIZES = { r16: 8, qf: 4, sf: 2 };
const PMS_SHOWDOWN_SEED_PAIRS = [[0, 15], [7, 8], [4, 11], [3, 12], [2, 13], [5, 10], [6, 9], [1, 14]];

export const premierShowdownSlotSource = (stage, idx, slotKey) => {
    const from = stage === "qf" ? "r16" : stage === "sf" ? "qf" : null;
    return from ? { stage: from, idx: idx * 2 + (slotKey === "slotB" ? 1 : 0), want: "winner" } : null;
};

const PMS_SHOWDOWN_ROUTES = buildBracketRoutes(PMS_SHOWDOWN_STAGES, PMS_SHOWDOWN_SIZES, premierShowdownSlotSource);

export const PMS_SHOWDOWN_CONNECTOR_LINKS = buildBracketConnectorLinks(PMS_SHOWDOWN_STAGES, PMS_SHOWDOWN_SIZES, premierShowdownSlotSource);

export const buildPremierShowdown = (seeds, extra = {}) => {
    const field = seeds.field.map(toBaseTeam);
    const bracket = { group: "S" };
    PMS_SHOWDOWN_STAGES.forEach((stage) => {
        bracket[stage] = Array.from({ length: PMS_SHOWDOWN_SIZES[stage] }, (_, i) => mkMatch(`pmss-${stage}-${i + 1}`, "S", stage));
    });
    PMS_SHOWDOWN_SEED_PAIRS.forEach(([a, b], i) => {
        bracket.r16[i].slotA = field[a] ?? null;
        bracket.r16[i].slotB = field[b] ?? null;
    });
    return {
        ...extra,
        kind: "pmsShowdown",
        phase: "bracket",
        teams: field,
        fromGroups: seeds.fromGroups.map(toBaseTeam),
        direct: seeds.direct.map(toBaseTeam),
        bracket,
        qualified: [],
        eliminated: [],
    };
};

export const getPremierShowdownQualifiers = (ps) => (ps?.bracket?.sf || []).map(getMatchWinnerTeam).filter(Boolean);

export const progressPremierShowdown = (ps) => {
    if (ps.phase !== "bracket" || !isBracketFinished(PMS_SHOWDOWN_STAGES, ps.bracket)) return ps;
    const qualified = getPremierShowdownQualifiers(ps).map(toBaseTeam);
    const ids = new Set(qualified.map((team) => String(team.id)));
    return { ...ps, phase: "done", qualified, eliminated: ps.teams.filter((team) => !ids.has(String(team.id))).map(toBaseTeam) };
};

export const getPremierShowdownMatches = (ps) => PMS_SHOWDOWN_STAGES.flatMap((stage) => ps?.bracket?.[stage] || []);

export const locatePremierShowdownMatch = (ps, matchId) => {
    for (const stage of PMS_SHOWDOWN_STAGES) {
        const idx = (ps?.bracket?.[stage] || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "bracket", group: "S", stage, idx, match: ps.bracket[stage][idx] };
    }
    return null;
};

export const updatePremierShowdownMatch = (ps, matchId, update) => {
    const spot = locatePremierShowdownMatch(ps, matchId);
    if (!spot) return ps;
    const arr = [...ps.bracket[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return { ...ps, bracket: { ...ps.bracket, [spot.stage]: arr } };
};

export const advancePremierShowdown = (ps, spot, winner, loser) => {
    const holder = { ...ps.bracket };
    PMS_SHOWDOWN_STAGES.forEach((stage) => {
        holder[stage] = [...holder[stage]];
    });
    advanceBracket(PMS_SHOWDOWN_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    return { ...ps, bracket: holder };
};

export const canOpenPremierShowdownMatch = (ps, holder, stage, idx) => ps?.phase === "bracket" && canOpenBracketMatch(PMS_SHOWDOWN_STAGES, holder, stage, idx);

export const findCurrentPremierShowdownMatch = (ps) => (ps?.phase === "bracket" ? findCurrentBracketMatch(PMS_SHOWDOWN_STAGES, ps.bracket) : null);

export const findNextPremierShowdownMatch = (holder, current) => findNextBracketMatch(PMS_SHOWDOWN_STAGES, holder, current);

const PMS_SHOWDOWN_BEST_OF = { r16: PREMIER_BEST_OF.showdown.round16, qf: PREMIER_BEST_OF.showdown.quarterfinal, sf: PREMIER_BEST_OF.showdown.semifinal };

export const getBestOfForPremierShowdown = (stage) => PMS_SHOWDOWN_BEST_OF[stage] ?? 3;

export const premierShowdownMatchPoints = (match) => bracketMatchPoints(match, getBestOfForPremierShowdown(match?.stage));

export const getPremierShowdownPlaces = (ps) => {
    const losers = (stage) => (ps?.bracket?.[stage] || []).map(getMatchLoserTeam).filter(Boolean);
    return [...getPremierShowdownQualifiers(ps), ...losers("sf"), ...losers("qf"), ...losers("r16")];
};

export const PMS_SHOWDOWN_STAGE_LABELS = { r16: "Round of 16", qf: "Quarterfinal", sf: "Semifinal" };
export const PMS_SHOWDOWN_COLUMN_TITLES = { r16: "Round of 16", qf: "Quarterfinals", sf: "Semifinals" };

export const PMS_SHOWDOWN_RATING_WEIGHTS = { r16: 0.62, qf: 0.68, sf: 0.78 };
export const PMS_SHOWDOWN_BATTLE_STAKES = { r16: 0.16, qf: 0.22, sf: 0.36 };
export const PMS_SHOWDOWN_BIG_STAGE_GAINS = { sf: { winner: 2 } };

export const PMS_SHOWDOWN_PICKEM_ROUNDS = [
    { stage: "r16", label: "Round of 16", total: 8 },
    { stage: "qf", label: "Quarterfinals", total: 4 },
    { stage: "sf", label: "Semifinals", total: 2 },
].map((round) => ({ ...round, key: `pmss_${round.stage}` }));

export const getPremierShowdownStakeTexts = (stage) => {
    switch (stage) {
        case "r16": return { winner: <>goes to the <b>Quarterfinals</b></>, loser: PMS_SHOWDOWN_ELIMINATED };
        case "qf": return { winner: <>goes to the <b>Semifinals</b></>, loser: PMS_SHOWDOWN_ELIMINATED };
        case "sf": return { winner: <><b>qualifies</b> to the Premier Season Final!</>, loser: PMS_SHOWDOWN_ELIMINATED };
        default: return { winner: null, loser: PMS_SHOWDOWN_ELIMINATED };
    }
};

export const PREMIER_OPS = {
    pmsGroups: {
        event: "groups",
        typeId: PREMIER_GROUPS_TYPE_ID,
        prefix: "pmsg",
        qualifiedCount: 6,
        locate: locatePremierGroupsMatch,
        update: updatePremierGroupsMatch,
        advance: advancePremierGroups,
        progress: progressPremierGroups,
        matches: getPremierGroupsMatches,
        places: getPremierGroupsPlaces,
        bestOf: getBestOfForPremierGroups,
        matchPoints: premierGroupsMatchPoints,
        isSingle: isSinglePremierGroupsStage,
        stakeTexts: getPremierGroupsStakeTexts,
        stageLabels: PMS_GROUPS_STAGE_LABELS,
        ratingWeights: PMS_GROUPS_RATING_WEIGHTS,
        battleStakes: PMS_GROUPS_BATTLE_STAKES,
        bigStageGains: PMS_GROUPS_BIG_STAGE_GAINS,
        upperStages: PMS_GROUPS_UPPER_STAGES,
        eliminationStages: PMS_GROUPS_ELIMINATION_STAGES,
        pickemRounds: PMS_GROUPS_PICKEM_ROUNDS,
    },
    pmsShowdown: {
        event: "showdown",
        typeId: PREMIER_SHOWDOWN_TYPE_ID,
        prefix: "pmss",
        qualifiedCount: 2,
        locate: locatePremierShowdownMatch,
        update: updatePremierShowdownMatch,
        advance: advancePremierShowdown,
        progress: progressPremierShowdown,
        matches: getPremierShowdownMatches,
        places: getPremierShowdownPlaces,
        bestOf: getBestOfForPremierShowdown,
        matchPoints: premierShowdownMatchPoints,
        isSingle: () => false,
        stakeTexts: getPremierShowdownStakeTexts,
        stageLabels: PMS_SHOWDOWN_STAGE_LABELS,
        ratingWeights: PMS_SHOWDOWN_RATING_WEIGHTS,
        battleStakes: PMS_SHOWDOWN_BATTLE_STAKES,
        bigStageGains: PMS_SHOWDOWN_BIG_STAGE_GAINS,
        upperStages: PMS_SHOWDOWN_STAGES,
        eliminationStages: PMS_SHOWDOWN_STAGES,
        pickemRounds: PMS_SHOWDOWN_PICKEM_ROUNDS,
    },
};

export const PREMIER_EVENT_TYPES = Object.keys(PREMIER_OPS);

export const isPremierEventType = (type) => !!PREMIER_OPS[type];

export const premierOpsOf = (type) => PREMIER_OPS[type] ?? PREMIER_OPS.pmsGroups;

export const premierMatchNumberOf = (type, ev, matchId) => {
    const ops = premierOpsOf(type);
    if (ops.matchNumberOf) return ops.matchNumberOf(ev, matchId);
    const spot = ops.locate(ev, matchId);
    if (!spot) return null;
    return ops.isSingle(spot.stage) ? null : spot.idx + 1;
};

export const premierTypeOfEvent = (event) => PREMIER_EVENT_TYPES.find((type) => PREMIER_OPS[type].event === event) ?? null;

export const PMS_FINALS_GROUP_STAGES = ["uo", "uf", "lf"];
const PMS_FINALS_GROUP_SIZES = { uo: 2, uf: 1, lf: 1 };
const PMS_FINALS_GROUP_ROUTES = buildBracketRoutes(PMS_FINALS_GROUP_STAGES, PMS_FINALS_GROUP_SIZES, premierGroupSlotSource);

export const PMS_FINALS_GROUP_CONNECTOR_LINKS = buildBracketConnectorLinks(PMS_FINALS_GROUP_STAGES, PMS_FINALS_GROUP_SIZES, premierGroupSlotSource);

export const PMS_FINALS_PLAYOFF_STAGES = ["qf", "sf", "tp", "gf"];
const PMS_FINALS_PLAYOFF_SIZES = { qf: 2, sf: 2, tp: 1, gf: 1 };
const PMS_FINALS_QF_PAIRS = [["A", "B"], ["B", "A"]];

export const premierFinalsPlayoffSlotSource = (stage, idx, slotKey) => {
    const second = slotKey === "slotB";
    if (stage === "sf") return second ? { stage: "qf", idx, want: "winner" } : null;
    if (stage === "tp") return { stage: "sf", idx: second ? 1 : 0, want: "loser" };
    if (stage === "gf") return { stage: "sf", idx: second ? 1 : 0, want: "winner" };
    return null;
};

const PMS_FINALS_PLAYOFF_ROUTES = buildBracketRoutes(PMS_FINALS_PLAYOFF_STAGES, PMS_FINALS_PLAYOFF_SIZES, premierFinalsPlayoffSlotSource);

export const PMS_FINALS_PLAYOFF_CONNECTOR_LINKS = buildBracketConnectorLinks(["qf", "sf", "gf"], PMS_FINALS_PLAYOFF_SIZES, (stage, idx, slotKey) =>
    stage === "tp" ? null : premierFinalsPlayoffSlotSource(stage, idx, slotKey),
);

const finalsGroupPlaces = (bracket) => [
    getMatchWinnerTeam(bracket?.uf?.[0]),
    getMatchLoserTeam(bracket?.uf?.[0]),
    getMatchWinnerTeam(bracket?.lf?.[0]),
    getMatchLoserTeam(bracket?.lf?.[0]),
];

const orderByBoard = (teams, sortedBase) => {
    const order = new Map(sortedBase.map((team, index) => [String(team.id), index]));
    return [...teams].sort((a, b) => (order.get(String(a.id)) ?? 999) - (order.get(String(b.id)) ?? 999));
};

const uniqueTeams = (teams) => {
    const seen = new Set();
    return teams.filter((team) => {
        if (!team || seen.has(String(team.id))) return false;
        seen.add(String(team.id));
        return true;
    });
};

export const premierFinalField = (sortedBase, records) => {
    const seeds = premierFinalSeeds(records);
    const fromGroups = seeds.fromGroups ?? sortedBase.slice(0, 6);
    const taken = new Set(fromGroups.map((team) => String(team.id)));
    const fromShowdown = seeds.fromShowdown ?? sortedBase.filter((team) => !taken.has(String(team.id))).slice(0, 2);
    const field = orderByBoard(uniqueTeams([...fromGroups, ...fromShowdown]), sortedBase).slice(0, PREMIER_WORLD_FIELD);
    return { fromGroups, fromShowdown, field, groups: drawPotGroups(field, PREMIER_FINAL_GROUP_KEYS) };
};

export const premierWorldField = (sortedBase, records) => {
    const seeds = premierWorldSeeds(sortedBase, records);
    const spotIds = new Set(seeds.qualified.map((team) => String(team.id)));
    const fill = sortedBase.filter((team) => !spotIds.has(String(team.id))).slice(0, PREMIER_WORLD_FIELD - seeds.qualified.length);
    const field = orderByBoard(uniqueTeams([...seeds.qualified, ...fill]), sortedBase);
    return {
        spots: seeds.spots.map((spot) => ({ key: spot.key, label: spot.label, team: spot.team ?? null })),
        qualified: seeds.qualified,
        fill,
        field,
        groups: drawPotGroups(field, PREMIER_FINAL_GROUP_KEYS),
    };
};

const buildFinalsGroup = (prefix, group, teams4) => {
    const bracket = { group, teams: teams4.map((team) => (team ? toBaseTeam(team) : null)).filter(Boolean) };
    PMS_FINALS_GROUP_STAGES.forEach((stage) => {
        bracket[stage] = (stage === "uo" ? [0, 1] : [0]).map((i) => mkMatch(`${prefix}${group}-${stage}-${i + 1}`, group, stage));
    });
    [[0, 3], [1, 2]].forEach(([a, b], i) => {
        bracket.uo[i].slotA = bracket.teams[a] ?? null;
        bracket.uo[i].slotB = bracket.teams[b] ?? null;
    });
    return bracket;
};

const FINALS_PREFIX = { pmsFinal: "pmsf", pmWorld: "pmw" };

export const buildPremierFinals = (kind, seeds, extra = {}) => {
    const prefix = FINALS_PREFIX[kind];
    const groups = Object.fromEntries(PREMIER_FINAL_GROUP_KEYS.map((key) => [key, buildFinalsGroup(prefix, key, seeds.groups[key] || [])]));
    const base = {
        ...extra,
        kind,
        phase: "groups",
        teams: PREMIER_FINAL_GROUP_KEYS.flatMap((key) => groups[key].teams),
        groups,
        playoffs: null,
    };
    if (kind === "pmWorld") {
        return { ...base, spots: seeds.spots.map((spot) => ({ ...spot, team: spot.team ? toBaseTeam(spot.team) : null })), qualified: seeds.qualified.map(toBaseTeam), fill: seeds.fill.map(toBaseTeam) };
    }
    return { ...base, fromGroups: seeds.fromGroups.map(toBaseTeam), fromShowdown: seeds.fromShowdown.map(toBaseTeam) };
};

const buildFinalsPlayoffs = (kind, groups) => {
    const prefix = `${FINALS_PREFIX[kind]}p`;
    const playoffs = { group: "P" };
    playoffs.qf = PMS_FINALS_QF_PAIRS.map(([first, second], i) =>
        mkMatch(`${prefix}-qf-${i + 1}`, "P", "qf", toBaseTeam(finalsGroupPlaces(groups[first])[1]), toBaseTeam(finalsGroupPlaces(groups[second])[2])),
    );
    playoffs.sf = PREMIER_FINAL_GROUP_KEYS.map((key, i) => mkMatch(`${prefix}-sf-${i + 1}`, "P", "sf", toBaseTeam(finalsGroupPlaces(groups[key])[0]), null));
    playoffs.tp = [mkMatch(`${prefix}-tp-1`, "P", "tp")];
    playoffs.gf = [mkMatch(`${prefix}-gf-1`, "P", "gf")];
    return playoffs;
};

const isFinalsGroupsFinished = (ev) => !!ev?.groups && PREMIER_FINAL_GROUP_KEYS.every((key) => isBracketFinished(PMS_FINALS_GROUP_STAGES, ev.groups[key]));
const isFinalsPlayoffsFinished = (ev) => !!ev?.playoffs?.gf?.[0]?.played && !!ev?.playoffs?.tp?.[0]?.played;

export const getPremierFinalsResults = (ev) => ({
    winner: getMatchWinnerTeam(ev?.playoffs?.gf?.[0]),
    runnerUp: getMatchLoserTeam(ev?.playoffs?.gf?.[0]),
    thirdPlace: getMatchWinnerTeam(ev?.playoffs?.tp?.[0]),
    fourthPlace: getMatchLoserTeam(ev?.playoffs?.tp?.[0]),
});

const progressPremierFinals = (ev) => {
    if (ev.phase === "groups" && isFinalsGroupsFinished(ev)) return { ...ev, phase: "playoffs", playoffs: buildFinalsPlayoffs(ev.kind, ev.groups) };
    if (ev.phase === "playoffs" && isFinalsPlayoffsFinished(ev)) return { ...ev, phase: "done", results: getPremierFinalsResults(ev) };
    return ev;
};

const finalsHolders = (ev) =>
    [
        ...PREMIER_FINAL_GROUP_KEYS.map((group) => ({ section: "groups", group, holder: ev?.groups?.[group], stages: PMS_FINALS_GROUP_STAGES })),
        ...(ev?.playoffs ? [{ section: "playoffs", group: "P", holder: ev.playoffs, stages: PMS_FINALS_PLAYOFF_STAGES }] : []),
    ].filter(({ holder }) => !!holder);

const getPremierFinalsMatches = (ev) => finalsHolders(ev).flatMap(({ holder, stages }) => stages.flatMap((stage) => holder?.[stage] || []));

export const locatePremierFinalsMatch = (ev, matchId) => {
    for (const { section, group, holder, stages } of finalsHolders(ev)) {
        for (const stage of stages) {
            const idx = (holder?.[stage] || []).findIndex((match) => match.id === matchId);
            if (idx >= 0) return { section, group, stage, idx, match: holder[stage][idx] };
        }
    }
    return null;
};

const finalsHolderOf = (ev, section, group) => (section === "playoffs" ? ev.playoffs : ev.groups?.[group]);

const patchFinalsHolder = (ev, section, group, holder) => (section === "playoffs" ? { ...ev, playoffs: holder } : { ...ev, groups: { ...ev.groups, [group]: holder } });

const updatePremierFinalsMatch = (ev, matchId, update) => {
    const spot = locatePremierFinalsMatch(ev, matchId);
    if (!spot) return ev;
    const holder = finalsHolderOf(ev, spot.section, spot.group);
    const arr = [...holder[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return patchFinalsHolder(ev, spot.section, spot.group, { ...holder, [spot.stage]: arr });
};

const advancePremierFinals = (ev, spot, winner, loser) => {
    const holder = { ...finalsHolderOf(ev, spot.section, spot.group) };
    const stages = spot.section === "playoffs" ? PMS_FINALS_PLAYOFF_STAGES : PMS_FINALS_GROUP_STAGES;
    stages.forEach((stage) => {
        holder[stage] = [...holder[stage]];
    });
    advanceBracket(spot.section === "playoffs" ? PMS_FINALS_PLAYOFF_ROUTES : PMS_FINALS_GROUP_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    return patchFinalsHolder(ev, spot.section, spot.group, holder);
};

export const premierFinalsSlotSource = (section) => (section === "playoffs" ? premierFinalsPlayoffSlotSource : premierGroupSlotSource);

const finalsOrderOf = (section) => (section === "playoffs" ? PMS_FINALS_PLAYOFF_STAGES : PMS_FINALS_GROUP_STAGES);

export const canOpenPremierFinalsMatch = (ev, section, holder, stage, idx) => section === ev?.phase && canOpenBracketMatch(finalsOrderOf(section), holder, stage, idx);

export const findCurrentPremierFinalsMatch = (ev, group = null) => {
    if (ev?.phase === "playoffs") return findCurrentBracketMatch(PMS_FINALS_PLAYOFF_STAGES, ev.playoffs);
    if (ev?.phase === "groups") return group ? findCurrentBracketMatch(PMS_FINALS_GROUP_STAGES, ev.groups?.[group]) : null;
    return null;
};

export const findNextPremierFinalsMatch = (holder, section, current) => findNextBracketMatch(finalsOrderOf(section), holder, current);

const PMS_FINALS_BEST_OF = {
    pmsFinal: { uo: PREMIER_BEST_OF.final.opening, uf: PREMIER_BEST_OF.final.upperFinal, lf: PREMIER_BEST_OF.final.lowerFinal, qf: PREMIER_BEST_OF.final.quarterfinal, sf: PREMIER_BEST_OF.final.semifinal, tp: PREMIER_BEST_OF.final.third, gf: PREMIER_BEST_OF.final.grandFinal },
    pmWorld: { uo: PREMIER_BEST_OF.world.opening, uf: PREMIER_BEST_OF.world.upperFinal, lf: PREMIER_BEST_OF.world.lowerFinal, qf: PREMIER_BEST_OF.world.quarterfinal, sf: PREMIER_BEST_OF.world.semifinal, tp: PREMIER_BEST_OF.world.third, gf: PREMIER_BEST_OF.world.grandFinal },
};

export const getBestOfForPremierFinals = (kind, stage) => PMS_FINALS_BEST_OF[kind]?.[stage] ?? 3;

export const getPremierFinalsPlaces = (ev) => {
    const results = getPremierFinalsResults(ev);
    const qfLosers = (ev?.playoffs?.qf || []).map(getMatchLoserTeam).filter(Boolean);
    const groupLosers = PREMIER_FINAL_GROUP_KEYS.flatMap((key) => (ev?.groups?.[key]?.lf || []).map(getMatchLoserTeam).filter(Boolean));
    return [results.winner, results.runnerUp, results.thirdPlace, results.fourthPlace, ...qfLosers, ...groupLosers].filter(Boolean);
};

export const PMS_FINALS_STAGE_LABELS = { uo: "Opening Round", uf: "Upper Final", lf: "Lower Final", qf: "Quarterfinal", sf: "Semifinal", tp: "Third Place Decider", gf: "Grand Final" };
export const PMS_FINALS_COLUMN_TITLES = { qf: "Quarterfinals", sf: "Semifinals", tp: "Third Place Decider", gf: "Grand Final" };

export const PMS_FINAL_RATING_WEIGHTS = { uo: 1.32, uf: 1.7, lf: 1.44, qf: 2.0, sf: 3.2, tp: 3.47, gf: 6.0 };
export const PM_WORLD_RATING_WEIGHTS = { uo: 1.16, uf: 1.34, lf: 1.26, qf: 2.2, sf: 2.7, tp: 2.8, gf: 4.4 };
export const PMS_FINALS_BATTLE_STAKES = { uo: 0.3, uf: 0.45, lf: 0.35, qf: 0.65, sf: 0.8, tp: 0.8, gf: 1 };
export const PMS_FINALS_BIG_STAGE_GAINS = { uf: { winner: 2 }, qf: { winner: 3 }, sf: { winner: 3 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } };
export const PMS_FINALS_UPPER_STAGES = ["uo", "uf", "sf", "gf"];
export const PMS_FINALS_ELIMINATION_STAGES = ["lf", "qf", "tp", "gf"];

const finalsPickemRounds = (prefix) =>
    [
        { stage: "uo", label: "Opening Matches", total: 4 },
        { stage: "uf", label: "Upper Finals", total: 2 },
        { stage: "lf", label: "Lower Finals", total: 2 },
        { stage: "qf", label: "Quarterfinals", total: 2 },
        { stage: "sf", label: "Semifinals", total: 2 },
        { stage: "tp", label: "the Third Place Decider", total: 1 },
        { stage: "gf", label: "the Grand Final", total: 1 },
    ].map((round) => ({ ...round, key: `${prefix}_${round.stage}` }));

export const PMS_FINAL_PICKEM_ROUNDS = finalsPickemRounds("pmsf");
export const PM_WORLD_PICKEM_ROUNDS = finalsPickemRounds("pmw");

const PMS_FINALS_ELIMINATED = "is out of the tournament";

export const getPremierFinalsStakeTexts = (stage) => {
    switch (stage) {
        case "uo": return { winner: <>goes to the <b>Upper Final</b></>, loser: <>drops to the <b>Lower Final</b></> };
        case "uf": return { winner: <>goes straight to the <b>Semifinals</b> as Group winner</>, loser: <>goes to the <b>Quarterfinals</b> as Group runner-up</> };
        case "lf": return { winner: <>goes to the <b>Quarterfinals</b> as Group 3rd</>, loser: PMS_FINALS_ELIMINATED };
        case "qf": return { winner: <>goes to the <b>Semifinals</b></>, loser: PMS_FINALS_ELIMINATED };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>drops to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: "finishes 4th, still a great run!" };
        case "gf": return { winner: <><b>WINS</b> the tournament!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

const finalsOps = (kind, typeId, prefix, weights, pickemRounds) => ({
    event: kind === "pmsFinal" ? "final" : "world",
    typeId,
    prefix,
    main: true,
    qualifiedCount: 0,
    winsKey: kind === "pmsFinal" ? "pmsFinalWins" : "pmWorldWins",
    locate: locatePremierFinalsMatch,
    update: updatePremierFinalsMatch,
    advance: advancePremierFinals,
    progress: progressPremierFinals,
    matches: getPremierFinalsMatches,
    places: getPremierFinalsPlaces,
    results: getPremierFinalsResults,
    bestOf: (stage) => getBestOfForPremierFinals(kind, stage),
    matchPoints: (match) => bracketMatchPoints(match, getBestOfForPremierFinals(kind, match?.stage)),
    isSingle: (stage) => stage === "uf" || stage === "lf" || stage === "tp" || stage === "gf",
    stakeTexts: getPremierFinalsStakeTexts,
    stageLabels: PMS_FINALS_STAGE_LABELS,
    ratingWeights: weights,
    battleStakes: PMS_FINALS_BATTLE_STAKES,
    bigStageGains: PMS_FINALS_BIG_STAGE_GAINS,
    upperStages: PMS_FINALS_UPPER_STAGES,
    eliminationStages: PMS_FINALS_ELIMINATION_STAGES,
    pickemRounds,
});

PREMIER_OPS.pmsFinal = finalsOps("pmsFinal", PREMIER_FINAL_TYPE_ID, "pmsf", PMS_FINAL_RATING_WEIGHTS, PMS_FINAL_PICKEM_ROUNDS);
PREMIER_OPS.pmWorld = finalsOps("pmWorld", PREMIER_WORLD_TYPE_ID, "pmw", PM_WORLD_RATING_WEIGHTS, PM_WORLD_PICKEM_ROUNDS);
PREMIER_OPS.sdClash = clashOps;
PREMIER_OPS.nlMain = northlightOps;
PREMIER_OPS.lotusCh = lotusChallengerOps;
PREMIER_OPS.lotusMain = lotusOps;
PREMIER_OPS.eloMain = eloOps;
PREMIER_OPS.fortuneMain = fortuneOps;
PREMIER_OPS.compassMain = compassOps;
PREMIER_OPS.islandMain = islandOps;
PREMIER_EVENT_TYPES.push("pmsFinal", "pmWorld", "sdClash", "nlMain", "lotusCh", "lotusMain", "eloMain", "fortuneMain", "compassMain", "islandMain");
