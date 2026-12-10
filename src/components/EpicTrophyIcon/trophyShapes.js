export const r1 = (value) => Math.round(value * 10) / 10;

export const poly = (points) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`;

export const flip = (points) => points.map(([x, y]) => [240 - x, y]);

export const lathe = (start, ...segments) => {
    const right = ([half, y]) => `${r1(120 + half)} ${r1(y)}`;
    const left = ([half, y]) => `${r1(120 - half)} ${r1(y)}`;
    const ends = [start, ...segments.map((seg) => seg[seg.length - 1])];
    const down = segments.map((seg) => (seg.length === 3 ? `C${seg.map(right).join(" ")}` : `L${right(seg[0])}`)).join("");
    const up = segments
        .map((seg, i) => ({ seg, to: ends[i] }))
        .reverse()
        .map(({ seg, to }) => (seg.length === 3 ? `C${left(seg[1])} ${left(seg[0])} ${left(to)}` : `L${left(to)}`))
        .join("");
    return `M${left(start)}L${right(start)}${down}L${left(ends[ends.length - 1])}${up}Z`;
};

export const band = (y, half, height, bulge = 3) =>
    `M${r1(120 - half)} ${y}H${r1(120 + half)}C${r1(120 + half + bulge)} ${y} ${r1(120 + half + bulge)} ${y + height} ${r1(120 + half)} ${y + height}H${r1(120 - half)}C${r1(120 - half - bulge)} ${y + height} ${r1(120 - half - bulge)} ${y} ${r1(120 - half)} ${y}Z`;

export const starPoints = (cx, cy, outer, inner, count, turn = 0) =>
    Array.from({ length: count * 2 }, (_, i) => {
        const angle = -Math.PI / 2 + turn + (i * Math.PI) / count;
        const radius = i % 2 ? inner : outer;
        return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });

export const LIGHT = [-0.62, -0.78];

export const facetsOf = (points, center = null) => {
    const [cx, cy] = center ?? [points.reduce((sum, p) => sum + p[0], 0) / points.length, points.reduce((sum, p) => sum + p[1], 0) / points.length];
    return points.map((point, i) => {
        const next = points[(i + 1) % points.length];
        const mx = (point[0] + next[0]) / 2 - cx;
        const my = (point[1] + next[1]) / 2 - cy;
        const lit = (mx * LIGHT[0] + my * LIGHT[1]) / (Math.hypot(mx, my) || 1);
        return { d: poly([[cx, cy], point, next]), tint: lit > 0 ? "#fff" : "#000", opacity: Math.round(Math.abs(lit) * (lit > 0 ? 50 : 46)) / 100 };
    });
};

export const polar = (cx, cy, radius, degrees) => [cx + radius * Math.cos((degrees * Math.PI) / 180), cy + radius * Math.sin((degrees * Math.PI) / 180)];

export const wedge = (cx, cy, radius, from, to) => {
    const [x1, y1] = polar(cx, cy, radius, from);
    const [x2, y2] = polar(cx, cy, radius, to);
    return `M${cx} ${cy}L${r1(x1)} ${r1(y1)}A${radius} ${radius} 0 0 1 ${r1(x2)} ${r1(y2)}Z`;
};
