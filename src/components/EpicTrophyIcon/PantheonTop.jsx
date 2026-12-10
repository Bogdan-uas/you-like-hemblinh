import { band, poly, starPoints } from "./trophyShapes.js";
import { cutGem, diamond, plate, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Gem, Plate } from "./TrophySolids.jsx";

const SPECTRUM = ["#ff5c8a", "#ffa94d", "#ffe066", "#5ee39a", "#4cc9ff", "#5b7bff", "#a77bff", "#ff7ae0"];

const LINE = "#5d5240";

const PEDIMENT = plate([[10, 128], [120, 72], [230, 128]], 7, 62, 50);
const STAR = poly(starPoints(120, 109, 11, 4.6, 8));
const FINIAL = cutGem([[120, 4], [133, 25], [120, 48], [107, 25]], 0.42, [120, 24]);
const CRYSTAL = cutGem([[120, 162], [141, 188], [137, 252], [120, 276], [103, 252], [99, 188]], 0.44, [120, 214]);
const FRIEZE_GEMS = SPECTRUM.map((color, i) => ({ color, shape: cutGem(diamond(36 + i * 24, 139.5, 6, 6.5), 0.4) }));

const COLUMNS = [40, 78, 162, 200];

const block = (x, y, height, top, bottom) => `M${x - top} ${y}H${x + top}L${x + bottom} ${y + height}H${x - bottom}Z`;

const Column = ({ x, p }) => (
    <>
        <path d={`M${x - 10} 162H${x + 10}V279H${x - 10}Z`} fill={p.column} stroke={LINE} strokeWidth="1" />
        <path d={`M${x - 5} 165V276M${x} 165V276M${x + 5} 165V276`} stroke="#8d8270" strokeOpacity="0.45" strokeWidth="1" />
        <path d={`M${x - 7} 165V276`} stroke="#fff" strokeOpacity="0.75" strokeWidth="1.2" />
        <Metal d={block(x, 154, 8, 14, 11)} fill={p.gold} line="#5f3c06" />
        <Metal d={block(x, 149, 5, 16, 16)} fill={p.goldLit} line="#5f3c06" width={0.8} />
        <Metal d={block(x, 279, 7, 11, 14)} fill={p.gold} line="#5f3c06" />
    </>
);

export const PantheonTop = ({ p }) => (
    <>
        <path d="M38 128A82 82 0 0 1 202 128Z" fill={p.dome} stroke={LINE} strokeWidth="1.4" />
        <Shadow d="M120 46A82 82 0 0 1 202 128H120Z" opacity={0.14} />
        <Edge d="M120 47C100 54 86 86 84 126M120 47C140 54 154 86 156 126M120 47C110 58 104 90 103 126M120 47C130 58 136 90 137 126" color="#c99a2e" width={1.2} opacity={0.8} />
        <Glint d="M66 92C74 70 92 56 110 52C94 62 80 76 74 96Z" opacity={0.7} />
        <Metal d={band(44, 11, 6, 1.5)} fill={p.gold} line="#5f3c06" />
        <Gem shape={FINIAL} fill={p.prism} line="#5b47b8" width={1.1} table={0.4} />

        <Plate shape={PEDIMENT} fill={p.marble} face={p.marbleDark} line={LINE} width={1.4} />
        <path d={STAR} fill={p.goldLit} stroke="#5f3c06" strokeWidth="0.9" strokeLinejoin="round" />

        <Metal d={band(128, 102, 22, 2)} fill={p.gold} line="#5f3c06" width={1.2} />
        <Edge d="M20 131H220" color="#fff6c8" width={1} opacity={0.7} />
        {FRIEZE_GEMS.map(({ color, shape }) => (
            <Gem key={color} shape={shape} fill={color} line="#3d2a08" width={0.9} table={0.38} />
        ))}
        <Metal d={band(150, 96, 8, 1.5)} fill={p.marbleDark} line={LINE} />

        <Gem shape={CRYSTAL} fill={p.prism} line="#5b47b8" width={1.3} table={0.32} />
        <Edge d="M120 162L120 276M99 188L141 188" color="#ffffff" width={0.7} opacity={0.5} />

        {COLUMNS.map((x) => (
            <Column key={x} x={x} p={p} />
        ))}

        <Metal d={step(286, 10, 108, 108)} fill={p.marble} line={LINE} width={1.1} />
        <Metal d={step(296, 11, 116, 116)} fill={p.marble} line={LINE} width={1.1} />
        <Metal d={step(307, 13, 124, 124)} fill={p.marbleDark} line={LINE} width={1.2} />
        <Edge d="M13 287H227M5 297H235M-3 308H243" color="#d8b24a" width={1.3} opacity={0.95} />
        <Shadow d="M-4 316H244V320H-4Z" opacity={0.2} />
    </>
);
