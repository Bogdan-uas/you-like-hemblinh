const SIDES = ["left", "right"];

export const TIRED_AT = 50;
export const EXHAUSTED_AT = 80;

const TIRED_PER_ROUND = 0.75;
const TIRED_OT_FACTOR = 1.25;
const TIRED_SET_BREAK = 4;
const TIRED_PUSH_FROM = 40;
const TIRED_PUSH_MAX = 0.04;
const TIRED_EDGE_FADE = 0.25;

const TILT_LIFE = 20;
const FIRED_LIFE = 16;
const RELAXED_LIFE = 12;
const RELAXED_POWER = 0.045;
const RELAXED_MARGIN = 7;
const FIRED_POWER = 0.05;

const NERVES_FROM = 60;
const NERVES_MAX = 0.07;
const NERVES_MATCH_FACTOR = 1.3;
const NERVES_SHOWN_AT = 0.02;

const EXPECTED_SET_ROUNDS = 23;
const EXPECTED_SEVERITY = 0.35;
const EXPECTED_BLOWOUT = 0.35;

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const valueOf = (stats, key, fallback = 50) => clamp(Number.isFinite(Number(stats?.[key])) ? Number(stats[key]) : fallback, 0, 150);
const foeOf = (side) => (side === "left" ? "right" : "left");
const round3 = (n) => Math.round(n * 1000) / 1000;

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

export const buildConditionSetup = (seededStats, fatigue) => {
    const sideOf = (side) => {
        const stamina = clamp((valueOf(seededStats?.[side], "marathon") + valueOf(seededStats?.[side], "endurance")) / 2, 0, 100);
        const before = clamp(Number(fatigue?.[side]) || 0, 0, 100);
        return {
            rate: round3(TIRED_PER_ROUND * (1.35 - (0.7 * stamina) / 100) * (1 + (0.4 * before) / 100)),
            start: Math.round(before * 0.3),
        };
    };
    return { left: sideOf("left"), right: sideOf("right") };
};

const freshCondition = (setup) => ({
    tired: { left: setup.left.start, right: setup.right.start },
    mood: { left: null, right: null },
    lead: { left: 0, right: 0 },
    point: { left: false, right: false },
});

export const conditionOf = (s) => {
    const setup = s?.matchCtx?.condition;
    if (!setup) return null;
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
    return { state, pointSide, matchPoint: !!pointSide && (sets ?? 0) >= (s.setsToWin ?? 2) - 1 };
};

const tiredShareOf = (value) => clamp((value - TIRED_PUSH_FROM) / (100 - TIRED_PUSH_FROM), 0, 1);
const tiredPushOf = (value) => TIRED_PUSH_MAX * tiredShareOf(value);

const moodPushOf = (mood) => (mood ? (mood.kind === "fired" ? 1 : -1) * mood.power * clamp(mood.life / mood.total, 0, 1) : 0);

const nervesPushOf = (composure, matchPoint) =>
    clamp((NERVES_FROM - composure) / NERVES_FROM, 0, 1) * NERVES_MAX * (matchPoint ? NERVES_MATCH_FACTOR : 1);

const combine = ({ leftTired, rightTired, moodGap, pointSide, matchPoint, stats }) => {
    const nerves = pointSide ? nervesPushOf(valueOf(stats?.[pointSide], "composure"), matchPoint) : 0;
    return {
        add: moodGap - tiredPushOf(leftTired) + tiredPushOf(rightTired) + (pointSide === "left" ? -nerves : nerves),
        keep: 1 - TIRED_EDGE_FADE * tiredShareOf(Math.min(leftTired, rightTired)),
    };
};

export const conditionEdgeOf = (ctx) => {
    if (!ctx?.condition) return null;
    const { state, pointSide, matchPoint } = ctx.condition;
    return combine({
        leftTired: state.tired.left,
        rightTired: state.tired.right,
        moodGap: moodPushOf(state.mood.left) - moodPushOf(state.mood.right),
        pointSide,
        matchPoint,
        stats: ctx.liveStats,
    });
};

