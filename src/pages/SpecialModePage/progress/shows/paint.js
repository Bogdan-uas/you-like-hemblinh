export const TAU = Math.PI * 2;

export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));

export const lerp = (from, to, part) => from + (to - from) * part;

export const easeOut = (part) => 1 - (1 - clamp(part)) ** 3;

export const smooth = (part) => {
    const p = clamp(part);
    return p * p * (3 - 2 * p);
};

export const seeded = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const channels = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
};

export const mix = (from, to, part) => {
    const a = channels(from);
    const b = channels(to);
    return `#${a.map((c, i) => Math.round(lerp(c, b[i], clamp(part))).toString(16).padStart(2, "0")).join("")}`;
};

export const fade = (hex, alpha) => {
    const [r, g, b] = channels(hex);
    return `rgba(${r},${g},${b},${alpha})`;
};

const canvasOf = (width, height) => {
    if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(width, height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
};

export const bake = (width, height, scale, draw) => {
    const image = canvasOf(Math.max(1, Math.ceil(width * scale)), Math.max(1, Math.ceil(height * scale)));
    const g = image.getContext("2d");
    g.scale(image.width / width, image.height / height);
    draw(g, width, height);
    return { image, width, height, g };
};

export const stamp = (g, sprite, x, y, { angle = 0, sx = 1, sy = sx, alpha = 1 } = {}) => {
    if (alpha <= 0.004) return;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    g.save();
    g.globalAlpha *= Math.min(1, alpha);
    g.transform(cos * sx, sin * sx, -sin * sy, cos * sy, x, y);
    g.drawImage(sprite.image, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height);
    g.restore();
};

export const glowOf = (color, scale, size = 64, core = 0.12) =>
    bake(size, size, scale, (g) => {
        const r = size / 2;
        const paint = g.createRadialGradient(r, r, 0, r, r, r);
        paint.addColorStop(0, "#ffffff");
        paint.addColorStop(core, fade(mix(color, "#ffffff", 0.45), 0.95));
        paint.addColorStop(0.35, fade(color, 0.42));
        paint.addColorStop(0.65, fade(color, 0.12));
        paint.addColorStop(1, fade(color, 0));
        g.fillStyle = paint;
        g.fillRect(0, 0, size, size);
    });

export const hazeOf = (color, scale, size = 128, strength = 0.8) =>
    bake(size, size, scale, (g) => {
        const r = size / 2;
        const paint = g.createRadialGradient(r, r, 0, r, r, r);
        paint.addColorStop(0, fade(color, strength));
        paint.addColorStop(0.3, fade(color, strength * 0.55));
        paint.addColorStop(0.62, fade(color, strength * 0.16));
        paint.addColorStop(1, fade(color, 0));
        g.fillStyle = paint;
        g.fillRect(0, 0, size, size);
    });

export const glintOf = (color, scale, size = 72) =>
    bake(size, size, scale, (g) => {
        const r = size / 2;
        g.translate(r, r);
        const core = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.5);
        core.addColorStop(0, "rgba(255,255,255,0.95)");
        core.addColorStop(0.25, fade(color, 0.5));
        core.addColorStop(1, fade(color, 0));
        g.fillStyle = core;
        g.fillRect(-r, -r, size, size);
        for (let i = 0; i < 2; i += 1) {
            const paint = g.createLinearGradient(-r, 0, r, 0);
            paint.addColorStop(0, fade(color, 0));
            paint.addColorStop(0.5, "#ffffff");
            paint.addColorStop(1, fade(color, 0));
            g.fillStyle = paint;
            g.beginPath();
            g.moveTo(-r, 0);
            g.quadraticCurveTo(0, -r * 0.05, 0, -r * 0.09);
            g.quadraticCurveTo(0, -r * 0.05, r, 0);
            g.quadraticCurveTo(0, r * 0.05, 0, r * 0.09);
            g.quadraticCurveTo(0, r * 0.05, -r, 0);
            g.fill();
            g.rotate(Math.PI / 2);
        }
    });

export const polygon = (g, points) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
};

export const noise = (x) => Math.sin(x) * 0.5 + Math.sin(x * 2.13 + 1.7) * 0.3 + Math.sin(x * 4.31 + 0.4) * 0.2;
