import { band, lathe, polar, r1, wedge } from "./trophyShapes.js";
import { Edge, Glint, Metal, Shadow, Stud, Tube } from "./TrophyParts.jsx";

const LEAF = "M0 3C-5 -7 -19 -11 -19 -25C-19 -36 -8 -40 0 -31C8 -40 19 -36 19 -25C19 -11 5 -7 0 3Z";
const LEAF_IN = "M0 -3C-4 -10 -14 -14 -14 -24C-14 -31 -6 -33 0 -25C6 -33 14 -31 14 -24C14 -14 4 -10 0 -3Z";
const LEAF_LIT = "M0 -3C-4 -10 -14 -14 -14 -24C-14 -31 -6 -33 0 -25Z";

const WHEEL = { x: 120, y: 161, r: 27 };
const SEGMENTS = Array.from({ length: 12 }, (_, i) => wedge(WHEEL.x, WHEEL.y, WHEEL.r, i * 30 - 105, i * 30 - 75));
const SPOKES = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = polar(WHEEL.x, WHEEL.y, WHEEL.r, i * 30 - 105);
    return `M${WHEEL.x} ${WHEEL.y}L${r1(x)} ${r1(y)}`;
}).join("");
const BULBS = Array.from({ length: 16 }, (_, i) => polar(WHEEL.x, WHEEL.y, 32, i * 22.5 - 90 + 11.25));

const LID = lathe([8, 89], [[26, 90], [57, 97], [60, 116]]);
const BODY = lathe([57, 125], [[65, 142], [66, 176], [46, 199]], [[34, 213], [17, 217], [13, 230]]);
const FOOT = lathe([12, 258], [[15, 272], [26, 281], [49, 289]], [[49, 294]]);
const LID_RIBS = [-44, -29, -14.5, 0, 14.5, 29, 44].map((x) => `M${r1(120 + x * 0.16)} 91C${r1(120 + x * 0.62)} 94 ${r1(120 + x * 0.98)} 102 ${120 + x} 115`).join("");
const PETALS = [-2, -1, 0, 1, 2].map((i) => {
    const bx = 120 + i * 4.8;
    const tx = 120 + i * 21;
    const ty = 203 - Math.abs(i) * 5;
    return `M${bx} 231C${r1(tx - 12)} 222 ${r1(tx - 12)} ${ty + 5} ${tx} ${ty}C${r1(tx + 12)} ${ty + 5} ${r1(tx + 12)} 222 ${bx} 231Z`;
});
const FOOT_RIBS = [-34, -18, 0, 18, 34].map((x) => `M${r1(120 + x * 0.28)} 262C${r1(120 + x * 0.36)} 274 ${r1(120 + x * 0.6)} 282 ${120 + x} 288`).join("");

const HANDLE = "M68 138C48 110 16 108 13 138C11 168 38 192 88 203";
const HANDLE_CURL = "M15 131C5 121 7 103 22 101C34 100 36 114 27 116";
const HANDLE_SPUR = "M24 169C12 172 8 183 14 193C20 190 30 186 36 182Z";

const Handle = ({ p }) => (
    <>
        <Tube d={HANDLE_CURL} fill={p.gold} width={6} />
        <Metal d={HANDLE_SPUR} fill={p.gold} />
        <Tube d={HANDLE} fill={p.gold} width={10} />
        <Stud x={14} y={138} r={5.6} fill={p.emerald} />
    </>
);

