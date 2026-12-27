export const pinCount = (pin, facts) => {
    const [kind, id, award] = pin.split(":");
    if (kind === "pantheon") return facts.pantheon ? 1 : 0;
    if (kind === "ach") return facts.achievements[id] ?? 0;
    return facts.teams[id]?.[award] ?? 0;
};

export const pinsOf = (pins, facts) => pins.map((pin) => ({ pin, count: pinCount(pin, facts) })).filter(({ count }) => count > 0);

export const allPins = (facts, team) => [
    ...(facts.pantheon ? ["pantheon"] : []),
    ...(team ? Object.keys(facts.teams[team] ?? {}).map((award) => `win:${team}:${award}`) : []),
    ...Object.entries(facts.achievements)
        .sort(([, a], [, b]) => b - a)
        .map(([id]) => `ach:${id}`),
];
