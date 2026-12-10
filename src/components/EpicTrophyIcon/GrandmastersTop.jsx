import { band, lathe } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, flipPath, spike } from "./trophySolids.js";
import { Edge, Glint, Metal } from "./TrophyParts.jsx";
import { Blade, Gem, Shell } from "./TrophySolids.jsx";

const CORE = "M80 64L156 28L170 88C186 122 172 170 138 206L130 262H110L102 206C68 170 54 122 70 92Z";
const CORE_LIT = "M80 64L104 53L98 108C92 150 108 192 115 262H110L102 206C68 170 54 122 70 92Z";
const CORE_DARK = "M156 28L170 88C186 122 172 170 138 206L130 262H124L130 206C152 170 156 126 146 90L143 34Z";
const CORE_TOP = "M80 64L156 28L144 45L96 66Z";
const CORE_CUTS = "M104 53L98 108C92 150 108 192 115 262M143 34L146 90C156 126 152 170 130 206L124 262";

const BACK = both((curve) => blade(curve, [[0, 4], [0.5, 9], [0.8, 6], [1, 0.3]]), [[100, 176], [70, 140], [70, 104], [84, 78], [96, 58], [98, 40], [90, 10]]);

const SHELL_HALF = [
    "M120 266L110 264C108 232 94 216 72 196C56 182 46 170 40 154L14 138L36 138C32 126 28 116 14 94C32 104 40 106 46 108C50 86 46 64 34 40L58 2C56 34 66 62 72 88C76 104 86 112 94 118C92 92 84 72 98 24C104 62 116 84 120 124Z",
    "M60 112C50 130 56 158 80 176C92 162 88 136 60 112Z",
    "M98 136C104 158 102 178 94 190C104 200 112 214 115 232C118 196 116 160 98 136Z",
];
const SHELL = [...SHELL_HALF, ...SHELL_HALF.map(flipPath)].join("");
const SWEEP = [
    "M50 12C50 40 60 70 66 92C72 108 82 116 92 124",
    "M44 152C52 172 70 186 84 198C98 212 108 230 112 258",
    "M98 34C94 64 98 92 106 122",
];

const SPEAR = spike([120, 268], [120, 128], 11, { shoulder: 0.62, foot: 0.8, ridge: 0 });
const SPEAR_INLAY = spike([120, 236], [120, 160], 4, { shoulder: 0.55, foot: 0.5, ridge: 0 });
const WINGLETS = both((curve) => blade(curve, [[0, 5], [0.5, 5], [1, 0.3]]), [[112, 250], [96, 244], [84, 232], [78, 214]]);

const FOOT = lathe([18, 268], [[20, 282], [32, 288], [50, 291]], [[54, 298]]);
const CLAWS = both((curve) => blade(curve, [[0, 6], [0.6, 6.5], [1, 0.4]]), [[108, 270], [98, 284], [80, 286], [62, 300]]);

export const GrandmastersTop = ({ p }) => (
    <>
        {BACK.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.chromeDark} line="#151c2c" ridgeWidth={0} />
        ))}

        <Metal d={CORE} fill={p.core} line="#020824" width={1.4} />
        <path d={CORE_LIT} fill="#a9ccff" fillOpacity="0.28" />
        <path d={CORE_DARK} fill="#01061c" fillOpacity="0.42" />
        <path d={CORE_TOP} fill="#bcd8ff" fillOpacity="0.8" />
        <Edge d={CORE_CUTS} color="#9cc4ff" width={1} opacity={0.5} />
        <Edge d="M80 64L156 28" width={1.8} opacity={0.95} />

        <Shell d={SHELL} clip={p.clip} fill={p.chrome} line="#151c2c" />
        {SWEEP.map((d) => (
            <g key={d}>
                <Edge d={d} width={1.6} opacity={0.75} />
                <Edge d={flipPath(d)} width={1.4} opacity={0.4} />
            </g>
        ))}

        <Metal d={FOOT} fill={p.bar} line="#151c2c" />
        {WINGLETS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.gold} line="#3d2a08" ridgeOpacity={0.8} />
        ))}
        <Blade shape={SPEAR} fill={p.gold} line="#3d2a08" width={1.3} ridgeOpacity={0.9} />
        <Blade shape={SPEAR_INLAY} fill={p.core} line="#3d2a08" ridgeWidth={0} />
        {CLAWS.map((shape, i) => (
            <Blade key={shape.d} shape={shape} fill={i ? p.chromeDark : p.chrome} line="#151c2c" />
        ))}
        <Metal d={band(260, 21, 13, 5)} fill={p.goldBar} />
        <Edge d="M102 263H134" width={1.6} />
        <Gem shape={cutGem(diamond(120, 266.5, 10, 11), 0.45)} fill={p.core} line="#f4cf63" width={1.8} />

        <Metal d={band(297, 58, 7, 3)} fill={p.bar} line="#151c2c" />
        <Metal d={band(304, 62, 11, 4)} fill={p.coreBar} line="#020824" />
        <Edge d="M64 307.4H140" color="#9cc4ff" width={1.6} opacity={0.75} />
        <Metal d={band(315, 66, 7, 3)} fill={p.goldBar} />
        <Metal d={band(322, 70, 13, 4)} fill={p.bar} line="#151c2c" />
        <Edge d="M56 325.4H150" width={1.8} />
        <Glint d="M54 331H186V332H54Z" opacity={0.3} />
    </>
);
