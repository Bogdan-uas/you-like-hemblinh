import { makeBracketMatch, getMatchLoserTeam } from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { buildSeededPlayoffs, createRoundsEvent, idOf, LOW_PLAYOFF_BEST_OF, PLAYOFF_STAGE_LABELS } from "./roundsEvent.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { FACEOFF_ELO_TYPE_ID } from "./tournamentTypes.jsx";

export { FACEOFF_ELO_TYPE_ID };

export const ELO_FIELD = 16;
export const ELO_ROUNDS = 3;
export const ELO_ADVANCE = 8;
export const ELO_BASE = 1000;
export const ELO_HEAD_START_MAX = 100;
export const ELO_POINTS_PER_STEP = 10;
export const ELO_PLAYOFF_STAGES = ["qf", "sf", "tp", "gf"];
const ELO_SWEEP = 100;
const ELO_CLOSE = 80;
const ELO_MIN_GAIN = 5;
const CLOSEST_OPTIONS = 5;

const ELO_STAGE_LABELS = { el: "Elo Match", ...PLAYOFF_STAGE_LABELS };

const bestOf = (stage) => LOW_PLAYOFF_BEST_OF[stage] ?? 3;

export const eloExpected = (own, rival) => 1 / (1 + 10 ** ((rival - own) / 400));

export const eloGain = (winnerElo, loserElo, sweep) => Math.max(ELO_MIN_GAIN, Math.round((sweep ? ELO_SWEEP : ELO_CLOSE) * (1 - eloExpected(winnerElo, loserElo))));

const pairKey = (a, b) => [idOf(a), idOf(b)].sort().join("|");

export const getEloStandings = (ev) => {
    const rows = new Map((ev?.teams || []).map((team, seed) => [idOf(team), { team, seed, w: 0, l: 0, elo: ev.elo?.[idOf(team)] ?? ELO_BASE, start: ev.start?.[idOf(team)] ?? ELO_BASE, last: null }]));
    (ev?.rounds || []).forEach((round) => round.matches.forEach((match) => {
        if (!match.played) return;
        const won = rows.get(String(match.winnerTeamId));
        const lost = rows.get(String(match.loserTeamId));
        if (!won || !lost) return;
        won.w += 1;
        lost.l += 1;
        won.last = match.eloDelta ?? 0;
        lost.last = -(match.eloDelta ?? 0);
    }));
    return [...rows.values()]
        .sort((x, y) => y.elo - x.elo || y.w - x.w || x.seed - y.seed)
        .map((row, i) => ({ ...row, position: i + 1 }));
};

const closestPairs = (order, met, options) => {
    let best = null;
    const walk = (left, pairs, cost) => {
        if (best && cost >= best.cost) return;
        if (!left.length) {
            best = { pairs, cost };
            return;
        }
        const [first, ...rest] = left;
        rest
            .map((rival, i) => ({ rival, i, gap: Math.abs(first.elo - rival.elo) }))
            .filter(({ rival }) => !met.has(pairKey(first.team, rival.team)))
            .sort((x, y) => x.gap - y.gap || x.i - y.i)
            .slice(0, options)
            .forEach(({ rival, gap }) => walk(rest.filter((row) => row !== rival), [...pairs, [first.team, rival.team]], cost + gap));
    };
    walk(order, [], 0);
    return best?.pairs ?? null;
};

const buildRound = (ev, number) => {
    const met = new Set((ev.rounds || []).flatMap((round) => round.matches.map((match) => pairKey(match.slotA, match.slotB))));
    const order = getEloStandings(ev);
    const pairs = closestPairs(order, met, CLOSEST_OPTIONS) ?? closestPairs(order, met, order.length) ?? closestPairs(order, new Set(), CLOSEST_OPTIONS);
    return {
        round: number,
        matches: pairs.map(([a, b], i) => makeBracketMatch(`elo-r${number}-${i + 1}`, `R${number}`, "el", { slotA: toBaseTeam(a), slotB: toBaseTeam(b), round: number, eloA: ev.elo[idOf(a)], eloB: ev.elo[idOf(b)] })),
    };
};

export const eloStartValues = (teams, ratings = null) => {
    const pointsOf = (team) => {
        const value = ratings?.[team.id];
        const number = Number(typeof value === "object" && value !== null ? value.points : value ?? NaN);
        return Number.isFinite(number) ? number : null;
    };
    const known = teams.map(pointsOf).filter((value) => value != null);
    const floor = known.length ? Math.min(...known) : 0;
    return Object.fromEntries(teams.map((team) => {
        const value = pointsOf(team);
        const bonus = value == null ? 0 : Math.round((value - floor) / ELO_POINTS_PER_STEP);
        return [idOf(team), ELO_BASE + Math.min(ELO_HEAD_START_MAX, Math.max(0, bonus))];
    }));
};

