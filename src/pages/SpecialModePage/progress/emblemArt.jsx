import { useId } from "react";
import em from "./Emblems.module.css";

const tone = (name, fallback) => `var(--em-${name}, ${fallback})`;
const shade = (name, fallback, part) => `color-mix(in srgb, ${tone(name, fallback)} ${100 - part}%, #0d0a1c)`;
const tint = (name, fallback, part) => `color-mix(in srgb, ${tone(name, fallback)} ${100 - part}%, #ffffff)`;
const rad = (deg) => ((deg - 90) * Math.PI) / 180;
const spot = (deg, far) => [Math.cos(rad(deg)) * far, Math.sin(rad(deg)) * far];
const n = (v) => v.toFixed(2);
const pair = (deg, far) => spot(deg, far).map(n).join(" ");
const poly = (points) => points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
const span = (count, start = 0) => Array.from({ length: count }, (_, i) => ({ i, deg: start + (i * 360) / count }));
const useArtId = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");

const HOLE = "M-110 -110H110V110H-110Z M51 0A51 51 0 1 0 -51 0A51 51 0 1 0 51 0Z";

const Svg = ({ children, className = "", cut = true, ...rest }) => {
    const id = useArtId();
    return (
        <svg viewBox="-80 -80 160 160" className={`${em.svg} ${className}`} {...rest}>
            {cut ? (
                <>
                    <defs>
                        <clipPath id={`k${id}`}>
                            <path d={HOLE} clipRule="evenodd" />
                        </clipPath>
                    </defs>
                    <g clipPath={`url(#k${id})`}>{children}</g>
                </>
            ) : (
                children
            )}
        </svg>
    );
};

const star = (x, y, size, thin = 0.2) => `M${n(x)} ${n(y - size)} L${n(x + size * thin)} ${n(y - size * thin)} L${n(x + size)} ${n(y)} L${n(x + size * thin)} ${n(y + size * thin)} L${n(x)} ${n(y + size)} L${n(x - size * thin)} ${n(y + size * thin)} L${n(x - size)} ${n(y)} L${n(x - size * thin)} ${n(y - size * thin)} Z`;

const Glint = ({ deg, far, size, delay = 0 }) => <path className={em.glint} style={{ animationDelay: `${delay}s` }} d={star(...spot(deg, far), size)} fill="#ffffff" />;

const Both = ({ children }) => [1, -1].map((side) => <g key={side} transform={side < 0 ? "scale(-1 1)" : undefined}>{children}</g>);

function Ribbon() {
    const main = tone("a", "#e8344f");
    const back = shade("a", "#c9213c", 34);
    const edge = shade("b", "#7d0f26", 40);
    const trim = tone("c", "#ffd9a0");
    return (
        <Svg cut={false} className={em.shadow}>
            <Both>
                <path d="M48 42 L82 38 L74 50 L84 61 L46 64 Z" style={{ fill: back, stroke: edge }} strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M54 44.6 L77 42 M54 59.6 L78 57.4" fill="none" style={{ stroke: trim }} strokeWidth="1.1" strokeDasharray="3 2" />
                <path d="M46 64 L60 61.6 L46 72 Z" style={{ fill: edge }} />
            </Both>
            <path d="M-61 41 Q0 58 61 41 L61 61.6 Q0 79 -61 61.6 Z" style={{ fill: main, stroke: edge }} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-60 42.4 Q0 59.4 60 42.4 L60 47 Q0 64 -60 47 Z" fill="#ffffff" fillOpacity="0.26" />
            <path d="M-59 45 Q0 62 59 45 M-59 58 Q0 75 59 58" fill="none" style={{ stroke: trim }} strokeWidth="1.3" strokeDasharray="3.4 2.2" />
            {[[-40, 53.6, 4], [-21, 58.3, 4.8], [0, 60, 6.4], [21, 58.3, 4.8], [40, 53.6, 4]].map(([x, y, size]) => (
                <path key={x} d={poly5(x, y, size)} style={{ fill: x ? trim : "#ffffff", stroke: edge }} strokeWidth="0.7" strokeLinejoin="round" />
            ))}
        </Svg>
    );
}

