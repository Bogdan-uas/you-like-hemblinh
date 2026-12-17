import { useId } from "react";
import { FaCheck, FaListCheck } from "react-icons/fa6";
import css from "./Progress.module.css";
import sc from "./Showcase.module.css";
import { PANTHEON_SPECTRUM } from "./skillTreeData.js";
import page from "../SpecialModePage.module.css";
import { achPopClassOf, backdropClassOf, badgeClassOf, summaryClassOf, tabsClassOf, taskPopClassOf, widgetClassOf } from "./cosmeticLooks.js";

const rand = (i) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};

const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
};

const pts = (list) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");

const fill = (name, fallback) => ({ fill: `var(--em-${name}, ${fallback})` });
const stroke = (name, fallback) => ({ stroke: `var(--em-${name}, ${fallback})` });

const GEAR = (() => {
    const teeth = 16;
    const list = [];
    for (let i = 0; i < teeth; i++) {
        const base = (i * 360) / teeth;
        const step = 360 / teeth;
        list.push(polar(57, base), polar(67, base + step * 0.16), polar(67, base + step * 0.46), polar(57, base + step * 0.62));
    }
    return pts(list);
})();

const SUN_RAYS = Array.from({ length: 28 }, (_, i) => {
    const deg = (i * 360) / 28;
    const tip = i % 2 ? 61 : 72;
    return pts([polar(49, deg - 4.2), polar(tip, deg), polar(49, deg + 4.2)]);
});

const CRYSTALS = [-160, -125, -90, -55, -20, 20, 55, 90, 125, 160].map((deg, i) => {
    const tip = 62 + (i % 3) * 5;
    const half = i % 2 ? 5 : 7;
    return { deg, tip, shard: pts([polar(48, deg - half), polar(tip - 6, deg - half * 0.55), polar(tip, deg), polar(tip - 6, deg + half * 0.55), polar(48, deg + half)]), line: [polar(50, deg), polar(tip - 1, deg)] };
});

const STARS = [-150, -112, -74, -38, 0, 34, 70, 108, 146, 180].map((deg, i) => {
    const [x, y] = polar(i % 2 ? 61 : 67, deg);
    return { x, y, size: i % 3 === 0 ? 4.6 : 3.2, delay: (i * 0.37) % 2.4 };
});

const starPath = (x, y, s) => `M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`;

const FEATHERS = Array.from({ length: 7 }, (_, i) => ({ ang: 186 + i * 12, len: 31 - i * 2.2 }));

const Wing = ({ flip }) => (
    <g transform={flip ? "scale(-1 1)" : undefined}>
        <g className={sc.wing}>
            {FEATHERS.map(({ ang, len }, i) => {
                const [x, y] = polar(len / 2 + 5, ang);
                return <ellipse key={`o${i}`} cx={-44 + x} cy={6 + y} rx={len / 2} ry="5.4" transform={`rotate(${ang} ${-44 + x} ${6 + y})`} style={{ ...fill("a", "#ffffff"), ...stroke("b", "#8fa0bf") }} strokeWidth="1" />;
            })}
            {FEATHERS.slice(0, 6).map(({ ang, len }, i) => {
                const short = len * 0.6;
                const [x, y] = polar(short / 2 + 4, ang + 5);
                return <ellipse key={`i${i}`} cx={-44 + x} cy={6 + y} rx={short / 2} ry="4.4" transform={`rotate(${ang + 5} ${-44 + x} ${6 + y})`} style={{ ...fill("c", "#dfe6f3"), ...stroke("b", "#8fa0bf") }} strokeWidth="0.8" />;
            })}
        </g>
    </g>
);

const FlameWing = ({ flip, gid }) => (
    <g transform={flip ? "scale(-1 1)" : undefined}>
        {FEATHERS.map(({ ang, len }, i) => (
            <g key={i} transform={`translate(-44 8) rotate(${ang})`}>
                <path className={sc.tongue} style={{ animationDelay: `${(i * 0.17).toFixed(2)}s` }} d={`M4 0 C ${len * 0.35} -8, ${len * 0.75} -5, ${len + 6} 0 C ${len * 0.75} 5, ${len * 0.35} 8, 4 0 Z`} fill={`url(#${gid})`} />
            </g>
        ))}
    </g>
);

