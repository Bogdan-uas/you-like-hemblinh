import { band, facetsOf, poly, polar, starPoints } from "./trophyShapes.js";
import { both, cutGem, diamond, plate, spike } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror, Plate } from "./TrophySolids.jsx";

const TOWER = [[-4, 40], [12, 40], [12, 52], [22, 52], [22, 40], [40, 40], [40, 52], [50, 52], [50, 40], [58, 40], [58, 132], [72, 182], [96, 228], [88, 246], [56, 230], [26, 196], [6, 150], [-4, 108]];
const TOWERS = both((points) => plate(points, 3.6, 54, 50), TOWER);
const TOWER_PLATES = [
    [[6, 70], [46, 70], [46, 92], [26, 102], [6, 92]],
    [[8, 108], [48, 112], [54, 134], [36, 146], [16, 138]],
    [[24, 154], [58, 152], [70, 178], [54, 192], [36, 182]],
];
const ARMOUR = TOWER_PLATES.map((points) => both((list) => plate(list, 3, 56, 50), points));
const SLITS = [[26, 76, 4, 11], [32, 118, 4, 10], [48, 162, 4, 9]];
const BLADES = [
    ...both((points) => spike(points[0], points[1], 9, { shoulder: 0.2, foot: 0.8 }), [[14, 148], [-14, 170]]),
    ...both((points) => spike(points[0], points[1], 8, { shoulder: 0.2, foot: 0.8 }), [[34, 198], [12, 224]]),
];

const MERLON = (x, w, h) => [[x - w / 2, 48], [x - w / 2, 48 - h], [x + w / 2, 48 - h], [x + w / 2, 48]];
const MERLONS = [
    [57, 22, 22],
    [87, 24, 26],
    [120, 30, 38],
    [153, 24, 26],
    [183, 22, 22],
].map(([x, w, h]) => ({ x, w, h, shape: plate(MERLON(x, w, h), 2.6, 54, 50) }));

const KEEP = [[54, 58], [186, 58], [180, 130], [162, 186], [138, 232], [102, 232], [78, 186], [60, 130]];
const KEEP_FACES = [
    ["M54 58H84L88 132L98 190L102 232L78 186L60 130Z", "#fff", 0.26],
    ["M84 58H120V232H102L98 190L88 132Z", "#fff", 0.08],
    ["M120 58H156L152 132L142 190L138 232H120Z", "#000", 0.18],
    ["M156 58H186L180 130L162 186L138 232L142 190L152 132Z", "#000", 0.46],
];
const BARS = [62, 71, 80, 160, 169, 178];
const CHEVRONS = [
    plate([[84, 168], [120, 190], [156, 168], [152, 184], [120, 206], [88, 184]], 2.8, 58, 48),
    plate([[92, 194], [120, 212], [148, 194], [143, 210], [120, 226], [97, 210]], 2.8, 58, 48),
];

const hex = (r) => Array.from({ length: 6 }, (_, i) => polar(120, 116, r, i * 60 - 90));
const BADGE = plate(hex(47), 6.4, 66, 50);
const BADGE_IN = plate(hex(38), 2.6, 46, 60);
const STAR = starPoints(120, 118, 27, 11, 5);