const poly5 = (x, y, size) =>
    `M${Array.from({ length: 10 }, (_, i) => {
        const [dx, dy] = spot(i * 36, i % 2 ? size * 0.44 : size);
        return `${n(x + dx)} ${n(y + dy)}`;
    }).join("L")}Z`;

const PLUMES = [
    { count: 7, from: -64, step: 17, long: 45, fall: 3.4, wide: 7.2, tone: 0 },
    { count: 6, from: -54, step: 17, long: 31, fall: 2.6, wide: 6.4, tone: 1 },
    { count: 5, from: -44, step: 18, long: 19, fall: 1.6, wide: 5.6, tone: 2 },
];

const plume = (long, wide) => `M0 0 C${n(long * 0.2)} ${n(-wide)}, ${n(long * 0.72)} ${n(-wide)}, ${n(long)} ${n(-wide * 0.22)} C${n(long * 0.86)} ${n(wide * 0.62)}, ${n(long * 0.3)} ${n(wide * 0.74)}, 0 0 Z`;

function Wings() {
    const faces = [tint("a", "#cfd9ee", 8), tint("a", "#e8eefb", 34), "#ffffff"];
    const edge = shade("b", "#6e7fa6", 20);
    return (
        <Svg>
            <Both>
                <g className={em.flap}>
                    {PLUMES.map((row) =>
                        Array.from({ length: row.count }, (_, i) => {
                            const angle = row.from + i * row.step;
                            const long = row.long - i * row.fall;
                            return (
                                <g key={`${row.tone}${i}`} transform={`translate(${n(41 + i * 1.1)} ${n(-14 + i * 5.2)}) rotate(${angle})`}>
                                    <path d={plume(long, row.wide)} style={{ fill: faces[row.tone], stroke: edge }} strokeWidth="1.1" strokeLinejoin="round" />
                                    <path d={`M2 ${n(-row.wide * 0.1)} L${n(long * 0.88)} ${n(-row.wide * 0.2)}`} style={{ stroke: edge }} strokeOpacity="0.45" strokeWidth="0.8" />
                                </g>
                            );
                        }),
                    )}
                </g>
            </Both>
        </Svg>
    );
}

const CREST = "M0 -72 C16 -72 24 -64 40 -65 C52 -66 60 -62 67 -56 C70 -20 62 40 0 78 C-62 40 -70 -20 -67 -56 C-60 -62 -52 -66 -40 -65 C-24 -64 -16 -72 0 -72 Z";

function Shield() {
    const id = useArtId();
    const field = tone("a", "#2c5fdc");
    const deep = shade("a", "#1f47ae", 36);
    const rim = tone("c", "#ffd24a");
    const edge = shade("c", "#8a5a00", 52);
    return (
        <Svg className={em.shadow}>
            <defs>
                <clipPath id={`s${id}`}>
                    <path d={CREST} transform="scale(0.9)" />
                </clipPath>
                <linearGradient id={`r${id}`} x1="0" y1="0" x2="0.8" y2="1">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.3" style={{ stopColor: rim }} />
                    <stop offset="0.62" style={{ stopColor: shade("c", "#b87a08", 34) }} />
                    <stop offset="0.8" style={{ stopColor: rim }} />
                    <stop offset="1" style={{ stopColor: shade("c", "#b87a08", 40) }} />
                </linearGradient>
            </defs>
            <path d={CREST} fill={`url(#r${id})`} style={{ stroke: edge }} strokeWidth="2" strokeLinejoin="round" />
            <g clipPath={`url(#s${id})`}>
                <rect x="-80" y="-80" width="160" height="160" style={{ fill: field }} />
                <path d="M0 -80 H80 V0 H0 Z M-80 0 H0 V80 H-80 Z" style={{ fill: deep }} />
                <path d="M-80 -80 H-20 L-80 30 Z" fill="#ffffff" fillOpacity="0.16" />
                <path d="M-46 80 L0 34 L46 80 Z" style={{ fill: rim }} />
                <path d="M-30 84 L0 54 L30 84 Z" style={{ fill: deep }} />
            </g>
            <path d={CREST} transform="scale(0.9)" fill="none" style={{ stroke: edge }} strokeWidth="1.8" />
            <Both>
                <path d={poly5(46, -46, 7)} style={{ fill: rim, stroke: edge }} strokeWidth="0.9" strokeLinejoin="round" />
                {[[63, -30], [62, 0], [51, 29]].map(([x, y]) => (
                    <circle key={y} cx={x} cy={y} r="1.9" fill="#ffffff" style={{ stroke: edge }} strokeWidth="0.9" />
                ))}
            </Both>
            <path d="M0 57 C-3 61, -7 60, -8 64 C-5 63, -2 65, 0 70 C2 65, 5 63, 8 64 C7 60, 3 61, 0 57 Z" fill="#ffffff" style={{ stroke: edge }} strokeWidth="0.9" />
        </Svg>
    );
}

