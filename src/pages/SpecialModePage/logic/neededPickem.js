import { OFFICIAL_MIN_NEEDED_PICKEM, OFFICIAL_MAX_NEEDED_PICKEM } from "./gameConstants.js";

export const BEST_PICKEM = {
    official: OFFICIAL_MAX_NEEDED_PICKEM,
    skylines: 206,
    gpl: 274,
    gcc: 134,
    pbs: 122,
    openQualifier: { gpl: 98, pbs: 130 },
    pemQualifier: 182,
    pemSmall: 112,
    pemBig: 150,
    fivefold: 146,
    nightfall: 94,
    cst: 66,
    ecl: 64,
    pgx: { cm: 104, im: 79, gm: 133 },
    lotusChallenger: 46,
    lotus: 90,
    clash: 76,
    northlight: 87,
    ess: { lq: 50, ch: 78, main: 52 },
    swc: { sc: 94, main: 52 },
    elo: 106,
    compass: 82,
    fortune: 73,
    island: 55,
    ewc: { oq: 136, main: 162 },
    premier: { groups: 90, showdown: 42, final: 56, world: 64 },
};

export const neededPickemRange = (best) => [Math.round((best * OFFICIAL_MIN_NEEDED_PICKEM) / OFFICIAL_MAX_NEEDED_PICKEM), best];

export const rollNeededPickemPoints = (best) => {
    const [min, max] = neededPickemRange(best);
    return { points: Math.floor(Math.random() * (max - min + 1)) + min, min };
};