const LIFE_COST = {
    tilted: { won: 3, lost: 1 },
    fired: { won: 1, lost: 2.5 },
    relaxed: { won: 1, lost: 4 },
};

const stepMood = (mood, won) => {
    if (!mood) return null;
    const life = mood.life - LIFE_COST[mood.kind][won ? "won" : "lost"];
    return life > 0 ? { ...mood, life } : null;
};

export const conditionAfterRound = (s, { winnerSide, leftScore, rightScore }) => {
    const state = conditionOf(s);
    if (!state) return null;
    const setup = s.matchCtx.condition;
    const point = pointScoreOf(s);
    const cost = s.isOvertime ? TIRED_OT_FACTOR : 1;
    const bySide = (read) => ({ left: read("left"), right: read("right") });
    const scoreOf = (side) => (side === "left" ? leftScore : rightScore);
    return {
        tired: bySide((side) => round3(Math.min(100, state.tired[side] + setup[side].rate * cost))),
        mood: bySide((side) => stepMood(state.mood[side], winnerSide === side)),
        lead: bySide((side) => Math.max(state.lead[side], scoreOf(side) - scoreOf(foeOf(side)))),
        point: bySide((side) => state.point[side] || (scoreOf(side) === point && scoreOf(foeOf(side)) < point)),
    };
};

const tiltChanceOf = (antiTilt, severity) => clamp((0.15 + 0.5 * severity) * (1.65 - (1.3 * antiTilt) / 100), 0.03, 0.85);
const tiltPowerOf = (antiTilt, severity) => (0.06 + 0.05 * severity) * (1.25 - (0.5 * antiTilt) / 100);
const firedChanceOf = (bounceBack) => clamp(0.16 * (0.4 + (1.2 * bounceBack) / 100), 0, 0.35);
const relaxedChanceOf = (composure, margin) => clamp((0.15 + 0.07 * (margin - RELAXED_MARGIN)) * (1.5 - composure / 100), 0, 0.6);

const moodOf = (kind, power, total) => ({ kind, power: round3(power), life: round3(total), total: round3(total) });

const setLossSeverity = ({ lead, hadPoint, margin, late }) =>
    clamp(0.25 + 0.35 * clamp((lead - 3) / 6, 0, 1) + (hadPoint ? 0.25 : 0) + 0.25 * clamp((margin - 6) / 6, 0, 1) + (late ? 0.1 : 0), 0, 1);

export const conditionAfterSet = (s, state, { winnerSide, leftScore, rightScore, late = false, seriesOver = false, liveStats }) => {
    if (!state) return null;
    const settled = {
        tired: state.tired,
        mood: { left: null, right: null },
        lead: { left: 0, right: 0 },
        point: { left: false, right: false },
    };
    if (seriesOver) return settled;

    const loserSide = foeOf(winnerSide);
    const margin = Math.abs((leftScore ?? 0) - (rightScore ?? 0));
    const seed = [s.leftTeam?.id, s.rightTeam?.id, s.setNumber, leftScore, rightScore, s.lastMultiplierLeft, s.lastMultiplierRight, state.tired.left, state.tired.right].join("|");

    const antiTilt = valueOf(liveStats?.[loserSide], "antiTilt");
    const severity = setLossSeverity({ lead: state.lead[loserSide], hadPoint: state.point[loserSide], margin, late });
    const tiltChance = tiltChanceOf(antiTilt, severity);
    const reaction = rollOf(`${seed}|loser`);
    if (reaction < tiltChance) {
        settled.mood[loserSide] = moodOf("tilted", tiltPowerOf(antiTilt, severity), TILT_LIFE * (1.25 - (0.5 * antiTilt) / 100));
    } else if (reaction > 1 - Math.min(1 - tiltChance, firedChanceOf(valueOf(liveStats?.[loserSide], "bounceBack")))) {
        settled.mood[loserSide] = moodOf("fired", FIRED_POWER, FIRED_LIFE);
    }

    if (!late && margin >= RELAXED_MARGIN && rollOf(`${seed}|winner`) < relaxedChanceOf(valueOf(liveStats?.[winnerSide], "composure"), margin)) {
        settled.mood[winnerSide] = moodOf("relaxed", RELAXED_POWER, RELAXED_LIFE);
    }

    settled.tired = {
        left: Math.max(0, round3(state.tired.left - TIRED_SET_BREAK)),
        right: Math.max(0, round3(state.tired.right - TIRED_SET_BREAK)),
    };
    return settled;
};

