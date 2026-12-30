import { useId } from "react";
import su from "./Suns.module.css";

const an = (role, fallback) => `var(--an-${role}, ${fallback})`;
const fill = (role, fallback) => ({ fill: an(role, fallback) });
const spin = (count, draw) => Array.from({ length: count }, (_, i) => draw((i * 360) / count, i));
const at = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
};

const FOUR = "M0 -1 L0.24 -0.24 L1 0 L0.24 0.24 L0 1 L-0.24 0.24 L-1 0 L-0.24 -0.24Z";
const Spark = ({ x, y, size, delay = 0, color = "#ffffff" }) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
        <path d={FOUR} fill={color} className={su.spark} style={{ animationDelay: `${delay}s` }} />
    </g>
);

function Moon({ streak }) {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const phase = ((Math.max(1, streak) - 1) % 8) / 8;
    return (
        <>
            <defs>
                <clipPath id={`m${id}`}>
                    <circle r="7.6" />
                </clipPath>
            </defs>
            <circle r="8.9" style={fill("dark", "#141a4a")} />
            <circle r="7.6" style={fill("light", "#fff0b8")} />
            <g clipPath={`url(#m${id})`}>
                <circle cx="-3" cy="-2.4" r="1.9" style={fill("mid", "#e3c878")} />
                <circle cx="2.8" cy="2.6" r="2.4" style={fill("mid", "#e3c878")} />
                <circle cx="3" cy="-4" r="1.1" style={fill("mid", "#e3c878")} />
                <circle cx="-3.4" cy="4" r="1.2" style={fill("mid", "#e3c878")} />
                <circle cx={13 - phase * 26} cy="-1" r="7.6" style={fill("dark", "#232b6e")} fillOpacity="0.94" />
            </g>
            <Spark x={-8} y={-7.4} size={2.3} />
            <Spark x={8.4} y={6.4} size={1.8} delay={1.1} />
        </>
    );
}

const Heart = () => (
    <g className={su.beat}>
        <path d="M0 9 C-7.4 3.4 -9.6 0.2 -9.6 -3.4 A4.9 4.9 0 0 1 0 -5.4 A4.9 4.9 0 0 1 9.6 -3.4 C9.6 0.2 7.4 3.4 0 9Z" style={{ ...fill("deep", "#f0315f"), stroke: an("dark", "#8d0f36") }} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M0 9 C7.4 3.4 9.6 0.2 9.6 -3.4 A4.9 4.9 0 0 0 7.8 -7.1 C8.6 -1 5.6 4 -3 6.6Z" style={fill("dark", "#b3123f")} fillOpacity="0.55" />
        <path d="M-7.4 -3.2 A3.2 3.2 0 0 1 -4.4 -6.4" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
    </g>
);

const Flame = () => (
    <>
        <path className={su.lick} d="M0.6 -10.4 C2 -6.6 7 -5.4 6.6 -0.4 C7.8 -1.2 8.2 -2.4 8.2 -3.6 C10.4 -0.8 10.6 8.8 0 9.4 C-10.6 8.8 -10.2 0.4 -6.6 -3.2 C-6.6 -1.8 -6 -0.8 -5 -0.2 C-5.2 -4.8 -0.6 -6 0.6 -10.4Z" style={{ ...fill("deep", "#f2470f"), stroke: an("dark", "#8c1408") }} strokeWidth="1.1" strokeLinejoin="round" />
        <path className={su.lick_in} d="M0.4 -3.6 C1.4 -1 4.6 0 4.2 3.4 C5.2 2.8 5.4 2 5.4 1.2 C7 4.6 4.6 8 0 8 C-4.8 8 -6.8 4 -4.2 0.8 C-4 2 -3.6 2.6 -2.8 3 C-3 0 -0.4 -0.8 0.4 -3.6Z" style={fill("mid", "#ffc328")} />
        <path className={su.lick} d="M0 2.4 C2.2 4.4 2.6 7.4 0 7.6 C-2.6 7.4 -2.2 4.4 0 2.4Z" style={fill("light", "#fff6cc")} />
    </>
);

