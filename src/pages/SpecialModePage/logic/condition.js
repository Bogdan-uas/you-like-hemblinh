import * as legacy from "./conditionLegacy.js";
import { isStillRusty, prematchGapAt, roundsPlayedIn } from "./prematchEdge.js";

const SIDES = ["left", "right"];
const RULES = 2;

const STAGES = [20, 45, 75];
const TIRED_STAGES = [50, 65, 80];
const NERVES_STAGES = [0.02, 0.05, 0.08];

const TIRED_PER_ROUND = 0.75;
const TIRED_OT_FACTOR = 1.25;
const TIRED_SET_BREAK = 4;
const TIRED_START_MAX = 45;
const TIRED_PACE = { 3: 0.62, 4: 0.55 };
const TIRED_PACE_LONGEST = 0.5;
const TIRED_PUSH_FROM = 40;
const TIRED_PUSH_MAX = 0.04;
const TIRED_EDGE_FADE = 0.25;

const MOOD_PUSH = { tilt: -0.13, fire: 0.09, ease: -0.07 };
const MOOD_KEEP = { tilt: 0.6, fire: 0.4, ease: 0 };
const TILT_KEEP_AFTER_WIN = 0.25;
const TILT_GROWS_FROM = 4;
const TILT_GROWTH = 3;

const NERVES_FROM = 60;
const NERVES_MAX = 0.07;
const NERVES_MATCH_FACTOR = 1.3;
const NERVES_WASTED = 0.014;
const NERVES_CAP = 0.13;

const PUSH_CAP = 0.16;

const EXPECTED_SET_ROUNDS = 23;
const EXPECTED_MARGINS = [[2, 0.27], [3, 0.12], [4, 0.13], [5, 0.12], [6, 0.11], [7, 0.09], [8, 0.07], [9, 0.05], [10, 0.03], [11, 0.01]];
const EXPECTED_THROWN = 4;
const EXPECTED_FADE_ROUNDS = 9;

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const valueOf = (stats, key, fallback = 50) => clamp(Number.isFinite(Number(stats?.[key])) ? Number(stats[key]) : fallback, 0, 150);
const foeOf = (side) => (side === "left" ? "right" : "left");
const round3 = (n) => Math.round(n * 1000) / 1000;
const bySide = (read) => ({ left: read("left"), right: read("right") });
const stageOf = (value, stages) => stages.filter((from) => value >= from).length;

const rollOf = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
    h = Math.imul(h, 0x297a2d39);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
};

const isStaged = (setup) => setup?.rules === RULES;

const paceOf = (setsToWin) => (setsToWin > 4 ? TIRED_PACE_LONGEST : TIRED_PACE[setsToWin] ?? 1);

export const buildConditionSetup = (seededStats, fatigue, legs = null, setsToWin = 2) => {
    const pace = paceOf(setsToWin);
    const sideOf = (side) => {
        const stamina = clamp((valueOf(seededStats?.[side], "marathon") + valueOf(seededStats?.[side], "endurance")) / 2, 0, 100);
        const before = clamp(Number(fatigue?.[side]) || 0, 0, 100);
        return {
            rate: round3(pace * TIRED_PER_ROUND * (1.35 - (0.7 * stamina) / 100) * (1 + (0.4 * before) / 100)),
            start: Math.round(pace * Math.min(TIRED_START_MAX, before * 0.3 + (legs?.[side] ?? 0))),
        };
    };
    return { rules: RULES, left: sideOf("left"), right: sideOf("right") };
};

const freshCondition = (setup) => ({
    tired: bySide((side) => setup[side].start),
    tilt: { left: 0, right: 0 },
    fire: { left: 0, right: 0 },
    ease: { left: 0, right: 0 },
    lead: { left: 0, right: 0 },
    wasted: { left: 0, right: 0 },
    run: { left: 0, right: 0 },
});

export const conditionOf = (s) => {
    const setup = s?.matchCtx?.condition;
    if (!setup) return null;
    if (!isStaged(setup)) return legacy.conditionOf(s);
    return s.condition ?? freshCondition(setup);
};

const pointScoreOf = (s) => 12 + (s.isOvertime ? 3 * Math.max(1, s.overtimeBlock || 1) : 0);

const pointSideOf = (s) => {
    if ((s.tiebreakerPhase ?? "idle") !== "idle") return null;
    const point = pointScoreOf(s);
    const left = s.roundWins ?? 0;
    const right = s.roundLosses ?? 0;
    return left === point && right < point ? "left" : right === point && left < point ? "right" : null;
};

