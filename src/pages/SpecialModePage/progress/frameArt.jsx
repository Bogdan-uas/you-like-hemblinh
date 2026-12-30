import { useId } from "react";
import fr from "./Frames.module.css";

const an = (role, fallback) => `var(--an-${role}, ${fallback})`;
const fill = (role, fallback) => ({ fill: an(role, fallback) });
const line = (role, fallback) => ({ stroke: an(role, fallback) });
const rad = (deg) => ((deg - 90) * Math.PI) / 180;
const spot = (deg, far) => [Math.cos(rad(deg)) * far, Math.sin(rad(deg)) * far];
const n = (v) => v.toFixed(2);
const poly = (points) => points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
const useArtId = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");
const span = (count, start = 0) => Array.from({ length: count }, (_, i) => ({ i, deg: start + (i * 360) / count }));

const arc = (far, from, to) => {
    const [x1, y1] = spot(from, far);
    const [x2, y2] = spot(to, far);
    return `M${n(x1)} ${n(y1)} A${far} ${far} 0 ${to - from > 180 ? 1 : 0} 1 ${n(x2)} ${n(y2)}`;
};

const wavy = (base, swing, waves, shift = 0, steps = 120) =>
    `${Array.from({ length: steps }, (_, i) => {
        const deg = (i / steps) * 360;
        const [x, y] = spot(deg, base + Math.sin((deg * waves * Math.PI) / 180 + shift) * swing);
        return `${i ? "L" : "M"}${n(x)} ${n(y)}`;
    }).join("")}Z`;

const Svg = ({ children, className = "", ...rest }) => (
    <svg viewBox="-50 -50 100 100" className={`${fr.svg} ${className}`} {...rest}>
        {children}
    </svg>
);

const Metal = ({ id, stops }) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-26" y1="-40" x2="26" y2="40">
        {stops.map(([role, color], i) => (
            <stop key={i} offset={i / (stops.length - 1)} style={{ stopColor: an(role, color) }} />
        ))}
    </linearGradient>
);

const Hoop = ({ id, stops, far = 41.4, wide = 7, edge = ["dark", "#6d4300"] }) => (
    <>
        <defs>
            <Metal id={id} stops={stops} />
        </defs>
        <circle r={far} fill="none" style={line(...edge)} strokeWidth={wide + 1.8} />
        <circle r={far} fill="none" stroke={`url(#${id})`} strokeWidth={wide} />
    </>
);

const Glint = ({ at: [x, y], size, delay = 0, color = "#ffffff" }) => (
    <path
        className={fr.glint}
        style={{ animationDelay: `${delay}s` }}
        d={`M${n(x)} ${n(y - size)} L${n(x + size * 0.22)} ${n(y - size * 0.22)} L${n(x + size)} ${n(y)} L${n(x + size * 0.22)} ${n(y + size * 0.22)} L${n(x)} ${n(y + size)} L${n(x - size * 0.22)} ${n(y + size * 0.22)} L${n(x - size)} ${n(y)} L${n(x - size * 0.22)} ${n(y - size * 0.22)} Z`}
        fill={color}
    />
);

const GOLD = [["light", "#fff3b0"], ["mid", "#ffcf3f"], ["dark", "#a86a00"], ["mid", "#ffd75c"], ["deep", "#c98506"]];

function Laurel({ sides }) {
    const leaves = [];
    for (let deg = 166; deg > (sides ? 128 : 34); deg -= 17.4) leaves.push(deg);
    return (
        <Svg className={fr.shadow}>
            {[1, -1].map((side) => (
                <g key={side} transform={side < 0 ? "scale(-1 1)" : undefined}>
                    <path d={arc(42.4, sides ? 118 : 36, 178)} fill="none" style={line("dark", "#7a4b00")} strokeWidth="2.6" strokeLinecap="round" />
                    {leaves.map((deg, i) =>
                        [1, 0].map((outer) => {
                            const [x, y] = spot(deg, 42.4);
                            const size = 0.78 + Math.sin(((i + 1) / (leaves.length + 1)) * Math.PI) * 0.26;
                            return (
                                <g key={`${deg}${outer}`} transform={`translate(${n(x)} ${n(y)}) rotate(${n(deg + (outer ? 44 : -26))}) scale(${n(outer ? size : size * 0.7)})`}>
                                    <path d="M0 0.6 C4.6 -3, 4.8 -10, 0 -15 C-4.8 -10, -4.6 -3, 0 0.6 Z" style={{ ...fill("deep", "#e39d06"), ...line("dark", "#7a4b00") }} strokeWidth="1.3" strokeLinejoin="round" />
                                    <path d="M0 0 C-4 -3.4, -4 -9.8, 0 -14 Z" style={fill("light", "#fff0a6")} />
                                </g>
                            );
                        }),
                    )}
                </g>
            ))}
            <path d="M0 42 L-8.6 37.4 V46.8 Z M0 42 L8.6 37.4 V46.8 Z" style={{ ...fill("mid", "#ff5570"), ...line("dark", "#8d1230") }} strokeWidth="1.2" strokeLinejoin="round" />
            <circle cy="42" r="2.7" style={{ ...fill("light", "#ffc2cc"), ...line("dark", "#8d1230") }} strokeWidth="1.1" />
        </Svg>
    );
}

