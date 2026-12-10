import { PEM_MONOGRAM } from "./pemMonogram.js";
import { band, lathe } from "./trophyShapes.js";
import { blade, both, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";
import { Blade } from "./TrophySolids.jsx";

const Monogram = ({ transform, shift, dark, mid, light, width = 13 }) => (
    <g fill="none" strokeLinejoin="miter" strokeWidth={width} transform={transform}>
        <path d={PEM_MONOGRAM} stroke={light} strokeOpacity="0.95" transform={`translate(${shift} ${shift * 1.4})`} />
        <path d={PEM_MONOGRAM} stroke={dark} />
        <path d={PEM_MONOGRAM} stroke={mid} strokeWidth={width * 0.62} transform={`translate(${shift * 0.5} ${shift * 0.8})`} />
    </g>
);

const flute = (width) => (t) => (t < 0.55 ? width * (0.42 + 0.58 * Math.sin((t / 0.55) * (Math.PI / 2))) : width * Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2)) + 0.1);

const SMALL_BOWL = lathe([77, 38], [[77, 112], [44, 154], [14, 168]]);
const SMALL_FLUTES = [
    ...both((curve) => blade(curve, flute(6.4), { light: 50, dark: 34 }), [[107, 166], [84, 156], [66, 142], [58, 118]]),
    ...both((curve) => blade(curve, flute(8.4), { light: 50, dark: 34 }), [[110, 168], [94, 158], [80, 142], [74, 116]]),
    ...both((curve) => blade(curve, flute(9.6), { light: 50, dark: 34 }), [[115, 169], [106, 158], [99, 142], [96, 115]]),
    blade([[120, 170], [120, 158], [120, 142], [120, 114]], flute(10.6), { light: 50, dark: 34 }),
];
const SMALL_HANDLE = [[58, 52], [12, 28], [-6, 104], [78, 142]];
const SMALL_HANDLES = both((curve) => blade(curve, (t) => 7.5 + 3.4 * Math.sin(Math.PI * t), { ridge: 0.1, light: 60, dark: 46 }), SMALL_HANDLE);
const SMALL_CHANNELS = both((curve) => blade(curve, (t) => (t > 0.14 && t < 0.86 ? 2.5 * Math.sin((Math.PI * (t - 0.14)) / 0.72) : 0.05), { steps: 24 }), SMALL_HANDLE);
const SMALL_THUMBS = both((curve) => blade(curve, (t) => 5.6 * Math.sin(Math.PI * t ** 0.8), { steps: 10 }), [[34, 46], [24, 38], [14, 32], [2, 34]]);

