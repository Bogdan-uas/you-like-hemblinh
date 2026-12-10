import { makeBracketMatch, bracketMatchPoints, buildBracketRoutes, advanceBracket, getMatchWinnerTeam, getMatchLoserTeam } from "./brackets.js";
import { toBaseTeam } from "./teams.js";

export const PLAYOFF_STAGE_LABELS = { qf: "Quarterfinal", sf: "Semifinal", tp: "Third Place Decider", gf: "Grand Final" };
export const LOW_PLAYOFF_BEST_OF = { qf: 3, sf: 5, tp: 5, gf: 7 };

const PLAYOFF_SIZES = { qf: 4, sf: 2, tp: 1, gf: 1 };
const EIGHT_PAIRS = [[0, 7], [3, 4], [1, 6], [2, 5]];
const FOUR_PAIRS = [[0, 3], [1, 2]];

export const idOf = (team) => String(team?.id ?? "");

export const shuffled = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
};

export const randomNeeded = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const playoffSlotSource = (stages) => (stage, idx, slotKey) => {
    const second = slotKey === "slotB";
    if (stage === "sf" && stages.includes("qf")) return { stage: "qf", idx: idx * 2 + (second ? 1 : 0), want: "winner" };
    if (stage === "tp") return { stage: "sf", idx: second ? 1 : 0, want: "loser" };
    if (stage === "gf") return { stage: "sf", idx: second ? 1 : 0, want: "winner" };
    return null;
};

export const buildSeededPlayoffs = (prefix, seeds, sfExtra = {}) => {
    const mk = (stage, i, a = null, b = null, extra = {}) =>
        makeBracketMatch(`${prefix}-${stage}-${i + 1}`, "P", stage, { slotA: a ? toBaseTeam(a) : null, slotB: b ? toBaseTeam(b) : null, ...extra });
    const eight = seeds.length === 8;
    return {
        group: "P",
        ...(eight ? { qf: EIGHT_PAIRS.map(([a, b], i) => mk("qf", i, seeds[a], seeds[b])) } : {}),
        sf: eight ? [mk("sf", 0), mk("sf", 1)] : FOUR_PAIRS.map(([a, b], i) => mk("sf", i, seeds[a], seeds[b], sfExtra)),
        tp: [mk("tp", 0)],
        gf: [mk("gf", 0)],
    };
};

export const createRoundsEvent = ({ playoffStages, bestOf, openPhase, advanceRound, nextStep }) => {
    const slotSource = playoffSlotSource(playoffStages);
    const routes = buildBracketRoutes(playoffStages, PLAYOFF_SIZES, slotSource);
    const playoffList = (ev) => playoffStages.flatMap((stage) => ev?.playoffs?.[stage] || []);
    const lastRound = (ev) => ev?.rounds?.[ev.rounds.length - 1] ?? null;
    const isSingle = (stage) => stage === "tp" || stage === "gf";

    const locate = (ev, matchId) => {
        for (let r = 0; r < (ev?.rounds || []).length; r++) {
            const idx = ev.rounds[r].matches.findIndex((match) => match.id === matchId);
            if (idx >= 0) {
                const match = ev.rounds[r].matches[idx];
                return { section: "rounds", group: match.group, round: r, stage: match.stage, idx, match };
            }
        }
        for (const stage of playoffStages) {
            const idx = (ev?.playoffs?.[stage] || []).findIndex((match) => match.id === matchId);
            if (idx >= 0) return { section: "playoffs", group: "P", stage, idx, match: ev.playoffs[stage][idx] };
        }
        return null;
    };

    const update = (ev, matchId, change) => {
        const spot = locate(ev, matchId);
        if (!spot) return ev;
        if (spot.section === "rounds") {
            const rounds = ev.rounds.map((round, r) => (r === spot.round ? { ...round, matches: round.matches.map((match, i) => (i === spot.idx ? change(match) : match)) } : round));
            return { ...ev, rounds };
        }
        const arr = [...ev.playoffs[spot.stage]];
        arr[spot.idx] = change(arr[spot.idx]);
        return { ...ev, playoffs: { ...ev.playoffs, [spot.stage]: arr } };
    };

    const advance = (ev, spot, winner, loser) => {
        if (spot.section === "rounds") return advanceRound ? advanceRound(ev, spot, winner, loser) : ev;
        const holder = { ...ev.playoffs };
        advanceBracket(routes, holder, spot.stage, spot.idx, winner, loser);
        return { ...ev, playoffs: holder };
    };

    const progress = (ev) => {
        if (ev?.phase === openPhase) return (lastRound(ev)?.matches || []).every((match) => match.played) ? nextStep(ev) : ev;
        if (ev?.phase === "playoffs" && playoffList(ev).every((match) => match.played)) return { ...ev, phase: "done" };
        return ev;
    };

    const findCurrent = (ev) => {
        if (ev?.phase === openPhase) return lastRound(ev)?.matches.find((match) => !match.played) ?? null;
        if (ev?.phase === "playoffs") return playoffList(ev).find((match) => !match.played && match.slotA && match.slotB) ?? null;
        return null;
    };

    const findNext = (ev, current) => {
        if (!current) return null;
        const list = ev?.phase === openPhase ? lastRound(ev)?.matches || [] : playoffList(ev);
        return list.slice(list.indexOf(current) + 1).find((match) => !match.played) ?? null;
    };

    const matches = (ev) => [...(ev?.rounds || []).flatMap((round) => round.matches), ...playoffList(ev)];

    const results = (ev) => ({
        winner: getMatchWinnerTeam(ev?.playoffs?.gf?.[0]),
        runnerUp: getMatchLoserTeam(ev?.playoffs?.gf?.[0]),
        thirdPlace: getMatchWinnerTeam(ev?.playoffs?.tp?.[0]),
        fourthPlace: getMatchLoserTeam(ev?.playoffs?.tp?.[0]),
    });

    return {
        playoffStages,
        locate,
        update,
        advance,
        progress,
        matches,
        results,
        findCurrent,
        findNext,
        canOpen: (ev, match) => !!match && !match.played && !!match.slotA && !!match.slotB && findCurrent(ev) === match,
        slotSource,
        isSingle,
        bestOf,
        matchPoints: (match) => bracketMatchPoints(match, bestOf(match?.stage)),
        topPlaces: (ev) => {
            const r = results(ev);
            return [r.winner, r.runnerUp, r.thirdPlace, r.fourthPlace];
        },
    };
};

export const countPickemRounds = (matches, base, prefix) => {
    const counts = matches.reduce((acc, match) => ({ ...acc, [match.stage]: (acc[match.stage] ?? 0) + 1 }), {});
    return base.map((round) => ({ ...round, key: `${prefix}_${round.stage}`, total: counts[round.stage] ?? round.total ?? 0 })).filter((round) => round.total > 0);
};