const NEON_CLIPS = [45, 135, 225, 315];

function Neon() {
    const tubes = [
        { far: 43.6, wide: 2.9, color: ["deep", "#ff2fd6"], arcs: [[51, 129], [141, 219], [231, 309], [321, 399]] },
        { far: 38.7, wide: 2.1, color: ["mid", "#22e6ff"], arcs: [[7, 173], [187, 353]] },
    ];
    return (
        <Svg>
            <circle r="41.4" fill="none" style={{ stroke: an("lcd", "#160b28") }} strokeWidth="9.6" />
            {tubes.map(({ far, wide, color, arcs }) =>
                arcs.map(([from, to], i) => (
                    <g key={`${far}${from}`} className={i === 1 ? fr.buzz : undefined} fill="none" strokeLinecap="round">
                        <path d={arc(far, from, to)} style={line(...color)} strokeWidth={wide * 2.1} strokeOpacity="0.34" />
                        <path d={arc(far, from, to)} style={line(...color)} strokeWidth={wide} />
                        <path d={arc(far, from, to)} stroke="#ffffff" strokeWidth={wide * 0.34} strokeOpacity="0.95" />
                    </g>
                )),
            )}
            {NEON_CLIPS.map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                    <rect x="-2.6" y="-47" width="5.2" height="11" rx="1.4" fill="#d5d9ea" stroke="#3b3f5c" strokeWidth="1" />
                    <path d="M-1 -45.4 V-37.6" stroke="#ffffff" strokeWidth="1.1" />
                </g>
            ))}
        </Svg>
    );
}

const Rose = ({ deg, far = 41.6, size = 1 }) => {
    const [x, y] = spot(deg, far);
    return (
        <g transform={`translate(${n(x)} ${n(y)}) rotate(${deg}) scale(${size})`}>
            {[-52, 52].map((turn) => (
                <path key={turn} d="M0 0 C3.6 -3.4, 4 -8.4, 0 -12 C-4 -8.4, -3.6 -3.4, 0 0 Z" transform={`rotate(${turn}) translate(0 -2.4)`} style={{ ...fill("mid", "#58b947"), ...line("dark", "#1c4a18") }} strokeWidth="0.9" />
            ))}
            {span(5).map(({ deg: turn }) => (
                <path key={turn} d="M0 0.8 C5.4 -1, 5.6 -7.4, 0 -7.6 C-5.6 -7.4, -5.4 -1, 0 0.8 Z" transform={`rotate(${turn})`} style={{ ...fill("deep", "#c4143a"), ...line("dark", "#6b0520") }} strokeWidth="0.8" />
            ))}
            {span(4, 30).map(({ deg: turn }) => (
                <path key={turn} d="M0 0.6 C3.8 -0.8, 3.8 -5, 0 -5 C-3.8 -5, -3.8 -0.8, 0 0.6 Z" transform={`rotate(${turn})`} style={{ ...fill("glow", "#f4375e"), ...line("dark", "#8d0f30") }} strokeWidth="0.6" />
            ))}
            <path d="M-1.8 0.3 A1.9 1.9 0 1 1 0.6 1.7 A1.2 1.2 0 1 1 0 -0.6" fill="none" style={line("light", "#ffc0cc")} strokeWidth="0.8" strokeLinecap="round" />
        </g>
    );
};

function Thorns({ top }) {
    return (
        <Svg className={fr.shadow}>
            {[[0, "dark", "#1f4d1c", 3.6], [Math.PI, "deep", "#3b8a32", 3.2]].map(([shift, role, color, wide]) => (
                <g key={shift} fill="none">
                    <path d={wavy(41.4, 2.5, 9, shift)} style={line("dark", "#12300f")} strokeWidth={wide + 1.3} />
                    <path d={wavy(41.4, 2.5, 9, shift)} style={line(role, color)} strokeWidth={wide} />
                </g>
            ))}
            <path d={wavy(40.8, 2.5, 9, Math.PI)} fill="none" style={line("light", "#a5e08e")} strokeOpacity="0.75" strokeWidth="0.9" />
            {span(18, 10).map(({ deg, i }) => (
                <path key={deg} d={`M-2.2 0 C-0.6 -1.6, ${i % 2 ? 0.8 : -0.8} -3.4, ${i % 2 ? 2.4 : -2.4} -5.6 C${i % 2 ? 2.6 : 0.2} -3, 2.4 -1.4, 2.2 0 Z`} transform={`rotate(${deg}) translate(0 -43)`} style={{ ...fill("mid", "#c9b06a"), ...line("dark", "#4d3a12") }} strokeWidth="0.8" strokeLinejoin="round" />
            ))}
            <Rose deg={140} size={0.98} />
            <Rose deg={222} size={1.12} />
            {top ? null : <Rose deg={18} size={0.9} />}
            <Rose deg={318} size={top ? 0.78 : 0.7} />
            {top ? <Rose deg={42} size={0.78} /> : null}
        </Svg>
    );
}

