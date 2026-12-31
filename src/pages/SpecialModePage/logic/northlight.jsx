import { makeBracketMatch, bracketMatchPoints, getMatchWinnerTeam, getMatchLoserTeam, buildBracketConnectorLinks } from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { NORTHLIGHT_TYPE_ID } from "./tournamentTypes.jsx";

export { NORTHLIGHT_TYPE_ID };

export const NORTHLIGHT_FIELD = 16;
export const NORTHLIGHT_LIVES = 3;
export const NORTHLIGHT_SURVIVORS = 4;
export const NORTHLIGHT_LIVES_STAGES = ["l3", "l2", "l1"];
export const NORTHLIGHT_PLAYOFF_STAGES = ["sf", "tp", "gf"];

export const NORTHLIGHT_STAGE_LABELS = {
    l3: "Three Lives Match",
    l2: "Two Lives Match",
    l1: "Last Life Match",
    sf: "Semifinal",
    tp: "Third Place Decider",
    gf: "Grand Final",
};

const NORTHLIGHT_BEST_OF = { l3: 1, l2: 1, l1: 3, sf: 5, tp: 5, gf: 7 };

export const NORTHLIGHT_COLUMN_TITLES = { sf: "Semifinals", tp: "Third Place Decider", gf: "Grand Final" };

export const northlightSlotSource = (stage, idx, slotKey) => {
    if (stage === "tp") return { stage: "sf", idx: slotKey === "slotB" ? 1 : 0, want: "loser" };
    if (stage === "gf") return { stage: "sf", idx: slotKey === "slotB" ? 1 : 0, want: "winner" };
    return null;
};

export const NORTHLIGHT_PLAYOFF_CONNECTOR_LINKS = buildBracketConnectorLinks(["sf", "gf"], { sf: 2, gf: 1 }, northlightSlotSource);

export const NORTHLIGHT_POOL_LABELS = { l3: "Three lives", l2: "Two lives", l1: "Last life" };

export const getBestOfForNorthlight = (stage) => NORTHLIGHT_BEST_OF[stage] ?? 1;

export const isSingleNorthlightStage = (stage) => stage === "tp" || stage === "gf";

export const NORTHLIGHT_RATING_WEIGHTS = { l3: 1.04, l2: 1.1, l1: 1.24, sf: 1.7, tp: 1.6, gf: 4.0 };
export const NORTHLIGHT_BATTLE_STAKES = { l3: 0.2, l2: 0.3, l1: 0.45, sf: 0.65, tp: 0.6, gf: 1 };
export const NORTHLIGHT_BIG_STAGE_GAINS = { sf: { winner: 4 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } };
export const NORTHLIGHT_UPPER_STAGES = ["l3", "l2", "sf", "gf"];
export const NORTHLIGHT_ELIMINATION_STAGES = ["l1", "sf", "gf"];

const idOf = (team) => String(team?.id ?? "");


export const northlightStandings = (ev) => {
    const seedOf = Object.fromEntries((ev?.teams || []).map((team, i) => [idOf(team), i]));
    return (ev?.teams || [])
        .filter((team) => (ev.lives?.[idOf(team)] ?? 0) > 0)
        .sort((a, b) => (ev.lives[idOf(b)] - ev.lives[idOf(a)]) || ((ev.wins?.[idOf(b)] ?? 0) - (ev.wins?.[idOf(a)] ?? 0)) || (seedOf[idOf(a)] - seedOf[idOf(b)]));
};

const pairRound = (ev, number) => {
    const order = northlightStandings(ev);
    const livesOf = (team) => ev.lives[idOf(team)] ?? 0;
    const top = order.length ? livesOf(order[0]) : 0;
    const byes = [];
    const qualified = [];
    const pairs = [];
    let room = order.length - NORTHLIGHT_SURVIVORS;
    for (let lives = NORTHLIGHT_LIVES; lives >= 1; lives--) {
        const pool = order.filter((team) => livesOf(team) === lives);
        if (!pool.length) continue;
        if (pool.length === 1 && lives === top) {
            qualified.push(pool[0]);
            continue;
        }
        if (pool.length % 2 === 1) byes.push(pool.shift());
        const half = pool.length / 2;
        for (let i = 0; i < half; i++) {
            const pair = [pool[i], pool[pool.length - 1 - i]];
            if (lives > 1) {
                pairs.push({ pair, lives });
            } else if (room > 0) {
                room -= 1;
                pairs.push({ pair, lives });
            } else {
                byes.push(...pair);
            }
        }
    }
    const matches = pairs.map(({ pair: [a, b], lives }, i) =>
        makeBracketMatch(`nl-r${number}-${i + 1}`, `R${number}`, `l${lives}`, { slotA: a, slotB: b, round: number }),
    );
    return { round: number, matches, byes, qualified };
};

export const northlightMatchNumberOf = (ev, matchId) => {
    const spot = locateNorthlightMatch(ev, matchId);
    if (!spot) return null;
    if (spot.section === "playoffs") return spot.stage === "sf" ? spot.idx + 1 : null;
    const same = ev.rounds[spot.round].matches.filter((match) => match.stage === spot.stage);
    return same.length > 1 ? same.indexOf(spot.match) + 1 : null;
};

