export const PEM_GROUP_CONNECTOR_LINKS = (() => {
    const links = [];
    const add = (fromStage, fromIdx, toStage, toIdx, toSlot) =>
        links.push({ from: `${fromStage}-${fromIdx}`, to: `${toStage}-${toIdx}`, toY: toSlot === "slotB" ? 0.75 : 0.25 });
    const pairSlot = (i) => (i % 2 === 0 ? "slotA" : "slotB");

    for (let i = 0; i < 4; i++) add("uo", i, "usf", Math.floor(i / 2), pairSlot(i));
    for (let i = 0; i < 2; i++) add("usf", i, "uf", 0, pairSlot(i));
    for (let i = 0; i < 2; i++) add("lr1", i, "lsf", i, "slotA");
    for (let i = 0; i < 2; i++) add("lsf", i, "lf", 0, pairSlot(i));

    return links;
})();

export const PEM_PLAYOFFS_CONNECTOR_LINKS = [
    { from: "qf-0", to: "sf-0", toY: 0.75 },
    { from: "qf-1", to: "sf-1", toY: 0.75 },
    { from: "sf-0", to: "gf-0", toY: 0.25 },
    { from: "sf-1", to: "gf-0", toY: 0.75 },
];

export const PBS_FINALS_CONNECTOR_LINKS = [
    { from: "sf-0", to: "gf-0", toY: 0.25 },
    { from: "sf-1", to: "gf-0", toY: 0.75 },
];

export const GCC_KNOCKOUT_CONNECTOR_LINKS = [
    ...[0, 1, 2, 3].map((i) => ({ from: `po-${i}`, to: `qf-${i}`, toY: 0.75 })),
    ...[0, 1, 2, 3].map((i) => ({ from: `qf-${i}`, to: `sf-${Math.floor(i / 2)}`, toY: i % 2 === 0 ? 0.25 : 0.75 })),
    { from: "sf-0", to: "gf-0", toY: 0.25 },
    { from: "sf-1", to: "gf-0", toY: 0.75 },
];

export const PLAYOFFS_CONNECTOR_LINKS = [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ from: `ro16-${i}`, to: `qf-${Math.floor(i / 2)}`, toY: i % 2 === 0 ? 0.25 : 0.75 })),
    ...[0, 1, 2, 3].map((i) => ({ from: `qf-${i}`, to: `sf-${Math.floor(i / 2)}`, toY: i % 2 === 0 ? 0.25 : 0.75 })),
    { from: "sf-0", to: "gf-0", toY: 0.25 },
    { from: "sf-1", to: "gf-0", toY: 0.75 },
];

export const QUALIFIER_CONNECTOR_LINKS = (() => {
    const links = [];
    const add = (fromStage, fromIdx, toStage, toIdx, toSlot) =>
        links.push({ from: `${fromStage}-${fromIdx}`, to: `${toStage}-${toIdx}`, toY: toSlot === "slotB" ? 0.75 : 0.25 });
    const pairSlot = (i) => (i % 2 === 0 ? "slotA" : "slotB");

    for (let i = 0; i < 8; i++) add("uo", i, "uqf", Math.floor(i / 2), pairSlot(i));
    for (let i = 0; i < 4; i++) add("uqf", i, "usf", Math.floor(i / 2), pairSlot(i));
    for (let i = 0; i < 2; i++) add("usf", i, "uf", 0, pairSlot(i));
    for (let i = 0; i < 4; i++) add("lr1", i, "lr2", i, "slotA");
    for (let i = 0; i < 4; i++) add("lr2", i, "lr3", Math.floor(i / 2), pairSlot(i));
    for (let i = 0; i < 2; i++) add("lr3", i, "lsf", i, "slotA");
    for (let i = 0; i < 2; i++) add("lsf", i, "lf", 0, pairSlot(i));
    add("lf", 0, "cf", 0, "slotA");

    return links;
})();

const SHIFT = { M: [1, 1], L: [1, 1], C: [1, 1], H: [1, 0], V: [0, 1] };

export const shiftPath = (path, dx, dy) =>
    path.replace(/([MLCHV])([^A-Za-z]*)/g, (_, command, numbers) => {
        const [moveX, moveY] = SHIFT[command];
        const moved = numbers.trim().split(/[\s,]+/).map((value, i) => {
            const isX = command === "V" ? false : command === "H" || i % 2 === 0;
            return +(Number(value) + (isX ? dx * moveX : dy * moveY)).toFixed(2);
        });
        return `${command}${moved.join(" ")} `;
    }).trim();

export const buildConnectorPath = (x1, y1, x2, y2, radius = 8, shift = 0) => {
    if (Math.abs(y2 - y1) < 1) return `M${x1} ${y1} H${x2}`;

    const midX = x1 + (x2 - x1) / 2 + shift;
    const dir = y2 > y1 ? 1 : -1;
    const side = x2 >= x1 ? 1 : -1;
    const r = Math.max(0, Math.min(radius, Math.abs(y2 - y1) / 2, Math.abs(midX - x1) - 4, Math.abs(x2 - midX) - 4));
    const k = r * 0.36;

    return [
        `M${x1} ${y1}`,
        `H${midX - side * r}`,
        `C${midX - side * k} ${y1} ${midX} ${y1 + dir * k} ${midX} ${y1 + dir * r}`,
        `V${y2 - dir * r}`,
        `C${midX} ${y2 - dir * k} ${midX + side * k} ${y2} ${midX + side * r} ${y2}`,
        `H${x2}`,
    ].join(" ");
};

export const winnerDataOf = (match) => {
    if (!match?.played || !match.winnerTeamId) return null;
    const winner = [match.slotA, match.slotB].find((team) => team?.id === match.winnerTeamId);
    return winner ? { "data-winner": winner.id, "data-winner-color": winner.color } : null;
};
