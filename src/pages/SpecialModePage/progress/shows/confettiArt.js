import { TAU, bake, fade, mix, polygon, seeded } from "./paint.js";

const heartPath = (g, r) => {
    g.beginPath();
    g.moveTo(0, r * 0.92);
    g.bezierCurveTo(-r * 0.5, r * 0.5, -r * 1.02, r * 0.16, -r * 0.98, -r * 0.34);
    g.bezierCurveTo(-r * 0.94, -r * 0.88, -r * 0.28, -r * 1.02, 0, -r * 0.42);
    g.bezierCurveTo(r * 0.28, -r * 1.02, r * 0.94, -r * 0.88, r * 0.98, -r * 0.34);
    g.bezierCurveTo(r * 1.02, r * 0.16, r * 0.5, r * 0.5, 0, r * 0.92);
    g.closePath();
};

export const heartOf = (color, scale, size = 44) =>
    bake(size, size, scale, (g) => {
        const r = size * 0.44;
        g.translate(size / 2, size / 2);
        const body = g.createRadialGradient(-r * 0.35, -r * 0.5, r * 0.05, 0, 0, r * 1.3);
        body.addColorStop(0, mix(color, "#ffffff", 0.55));
        body.addColorStop(0.35, color);
        body.addColorStop(1, mix(color, "#3a0018", 0.55));
        heartPath(g, r);
        g.fillStyle = body;
        g.fill();
        g.save();
        g.clip();
        const under = g.createRadialGradient(r * 0.1, r * 0.95, 0, r * 0.1, r * 0.95, r * 0.9);
        under.addColorStop(0, fade(mix(color, "#ffffff", 0.5), 0.55));
        under.addColorStop(1, fade(color, 0));
        g.fillStyle = under;
        g.fillRect(-r, -r, r * 2, r * 2);
        g.fillStyle = "rgba(255,255,255,0.8)";
        g.beginPath();
        g.ellipse(-r * 0.48, -r * 0.48, r * 0.26, r * 0.13, -0.75, 0, TAU);
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.beginPath();
        g.ellipse(-r * 0.76, -r * 0.18, r * 0.07, r * 0.05, -0.6, 0, TAU);
        g.fill();
        g.restore();
        heartPath(g, r);
        g.lineWidth = size * 0.022;
        g.strokeStyle = fade(mix(color, "#3a0018", 0.4), 0.8);
        g.stroke();
    });

export const starOf = (color, scale, size = 44) =>
    bake(size, size, scale, (g) => {
        g.translate(size / 2, size / 2);
        const R = size * 0.46;
        const r = R * 0.46;
        const at = (i) => {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const d = i % 2 ? r : R;
            return [Math.cos(a) * d, Math.sin(a) * d];
        };
        for (let i = 0; i < 10; i += 1) {
            polygon(g, [[0, 0], at(i), at(i + 1)]);
            const facing = Math.cos(-Math.PI / 2 + ((i + 0.5) * Math.PI) / 5 - 3.9) * (i % 2 ? 0.6 : 1);
            const lit = i % 2 ? 0.32 : 0.62;
            g.fillStyle = facing + lit > 0.6 ? mix(color, "#ffffff", 0.35 + facing * 0.35) : mix(color, "#6b3a00", 0.08 + (0.6 - facing - lit) * 0.38);
            g.fill();
            g.strokeStyle = g.fillStyle;
            g.lineWidth = 0.4;
            g.stroke();
        }
        polygon(g, Array.from({ length: 10 }, (_, i) => at(i)));
        g.lineJoin = "round";
        g.lineWidth = size * 0.035;
        g.strokeStyle = mix(color, "#8a5200", 0.45);
        g.stroke();
    });

export const COIN_FRAMES = 24;