const SHARDS = span(14).map(({ deg, i }) => ({ deg: deg + (i % 3) * 2.4 - 2, long: [10.4, 7, 9][i % 3], half: [4.6, 3.8, 4.2][i % 3] }));

function Crystal() {
    return (
        <>
            <Svg className={fr.shadow}>
                {SHARDS.map(({ deg, long, half }) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0 -36)`}>
                        <path d={`M${-half} 1 L${-half * 0.92} ${-long * 0.62} L${-half * 0.1} ${-long} L${half * 0.92} ${-long * 0.56} L${half} 1 Z`} style={{ ...fill("mid", "#6fd6ff"), ...line("dark", "#1666a8") }} strokeWidth="1.1" strokeLinejoin="round" />
                        <path d={`M${-half} 1 L${-half * 0.92} ${-long * 0.62} L${-half * 0.1} ${-long} L${-half * 0.28} 1 Z`} style={fill("light", "#e9fbff")} />
                        <path d={`M${half} 1 L${half * 0.92} ${-long * 0.56} L${-half * 0.1} ${-long} L${half * 0.46} 1 Z`} style={fill("deep", "#2f9fe6")} />
                    </g>
                ))}
                <circle r="37.2" fill="none" style={line("dark", "#1666a8")} strokeWidth="2.6" />
                <circle r="37.2" fill="none" style={line("light", "#eefcff")} strokeWidth="1.1" />
            </Svg>
            <Svg>
                <Glint at={spot(42, 44)} size={3.6} />
                <Glint at={spot(160, 45)} size={4.2} delay={0.7} />
                <Glint at={spot(255, 44)} size={3.6} delay={1.4} />
            </Svg>
        </>
    );
}

const TRACES = [[8, 40, 44], [68, 100, 39], [98, 128, 44], [188, 214, 39.4], [206, 246, 44], [248, 282, 39], [292, 328, 44.2]];

function Circuit() {
    return (
        <>
            <Svg className={fr.shadow}>
                <circle r="41.4" fill="none" style={{ stroke: an("mid", "#3ddc97") }} strokeWidth="9.6" />
                <circle r="41.4" fill="none" style={{ stroke: an("lcd", "#06281c") }} strokeWidth="8" />
                <g fill="none" style={line("deep", "#16a06a")} strokeWidth="1.1" strokeLinecap="round">
                    {TRACES.map(([from, to, far]) => {
                        const [x, y] = spot(to + 4, far > 41 ? far - 3.4 : far + 3.4);
                        return <path key={from} d={`${arc(far, from, to)} L${n(x)} ${n(y)}`} />;
                    })}
                </g>
                {TRACES.map(([from, to, far]) => (
                    <g key={from}>
                        <circle cx={n(spot(from, far)[0])} cy={n(spot(from, far)[1])} r="1.7" style={fill("light", "#ffd76b")} />
                        <circle cx={n(spot(to + 4, far > 41 ? far - 3.4 : far + 3.4)[0])} cy={n(spot(to + 4, far > 41 ? far - 3.4 : far + 3.4)[1])} r="1.5" style={fill("light", "#ffd76b")} />
                    </g>
                ))}
            </Svg>
            <Svg className={fr.turn} style={{ "--time": "5s" }}>
                {[0, 120, 240].map((from) => (
                    <g key={from} fill="none" strokeLinecap="round">
                        <path d={arc(41.5, from, from + 26)} style={line("mid", "#5dffb8")} strokeOpacity="0.4" strokeWidth="2.6" />
                        <path d={arc(41.5, from + 12, from + 26)} stroke="#eafff5" strokeWidth="1.4" />
                    </g>
                ))}
            </Svg>
            <Svg>
                {[52, 142, 218, 308].map((deg, i) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0 -41.4)`}>
                        {[-4.4, -1.5, 1.5, 4.4].map((x) => (
                            <path key={x} d={`M${x} -5.8 V5.8`} style={line("light", "#e4e9f2")} strokeWidth="1.3" />
                        ))}
                        <rect x="-6.4" y="-4.2" width="12.8" height="8.4" rx="1.2" fill="#14171f" stroke="#4a5264" strokeWidth="0.9" />
                        <rect x="-4.4" y="-2.2" width="5.4" height="1.5" rx="0.6" fill="#6f7a92" />
                        <circle cx="3.6" cy="1.2" r="1.3" className={fr.lamp} style={{ ...fill("glow", "#5dffb8"), animationDelay: `${i * 0.35}s` }} />
                    </g>
                ))}
            </Svg>
        </>
    );
}

const PAPERS = [[["deep", "#e5506f"], ["mid", "#ff9db1"]], [["mid", "#f2a72e"], ["light", "#ffdc84"]], [["dark", "#2a9d8f"], ["deep", "#86dccf"]], [["glow", "#4a7fe0"], ["light", "#abc8ff"]]];

