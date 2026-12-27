import { useId } from "react";
import EpicTrophyIcon from "../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import OriginalTrophyIcon from "../../components/EpicTrophyIcon/OriginalTrophyIcon.jsx";
import WendelBust from "../../components/Wendel/WendelBust.jsx";
import css from "./Pictures.module.css";
import { UploadedImage } from "./UploadedImage.jsx";
import { uploadPath } from "./uploads.js";

const range = (count) => Array.from({ length: count }, (_, i) => i);

const at = (deg, r, cx = 50, cy = 50) => {
    const a = (deg * Math.PI) / 180;
    return [+(cx + Math.cos(a) * r).toFixed(2), +(cy + Math.sin(a) * r).toFixed(2)];
};

const slice = (from, to, r, cx = 50, cy = 50) => {
    const [x0, y0] = at(from, r, cx, cy);
    const [x1, y1] = at(to, r, cx, cy);
    return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`;
};

const star = (cx, cy, r, inner = 0.45, points = 5) =>
    range(points * 2)
        .map((i) => at(-90 + (i * 180) / points, i % 2 ? r * inner : r, cx, cy).join(","))
        .join(" ");

const Stars = ({ list, fill = "#ffffff" }) => list.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />);

const NIGHT = [[16, 24, 1], [28, 14, 0.8], [44, 10, 1.1], [70, 12, 0.9], [86, 28, 1.1], [90, 46, 0.8], [10, 44, 0.9], [78, 20, 0.6], [36, 22, 0.6]];

const Die = ({ x, y, size, turn, pips, tone, dark, pip = "#ffffff" }) => (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <rect x={-size / 2} y={-size / 2 + 3} width={size} height={size} rx={size * 0.22} fill={dark} />
        <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.22} fill={tone} />
        <rect x={-size / 2 + 3} y={-size / 2 + 2.5} width={size - 6} height={size * 0.2} rx={size * 0.1} fill="#ffffff" opacity="0.28" />
        {pips.map(([px, py]) => <circle key={`${px}${py}`} cx={px * size * 0.27} cy={py * size * 0.27} r={size * 0.09} fill={pip} />)}
    </g>
);

const Pumpkin = () => (
    <>
        <path d="M50 27 Q48 17 56 12 L61 16 Q55 20 56 28 Z" fill="#4f7a2c" />
        <ellipse cx="28" cy="55" rx="17" ry="25" fill="#d9640f" />
        <ellipse cx="72" cy="55" rx="17" ry="25" fill="#d9640f" />
        <ellipse cx="38" cy="54" rx="17" ry="28" fill="#ee7a1a" />
        <ellipse cx="62" cy="54" rx="17" ry="28" fill="#ee7a1a" />
        <ellipse cx="50" cy="54" rx="15" ry="29" fill="#fb9130" />
        <path d="M42 32 Q46 28 51 30" stroke="#ffc07a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </>
);

const Trophy = ({ variant, light, dark }) =>
    function TrophyPicture() {
        return (
            <span className={css.trophy} style={{ background: `radial-gradient(circle at 50% 34%, ${light} 0%, ${dark} 78%)` }}>
                {variant === "official" ? <OriginalTrophyIcon size="74%" /> : <EpicTrophyIcon variant={variant} size="74%" />}
            </span>
        );
    };

const DRAWN = {
    biscuit: () => (
        <>
            <rect width="100" height="100" fill="#f3c987" />
            <circle cx="50" cy="46" r="38" fill="#f9dcab" />
            <path d="M18 104 Q20 74 50 74 Q80 74 82 104 Z" fill="#35323a" />
            <path d="M40 78 Q50 88 60 78 L58 104 L42 104 Z" fill="#4c4850" />
            <path d="M22 44 L23 13 L45 27 Z" fill="#3d3a3f" />
            <path d="M78 44 L77 13 L55 27 Z" fill="#3d3a3f" />
            <path d="M27 35 L28 21 L38 28 Z" fill="#d98a9a" />
            <path d="M73 35 L72 21 L62 28 Z" fill="#d98a9a" />
            <ellipse cx="50" cy="51" rx="31" ry="28" fill="#3d3a3f" />
            <ellipse cx="50" cy="64" rx="15" ry="10" fill="#4c4850" />
            <ellipse cx="37" cy="49" rx="8" ry="9" fill="#c8e66a" />
            <ellipse cx="63" cy="49" rx="8" ry="9" fill="#c8e66a" />
            <ellipse cx="37.5" cy="49" rx="2.7" ry="7.6" fill="#17161a" />
            <ellipse cx="62.5" cy="49" rx="2.7" ry="7.6" fill="#17161a" />
            <circle cx="34.6" cy="45.4" r="1.9" fill="#ffffff" />
            <circle cx="60.4" cy="45.4" r="1.9" fill="#ffffff" />
            <path d="M46.4 59 Q50 57.4 53.6 59 Q52.6 62.6 50 63 Q47.4 62.6 46.4 59 Z" fill="#e79aaa" />
            <path d="M50 63 L50 66 M50 66 Q45 71 41.5 67 M50 66 Q55 71 58.5 67" stroke="#1f1d22" strokeWidth="1.7" strokeLinecap="round" fill="none" />
            <path d="M30 61 L14 58 M30 64.5 L14 66 M70 61 L86 58 M70 64.5 L86 66" stroke="#8a838c" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M31 78 Q50 88 69 78" stroke="#7c5cff" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <circle cx="50" cy="86" r="4.6" fill="#ffd34d" stroke="#a8780f" strokeWidth="1" />
        </>
    ),
    dice: () => (
        <>
            <rect width="100" height="100" fill="#0f6b46" />
            <circle cx="50" cy="42" r="46" fill="#17885b" />
            <ellipse cx="50" cy="83" rx="36" ry="6" fill="#0a4a30" opacity="0.6" />
            <Die x={36} y={58} size={38} turn={-14} tone="#f5f3ee" dark="#bdb7aa" pip="#c0273a" pips={[[-1, -1], [1, 1], [0, 0], [1, -1], [-1, 1]]} />
            <Die x={66} y={46} size={34} turn={17} tone="#dd3347" dark="#8f1526" pips={[[-1, -1], [1, 1], [0, 0]]} />
        </>
    ),
    seven: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff7a6b" />
                    <stop offset="0.5" stopColor="#e3202f" />
                    <stop offset="1" stopColor="#92071c" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill="#ffc928" />
            {range(12).map((i) => <path key={i} d={slice(i * 30, i * 30 + 15, 80)} fill="#ffde72" />)}
            <path d="M26 24 L76 24 L76 37 Q56 56 54 82 L36 82 Q38 56 57 40 L39 40 L37 46 L26 46 Z" fill="#5c0412" transform="translate(2.4 3)" />
            <path d="M26 24 L76 24 L76 37 Q56 56 54 82 L36 82 Q38 56 57 40 L39 40 L37 46 L26 46 Z" fill={`url(#${gid})`} stroke="#fff6d8" strokeWidth="3" strokeLinejoin="round" />
            <path d="M31 28.4 L71 28.4" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        </>
    ),
    chip: () => (
        <>
            <rect width="100" height="100" fill="#26284a" />
            <circle cx="50" cy="54" r="38" fill="#14152b" />
            <circle cx="50" cy="50" r="38" fill="#747bff" />
            {range(8).map((i) => <path key={i} d={slice(i * 45 - 9, i * 45 + 9, 38)} fill="#ffffff" />)}
            <circle cx="50" cy="50" r="27.5" fill="#5a61e6" />
            <circle cx="50" cy="50" r="24" fill="none" stroke="#c9ccff" strokeWidth="1.6" strokeDasharray="3.4 3" />
            <path d="M50 34 C58 43 65 47 65 54 A7.6 7.6 0 0 1 52.4 59.6 Q53 64 56.4 66 L43.6 66 Q47 64 47.6 59.6 A7.6 7.6 0 0 1 35 54 C35 47 42 43 50 34 Z" fill="#ffffff" />
        </>
    ),
    ace: () => (
        <>
            <rect width="100" height="100" fill="#8e1530" />
            <circle cx="50" cy="46" r="42" fill="#b4203f" />
            <g transform="rotate(-13 40 54)">
                <rect x="18" y="24" width="42" height="58" rx="5" fill="#e9e4da" stroke="#5a0c1e" strokeWidth="1" />
                <text x="23" y="38" fontFamily="Georgia, serif" fontWeight="700" fontSize="13" fill="#c0273a">K</text>
            </g>
            <g transform="rotate(10 58 52)">
                <rect x="38" y="20" width="44" height="61" rx="5" fill="#ffffff" stroke="#5a0c1e" strokeWidth="1" />
                <text x="43" y="35" fontFamily="Georgia, serif" fontWeight="700" fontSize="14" fill="#1c1c28">A</text>
                <text x="43" y="35" fontFamily="Georgia, serif" fontWeight="700" fontSize="14" fill="#1c1c28" transform="rotate(180 60 50.5)">A</text>
                <path d="M60 35 C68 45 76 49 76 56.6 A7.7 7.7 0 0 1 62.6 61.4 Q63 66 66.6 68 L53.4 68 Q57 66 57.4 61.4 A7.7 7.7 0 0 1 44 56.6 C44 49 52 45 60 35 Z" fill="#1c1c28" />
            </g>
        </>
    ),
    coin: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff3b0" />
                    <stop offset="0.5" stopColor="#f5bf2c" />
                    <stop offset="1" stopColor="#b9780c" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill="#4636b8" />
            <circle cx="50" cy="44" r="46" fill="#5b4bd6" />
            <circle cx="50" cy="54" r="33" fill="#8a5608" />
            <circle cx="50" cy="50" r="33" fill={`url(#${gid})`} />
            <circle cx="50" cy="50" r="26.5" fill="none" stroke="#a86c0a" strokeWidth="1.8" />
            <polygon points={star(50, 51.4, 18, 0.46)} fill="#a86c0a" />
            <polygon points={star(50, 49.6, 18, 0.46)} fill="#ffe27a" />
            <path d="M25 37 Q32 24 45 20.6" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.75" />
            <polygon points={star(83, 21, 6.4, 0.22, 4)} fill="#ffffff" />
            <polygon points={star(17, 78, 4.6, 0.22, 4)} fill="#ffffff" />
        </>
    ),
    wheel: () => (
        <>
            <rect width="100" height="100" fill="#0d5c3d" />
            <circle cx="50" cy="50" r="42" fill="#6d3f18" />
            <circle cx="50" cy="50" r="38.5" fill="#e6b34a" />
            <circle cx="50" cy="50" r="36" fill="#1d1d26" />
            {range(16).map((i) => <path key={i} d={slice(i * 22.5 - 11.25, i * 22.5 + 11.25, 36)} fill={i === 0 ? "#1f9d61" : i % 2 ? "#cf2338" : "#20202b"} stroke="#e6b34a" strokeWidth="0.7" />)}
            <circle cx="50" cy="50" r="21" fill="#7d4a1e" stroke="#e6b34a" strokeWidth="1.6" />
            {range(4).map((i) => {
                const [x, y] = at(i * 90 + 45, 17);
                return (
                    <g key={i}>
                        <path d={`M50 50 L${x} ${y}`} stroke="#f2cf7a" strokeWidth="3.6" strokeLinecap="round" />
                        <circle cx={x} cy={y} r="3" fill="#ffe7a8" />
                    </g>
                );
            })}
            <circle cx="50" cy="50" r="6.4" fill="#ffe7a8" stroke="#a87a22" strokeWidth="1.3" />
            <circle cx="73.4" cy="31" r="4" fill="#ffffff" stroke="#b9b9c6" strokeWidth="0.8" />
        </>
    ),
    crown: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff0a8" />
                    <stop offset="0.55" stopColor="#f6bd2b" />
                    <stop offset="1" stopColor="#bd7a08" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill="#5b1f86" />
            <circle cx="50" cy="45" r="43" fill="#7a33ad" />
            <path d="M22 72 L16 34 L35 49 L50 23 L65 49 L84 34 L78 72 Z" fill={`url(#${gid})`} stroke="#7a4a02" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="21" y="68" width="58" height="11" rx="3.4" fill="#ffd95e" stroke="#7a4a02" strokeWidth="2.2" />
            {[[16, 33, "#4fd8ff"], [50, 22, "#ff5e84"], [84, 33, "#4fd8ff"]].map(([x, y, tone]) => <circle key={x} cx={x} cy={y} r="5" fill={tone} stroke="#7a4a02" strokeWidth="1.8" />)}
            <path d="M50 47 L56.4 55 L50 63 L43.6 55 Z" fill="#ff5e84" stroke="#7a4a02" strokeWidth="1.5" />
            {[33, 50, 67].map((x) => <circle key={x} cx={x} cy="73.5" r="2.6" fill="#7a33ad" />)}
        </>
    ),
    flame: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff4b1f" />
                    <stop offset="1" stopColor="#ff9f1a" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill="#2b1420" />
            <circle cx="50" cy="56" r="40" fill="#5a1f22" />
            <path d="M52 10 C58 28 80 38 80 62 C80 80 66 91 50 91 C34 91 20 80 20 62 C20 48 29 42 32 30 C38 34 41 39 41 46 C49 38 53 26 52 10 Z" fill={`url(#${gid})`} />
            <path d="M53 38 C56 50 69 55 69 69 C69 81 60 88 50 88 C40 88 31 81 31 69 C31 61 36 57 39 51 C43 54 45 57 45 61 C50 55 53 47 53 38 Z" fill="#ffc531" />
            <path d="M51 60 C53 67 60 70 60 77 C60 83.6 55.6 87 50 87 C44.4 87 40 83.6 40 77 C40 71 48 68 51 60 Z" fill="#fff3bf" />
        </>
    ),
    ticket: () => (
        <>
            <rect width="100" height="100" fill="#0f7f86" />
            <circle cx="50" cy="44" r="44" fill="#18a0a8" />
            <g transform="rotate(-16 50 52)">
                <path d="M14 36 H86 V46 A6.4 6.4 0 0 0 86 59 V69 H14 V59 A6.4 6.4 0 0 0 14 46 Z" fill="#b4541a" transform="translate(0 3)" />
                <path d="M14 34 H86 V45 A6.4 6.4 0 0 0 86 58 V69 H14 V58 A6.4 6.4 0 0 0 14 45 Z" fill="#ffd668" />
                <path d="M21 39 H64 V64 H21 Z" fill="none" stroke="#d9820f" strokeWidth="1.6" />
                <path d="M70 37 V66" stroke="#d9820f" strokeWidth="1.8" strokeDasharray="3 3" />
                <polygon points={star(42.5, 51.6, 9.6, 0.46)} fill="#e0452f" />
                <path d="M77.5 42 V61" stroke="#d9820f" strokeWidth="2.6" strokeDasharray="1.6 2.2" />
            </g>
        </>
    ),
    storm: () => (
        <>
            <rect width="100" height="100" fill="#152a52" />
            <circle cx="50" cy="52" r="42" fill="#1f3d74" />
            <path d="M57 42 L36 67 L49 67 L42 91 L67 60 L53 60 L62 42 Z" fill="#ffd93b" stroke="#fff6c4" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M26 54 A14 14 0 0 1 28 26 A20 20 0 0 1 65 21 A16 16 0 0 1 77 53 Z" fill="#e3ebf8" />
            <path d="M26 54 A14 14 0 0 1 17 34 Q22 46 38 45 Q58 48 90 41 A16 16 0 0 1 77 53 Z" fill="#a9bddc" />
            {[[24, 62], [31, 74], [72, 66], [79, 60], [73, 80]].map(([x, y]) => <path key={x} d={`M${x} ${y} l-3 8`} stroke="#7fb2ff" strokeWidth="2.4" strokeLinecap="round" />)}
        </>
    ),
    moon: () => (
        <>
            <rect width="100" height="100" fill="#1a1147" />
            <circle cx="50" cy="50" r="44" fill="#2a1c6b" />
            <Stars list={NIGHT} />
            <circle cx="50" cy="50" r="27" fill="#4b3aa0" />
            <path d="M59 25 A27 27 0 1 0 76 60 A24 24 0 0 1 59 25 Z" fill="#fff0c2" />
            <circle cx="37" cy="44" r="3.4" fill="#e6cf91" />
            <circle cx="42" cy="61" r="4.6" fill="#e6cf91" />
            <circle cx="55" cy="69" r="2.4" fill="#e6cf91" />
            <polygon points={star(73, 34, 6, 0.24, 4)} fill="#ffffff" />
        </>
    ),
    iceberg: ({ gid }) => (
        <>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#0c2344" />
                    <stop offset="1" stopColor="#1a4c7a" />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill={`url(#${gid})`} />
            <path d="M0 26 Q20 8 42 20 T84 14 T112 22 L112 34 Q90 26 66 34 T0 44 Z" fill="#3ddc97" opacity="0.55" />
            <path d="M0 38 Q26 22 50 32 T104 26 L104 36 Q80 32 56 42 T0 52 Z" fill="#7b6cff" opacity="0.4" />
            <path d="M22 62 L36 38 L45 45 L55 24 L69 44 L80 62 Z" fill="#f2fbff" />
            <path d="M55 24 L69 44 L80 62 L58 62 L51 46 Z" fill="#bfe2f5" />
            <path d="M36 38 L45 45 L42 62 L22 62 Z" fill="#dff3fc" />
            <rect y="62" width="100" height="38" fill="#0d3a63" />
            <path d="M16 62 H86 L70 84 L56 95 L38 86 Z" fill="#4fa6cf" opacity="0.75" />
            <path d="M56 62 H86 L70 84 L56 95 Z" fill="#2f7fae" opacity="0.7" />
            <path d="M4 62 H96" stroke="#e8f8ff" strokeWidth="1.8" strokeLinecap="round" />
        </>
    ),
    koi: () => (
        <>
            <rect width="100" height="100" fill="#1b7a78" />
            <circle cx="50" cy="50" r="45" fill="#2a9690" />
            <circle cx="50" cy="50" r="33" fill="none" stroke="#6fcac0" strokeWidth="1.4" opacity="0.7" />
            <circle cx="50" cy="50" r="41" fill="none" stroke="#6fcac0" strokeWidth="1.2" opacity="0.45" />
            <path d="M66 74 Q82 78 88 92 Q74 92 64 82 Q62 92 52 96 Q52 82 60 73 Z" fill="#ffd9c4" />
            <path d="M30 20 C44 14 60 24 66 42 C70 56 70 68 63 78 C52 74 38 64 31 50 C25 38 24 26 30 20 Z" fill="#ffffff" />
            <path d="M30 20 C39 16 50 20 57 28 Q50 38 38 36 Q30 32 28 24 Z" fill="#ff6a3d" />
            <path d="M46 46 Q58 42 67 47 Q70 58 67 66 Q54 62 46 46 Z" fill="#ff6a3d" />
            <path d="M58 30 Q74 26 80 36 Q72 44 63 40 Z M33 53 Q20 56 18 68 Q30 70 39 61 Z" fill="#ffd9c4" />
            <circle cx="35" cy="27" r="2" fill="#22222c" />
            <circle cx="43" cy="24" r="2" fill="#22222c" />
            <path d="M12 26 A11 11 0 1 1 27 13 L18 19 Z" fill="#58b368" />
            <path d="M86 58 A9 9 0 1 1 92 72 L87 65 Z" fill="#58b368" />
        </>
    ),
    compass: () => (
        <>
            <rect width="100" height="100" fill="#6a3f1f" />
            <circle cx="50" cy="50" r="42" fill="#d9a441" />
            <circle cx="50" cy="50" r="38" fill="#8a5a1c" />
            <circle cx="50" cy="50" r="34.5" fill="#fbf1d8" />
            {range(24).map((i) => {
                const [x0, y0] = at(i * 15, i % 6 ? 31 : 28);
                const [x1, y1] = at(i * 15, 33.4);
                return <path key={i} d={`M${x0} ${y0} L${x1} ${y1}`} stroke="#8a5a1c" strokeWidth={i % 6 ? 1 : 2} />;
            })}
            <polygon points={star(50, 50, 24, 0.24, 4)} fill="#e3cd98" transform="rotate(45 50 50)" />
            <g transform="rotate(28 50 50)">
                <path d="M50 21 L57 50 L43 50 Z" fill="#d6293e" />
                <path d="M50 79 L57 50 L43 50 Z" fill="#2c3a58" />
                <path d="M50 21 L50 50 L43 50 Z" fill="#f2596b" />
                <path d="M50 79 L50 50 L43 50 Z" fill="#4a5d86" />
            </g>
            <circle cx="50" cy="50" r="4.4" fill="#ffdf8a" stroke="#8a5a1c" strokeWidth="1.4" />
        </>
    ),
    island: () => (
        <>
            <rect width="100" height="100" fill="#ffb35c" />
            <rect width="100" height="40" fill="#ff8f6b" />
            <circle cx="69" cy="42" r="15" fill="#fff0b8" />
            <rect y="58" width="100" height="42" fill="#1aa0b8" />
            <path d="M0 66 Q12 61 25 66 T50 66 T75 66 T100 66 V72 H0 Z" fill="#4fc6d6" opacity="0.7" />
            <path d="M12 82 Q24 63 46 63 Q70 63 82 82 Q48 90 12 82 Z" fill="#ffe0a0" />
            <path d="M12 82 Q48 90 82 82 Q50 95 12 82 Z" fill="#d9a85a" />
            <path d="M44 68 Q48 48 40 28" stroke="#7a4a22" strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <path d="M40 28 Q24 16 11 26 Q27 24 40 28 Z M40 28 Q22 30 17 44 Q29 33 40 28 Z M40 28 Q42 12 58 12 Q46 18 40 28 Z M40 28 Q58 22 66 36 Q53 30 40 28 Z M40 28 Q50 36 48 48 Q42 38 40 28 Z" fill="#1f8a4c" />
            <circle cx="38" cy="31" r="2.6" fill="#5a3214" />
            <circle cx="43" cy="32" r="2.6" fill="#5a3214" />
        </>
    ),
    snowman: () => (
        <>
            <rect width="100" height="100" fill="#4f8fd6" />
            <circle cx="50" cy="44" r="46" fill="#6ba8e8" />
            <Stars list={[[14, 30, 2.2], [26, 14, 1.8], [80, 18, 2.2], [90, 42, 1.8], [10, 60, 1.8], [88, 64, 2.2], [68, 8, 1.6]]} />
            <ellipse cx="50" cy="96" rx="34" ry="24" fill="#eaf4ff" />
            <circle cx="50" cy="50" r="26" fill="#ffffff" />
            <path d="M28 64 A26 26 0 0 0 76 52 A30 30 0 0 1 28 64 Z" fill="#cfe1f5" />
            <rect x="26" y="25" width="48" height="6.4" rx="3.2" fill="#2b303c" />
            <path d="M34 26 V8 Q50 4 66 8 V26 Z" fill="#2b303c" />
            <path d="M34 19 H66 V26 H34 Z" fill="#d6293e" />
            <circle cx="40" cy="45" r="3.4" fill="#2b303c" />
            <circle cx="60" cy="45" r="3.4" fill="#2b303c" />
            <circle cx="39" cy="43.8" r="1.1" fill="#ffffff" />
            <circle cx="59" cy="43.8" r="1.1" fill="#ffffff" />
            <path d="M49 50 L70 56 L49 57 Z" fill="#f5832a" />
            <path d="M39 61 Q48 69 59 63" stroke="#2b303c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <ellipse cx="33" cy="54" rx="4.4" ry="2.8" fill="#f79ab0" opacity="0.7" />
            <path d="M27 73 Q50 84 73 73 L74 80 Q50 91 26 80 Z" fill="#d6293e" />
            <path d="M62 80 L70 97 L60 97 L55 82 Z" fill="#b01c30" />
        </>
    ),
    pumpkin: () => (
        <>
            <rect width="100" height="100" fill="#2a1546" />
            <circle cx="70" cy="28" r="20" fill="#ffe3a1" />
            <circle cx="64" cy="24" r="17" fill="#2a1546" opacity="0.12" />
            <g transform="translate(0 6)">
                <Pumpkin />
                <path d="M30 45 L43 52 L30 57 Z M70 45 L57 52 L70 57 Z M47 61 L50 55 L53 61 Z" fill="#ffe45c" stroke="#7a2c02" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M27 64 L35 67 L38 63 L44 68 L50 64 L56 68 L62 63 L65 67 L73 64 Q66 80 50 80 Q34 80 27 64 Z" fill="#ffe45c" stroke="#7a2c02" strokeWidth="1.6" strokeLinejoin="round" />
            </g>
        </>
    ),
    ghost: () => (
        <>
            <rect width="100" height="100" fill="#1d2140" />
            <circle cx="50" cy="48" r="44" fill="#2f3564" />
            <Stars list={NIGHT} fill="#aab3ff" />
            <path d="M23 86 V48 A27 29 0 0 1 77 48 V86 L68 78 L59 87 L50 78 L41 87 L32 78 Z" fill="#f4f6ff" />
            <path d="M77 48 V86 L68 78 L63 83 Q71 60 62 24 Q77 32 77 48 Z" fill="#cdd4f5" />
            <ellipse cx="40" cy="46" rx="5" ry="7" fill="#1d2140" />
            <ellipse cx="60" cy="46" rx="5" ry="7" fill="#1d2140" />
            <circle cx="38.4" cy="43" r="1.8" fill="#ffffff" />
            <circle cx="58.4" cy="43" r="1.8" fill="#ffffff" />
            <ellipse cx="50" cy="60" rx="5" ry="6.4" fill="#1d2140" />
            <ellipse cx="31" cy="55" rx="4.4" ry="2.6" fill="#f79ab0" opacity="0.65" />
            <ellipse cx="69" cy="55" rx="4.4" ry="2.6" fill="#f79ab0" opacity="0.65" />
        </>
    ),
    bunny: () => (
        <>
            <rect width="100" height="100" fill="#9adf9f" />
            <circle cx="50" cy="42" r="44" fill="#c4f0c0" />
            <path d="M20 104 Q22 82 50 82 Q78 82 80 104 Z" fill="#ffffff" />
            <ellipse cx="38" cy="26" rx="9" ry="24" fill="#ffffff" transform="rotate(-9 38 26)" />
            <ellipse cx="62" cy="26" rx="9" ry="24" fill="#ffffff" transform="rotate(9 62 26)" />
            <ellipse cx="38" cy="28" rx="4.4" ry="17" fill="#ffb8c9" transform="rotate(-9 38 28)" />
            <ellipse cx="62" cy="28" rx="4.4" ry="17" fill="#ffb8c9" transform="rotate(9 62 28)" />
            <ellipse cx="50" cy="60" rx="27" ry="24" fill="#ffffff" />
            <path d="M27 72 Q50 92 73 72 Q66 84 50 84 Q34 84 27 72 Z" fill="#dfe9ea" />
            <circle cx="40" cy="57" r="4" fill="#3b2c3a" />
            <circle cx="60" cy="57" r="4" fill="#3b2c3a" />
            <circle cx="38.7" cy="55.4" r="1.4" fill="#ffffff" />
            <circle cx="58.7" cy="55.4" r="1.4" fill="#ffffff" />
            <path d="M46.6 63 H53.4 L50 67 Z" fill="#ff7f9c" />
            <path d="M50 67 V70 M50 70 Q45.6 74 42.6 70.6 M50 70 Q54.4 74 57.4 70.6" stroke="#3b2c3a" strokeWidth="1.7" strokeLinecap="round" fill="none" />
            <ellipse cx="32" cy="65" rx="5" ry="3.2" fill="#ffb8c9" opacity="0.8" />
            <ellipse cx="68" cy="65" rx="5" ry="3.2" fill="#ffb8c9" opacity="0.8" />
        </>
    ),
    scarecrow: () => (
        <>
            <rect width="100" height="100" fill="#f2a541" />
            <circle cx="50" cy="44" r="45" fill="#f9c56b" />
            <path d="M16 104 L22 82 L50 76 L78 82 L84 104 Z" fill="#b8402c" />
            <path d="M36 79 L36 104 M64 79 L64 104 M18 92 L82 92" stroke="#7d2418" strokeWidth="3" />
            {[[24, 60, -30], [76, 60, 30], [27, 68, -52], [73, 68, 52], [30, 44, -14], [70, 44, 14]].map(([x, y, turn]) => (
                <path key={`${x}${y}`} d={`M${x - 3} ${y - 5} L${x} ${y + 9} L${x + 3} ${y - 5} Z`} fill="#e0b13a" transform={`rotate(${turn} ${x} ${y})`} />
            ))}
            <ellipse cx="50" cy="55" rx="24" ry="25" fill="#f4d6a0" />
            <ellipse cx="50" cy="55" rx="20.6" ry="21.6" fill="none" stroke="#b98444" strokeWidth="1.2" strokeDasharray="3 3" />
            <path d="M12 41 Q50 26 88 41 Q50 47 12 41 Z" fill="#7a4a22" />
            <path d="M29 38 L41 11 Q52 6 57 13 L71 38 Q50 30 29 38 Z" fill="#94602f" />
            <path d="M31 34 Q50 26 69 34 L71 38 Q50 30 29 38 Z" fill="#c0392b" />
            <circle cx="41" cy="52" r="3.6" fill="#3b2417" />
            <circle cx="59" cy="52" r="3.6" fill="#3b2417" />
            <path d="M47 58 H53 L50 63 Z" fill="#d9641f" />
            <path d="M38 67 Q50 77 62 67" stroke="#6b2f1c" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M42 67.4 v4 M50 70 v4 M58 67.4 v4" stroke="#6b2f1c" strokeWidth="1.5" strokeLinecap="round" />
        </>
    ),
    lantern: ({ gid }) => (
        <>
            <defs>
                <radialGradient id={gid} cx="0.5" cy="0.5" r="0.55">
                    <stop offset="0" stopColor="#fff2b0" />
                    <stop offset="0.55" stopColor="#ff7a45" />
                    <stop offset="1" stopColor="#c9202f" />
                </radialGradient>
            </defs>
            <rect width="100" height="100" fill="#4a1230" />
            <circle cx="50" cy="52" r="42" fill="#7a1f3e" />
            <path d="M0 10 Q36 22 62 8 M20 15 Q22 4 32 0" stroke="#3a1a20" strokeWidth="4" strokeLinecap="round" fill="none" />
            {[[16, 12], [30, 17], [44, 14], [58, 8], [27, 5]].map(([x, y]) => (
                <g key={x}>
                    {range(5).map((i) => {
                        const [px, py] = at(i * 72 - 90, 3.6, x, y);
                        return <circle key={i} cx={px} cy={py} r="2.9" fill="#ffc4d6" />;
                    })}
                    <circle cx={x} cy={y} r="1.6" fill="#ff7f9c" />
                </g>
            ))}
            <path d="M50 16 V27" stroke="#f2cf7a" strokeWidth="2" />
            <ellipse cx="50" cy="52" rx="27" ry="23" fill={`url(#${gid})`} />
            {[9, 18].map((rx) => <ellipse key={rx} cx="50" cy="52" rx={rx} ry="23" fill="none" stroke="#8f1526" strokeWidth="1.1" opacity="0.6" />)}
            <rect x="38" y="26" width="24" height="6" rx="2" fill="#e6b34a" />
            <rect x="38" y="72" width="24" height="6" rx="2" fill="#e6b34a" />
            <path d="M44 78 V91 M50 78 V95 M56 78 V91" stroke="#ffcf5e" strokeWidth="2.2" strokeLinecap="round" />
        </>
    ),
};

