import { around, dot, pop, roundBall } from "./figureArt.js";

const TAU = Math.PI * 2;
const clamp01 = (t) => Math.max(0, Math.min(1, t));

const cape = (ctx, base, chest, head, foot, pose, grow) => {
    const wide = base.r * 1.32 * grow;
    const neck = chest.y - chest.r * 0.72;
    const drop = foot - neck;
    const wave = (i) => pose.sway * base.r * 0.5 + base.r * 0.06 * Math.sin(pose.beat * 1.7 + i * 1.3);
    const hem = 9;
    const fill = ctx.createLinearGradient(0, neck, 0, foot);
    fill.addColorStop(0, "#3a2850");
    fill.addColorStop(1, "#1b1226");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(base.x - chest.r * 0.5, neck);
    ctx.quadraticCurveTo(base.x - chest.r * 1.35, neck + drop * 0.32, base.x - wide + wave(0), foot - base.r * 0.3);
    for (let i = 0; i <= hem; i += 1) {
        const x = base.x - wide + (2 * wide * i) / hem;
        const cut = i % 2 ? 0.02 : 0.3 + 0.12 * Math.sin(i * 2.7);
        ctx.lineTo(x + wave(i), foot - base.r * cut);
    }
    ctx.quadraticCurveTo(base.x + chest.r * 1.35, neck + drop * 0.32, base.x + chest.r * 0.5, neck);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2a1c3b";
    [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(head.x + side * chest.r * 0.2, neck + chest.r * 0.3);
        ctx.quadraticCurveTo(head.x + side * chest.r * 1.1, neck, head.x + side * head.r * 1.55 * grow, head.y - head.r * 0.25 * grow);
        ctx.quadraticCurveTo(head.x + side * head.r * 1.3, neck + chest.r * 0.4, head.x + side * chest.r * 0.7, neck + chest.r * 0.7);
        ctx.closePath();
        ctx.fill();
    });
};

const gloom = (ctx, ball, depth) => {
    const fill = ctx.createRadialGradient(ball.x - ball.r * 0.3, ball.y - ball.r * 0.4, ball.r * 0.2, ball.x, ball.y, ball.r);
    fill.addColorStop(0, "rgba(34, 14, 40, 0.12)");
    fill.addColorStop(1, `rgba(22, 8, 28, ${depth})`);
    ctx.fillStyle = fill;
    dot(ctx, ball.x, ball.y, ball.r);
};

const limb = (ctx, points, width) => {
    for (let i = 1; i < points.length; i += 1) {
        ctx.lineWidth = Math.max(1.4, width * (1 - (0.55 * (i - 1)) / points.length));
        ctx.beginPath();
        ctx.moveTo(points[i - 1][0], points[i - 1][1]);
        ctx.lineTo(points[i][0], points[i][1]);
        ctx.stroke();
    }
};

