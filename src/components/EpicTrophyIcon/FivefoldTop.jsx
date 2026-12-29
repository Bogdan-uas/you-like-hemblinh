import { facetsOf, poly, starPoints } from "./trophyShapes.js";
import { cutGem, diamond, plate, spike, step, turn } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Gem, Mirror, Plate } from "./TrophySolids.jsx";

const ROOT = [120, 122];
const BLADES = [
    { angle: -54, length: 104, width: 12 },
    { angle: 54, length: 104, width: 12 },
    { angle: -28, length: 118, width: 13.5 },
    { angle: 28, length: 118, width: 13.5 },
    { angle: 0, length: 122, width: 16 },
].map(({ angle, length, width }) => {
    const at = (y) => turn([[ROOT[0], y]], angle, ROOT[0], ROOT[1])[0];
    return {
        angle,
        body: spike(ROOT, at(ROOT[1] - length), width, { shoulder: 0.66, foot: 0.5, ridge: 0 }),
        inlay: spike(at(ROOT[1] - 34), at(ROOT[1] - length + 20), width * 0.36, { shoulder: 0.55, foot: 0.7, ridge: 0 }),
    };
});

const HANDLE = plate([[52, 108], [12, 92], [4, 108], [12, 156], [44, 198], [92, 218], [94, 204], [60, 184], [33, 148], [27, 116], [52, 125]], 3.4, 56, 46);
const HANDLE_INLAY = "M12.5 108L19.5 152L47 188";

const INSIDE = "M46 106L120 88L194 106L120 128Z";
const FACE = [[46, 106], [120, 128], [120, 222], [94, 206], [62, 166]];
const FACE_LIT = [[46, 106], [78, 115.5], [82, 160], [104, 212], [94, 206], [62, 166]];
const RIM = [[42, 97], [120, 120], [120, 133], [44, 110]];
const RIM_BACK = "M42 97L120 78L198 97L194 100L120 84L46 100Z";

const SHIELD = plate([[80, 129], [120, 141], [160, 129], [156, 176], [120, 209], [84, 176]], 5, 60, 50);
const SHIELD_GLASS = cutGem(SHIELD.points, 0.62, [120, 165]);
const STAR = starPoints(120, 168, 31, 13, 5);
const STAR_FACETS = facetsOf(STAR, [120, 168]);

const SKIRT = [[88, 202], [120, 222], [120, 244], [96, 228]];
const STEM = [[104, 232], [120, 243], [120, 284], [86, 284], [100, 262]];
const STEM_PLATE = [[110, 254], [120, 261], [120, 284], [98, 284], [108, 266]];

const Half = ({ p, dark = false }) => (
    <>
        <Metal d={poly(STEM)} fill={dark ? p.goldDark : p.goldLit} width={1.2} />
        <path d={poly(STEM_PLATE)} fill={dark ? p.navyDark : p.navy} stroke="#f4cf63" strokeWidth="1.1" strokeLinejoin="round" />
        <Edge d="M104 236L101 261L90 281" width={1.4} opacity={dark ? 0.25 : 0.85} />

        <Metal d={poly(FACE)} fill={dark ? p.goldDark : p.goldLit} width={1.2} />
        <path d={poly(FACE_LIT)} fill="#fff" fillOpacity={dark ? 0.08 : 0.3} />
        <Edge d="M78 116L82 160L104 211" width={1.3} opacity={dark ? 0.25 : 0.85} color={dark ? "#ffe9a8" : "#fff"} />
        <Edge d="M50 116L66 164L97 203" width={1.8} opacity={dark ? 0.22 : 0.8} />

        <Metal d={poly(SKIRT)} fill={dark ? p.navyDark : p.navy} line="#05081c" width={1.2} />
        <Edge d="M89 204L120 223.4" color="#ffd968" width={2.2} opacity={0.95} />
        <Edge d="M96 228L120 244" color="#ffd968" width={1.8} opacity={0.95} />

        <Metal d={poly(RIM)} fill={dark ? p.goldDark : p.goldLit} width={1.2} />
        <Edge d="M43 98.4L120 121.2" width={1.8} opacity={dark ? 0.5 : 0.95} />
    </>
);

