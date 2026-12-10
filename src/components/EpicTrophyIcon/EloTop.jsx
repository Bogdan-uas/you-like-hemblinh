import { poly } from "./trophyShapes.js";
import { Edge, Glint, Metal, Shadow } from "./TrophyParts.jsx";

const BLADES = [
    { tip: [9, 127], points: [[9, 127], [42, 146], [76, 150], [86, 178], [56, 176], [28, 160]], spine: [[9, 127], [50, 161], [86, 178]] },
    { tip: [4, 76], points: [[4, 76], [33, 112], [72, 122], [78, 152], [46, 150], [18, 124]], spine: [[4, 76], [40, 133], [78, 152]] },
    { tip: [17, 16], points: [[17, 16], [38, 72], [68, 90], [73, 126], [40, 118], [19, 84]], spine: [[17, 16], [32, 92], [73, 126]] },
];

const SHARD_MAIN = [[120, 2], [136, 48], [134, 112], [106, 112], [104, 48]];
const SHARD_SIDE = [[91, 38], [104, 66], [106, 114], [86, 114], [80, 72]];
const CUP = [[64, 88], [94, 98], [120, 101], [120, 226], [106, 222], [83, 188], [70, 144]];
const CUP_OUTER = [[64, 88], [84, 95], [90, 146], [98, 196], [83, 188], [70, 144]];
const CUP_INNER = [[84, 95], [120, 101], [120, 226], [106, 222], [98, 196], [90, 146]];
const RIM = [[60, 79], [94, 90], [120, 93], [120, 106], [94, 103], [63, 93]];
const CUTS = [
    [[120, 124], [98, 138], [99, 148], [120, 134]],
    [[120, 147], [101, 160], [103, 170], [120, 157]],
    [[120, 170], [106, 180], [108, 189], [120, 180]],
];
const COLLAR = [[120, 219], [100, 219], [94, 226], [100, 234], [120, 234]];
const NECK = [[120, 233], [107, 233], [109, 250], [120, 250]];
const KNOP = [[120, 249], [101, 249], [91, 258], [101, 268], [120, 268]];
const FLARE = [[120, 267], [108, 267], [101, 281], [75, 294], [120, 294]];
const STEP_1 = [[120, 293], [72, 293], [64, 303], [120, 303]];
const STEP_2 = [[120, 303], [64, 303], [52, 322], [120, 322]];
const STEP_3 = [[120, 322], [52, 322], [48, 330], [120, 330]];

const Half = ({ p, dark = false }) => {
    const metal = dark ? p.black : p.steel;
    const line = dark ? "#020305" : "#2c3442";
    const lit = dark ? 0.16 : 0.5;
    const shade = dark ? 0.4 : 0.2;
    return (
        <>
            {BLADES.map(({ tip, points, spine }) => (
                <g key={tip[1]}>
                    <Metal d={poly(points)} fill={metal} line={line} width={1.2} />
                    <path d={poly([spine[0], ...points.slice(1, 4), spine[1]])} fill="#fff" fillOpacity={lit} />
                    <path d={poly([spine[0], spine[1], ...points.slice(3)])} fill="#000" fillOpacity={shade} />
                    <Edge d={`M${points.slice(0, 3).map((point) => point.join(" ")).join("L")}`} color={dark ? "#ff7a2e" : "#fff"} width={dark ? 2.2 : 1.6} opacity={0.95} />
                </g>
            ))}

            {[[STEP_3, p.orangeBar], [STEP_2, metal], [STEP_1, p.steel], [FLARE, metal], [KNOP, p.steel], [NECK, metal]].map(([points, fill]) => (
                <Metal key={points[1].join()} d={poly(points)} fill={fill} line={line} />
            ))}
            <path d="M120 303H64L52 322H80L92 303Z" fill="#fff" fillOpacity={dark ? 0.08 : 0.3} />
            <path d="M120 267H108L101 281L75 294H98L112 280Z" fill="#fff" fillOpacity={dark ? 0.1 : 0.35} />
            <path d="M120 249H101L91 258H120Z" fill="#fff" fillOpacity="0.4" />
            <path d="M120 258H91L101 268H120Z" fill="#000" fillOpacity="0.2" />

            <Metal d={poly(CUP)} fill={metal} line={line} width={1.2} />
            <path d={poly(CUP_OUTER)} fill="#fff" fillOpacity={dark ? 0.16 : 0.4} />
            <path d={poly(CUP_INNER)} fill="#000" fillOpacity={dark ? 0.28 : 0.05} />
            <Edge d="M84 97L90 146L98 196L106 221" color={dark ? "#5c6270" : "#fff"} width={1.4} opacity={0.9} />
            {CUTS.map((points) => (
                <g key={points[0][1]}>
                    <path d={poly(points)} fill={p.orange} stroke={dark ? "#2a0d00" : "#7a2600"} strokeWidth="1.2" strokeLinejoin="round" />
                    <Edge d={`M${points[1].join(" ")}L${points[0].join(" ")}`} color="#ffd9b8" width={1.1} opacity={0.9} />
                </g>
            ))}
            <Metal d={poly(RIM)} fill={dark ? p.black : p.steel} line={line} width={1.2} />
            <Edge d="M61 80.4L94 91.3L120 94.3" color={dark ? "#ff7a2e" : "#fff"} width={2} opacity={0.95} />
            <Metal d={poly(COLLAR)} fill={p.steel} line={line} />
            <path d="M120 219H100L94 226H120Z" fill="#fff" fillOpacity="0.4" />
        </>
    );
};

const Shard = ({ points, p, ridge }) => (
    <>
        <path d={poly(points)} fill={p.crystal} stroke="#6d1f00" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={poly([points[0], ridge, points[points.length - 2], points[points.length - 1]])} fill="#fff" fillOpacity="0.38" />
        <path d={poly([points[0], points[1], points[2], ridge])} fill="#7a1e00" fillOpacity="0.34" />
        <Edge d={`M${points[0].join(" ")}L${ridge.join(" ")}`} color="#fff3e6" width={1.2} opacity={0.9} />
    </>
);

export const EloTop = ({ p }) => (
    <>
        <Shard points={SHARD_SIDE} p={p} ridge={[95, 114]} />
        <g transform="translate(240 0) scale(-1 1)">
            <Shard points={SHARD_SIDE} p={p} ridge={[95, 114]} />
        </g>
        <Shard points={SHARD_MAIN} p={p} ridge={[121, 112]} />
        <Glint d="M112 46L118 18L117 104H109Z" opacity={0.3} />
        <Shadow d="M66 84C90 96 150 96 174 84V100H66Z" opacity={0.35} />

        <Half p={p} />
        <g transform="translate(240 0) scale(-1 1)">
            <Half p={p} dark />
        </g>

        <Edge d="M120 95V224" color="#1a0800" width={3.4} opacity={0.9} />
        <Edge d="M120 95V224" color="#ff8a3d" width={1.6} opacity={1} />
        <path d="M120 250L130 258.5L120 267L110 258.5Z" fill={p.crystal} stroke="#6d1f00" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M120 250V267L110 258.5Z" fill="#fff" fillOpacity="0.4" />
    </>
);
