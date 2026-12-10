import { poly } from "./trophyShapes.js";
import { blade, both, cutGem, plate, spike } from "./trophySolids.js";
import { Edge, Glint, Metal } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror, Plate } from "./TrophySolids.jsx";

const HORN = [[108, 252], [40, 244], [2, 180], [12, 104], [16, 66], [34, 40], [70, 6]];
const HORNS = both((curve) => blade(curve, (t) => 4 * (1 - t) + 17 * Math.sin(Math.PI * t ** 0.72), { ridge: 0.12, light: 38, dark: 50 }), HORN);
const HORN_GLOW = both((curve) => blade(curve, (t) => (t > 0.1 && t < 0.86 ? 3.4 * Math.sin((Math.PI * (t - 0.1)) / 0.76) : 0.05), { steps: 26 }), HORN);
const ARMOUR = [
    [[-4, 166], [26, 150], [44, 158], [30, 178], [10, 196]],
    [[0, 124], [22, 106], [40, 112], [32, 132], [2, 150]],
    [[8, 84], [28, 66], [46, 76], [34, 94], [8, 108]],
    [[14, 204], [40, 186], [58, 198], [46, 216], [34, 226]],
];
const ARMOUR_PLATES = ARMOUR.map((points) => both((list) => plate(list, 2.8, 50, 50), points));
const SPURS = [...both((points) => spike(points[0], points[1], 8, { shoulder: 0.2, foot: 0.9 }), [[22, 150], [-8, 108]]), ...both((points) => spike(points[0], points[1], 7, { shoulder: 0.2, foot: 0.9 }), [[38, 206], [0, 200]])];
const FANGS = both((curve) => blade(curve, (t) => 6 * (1 - t) + 7 * Math.sin(Math.PI * t ** 0.8)), [[104, 224], [72, 214], [54, 178], [62, 138]]);

const CROWN_BACK = both((points) => spike(points[0], points[1], 12, { shoulder: 0.5 }), [[104, 132], [96, 34]]);
const CROWN = [
    ...both((points) => spike(points[0], points[1], 12, { shoulder: 0.42, foot: 0.8 }), [[82, 134], [54, 60]]),
    ...both((points) => spike(points[0], points[1], 13, { shoulder: 0.46, foot: 0.8 }), [[100, 134], [82, 30]]),
    spike([120, 134], [120, -6], 18, { shoulder: 0.5, foot: 0.8, ridge: 0.1 }),
];

const COLUMN = [[92, 152], [148, 152], [144, 178], [152, 204], [146, 232], [162, 262], [162, 288], [78, 288], [78, 262], [94, 232], [88, 204], [96, 178]];
const COLUMN_FACES = [
    ["M92 152H104L108 178L102 204L106 232L96 262V288H78V262L94 232L88 204L96 178Z", "#fff", 0.2],
    ["M104 152H120V288H96V262L106 232L102 204L108 178Z", "#fff", 0.06],
    ["M120 152H136L132 178L138 204L134 232L144 262V288H120Z", "#000", 0.22],
    ["M136 152H148L144 178L152 204L146 232L162 262V288H144V262L134 232L138 204L132 178Z", "#000", 0.46],
];
const SLOTS = ["M98 170L101 182L96 198L92 203L98 184Z", "M100 240L88 264V276L93 276V265L103 246Z"];
const HEX = [[120, 176], [142, 189], [142, 215], [120, 228], [98, 215], [98, 189]];
const HEX_PLATE = plate(HEX, 4, 56, 50);
const HEX_GEM = cutGem([[120, 186], [134, 194], [134, 210], [120, 218], [106, 210], [106, 194]], 0.5);

export const SovereignTop = ({ p }) => (
    <>
        {SPURS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.black} line="#020305" ridge="#ff7a3c" ridgeOpacity={0.9} />
        ))}
        {HORNS.map((shape, i) => (
            <g key={shape.d}>
                <Blade shape={shape} fill={i ? p.blackDark : p.black} line="#020305" width={1.6} ridge="#8b93a3" ridgeOpacity={0.5} />
                <path d={i ? shape.two : shape.one} fill="none" stroke="#ff5a24" strokeWidth="1.8" strokeLinejoin="round" />
                <path d={i ? shape.one : shape.two} fill="none" stroke={i ? "#3c4352" : "#aab2c2"} strokeOpacity="0.8" strokeWidth="1.2" strokeLinejoin="round" />
            </g>
        ))}
        {HORN_GLOW.map((shape) => (
            <g key={shape.d}>
                <path d={shape.d} fill={p.fire} stroke="#5c1200" strokeWidth="0.9" strokeLinejoin="round" />
                <path d={shape.ridge} fill="none" stroke="#ffe0c8" strokeOpacity="0.5" strokeWidth="1" />
            </g>
        ))}
        {ARMOUR_PLATES.map((pair) =>
            pair.map((shape, i) => <Plate key={shape.d} shape={shape} fill={i ? p.blackDark : p.steel} face={i ? p.blackDark : p.steel} line="#020305" width={1.3} />),
        )}

        {CROWN_BACK.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.fireDeep} line="#3d0a00" ridgeOpacity={0.35} />
        ))}
        {CROWN.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.fire} line="#4a0e00" width={1.4} ridge="#fff1e6" ridgeOpacity={0.9} />
        ))}
        <Glint d="M112 62L119 12L116 118H108Z" opacity={0.22} />

        {FANGS.map((shape, i) => (
            <Blade key={shape.d} shape={shape} fill={i ? p.blackDark : p.steel} line="#020305" ridgeOpacity={0.5} />
        ))}

        <Metal d={poly(COLUMN)} fill={p.black} line="#020305" width={1.5} />
        {COLUMN_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        {SLOTS.map((d) => (
            <path key={d} d={d} fill={p.fire} stroke="#3d0a00" strokeWidth="1" strokeLinejoin="round" />
        ))}
        <Mirror>
            {SLOTS.map((d) => (
                <path key={d} d={d} fill={p.fire} stroke="#3d0a00" strokeWidth="1" strokeLinejoin="round" />
            ))}
        </Mirror>
        <Edge d="M104 153L108 178L102 204L106 232L96 262V286" color="#c9d0dd" width={1.1} opacity={0.55} />
        <Metal d="M106 244L120 236L134 244L128 288H112Z" fill={p.steelBar} line="#020305" width={1.2} />
        <path d="M120 250L126 262L120 284L114 262Z" fill={p.fire} stroke="#3d0a00" strokeWidth="1" strokeLinejoin="round" />
        <path d="M120 250V284L114 262Z" fill="#fff" fillOpacity="0.35" />

        <Metal d="M64 126H176L184 140L170 154H136L120 162L104 154H70L56 140Z" fill={p.goldBar} width={1.4} />
        <Metal d="M74 133H166L171 140L163 147H134L120 153L106 147H77L69 140Z" fill={p.black} line="#020305" />
        <Edge d="M66 128H150" width={1.6} />
        {[82, 96, 144, 158].map((x) => (
            <path key={x} d={`M${x} 135.6L${x + 4.4} 140L${x} 144.4L${x - 4.4} 140Z`} fill={p.fire} stroke="#ffcf9e" strokeWidth="0.7" />
        ))}
        <Gem shape={cutGem([[120, 130], [130, 140], [120, 154], [110, 140]], 0.45, [120, 141])} fill={p.fire} line="#ffe08a" width={1.5} />

        <Plate shape={HEX_PLATE} fill={p.goldBar} face={p.black} width={1.3} />
        <Gem shape={HEX_GEM} fill={p.fire} line="#3d0a00" width={1.2} table={0.28} />
    </>
);