const cog = (teeth, root, tip) =>
    poly(
        Array.from({ length: teeth }, (_, i) => {
            const base = (i * 360) / teeth;
            const step = 360 / teeth;
            return [spot(base - step * 0.31, root), spot(base - step * 0.19, tip), spot(base + step * 0.19, tip), spot(base + step * 0.31, root)];
        }).flat(),
    );

const Cog = ({ at: [x, y], teeth, root, tip, time, turn = 0, metal, back = false }) => (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <g className={back ? em.turn_back : em.turn} style={{ "--time": time }}>
            <polygon points={cog(teeth, root, tip)} style={{ fill: metal.dark }} stroke={metal.edge} strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points={cog(teeth, root - 0.6, tip - 1.7)} style={{ fill: metal.mid }} />
            <circle r={root * 0.82} style={{ fill: metal.light }} />
            <circle r={root * 0.68} style={{ fill: metal.dark }} />
            {span(5).map(({ deg }) => (
                <path key={deg} d={`M${-root * 0.13} 0 L${-root * 0.1} ${-root * 0.72} H${root * 0.1} L${root * 0.13} 0 Z`} transform={`rotate(${deg})`} style={{ fill: metal.mid }} />
            ))}
            <circle r={root * 0.28} style={{ fill: metal.light, stroke: metal.edge }} strokeWidth="1" />
            <circle r={root * 0.1} style={{ fill: metal.edge }} />
        </g>
    </g>
);

function Gear() {
    const steel = { edge: shade("b", "#3a4358", 45), dark: shade("a", "#6c778d", 34), mid: tone("a", "#94a1b8"), light: tint("a", "#cfd8e6", 45) };
    const brass = { edge: shade("c", "#6a4200", 58), dark: shade("c", "#a86a12", 38), mid: tone("c", "#e6a93a"), light: tint("c", "#ffe09a", 45) };
    return (
        <Svg>
            <g className={em.turn} style={{ "--time": "30s" }}>
                <polygon points={cog(20, 58.6, 68.4)} fill="none" stroke={steel.edge} strokeWidth="2.6" strokeLinejoin="round" />
                <polygon points={cog(20, 58.6, 68.4)} style={{ fill: steel.dark }} />
                <polygon points={cog(20, 58, 66.8)} style={{ fill: steel.mid }} />
                <circle r="60" fill="none" stroke={steel.light} strokeWidth="1.6" />
                <circle r="54.5" fill="none" stroke={steel.edge} strokeOpacity="0.6" strokeWidth="4" />
                {span(10, 9).map(({ deg }) => (
                    <g key={deg}>
                        <circle cx={n(spot(deg, 56.6)[0])} cy={n(spot(deg, 56.6)[1])} r="2.5" fill={steel.edge} />
                        <circle cx={n(spot(deg, 56.6)[0] - 0.4)} cy={n(spot(deg, 56.6)[1] - 0.5)} r="1.6" style={{ fill: steel.light }} />
                    </g>
                ))}
            </g>
            <Cog at={[-58, 50]} teeth={10} root={15.6} tip={21} time="15s" turn={6} metal={brass} back />
            <Cog at={[62, 44]} teeth={8} root={11.8} tip={16.6} time="12s" turn={14} metal={brass} back />
        </Svg>
    );
}

