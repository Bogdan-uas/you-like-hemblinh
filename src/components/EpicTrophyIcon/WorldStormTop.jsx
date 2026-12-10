import { band, r1 } from "./trophyShapes.js";
import { blade, cutGem, plate, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Blade, Gem, Plate } from "./TrophySolids.jsx";

const RINGS = [
    { y: 82, half: 96, sag: 24, width: 18, shift: 0 },
    { y: 114, half: 84, sag: 22, width: 16.5, shift: 5 },
    { y: 143, half: 70, sag: 19, width: 15, shift: -4 },
    { y: 169, half: 57, sag: 16, width: 13, shift: 4 },
    { y: 192, half: 45, sag: 13, width: 11.5, shift: -3 },
    { y: 213, half: 35, sag: 11, width: 10, shift: 2 },
    { y: 231, half: 27, sag: 9, width: 8.5, shift: -1 },
    { y: 247, half: 20, sag: 7, width: 7, shift: 0 },
].map(({ y, half, sag, width, shift }, i) => {
    const cx = 120 + shift;
    const tilt = half * 0.13;
    const out = i % 2 ? 1 : -1;
    const from = [cx - half, y + tilt];
    const to = [cx + half, y - tilt];
    const lead = out > 0 ? [[to[0] + half * 0.1, to[1] - 8], [to[0] + half * 0.18, to[1] - 18], [to[0] + half * 0.2 + 2, to[1] - 30]] : [];
    const trail = out < 0 ? [[from[0] - half * 0.12 - 2, from[1] - 34], [from[0] - half * 0.14, from[1] - 20], [from[0] - half * 0.08, from[1] - 8]] : [];
    const curve = [...trail, from, [cx - half * 0.62, y + sag * 1.5 + tilt * 0.6], [cx + half * 0.62, y + sag * 1.5 - tilt * 0.6], to, ...lead];
    const mid = out < 0 ? 0.72 : 0.28;
    return {
        front: blade(curve, (t) => width * Math.sin(Math.PI * (t < mid ? (t / mid) * 0.5 : 0.5 + ((t - mid) / (1 - mid)) * 0.5)) ** 0.8, { ridge: -0.25, light: 42, dark: 40 }),
        back: `M${r1(from[0])} ${r1(from[1])}C${r1(cx - half * 0.5)} ${r1(y - sag * 0.95 + tilt)} ${r1(cx + half * 0.5)} ${r1(y - sag * 0.95 - tilt)} ${r1(to[0])} ${r1(to[1])}C${r1(cx + half * 0.5)} ${r1(y + sag * 1.2 - tilt)} ${r1(cx - half * 0.5)} ${r1(y + sag * 1.2 + tilt)} ${r1(from[0])} ${r1(from[1])}Z`,
    };
});

const FUNNEL = "M26 94C64 48 168 34 214 70L206 100C180 140 152 180 136 258H104C86 180 60 136 26 94Z";

const RIM = blade([[26, 94], [64, 48], [168, 34], [214, 70]], [[0, 1], [0.5, 6], [1, 1]], { ridge: 0.2 });
const BOLT = plate([[190, -4], [160, 50], [194, 46], [148, 126], [172, 122], [124, 246], [130, 150], [104, 154], [124, 92], [88, 98], [146, 10]], 4.4, 70, 46);
const BOLT_SHINE = "M148 14L98 90M130 92L112 146";
const SHIELD = plate([[98, 303], [142, 303], [138, 324], [120, 334], [102, 324]], 2.6, 60, 46);

export const WorldStormTop = ({ p }) => (
    <>
        <path d={FUNNEL} fill={p.goldDeep} stroke="#1f1202" strokeWidth="1.4" strokeLinejoin="round" />
        <Blade shape={RIM} fill={p.gold} line="#3d2503" ridgeOpacity={0.5} />
        {RINGS.slice(1).map(({ back }) => (
            <path key={back} d={back} fill={p.goldDeep} stroke="#1f1202" strokeOpacity="0.8" strokeWidth="1" />
        ))}

        <Plate shape={BOLT} fill={p.bolt} face={p.boltFace} line="#061a52" width={1.8} />
        <Edge d={BOLT_SHINE} width={2.2} opacity={0.9} />

        {RINGS.map(({ front }, i) => (
            <g key={front.d}>
                <path d={front.d} fill="#1f1202" fillOpacity="0.45" transform="translate(0 4)" />
                <Blade shape={front} fill={i % 2 ? p.storm : p.gold} line="#3d2503" width={1.3} ridgeWidth={1.2} ridgeOpacity={0.75} />
                <path d={front.two} fill="none" stroke={i % 2 ? "#bfe6ff" : "#fffbe0"} strokeOpacity="0.9" strokeWidth="1.5" strokeLinejoin="round" />
                {i % 2 ? <path d={front.one} fill="none" stroke="#f4c94e" strokeWidth="1.8" strokeLinejoin="round" /> : null}
            </g>
        ))}

        <Metal d="M106 262H134L138 284H102Z" fill={p.goldBar} />
        <Metal d={band(256, 22, 10, 5)} fill={p.goldBar} />
        <Edge d="M102 259H136" width={1.6} />
        <Metal d="M100 268H140L150 276L140 284H100L90 276Z" fill={p.navyBar} line="#05081c" />
        <path d="M100 268H120V276H90Z" fill="#fff" fillOpacity="0.2" />
        <Gem shape={cutGem([[120, 267], [129, 276], [120, 285], [111, 276]], 0.45)} fill={p.bolt} line="#f4cf63" width={1.4} />
        <Metal d="M98 284H142C148 291 160 294 170 296H70C80 294 92 291 98 284Z" fill={p.goldBar} />

        <Metal d={step(295, 6, 54, 58)} fill={p.goldBar} />
        <Metal d={step(301, 26, 60, 68)} fill={p.navyBar} line="#05081c" width={1.3} />
        <Glint d="M60 301H86L80 327H52Z" opacity={0.15} />
        <Shadow d="M154 301H180L188 327H162Z" opacity={0.34} />
        <Edge d="M66 308H92M64 320H96M148 308H174M144 320H176" color="#f4cf63" width={1.6} opacity={0.85} />
        <Metal d={step(327, 8, 71, 75)} fill={p.goldBar} />
        <Plate shape={SHIELD} fill={p.chrome} face={p.chrome} line="#2a3350" />
        <path d="M125 307L112 319H119L115 329L129 316H121Z" fill={p.bolt} stroke="#061a52" strokeWidth="1" strokeLinejoin="round" />
    </>
);