function Origami() {
    return (
        <Svg className={fr.breathe}>
            {span(16).map(({ deg, i }) => {
                const [shade, face] = PAPERS[i % 4];
                return (
                    <g key={deg} strokeLinejoin="round">
                        <polygon points={poly([spot(deg - 4, 36), spot(deg + 5, 46), spot(deg + 25, 41), spot(deg + 21, 36)])} style={fill(...shade)} stroke="rgba(40, 20, 50, 0.45)" strokeWidth="0.7" />
                        <polygon points={poly([spot(deg - 4, 36), spot(deg + 5, 46), spot(deg + 13, 39.6)])} style={fill(...face)} />
                        <path d={`M${n(spot(deg + 5, 46)[0])} ${n(spot(deg + 5, 46)[1])} L${n(spot(deg + 13, 39.6)[0])} ${n(spot(deg + 13, 39.6)[1])}`} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.7" />
                    </g>
                );
            })}
        </Svg>
    );
}

const Blossom = ({ deg, far = 41.6, size = 1, turn = 0 }) => {
    const [x, y] = spot(deg, far);
    return (
        <g transform={`translate(${n(x)} ${n(y)}) scale(${size})`}>
            <g className={fr.sway} style={{ animationDelay: `${((deg % 70) / -20).toFixed(2)}s` }}>
                {span(5, turn).map(({ deg: petal, i }) => (
                    <path key={petal} d="M0 0 C-5.4 -2.6, -4.8 -8.6, -1.8 -8.8 L0 -7.4 L1.8 -8.8 C4.8 -8.6, 5.4 -2.6, 0 0 Z" transform={`rotate(${petal})`} style={{ ...fill(i % 2 ? "light" : "mid", i % 2 ? "#ffe3ec" : "#ffc3d5"), ...line("deep", "#e2648f") }} strokeWidth="0.8" strokeLinejoin="round" />
                ))}
                {span(5, turn + 36).map(({ deg: stamen }) => (
                    <path key={stamen} d="M0 0 V-3.2" transform={`rotate(${stamen})`} style={line("deep", "#d23f74")} strokeWidth="0.8" strokeLinecap="round" />
                ))}
                <circle r="1.5" style={fill("glow", "#ffd34d")} />
            </g>
        </g>
    );
};

function Sakura({ top }) {
    const twig = (from, to, far) => {
        const [x1, y1] = spot(from, 41.4);
        const [x2, y2] = spot(to, far);
        return `M${n(x1)} ${n(y1)} Q${n((x1 + x2) / 2 + 2)} ${n((y1 + y2) / 2 - 2)} ${n(x2)} ${n(y2)}`;
    };
    const twigs = [[62, 76, 47], [108, 94, 47], [196, 184, 47], [262, 276, 47], [292, 280, 46.6]];
    return (
        <>
            <Svg className={fr.shadow}>
                <path d={wavy(41.2, 1.1, 7, 0.6)} fill="none" style={line("dark", "#4b2a17")} strokeWidth="5" />
                <path d={wavy(41, 1.1, 7, 0.6)} fill="none" style={line("deep", "#8a5732")} strokeWidth="3.2" />
                <path d={wavy(39.9, 1, 7, 0.6)} fill="none" style={line("light", "#c79468")} strokeOpacity="0.8" strokeWidth="0.9" strokeDasharray="9 4 3 6" />
                {twigs.map(([from, to, far]) => (
                    <g key={from}>
                        <path d={twig(from, to, far)} fill="none" style={line("dark", "#4b2a17")} strokeWidth="1.8" strokeLinecap="round" />
                        <circle cx={n(spot(to, far)[0])} cy={n(spot(to, far)[1])} r="2.3" style={{ ...fill("mid", "#ff9dbd"), ...line("deep", "#c74678") }} strokeWidth="0.8" />
                    </g>
                ))}
            </Svg>
            <Svg>
                <Blossom deg={222} size={1.12} turn={10} />
                <Blossom deg={240} far={43.4} size={0.74} turn={40} />
                <Blossom deg={204} far={43} size={0.7} turn={26} />
                <Blossom deg={136} size={1.02} turn={30} />
                <Blossom deg={154} far={43} size={0.68} />
                <Blossom deg={top ? 44 : 30} size={0.86} turn={18} />
                <Blossom deg={top ? 316 : 344} size={top ? 0.8 : 0.64} turn={44} />
                {top ? null : <Blossom deg={322} size={0.84} turn={6} />}
            </Svg>
            <Svg>
                {[[-34, -14, 0], [22, -40, 1.3], [38, 8, 2.5]].map(([x, y, delay]) => (
                    <g key={x} transform={`translate(${x} ${y})`}>
                        <path className={fr.petal} style={{ ...fill("mid", "#ffb0c8"), animationDelay: `${delay}s` }} d="M0 0 C-3 -1.4, -2.8 -5, 0 -5.6 C2.8 -5, 3 -1.4, 0 0 Z" />
                    </g>
                ))}
            </Svg>
        </>
    );
}