export const buildEloClash = (teams16, extra = {}) => {
    const { ratings = null, ...rest } = extra;
    const teams = teams16.slice(0, ELO_FIELD).map(toBaseTeam);
    const start = eloStartValues(teams, ratings);
    const base = { ...rest, kind: "eloMain", phase: "ladder", teams, start, elo: { ...start }, rounds: [], playoffs: null };
    return { ...base, rounds: [buildRound(base, 1)] };
};

const advanceRound = (ev, spot, winner, loser) => {
    const match = ev.rounds[spot.round].matches[spot.idx];
    const winnerElo = ev.elo[idOf(winner)];
    const loserElo = ev.elo[idOf(loser)];
    const eloDelta = eloGain(winnerElo, loserElo, Math.min(match.scoreLeft ?? 0, match.scoreRight ?? 0) === 0);
    const rounds = ev.rounds.map((round, r) => (r === spot.round ? { ...round, matches: round.matches.map((item, i) => (i === spot.idx ? { ...item, eloDelta } : item)) } : round));
    return { ...ev, rounds, elo: { ...ev.elo, [idOf(winner)]: winnerElo + eloDelta, [idOf(loser)]: loserElo - eloDelta } };
};

const nextStep = (ev) => {
    if (ev.rounds.length < ELO_ROUNDS) return { ...ev, rounds: [...ev.rounds, buildRound(ev, ev.rounds.length + 1)] };
    const seeds = getEloStandings(ev).slice(0, ELO_ADVANCE).map((row) => row.team);
    return { ...ev, phase: "playoffs", playoffs: buildSeededPlayoffs("elop", seeds) };
};

export const eloEvent = createRoundsEvent({ playoffStages: ELO_PLAYOFF_STAGES, bestOf, openPhase: "ladder", advanceRound, nextStep });

const getEloPlaces = (ev) => {
    const standings = getEloStandings(ev);
    const rank = new Map(standings.map((row) => [idOf(row.team), row.position]));
    const quarter = (ev?.playoffs?.qf || []).map(getMatchLoserTeam).filter(Boolean).sort((a, b) => rank.get(idOf(a)) - rank.get(idOf(b)));
    return [...eloEvent.topPlaces(ev), ...quarter, ...standings.slice(ELO_ADVANCE).map((row) => row.team)].filter(Boolean);
};

const OUT = "leaves the Faceoff Elo Clash";

const getEloStakeTexts = (stage, match) => {
    switch (stage) {
        case "el": return match?.eloDelta
            ? { winner: <>gains <b>{match.eloDelta} Elo</b></>, loser: <>loses <b>{match.eloDelta} Elo</b></> }
            : { winner: <>gains <b>Elo</b></>, loser: <>loses <b>Elo</b></> };
        case "qf": return { winner: <>goes to the <b>Semifinals</b></>, loser: OUT };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> the Faceoff Elo Clash!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const getRandomEloNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.elo);

export const eloOps = {
    event: "eloMain",
    typeId: FACEOFF_ELO_TYPE_ID,
    prefix: "elo",
    main: true,
    hud: "faceoff",
    qualifiedCount: 0,
    winsKey: "eloClashWins",
    ...eloEvent,
    places: getEloPlaces,
    stakeTexts: getEloStakeTexts,
    stageLabels: ELO_STAGE_LABELS,
    ratingWeights: { el: 1.3, qf: 1.6, sf: 2.1, tp: 2.0, gf: 3.8 },
    battleStakes: { el: 0.3, qf: 0.5, sf: 0.75, tp: 0.75, gf: 1 },
    bigStageGains: { sf: { winner: 3 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } },
    upperStages: ["el", "qf", "sf", "gf"],
    eliminationStages: ["qf", "gf"],
    pickemRounds: [
        { stage: "el", label: "Elo Matches", total: (ELO_FIELD / 2) * ELO_ROUNDS },
        { stage: "qf", label: "Quarterfinals", total: 4 },
        { stage: "sf", label: "Semifinals", total: 2 },
        { stage: "tp", label: "the Third Place Decider", total: 1 },
        { stage: "gf", label: "the Grand Final", total: 1 },
    ].map((round) => ({ ...round, key: `elo_${round.stage}` })),
    matchNumberOf: (ev, matchId) => {
        const spot = eloEvent.locate(ev, matchId);
        return !spot || eloEvent.isSingle(spot.stage) ? null : spot.idx + 1;
    },
    phaseToasts: { playoffs: { text: "The Elo Stage is done. The top 8 start the Playoffs now!", icon: "⚡", view: "PO" } },
};
