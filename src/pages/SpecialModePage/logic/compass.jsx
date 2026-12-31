import { makeBracketMatch } from "./brackets.js";
import { toBaseTeam } from "./teams.js";
import { buildSeededPlayoffs, countPickemRounds, createRoundsEvent, idOf, LOW_PLAYOFF_BEST_OF, PLAYOFF_STAGE_LABELS } from "./roundsEvent.js";
import { BEST_PICKEM, rollNeededPickemPoints } from "./neededPickem.js";
import { COMPASS_TYPE_ID } from "./tournamentTypes.jsx";

export { COMPASS_TYPE_ID };

export const COMPASS_FIELD = 12;
export const COMPASS_CROWN_DEFENCES = 3;
export const COMPASS_LOSSES_OUT = 2;
export const COMPASS_FINAL_FOUR = 4;
export const COMPASS_PLAYOFF_STAGES = ["sf", "tp", "gf"];

const bestOf = (stage) => LOW_PLAYOFF_BEST_OF[stage] ?? 3;

export const compassTeamById = (ev, id) => (ev?.teams || []).find((team) => idOf(team) === String(id)) ?? null;

const stillIn = (ev) => [...(ev.king == null ? [] : [ev.king]), ...ev.queue];

const isThroneOver = (ev) => ev.crowned.length >= COMPASS_FINAL_FOUR || ev.crowned.length + stillIn(ev).length <= COMPASS_FINAL_FOUR;

const withKing = (ev) => {
    if (ev.king != null || !ev.queue.length) return ev;
    const [king, ...queue] = ev.queue;
    return { ...ev, king, queue, streak: 0 };
};

const addMatch = (source) => {
    const ev = withKing(source);
    const number = ev.rounds[0].matches.length + 1;
    const [challenger, ...queue] = ev.queue;
    const match = makeBracketMatch(`cmp-k-${number}`, "K", "kh", {
        slotA: toBaseTeam(compassTeamById(ev, ev.king)),
        slotB: toBaseTeam(compassTeamById(ev, challenger)),
        round: 1,
        kingId: ev.king,
        kingStreak: ev.streak,
        kingLosses: ev.losses[ev.king] ?? 0,
        challengerLosses: ev.losses[challenger] ?? 0,
    });
    return { ...ev, queue, rounds: [{ ...ev.rounds[0], matches: [...ev.rounds[0].matches, match] }] };
};

export const buildCompassCrown = (teams12, extra = {}) => {
    const teams = teams12.slice(0, COMPASS_FIELD).map(toBaseTeam);
    const ids = teams.map(idOf);
    return addMatch({
        ...extra,
        kind: "compassMain",
        phase: "throne",
        teams,
        king: null,
        streak: 0,
        queue: ids,
        losses: Object.fromEntries(ids.map((id) => [id, 0])),
        kingWins: Object.fromEntries(ids.map((id) => [id, 0])),
        crowned: [],
        eliminated: [],
        seeds: [],
        missed: [],
        rounds: [{ round: 1, matches: [] }],
        playoffs: null,
    });
};

const advanceRound = (ev, _spot, winner, loser) => {
    const winnerId = idOf(winner);
    const loserId = idOf(loser);
    const losses = { ...ev.losses, [loserId]: (ev.losses[loserId] ?? 0) + 1 };
    const isOut = losses[loserId] >= COMPASS_LOSSES_OUT;
    const queue = isOut ? ev.queue : [...ev.queue, loserId];
    const eliminated = isOut ? [...ev.eliminated, loserId] : ev.eliminated;
    if (winnerId !== String(ev.king)) return { ...ev, losses, queue, eliminated, king: winnerId, streak: 0 };
    const streak = ev.streak + 1;
    const isCrowned = streak >= COMPASS_CROWN_DEFENCES;
    const kingWins = { ...ev.kingWins, [winnerId]: (ev.kingWins[winnerId] ?? 0) + 1 };
    const base = { ...ev, losses, queue, eliminated, kingWins };
    return isCrowned ? { ...base, streak: 0, king: null, crowned: [...ev.crowned, winnerId] } : { ...base, streak };
};

