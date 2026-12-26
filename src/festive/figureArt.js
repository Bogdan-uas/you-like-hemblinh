import { drawBall } from "./pileArt.js";

const TAU = Math.PI * 2;
const clamp01 = (t) => Math.max(0, Math.min(1, t));

const back = (t) => {
    const u = t - 1;
    return 1 + 2.4 * u * u * u + 1.4 * u * u;
};

export const pop = (age, from, length = 0.4) => {
    const t = clamp01((age - from) / length);
    return t <= 0 ? 0 : back(t);
};

export const around = (ctx, x, y, paint) => {
    ctx.save();
    ctx.translate(x, y);
    paint();
    ctx.restore();
};

export const dot = (ctx, x, y, rx, ry = rx) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fill();
};

export const roundBall = (ctx, ball, look, soft) =>
    around(ctx, ball.x, ball.y, () => {
        ctx.scale(1 + 0.05 * soft, 1 - 0.035 * soft);
        ctx.translate(-ball.x, -ball.y);
        drawBall(ctx, ball, look);
    });

const shade = (ctx, upper, look) => {
    ctx.fillStyle = look.stuff === "snow" ? "rgba(112, 146, 196, 0.32)" : "rgba(70, 32, 10, 0.34)";
    dot(ctx, upper.x, upper.y + upper.r * 0.9, upper.r * 0.74, upper.r * 0.2);
};