function Crown() {
    const id = useArtId();
    const gold = tone("a", "#f7bd1c");
    const edge = shade("b", "#7a4a00", 50);
    const velvet = tone("b", "#c01f45");
    const gemA = tone("c", "#ff4d6d");
    const gemB = tone("glow", "#4dd2ff");
    return (
        <>
            <Svg className={em.shadow}>
                <Both>
                    <g transform="rotate(41)">
                        <path d="M-2.7 -66 H2.7 V74 H-2.7 Z" style={{ fill: gold, stroke: edge }} strokeWidth="1.4" />
                        <path d="M-1.1 -64 V72" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1" />
                        {[-58, 58, 64].map((y) => (
                            <rect key={y} x="-4.4" y={y} width="8.8" height="3.4" rx="1.2" style={{ fill: gold, stroke: edge }} strokeWidth="1.1" />
                        ))}
                        <path d="M0 -84 C5.4 -80, 7.6 -74, 4 -67 H-4 C-7.6 -74, -5.4 -80, 0 -84 Z" style={{ fill: gold, stroke: edge }} strokeWidth="1.4" strokeLinejoin="round" />
                        <circle cy="-73" r="3.3" style={{ fill: gemB, stroke: edge }} strokeWidth="1" />
                        <circle cx="-1" cy="-74.2" r="1" fill="#ffffff" />
                        <circle cy="76" r="4.4" style={{ fill: gold, stroke: edge }} strokeWidth="1.3" />
                    </g>
                </Both>
            </Svg>
            <Svg>
                <defs>
                    <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" style={{ stopColor: tint("a", "#fff2b0", 62) }} />
                        <stop offset="0.55" style={{ stopColor: gold }} />
                        <stop offset="1" style={{ stopColor: shade("a", "#c98500", 26) }} />
                    </linearGradient>
                </defs>
                <path d="M-23 -50 C-28 -66, -12 -74, 0 -72 C12 -74, 28 -66, 23 -50 Z" style={{ fill: velvet, stroke: edge }} strokeWidth="1.3" />
                <path d="M-14 -54 C-16 -62, -9 -69, -4 -70" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
                <path d="M-27 -47 L-33 -66 L-18 -57 L-11 -72 L0 -58 L11 -72 L18 -57 L33 -66 L27 -47 Z" fill={`url(#c${id})`} style={{ stroke: edge }} strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M-28.4 -51 Q0 -58 28.4 -51 L27 -42.6 Q0 -49.6 -27 -42.6 Z" fill={`url(#c${id})`} style={{ stroke: edge }} strokeWidth="1.6" strokeLinejoin="round" />
                {[[-33, -67.4, gemA], [-11, -73.6, gemB], [11, -73.6, gemB], [33, -67.4, gemA]].map(([x, y, color]) => (
                    <g key={x}>
                        <circle cx={x} cy={y} r="3.3" style={{ fill: color, stroke: edge }} strokeWidth="1.1" />
                        <circle cx={x - 1} cy={y - 1.1} r="1" fill="#ffffff" />
                    </g>
                ))}
                {[[-18, -50.8, gemB], [-9, -52.2, gemA], [0, -52.8, gemB], [9, -52.2, gemA], [18, -50.8, gemB]].map(([x, y, color]) => (
                    <path key={x} d={`M${x} ${y - 2.6} L${x + 2.6} ${y} L${x} ${y + 2.6} L${x - 2.6} ${y} Z`} style={{ fill: color, stroke: edge }} strokeWidth="0.8" />
                ))}
                <path className={em.glint} d={star(-22, -62, 4.6)} fill="#ffffff" />
                <path className={em.glint} style={{ animationDelay: "1.1s" }} d={star(24, -56, 3.8)} fill="#ffffff" />
            </Svg>
        </>
    );
}

const ray = (far, half, bend = 0) => `M${pair(-half, 48)} C${pair(-half * 0.6 + bend, 48 + (far - 48) * 0.4)}, ${pair(-half * 0.1 - bend, 48 + (far - 48) * 0.7)}, ${pair(0, far)} C${pair(half * 0.5 - bend, 48 + (far - 48) * 0.7)}, ${pair(half * 0.9 + bend, 48 + (far - 48) * 0.4)}, ${pair(half, 48)} Z`;