const throneOrder = (ev) => {
    const seedOf = new Map(ev.teams.map((team, i) => [idOf(team), i]));
    return (a, b) =>
        (ev.kingWins[b] ?? 0) - (ev.kingWins[a] ?? 0) ||
        Number(ev.crowned.includes(b)) - Number(ev.crowned.includes(a)) ||
        (ev.losses[a] ?? 0) - (ev.losses[b] ?? 0) ||
        seedOf.get(a) - seedOf.get(b);
};

const nextStep = (ev) => {
    if (!isThroneOver(ev)) return addMatch(ev);
    const through = ev.crowned.length >= COMPASS_FINAL_FOUR ? ev.crowned.slice(0, COMPASS_FINAL_FOUR) : [...ev.crowned, ...stillIn(ev)];
    const seeds = [...through].sort(throneOrder(ev));
    const missed = stillIn(ev).filter((id) => !seeds.includes(id)).sort(throneOrder(ev));
    return { ...ev, phase: "playoffs", seeds, missed, playoffs: buildSeededPlayoffs("cmpp", seeds.map((id) => compassTeamById(ev, id))) };
};

export const compassEvent = createRoundsEvent({ playoffStages: COMPASS_PLAYOFF_STAGES, bestOf, openPhase: "throne", advanceRound, nextStep });

export const getCompassReigns = (ev) => {
    const reigns = [];
    (ev?.rounds?.[0]?.matches || []).forEach((match) => {
        if ((match.kingStreak ?? 0) === 0) reigns.push({ key: match.id, king: compassTeamById(ev, match.kingId), matches: [], defences: 0 });
        const reign = reigns[reigns.length - 1];
        reign.matches.push(match);
        if (match.played && String(match.winnerTeamId) === String(match.kingId)) reign.defences += 1;
    });
    return reigns.map((reign) => ({ ...reign, crowned: reign.defences >= COMPASS_CROWN_DEFENCES }));
};

export const getCompassBoard = (ev) => {
    const list = ev?.rounds?.[0]?.matches || [];
    const last = list[list.length - 1];
    const isLive = ev?.phase === "throne";
    const challenger = isLive && last && !last.played ? idOf(last.slotB) : null;
    const placeOf = (id) => {
        if (ev.crowned.includes(id)) return "crowned";
        if (!isLive) return ev.seeds.includes(id) ? "through" : "out";
        if (ev.eliminated.includes(id)) return "out";
        if (id === String(ev.king)) return "king";
        return id === challenger ? "challenger" : "queue";
    };
    return (ev?.teams || []).map((team) => {
        const id = idOf(team);
        const wins = list.filter((match) => match.played && String(match.winnerTeamId) === id).length;
        return { id, team, place: placeOf(id), queueAt: ev.queue.indexOf(id) + 1, wins, losses: ev.losses[id] ?? 0, kingWins: ev.kingWins[id] ?? 0 };
    });
};

const getCompassPlaces = (ev) =>
    [
        ...compassEvent.topPlaces(ev),
        ...(ev?.missed || []).map((id) => compassTeamById(ev, id)),
        ...[...(ev?.eliminated || [])].reverse().map((id) => compassTeamById(ev, id)),
    ].filter(Boolean);

const OUT = "takes its second loss and leaves the Compass Crown";

