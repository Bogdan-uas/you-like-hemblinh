import { eventOf, runValue } from "./quests.js";

export const FIRST_YEAR = 2027;

export const VARIETIES = [
    { name: "Somei Yoshino", note: "the classic pale pink sakura", form: "spread", tones: ["#e9a3bb", "#f7c9d7", "#fdeaf0"], flower: "#ffffff" },
    { name: "Shidarezakura", note: "the weeping sakura", form: "weeping", tones: ["#e08cae", "#f3b3ca", "#fbdbe6"], flower: "#fff4f8" },
    { name: "Yaezakura", note: "full, many-layered blossoms", form: "round", tones: ["#d9739a", "#ee9dba", "#f9ccdb"], flower: "#ffe6ee" },
    { name: "Yamazakura", note: "a mountain sakura with bronze leaves", form: "tall", tones: ["#e3bfc6", "#f6e3e6", "#fffafa"], flower: "#ffffff", leaf: "#a9653f" },
    { name: "Kanhizakura", note: "the deep pink early bloomer", form: "lean", tones: ["#bb3f6c", "#d9628b", "#ee93b0"], flower: "#ffd3e0" },
    { name: "Ukon", note: "a rare pale yellow sakura", form: "wide", tones: ["#cfcf8e", "#e9e8b8", "#f8f7dd"], flower: "#fffef2", leaf: "#a8b56a" },
];

const cycle = (value, size) => ((value % size) + size) % size;

export const varietyOf = (year) => VARIETIES[cycle(year - FIRST_YEAR, VARIETIES.length)];

const FORMS = {
    spread: { trunk: 44, width: 13, lean: 0.04, limbs: [-0.95, -0.12, 0.8], length: 42, fan: 0.52, shrink: 0.77, depth: 3, puff: 13 },
    round: { trunk: 50, width: 14, lean: -0.05, limbs: [-0.72, 0.05, 0.75], length: 36, fan: 0.56, shrink: 0.78, depth: 3, puff: 15 },
    tall: { trunk: 58, width: 12, lean: 0.06, limbs: [-0.5, 0.02, 0.48], length: 44, fan: 0.42, shrink: 0.78, depth: 3, puff: 12 },
    lean: { trunk: 48, width: 13, lean: 0.34, limbs: [-0.8, 0.1, 0.95], length: 40, fan: 0.5, shrink: 0.77, depth: 3, puff: 13 },
    wide: { trunk: 36, width: 14, lean: -0.06, limbs: [-1.15, -0.4, 0.35, 1.1], length: 42, fan: 0.44, shrink: 0.76, depth: 3, puff: 12.5 },
    weeping: { trunk: 62, width: 13, lean: 0.05, limbs: [-0.85, -0.05, 0.8], length: 38, fan: 0.5, shrink: 0.76, depth: 2, puff: 10, strands: true },
};

