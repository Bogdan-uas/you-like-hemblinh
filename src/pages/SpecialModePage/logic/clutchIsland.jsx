import { makeBracketMatch } from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { buildSeededPlayoffs, createRoundsEvent, idOf, LOW_PLAYOFF_BEST_OF, PLAYOFF_STAGE_LABELS } from "./roundsEvent.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { CLUTCH_ISLAND_TYPE_ID } from "./tournamentTypes.jsx";

export { CLUTCH_ISLAND_TYPE_ID };

export const ISLAND_FIELD = 12;
export const ISLAND_PODS = ["A", "B", "C"];
export const ISLAND_PLAYOFF_STAGES = ["sf", "tp", "gf"];
export const ISLAND_DAYS = [
    { stage: "d1", pods: 3, size: 4 },
    { stage: "d2", pods: 3, size: 3 },
    { stage: "d3", pods: 2, size: 3 },
];
const ROUND_ROBIN = {
    4: [[[0, 3], [1, 2]], [[0, 2], [1, 3]], [[0, 1], [2, 3]]],
    3: [[[0, 2]], [[1, 2]], [[0, 1]]],
};

const bestOf = (stage) => LOW_PLAYOFF_BEST_OF[stage] ?? 1;

const snakePods = (teams, count) => {
    const pods = Array.from({ length: count }, () => []);
    teams.forEach((team, i) => {
        const col = i % count;
        pods[Math.floor(i / count) % 2 ? count - 1 - col : col].push(team);
    });
    return pods;
};

const tally = (matches, id) =>
    matches
        .filter((match) => match.played && (idOf(match.slotA) === id || idOf(match.slotB) === id))
        .reduce(
            (acc, match) => {
                const margin = (match.scoreLeft ?? 0) - (match.scoreRight ?? 0);
                const isWin = String(match.winnerTeamId) === id;
                return { m: acc.m + 1, w: acc.w + (isWin ? 1 : 0), l: acc.l + (isWin ? 0 : 1), rd: acc.rd + (idOf(match.slotA) === id ? margin : -margin) };
            },
            { m: 0, w: 0, l: 0, rd: 0 },
        );

export const getIslandOverall = (ev, days = null) => {
    const matches = (ev?.rounds || []).slice(0, days ?? undefined).flatMap((round) => round.matches);
    return (ev?.teams || [])
        .map((team, seed) => ({ team, seed, ...tally(matches, idOf(team)) }))
        .sort((x, y) => y.w - x.w || y.rd - x.rd || x.seed - y.seed);
};

export const getIslandPodStandings = (ev, roundIndex, podKey) => {
    const round = ev?.rounds?.[roundIndex];
    const pod = round?.pods?.find((item) => item.key === podKey);
    if (!pod) return [];
    const matches = round.matches.filter((match) => match.group === podKey);
    const overall = new Map(getIslandOverall(ev, roundIndex + 1).map((row) => [idOf(row.team), row]));
    const rows = pod.teams.map((team) => ({ team, overall: overall.get(idOf(team)), ...tally(matches, idOf(team)) }));
    const headToHead = (row) => {
        const tied = rows.filter((other) => other.w === row.w).map((other) => idOf(other.team));
        return matches.filter((match) => match.played && tied.includes(idOf(match.slotA)) && tied.includes(idOf(match.slotB)) && String(match.winnerTeamId) === idOf(row.team)).length;
    };
    return rows
        .map((row) => ({ ...row, h2h: headToHead(row) }))
        .sort((x, y) => y.w - x.w || y.h2h - x.h2h || y.rd - x.rd || y.overall.w - x.overall.w || y.overall.rd - x.overall.rd || x.overall.seed - y.overall.seed)
        .map((row, i) => ({ ...row, position: i + 1 }));
};

const buildDay = (teams, number) => {
    const { stage, pods: count, size } = ISLAND_DAYS[number - 1];
    const pods = snakePods(teams, count).map((list, i) => ({ key: ISLAND_PODS[i], teams: list.map(toBaseTeam) }));
    const fixtures = ROUND_ROBIN[size].flatMap((wave, w) => pods.flatMap((pod) => wave.map(([a, b]) => ({ pod, a, b, wave: w + 1 }))));
    const matches = fixtures.map(({ pod, a, b, wave }, i) =>
        makeBracketMatch(`isl-d${number}-${i + 1}`, pod.key, stage, { slotA: pod.teams[a], slotB: pod.teams[b], round: number, wave }),
    );
    return { round: number, stage, pods, matches, out: [] };
};

export const buildClutchIsland = (teams12, extra = {}) => {
    const teams = teams12.slice(0, ISLAND_FIELD).map(toBaseTeam);
    return { ...extra, kind: "islandMain", phase: "days", teams, rounds: [buildDay(teams, 1)], playoffs: null };
};

export const islandDayOfExit = (ev) => {
    const days = {};
    (ev?.rounds || []).forEach((round) => (round.out || []).forEach((team) => {
        days[idOf(team)] = round.round;
    }));
    return days;
};