const LEAF = "M0 0.4 C-5.6 -1 -6.4 -7.8 -3 -8.9 C-1.4 -9.4 -0.2 -8.4 0 -7 C0.2 -8.4 1.4 -9.4 3 -8.9 C6.4 -7.8 5.6 -1 0 0.4Z";
const Clover = () => (
    <g className={su.sway}>
        <path d="M0.4 0.6 Q1.2 5.6 4.8 9.6" fill="none" style={{ stroke: an("dark", "#0f5a26") }} strokeWidth="1.9" strokeLinecap="round" />
        {[45, 135, 225, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
                <path d={LEAF} style={{ ...fill("deep", "#2fae4e"), stroke: an("dark", "#0f5a26") }} strokeWidth="0.9" strokeLinejoin="round" />
                <path d="M0 -0.8 C-3.4 -2.4 -4.4 -6.6 -2.6 -7.6 C-1.4 -7.8 -0.6 -6.8 0 -5.2Z" style={fill("mid", "#7fe08c")} />
                <path d="M0 -0.6 V-5.6" style={{ stroke: an("light", "#d9ffd9") }} strokeWidth="0.6" strokeLinecap="round" />
            </g>
        ))}
        <circle cx="-4.6" cy="-5.8" r="1" fill="#ffffff" />
    </g>
);

const PETAL = "M0 6 C-4.4 2 -3.6 -4 0 -9 C3.6 -4 4.4 2 0 6Z";
const Lotus = () => (
    <g transform="scale(0.84)">
        <path d="M-10 6.4 Q0 11.4 10 6.4 Q6 4.4 0 4.6 Q-6 4.4 -10 6.4Z" style={{ ...fill("dark", "#1f9d6b"), stroke: an("dark", "#0a5a41") }} strokeWidth="0.7" />
        {[-74, 74, -48, 48, -24, 24, 0].map((deg, i) => (
            <g key={deg} transform={`translate(0 1.4) rotate(${deg} 0 5)`}>
                <g className={su.bloom} style={{ animationDelay: `${i * 0.08}s` }}>
                    <path d={PETAL} style={{ ...fill(i < 2 ? "deep" : i < 4 ? "mid" : "light", i < 2 ? "#e2508f" : i < 4 ? "#ff8dbd" : "#ffd3e6"), stroke: an("dark", "#a61d5e") }} strokeWidth="0.7" strokeLinejoin="round" />
                    <path d="M0 4 V-4.6" style={{ stroke: an("deep", "#f279ac") }} strokeWidth="0.5" strokeLinecap="round" />
                </g>
            </g>
        ))}
        <circle cy="4.4" r="1.5" style={fill("glow", "#ffe066")} />
    </g>
);

const Compass = () => (
    <>
        <circle r="9.6" style={fill("dark", "#6b3f12")} />
        <circle r="8.8" style={fill("mid", "#e0a83c")} />
        <circle r="7.5" style={{ ...fill("light", "#fff5d8"), stroke: an("dark", "#6b3f12") }} strokeWidth="0.6" />
        {spin(16, (deg) => <path key={deg} d={`M${at(deg, 6.9)} L${at(deg, deg % 45 ? 6.3 : 5.7)}`} style={{ stroke: an("dark", "#6b3f12") }} strokeWidth="0.5" />)}
        {[45, 135, 225, 315].map((deg) => <path key={deg} d={`M${at(deg, 5)} L${at(deg + 40, 1.4)} L0 0 L${at(deg - 40, 1.4)}Z`} style={fill("mid", "#c98f2a")} />)}
        <g className={su.needle}>
            {[0, 90, 180, 270].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                    <path d="M0 -7 L1.7 -1.7 L0 0Z" style={fill("dark", deg ? "#1f2a4d" : "#a3161f")} />
                    <path d="M0 -7 L-1.7 -1.7 L0 0Z" style={fill("deep", deg ? "#5b6fae" : "#f2505a")} />
                </g>
            ))}
            <circle r="1.2" style={{ ...fill("light", "#ffe9a8"), stroke: an("dark", "#6b3f12") }} strokeWidth="0.5" />
        </g>
    </>
);

