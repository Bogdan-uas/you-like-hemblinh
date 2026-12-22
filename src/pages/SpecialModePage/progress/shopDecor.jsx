import { memo, useMemo } from "react";
import shop from "./ShowmanShop.module.css";
import { ANCHORS, SWAGS, TOP, sagOf, swagD } from "./garlandRope.js";

const rand = (i) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};

const alongSwags = (perSwag, skipHat = false) => {
    const list = [];
    ANCHORS.slice(1).forEach((x1, i) => {
        const x0 = ANCHORS[i];
        if (skipHat && x0 === 548) return;
        const sag = sagOf(x0, x1);
        for (let k = 1; k <= perSwag; k++) {
            const t = k / (perSwag + 1);
            const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
            const y = (1 - t) * (1 - t) * TOP + 2 * (1 - t) * t * (TOP + sag * 2) + t * t * TOP;
            list.push({ x, y, t, swag: i, i: i * perSwag + k });
        }
    });
    return list;
};

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => {
    if (!t) return a;
    const [r1, g1, b1] = toRgb(a);
    const [r2, g2, b2] = toRgb(b);
    const c = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
    return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
};

const GARLANDS = {
    christmas: { kind: "fir", colors: ["#d83a3a", "#e8c36a", "#3a7bd8", "#e8e8f0"] },
    newYear: { kind: "tinsel", colors: ["#e8c36a", "#d8dee8", "#f4d06f"] },
    halloween: { kind: "bunting", colors: ["#f08a24", "#7b3fa0", "#8bc34a"] },
    valentine: { kind: "hearts", colors: ["#e8455d", "#ff8fab", "#fbe3ea"] },
    lunarNewYear: { kind: "bunting", colors: ["#d8262b", "#e8c36a"] },
    stPatrick: { kind: "shamrocks", colors: ["#2e9a4a", "#6bcf6b"] },
    aprilFools: { kind: "bunting", colors: ["#ff4d6d", "#ffd23f", "#3bceac", "#5b8cff"], wonky: true },
    easter: { kind: "eggs", colors: ["#f7b2c8", "#fde68a", "#a7d8f5", "#b8e6c8"] },
    sakura: { kind: "sakura", colors: ["#f3a9c0", "#fbdde6", "#ee8fae"] },
    midsummer: { kind: "flowers", colors: ["#ffffff", "#ffd23f", "#f7b2c8", "#b39ddb"] },
    winter: { kind: "snowflakes", colors: ["#f4fbff", "#cfe6ff"] },
    spring: { kind: "flowers", colors: ["#f7b2c8", "#fff3b0", "#ffffff"] },
    summer: { kind: "bunting", colors: ["#ffd166", "#06d6a0", "#118ab2", "#ef476f"] },
    autumn: { kind: "leaves", colors: ["#d9622b", "#e8a23a", "#b0302a", "#c98a2e"] },
};

function Heart({ x, y, s = 1, fill }) {
    return <path d={`M${x} ${y + 6 * s} C${x - 9 * s} ${y}, ${x - 6 * s} ${y - 7 * s}, ${x} ${y - 3 * s} C${x + 6 * s} ${y - 7 * s}, ${x + 9 * s} ${y}, ${x} ${y + 6 * s} Z`} fill={fill} />;
}

function Shamrock({ x, y, fill }) {
    return (
        <g fill={fill}>
            <circle cx={x - 3.6} cy={y} r={4} />
            <circle cx={x + 3.6} cy={y} r={4} />
            <circle cx={x} cy={y - 5} r={4} />
            <path d={`M${x} ${y + 1} q1 6 4 9`} stroke={fill} strokeWidth="1.6" fill="none" />
        </g>
    );
}

function Flower({ x, y, r = 5, fill, center = "#f4c430" }) {
    return (
        <g>
            {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r * 0.8} cy={y + Math.sin((a * Math.PI) / 180) * r * 0.8} r={r * 0.55} fill={fill} />
            ))}
            <circle cx={x} cy={y} r={r * 0.4} fill={center} />
        </g>
    );
}