export const conditionContextOf = (s) => {
    const state = conditionOf(s);
    if (!state) return null;
    const pointSide = pointSideOf(s);
    const sets = pointSide === "left" ? s.playerWonSets : s.playerLostSets;
    return { state, pointSide, matchPoint: !!pointSide && (sets ?? 0) >= (s.setsToWin ?? 2) - 1, before: prematchGapAt(s.matchCtx.prematch, roundsPlayedIn(s)) };
};

const tiredShareOf = (value) => clamp((value - TIRED_PUSH_FROM) / (100 - TIRED_PUSH_FROM), 0, 1);
const tiredPushOf = (value) => TIRED_PUSH_MAX * tiredShareOf(value);

const partPushOf = (part, value) => (value >= STAGES[0] ? (MOOD_PUSH[part] * Math.min(100, value)) / 100 : 0);
const moodPushOf = (state, side) => partPushOf("tilt", state.tilt[side]) + partPushOf("fire", state.fire[side]) + partPushOf("ease", state.ease[side]);

const nervesPushOf = (composure, matchPoint, wasted = 0) =>
    Math.min(
        NERVES_CAP,
        clamp((NERVES_FROM - composure) / NERVES_FROM, 0, 1) * NERVES_MAX * (matchPoint ? NERVES_MATCH_FACTOR : 1) +
            wasted * NERVES_WASTED * clamp(1.4 - composure / 100, 0.2, 1.4),
    );

const combine = ({ leftTired, rightTired, moodGap, pointSide, matchPoint, wasted = 0, stats, before = 0 }) => {
    const nerves = pointSide ? nervesPushOf(valueOf(stats?.[pointSide], "composure"), matchPoint, wasted) : 0;
    return {
        add: clamp(moodGap - tiredPushOf(leftTired) + tiredPushOf(rightTired) + (pointSide === "left" ? -nerves : nerves), -PUSH_CAP, PUSH_CAP) + before,
        keep: 1 - TIRED_EDGE_FADE * tiredShareOf(Math.min(leftTired, rightTired)),
    };
};

export const conditionEdgeOf = (ctx) => {
    if (!ctx?.condition) return null;
    const { state, pointSide, matchPoint, before } = ctx.condition;
    if (!state.tilt) return legacy.conditionEdgeOf(ctx);
    return combine({
        leftTired: state.tired.left,
        rightTired: state.tired.right,
        moodGap: moodPushOf(state, "left") - moodPushOf(state, "right"),
        pointSide,
        matchPoint,
        wasted: pointSide ? state.wasted[pointSide] : 0,
        stats: ctx.liveStats,
        before,
    });
};

const calmFactorOf = (antiTilt) => clamp(1.35 - (0.7 * antiTilt) / 100, 0.3, 1.35);

const tiltAfterRound = (tilt, run, won, antiTilt) => {
    if (!tilt) return 0;
    const calm = calmFactorOf(antiTilt);
    if (won) return Math.max(0, tilt - ((4 + 0.08 * tilt) * (1 + 0.15 * (run - 1))) / calm);
    if (-run >= TILT_GROWS_FROM && tilt >= STAGES[0]) return Math.min(100, tilt + TILT_GROWTH * calm);
    return Math.max(0, tilt - 1.5);
};

export const conditionAfterRound = (s, { winnerSide, leftScore, rightScore }) => {
    const state = conditionOf(s);
    if (!state) return null;
    const setup = s.matchCtx.condition;
    if (!isStaged(setup)) return legacy.conditionAfterRound(s, { winnerSide, leftScore, rightScore });
    const cost = s.isOvertime ? TIRED_OT_FACTOR : 1;
    const pointSide = pointSideOf(s);
    const scoreOf = (side) => (side === "left" ? leftScore : rightScore);
    const run = bySide((side) => (winnerSide === side ? Math.max(0, state.run[side]) + 1 : Math.min(0, state.run[side]) - 1));
    return {
        tired: bySide((side) => round3(Math.min(100, state.tired[side] + setup[side].rate * cost))),
        tilt: bySide((side) => round3(tiltAfterRound(state.tilt[side], run[side], winnerSide === side, valueOf(s.liveStats?.[side], "antiTilt")))),
        fire: bySide((side) => round3(Math.max(0, state.fire[side] - (winnerSide === side ? 3 : 7)))),
        ease: bySide((side) => round3(Math.max(0, state.ease[side] - (winnerSide === side ? 2 : 9)))),
        lead: bySide((side) => Math.max(state.lead[side], scoreOf(side) - scoreOf(foeOf(side)))),
        wasted: bySide((side) => state.wasted[side] + (pointSide === side && winnerSide !== side ? 1 : 0)),
        run,
    };
};