const draw = (scene) =>
    function DrawnPicture() {
        const Scene = scene;
        const gid = `pic${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
        return (
            <svg viewBox="0 0 100 100" className={css.drawn}>
                <Scene gid={gid} />
            </svg>
        );
    };

function WendelPicture() {
    return (
        <span className={css.wendel}>
            <WendelBust className={css.wendel_bust} />
        </span>
    );
}

const ART = {
    dice: draw(DRAWN.dice),
    biscuit: draw(DRAWN.biscuit),
    wendel: WendelPicture,
    seven: draw(DRAWN.seven),
    chip: draw(DRAWN.chip),
    ace: draw(DRAWN.ace),
    coin: draw(DRAWN.coin),
    wheel: draw(DRAWN.wheel),
    crown: draw(DRAWN.crown),
    flame: draw(DRAWN.flame),
    ticket: draw(DRAWN.ticket),
    storm: draw(DRAWN.storm),
    moon: draw(DRAWN.moon),
    iceberg: draw(DRAWN.iceberg),
    koi: draw(DRAWN.koi),
    compass: draw(DRAWN.compass),
    island: draw(DRAWN.island),
    snowman: draw(DRAWN.snowman),
    lantern: draw(DRAWN.lantern),
    bunny: draw(DRAWN.bunny),
    scarecrow: draw(DRAWN.scarecrow),
    pumpkin: draw(DRAWN.pumpkin),
    ghost: draw(DRAWN.ghost),
    trophyOfficial: Trophy({ variant: "official", light: "#fff3cf", dark: "#e0a93a" }),
    trophyPem: Trophy({ variant: "pembig", light: "#dfe9ff", dark: "#3f6fd8" }),
    trophyFivefold: Trophy({ variant: "fivefold", light: "#fff2d6", dark: "#c9852b" }),
    trophyNightfall: Trophy({ variant: "nightfall", light: "#e9defc", dark: "#5a3bb8" }),
    trophyPremier: Trophy({ variant: "premierworld", light: "#d9f4ff", dark: "#1c7fa8" }),
    trophyElite: Trophy({ variant: "ess", light: "#d8fbf4", dark: "#1d9486" }),
    trophyStormdraft: Trophy({ variant: "swc", light: "#e2ecff", dark: "#28509c" }),
    trophyGrandmasters: Trophy({ variant: "pgx", light: "#ffe9dc", dark: "#cf5a2e" }),
};

export function Picture({ picture, still = false }) {
    const photo = uploadPath(picture);
    const Art = Object.hasOwn(ART, picture ?? "") ? ART[picture] : ART.dice;
    return (
        <span className={css.picture} aria-hidden="true">
            {photo ? <UploadedImage key={photo} src={photo} still={still} className={css.photo}><ART.dice /></UploadedImage> : <Art />}
        </span>
    );
}
