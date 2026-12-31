import { useId, useMemo } from "react";
import { FaSignature } from "react-icons/fa6";
import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import { BarArt, BarHead } from "./BarArt.jsx";
import { FrameArt } from "./frameArt.jsx";
import { LookNumber } from "./LookNumber.jsx";
import { SealLook } from "./sealArt.jsx";
import { SunLook } from "./sunArt.jsx";
import { barClassOf, calendarClassOf, chipClassOf, chipXpClass, trailClassesOf, useLightLevels } from "./cosmeticLooks.js";
import { lightEdgeOf } from "./levelLooks.js";
import { cosmeticById } from "./skillTree.js";
import { PANTHEON_SPECTRUM } from "./skillTreeData.js";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { FlameSkin } from "../components/flameSkin.js";
import { ShowcasePreview } from "./Showcase.jsx";
import { TEAM_SPECTRUM } from "../../../teamLogos/collectorArt.js";
import { ShowStill } from "./shows/ShowStill.jsx";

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
            <g transform="translate(79 21.5) rotate(40) scale(0.92)">
                <path d="M-13 0 C -9 -8, -5 -17, 1 -25 C 4 -29, 9 -31, 13 -30 C 9 -27, 6 -23, 5 -18 C 7 -12, 10 -6, 13 0 Z" fill="#3b2f8f" stroke="#1f1850" strokeWidth="0.9" />
                <path d="M-11 -3 C -4 -5, 5 -5, 12 -3 L 12.6 0 C 5 -2, -4 -2, -11.6 0 Z" fill="#e8c36a" />
                <ellipse cx="0" cy="0.6" rx="17" ry="3.6" fill="#2b2560" stroke="#1f1850" strokeWidth="0.8" />
                <path d="M-2 -12 a3.4 3.4 0 1 0 3 -5 a2.6 2.6 0 1 1 -3 5 z" fill="#ffe39a" />
                <circle cx="13.5" cy="-30" r="2.2" fill="#ffe39a" className={cos.twinkle} />
            </g>
        </svg>
    ),
    logoCollector: () => (
        <svg viewBox="0 0 100 100" className={cos.frame_svg}>
            <circle cx="50" cy="50" r="42.6" fill="none" stroke="#7a5310" strokeWidth="2.6" />
            <circle cx="50" cy="50" r="42.6" fill="none" stroke="#f0cd6d" strokeWidth="1.5" />
            {TEAM_SPECTRUM.map((color, i) => (
                <path key={i} d="M48.05 7.4 H51.95 V-0.2 L50 1.5 L48.05 -0.2 Z" fill={color} stroke="#20222f" strokeOpacity="0.45" strokeWidth="0.3" transform={`rotate(${i * 5.625} 50 50)`} />
            ))}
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
};

export function FrameDecor({ kind, tint, top = false, sides = false }) {
    const Frame = FRAME_SVGS[kind];
    if (!Frame) return <FrameArt kind={kind} tint={tint} top={top} sides={sides} />;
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

const TEAM_STRIPES = `linear-gradient(180deg, rgba(255, 255, 255, 0.42), rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.16)), linear-gradient(105deg, ${TEAM_SPECTRUM.map((color, i) => `${color} ${(i * 100) / TEAM_SPECTRUM.length}% ${((i + 1) * 100) / TEAM_SPECTRUM.length}%`).join(", ")})`;

export function BarDecor({ kind }) {
    if (kind === "pantheon")
        return (
            <span className={cos.bar_prism} aria-hidden="true">
                <span className={cos.prism_rays} />
            </span>
        );
    if (kind === "logoCollector")
        return (
            <span className={cos.bar_teams} style={{ backgroundImage: TEAM_STRIPES }} aria-hidden="true">
                <span className={cos.teams_glint} />
            </span>
        );
    return <BarArt kind={kind} />;
}

const FLAME_SPARKS = {
    plain: { count: 6, rise: 22, spread: 6, drift: 5, size: [2, 3.5], time: [1.4, 2], colors: ["#fff3b0", "#ffb000", "#ff6a00"] },
    blue: { count: 5, rise: 20, spread: 5, drift: 3, size: [3, 4], time: [1.7, 2.3], colors: ["#ffffff"] },
    emerald: { count: 8, rise: 25, spread: 7, drift: 7, size: [2.5, 4], time: [1.5, 2.1], colors: ["#ffffff", "#b6ffd9", "#5ef2a5"] },
    violet: { count: 12, rise: 30, spread: 8, drift: 9, size: [2.5, 4.5], time: [1.3, 1.9], colors: ["#ffffff", "#e6c8ff", "#c77dff", "#ff9ee6"], star: 3, glow: true },
    golden: { count: 10, rise: 26, spread: 7, drift: 6, size: [2.5, 4], time: [1.5, 2.1], colors: ["#fff6c4", "#ffd34d", "#ffb000"], star: 4, glow: true },
    rainbow: { count: 11, rise: 28, spread: 9, drift: 8, size: [2.5, 4], time: [1.4, 2], colors: ["#ff3d5c", "#ffd52e", "#2fd46b", "#2aa8ff", "#8b4dff"], star: 3, glow: true },
    ghost: { count: 7, rise: 26, spread: 9, drift: 7, size: [3, 5], time: [2.2, 3], colors: ["#ffffff", "#dfe7ff", "#a9bbff"], glow: true },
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
            {sparks && sparkKind ? <FlameSparks kind={sparkKind} heat={heat} /> : null}
            {children}
        </span>
    );
    return kind ? <FlameSkin.Provider value={kind}>{body}</FlameSkin.Provider> : body;
}