const painOf = ({ margin, lead, wasted, late }) =>
    90 * Math.pow(clamp((margin - 2) / 11, 0, 1), 1.5) +
    62 * clamp((lead - 2) / 7, 0, 1) +
    Math.min(30, wasted ? 6 + 6 * wasted : 0) +
    (late ? 6 : 0);

const joyOf = ({ foeLead, foeWasted, late }) =>
    56 * clamp((foeLead - 3) / 6, 0, 1) + Math.min(30, foeWasted ? 12 + 6 * foeWasted : 0) + (late ? 18 : 0);

const easeOf = ({ margin, setLead }) => (75 * clamp((margin - 5) / 8, 0, 1) + 14 * Math.max(0, setLead - 1)) * (setLead > 0 ? 1 : 0.6);

const fireFactorOf = (bounceBack) => clamp(0.65 + (0.7 * bounceBack) / 100, 0.65, 1.5);
const easeFactorOf = (composure) => clamp(1.4 - (0.8 * composure) / 100, 0.3, 1.4);
const wakeChanceOf = (bounceBack, pain) => clamp(0.2 * (0.4 + (1.2 * bounceBack) / 100), 0, 0.4) * (pain >= STAGES[2] ? 0.35 : 1);
const wakeOf = (pain) => 34 + 0.35 * pain;

const meter = (value) => round3(clamp(value, 0, 100));

export const conditionAfterSet = (s, state, { winnerSide, leftScore, rightScore, late = false, seriesOver = false, liveStats }) => {
    if (!state) return null;
    const setup = s.matchCtx?.condition;
    if (!isStaged(setup)) return legacy.conditionAfterSet(s, state, { winnerSide, leftScore, rightScore, late, seriesOver, liveStats });
    if (seriesOver) return { ...freshCondition(setup), tired: state.tired };

    const loserSide = foeOf(winnerSide);
    const margin = Math.abs((leftScore ?? 0) - (rightScore ?? 0));
    const seed = [s.leftTeam?.id, s.rightTeam?.id, s.setNumber, leftScore, rightScore, s.lastMultiplierLeft, s.lastMultiplierRight, state.tired.left, state.tired.right].join("|");
    const luck = (name, spread) => 1 - spread + 2 * spread * rollOf(`${seed}|${name}`);
    const setsOf = (side) => (side === "left" ? s.playerWonSets : s.playerLostSets) ?? 0;
    const setLead = setsOf(winnerSide) + 1 - setsOf(loserSide);
    const stat = (side, key) => valueOf(liveStats?.[side], key);

    const pain = painOf({ margin, lead: state.lead[loserSide], wasted: state.wasted[loserSide], late }) * luck("pain", 0.15);
    const awake = pain >= STAGES[0] && rollOf(`${seed}|awake`) < wakeChanceOf(stat(loserSide, "bounceBack"), pain);
    const joy = joyOf({ foeLead: state.lead[loserSide], foeWasted: state.wasted[loserSide], late }) * luck("joy", 0.15) * fireFactorOf(stat(winnerSide, "bounceBack"));
    const ease = late ? 0 : easeOf({ margin, setLead }) * luck("ease", 0.2) * easeFactorOf(stat(winnerSide, "composure"));
    const lostMatchPoint = setsOf(loserSide) >= (s.setsToWin ?? 2) - 1;

    const read = (winner, loser) => bySide((side) => (side === winnerSide ? winner : loser));
    const winnerFire = meter(state.fire[winnerSide] * MOOD_KEEP.fire + joy);
    return {
        tired: bySide((side) => Math.max(0, round3(state.tired[side] - TIRED_SET_BREAK))),
        tilt: read(
            winnerFire >= STAGES[0] ? 0 : meter(state.tilt[winnerSide] * TILT_KEEP_AFTER_WIN),
            awake ? 0 : meter(state.tilt[loserSide] * MOOD_KEEP.tilt + pain * calmFactorOf(stat(loserSide, "antiTilt"))),
        ),
        fire: read(winnerFire, awake ? meter(wakeOf(pain) * fireFactorOf(stat(loserSide, "bounceBack"))) : 0),
        ease: read(winnerFire >= STAGES[0] ? 0 : meter(ease), 0),
        lead: { left: 0, right: 0 },
        wasted: read(0, lostMatchPoint ? Math.ceil(state.wasted[loserSide] / 2) : 0),
        run: { left: 0, right: 0 },
    };
};

