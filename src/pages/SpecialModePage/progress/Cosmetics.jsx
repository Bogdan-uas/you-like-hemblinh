import { useEffect, useId, useMemo, useRef } from "react";
import { FaCheck, FaSignature } from "react-icons/fa6";
import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import { calendarClassOf, chipClassOf, trailClassesOf } from "./cosmeticLooks.js";
import { cosmeticById } from "./skillTree.js";
import { PANTHEON_SPECTRUM } from "./skillTreeData.js";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { FlameSkin } from "../components/flameSkin.js";
import { ShowcasePreview } from "./Showcase.jsx";

const rand = (i) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};

const around = (count, radius, cx = 50, cy = 50, start = -90) =>
    Array.from({ length: count }, (_, i) => {
        const a = ((start + (i * 360) / count) * Math.PI) / 180;
        return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius, deg: start + (i * 360) / count + 90, i };
    });

const an = (role, fallback) => `var(--an-${role}, ${fallback})`;

const LaurelSide = ({ flip }) => (
    <g transform={flip ? "translate(100 0) scale(-1 1)" : undefined}>
        <path d="M50 94 C 24 90, 8 70, 10 40" fill="none" style={{ stroke: an("dark", "#b8860b") }} strokeWidth="2.2" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
            const t = 0.12 + i * 0.15;
            const ang = 100 + t * 95;
            const r = 41;
            const x = 50 + Math.cos((ang * Math.PI) / 180) * r;
            const y = 52 + Math.sin((ang * Math.PI) / 180) * r;
            return <ellipse key={i} cx={x} cy={y} rx="4.4" ry="9" style={{ fill: i % 2 ? an("mid", "#ffd34d") : an("deep", "#f5b700"), stroke: an("dark", "#9a6b00") }} strokeWidth="0.8" transform={`rotate(${ang + 60} ${x} ${y})`} />;
        })}
    </g>
);