function LiquidGold() {
    const id = useArtId();
    const drops = [[164, 5.4, 2.7], [183, 8.6, 3.3], [201, 4.4, 2.4]];
    return (
        <>
            <Svg className={fr.shadow}>
                <defs>
                    <Metal id={id} stops={GOLD} />
                </defs>
                {drops.map(([deg, long, wide]) => {
                    const [x, y] = spot(deg, 43);
                    return (
                        <g key={deg}>
                            <path d={`M${n(x - wide - 2)} ${n(y - 1)} C${n(x - wide)} ${n(y + 1)}, ${n(x - wide)} ${n(y + long * 0.6)}, ${n(x - wide)} ${n(y + long)} A${wide} ${wide} 0 0 0 ${n(x + wide)} ${n(y + long)} C${n(x + wide)} ${n(y + long * 0.6)}, ${n(x + wide)} ${n(y + 1)}, ${n(x + wide + 2)} ${n(y - 1)} Z`} style={{ ...fill("deep", "#e09a0a"), ...line("dark", "#6d4300") }} strokeWidth="1.1" />
                            <path d={`M${n(x - wide * 0.45)} ${n(y + 1)} V${n(y + long)}`} style={line("light", "#fff6c9")} strokeWidth="1.2" strokeLinecap="round" />
                        </g>
                    );
                })}
                <path d={wavy(41.4, 0.9, 6, 0.8)} fill="none" style={line("dark", "#6d4300")} strokeWidth="9.8" />
                <path d={wavy(41.4, 0.9, 6, 0.8)} fill="none" stroke={`url(#${id})`} strokeWidth="7.8" />
                <path d={wavy(43.2, 0.8, 6, 0.8)} fill="none" style={line("light", "#fffbe0")} strokeOpacity="0.85" strokeWidth="1" strokeDasharray="34 12 10 30 22 40" />
                <path d={wavy(38.8, 0.8, 6, 0.8)} fill="none" style={line("dark", "#8a5400")} strokeOpacity="0.5" strokeWidth="1.3" strokeDasharray="50 20 18 34" />
            </Svg>
            <Svg className={fr.turn} style={{ "--time": "7s" }}>
                {[[300, 52], [150, 30]].map(([from, long]) => (
                    <g key={from} fill="none" stroke="#ffffff" strokeLinecap="round">
                        <path d={arc(41.8, from, from + long)} strokeOpacity="0.42" strokeWidth="4.6" />
                        <path d={arc(42.2, from + 8, from + long - 8)} strokeOpacity="0.92" strokeWidth="1.9" />
                    </g>
                ))}
            </Svg>
            <Svg>
                {[[183, 8.6, 0], [164, 5.4, 1.2]].map(([deg, long, delay]) => (
                    <g key={deg} transform={`translate(${n(spot(deg, 43)[0])} ${n(spot(deg, 43)[1] + long + 2)})`}>
                        <path className={fr.drop} style={{ ...fill("mid", "#ffc93a"), ...line("dark", "#6d4300"), animationDelay: `${delay}s` }} strokeWidth="0.8" d="M0 -3 C2.6 0.6, 2.4 3, 0 3 C-2.4 3, -2.6 0.6, 0 -3 Z" />
                    </g>
                ))}
            </Svg>
        </>
    );
}

const Flake = ({ deg, far, size, delay }) => {
    const [x, y] = spot(deg, far);
    return (
        <g transform={`translate(${n(x)} ${n(y)}) scale(${size})`}>
            <g className={fr.flake} style={{ animationDelay: `${delay}s` }} fill="none" strokeLinecap="round">
                {[["dark", "#1c6fae", 3.1], ["light", "#ffffff", 1.4]].map(([role, color, wide]) => (
                    <path
                        key={role}
                        d={[0, 60, 120]
                            .map((turn) => {
                                const p = (r, d) => spot(turn + d, r).map(n).join(" ");
                                return `M${p(8, 0)} L${p(8, 180)} M${p(7, 30)} L${p(4.4, 0)} L${p(7, -30)} M${p(7, 210)} L${p(4.4, 180)} L${p(7, 150)}`;
                            })
                            .join(" ")}
                        style={line(role, color)}
                        strokeWidth={wide}
                    />
                ))}
            </g>
        </g>
    );
};

const ICICLES = [[118, 5], [130, 8], [141, 5.4], [152, 9.6], [164, 6.6], [176, 11], [188, 7], [200, 10], [212, 6], [224, 9], [236, 5.6]];