const RibbonTail = ({ side }) => (
    <svg viewBox="0 0 24 26" className={cos.ribbon_tail} data-side={side} aria-hidden="true">
        <path d="M1 5.5 H21 V25 H1 L7.5 15.2 Z" fill={`var(--rb-tail-${side})`} stroke="var(--rb-edge)" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M4.6 8.4 H21 M4.6 22.2 H21" fill="none" stroke="var(--rb-trim)" strokeOpacity="0.5" strokeWidth="1" />
        <path d="M13 20 H21 V25 Z" fill="var(--rb-fold)" stroke="var(--rb-edge)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
);

export function TitleRibbon({ name, tint, className = "", shine = false }) {
    if (!name) return null;
    return (
        <span className={`${cos.title_ribbon} ${className}`} style={tint}>
            <RibbonTail side="a" />
            <RibbonTail side="b" />
            <span className={cos.ribbon_band}>
                {shine ? (
                    <span className={cos.ribbon_shine} aria-hidden="true">
                        <span />
                    </span>
                ) : null}
                <span className={cos.ribbon_text}>{name}</span>
            </span>
        </span>
    );
}

const MiniBar = ({ kind }) => (
    <span className={`${cos.pv_bar} ${barClassOf(kind)}`} style={{ "--tall": "14px", "--cell": "9px" }}>
        <span className={cos.pv_bar_fill}>
            <BarDecor kind={kind} />
            <BarHead kind={kind} />
        </span>
    </span>
);

const SHOWCASE = new Set(["emblem", "widget", "achPop", "taskPop", "summary", "backdrop", "tabs", "badge"]);

const CAL_HEAT = [0, 2, 1, 3, 4, 2, 0, 1, 3];

const PreviewUp = ({ kind }) => {
    const edge = useLightLevels() ? lightEdgeOf(kind) : null;
    return (
        <span className={cos.pv_lu_text} data-dark={kind === "ink" ? "" : undefined} data-tint={edge ? "" : undefined} style={edge ? { "--lu-edge": edge } : undefined}>
            UP
        </span>
    );
};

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
    else if (category === "sun") body = <SunLook kind={kind} streak={kind === "moon" ? 14 : 5} size={34} />;
    else if (category === "bar") body = <MiniBar kind={kind} />;
    else if (category === "chip")
        body = (
            <span className={`${css.chip} ${chipClassOf(kind)} ${cos.pv_chip}`}>
                <span className={`${css.chip_xp} ${chipXpClass}`}>+25</span>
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
            <span className={cos.pv_lu}>
                <ShowStill type="level" kind={kind} />
                <PreviewUp kind={kind} />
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
            <span className={`${cos.pv_cal} ${calendarClassOf(kind, true)}`}>
                {CAL_HEAT.map((heat, i) => (
                    <span key={i} className={`${css.cal_day} ${heat ? css.cal_played : ""} ${cos.pv_cal_day}`} data-cal="day" data-heat={heat || undefined}>
                        <span className={css.cal_num} data-cal="num">{i + 1}</span>
                    </span>
                ))}
            </span>
        );
    else if (category === "confetti") body = <ShowStill type="confetti" kind={kind} />;
    else if (SHOWCASE.has(category)) body = <ShowcasePreview category={category} kind={kind} />;
    else if (category === "title") body = <TitleRibbon name={cosmeticById[`title:${kind}`]?.name ?? <FaSignature />} className={cos.pv_ribbon} />;
    return <span className={`${cos.pv} ${still ? cos.still : ""}`}>{body}</span>;
}
