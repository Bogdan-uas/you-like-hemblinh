import se from "./Seals.module.css";

const at = (deg, r, cx = 30, cy = 30) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
};
const ring = (count, draw) => Array.from({ length: count }, (_, i) => draw((i * 360) / count, i));
const burst = (count, outer, inner) => `M${ring(count * 2, (deg, i) => at(deg, i % 2 ? inner : outer)).join("L")}Z`;

const CHECK = "M21.6 30.8 L27.6 36.8 L38.8 23.8";
const Check = ({ edge, color, wide = 5 }) => (
    <>
        <path d={CHECK} fill="none" stroke={edge} strokeWidth={wide + 2.8} strokeLinecap="round" strokeLinejoin="round" />
        <path d={CHECK} fill="none" stroke={color} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" />
    </>
);

const Glint = ({ x, y, size, delay = 0, color = "#ffffff" }) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M0 -1 L0.22 -0.22 L1 0 L0.22 0.22 L0 1 L-0.22 0.22 L-1 0 L-0.22 -0.22Z" fill={color} className={se.glint} style={{ animationDelay: `${delay}s` }} />
    </g>
);

const Tails = ({ left, right, edge }) => (
    <g stroke={edge} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M20 38 L11 60 L18.6 57.4 L23 63 L31 42Z" fill={left} />
        <path d="M40 38 L49 60 L41.4 57.4 L37 63 L29 42Z" fill={right} />
    </g>
);

const Wax = () => (
    <>
        <path d="M30 4.6 C36 3.4 40.4 7.4 45.6 9.4 C51.4 11.6 55 16.4 54.4 22.4 C54 26.6 56.8 29.6 56 34.6 C55 40.8 49.8 42.6 47.4 47 C44.4 52.6 38.8 53 34.2 55.4 C28.4 58.2 23 55.4 18.6 51.8 C14.4 48.6 8.8 48 6.4 42.4 C4 37 6.6 32.6 5.4 27.4 C4 20.6 8 15.6 13.4 12.6 C19 9.4 23.2 6 30 4.6Z" fill="#c21a2e" stroke="#640512" strokeWidth="1.8" />
        <path d="M11 20 C14 13 21 9 29 8.4" fill="none" stroke="#ff8b93" strokeWidth="3" strokeLinecap="round" />
        <circle cx="30" cy="30" r="17.4" fill="#a00f22" stroke="#640512" strokeWidth="1.4" />
        <path d="M14.6 36 A16.4 16.4 0 0 0 45.4 36" fill="none" stroke="#ff7a84" strokeWidth="1.6" strokeLinecap="round" />
        {ring(16, (deg) => <circle key={deg} r="1.15" fill="#e8505e" transform={`translate(${at(deg, 14.2)})`} />)}
        <Check edge="#640512" color="#ffb3b8" wide={3.8} />
    </>
);

const STAR = "M30 4 C32 4 33 5.4 34 7.4 L39 17.8 C39.6 19 40.4 19.6 41.8 19.8 L53 21.4 C57 22 58 25 55.2 27.8 L47.2 35.8 C46.2 36.8 46 37.8 46.2 39 L48 50 C48.6 54 46 56 42.6 54.2 L32 48.8 C30.6 48 29.4 48 28 48.8 L17.4 54.2 C14 56 11.4 54 12 50 L13.8 39 C14 37.8 13.8 36.8 12.8 35.8 L4.8 27.8 C2 25 3 22 7 21.4 L18.2 19.8 C19.6 19.6 20.4 19 21 17.8 L26 7.4 C27 5.4 28 4 30 4Z";
const StarSticker = () => (
    <>
        <path d={STAR} fill="#ffffff" stroke="#c9cbd8" strokeWidth="1.2" />
        <g transform="translate(30 31) scale(0.84) translate(-30 -31)">
            <path d={STAR} fill="#ffc21f" stroke="#a85f00" strokeWidth="1.8" />
            <path d="M30 4 C32 4 33 5.4 34 7.4 L39 17.8 C39.6 19 40.4 19.6 41.8 19.8 L53 21.4 C57 22 58 25 55.2 27.8 L47.2 35.8 C46.2 36.8 46 37.8 46.2 39 L48 50 C48.6 54 46 56 42.6 54.2 L32 48.8 C38 40 38 18 30 4Z" fill="#f29a00" fillOpacity="0.6" />
            <path d="M10 25.4 L20.4 23.8 C22.4 23.4 23.6 22.4 24.4 20.8 L28.8 11.6" fill="none" stroke="#fff6c4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Check edge="#8a4a00" color="#ffffff" wide={4.2} />
        <Glint x={48} y={14} size={5.5} />
    </>
);

const Rubber = () => (
    <span className={se.rubber}>
        <span className={se.rubber_stars} aria-hidden="true">★ ★ ★</span>
        <span className={se.rubber_word}>DONE</span>
        <span className={se.rubber_stars} aria-hidden="true">★ ★ ★</span>
    </span>
);

