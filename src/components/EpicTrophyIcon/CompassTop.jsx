import { band, facetsOf, lathe, polar, poly, r1, starPoints } from "./trophyShapes.js";
import { Edge, Facets, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";

const GLOBE = { x: 120, y: 146, r: 64.6 };
const RING_OUT = 75;
const RING_IN = 64;
const RING = `M${120 - RING_OUT} ${GLOBE.y}A${RING_OUT} ${RING_OUT} 0 1 1 ${120 + RING_OUT} ${GLOBE.y}A${RING_OUT} ${RING_OUT} 0 1 1 ${120 - RING_OUT} ${GLOBE.y}ZM${120 - RING_IN} ${GLOBE.y}A${RING_IN} ${RING_IN} 0 1 0 ${120 + RING_IN} ${GLOBE.y}A${RING_IN} ${RING_IN} 0 1 0 ${120 - RING_IN} ${GLOBE.y}Z`;
const TICKS = Array.from({ length: 48 }, (_, i) => {
    const from = polar(GLOBE.x, GLOBE.y, i % 4 ? 70 : 67, i * 7.5);
    const to = polar(GLOBE.x, GLOBE.y, 73, i * 7.5);
    return `M${r1(from[0])} ${r1(from[1])}L${r1(to[0])} ${r1(to[1])}`;
}).join("");

const MERIDIANS = [20, 43].map((rx) => `M120 ${GLOBE.y - 62}A${rx} 62 0 0 0 120 ${GLOBE.y + 62}A${rx} 62 0 0 0 120 ${GLOBE.y - 62}`).join("");
const PARALLELS = [-32, 32].map((dy) => {
    const half = Math.sqrt(62 * 62 - dy * dy);
    return `M${r1(120 - half)} ${GLOBE.y + dy}A${r1(half)} 11 0 0 0 ${r1(120 + half)} ${GLOBE.y + dy}`;
}).join("");
const TILT_FRONT = "M-71 0A71 21 0 0 0 71 0L65 -1A66 14 0 0 1 -65 -1Z";
const TILT_BACK = "M-71 0A71 21 0 0 1 71 0L65 1A66 14 0 0 0 -65 1Z";

const STAR_SMALL = starPoints(GLOBE.x, GLOBE.y, 35, 13, 4, Math.PI / 4);
const STAR_BIG = starPoints(GLOBE.x, GLOBE.y, 55, 14, 4);

const POINT = [[0, 146], [34, 131], [51, 104], [51, 188], [34, 161]];
const POINT_INLAY = [[14, 146], [38, 138], [48, 122], [48, 146]];
const POINT_INLAY_2 = [[14, 146], [48, 146], [48, 170], [38, 154]];
const DIAGONAL = [[45, 71], [86, 84], [58, 112]];
const BRACE = [[108, 252], [72, 240], [46, 206], [52, 190], [70, 190], [92, 216], [112, 224]];
const BRACE_LIT = [[108, 252], [72, 240], [46, 206], [52, 190], [60, 206], [80, 229], [110, 239]];

const CROWN_BACK = "M85 57L81 23L99 42L106 12L120 37L134 12L141 42L159 23L155 57Z";
const CROWN_FRONT = "M80 62L67 20L94 45L120 3L146 45L173 20L160 62Z";
const CROWN_FACETS = [
    ["M80 62L67 20L94 45L96 62Z", "#fff", 0.3],
    ["M94 45L120 3L120 62L96 62Z", "#fff", 0.22],
    ["M120 3L146 45L144 62L120 62Z", "#000", 0.12],
    ["M146 45L173 20L160 62L144 62Z", "#000", 0.26],
];
const CROWN_BAND = "M77 59C100 65 140 65 163 59L161 78C140 84 100 84 79 78Z";

const STEM = lathe([24, 222], [[20, 232], [13, 238], [12, 250]]);
const FLARE = lathe([13, 268], [[15, 280], [27, 286], [44, 292]], [[46, 298]]);
const STEP = (y, height, top, bottom) => `M${120 - top} ${y}H${120 + top}L${120 + bottom} ${y + height}H${120 - bottom}Z`;

const Side = ({ p, dark = false }) => (
    <>
        <Metal d={poly(BRACE)} fill={p.gold} width={1.2} />
        <path d={poly(BRACE_LIT)} fill={dark ? "#000" : "#fff"} fillOpacity={dark ? 0.18 : 0.38} />
        <Edge d="M52 190L60 206L80 229L110 239" color={dark ? "#5a3a0a" : "#fff"} width={1.2} opacity={0.75} />
        <Metal d={poly(DIAGONAL)} fill={p.silver} line="#24424e" width={1.2} />
        <path d={poly([[45, 71], [86, 84], [72, 98]])} fill="#fff" fillOpacity={dark ? 0.15 : 0.55} />
        <path d={poly([[45, 71], [72, 98], [58, 112]])} fill="#06313f" fillOpacity={dark ? 0.45 : 0.28} />
        <Metal d={poly(POINT)} fill={p.gold} width={1.4} />
        <path d={poly([[0, 146], [34, 131], [51, 104], [51, 146]])} fill="#fff" fillOpacity={dark ? 0.14 : 0.42} />
        <path d={poly([[0, 146], [51, 146], [51, 188], [34, 161]])} fill="#000" fillOpacity={dark ? 0.34 : 0.22} />
        <path d={poly(POINT_INLAY)} fill={p.teal} stroke="#06313f" strokeWidth="0.9" strokeLinejoin="round" />
        <path d={poly(POINT_INLAY_2)} fill={p.stone} stroke="#06313f" strokeWidth="0.9" strokeLinejoin="round" />
        <Edge d="M2 146H50" width={1.3} opacity={0.9} color="#fff0c4" />
    </>
);

export const CompassTop = ({ p }) => (
    <>
        <Side p={p} />
        <g transform="translate(240 0) scale(-1 1)">
            <Side p={p} dark />
        </g>

        <Metal d={STEP(324, 7, 66, 69)} fill={p.gold} />
        <Metal d={STEP(308, 17, 59, 65)} fill={p.stone} line="#021118" />
        <Glint d="M61 308H86L82 325H55Z" opacity={0.16} />
        <Shadow d="M154 308H179L185 325H158Z" opacity={0.4} />
        {[[92, 316.5], [148, 316.5]].map(([x, y]) => (
            <path key={x} d={`M${x} ${y - 5.5}L${x + 4.5} ${y}L${x} ${y + 5.5}L${x - 4.5} ${y}Z`} fill={p.teal} stroke="#e9bd72" strokeWidth="1" />
        ))}
        <path d={poly(starPoints(120, 316.5, 8, 2.8, 4))} fill="#ffe6a8" stroke="#7c4c12" strokeWidth="0.7" strokeLinejoin="round" />
        <Metal d={STEP(298, 11, 51, 59)} fill={p.gold} />
        <Edge d="M70 300H160" width={1.8} />
        <Metal d={FLARE} fill={p.gold} />
        <Edge d="M112 272C110 284 99 290 84 295M120 272V295M128 272C130 284 141 290 156 295" color="#4a3208" opacity={0.55} width={1.3} />

        <Metal d={RING} fill={p.gold} width={1.2} />
        <g transform={`translate(${GLOBE.x} ${GLOBE.y}) rotate(-24)`}>
            <path d={TILT_BACK} fill="#80501a" stroke="#3d2a08" strokeWidth="1" strokeLinejoin="round" />
        </g>
        <circle cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.r} fill={p.globe} stroke="#031b26" strokeWidth="1.2" />
        <path d={MERIDIANS + PARALLELS} fill="none" stroke="#f2cf8c" strokeOpacity="0.55" strokeWidth="1.3" />
        <Glint d="M68 128C74 106 92 91 112 88C94 98 80 112 76 132Z" opacity={0.42} />

        <path d={RING} fill={p.gold} fillRule="evenodd" stroke="#3d2a08" strokeOpacity="0.85" strokeWidth="1.2" />
        <path d={TICKS} stroke="#4a3208" strokeOpacity="0.85" strokeWidth="1.3" strokeLinecap="round" />
        <Edge d="M48 126A75 75 0 0 1 96 75" width={2.6} opacity={0.8} />

        <path d={poly(STAR_SMALL)} fill={p.silver} stroke="#173d4a" strokeWidth="1" strokeLinejoin="round" />
        <Facets facets={facetsOf(STAR_SMALL, [GLOBE.x, GLOBE.y])} />
        <path d={poly(STAR_BIG)} fill={p.gold} stroke="#4a3208" strokeWidth="1.2" strokeLinejoin="round" />
        <Facets facets={facetsOf(STAR_BIG, [GLOBE.x, GLOBE.y])} />
        <Stud x={GLOBE.x} y={GLOBE.y} r={8} fill={p.teal} line="#06313f" />
        <circle cx={GLOBE.x} cy={GLOBE.y} r="9.4" fill="none" stroke="#ffe6a8" strokeWidth="1.8" />

        <g transform={`translate(${GLOBE.x} ${GLOBE.y}) rotate(-24)`}>
            <path d={TILT_FRONT} fill={p.gold} stroke="#3d2a08" strokeWidth="1.1" strokeLinejoin="round" />
            <Edge d="M-62 6A68 18 0 0 0 10 20" width={1.6} opacity={0.75} />
        </g>

        <Metal d={STEM} fill={p.gold} />
        <Metal d={band(259, 18, 10, 4)} fill={p.gold} />
        <Metal d="M103 250H137L144 256L137 262H103L96 256Z" fill={p.teal} line="#06313f" />
        <Glint d="M103 250H122L118 256H96Z" opacity={0.5} />
        <Metal d={band(243, 17, 8, 4)} fill={p.gold} />
        <Metal d={band(219, 30, 9, 5)} fill={p.gold} />
        <Edge d="M94 222H140" width={1.6} />

        <path d={CROWN_BACK} fill="#80501a" stroke="#3d2a08" strokeWidth="1" strokeLinejoin="round" />
        <path d={CROWN_FRONT} fill={p.gold} stroke="#3d2a08" strokeWidth="1.2" strokeLinejoin="round" />
        {CROWN_FACETS.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <path d="M120 28L127 42L120 56L113 42Z" fill={p.teal} stroke="#06313f" strokeWidth="1" strokeLinejoin="round" />
        <path d="M120 28L120 56L113 42Z" fill="#fff" fillOpacity="0.35" />
        <Metal d={CROWN_BAND} fill={p.gold} width={1.2} />
        <Edge d="M80 62C102 67.5 138 67.5 160 62" width={1.6} />
        {[[91, 71.5, 3.2], [104, 73.2, 3.2], [136, 73.2, 3.2], [149, 71.5, 3.2]].map(([x, y, radius]) => (
            <Stud key={x} x={x} y={y} r={radius} fill={p.silver} line="#24424e" />
        ))}
        <path d="M120 67L127 73L120 79L113 73Z" fill={p.teal} stroke="#06313f" strokeWidth="0.9" />
        {[[67, 18, 4.6], [120, 5, 5.4], [173, 18, 4.6]].map(([x, y, radius]) => (
            <Stud key={x} x={x} y={y} r={radius} fill={p.teal} line="#06313f" />
        ))}
    </>
);