const BADGES_MAX = 2;
const LEGACY_CODES = { n: "n1", t: "t2", f: "f2", r: "r1", h: "h2", e: "h3" };

export const conditionBadgesOf = (s, side) => {
    const context = conditionContextOf(s);
    if (!context) return [];
    if (!isStaged(s.matchCtx.condition)) return legacy.conditionBadgesOf(s, side);
    const { state, pointSide, matchPoint } = context;
    const badges = [];
    const add = (code, stage) => stage && badges.push(`${code}${stage}`);
    if (pointSide === side) add("n", stageOf(nervesPushOf(valueOf(s.liveStats?.[side], "composure"), matchPoint, state.wasted[side]), NERVES_STAGES));
    add("t", stageOf(state.tilt[side], STAGES));
    add("f", stageOf(state.fire[side], STAGES));
    add("r", stageOf(state.ease[side], STAGES));
    add("h", stageOf(state.tired[side], TIRED_STAGES));
    if (isStillRusty(s, side)) badges.push("c1");
    return badges.slice(0, BADGES_MAX);
};

export const encodeConditionBadges = (s) => SIDES.map((side) => conditionBadgesOf(s, side).join("")).join("/");

export const decodeConditionBadges = (code, side) => {
    if (typeof code !== "string") return [];
    const own = code.split("/")[side === "left" ? 0 : 1] ?? "";
    return (own.match(/[ntfrhec][1-3]?/g) ?? []).map((badge) => (badge.length > 1 ? badge : LEGACY_CODES[badge]));
};

const expectedMoodPush = (stats, lostSet) =>
    EXPECTED_MARGINS.reduce((sum, [margin, share]) => {
        if (!lostSet) {
            const joy = joyOf({ foeLead: EXPECTED_THROWN, foeWasted: 0, late: margin === 2 }) * fireFactorOf(valueOf(stats, "bounceBack"));
            const ease = easeOf({ margin, setLead: 1 }) * easeFactorOf(valueOf(stats, "composure"));
            return sum + share * (partPushOf("fire", joy) + partPushOf("ease", ease));
        }
        const pain = painOf({ margin, lead: EXPECTED_THROWN, wasted: 0, late: margin === 2 });
        const chance = pain >= STAGES[0] ? wakeChanceOf(valueOf(stats, "bounceBack"), pain) : 0;
        return (
            sum +
            share *
                ((1 - chance) * partPushOf("tilt", pain * calmFactorOf(valueOf(stats, "antiTilt"))) +
                    chance * partPushOf("fire", wakeOf(pain) * fireFactorOf(valueOf(stats, "bounceBack"))))
        );
    }, 0);

const FADE_PER_ROUND = { tilt: 4, fire: 5, ease: 5.5 };

const laterMood = (state, rounds) =>
    Object.fromEntries(Object.entries(FADE_PER_ROUND).map(([part, fade]) => [part, bySide((side) => Math.max(0, state[part][side] - fade * rounds))]));

export const createConditionForecast = (options) => {
    const { matchCtx, stats, setsToWin, state = null, startSets = 0 } = options;
    const setup = matchCtx?.condition;
    if (!setup) return null;
    if (!isStaged(setup)) return legacy.createConditionForecast(options);
    const base = state ?? freshCondition(setup);
    const tiredAt = (side, setsLater, rounds) =>
        clamp(base.tired[side] + setsLater * (setup[side].rate * EXPECTED_SET_ROUNDS - TIRED_SET_BREAK) + setup[side].rate * rounds, 0, 100);

    return ({ leftSets, rightSets, prevLoser }) => {
        const setsLater = leftSets + rightSets - startSets;
        const known = state && setsLater === 0;
        const expected = !known && prevLoser ? expectedMoodPush(stats.left, prevLoser === "left") - expectedMoodPush(stats.right, prevLoser === "right") : 0;
        const moodGapAt = (rounds) => {
            if (!known) return expected * Math.max(0, 1 - rounds / EXPECTED_FADE_ROUNDS);
            const mood = laterMood(base, rounds);
            return moodPushOf(mood, "left") - moodPushOf(mood, "right");
        };
        return (rounds, pointSide = null) =>
            combine({
                leftTired: tiredAt("left", setsLater, rounds),
                rightTired: tiredAt("right", setsLater, rounds),
                moodGap: moodGapAt(rounds),
                pointSide,
                matchPoint: !!pointSide && (pointSide === "left" ? leftSets : rightSets) >= setsToWin - 1,
                stats,
                before: prematchGapAt(matchCtx.prematch, (leftSets + rightSets) * EXPECTED_SET_ROUNDS + rounds),
            });
    };
};
