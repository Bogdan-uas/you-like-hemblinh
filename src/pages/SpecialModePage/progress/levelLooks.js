import { mix } from "./shows/paint.js";

const STEEL = { dark: "#1b1d42", mid: "#7f87e0", light: "#f2f4ff", glow: "#7d88ff" };
const GOLD = { dark: "#5a3204", mid: "#e9a92b", light: "#fff4c2", glow: "#ffb938" };

const LOOKS = {
    fireworks: { metal: GOLD, title: ["#ffffff", "#ffe9a3", "#ffb52e"], edge: "#4a1405", glow: "#ff9d2e", back: "#050817" },
    sunrise: { metal: GOLD, title: ["#ffffff", "#fff0bd", "#ffb35c"], edge: "#7a2a4d", glow: "#ff9a4d", back: "#2b1d55" },
    aurora: { metal: { dark: "#083a3c", mid: "#2fc99b", light: "#e6fff4", glow: "#37f0a8" }, title: ["#ffffff", "#c9ffe6", "#45e6a6"], edge: "#04302f", glow: "#23e39b", back: "#071a30" },
    arcade: { metal: { dark: "#3a0a63", mid: "#e23fc0", light: "#ffe3fb", glow: "#ff4fd0" }, title: ["#fffbd0", "#ffe14d", "#ff4fa3"], edge: "#2a0660", glow: "#ff3df2", back: "#1d0747" },
    comic: { metal: { dark: "#5c0f12", mid: "#ff4a35", light: "#ffe7d6", glow: "#ff6a3d" }, title: ["#ffffff", "#fff27a", "#ffc400"], edge: "#1a1208", glow: "#1a1208", back: "#ff9d0a", tone: "comic" },
    disco: { metal: { dark: "#34106b", mid: "#b06bff", light: "#fbefff", glow: "#c77dff" }, title: ["#ffffff", "#ffd1f3", "#c98bff"], edge: "#2b0a5a", glow: "#e05cff", back: "#240a4d" },
    warp: { metal: { dark: "#0c2358", mid: "#5a9bff", light: "#ecf6ff", glow: "#5fa4ff" }, title: ["#ffffff", "#d6eaff", "#6fb1ff"], edge: "#071c52", glow: "#4a90ff", back: "#02030d" },
    stadium: { metal: GOLD, title: ["#ffffff", "#eaf2ff", "#a9c6ee"], edge: "#10264d", glow: "#bcd8ff", back: "#0f2145" },
    vortex: { metal: { dark: "#3a0b5c", mid: "#d153e8", light: "#ffe9ff", glow: "#e05cff" }, title: ["#ffffff", "#ffd0f6", "#c56bff"], edge: "#2a0750", glow: "#ff5ccf", back: "#1d0a47" },
    ink: { metal: { dark: "#15120f", mid: "#6b625a", light: "#f6efe2", glow: "#b21c28" }, title: ["#3a332d", "#1b1714", "#0d0b0a"], edge: "#f3ead6", glow: "#f3ead6", back: "#f3ead6", tone: "ink" },
};

const LIGHT_LOOKS = {
    fireworks: { title: ["#ffffff", "#ffe9a3", "#ffb52e"], edge: "#a83a62", back: "#cfe6fb" },
    sunrise: { title: ["#ffffff", "#fff3c4", "#ffbe4d"], edge: "#b4507a", back: "#ffe1d0" },
    aurora: { title: ["#ffffff", "#d5ffeb", "#53e5ab"], edge: "#0d7a72", back: "#d3f5f0" },
    arcade: { title: ["#ffffff", "#fff08a", "#ffb13d"], edge: "#8a2fc4", back: "#ffd3f1" },
    disco: { title: ["#ffffff", "#ffe0f7", "#e3a6ff"], edge: "#7a2fc0", back: "#ead9ff" },
    warp: { title: ["#ffffff", "#dcecff", "#7fbaff"], edge: "#2450b8", back: "#eef5ff" },
    stadium: { title: ["#ffffff", "#fff3c4", "#ffc83d"], edge: "#1d5a94", back: "#a9dcff", plate: true },
    vortex: { title: ["#ffffff", "#ffe0f8", "#f09bff"], edge: "#8b2ab0", back: "#eedcff" },
};

export const lightEdgeOf = (theme) => LIGHT_LOOKS[theme]?.edge ?? null;

export const levelLook = (theme, fx, light = false) => {
    if (light && LIGHT_LOOKS[theme]) return { ...LOOKS[theme], ...LIGHT_LOOKS[theme], glow: "#ffffff" };
    if (LOOKS[theme]) return LOOKS[theme];
    const glow = !fx.strength ? STEEL.glow : light && fx.rank >= 6 ? "#a98bff" : fx.glow;
    if (light) return { metal: STEEL, title: ["#ffffff", mix(glow, "#ffffff", 0.78), mix(glow, "#ffffff", 0.3)], edge: mix(glow, "#1a1238", 0.52), glow: "#ffffff", back: mix(glow, "#ffffff", 0.72) };
    return { metal: STEEL, title: ["#ffffff", mix(glow, "#ffffff", 0.72), mix(glow, "#ffffff", 0.22)], edge: mix(glow, "#05050f", 0.76), glow, back: "#0b0b18" };
};

const luminance = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};

const metalOf = (fx, plain) => {
    if (!fx.strength) return plain;
    const colors = [...fx.palette.colors].sort((a, b) => luminance(a) - luminance(b));
    return { dark: mix(colors[0], "#05050c", 0.5), mid: colors[Math.floor(colors.length / 2)], light: mix(colors.at(-1), "#ffffff", 0.45), glow: fx.glow };
};

const brighter = (metal) => ({
    dark: mix(metal.dark, metal.mid, 0.4),
    mid: mix(metal.mid, "#ffffff", 0.08),
    light: mix(metal.light, "#ffffff", 0.6),
    glow: metal.glow,
    tick: mix(metal.mid, metal.dark, 0.12),
    bright: true,
});

export const medalMetal = (fx, plain, light = false) => {
    const metal = metalOf(fx, plain);
    return light ? brighter(metal) : metal;
};