export const coinsOf = (scale, size = 46) =>
    Array.from({ length: COIN_FRAMES }, (_, frame) => {
        const turn = (frame / COIN_FRAMES) * TAU;
        const face = Math.cos(turn);
        const edge = Math.sin(turn);
        return bake(size, size, scale, (g) => {
            const r = size * 0.43;
            const squeeze = Math.max(0.05, Math.abs(face));
            const depth = size * 0.1 * edge;
            g.translate(size / 2, size / 2);
            const rim = g.createLinearGradient(0, -r, 0, r);
            rim.addColorStop(0, "#fff1a8");
            rim.addColorStop(0.3, "#d99a12");
            rim.addColorStop(0.5, "#ffe07a");
            rim.addColorStop(0.75, "#a86a00");
            rim.addColorStop(1, "#e0a72a");
            g.fillStyle = rim;
            const steps = 10;
            for (let i = 0; i <= steps; i += 1) {
                g.beginPath();
                g.ellipse((depth * i) / steps - depth / 2, 0, r * squeeze, r, 0, 0, TAU);
                g.fill();
            }
            g.translate(Math.sign(face || 1) * Math.sign(edge || 1) * -Math.abs(depth) * 0.5 * Math.sign(face || 1), 0);
            g.scale(squeeze, 1);
            const top = g.createLinearGradient(-r, -r, r, r);
            top.addColorStop(0, "#fffbe0");
            top.addColorStop(0.35, "#ffd84d");
            top.addColorStop(0.7, "#f0ae17");
            top.addColorStop(1, "#c98200");
            g.beginPath();
            g.arc(0, 0, r, 0, TAU);
            g.fillStyle = top;
            g.fill();
            g.lineWidth = r * 0.1;
            g.strokeStyle = "#b87800";
            g.beginPath();
            g.arc(0, 0, r * 0.76, 0, TAU);
            g.stroke();
            g.strokeStyle = "rgba(255,250,215,0.85)";
            g.lineWidth = r * 0.05;
            g.beginPath();
            g.arc(0, 0, r * 0.95, 0, TAU);
            g.stroke();
            const pts = Array.from({ length: 10 }, (_, i) => {
                const a = -Math.PI / 2 + (i * Math.PI) / 5;
                const d = r * (i % 2 ? 0.24 : 0.54);
                return [Math.cos(a) * d, Math.sin(a) * d];
            });
            g.save();
            g.translate(r * 0.04, r * 0.05);
            polygon(g, pts);
            g.fillStyle = "#a86a00";
            g.fill();
            g.restore();
            polygon(g, pts);
            g.fillStyle = "#fff3b8";
            g.fill();
        });
    });

const GEM_CUTS = {
    round: Array.from({ length: 8 }, (_, i) => [Math.cos((i + 0.5) * (Math.PI / 4)), Math.sin((i + 0.5) * (Math.PI / 4))]),
    emerald: [[-0.52, -0.92], [0.52, -0.92], [0.76, -0.66], [0.76, 0.66], [0.52, 0.92], [-0.52, 0.92], [-0.76, 0.66], [-0.76, -0.66]],
    pear: [[0, -1.02], [0.42, -0.42], [0.72, 0.14], [0.6, 0.62], [0.24, 0.92], [-0.24, 0.92], [-0.6, 0.62], [-0.72, 0.14], [-0.42, -0.42]],
    trillion: [[0, -0.95], [0.34, -0.62], [0.9, 0.42], [0.72, 0.72], [-0.72, 0.72], [-0.9, 0.42], [-0.34, -0.62]],
};

export const GEM_KINDS = Object.keys(GEM_CUTS);

