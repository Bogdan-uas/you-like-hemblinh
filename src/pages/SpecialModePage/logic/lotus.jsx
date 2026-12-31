import {
    makeBracketMatch,
    buildBracketRoutes,
    advanceBracket,
    canOpenBracketMatch,
    findCurrentBracketMatch,
    findNextBracketMatch,
    isBracketFinished,
    bracketMatchPoints,
    getMatchWinnerTeam,
    getMatchLoserTeam,
    buildBracketConnectorLinks,
} from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID } from "./tournamentTypes.jsx";

export { LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID };

export const LOTUS_DIRECT = 14;
export const LOTUS_CH_FROM = 14;
export const LOTUS_CH_FIELD = 16;
export const LOTUS_GROUPS = ["A", "B"];
export const LOTUS_GROUP_SIZE = 8;
export const LOTUS_ADVANCE = 4;
export const LOTUS_PLAYOFF_STAGES = ["qf", "sf", "tp", "gf"];

const idOf = (team) => String(team?.id ?? "");

export const LOTUS_CH_STAGES = ["r16", "qf", "sf"];

export const lotusChallengerSlotSource = (stage, idx, slotKey) => {
    const from = stage === "qf" ? "r16" : stage === "sf" ? "qf" : null;
    return from ? { stage: from, idx: idx * 2 + (slotKey === "slotB" ? 1 : 0), want: "winner" } : null;
};

const CH_SIZES = { r16: 8, qf: 4, sf: 2 };
const CH_SEED_PAIRS = [[0, 15], [7, 8], [4, 11], [3, 12], [2, 13], [5, 10], [6, 9], [1, 14]];
const CH_ROUTES = buildBracketRoutes(LOTUS_CH_STAGES, CH_SIZES, lotusChallengerSlotSource);
const CH_BEST_OF = { r16: 3, qf: 3, sf: 5 };

export const getBestOfForLotusChallenger = (stage) => CH_BEST_OF[stage] ?? 3;

export const LOTUS_CH_STAGE_LABELS = { r16: "Round of 16", qf: "Quarterfinal", sf: "Semifinal" };

export const buildLotusChallenger = (teams16, extra = {}) => {
    const field = teams16.slice(0, LOTUS_CH_FIELD).map(toBaseTeam);
    const bracket = { group: "L" };
    LOTUS_CH_STAGES.forEach((stage) => {
        bracket[stage] = Array.from({ length: CH_SIZES[stage] }, (_, i) => makeBracketMatch(`lch-${stage}-${i + 1}`, "L", stage));
    });
    CH_SEED_PAIRS.forEach(([a, b], i) => {
        bracket.r16[i].slotA = field[a] ?? null;
        bracket.r16[i].slotB = field[b] ?? null;
    });
    return { ...extra, kind: "lotusCh", phase: "bracket", teams: field, bracket, qualified: [], eliminated: [] };
};

export const getLotusChallengerQualifiers = (ev) => (ev?.bracket?.sf || []).map(getMatchWinnerTeam).filter(Boolean);

const locateLotusChallengerMatch = (ev, matchId) => {
    for (const stage of LOTUS_CH_STAGES) {
        const idx = (ev?.bracket?.[stage] || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "bracket", group: "L", stage, idx, match: ev.bracket[stage][idx] };
    }
    return null;
};

