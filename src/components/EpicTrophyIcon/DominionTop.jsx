import { band } from "./trophyShapes.js";
import { both, cutGem, diamond, flipPath, spike } from "./trophySolids.js";
import { Edge, Glint, Metal, Stud } from "./TrophyParts.jsx";
import { Blade, Gem, Shell } from "./TrophySolids.jsx";

const prong = (base, tip, width) => {
    const at = (t) => [base[0] + (tip[0] - base[0]) * t, base[1] + (tip[1] - base[1]) * t];
    return {
        body: spike(base, tip, width, { shoulder: 0.5, foot: 0.8, ridge: 0 }),
        inlay: spike(at(0.2), at(0.82), width * 0.34, { shoulder: 0.48, foot: 0.5, ridge: 0 }),
    };
};

const BACK_PRONGS = both((points) => spike(points[0], points[1], 10, { shoulder: 0.5 }), [[106, 114], [98, 16]]);
const RUBIES_BACK = [...both((points) => spike(points[0], points[1], 8, { shoulder: 0.5 }), [[78, 114], [50, 46]]), ...both((points) => spike(points[0], points[1], 7, { shoulder: 0.5 }), [[60, 112], [22, 66]])];
const PRONGS = [
    ...both((points) => prong(points[0], points[1], 10), [[56, 116], [-2, 56]]),
    ...both((points) => prong(points[0], points[1], 11), [[68, 118], [28, 22]]),
    ...both((points) => prong(points[0], points[1], 12), [[92, 120], [70, 0]]),
];
const RUBIES = both((points) => spike(points[0], points[1], 7, { shoulder: 0.5 }), [[106, 118], [98, 54]]);
const KING = spike([120, 120], [120, -6], 13, { shoulder: 0.52, foot: 0.85, ridge: 0 });
const KING_INLAY = spike([120, 96], [120, 24], 4.4, { shoulder: 0.5, foot: 0.5, ridge: 0 });

const CORE = "M64 120H176C184 156 164 196 138 222L130 272H110L102 222C76 196 56 156 64 120Z";
const CORE_LIT = "M64 120H100C92 158 104 200 114 272H110L102 222C76 196 56 156 64 120Z";
const CORE_DARK = "M142 120H176C184 156 164 196 138 222L130 272H125L130 222C148 190 152 152 142 120Z";

const CAGE_HALF = [
    "M120 284H108C108 254 92 238 72 222C50 206 36 186 30 166L2 160L24 150C20 140 14 132 0 118C20 120 34 122 44 124L46 112H120V138C116 150 112 158 104 166C110 178 116 188 120 200Z",
    "M56 128C42 152 52 190 82 212C94 190 88 152 56 128Z",
    "M78 126C92 140 98 152 98 160C104 152 110 142 113 126Z",
    "M98 176C104 196 102 210 94 220C106 230 113 242 116 258C119 226 114 198 98 176Z",
];
const CAGE = [...CAGE_HALF, ...CAGE_HALF.map(flipPath)].join("");
const SWEEP = "M34 164C42 188 60 206 80 220C98 234 108 250 111 276";
const PILLAR = spike([120, 286], [120, 140], 11, { shoulder: 0.7, foot: 0.8, ridge: 0 });

const Prong = ({ shape, p }) => (
    <>
        <Blade shape={shape.body} fill={p.gold} line="#3d2503" width={1.3} ridgeOpacity={0.6} />
        <Blade shape={shape.inlay} fill={p.ruby} line="#4a0410" width={0.9} ridgeWidth={0.7} />
    </>
);

export const DominionTop = ({ p }) => (
    <>
        {BACK_PRONGS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.goldDeep} line="#3d2503" ridgeWidth={0} />
        ))}
        {RUBIES_BACK.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.ruby} line="#4a0410" ridgeOpacity={0.6} />
        ))}
        {PRONGS.map((shape) => (
            <Prong key={shape.body.d} shape={shape} p={p} />
        ))}
        {RUBIES.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.ruby} line="#4a0410" ridgeOpacity={0.85} />
        ))}
        <Blade shape={KING} fill={p.gold} line="#3d2503" width={1.4} ridgeOpacity={0.7} />
        <Blade shape={KING_INLAY} fill={p.ruby} line="#4a0410" ridgeOpacity={0.7} ridgeWidth={0.8} />

        <Metal d={CORE} fill={p.core} line="#1c0006" width={1.4} />
        <path d={CORE_LIT} fill="#ffb3b3" fillOpacity="0.28" />
        <path d={CORE_DARK} fill="#120004" fillOpacity="0.46" />
        <Edge d="M100 124C92 158 104 200 114 268M142 124C152 152 148 190 130 222L125 268" color="#ffb0b0" width={1} opacity={0.45} />

        <Shell d={CAGE} clip={p.clip} fill={p.onyx} line="#05070d" />
        <Edge d={SWEEP} color="#dfe6f2" width={1.6} opacity={0.75} />
        <Edge d={flipPath(SWEEP)} color="#dfe6f2" width={1.4} opacity={0.4} />
        <Blade shape={PILLAR} fill={p.gold} line="#3d2503" width={1.3} ridgeOpacity={0.85} />

        <Metal d="M48 102C90 116 150 116 192 102L196 122C152 138 88 138 44 122Z" fill={p.goldBar} width={1.4} />
        <Edge d="M50 106.5C90 120 150 120 188 106.5" width={1.6} />
        <path d="M47 118C90 133 150 133 193 118" fill="none" stroke="#4a3208" strokeOpacity="0.5" strokeWidth="1.2" />
        {[[62, 117.4, 3.6], [80, 121.2, 4.2], [160, 121.2, 4.2], [178, 117.4, 3.6]].map(([x, y, r]) => (
            <Stud key={x} x={x} y={y} r={r} fill={p.ruby} line="#4a0410" />
        ))}
        {[[98, 123], [142, 123]].map(([x, y]) => (
            <Gem key={x} shape={cutGem(diamond(x, y, 5, 6), 0.45)} fill={p.pearl} line="#3d2503" />
        ))}
        <Gem shape={cutGem([[120, 106], [134, 114], [134, 130], [120, 146], [106, 130], [106, 114]], 0.5, [120, 123])} fill={p.ruby} line="#ffe08a" width={2.2} />
        <path d="M120 105L135 113.5V130.4L120 147.4L105 130.4V113.5Z" fill="none" stroke="#3d2503" strokeWidth="0.9" />

        <Metal d={band(262, 20, 10, 4)} fill={p.onyxBar} line="#05070d" />
        <Metal d={band(272, 28, 14, 6)} fill={p.goldBar} />
        <Edge d="M96 275H136" width={1.6} />
        <Gem shape={cutGem(diamond(120, 278.5, 9, 7), 0.45)} fill={p.ruby} line="#ffe08a" width={1.4} />
        <Glint d="M120 208L116 250L119.6 262Z" opacity={0.3} />
    </>
);
