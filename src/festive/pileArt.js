const TAU = Math.PI * 2;

const grain = (seed) => {
    const x = Math.sin(seed * 78.233) * 43758.5453;
    return x - Math.floor(x);
};

const curve = (ctx, h, cell, y0, width, lift, grow) => {
    const step = 3;
    ctx.moveTo(-4, y0 + 4);
    ctx.lineTo(-4, y0 - h[0] * grow - lift(0, h[0]));
    let px = -4;
    let py = y0 - h[0] * grow - lift(0, h[0]);
    for (let i = 0; i < h.length + step; i += step) {
        const cellAt = Math.min(h.length - 1, i);
        const x = i * cell;
        const y = y0 - h[cellAt] * grow - lift(x, h[cellAt]);
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
    }
    ctx.lineTo(width + 8, py);
    ctx.lineTo(width + 8, y0 + 4);
    ctx.closePath();
};

const none = () => 0;

export const drawDrift = (ctx, h, cell, y0, width, top) => {
    const dune = (x, high) => {
        const k = Math.min(1, top / 14, high / 9);
        return k * (4 + 5 * Math.sin(x * 0.0061 + 1.3) + 3 * Math.sin(x * 0.0143 + 4));
    };
    const fill = ctx.createLinearGradient(0, y0 - top - 14, 0, y0);
    fill.addColorStop(0, "#d3e2f5");
    fill.addColorStop(1, "#b5cbe8");
    ctx.beginPath();
    curve(ctx, h, cell, y0, width, dune, 1.06);
    ctx.fillStyle = fill;
    ctx.fill();
};

export const drawSnow = (ctx, h, cell, y0, width, top) => {
    const fill = ctx.createLinearGradient(0, y0 - Math.max(18, top), 0, y0);
    fill.addColorStop(0, "#ffffff");
    fill.addColorStop(0.45, "#f1f6fd");
    fill.addColorStop(1, "#d5e3f5");
    ctx.beginPath();
    curve(ctx, h, cell, y0, width, none, 1);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(150, 180, 218, 0.75)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#9fbde3";
    for (let x = 9; x < width; x += 23) {
        const deep = 5 + grain(x) * 30;
        const high = h[Math.min(h.length - 1, Math.round(x / cell))];
        if (high < deep + 2) continue;
        ctx.globalAlpha = 0.25 + grain(x + 3) * 0.45;
        ctx.beginPath();
        ctx.arc(x + grain(x + 1) * 16, y0 - high + deep, 0.7 + grain(x + 2) * 0.8, 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
};

export const drawCap = (ctx, ledge, cell, topAt) => {
    const { snow, x, w } = ledge;
    let most = 0;
    for (let i = 0; i < snow.length; i += 1) most = Math.max(most, snow[i]);
    if (most < 0.6) return;
    const points = [];
    for (let i = 0; i < snow.length; i += 2) {
        const at = Math.min(w, i * cell);
        points.push([x + at, topAt(x + at) - snow[i]]);
    }
    points.push([x + w, topAt(x + w) - snow[snow.length - 1]]);
    const crest = () => {
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i += 1) {
            const [px, py] = points[i - 1];
            const [nx, ny] = points[i];
            ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
        }
        ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
    };
    const floor = ledge.round + 6;
    const deep = topAt(x + w / 2);
    const fill = ctx.createLinearGradient(0, deep - most, 0, deep + 4);
    fill.addColorStop(0, "#ffffff");
    fill.addColorStop(1, "#dbe7f6");
    ctx.beginPath();
    crest();
    ctx.lineTo(x + w - 2, deep + floor);
    ctx.lineTo(x + 2, deep + floor);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.beginPath();
    crest();
    ctx.strokeStyle = "rgba(150, 180, 218, 0.8)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
};

const snowBall = (ctx, ball) => {
    const { x, y, r } = ball;
    const fill = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    fill.addColorStop(0, "#ffffff");
    fill.addColorStop(0.55, "#f0f5fc");
    fill.addColorStop(0.85, "#d3e1f3");
    fill.addColorStop(1, "#b9cde8");
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(137, 168, 208, 0.8)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = "#a9c3e4";
    for (let i = 0; i < 9; i += 1) {
        const angle = ball.rot + grain(ball.id * 7 + i) * TAU;
        const far = r * (0.2 + grain(ball.id * 3 + i * 5) * 0.62);
        ctx.globalAlpha = 0.3 + grain(i + 2) * 0.35;
        ctx.beginPath();
        ctx.arc(x + Math.cos(angle) * far, y + Math.sin(angle) * far, Math.max(0.7, r * 0.035), 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
};

const kept = new WeakMap();

const leafBall = (ctx, ball, sprites, leaves) => {
    const was = kept.get(ball);
    const same = was && was.rot === ball.rot && was.r === ball.r && was.sprites === sprites;
    if (!same) {
        kept.set(ball, { rot: ball.rot, r: ball.r, sprites, art: null });
        paintLeafBall(ctx, ball, sprites, leaves);
        return;
    }
    const side = ball.r * 1.45;
    if (!was.art) {
        const scale = 2;
        const art = new OffscreenCanvas(Math.ceil(side * 2 * scale), Math.ceil(side * 2 * scale));
        const to = art.getContext("2d");
        to.scale(scale, scale);
        to.translate(side - ball.x, side - ball.y);
        paintLeafBall(to, ball, sprites, leaves);
        was.art = art;
    }
    ctx.drawImage(was.art, ball.x - side, ball.y - side, side * 2, side * 2);
};

const paintLeafBall = (ctx, ball, sprites, leaves) => {
    const { x, y, r } = ball;
    const fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    fill.addColorStop(0, "#d98a3c");
    fill.addColorStop(1, "#8a4a24");
    ctx.beginPath();
    ctx.arc(x, y, r * 0.86, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
    const count = Math.round(16 + r * 0.9);
    const size = Math.max(11, r * 0.62);
    for (let i = 0; i < count; i += 1) {
        const spread = Math.sqrt((count - i - 0.5) / count);
        const angle = ball.rot + i * 2.39996 + ball.id;
        const far = r * 0.82 * spread;
        ctx.save();
        ctx.translate(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
        ctx.rotate(angle * 1.7 + i);
        ctx.drawImage(sprites[leaves[(i + ball.id) % leaves.length]], -size / 2, -size / 2, size, size);
        ctx.restore();
    }
};

export const drawBall = (ctx, ball, look) => {
    if (look.stuff === "snow") snowBall(ctx, ball);
    else leafBall(ctx, ball, look.sprites, look.leaves);
};

export const drawGhost = (ctx, x, y, r, tone) => {
    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, TAU);
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = tone;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
};

