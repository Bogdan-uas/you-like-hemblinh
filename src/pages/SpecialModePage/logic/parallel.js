import { FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID } from "./tournamentTypes.jsx";
import { ELO_FIELD } from "./eloClash.jsx";
import { COMPASS_FIELD } from "./compass.jsx";
import { FORTUNE_FIELD } from "./fortune.jsx";
import { ISLAND_FIELD } from "./clutchIsland.jsx";
import { CLASH_FIELD } from "./clash.jsx";
import { NORTHLIGHT_FIELD } from "./northlight.jsx";
import { LOTUS_DIRECT, LOTUS_CH_FIELD } from "./lotus.jsx";

export const PARALLEL_FIELD_SIZES = {
    [FACEOFF_ELO_TYPE_ID]: ELO_FIELD,
    [COMPASS_TYPE_ID]: COMPASS_FIELD,
    [FORTUNE_TYPE_ID]: FORTUNE_FIELD,
    [CLUTCH_ISLAND_TYPE_ID]: ISLAND_FIELD,
    [STORMDRAFT_CLASH_TYPE_ID]: CLASH_FIELD,
    [NORTHLIGHT_TYPE_ID]: NORTHLIGHT_FIELD,
    [LOTUS_TYPE_ID]: LOTUS_DIRECT + LOTUS_CH_FIELD,
};

export const PARALLEL_LOW_TYPES = [FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID];
export const PARALLEL_HIGH_TYPES = [LOTUS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID];
export const PARALLEL_GROUPS = [PARALLEL_LOW_TYPES, PARALLEL_HIGH_TYPES];
export const PARALLEL_CHANCE = 0.35;

export const parallelGroupOf = (typeId) => PARALLEL_GROUPS.find((group) => group.includes(typeId)) ?? null;

export const parallelTypeOf = (typeId) => (typeId === LOTUS_CH_TYPE_ID ? LOTUS_TYPE_ID : typeId);

const CLASH_OPENING = ["uo", "uqf", "lr1", "lr2", "lr3"];

export const parallelBreakPassed = (ev) => {
    if (!ev) return false;
    if (ev.kind === "sdClash") return CLASH_OPENING.every((stage) => (ev.bracket?.[stage] || []).every((match) => match.played || match.bye));
    return ev.phase === "playoffs" || ev.phase === "done";
};

export const parallelBreakReached = (before, next) => next?.phase !== "done" && !parallelBreakPassed(before) && parallelBreakPassed(next);

const takesFirst = (index) => index % 4 === 0 || index % 4 === 3;

export const splitParallelField = (teams, mainType, twinType) => {
    const mainSize = PARALLEL_FIELD_SIZES[mainType] ?? 0;
    const twinSize = PARALLEL_FIELD_SIZES[twinType] ?? 0;
    const main = [];
    const twin = [];
    for (let i = 0; i < (teams || []).length && (main.length < mainSize || twin.length < twinSize); i++) {
        const toMain = main.length >= mainSize ? false : twin.length >= twinSize ? true : takesFirst(i);
        (toMain ? main : twin).push(teams[i]);
    }
    return { main, twin };
};
