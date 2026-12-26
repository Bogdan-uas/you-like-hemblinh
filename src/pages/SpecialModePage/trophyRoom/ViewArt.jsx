const SKIES = {
    day: { far: "#9cc4e4", near: ["#6d8fb4", "#48678c"], roof: "#dfeefb", glass: ["#d6ecfb", "#8fb4d4"], lit: 0.75, trees: ["#6fae62", "#3c7a4a"], cloud: ["#ffffff", "#d3e6f6"], clouds: 0.95, orb: ["#fffdf0", "#ffe58f", "#ffc94d"], glow: "#fff0b0" },
    dawn: { far: "#d3a6bd", near: ["#8d79a8", "#5e5384"], roof: "#ffe0cf", glass: ["#ffe9b8", "#a08bb6"], lit: 0.5, trees: ["#6d8f74", "#3f6156"], cloud: ["#fff0e6", "#f3b9b6"], clouds: 0.9, orb: ["#fffaf0", "#ffdf9c", "#ffb975"], glow: "#ffe0a8" },
    dusk: { far: "#a5608f", near: ["#604a86", "#3a2f63"], roof: "#ffb68e", glass: ["#ffdc8a", "#7c62a0"], lit: 0.55, trees: ["#54587a", "#2f3557"], cloud: ["#ffc9a6", "#c76d92"], clouds: 0.85, orb: ["#fff3d6", "#ffc873", "#ff9a5a"], glow: "#ffc48a" },
    night: { far: "#26315f", near: ["#1c2450", "#111734"], roof: "#54639c", glass: ["#ffd987", "#2c376b"], lit: 0.42, trees: ["#1a3142", "#0e1c2b"], cloud: ["#8f9ccf", "#4b588f"], clouds: 0.22, orb: ["#ffffff", "#eef1ff", "#cfd7f5"], glow: "#cdd8ff" },
};

const noise = (i, k) => {
    const n = Math.sin(i * 91.7 + k * 47.3) * 15731.743;
    return n - Math.floor(n);
};

const FAR = Array.from({ length: 34 }, (_, i) => ({ x: i * 27 - 6, w: 24 + noise(i, 1) * 14, h: 62 + noise(i, 2) * 66 }));

const NEAR = (() => {
    const list = [];
    let x = -8;
    for (let i = 0; x < 900; i++) {
        const w = 38 + Math.floor(noise(i, 3) * 4) * 8;
        list.push({ i, x, w, h: 58 + Math.round(noise(i, 4) * 62), top: Math.floor(noise(i, 5) * 4) });
        x += w + 3 + noise(i, 6) * 9;
    }
    return list;
})();

const CLOUDS = [
    [372, 128, 1],
    [604, 156, 0.82],
    [180, 104, 1.1],
    [770, 120, 1],
    [494, 74, 0.6],
];

const CLOUD = "M-46 12C-60 12 -62 -4 -48 -6C-48 -20 -28 -25 -20 -14C-13 -32 14 -31 18 -13C30 -20 44 -11 40 -1C54 0 54 12 42 12Z";

const Building = ({ building: { i, x, w, h, top }, sky }) => {
    const y = 360 - h;
    const columns = Math.floor((w - 8) / 8);
    const rows = Math.floor((h - 14) / 11);
    const panes = [];
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const lit = noise(i * 40 + row, column) < sky.lit;
            panes.push(<rect key={`${row}-${column}`} x={x + (w - columns * 8 + 3) / 2 + column * 8} y={y + 9 + row * 11} width="5" height="6.6" rx="0.6" fill={sky.glass[lit ? 0 : 1]} fillOpacity={lit ? 0.92 : 0.55} />);
        }
    }
    return (
        <g>
            {top === 1 ? <path d={`M${x + w / 2} ${y - 26}V${y}`} stroke={sky.near[0]} strokeWidth="1.6" /> : null}
            {top === 2 ? <path d={`M${x + 5} ${y + 0.5}V${y - 9}H${x + w - 5}V${y + 0.5}Z`} fill="url(#near)" /> : null}
            {top === 3 ? <path d={`M${x} ${y + 0.5}L${x + w / 2} ${y - 17}L${x + w} ${y + 0.5}Z`} fill="url(#near)" /> : null}
            <rect x={x} y={y} width={w} height={h} fill="url(#near)" />
            <rect x={x + w * 0.7} y={y} width={w * 0.3} height={h} fill="#0a1230" fillOpacity="0.16" />
            {top === 3 ? null : <rect x={x} y={y} width={w} height="1.6" fill={sky.roof} fillOpacity="0.75" />}
            {panes}
        </g>
    );
};

export const ViewArt = ({ sky: name }) => {
    const sky = SKIES[name];
    return (
        <svg viewBox="0 0 900 360">
            <defs>
                <linearGradient id="near" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="360">
                    <stop offset="0" stopColor={sky.near[0]} />
                    <stop offset="1" stopColor={sky.near[1]} />
                </linearGradient>
                <linearGradient id="far" gradientUnits="userSpaceOnUse" x1="0" y1="226" x2="0" y2="350">
                    <stop offset="0" stopColor={sky.far} />
                    <stop offset="1" stopColor={sky.far} stopOpacity="0.55" />
                </linearGradient>
                <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0.3" stopColor={sky.cloud[0]} />
                    <stop offset="1" stopColor={sky.cloud[1]} />
                </linearGradient>
                <linearGradient id="tree" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={sky.trees[0]} />
                    <stop offset="1" stopColor={sky.trees[1]} />
                </linearGradient>
                <radialGradient id="glow">
                    <stop offset="0.2" stopColor={sky.glow} stopOpacity="0.75" />
                    <stop offset="0.5" stopColor={sky.glow} stopOpacity="0.22" />
                    <stop offset="1" stopColor={sky.glow} stopOpacity="0" />
                </radialGradient>
                <radialGradient id="orb" cx="0.4" cy="0.36" r="0.75">
                    <stop offset="0" stopColor={sky.orb[0]} />
                    <stop offset="0.6" stopColor={sky.orb[1]} />
                    <stop offset="1" stopColor={sky.orb[2]} />
                </radialGradient>
            </defs>
            <circle cx="555" cy="95" r="88" fill="url(#glow)" />
            <circle cx="555" cy="95" r="25" fill="url(#orb)" />
            {name === "night" ? (
                <g fill="#a9b4dc" fillOpacity="0.55">
                    <circle cx="547" cy="88" r="5.4" />
                    <circle cx="563" cy="101" r="4" />
                    <circle cx="561" cy="83" r="2.4" />
                    <circle cx="549" cy="106" r="2.8" />
                </g>
            ) : null}
            <g fillOpacity={sky.clouds}>
                {CLOUDS.map(([x, y, scale]) => (
                    <path key={x} d={CLOUD} fill="url(#cloud)" transform={`translate(${x} ${y}) scale(${scale})`} />
                ))}
            </g>
            <path d={`${FAR.map(({ x, w, h }) => `M${x} 360V${(360 - h).toFixed(1)}H${(x + w).toFixed(1)}V360Z`).join("")}`} fill="url(#far)" />
            {NEAR.map((building) => (
                <Building key={building.i} building={building} sky={sky} />
            ))}
            {Array.from({ length: 30 }, (_, i) => (
                <ellipse key={i} cx={i * 31 + noise(i, 7) * 12} cy="360" rx={17 + noise(i, 8) * 8} ry={18 + noise(i, 9) * 14} fill="url(#tree)" />
            ))}
        </svg>
    );
};