function SakuraBlossom({ x, y, r = 6, fill = "#f9cbd8", turn = 0 }) {
    return (
        <g transform={`rotate(${turn} ${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} d={`M${x} ${y} C${x - r * 0.75} ${y - r * 0.35}, ${x - r * 0.6} ${y - r * 0.95}, ${x - r * 0.2} ${y - r} L${x} ${y - r * 0.8} L${x + r * 0.2} ${y - r} C${x + r * 0.6} ${y - r * 0.95}, ${x + r * 0.75} ${y - r * 0.35}, ${x} ${y} Z`} fill={fill} stroke="#d9739a" strokeWidth="0.4" transform={`rotate(${a} ${x} ${y})`} />
            ))}
            <circle cx={x} cy={y} r={r * 0.2} fill="#d9628b" />
        </g>
    );
}

function Rope({ kind, d }) {
    if (kind === "sakura") {
        return (
            <>
                <path d={d} stroke="#5d3f36" strokeWidth="5" fill="none" strokeLinecap="round" />
                <path d={d} stroke="#8a6251" strokeWidth="1.6" fill="none" strokeLinecap="round" transform="translate(0 -1)" />
            </>
        );
    }
    if (kind === "fir") {
        return (
            <>
                <path d={d} stroke="#1f4d2a" strokeWidth="13" fill="none" strokeLinecap="round" />
                <path d={d} stroke="#2f6b3a" strokeWidth="9" fill="none" strokeDasharray="3 4" strokeLinecap="round" />
                <path d={d} stroke="#3f8a4a" strokeWidth="4" fill="none" strokeDasharray="2 6" />
            </>
        );
    }
    if (kind === "tinsel") {
        return (
            <>
                <path d={d} stroke="#c9a23a" strokeWidth="7" fill="none" strokeDasharray="1.5 2" strokeLinecap="round" />
                <path d={d} stroke="#d8dee8" strokeWidth="4" fill="none" strokeDasharray="1 3" transform="translate(0 4)" />
            </>
        );
    }
    return <path d={d} stroke="#b89a72" strokeWidth="1.6" fill="none" opacity="0.8" />;
}

function Ornament({ g, p }) {
    const delay = { animationDelay: `${-rand(p.i) * 3}s` };
    if (g.kind === "fir") {
        return (
            <g className={shop.dangle} style={delay}>
                <line x1={p.x} y1={p.y + 4} x2={p.x} y2={p.y + 14} stroke="#c9a877" strokeWidth="1" />
                <circle cx={p.x} cy={p.y + 20} r="7" fill={g.colors[p.i % 3]} />
                <rect x={p.x - 2.5} y={p.y + 11} width="5" height="3" rx="1" fill="#c9a877" />
                <circle cx={p.x - 2.4} cy={p.y + 17.6} r="2" fill="#ffffff" opacity="0.6" />
            </g>
        );
    }
    if (g.kind === "tinsel") {
        return (
            <g className={shop.dangle} style={delay}>
                <path d={`M${p.x} ${p.y + 3} q -5 10 0 20 q 5 10 0 20`} stroke={["#ff4d6d", "#5b8cff", "#3bceac", "#e8c36a"][p.i % 4]} strokeWidth="3" fill="none" strokeLinecap="round" />
                <path className={shop.twinkle} d={`M${p.x + 8} ${p.y + 10} l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z`} fill="#ffe39a" />
            </g>
        );
    }
    const fill = g.colors[p.i % g.colors.length];
    const tilt = g.wonky ? (rand(p.i) - 0.5) * 40 : 0;
    return (
        <g transform={tilt ? `rotate(${tilt.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})` : undefined}>
            <g className={shop.dangle} style={delay}>
                {g.kind === "bunting" ? <path d={`M${p.x - 10} ${p.y} L${p.x + 10} ${p.y} L${p.x} ${p.y + 20} Z`} fill={fill} stroke="#00000022" strokeWidth="1" /> : null}
                {g.kind === "hearts" ? <Heart x={p.x} y={p.y + 10} s={1.3} fill={fill} /> : null}
                {g.kind === "shamrocks" ? <Shamrock x={p.x} y={p.y + 10} fill={fill} /> : null}
                {g.kind === "eggs" ? (
                    <g>
                        <ellipse cx={p.x} cy={p.y + 12} rx="7" ry="9.5" fill={fill} />
                        <path d={`M${p.x - 6.5} ${p.y + 11} q3.2 -3 6.5 0 q3.2 3 6.5 0`} stroke="#ffffffcc" strokeWidth="1.6" fill="none" />
                    </g>
                ) : null}
                {g.kind === "flowers" ? (
                    <g>
                        <ellipse cx={p.x - 6} cy={p.y + 3} rx="5" ry="2.4" fill="#6b9a4a" transform={`rotate(-20 ${p.x - 6} ${p.y + 3})`} />
                        <Flower x={p.x} y={p.y + 6} r={6} fill={fill} />
                    </g>
                ) : null}
                {g.kind === "sakura" ? (
                    <g>
                        <SakuraBlossom x={p.x - 9} y={p.y - 1} r={7} fill={g.colors[(p.i + 1) % 3]} turn={p.i * 31} />
                        <SakuraBlossom x={p.x + 8} y={p.y + 1} r={6.4} fill={g.colors[(p.i + 2) % 3]} turn={p.i * 47} />
                        <SakuraBlossom x={p.x} y={p.y + 8} r={8} fill={fill} turn={p.i * 19} />
                        <circle cx={p.x + 13} cy={p.y + 9} r="2.2" fill="#d9628b" />
                    </g>
                ) : null}
                {g.kind === "snowflakes" ? (
                    <g stroke={fill} strokeWidth="1.8" strokeLinecap="round">
                        <path d={`M${p.x} ${p.y + 2} L${p.x} ${p.y + 22} M${p.x - 8.7} ${p.y + 7} L${p.x + 8.7} ${p.y + 17} M${p.x + 8.7} ${p.y + 7} L${p.x - 8.7} ${p.y + 17}`} />
                        <path d={`M${p.x - 3} ${p.y + 5} L${p.x} ${p.y + 8} L${p.x + 3} ${p.y + 5} M${p.x - 3} ${p.y + 19} L${p.x} ${p.y + 16} L${p.x + 3} ${p.y + 19}`} strokeWidth="1.2" fill="none" />
                    </g>
                ) : null}
                {g.kind === "leaves" ? <path d={`M${p.x} ${p.y + 1} C${p.x + 9} ${p.y + 6}, ${p.x + 7} ${p.y + 16}, ${p.x} ${p.y + 21} C${p.x - 7} ${p.y + 16}, ${p.x - 9} ${p.y + 6}, ${p.x} ${p.y + 1} Z M${p.x} ${p.y + 3} L${p.x} ${p.y + 19}`} fill={fill} stroke="#5a2a14" strokeWidth="0.8" /> : null}
            </g>
        </g>
    );
}

const HANG_ORIGIN = { transformOrigin: "50% 0%" };

function Garland({ theme }) {
    const g = GARLANDS[theme];
    const per = g?.kind === "fir" || g?.kind === "tinsel" ? 2 : 3;
    const points = useMemo(() => alongSwags(per, true), [per]);
    const lights = useMemo(() => alongSwags(6), []);
    if (!g) return null;
    return (
        <g>
            {SWAGS.map((sw) => (
                <g key={sw.j} data-swag={sw.j}>
                    <g data-rope="">
                        <Rope kind={g.kind} d={swagD(sw)} />
                    </g>
                    {g.kind === "fir"
                        ? lights
                              .filter((p) => p.swag === sw.j)
                              .map((p) => (
                                  <g key={`l${p.i}`} data-hang="" data-fixed="" data-t={p.t}>
                                      <circle className={shop.fairy} style={{ animationDelay: `${-(p.i % 5) * 0.4}s` }} cx={p.x} cy={p.y + 3} r="2.4" fill={g.colors[p.i % g.colors.length]} />
                                  </g>
                              ))
                        : null}
                    {points
                        .filter((p) => p.swag === sw.j)
                        .map((p) => (
                            <g key={p.i} data-hang="" data-t={p.t} style={HANG_ORIGIN}>
                                <Ornament g={g} p={p} />
                            </g>
                        ))}
                </g>
            ))}
        </g>
    );
}

function Hanging({ theme }) {
    if (theme === "sakura") {
        return (
            <g>
                {[
                    [474, 70],
                    [716, 58],
                ].map(([x, len], i) => (
                    <g key={x} className={shop.dangle} style={{ animationDelay: `${-i * 1.3}s` }}>
                        <line x1={x} y1="46" x2={x} y2={len} stroke="#2a1a0e" strokeWidth="2" />
                        <rect x={x - 8} y={len} width="16" height="4" rx="1.5" fill="#5d3f36" />
                        <rect x={x - 13} y={len + 4} width="26" height="36" rx="9" fill="#fbe3ea" />
                        <path d={`M${x - 13} ${len + 13} H${x + 13} M${x - 13} ${len + 22} H${x + 13} M${x - 13} ${len + 31} H${x + 13}`} stroke="#eeb9c9" strokeWidth="1" fill="none" />
                        <SakuraBlossom x={x} y={len + 22} r={8.5} fill="#ee8fae" turn={i * 20} />
                        <ellipse className={shop.lantern_glow} cx={x} cy={len + 22} rx="12" ry="15" fill="#ffb87a" opacity="0.35" />
                        <rect x={x - 8} y={len + 40} width="16" height="4" rx="1.5" fill="#5d3f36" />
                        <path d={`M${x} ${len + 44} L${x} ${len + 56}`} stroke="#c9566f" strokeWidth="2.4" />
                    </g>
                ))}
            </g>
        );
    }
    if (theme === "lunarNewYear") {
        return (
            <g>
                {[
                    [474, 70],
                    [716, 58],
                ].map(([x, len], i) => (
                    <g key={x} className={shop.dangle} style={{ animationDelay: `${-i * 1.3}s` }}>
                        <line x1={x} y1="46" x2={x} y2={len} stroke="#2a1a0e" strokeWidth="2" />
                        <rect x={x - 9} y={len} width="18" height="5" rx="1.5" fill="#e8c36a" />
                        <ellipse cx={x} cy={len + 20} rx="19" ry="16" fill="#d8262b" />
                        <path d={`M${x - 9} ${len + 6} Q${x - 14} ${len + 20} ${x - 9} ${len + 34} M${x} ${len + 4} L${x} ${len + 36} M${x + 9} ${len + 6} Q${x + 14} ${len + 20} ${x + 9} ${len + 34}`} stroke="#a8161b" strokeWidth="1.4" fill="none" />
                        <ellipse className={shop.lantern_glow} cx={x} cy={len + 20} rx="11" ry="9" fill="#ffb04a" opacity="0.35" />
                        <rect x={x - 9} y={len + 34} width="18" height="5" rx="1.5" fill="#e8c36a" />
                        <path d={`M${x - 3} ${len + 39} L${x - 4} ${len + 54} M${x} ${len + 39} L${x} ${len + 56} M${x + 3} ${len + 39} L${x + 4} ${len + 54}`} stroke="#d8262b" strokeWidth="1.6" />
                    </g>
                ))}
            </g>
        );
    }
    if (theme === "halloween") {
        return (
            <g>
                {[
                    [474, 92],
                    [716, 78],
                ].map(([x, y], i) => (
                    <g key={x}>
                        <line x1={x} y1="46" x2={x} y2={y - 6} stroke="#ddd5c6" strokeWidth="0.8" opacity="0.6" />
                        <g className={shop.bat} style={{ animationDelay: `${-i * 0.7}s` }}>
                            <path d={`M${x} ${y} q-8 -8 -20 -4 q4 4 2 9 q6 -3 9 2 q4 -5 9 -2 q5 -3 9 2 q3 -5 9 -2 q-2 -5 2 -9 q-12 -4 -20 4 z`} fill="#1d1620" />
                            <circle cx={x - 2} cy={y + 2} r="1" fill="#ffd34d" />
                            <circle cx={x + 2} cy={y + 2} r="1" fill="#ffd34d" />
                        </g>
                    </g>
                ))}
            </g>
        );
    }
    return null;
}

function Stockings() {
    return (
        <g>
            {[
                [326, "#c8323c"],
                [376, "#2f7a3a"],
            ].map(([x, color], i) => (
                <g key={x} className={shop.dangle} style={{ animationDelay: `${-i * 1.1}s` }}>
                    <path d={`M${x - 8} 300 L${x + 8} 300 L${x + 8} 326 Q${x + 8} 338 ${x - 4} 338 L${x - 14} 338 Q${x - 20} 338 ${x - 20} 332 Q${x - 20} 326 ${x - 12} 326 L${x - 8} 326 Z`} fill={color} />
                    <rect x={x - 10} y="296" width="20" height="8" rx="2" fill="#f4f1ea" />
                    <path d={`M${x - 20} 334 Q${x - 20} 338 ${x - 14} 338`} stroke="#f4f1ea" strokeWidth="4" fill="none" />
                </g>
            ))}
        </g>
    );
}

function SillFlowers() {
    return (
        <g>
            <rect x="86" y="316" width="76" height="13" rx="3" fill="#8a5a32" />
            <rect x="86" y="316" width="76" height="3" rx="1.5" fill="#a8743f" />
            {[
                [96, "#ffffff"],
                [114, "#ffd23f"],
                [132, "#f7b2c8"],
                [150, "#b39ddb"],
            ].map(([x, fill], i) => (
                <g key={x} data-sway="" style={{ transformOrigin: "50% 100%" }}>
                    <path d={`M${x} 318 L${x + (i % 2 ? 2 : -2)} 302`} stroke="#4a7a3a" strokeWidth="1.6" />
                    <ellipse cx={x + (i % 2 ? -4 : 4)} cy="310" rx="4" ry="1.8" fill="#5a8a3a" />
                    <Flower x={x + (i % 2 ? 2 : -2)} y={300} r={5} fill={fill} />
                </g>
            ))}
        </g>
    );
}

function SillBonsai() {
    return (
        <g>
            <path d="M98 318 L150 318 L145 329 L103 329 Z" fill="#4d6f8f" />
            <rect x="95" y="315" width="58" height="4.5" rx="2" fill="#5f86a9" />
            <g data-sway="" style={{ transformOrigin: "50% 100%" }}>
                <path d="M122 316 C118 306 130 302 125 290 M125 300 C116 296 112 292 108 288 M126 298 C134 294 138 292 143 288" stroke="#5d3f36" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                <g fill="#ee9dba">
                    <circle cx="101" cy="289" r="5.4" />
                    <circle cx="108" cy="284" r="6.4" />
                    <circle cx="114" cy="289" r="5.4" />
                    <circle cx="137" cy="289" r="5" />
                    <circle cx="144" cy="284" r="6.2" />
                    <circle cx="150" cy="289" r="5" />
                    <circle cx="116" cy="283" r="6.4" />
                    <circle cx="125" cy="277" r="7.6" />
                    <circle cx="134" cy="283" r="6.4" />
                    <circle cx="125" cy="285" r="6.6" />
                </g>
                <g fill="#f9cbd8">
                    <circle cx="100" cy="288" r="3.2" />
                    <circle cx="107" cy="282" r="4" />
                    <circle cx="143" cy="282" r="3.8" />
                    <circle cx="149" cy="288" r="3" />
                    <circle cx="114" cy="281" r="4" />
                    <circle cx="123" cy="275" r="5" />
                    <circle cx="132" cy="281" r="4" />
                    <circle cx="124" cy="284" r="3.8" />
                </g>
                <SakuraBlossom x={129} y={285} r={4.4} fill="#ffffff" />
                <SakuraBlossom x={110} y={289} r={3.8} fill="#ffffff" turn={24} />
                <SakuraBlossom x={146} y={288} r={3.6} fill="#ffffff" turn={40} />
            </g>
        </g>
    );
}

function CounterItem({ theme }) {
    const x = 188;
    const y = 458;
    switch (theme) {
        case "christmas":
            return (
                <g>
                    <rect x={x - 7} y={y - 10} width="14" height="10" rx="2" fill="#8a4a2a" />
                    <path d={`M${x} ${y - 62} L${x + 13} ${y - 40} L${x + 7} ${y - 40} L${x + 17} ${y - 22} L${x + 9} ${y - 22} L${x + 20} ${y - 10} L${x - 20} ${y - 10} L${x - 9} ${y - 22} L${x - 17} ${y - 22} L${x - 7} ${y - 40} L${x - 13} ${y - 40} Z`} fill="#2f7a3a" />
                    {[
                        [-6, -32, "#d83a3a"],
                        [7, -26, "#e8c36a"],
                        [-10, -16, "#3a7bd8"],
                        [11, -14, "#d83a3a"],
                        [1, -45, "#e8c36a"],
                    ].map(([dx, dy, c], i) => (
                        <circle key={i} className={shop.fairy} style={{ animationDelay: `${-i * 0.35}s` }} cx={x + dx} cy={y + dy} r="2.6" fill={c} />
                    ))}
                    <path className={shop.twinkle} d={`M${x} ${y - 72} l2.6 6 l6.4 0.6 l-5 4.2 l1.6 6.4 l-5.6 -3.4 l-5.6 3.4 l1.6 -6.4 l-5 -4.2 l6.4 -0.6 z`} fill="#ffd34d" />
                </g>
            );
        case "newYear":
            return (
                <g>
                    <path d={`M${x - 14} ${y} L${x - 14} ${y - 34} Q${x - 14} ${y - 42} ${x - 10} ${y - 46} L${x - 10} ${y - 58} L${x - 4} ${y - 58} L${x - 4} ${y - 46} Q${x} ${y - 42} ${x} ${y - 34} L${x} ${y} Z`} fill="#1f4d2a" />
                    <rect x={x - 11} y={y - 62} width="8" height="10" rx="1.5" fill="#e8c36a" />
                    <rect x={x - 13} y={y - 28} width="12" height="12" rx="1" fill="#f4efe2" />
                    <path d={`M${x + 6} ${y - 34} L${x + 20} ${y - 34} L${x + 16} ${y - 18} L${x + 10} ${y - 18} Z`} fill="#fff6cf" opacity="0.75" />
                    <path d={`M${x + 13} ${y - 18} L${x + 13} ${y - 4} M${x + 8} ${y} L${x + 18} ${y}`} stroke="#e8e8f0" strokeWidth="2" />
                    {[0, 1, 2].map((i) => (
                        <circle key={i} className={shop.fizz} style={{ animationDelay: `${-i * 0.6}s` }} cx={x + 11 + i * 2} cy={y - 22} r="1.2" fill="#ffffff" />
                    ))}
                    {[
                        [-30, -2, "#ff4d6d"],
                        [26, -1, "#5b8cff"],
                        [-24, -1, "#e8c36a"],
                        [32, -2, "#3bceac"],
                    ].map(([dx, dy, c], i) => (
                        <rect key={i} x={x + dx} y={y + dy - 2} width="4" height="2.4" fill={c} transform={`rotate(${i * 40} ${x + dx} ${y + dy})`} />
                    ))}
                </g>
            );
        case "halloween":
            return (
                <g>
                    <path d={`M${x} ${y - 32} q2 -6 6 -8`} stroke="#4a6b2a" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <ellipse cx={x} cy={y - 15} rx="20" ry="16" fill="#e8761f" />
                    <path d={`M${x - 8} ${y - 30} Q${x - 12} ${y - 15} ${x - 8} ${y} M${x + 8} ${y - 30} Q${x + 12} ${y - 15} ${x + 8} ${y}`} stroke="#c55a12" strokeWidth="1.6" fill="none" />
                    <g className={shop.jack}>
                        <path d={`M${x - 11} ${y - 20} l5 -6 l5 6 z M${x + 1} ${y - 20} l5 -6 l5 6 z M${x - 11} ${y - 10} q11 9 22 0 l-3 2 l-3 -2 l-3 3 l-3 -3 l-3 3 l-3 -3 l-4 2 z`} fill="#ffd34d" />
                    </g>
                </g>
            );
        case "valentine":
            return (
                <g>
                    <path d={`M${x - 8} ${y} L${x - 10} ${y - 22} Q${x} ${y - 28} ${x + 10} ${y - 22} L${x + 8} ${y} Z`} fill="#c6e0ef" opacity="0.8" />
                    <path d={`M${x} ${y - 24} L${x} ${y - 50}`} stroke="#3f7a3a" strokeWidth="2" />
                    <ellipse cx={x + 6} cy={y - 36} rx="6" ry="2.6" fill="#3f7a3a" transform={`rotate(-30 ${x + 6} ${y - 36})`} />
                    <circle cx={x} cy={y - 56} r="8" fill="#d8263b" />
                    <path d={`M${x - 4} ${y - 57} q4 -5 8 0 q-4 4 -8 0`} fill="#a81530" />
                    {[0, 1, 2].map((i) => (
                        <g key={i} className={shop.float_heart} style={{ animationDelay: `${-i * 1.4}s` }}>
                            <Heart x={x + 14 + i * 4} y={y - 50} s={0.7} fill="#ff8fab" />
                        </g>
                    ))}
                </g>
            );
        case "lunarNewYear":
            return (
                <g>
                    <ellipse cx={x} cy={y - 2} rx="22" ry="4" fill="#d8262b" />
                    {[
                        [-10, -9],
                        [10, -9],
                        [0, -19],
                    ].map(([dx, dy], i) => (
                        <g key={i}>
                            <circle cx={x + dx} cy={y + dy} r="8" fill="#f08a24" />
                            <circle cx={x + dx - 2.5} cy={y + dy - 2.5} r="2" fill="#ffd08a" opacity="0.8" />
                        </g>
                    ))}
                    <ellipse cx={x + 4} cy={y - 28} rx="5" ry="2.2" fill="#3f7a3a" transform={`rotate(-25 ${x + 4} ${y - 28})`} />
                </g>
            );
        case "stPatrick":
            return (
                <g>
                    <path d={`M${x - 26} ${y - 14} A26 26 0 0 1 ${x + 26} ${y - 14}`} stroke="#ff4d6d" strokeWidth="3" fill="none" opacity="0.7" />
                    <path d={`M${x - 22} ${y - 14} A22 22 0 0 1 ${x + 22} ${y - 14}`} stroke="#ffd23f" strokeWidth="3" fill="none" opacity="0.7" />
                    <path d={`M${x - 18} ${y - 14} A18 18 0 0 1 ${x + 18} ${y - 14}`} stroke="#3bceac" strokeWidth="3" fill="none" opacity="0.7" />
                    <path d={`M${x - 15} ${y - 16} L${x + 15} ${y - 16} Q${x + 17} ${y} ${x} ${y} Q${x - 17} ${y} ${x - 15} ${y - 16} Z`} fill="#24242c" />
                    {[-9, -3, 3, 9, -6, 0, 6].map((dx, i) => (
                        <circle key={i} className={i % 3 === 0 ? shop.twinkle : undefined} cx={x + dx} cy={y - 18 - (i > 3 ? 4 : 0)} r="3.4" fill="#f4c430" stroke="#c48a1f" strokeWidth="0.8" />
                    ))}
                </g>
            );
        case "aprilFools":
            return (
                <g transform={`rotate(-8 ${x} ${y})`}>
                    <path d={`M${x - 22} ${y - 6} Q${x - 18} ${y - 18} ${x} ${y - 16} Q${x + 14} ${y - 16} ${x + 18} ${y - 8} L${x + 18} ${y - 2} Q${x} ${y + 2} ${x - 22} ${y - 2} Z`} fill="#ffd23f" />
                    <circle cx={x + 20} cy={y - 14} r="6" fill="#ffd23f" />
                    <path d={`M${x + 17} ${y - 20} q2 -6 4 -1 q2 -5 4 1 q2 -4 2 2`} fill="#e8455d" />
                    <path d={`M${x + 25} ${y - 14} l7 2 l-7 2 z`} fill="#f08a24" />
                    <path d={`M${x + 19} ${y - 16} l2 2 m0 -2 l-2 2`} stroke="#2a1a0e" strokeWidth="1.2" />
                    <path d={`M${x - 8} ${y - 2} l-2 6 m6 -6 l2 6`} stroke="#f08a24" strokeWidth="2" />
                </g>
            );
        case "easter":
            return (
                <g>
                    {[
                        [-9, "#f7b2c8"],
                        [9, "#a7d8f5"],
                        [0, "#fde68a"],
                    ].map(([dx, c], i) => (
                        <ellipse key={i} cx={x + dx} cy={y - 18 - (i === 2 ? 4 : 0)} rx="6" ry="8" fill={c} />
                    ))}
                    <path d={`M${x - 18} ${y - 16} L${x + 18} ${y - 16} L${x + 14} ${y} L${x - 14} ${y} Z`} fill="#b9853f" />
                    <path d={`M${x - 16} ${y - 10} L${x + 16} ${y - 10} M${x - 15} ${y - 5} L${x + 15} ${y - 5}`} stroke="#8a5a2a" strokeWidth="1.4" />
                    <path d={`M${x - 16} ${y - 16} Q${x} ${y - 46} ${x + 16} ${y - 16}`} stroke="#8a5a2a" strokeWidth="2.4" fill="none" />
                </g>
            );
        case "sakura":
            return (
                <g>
                    <path d={`M${x - 34} ${y + 4} L${x - 26} ${y - 8} L${x + 28} ${y - 8} L${x + 36} ${y + 4} Z`} fill="#ee8fae" />
                    <path d={`M${x - 14} ${y - 8} L${x - 19} ${y + 4} M${x + 1} ${y - 8} L${x + 1} ${y + 4} M${x + 15} ${y - 8} L${x + 20} ${y + 4} M${x - 30} ${y - 2} L${x + 32} ${y - 2}`} stroke="#fdeaf0" strokeWidth="2" />
                    <path d={`M${x - 24} ${y - 26} h19 v14 q0 6 -9.5 6 q-9.5 0 -9.5 -6 Z`} fill="#6f9a86" />
                    <ellipse cx={x - 14.5} cy={y - 26} rx="9.5" ry="2.6" fill="#b9d08a" />
                    {[0, 1].map((i) => (
                        <path key={i} className={shop.wisp} style={{ animationDelay: `${-i * 2.4}s` }} d={`M${x - 17 + i * 5} ${y - 30} q -4 -6 0 -12 q 4 -6 0 -12`} stroke="#e8e2d8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    ))}
                    <ellipse cx={x + 14} cy={y - 5} rx="17" ry="4" fill="#f4efe2" />
                    {[
                        [7, -9],
                        [21, 5],
                    ].map(([dx, turn]) => (
                        <g key={dx} transform={`rotate(${turn} ${x + dx} ${y - 6})`}>
                            <path d={`M${x + dx} ${y - 5} V${y - 45}`} stroke="#c9a877" strokeWidth="1.8" strokeLinecap="round" />
                            <circle cx={x + dx} cy={y - 14} r="6" fill="#a9c97e" />
                            <circle cx={x + dx} cy={y - 24.5} r="6" fill="#fffaf2" />
                            <circle cx={x + dx} cy={y - 35} r="6" fill="#f3a9c0" />
                        </g>
                    ))}
                </g>
            );
        case "midsummer":
        case "spring":
            return (
                <g>
                    <path d={`M${x - 10} ${y} L${x - 12} ${y - 18} L${x + 12} ${y - 18} L${x + 10} ${y} Z`} fill={theme === "spring" ? "#c97a4a" : "#c6e0ef"} opacity={theme === "spring" ? 1 : 0.8} />
                    {(theme === "spring"
                        ? [
                              [-5, -42, "#e8455d"],
                              [6, -38, "#ffd23f"],
                          ]
                        : [
                              [-7, -36, "#ffffff"],
                              [0, -44, "#ffd23f"],
                              [7, -36, "#b39ddb"],
                          ]
                    ).map(([dx, dy, c], i) => (
                        <g key={i}>
                            <path d={`M${x + dx * 0.4} ${y - 18} L${x + dx} ${y + dy + 6}`} stroke="#3f7a3a" strokeWidth="1.8" />
                            {theme === "spring" ? <path d={`M${x + dx - 5} ${y + dy} Q${x + dx} ${y + dy + 12} ${x + dx + 5} ${y + dy} L${x + dx + 2.5} ${y + dy + 3} L${x + dx} ${y + dy - 2} L${x + dx - 2.5} ${y + dy + 3} Z`} fill={c} /> : <Flower x={x + dx} y={y + dy} r={5} fill={c} />}
                        </g>
                    ))}
                </g>
            );
        case "winter":
            return (
                <g>
                    <path d={`M${x - 12} ${y - 26} L${x + 10} ${y - 26} L${x + 8} ${y} L${x - 10} ${y} Z`} fill="#b0303a" />
                    <path d={`M${x + 9} ${y - 20} q9 1 8 8 q-1 6 -9 5`} stroke="#b0303a" strokeWidth="3" fill="none" />
                    <ellipse cx={x - 1} cy={y - 26} rx="11" ry="2.6" fill="#5a2f1a" />
                    {[0, 1].map((i) => (
                        <path key={i} className={shop.wisp} style={{ animationDelay: `${-i * 2.4}s` }} d={`M${x - 4 + i * 6} ${y - 30} q -4 -6 0 -12 q 4 -6 0 -12`} stroke="#e8e2d8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    ))}
                </g>
            );
        case "summer":
            return (
                <g>
                    <path d={`M${x - 9} ${y} L${x - 11} ${y - 32} L${x + 11} ${y - 32} L${x + 9} ${y} Z`} fill="#fff6cf" opacity="0.55" />
                    <path d={`M${x - 10} ${y - 2} L${x - 10.6} ${y - 24} L${x + 10.6} ${y - 24} L${x + 10} ${y - 2} Z`} fill="#ffe066" opacity="0.85" />
                    <path d={`M${x + 4} ${y - 20} L${x + 12} ${y - 44}`} stroke="#ff4d6d" strokeWidth="2.4" strokeLinecap="round" />
                    <circle cx={x - 9} cy={y - 32} r="7" fill="#ffe066" stroke="#e8c33a" strokeWidth="1.4" />
                    <path d={`M${x - 9} ${y - 32} l0 -6 M${x - 9} ${y - 32} l5 3 M${x - 9} ${y - 32} l-5 3`} stroke="#fff6cf" strokeWidth="1" />
                    {[0, 1].map((i) => (
                        <circle key={i} className={shop.fizz} style={{ animationDelay: `${-i * 0.9}s` }} cx={x - 3 + i * 6} cy={y - 8} r="1.3" fill="#ffffff" />
                    ))}
                </g>
            );
        case "autumn":
            return (
                <g>
                    <path d={`M${x + 4} ${y - 26} q3 -6 7 -7`} stroke="#5a4a2a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                    <ellipse cx={x + 4} cy={y - 12} rx="16" ry="12" fill="#d9722b" />
                    <path d={`M${x - 2} ${y - 23} Q${x - 5} ${y - 12} ${x - 2} ${y} M${x + 10} ${y - 23} Q${x + 13} ${y - 12} ${x + 10} ${y}`} stroke="#b0561a" strokeWidth="1.4" fill="none" />
                    <circle cx={x - 18} cy={y - 7} r="7" fill="#b0302a" />
                    <path d={`M${x - 18} ${y - 14} l1 -4`} stroke="#5a4a2a" strokeWidth="1.6" />
                    <path d={`M${x + 22} ${y - 2} C${x + 30} ${y - 6}, ${x + 32} ${y - 14}, ${x + 26} ${y - 18} C${x + 22} ${y - 12}, ${x + 18} ${y - 8}, ${x + 22} ${y - 2} Z`} fill="#e8a23a" />
                </g>
            );
        default:
            return null;
    }
}

export const DecorBack = memo(function DecorBack({ theme }) {
    if (!theme) return null;
    return (
        <>
            <g className={shop.hit} data-hit="decor" data-sub="garland">
                <Garland theme={theme} />
            </g>
            <g className={shop.hit} data-hit="decor" data-sub="hanging">
                <Hanging theme={theme} />
            </g>
        </>
    );
});

export const DecorShelf = memo(function DecorShelf({ theme }) {
    if (!theme) return null;
    return (
        <g className={shop.hit} data-hit="decor" data-sub="shelf">
            {theme === "christmas" ? <Stockings /> : null}
            {theme === "midsummer" || theme === "spring" ? <SillFlowers /> : null}
            {theme === "sakura" ? <SillBonsai /> : null}
        </g>
    );
});

export const WindowGarland = memo(function WindowGarland({ theme, x0, x1, y, sag }) {
    const g = GARLANDS[theme];
    if (!g) return null;
    const mid = (x0 + x1) / 2;
    const low = y + sag * 2;
    const count = g.kind === "fir" || g.kind === "tinsel" ? 2 : 3;
    const points = Array.from({ length: count }, (_, k) => {
        const t = (k + 1) / (count + 1);
        return { x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mid + t * t * x1, y: (1 - t) * (1 - t) * y + 2 * (1 - t) * t * low + t * t * y, t, i: k + 1 };
    });
    return (
        <g>
            <Rope kind={g.kind} d={`M${x0} ${y} Q${mid} ${low} ${x1} ${y}`} />
            {points.map((p) => (
                <g key={p.i} style={HANG_ORIGIN}>
                    <Ornament g={g} p={p} />
                </g>
            ))}
        </g>
    );
});

export const DecorFront = memo(function DecorFront({ theme }) {
    if (!theme) return null;
    return (
        <>
            <g className={shop.hit} data-hit="decor" data-sub="item">
                <g data-move="decor" data-sub="item" style={{ transformOrigin: "50% 100%" }}>
                    <CounterItem theme={theme} />
                </g>
            </g>
            {theme === "easter" ? (
                <g className={shop.hit} data-hit="decor" data-sub="egg">
                    <g data-move="decor" data-sub="egg" style={{ transformOrigin: "50% 100%" }}>
                        <ellipse cx="968" cy="450" rx="6" ry="8" fill="#a7d8f5" />
                        <path d="M962.4 449 q2.8 -2.8 5.6 0 q2.8 2.8 5.6 0" stroke="#ffffff" strokeWidth="1.5" fill="none" />
                        <circle cx="965.6" cy="446" r="1.4" fill="#ffffff" opacity="0.7" />
                    </g>
                </g>
            ) : null}
        </>
    );
});

const SEASON_LAND = {
    winter: { hill: "#e9f0f8", far: "#d2dfee", house: "#6b5a50", roof: "#f7fbff", tree: null },
    spring: { hill: "#7cc25e", far: "#a3d97f", house: "#5a6b4a", roof: null, tree: "#f5b8cf" },
    summer: { hill: "#5a9e40", far: "#7dbd58", house: "#4e6b42", roof: null, tree: "#2f7a32" },
    autumn: { hill: "#b27a34", far: "#cf9a4a", house: "#5a4632", roof: null, tree: "#d9622b" },
};

const NIGHT = { night: ["#0d1330", 0.72], evening: ["#4a2240", 0.42], morning: ["#ffd9b0", 0.08], day: ["#ffffff", 0] };

const FALLERS = {
    winter: { count: 16, kind: "snow" },
    spring: { count: 7, kind: "petal" },
    autumn: { count: 8, kind: "leaf" },
};

const FALL_COLORS = { snow: ["#ffffff"], petal: ["#f7b2c8", "#ffffff", "#fbd3e0"], leaf: ["#e07b2a", "#b0302a", "#e8a23a"] };

export const SeasonView = memo(function SeasonView({ season, sky }) {
    const land = SEASON_LAND[season] ?? SEASON_LAND.summer;
    const [tone, amount] = NIGHT[sky] ?? NIGHT.day;
    const paint = (color) => mix(color, tone, amount);
    const fall = FALLERS[season];
    const flakes = useMemo(
        () =>
            fall
                ? Array.from({ length: fall.count }, (_, i) => ({
                      x: 86 + rand(i + 1) * 160,
                      r: fall.kind === "snow" ? 1.2 + rand(i + 7) * 1.3 : 1,
                      d: (fall.kind === "snow" ? 7 : 9) + rand(i + 5) * 5,
                      delay: -rand(i + 11) * 12,
                      sway: (rand(i + 2) - 0.5) * (fall.kind === "snow" ? 26 : 50),
                      spin: (rand(i + 4) - 0.5) * 540,
                      color: FALL_COLORS[fall.kind][i % FALL_COLORS[fall.kind].length],
                  }))
                : [],
        [fall]
    );
    return (
        <g>
            <path d="M80 286 Q120 266 160 280 Q205 262 250 282 L250 335 L80 335 Z" fill={paint(land.far)} />
            <path d="M80 300 Q130 270 170 292 Q210 276 250 296 L250 335 L80 335 Z" fill={paint(land.hill)} />
            <rect x="166" y="290" width="6" height="22" fill={paint("#5a3a22")} />
            {land.tree ? (
                <g fill={paint(land.tree)}>
                    <circle cx="169" cy="284" r="13" />
                    <circle cx="160" cy="291" r="8.5" />
                    <circle cx="178" cy="291" r="8.5" />
                    {season === "spring" ? (
                        <g fill={paint("#ffffff")} opacity="0.85">
                            <circle cx="163" cy="281" r="1.6" />
                            <circle cx="174" cy="278" r="1.6" />
                            <circle cx="170" cy="291" r="1.6" />
                            <circle cx="158" cy="290" r="1.4" />
                        </g>
                    ) : null}
                    {season === "summer" ? (
                        <g fill={paint("#d8263b")}>
                            <circle cx="174" cy="282" r="2.2" />
                            <circle cx="162" cy="289" r="2" />
                        </g>
                    ) : null}
                    {season === "autumn" ? (
                        <g fill={paint("#e8a23a")}>
                            <circle cx="164" cy="279" r="3.4" />
                            <circle cx="179" cy="288" r="3" />
                        </g>
                    ) : null}
                </g>
            ) : (
                <g stroke={paint("#5a3a22")} strokeWidth="2" strokeLinecap="round" fill="none">
                    <path d="M169 294 L160 278 M169 290 L180 276 M169 286 L169 270 M163 283 L156 280 M175 282 L182 284" />
                    <path d="M156.5 277.5 L163 276.5 M177.5 275.5 L183.5 274.5 M166 270 L172 270" stroke={paint("#ffffff")} strokeWidth="2.6" />
                </g>
            )}
            {season === "autumn" ? (
                <g fill={paint("#c9622a")}>
                    <ellipse cx="158" cy="309" rx="3" ry="1.4" />
                    <ellipse cx="182" cy="311" rx="3" ry="1.4" />
                    <ellipse cx="173" cy="314" rx="2.6" ry="1.2" />
                </g>
            ) : null}
            {season === "spring" || season === "summer" ? (
                <g>
                    {[
                        [102, 322, "#ffd23f"],
                        [150, 318, "#ffffff"],
                        [178, 326, "#f7b2c8"],
                        [244, 320, "#ffd23f"],
                        [128, 330, "#b39ddb"],
                    ].map(([x, y, c], i) => (
                        <circle key={i} cx={x} cy={y} r="1.8" fill={paint(c)} />
                    ))}
                </g>
            ) : null}
            <path d="M95 335 L95 300 L118 282 L141 300 L141 335 Z M190 335 L190 296 L212 280 L234 296 L234 335 Z" fill={paint(land.house)} />
            {land.roof ? <path d="M92.5 301.5 L118 280 L143.5 301.5 L139 303 L118 286.5 L97 303 Z M187.5 297.5 L212 278 L236.5 297.5 L232 299 L212 284.5 L192 299 Z" fill={paint(land.roof)} /> : null}
            {season === "winter" ? (
                <>
                    <path d="M80 335 L80 318 Q96 312 112 318 Q130 324 150 319 Q172 312 192 320 Q214 326 232 317 Q244 313 250 316 L250 335 Z" fill={paint("#f7fbff")} />
                    <path d="M80 120 Q80 105 104 105 Q92 112 88 128 Q84 140 80 146 Z M250 120 Q250 105 226 105 Q238 112 242 128 Q246 140 250 146 Z" fill="#eaf6ff" opacity="0.42" />
                    <path d="M80 330 L80 300 Q86 316 100 322 Q90 326 80 330 Z M250 330 L250 300 Q244 316 230 322 Q240 326 250 330 Z" fill="#eaf6ff" opacity="0.34" />
                </>
            ) : null}
            {flakes.map((p, i) => (
                <g key={i} className={shop.faller} style={{ "--d": `${p.d.toFixed(2)}s`, "--delay": `${p.delay.toFixed(2)}s`, "--sway": `${p.sway.toFixed(1)}px`, "--spin": `${p.spin.toFixed(0)}deg` }}>
                    {fall.kind === "snow" ? (
                        <circle cx={p.x} cy="96" r={p.r} fill={p.color} opacity="0.92" />
                    ) : fall.kind === "leaf" ? (
                        <path d={`M${p.x} 92 C${p.x + 4} 94, ${p.x + 4} 99, ${p.x} 101 C${p.x - 4} 99, ${p.x - 4} 94, ${p.x} 92 Z`} fill={paint(p.color)} />
                    ) : (
                        <ellipse cx={p.x} cy="96" rx="2.6" ry="1.6" fill={paint(p.color)} />
                    )}
                </g>
            ))}
            {season === "summer" && (sky === "night" || sky === "evening")
                ? Array.from({ length: 7 }, (_, i) => <circle key={i} className={shop.firefly} style={{ animationDelay: `${(-rand(i) * 4).toFixed(2)}s` }} cx={95 + rand(i + 3) * 140} cy={255 + rand(i + 8) * 60} r="1.8" fill="#fff38a" />)
                : null}
        </g>
    );
});