function Sunburst() {
    return (
        <>
            <Svg className={em.turn_back} style={{ "--time": "60s" }}>
                {span(12, 15).map(({ deg }) => (
                    <path key={deg} d={ray(68, 7, 3)} transform={`rotate(${deg})`} style={{ fill: tone("b", "#ff8a14"), stroke: shade("b", "#b34700", 34) }} strokeWidth="1.2" strokeLinejoin="round" />
                ))}
            </Svg>
            <Svg className={em.turn} style={{ "--time": "44s" }}>
                {span(12).map(({ deg }) => (
                    <g key={deg} transform={`rotate(${deg})`}>
                        <path d={`M${pair(-8, 48)} L${pair(0, 72)} L${pair(8, 48)} Z`} style={{ fill: tone("a", "#ffbf2e"), stroke: shade("b", "#a85800", 40) }} strokeWidth="1.3" strokeLinejoin="round" />
                        <path d={`M${pair(-7, 48)} L${pair(0, 70.4)} L${pair(0, 48)} Z`} style={{ fill: tint("a", "#fff0a8", 58) }} />
                    </g>
                ))}
                {span(24, 7.5).map(({ deg }) => (
                    <path key={deg} d={`M${pair(-2, 50)} L${pair(0, 62)} L${pair(2, 50)} Z`} transform={`rotate(${deg})`} style={{ fill: tint("c", "#fff6cf", 55) }} />
                ))}
            </Svg>
            <Svg>
                <circle r="53.4" fill="none" style={{ stroke: shade("b", "#a85800", 40) }} strokeWidth="6.4" />
                <circle r="53.4" fill="none" style={{ stroke: tint("a", "#ffe27a", 30) }} strokeWidth="4" />
                <circle r="54.6" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.9" />
            </Svg>
        </>
    );
}

const ORBITS = [
    { tilt: -28, wide: 80, tall: 59, time: 13, planets: [{ from: 0, size: 9.6, ring: true, colors: ["c", "#ffcf7a", "#e0762f"] }, { from: 0.52, size: 6, colors: ["a", "#e6f3ff", "#7da7e8"] }] },
    { tilt: 32, wide: 78, tall: 61, time: 17, planets: [{ from: 0.3, size: 8, colors: ["b", "#7dffd9", "#1d8fb8"] }] },
];

function Orbit() {
    const id = useArtId();
    return (
        <>
            {ORBITS.map(({ tilt, wide, tall, time, planets }, o) => (
                <Svg key={tilt}>
                    <defs>
                        {planets.map(({ from, colors: [name, light, dark] }) => (
                            <radialGradient key={from} id={`o${o}${from * 100}${id}`} cx="0.32" cy="0.28" r="0.85">
                                <stop offset="0" stopColor="#ffffff" />
                                <stop offset="0.34" style={{ stopColor: tint(name, light, 14) }} />
                                <stop offset="1" style={{ stopColor: shade(name, dark, 30) }} />
                            </radialGradient>
                        ))}
                    </defs>
                    <g transform={`rotate(${tilt})`}>
                        <ellipse rx={wide} ry={tall} fill="none" style={{ stroke: shade(o ? "b" : "a", o ? "#1c7f9c" : "#4d63d8", 30) }} strokeWidth="4.2" />
                        <ellipse rx={wide} ry={tall} fill="none" style={{ stroke: tint(o ? "b" : "a", o ? "#5fe6d0" : "#9fb4ff", 20) }} strokeWidth="2" />
                        <ellipse rx={wide} ry={tall} fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1" strokeDasharray="1.5 9" strokeLinecap="round" />
                        {planets.map(({ from, size, ring }) => (
                            <g key={from} className={em.orbit_x} style={{ "--reach": `${wide}px`, animationDuration: `${time / 2}s`, animationDelay: `${-from * time}s` }}>
                                <g className={em.orbit_y} style={{ "--reach": `${tall}px`, animationDuration: `${time / 2}s`, animationDelay: `${-from * time - time / 4}s` }}>
                                    <g transform={`rotate(${-tilt - 18})`}>
                                        {ring ? <path d="M-17 0 A17 5 0 0 1 17 0" fill="none" style={{ stroke: tint("c", "#ffe9b8", 30) }} strokeWidth="2.4" /> : null}
                                        <circle r={size} fill={`url(#o${o}${from * 100}${id})`} style={{ stroke: shade("b", "#2a2350", 60) }} strokeWidth="1.2" />
                                        {ring ? (
                                            <>
                                                <path d="M-7.4 -2.8 Q0 -0.6 7.4 -2.8 M-7.6 2.6 Q0 4.8 7.6 2.6" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.1" />
                                                <path d="M-17 0 A17 5 0 0 0 17 0" fill="none" style={{ stroke: shade("c", "#8a4a1c", 50) }} strokeWidth="3.8" />
                                                <path d="M-17 0 A17 5 0 0 0 17 0" fill="none" style={{ stroke: tint("c", "#ffe9b8", 30) }} strokeWidth="2.2" />
                                            </>
                                        ) : null}
                                    </g>
                                </g>
                            </g>
                        ))}
                    </g>
                </Svg>
            ))}
            <Svg>
                {[[18, 62, 4.6], [158, 66, 3.8], [196, 60, 4.4], [340, 66, 4], [90, 60, 3.4]].map(([deg, far, size], i) => (
                    <Glint key={deg} deg={deg} far={far} size={size} delay={i * 0.55} />
                ))}
            </Svg>
        </>
    );
}

