import { ApexTop } from "./ApexTop.jsx";
import { BloomTop } from "./BloomTop.jsx";
import { DominionTop } from "./DominionTop.jsx";
import { SovereignTop } from "./SovereignTop.jsx";
import { TempestTop } from "./TempestTop.jsx";
import { BastionTop } from "./BastionTop.jsx";
import { ROUND_GOLD } from "./epicPaints.js";

const STEEL_BAR = [["0", "#3c4558"], ["0.13", "#99a3b6"], ["0.29", "#ffffff"], ["0.44", "#d3dae6"], ["0.7", "#78839a"], ["0.88", "#2f384b"], ["1", "#78839a"]];

export const EPIC_HOSTS = {
    pgx: {
        bounds: { x: -4, y: -8, w: 248, h: 368 },
        Top: DominionTop,
        paints: {
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff7cc"], ["0.32", "#f7cf5c"], ["0.7", "#c98d1f"], ["1", "#784a08"]] },
            goldDeep: { dir: [0, 0, 1, 1], stops: [["0", "#d9a838"], ["0.5", "#8f5f12"], ["1", "#4a2e05"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            onyx: { dir: [0, 0, 1, 1], stops: [["0", "#8d97ab"], ["0.3", "#464f62"], ["0.65", "#1c222f"], ["1", "#07090f"]] },
            onyxBar: { dir: [0, 0, 1, 0], stops: [["0", "#0b0e16"], ["0.28", "#8d97ab"], ["0.5", "#333a4a"], ["1", "#06080d"]] },
            core: { dir: [0, 0, 0.6, 1], stops: [["0", "#ff8a7a"], ["0.28", "#f02a3c"], ["0.65", "#9c0a1e"], ["1", "#36000a"]] },
            ruby: { dir: [0, 0, 0.6, 1], stops: [["0", "#ffc2b8"], ["0.35", "#f5384a"], ["0.7", "#b00c24"], ["1", "#4a0410"]] },
            pearl: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.5", "#e6ecf6"], ["1", "#8f9ab0"]] },
        },
    },
    premier: {
        bounds: { x: -8, y: -8, w: 256, h: 368 },
        Top: ApexTop,
        paints: {
            chrome: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.4", "#ccd3e2"], ["1", "#66708a"]] },
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#d5dced"], ["0.4", "#7f89a3"], ["1", "#2c3349"]] },
            steelBar: { dir: [0, 0, 1, 0], stops: STEEL_BAR },
            violet: { dir: [0, 0, 1, 1], stops: [["0", "#8f7bff"], ["0.4", "#4b34c4"], ["1", "#160c52"]] },
            cyan: { dir: [0, 0, 0.6, 1], stops: [["0", "#e0fffd"], ["0.35", "#2fe6f2"], ["0.7", "#0b92c8"], ["1", "#053a66"]] },
        },
    },
    elite: {
        bounds: { x: -18, y: -8, w: 276, h: 368 },
        Top: BastionTop,
        paints: {
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#a9b3c4"], ["0.3", "#5b6578"], ["0.65", "#2a303d"], ["1", "#0e1117"]] },
            steelDark: { dir: [1, 0, 0, 1], stops: [["0", "#79839a"], ["0.35", "#3a4252"], ["1", "#0a0c12"]] },
            steelBar: { dir: [0, 0, 1, 0], stops: STEEL_BAR },
            plate: { dir: [0, 0, 1, 1], stops: [["0", "#c9d1de"], ["0.35", "#6f7a8e"], ["1", "#262c39"]] },
            plateDark: { dir: [1, 0, 0, 1], stops: [["0", "#8d97aa"], ["0.4", "#434c5e"], ["1", "#12151d"]] },
            field: { dir: [0, 0, 0, 1], stops: [["0", "#2a303d"], ["1", "#080a0f"]] },
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.5", "#dfe5ee"], ["1", "#8f9aae"]] },
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff6bd"], ["0.35", "#fbcd3a"], ["0.75", "#cb9010"], ["1", "#7a4e04"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            red: { dir: [0, 0, 0.5, 1], stops: [["0", "#ffc0c6"], ["0.35", "#f5344c"], ["1", "#7c0619"]] },
            redBar: { dir: [0, 0, 0, 1], stops: [["0", "#f0485e"], ["0.4", "#c01430"], ["1", "#5c0414"]] },
        },
    },
    stormdraft: {
        bounds: { x: -14, y: -14, w: 268, h: 374 },
        Top: TempestTop,
        paints: {
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.35", "#f5cb57"], ["0.75", "#c2861e"], ["1", "#7c4e0a"]] },
            goldDark: { dir: [1, 0, 0, 1], stops: [["0", "#eabc4a"], ["0.45", "#a97418"], ["1", "#5a3906"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            goldTrim: { span: [20, 0, 220, 0], stops: ROUND_GOLD },
            steel: { span: [20, 0, 220, 0], stops: [["0", "#2c384c"], ["0.2", "#b4c4d8"], ["0.34", "#f4f9ff"], ["0.52", "#8fa2bb"], ["0.8", "#46556d"], ["1", "#1c2536"]] },
            steelDeep: { span: [20, 0, 220, 0], stops: [["0", "#1c2638"], ["0.3", "#6b7c96"], ["0.6", "#3c4a63"], ["1", "#0e1422"]] },
            steelBar: { dir: [0, 0, 1, 0], stops: STEEL_BAR },
            navy: { span: [20, 0, 220, 0], stops: [["0", "#0a1636"], ["0.32", "#2f5db4"], ["0.65", "#15337a"], ["1", "#060e26"]] },
            amber: { dir: [0, 0, 0.6, 1], stops: [["0", "#fff3b8"], ["0.45", "#ffb52e"], ["1", "#9c5200"]] },
            bolt: { dir: [0, 0, 0.4, 1], stops: [["0", "#f4fcff"], ["0.26", "#8bd6ff"], ["0.6", "#2478f4"], ["1", "#0a2f9c"]] },
            boltFace: { dir: [0, 0, 0.4, 1], stops: [["0", "#dcf5ff"], ["0.35", "#56b4ff"], ["0.75", "#1c62e6"], ["1", "#0c38ac"]] },
        },
    },
    lotus: {
        bounds: { x: -4, y: -8, w: 248, h: 368 },
        Top: BloomTop,
        paints: {
            chrome: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.35", "#dde5f2"], ["0.7", "#9dabc4"], ["1", "#546280"]] },
            chromeDark: { dir: [1, 0, 0, 1], stops: [["0", "#dfe6f3"], ["0.4", "#9aa8c2"], ["1", "#44516c"]] },
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#e4eaf6"], ["0.4", "#8c9ab6"], ["1", "#37435c"]] },
            bar: { dir: [0, 0, 1, 0], stops: STEEL_BAR },
            rose: { dir: [0, 0, 0.3, 1], stops: [["0", "#fff0f7"], ["0.25", "#ff9cc9"], ["0.6", "#f53d8f"], ["1", "#8f0b4a"]] },
            roseDeep: { dir: [0, 0, 0.3, 1], stops: [["0", "#ffb3d6"], ["0.45", "#d02a78"], ["1", "#5c0634"]] },
            plum: { dir: [0, 0, 0, 1], stops: [["0", "#6b2450"], ["0.45", "#3a0f2b"], ["1", "#160410"]] },
        },
    },
    faceoff: {
        bounds: { x: -10, y: -8, w: 260, h: 368 },
        Top: SovereignTop,
        paints: {
            black: { dir: [0, 0, 1, 1], stops: [["0", "#7a8294"], ["0.25", "#3a404e"], ["0.6", "#181b24"], ["1", "#06070b"]] },
            blackDark: { dir: [1, 0, 0, 1], stops: [["0", "#565d6d"], ["0.35", "#23272f"], ["1", "#050609"]] },
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#c2cad8"], ["0.4", "#6a7385"], ["1", "#262b36"]] },
            steelBar: { dir: [0, 0, 1, 0], stops: STEEL_BAR },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            fire: { dir: [0, 0, 0.5, 1], stops: [["0", "#ffe3cc"], ["0.28", "#ff8a4a"], ["0.62", "#f53d10"], ["1", "#8f1400"]] },
            fireDeep: { dir: [0, 0, 0.5, 1], stops: [["0", "#ff9a66"], ["0.5", "#c22a08"], ["1", "#4f0a00"]] },
        },
    },
};