export const gemOf = (cut, color, scale, size = 48, seed = 1) =>
    bake(size, size, scale, (g) => {
        const random = seeded(seed * 977 + cut.length * 31);
        const r = size * 0.45;
        const outer = GEM_CUTS[cut].map(([x, y]) => [x * r, y * r]);
        const n = outer.length;
        const mids = outer.map(([x, y], i) => {
            const [nx, ny] = outer[(i + 1) % n];
            return [((x + nx) / 2) * 0.8, ((y + ny) / 2) * 0.8];
        });
        const table = outer.map(([x, y]) => [x * 0.52, y * 0.52]);
        const dark = mix(color, "#05030f", 0.62);
        const light = mix(color, "#ffffff", 0.78);
        const facet = (points, bias = 0) => {
            const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
            const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
            const lit = 0.5 - (cx * 0.55 + cy * 0.8) / (r * 1.7) + (random() - 0.5) * 0.62 + bias;
            polygon(g, points);
            g.fillStyle = lit > 0.5 ? mix(color, light, (lit - 0.5) * 1.7) : mix(dark, color, lit * 2);
            g.fill();
            g.strokeStyle = g.fillStyle;
            g.lineWidth = 0.35;
            g.stroke();
        };
        g.translate(size / 2, size / 2);
        g.lineJoin = "round";
        for (let i = 0; i < n; i += 1) {
            const next = (i + 1) % n;
            const before = (i + n - 1) % n;
            facet([outer[i], outer[next], mids[i]], -0.05);
            facet([outer[i], mids[i], table[i]], 0.02);
            facet([outer[i], table[i], mids[before]], 0.02);
            facet([mids[i], table[next], table[i]], 0.12);
        }
        polygon(g, table);
        const face = g.createLinearGradient(-r * 0.5, -r * 0.5, r * 0.5, r * 0.5);
        face.addColorStop(0, mix(color, "#ffffff", 0.8));
        face.addColorStop(0.45, mix(color, "#ffffff", 0.25));
        face.addColorStop(0.55, color);
        face.addColorStop(1, mix(color, "#05030f", 0.28));
        g.fillStyle = face;
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.75)";
        g.lineWidth = size * 0.014;
        g.stroke();
        polygon(g, outer);
        g.strokeStyle = fade(mix(color, "#05030f", 0.5), 0.7);
        g.lineWidth = size * 0.02;
        g.stroke();
    });

export const balloonOf = (color, scale, size = 96) =>
    bake(size, size * 1.24, scale, (g, w, h) => {
        const cx = w / 2;
        const top = h * 0.03;
        const r = w * 0.44;
        const shape = () => {
            g.beginPath();
            g.moveTo(cx, h * 0.9);
            g.bezierCurveTo(cx - r * 0.42, h * 0.83, cx - r, h * 0.62, cx - r, h * 0.4);
            g.bezierCurveTo(cx - r, h * 0.16, cx - r * 0.55, top, cx, top);
            g.bezierCurveTo(cx + r * 0.55, top, cx + r, h * 0.16, cx + r, h * 0.4);
            g.bezierCurveTo(cx + r, h * 0.62, cx + r * 0.42, h * 0.83, cx, h * 0.9);
            g.closePath();
        };
        g.fillStyle = mix(color, "#000000", 0.28);
        polygon(g, [[cx, h * 0.885], [cx - w * 0.055, h * 0.955], [cx, h * 0.94], [cx + w * 0.055, h * 0.955]]);
        g.fill();
        shape();
        const body = g.createRadialGradient(cx - r * 0.38, h * 0.24, r * 0.05, cx, h * 0.42, r * 1.35);
        body.addColorStop(0, mix(color, "#ffffff", 0.6));
        body.addColorStop(0.28, mix(color, "#ffffff", 0.16));
        body.addColorStop(0.65, color);
        body.addColorStop(1, mix(color, "#12001f", 0.48));
        g.fillStyle = body;
        g.fill();
        g.save();
        g.clip();
        const rim = g.createRadialGradient(cx + r * 0.25, h * 0.36, r * 0.82, cx + r * 0.2, h * 0.4, r * 1.25);
        rim.addColorStop(0, "rgba(255,255,255,0)");
        rim.addColorStop(0.6, "rgba(255,255,255,0.24)");
        rim.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = rim;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "rgba(255,255,255,0.72)";
        g.beginPath();
        g.ellipse(cx - r * 0.46, h * 0.22, r * 0.13, r * 0.27, 0.62, 0, TAU);
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.42)";
        g.beginPath();
        g.ellipse(cx - r * 0.7, h * 0.39, r * 0.055, r * 0.11, 0.2, 0, TAU);
        g.fill();
        g.restore();
    });