function Frost({ top }) {
    const id = useArtId();
    return (
        <>
            <Svg className={fr.shadow}>
                {ICICLES.map(([deg, long]) => {
                    const [x, y] = spot(deg, 43);
                    return (
                        <g key={deg}>
                            <path d={`M${n(x - 2.8)} ${n(y - 2)} L${n(x)} ${n(y + long)} L${n(x + 2.8)} ${n(y - 2)} Z`} style={{ ...fill("mid", "#8fdcff"), ...line("dark", "#2a86c6") }} strokeWidth="0.9" strokeLinejoin="round" />
                            <path d={`M${n(x - 2)} ${n(y - 2)} L${n(x)} ${n(y + long - 1)} L${n(x - 0.2)} ${n(y - 2)} Z`} fill="#ffffff" />
                        </g>
                    );
                })}
                <Hoop id={id} wide={7.4} edge={["dark", "#2a86c6"]} stops={[["light", "#ffffff"], ["mid", "#a9e6ff"], ["deep", "#4fb4ee"], ["light", "#dff6ff"], ["deep", "#5bbcf2"]]} />
                <g fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.9" strokeLinejoin="round">
                    {span(8, 14).map(({ deg, i }) => (
                        <path key={deg} d={`M${[spot(deg, 38), spot(deg + 5, 40.6), spot(deg + 2, 42.6), spot(deg + 8, 44.8)].map((p) => p.map(n).join(" ")).join("L")}${i % 2 ? `M${spot(deg + 5, 40.6).map(n).join(" ")}L${spot(deg + 11, 40).map(n).join(" ")}` : ""}`} />
                    ))}
                </g>
                {[[top ? 32 : -34, top ? 60 : 40], ...(top ? [[300, 328]] : [])].map(([from, to]) => (
                    <g key={from} fill="none" strokeLinecap="round">
                        <path d={arc(43.4, from, to)} style={line("dark", "#7cc0e6")} strokeWidth="6.2" />
                        <path d={arc(43.7, from, to)} stroke="#ffffff" strokeWidth="4.8" />
                    </g>
                ))}
            </Svg>
            <Svg>
                <Flake deg={top ? 134 : 58} far={42} size={0.92} delay={0} />
                <Flake deg={232} far={42} size={1.05} delay={-3} />
                <Flake deg={top ? 318 : 302} far={42} size={0.8} delay={-6} />
                <Glint at={spot(84, 44)} size={3} />
                <Glint at={spot(186, 42)} size={3.4} delay={0.8} />
                <Glint at={spot(274, 44)} size={3} delay={1.5} />
            </Svg>
        </>
    );
}

const hexagon = (size, turn = 0) => poly(span(6, turn).map(({ deg }) => spot(deg, size)));

function HexShield() {
    const id = useArtId();
    return (
        <>
            <Svg className={fr.shadow}>
                <defs>
                    <radialGradient id={id} cx="0.5" cy="0.2" r="0.95">
                        <stop offset="0" style={{ stopColor: an("light", "#bdf0ff") }} />
                        <stop offset="0.4" style={{ stopColor: an("mid", "#2bb3f5") }} />
                        <stop offset="1" style={{ stopColor: an("lcd", "#08315c") }} />
                    </radialGradient>
                </defs>
                <circle r="41.4" fill="none" style={{ stroke: an("lcd", "#06213f") }} strokeWidth="6.4" />
                <circle r="41.4" fill="none" style={line("mid", "#38c6ff")} strokeWidth="2.6" />
                {span(14).map(({ deg }) => (
                    <g key={deg} transform={`rotate(${n(deg)}) translate(0 -41)`}>
                        <polygon points={hexagon(7.6)} style={fill("lcd", "#06213f")} />
                        <polygon points={hexagon(6.6)} fill={`url(#${id})`} style={line("light", "#c9f3ff")} strokeWidth="0.9" />
                        <polygon points={hexagon(3.3)} fill="none" style={line("light", "#d9f8ff")} strokeOpacity="0.75" strokeWidth="0.8" />
                    </g>
                ))}
            </Svg>
            <Svg>
                {span(14).map(({ deg, i }) => (
                    <polygon key={deg} points={hexagon(6)} transform={`rotate(${n(deg)}) translate(0 -41)`} fill="#ffffff" className={fr.scan} style={{ animationDelay: `${((i / 14) * 2.1).toFixed(2)}s` }} />
                ))}
            </Svg>
        </>
    );
}

const COSMOS = [["dark", "#170a3a"], ["deep", "#4a1d9e"], ["mid", "#a43bf0"], ["glow", "#ff6ad5"], ["mid", "#7a4bff"], ["deep", "#2a49d8"], ["dark", "#0f1650"], ["deep", "#23a6e8"], ["mid", "#6d3df2"]];