const throneTexts = (match) => {
    if (!match?.played) return { winner: <>holds the <b>throne</b></>, loser: <>takes a <b>loss</b></> };
    const kingWon = String(match.winnerTeamId) === String(match.kingId);
    const defences = (match.kingStreak ?? 0) + 1;
    const lossesBefore = (kingWon ? match.challengerLosses : match.kingLosses) ?? 0;
    const loser = lossesBefore + 1 >= COMPASS_LOSSES_OUT ? OUT : <>goes to the <b>back of the queue</b></>;
    if (!kingWon) return { winner: <>is the new <b>King</b>!</>, loser };
    if (defences >= COMPASS_CROWN_DEFENCES) return { winner: <>is <b>crowned</b> and goes to the <b>Semifinals</b>!</>, loser };
    return { winner: <>stays King: defence <b>{defences} of {COMPASS_CROWN_DEFENCES}</b></>, loser };
};

const getCompassStakeTexts = (stage, match) => {
    switch (stage) {
        case "kh": return throneTexts(match);
        case "sf": return { winner: <>goes to the <b>Grand Final</b></>, loser: <>goes to the <b>Third Place Decider</b></> };
        case "tp": return { winner: <>earns <b>Third Place Medal</b>!</>, loser: <>finishes <b>4th</b></> };
        case "gf": return { winner: <><b>WINS</b> the Compass Crown!</>, loser: "second place is still wonderful!" };
        default: return { winner: null, loser: null };
    }
};

const PICKEM_BASE = [
    { stage: "kh", label: "Throne Matches", total: 0 },
    { stage: "sf", label: "Semifinals", total: 2 },
    { stage: "tp", label: "the Third Place Decider", total: 1 },
    { stage: "gf", label: "the Grand Final", total: 1 },
];

export const getRandomCompassNeededPickemPoints = () => rollNeededPickemPoints(BEST_PICKEM.compass);

export const compassOps = {
    event: "compassMain",
    typeId: COMPASS_TYPE_ID,
    prefix: "cmp",
    main: true,
    hud: "compass",
    qualifiedCount: 0,
    winsKey: "compassWins",
    ...compassEvent,
    places: getCompassPlaces,
    stakeTexts: getCompassStakeTexts,
    stageLabels: { kh: "Throne Match", ...PLAYOFF_STAGE_LABELS },
    ratingWeights: { kh: 1.3, sf: 2.1, tp: 2.0, gf: 3.8 },
    battleStakes: { kh: 0.35, sf: 0.75, tp: 0.75, gf: 1 },
    bigStageGains: { sf: { winner: 3 }, tp: { winner: 4, loser: 3 }, gf: { winner: 6, loser: 5 } },
    upperStages: ["kh", "sf", "gf"],
    eliminationStages: ["gf"],
    pickemRounds: PICKEM_BASE.map((round) => ({ ...round, key: `cmp_${round.stage}` })),
    pickemRoundsOf: (ev) => countPickemRounds(compassEvent.matches(ev), PICKEM_BASE, "cmp"),
    matchNumberOf: (ev, matchId) => {
        const spot = compassEvent.locate(ev, matchId);
        return !spot || compassEvent.isSingle(spot.stage) ? null : spot.idx + 1;
    },
    seriesExtras: (ev, spot, left) => {
        if (spot?.section !== "rounds") return {};
        const { kingId, kingStreak = 0, kingLosses = 0, challengerLosses = 0 } = spot.match;
        const kingLeft = idOf(left) === String(kingId);
        return {
            throne: {
                king: kingLeft ? "left" : "right",
                defences: kingStreak,
                target: COMPASS_CROWN_DEFENCES,
                left: kingLeft ? kingLosses : challengerLosses,
                right: kingLeft ? challengerLosses : kingLosses,
            },
        };
    },
    stepToast: (before, after) => {
        if ((after?.crowned?.length ?? 0) <= (before?.crowned?.length ?? 0)) return null;
        const team = compassTeamById(after, after.crowned[after.crowned.length - 1]);
        return { text: `Team ${team?.name} has been crowned and waits in the Semifinals!`, icon: "👑" };
    },
    phaseToasts: { playoffs: { text: "The final four are set. The Semifinals start now!", icon: "🧭", view: "PO" } },
};
