export const MEDAL_RINGS = { 1: "#e8b923", 2: "#b4b9c6", 3: "#c27a35" };

export const TAIL_RING = "#a9acb8";

export const leaderboardMedalOf = (rank) => (rank >= 1 && rank <= 3 ? rank : 0);

export const leaderboardRingOf = (rank, placementColor) => MEDAL_RINGS[rank] ?? (rank >= 4 && rank <= 10 && placementColor ? placementColor : TAIL_RING);