const claw = (ctx, long, width, curl) => {
    [-0.85, -0.3, 0.22, 0.75].forEach((turn, i) => {
        const reach = long * [0.3, 0.42, 0.44, 0.34][i];
        ctx.save();
        ctx.rotate(turn * (1 - curl * 0.35));
        ctx.fillStyle = "#2a1c1b";
        ctx.beginPath();
        ctx.moveTo(-width * 0.3, -width * 0.36);
        ctx.quadraticCurveTo(reach * 0.6, -width * 0.5, reach, reach * (0.12 + curl * 0.4));
        ctx.quadraticCurveTo(reach * 0.5, width * 0.36, -width * 0.3, width * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });
};

const arm = (ctx, chest, side, raise, wrist, grow, pose) =>
    around(ctx, chest.x + side * chest.r * 0.76, chest.y - chest.r * 0.24, () => {
        const long = chest.r * 1.95 * grow;
        const width = chest.r * 0.17;
        ctx.scale(side, 1);
        ctx.rotate(-raise);
        ctx.strokeStyle = "#2a1c1b";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        limb(ctx, [[-width, 0], [long * 0.2, long * 0.07], [long * 0.38, -long * 0.02]], width);
        ctx.lineWidth = width * 0.5;
        ctx.beginPath();
        ctx.moveTo(long * 0.22, long * 0.06);
        ctx.lineTo(long * 0.27, long * 0.2);
        ctx.stroke();
        ctx.translate(long * 0.38, -long * 0.02);
        ctx.rotate(-wrist);
        limb(ctx, [[0, 0], [long * 0.17, -long * 0.05], [long * 0.34, long * 0.01]], width * 0.8);
        ctx.translate(long * 0.34, long * 0.01);
        claw(ctx, long, width, pose.curl);
    });

const lightOf = (ctx, r, glow) => {
    const fill = ctx.createRadialGradient(0, r * 0.2, r * 0.05, 0, r * 0.1, r * 1.05);
    const lit = clamp01(glow);
    const mix = (dark, light) => dark.map((tone, i) => Math.round(tone + (light[i] - tone) * lit)).join(",");
    fill.addColorStop(0, `rgb(${mix([44, 14, 10], [255, 240, 150])})`);
    fill.addColorStop(0.45, `rgb(${mix([36, 10, 10], [255, 176, 42])})`);
    fill.addColorStop(1, `rgb(${mix([26, 7, 10], [226, 58, 10])})`);
    return fill;
};

const eyePath = (ctx, r, side, pose) => {
    const middle = -0.17;
    const high = (0.35 + 0.65 * pose.open) * (1 - pose.narrow * 0.62) * (1 + pose.rage * 0.18);
    const at = (x, y) => [side * r * x, r * (middle + (y - middle) * high)];
    ctx.moveTo(...at(0.13, 0.03));
    ctx.lineTo(...at(0.4, -0.17));
    ctx.lineTo(...at(0.74, -0.52));
    ctx.quadraticCurveTo(...at(0.8, -0.2), ...at(0.62, -0.02));
    ctx.quadraticCurveTo(...at(0.38, 0.14), ...at(0.13, 0.03));
    ctx.closePath();
};

const mawPath = (ctx, r, gape) => {
    const wide = 0.78;
    const teeth = 12;
    const lip = (u) => 0.45 - 0.3 * u * u;
    const deep = (u) => (0.13 + 0.42 * gape) * (1 - u * u * u * u);
    ctx.moveTo(-r * wide, r * lip(1));
    for (let i = 1; i < teeth; i += 1) {
        const u = -1 + (2 * i) / teeth;
        const bite = i % 2 ? 0.46 + 0.1 * Math.sin(i * 2.1) : 0;
        ctx.lineTo(r * wide * u, r * (lip(u) - 0.06 + deep(u) * bite));
    }
    ctx.lineTo(r * wide, r * lip(1));
    for (let i = teeth - 1; i > 0; i -= 1) {
        const u = -1 + (2 * i) / teeth;
        const bite = i % 2 ? 0 : 0.42 + 0.1 * Math.sin(i * 1.7);
        ctx.lineTo(r * wide * u, r * (lip(u) - 0.02 + deep(u) * (1 - bite)));
    }
    ctx.closePath();
};

const carve = (ctx, r, fill, path) => {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#5a1d06";
    ctx.lineWidth = r * 0.09;
    ctx.beginPath();
    path();
    ctx.stroke();
    ctx.fillStyle = "#2a0b08";
    ctx.fill();
    ctx.clip();
    ctx.translate(0, r * 0.035);
    ctx.fillStyle = fill;
    ctx.beginPath();
    path();
    ctx.fill();
    ctx.restore();
};

const pumpkin = (ctx, size, pose) => {
    const grow = pop(pose.age, 0.4, 0.5);
    if (!grow) return;
    const r = size * 1.22;
    ctx.save();
    ctx.scale(grow, grow);
    if (pose.glow > 0.05) {
        const halo = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.75);
        halo.addColorStop(0, `rgba(255, 120, 20, ${0.34 * Math.min(1.4, pose.glow)})`);
        halo.addColorStop(1, "rgba(255, 90, 10, 0)");
        ctx.fillStyle = halo;
        dot(ctx, 0, 0, r * 1.75);
    }
    [[-0.68, 0.38], [0.68, 0.38], [-0.4, 0.42], [0.4, 0.42], [0, 0.42]].forEach(([dx, rx], i) => {
        const high = r * (0.92 - Math.abs(dx) * 0.2);
        ctx.fillStyle = "#6b2408";
        dot(ctx, dx * r, 0, rx * r + r * 0.025, high + r * 0.015);
        ctx.fillStyle = i === 4 ? "#cf5f17" : i > 1 ? "#bb4f11" : "#9a3c0c";
        dot(ctx, dx * r, 0, rx * r, high);
    });
    const dusk = ctx.createLinearGradient(0, -r, 0, r);
    dusk.addColorStop(0, "rgba(28, 8, 34, 0.5)");
    dusk.addColorStop(0.45, "rgba(28, 8, 34, 0)");
    dusk.addColorStop(1, "rgba(28, 8, 34, 0.55)");
    ctx.fillStyle = dusk;
    dot(ctx, 0, 0, r * 1.03, r * 0.92);
    ctx.translate(pose.gazeX * r * 0.05, pose.gazeY * r * 0.04);
    const eyes = lightOf(ctx, r, pose.eyes);
    [-1, 1].forEach((side) => carve(ctx, r, eyes, () => eyePath(ctx, r, side, pose)));
    if (pose.eyes > 0.25 && pose.open > 0.4)
        [-1, 1].forEach((side) => {
            ctx.fillStyle = "#1d0606";
            ctx.beginPath();
            ctx.ellipse(side * r * 0.47 + pose.gazeX * r * 0.1, r * (-0.15 + pose.gazeY * 0.04), r * 0.035, r * 0.14 * pose.open * (1 - pose.narrow * 0.6), side * 0.25, 0, TAU);
            ctx.fill();
        });
    const flame = lightOf(ctx, r, pose.glow);
    carve(ctx, r, flame, () => {
        [-1, 1].forEach((side) => {
            ctx.moveTo(side * r * 0.03, r * 0.06);
            ctx.lineTo(side * r * 0.14, r * 0.25);
            ctx.lineTo(side * r * 0.04, r * 0.21);
            ctx.closePath();
        });
    });
    carve(ctx, r, flame, () => mawPath(ctx, r, pose.gape));
    ctx.restore();
};

