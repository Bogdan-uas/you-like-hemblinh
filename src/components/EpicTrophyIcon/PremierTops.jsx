import { facetsOf, poly, starPoints } from "./trophyShapes.js";
import { blade, both, cutGem, plate, spike, step } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";
import { Blade, Gem, Plate } from "./TrophySolids.jsx";

const half = (y) => 0.374 * y;
const at = (y, side) => [120 + side * half(y), y];
const HOLE = { y: 140, w: 35, h: 54 };
const holeEdge = (y) => HOLE.w * (1 - Math.abs(y - HOLE.y) / HOLE.h);

const TIP = [[120, -2], at(70, 1), at(70, -1)];
const MIDDLE = [at(75, -1), at(75, 1), at(137.5, 1), [120 + holeEdge(137.5), 137.5], [120, HOLE.y - HOLE.h], [120 - holeEdge(137.5), 137.5], at(137.5, -1)];
const BOTTOM = [at(142.5, -1), [120 - holeEdge(142.5), 142.5], [120, HOLE.y + HOLE.h], [120 + holeEdge(142.5), 142.5], at(142.5, 1), at(260, 1), at(260, -1)];
const PIECES = [TIP, MIDDLE, BOTTOM].map((points) => plate(points, 5.6, 64, 46));
const BACKING = poly([[120, -4], [222, 262], [18, 262]]);
const SETTING = poly([[120, HOLE.y - HOLE.h - 1], [120 + HOLE.w + 1, HOLE.y], [120, HOLE.y + HOLE.h + 1], [120 - HOLE.w - 1, HOLE.y]]);
const HEART = cutGem([[120, 92], [143, 118], [151, 140], [120, 188], [89, 140], [97, 118]], 0.52, [120, 134]);
const HEART_LINES = "M97 118L108 128M143 118L132 128M120 92L114 124M120 92L126 124M120 188L112 144M120 188L128 144";

const Monument = ({ p, line, children, decor }) => (
    <>
        {children}
        <path d={BACKING} fill={p.dark} stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
        <defs>
            <clipPath id={p.clip}>
                {PIECES.map((piece) => (
                    <path key={piece.inner} d={piece.inner} />
                ))}
            </clipPath>
        </defs>
        {PIECES.map((piece) => (
            <Plate key={piece.d} shape={piece} fill={p.metal} face={p.face} line={line} width={1.3} />
        ))}
        <g clipPath={`url(#${p.clip})`}>
            {decor}
            <path d="M120 0H230V264H120Z" fill="#000" fillOpacity="0.14" />
            <path d="M120 0L20 262H58L120 70Z" fill="#fff" fillOpacity="0.14" />
        </g>
        <path d={SETTING} fill="#04060f" stroke={line} strokeWidth="1.2" strokeLinejoin="round" />
        <path d={SETTING} fill="none" stroke={p.metal} strokeWidth="2.6" strokeLinejoin="round" />
    </>
);

const Pedestal = ({ p, line, children }) => (
    <>
        <Metal d="M14 260H226L214 272H26Z" fill={p.chrome} line={line} width={1.2} />
        <Edge d="M18 262H160" width={1.7} />
        <Metal d="M56 272H184L170 288H70Z" fill={p.dark} line={line} />
        <Metal d="M64 287H176L180 294H60Z" fill={p.chrome} line={line} />
        <Metal d={step(294, 30, 62, 71)} fill={p.dark} line={line} width={1.2} />
        <Glint d="M58 294H86L80 324H49Z" opacity={0.15} />
        <Shadow d="M156 294H182L191 324H164Z" opacity={0.34} />
        <Metal d={step(324, 10, 74, 79)} fill={p.chrome} line={line} width={1.2} />
        <Edge d="M50 326.4H150" width={1.7} />
        {children}
    </>
);