const FRAME_SVGS = {
    wendelChest: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="45" fill="none" stroke="#2b2560" strokeWidth="4.2" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="#5b4bd6" strokeWidth="1.2" strokeDasharray="2 5" />
            <circle cx="50" cy="50" r="41" fill="none" stroke="#e8c36a" strokeWidth="1.1" />
            {around(7, 45, 50, 50, -10).map(({ x, y, i }) => (
                <path key={i} d={`M${x} ${y - 3.2} L${x + 0.9} ${y - 0.9} L${x + 3.2} ${y} L${x + 0.9} ${y + 0.9} L${x} ${y + 3.2} L${x - 0.9} ${y + 0.9} L${x - 3.2} ${y} L${x - 0.9} ${y - 0.9} Z`} fill="#ffe39a" className={cos.twinkle} style={{ animationDelay: `${(i * 0.31).toFixed(2)}s` }} />
            ))}
            <path d="M3 77 a10.5 10.5 0 1 0 12.5 -14 a8.4 8.4 0 1 1 -12.5 14 z" fill="#ffe39a" stroke="#c48a1f" strokeWidth="0.8" />
            <g transform="translate(73 14) rotate(30)">
                <path d="M-13 0 C -9 -8, -5 -17, 1 -25 C 4 -29, 9 -31, 13 -30 C 9 -27, 6 -23, 5 -18 C 7 -12, 10 -6, 13 0 Z" fill="#3b2f8f" stroke="#1f1850" strokeWidth="0.9" />
                <path d="M-11 -3 C -4 -5, 5 -5, 12 -3 L 12.6 0 C 5 -2, -4 -2, -11.6 0 Z" fill="#e8c36a" />
                <ellipse cx="0" cy="0.6" rx="17" ry="3.6" fill="#2b2560" stroke="#1f1850" strokeWidth="0.8" />
                <path d="M-2 -12 a3.4 3.4 0 1 0 3 -5 a2.6 2.6 0 1 1 -3 5 z" fill="#ffe39a" />
                <circle cx="13.5" cy="-30" r="2.2" fill="#ffe39a" className={cos.twinkle} />
            </g>
        </svg>
    ),
    pantheon: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="41.6" fill="none" style={{ stroke: an("deep", "#d8b24a") }} strokeWidth="1.8" />
            <circle cx="50" cy="50" r="47.6" fill="none" stroke="#fbf8f1" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="48.8" fill="none" style={{ stroke: an("deep", "#d8b24a") }} strokeWidth="0.7" />
            {around(8, 44.6).map(({ x, y, deg, i }) => (
                <g key={i} transform={`rotate(${deg} ${x} ${y})`}>
                    <rect x={x - 2.5} y={y - 3.4} width="5" height="6.8" fill="#fbf8f1" stroke="#a89a7e" strokeWidth="0.5" />
                    <path d={`M${x - 0.9} ${y - 3}V${y + 3}M${x + 0.9} ${y - 3}V${y + 3}`} stroke="#c9bfa8" strokeWidth="0.45" />
                    <rect x={x - 3.4} y={y - 4.7} width="6.8" height="1.6" rx="0.4" style={{ fill: an("deep", "#d8b24a") }} />
                    <rect x={x - 3.4} y={y + 3.2} width="6.8" height="1.4" rx="0.4" style={{ fill: an("deep", "#d8b24a") }} />
                </g>
            ))}
            {around(8, 44.6, 50, 50, -67.5).map(({ x, y, i }) => (
                <circle key={i} cx={x} cy={y} r="1.9" fill={PANTHEON_SPECTRUM[i]} stroke="#ffffff" strokeWidth="0.5" className={cos.twinkle} style={{ animationDelay: `${(i * 0.225).toFixed(3)}s` }} />
            ))}
        </svg>
    ),
    laurel: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <LaurelSide />
            <LaurelSide flip />
            <circle cx="50" cy="94" r="3.4" style={{ fill: an("mid", "#ffd34d"), stroke: an("dark", "#9a6b00") }} strokeWidth="0.8" />
        </svg>
    ),
    neon: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="44" fill="none" style={{ stroke: an("deep", "#ff3df2") }} strokeWidth="3.4" className={cos.neon_a} />
            <circle cx="50" cy="50" r="38.5" fill="none" style={{ stroke: an("mid", "#3df5ff") }} strokeWidth="2" className={cos.neon_b} />
        </svg>
    ),
    crystal: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            {around(12, 0).map(({ i }) => {
                const a1 = ((i * 30 - 90) * Math.PI) / 180;
                const a2 = (((i + 1) * 30 - 90) * Math.PI) / 180;
                const am = (((i + 0.5) * 30 - 90) * Math.PI) / 180;
                const p = (a, r) => `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
                return <polygon key={i} points={`${p(a1, 37)} ${p(am, 48)} ${p(a2, 37)}`} style={{ fill: i % 2 ? an("mid", "#9be7ff") : an("deep", "#4fc3f7"), stroke: an("light", "#e1f8ff") }} strokeWidth="0.8" opacity="0.95" />;
            })}
        </svg>
    ),
    circuit: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="41" fill="none" style={{ stroke: an("deep", "#19d48a") }} strokeWidth="1.6" />
            {around(8, 41).map(({ x, y, deg, i }) => (
                <g key={i} transform={`rotate(${deg - 90} ${x} ${y})`}>
                    <line x1={x} y1={y} x2={x + 7} y2={y} style={{ stroke: an("deep", "#19d48a") }} strokeWidth="1.6" />
                    <circle cx={x + 8.5} cy={y} r="2" style={{ fill: an("lcd", "#0b1f17"), stroke: an("mid", "#5dffb8") }} strokeWidth="1.2" />
                </g>
            ))}
            <circle cx="50" cy="50" r="45" fill="none" style={{ stroke: an("mid", "#5dffb8") }} strokeWidth="1.4" strokeDasharray="3 7" className={cos.spin_slow} />
        </svg>
    ),
    origami: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            {around(8, 43).map(({ x, y, deg, i }) => (
                <g key={i} transform={`rotate(${deg} ${x} ${y})`}>
                    <polygon points={`${x - 7},${y + 4} ${x},${y - 8} ${x},${y + 4}`} style={{ fill: i % 2 ? an("deep", "#ff8fab") : an("mid", "#7ec8e3") }} />
                    <polygon points={`${x},${y + 4} ${x},${y - 8} ${x + 7},${y + 4}`} style={{ fill: i % 2 ? an("mid", "#ffc2d1") : an("light", "#bde4f4") }} />
                </g>
            ))}
        </svg>
    ),
    liquidGold: () => (
        <>
            <span className={cos.gold_ring} />
            <span className={cos.gold_drip} style={{ left: "38%" }} />
            <span className={cos.gold_drip} style={{ left: "58%", animationDelay: "0.9s" }} />
        </>
    ),
    frost: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="41" fill="none" style={{ stroke: an("mid", "#bfefff") }} strokeWidth="2" opacity="0.8" />
            {around(10, 41).map(({ x, y, deg, i }) => (
                <g key={i} transform={`rotate(${deg} ${x} ${y})`} style={{ stroke: an("deep", "#e8fbff") }} strokeWidth="1.3" strokeLinecap="round">
                    <line x1={x} y1={y} x2={x} y2={y - (i % 2 ? 9 : 6)} />
                    <line x1={x} y1={y - 4} x2={x - 3} y2={y - 7} />
                    <line x1={x} y1={y - 4} x2={x + 3} y2={y - 7} />
                </g>
            ))}
            {around(5, 47, 50, 50, -60).map(({ x, y, i }) => (
                <circle key={`s${i}`} cx={x} cy={y} r="1.8" className={cos.twinkle} style={{ fill: an("glow", "#ffffff"), animationDelay: `${i * 0.37}s` }} />
            ))}
        </svg>
    ),
    galaxy: () => (
        <>
            <span className={cos.galaxy_ring} />
            <svg viewBox="0 0 100 100" className={cos.frame_svg}>
                {around(9, 46, 50, 50, -75).map(({ x, y, i }) => (
                    <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 2} className={cos.twinkle} style={{ fill: an("glow", "#ffffff"), animationDelay: `${i * 0.29}s` }} />
                ))}
            </svg>
        </>
    ),
    pixel: () => (
        <svg viewBox="0 0 24 24" className={`${cos.frame_svg} ${cos.pixelated}`} shapeRendering="crispEdges">
            {[
                [8, 0], [10, 0], [12, 0], [14, 0], [5, 1], [6, 1], [16, 1], [17, 1], [3, 2], [19, 2], [2, 3], [20, 3], [1, 5], [21, 5], [1, 6], [21, 6],
                [0, 8], [22, 8], [0, 10], [22, 10], [0, 12], [22, 12], [0, 14], [22, 14], [1, 16], [21, 16], [1, 17], [21, 17], [2, 19], [20, 19], [3, 20], [19, 20],
                [5, 21], [6, 21], [16, 21], [17, 21], [8, 22], [10, 22], [12, 22], [14, 22],
            ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="2" height="2" className={i % 5 === 0 ? cos.blink : undefined} style={{ fill: PIXEL_COLORS[i % 4], ...(i % 5 === 0 ? { animationDelay: `${(i % 7) * 0.2}s` } : null) }} />
            ))}
        </svg>
    ),
    thorns: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="43" fill="none" style={{ stroke: an("dark", "#2d5a27") }} strokeWidth="2.6" />
            {around(18, 43).map(({ x, y, deg, i }) => (
                <polygon key={i} points={`${x - 1.6},${y} ${x + 1.6},${y} ${x},${y - (i % 2 ? 4.6 : 3.4)}`} style={{ fill: an("deep", "#3f7a35") }} transform={`rotate(${deg} ${x} ${y})`} />
            ))}
            {around(3, 43, 50, 50, -130).map(({ x, y, i }) => (
                <g key={`r${i}`}>
                    <ellipse cx={x - 4.5} cy={y + 2.5} rx="3.4" ry="1.7" style={{ fill: an("mid", "#4caf50") }} transform={`rotate(-30 ${x - 4.5} ${y + 2.5})`} />
                    <ellipse cx={x + 4.5} cy={y + 2.5} rx="3.4" ry="1.7" style={{ fill: an("mid", "#4caf50") }} transform={`rotate(30 ${x + 4.5} ${y + 2.5})`} />
                    <g className={cos.pulse} style={{ animationDelay: `${i * 0.7}s` }}>
                        <circle cx={x} cy={y} r="5.4" style={{ fill: an("deep", "#c81e3c"), stroke: an("dark", "#7a0f1c") }} strokeWidth="0.7" />
                        <circle cx={x + 0.5} cy={y - 0.4} r="3.4" style={{ fill: an("glow", "#e63950") }} />
                        <circle cx={x - 0.2} cy={y + 0.2} r="1.6" style={{ fill: an("dark", "#8a0f24") }} />
                    </g>
                </g>
            ))}
        </svg>
    ),
    sakura: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="44" fill="none" style={{ stroke: an("dark", "#8b5a2b") }} strokeWidth="1.8" strokeDasharray="18 5 9 4" strokeLinecap="round" />
            {around(7, 44, 50, 50, -90).map(({ x, y, i }) => (
                <g key={i} className={cos.spin_slow} style={{ animationDuration: `${10 + (i % 3) * 3}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
                    {[0, 72, 144, 216, 288].map((r) => (
                        <ellipse key={r} cx={x} cy={y - 3.6} rx="2.6" ry="3.9" style={{ fill: i % 2 ? an("light", "#ffc4d6") : an("mid", "#ffb0c8"), stroke: an("deep", "#ff7aa2") }} strokeWidth="0.5" transform={`rotate(${r} ${x} ${y})`} />
                    ))}
                    <circle cx={x} cy={y} r="1.5" style={{ fill: an("glow", "#ffd34d") }} />
                </g>
            ))}
            {around(4, 49, 50, 50, -45).map(({ x, y, i }) => (
                <ellipse key={`p${i}`} cx={x} cy={y} rx="1.4" ry="2.2" className={cos.twinkle} style={{ fill: an("mid", "#ffc4d6"), animationDelay: `${i * 0.45}s` }} />
            ))}
        </svg>
    ),
    hexShield: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="44" fill="none" style={{ stroke: an("deep", "#38bdf8") }} strokeWidth="1" opacity="0.6" />
            {around(14, 44).map(({ x, y, deg, i }) => (
                <polygon
                    key={i}
                    points={around(6, 5.4, x, y, 0).map((p) => `${p.x},${p.y}`).join(" ")}
                    strokeWidth="1"
                    transform={`rotate(${deg} ${x} ${y})`}
                    className={cos.hex_cell}
                    style={{ fill: `color-mix(in srgb, ${an("deep", "#38bdf8")} 22%, transparent)`, stroke: an("mid", "#7dd3fc"), animationDelay: `${(i * 0.18) % 2.5}s` }}
                />
            ))}
        </svg>
    ),
    solarFlare: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <g className={cos.spin_slow} style={{ animationDuration: "18s" }}>
                {around(16, 40).map(({ x, y, deg, i }) => (
                    <polygon key={i} points={`${x - 3},${y} ${x + 3},${y} ${x},${y - (i % 2 ? 9 : 13)}`} style={{ fill: i % 2 ? an("mid", "#ffb000") : an("deep", "#ff7a00") }} transform={`rotate(${deg} ${x} ${y})`} />
                ))}
            </g>
            <g className={cos.spin_slow} style={{ animationDuration: "11s", animationDirection: "reverse" }}>
                {around(8, 41, 50, 50, -78).map(({ x, y, deg, i }) => (
                    <polygon key={i} points={`${x - 2},${y} ${x + 2},${y} ${x},${y - 7}`} style={{ fill: an("light", "#ffe066") }} transform={`rotate(${deg} ${x} ${y})`} />
                ))}
            </g>
            <circle cx="50" cy="50" r="40" fill="none" style={{ stroke: an("mid", "#ffcf40") }} strokeWidth="3.2" className={cos.flare_ring} />
        </svg>
    ),
};