export const PemSmallTop = ({ p }) => {
    const line = "#232a36";
    return (
        <>
            {SMALL_THUMBS.map((shape) => (
                <Blade key={shape.d} shape={shape} fill={p.silver} line={line} ridgeOpacity={0.7} />
            ))}
            {SMALL_HANDLES.map((shape, i) => (
                <Blade key={shape.d} shape={shape} fill={i ? p.silverDark : p.silver} line={line} width={1.4} ridgeWidth={0} />
            ))}
            {SMALL_CHANNELS.map((shape) => (
                <g key={shape.d}>
                    <path d={shape.d} fill="#39424f" />
                    <path d={shape.two} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" />
                </g>
            ))}

            <Metal d={SMALL_BOWL} fill={p.chrome} line={line} width={1.6} />
            <Shadow d="M43 38H197V48C150 54 90 54 43 48Z" opacity={0.22} />
            <Glint d="M52 48C54 92 66 124 86 146C74 120 66 88 66 48Z" opacity={0.5} />
            <path d="M50.6 100C80 112 160 112 189.4 100L187.8 107C159 119 81 119 52.2 107Z" fill={p.bar} stroke={line} strokeOpacity="0.8" strokeWidth="1" />
            <Edge d="M54 103C82 113 140 114 168 108" width={1.2} />
            {SMALL_FLUTES.map((shape) => (
                <Blade key={shape.d} shape={shape} fill={p.silver} line={line} width={1} ridge="#fff" ridgeWidth={1.2} ridgeOpacity={0.85} />
            ))}
            <Monogram transform="translate(-18.2 -1) scale(0.54)" shift={2.6} dark="#262d39" mid="#5c6675" light="#ffffff" />

            <Metal d={band(30, 79, 8, 3)} fill={p.bar} line={line} />
            <path d="M42 34H198" stroke={line} strokeOpacity="0.5" strokeWidth="1.1" />
            <Metal d={band(6, 88, 17, 9)} fill={p.bar} line={line} width={1.5} />
            <Edge d="M34 10.4H170" width={2.6} />
            <Metal d={band(23, 83, 7, 4)} fill={p.bar} line={line} />

            <Metal d={lathe([12, 176], [[8, 184], [8, 206], [13, 218]])} fill={p.bar} line={line} />
            <Metal d={band(166, 20, 10, 5)} fill={p.bar} line={line} />
            <Edge d="M102 169H136" width={1.5} />
            <Metal d="M103 187H137L147 196L137 205H103L93 196Z" fill={p.bar} line={line} width={1.2} />
            <Glint d="M103 187H137L141 190.6H99Z" opacity={0.7} />
            <Shadow d="M93 196H147L137 205H103Z" opacity={0.26} />
            <Metal d={lathe([13, 214], [[16, 224], [30, 228], [50, 232]], [[54, 238]])} fill={p.bar} line={line} />
            <Edge d="M112 217C110 226 98 230 82 234M128 217C130 226 142 230 158 234" color={line} width={1.1} opacity={0.45} />

            <Metal d={band(237, 60, 7, 3)} fill={p.bar} line={line} />
            <Metal d={step(244, 24, 66, 71)} fill={p.base} line="#0c1017" width={1.4} />
            <Glint d="M54 244H84L80 268H49Z" opacity={0.18} />
            <Shadow d="M158 244H186L191 268H166Z" opacity={0.36} />
            <Metal d="M78 250H162L165 256L162 262H78L75 256Z" fill={p.bar} line="#0c1017" />
            <Edge d="M86 256H154" color="#2a3340" width={1.6} opacity={0.9} />
            <Metal d={step(268, 8, 74, 78)} fill={p.bar} line={line} />
            <Edge d="M48 270.4H150" width={1.6} />
        </>
    );
};

const RING_COUNT = 6;
const RINGS = Array.from({ length: RING_COUNT }, (_, i) => ({ y: 8 + i * 25, half: 70 - i * 0.8 }));
const BIG_TOP = 8 + RING_COUNT * 25;
const BIG_BOWL = lathe([69, BIG_TOP + 22], [[69, BIG_TOP + 60], [50, BIG_TOP + 88], [14, BIG_TOP + 93]]);
const FOOT_Y = BIG_TOP + 128;
const TIERS = Array.from({ length: 6 }, (_, i) => ({ y: FOOT_Y + i * 9, top: 14 + i * i * 0.5 + i * 4.6, bottom: 14 + (i + 1) * (i + 1) * 0.5 + (i + 1) * 4.6 }));
const BASE_Y = FOOT_Y + 54;