const Prongs = ({ p, line }) => (
    <>
        {[[120, 88, 0], [120, 192, 180]].map(([x, y, angle]) => (
            <path key={angle} d="M-8 -6L8 -6L3 9L0 12L-3 9Z" transform={`translate(${x} ${y}) rotate(${angle})`} fill={p.chrome} stroke={line} strokeWidth="1" strokeLinejoin="round" />
        ))}
        {[[86, 140, -90], [154, 140, 90]].map(([x, y, angle]) => (
            <path key={angle} d="M-6 -6L6 -6L2.4 7L0 10L-2.4 7Z" transform={`translate(${x} ${y}) rotate(${angle})`} fill={p.chrome} stroke={line} strokeWidth="1" strokeLinejoin="round" />
        ))}
    </>
);

const SEASON_WINGS = [
    ...both((points) => spike(points[0], points[1], 15, { shoulder: 0.45, foot: 0.8, ridge: 0.2 }), [[88, 226], [20, 42]]),
    ...both((points) => spike(points[0], points[1], 15, { shoulder: 0.45, foot: 0.8, ridge: 0.2 }), [[76, 240], [4, 102]]),
    ...both((points) => spike(points[0], points[1], 15, { shoulder: 0.45, foot: 0.8, ridge: 0.2 }), [[66, 252], [0, 166]]),
];
const SEASON_INLAYS = [
    ...both((points) => spike(points[0], points[1], 2.6, { shoulder: 0.5, foot: 0.6 }), [[58, 144], [29, 66]]),
    ...both((points) => spike(points[0], points[1], 2.6, { shoulder: 0.5, foot: 0.6 }), [[45, 180], [15, 123]]),
    ...both((points) => spike(points[0], points[1], 2.6, { shoulder: 0.5, foot: 0.6 }), [[38, 214], [11, 180]]),
];
const RIBS = Array.from({ length: 30 }, (_, i) => `M${-70 + i * 12} 264L${34 + i * 12} -6`).join("");

export const SeasonTop = ({ p }) => {
    const line = "#161d2b";
    return (
        <>
            <Monument
                p={p}
                line={line}
                decor={
                    <>
                        <path d={RIBS} stroke="#39445a" strokeOpacity="0.5" strokeWidth="3.2" />
                        <path d={RIBS} stroke="#fff" strokeOpacity="0.75" strokeWidth="1.4" transform="translate(-2.4 0)" />
                    </>
                }
            >
                {SEASON_WINGS.map((shape) => (
                    <Blade key={shape.d} shape={shape} fill={p.metal} line={line} width={1.3} ridgeOpacity={0.85} />
                ))}
                {SEASON_INLAYS.map((shape) => (
                    <Blade key={shape.d} shape={shape} fill={p.gem} line="#06303a" width={0.9} ridgeWidth={0} />
                ))}
            </Monument>
            <Gem shape={HEART} fill={p.gem} line="#03323c" width={1.4} table={0.3} />
            <Edge d={HEART_LINES} width={0.8} opacity={0.55} />
            <Prongs p={p} line={line} />
            <Gem shape={cutGem([[120, 26], [127, 44], [120, 58], [113, 44]], 0.45)} fill={p.gem} line="#03323c" />
            {both((points) => cutGem(points, 0.45), [[54, 236], [66, 226], [78, 236], [66, 248]]).map((shape) => (
                <Gem key={shape.d} shape={shape} fill={p.gem} line="#03323c" />
            ))}
            <Pedestal p={p} line={line}>
                <Metal d="M84 301H156L160 309L156 317H84L80 309Z" fill={p.chrome} line={line} />
                {[96, 108, 120, 132, 144].map((x) => (
                    <path key={x} d={`M${x - 4} 313L${x + 1} 304H${x + 5}L${x} 313Z`} fill={x === 120 ? p.gem : "#2b3548"} />
                ))}
            </Pedestal>
        </>
    );
};