export const FivefoldTop = ({ p }) => (
    <>
        <path d={RIM_BACK} fill={p.goldDark} stroke="#3d2a08" strokeWidth="1" strokeLinejoin="round" />
        <path d={INSIDE} fill={p.navyDark} />
        <Shadow d={INSIDE} opacity={0.35} />
        {BLADES.map(({ angle, body, inlay }) => (
            <g key={angle}>
                <path d={body.d} fill={p.blade} stroke="#3d2a08" strokeWidth="1.2" strokeLinejoin="round" />
                <Facets facets={body.faces} />
                <path d={inlay.d} fill={p.navy} stroke="#4a3208" strokeWidth="0.9" strokeLinejoin="round" />
                <Facets facets={inlay.faces} />
                <Edge d={body.ridge} width={0.9} opacity={0.35} />
            </g>
        ))}

        <Plate shape={HANDLE} fill={p.goldLit} face={p.goldLit} />
        <Edge d={HANDLE_INLAY} color="#14205a" width={4.4} opacity={1} />
        <Mirror>
            <Plate shape={HANDLE} fill={p.goldDark} face={p.goldDark} />
            <Edge d={HANDLE_INLAY} color="#0a1136" width={4.4} opacity={1} />
        </Mirror>

        <Half p={p} />
        <Mirror>
            <Half p={p} dark />
        </Mirror>
        <Edge d="M120 124V132" width={1.4} opacity={0.9} />

        <Plate shape={SHIELD} fill={p.blade} />
        <Gem shape={SHIELD_GLASS} fill={p.crystal} line="#060b2a" table={0.06} />
        <path d={poly(STAR)} fill={p.blade} stroke="#3d2a08" strokeWidth="1.3" strokeLinejoin="round" />
        <Facets facets={STAR_FACETS} />
        <Glint d="M120 139L124.6 153L120 160Z" opacity={0.4} />
        <Edge d="M120 246V283" color="#ffe49a" width={1.2} opacity={0.75} />
        <Gem shape={cutGem(diamond(120, 233, 7, 8), 0.45)} fill={p.crystal} line="#f4cf63" />

        <Metal d={step(284, 12, 40, 50)} fill={p.navyBar} line="#05081c" />
        <Metal d={step(283, 4, 41, 44)} fill={p.goldBar} />
        <Metal d="M54 296H186V336L178 345H62L54 336Z" fill={p.navyBar} line="#05081c" width={1.2} />
        <Glint d="M55 297H84L78 344H62L55 336Z" opacity={0.12} />
        <Shadow d="M156 297H185V336L178 344H164Z" opacity={0.34} />
        <Metal d="M54 296H186V300H54Z" fill={p.goldBar} />
        <Metal d={step(344, 10, 74, 80)} fill={p.goldBar} />
        <rect x="76" y="305" width="88" height="33" rx="2" fill={p.plaque} stroke="#4a3208" strokeWidth="0.9" />
        <rect x="77" y="306" width="86" height="2" rx="1" fill="#fff" fillOpacity="0.6" />
        <text translate="no" x="120" y="320" textAnchor="middle" fontSize="12.5" fontWeight="700" textLength="76" lengthAdjust="spacingAndGlyphs" fill="#2d1f05" fontFamily="Oswald, 'Arial Narrow', Arial, sans-serif">
            FIVEFOLD
        </text>
        <text translate="no" x="120" y="333" textAnchor="middle" fontSize="10" fontWeight="600" textLength="56" lengthAdjust="spacing" fill="#3d2a08" fontFamily="Oswald, 'Arial Narrow', Arial, sans-serif">
            MASTERS
        </text>
        {[[65, 322], [175, 322]].map(([x, y]) => (
            <Gem key={x} shape={cutGem(diamond(x, y, 6, 8), 0.45)} fill={p.crystal} line="#f4cf63" />
        ))}
    </>
);