const flakeArm = (g, r, pattern) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -r);
    pattern.forEach(([at, length]) => {
        [-1, 1].forEach((side) => {
            g.moveTo(0, -r * at);
            g.lineTo(side * r * length * 0.87, -r * at - r * length * 0.5);
        });
    });
    g.stroke();
};

const FLAKES = [
    [[0.34, 0.2], [0.56, 0.32], [0.78, 0.2]],
    [[0.28, 0.32], [0.52, 0.22], [0.72, 0.28], [0.88, 0.12]],
    [[0.5, 0.42], [0.8, 0.18]],
    [[0.24, 0.16], [0.44, 0.26], [0.62, 0.36], [0.82, 0.18]],
];

export const FLAKE_KINDS = FLAKES.length;

export const flakeOf = (kind, scale, size = 48) =>
    bake(size, size, scale, (g) => {
        const r = size * 0.44;
        g.translate(size / 2, size / 2);
        const aura = g.createRadialGradient(0, 0, 0, 0, 0, size / 2);
        aura.addColorStop(0, "rgba(150,210,255,0.4)");
        aura.addColorStop(1, "rgba(150,210,255,0)");
        g.fillStyle = aura;
        g.fillRect(-size / 2, -size / 2, size, size);
        g.lineCap = "round";
        g.lineJoin = "round";
        [["#6fb7ee", 0.095], ["#f4fbff", 0.052]].forEach(([color, width]) => {
            g.strokeStyle = color;
            g.lineWidth = size * width;
            for (let i = 0; i < 6; i += 1) {
                flakeArm(g, r, FLAKES[kind]);
                g.rotate(Math.PI / 3);
            }
        });
        g.beginPath();
        for (let i = 0; i < 6; i += 1) {
            const a = (i * Math.PI) / 3 + Math.PI / 6;
            g[i ? "lineTo" : "moveTo"](Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
        }
        g.closePath();
        g.fillStyle = "#dff2ff";
        g.fill();
        g.lineWidth = size * 0.03;
        g.strokeStyle = "#8ccbf5";
        g.stroke();
    });

const PLANE = {
    nose: [1, 0, 0],
    tail: [-0.72, 0, 0],
    left: [-0.86, 0.16, -0.7],
    right: [-0.86, 0.16, 0.7],
    keel: [-0.62, -0.3, 0],
};

export const drawPlane = (g, x, y, size, heading, bank, pitch, colors) => {
    const cb = Math.cos(bank);
    const sb = Math.sin(bank);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const ch = Math.cos(heading);
    const sh = Math.sin(heading);
    const at = ([px, py, pz]) => {
        const y1 = py * cb - pz * sb;
        const z1 = py * sb + pz * cb;
        const y2 = y1 * cp - z1 * sp;
        const z2 = y1 * sp + z1 * cp;
        return [x + (px * ch + y2 * sh) * size, y + (px * sh - y2 * ch) * size, z2];
    };
    const p = Object.fromEntries(Object.entries(PLANE).map(([key, point]) => [key, at(point)]));
    const parts = [
        { points: [p.nose, p.tail, p.keel], paint: colors[2] },
        { points: [p.nose, p.left, p.tail], paint: null, side: -1 },
        { points: [p.nose, p.right, p.tail], paint: null, side: 1 },
    ];
    parts.sort((a, b) => a.points.reduce((sum, q) => sum + q[2], 0) - b.points.reduce((sum, q) => sum + q[2], 0));
    g.lineJoin = "round";
    parts.forEach(({ points, paint }) => {
        const [a, b, c] = points;
        const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        g.fillStyle = paint ?? (turn > 0 ? colors[0] : colors[1]);
        polygon(g, points);
        g.fill();
        g.lineWidth = size * 0.02;
        g.strokeStyle = colors[3];
        g.stroke();
    });
};