const PIXEL_COLORS = [an("deep", "#ff4d6d"), an("mid", "#ffd23f"), an("dark", "#3bceac"), an("glow", "#5b8cff")];

export function FrameDecor({ kind, tint }) {
    const Frame = FRAME_SVGS[kind];
    if (!Frame) return null;
    return (
        <span className={`${cos.frame} ${cos[`frame_${kind}`] ?? ""}`} style={tint} aria-hidden="true">
            <Frame />
        </span>
    );
}

export function PantheonCrown({ className = "" }) {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (
        <svg viewBox="0 0 40 26" className={`${cos.pantheon_crown} ${className}`} aria-hidden="true">
            <defs>
                <linearGradient id={`pg${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff6cf" />
                    <stop offset="0.55" stopColor="#e9c55a" />
                    <stop offset="1" stopColor="#a8780f" />
                </linearGradient>
                <linearGradient id={`ps${id}`} x1="0" y1="0" x2="1" y2="0">
                    {PANTHEON_SPECTRUM.map((color, i) => (
                        <stop key={color} offset={(i / (PANTHEON_SPECTRUM.length - 1)).toFixed(3)} stopColor={color} />
                    ))}
                </linearGradient>
                <clipPath id={`pc${id}`}>
                    <path d="M4 23.5 L2.2 7.5 L11.5 14.5 L20 3 L28.5 14.5 L37.8 7.5 L36 23.5 Z" />
                </clipPath>
            </defs>
            <path d="M4 23.5 L2.2 7.5 L11.5 14.5 L20 3 L28.5 14.5 L37.8 7.5 L36 23.5 Z" fill={`url(#pg${id})`} stroke="#6b4a08" strokeWidth="1.1" strokeLinejoin="round" />
            <rect x="4.2" y="18.4" width="31.6" height="5" rx="1.2" fill={`url(#ps${id})`} stroke="#6b4a08" strokeWidth="0.8" />
            <g clipPath={`url(#pc${id})`}>
                <rect x="-6" y="-4" width="5" height="34" fill="#ffffff" fillOpacity="0.75" transform="skewX(-20)" className={cos.crown_glint} />
            </g>
            {[[2.2, 7.5, 0], [20, 3, 4], [37.8, 7.5, 7]].map(([x, y, c]) => (
                <circle key={x} cx={x} cy={y} r="2.3" fill={PANTHEON_SPECTRUM[c]} stroke="#6b4a08" strokeWidth="0.7" />
            ))}
        </svg>
    );
}

export function LookNumber({ level, look, className = "", tint }) {
    return (
        <span className={`${css.lvnum} ${cos.num} ${cos[`num_${look}`] ?? ""} ${className}`} style={tint} data-text={level}>
            <span>{level}</span>
        </span>
    );
}

const SUN_SVGS = {
    moon: function Moon({ streak }) {
        const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
        const phase = ((Math.max(1, streak) - 1) % 8) / 8;
        const shift = 12 - phase * 24;
        return (
            <>
                <defs>
                    <mask id={`m${id}`}>
                        <rect x="-10" y="-10" width="20" height="20" fill="#fff" />
                        <circle cx={shift} cy="-1" r="7" fill="#000" />
                    </mask>
                </defs>
                <circle r="7.5" style={{ fill: an("light", "#fff3b0"), stroke: an("deep", "#c9a227") }} strokeWidth="1" mask={`url(#m${id})`} />
            </>
        );
    },
    flame: () => (
        <g className={cos.sun_flame}>
            <path d="M0 -9 C 5 -3, 7 1, 5 5 C 3.5 8.5, -3.5 8.5, -5 5 C -6.5 1.5, -3 -1, -2 -4 C -1 -1, 1 -1, 0 -9 Z" style={{ fill: an("deep", "#ff7a00") }} />
            <path d="M0 -2 C 2.5 1, 3 3.5, 2 5.5 C 1 7, -1 7, -2 5.5 C -2.8 4, -1.5 2, 0 -2 Z" style={{ fill: an("light", "#ffe066") }} />
        </g>
    ),
    lotus: () => (
        <g>
            {[-60, -30, 0, 30, 60].map((r, i) => (
                <ellipse key={r} cx="0" cy="-3" rx="2.8" ry="6.5" style={{ fill: i % 2 ? an("mid", "#ff8fc7") : an("light", "#ffb3d9"), stroke: an("deep", "#d6337a") }} strokeWidth="0.6" transform={`rotate(${r} 0 4)`} />
            ))}
            <ellipse cx="0" cy="5.5" rx="7" ry="2" style={{ fill: an("dark", "#3fbf7f") }} />
        </g>
    ),
    compass: () => (
        <g className={cos.sun_wobble}>
            <circle r="8.6" style={{ fill: an("light", "#fdf6e3"), stroke: an("dark", "#8b5a2b") }} strokeWidth="1.2" />
            <polygon points="0,-7.5 1.8,0 0,7.5 -1.8,0" style={{ fill: an("deep", "#c0392b") }} />
            <polygon points="-7.5,0 0,1.8 7.5,0 0,-1.8" style={{ fill: an("dark", "#2e2f42") }} />
            <polygon points="0,-7.5 1.8,0 -1.8,0" style={{ fill: an("mid", "#e74c3c") }} />
        </g>
    ),
    snowflake: () => (
        <g className={cos.spin_slow} style={{ stroke: an("deep", "#5bc0f8") }} strokeWidth="1.5" strokeLinecap="round">
            {[0, 60, 120].map((r) => (
                <g key={r} transform={`rotate(${r})`}>
                    <line x1="0" y1="-8.5" x2="0" y2="8.5" />
                    <line x1="0" y1="-5.5" x2="-2.6" y2="-8" />
                    <line x1="0" y1="-5.5" x2="2.6" y2="-8" />
                    <line x1="0" y1="5.5" x2="-2.6" y2="8" />
                    <line x1="0" y1="5.5" x2="2.6" y2="8" />
                </g>
            ))}
        </g>
    ),
    pixelSun: () => (
        <g shapeRendering="crispEdges">
            <rect x="-4" y="-4" width="8" height="8" style={{ fill: an("mid", "#ffb000") }} />
            <rect x="-2" y="-6" width="4" height="2" style={{ fill: an("light", "#ffd23f") }} />
            <rect x="-2" y="4" width="4" height="2" style={{ fill: an("light", "#ffd23f") }} />
            <rect x="-6" y="-2" width="2" height="4" style={{ fill: an("light", "#ffd23f") }} />
            <rect x="4" y="-2" width="2" height="4" style={{ fill: an("light", "#ffd23f") }} />
            {[[-8, -8], [6, -8], [-8, 6], [6, 6], [-1, -10], [-1, 8], [-10, -1], [8, -1]].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="2" height="2" className={cos.blink} style={{ fill: an("deep", "#ff7a00"), animationDelay: `${i * 0.15}s` }} />
            ))}
        </g>
    ),
    corona: function Corona() {
        const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
        return (
        <g>
            <circle r="9.5" fill={`url(#c${id})`} className={cos.pulse} />
            <defs>
                <radialGradient id={`c${id}`}>
                    <stop offset="55%" style={{ stopColor: an("light", "#fff7d6") }} />
                    <stop offset="70%" style={{ stopColor: an("mid", "#ffcf40") }} stopOpacity="0.9" />
                    <stop offset="100%" style={{ stopColor: an("deep", "#ff8a00") }} stopOpacity="0" />
                </radialGradient>
            </defs>
            <circle r="5.6" style={{ fill: an("dark", "#1b1b2f") }} />
        </g>
        );
    },
    heart: () => (
        <g className={cos.sun_beat}>
            <path d="M0 7.5 C -9.5 1, -8.5 -7, -3.8 -7 C -1.8 -7, -0.4 -5.6, 0 -4.2 C 0.4 -5.6, 1.8 -7, 3.8 -7 C 8.5 -7, 9.5 1, 0 7.5 Z" style={{ fill: an("mid", "#ff3b5c"), stroke: an("dark", "#b3123a") }} strokeWidth="0.9" />
            <ellipse cx="-3.6" cy="-3.6" rx="1.8" ry="1.1" fill="#ffffff" opacity="0.7" transform="rotate(-30 -3.6 -3.6)" />
        </g>
    ),
    clover: () => (
        <g className={cos.sun_wobble}>
            <path d="M0 0 Q 2.5 4.5, 4.2 9" fill="none" style={{ stroke: an("dark", "#2e7d32") }} strokeWidth="1.4" strokeLinecap="round" />
            {[45, 135, 225, 315].map((r) => (
                <path key={r} d="M0 0 C -5.2 -2.6, -5.4 -8.4, -2.3 -8.4 C -1 -8.4, 0 -7.4, 0 -6.2 C 0 -7.4, 1 -8.4, 2.3 -8.4 C 5.4 -8.4, 5.2 -2.6, 0 0 Z" style={{ fill: r % 180 === 45 ? an("deep", "#43a047") : an("mid", "#66bb6a"), stroke: an("dark", "#1b5e20") }} strokeWidth="0.6" transform={`rotate(${r})`} />
            ))}
            <circle r="1.2" style={{ fill: an("light", "#c5e1a5") }} />
        </g>
    ),
    crown: () => (
        <g>
            <polygon points="-8.5,5 -8.5,-4.5 -4.2,0 0,-7.5 4.2,0 8.5,-4.5 8.5,5" style={{ fill: an("mid", "#ffd34d"), stroke: an("dark", "#b8860b") }} strokeWidth="0.9" strokeLinejoin="round" />
            <rect x="-8.5" y="3" width="17" height="3.4" style={{ fill: an("deep", "#e8a317"), stroke: an("dark", "#b8860b") }} strokeWidth="0.8" />
            <circle cx="0" cy="-7.6" r="1.5" style={{ fill: an("glow", "#e53935") }} />
            <circle cx="-8.5" cy="-4.8" r="1.2" style={{ fill: an("light", "#1e88e5") }} />
            <circle cx="8.5" cy="-4.8" r="1.2" style={{ fill: an("light", "#1e88e5") }} />
            <circle cx="0" cy="1.4" r="1.5" style={{ fill: an("light", "#43a047") }} />
            <path d="M5.5 -9.5 L6.1 -8.1 L7.5 -7.5 L6.1 -6.9 L5.5 -5.5 L4.9 -6.9 L3.5 -7.5 L4.9 -8.1 Z" fill="#ffffff" className={cos.twinkle} />
        </g>
    ),
    atom: () => (
        <g>
            <g className={cos.spin_slow} style={{ animationDuration: "9s" }}>
                {[0, 60, 120].map((r, i) => (
                    <g key={r} transform={`rotate(${r})`}>
                        <ellipse rx="8.8" ry="3.2" fill="none" style={{ stroke: an("deep", "#5bc0f8") }} strokeWidth="0.9" />
                        <circle cx={i === 1 ? -8.8 : 8.8} cy="0" r="1.25" className={cos.twinkle} style={{ fill: an("glow", "#e0f7ff"), animationDelay: `${i * 0.5}s` }} />
                    </g>
                ))}
            </g>
            <circle r="2.4" style={{ fill: an("mid", "#ff5c8a"), stroke: an("dark", "#c2185b") }} strokeWidth="0.6" className={cos.pulse} />
        </g>
    ),
};