const hatOn = (ctx, r, sway) => {
    const tip = r * (0.95 + sway * 0.5);
    ctx.fillStyle = "#150e1d";
    ctx.beginPath();
    ctx.moveTo(-r * 1.42, r * 0.12);
    ctx.quadraticCurveTo(-r * 0.7, -r * 0.3, 0, -r * 0.24);
    ctx.quadraticCurveTo(r * 0.8, -r * 0.3, r * 1.46, r * 0.02);
    [[1.14, 0.12], [1.02, 0.04], [0.72, 0.22], [0.52, 0.11], [0.1, 0.24], [-0.22, 0.13], [-0.6, 0.27], [-0.82, 0.14], [-1.14, 0.24]].forEach(([x, y]) => ctx.lineTo(x * r, y * r));
    ctx.closePath();
    ctx.fill();
    const fill = ctx.createLinearGradient(-r * 0.6, 0, r * 0.7, 0);
    fill.addColorStop(0, "#392a4b");
    fill.addColorStop(1, "#1d1428");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.08);
    ctx.lineTo(-r * 0.42, -r * 0.66);
    ctx.lineTo(-r * 0.46, -r * 0.8);
    ctx.lineTo(-r * 0.06, -r * 1.34);
    ctx.lineTo(r * 0.12, -r * 1.36);
    ctx.quadraticCurveTo(r * 0.6, -r * 1.72, tip, -r * 1.22);
    ctx.quadraticCurveTo(r * 0.6, -r * 1.36, r * 0.4, -r * 1.02);
    ctx.lineTo(r * 0.46, -r * 0.72);
    ctx.lineTo(r * 0.72, -r * 0.08);
    ctx.quadraticCurveTo(0, r * 0.08, -r * 0.7, -r * 0.08);
    ctx.fill();
    ctx.fillStyle = "#7a1620";
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.08);
    ctx.lineTo(-r * 0.59, -r * 0.31);
    ctx.quadraticCurveTo(0, -r * 0.18, r * 0.62, -r * 0.31);
    ctx.lineTo(r * 0.72, -r * 0.08);
    ctx.quadraticCurveTo(0, r * 0.08, -r * 0.7, -r * 0.08);
    ctx.fill();
    ctx.strokeStyle = "rgba(190, 170, 210, 0.5)";
    ctx.lineWidth = Math.max(0.9, r * 0.03);
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, -r * 0.92);
    ctx.lineTo(r * 0.14, -r * 0.7);
    [0.2, 0.5, 0.8].forEach((t) => {
        const x = -0.12 + 0.26 * t;
        const y = -0.92 + 0.22 * t;
        ctx.moveTo(r * (x - 0.05), r * (y + 0.06));
        ctx.lineTo(r * (x + 0.05), r * (y - 0.06));
    });
    ctx.stroke();
};