const buildPlayoffs = (ev) => {
    const [s1, s2, s3, s4] = northlightStandings(ev);
    const mk = (stage, i, a = null, b = null) => makeBracketMatch(`nl-${stage}-${i + 1}`, "P", stage, { slotA: a, slotB: b });
    return { sf: [mk("sf", 0, s1, s4), mk("sf", 1, s2, s3)], tp: [mk("tp", 0)], gf: [mk("gf", 0)] };
};

export const buildNorthlightMasters = (teams16, extra = {}) => {
    const teams = teams16.slice(0, NORTHLIGHT_FIELD).map(toBaseTeam);
    const base = {
        ...extra,
        kind: "nlMain",
        phase: "lives",
        teams,
        lives: Object.fromEntries(teams.map((team) => [idOf(team), NORTHLIGHT_LIVES])),
        wins: Object.fromEntries(teams.map((team) => [idOf(team), 0])),
        eliminated: [],
        rounds: [],
        playoffs: null,
    };
    return { ...base, rounds: [pairRound(base, 1)] };
};

export const locateNorthlightMatch = (ev, matchId) => {
    for (let r = 0; r < (ev?.rounds || []).length; r++) {
        const idx = ev.rounds[r].matches.findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "lives", group: `R${r + 1}`, round: r, stage: ev.rounds[r].matches[idx].stage, idx, match: ev.rounds[r].matches[idx] };
    }
    for (const stage of NORTHLIGHT_PLAYOFF_STAGES) {
        const idx = (ev?.playoffs?.[stage] || []).findIndex((match) => match.id === matchId);
        if (idx >= 0) return { section: "playoffs", group: "P", stage, idx, match: ev.playoffs[stage][idx] };
    }
    return null;
};

export const updateNorthlightMatch = (ev, matchId, update) => {
    const spot = locateNorthlightMatch(ev, matchId);
    if (!spot) return ev;
    if (spot.section === "lives") {
        const rounds = ev.rounds.map((round, r) => (r === spot.round ? { ...round, matches: round.matches.map((match, i) => (i === spot.idx ? update(match) : match)) } : round));
        return { ...ev, rounds };
    }
    const arr = [...ev.playoffs[spot.stage]];
    arr[spot.idx] = update(arr[spot.idx]);
    return { ...ev, playoffs: { ...ev.playoffs, [spot.stage]: arr } };
};

export const advanceNorthlight = (ev, spot, winner, loser) => {
    if (spot.section === "lives") {
        const lives = { ...ev.lives, [idOf(loser)]: Math.max(0, (ev.lives[idOf(loser)] ?? 1) - 1) };
        const wins = { ...ev.wins, [idOf(winner)]: (ev.wins[idOf(winner)] ?? 0) + 1 };
        const out = lives[idOf(loser)] === 0;
        const eliminated = out ? [...ev.eliminated, { team: toBaseTeam(loser), round: spot.round + 1 }] : ev.eliminated;
        return { ...ev, lives, wins, eliminated };
    }
    const playoffs = { ...ev.playoffs, tp: [...ev.playoffs.tp], gf: [...ev.playoffs.gf] };
    if (spot.stage === "sf") {
        const key = spot.idx === 0 ? "slotA" : "slotB";
        playoffs.gf[0] = { ...playoffs.gf[0], [key]: toBaseTeam(winner) };
        playoffs.tp[0] = { ...playoffs.tp[0], [key]: toBaseTeam(loser) };
    }
    return { ...ev, playoffs };
};

const isRoundDone = (round) => (round?.matches || []).every((match) => match.played);

export const progressNorthlight = (ev) => {
    if (ev?.phase === "lives") {
        const last = ev.rounds[ev.rounds.length - 1];
        if (!isRoundDone(last)) return ev;
        if (northlightStandings(ev).length <= NORTHLIGHT_SURVIVORS) return { ...ev, phase: "playoffs", playoffs: buildPlayoffs(ev) };
        return { ...ev, rounds: [...ev.rounds, pairRound(ev, ev.rounds.length + 1)] };
    }
    if (ev?.phase === "playoffs" && ev.playoffs.gf[0]?.played && ev.playoffs.tp[0]?.played) return { ...ev, phase: "done" };
    return ev;
};

export const findCurrentNorthlightMatch = (ev) => {
    if (ev?.phase === "lives") return ev.rounds[ev.rounds.length - 1]?.matches.find((match) => !match.played) ?? null;
    if (ev?.phase === "playoffs") return NORTHLIGHT_PLAYOFF_STAGES.flatMap((stage) => ev.playoffs[stage]).find((match) => !match.played && match.slotA && match.slotB) ?? null;
    return null;
};

export const findNextNorthlightMatch = (ev, current) => {
    if (!current) return null;
    if (ev?.phase === "lives") {
        const matches = ev.rounds[ev.rounds.length - 1]?.matches || [];
        return matches.slice(matches.indexOf(current) + 1).find((match) => !match.played) ?? null;
    }
    const list = NORTHLIGHT_PLAYOFF_STAGES.flatMap((stage) => ev?.playoffs?.[stage] || []);
    return list.slice(list.indexOf(current) + 1).find((match) => !match.played) ?? null;
};