export function SunLook({ kind, streak = 1, size = 14, className = "" }) {
    const Sun = SUN_SVGS[kind];
    if (!Sun) return null;
    return (
        <svg className={`${css.sundial} ${cos.sun} ${className}`} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
            <Sun streak={streak} />
        </svg>
    );
}

const EMBERS = [8, 19, 31, 44, 57, 68, 79, 91];

const BAR_STARS = Array.from({ length: 11 }, (_, i) => ({ left: 4 + i * 9 + rand(i + 21) * 4, top: 15 + rand(i + 33) * 60, size: 3 + rand(i + 45) * 3, delay: rand(i + 57) * 1.8 }));

const LAVA_POPS = [18, 47, 73];

function HoneyBar() {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (
        <span className={cos.bar_honey} aria-hidden="true">
            <svg width="100%" height="100%" className={cos.bar_honey_svg}>
                <defs>
                    <pattern id={`h${id}`} width="10.4" height="18" patternUnits="userSpaceOnUse">
                        <path d="M5.2 0 L10.4 3 L10.4 9 L5.2 12 L0 9 L0 3 Z M5.2 12 L5.2 18 M0 9 L0 3" fill="none" stroke="rgba(120, 66, 0, 0.42)" strokeWidth="1.1" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#h${id})`} />
            </svg>
            <span className={cos.honey_shine} />
        </span>
    );
}

