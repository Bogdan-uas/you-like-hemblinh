import { band, poly, starPoints } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, spike, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror } from "./TrophySolids.jsx";

const CRESCENTS = both((curve) => blade(curve, [[0, 0.4], [0.5, 19], [1, 1.5]], { ridge: 0.1, light: 46, dark: 44 }), [[107, 42], [62, 44], [30, 84], [30, 128], [30, 178], [68, 214], [116, 222]]);
const INNER = both((curve) => blade(curve, [[0, 0.3], [0.5, 4.6], [1, 1]]), [[92, 68], [68, 76], [56, 100], [56, 128], [56, 160], [76, 188], [108, 200]]);
const FINS = [...both((curve) => blade(curve, [[0, 0.3], [0.7, 8], [1, 4]], { ridge: 0 }), [[4, 92], [10, 108], [16, 118], [30, 126]]), ...both((curve) => blade(curve, [[0, 0.3], [0.7, 7], [1, 4]], { ridge: 0 }), [[10, 180], [20, 178], [32, 176], [44, 168]])];
const CRATERS = [[33, 112, 5], [27, 130, 3.2], [35, 146, 4], [46, 172, 3.4], [47, 84, 3.2], [60, 188, 2.4]];

const CRYSTAL = [[120, 0], [139, 58], [149, 118], [136, 190], [120, 226], [104, 190], [91, 118], [101, 58]];
const CRYSTAL_FACES = [
    ["M120 0L101 58L113 66Z", "#fff", 0.42],
    ["M101 58L91 118L108 122L113 66Z", "#fff", 0.26],
    ["M91 118L104 190L113 184L108 122Z", "#fff", 0.1],
    ["M104 190L120 226L113 184Z", "#fff", 0.3],
    ["M120 0L139 58L129 66Z", "#fff", 0.1],
    ["M139 58L149 118L133 122L129 66Z", "#000", 0.24],
    ["M149 118L136 190L127 184L133 122Z", "#000", 0.36],
    ["M136 190L120 226L127 184Z", "#7a1f6a", 0.34],
    ["M113 66L129 66L120 0Z", "#fff", 0.22],
    ["M113 184L127 184L120 226Z", "#fff", 0.12],
];
const CRYSTAL_EDGES = "M120 0L113 66L108 122L113 184L120 226M120 0L129 66L133 122L127 184L120 226M113 66H129M108 122H133M113 184H127";
const STARS = [[117, 78, 5], [125, 98, 3.4], [114, 108, 2.6], [121, 134, 4], [126, 52, 2.6]];

const CLAWS = both((curve) => blade(curve, [[0, 0.4], [0.6, 6.5], [1, 5]], { ridge: 0 }), [[95, 166], [92, 190], [98, 212], [114, 228]]);
const CLAW_MID = spike([120, 234], [120, 188], 8, { shoulder: 0.4, foot: 0.8 });

const WEST = [[66, 104], [84, 86], [92, 132], [72, 150]];
const EAST = [[176, 96], [152, 112], [168, 140], [150, 168]];

