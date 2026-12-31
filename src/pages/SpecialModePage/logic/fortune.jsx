import { makeBracketMatch, getMatchWinnerTeam, getMatchLoserTeam } from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { buildSeededPlayoffs, createRoundsEvent, idOf, shuffled, LOW_PLAYOFF_BEST_OF, PLAYOFF_STAGE_LABELS } from "./roundsEvent.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { FORTUNE_TYPE_ID } from "./tournamentTypes.jsx";

export { FORTUNE_TYPE_ID };

export const FORTUNE_FIELD = 18;
export const FORTUNE_FINAL_FOUR = 4;
export const FORTUNE_STAGES = ["r18", "r10", "r6"];
export const FORTUNE_ROUND_LABELS = { r18: "Round of 18", r10: "Round of 10", r6: "Round of 6" };
export const FORTUNE_PLAYOFF_STAGES = ["sf", "tp", "gf"];

const bestOf = (stage) => LOW_PLAYOFF_BEST_OF[stage] ?? 3;

const pairUp = (teams) => Array.from({ length: teams.length / 2 }, (_, i) => [teams[i * 2], teams[i * 2 + 1]]);

const drawPairs = (teams, lucky = null) => {
    let pairs = pairUp(shuffled(teams));
    if (!lucky) return pairs;
    const isRematch = (pair) => [lucky.team, lucky.lostTo].every((team) => pair.some((other) => idOf(other) === idOf(team)));
    for (let attempt = 0; attempt < 40 && pairs.some(isRematch); attempt++) pairs = pairUp(shuffled(teams));
    return pairs;
};

const buildRound = (teams, number, lucky = null) => ({
    round: number,
    stage: FORTUNE_STAGES[number - 1],
    matches: drawPairs(teams, lucky).map(([a, b], i) =>
        makeBracketMatch(`foc-r${number}-${i + 1}`, `R${number}`, FORTUNE_STAGES[number - 1], { slotA: toBaseTeam(a), slotB: toBaseTeam(b), round: number }),
    ),
    lucky: null,
});

export const buildFortuneCup = (teams18, extra = {}) => {
    const teams = teams18.slice(0, FORTUNE_FIELD).map(toBaseTeam);
    return { ...extra, kind: "fortuneMain", phase: "draws", teams, rounds: [buildRound(teams, 1)], playoffs: null };
};

export const isFortuneLucky = (ev, team, beforeRound = Infinity) =>
    (ev?.rounds || []).some((round) => round.round < beforeRound && round.lucky && idOf(round.lucky.team) === idOf(team));

const nextStep = (ev) => {
    const at = ev.rounds.length - 1;
    const round = ev.rounds[at];
    const winners = round.matches.map(getMatchWinnerTeam).map(toBaseTeam);
    const eligible = round.matches.filter((match) => !isFortuneLucky(ev, getMatchLoserTeam(match)));
    const luckyMatch = eligible[Math.floor(Math.random() * eligible.length)];
    const lucky = { team: toBaseTeam(getMatchLoserTeam(luckyMatch)), lostTo: toBaseTeam(getMatchWinnerTeam(luckyMatch)), matchId: luckyMatch.id };
    const rounds = ev.rounds.map((item, i) => (i === at ? { ...item, lucky } : item));
    const field = [...winners, lucky.team];
    if (field.length > FORTUNE_FINAL_FOUR) return { ...ev, rounds: [...rounds, buildRound(field, at + 2, lucky)] };
    const [[a, d], [b, c]] = drawPairs(field, lucky);
    return { ...ev, rounds, phase: "playoffs", playoffs: buildSeededPlayoffs("focp", [a, b, c, d]) };
};

export const fortuneEvent = createRoundsEvent({ playoffStages: FORTUNE_PLAYOFF_STAGES, bestOf, openPhase: "draws", nextStep });

const getFortunePlaces = (ev) => {
    const seedOf = new Map((ev?.teams || []).map((team, i) => [idOf(team), i]));
    const outAt = new Map();
    (ev?.rounds || []).forEach((round) => round.matches.forEach((match) => {
        const loser = getMatchLoserTeam(match);
        if (loser && idOf(round.lucky?.team) !== idOf(loser)) outAt.set(idOf(loser), { team: loser, round: round.round, sets: Math.min(match.scoreLeft ?? 0, match.scoreRight ?? 0) });
    }));
    const out = [...outAt.values()].sort((a, b) => b.round - a.round || b.sets - a.sets || seedOf.get(idOf(a.team)) - seedOf.get(idOf(b.team)));
    return [...fortuneEvent.topPlaces(ev), ...out.map((entry) => entry.team)].filter(Boolean);
};

const LUCK = <>needs to be the <b>Lucky Loser</b></>;

const getFortuneStakeTexts = (stage) => {
    switch (stage) {
        case "r18": return { winner: <>goes to the <b>Round of 10</b></>, loser: LUCK };
        case "r10": return { winner: <>goes to the <b>Round of 6</b></>, loser: LUCK };
        case "r6": return { winner: <>goes to the <b>Semifinals</b></>, loser: LUCK };
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> the Fortune Cup!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

export const getRandomFortuneNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.fortune);

export const fortuneOps = {
    event: "fortuneMain",
    typeId: FORTUNE_TYPE_ID,
    prefix: "foc",
    main: true,
    hud: "fortune",
    qualifiedCount: 0,
    winsKey: "fortuneWins",
    ...fortuneEvent,
    places: getFortunePlaces,
    stakeTexts: getFortuneStakeTexts,
    stageLabels: { ...FORTUNE_ROUND_LABELS, ...PLAYOFF_STAGE_LABELS },
    ratingWeights: { r18: 1.16, r10: 1.3, r6: 1.5, sf: 1.95, tp: 1.85, gf: 3.6 },
    battleStakes: { r18: 0.3, r10: 0.4, r6: 0.55, sf: 0.75, tp: 0.75, gf: 1 },
    bigStageGains: { r6: { winner: 2 }, sf: { winner: 3 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } },
    upperStages: ["r18", "r10", "r6", "sf", "gf"],
    eliminationStages: ["r18", "r10", "r6", "gf"],
    pickemRounds: [
        { stage: "r18", label: "Round of 18", total: 9 },
        { stage: "r10", label: "Round of 10", total: 5 },
        { stage: "r6", label: "Round of 6", total: 3 },
        { stage: "sf", label: "Semifinals", total: 2 },
        { stage: "tp", label: "the Third Place Decider", total: 1 },
        { stage: "gf", label: "the Grand Final", total: 1 },
    ].map((round) => ({ ...round, key: `foc_${round.stage}` })),
    matchNumberOf: (ev, matchId) => {
        const spot = fortuneEvent.locate(ev, matchId);
        return !spot || fortuneEvent.isSingle(spot.stage) ? null : spot.idx + 1;
    },
    stepToast: (before, after) => {
        const at = (before?.rounds?.length ?? 0) - 1;
        const lucky = after?.rounds?.[at]?.lucky;
        if (!lucky || before?.rounds?.[at]?.lucky) return null;
        return { text: `Team ${lucky.team.name} is the Lucky Loser and returns to the draw!`, icon: "🍀" };
    },
    phaseToasts: { playoffs: { text: "Four teams are left. The Semifinals start now!", icon: "🎲", view: "PO" } },
};