export const BastionTop = ({ p }) => {
    const line = "#05070c";
    const slits = SLITS.map(([x, y, w, h]) => (
        <path key={y} d={poly([[x - w / 2, y + 2], [x, y - 2], [x + w / 2, y + 2], [x + w / 2, y + h], [x, y + h + 4], [x - w / 2, y + h]])} fill={p.red} stroke="#2a0208" strokeWidth="1" strokeLinejoin="round" />
    ));
    return (
        <>
            {BLADES.map((shape) => (
                <Blade key={shape.d} shape={shape} fill={p.gold} line="#3d2503" ridgeOpacity={0.7} />
            ))}
            {TOWERS.map((shape, i) => (
                <g key={shape.d}>
                    <path d={shape.d} fill="none" stroke="#f5c32c" strokeWidth="4.6" strokeLinejoin="round" />
                    <Plate shape={shape} fill={i ? p.steelDark : p.steel} face={i ? p.steelDark : p.steel} line={line} width={1.2} />
                </g>
            ))}
            {ARMOUR.map((pair) =>
                pair.map((shape, i) => (
                    <g key={shape.d}>
                        <path d={shape.d} fill="#000" fillOpacity="0.4" transform="translate(0 2.4)" />
                        <Plate shape={shape} fill={i ? p.plateDark : p.plate} face={i ? p.plateDark : p.plate} line={line} />
                    </g>
                )),
            )}
            {slits}
            <Mirror>{slits}</Mirror>
            <Edge d="M0 64H56" color="#f5c32c" width={2.4} opacity={1} />
            <Mirror>
                <Edge d="M0 64H56" color="#c98f1c" width={2.4} opacity={1} />
            </Mirror>

            <Metal d="M50 36H190V48H50Z" fill={p.steelDark} line={line} />
            {MERLONS.map(({ x, w, h, shape }) => (
                <g key={x}>
                    <Plate shape={shape} fill={x > 120 ? p.steelDark : p.steel} face={x > 120 ? p.plateDark : p.plate} line={line} width={1.4} />
                    <Metal d={`M${x - w / 2 - 2} ${43 - h}H${x + w / 2 + 2}V${50 - h}H${x - w / 2 - 2}Z`} fill={p.goldBar} />
                </g>
            ))}
            <Gem shape={cutGem(diamond(120, 28, 6.4, 10), 0.45)} fill={p.red} line="#f5c32c" width={1.4} />

            <Metal d={poly(KEEP)} fill={p.steel} line={line} width={1.6} />
            {KEEP_FACES.map(([d, tint, opacity]) => (
                <path key={d} d={d} fill={tint} fillOpacity={opacity} />
            ))}
            <Edge d="M84 62L88 132L98 190L102 230M156 62L152 132L142 190L138 230" color="#cfd6e4" width={1} opacity={0.4} />

            <path d="M56 88H184L181 142H59Z" fill={p.redBar} stroke="#2a0208" strokeWidth="1.3" />
            {BARS.map((x) => (
                <path key={x} d={`M${x} 91V139`} stroke="#12060a" strokeWidth="3.4" />
            ))}
            {BARS.map((x) => (
                <path key={x} d={`M${x + 3.4} 92V138`} stroke="#ff9aa4" strokeOpacity="0.55" strokeWidth="1.2" />
            ))}
            <Metal d="M54 82H186L185.4 90H54.6Z" fill={p.goldBar} />
            <Metal d="M58.6 139H181.4L180 147H60Z" fill={p.goldBar} />

            <Metal d="M44 44H196L200 52L194 64H46L40 52Z" fill={p.steelBar} line={line} width={1.4} />
            <Metal d="M40 52H200L197.6 57H42.4Z" fill={p.goldBar} />
            <Edge d="M46 46.4H160" color="#dfe6f2" width={1.5} />

            {CHEVRONS.map((shape) => (
                <Plate key={shape.d} shape={shape} fill={p.plate} face={p.plate} line={line} />
            ))}
            <Edge d="M86 171L120 192.4L154 171" color="#f5c32c" width={1.8} opacity={1} />

            <path d={poly(hex(47))} fill="#000" fillOpacity="0.45" transform="translate(1.6 3)" />
            <Plate shape={BADGE} fill={p.gold} width={1.5} />
            <Plate shape={BADGE_IN} fill={p.steel} face={p.field} line={line} />
            <path d={poly(STAR)} fill="#000" fillOpacity="0.5" transform="translate(1.4 2.2)" />
            <path d={poly(STAR)} fill={p.silver} stroke="#1b212e" strokeWidth="1.2" strokeLinejoin="round" />
            <Facets facets={facetsOf(STAR, [120, 118])} />
            {[60, 120, 240, 300].map((angle) => {
                const [x, y] = polar(120, 116, 43.4, angle + 30);
                return <circle key={angle} cx={x} cy={y} r="1.7" fill="#4a2e05" />;
            })}

            <Metal d="M108 246H132L138 287H102Z" fill={p.steelBar} line={line} />
            <Metal d={band(228, 24, 11, 5)} fill={p.goldBar} />
            <Edge d="M98 231H138" width={1.6} />
            <Metal d={band(239, 19, 9, 4)} fill={p.steelBar} line={line} />
            <Metal d="M104 253H136L147 264L136 275H104L93 264Z" fill={p.redBar} line="#2a0208" width={1.2} />
            <Glint d="M104 253H120V264H93Z" opacity={0.3} />
            <Shadow d="M120 264H147L136 275H120Z" opacity={0.3} />
            <Gem shape={cutGem(diamond(120, 264, 8, 8.4), 0.45)} fill={p.silver} line="#f5c32c" width={1.3} />
            <Metal d={band(277, 27, 10, 4)} fill={p.steelBar} line={line} />
            <Edge d="M96 279.6H136" width={1.4} />
        </>
    );
};
