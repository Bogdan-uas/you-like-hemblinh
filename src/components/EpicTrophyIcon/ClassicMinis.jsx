import { poly, polar, starPoints } from "./trophyShapes.js";
import { blade, both, diamond, spike } from "./trophySolids.js";
import { Plinth } from "./HostMinis.jsx";

const INK = "#171b26";
const GOLD = "#f0bf45";
const ink = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" };
const thin = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" };
const MIRROR = "translate(240 0) scale(-1 1)";

const OUTER = [[104, 236], [18, 228], [-16, 130], [24, 0]];
const RAILS = both((curve) => blade(curve, (t) => 7 + 5 * Math.sin(Math.PI * t) - 6 * t).d, OUTER);
const PEAKS = [
    ...both((points) => spike(points[0], points[1], 14, { shoulder: 0.3, foot: 1 }).d, [[74, 76], [58, 20]]),
    spike([120, 78], [120, -4], 19, { shoulder: 0.3, foot: 1 }).d,
];

export const StarSeriesMini = () => (
    <>
        {[false, true].map((mirrored) => (
            <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined} fill="none">
                <path d="M14 126L62 124M20 160L70 152M36 194L82 180" stroke={INK} strokeWidth="19" />
                <path d="M14 126L62 124M20 160L70 152M36 194L82 180" stroke="#e8263c" strokeWidth="9" />
            </g>
        ))}
        {RAILS.map((d, i) => (
            <path key={d} d={d} fill={i ? "#aab3c3" : "#f2f5f9"} {...ink} />
        ))}
        {PEAKS.map((d) => (
            <path key={d} d={d} fill="#e6eaf1" {...ink} />
        ))}
        <path d="M48 66H192L182 130L154 200L138 226V244L150 258L144 276L178 298L192 334H48L62 298L96 276L90 258L102 244V226L86 200L58 130Z" fill="#f2f5f9" {...ink} />
        <path d="M120 70H188L178 130L150 200L134 226V330H120Z" fill="#aab3c3" />
        <path d="M76 88L120 98L164 88L158 150L120 188L82 150Z" fill="#b3122a" {...thin} />
        <path d={poly(starPoints(120, 130, 42, 17, 5))} fill="#fff" {...thin} />
        <circle cx="120" cy="131" r="11" fill="#e8263c" />
        <path d={poly(diamond(120, 258, 24, 14))} fill="#e8263c" {...thin} />
        <path d="M62 306H178L184 324H56Z" fill="#b3122a" />
    </>
);

const WALL = "M-4 36H16V50H30V36H48V50H62L62 132L74 182L100 232L88 252L54 234L24 198L4 150L-4 106Z";
const HEX = (r) => poly(Array.from({ length: 6 }, (_, i) => polar(120, 124, r, i * 60 - 90)));

export const BastionMini = () => (
    <>
        <path d={WALL} fill="#7d889c" stroke={INK} strokeWidth="14" strokeLinejoin="round" />
        <path d={WALL} fill="#7d889c" stroke={GOLD} strokeWidth="6" strokeLinejoin="round" />
        <g transform={MIRROR}>
            <path d={WALL} fill="#424b5e" stroke={INK} strokeWidth="14" strokeLinejoin="round" />
            <path d={WALL} fill="#424b5e" stroke={GOLD} strokeWidth="6" strokeLinejoin="round" />
        </g>
        <path d="M22 80V106M34 130L38 154M218 80V106M206 130L202 154" stroke="#f5344c" strokeWidth="10" strokeLinecap="round" />
        <path d="M50 56V20H82V36H102V4H138V36H158V20H190V56L182 132L162 190L138 238V290H102V238L78 190L58 132Z" fill="#8f9aae" {...ink} />
        <path d="M120 8H134V40H162V24H186V56L178 132L158 190L134 238V288H120Z" fill="#505a6e" />
        <path d="M44 48H196V66H44Z" fill={GOLD} {...thin} />
        <path d="M57 98H183L179 150H61Z" fill="#d81f3a" {...thin} />
        <path d={HEX(52)} fill={GOLD} {...ink} />
        <path d={HEX(37)} fill="#161a24" />
        <path d={poly(starPoints(120, 126, 31, 12.6, 5))} fill="#fff" />
        <path d={poly(diamond(120, 258, 26, 14))} fill="#d81f3a" {...thin} />
        <Plinth gem="#e0182f" />
    </>
);