const SPIRES = [
    [-6, 74, 6.4], [6, 65, 5], [-18, 62, 4.6],
    [112, 80, 7.6], [99, 69, 5.4], [125, 72, 6], [137, 62, 4.6], [88, 61, 4.4],
    [248, 80, 7.6], [261, 69, 5.4], [235, 72, 6], [223, 62, 4.6], [272, 61, 4.4],
    [180, 70, 6.6], [168, 61, 4.8], [192, 62, 5], [48, 63, 5], [312, 63, 5], [36, 58, 4], [324, 58, 4],
];

function Crystals() {
    const edge = shade("b", "#1c4f9e", 34);
    return (
        <>
        <Svg className={em.shadow}>
            {[...SPIRES].sort((a, b) => a[1] - b[1]).map(([deg, tip, half]) => (
                <g key={deg} transform={`rotate(${deg})`}>
                    <path d={`M${-half} -44 L${-half * 1.1} ${-tip + half * 1.7} L${-half * 0.2} ${-tip} L${half * 1.1} ${-tip + half * 1.35} L${half} -44 Z`} style={{ fill: tone("a", "#66d4ff"), stroke: edge }} strokeWidth="1.5" strokeLinejoin="round" />
                    <path d={`M${-half} -44 L${-half * 1.1} ${-tip + half * 1.7} L${-half * 0.2} ${-tip} L${-half * 0.36} -44 Z`} style={{ fill: tint("a", "#e4fbff", 72) }} />
                    <path d={`M${half} -44 L${half * 1.1} ${-tip + half * 1.35} L${-half * 0.2} ${-tip} L${half * 0.44} ${-tip + half * 2.1} L${half * 0.44} -44 Z`} style={{ fill: tone("b", "#3f8bee") }} />
                    <path d={`M${-half * 0.7} -46 V${-tip + half * 2}`} stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
                </g>
            ))}
            <circle r="53" fill="none" style={{ stroke: edge }} strokeWidth="4.6" />
            <circle r="53" fill="none" style={{ stroke: tint("a", "#c8f4ff", 50) }} strokeWidth="2.4" />
        </Svg>
        <Svg>
            <Glint deg={-7} far={71} size={6.4} />
            <Glint deg={111} far={74} size={7} delay={0.7} />
            <Glint deg={249} far={74} size={7} delay={1.4} />
            <Glint deg={180} far={64} size={5} delay={2} />
        </Svg>
        </>
    );
}

const BLAZE = [
    { count: 8, from: -76, step: 15.5, long: 50, fall: 3.2, wide: 8.4 },
    { count: 7, from: -68, step: 15.5, long: 36, fall: 2.4, wide: 7 },
    { count: 6, from: -60, step: 16, long: 22, fall: 1.4, wide: 5.8 },
];

const flamePlume = (long, wide) => `M0 ${n(wide * 0.3)} C${n(long * 0.22)} ${n(-wide * 1.1)}, ${n(long * 0.55)} ${n(-wide * 0.4)}, ${n(long)} ${n(-wide * 0.9)} C${n(long * 0.84)} ${n(-wide * 0.05)}, ${n(long * 0.9)} ${n(wide * 0.2)}, ${n(long * 0.72)} ${n(wide * 0.34)} C${n(long * 0.5)} ${n(wide * 0.95)}, ${n(long * 0.2)} ${n(wide)}, 0 ${n(wide * 0.3)} Z`;

