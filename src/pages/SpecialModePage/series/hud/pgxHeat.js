const COLORS = ["#5c0812", "#8f0d1b", "#c81024", "#ee1d2a", "#ff4520", "#ff7a1c", "#ffac2e", "#ffd84a", "#fff3b0"];
const COLS = Array.from({ length: 32 }, (_, i) => ({
    h: Math.pow(1 - i / 32, 0.75) * (0.7 + ((i * 47) % 31) / 100),
    dur: 1000 + ((i * 131) % 700),
    lead: (i * 173) % 1400,
}));
const COL_W = 10;
const WIDTH = COLS.length * COL_W;
const DOT = 5;
const CELL = 5;
const GRID = 12;
const TILE = CELL * GRID;
const RISE_MS = 2600;
const FRAME_MS = 15;

const canvasOf = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const inkOf = (canvas) => canvas.getContext("2d", { willReadFrequently: true });

const tiles = new Map();

const tileOf = (level) => {
    if (tiles.has(level)) return tiles.get(level);
    const cells = canvasOf(TILE, TILE);
    const cellInk = inkOf(cells);
    for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
            const r = (((Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233) * 43758.5453) % 1) + 1) % 1;
            cellInk.fillStyle = COLORS[Math.min(COLORS.length - 1, Math.floor(Math.pow(r, 1.5 - level * 0.16) * (6 + level)))];
            cellInk.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
    }
    const tiled = canvasOf(TILE * 3, TILE * 3);
    const tiledInk = inkOf(tiled);
    for (let i = 0; i < 9; i++) tiledInk.drawImage(cells, (i % 3) * TILE, Math.floor(i / 3) * TILE);
    const blurred = canvasOf(TILE * 3, TILE * 3);
    const blurredInk = inkOf(blurred);
    blurredInk.filter = "blur(1.6px)";
    blurredInk.drawImage(tiled, 0, 0);
    const out = canvasOf(TILE, TILE);
    inkOf(out).drawImage(blurred, TILE, TILE, TILE, TILE, 0, 0, TILE, TILE);
    tiles.set(level, out);
    return out;
};

let fade = null;

const fadeOf = () => {
    if (fade) return fade;
    fade = canvasOf(1, 128);
    const ink = inkOf(fade);
    const gradient = ink.createLinearGradient(0, 128, 0, 0);
    gradient.addColorStop(0, "#000");
    gradient.addColorStop(0.45, "#000");
    gradient.addColorStop(1, "transparent");
    ink.fillStyle = gradient;
    ink.fillRect(0, 0, 1, 128);
    return fade;
};

const dots = new Map();

const dotsOf = (height, scale) => {
    const key = `${height}|${scale}`;
    if (dots.has(key)) return dots.get(key);
    if (dots.size > 8) dots.clear();
    const sheet = canvasOf(Math.round(WIDTH * scale), Math.round(height * scale));
    const ink = inkOf(sheet);
    ink.scale(scale, scale);
    for (let y = height - DOT / 2; y > -DOT; y -= DOT) {
        for (let x = DOT / 2; x < WIDTH; x += DOT) {
            const spot = ink.createRadialGradient(x, y, 1.5, x, y, 2);
            spot.addColorStop(0, "#000");
            spot.addColorStop(1, "transparent");
            ink.fillStyle = spot;
            ink.fillRect(x - DOT / 2, y - DOT / 2, DOT, DOT);
        }
    }
    dots.set(key, sheet);
    return sheet;
};

const fires = new Map();
let frame = null;
let paintedAt = 0;
let watcher = null;

const paint = (canvas, fire, now) => {
    const { level, height, scale, ink } = fire;
    if (!height) return;
    const speed = 1 - level * 0.05;
    const heat = 0.9 + level * 0.1;
    const time = now - fire.since;
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    ink.globalCompositeOperation = "source-over";
    ink.clearRect(0, 0, WIDTH, height);
    const shape = fadeOf();
    COLS.forEach(({ h, dur, lead }, i) => {
        const beat = (time + lead) / (dur * speed);
        const part = beat % 1;
        const way = Math.floor(beat) % 2 ? 1 - part : part;
        const eased = way * way * (3 - 2 * way);
        const tall = h * heat * (1 - 0.36 * eased) * height;
        ink.drawImage(shape, i * COL_W, height - tall, COL_W, tall);
    });
    ink.globalCompositeOperation = "source-in";
    const rise = ((time / (RISE_MS * speed)) % 1) * TILE;
    fire.pattern.setTransform(new DOMMatrix([1, 0, 0, 1, 0, height - rise]));
    ink.fillStyle = fire.pattern;
    ink.fillRect(0, 0, WIDTH, height);
    ink.globalCompositeOperation = "destination-in";
    ink.drawImage(dotsOf(height, scale), 0, 0, WIDTH, height);
};

const step = (now) => {
    frame = null;
    if (now - paintedAt >= FRAME_MS) {
        paintedAt = now;
        fires.forEach((fire, canvas) => fire.seen && paint(canvas, fire, now));
    }
    run();
};

const run = () => {
    if (frame === null && [...fires.values()].some((fire) => fire.seen)) frame = requestAnimationFrame(step);
};

const onSeen = (entries) => {
    entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        const fire = fires.get(target);
        if (!fire) return;
        fire.seen = isIntersecting;
        if (!isIntersecting) return;
        const height = target.clientHeight;
        const scale = Math.min(3, Math.max(1, (boundingClientRect.height / (height || 1)) * window.devicePixelRatio));
        if (height && (height !== fire.height || scale !== fire.scale)) {
            Object.assign(fire, { height, scale });
            target.width = Math.round(WIDTH * scale);
            target.height = Math.round(height * scale);
        }
        paint(target, fire, performance.now());
    });
    run();
};

export const HEAT_MIN = 5;

export const heatLevelOf = (value) => Math.min(COLORS.length - 4, Math.max(0, value - HEAT_MIN));

export const lightHeat = (canvas, level) => {
    const ink = canvas.getContext("2d");
    fires.set(canvas, { level, height: 0, scale: 1, ink, pattern: ink.createPattern(tileOf(level), "repeat"), since: performance.now(), seen: false });
    watcher ??= new IntersectionObserver(onSeen, { rootMargin: "80px" });
    watcher.observe(canvas);
    return () => {
        fires.delete(canvas);
        watcher?.unobserve(canvas);
        if (fires.size) return;
        watcher?.disconnect();
        watcher = null;
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
    };
};

export const feedHeat = (canvas, level) => {
    const fire = fires.get(canvas);
    if (!fire || fire.level === level) return;
    fire.level = level;
    fire.pattern = fire.ink.createPattern(tileOf(level), "repeat");
};
