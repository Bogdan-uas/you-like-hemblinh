const FILES = import.meta.glob("./nodePictures/*.webp", { eager: true, import: "default" });

const DRAWN = {
    frame: ["laurel", "neon", "thorns", "crystal", "circuit", "origami", "sakura", "liquidGold", "frost", "hexShield", "galaxy", "pixel", "solarFlare"],
    number: ["chrome", "stencil", "embossed", "bubble", "handwritten", "glitch", "fire", "outlineGlow", "retro", "digital"],
    emblem: ["ribbon", "wings", "shield", "gear", "crown", "sunburst", "orbit", "crystal", "phoenix", "constellation"],
    sun: ["moon", "heart", "flame", "clover", "lotus", "compass", "snowflake", "crown", "pixelSun", "corona", "atom"],
    bar: ["stripes", "dots", "flow", "liquid", "honeycomb", "segmented", "comet", "starlight", "embers", "circuitPulse", "lava"],
    widget: ["glass", "notebook", "sunset", "midnight", "neon", "carbon", "candy", "goldPlate", "aurora", "arcade"],
    chip: ["ticket", "sticky", "stamp", "holo", "pixelChip", "chalk", "goldBar", "neonChip", "cosmic"],
    trail: ["sparks", "bubbles", "comets", "hearts", "coins", "petals", "snowflakes", "pixels", "lightning", "fireballs"],
    levelUp: ["fireworks", "sunrise", "aurora", "arcade", "comic", "disco", "warp", "stadium", "vortex", "ink"],
    achPop: ["parchment", "comic", "midnight", "blueprint", "neon", "frost", "holo", "royal", "arcade", "cosmic"],
    seal: ["wax", "starSticker", "rubber", "rosette", "neonSeal", "pixelSeal", "holoSeal", "goldLeaf", "diamond"],
    taskPop: ["sticky", "polaroid", "ticket", "chalkboard", "envelope", "scroll", "neon", "holo", "galaxy", "golden"],
    flame: ["blue", "emerald", "violet", "golden", "rainbow", "frostFlame", "shadow", "ghost", "inferno"],
    calendar: ["paper", "chalkboard", "night", "terminal", "garden", "ocean", "blueprint", "royal"],
    confetti: ["ribbons", "hearts", "stars", "balloons", "coinRain", "snow", "planes", "gems"],
    summary: ["sunrise", "notebook", "stage", "ocean", "blueprint", "party", "mountains", "city", "arcade", "gold"],
    backdrop: ["dots", "waves", "graph", "confetti", "bokeh", "leaves", "honeycomb", "clouds", "aurora", "prism"],
    tabs: ["pill", "ink", "chalk", "folder", "neon", "pixel", "stitch", "ribbon", "glass", "gold"],
    badge: ["candy", "heart", "star", "speech", "coin", "pixel", "neon", "gem", "shield", "flame"],
};

const TRANSLATED = new Set(["seal:rubber"]);

const fileOf = (name) => FILES[`./nodePictures/${name}.webp`];

export const nodePictureOf = (category, kind, light) => {
    const list = DRAWN[category];
    const at = list?.indexOf(kind) ?? -1;
    const url = at >= 0 && !TRANSLATED.has(`${category}:${kind}`) ? fileOf(!light && category === "levelUp" ? "levelUp-dark" : category) : null;
    return url ? { backgroundImage: `url("${url}")`, backgroundSize: `${list.length * 100}% 100%`, backgroundPosition: `${(at / (list.length - 1)) * 100}% 0` } : null;
};

const loaded = [];

export const loadNodePictures = (light) => {
    if (loaded.length) return;
    Object.keys(DRAWN).forEach((category) => {
        const picture = new Image();
        picture.src = fileOf(!light && category === "levelUp" ? "levelUp-dark" : category);
        picture.decode?.().catch(() => {});
        loaded.push(picture);
    });
};
