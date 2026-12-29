import { useContext, useId } from "react";
import IconImage from "./IconImage.jsx";
import { IconInk, isSmallIcon } from "./trophyImages.js";
import { ROUND_GOLD } from "./epicPaints.js";
import { band, facetsOf, lathe, poly, polar, r1, starPoints } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, step } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Stud } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror, Paints } from "./TrophySolids.jsx";

const BOUNDS = { x: 2, y: 0, w: 236, h: 290 };
const MEDAL = { x: 120, y: 88 };

const BOWL = lathe([79, 32], [[79, 108], [54, 154], [15, 172]]);
const BOWL_GLOW = "M50 40C50 92 64 132 98 160C80 132 66 96 68 40Z";
const HANDLE = "M56 50H36C14 50 7 68 13 88C21 114 44 132 74 136";
const LEAF = blade([[34, 51], [24, 40], [18, 30], [5, 25]], (t) => 6 * Math.sin(Math.PI * t ** 0.8), { steps: 10 });

const leafProfile = (width) => (t) => (t < 0.5 ? width * (0.5 + 0.5 * Math.sin(t * Math.PI)) : width * (1 - ((t - 0.5) * 2) ** 2.2));
const LEAVES = [
    ...both((curve) => blade(curve, leafProfile(8)), [[110, 176], [88, 168], [66, 148], [56, 118]]),
    ...both((curve) => blade(curve, leafProfile(11)), [[114, 178], [102, 168], [90, 152], [83, 126]]),
    blade([[120, 180], [120, 166], [120, 152], [120, 128]], leafProfile(13)),
];