function Phoenix() {
    const id = useArtId();
    const fires = [
        [shade("b", "#b3120a", 14), tone("b", "#ff4a12"), tone("a", "#ffa61f")],
        [tone("b", "#ff5a14"), tone("a", "#ffb52e"), tint("c", "#ffe88a", 26)],
        [tone("a", "#ffb52e"), tint("c", "#fff3b0", 40), "#ffffff"],
    ];
    const edge = shade("b", "#6d0a10", 52);
    return (
        <>
            <Svg cut={false}>
                <defs>
                    {fires.map((stops, r) => (
                        <linearGradient key={r} id={`f${r}${id}`} x1="1" x2="0" y1="0" y2="0">
                            {stops.map((color, i) => (
                                <stop key={i} offset={i / 2} style={{ stopColor: color }} />
                            ))}
                        </linearGradient>
                    ))}
                </defs>
                {[-26, -13, 0, 13, 26].map((turn, i) => {
                    const long = 38 - Math.abs(turn) * 0.42;
                    return (
                        <g key={turn} transform={`rotate(${turn}) translate(0 46) rotate(90)`}>
                            <g className={em.lick} style={{ animationDelay: `${-i * 0.31}s` }}>
                                <path d={flamePlume(long, 6)} fill={`url(#f0${id})`} style={{ stroke: edge }} strokeWidth="1.1" strokeLinejoin="round" />
                                <ellipse cx={long * 0.66} cy="-0.8" rx="4" ry="2.9" style={{ fill: tint("c", "#fff0a0", 30), stroke: edge }} strokeWidth="0.8" />
                                <circle cx={long * 0.67} cy="-0.8" r="1.7" style={{ fill: tone("glow", "#ff3d6a") }} />
                            </g>
                        </g>
                    );
                })}
            </Svg>
            {[1, -1].map((side) => (
                <Svg key={side} className={side > 0 ? em.beat : em.beat_back}>
                    <g transform={side < 0 ? "scale(-1 1)" : undefined}>
                        {BLAZE.map((row, r) =>
                            Array.from({ length: row.count }, (_, i) => (
                                <g key={`${r}${i}`} transform={`translate(${n(40 + i * 0.9)} ${n(-20 + i * 6)}) rotate(${n(row.from + i * row.step)})`}>
                                    <path d={flamePlume(row.long - i * row.fall, row.wide)} fill={`url(#f${r}${id})`} style={{ stroke: edge }} strokeWidth={r === 2 ? 0.8 : 1.1} strokeLinejoin="round" />
                                </g>
                            )),
                        )}
                    </g>
                </Svg>
            ))}
            <Svg cut={false}>
                {[[-70, 10, 0], [-58, -36, 0.8], [60, -30, 1.5], [72, 14, 0.4], [-24, 66, 1.9], [30, 64, 1.1]].map(([x, y, delay]) => (
                    <g key={x} transform={`translate(${x} ${y})`}>
                        <path className={em.ember} style={{ animationDelay: `${delay}s`, fill: tint("c", "#fff3a0", 20), stroke: tone("b", "#ff6a14") }} strokeWidth="0.8" d="M0 -3.4 C2.6 -0.6, 2.2 2.4, 0 2.8 C-2.2 2.4, -2.6 -0.6, 0 -3.4 Z" />
                    </g>
                ))}
            </Svg>
        </>
    );
}

const SKY = [
    [8, 57, 5], [31, 63, 3.6], [52, 57, 4.2], [73, 63, 5.4], [96, 57.6, 3.4], [116, 63, 4.4], [139, 57, 5], [161, 62.6, 3.6],
    [184, 57, 5.2], [207, 63, 3.8], [229, 57, 4.4], [251, 63, 5.4], [274, 57, 3.6], [296, 63, 4.6], [318, 57, 3.8], [340, 63, 4.4],
];