const BISCUIT = (() => {
    const p = (r, deg) => polar(r, deg).map((v) => v.toFixed(2)).join(" ");
    return {
        body: `M${p(52, 214)} A52 52 0 0 1 ${p(52, 300)} Q${p(62, 309)} ${p(70, 298)} A70 70 0 0 0 ${p(70, 220)} Q${p(63, 205)} ${p(52, 214)} Z`,
        belly: `M${p(53, 232)} A53 53 0 0 1 ${p(53, 286)} A60 60 0 0 0 ${p(60, 232)} Z`,
        stripes: [244, 256, 268].map((deg) => `M${p(60, deg)} L${p(69, deg + 2)}`),
        tail: `M${p(58, 214)} Q${p(70, 196)} ${p(66, 178)} Q${p(62, 166)} ${p(70, 160)}`,
        head: polar(62, 309),
    };
})();

const EMBLEMS = {
    wendelChest: () => {
        const [hx, hy] = BISCUIT.head;
        return (
            <>
                <path d={BISCUIT.tail} fill="none" stroke="#3d3a3f" strokeWidth="6.5" strokeLinecap="round" />
                <path d={BISCUIT.body} fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1.2" />
                <path d={BISCUIT.belly} fill="#4c4850" />
                {BISCUIT.stripes.map((d) => (
                    <path key={d} d={d} stroke="#2a282d" strokeWidth="2.2" strokeLinecap="round" />
                ))}
                <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) rotate(28)`}>
                    <path d="M-10 -5 L-9 -17 L-2 -9 Z M2 -9 L9 -17 L10 -5 Z" fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M-8 -8 L-7.5 -13.5 L-4 -9.5 Z M4 -9.5 L7.5 -13.5 L8 -8 Z" fill="#d98a9a" />
                    <circle r="11" fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1" />
                    <path d="M-7 0 Q-4.5 2.4 -2 0 M2 0 Q4.5 2.4 7 0" stroke="#a8a1ab" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                    <circle cy="4" r="1.4" fill="#d98a9a" />
                    <path d="M-5 5 L-13 4 M-5 6.5 L-13 8 M5 5 L13 4 M5 6.5 L13 8" stroke="#8a838c" strokeWidth="0.7" />
                </g>
                <text className={sc.twinkle} x={(hx + 10).toFixed(1)} y={(hy - 16).toFixed(1)} fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill="#e9e2f5">
                    z
                </text>
            </>
        );
    },
    pantheon: () => (
        <>
            <circle r="55" fill="none" style={stroke("c", "#d8b24a")} strokeWidth="2.6" />
            <circle r="76" fill="none" style={stroke("c", "#d8b24a")} strokeWidth="1.2" strokeDasharray="1.5 4" />
            {PANTHEON_SPECTRUM.map((color, i) => (
                <g key={color} transform={`rotate(${i * 45})`}>
                    <rect x="-5" y="-71" width="10" height="15" rx="0.8" style={{ ...fill("a", "#fbf8f1"), ...stroke("b", "#a89a7e") }} strokeWidth="0.9" />
                    <path d="M-1.8 -69.5V-57.5M1.8 -69.5V-57.5" fill="none" style={stroke("b", "#a89a7e")} strokeWidth="0.6" strokeOpacity="0.7" />
                    <rect x="-7" y="-74.5" width="14" height="3.8" rx="1" style={fill("c", "#d8b24a")} />
                    <rect x="-6.6" y="-57" width="13.2" height="2.8" rx="0.8" style={fill("c", "#d8b24a")} />
                    <path d="M0 -84 L4 -79.5 L0 -75 L-4 -79.5 Z" fill={color} stroke="#ffffff" strokeWidth="0.9" className={sc.pantheon_gem} style={{ animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
                </g>
            ))}
        </>
    ),
    ribbon: () => (
        <>
            <path d="M-58 44 L-76 47 L-68 55 L-76 63 L-56 60 Z" style={fill("b", "#a8223a")} />
            <path d="M58 44 L76 47 L68 55 L76 63 L56 60 Z" style={fill("b", "#a8223a")} />
            <path d="M-62 40 Q0 54 62 40 L62 57 Q0 71 -62 57 Z" style={fill("a", "#e8455d")} />
            <path d="M-62 42 Q0 56 62 42" fill="none" style={stroke("c", "#ffd0d8")} strokeWidth="1.2" strokeDasharray="2 2.4" />
            <path d="M-62 55 Q0 69 62 55" fill="none" style={stroke("c", "#ffd0d8")} strokeWidth="1.2" strokeDasharray="2 2.4" />
            {[-30, 0, 30].map((x) => (
                <path key={x} d={starPath(x, 55.5 + Math.abs(x) * -0.12, 3.6)} fill="#ffffff" />
            ))}
        </>
    ),
    wings: () => (
        <>
            <Wing />
            <Wing flip />
        </>
    ),
    shield: () => (
        <>
            <path d="M0 -64 C26 -64 48 -58 61 -50 C63 2 44 46 0 71 C-44 46 -63 2 -61 -50 C-48 -58 -26 -64 0 -64 Z" style={{ ...fill("a", "#2f5fd0"), ...stroke("c", "#ffd34d") }} strokeWidth="3.4" />
            <path d="M0 -57 C22 -57 40 -52 52 -45 C54 0 38 38 0 61 C-38 38 -54 0 -52 -45 C-40 -52 -22 -57 0 -57 Z" fill="none" style={stroke("b", "#1d3f96")} strokeWidth="2.4" />
            <path d="M-34 52 L0 30 L34 52" fill="none" style={stroke("c", "#ffd34d")} strokeWidth="3" />
            <path d={starPath(-40, -44, 4.6)} style={fill("c", "#ffd34d")} />
            <path d={starPath(40, -44, 4.6)} style={fill("c", "#ffd34d")} />
        </>
    ),
    gear: () => (
        <g className={sc.spin_slow}>
            <polygon points={GEAR} style={{ ...fill("a", "#8d97aa"), ...stroke("b", "#4f586b") }} strokeWidth="1.6" strokeLinejoin="round" />
            <circle r="56.5" fill="none" style={stroke("b", "#4f586b")} strokeWidth="1.2" />
            {Array.from({ length: 8 }, (_, i) => {
                const [x, y] = polar(54, i * 45 + 22.5);
                return <circle key={i} cx={x} cy={y} r="1.7" style={fill("c", "#e3e7ef")} />;
            })}
        </g>
    ),
    crown: () => (
        <>
            <polygon points="-25,-46 -29,-64 -15,-55 0,-68 15,-55 29,-64 25,-46" style={{ ...fill("a", "#f5b700"), ...stroke("b", "#9a6b00") }} strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="-26" y="-50" width="52" height="7" rx="2" style={{ ...fill("b", "#d99a00"), ...stroke("b", "#9a6b00") }} strokeWidth="1.2" />
            <circle cx="-29" cy="-65" r="2.6" style={fill("c", "#ff4d6d")} />
            <circle cx="0" cy="-69" r="3" style={fill("glow", "#4dd2ff")} />
            <circle cx="29" cy="-65" r="2.6" style={fill("c", "#ff4d6d")} />
            {[-15, 0, 15].map((x, i) => (
                <circle key={x} cx={x} cy="-46.5" r="1.8" style={i === 1 ? fill("glow", "#4dd2ff") : fill("c", "#7cff9e")} />
            ))}
            <path className={sc.twinkle} d={starPath(-12, -60, 3)} fill="#ffffff" />
        </>
    ),
    sunburst: () => (
        <g className={sc.spin_slow}>
            {SUN_RAYS.map((ray, i) => (
                <polygon key={i} points={ray} style={i % 2 ? fill("b", "#ff9a1f") : fill("a", "#ffc94a")} />
            ))}
        </g>
    ),
    orbit: () => (
        <>
            {[-22, 22].map((tilt, i) => (
                <g key={tilt} transform={`rotate(${tilt})`}>
                    <ellipse rx="70" ry="19" fill="none" style={stroke("a", "#8fd3ff")} strokeWidth="1.4" opacity="0.75" />
                    <g className={sc.orbit_x} style={{ animationDelay: `${-i * 1.7}s` }}>
                        <g className={sc.orbit_y} style={{ animationDelay: `${-i * 1.7 - 0.95}s` }}>
                            <circle r={i ? 3.4 : 4.6} style={fill(i ? "c" : "b", i ? "#ffe08a" : "#5b8cff")} />
                        </g>
                    </g>
                </g>
            ))}
        </>
    ),
    crystal: () => (
        <>
            {CRYSTALS.map(({ deg, shard, line }) => (
                <g key={deg}>
                    <polygon points={shard} style={{ ...fill("a", "#7fe3ff"), ...stroke("b", "#3b7bd6") }} strokeWidth="1" strokeLinejoin="round" opacity="0.92" />
                    <line x1={line[0][0]} y1={line[0][1]} x2={line[1][0]} y2={line[1][1]} style={stroke("c", "#ffffff")} strokeWidth="0.9" opacity="0.8" />
                </g>
            ))}
            {CRYSTALS.filter((_, i) => i % 3 === 0).map(({ deg, tip }, i) => {
                const [x, y] = polar(tip + 2, deg);
                return <path key={deg} className={sc.twinkle} style={{ animationDelay: `${i * 0.6}s` }} d={starPath(x, y, 3.2)} fill="#ffffff" />;
            })}
        </>
    ),
    phoenix: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" style={{ stopColor: "var(--em-c, #fff3a0)" }} />
                    <stop offset="0.45" style={{ stopColor: "var(--em-a, #ff9a1f)" }} />
                    <stop offset="1" style={{ stopColor: "var(--em-b, #e0261b)" }} />
                </linearGradient>
            </defs>
            <FlameWing gid={gid} />
            <FlameWing gid={gid} flip />
            {[-10, 0, 10].map((x, i) => (
                <g key={x} transform={`translate(${x} 50) rotate(${90 + x * 1.4})`}>
                    <path className={sc.tongue} style={{ animationDelay: `${i * 0.23}s` }} d={`M2 0 C 8 -5, 14 -3, ${i === 1 ? 24 : 18} 0 C 14 3, 8 5, 2 0 Z`} fill={`url(#${gid})`} />
                </g>
            ))}
            {[-30, -8, 16, 34].map((x, i) => (
                <circle key={x} className={sc.ember} style={{ ...fill("c", "#fff3a0"), animationDelay: `${i * 0.55}s` }} cx={x} cy="-48" r="1.6" />
            ))}
        </>
    ),
    constellation: () => (
        <>
            <polygon points={pts(STARS.map((s) => [s.x, s.y]))} fill="none" style={stroke("a", "#bcd2ff")} strokeWidth="0.8" opacity="0.55" />
            {STARS.map((s, i) => (
                <g key={i}>
                    <circle cx={s.x} cy={s.y} r={s.size * 0.9} style={fill("b", "#6f8cff")} opacity="0.35" />
                    <path className={sc.twinkle} style={{ animationDelay: `${s.delay}s` }} d={starPath(s.x, s.y, s.size)} fill="#ffffff" />
                </g>
            ))}
        </>
    ),
};