const wound = (ctx, ball, turn, pose, grow) =>
    around(ctx, ball.x, ball.y, () => {
        const { r } = ball;
        const long = 0.62 * grow;
        const steps = [[-1, -0.1], [-0.62, 0.14], [-0.3, -0.1], [0.06, 0.16], [0.4, -0.08], [0.7, 0.12], [1, -0.06]];
        ctx.rotate(turn);
        const crack = (width) => {
            ctx.beginPath();
            steps.forEach(([x, y], i) => {
                const px = x * long * r;
                const py = (y - width * (1 - Math.abs(x))) * r;
                if (i) ctx.lineTo(px, py);
                else ctx.moveTo(px, py);
            });
            [...steps].reverse().forEach(([x, y]) => ctx.lineTo(x * long * r, (y + width * (1 - Math.abs(x))) * r));
            ctx.closePath();
            ctx.fill();
        };
        ctx.fillStyle = "#1c0a10";
        crack(0.13);
        ctx.fillStyle = `rgba(255, ${Math.round(80 + 70 * clamp01(pose.glow))}, 20, ${clamp01(pose.glow)})`;
        crack(0.065);
    });

const collar = (ctx, head, chest, pose) =>
    around(ctx, head.x, (head.y + head.r * 0.86 + chest.y - chest.r * 0.8) / 2, () => {
        const width = chest.r * 0.86;
        ctx.fillStyle = "#241732";
        ctx.beginPath();
        ctx.moveTo(-width, -head.r * 0.18);
        ctx.quadraticCurveTo(0, head.r * 0.14, width, -head.r * 0.18);
        [[1.08, 0.2], [0.74, 0.3], [0.62, 0.72], [0.4, 0.36], [0.16, 0.56], [-0.08, 0.38], [-0.34, 0.86], [-0.5, 0.36], [-0.82, 0.52], [-1.06, 0.18]].forEach(([x, y]) => ctx.lineTo(x * width + pose.sway * y * head.r * 0.5, y * head.r));
        ctx.closePath();
        ctx.fill();
    });

export const drawSpook = (ctx, stack, look, pose) => {
    const [base, chest, head] = stack;
    const { age } = pose;
    const soft = clamp01(age / 0.5);
    const foot = base.y + base.r * 0.9;
    ctx.save();
    ctx.translate(base.x + pose.shake * base.r, foot - pose.hop * base.r);
    ctx.rotate(pose.lean);
    ctx.scale((1 + pose.squash) * (1 + pose.grow), (1 - pose.squash) * (1 + pose.grow));
    ctx.translate(-base.x, -foot);
    const cloth = clamp01((age - 0.1) / 0.5);
    if (cloth) cape(ctx, base, chest, head, foot, pose, cloth);
    roundBall(ctx, base, look, soft);
    gloom(ctx, base, 0.62 * soft);
    roundBall(ctx, chest, look, soft);
    gloom(ctx, chest, 0.56 * soft);
    const cracks = clamp01((age - 0.6) / 0.6);
    if (cracks) {
        wound(ctx, chest, -0.35, pose, cracks);
        wound(ctx, base, 0.28, pose, cracks);
    }
    const arms = clamp01((age - 1.15) / 0.8);
    if (arms) {
        const out = 1 - (1 - arms) ** 3;
        arm(ctx, chest, -1, pose.left, pose.wristLeft, out, pose);
        arm(ctx, chest, 1, pose.right, pose.wristRight, out, pose);
    }
    if (cloth) collar(ctx, head, chest, pose);
    const neck = head.y + head.r * 0.7;
    ctx.translate(head.x, neck);
    ctx.rotate(pose.tilt);
    ctx.translate(-head.x, -neck);
    if (age < 0.9) roundBall(ctx, head, look, soft);
    around(ctx, head.x, head.y, () => pumpkin(ctx, head.r, pose));
    const hat = clamp01((age - 1.5) / 0.35);
    if (hat)
        around(ctx, head.x - head.r * 0.06, head.y - head.r * (0.82 + (1 - hat * hat) * 2.2), () => {
            ctx.rotate(-0.1 + pose.sway * 0.2);
            ctx.globalAlpha *= Math.min(1, hat * 4);
            hatOn(ctx, head.r * 0.98, pose.sway);
        });
    ctx.restore();
};
