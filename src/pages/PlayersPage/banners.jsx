import { memo, useId } from "react";
import css from "./Banners.module.css";
import { UploadedImage } from "./UploadedImage.jsx";
import { uploadPath } from "./uploads.js";

const W = 1200;
const H = 300;

const range = (count) => Array.from({ length: count }, (_, i) => i);

const rand = (i, salt = 1) => {
    const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
    return x - Math.floor(x);
};

const spots = (count, salt, y0 = 0, y1 = H) => range(count).map((i) => ({ i, x: +(rand(i, salt) * W).toFixed(1), y: +(y0 + rand(i, salt + 1) * (y1 - y0)).toFixed(1), r: rand(i, salt + 2), t: rand(i, salt + 3) }));

const star = (cx, cy, r, inner, points = 5, turn = -90) =>
    range(points * 2)
        .map((i) => {
            const a = ((turn + (i * 180) / points) * Math.PI) / 180;
            const rr = i % 2 ? r * inner : r;
            return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
        })
        .join(" ");

const wave = (y, high, length, shift = 0) => {
    const steps = Math.ceil((W + length) / length) + 1;
    return `M${-length + shift} ${y} ${range(steps)
        .map(() => `q${length / 4} ${-high} ${length / 2} 0 t${length / 2} 0`)
        .join(" ")} V${H} H${-length} Z`;
};

const ridge = (salt, base, high, count) =>
    `M0 ${H} L0 ${base} ${range(count + 1)
        .map((i) => `L${((i * W) / count).toFixed(0)} ${(base - (i % 2 ? 0.45 + rand(i, salt) * 0.55 : rand(i, salt) * 0.3) * high).toFixed(0)}`)
        .join(" ")} L${W} ${H} Z`;