export const getIslandRecords = (event, lastDay = null) => {
    const ev = { ...event, rounds: (event?.rounds || []).slice(0, lastDay ?? undefined) };
    const gone = islandDayOfExit(ev);
    return getIslandOverall(ev).map((row) => {
        const id = idOf(row.team);
        const days = ev.rounds.map((round) => ({ day: round.round, ...tally(round.matches, id) })).filter((item) => item.m > 0);
        return { ...row, days, exit: gone[id] ?? null };
    });
};

const nextStep = (ev) => {
    const at = ev.rounds.length - 1;
    const out = ev.rounds[at].pods.map((pod) => toBaseTeam(getIslandPodStandings(ev, at, pod.key).at(-1).team));
    const rounds = ev.rounds.map((item, i) => (i === at ? { ...item, out } : item));
    const closed = { ...ev, rounds };
    const gone = islandDayOfExit(closed);
    const order = getIslandOverall(closed).map((row) => row.team).filter((team) => !gone[idOf(team)]);
    if (rounds.length < ISLAND_DAYS.length) return { ...closed, rounds: [...rounds, buildDay(order, rounds.length + 1)] };
    return { ...closed, phase: "playoffs", playoffs: buildSeededPlayoffs("islp", order, { edge: "slotA" }) };
};

export const islandEvent = createRoundsEvent({ playoffStages: ISLAND_PLAYOFF_STAGES, bestOf, openPhase: "days", nextStep });

const getIslandPlaces = (ev) => {
    const rank = new Map(getIslandOverall(ev).map((row, i) => [idOf(row.team), i]));
    const out = [...(ev?.rounds || [])].reverse().flatMap((round) => [...(round.out || [])].sort((a, b) => rank.get(idOf(a)) - rank.get(idOf(b))));
    return [...islandEvent.topPlaces(ev), ...out].filter(Boolean);
};

const getIslandStakeTexts = (stage) => {
    switch (stage) {
        case "d1":
        case "d2":
        case "d3": return { winner: <>takes a <b>win</b> in its pod</>, loser: <>takes a <b>loss</b> in its pod</> };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> Clutch Island!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const getRandomIslandNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.island);

export const islandOps = {
    event: "islandMain",
    typeId: CLUTCH_ISLAND_TYPE_ID,
    prefix: "isl",
    main: true,
    hud: "island",
    qualifiedCount: 0,
    winsKey: "islandWins",
    ...islandEvent,
    places: getIslandPlaces,
    stakeTexts: getIslandStakeTexts,
    stageLabels: { d1: "Pod Match", d2: "Pod Match", d3: "Pod Match", ...PLAYOFF_STAGE_LABELS },
    ratingWeights: { d1: 0.84, d2: 0.94, d3: 1.06, sf: 1.95, tp: 1.85, gf: 3.6 },
    battleStakes: { d1: 0.2, d2: 0.3, d3: 0.45, sf: 0.75, tp: 0.75, gf: 1 },
    bigStageGains: { sf: { winner: 3 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } },
    upperStages: ["d1", "d2", "d3", "sf", "gf"],
    eliminationStages: ["gf"],
    pickemRounds: [
        { stage: "d1", label: "Day 1", total: 18 },
        { stage: "d2", label: "Day 2", total: 9 },
        { stage: "d3", label: "Day 3", total: 6 },
        { stage: "sf", label: "Semifinals", total: 2 },
        { stage: "tp", label: "the Third Place Decider", total: 1 },
        { stage: "gf", label: "the Grand Final", total: 1 },
    ].map((round) => ({ ...round, key: `isl_${round.stage}` })),
    matchNumberOf: (ev, matchId) => {
        const spot = islandEvent.locate(ev, matchId);
        if (!spot || islandEvent.isSingle(spot.stage)) return null;
        if (spot.section === "playoffs") return spot.idx + 1;
        return ev.rounds[spot.round].matches.filter((match) => match.group === spot.group).indexOf(spot.match) + 1;
    },
    seriesExtras: (ev, spot, left) => {
        const edged = spot?.match?.edge ? spot.match[spot.match.edge] : null;
        return edged ? { setEdge: idOf(edged) === idOf(left) ? "left" : "right" } : {};
    },
    stepToast: (before, after) => {
        const at = (before?.rounds?.length ?? 0) - 1;
        const out = after?.rounds?.[at]?.out ?? [];
        if (!out.length || before?.rounds?.[at]?.out?.length) return null;
        const names = out.map((team) => team.name);
        return { text: `Day ${at + 1} is over: ${names.slice(0, -1).join(", ")} and ${names.at(-1)} leave the island!`, icon: "🌴", view: `D${at + 2}` };
    },
    phaseToasts: { playoffs: { text: "Four teams are left on the island. The Semifinals start now!", icon: "🏝️", view: "PO" } },
};