const arm = (ctx, chest, side, raise, wrist, grow, look) =>
    around(ctx, chest.x + side * chest.r * 0.78, chest.y - chest.r * 0.16, () => {
        const long = chest.r * 1.26 * grow;
        ctx.scale(side, 1);
        ctx.rotate(-raise);
        ctx.strokeStyle = "#7a5236";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(2.2, chest.r * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(long * 0.3, long * 0.1, long * 0.56, 0);
        ctx.stroke();
        ctx.translate(long * 0.56, 0);
        ctx.rotate(-wrist);
        ctx.lineWidth = Math.max(1.9, chest.r * 0.095);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(long * 0.3, 0);
        [-0.75, 0, 0.75].forEach((turn) => {
            ctx.moveTo(long * 0.28, 0);
            ctx.lineTo(long * (0.28 + 0.24 * Math.cos(turn)), long * 0.24 * Math.sin(turn));
        });
        ctx.stroke();
        if (look.stuff !== "snow") {
            const size = chest.r * 0.62 * grow;
            ctx.rotate(0.9);
            ctx.drawImage(look.sprites[look.leaves[side > 0 ? 0 : look.leaves.length - 1]], -size * 0.1, -size * 0.72, size, size);
        }
    });

const button = (ctx, x, y, r, tone) => {
    ctx.fillStyle = tone;
    dot(ctx, x, y, r);
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    dot(ctx, x - r * 0.3, y - r * 0.34, r * 0.28);
};

const eyesOf = (ctx, r, pose, spot) => {
    const { gap, y, wide, tall, tone } = spot;
    [-1, 1].forEach((side) => {
        const x = side * r * gap + pose.gazeX * r * 0.07;
        const at = y * r + pose.gazeY * r * 0.06;
        if (pose.happy || pose.open < 0.12) {
            ctx.strokeStyle = tone;
            ctx.lineCap = "round";
            ctx.lineWidth = Math.max(1.5, r * 0.085);
            ctx.beginPath();
            if (pose.happy) ctx.arc(x, at + r * 0.08, r * wide * 1.05, Math.PI * 1.12, Math.PI * 1.88);
            else {
                ctx.moveTo(x - r * wide, at);
                ctx.quadraticCurveTo(x, at + r * 0.07, x + r * wide, at);
            }
            ctx.stroke();
            return;
        }
        const high = tall * pose.open;
        ctx.fillStyle = tone;
        dot(ctx, x, at, r * wide, r * high);
        ctx.fillStyle = "#ffffff";
        dot(ctx, x - r * wide * 0.3, at - r * high * 0.36, r * wide * 0.4, r * high * 0.32);
        dot(ctx, x + r * wide * 0.34, at + r * high * 0.4, r * wide * 0.19, r * high * 0.15);
    });
};

const cheeksOf = (ctx, r, tone, gap, y) => {
    ctx.fillStyle = tone;
    [-1, 1].forEach((side) => dot(ctx, side * r * gap, r * y, r * 0.17, r * 0.115));
};

const mouthOf = (ctx, r, pose, y, tone) => {
    ctx.strokeStyle = tone;
    ctx.fillStyle = tone;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.4, r * 0.07);
    if (pose.mouth === "o") {
        dot(ctx, 0, r * (y + 0.08), r * 0.1, r * 0.13);
        return;
    }
    ctx.beginPath();
    if (pose.mouth === "open") {
        ctx.moveTo(-r * 0.21, r * y);
        ctx.quadraticCurveTo(0, r * (y + 0.06), r * 0.21, r * y);
        ctx.quadraticCurveTo(r * 0.17, r * (y + 0.29), 0, r * (y + 0.29));
        ctx.quadraticCurveTo(-r * 0.17, r * (y + 0.29), -r * 0.21, r * y);
        ctx.fill();
        ctx.fillStyle = "#f08a96";
        dot(ctx, 0, r * (y + 0.215), r * 0.095, r * 0.05);
        return;
    }
    ctx.arc(0, r * (y - 0.12), r * 0.24, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
};

const snowFace = (ctx, r, pose) => {
    const eyes = pop(pose.age, 0.6);
    const nose = pop(pose.age, 0.8);
    if (eyes) {
        ctx.save();
        ctx.scale(eyes, eyes);
        cheeksOf(ctx, r, "rgba(244, 128, 150, 0.5)", 0.62, 0.2);
        eyesOf(ctx, r, pose, { gap: 0.36, y: -0.08, wide: 0.135, tall: 0.185, tone: "#2b303c" });
        mouthOf(ctx, r, pose, 0.4, "#5a2e38");
        ctx.restore();
    }
    if (!nose) return;
    const long = r * 0.52 * nose;
    ctx.save();
    ctx.translate(pose.gazeX * r * 0.08, r * 0.14 + pose.gazeY * r * 0.05);
    const fill = ctx.createLinearGradient(0, -r * 0.12, 0, r * 0.14);
    fill.addColorStop(0, "#ffa552");
    fill.addColorStop(1, "#ea7424");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, -r * 0.115);
    ctx.quadraticCurveTo(long * 0.6, -r * 0.1, long, r * 0.03);
    ctx.quadraticCurveTo(long * 1.03, r * 0.075, long * 0.94, r * 0.075);
    ctx.quadraticCurveTo(long * 0.4, r * 0.14, -r * 0.05, r * 0.115);
    ctx.quadraticCurveTo(-r * 0.17, 0, -r * 0.05, -r * 0.115);
    ctx.fill();
    ctx.strokeStyle = "rgba(190, 84, 20, 0.7)";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(0.8, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(long * 0.32, -r * 0.075);
    ctx.lineTo(long * 0.34, 0);
    ctx.moveTo(long * 0.6, r * 0.02);
    ctx.lineTo(long * 0.61, r * 0.08);
    ctx.stroke();
    ctx.restore();
};

const leafFace = (ctx, r, pose) => {
    const plate = pop(pose.age, 0.45);
    if (plate) {
        const fill = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, r * 0.08, r * 0.8);
        fill.addColorStop(0, "#ffe9c2");
        fill.addColorStop(0.75, "#f6d199");
        fill.addColorStop(1, "#e0ab66");
        ctx.fillStyle = fill;
        dot(ctx, 0, r * 0.1, r * 0.8 * plate, r * 0.68 * plate);
        ctx.strokeStyle = "rgba(150, 92, 40, 0.55)";
        ctx.lineWidth = Math.max(1, r * 0.04);
        ctx.setLineDash([r * 0.1, r * 0.1]);
        ctx.beginPath();
        ctx.ellipse(0, r * 0.1, r * 0.71 * plate, r * 0.59 * plate, 0, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    const eyes = pop(pose.age, 0.65);
    if (!eyes) return;
    ctx.save();
    ctx.scale(eyes, eyes);
    cheeksOf(ctx, r, "rgba(232, 104, 74, 0.45)", 0.48, 0.27);
    eyesOf(ctx, r, pose, { gap: 0.29, y: 0.02, wide: 0.125, tall: 0.17, tone: "#3b2417" });
    mouthOf(ctx, r, pose, 0.4, "#6b2f1c");
    const nose = pop(pose.age, 0.85);
    ctx.fillStyle = "#8a5128";
    dot(ctx, pose.gazeX * r * 0.05, r * 0.22, r * 0.085 * nose, r * 0.075 * nose);
    ctx.fillStyle = "#5f3518";
    ctx.beginPath();
    ctx.ellipse(pose.gazeX * r * 0.05, r * 0.185, r * 0.1 * nose, r * 0.045 * nose, 0, Math.PI, TAU);
    ctx.fill();
    ctx.restore();
};

const pompom = (ctx, x, y, r) => {
    ctx.fillStyle = "#c9d7ea";
    dot(ctx, x, y, r * 1.06);
    ctx.fillStyle = "#ffffff";
    dot(ctx, x, y, r * 0.8);
    [[-0.3, -0.3], [0.32, -0.2], [0, 0.25], [-0.42, 0.22], [0.4, 0.3]].forEach(([dx, dy]) => dot(ctx, x + dx * r, y + dy * r, r * 0.52));
};

const beanie = (ctx, r, look, sway) => {
    ctx.fillStyle = look.scarf;
    ctx.beginPath();
    ctx.moveTo(-r * 0.84, 0);
    ctx.bezierCurveTo(-r * 0.86, -r * 0.92, r * 0.86, -r * 0.92, r * 0.84, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = look.scarfDark;
    ctx.globalAlpha *= 0.55;
    ctx.lineWidth = Math.max(1, r * 0.05);
    ctx.lineCap = "round";
    ctx.beginPath();
    [-0.42, 0, 0.42].forEach((at) => {
        ctx.moveTo(at * r, -r * 0.1);
        ctx.quadraticCurveTo(at * r * 0.95, -r * 0.42, at * r * 0.45, -r * 0.62);
    });
    ctx.stroke();
    ctx.globalAlpha /= 0.55;
    pompom(ctx, sway * r * 0.5, -r * 0.82, r * 0.25);
    ctx.fillStyle = look.scarfLight;
    ctx.beginPath();
    ctx.roundRect(-r * 0.95, -r * 0.17, r * 1.9, r * 0.33, r * 0.165);
    ctx.fill();
    ctx.strokeStyle = look.scarf;
    ctx.globalAlpha *= 0.35;
    ctx.beginPath();
    for (let i = -4; i <= 4; i += 1) {
        ctx.moveTo(i * r * 0.19, -r * 0.09);
        ctx.lineTo(i * r * 0.19, r * 0.08);
    }
    ctx.stroke();
    ctx.globalAlpha /= 0.35;
};

const santaHat = (ctx, r, look, sway) => {
    const fill = ctx.createLinearGradient(-r, -r, r, 0);
    fill.addColorStop(0, "#e5525b");
    fill.addColorStop(1, "#bd2c37");
    ctx.fillStyle = fill;
    const endX = r * (1.02 + sway * 0.4);
    const endY = -r * (0.3 + sway * 0.25);
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, 0);
    ctx.bezierCurveTo(-r * 0.7, -r * 0.8, -r * 0.1, -r * 1.12, r * 0.36, -r * 0.94);
    ctx.quadraticCurveTo(r * 0.92, -r * 0.8, endX, endY);
    ctx.quadraticCurveTo(r * 0.8, -r * 0.52, r * 0.6, -r * 0.5);
    ctx.quadraticCurveTo(r * 0.76, -r * 0.3, r * 0.82, 0);
    ctx.closePath();
    ctx.fill();
    pompom(ctx, endX - r * 0.02, endY + r * 0.1, r * 0.27);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(-r * 0.96, -r * 0.17, r * 1.92, r * 0.34, r * 0.17);
    ctx.fill();
    ctx.strokeStyle = "#cbd8ea";
    ctx.lineWidth = 1;
    ctx.stroke();
};

const strawHat = (ctx, r, look) => {
    ctx.fillStyle = "#d3a146";
    dot(ctx, 0, 0, r * 1.24, r * 0.23);
    ctx.fillStyle = "#e9c26c";
    dot(ctx, 0, -r * 0.03, r * 1.18, r * 0.18);
    ctx.beginPath();
    ctx.moveTo(-r * 0.66, -r * 0.04);
    ctx.bezierCurveTo(-r * 0.66, -r * 0.92, r * 0.66, -r * 0.92, r * 0.66, -r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(160, 108, 34, 0.45)";
    ctx.lineWidth = Math.max(0.8, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(-r * 0.54, -r * 0.42);
    ctx.quadraticCurveTo(0, -r * 0.34, r * 0.54, -r * 0.42);
    ctx.moveTo(-r * 0.4, -r * 0.57);
    ctx.quadraticCurveTo(0, -r * 0.5, r * 0.4, -r * 0.57);
    ctx.stroke();
    ctx.fillStyle = look.scarf;
    ctx.beginPath();
    ctx.moveTo(-r * 0.67, -r * 0.06);
    ctx.lineTo(-r * 0.63, -r * 0.29);
    ctx.quadraticCurveTo(0, -r * 0.18, r * 0.63, -r * 0.29);
    ctx.lineTo(r * 0.67, -r * 0.06);
    ctx.quadraticCurveTo(0, r * 0.06, -r * 0.67, -r * 0.06);
    ctx.fill();
    const size = r * 0.62;
    ctx.save();
    ctx.translate(r * 0.48, -r * 0.28);
    ctx.rotate(0.5);
    ctx.drawImage(look.sprites[look.leaves[0]], -size / 2, -size / 2, size, size);
    ctx.restore();
};

const HATS = { beanie, santa: santaHat, straw: strawHat };

const scarfOn = (ctx, head, chest, grow, look, sway) =>
    around(ctx, head.x, (head.y + head.r * 0.86 + chest.y - chest.r * 0.8) / 2, () => {
        const width = Math.min(head.r, chest.r) * 0.84;
        const thick = head.r * 0.3;
        ctx.scale(grow, grow);
        ctx.save();
        ctx.translate(width * 0.5, thick * 0.3);
        ctx.rotate(-0.12 - sway);
        ctx.fillStyle = look.scarfDark;
        ctx.beginPath();
        ctx.roundRect(-thick * 0.55, 0, thick * 1.1, head.r * 0.8, thick * 0.3);
        ctx.fill();
        ctx.fillStyle = look.scarfLight;
        [0.42, 0.6].forEach((at) => ctx.fillRect(-thick * 0.55, head.r * at, thick * 1.1, head.r * 0.08));
        ctx.restore();
        ctx.fillStyle = look.scarf;
        ctx.beginPath();
        ctx.moveTo(-width, -thick * 0.62);
        ctx.quadraticCurveTo(0, thick * 0.5, width, -thick * 0.62);
        ctx.quadraticCurveTo(width * 1.18, 0, width * 0.96, thick * 0.42);
        ctx.quadraticCurveTo(0, thick * 1.55, -width * 0.96, thick * 0.42);
        ctx.quadraticCurveTo(-width * 1.18, 0, -width, -thick * 0.62);
        ctx.fill();
        dot(ctx, width * 0.5, thick * 0.42, thick * 0.6, thick * 0.55);
        ctx.strokeStyle = look.scarfDark;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = Math.max(1, thick * 0.12);
        ctx.beginPath();
        ctx.arc(width * 0.5, thick * 0.42, thick * 0.5, Math.PI * 0.75, Math.PI * 1.45);
        ctx.stroke();
        ctx.globalAlpha = 1;
    });

export const drawFigure = (ctx, stack, look, pose) => {
    if (!pose || stack.length < 3) {
        stack.forEach((ball) => drawBall(ctx, ball, look));
        return;
    }
    const [base, chest, head] = stack;
    const { age } = pose;
    const soft = clamp01(age / 0.5);
    const foot = base.y + base.r * 0.9;
    ctx.save();
    ctx.translate(base.x, foot - pose.hop * base.r);
    ctx.rotate(pose.lean);
    ctx.scale(1 + pose.squash, 1 - pose.squash);
    ctx.translate(-base.x, -foot);
    roundBall(ctx, base, look, soft);
    shade(ctx, chest, look);
    const arms = pop(age, 0.95);
    if (arms) {
        arm(ctx, chest, -1, pose.left, pose.wristLeft, arms, look);
        arm(ctx, chest, 1, pose.right, pose.wristRight, arms, look);
    }
    roundBall(ctx, chest, look, soft);
    const buttons = pop(age, 0.45);
    if (buttons) {
        button(ctx, chest.x, chest.y + chest.r * 0.12, chest.r * 0.105 * buttons, look.button);
        button(ctx, chest.x, chest.y + chest.r * 0.52, chest.r * 0.105 * buttons, look.button);
        if (look.stuff === "snow") button(ctx, base.x, base.y - base.r * 0.22, chest.r * 0.105 * buttons, look.button);
    }
    shade(ctx, head, look);
    const neck = head.y + head.r * 0.8;
    ctx.save();
    ctx.translate(head.x, neck);
    ctx.rotate(pose.tilt);
    ctx.translate(-head.x, -neck);
    roundBall(ctx, head, look, soft);
    around(ctx, head.x, head.y, () => {
        if (look.face === "leaf") leafFace(ctx, head.r, pose);
        else snowFace(ctx, head.r, pose);
    });
    const hat = clamp01((age - 1.5) / 0.4);
    if (hat)
        around(ctx, head.x - head.r * 0.1, head.y - head.r * 0.62 - ((1 - hat * hat) * 2.2 + pose.hat) * head.r, () => {
            ctx.rotate(-0.13 + pose.hatTurn);
            ctx.globalAlpha = Math.min(1, hat * 4);
            HATS[look.hat](ctx, head.r * 0.9, look, pose.sway);
        });
    ctx.restore();
    const scarf = pop(age, 0.15);
    if (scarf) scarfOn(ctx, head, chest, scarf, look, pose.sway);
    ctx.restore();
};
