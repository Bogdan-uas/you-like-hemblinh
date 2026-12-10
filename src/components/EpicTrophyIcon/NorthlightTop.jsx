import { band, poly } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, spike, step } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Blade, Gem } from "./TrophySolids.jsx";

const OUTER = [[114, 244], [40, 244], [4, 196], [24, 138], [40, 92], [-2, 76], [18, 12]];
const INNER = [[110, 232], [66, 226], [38, 186], [56, 140], [68, 108], [40, 92], [52, 44]];
const CURTAINS = [
    ...both((curve) => ({ rim: blade(curve, [[0, 5], [0.45, 19], [0.8, 14], [1, 0.4]]), silk: blade(curve, [[0, 2], [0.45, 15.4], [0.8, 10.4], [1, 0.2]], { ridge: -0.2, light: 34, dark: 30 }) }), OUTER),
    ...both((curve) => ({ rim: blade(curve, [[0, 4], [0.5, 12], [1, 0.4]]), silk: blade(curve, [[0, 2], [0.5, 9], [1, 0.2]], { ridge: 0.2, light: 34, dark: 30 }) }), INNER),
];
const PLEATS = [-0.6, 0.55];
const PLEAT_LINES = both((curve) => PLEATS.map((ridge) => blade(curve, [[0, 2], [0.45, 15.4], [0.8, 10.4], [1, 0.2]], { ridge }).ridge), OUTER).flat();

const BACK_ICE = [...both((points) => spike(points[0], points[1], 11, { shoulder: 0.7 }), [[106, 142], [97, 24]]), ...both((points) => spike(points[0], points[1], 10, { shoulder: 0.7 }), [[82, 142], [66, 58]])];
const FRONT_ICE = [...both((points) => spike(points[0], points[1], 11, { shoulder: 0.66 }), [[76, 142], [54, 88]]), ...both((points) => spike(points[0], points[1], 14, { shoulder: 0.68 }), [[97, 142], [84, 42]]), spike([120, 142], [120, 0], 18, { shoulder: 0.7 })];
const CRACKS = "M113 92L117 74L114 62M125 112L128 96L124 84M91 104L88 90M149 110L152 92";

const CUP = [[60, 146], [180, 146], [172, 182], [142, 226], [98, 226], [68, 182]];
const CUP_FACES = [
    ["M60 146H88L92 184L98 226L68 182Z", "#fff", 0.5],
    ["M88 146H120L112 190L98 226L92 184Z", "#fff", 0.18],
    ["M120 146H152L148 184L142 226H98L112 190Z", "#0b2b45", 0.12],
    ["M152 146H180L172 182L142 226L148 184Z", "#0b2b45", 0.42],
];
const ICICLES = [[68, 18, 4.6], [79, 30, 5.2], [91, 20, 4.4], [103, 34, 5.4], [137, 34, 5.4], [149, 20, 4.4], [161, 30, 5.2], [172, 18, 4.6]].map(([x, length, width]) => spike([x, 146], [x, 150 + length], width, { shoulder: 0.1, foot: 1 }));

