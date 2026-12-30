import { COIN_FRAMES, balloonOf, coinsOf, drawPlane, flakeOf, gemOf, heartOf, starOf } from "./confettiArt.js";
import { LEVEL_SHOWS } from "./levelShows.js";
import { glintOf, mix, seeded, stamp } from "./paint.js";

const W = 56;
const H = 52;

const curl = (g, color, x, y, turn, length) => {
    const points = Array.from({ length: 40 }, (_, i) => {
        const part = i / 39;
        return [x + Math.cos(turn) * part * length + Math.sin(part * 15) * 4.2 * Math.cos(turn + 1.57), y + Math.sin(turn) * part * length + Math.sin(part * 15) * 4.2 * Math.sin(turn + 1.57), Math.cos(part * 15)];
    });
    for (let i = 1; i < points.length; i += 1) {
        const [ax, ay, wave] = points[i - 1];
        const [bx, by] = points[i];
        g.strokeStyle = wave > 0.55 ? mix(color, "#ffffff", 0.4) : wave < 0 ? mix(color, "#160a2a", 0.36) : color;
        g.lineWidth = 1.7 + Math.abs(wave) * 2.6;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
    }
};

const CONFETTI_STILLS = {
    ribbons: (g) => {
        g.lineCap = "round";
        [["#ff4d6d", 6, 47, -1.12, 44], ["#4f8dff", 25, 49, -1.62, 42], ["#ffc21f", 47, 47, -2.0, 42]].forEach((one) => curl(g, ...one));
        [["#2fd6a3", 12, 9, 0.6], ["#b76bff", 34, 5, -0.4], ["#ff8c42", 49, 27, 0.9], ["#2fd6a3", 38, 44, 0.2], ["#ff4d6d", 16, 32, 1.2]].forEach(([color, x, y, turn]) => {
            g.save();
            g.translate(x, y);
            g.rotate(turn);
            g.fillStyle = color;
            g.fillRect(-2.2, -3, 4.4, 6);
            g.restore();
        });
    },
    hearts: (g, s) => {
        const [red, pink, rose] = ["#ff2e55", "#ff9dbb", "#ff5c8a"].map((tone) => heartOf(tone, s));
        stamp(g, pink, 45, 13, { angle: 0.35, sx: 0.36 });
        stamp(g, rose, 12, 14, { angle: -0.4, sx: 0.48 });
        stamp(g, red, 30, 29, { angle: 0.1, sx: 0.86 });
        stamp(g, pink, 9, 41, { angle: 0.3, sx: 0.32 });
        stamp(g, rose, 49, 43, { angle: -0.3, sx: 0.36 });
    },
    stars: (g, s) => {
        const [deep, light] = ["#ffc71f", "#ffdd57"].map((tone) => starOf(tone, s));
        const trail = g.createLinearGradient(30, 26, 0, 4);
        trail.addColorStop(0, "rgba(255,180,30,0.85)");
        trail.addColorStop(1, "rgba(255,180,30,0)");
        g.fillStyle = trail;
        g.beginPath();
        g.moveTo(26, 36);
        g.lineTo(0, 3);
        g.lineTo(38, 20);
        g.fill();
        stamp(g, deep, 34, 30, { angle: 0.25, sx: 0.84 });
        stamp(g, light, 45, 8, { angle: -0.3, sx: 0.36 });
        stamp(g, light, 9, 40, { angle: 0.5, sx: 0.42 });
        stamp(g, glintOf("#ffcf3a", s), 28, 21, { sx: 0.22 });
    },
    balloons: (g, s) => {
        g.lineWidth = 1;
        g.strokeStyle = "#8b8ba5";
        [[14, 22, 0.24, "#ffc21f", -0.12], [42, 21, 0.25, "#3f7dff", 0.14], [28, 18, 0.31, "#ff3f62", 0]].forEach(([x, y, size, tone, lean]) => {
            g.beginPath();
            g.moveTo(x - lean * 40, y + size * 52);
            g.quadraticCurveTo(x - lean * 60 + 3, y + size * 78, 28, 52);
            g.stroke();
            stamp(g, balloonOf(tone, s), x, y, { angle: lean, sx: size });
        });
    },
    coinRain: (g, s) => {
        const frames = coinsOf(s);
        [[13, 13, 0.46, 4, -0.2], [42, 14, 0.56, 2, 0.2], [27, 33, 0.72, 0, -0.1], [48, 41, 0.42, 5, 0.3], [7, 41, 0.42, 3, 0]].forEach(([x, y, size, frame, angle]) => stamp(g, frames[frame % COIN_FRAMES], x, y, { sx: size, angle }));
        stamp(g, glintOf("#ffe17a", s), 19, 24, { sx: 0.3 });
    },
    snow: (g, s) => {
        [[30, 28, 0.86, 0, 0.1], [11, 12, 0.46, 1, 0.3], [47, 10, 0.4, 3, 0], [9, 42, 0.36, 2, 0.2], [49, 43, 0.4, 1, 0.5]].forEach(([x, y, size, kind, angle]) => stamp(g, flakeOf(kind, s), x, y, { sx: size, angle }));
    },
    planes: (g) => {
        g.lineCap = "round";
        g.setLineDash([2.6, 3.6]);
        g.strokeStyle = "#8fa6d6";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(3, 46);
        g.bezierCurveTo(16, 52, 27, 45, 21, 37);
        g.bezierCurveTo(15, 30, 9, 40, 20, 40);
        g.bezierCurveTo(26, 40, 28, 34, 31, 29);
        g.stroke();
        g.setLineDash([]);
        drawPlane(g, 38, 20, 19, -0.72, 0.55, 0.62, ["#ffffff", "#bccdf0", "#8aa2d6", "#5f77b0"]);
        drawPlane(g, 13, 13, 9, -0.3, 0.55, 0.62, ["#ffd9e6", "#ff86ad", "#d94a7c", "#a92f5b"]);
    },
    gems: (g, s) => {
        [["pear", "#ff2f7e", 12, 15, 0.5, -0.3], ["round", "#19b5f1", 31, 28, 0.78, 0.1], ["emerald", "#16c784", 47, 12, 0.42, 0.35], ["trillion", "#9a4dff", 10, 41, 0.42, 0.2], ["round", "#ff9d1c", 49, 42, 0.36, 0]].forEach(([cut, tone, x, y, size, angle], i) => stamp(g, gemOf(cut, tone, s, 48, i + 2), x, y, { sx: size, angle }));
        stamp(g, glintOf("#ffffff", s), 25, 20, { sx: 0.26 });
    },
};

const SCENE = { w: 270, h: 205, u: 0.5, cx: 135, cy: 98, r: 46, impact: 0.3, rank: 0, seed: 21, palette: { colors: ["#4f8dff", "#ffd700", "#ffffff"], glow: "#7d88ff", spark: "#ffffff" } };

const MOMENTS = { warp: 0.29, fireworks: 2.3, ink: 1.3, stadium: 1.5 };

export const paintStill = (canvas, type, kind, dpr, light = false) => {
    if (type === "confetti") {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        const g = canvas.getContext("2d");
        g.scale(canvas.width / W, canvas.height / H);
        CONFETTI_STILLS[kind]?.(g, dpr);
        return;
    }
    const scale = (58 * dpr) / SCENE.w;
    canvas.width = Math.round(SCENE.w * scale);
    canvas.height = Math.round(SCENE.h * scale);
    const show = LEVEL_SHOWS[kind]?.({ ...SCENE, light, scale, random: seeded(SCENE.seed) });
    if (!show) return;
    const at = MOMENTS[kind] ?? 2.2;
    for (let time = 0; time < at; time += 1 / 40) show.update(1 / 40, time);
    const g = canvas.getContext("2d");
    g.scale(scale, scale);
    show.draw(g, at);
};