function Galaxy({ top }) {
    const id = useArtId();
    const parts = 72;
    const colorAt = (part) => {
        const at = part * COSMOS.length;
        const from = Math.floor(at) % COSMOS.length;
        return `color-mix(in srgb, ${an(...COSMOS[from])} ${Math.round((1 - (at % 1)) * 100)}%, ${an(...COSMOS[(from + 1) % COSMOS.length])})`;
    };
    return (
        <>
            <Svg className={fr.shadow}>
                <circle r="41.4" fill="none" style={{ stroke: an("lcd", "#0b0524") }} strokeWidth="9.8" />
            </Svg>
            <Svg className={fr.turn} style={{ "--time": "16s" }}>
                {Array.from({ length: parts }, (_, i) => (
                    <path key={i} d={arc(41.4, (i * 360) / parts, ((i + 1) * 360) / parts + 0.6)} fill="none" style={{ stroke: colorAt(i / parts) }} strokeWidth="8" />
                ))}
                {[0, 90, 180, 270].map((from) => (
                    <path key={from} d={`M${spot(from, 38).map(n).join(" ")} Q${spot(from + 22, 40.4).map(n).join(" ")} ${spot(from + 46, 45).map(n).join(" ")} Q${spot(from + 20, 43).map(n).join(" ")} ${spot(from, 38).map(n).join(" ")} Z`} fill="#ffffff" fillOpacity="0.55" />
                ))}
                {span(22).map(({ deg, i }) => (
                    <circle key={deg} cx={n(spot(deg, 38.6 + ((i * 5) % 7) * 0.9)[0])} cy={n(spot(deg, 38.6 + ((i * 5) % 7) * 0.9)[1])} r={i % 4 ? 0.55 : 0.95} fill="#ffffff" />
                ))}
            </Svg>
            <Svg>
                <defs>
                    <radialGradient id={id} cx="0.32" cy="0.28" r="0.85">
                        <stop offset="0" style={{ stopColor: an("light", "#ffe9b8") }} />
                        <stop offset="0.5" style={{ stopColor: an("mid", "#ff9a4d") }} />
                        <stop offset="1" style={{ stopColor: an("dark", "#8a2a4f") }} />
                    </radialGradient>
                </defs>
                <Glint at={spot(top ? 38 : 22, 41)} size={4.4} />
                <Glint at={spot(150, 42)} size={3.4} delay={0.6} />
                <Glint at={spot(196, 40)} size={2.8} delay={1.2} />
                <Glint at={spot(300, 43)} size={3.2} delay={0.9} />
            </Svg>
            <Svg className={fr.turn} style={{ "--time": "26s" }}>
                <g transform={`translate(${spot(222, 42).map(n).join(" ")}) rotate(-24)`}>
                    <path d="M-10.4 0 A10.4 3.2 0 0 1 10.4 0" fill="none" style={line("light", "#ffe3a6")} strokeWidth="1.6" />
                    <circle r="6" fill={`url(#${id})`} style={line("lcd", "#2a0f2f")} strokeWidth="0.9" />
                    <path d="M-10.4 0 A10.4 3.2 0 0 0 10.4 0" fill="none" style={line("lcd", "#2a0f2f")} strokeWidth="2.8" />
                    <path d="M-10.4 0 A10.4 3.2 0 0 0 10.4 0" fill="none" style={line("light", "#ffe3a6")} strokeWidth="1.6" />
                </g>
                <circle cx={n(spot(62, 42.6)[0])} cy={n(spot(62, 42.6)[1])} r="3.1" style={{ ...fill("light", "#d7ecff"), ...line("lcd", "#1b2a55") }} strokeWidth="0.9" />
            </Svg>
        </>
    );
}

const PIXEL = 2.5;
const PIXEL_BODY = (() => {
    const half = 20;
    const kinds = { edge: [], light: [], mid: [], deep: [] };
    for (let y = -half; y < half; y++) {
        let run = null;
        for (let x = -half; x <= half; x++) {
            const cx = x + 0.5;
            const cy = y + 0.5;
            const far = Math.hypot(cx, cy);
            const inside = x < half && far >= 14.4 && far < 18.9;
            const kind = !inside ? null : far < 15.3 || far >= 17.9 ? "edge" : (cx + cy * 1.6) / far < -0.7 ? "light" : (cx + cy * 1.6) / far > 0.7 ? "deep" : "mid";
            if (run && run.kind !== kind) {
                kinds[run.kind].push(`M${run.x * PIXEL} ${y * PIXEL}h${(x - run.x) * PIXEL}v${PIXEL}h${-(x - run.x) * PIXEL}z`);
                run = null;
            }
            if (kind && !run) run = { kind, x };
        }
    }
    return kinds;
})();
const PIXEL_LAMPS = [["deep", "#ff3f6b"], ["light", "#ffe14d"], ["glow", "#37e0a0"], ["mid", "#4ea1ff"]];
const PIXEL_GEM = ["..kk..", ".kwak.", "kwaabk", "kaabbk", ".kabk.", "..kk.."];

function Pixel({ top }) {
    const snap = (v) => Math.round(v / PIXEL) * PIXEL;
    return (
        <>
            <Svg className={fr.shadow} shapeRendering="crispEdges">
                <path d={PIXEL_BODY.edge.join("")} style={fill("ink", "#1d1440")} />
                <path d={PIXEL_BODY.light.join("")} style={fill("light", "#c9b8ff")} />
                <path d={PIXEL_BODY.mid.join("")} style={fill("mid", "#7b5cf0")} />
                <path d={PIXEL_BODY.deep.join("")} style={fill("deep", "#4a2fb8")} />
            </Svg>
            <Svg shapeRendering="crispEdges">
                {span(16, 11.25).map(({ deg, i }) => {
                    const [x, y] = spot(deg, 41.4).map((v) => snap(v - PIXEL));
                    const color = PIXEL_LAMPS[i % 4];
                    return (
                        <g key={deg}>
                            <rect x={x} y={y} width={PIXEL * 2} height={PIXEL * 2} style={{ ...fill("ink", "#1d1440") }} />
                            <rect x={x} y={y} width={PIXEL * 2} height={PIXEL * 2} className={fr.chase} style={{ ...fill(...color), animationDelay: `${(-1.6 + (i % 4) * 0.4).toFixed(1)}s` }} />
                            <rect x={x} y={y} width={PIXEL} height={PIXEL} fill="#ffffff" className={fr.chase} style={{ animationDelay: `${(-1.6 + (i % 4) * 0.4).toFixed(1)}s` }} />
                        </g>
                    );
                })}
                {[top ? 45 : 0, 135, 225, ...(top ? [315] : [])].map((deg, g) => {
                    const [x, y] = spot(deg, 41.4).map((v) => snap(v - PIXEL * 3));
                    return PIXEL_GEM.map((row, r) =>
                        [...row].map((c, k) =>
                            c === "." ? null : (
                                <rect key={`${g}${r}${k}`} x={x + k * PIXEL} y={y + r * PIXEL} width={PIXEL + 0.05} height={PIXEL + 0.05} style={c === "k" ? fill("ink", "#1d1440") : c === "w" ? { fill: "#ffffff" } : c === "a" ? fill("glow", ["#ff5f8f", "#3fe0ff", "#ffd23f", "#5dffb0"][g]) : fill("deep", ["#c4215a", "#1f8fd6", "#e08a00", "#14a86b"][g])} />
                            ),
                        ),
                    );
                })}
            </Svg>
        </>
    );
}