export const NorthlightTop = ({ p }) => (
    <>
        {CURTAINS.map(({ rim, silk }, i) => (
            <g key={rim.d}>
                <Blade shape={rim} fill={p.silver} line="#16324a" width={1.3} ridgeWidth={0} />
                <path d={silk.d} fill={i % 2 ? p.auroraBack : p.aurora} stroke="#0d4a58" strokeOpacity="0.8" strokeWidth="0.9" strokeLinejoin="round" />
                <Facets facets={silk.faces} />
                <path d={silk.ridge} fill="none" stroke="#eafff5" strokeOpacity="0.6" strokeWidth="1.4" strokeLinecap="round" />
            </g>
        ))}
        {PLEAT_LINES.map((d) => (
            <path key={d} d={d} fill="none" stroke="#eafff5" strokeOpacity="0.38" strokeWidth="1.1" strokeLinecap="round" />
        ))}

        {BACK_ICE.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.iceDeep} line="#123f63" ridgeOpacity={0.5} />
        ))}
        {FRONT_ICE.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.ice} line="#1a5480" width={1.3} ridgeOpacity={0.95} />
        ))}
        <Edge d={CRACKS} width={1} opacity={0.8} />

        <Metal d={poly(CUP)} fill={p.silver} line="#16324a" width={1.4} />
        {CUP_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <Edge d="M88 150L92 184L98 225M152 150L148 184L142 225M120 150L112 190L98 225M120 150L128 190L142 225" width={1} opacity={0.55} />
        <Shadow d="M62 148H178L176 160H64Z" opacity={0.28} />
        {ICICLES.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.ice} line="#1a5480" width={0.9} ridgeWidth={0.8} />
        ))}
        <Metal d="M50 134H190L196 142L190 151H50L44 142Z" fill={p.silverBar} line="#16324a" width={1.4} />
        <Metal d="M62 138.5H178L181 142.4L178 146.5H62L59 142.4Z" fill={p.polar} line="#061a30" />
        <Edge d="M52 135.6H160" width={1.5} />
        <Gem shape={cutGem([[120, 130], [134, 137], [134, 152], [120, 168], [106, 152], [106, 137]], 0.5, [120, 146])} fill={p.gem} line="#f4fbff" width={2} />
        <path d="M120 130L134 137V152L120 168L106 152V137Z" fill="none" stroke="#0a4a58" strokeWidth="0.8" />
        {[[76, 142.4], [92, 142.4], [148, 142.4], [164, 142.4]].map(([x, y]) => (
            <path key={x} d={poly(diamond(x, y, 4, 3))} fill={p.gem} />
        ))}

        <Metal d="M111 244H129L131 286H109Z" fill={p.silverBar} line="#16324a" />
        <Metal d={band(224, 25, 11, 5)} fill={p.silverBar} line="#16324a" />
        <Metal d={band(235, 19, 11, 4)} fill={p.silverBar} line="#16324a" />
        <Edge d="M98 227H138" width={1.6} />
        <Metal d="M104 250H136L147 262L136 274H104L93 262Z" fill={p.ice} line="#1a5480" width={1.2} />
        <path d="M104 250H120L112 262H93Z" fill="#fff" fillOpacity="0.6" />
        <path d="M128 262H147L136 274H120Z" fill="#0b3a60" fillOpacity="0.4" />
        <Edge d="M112 262H128M112 262L104 250M112 262L104 274M128 262L136 250M128 262L136 274" width={0.9} opacity={0.8} />
        <Metal d="M106 274H134L146 290L170 299H70L94 290Z" fill={p.silverBar} line="#16324a" />
        <path d="M106 274H114L104 291L90 299H70L94 290Z" fill="#fff" fillOpacity="0.4" />
        <Edge d="M114 275L104 291L90 298M126 275L136 291L150 298" color="#16324a" width={1.1} opacity={0.5} />

        <Metal d={step(298, 8, 56, 60)} fill={p.silverBar} line="#16324a" />
        <Metal d="M60 306H180L190 327H50Z" fill={p.polar} line="#061a30" width={1.2} />
        <path d="M60 306H84L76 327H50ZM104 306H120L114 327H94Z" fill="#fff" fillOpacity="0.14" />
        <Shadow d="M156 306H180L190 327H164Z" opacity={0.36} />
        <Edge d="M64 321C80 311 92 324 108 317C124 310 136 323 152 316C162 312 170 314 177 318" color="#46f0b4" width={2.6} opacity={0.95} />
        <Edge d="M62 325C82 317 96 327 112 322C130 316 142 326 160 321C168 319 174 320 181 323" color="#8a6cf0" width={1.6} opacity={0.9} />
        <Metal d={step(327, 8, 71, 75)} fill={p.silverBar} line="#16324a" />
        <Glint d="M52 329H150V331H51Z" opacity={0.8} />
    </>
);
