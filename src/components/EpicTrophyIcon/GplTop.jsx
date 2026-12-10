import { GLOBE_FACETS, GLOBE_LINES, GLOBE_OUTLINE, GPL_BODY, GPL_FACETS } from "./gplGeometry.js";
import { poly } from "./trophyShapes.js";
import { cutGem, diamond } from "./trophySolids.js";
import { Edge, Glint, Metal } from "./TrophyParts.jsx";
import { Gem } from "./TrophySolids.jsx";

const VEIN = "M250.9 206L249.4 224.4L235.4 245.9L243.8 271.8L273.8 295.9L245.1 315.7L259 337L250.5 354.5L254.9 377.6L257.7 397.8L270.7 420.1L255.6 441.6L272.5 463.4L251.2 480";
const VEIN_BRANCHES = "M249.4 224.4L328 226.3M235.4 245.9L183.3 244.3M243.8 271.8L317.9 269M243.8 271.8L204 296.6M245.1 315.7L209.8 316.3M259 337L292.1 338.7M254.9 377.6L228.6 376.5M257.7 397.8L293.9 396M270.7 420.1L212.8 421.8M255.6 441.6L311.5 439.2M272.5 463.4L188.6 464.1";
const GOLD_FACETS = [
    [[249.4, 224.4], [235.4, 245.9], [183.3, 244.3]],
    [[243.8, 271.8], [273.8, 295.9], [313.9, 295.2]],
    [[245.1, 315.7], [259, 337], [222.8, 335.4]],
    [[250.5, 354.5], [254.9, 377.6], [284.1, 354.5]],
    [[257.7, 397.8], [270.7, 420.1], [220.6, 399.6]],
    [[255.6, 441.6], [272.5, 463.4], [320.5, 462.6]],
];
const RIM_LIGHT = "M184.7 210L182 222.6L183.3 244.3L188.8 274.6L204 296.6L209.8 316.3L222.8 335.4L226.5 354.5L228.6 376.5L220.6 399.6L212.8 421.8L196.6 444.1L188.6 464.1L191.7 480";

const COLLAR = [[184, 478], [328, 478], [336, 486], [330, 494], [182, 494], [176, 486]];
const BLOCK = [[184, 494], [328, 494], [342, 524], [170, 524]];
const BLOCK_FACETS = [
    ["M184 494H214L196 524H170Z", "#fff", 0.2],
    ["M214 494L232 510L196 524Z", "#fff", 0.08],
    ["M214 494H256L232 510Z", "#fff", 0.14],
    ["M256 494H300L280 510Z", "#000", 0.14],
    ["M300 494L316 524L280 510Z", "#000", 0.24],
    ["M300 494H328L342 524H316Z", "#000", 0.42],
];

export const GplTop = ({ p }) => {
    const line = "#0a0b14";
    return (
        <>
            <defs>
                <clipPath id={p.clip}>
                    <path d="M150 120H362V196L328 204L250.9 203L184.7 207L150 208Z" />
                </clipPath>
            </defs>
            <g clipPath={`url(#${p.clip})`}>
                <g transform="translate(-12.8 -27.5) scale(1.05)">
                <path d={GLOBE_OUTLINE} fill={p.globe} stroke="#4a2e05" strokeWidth="2" strokeLinejoin="round" />
                {GLOBE_FACETS.map(([d, tint, opacity]) => (
                    <path key={d} d={d} fill={tint === "#fff" ? "#fffbe0" : "#6b3f02"} fillOpacity={Math.min(0.72, opacity * 2)} />
                ))}
                <path d={GLOBE_LINES} fill="none" stroke="#fff6c0" strokeOpacity="0.9" strokeWidth="5.4" strokeLinejoin="round" transform="translate(1.1 2)" />
                <path d={GLOBE_LINES} fill="none" stroke="#5e3a04" strokeWidth="4.8" strokeLinejoin="round" />
                <Edge d="M214 176L222 167L238 160.4L254 156.4" width={2.2} />
                </g>
            </g>

            <path d={GPL_BODY} fill={p.stone} stroke={line} strokeWidth="2" strokeLinejoin="round" />
            {GPL_FACETS.map(([d, tint, opacity]) => (
                <path key={d} d={d} fill={tint === "#fff" ? "#c3ccff" : "#05060d"} fillOpacity={Math.min(0.7, opacity * 1.75)} stroke="#05060d" strokeOpacity="0.28" strokeWidth="0.6" strokeLinejoin="round" />
            ))}
            {GOLD_FACETS.map((points, i) => (
                <g key={`${points[0]}`}>
                    <path d={poly(points)} fill={p.gold} stroke="#4a2e05" strokeWidth="1.1" strokeLinejoin="round" />
                    <path d={poly([points[0], points[1], [(points[0][0] + points[1][0] + points[2][0]) / 3, (points[0][1] + points[1][1] + points[2][1]) / 3]])} fill={i % 2 ? "#6b3f02" : "#fff"} fillOpacity="0.34" />
                </g>
            ))}
            <path d={VEIN_BRANCHES} fill="none" stroke="#b07a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={VEIN_BRANCHES} fill="none" stroke="#ffe48c" strokeOpacity="0.7" strokeWidth="0.7" strokeLinecap="round" />
            <path d={VEIN} fill="none" stroke="#6b4206" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d={VEIN} fill="none" stroke="#f4c548" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d={VEIN} fill="none" stroke="#fff6c4" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            <Edge d={RIM_LIGHT} color="#cdd6ff" width={1.6} opacity={0.75} />
            <path d="M184.7 210L250.9 206L327.4 205L328 211L251 212.6L184 216.6Z" fill={p.goldBar} stroke="#4a2e05" strokeWidth="1.2" strokeLinejoin="round" />
            <Edge d="M187 211.6L250.9 207.6L300 207" width={1.4} />

            <Metal d={poly(COLLAR)} fill={p.goldBar} width={1.5} />
            <path d="M184 478H214L206 486H176ZM256 478H292L280 486H262ZM206 486H262L250 494H196Z" fill="#fff" fillOpacity="0.2" />
            <path d="M292 478H328L336 486H280ZM280 486H336L330 494H296Z" fill="#000" fillOpacity="0.2" />
            <Edge d="M186 479.6H290" width={1.6} />
            <path d={poly(BLOCK)} fill={p.block} stroke={line} strokeWidth="1.8" strokeLinejoin="round" />
            {BLOCK_FACETS.map(([d, tint, opacity]) => (
                <path key={d} d={d} fill={tint} fillOpacity={opacity} />
            ))}
            <Gem shape={cutGem(diamond(256, 508, 17, 9), 0.5)} fill={p.gold} line="#4a2e05" width={1.4} />
            <Metal d="M168 523H344L350 535H162Z" fill={p.goldBar} width={1.5} />
            <Edge d="M170 525.6H290" width={1.8} />
            <Glint d="M170 524L184 494H190L176 524Z" opacity={0.2} />
        </>
    );
};