export function EmblemDecor({ kind, tint }) {
    const id = useId().replace(/:/g, "");
    const Emblem = EMBLEMS[kind];
    if (!Emblem) return null;
    return (
        <span className={`${sc.emblem} ${sc[`em_${kind}`] ?? ""}`} style={tint} aria-hidden="true">
            <svg viewBox="-80 -80 160 160" className={sc.emblem_svg}>
                <defs>
                    <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-80" y="-80" width="160" height="160">
                        <rect x="-80" y="-80" width="160" height="160" fill="#ffffff" />
                        <circle r="51.5" fill="#000000" />
                    </mask>
                </defs>
                <g mask={`url(#m${id})`}>
                    <Emblem gid={`g${id}`} />
                </g>
            </svg>
        </span>
    );
}

const BOKEH = Array.from({ length: 14 }, (_, i) => ({ left: rand(i + 3) * 100, top: rand(i + 7) * 100, size: 6 + rand(i + 11) * 10, delay: -rand(i + 13) * 14, hue: ["#ffb3c7", "#b3d4ff", "#ffe1a3", "#c9b3ff", "#b3ffe0"][i % 5] }));
const LEAVES = Array.from({ length: 16 }, (_, i) => ({ left: rand(i + 21) * 100, delay: -rand(i + 23) * 18, time: 14 + rand(i + 25) * 8, size: 1.1 + rand(i + 27) * 0.9, color: ["#8bc34a", "#f4a62a", "#e2603b", "#c7d94a"][i % 4], sway: rand(i + 29) * 6 - 3 }));
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ top: 4 + rand(i + 41) * 70, size: 8 + rand(i + 43) * 8, delay: -rand(i + 45) * 60, time: 50 + rand(i + 47) * 30 }));
const SPARKS = Array.from({ length: 18 }, (_, i) => ({ left: rand(i + 61) * 100, top: rand(i + 63) * 100, delay: rand(i + 65) * 3, size: 0.6 + rand(i + 67) * 0.7 }));
const BALLOONS = [
    { left: 4, color: "#ff5c7a", delay: 0 },
    { left: 9, color: "#ffc94a", delay: -1.2 },
    { left: 89, color: "#5b8cff", delay: -0.6 },
    { left: 94.5, color: "#3bceac", delay: -1.8 },
];
const FLAGS = Array.from({ length: 26 }, (_, i) => ["#ff5c7a", "#ffc94a", "#3bceac", "#5b8cff", "#c77dff"][i % 5]);
const WINDOWS = Array.from({ length: 70 }, (_, i) => ({ left: rand(i + 81) * 100, top: 40 + rand(i + 83) * 55, delay: rand(i + 85) * 6 }));

