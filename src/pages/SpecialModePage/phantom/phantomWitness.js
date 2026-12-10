import { trophyRoomCounts, hasTrophyRoom } from "../logic/trophyCase.js";

export const pickWitness = (teams, placings) => {
    const ranked = teams
        .map((team, index) => ({ team, index, p: placings?.[team.id], counts: trophyRoomCounts(placings?.[team.id]) }))
        .filter((row) => hasTrophyRoom(row.p) && row.counts.trophies > 0)
        .sort((a, b) => b.counts.trophies - a.counts.trophies || b.counts.medals - a.counts.medals || a.index - b.index);
    return ranked[0]?.team ?? null;
};