const ARM = "M0 0 V-9 M0 -3.2 L-2.2 -5 M0 -3.2 L2.2 -5 M0 -6 L-2.3 -8 M0 -6 L2.3 -8";
const Snowflake = () => (
    <>
        <g className={su.turn}>
            {[[2.9, "dark", "#1267b0"], [1.5, "light", "#ffffff"]].map(([wide, role, color]) => (
                <g key={role} fill="none" style={{ stroke: an(role, color) }} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round">
                    {spin(6, (deg) => <path key={deg} d={ARM} transform={`rotate(${deg})`} />)}
                </g>
            ))}
            <path d={`M${spin(6, (deg) => at(deg + 30, 2.6)).join("L")}Z`} style={{ ...fill("mid", "#7fd0ff"), stroke: an("light", "#ffffff") }} strokeWidth="0.7" />
            {spin(6, (deg) => <circle key={deg} r="0.9" transform={`rotate(${deg + 30}) translate(0 -5)`} style={fill("deep", "#3ba4ee")} />)}
        </g>
        <Spark x={7.6} y={-7.4} size={2.4} />
        <Spark x={-8} y={6.6} size={1.9} delay={1} />
    </>
);

const Crown = () => (
    <>
        <path d="M-7 3.6 V-2 Q-3.4 -8 0 -4 Q3.4 -8 7 -2 V3.6Z" style={fill("deep", "#b3123f")} />
        <path d="M-7.8 6.6 L-9.8 -5.2 L-4.8 -0.6 L0 -9 L4.8 -0.6 L9.8 -5.2 L7.8 6.6Z" style={{ ...fill("mid", "#ffc72e"), stroke: an("dark", "#6b4200") }} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M-7.2 4 L-8.6 -3 L-4.8 1.2 L0 -6.6 V4Z" style={fill("light", "#fff0a8")} fillOpacity="0.75" />
        <path d="M-7.6 3.4 H7.6 L7.2 7.6 H-7.2Z" style={{ ...fill("deep", "#e08e00"), stroke: an("dark", "#6b4200") }} strokeWidth="1" strokeLinejoin="round" />
        {[[-4.6, "#35c8ff"], [4.6, "#35c8ff"], [0, "#ff3b5c"]].map(([x, color]) => (
            <path key={x} d={`M${x} 3.9 L${x + 1.7} 5.5 L${x} 7.1 L${x - 1.7} 5.5Z`} style={{ ...fill(x ? "light" : "glow", color), stroke: an("dark", "#6b4200") }} strokeWidth="0.5" />
        ))}
        {[[-9.8, -5.4], [0, -9], [9.8, -5.4]].map(([x, y]) => <circle key={x} cx={x * 0.94} cy={y} r="1.5" style={{ ...fill("light", "#fff6cf"), stroke: an("dark", "#6b4200") }} strokeWidth="0.7" />)}
        <Spark x={-4.6} y={-3.6} size={2.6} />
        <Spark x={6.6} y={0.6} size={2} delay={1.2} />
    </>
);

const FACE = ["..oooo..", ".oyyyyo.", "oywyyyyo", "oykyykyo", "oyyyyyyo", "oykyykyo", ".oykkyo.", "..oooo.."];
const FACE_COLORS = { o: ["dark", "#b34a00"], y: ["mid", "#ffc61a"], w: ["light", "#fff8cf"], k: ["dark", "#5c1f00"] };
const PixelSun = () => (
    <g shapeRendering="crispEdges">
        {[[-1.4, -10], [-1.4, 7.2], [-10, -1.4], [7.2, -1.4]].map(([x, y], i) => <rect key={i} x={x} y={y} width="2.8" height="2.8" style={fill("deep", "#ff7a00")} className={su.blink} />)}
        {[[-8.4, -8.4], [5.6, -8.4], [-8.4, 5.6], [5.6, 5.6]].map(([x, y], i) => <rect key={i} x={x} y={y} width="2.8" height="2.8" style={fill("light", "#ffe14d")} className={su.blink_late} />)}
        {FACE.flatMap((row, y) => [...row].map((c, x) => (FACE_COLORS[c] ? <rect key={`${x}-${y}`} x={-5.6 + x * 1.4} y={-5.6 + y * 1.4} width="1.42" height="1.42" style={fill(...FACE_COLORS[c])} /> : null)))}
    </g>
);