const task = (part, other) => `color-mix(in srgb, var(--task-color, #2f80ed) ${part}%, ${other})`;
const Rosette = () => (
    <>
        <Tails left={task(82, "#000000")} right={task(100, "#000000")} edge={task(45, "#000000")} />
        <g strokeLinejoin="round">
            <path d={burst(20, 28.6, 25)} style={{ fill: task(100, "#000000"), stroke: task(45, "#000000") }} strokeWidth="1.5" />
            {ring(20, (deg) => <path key={deg} d={`M30 30 L${at(deg, 27.4)} L${at(deg + 9, 24.6)}Z`} style={{ fill: task(48, "#ffffff") }} />)}
            <path d={burst(16, 20.6, 18)} style={{ fill: "#ffffff", stroke: task(45, "#000000") }} strokeWidth="1.2" />
            {ring(16, (deg) => <path key={deg} d={`M30 30 L${at(deg, 19.8)} L${at(deg + 11.25, 17.8)}Z`} style={{ fill: task(28, "#ffffff") }} />)}
        </g>
        <circle cx="30" cy="30" r="14.4" fill="#ffc72e" stroke="#7a4600" strokeWidth="1.6" />
        <path d="M18.6 27 A12 12 0 0 1 29 18.2" fill="none" stroke="#fff5c0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="30" cy="30" r="11.4" fill="none" stroke="#b87400" strokeWidth="1" strokeDasharray="1.6 1.6" />
        <Check edge="#7a4600" color="#ffffff" wide={3.6} />
    </>
);

const tube = (d, color, wide, extra) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" {...extra}>
        <path d={d} stroke={color} strokeWidth={wide * 3.2} strokeOpacity="0.26" />
        <path d={d} stroke={color} strokeWidth={wide} />
        <path d={d} stroke="#ffffff" strokeWidth={wide * 0.36} />
    </g>
);
const circle = (r) => `M30 ${30 - r} A${r} ${r} 0 1 1 29.99 ${30 - r}`;
const NeonSeal = () => (
    <>
        <circle cx="30" cy="30" r="27" fill="#0b1522" stroke="#2c3b52" strokeWidth="1.6" />
        {[45, 135, 225, 315].map((deg) => <circle key={deg} r="1.5" fill="#73839c" transform={`translate(${at(deg, 24.6)})`} />)}
        {tube(circle(22), "#ff2fd6", 2.2)}
        {tube(circle(17), "#22e6ff", 1.5, { className: se.buzz_late })}
        {tube(CHECK, "#39ff88", 3.8, { className: se.buzz })}
    </>
);

