import { band } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, flipPath } from "./trophySolids.js";
import { Edge, Glint, Metal } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror, Shell } from "./TrophySolids.jsx";

const petal = (root, width, peak = 0.5) => (t) => (t < peak ? root + (width - root) * Math.sin((t / peak) * (Math.PI / 2)) : width * (1 - ((t - peak) / (1 - peak)) ** 2.1));

const BACK = [
    ...both((curve) => blade(curve, petal(8, 17), { ridge: 0.1 }), [[108, 236], [62, 190], [40, 110], [66, 6]]),
    ...both((curve) => blade(curve, petal(8, 19), { ridge: 0.1 }), [[112, 236], [92, 170], [84, 90], [96, -2]]),
];
const HEART_BACK = both((curve) => blade(curve, petal(8, 20), { ridge: 0.1, light: 52, dark: 46 }), [[114, 226], [94, 180], [84, 120], [104, 50]]);
const HEART = blade([[120, 232], [120, 170], [120, 110], [120, 28]], petal(8, 24), { ridge: 0.12, light: 56, dark: 48 });
const HEART_FRONT = both((curve) => blade(curve, petal(8, 17), { ridge: 0.1, light: 56, dark: 48 }), [[116, 232], [100, 204], [92, 160], [100, 112]]);
const HEART_CUTS = [-0.55, 0.62].map((ridge) => blade([[120, 232], [120, 170], [120, 110], [120, 28]], petal(8, 24), { ridge }).ridge);

const FRAME_HALF = [
    "M120 262L110 258C92 246 66 226 46 196C24 164 14 120 28 74C32 58 40 42 54 24C50 62 52 92 60 118C68 146 84 172 102 196C110 208 116 222 120 238Z",
    "M42 70C32 112 40 154 62 184C66 188 70 190 73 190C56 158 44 118 42 70Z",
    "M74 204C84 218 96 230 108 238C104 226 96 212 84 200C80 198 76 200 74 204Z",
];
const FRAME = [...FRAME_HALF, ...FRAME_HALF.map(flipPath)].join("");
const FRAME_SWEEP = "M52 32C46 62 48 92 56 120C64 148 80 174 98 198";

const FRONT = [
    ...both((curve) => blade(curve, petal(8, 13), { ridge: 0.1 }), [[106, 254], [66, 256], [24, 230], [2, 176]]),
    ...both((curve) => blade(curve, petal(8, 13), { ridge: 0.1 }), [[112, 258], [92, 250], [72, 222], [72, 168]]),
];
const FRONT_INLAYS = [
    ...both((curve) => blade(curve, (t) => (t > 0.2 && t < 0.8 ? 2.6 * Math.sin((Math.PI * (t - 0.2)) / 0.6) : 0.05), { steps: 24 }), [[106, 254], [66, 256], [24, 230], [2, 176]]),
    ...both((curve) => blade(curve, (t) => (t > 0.2 && t < 0.8 ? 2.6 * Math.sin((Math.PI * (t - 0.2)) / 0.6) : 0.05), { steps: 24 }), [[112, 258], [92, 250], [72, 222], [72, 168]]),
];
const KEEL = blade([[120, 264], [120, 236], [120, 206], [120, 158]], petal(10, 16, 0.42), { ridge: 0 });
const EMBLEM = "M120 196C126 205 126 216 120 224C114 216 114 205 120 196Z";

export const BloomTop = ({ p }) => (
    <>
        {BACK.map((shape) => (
            <g key={shape.d}>
                <Blade shape={shape} fill={p.steel} line="#141c2c" width={1.3} ridgeOpacity={0.6} />
            </g>
        ))}

        {HEART_BACK.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.roseDeep} line="#4a0626" ridgeOpacity={0.5} />
        ))}
        <Blade shape={HEART} fill={p.rose} line="#5c0a34" width={1.4} ridgeOpacity={0.9} />
        {HEART_CUTS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.9" />
        ))}
        {HEART_FRONT.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.rose} line="#5c0a34" width={1.3} ridgeOpacity={0.85} />
        ))}

        <Shell d={FRAME} clip={p.clip} fill={p.chrome} line="#141c2c" />
        <Edge d={FRAME_SWEEP} width={1.6} opacity={0.8} />
        <Mirror>
            <Edge d={FRAME_SWEEP} width={1.4} opacity={0.4} />
        </Mirror>

        {FRONT.map((shape, i) => (
            <Blade key={shape.d} shape={shape} fill={i % 2 ? p.chromeDark : p.chrome} line="#141c2c" width={1.3} ridgeWidth={0} />
        ))}
        {FRONT_INLAYS.map((shape) => (
            <path key={shape.d} d={shape.d} fill={p.rose} stroke="#5c0a34" strokeWidth="0.9" strokeLinejoin="round" />
        ))}
        <Blade shape={KEEL} fill={p.chrome} line="#141c2c" width={1.4} ridgeOpacity={0.7} />
        {[-44, 44, 0].map((angle) => (
            <path key={angle} d={EMBLEM} transform={`rotate(${angle} 120 224)`} fill={p.rose} stroke="#3c0a24" strokeWidth="1.1" strokeLinejoin="round" />
        ))}

        <Metal d="M108 262H132L140 287H100Z" fill={p.bar} line="#141c2c" />
        <Metal d={band(254, 26, 11, 5)} fill={p.bar} line="#141c2c" />
        <Edge d="M97 257H138" width={1.6} />
        <Metal d="M102 267H138L147 275L138 283H102L93 275Z" fill={p.plum} line="#12040e" width={1.2} />
        <Glint d="M102 267H120V275H93Z" opacity={0.24} />
        <Gem shape={cutGem(diamond(120, 275, 10, 8), 0.45)} fill={p.rose} line="#f4f8ff" width={1.4} />
    </>
);