const LAUREL = [[104, 276], [34, 262], [-6, 196], [8, 120], [12, 96], [22, 76], [36, 58]];
const laurelLeaves = (curve) => {
    const point = (t) => {
        const s = Math.min(1, Math.floor(t * 2));
        const u = t * 2 - s;
        const [a, b, c, d] = curve.slice(s * 3, s * 3 + 4);
        const m = 1 - u;
        const mix = (k) => m * m * m * a[k] + 3 * m * m * u * b[k] + 3 * m * u * u * c[k] + u * u * u * d[k];
        return [mix(0), mix(1)];
    };
    return Array.from({ length: 8 }, (_, i) => {
        const t = 0.16 + i * 0.105;
        const [x, y] = point(t);
        const [nx, ny] = point(Math.min(0.999, t + 0.03));
        const angle = Math.atan2(ny - y, nx - x);
        const size = 30 - i * 1.3;
        return [0.62, -0.62].map((swing) => {
            const tip = [x + Math.cos(angle + swing) * size, y + Math.sin(angle + swing) * size];
            const bend = [x + Math.cos(angle + swing * 1.5) * size * 0.5, y + Math.sin(angle + swing * 1.5) * size * 0.5];
            return blade([[x, y], bend, [(bend[0] + tip[0]) / 2, (bend[1] + tip[1]) / 2], tip], (u) => 6.6 * Math.sin(Math.PI * u ** 0.8), { steps: 8 });
        });
    }).flat();
};
const LEAVES = both(laurelLeaves, LAUREL).flat();
const CROWN_LEAVES = both((curve) => blade(curve, (u) => 6.4 * Math.sin(Math.PI * u ** 0.8), { steps: 8 }), [[36, 60], [40, 50], [46, 40], [56, 30]]);
const BRANCHES = both((curve) => blade(curve, [[0, 3.6], [1, 1.2]]), LAUREL);
const CHEVRONS = Array.from({ length: 14 }, (_, i) => `M20 ${i * 20 + 247}L120 ${i * 20 - 20}L220 ${i * 20 + 247}`).join("");
const WORLD = { x: 120, y: 140, r: 31 };
const LANDS = "M99 126C104 118 112 114 117 117C119 122 113 125 115 130C110 133 106 138 101 135C98 133 97 130 99 126ZM122 136C128 132 138 134 142 140C140 148 135 152 132 160C127 161 126 154 124 149C120 146 119 140 122 136ZM128 116C133 114 139 118 142 123C138 127 132 125 129 121ZM103 148C107 147 110 152 109 157C105 158 101 154 103 148Z";
const STAR = starPoints(120, 309, 12, 5, 5);

export const WorldTop = ({ p }) => {
    const line = "#3d2503";
    return (
        <>
            <Monument
                p={p}
                line={line}
                decor={
                    <>
                        <path d={CHEVRONS} fill="none" stroke="#6b4206" strokeOpacity="0.5" strokeWidth="2.2" />
                        <path d={CHEVRONS} fill="none" stroke="#fff6cc" strokeOpacity="0.8" strokeWidth="1.1" transform="translate(0 -2)" />
                    </>
                }
            >
                {BRANCHES.map((shape) => (
                    <Blade key={shape.d} shape={shape} fill={p.leaf} line={line} ridgeWidth={0} />
                ))}
                {[...LEAVES, ...CROWN_LEAVES].map((shape) => (
                    <Blade key={shape.d} shape={shape} fill={p.leaf} line={line} width={1} ridgeWidth={0.8} />
                ))}
            </Monument>
            <circle cx={WORLD.x} cy={WORLD.y} r={WORLD.r + 3.4} fill={p.metal} stroke={line} strokeWidth="1.2" />
            <circle cx={WORLD.x} cy={WORLD.y} r={WORLD.r} fill={p.globe} stroke="#04122e" strokeWidth="1.2" />
            <path d={LANDS} fill={p.leaf} stroke={line} strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M89.6 134A32 8 0 0 0 150.4 134M91 150A30 7 0 0 0 149 150M120 109V171M120 109A17 31 0 0 0 120 171A17 31 0 0 0 120 109" fill="none" stroke="#d8f4ff" strokeOpacity="0.35" strokeWidth="1" />
            <Glint d="M95 130C98 119 107 112 118 111C108 117 101 124 99 135Z" opacity={0.55} />
            <Prongs p={p} line={line} />
            <Gem shape={cutGem([[120, 26], [127, 44], [120, 58], [113, 44]], 0.45)} fill={p.gem} line="#04204c" />
            <Pedestal p={p} line={line}>
                <path d={poly(STAR)} fill={p.leaf} stroke={line} strokeWidth="1" strokeLinejoin="round" />
                <Facets facets={facetsOf(STAR, [120, 309])} />
                {[[94, 309, 4.4], [146, 309, 4.4], [78, 309, 3.4], [162, 309, 3.4]].map(([x, y, r]) => (
                    <Stud key={x} x={x} y={y} r={r} fill={p.leaf} />
                ))}
            </Pedestal>
        </>
    );
};