function Constellation() {
    const id = useArtId();
    const gold = tint("c", "#ffd97a", 14);
    const ink = shade("b", "#1b1f63", 72);
    return (
        <>
            <Svg className={em.shadow}>
                <defs>
                    <radialGradient id={`n${id}`} gradientUnits="userSpaceOnUse" r="73">
                        <stop offset="0.64" style={{ stopColor: shade("b", "#3b2fa8", 44) }} />
                        <stop offset="0.82" style={{ stopColor: ink }} />
                        <stop offset="1" style={{ stopColor: shade("b", "#0a0d33", 84) }} />
                    </radialGradient>
                    <linearGradient id={`g${id}`} x1="0" y1="0" x2="0.7" y2="1">
                        <stop offset="0" stopColor="#ffffff" />
                        <stop offset="0.35" style={{ stopColor: gold }} />
                        <stop offset="0.7" style={{ stopColor: shade("c", "#a8701a", 42) }} />
                        <stop offset="1" style={{ stopColor: gold }} />
                    </linearGradient>
                </defs>
                <circle r="70" fill={`url(#n${id})`} />
                <circle r="70" fill="none" style={{ stroke: shade("c", "#5a3600", 66) }} strokeWidth="5.4" />
                <circle r="70" fill="none" stroke={`url(#g${id})`} strokeWidth="3.6" />
                <circle r="53.4" fill="none" stroke={`url(#g${id})`} strokeWidth="2.6" />
                {span(4).map(({ deg }) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0 -70)`}>
                        <path d="M0 -9 L5.6 0 L0 9 L-5.6 0 Z" fill={`url(#g${id})`} style={{ stroke: shade("c", "#5a3600", 66) }} strokeWidth="1.3" strokeLinejoin="round" />
                        <path d="M0 -4 L2.6 0 L0 4 L-2.6 0 Z" style={{ fill: tone("glow", "#7ab8ff") }} />
                    </g>
                ))}
            </Svg>
            <Svg className={em.turn} style={{ "--time": "90s" }}>
                {span(72).map(({ deg, i }) => (
                    <path key={deg} d={`M0 -67.4 V${i % 6 ? -65.8 : -64.2}`} transform={`rotate(${deg})`} style={{ stroke: gold }} strokeWidth={i % 6 ? 0.7 : 1.3} />
                ))}
                {span(40, 4).map(({ deg, i }) => (
                    <circle key={deg} cx={n(spot(deg, 55 + ((i * 7) % 10))[0])} cy={n(spot(deg, 55 + ((i * 7) % 10))[1])} r={i % 3 ? 0.55 : 0.9} fill="#ffffff" fillOpacity="0.85" />
                ))}
                <path d={`M${SKY.map(([deg, far]) => pair(deg, far)).join("L")}Z`} fill="none" style={{ stroke: tint("a", "#a9c4ff", 30) }} strokeWidth="1.3" strokeLinejoin="round" />
                <path d={`M${pair(52, 57)} L${pair(96, 57.6)} M${pair(139, 57)} L${pair(184, 57)} M${pair(229, 57)} L${pair(274, 57)} M${pair(318, 57)} L${pair(8, 57)}`} fill="none" style={{ stroke: tint("a", "#a9c4ff", 30) }} strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="2 2" />
                {SKY.map(([deg, far, size], i) => {
                    const [x, y] = spot(deg, far);
                    return (
                        <g key={deg}>
                            <circle cx={n(x)} cy={n(y)} r={size * 0.95} style={{ fill: tone("a", "#7f9bff") }} fillOpacity="0.45" />
                            <path className={em.shimmer} style={{ animationDelay: `${((i * 0.43) % 2.6).toFixed(2)}s` }} d={star(x, y, size * 1.15, 0.24)} fill="#ffffff" />
                        </g>
                    );
                })}
            </Svg>
            <Svg>
                <g transform="rotate(38) translate(0 -60)">
                    <g className={em.shoot}>
                        <path d="M-26 0.8 L0 -1.4 L0 1.4 Z" fill="#ffffff" fillOpacity="0.8" />
                        <path d={star(0, 0, 5, 0.26)} fill="#ffffff" />
                    </g>
                </g>
            </Svg>
        </>
    );
}

const ART = {
    ribbon: Ribbon,
    wings: Wings,
    shield: Shield,
    gear: Gear,
    crown: Crown,
    sunburst: Sunburst,
    orbit: Orbit,
    crystal: Crystals,
    phoenix: Phoenix,
    constellation: Constellation,
};

export function EmblemArt({ kind, className, tint: colors }) {
    const Art = ART[kind];
    if (!Art) return null;
    return (
        <span className={className} style={colors} aria-hidden="true">
            <Art />
        </span>
    );
}