export function BarDecor({ kind }) {
    if (!kind) return null;
    if (kind === "dots") return <span className={cos.bar_dots} aria-hidden="true" />;
    if (kind === "honeycomb") return <HoneyBar />;
    if (kind === "starlight")
        return (
            <span className={cos.bar_stars} aria-hidden="true">
                {BAR_STARS.map((star, i) => (
                    <span key={i} className={cos.bar_star} style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s` }} />
                ))}
            </span>
        );
    if (kind === "lava")
        return (
            <span className={cos.bar_lava} aria-hidden="true">
                <svg viewBox="0 0 120 10" preserveAspectRatio="none" className={cos.lava_cracks}>
                    <path d="M0 6 L9 4 L16 7 L27 3 L35 6 L46 5 L52 8 L63 4 L71 6 L82 3 L90 7 L101 5 L110 7 L120 4" fill="none" stroke="#ffe066" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
                    <path d="M16 7 L19 10 M46 5 L44 0 M82 3 L85 0 M101 5 L99 10" fill="none" stroke="#ffb000" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
                </svg>
                {LAVA_POPS.map((left, i) => (
                    <span key={left} className={cos.lava_pop} style={{ left: `${left}%`, animationDelay: `${i * 0.8}s` }} />
                ))}
            </span>
        );
    if (kind === "pantheon")
        return (
            <span className={cos.bar_prism} aria-hidden="true">
                <span className={cos.prism_rays} />
            </span>
        );
    if (kind === "stripes") return <span className={cos.bar_stripes} aria-hidden="true" />;
    if (kind === "flow") return <span className={cos.bar_flow} aria-hidden="true" />;
    if (kind === "liquid")
        return (
            <span className={cos.bar_liquid} aria-hidden="true">
                <svg viewBox="0 0 120 10" preserveAspectRatio="none" className={cos.bar_wave}>
                    <path d="M0 5 Q 7.5 1 15 5 T 30 5 T 45 5 T 60 5 T 75 5 T 90 5 T 105 5 T 120 5 V 0 H 0 Z" fill="rgba(255,255,255,0.35)" />
                </svg>
                {[22, 48, 76].map((left, i) => (
                    <span key={left} className={cos.bubble} style={{ left: `${left}%`, animationDelay: `${i * 0.7}s` }} />
                ))}
            </span>
        );
    if (kind === "segmented") return <span className={cos.bar_segmented} aria-hidden="true" />;
    if (kind === "comet") return <span className={cos.bar_comet} aria-hidden="true" />;
    if (kind === "embers")
        return (
            <span className={cos.bar_embers} aria-hidden="true">
                {EMBERS.map((left, i) => (
                    <span key={left} className={cos.ember} style={{ left: `${left}%`, animationDelay: `${(i * 0.37) % 1.6}s`, animationDuration: `${1.3 + (i % 3) * 0.35}s` }} />
                ))}
            </span>
        );
    if (kind === "circuitPulse")
        return (
            <span className={cos.bar_circuit} aria-hidden="true">
                <span className={cos.circuit_line} />
                <span className={cos.circuit_mover}>
                    <span className={cos.circuit_dot} />
                </span>
            </span>
        );
    return null;
}

export function SealLook({ kind }) {
    if (kind === "wax")
        return (
            <>
                <span className={cos.wax_blob} />
                <span className={cos.wax_core}>
                    <FaCheck />
                </span>
            </>
        );
    if (kind === "rubber") return <span className={cos.rubber}>DONE</span>;
    if (kind === "neonSeal")
        return (
            <span className={cos.neon_seal}>
                <FaCheck />
            </span>
        );
    if (kind === "holoSeal")
        return (
            <span className={cos.holo_seal}>
                <span className={cos.holo_spin} />
                <span className={cos.holo_core}>
                    <FaCheck />
                </span>
            </span>
        );
    if (kind === "goldLeaf")
        return (
            <>
                <span className={cos.gold_ribbon} />
                <span className={cos.gold_burst} />
                <span className={cos.gold_core}>
                    <FaCheck />
                </span>
            </>
        );
    if (kind === "starSticker")
        return (
            <span className={cos.star_sticker}>
                <span className={cos.star_body}>
                    <span className={cos.star_shine} />
                    <FaCheck />
                </span>
            </span>
        );
    if (kind === "rosette")
        return (
            <>
                <span className={cos.rosette_tails} />
                <span className={cos.rosette_pleats} />
                <span className={cos.rosette_core}>
                    <FaCheck />
                </span>
            </>
        );
    if (kind === "pixelSeal")
        return (
            <svg viewBox="0 0 12 12" width="40" height="40" shapeRendering="crispEdges" className={cos.pixel_seal}>
                {[[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [1, 1], [10, 1], [0, 2], [11, 2], [0, 3], [11, 3], [0, 4], [11, 4], [0, 5], [11, 5], [0, 6], [11, 6], [0, 7], [11, 7], [0, 8], [11, 8], [0, 9], [11, 9], [1, 10], [10, 10], [2, 11], [3, 11], [4, 11], [5, 11], [6, 11], [7, 11], [8, 11], [9, 11]].map(([x, y], i) => (
                    <rect key={`b${i}`} x={x} y={y} width="1" height="1" fill="#2b2d42" />
                ))}
                <rect x="1" y="1" width="10" height="10" fill="#3bceac" />
                <rect x="1" y="1" width="10" height="1" fill="#7ee8cf" />
                <rect x="1" y="2" width="1" height="8" fill="#7ee8cf" />
                {[[2, 5], [2, 6], [3, 6], [3, 7], [4, 7], [4, 8], [5, 7], [5, 6], [6, 6], [6, 5], [7, 5], [7, 4], [8, 4], [8, 3], [9, 3], [9, 2]].map(([x, y], i) => (
                    <rect key={`c${i}`} x={x} y={y} width="1" height="1" fill="#ffffff" className={i >= 14 ? cos.blink : undefined} />
                ))}
            </svg>
        );
    if (kind === "diamond")
        return (
            <span className={cos.diamond_seal}>
                <svg viewBox="0 0 40 40" width="46" height="46">
                    <polygon points="8,14 14,6 26,6 32,14 20,35" fill="#7fe3ff" stroke="#0b84b5" strokeWidth="1.2" strokeLinejoin="round" />
                    <polygon points="8,14 32,14 20,35" fill="#4cc9f0" />
                    <polygon points="14,6 20,14 26,6" fill="#e0fbff" />
                    <polygon points="8,14 14,6 20,14" fill="#b5f0ff" />
                    <polygon points="20,14 26,6 32,14" fill="#9be7ff" />
                    <polygon points="14,14 20,35 26,14" fill="#2fb4e0" />
                    <path d="M15 20 L19 24 L26 16" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    {[[33, 6], [6, 27], [34, 25]].map(([x, y], i) => (
                        <path key={i} d={`M${x} ${y - 3} L${x + 0.9} ${y - 0.9} L${x + 3} ${y} L${x + 0.9} ${y + 0.9} L${x} ${y + 3} L${x - 0.9} ${y + 0.9} L${x - 3} ${y} L${x - 0.9} ${y - 0.9} Z`} fill="#ffffff" className={cos.twinkle} style={{ animationDelay: `${i * 0.6}s` }} />
                    ))}
                </svg>
            </span>
        );
    return null;
}

const FLAME_SPARKS = {
    plain: { count: 6, rise: 22, spread: 6, drift: 5, size: [2, 3.5], time: [1.4, 2], colors: ["#fff3b0", "#ffb000", "#ff6a00"] },
    blue: { count: 5, rise: 20, spread: 5, drift: 3, size: [3, 4], time: [1.7, 2.3], colors: ["#ffffff"] },
    emerald: { count: 8, rise: 25, spread: 7, drift: 7, size: [2.5, 4], time: [1.5, 2.1], colors: ["#ffffff", "#b6ffd9", "#5ef2a5"] },
    violet: { count: 12, rise: 30, spread: 8, drift: 9, size: [2.5, 4.5], time: [1.3, 1.9], colors: ["#ffffff", "#e6c8ff", "#c77dff", "#ff9ee6"], star: 3, glow: true },
    golden: { count: 10, rise: 26, spread: 7, drift: 6, size: [2.5, 4], time: [1.5, 2.1], colors: ["#fff6c4", "#ffd34d", "#ffb000"], star: 4, glow: true },
    frostFlame: { count: 9, rise: 22, spread: 8, drift: 8, size: [4, 6], time: [2, 2.8], colors: ["#ffffff", "#d6f4ff", "#9fe2ff"], flake: true },
    shadow: { count: 10, rise: 28, spread: 7, drift: 8, size: [3, 5], time: [1.6, 2.3], colors: ["#2a1240", "#5b2a86", "#b07cff"], glow: true },
    inferno: { count: 16, rise: 36, spread: 10, drift: 10, size: [2.5, 5], time: [1.1, 1.7], colors: ["#ffffff", "#fff36b", "#ffb000", "#ff5a1f"], star: 4, glow: true },
};

const FLAME_TEMPER = { blue: 0.85, emerald: 0.95, violet: 1.05, golden: 1, rainbow: 1.1, frostFlame: 0.5, shadow: 1.15, ghost: 0.4, inferno: 1.6 };

const heatOf = (kind, streak) => {
    const n = Math.max(0, Math.floor(Number(streak) || 0));
    if (n < 2) return 0;
    return Math.round(Math.min(1, Math.log2(n) / 6) * (FLAME_TEMPER[kind] ?? 1) * 100) / 100;
};

const heatVars = (heat) => ({
    "--fl-amp": (0.025 + 0.09 * heat).toFixed(3),
    "--fl-skew": `${(1.5 + 6 * heat).toFixed(2)}deg`,
    "--fl-dur": `${Math.max(0.28, 1.5 - 0.7 * heat).toFixed(2)}s`,
    "--fl-glow": Math.min(0.95, 0.15 + 0.5 * heat).toFixed(2),
});

const sparksOf = (kind, heat = 0) => {
    const set = FLAME_SPARKS[kind];
    if (!set) return [];
    const count = Math.round(set.count * (1 + heat * 0.9));
    return Array.from({ length: count }, (_, i) => {
        const seed = i * 7 + kind.length * 31;
        const time = (set.time[0] + rand(seed) * (set.time[1] - set.time[0])) / (1 + heat * 0.7);
        return {
            star: !!set.star && i % set.star === 0,
            flake: !!set.flake,
            style: {
                "--x": `${(rand(seed + 1) * 2 - 1) * set.spread}px`,
                "--dx": `${(rand(seed + 2) * 2 - 1) * set.drift}px`,
                "--rise": `${set.rise * (1 + heat * 0.5) * (0.75 + rand(seed + 3) * 0.4)}px`,
                "--rot": `${(rand(seed + 4) * 2 - 1) * 180}deg`,
                "--size": `${set.size[0] + rand(seed + 5) * (set.size[1] - set.size[0])}px`,
                "--color": set.colors[i % set.colors.length],
                "--f": ((i / count + rand(seed + 7) * 0.15) % 1).toFixed(3),
                animationDuration: `${time}s`,
                animationDelay: `${-((i / count) * time + rand(seed + 6) * 0.3)}s`,
            },
        };
    });
};

function FlameSparks({ kind, heat = 0 }) {
    const sparks = useMemo(() => sparksOf(kind, heat), [kind, heat]);
    if (!sparks.length) return null;
    return (
        <span className={`${cos.flame_sparks} ${cos[`sparks_${kind}`] ?? ""}`} aria-hidden="true">
            {FLAME_SPARKS[kind]?.glow ? <span className={`${cos.flame_glow} ${cos[`glow_${kind}`] ?? ""}`} /> : null}
            {sparks.map((spark, i) => (
                <span key={i} className={`${cos.spark} ${spark.star ? cos.spark_star : ""} ${spark.flake ? cos.spark_flake : ""}`} style={spark.style} />
            ))}
        </span>
    );
}

export function FlameLook({ kind, streak = 0, sparks = true, children }) {
    const heat = heatOf(kind, streak);
    if (!kind && !heat) return children;
    const sparkKind = kind || (heat >= 0.4 ? "plain" : null);
    const body = (
        <span className={`${cos.flame} ${kind ? cos[`flame_${kind}`] ?? "" : ""}`} data-hot={heat ? "" : undefined} style={heat ? heatVars(heat) : undefined}>
            {kind === "rainbow" && sparks ? <span className={cos.flame_halo} aria-hidden="true" /> : null}
            {sparks && sparkKind ? <FlameSparks kind={sparkKind} heat={heat} /> : null}
            {children}
        </span>
    );
    return kind ? <FlameSkin.Provider value={kind}>{body}</FlameSkin.Provider> : body;
}

export function LevelUpTheme({ kind }) {
    const streaks = useMemo(
        () =>
            Array.from({ length: 46 }, (_, i) => ({
                angle: rand(i + 3) * 360,
                delay: rand(i + 9) * 1.4,
                length: 120 + rand(i + 5) * 220,
                duration: 0.7 + rand(i + 1) * 0.6,
            })),
        [],
    );
    if (kind === "aurora")
        return (
            <span className={cos.lu_layer} aria-hidden="true">
                <span className={`${cos.aurora_band} ${cos.aurora_a}`} />
                <span className={`${cos.aurora_band} ${cos.aurora_b}`} />
                <span className={`${cos.aurora_band} ${cos.aurora_c}`} />
            </span>
        );
    if (kind === "arcade")
        return (
            <span className={`${cos.lu_layer} ${cos.arcade}`} aria-hidden="true">
                <span className={cos.arcade_grid} />
                <span className={cos.arcade_scan} />
            </span>
        );
    if (kind === "comic")
        return (
            <span className={`${cos.lu_layer} ${cos.comic}`} aria-hidden="true">
                <span className={cos.comic_burst} />
                <span className={cos.comic_pow}>POW!</span>
            </span>
        );
    if (kind === "warp")
        return (
            <span className={`${cos.lu_layer} ${cos.warp}`} aria-hidden="true">
                {streaks.map((s, i) => (
                    <span key={i} className={cos.warp_arm} style={{ transform: `rotate(${s.angle}deg)` }}>
                        <span className={cos.warp_streak} style={{ width: s.length, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }} />
                    </span>
                ))}
            </span>
        );
    if (kind === "stadium")
        return (
            <span className={`${cos.lu_layer} ${cos.stadium}`} aria-hidden="true">
                <span className={`${cos.beam} ${cos.beam_l}`} />
                <span className={`${cos.beam} ${cos.beam_r}`} />
                <span className={`${cos.beam} ${cos.beam_l2}`} />
                <span className={`${cos.beam} ${cos.beam_r2}`} />
                <span className={cos.crowd}>
                    {Array.from({ length: 40 }, (_, i) => (
                        <span key={i} className={cos.flash} style={{ left: `${rand(i + 40) * 100}%`, top: `${rand(i + 70) * 100}%`, animationDelay: `${rand(i + 90) * 2}s` }} />
                    ))}
                </span>
            </span>
        );
    if (kind === "ink")
        return (
            <span className={`${cos.lu_layer} ${cos.ink}`} aria-hidden="true">
                <span className={`${cos.ink_stroke} ${cos.ink_a}`} />
                <span className={`${cos.ink_stroke} ${cos.ink_b}`} />
                <span className={`${cos.ink_stroke} ${cos.ink_c}`} />
                <span className={cos.ink_stamp}>UP</span>
            </span>
        );
    if (kind === "sunrise")
        return (
            <span className={`${cos.lu_layer} ${cos.sunrise}`} aria-hidden="true">
                <span className={cos.sunrise_rays} />
                <span className={cos.sunrise_sun} />
                <span className={cos.sunrise_haze} />
            </span>
        );
    if (kind === "disco")
        return (
            <span className={`${cos.lu_layer} ${cos.disco}`} aria-hidden="true">
                <span className={cos.disco_spots}>
                    {DISCO_SPOTS.map((spot, i) => (
                        <span key={i} className={cos.disco_spot} style={{ left: `${spot.left}%`, top: `${spot.top}%`, color: spot.color, animationDelay: `${spot.delay}s` }} />
                    ))}
                </span>
                <span className={cos.disco_floor} />
                <span className={cos.disco_ball}>
                    <span className={cos.disco_glint} />
                </span>
            </span>
        );
    if (kind === "vortex")
        return (
            <span className={`${cos.lu_layer} ${cos.vortex}`} aria-hidden="true">
                {VORTEX_RINGS.map((ring, i) => (
                    <span key={i} className={cos.vortex_ring} style={{ width: `${ring.size}%`, "--ring": ring.color, animationDuration: `${ring.time}s`, animationDirection: i % 2 ? "reverse" : "normal" }} />
                ))}
                <span className={cos.vortex_core} />
            </span>
        );
    return null;
}

const DISCO_COLORS = ["#ff4d6d", "#ffd23f", "#3bceac", "#5b8cff", "#c77dff", "#ffffff"];

const DISCO_SPOTS = Array.from({ length: 90 }, (_, i) => {
    const angle = rand(i + 101) * Math.PI * 2;
    const radius = 4 + Math.sqrt(rand(i + 131)) * 27;
    return { left: 50 + Math.cos(angle) * radius, top: 50 + Math.sin(angle) * radius, color: DISCO_COLORS[i % DISCO_COLORS.length], delay: rand(i + 161) * 1.6 };
});

const VORTEX_RINGS = [
    { size: 16, color: "#ff5ccf", time: 2.2 },
    { size: 28, color: "#8a5cff", time: 3.1 },
    { size: 42, color: "#00e1ff", time: 4 },
    { size: 58, color: "#8a5cff", time: 5.2 },
    { size: 76, color: "#ff5ccf", time: 6.6 },
    { size: 96, color: "#00e1ff", time: 8.4 },
];

const CONFETTI_SETS = {
    ribbons: { className: cos.cf_ribbon, colors: ["#ff4d6d", "#ffd23f", "#3bceac", "#5b8cff", "#c77dff"], count: 70 },
    stars: { className: cos.cf_star, colors: ["#ffd23f", "#fff3b0", "#ffb000", "#ffffff"], count: 60 },
    coinRain: { className: cos.cf_coin, colors: ["#ffd23f"], count: 60 },
    planes: { className: cos.cf_plane, colors: ["#ffffff", "#e8f1ff", "#fff4e0"], count: 26 },
    hearts: { className: cos.cf_heart, colors: ["#ff3b5c", "#ff7aa2", "#ffb3c8", "#e0115f"], count: 56, spin: 240 },
    balloons: { className: cos.cf_balloon, colors: ["#ff4d6d", "#ffd23f", "#3bceac", "#5b8cff", "#c77dff", "#ff8c42"], count: 30, paint: (color) => `radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.75) 0 10%, rgba(255, 255, 255, 0) 32%), ${color}` },
    snow: { className: cos.cf_flake, colors: ["#ffffff", "#e6f6ff", "#cdeeff"], count: 70, spin: 360 },
    gems: { className: cos.cf_gem, colors: ["#4cc9f0", "#ff4d8d", "#3bceac", "#c77dff", "#ffd23f"], count: 54, paint: (color) => `linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0 22%, ${color} 23% 62%, rgba(0, 0, 0, 0.25) 63%)` },
};

const confettiPaint = (kind, i) => {
    const set = CONFETTI_SETS[kind];
    if (!set || kind === "coinRain" || kind === "planes") return undefined;
    const color = set.colors[i % set.colors.length];
    return set.paint ? set.paint(color) : color;
};

export function WinConfetti({ kind }) {
    const ref = useRef(null);
    useEffect(() => {
        const host = ref.current;
        const set = CONFETTI_SETS[kind];
        if (!host || !set) return undefined;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const animations = [];
        for (let i = 0; i < set.count; i++) {
            const el = document.createElement("span");
            el.className = `${cos.cf} ${set.className}`;
            el.style.background = confettiPaint(kind, i) ?? "";
            host.appendChild(el);
            const delay = rand(i + 2) * 1400;
            if (kind === "planes") {
                const y0 = h * (0.2 + rand(i + 7) * 0.7);
                const fromLeft = i % 2 === 0;
                const x0 = fromLeft ? -60 : w + 60;
                const x1 = fromLeft ? w + 60 : -60;
                const lift = 120 + rand(i + 4) * 200;
                const flip = fromLeft ? 1 : -1;
                animations.push(
                    el.animate(
                        [
                            { transform: `translate(${x0}px, ${y0}px) scaleX(${flip}) rotate(-8deg)`, opacity: 0 },
                            { transform: `translate(${(x0 + x1) / 2}px, ${y0 - lift}px) scaleX(${flip}) rotate(4deg)`, opacity: 1, offset: 0.5 },
                            { transform: `translate(${x1}px, ${y0 - lift * 0.4}px) scaleX(${flip}) rotate(-6deg)`, opacity: 0.9 },
                        ],
                        { duration: 2600 + rand(i + 8) * 1400, delay, easing: "ease-in-out", fill: "both" },
                    ),
                );
            } else if (kind === "balloons") {
                const x = rand(i + 11) * w;
                const sway = 30 + rand(i + 13) * 40;
                const rise = h + 160;
                animations.push(
                    el.animate(
                        [
                            { transform: `translate(${x}px, ${h + 60}px) rotate(-6deg)`, opacity: 1 },
                            { transform: `translate(${x + sway}px, ${h + 60 - rise * 0.35}px) rotate(6deg)`, opacity: 1, offset: 0.35 },
                            { transform: `translate(${x - sway * 0.6}px, ${h + 60 - rise * 0.7}px) rotate(-5deg)`, opacity: 1, offset: 0.7 },
                            { transform: `translate(${x + sway * 0.4}px, ${h + 60 - rise}px) rotate(4deg)`, opacity: 0.9 },
                        ],
                        { duration: 3600 + rand(i + 9) * 1800, delay: delay * 1.3, easing: "cubic-bezier(.4,0,.7,1)", fill: "both" },
                    ),
                );
            } else {
                const x = rand(i + 11) * w;
                const drift = (rand(i + 13) - 0.5) * 220;
                const spin = (rand(i + 17) - 0.5) * (kind === "coinRain" ? 0 : set.spin ?? 1080);
                const fall = h + 80;
                const frames =
                    kind === "coinRain"
                        ? [
                              { transform: `translate(${x}px, -40px) scaleX(1)`, opacity: 1 },
                              { transform: `translate(${x + drift * 0.3}px, ${fall * 0.33}px) scaleX(0.15)`, opacity: 1, offset: 0.33 },
                              { transform: `translate(${x + drift * 0.6}px, ${fall * 0.66}px) scaleX(1)`, opacity: 1, offset: 0.66 },
                              { transform: `translate(${x + drift}px, ${fall}px) scaleX(0.15)`, opacity: 0.8 },
                          ]
                        : [
                              { transform: `translate(${x}px, -40px) rotate(0deg)`, opacity: 1 },
                              { transform: `translate(${x + drift * 0.6}px, ${fall * 0.6}px) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.6 },
                              { transform: `translate(${x + drift}px, ${fall}px) rotate(${spin}deg)`, opacity: 0 },
                          ];
                animations.push(el.animate(frames, { duration: (2400 + rand(i + 9) * 1600) * (kind === "snow" ? 1.9 : 1), delay, easing: kind === "snow" ? "linear" : "cubic-bezier(.3,.1,.6,1)", fill: "both" }));
            }
        }
        return () => {
            animations.forEach((animation) => animation.cancel());
            host.replaceChildren();
        };
    }, [kind]);
    if (!CONFETTI_SETS[kind]) return null;
    return <div ref={ref} className={cos.cf_layer} aria-hidden="true" />;
}