export const FortuneTop = ({ p }) => (
    <>
        <defs>
            <clipPath id={p.clip}>
                <path d={BODY} />
            </clipPath>
        </defs>
        <Handle p={p} />
        <g transform="translate(240 0) scale(-1 1)">
            <Handle p={p} />
        </g>

        <Metal d={band(316, 64, 9, 2)} fill={p.gold} />
        <Metal d={band(302, 58, 15, 3)} fill={p.stone} line="#021a10" />
        <Edge d="M64 306H150" color="#b8ffd8" opacity={0.5} width={2} />
        <Metal d={band(294, 52, 9, 3)} fill={p.gold} />
        <Metal d={FOOT} fill={p.gold} />
        <Edge d={FOOT_RIBS} color="#4a3208" opacity={0.6} width={1.3} />
        <Edge d={FOOT_RIBS} width={0.9} opacity={0.55} />
        <Metal d={band(250, 15, 9, 3)} fill={p.gold} />
        <Metal d={band(239, 22, 12, 6)} fill={p.emerald} line="#03301c" />
        <Edge d="M100 242.5H134" color="#d9ffe9" opacity={0.85} width={2} />
        <Metal d={band(230, 17, 10, 4)} fill={p.gold} />

        <Metal d={BODY} fill={p.gold} />
        <g clipPath={`url(#${p.clip})`}>
            <Shadow d="M55 124H185V133H55Z" opacity={0.2} />
            {PETALS.map((d, i) => (
                <g key={d}>
                    <path d={d} fill={p.gold} stroke="#4a3208" strokeOpacity="0.75" strokeWidth="1.2" />
                    <path d={d} fill={i < 2 ? "#fff" : "#000"} fillOpacity={i < 2 ? 0.2 : i === 2 ? 0.02 : 0.14} />
                </g>
            ))}
            <Glint d="M71 132C70 158 73 178 86 194C79 174 77 154 80 132Z" opacity={0.6} />
            <Shadow d="M166 130C171 162 165 188 147 206C178 190 189 158 184 128Z" opacity={0.2} />
        </g>

        <circle cx={WHEEL.x} cy={WHEEL.y} r="38" fill={p.gold} stroke="#3d2a08" strokeOpacity="0.85" strokeWidth="1.2" />
        <circle cx={WHEEL.x} cy={WHEEL.y} r="34.8" fill={p.stone} stroke="#fff1b0" strokeOpacity="0.8" strokeWidth="0.8" />
        {BULBS.map(([x, y]) => (
            <circle key={`${x}${y}`} cx={r1(x)} cy={r1(y)} r="1.8" fill="#fff3c0" />
        ))}
        {SEGMENTS.map((d, i) => (
            <path key={d} d={d} fill={i % 3 === 0 ? "#f5c84c" : i % 3 === 1 ? p.emerald : "#fff8e0"} />
        ))}
        <path d={SPOKES} stroke="#5a3d08" strokeOpacity="0.8" strokeWidth="1" />
        <circle cx={WHEEL.x} cy={WHEEL.y} r={WHEEL.r} fill="none" stroke="#5a3d08" strokeWidth="1.4" />
        <Glint d="M96 152A27 27 0 0 1 122 134.2A32 32 0 0 0 96 152Z" opacity={0.6} />
        <Stud x={WHEEL.x} y={WHEEL.y} r={8.4} fill={p.gold} />
        <path d="M111 117H129L120 140Z" fill={p.ruby} stroke="#4a0808" strokeWidth="1" strokeLinejoin="round" />
        <Glint d="M111 117H120V140Z" opacity={0.3} />

        <Metal d={band(115, 63, 11, 4)} fill={p.gold} />
        <Edge d="M62 118.2H160" width={2} />
        <Metal d={LID} fill={p.gold} />
        <Edge d={LID_RIBS} color="#4a3208" opacity={0.65} width={1.5} />
        <Edge d={LID_RIBS} width={0.9} opacity={0.6} />
        <Glint d="M72 111C75 101 90 96 106 94C94 99 85 104 82 111Z" opacity={0.6} />
        <Metal d={band(82, 9, 8, 3)} fill={p.gold} />
        <Metal d="M117 60H123L125 83H115Z" fill={p.gold} />

        {[45, 135, 225, 315].map((angle) => (
            <g key={angle} transform={`translate(120 43) rotate(${angle})`}>
                <path d={LEAF} fill={p.gold} stroke="#4a3208" strokeWidth="1.1" strokeLinejoin="round" />
                <path d={LEAF_IN} fill={p.emerald} stroke="#03301c" strokeOpacity="0.8" strokeWidth="0.9" strokeLinejoin="round" />
                <path d={LEAF_LIT} fill="#fff" fillOpacity={angle > 180 ? 0.34 : 0.14} />
            </g>
        ))}
        <Stud x={120} y={43} r={6} fill={p.gold} />
    </>
);