const randomOf = (seed) => {
    let state = (seed * 2654435761) >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const TREE_WIDTH = 240;
export const TREE_HEIGHT = 220;
const GROUND = 210;

const cache = new Map();

export const treeOf = (seed, formId = "spread") => {
    const key = `${formId}-${seed}`;
    if (cache.has(key)) return cache.get(key);
    const form = FORMS[formId];
    const random = randomOf(seed);
    const jitter = (size) => (random() - 0.5) * 2 * size;
    const limbs = [];
    const puffs = [];
    const strands = [];
    const tips = [];

    const segment = (x, y, angle, length, width) => {
        const ex = x + Math.sin(angle) * length;
        const ey = y - Math.cos(angle) * length;
        const bend = jitter(length * 0.16);
        limbs.push({ x, y, cx: (x + ex) / 2 + Math.cos(angle) * bend, cy: (y + ey) / 2 + Math.sin(angle) * bend, ex, ey, width });
        return [ex, ey];
    };

    const puff = (x, y, r) => puffs.push({ x: x + jitter(4), y: y + jitter(4), r: r * (0.8 + random() * 0.4) });

    const grow = (x, y, angle, length, width, depth) => {
        const [ex, ey] = segment(x, y, angle, length, width);
        if (depth <= 1) puff((x + ex) / 2, (y + ey) / 2 - 3, form.puff * 0.85);
        if (depth === 0) {
            puff(ex, ey, form.puff);
            tips.push({ x: ex, y: ey });
            if (form.strands) {
                const drop = 34 + random() * 46;
                const side = Math.sign(ex) * (5 + random() * 9);
                strands.push({ x: ex, y: ey, cx: ex + side * 0.55, cy: ey + drop * 0.45, ex: ex + side, ey: Math.min(-14, ey + drop) });
                [0.35, 0.6, 0.82, 1].forEach((t) => puffs.push({ x: ex + side * t * 1.05 + jitter(1.5), y: ey + (Math.min(-14, ey + drop) - ey) * t, r: 6.4 - t * 2.2 }));
            }
            return;
        }
        const children = depth > 1 && random() < 0.35 ? 3 : 2;
        for (let i = 0; i < children; i += 1) {
            const place = children === 1 ? 0 : (i / (children - 1)) * 2 - 1;
            const next = Math.max(-1.75, Math.min(1.75, angle + place * form.fan + jitter(0.14)));
            grow(ex, ey, next, length * (form.shrink + jitter(0.07)), width * 0.62, depth - 1);
        }
    };

    const [tx, ty] = segment(0, 0, form.lean, form.trunk, form.width);
    form.limbs.forEach((angle) => grow(tx, ty, angle + jitter(0.1), form.length * (0.92 + random() * 0.16), form.width * 0.62, form.depth));

    const xs = puffs.flatMap((p) => [p.x - p.r, p.x + p.r]);
    const top = Math.min(...puffs.map((p) => p.y - p.r));
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    const scale = Math.min((TREE_WIDTH - 10) / (right - left), (GROUND - 6) / -top);
    const shift = TREE_WIDTH / 2 - ((left + right) / 2) * scale;
    const px = (value) => +(value * scale + shift).toFixed(1);
    const py = (value) => +(value * scale + GROUND).toFixed(1);

    const ordered = puffs
        .map((p) => ({ x: px(p.x), y: py(p.y), r: +(p.r * scale).toFixed(1), order: random(), a: random(), b: random() }))
        .sort((a, b) => a.order - b.order);

    const tree = {
        base: px(0),
        limbs: limbs.map((l) => ({ d: `M${px(l.x)} ${py(l.y)} Q${px(l.cx)} ${py(l.cy)} ${px(l.ex)} ${py(l.ey)}`, width: +(l.width * scale).toFixed(2) })),
        strands: strands.map((s) => `M${px(s.x)} ${py(s.y)} Q${px(s.cx)} ${py(s.cy)} ${px(s.ex)} ${py(s.ey)}`).join(" "),
        puffs: ordered,
        tips: tips.map((tip) => ({ x: px(tip.x), y: py(tip.y) })),
        fallen: Array.from({ length: 26 }, () => ({ x: +(px(0) + jitter(96)).toFixed(1), y: +(GROUND + random() * 8).toFixed(1), turn: Math.round(random() * 180) })),
    };
    cache.set(key, tree);
    return tree;
};

export const bloomOf = (run) => {
    const quests = eventOf("sakura").quests;
    if (!run) return 0;
    if (run.complete) return 1;
    return quests.reduce((sum, quest) => sum + Math.min(1, runValue(run, quest.key) / quest.goal), 0) / quests.length;
};

export const stageOf = (bloom) => {
    if (bloom <= 0) return { id: 0, name: "Bare branches", next: "Make some quest progress and the first buds show up." };
    if (bloom < 0.25) return { id: 1, name: "Buds", next: "The buds are waiting. The quests make them open." };
    if (bloom < 0.6) return { id: 2, name: "First flowers", next: "The first flowers are open. Keep going!" };
    if (bloom < 1) return { id: 3, name: "Half bloom", next: "Finish all three quests for the full bloom." };
    return { id: 4, name: "Full bloom", next: "Your tree is in full bloom. It stays in your album like this." };
};

export const openShare = (bloom) => (bloom >= 1 ? 1 : bloom < 0.25 ? 0 : 0.12 + ((bloom - 0.25) / 0.75) * 0.66);