const BADGE_CODES = { nervy: "n", tilted: "t", fired: "f", relaxed: "r", exhausted: "e", tired: "h" };
const BADGE_OF_CODE = Object.fromEntries(Object.entries(BADGE_CODES).map(([kind, code]) => [code, kind]));
const BADGES_MAX = 2;

export const conditionBadgesOf = (s, side) => {
    const context = conditionContextOf(s);
    if (!context) return [];
    const { state, pointSide, matchPoint } = context;
    const badges = [];
    if (pointSide === side && nervesPushOf(valueOf(s.liveStats?.[side], "composure"), matchPoint) >= NERVES_SHOWN_AT) badges.push("nervy");
    if (state.mood[side]) badges.push(state.mood[side].kind);
    const tired = state.tired[side];
    if (tired >= TIRED_AT) badges.push(tired >= EXHAUSTED_AT ? "exhausted" : "tired");
    return badges.slice(0, BADGES_MAX);
};

export const encodeConditionBadges = (s) => SIDES.map((side) => conditionBadgesOf(s, side).map((kind) => BADGE_CODES[kind]).join("")).join("/");

export const decodeConditionBadges = (code, side) => {
    if (typeof code !== "string") return [];
    return [...(code.split("/")[side === "left" ? 0 : 1] ?? "")].map((char) => BADGE_OF_CODE[char]).filter(Boolean);
};

const expectedMoodPush = (stats, lostSet) => {
    if (!lostSet) return -EXPECTED_BLOWOUT * relaxedChanceOf(valueOf(stats, "composure"), RELAXED_MARGIN + 1) * RELAXED_POWER;
    const antiTilt = valueOf(stats, "antiTilt");
    return firedChanceOf(valueOf(stats, "bounceBack")) * FIRED_POWER - tiltChanceOf(antiTilt, EXPECTED_SEVERITY) * tiltPowerOf(antiTilt, EXPECTED_SEVERITY);
};

export const createConditionForecast = ({ matchCtx, stats, setsToWin, state = null, startSets = 0 }) => {
    const setup = matchCtx?.condition;
    if (!setup) return null;
    const base = state ?? freshCondition(setup);
    const tiredAt = (side, setsLater, rounds) =>
        clamp(base.tired[side] + setsLater * (setup[side].rate * EXPECTED_SET_ROUNDS - TIRED_SET_BREAK) + setup[side].rate * rounds, 0, 100);

    return ({ leftSets, rightSets, prevLoser }) => {
        const setsLater = leftSets + rightSets - startSets;
        const known = state && setsLater === 0;
        const moodAtStart = known
            ? moodPushOf(base.mood.left) - moodPushOf(base.mood.right)
            : prevLoser
                ? expectedMoodPush(stats.left, prevLoser === "left") - expectedMoodPush(stats.right, prevLoser === "right")
                : 0;
        return (rounds, pointSide = null) =>
            combine({
                leftTired: tiredAt("left", setsLater, rounds),
                rightTired: tiredAt("right", setsLater, rounds),
                moodGap: moodAtStart * Math.max(0, 1 - rounds / 10),
                pointSide,
                matchPoint: !!pointSide && (pointSide === "left" ? leftSets : rightSets) >= setsToWin - 1,
                stats,
            });
    };
};