const STAR = starPoints(MEDAL.x, MEDAL.y + 1, 26, 10.6, 5);
const RAYS = Array.from({ length: 20 }, (_, i) => {
    const [x1, y1] = polar(MEDAL.x, MEDAL.y, i % 2 ? 22 : 18, i * 18 + 9);
    const [x2, y2] = polar(MEDAL.x, MEDAL.y, 27.4, i * 18 + 9);
    return `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
}).join("");
const RIVETS = Array.from({ length: 5 }, (_, i) => polar(MEDAL.x, MEDAL.y, 32.6, i * 72 - 90));
const BLOCK = "M58 232H182Q186 232 186 236V270Q186 276 180 276H60Q54 276 54 270V236Q54 232 58 232Z";

const GLOW = "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))";

const PAINTS = {
    trim: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
    gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff8d2"], ["0.35", "#f7cf57"], ["0.72", "#cc9120"], ["1", "#7f500a"]] },
    ring: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.3", "#f3c752"], ["0.55", "#b87d1b"], ["0.75", "#f0c14c"], ["1", "#6b4206"]] },
    shade: { dir: [0, 0, 1, 0], stops: [["0", "#000", 0.3], ["0.08", "#fff", 0.12], ["0.22", "#fff", 0.5], ["0.34", "#fff", 0.16], ["0.5", "#fff", 0], ["0.72", "#000", 0.22], ["0.92", "#000", 0.58], ["1", "#fff", 0.12]] },
    drop: { dir: [0, 0, 0, 1], stops: [["0", "#000", 0.38], ["0.16", "#000", 0], ["0.7", "#000", 0], ["1", "#000", 0.34]] },
    plaque: { dir: [0, 0, 0, 1], stops: [["0", "#fff3b4"], ["0.55", "#e8bc3e"], ["1", "#ab7c1a"]] },
    sapphire: { dir: [0, 0, 1, 1], stops: [["0", "#dfe6ff"], ["0.4", "#6f86f0"], ["1", "#1d2a86"]] },
    satin: { dir: [0, 0, 0.6, 1], stops: [["0", "#ffd95e"], ["0.5", "#e0a313"], ["1", "#a36a04"]] },
};

const OriginalTrophySvg = ({ uid, size = "1em", color = "currentColor", gold = false, title, style, ...props }) => {
    const id = (name) => `of-${name}-${uid}`;
    const p = Object.fromEntries(Object.keys(PAINTS).map((name) => [name, `url(#${id(name)})`]));
    const body = gold ? p.satin : color;
    const line = gold ? "#5a3906" : "#0b0c16";
    const ratio = BOUNDS.w / BOUNDS.h;

    const part = (d, width = 1.2) => (
        <>
            <path d={d} fill={body} stroke={line} strokeWidth={width} strokeLinejoin="round" />
            <path d={d} fill={p.shade} />
        </>
    );

    const handle = (
        <>
            <g fill="none" strokeLinecap="round">
                <path d={HANDLE} stroke="#3d2503" strokeWidth="21" />
                <path d={HANDLE} stroke="#d9a235" strokeWidth="19" />
                <path d={HANDLE} stroke="#fff0b0" strokeWidth="3" transform="translate(-6.4 -5.4)" strokeOpacity="0.9" />
                <path d={HANDLE} stroke={line} strokeWidth="11.6" />
                <path d={HANDLE} stroke={gold ? "#d99c12" : color} strokeWidth="9.6" />
                <path d={HANDLE} stroke="#fff" strokeOpacity="0.45" strokeWidth="2.4" transform="translate(-1.6 -1.8)" />
            </g>
            <Blade shape={LEAF} fill={p.gold} line="#3d2503" ridgeOpacity={0.6} />
        </>
    );

    return (
        <svg
            viewBox={`${BOUNDS.x} ${BOUNDS.y} ${BOUNDS.w} ${BOUNDS.h}`}
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
            style={{ display: "inline-block", verticalAlign: "middle", height: size, width: typeof size === "number" ? size * ratio : `calc(${size} * ${ratio.toFixed(4)})`, flexShrink: 0, overflow: "visible", filter: GLOW, ...style }}
            {...props}
        >
            {title && <title>{title}</title>}
            <defs>
                <Paints paints={PAINTS} id={id} />
            </defs>

            {handle}
            <Mirror>{handle}</Mirror>

            {part(BOWL, 1.6)}
            <path d={BOWL} fill={p.drop} />
            <Glint d={BOWL_GLOW} opacity={0.16} />
            <Edge d="M47 42C48 84 56 116 78 142" width={2} opacity={0.6} />

            {LEAVES.map((shape) => (
                <Blade key={shape.d} shape={shape} fill={p.gold} line="#3d2503" ridgeOpacity={0.8} />
            ))}

            <Metal d={band(31, 79, 6, 2)} fill={p.trim} />
            <Metal d={band(37, 78, 4, 1)} fill={p.trim} />
            <path d="M43 39H197" stroke="#4a3208" strokeOpacity="0.5" strokeWidth="1" />
            <Metal d={band(10, 86, 22, 9)} fill={p.trim} width={1.4} />
            <path d={band(10, 86, 22, 9)} fill={p.drop} fillOpacity="0.5" />
            <Edge d="M36 14.6H168" width={2.8} opacity={0.9} />
            {[54, 87, 120, 153, 186].map((x) => (
                <Gem key={x} shape={cutGem(diamond(x, 22, 6.4, 5.2), 0.45)} fill={p.sapphire} line="#4a3208" />
            ))}

            <circle cx={MEDAL.x} cy={MEDAL.y} r="37.6" fill={p.ring} stroke="#3d2503" strokeWidth="1.5" />
            <circle cx={MEDAL.x} cy={MEDAL.y} r="35.6" fill="none" stroke="#fff6cc" strokeOpacity="0.8" strokeWidth="1.2" />
            <circle cx={MEDAL.x} cy={MEDAL.y} r="29.4" fill={body} stroke="#3d2503" strokeWidth="1.5" />
            <circle cx={MEDAL.x} cy={MEDAL.y} r="29.4" fill="#000" fillOpacity={gold ? 0.34 : 0.3} />
            <path d={RAYS} stroke="#f3c752" strokeOpacity="0.75" strokeWidth="1.3" strokeLinecap="round" />
            {RIVETS.map(([x, y]) => (
                <Stud key={`${x}`} x={x} y={y} r={2.5} fill={p.sapphire} line="#4a3208" />
            ))}
            <path d={poly(STAR)} fill="#000" fillOpacity="0.35" transform="translate(1.4 2)" />
            <path d={poly(STAR)} fill={p.gold} />
            <Facets facets={facetsOf(STAR, [MEDAL.x, MEDAL.y + 1])} />
            <path d={poly(STAR)} fill="none" stroke="#3d2503" strokeWidth="1.2" strokeLinejoin="round" />

            {part(lathe([11, 180], [[8, 188], [8, 196], [10, 204]]))}
            <Metal d={band(171, 22, 10, 5)} fill={p.trim} />
            <Edge d="M100 174H138" width={1.6} />
            <Metal d={band(188, 16, 11, 6)} fill={p.trim} />
            <Edge d="M106 191H134" width={1.5} />
            <Metal d={lathe([11, 203], [[13, 212], [30, 216], [44, 219]])} fill={p.trim} />

            {part(step(219, 13, 45, 56))}
            <Metal d={step(217, 4, 44, 48)} fill={p.trim} />
            {part(BLOCK, 1.4)}
            <Metal d="M58 230H182Q187 230 187 236H53Q53 230 58 230Z" fill={p.trim} />
            <Edge d="M58 232H150" width={1.4} />
            <Metal d={step(275, 10, 70, 75)} fill={p.trim} />
            <Edge d="M50 277.6H150" width={1.5} />
            <rect x="80" y="242" width="80" height="27" rx="3" fill={p.plaque} stroke="#4a3208" strokeWidth="1.2" />
            <rect x="83" y="244.6" width="74" height="21.8" rx="1.6" fill="none" stroke="#7a5a10" strokeOpacity="0.6" strokeWidth="0.8" />
            <path d="M83 243.6H157" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" />
            <text translate="no" x="120" y="260.6" textAnchor="middle" fontSize="14" fontWeight="900" textLength="64" lengthAdjust="spacingAndGlyphs" fill="#3a2a08" fontFamily="Arial, sans-serif">
                OFFICIAL
            </text>
            {[67, 173].map((x) => (
                <g key={x}>
                    <path d={poly(starPoints(x, 256, 8, 3.3, 5))} fill={p.gold} />
                    <Facets facets={facetsOf(starPoints(x, 256, 8, 3.3, 5), [x, 256])} />
                    <path d={poly(starPoints(x, 256, 8, 3.3, 5))} fill="none" stroke="#3d2503" strokeWidth="0.8" strokeLinejoin="round" />
                </g>
            ))}
        </svg>
    );
};

const OriginalTrophyIcon = (props) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const ink = useContext(IconInk);
    if (!ink && !(isSmallIcon(props.size) && (props.gold || props.color))) return <OriginalTrophySvg uid={uid} {...props} />;
    const { color = ink, gold = false, style, ...rest } = props;
    return <IconImage icon={[`original|${color}|${gold}`, () => OriginalTrophySvg({ uid: "i", color, gold })]} ratio={BOUNDS.w / BOUNDS.h} style={{ filter: GLOW, ...style }} {...rest} />;
};

export default OriginalTrophyIcon;
