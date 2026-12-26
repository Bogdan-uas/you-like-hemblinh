import { OFFICIAL_MIN_NEEDED_PICKEM, OFFICIAL_MAX_NEEDED_PICKEM } from "./gameConstants.js";

export const neededPickemRange = (best) => [Math.round((best * OFFICIAL_MIN_NEEDED_PICKEM) / OFFICIAL_MAX_NEEDED_PICKEM), best];

export const rollNeededPickemPoints = (best) => {
    const [min, max] = neededPickemRange(best);
    return { points: Math.floor(Math.random() * (max - min + 1)) + min, min };
};