export const PemBigTop = ({ p }) => {
    const line = "#4a2e05";
    return (
        <>
            <path d={`M56 12H184V${BIG_TOP + 4}H56Z`} fill={p.groove} stroke={line} strokeWidth="1.2" />
            {RINGS.map(({ y, half }, i) => (
                <g key={y}>
                    <Metal d={band(y + 17, half - 5, 5, 1)} fill={p.bar} line={line} width={0.9} />
                    <path d={`M${120 - half + 6} ${y + 19.5}H${120 + half - 6}`} stroke={line} strokeOpacity="0.6" strokeWidth="1" />
                    <Metal d={band(y, half, 17, 7)} fill={p.bar} line={line} width={1.3} />
                    <path d={band(y, half, 17, 7)} fill={p.roll} />
                    <Edge d={`M${120 - half + 2} ${y + 4.4}H${120 + half * 0.5}`} width={i ? 1.8 : 2.6} opacity={0.9} />
                </g>
            ))}

            <Metal d={BIG_BOWL} fill={p.bar} line={line} width={1.5} />
            <Shadow d={`M52 ${BIG_TOP + 22}H188V${BIG_TOP + 30}H52Z`} opacity={0.28} />
            <Glint d={`M60 ${BIG_TOP + 30}C60 ${BIG_TOP + 58} 72 ${BIG_TOP + 76} 94 ${BIG_TOP + 86}C82 ${BIG_TOP + 72} 76 ${BIG_TOP + 52} 76 ${BIG_TOP + 30}Z`} opacity={0.45} />
            <Monogram transform={`translate(4.8 ${BIG_TOP - 14}) scale(0.45)`} shift={2.8} dark="#553503" mid="#a36f10" light="#fff6c2" width={13.6} />

            <Metal d={band(BIG_TOP - 1, 68, 23, 6)} fill={p.bar} line={line} width={1.3} />
            <Edge d={`M54 ${BIG_TOP + 2.4}H150`} width={1.5} />
            <path d={`M52 ${BIG_TOP + 4.6}H188M52 ${BIG_TOP + 16.6}H188`} stroke={line} strokeOpacity="0.5" strokeWidth="1" />
            {[60, 80, 100, 120, 140, 160, 180].map((x) => (
                <Stud key={x} x={x} y={BIG_TOP + 10.6} r={5} fill={p.pearl} line={line} />
            ))}

            <Metal d={lathe([10, BIG_TOP + 98], [[8, BIG_TOP + 106], [8, BIG_TOP + 118], [13, FOOT_Y]])} fill={p.bar} line={line} />
            <Metal d={band(BIG_TOP + 91, 19, 9, 5)} fill={p.bar} line={line} />
            <Edge d={`M103 ${BIG_TOP + 93.8}H136`} width={1.4} />
            <Metal d={`M103 ${BIG_TOP + 104}H137L147 ${BIG_TOP + 113}L137 ${BIG_TOP + 122}H103L93 ${BIG_TOP + 113}Z`} fill={p.bar} line={line} width={1.2} />
            <Glint d={`M103 ${BIG_TOP + 104}H137L141 ${BIG_TOP + 107.6}H99Z`} opacity={0.7} />
            <Shadow d={`M93 ${BIG_TOP + 113}H147L137 ${BIG_TOP + 122}H103Z`} opacity={0.24} />
            {TIERS.map(({ y, top, bottom }) => (
                <g key={y}>
                    <Metal d={step(y, 9, top, bottom)} fill={p.bar} line={line} width={1} />
                    <Edge d={`M${120 - top + 1} ${y + 1.6}H${120 + top * 0.5}`} width={1.3} opacity={0.8} />
                </g>
            ))}

            <Metal d={band(BASE_Y, 62, 7, 3)} fill={p.bar} line={line} />
            <Metal d={`M54 ${BASE_Y + 7}H186L190 ${BASE_Y + 13}V${BASE_Y + 46}H50V${BASE_Y + 13}Z`} fill={p.wood} line="#1f0f04" width={1.5} />
            <path
                d={`M52 ${BASE_Y + 18}C80 ${BASE_Y + 14} 100 ${BASE_Y + 22} 130 ${BASE_Y + 17}S176 ${BASE_Y + 16} 189 ${BASE_Y + 19}M52 ${BASE_Y + 40}C76 ${BASE_Y + 36} 110 ${BASE_Y + 44} 140 ${BASE_Y + 39}S180 ${BASE_Y + 40} 189 ${BASE_Y + 38}M52 ${BASE_Y + 29}C58 ${BASE_Y + 27} 66 ${BASE_Y + 31} 74 ${BASE_Y + 29}M168 ${BASE_Y + 30}C176 ${BASE_Y + 27} 182 ${BASE_Y + 31} 189 ${BASE_Y + 29}`}
                fill="none"
                stroke="#1f0f04"
                strokeOpacity="0.45"
                strokeWidth="1.2"
            />
            <Glint d={`M51 ${BASE_Y + 14}H78L74 ${BASE_Y + 46}H51Z`} opacity={0.13} />
            <Shadow d={`M164 ${BASE_Y + 14}H189V${BASE_Y + 46}H168Z`} opacity={0.34} />
            <Metal d={`M84 ${BASE_Y + 17}H156L160 ${BASE_Y + 21}V${BASE_Y + 33}L156 ${BASE_Y + 37}H84L80 ${BASE_Y + 33}V${BASE_Y + 21}Z`} fill={p.gold} line={line} width={1.2} />
            <Edge d={`M86 ${BASE_Y + 19.6}H150`} width={1.3} />
            <path d={`M92 ${BASE_Y + 27}H148`} stroke={line} strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
            <Metal d={step(BASE_Y + 46, 9, 74, 78)} fill={p.bar} line={line} />
            <Edge d={`M48 ${BASE_Y + 48.6}H150`} width={1.6} />
        </>
    );
};
