import { poly } from "./trophyShapes.js";
import { cutGem, inset, plate, spike } from "./trophySolids.js";
import { Edge, Facets, Metal } from "./TrophyParts.jsx";
import { Blade, Gem, Plate } from "./TrophySolids.jsx";

const PIECES = [
    { points: [[132, -6], [181, 138], [112, 44]], heart: [140, 58] },
    { points: [[101, 52], [168, 144], [66, 144]], heart: [112, 116] },
    { points: [[62, 157], [178, 157], [222, 276], [18, 276]], heart: [120, 176] },
].map(({ points, heart }) => ({ shape: plate(points, 7.5, 70, 50), rim: poly(inset(points, 7.5)), glass: cutGem(inset(points, 9.6), 0.56, heart) }));

const HOLE = [[120, 186], [158, 258], [82, 258]];
const HOLE_PLATE = plate(HOLE, 6, 46, 70);
const HEART = cutGem([[120, 206], [134, 234], [142, 251], [98, 251], [106, 234]], 0.5, [120, 236]);

const FINS = [
    spike([52, 262], [2, 96], 14, { shoulder: 0.5, foot: 0.8, ridge: 0.2 }),
    spike([38, 270], [-6, 178], 12, { shoulder: 0.5, foot: 0.8, ridge: 0.2 }),
    spike([188, 262], [226, 128], 14, { shoulder: 0.5, foot: 0.8, ridge: 0.2 }),
    spike([202, 270], [246, 200], 12, { shoulder: 0.5, foot: 0.8, ridge: 0.2 }),
];
const FIN_GLOWS = [spike([34, 202], [12, 128], 3, { shoulder: 0.5 }), spike([22, 236], [2, 196], 2.6, { shoulder: 0.5 }), spike([203, 208], [219, 152], 3, { shoulder: 0.5 }), spike([219, 242], [237, 214], 2.6, { shoulder: 0.5 })];

const BRIDGES = [
    [[126, 76], [142, 98], [156, 88], [140, 66]],
    [[82, 138], [102, 138], [102, 164], [82, 164]],
    [[138, 138], [158, 138], [158, 164], [138, 164]],
].map((points) => plate(points, 2.6, 60, 50));


export const ApexTop = ({ p }) => (
    <>
        {FINS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.steel} line="#0b0d1c" width={1.3} ridgeOpacity={0.75} />
        ))}
        {FIN_GLOWS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.cyan} line="#04344a" width={0.9} ridgeWidth={0} />
        ))}

        <Metal d="M88 274H152L156 288H84Z" fill={p.steelBar} line="#0b0d1c" />
        {BRIDGES.map((shape) => (
            <Plate key={shape.d} shape={shape} fill={p.steel} face={p.steel} line="#0b0d1c" />
        ))}

        {PIECES.map(({ shape, rim, glass }) => (
            <g key={shape.d}>
                <path d={shape.d} fill="#05060f" fillOpacity="0.5" transform="translate(2.4 2.8)" />
                <Plate shape={shape} fill={p.chrome} line="#141827" width={1.5} />
                <path d={rim} fill="#080818" />
                <path d={glass.d} fill={p.violet} stroke="#c9b8ff" strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
                <path d={glass.d} fill={p.etch2} fillOpacity="0.75" />
                <Facets facets={glass.faces} />
                <path d={glass.table} fill="#b9a4ff" fillOpacity="0.16" stroke="#e6dcff" strokeOpacity="0.6" strokeWidth="0.9" strokeLinejoin="round" />
            </g>
        ))}

        <Plate shape={HOLE_PLATE} fill={p.chrome} line="#141827" width={1.4} />
        <path d={HOLE_PLATE.inner} fill="#060713" stroke="#141827" strokeWidth="1" strokeLinejoin="round" />
        <Gem shape={HEART} fill={p.cyan} line="#04344a" width={1.2} table={0.34} />
        <Edge d="M120 206L112 238M120 206L128 238M106 234L112 238L109 250M134 234L128 238L131 250" width={0.8} opacity={0.6} />
    </>
);
