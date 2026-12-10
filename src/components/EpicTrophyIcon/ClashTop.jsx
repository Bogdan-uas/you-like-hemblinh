import { band, facetsOf, poly, starPoints } from "./trophyShapes.js";
import { cutGem, diamond, plate, step } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";
import { Gem, Plate } from "./TrophySolids.jsx";

const ARM = [[92, 246], [10, 188], [42, 170], [2, 100], [38, 86], [114, 22], [68, 98], [36, 108], [74, 174], [44, 190], [104, 226]];
const LEFT = plate(ARM, 4.2, 66, 46);
const RIGHT = plate(ARM.map(([x, y]) => [240 - x, y]), 4.2, 66, 50);

const PEAK_SIDES = [
    ["M66 192L88 116L112 192Z", 0],
    ["M128 192L154 108L174 192Z", 1],
];
const SNOW_SIDES = ["M88 116L79 147L86 143L90 151L95 140L99 150Z", "M154 108L145 138L151 134L155 143L159 133L164 146Z"];
const PEAK = "M72 192L96 138L104 120L120 60L137 122L146 140L168 192Z";
const PEAK_FACES = [
    ["M120 60L104 120L96 138L72 192H98L110 146Z", "#fff", 0.4],
    ["M120 60L110 146L98 192H122L126 150Z", "#fff", 0.12],
    ["M120 60L126 150L122 192H146L138 148Z", "#000", 0.2],
    ["M120 60L138 148L146 192H168L146 140L137 122Z", "#000", 0.42],
];
const SNOW = "M120 60L104 120L101 127L109 121L113 133L119 118L124 136L130 121L135 130L139 127L137 122Z";
const CRAGS = "M110 146L104 162L108 172L100 190M126 150L131 166L126 178L131 190M96 148L90 160L92 172";

const BODY = [[56, 204], [184, 204], [166, 226], [138, 254], [102, 254], [74, 226]];
const BODY_FACES = [
    ["M56 204H86L92 230L102 254L74 226Z", "#fff", 0.42],
    ["M86 204H120V254H102L92 230Z", "#fff", 0.14],
    ["M120 204H154L148 230L138 254H120Z", "#000", 0.14],
    ["M154 204H184L166 226L138 254L148 230Z", "#000", 0.42],
];
const BURST = [[120, -4], [125, 15], [139, 4], [136, 18], [162, 13], [141, 27], [156, 37], [137, 37], [139, 52], [128, 42], [120, 64]];
const BURST_LEFT = [...BURST].reverse().map(([x, y]) => [240 - x, y]);
const BURST_CORE = starPoints(120, 28, 15, 6, 6, Math.PI / 6);

export const ClashTop = ({ p }) => (
    <>
        <Plate shape={LEFT} fill={p.blue} face={p.blueFace} line="#061a52" width={1.6} />
        <Edge d="M8 187L40 169.4M4 101L38 87.4L104 30" color="#eaf8ff" width={1.6} />
        <Plate shape={RIGHT} fill={p.amber} face={p.amberFace} line="#5a3200" width={1.6} />
        <Edge d="M236 101L202 87.4L136 30" color="#fff6d0" width={1.5} opacity={0.8} />

        {PEAK_SIDES.map(([d, right]) => (
            <Metal key={d} d={d} fill={right ? p.steelDark : p.steel} line="#1a2230" width={1.2} />
        ))}
        <path d="M88 116L94 160L90 192H112Z" fill="#000" fillOpacity="0.28" />
        <path d="M154 108L150 160L156 192H174Z" fill="#000" fillOpacity="0.36" />
        {SNOW_SIDES.map((d) => (
            <path key={d} d={d} fill={p.snow} stroke="#6f8196" strokeWidth="0.8" strokeLinejoin="round" />
        ))}
        <Metal d={PEAK} fill={p.steel} line="#1a2230" width={1.4} />
        {PEAK_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <Edge d={CRAGS} color="#1a2230" width={1.1} opacity={0.5} />
        <path d={SNOW} fill={p.snow} stroke="#5f7288" strokeWidth="1" strokeLinejoin="round" />
        <path d="M120 60L137 122L139 127L135 130L130 121L124 136L121 124Z" fill="#4f7fae" fillOpacity="0.34" />
        <Edge d="M120 62L104.6 119" width={1.8} />

        <Metal d={poly(BODY)} fill={p.steel} line="#1a2230" width={1.4} />
        {BODY_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <Edge d="M86 206L92 230L102 253M120 206V253" width={1} opacity={0.5} />

        <Metal d="M108 264H132L129 286H111Z" fill={p.goldBar} />
        <Metal d={band(252, 23, 12, 5)} fill={p.goldBar} />
        <Edge d="M101 255H136" width={1.6} />

        <Metal d="M46 186H194L199 197L194 208H46L41 197Z" fill={p.navyBar} line="#030a1c" width={1.4} />
        <Metal d="M46 184H194L196 190H44Z" fill={p.goldBar} />
        <Metal d="M44 204H196L192 210H48Z" fill={p.goldBar} />
        <Edge d="M48 186H150" width={1.4} />
        {[62, 82, 158, 178].map((x) => (
            <Stud key={x} x={x} y={197} r={3.6} fill={p.goldBar} />
        ))}
        <Gem shape={cutGem([[120, 180], [140, 197], [120, 224], [100, 197]], 0.5, [120, 198])} fill={p.blue} line="#f3c752" width={2} />

        <path d={poly(BURST_LEFT)} fill={p.blue} stroke="#061a52" strokeWidth="1.4" strokeLinejoin="round" />
        <Facets facets={facetsOf(BURST_LEFT, [120, 28]).slice(0, -1)} />
        <path d={poly(BURST)} fill={p.amber} stroke="#5a3200" strokeWidth="1.4" strokeLinejoin="round" />
        <Facets facets={facetsOf(BURST, [120, 28]).slice(0, -1)} />
        <path d={poly(BURST_CORE)} fill={p.spark} stroke="#fff" strokeWidth="0.8" strokeLinejoin="round" />
        <circle cx="120" cy="28" r="4.5" fill="#fff" />

        <Metal d="M98 284H142L152 298H88Z" fill={p.steelBar} line="#1a2230" />
        <Glint d="M98 284H116L108 298H88Z" opacity={0.4} />
        <Metal d={step(297, 7, 48, 54)} fill={p.goldBar} />
        <Metal d={step(304, 20, 56, 66)} fill={p.navyBar} line="#030a1c" width={1.2} />
        <Glint d="M64 304H90L84 324H54Z" opacity={0.14} />
        <Shadow d="M152 304H176L186 324H160Z" opacity={0.34} />
        <Gem shape={cutGem(diamond(120, 314, 12, 7), 0.5)} fill={p.blue} line="#f3c752" width={1.4} />
        <Edge d="M72 314H98M142 314H168" color="#f3c752" width={1.8} opacity={0.9} />
        <Metal d={step(324, 8, 70, 74)} fill={p.goldBar} />
    </>
);