const Back = ({ id, from, to, mid = null, flat = false }) => (
    <>
        <defs>
            <linearGradient id={id} x1="0" y1="0" x2={flat ? "1" : "0"} y2={flat ? "0.4" : "1"}>
                <stop offset="0" stopColor={from} />
                {mid ? <stop offset="0.5" stopColor={mid} /> : null}
                <stop offset="1" stopColor={to} />
            </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${id})`} />
    </>
);

const Pine = ({ x, y, s, fill }) => <path d={`M${x} ${y - 70 * s} L${x + 20 * s} ${y - 36 * s} L${x + 12 * s} ${y - 38 * s} L${x + 28 * s} ${y - 8 * s} L${x + 4 * s} ${y - 10 * s} V${y} H${x - 4 * s} V${y - 10 * s} L${x - 28 * s} ${y - 8 * s} L${x - 12 * s} ${y - 38 * s} L${x - 20 * s} ${y - 36 * s} Z`} fill={fill} />;

const SUITS = [
    "M0 -16 C8 -6 15 -2 15 5 A7.4 7.4 0 0 1 2.4 10 Q3 14 6 16 H-6 Q-3 14 -2.4 10 A7.4 7.4 0 0 1 -15 5 C-15 -2 -8 -6 0 -16 Z",
    "M0 16 C-20 2 -16 -14 -7 -14 Q-2 -14 0 -8 Q2 -14 7 -14 C16 -14 20 2 0 16 Z",
    "M0 -17 L12 0 L0 17 L-12 0 Z",
    "M0 -15 A7 7 0 0 1 6 -4 A7 7 0 1 1 2.4 8 Q3 13 6 16 H-6 Q-3 13 -2.4 8 A7 7 0 1 1 -6 -4 A7 7 0 0 1 0 -15 Z",
];

const SCENES = {
    classic: ({ id }) => (
        <>
            <Back id={id} from="#8a90ff" to="#4b51d1" flat />
            {range(9).map((i) => <circle key={i} cx={90 + i * 135} cy={i % 2 ? 40 : 250} r={70 + rand(i, 3) * 80} fill="#ffffff" opacity="0.07" />)}
            {spots(26, 8).map(({ i, x, y, r, t }) => <polygon key={i} points={star(x, y, 5 + r * 9, 0.25, 4)} fill="#ffffff" opacity={0.25 + t * 0.45} />)}
        </>
    ),
    felt: ({ id }) => (
        <>
            <Back id={id} from="#1b8f5f" to="#0b5236" />
            {range(5).flatMap((row) =>
                range(17).map((col) => (
                    <path key={`${row}${col}`} d={SUITS[(row + col) % 4]} transform={`translate(${col * 76 + (row % 2) * 38 - 8} ${row * 66 + 18})`} fill="#ffffff" opacity="0.1" />
                )),
            )}
            <path d={`M-20 ${H} Q600 90 1220 ${H}`} fill="none" stroke="#f0c65a" strokeWidth="5" opacity="0.8" />
            <path d={`M-20 ${H + 24} Q600 116 1220 ${H + 24}`} fill="none" stroke="#f0c65a" strokeWidth="1.8" opacity="0.7" />
            {[[150, 92, "#e0344a"], [1040, 88, "#747bff"], [1096, 128, "#f0b429"]].map(([x, y, tone]) => (
                <g key={x}>
                    <circle cx={x} cy={y + 5} r="36" fill="#06331f" opacity="0.6" />
                    <circle cx={x} cy={y} r="36" fill={tone} />
                    <circle cx={x} cy={y} r="30" fill="none" stroke="#ffffff" strokeWidth="11" strokeDasharray="13 18.4" />
                    <circle cx={x} cy={y} r="21" fill={tone} stroke="#ffffff" strokeWidth="2" />
                </g>
            ))}
        </>
    ),
    shards: ({ id }) => (
        <>
            <Back id={id} from="#f4f6fb" to="#cfd6e6" flat />
            {spots(30, 21).map(({ i, x, y, r, t }) => (
                <polygon key={i} points={`${x},${y} ${x + 60 + r * 150},${y - 30 - t * 50} ${x + 40 + r * 60},${y + 40 + t * 70}`} fill={["#ffd400", "#23262f", "#9aa4b8", "#ffffff"][i % 4]} opacity={i % 4 === 3 ? 0.9 : 0.85} />
            ))}
        </>
    ),
    poster: ({ id }) => (
        <>
            <Back id={id} from="#1c1c1f" to="#101012" />
            {range(3).map((i) => (
                <polygon
                    key={i}
                    transform={`rotate(${[-7, 5, -3][i]} 600 150) translate(${[-60, 40, 0][i]} ${[-34, 6, 40][i]}) scale(1.1 1)`}
                    points={`${range(26)
                        .map((n) => `${n * 48},${60 + i * 70 + rand(n + i * 40, 5) * 26}`)
                        .join(" ")} ${range(26)
                        .map((n) => `${1200 - n * 48},${104 + i * 74 + rand(n + i * 60, 6) * 24}`)
                        .join(" ")}`}
                    fill={["#e8c21a", "#efece2", "#b98e07"][i]}
                    opacity={i === 1 ? 0.95 : 0.9}
                />
            ))}
            {spots(120, 31).map(({ i, x, y, r }) => <circle key={i} cx={x} cy={y} r={0.6 + r * 1.6} fill={i % 2 ? "#000000" : "#ffffff"} opacity="0.3" />)}
        </>
    ),
    slate: ({ id }) => (
        <>
            <Back id={id} from="#101a2c" to="#1b3350" flat />
            {range(14).map((i) => <path key={i} d={`M${i * 100 - 60} ${H} L${i * 100 + 80} 0 H${i * 100 + 112} L${i * 100 - 28} ${H} Z`} fill={i % 3 ? "#2a4a6d" : "#1fc4e8"} opacity={i % 3 ? 0.4 : 0.32} />)}
            <path d={`M0 ${H - 40} H1200`} stroke="#1fc4e8" strokeWidth="3" opacity="0.8" />
            {range(60).map((i) => <path key={i} d={`M${i * 20 + 6} ${H - 30} v${8 + rand(i, 9) * 16}`} stroke="#8fe6f8" strokeWidth="3" opacity="0.4" />)}
        </>
    ),
    aurora: ({ id }) => (
        <>
            <Back id={id} from="#071630" mid="#0d2c4f" to="#1f5a80" />
            {spots(60, 41, 0, 170).map(({ i, x, y, r }) => <circle key={i} cx={x} cy={y} r={0.7 + r * 1.3} fill="#ffffff" opacity="0.75" />)}
            <path d="M-20 150 C160 20 300 150 480 80 S800 10 960 90 S1160 60 1240 30 V95 C1120 130 1020 160 900 130 S640 90 480 150 S140 110 -20 220 Z" fill="#3ddc97" opacity="0.45" />
            <path d="M-20 90 C200 30 360 100 560 40 S940 70 1240 -10 V44 C1000 120 760 60 580 100 S180 90 -20 150 Z" fill="#7b6cff" opacity="0.4" />
            <path d={ridge(12, 240, 110, 14)} fill="#e6f6ff" />
            <path d={ridge(17, 272, 80, 18)} fill="#a9d4ea" />
        </>
    ),
    lotus: ({ id }) => (
        <>
            <Back id={id} from="#bfe8dd" to="#3f9c96" />
            {range(7).map((i) => <ellipse key={i} cx={100 + i * 180} cy={90 + rand(i, 4) * 150} rx="90" ry="20" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.35" />)}
            {spots(10, 51, 120, 280).map(({ i, x, y, r }) => <path key={i} d={`M${x} ${y} l${44 + r * 26} -8 a${46 + r * 26} ${18 + r * 9} 0 1 0 -2 14 Z`} fill={i % 2 ? "#3f8f58" : "#2f7a4a"} opacity="0.9" />)}
            {[[190, 188, 1.25], [640, 236, 0.85], [985, 170, 1.4]].map(([x, y, s]) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                    {[-64, 64, -36, 36, 0].map((turn, i) => <path key={turn} d="M0 0 C-22 -22 -16 -52 0 -66 C16 -52 22 -22 0 0 Z" transform={`rotate(${turn})`} fill={["#f28fb1", "#f28fb1", "#f8b3c9", "#f8b3c9", "#ffdbe6"][i]} stroke="#d96a92" strokeWidth="1" />)}
                    <ellipse cx="0" cy="-6" rx="9" ry="6" fill="#ffd76a" />
                </g>
            ))}
        </>
    ),
    nightfall: ({ id }) => (
        <>
            <Back id={id} from="#130a38" mid="#3a1f86" to="#e07ab0" />
            {spots(80, 61, 0, 190).map(({ i, x, y, r }) => <circle key={i} cx={x} cy={y} r={0.7 + r * 1.5} fill="#ffffff" opacity="0.8" />)}
            <circle cx="930" cy="104" r="96" fill="#fff0c2" opacity="0.08" />
            <path d="M944 44 A62 62 0 1 0 988 128 A54 54 0 0 1 944 44 Z" fill="#fff0c2" />
            <path d={ridge(22, 250, 90, 16)} fill="#2a1460" />
            <path d={ridge(27, 282, 70, 22)} fill="#170b3c" />
        </>
    ),
    storm: ({ id }) => (
        <>
            <Back id={id} from="#0f2146" to="#3a68b4" />
            {spots(18, 71, 0, 80).map(({ i, x, y, r }) => <ellipse key={i} cx={x} cy={y - 10} rx={90 + r * 90} ry={34 + r * 26} fill={i % 2 ? "#5d7fb8" : "#8ba9d8"} opacity="0.55" />)}
            {[[210, 1], [760, 1.25], [1050, 0.8]].map(([x, s]) => <path key={x} d="M20 0 L-26 74 L-4 74 L-30 150 L36 52 L10 52 L40 0 Z" transform={`translate(${x} 64) scale(${s})`} fill="#ffe25a" stroke="#fffbe0" strokeWidth="2" strokeLinejoin="round" />)}
            {spots(70, 75, 90, 290).map(({ i, x, y }) => <path key={i} d={`M${x} ${y} l-7 20`} stroke="#bcd6ff" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />)}
        </>
    ),
    raffle: ({ id }) => (
        <>
            <Back id={id} from="#ffe39a" to="#ffb648" flat />
            {spots(15, 81).map(({ i, x, y, r, t }) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${r * 70 - 35})`}>
                    <path d="M-62 -26 H62 V-8 A8 8 0 0 0 62 8 V26 H-62 V8 A8 8 0 0 0 -62 -8 Z" fill={["#e0452f", "#18a0a8", "#fff6dd", "#7a4fd0"][i % 4]} stroke="#8a4a08" strokeWidth="1.2" />
                    <path d="M34 -24 V24" stroke={i % 4 === 2 ? "#d9820f" : "#ffffff"} strokeWidth="2" strokeDasharray="4 4" opacity="0.8" />
                    <polygon points={star(-14, 0, 13 + t * 3, 0.46)} fill={i % 4 === 2 ? "#e0452f" : "#ffe27a"} />
                </g>
            ))}
        </>
    ),
    atlas: ({ id }) => (
        <>
            <Back id={id} from="#f3e2b8" to="#dcbf82" />
            {range(13).map((i) => <path key={i} d={`M${i * 100} 0 V${H}`} stroke="#a8803f" strokeWidth="1" opacity="0.35" />)}
            {range(4).map((i) => <path key={i} d={`M0 ${i * 90 + 20} H1200`} stroke="#a8803f" strokeWidth="1" opacity="0.35" />)}
            <path d="M80 210 Q140 120 240 150 T400 110 Q470 130 430 200 T270 262 Q130 290 80 210 Z" fill="#c9a35c" stroke="#8a6326" strokeWidth="2.4" />
            <path d="M820 60 Q900 20 1010 60 T1150 130 Q1140 200 1030 190 T860 150 Q800 110 820 60 Z" fill="#c9a35c" stroke="#8a6326" strokeWidth="2.4" />
            <path d="M330 170 Q520 40 660 170 T930 120" fill="none" stroke="#b8322a" strokeWidth="4.5" strokeDasharray="13 11" strokeLinecap="round" />
            <path d="M916 106 L946 136 M946 106 L916 136" stroke="#b8322a" strokeWidth="7" strokeLinecap="round" />
            <g transform="translate(640 214)">
                <circle r="50" fill="#f8ecd0" stroke="#8a6326" strokeWidth="3" />
                <polygon points={star(0, 0, 45, 0.24, 4, -45)} fill="#cda75f" />
                <polygon points={star(0, 0, 60, 0.2, 4)} fill="#7a4a1c" />
                <circle r="6" fill="#f0c65a" />
            </g>
        </>
    ),
    island: ({ id }) => (
        <>
            <Back id={id} from="#ff8f6b" mid="#ffc27a" to="#ffe3a4" />
            <circle cx="600" cy="176" r="74" fill="#fff4c9" />
            <path d={wave(182, 8, 150)} fill="#2bb3c4" />
            <path d={wave(214, 9, 190, 40)} fill="#1a9bb0" />
            <path d={wave(250, 10, 230, 90)} fill="#127f97" />
            {[[130, 1, 1.15], [1060, -1, 1.3]].map(([x, side, s]) => (
                <g key={x} transform={`translate(${x} 250) scale(${side * s} ${s})`}>
                    <ellipse cx="0" cy="18" rx="130" ry="30" fill="#f2cf8c" />
                    <path d="M0 8 Q18 -70 -14 -140" stroke="#7a4a22" strokeWidth="12" strokeLinecap="round" fill="none" />
                    <path d="M-14 -140 Q-70 -178 -110 -138 Q-60 -150 -14 -140 Z M-14 -140 Q-70 -130 -86 -78 Q-46 -118 -14 -140 Z M-14 -140 Q-8 -196 46 -196 Q10 -176 -14 -140 Z M-14 -140 Q48 -164 76 -112 Q30 -136 -14 -140 Z" fill="#1f8a4c" />
                </g>
            ))}
        </>
    ),
    snow: ({ id }) => (
        <>
            <Back id={id} from="#2d5da8" to="#a9cdf0" />
            <path d={ridge(33, 220, 90, 12)} fill="#7ea8d8" />
            {range(17).map((i) => <Pine key={i} x={i * 76 + rand(i, 2) * 30} y={262} s={0.8 + rand(i, 7) * 0.9} fill={i % 2 ? "#1f4a63" : "#2b5d78"} />)}
            <path d="M0 262 Q200 226 420 254 T820 244 T1200 256 V300 H0 Z" fill="#f4faff" />
            {spots(90, 91, 0, 280).map(({ i, x, y, r }) => <circle key={i} cx={x} cy={y} r={1.4 + r * 3} fill="#ffffff" opacity={0.5 + r * 0.45} />)}
        </>
    ),
    sakura: ({ id }) => (
        <>
            <Back id={id} from="#ffe3ec" to="#ffb9cf" />
            <path d="M-20 36 Q160 96 330 52 T620 74 M120 70 Q190 130 300 140 M400 58 Q470 20 540 24" stroke="#6d3a36" strokeWidth="11" strokeLinecap="round" fill="none" />
            <path d="M1220 210 Q1080 170 960 214 T760 214 M1060 190 Q1010 130 930 122" stroke="#6d3a36" strokeWidth="11" strokeLinecap="round" fill="none" />
            {[[70, 62], [150, 84], [230, 78], [300, 138], [215, 112], [330, 50], [440, 48], [540, 26], [520, 64], [610, 72], [1150, 188], [1060, 188], [960, 212], [930, 122], [1010, 150], [860, 224], [770, 214]].map(([x, y], n) => (
                <g key={x + y} transform={`translate(${x} ${y}) rotate(${n * 31}) scale(${1 + rand(n, 3) * 0.6})`}>
                    {range(5).map((i) => <ellipse key={i} cx="0" cy="-10" rx="7.6" ry="10.4" fill={n % 3 ? "#ff8fb3" : "#ffffff"} transform={`rotate(${i * 72})`} />)}
                    <circle r="4.4" fill="#ffd76a" />
                </g>
            ))}
            {spots(28, 101, 90, 290).map(({ i, x, y, r }) => <ellipse key={i} cx={x} cy={y} rx="7" ry="4" fill="#ff8fb3" opacity="0.75" transform={`rotate(${r * 180} ${x} ${y})`} />)}
        </>
    ),
    autumn: ({ id }) => (
        <>
            <Back id={id} from="#ffd98a" to="#f08a3c" />
            <path d={ridge(44, 250, 80, 10)} fill="#d96a2a" opacity="0.6" />
            {spots(44, 111).map(({ i, x, y, r, t }) => (
                <path key={i} d="M0 -26 L6 -13 L17 -17 L13 -4 L25 1 L14 7 L16 17 L3 12 L2 28 H-2 L-3 12 L-16 17 L-14 7 L-25 1 L-13 -4 L-17 -17 L-6 -13 Z" transform={`translate(${x} ${y}) rotate(${r * 360}) scale(${0.6 + t * 0.8})`} fill={["#c0392b", "#e67e22", "#f4c430", "#8e4b1e"][i % 4]} opacity="0.92" />
            ))}
        </>
    ),
    spooky: ({ id }) => (
        <>
            <Back id={id} from="#1b0d33" mid="#4a1f6e" to="#e06a1f" />
            <circle cx="860" cy="110" r="72" fill="#ffe7a8" />
            <path d="M40 300 V170 H64 V140 L88 112 L112 140 V170 H150 V120 L180 84 L210 120 V300 Z" fill="#120722" />
            {[[82, 150], [174, 130], [174, 180], [60, 200], [100, 220]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="13" height="18" rx="6" fill="#ffc531" />)}
            {[[420, 74, 1], [540, 120, 0.7], [760, 60, 0.9], [1010, 110, 1.2], [690, 150, 0.55]].map(([x, y, s]) => <path key={x} d="M0 0 Q-12 -20 -44 -16 Q-32 -8 -36 6 Q-20 -2 -10 10 L0 4 L10 10 Q20 -2 36 6 Q32 -8 44 -16 Q12 -20 0 0 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#120722" />)}
            <path d="M0 268 Q300 236 600 266 T1200 254 V300 H0 Z" fill="#120722" />
            {[[330, 254, 1], [980, 246, 1.3], [1060, 256, 0.85]].map(([x, y, s]) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                    <path d="M-2 -28 Q-4 -40 6 -42" stroke="#4f7a2c" strokeWidth="6" strokeLinecap="round" fill="none" />
                    <ellipse cx="-16" rx="18" ry="26" fill="#d9640f" />
                    <ellipse cx="16" rx="18" ry="26" fill="#d9640f" />
                    <ellipse rx="18" ry="28" fill="#fb8a2a" />
                    <path d="M-18 -8 L-6 -2 L-18 4 Z M18 -8 L6 -2 L18 4 Z M-20 9 L-10 13 L-4 9 L4 13 L10 9 L20 9 Q12 21 0 21 Q-12 21 -20 9 Z" fill="#ffe45c" />
                </g>
            ))}
        </>
    ),
};

function DrawnBanner({ banner }) {
    const id = `ban${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const Scene = Object.hasOwn(SCENES, banner ?? "") ? SCENES[banner] : SCENES.classic;
    return (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={css.banner} aria-hidden="true">
            <Scene id={id} />
        </svg>
    );
}

export const Banner = memo(function Banner({ banner, still = false }) {
    const src = uploadPath(banner);
    return src ? <UploadedImage key={src} src={src} still={still} className={css.photo}><DrawnBanner /></UploadedImage> : <DrawnBanner banner={banner} />;
});