export const NightfallTop = ({ p }) => (
    <>
        {FINS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.indigo} line="#0b0724" ridge="#b9a6ff" ridgeOpacity={0.8} />
        ))}

        {INNER.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.gold} line="#4a3208" ridgeWidth={0} />
        ))}
        <Edge d={`M${[[49, 112], ...WEST].map((point) => point.join(" ")).join("L")}M92 132L104 120`} color="#f0c65a" width={1.7} opacity={1} />
        <Edge d={`M${[[190, 110], ...EAST].map((point) => point.join(" ")).join("L")}M152 112L140 96`} color="#d49f35" width={1.7} opacity={1} />

        {CRESCENTS.map((shape, i) => (
            <g key={shape.d}>
                <Blade shape={shape} fill={i ? p.silverDark : p.silver} line="#1a1440" width={1.4} ridgeWidth={1.4} ridgeOpacity={i ? 0.5 : 0.9} />
                <path d={i ? shape.one : shape.two} fill="none" stroke={i ? "#8f82d8" : "#fff"} strokeOpacity="0.75" strokeWidth="1.2" />
            </g>
        ))}
        {[false, true].map((right) => {
            const craters = CRATERS.map(([x, y, r]) => (
                <g key={y}>
                    <circle cx={x} cy={y} r={r} fill="#3a3168" fillOpacity={right ? 0.6 : 0.38} />
                    <path d={`M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}`} fill="none" stroke="#fff" strokeOpacity={right ? 0.35 : 0.85} strokeWidth="1" />
                </g>
            ));
            return right ? <Mirror key="right">{craters}</Mirror> : <g key="left">{craters}</g>;
        })}

        {[...WEST, ...EAST].map(([x, y], i) => (
            <g key={`${x}-${y}`}>
                <path d={poly(starPoints(x, y, i % 2 ? 6.5 : 8.5, i % 2 ? 2.4 : 3, 4))} fill={p.gold} stroke="#4a3208" strokeWidth="0.9" strokeLinejoin="round" />
                <circle cx={x} cy={y} r="1.6" fill="#fff" />
            </g>
        ))}

        <path d={poly(CRYSTAL)} fill={p.night} stroke="#0b0724" strokeWidth="1.6" strokeLinejoin="round" />
        {CRYSTAL_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <Edge d={CRYSTAL_EDGES} width={0.9} opacity={0.6} />
        {STARS.map(([x, y, r]) => (
            <path key={y} d={poly(starPoints(x, y, r, r * 0.22, 4))} fill="#fff" />
        ))}

        {CLAWS.map((shape, i) => (
            <Blade key={shape.d} shape={shape} fill={i ? p.silverDark : p.silver} line="#1a1440" />
        ))}
        <Blade shape={CLAW_MID} fill={p.silver} line="#1a1440" />

        <Metal d="M113 246H127L131 284H109Z" fill={p.silverBar} line="#1a1440" />
        <Metal d={band(236, 20, 11, 4)} fill={p.silverBar} line="#1a1440" />
        <Metal d={band(226, 27, 11, 5)} fill={p.silverBar} line="#1a1440" />
        <Edge d="M97 229H138" width={1.6} />
        <Metal d="M102 252H138L148 264L138 276H102L92 264Z" fill={p.indigoBar} line="#0b0724" width={1.2} />
        <path d="M102 252H120V264H92Z" fill="#fff" fillOpacity="0.3" />
        <path d="M120 264H148L138 276H120Z" fill="#000" fillOpacity="0.3" />
        <Gem shape={cutGem(diamond(120, 264, 8, 9), 0.45)} fill={p.gem} line="#f0c65a" />
        <Metal d="M106 276H134C138 290 154 294 170 300H70C86 294 102 290 106 276Z" fill={p.silverBar} line="#1a1440" />
        <Edge d="M112 278C108 290 98 294 84 299M120 278V299M128 278C132 290 142 294 156 299" color="#1a1440" width={1.2} opacity={0.5} />

        <Metal d={step(299, 8, 56, 60)} fill={p.silverBar} line="#1a1440" />
        <Metal d={step(307, 20, 60, 68)} fill={p.indigoBar} line="#0b0724" width={1.2} />
        <Glint d="M60 307H88L84 327H52Z" opacity={0.16} />
        <Shadow d="M152 307H180L188 327H158Z" opacity={0.34} />
        {[[78, 319, 4], [92, 313, 2.6], [106, 320, 3], [120, 315, 5.6], [134, 320, 3], [149, 313, 2.6], [162, 319, 4]].map(([x, y, r]) => (
            <path key={x} d={poly(starPoints(x, y, r, r * 0.26, 4))} fill="#ffe7a6" />
        ))}
        <Metal d={step(327, 8, 70, 74)} fill={p.silverBar} line="#1a1440" />
        <Edge d="M52 329H150" width={1.6} />
        <Stud x={120} y={231.6} r={4} fill={p.gem} line="#1a1440" />
    </>
);