export const canOpenNorthlightMatch = (ev, match) => !!match && !match.played && !!match.slotA && !!match.slotB && findCurrentNorthlightMatch(ev) === match;

export const getNorthlightMatches = (ev) => [
    ...(ev?.rounds || []).flatMap((round) => round.matches),
    ...NORTHLIGHT_PLAYOFF_STAGES.flatMap((stage) => ev?.playoffs?.[stage] || []),
];

export const northlightMatchPoints = (match) => bracketMatchPoints(match, getBestOfForNorthlight(match?.stage));

export const getNorthlightResults = (ev) => ({
    winner: getMatchWinnerTeam(ev?.playoffs?.gf?.[0]),
    runnerUp: getMatchLoserTeam(ev?.playoffs?.gf?.[0]),
    thirdPlace: getMatchWinnerTeam(ev?.playoffs?.tp?.[0]),
    fourthPlace: getMatchLoserTeam(ev?.playoffs?.tp?.[0]),
});

export const getNorthlightPlaces = (ev) => {
    const r = getNorthlightResults(ev);
    const seedOf = Object.fromEntries((ev?.teams || []).map((team, i) => [idOf(team), i]));
    const out = [...(ev?.eliminated || [])].sort((a, b) => (b.round - a.round) || ((ev.wins?.[idOf(b.team)] ?? 0) - (ev.wins?.[idOf(a.team)] ?? 0)) || (seedOf[idOf(a.team)] - seedOf[idOf(b.team)]));
    return [r.winner, r.runnerUp, r.thirdPlace, r.fourthPlace, ...out.map((entry) => entry.team)].filter(Boolean);
};

const NORTHLIGHT_PICKEM_BASE = [
    { stage: "l3", label: "Three Lives Matches" },
    { stage: "l2", label: "Two Lives Matches" },
    { stage: "l1", label: "Last Life Matches" },
    { stage: "sf", label: "Semifinals" },
    { stage: "tp", label: "the Third Place Decider" },
    { stage: "gf", label: "the Grand Final" },
];

export const NORTHLIGHT_PICKEM_ROUNDS = NORTHLIGHT_PICKEM_BASE.map((round) => ({ ...round, key: `nl_${round.stage}`, total: round.stage === "sf" ? 2 : 1 }));

export const getNorthlightPickemRounds = (ev) => {
    const counts = getNorthlightMatches(ev).reduce((acc, match) => ({ ...acc, [match.stage]: (acc[match.stage] ?? 0) + 1 }), {});
    return NORTHLIGHT_PICKEM_BASE.map((round) => ({ ...round, key: `nl_${round.stage}`, total: counts[round.stage] ?? 0 })).filter((round) => round.total > 0);
};

const OUT = "runs out of lives and leaves the Northlight Masters";

export const getNorthlightStakeTexts = (stage) => {
    switch (stage) {
        case "l3": return { winner: <>keeps <b>every life</b> it has</>, loser: <>loses a <b>life</b></> };
        case "l2": return { winner: <>keeps its <b>lives</b></>, loser: <>loses a <b>life</b></> };
        case "l1": return { winner: <>survives on its <b>last life</b></>, loser: OUT };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> the Northlight Masters!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const getRandomNorthlightNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.northlight);

export const northlightOps = {
    event: "nlMain",
    typeId: NORTHLIGHT_TYPE_ID,
    prefix: "nl",
    main: true,
    hud: "northlight",
    qualifiedCount: 0,
    winsKey: "northlightWins",
    locate: locateNorthlightMatch,
    update: updateNorthlightMatch,
    advance: advanceNorthlight,
    progress: progressNorthlight,
    matches: getNorthlightMatches,
    places: getNorthlightPlaces,
    results: getNorthlightResults,
    bestOf: getBestOfForNorthlight,
    matchPoints: northlightMatchPoints,
    isSingle: isSingleNorthlightStage,
    stakeTexts: getNorthlightStakeTexts,
    stageLabels: NORTHLIGHT_STAGE_LABELS,
    ratingWeights: NORTHLIGHT_RATING_WEIGHTS,
    battleStakes: NORTHLIGHT_BATTLE_STAKES,
    bigStageGains: NORTHLIGHT_BIG_STAGE_GAINS,
    upperStages: NORTHLIGHT_UPPER_STAGES,
    eliminationStages: NORTHLIGHT_ELIMINATION_STAGES,
    pickemRounds: NORTHLIGHT_PICKEM_ROUNDS,
    pickemRoundsOf: getNorthlightPickemRounds,
    matchNumberOf: northlightMatchNumberOf,
    seriesExtras: (ev, spot, left, right) => (spot?.section === "lives" ? { nlLives: { total: NORTHLIGHT_LIVES, left: ev?.lives?.[idOf(left)] ?? 0, right: ev?.lives?.[idOf(right)] ?? 0 } } : {}),
    phaseToasts: { playoffs: { text: "Four teams are still alive. The Semifinals start now!", icon: "🌌", view: "PO" } },
};