const tongue = (base, tip, half, lean) => {
    const p = (deg, far) => spot(deg, far).map(n).join(" ");
    return `M${p(-half, base)} C${p(-half * 0.7, base + (tip - base) * 0.45)}, ${p(lean - half * 0.2, base + (tip - base) * 0.6)}, ${p(lean, tip)} C${p(lean + half * 0.25, base + (tip - base) * 0.5)}, ${p(half * 0.95, base + (tip - base) * 0.4)}, ${p(half, base)} Z`;
};

function SolarFlare() {
    const id = useArtId();
    const layers = [
        { count: 9, tip: [48.4, 45.6], half: 19, lean: 13, color: ["dark", "#d42a00"], time: "24s" },
        { count: 11, tip: [46.6, 44.2], half: 15, lean: -10, color: ["deep", "#ff7a00"], time: "-17s" },
        { count: 13, tip: [44.6, 42.8], half: 12, lean: 7, color: ["mid", "#ffc21f"], time: "12s" },
    ];
    return (
        <>
            <Svg className={fr.shadow}>
                <circle r="39.4" fill="none" style={line("dark", "#8f1500")} strokeWidth="8.4" />
                <circle r="39" fill="none" style={line("deep", "#ff6a00")} strokeWidth="6.8" />
            </Svg>
            {layers.map(({ count, tip, half, lean, color, time }) => (
                <Svg key={count} className={time[0] === "-" ? fr.turn_back : fr.turn} style={{ "--time": time.replace("-", "") }}>
                    {span(count).map(({ deg, i }) => (
                        <path key={deg} d={tongue(34.5, tip[i % 2], half, lean)} transform={`rotate(${n(deg)})`} style={fill(...color)} />
                    ))}
                </Svg>
            ))}
            <Svg>
                <defs>
                    <Metal id={id} stops={[["light", "#fffbe0"], ["mid", "#ffd84a"], ["light", "#fff3b0"], ["deep", "#ff9a1a"], ["light", "#fff7cf"]]} />
                </defs>
                <circle r="36.8" fill="none" stroke={`url(#${id})`} strokeWidth="3" />
                <circle r="37.1" fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.9" />
                {[128, 236, 312].map((deg, i) => (
                    <g key={deg} transform={`rotate(${deg}) translate(0 -37)`} className={fr.lamp} style={{ animationDelay: `${i * 0.7}s` }} fill="none" strokeLinecap="round">
                        <path d="M-5.6 0 C-6.4 -11, 6.4 -11, 5.6 0" style={line("dark", "#b91f00")} strokeWidth="3" />
                        <path d="M-5.6 0 C-6.4 -11, 6.4 -11, 5.6 0" style={line("light", "#fff1a0")} strokeWidth="1.5" />
                    </g>
                ))}
            </Svg>
            <Svg className={fr.turn} style={{ "--time": "9s" }}>
                {[20, 142, 268].map((deg) => (
                    <circle key={deg} cx={n(spot(deg, 46)[0])} cy={n(spot(deg, 46)[1])} r="1.5" style={{ ...fill("light", "#fff6c4"), ...line("deep", "#ff7a00") }} strokeWidth="0.7" />
                ))}
            </Svg>
        </>
    );
}

const ART = {
    laurel: Laurel,
    neon: Neon,
    thorns: Thorns,
    crystal: Crystal,
    circuit: Circuit,
    origami: Origami,
    sakura: Sakura,
    liquidGold: LiquidGold,
    frost: Frost,
    hexShield: HexShield,
    galaxy: Galaxy,
    pixel: Pixel,
    solarFlare: SolarFlare,
};

export function FrameArt({ kind, tint, top, sides }) {
    const Art = ART[kind];
    if (!Art) return null;
    return (
        <span className={fr.art} style={tint} aria-hidden="true">
            <Art top={top} sides={sides} />
        </span>
    );
}