const Waves = ({ colors }) => (
    <span className={sc.waves}>
        {colors.map((color, i) => (
            <svg key={color} viewBox="0 0 1200 120" preserveAspectRatio="none" className={sc.wave} style={{ "--i": i, animationDuration: `${14 + i * 6}s` }}>
                <path d="M0 60 C 150 20 300 100 450 60 C 600 20 750 100 900 60 C 1050 20 1200 100 1350 60 C 1500 20 1650 100 1800 60 C 1950 20 2100 100 2400 60 L2400 120 L0 120 Z" fill={color} />
            </svg>
        ))}
    </span>
);

const SCENES = {
    backdrop: {
        waves: () => (
            <>
                <span className={sc.waves_top}>
                    <Waves colors={["rgba(255, 179, 199, 0.35)", "rgba(179, 212, 255, 0.35)"]} />
                </span>
                <Waves colors={["rgba(201, 179, 255, 0.35)", "rgba(179, 255, 224, 0.4)", "rgba(255, 225, 163, 0.4)"]} />
            </>
        ),
        bokeh: () =>
            BOKEH.map((b, i) => <span key={i} className={sc.bokeh} style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.size}cqmin`, height: `${b.size}cqmin`, background: b.hue, animationDelay: `${b.delay}s` }} />),
        leaves: () =>
            LEAVES.map((leaf, i) => (
                <span key={i} className={sc.leaf_lane} style={{ left: `${leaf.left}%`, animationDelay: `${leaf.delay}s`, animationDuration: `${leaf.time}s` }}>
                    <span className={sc.leaf} style={{ width: `${leaf.size * 1.6}cqmin`, height: `${leaf.size}cqmin`, background: leaf.color, "--sway": `${leaf.sway}cqmin`, animationDelay: `${leaf.delay}s` }} />
                </span>
            )),
        clouds: () =>
            CLOUDS.map((cloud, i) => <span key={i} className={sc.cloud} style={{ top: `${cloud.top}%`, width: `${cloud.size * 2.2}cqmin`, height: `${cloud.size}cqmin`, animationDelay: `${cloud.delay}s`, animationDuration: `${cloud.time}s` }} />),
        aurora: () => (
            <>
                <span className={`${sc.aurora_band} ${sc.aurora_a}`} />
                <span className={`${sc.aurora_band} ${sc.aurora_b}`} />
                <span className={`${sc.aurora_band} ${sc.aurora_c}`} />
            </>
        ),
        prism: () => (
            <>
                <span className={sc.prism_beams} />
                {SPARKS.map((s, i) => (
                    <span key={i} className={sc.prism_spark} style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size * 2}cqmin`, height: `${s.size * 2}cqmin`, animationDelay: `${s.delay}s` }} />
                ))}
            </>
        ),
    },
    summary: {
        sunrise: () => (
            <>
                <span className={sc.sunrise_rays} />
                <span className={sc.sunrise_sun} />
            </>
        ),
        stage: () => (
            <>
                <span className={`${sc.spot} ${sc.spot_l}`} />
                <span className={`${sc.spot} ${sc.spot_r}`} />
                <span className={`${sc.curtain} ${sc.curtain_l}`} />
                <span className={`${sc.curtain} ${sc.curtain_r}`} />
                <span className={sc.valance} />
            </>
        ),
        ocean: () => <Waves colors={["rgba(64, 196, 255, 0.35)", "rgba(0, 150, 220, 0.35)", "rgba(0, 110, 190, 0.4)"]} />,
        party: () => (
            <>
                <span className={sc.bunting}>
                    {FLAGS.map((color, i) => (
                        <span key={i} className={sc.flag} style={{ background: color, animationDelay: `${(i % 7) * 0.2}s` }} />
                    ))}
                </span>
                {BALLOONS.map((b) => (
                    <span key={b.left} className={sc.balloon} style={{ left: `${b.left}%`, "--c": b.color, animationDelay: `${b.delay}s` }} />
                ))}
            </>
        ),
        mountains: () => (
            <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className={sc.mountains}>
                <path d="M0 210 L120 120 L230 190 L380 70 L520 180 L640 110 L790 200 L930 90 L1060 170 L1200 120 L1200 300 L0 300 Z" fill="#c7b8f5" />
                <path d="M0 240 L160 170 L300 230 L460 150 L600 225 L760 160 L900 235 L1040 175 L1200 220 L1200 300 L0 300 Z" fill="#9d8fe0" />
                <path d="M380 70 L410 95 L395 92 L380 104 L366 92 L352 96 Z M930 90 L958 112 L944 110 L930 121 L917 110 L903 113 Z" fill="#ffffff" />
                <path d="M0 270 L200 220 L380 262 L560 215 L740 265 L920 222 L1100 262 L1200 240 L1200 300 L0 300 Z" fill="#7464c9" />
            </svg>
        ),
        city: () => (
            <>
                {SPARKS.map((s, i) => (
                    <span key={i} className={sc.night_star} style={{ left: `${s.left}%`, top: `${s.top * 0.5}%`, animationDelay: `${s.delay}s` }} />
                ))}
                <span className={sc.skyline}>
                    {WINDOWS.map((w, i) => (
                        <span key={i} className={sc.window} style={{ left: `${w.left}%`, top: `${w.top}%`, animationDelay: `${w.delay}s` }} />
                    ))}
                </span>
            </>
        ),
        arcade: () => (
            <>
                {SPARKS.map((s, i) => (
                    <span key={i} className={sc.pixel_star} style={{ left: `${s.left}%`, top: `${s.top * 0.6}%`, animationDelay: `${s.delay}s` }} />
                ))}
                <span className={sc.arcade_floor} />
            </>
        ),
        gold: () => (
            <>
                <span className={sc.gold_shine} />
                {SPARKS.map((s, i) => (
                    <span key={i} className={sc.gold_spark} style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.size * 2.2}cqmin`, height: `${s.size * 2.2}cqmin`, animationDelay: `${s.delay}s` }} />
                ))}
            </>
        ),
    },
};

export function SceneDecor({ category, kind, fixed = false }) {
    const Scene = SCENES[category]?.[kind];
    if (!Scene) return null;
    return (
        <span className={`${sc.scene} ${fixed ? sc.scene_fixed : ""} ${sc[`scene_${kind}`] ?? ""}`} aria-hidden="true">
            <Scene />
        </span>
    );
}

const Scaled = ({ scale, width, height, children }) => (
    <span className={sc.pv_box} style={{ width: width * scale, height: height * scale }}>
        <span className={sc.pv_scaled} style={{ width, height, transform: `scale(${scale})` }}>
            {children}
        </span>
    </span>
);

const TIER = { "--tier": "#f5b700", "--tier-dark": "#a87400", "--tier-light": "#fff1a0" };

const MiniCircle = ({ md = false }) => (
    <span className={`${css.circle} ${md ? css.circle_md : css.circle_lg}`}>
        <span className={css.circle_label}>LEVEL</span>
        <span className={`${css.lvnum} ${css.circle_number}`}>42</span>
    </span>
);

const MiniRows = () => (
    <span className={css.rows} style={{ width: "100%" }}>
        {[0, 1, 2].map((i) => (
            <span key={i} className={`${css.row} ${i === 1 ? css.row_active : i === 0 ? css.row_done : ""}`}>
                <span className={css.row_main}>
                    <span className={css.row_title}>{["Group stage", "Playoffs", "Grand Final"][i]}</span>
                </span>
                <span className={css.chip_xp}>+{[120, 340, 560][i]} XP</span>
            </span>
        ))}
    </span>
);

export function ShowcasePreview({ category, kind }) {
    if (category === "emblem")
        return (
            <span className={sc.pv_emblem}>
                <span className={sc.pv_emblem_ring}>
                    <span>42</span>
                </span>
                <EmblemDecor kind={kind} />
            </span>
        );
    if (category === "widget")
        return (
            <Scaled scale={0.15} width={400} height={112}>
                <span className={`${css.widget} ${widgetClassOf(kind)}`} style={{ position: "relative", top: 0, right: 0 }}>
                    <MiniCircle md />
                    <span className={sc.pv_bar}>
                        <span />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "achPop")
        return (
            <Scaled scale={0.12} width={480} height={420}>
                <span className={`${css.ach_shake} ${achPopClassOf(kind)}`} style={TIER}>
                    <span className={css.ach_kicker}>Achievement unlocked</span>
                    <span className={sc.pv_medal} />
                    <span className={css.ach_name}>Hands On</span>
                    <span className={css.ach_tier} style={{ color: "#a87400" }}>
                        Gold
                    </span>
                    <span className={css.ach_text}>Finish a tournament without using Simulate</span>
                </span>
            </Scaled>
        );
    if (category === "taskPop")
        return (
            <Scaled scale={0.13} width={440} height={190}>
                <span className={`${sc.pv_tpop} ${taskPopClassOf(kind)}`} style={{ "--task-color": "#2f80ed" }}>
                    <span className={css.tpop_head}>
                        <span className={css.tpop_icon}>
                            <FaListCheck />
                        </span>
                        <span className={css.tpop_kicker}>Daily task complete</span>
                    </span>
                    <span className={`${css.task_card} ${css.task_done}`}>
                        <span className={css.task_top}>
                            <span className={css.task_check}>
                                <FaCheck />
                            </span>
                            <span className={css.task_text}>Guess 5 matches right</span>
                        </span>
                        <span className={css.task_foot}>
                            <span>Completed</span>
                            <span className={css.chip_xp}>+60 XP</span>
                        </span>
                    </span>
                </span>
            </Scaled>
        );
    if (category === "summary")
        return (
            <Scaled scale={0.15} width={420} height={300}>
                <span className={`${sc.pv_screen} ${summaryClassOf(kind)}`}>
                    <SceneDecor category="summary" kind={kind} />
                    <span className={sc.pv_screen_inner}>
                        <span className={css.summary_head} style={{ marginBottom: 10 }}>
                            <span className={css.summary_title}>Fivefold #1</span>
                        </span>
                        <MiniRows />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "backdrop")
        return (
            <Scaled scale={0.15} width={420} height={300}>
                <span className={`${sc.pv_screen} ${backdropClassOf(kind)}`}>
                    <SceneDecor category="backdrop" kind={kind} />
                    <span className={sc.pv_screen_inner}>
                        <span className={sc.pv_card} />
                        <span className={sc.pv_card} />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "tabs")
        return (
            <Scaled scale={0.36} width={170} height={60}>
                <span className={`${sc.pv_tabs} ${tabsClassOf(kind)}`}>
                    <span className={page.groups_navigation} style={{ gap: 18 }}>
                        {["Level", "Tasks"].map((label, i) => (
                            <span key={label} data-group-active={i === 0} style={{ display: "inline-block", fontFamily: "inherit" }} className={`${page.resultsNavigationButton} ${page.groupNavigationButton} ${i === 0 ? page.resultsNavigationButtonActive : ""}`}>
                                {label}
                            </span>
                        ))}
                        <span className={page.groupNavigationIndicator} style={{ left: 0, width: 62 }} />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "badge")
        return (
            <span className={sc.pv_badge}>
                <span className={`${css.tab_new} ${badgeClassOf(kind)}`}>3</span>
            </span>
        );
    return null;
}
