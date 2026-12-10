import { LIGHT, poly, r1 } from "./trophyShapes.js";

const shadeOf = (nx, ny, light = 50, dark = 46) => {
    const lit = (nx * LIGHT[0] + ny * LIGHT[1]) / (Math.hypot(nx, ny) || 1);
    return { tint: lit > 0 ? "#fff" : "#000", opacity: Math.round(Math.abs(lit) * (lit > 0 ? light : dark)) / 100 };
};

const centerOf = (points) => [points.reduce((sum, p) => sum + p[0], 0) / points.length, points.reduce((sum, p) => sum + p[1], 0) / points.length];

const lineOf = (points) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;

export const turn = (points, degrees, cx = 120, cy = 120) => {
    const cos = Math.cos((degrees * Math.PI) / 180);
    const sin = Math.sin((degrees * Math.PI) / 180);
    return points.map(([x, y]) => [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos]);
};

export const inset = (points, depth) => {
    const area = points.reduce((sum, [x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        return sum + x * ny - nx * y;
    }, 0);
    const sign = area > 0 ? 1 : -1;
    const lines = points.map(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        const length = Math.hypot(nx - x, ny - y) || 1;
        return { x: x - ((ny - y) / length) * sign * depth, y: y + ((nx - x) / length) * sign * depth, dx: nx - x, dy: ny - y };
    });
    return points.map((_, i) => {
        const a = lines[(i + lines.length - 1) % lines.length];
        const b = lines[i];
        const cross = a.dx * b.dy - a.dy * b.dx;
        if (Math.abs(cross) < 0.001) return [b.x, b.y];
        const t = ((b.x - a.x) * b.dy - (b.y - a.y) * b.dx) / cross;
        return [a.x + a.dx * t, a.y + a.dy * t];
    });
};

export const plate = (points, depth, light, dark) => {
    const inner = inset(points, depth);
    const faces = points.map((point, i) => {
        const k = (i + 1) % points.length;
        const inX = (inner[i][0] + inner[k][0] - point[0] - points[k][0]) / 2;
        const inY = (inner[i][1] + inner[k][1] - point[1] - points[k][1]) / 2;
        return { d: poly([point, points[k], inner[k], inner[i]]), ...shadeOf(-inX, -inY, light, dark) };
    });
    return { d: poly(points), inner: poly(inner), points: inner, faces };
};

export const cutGem = (points, table = 0.5, center = null) => {
    const [cx, cy] = center ?? centerOf(points);
    const inner = points.map(([x, y]) => [cx + (x - cx) * table, cy + (y - cy) * table]);
    return {
        d: poly(points),
        table: poly(inner),
        faces: points.map((point, i) => {
            const k = (i + 1) % points.length;
            return { d: poly([point, points[k], inner[k], inner[i]]), ...shadeOf((point[0] + points[k][0]) / 2 - cx, (point[1] + points[k][1]) / 2 - cy, 62, 50) };
        }),
    };
};

const widthAt = (profile, t) => {
    if (typeof profile === "function") return profile(t);
    const next = profile.findIndex(([at]) => at >= t);
    if (next < 0) return profile[profile.length - 1][1];
    if (next === 0) return profile[0][1];
    const [t0, w0] = profile[next - 1];
    const [t1, w1] = profile[next];
    const mix = (t - t0) / (t1 - t0 || 1);
    return w0 + (w1 - w0) * (0.5 - Math.cos(Math.PI * mix) / 2);
};

export const blade = (curve, profile, { ridge = 0, steps = 18, light = 44, dark = 40 } = {}) => {
    const segments = (curve.length - 1) / 3;
    const spots = [];
    for (let s = 0; s < segments; s++) {
        const [a, b, c, d] = curve.slice(s * 3, s * 3 + 4);
        for (let i = s ? 1 : 0; i <= steps; i++) {
            const t = i / steps;
            const m = 1 - t;
            const at = (k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k];
            const go = (k) => 3 * m * m * (b[k] - a[k]) + 6 * m * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]);
            spots.push({ x: at(0), y: at(1), dx: go(0), dy: go(1), t: (s + t) / segments });
        }
    }
    const sides = spots.map(({ x, y, dx, dy, t }) => {
        const length = Math.hypot(dx, dy) || 1;
        const w = widthAt(profile, t);
        const nx = (-dy / length) * w;
        const ny = (dx / length) * w;
        return { one: [x + nx, y + ny], two: [x - nx, y - ny], mid: [x + nx * ridge, y + ny * ridge], nx, ny };
    });
    const one = sides.map((side) => side.one);
    const two = sides.map((side) => side.two);
    const mid = sides.map((side) => side.mid);
    const nx = sides.reduce((sum, side) => sum + side.nx, 0);
    const ny = sides.reduce((sum, side) => sum + side.ny, 0);
    return {
        d: poly([...one, ...[...two].reverse()]),
        faces: [
            { d: poly([...one, ...[...mid].reverse()]), ...shadeOf(nx, ny, light, dark) },
            { d: poly([...two, ...[...mid].reverse()]), ...shadeOf(-nx, -ny, light, dark) },
        ],
        ridge: lineOf(mid),
        one: lineOf(one),
        two: lineOf(two),
    };
};

export const spike = (base, tip, width, { shoulder = 0.62, foot = 0.6, ridge = 0.15, light = 52, dark = 44 } = {}) => {
    const dx = tip[0] - base[0];
    const dy = tip[1] - base[1];
    const length = Math.hypot(dx, dy) || 1;
    const side = [-dy / length, dx / length];
    const at = (t, w) => [base[0] + dx * t + side[0] * w, base[1] + dy * t + side[1] * w];
    const one = [at(0, width * foot), at(shoulder, width)];
    const two = [at(0, -width * foot), at(shoulder, -width)];
    const mid = [at(0, width * foot * ridge), at(shoulder * 0.96, width * ridge)];
    return {
        d: poly([one[0], one[1], tip, two[1], two[0]]),
        faces: [
            { d: poly([one[0], one[1], tip, mid[1], mid[0]]), ...shadeOf(side[0], side[1], light, dark) },
            { d: poly([two[0], two[1], tip, mid[1], mid[0]]), ...shadeOf(-side[0], -side[1], light, dark) },
        ],
        ridge: lineOf([...mid, tip]),
    };
};

export const both = (make, points) => [make(points), make(points.map(([x, y]) => [240 - x, y]))];

export const step = (y, height, top, bottom) => `M${120 - top} ${y}H${120 + top}L${120 + bottom} ${y + height}H${120 - bottom}Z`;

export const diamond = (x, y, w, h) => [[x, y - h], [x + w, y], [x, y + h], [x - w, y]];

export const flipPath = (d) => {
    let isX = true;
    return d.replace(/[A-Za-z]|-?\d+(?:\.\d+)?/g, (token) => {
        if (/[A-Za-z]/.test(token)) {
            isX = true;
            return token;
        }
        const out = isX ? String(r1(240 - Number(token))) : token;
        isX = !isX;
        return out;
    });
};

export const flipCurve = (points) => points.map(([x, y]) => [240 - x, y]);