export function TitleRibbon({ name }) {
    if (!name) return null;
    return <span className={cos.title_ribbon}>{name}</span>;
}

const MiniBar = ({ kind }) => (
    <span className={cos.pv_bar}>
        <span className={cos.pv_bar_fill}>
            <BarDecor kind={kind} />
        </span>
    </span>
);

const SHOWCASE = new Set(["emblem", "widget", "achPop", "taskPop", "summary", "backdrop", "tabs", "badge"]);

const CAL_HEAT = [0, 2, 1, 3, 4, 2, 0, 1, 3];

export function CosmeticPreview({ category, kind, still = false }) {
    let body = null;
    if (category === "frame")
        body = (
            <span className={cos.pv_frame}>
                <span className={cos.pv_ring}>
                    <span>42</span>
                </span>
                <FrameDecor kind={kind} />
            </span>
        );
    else if (category === "number") body = <LookNumber level={42} look={kind} className={cos.pv_number} />;
    else if (category === "sun") body = <SunLook kind={kind} streak={5} size={34} />;
    else if (category === "bar") body = <MiniBar kind={kind} />;
    else if (category === "chip")
        body = (
            <span className={`${css.chip} ${chipClassOf(kind)} ${cos.pv_chip}`}>
                <span className={css.chip_xp}>+25</span>
            </span>
        );
    else if (category === "trail") {
        const classes = trailClassesOf(kind);
        body = (
            <span className={cos.pv_trail}>
                {[0, 1, 2].map((i) => (
                    <span key={i} className={i === 2 ? classes.soul : classes.wisp} style={{ transform: `translate(${12 + i * 16}px, ${38 - i * 14}px) scale(${1 + i * 0.45})`, opacity: 0.5 + i * 0.25 }} />
                ))}
            </span>
        );
    } else if (category === "levelUp")
        body = (
            <span className={`${cos.pv_lu} ${kind === "ink" ? cos.pv_lu_ink : ""}`}>
                <LevelUpTheme kind={kind} />
                <span className={cos.pv_lu_text}>UP</span>
            </span>
        );
    else if (category === "seal")
        body = (
            <span className={`${css.task_seal} ${cos.pv_seal} ${cos[`seal_${kind}`] ?? ""}`} style={{ "--task-color": "#2f80ed" }}>
                <SealLook kind={kind} />
            </span>
        );
    else if (category === "flame")
        body = (
            <FlameLook kind={kind} streak={9}>
                <UnbeatenStreakFire value={9} size={30} />
            </FlameLook>
        );
    else if (category === "calendar")
        body = (
            <span className={`${cos.pv_cal} ${calendarClassOf(kind)}`}>
                {CAL_HEAT.map((heat, i) => (
                    <span key={i} className={`${css.cal_day} ${heat ? css.cal_played : ""} ${cos.pv_cal_day}`} data-heat={heat || undefined} style={{ "--dt-a": "#ffe082", "--dt-b": "#ffb300", "--dt-c": "#e65100" }}>
                        <span className={css.cal_num}>{i + 1}</span>
                    </span>
                ))}
            </span>
        );
    else if (category === "confetti")
        body = (
            <span className={cos.pv_confetti}>
                {[0, 1, 2, 3, 4].map((i) => (
                    <span
                        key={i}
                        className={`${cos.cf} ${CONFETTI_SETS[kind]?.className ?? ""}`}
                        style={{
                            transform: `translate(${8 + ((i * 11) % 40)}px, ${6 + ((i * 17) % 34)}px) rotate(${kind === "balloons" ? (i % 2 ? 8 : -8) : i * 50}deg)${kind === "planes" || kind === "balloons" ? " scale(0.7)" : ""}`,
                            background: confettiPaint(kind, i),
                        }}
                    />
                ))}
            </span>
        );
    else if (SHOWCASE.has(category)) body = <ShowcasePreview category={category} kind={kind} />;
    else if (category === "title") body = <span className={`${cos.title_ribbon} ${cos.pv_ribbon}`}>{cosmeticById[`title:${kind}`]?.name ?? <FaSignature />}</span>;
    return <span className={`${cos.pv} ${still ? cos.still : ""}`}>{body}</span>;
}