const CORONA = `M${spin(28, (deg, i) => `${at(deg, 6)} L${at(deg + 6.4, i % 7 === 0 ? 11.4 : i % 2 ? 8.2 : 9.6)}`).join(" L")}Z`;
const Corona = () => (
    <>
        <path d={CORONA} style={fill("deep", "#ff7a14")} className={su.turn} />
        <path d={CORONA} transform="scale(0.86) rotate(9)" style={fill("mid", "#ffd05a")} />
        <path d={CORONA} style={fill("light", "#fff3c4")} className={su.corona_in} />
        <circle r="6.6" style={fill("light", "#fff8dc")} />
        <circle r="6" fill="#0b0912" />
        <path d="M-3.4 -3.6 A5 5 0 0 1 1.4 -4.8" fill="none" stroke="#4a3f66" strokeWidth="0.9" strokeLinecap="round" />
        <g className={su.ring_glint}>
            <circle cx="4.5" cy="-4.5" r="2.7" style={fill("light", "#ffe9a0")} fillOpacity="0.55" />
            <path d={FOUR} transform="translate(4.5 -4.5) scale(4.4)" fill="#ffffff" />
        </g>
    </>
);

const Atom = () => (
    <>
        <circle r="6.4" style={fill("mid", "#28e0d2")} fillOpacity="0.22" className={su.breathe} />
        {[0, 60, 120].map((deg, i) => (
            <g key={deg} transform={`rotate(${deg})`}>
                <ellipse rx="9.6" ry="3.5" fill="none" style={{ stroke: an("dark", "#063b45") }} strokeWidth="2" />
                <ellipse rx="9.6" ry="3.5" fill="none" style={{ stroke: an(i === 1 ? "light" : "mid", ["#35e6d8", "#8fb4ff", "#ff8ad8"][i]) }} strokeWidth="1" />
                <g className={su.electron_y} style={{ animationDuration: `${1.8 + i * 0.5}s`, animationDelay: `${-(1.8 + i * 0.5) / 2 - i * 0.4}s` }}>
                    <g className={su.electron_x} style={{ animationDuration: `${1.8 + i * 0.5}s`, animationDelay: `${-i * 0.4}s` }}>
                        <circle r="1.7" style={{ ...fill("light", ["#d6fffb", "#e6eeff", "#ffe6f7"][i]), stroke: an("dark", "#063b45") }} strokeWidth="0.6" />
                    </g>
                </g>
            </g>
        ))}
        {[[-1.3, -0.9, "deep", "#ff4d79"], [1.4, -0.6, "mid", "#ffc247"], [0.1, 1.4, "deep", "#ff4d79"], [0, -0.1, "light", "#fff0c2"]].map(([x, y, role, color], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" style={{ ...fill(role, color), stroke: an("dark", "#5a0f2b") }} strokeWidth="0.45" />
        ))}
    </>
);

const ART = { moon: Moon, heart: Heart, flame: Flame, clover: Clover, lotus: Lotus, compass: Compass, snowflake: Snowflake, crown: Crown, pixelSun: PixelSun, corona: Corona, atom: Atom };

export function SunLook({ kind, streak = 1, size = 14, className = "" }) {
    const Sun = ART[kind];
    if (!Sun) return null;
    return (
        <svg className={`${su.sun} ${streak > 0 ? "" : su.asleep} ${className}`} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
            <Sun streak={streak} />
        </svg>
    );
}
