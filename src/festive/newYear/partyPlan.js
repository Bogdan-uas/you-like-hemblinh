const TEAMS = 64;
const WISH_HALF = 335;

export const TALKS = [
    { from: 3.4, to: 9.4 },
    { from: 10.6, to: 16.6 },
    { from: 17.8, to: 24.2 },
];

export const isTalking = (t) => TALKS.some(({ from }) => t > from && t < from + 3.2);

export const unitOf = ({ w, h, u }) => Math.max(0.62, Math.min(1.5, Math.min(h / 900, Math.max(w / 1100, 0.72)))) * u;

export const partyPlan = (screen) => {
    const { w, h, u: rem } = screen;
    const u = unitOf(screen);
    const isTall = w < h * 0.82;
    const rows = w > h * 1.25 ? 2 : w > h * 0.82 ? 3 : 4;
    const columns = Math.ceil(TEAMS / rows);
    const step = w / (columns + 0.4);
    const r = Math.min(27 * u, step * 0.47);
    const gap = r * (rows === 2 ? 2.72 : 2.45);
    const front = h * 0.988 - r;
    const spots = [];
    for (let row = 0; row < rows; row += 1)
        for (let column = 0; column < columns; column += 1) {
            const x = w / 2 + (column - (columns - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * step;
            spots.push({ x, y: front - (rows - 1 - row) * gap, row });
        }
    const floor = front - (rows - 1) * gap - r * 0.45;
    const side = w / 2 - Math.min(w * 0.46, WISH_HALF * rem);
    const tall = Math.max(h * 0.165, Math.min(h * 0.375, side * 0.66));
    const wendel = { x: isTall ? w * 0.83 : w * 0.815, y: floor, tall };
    const cat = { x: isTall ? w * 0.585 : w * 0.695, y: floor, tall: Math.min(tall * 0.62, h * 0.17) };
    const snowman = { x: isTall ? w * 0.37 : w * 0.262, y: floor, tall: Math.min(tall * 0.8, h * 0.23) };
    const button = { x: isTall ? w * 0.36 : w * 0.345, y: floor - r * 0.4, tall: Math.max(26 * rem, 40 * u) };
    return { u, r, spots, floor, wendel, cat, snowman, button, isTall };
};

export const partySpot = ({ floor, r, wendel, cat, snowman }, x, y) => {
    if (y > floor - r * 1.2) return "crowd";
    const isOn = (one, wide, high = 1) => Math.abs(x - one.x) < one.tall * wide && y > one.y - one.tall * high;
    if (isOn(wendel, 0.24)) return "wendel";
    if (isOn(cat, 0.4, 1.4)) return "cat";
    return isOn(snowman, 0.3) ? "snowman" : null;
};
