import { getLiveSetResult } from "./series.js";

export const SIX_SEVEN_ROUNDS = 67;

export const seriesRoundsOf = (seriesState) =>
    [...(seriesState?.finishedSets || []), getLiveSetResult(seriesState)]
        .filter(Boolean)
        .filter((set, i, list) => list.findIndex((other) => other.set === set.set) === i)
        .reduce((sum, set) => sum + (set.leftScore ?? 0) + (set.rightScore ?? 0), 0);