const updateLotusChallengerMatch = (ev, matchId, update) => {
    const spot = locateLotusChallengerMatch(ev, matchId);
    if (!spot) return ev;
    const arr = [...ev.bracket[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return { ...ev, bracket: { ...ev.bracket, [spot.stage]: arr } };
};

const advanceLotusChallenger = (ev, spot, winner, loser) => {
    const holder = { ...ev.bracket };
    LOTUS_CH_STAGES.forEach((stage) => {
        holder[stage] = [...holder[stage]];
    });
    advanceBracket(CH_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    return { ...ev, bracket: holder };
};

const progressLotusChallenger = (ev) => {
    if (ev.phase !== "bracket" || !isBracketFinished(LOTUS_CH_STAGES, ev.bracket)) return ev;
    const qualified = getLotusChallengerQualifiers(ev).map(toBaseTeam);
    const ids = new Set(qualified.map(idOf));
    return { ...ev, phase: "done", qualified, eliminated: ev.teams.filter((team) => !ids.has(idOf(team))).map(toBaseTeam) };
};

export const canOpenLotusChallengerMatch = (ev, holder, stage, idx) => ev?.phase === "bracket" && canOpenBracketMatch(LOTUS_CH_STAGES, holder, stage, idx);
export const findCurrentLotusChallengerMatch = (ev) => (ev?.phase === "bracket" ? findCurrentBracketMatch(LOTUS_CH_STAGES, ev.bracket) : null);
export const findNextLotusChallengerMatch = (holder, current) => findNextBracketMatch(LOTUS_CH_STAGES, holder, current);

const getLotusChallengerMatches = (ev) => LOTUS_CH_STAGES.flatMap((stage) => ev?.bracket?.[stage] || []);

const getLotusChallengerPlaces = (ev) => {
    const losers = (stage) => (ev?.bracket?.[stage] || []).map(getMatchLoserTeam).filter(Boolean);
    return [...getLotusChallengerQualifiers(ev), ...losers("sf"), ...losers("qf"), ...losers("r16")];
};

const CH_OUT = "leaves the Lotus Challenger";

const getLotusChallengerStakeTexts = (stage) => {
    switch (stage) {
        case "r16": return { winner: <>goes to the <b>Quarterfinals</b></>, loser: CH_OUT };
        case "qf": return { winner: <>goes to the <b>Semifinals</b></>, loser: CH_OUT };
        case "sf": return { winner: <><b>qualifies</b> to the Lotus Asia Championship!</>, loser: <>earns a <b>Tier 1.5 bronze</b> and goes home</> };
        default: return { winner: null, loser: CH_OUT };
    }
};

export const LOTUS_CH_PICKEM_ROUNDS = [
    { stage: "r16", label: "Round of 16", total: 8 },
    { stage: "qf", label: "Quarterfinals", total: 4 },
    { stage: "sf", label: "Semifinals", total: 2 },
].map((round) => ({ ...round, key: `lch_${round.stage}` }));

export const getRandomLotusChallengerNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.lotusChallenger);

export const lotusChallengerOps = {
    event: "lotusCh",
    typeId: LOTUS_CH_TYPE_ID,
    prefix: "lch",
    main: false,
    hud: "lotus",
    qualifiedCount: 2,
    locate: locateLotusChallengerMatch,
    update: updateLotusChallengerMatch,
    advance: advanceLotusChallenger,
    progress: progressLotusChallenger,
    matches: getLotusChallengerMatches,
    places: getLotusChallengerPlaces,
    bestOf: getBestOfForLotusChallenger,
    matchPoints: (match) => bracketMatchPoints(match, getBestOfForLotusChallenger(match?.stage)),
    isSingle: () => false,
    stakeTexts: getLotusChallengerStakeTexts,
    stageLabels: LOTUS_CH_STAGE_LABELS,
    ratingWeights: { r16: 0.66, qf: 0.72, sf: 0.84 },
    battleStakes: { r16: 0.16, qf: 0.22, sf: 0.36 },
    bigStageGains: { sf: { winner: 2 } },
    upperStages: LOTUS_CH_STAGES,
    eliminationStages: LOTUS_CH_STAGES,
    pickemRounds: LOTUS_CH_PICKEM_ROUNDS,
    matchNumberOf: (ev, matchId) => {
        const spot = locateLotusChallengerMatch(ev, matchId);
        return spot ? spot.idx + 1 : null;
    },
};

const roundRobinRounds = (size) => {
    const ids = Array.from({ length: size }, (_, i) => i);
    return Array.from({ length: size - 1 }, (_, r) => {
        const rot = [ids[0], ...ids.slice(1).map((_, i) => ids[1 + ((i + r) % (size - 1))])];
        return Array.from({ length: size / 2 }, (_, i) => (r % 2 === 0 ? [rot[i], rot[size - 1 - i]] : [rot[size - 1 - i], rot[i]]));
    });
};

const LOTUS_RR = roundRobinRounds(LOTUS_GROUP_SIZE);

export const lotusRoundOfMatchId = (matchId) => String(matchId ?? "").match(/-r(\d+)-/)?.[1] ?? null;

export const splitLotusGroups = (teams16) => {
    const groups = { A: [], B: [] };
    teams16.forEach((team, i) => {
        const pair = Math.floor(i / 2);
        const first = pair % 2 === 0 ? "A" : "B";
        groups[i % 2 === 0 ? first : first === "A" ? "B" : "A"].push(team);
    });
    return groups;
};

const LOTUS_TIE_RULE = "rounds";

const buildLotusGroup = (group, teams) => ({
    group,
    teams,
    tieRule: LOTUS_TIE_RULE,
    matches: LOTUS_RR.flatMap((pairs, r) =>
        pairs.map(([a, b], i) => makeBracketMatch(`lac-${group}-r${r + 1}-${i + 1}`, group, "rr", { slotA: teams[a], slotB: teams[b], round: r + 1 })),
    ),
});

export const buildLotusMain = (direct, qualified, extra = {}) => {
    const teams = [...direct.slice(0, LOTUS_DIRECT), ...qualified].slice(0, LOTUS_GROUP_SIZE * 2).map(toBaseTeam);
    const split = splitLotusGroups(teams);
    return {
        ...extra,
        kind: "lotusMain",
        phase: "groups",
        teams,
        challengerQualified: qualified.map(toBaseTeam),
        groups: Object.fromEntries(LOTUS_GROUPS.map((group) => [group, buildLotusGroup(group, split[group])])),
        playoffs: null,
    };
};

const compareLotusRows = (x, y) =>
    y.w - x.w || x.l - y.l || y.rd - x.rd || (x.duel != null && y.duel != null ? y.duel - x.duel : 0) || (x.points != null && y.points != null ? y.points - x.points : 0) || x.seed - y.seed;

const compareLotusRowsByHeadToHead = (x, y) => y.w - x.w || y.h2h - x.h2h || y.rd - x.rd || y.rw - x.rw || x.seed - y.seed;

export const getLotusStandings = (groupObj) => {
    const rows = new Map((groupObj?.teams || []).map((team, seed) => [idOf(team), { team, seed, m: 0, w: 0, l: 0, rw: 0, rl: 0, points: null }]));
    const matches = groupObj?.matches || [];
    const played = matches.filter((m) => m.played);
    const byHeadToHead = groupObj?.tieRule !== LOTUS_TIE_RULE && matches.length > 0 && played.length === matches.length;
    played.forEach((m) => {
        const a = rows.get(idOf(m.slotA));
        const b = rows.get(idOf(m.slotB));
        if (!a || !b) return;
        a.m += 1;
        b.m += 1;
        a.rw += m.scoreLeft ?? 0;
        a.rl += m.scoreRight ?? 0;
        b.rw += m.scoreRight ?? 0;
        b.rl += m.scoreLeft ?? 0;
        if (!byHeadToHead) {
            a.points = m.ratingMeta?.after?.[a.team.id]?.points ?? a.points;
            b.points = m.ratingMeta?.after?.[b.team.id]?.points ?? b.points;
        }
        if (idOf({ id: m.winnerTeamId }) === idOf(a.team)) {
            a.w += 1;
            b.l += 1;
        } else {
            b.w += 1;
            a.l += 1;
        }
    });
    const list = [...rows.values()].map((row) => ({ ...row, rd: row.rw - row.rl }));
    const h2hWins = (row) => {
        const tied = list.filter((other) => other.w === row.w).map((other) => idOf(other.team));
        return played.filter((m) => tied.includes(idOf(m.slotA)) && tied.includes(idOf(m.slotB)) && idOf({ id: m.winnerTeamId }) === idOf(row.team)).length;
    };
    const tieKey = (row) => `${row.w}|${row.l}|${row.rd}`;
    const duelOf = (row) => {
        const tied = list.filter((other) => tieKey(other) === tieKey(row)).map((other) => idOf(other.team));
        if (tied.length < 2) return null;
        const between = played.filter((m) => tied.includes(idOf(m.slotA)) && tied.includes(idOf(m.slotB)));
        if (between.length < (tied.length * (tied.length - 1)) / 2) return null;
        return between.filter((m) => idOf({ id: m.winnerTeamId }) === idOf(row.team)).length;
    };
    return (byHeadToHead ? list.map((row) => ({ ...row, h2h: h2hWins(row) })).sort(compareLotusRowsByHeadToHead) : list.map((row) => ({ ...row, duel: duelOf(row) })).sort(compareLotusRows))
        .map((row, i) => ({ ...row, position: i + 1 }));
};

const groupMatchesInOrder = (ev) => {
    const rounds = LOTUS_GROUP_SIZE - 1;
    const list = [];
    for (let r = 1; r <= rounds; r++) {
        LOTUS_GROUPS.forEach((group) => {
            (ev?.groups?.[group]?.matches || []).filter((m) => m.round === r).forEach((m) => list.push(m));
        });
    }
    return list;
};

const currentGroupRound = (ev) => groupMatchesInOrder(ev).find((m) => !m.played)?.round ?? null;

const PLAYOFF_SIZES = { qf: 4, sf: 2, tp: 1, gf: 1 };

export const lotusPlayoffSlotSource = (stage, idx, slotKey) => {
    const second = slotKey === "slotB";
    if (stage === "sf") return { stage: "qf", idx: idx * 2 + (second ? 1 : 0), want: "winner" };
    if (stage === "gf") return { stage: "sf", idx: second ? 1 : 0, want: "winner" };
    if (stage === "tp") return { stage: "sf", idx: second ? 1 : 0, want: "loser" };
    return null;
};

const LOTUS_PLAYOFF_ROUTES = buildBracketRoutes(LOTUS_PLAYOFF_STAGES, PLAYOFF_SIZES, lotusPlayoffSlotSource);

export const LOTUS_PLAYOFF_CONNECTOR_LINKS = buildBracketConnectorLinks(["qf", "sf", "gf"], { qf: 4, sf: 2, gf: 1 }, lotusPlayoffSlotSource);

const buildLotusPlayoffs = (ev) => {
    const a = getLotusStandings(ev.groups.A).map((row) => toBaseTeam(row.team));
    const b = getLotusStandings(ev.groups.B).map((row) => toBaseTeam(row.team));
    const mk = (stage, i, x = null, y = null) => makeBracketMatch(`lacp-${stage}-${i + 1}`, "P", stage, { slotA: x, slotB: y });
    return {
        group: "P",
        qf: [mk("qf", 0, a[0], b[3]), mk("qf", 1, b[1], a[2]), mk("qf", 2, b[0], a[3]), mk("qf", 3, a[1], b[2])],
        sf: [mk("sf", 0), mk("sf", 1)],
        tp: [mk("tp", 0)],
        gf: [mk("gf", 0)],
    };
};

const LOTUS_BEST_OF = { rr: 1, qf: 3, sf: 5, tp: 5, gf: 7 };

export const getBestOfForLotus = (stage) => LOTUS_BEST_OF[stage] ?? 1;

export const LOTUS_STAGE_LABELS = { rr: "Group Match", qf: "Quarterfinal", sf: "Semifinal", tp: "Third Place Decider", gf: "Grand Final" };
export const LOTUS_COLUMN_TITLES = { qf: "Quarterfinals", sf: "Semifinals", tp: "Third Place Decider", gf: "Grand Final" };

export const locateLotusMatch = (ev, matchId) => {
    for (const group of LOTUS_GROUPS) {
        const idx = (ev?.groups?.[group]?.matches || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "groups", group, stage: "rr", idx, match: ev.groups[group].matches[idx] };
    }
    for (const stage of LOTUS_PLAYOFF_STAGES) {
        const idx = (ev?.playoffs?.[stage] || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "playoffs", group: "P", stage, idx, match: ev.playoffs[stage][idx] };
    }
    return null;
};

const updateLotusMatch = (ev, matchId, update) => {
    const spot = locateLotusMatch(ev, matchId);
    if (!spot) return ev;
    if (spot.section === "groups") {
        const groupObj = ev.groups[spot.group];
        const matches = groupObj.matches.map((match, i) => (i === spot.idx ? update(match) : match));
        const groups = { ...ev.groups, [spot.group]: { ...groupObj, matches } };
        if (ev.phase !== "groups") return { ...ev, groups };
        return { ...ev, groups: Object.fromEntries(Object.entries(groups).map(([key, value]) => [key, { ...value, tieRule: LOTUS_TIE_RULE }])) };
    }
    const arr = [...ev.playoffs[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return { ...ev, playoffs: { ...ev.playoffs, [spot.stage]: arr } };
};

const advanceLotus = (ev, spot, winner, loser) => {
    if (spot.section !== "playoffs") return ev;
    const holder = { ...ev.playoffs };
    LOTUS_PLAYOFF_STAGES.forEach((stage) => {
        holder[stage] = [...holder[stage]];
    });
    advanceBracket(LOTUS_PLAYOFF_ROUTES, holder, spot.stage, spot.idx, winner, loser);
    return { ...ev, playoffs: holder };
};

const progressLotus = (ev) => {
    if (ev?.phase === "groups" && groupMatchesInOrder(ev).every((m) => m.played)) return { ...ev, phase: "playoffs", playoffs: buildLotusPlayoffs(ev) };
    if (ev?.phase === "playoffs" && isBracketFinished(LOTUS_PLAYOFF_STAGES, ev.playoffs)) return { ...ev, phase: "done" };
    return ev;
};

export const findCurrentLotusGroupMatch = (ev) => (ev?.phase === "groups" ? groupMatchesInOrder(ev).find((m) => !m.played) ?? null : null);

export const findNextLotusGroupMatch = (ev, current) => {
    if (!current) return null;
    const list = groupMatchesInOrder(ev);
    return list.slice(list.indexOf(current) + 1).find((m) => !m.played) ?? null;
};

export const canOpenLotusGroupMatch = (ev, match) => ev?.phase === "groups" && !!match && !match.played && match.round === currentGroupRound(ev);

export const canOpenLotusPlayoffMatch = (ev, holder, stage, idx) => ev?.phase === "playoffs" && canOpenBracketMatch(LOTUS_PLAYOFF_STAGES, holder, stage, idx);
export const findCurrentLotusPlayoffMatch = (ev) => (ev?.phase === "playoffs" ? findCurrentBracketMatch(LOTUS_PLAYOFF_STAGES, ev.playoffs) : null);
export const findNextLotusPlayoffMatch = (holder, current) => findNextBracketMatch(LOTUS_PLAYOFF_STAGES, holder, current);

const getLotusMatches = (ev) => [...groupMatchesInOrder(ev), ...LOTUS_PLAYOFF_STAGES.flatMap((stage) => ev?.playoffs?.[stage] || [])];

const getLotusResults = (ev) => ({
    winner: getMatchWinnerTeam(ev?.playoffs?.gf?.[0]),
    runnerUp: getMatchLoserTeam(ev?.playoffs?.gf?.[0]),
    thirdPlace: getMatchWinnerTeam(ev?.playoffs?.tp?.[0]),
    fourthPlace: getMatchLoserTeam(ev?.playoffs?.tp?.[0]),
});

const getLotusPlaces = (ev) => {
    const r = getLotusResults(ev);
    const qfLosers = (ev?.playoffs?.qf || []).map(getMatchLoserTeam).filter(Boolean);
    const standings = LOTUS_GROUPS.map((group) => getLotusStandings(ev?.groups?.[group]));
    const rest = [4, 5, 6, 7].flatMap((pos) => standings.map((rows) => rows[pos]).filter(Boolean).map((row) => ({ ...row, duel: null })).sort(compareLotusRows).map((row) => row.team));
    return [r.winner, r.runnerUp, r.thirdPlace, r.fourthPlace, ...qfLosers, ...rest].filter(Boolean);
};

const LOTUS_OUT = "leaves the Lotus Asia Championship";

const getLotusStakeTexts = (stage) => {
    switch (stage) {
        case "rr": return { winner: <>takes a <b>win</b> in the Group Stage</>, loser: <>takes a <b>loss</b> in the Group Stage</> };
        case "qf": return { winner: <>goes to the <b>Semifinals</b></>, loser: LOTUS_OUT };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> the Lotus Asia Championship!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const LOTUS_PICKEM_ROUNDS = [
    { stage: "rr", label: "Group Matches", total: 56 },
    { stage: "qf", label: "Quarterfinals", total: 4 },
    { stage: "sf", label: "Semifinals", total: 2 },
    { stage: "tp", label: "the Third Place Decider", total: 1 },
    { stage: "gf", label: "the Grand Final", total: 1 },
].map((round) => ({ ...round, key: `lac_${round.stage}` }));

export const getRandomLotusNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.lotus);

export const lotusOps = {
    event: "lotusMain",
    typeId: LOTUS_TYPE_ID,
    prefix: "lac",
    main: true,
    hud: "lotus",
    qualifiedCount: 0,
    winsKey: "lotusWins",
    locate: locateLotusMatch,
    update: updateLotusMatch,
    advance: advanceLotus,
    progress: progressLotus,
    matches: getLotusMatches,
    places: getLotusPlaces,
    results: getLotusResults,
    bestOf: getBestOfForLotus,
    matchPoints: (match) => bracketMatchPoints(match, getBestOfForLotus(match?.stage)),
    isSingle: (stage) => stage === "tp" || stage === "gf",
    stakeTexts: getLotusStakeTexts,
    stageLabels: LOTUS_STAGE_LABELS,
    ratingWeights: { rr: 0.98, qf: 1.4, sf: 1.7, tp: 1.6, gf: 4.0 },
    battleStakes: { rr: 0.2, qf: 0.45, sf: 0.65, tp: 0.6, gf: 1 },
    bigStageGains: { sf: { winner: 4 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } },
    upperStages: ["rr", "qf", "sf", "gf"],
    eliminationStages: ["qf", "gf"],
    pickemRounds: LOTUS_PICKEM_ROUNDS,
    phaseToasts: { playoffs: { text: "The Group Stage is done. The Playoffs start now!", icon: "🪷", view: "PO" } },
    matchNumberOf: (ev, matchId) => {
        const spot = locateLotusMatch(ev, matchId);
        if (!spot) return null;
        if (spot.section === "groups") return ev.groups[spot.group].matches.filter((match) => match.round === spot.match.round).indexOf(spot.match) + 1;
        return spot.stage === "tp" || spot.stage === "gf" ? null : spot.idx + 1;
    },
};