const PIXELS = [
    "....kkkkkk....",
    "..kkgggggwkk..",
    ".kgggggggggwk.",
    ".kggggggggggk.",
    "kgggggggggwwgk",
    "kggggggggwwwdk",
    "kgwwggggwwwddk",
    "kgwwwggwwwgddk",
    "kggwwwwwwgdddk",
    "kdggwwwwgddddk",
    ".kddgwwgddddk.",
    ".kdddddddddyk.",
    "..kkdddddykk..",
    "....kkkkkk....",
];
const PIXEL_COLORS = { k: "#0c2a24", g: "#1fd18a", w: "#ffffff", d: "#0f9a68", y: "#8dffcf" };
const PixelSeal = () => (
    <g shapeRendering="crispEdges">
        {[[6, 6], [48, 6], [6, 48], [48, 48]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} h6 v6 h-6Z`} fill={i % 3 ? "#ff3d6e" : "#ffd23f"} className={i % 3 ? se.hop : se.hop_late} />
        ))}
        {PIXELS.flatMap((row, y) => [...row].map((c, x) => (PIXEL_COLORS[c] ? <rect key={`${x}-${y}`} x={2 + x * 4} y={2 + y * 4} width="4.05" height="4.05" fill={PIXEL_COLORS[c]} /> : null)))}
    </g>
);

const HOLO = ["#ff6fc0", "#b06bff", "#4d8dff", "#22dfe6", "#4df09a", "#ffe34d", "#ff9a4d", "#ff5f7e"];
const HoloSeal = () => (
    <>
        <path d={burst(24, 29, 25.8)} fill="#ffffff" stroke="#7a5fd0" strokeWidth="1.2" strokeLinejoin="round" />
        <g className={se.turn}>
            {ring(24, (deg, i) => <path key={deg} d={`M30 30 L${at(deg - 7.8, 25)} L${at(deg + 7.8, 25)}Z`} fill={HOLO[i % 8]} />)}
            {ring(8, (deg) => <path key={deg} d={`M30 30 L${at(deg - 4, 25)} L${at(deg + 4, 25)}Z`} fill="#ffffff" fillOpacity="0.6" />)}
        </g>
        <circle cx="30" cy="30" r="25" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="30" cy="30" r="17.2" fill="#f4f0ff" stroke="#7a5fd0" strokeWidth="1.3" />
        <g className={se.turn_back}>
            {ring(18, (deg) => <path key={deg} d={`M${at(deg, 13.4)} L${at(deg, 15.8)}`} stroke="#9a7bff" strokeWidth="1.3" strokeLinecap="round" />)}
        </g>
        <Check edge="#ffffff" color="#5a35d6" wide={4.4} />
        <Glint x={12} y={13} size={6} />
        <Glint x={49} y={45} size={5} delay={1.1} />
    </>
);

const LEAF = "M0 0 C-3.6 -2.4 -3.6 -7 0 -10 C3.6 -7 3.6 -2.4 0 0Z";
const GoldLeaf = () => (
    <>
        <Tails left="#a30f2a" right="#d4213f" edge="#4d0312" />
        <g stroke="#6b3f00" strokeWidth="1" strokeLinejoin="round">
            {[1, -1].flatMap((side) => [28, 50, 72, 94, 116, 138, 158].map((deg, i) => (
                <path key={`${side}-${deg}`} d={LEAF} fill={i % 2 ? "#ffdf6b" : "#f0ad1c"} transform={`translate(${at(side * deg, 23)}) rotate(${side * (deg - 26)}) scale(1.02)`} />
            )))}
        </g>
        <path d={burst(12, 23.6, 21.4)} fill="#ffcf3a" stroke="#6b3f00" strokeWidth="1.5" strokeLinejoin="round" />
        {[["M14 22 L22 12 L30 18 L24 30Z", "#fff3b8"], ["M30 18 L40 12 L47 24 L38 28Z", "#f7bd2a"], ["M24 30 L30 18 L38 28 L32 40Z", "#ffe27a"], ["M13 34 L14 22 L24 30 L20 42Z", "#eda914"], ["M38 28 L47 24 L46 38 L32 40Z", "#d98f06"], ["M20 42 L24 30 L32 40 L30 49Z", "#ffd75a"], ["M32 40 L46 38 L38 47 L30 49Z", "#c97f00"]].map(([d, color]) => (
            <path key={d} d={d} fill={color} stroke="#fff6cc" strokeWidth="0.5" strokeLinejoin="round" />
        ))}
        <Check edge="#5c3200" color="#fffbe6" wide={4.4} />
        <Glint x={18} y={17} size={7} />
        <Glint x={45} y={36} size={5} delay={0.9} />
        <Glint x={8} y={6} size={3.6} delay={1.6} color="#ffd75a" />
    </>
);

const Diamond = () => (
    <>
        <g className={se.turn}>
            {ring(12, (deg, i) => <path key={deg} d={`M${at(deg - 5, 12)} L${at(deg, i % 2 ? 27 : 34)} L${at(deg + 5, 12)}Z`} fill={i % 2 ? "#ffffff" : "#8fe0ff"} stroke="#3aa0e0" strokeWidth="0.7" strokeLinejoin="round" />)}
        </g>
        <g strokeLinejoin="round">
            <path d="M16 8 H44 L58 23 L30 57 L2 23Z" fill="#3fb4f5" stroke="#0a3f86" strokeWidth="2.2" />
            <path d="M16 8 L20 23 H2Z" fill="#c4f2ff" />
            <path d="M16 8 H30 L20 23Z" fill="#ffffff" />
            <path d="M30 8 H44 L40 23Z" fill="#a8e6ff" />
            <path d="M30 8 L40 23 H20Z" fill="#dff8ff" />
            <path d="M44 8 L58 23 H40Z" fill="#58b4ff" />
            <path d="M2 23 H20 L30 57Z" fill="#7fd9ff" />
            <path d="M20 23 H40 L30 57Z" fill="#2f97f0" />
            <path d="M40 23 H58 L30 57Z" fill="#3f63e6" />
            <path d="M6 21.4 L16.8 10.2 H26" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <Check edge="#0a3f86" color="#ffffff" wide={4.6} />
        <Glint x={13} y={9} size={8} />
        <Glint x={51} y={18} size={6} delay={0.7} />
        <Glint x={43} y={46} size={5} delay={1.4} />
    </>
);

const ART = { wax: Wax, starSticker: StarSticker, rosette: Rosette, neonSeal: NeonSeal, pixelSeal: PixelSeal, holoSeal: HoloSeal, goldLeaf: GoldLeaf, diamond: Diamond };

export function SealLook({ kind }) {
    if (kind === "rubber") return <Rubber />;
    const Art = ART[kind];
    if (!Art) return null;
    return (
        <svg className={se.seal} viewBox="0 0 60 60" aria-hidden="true">
            <Art />
        </svg>
    );
}