const SCYTHES = [
    ...both((curve) => blade(curve, (t) => 2 * (1 - t) + 14 * Math.sin(Math.PI * t ** 0.7), { ridge: 0.2 }), [[84, 252], [30, 214], [14, 130], [50, 40]]),
    ...both((curve) => blade(curve, (t) => 2 * (1 - t) + 12 * Math.sin(Math.PI * t ** 0.7), { ridge: 0.2 }), [[70, 258], [16, 240], [-4, 186], [10, 118]]),
];
const ETCHED = [[72, 222, 13], [104, 238, 10], [138, 228, 14], [170, 238, 11], [90, 198, 8], [154, 199, 9], [52, 248, 8], [192, 250, 8], [121, 253, 8], [80, 168, 8], [160, 166, 8], [98, 106, 8], [143, 104, 7], [112, 60, 6], [124, 36, 5]];

export const BountyTop = ({ p }) => {
    const line = "#120a38";
    return (
        <>
            <Monument
                p={p}
                line={line}
                decor={ETCHED.map(([x, y, r]) => (
                    <g key={`${x}-${y}`} fill="none" stroke="#dfe6ff" strokeOpacity="0.62" strokeLinejoin="round">
                        <path d={poly([[x - r * 0.55, y - r * 0.7], [x + r * 0.55, y - r * 0.7], [x + r, y - r * 0.1], [x, y + r], [x - r, y - r * 0.1]])} fill="#dfe6ff" fillOpacity="0.12" strokeWidth="1.4" />
                        <path d={`M${x - r} ${y - r * 0.1}H${x + r}M${x - r * 0.55} ${y - r * 0.7}L${x - r * 0.32} ${y - r * 0.1}L${x} ${y + r}L${x + r * 0.32} ${y - r * 0.1}L${x + r * 0.55} ${y - r * 0.7}`} strokeWidth="0.8" />
                    </g>
                ))}
            >
                {SCYTHES.map((shape) => (
                    <Blade key={shape.d} shape={shape} fill={p.metal} line={line} width={1.3} ridgeOpacity={0.85} />
                ))}
            </Monument>
            <Gem shape={HEART} fill={p.gem} line="#023a1f" width={1.4} table={0.3} />
            <Edge d={HEART_LINES} width={0.8} opacity={0.55} />
            <Prongs p={{ chrome: p.coin }} line="#4a2c06" />
            <Gem shape={cutGem([[120, 26], [127, 44], [120, 58], [113, 44]], 0.45)} fill={p.gem} line="#023a1f" />
            <Pedestal p={p} line={line}>
                {[[88, 5], [152, 5], [74, 3.6], [166, 3.6]].map(([x, size]) => (
                    <Gem key={x} shape={cutGem([[x, 309 - size], [x + size, 309], [x, 309 + size], [x - size, 309]], 0.45)} fill={p.gem} line="#e9d48a" />
                ))}
                <Gem shape={cutGem([[110, 301], [130, 301], [136, 307], [120, 320], [104, 307]], 0.5, [120, 308])} fill={p.gem} line="#e9d48a" width={1.3} />
            </Pedestal>
        </>
    );
};
