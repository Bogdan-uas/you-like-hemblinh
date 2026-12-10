import { band, lathe } from "./trophyShapes.js";
import { blade, both, cutGem, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow, Stud } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror } from "./TrophySolids.jsx";

const profileOf = (width, peak, grow = 0) => (t) => (t < peak ? width * (0.4 + 0.6 * Math.sin((t / peak) * (Math.PI / 2))) + grow : (width + grow) * (1 - ((t - peak) / (1 - peak)) ** 2.3));
const petal = (curve, width, peak = 0.5) => ({
    rim: blade(curve, profileOf(width, peak, 2.6)),
    jade: blade(curve, profileOf(width, peak), { ridge: 0.06, light: 36, dark: 34 }),
});

const BACK = [
    ...both((curve) => petal(curve, 23), [[112, 204], [94, 168], [82, 110], [84, 30]]),
    petal([[120, 204], [120, 150], [120, 90], [120, 0]], 27),
    ...both((curve) => petal(curve, 23), [[104, 206], [66, 182], [42, 128], [42, 58]]),
    ...both((curve) => petal(curve, 20), [[100, 208], [52, 200], [16, 162], [8, 104]]),
];
const FRONT = [
    ...both((curve) => petal(curve, 15), [[104, 212], [66, 216], [22, 200], [-2, 164]]),
    ...both((curve) => petal(curve, 23), [[106, 214], [76, 204], [52, 160], [56, 100]]),
    ...both((curve) => petal(curve, 23), [[114, 216], [98, 198], [82, 160], [88, 112]]),
    petal([[120, 218], [120, 190], [120, 160], [120, 122]], 25),
];
const VEINS = [-0.55, 0.6];
const FRONT_VEINS = VEINS.map((ridge) => blade([[120, 218], [120, 190], [120, 160], [120, 122]], profileOf(25, 0.5), { ridge }).ridge);

const STAMENS = [[-33, 92], [-27, 80], [27, 80], [33, 92]];
const HEART = cutGem([[120, 46], [138, 80], [141, 106], [120, 134], [99, 106], [102, 80]], 0.5, [120, 96]);

const KOI = [[84, 290], [46, 284], [26, 250], [52, 218]];
const KOI_BODY = blade(KOI, [[0, 3.4], [0.35, 9], [0.72, 13], [0.94, 10.5], [1, 8]], { ridge: 0.1, light: 40, dark: 34 });
const KOI_HEAD = "M39.6 222C42 208 54 199 68 198C70 208 66 222 58 231C50 235 42 231 39.6 222Z";
const KOI_TAIL = "M90 286C100 282 110 286 112 296C104 292 98 294 94 300C86 300 78 296 76 290C80 286 86 286 90 286Z";
const KOI_DORSAL = "M27 262C16 256 12 244 18 230C22 238 28 242 33 244Z";
const KOI_FIN = "M55 246C64 248 70 256 70 266C62 264 55 260 51 254Z";
const KOI_SCALES = ["M62 281A7 7 0 0 0 72 290", "M53 274A8 8 0 0 0 62 285", "M46 264A9 9 0 0 0 53 278", "M40 253A10 10 0 0 0 45 269", "M37 242A11 11 0 0 0 40 258", "M60 270A6 6 0 0 0 66 278", "M53 259A7 7 0 0 0 58 270", "M50 247A8 8 0 0 0 52 260"];

const STEM = lathe([20, 226], [[14, 236], [9, 244], [9, 256]], [[9, 270], [15, 282], [30, 290]]);

const Koi = ({ p, dark = false }) => (
    <>
        <Metal d={KOI_TAIL} fill={p.coral} line="#5c140a" />
        <Edge d="M92 289C100 286 106 289 110 294M90 291C94 293 94 296 93 298" color="#ffd9c4" width={1} opacity={0.8} />
        <Metal d={KOI_DORSAL} fill={p.coral} line="#5c140a" />
        <Edge d="M28 258C21 252 18 244 18 236M31 250C25 247 22 243 20 237" color="#ffd9c4" width={0.9} opacity={0.8} />
        <Blade shape={KOI_BODY} fill={p.koi} line="#4a2c06" width={1.3} ridgeWidth={0} />
        {dark ? <path d={KOI_BODY.d} fill="#000" fillOpacity="0.14" /> : null}
        <Edge d={KOI_SCALES.join("")} color="#6b3f08" width={1.2} opacity={0.8} />
        <Metal d={KOI_FIN} fill={p.coral} line="#5c140a" />
        <Edge d="M55 249C61 252 65 258 67 263" color="#ffd9c4" width={1} opacity={0.8} />
        <Metal d={KOI_HEAD} fill={p.koi} line="#4a2c06" width={1.3} />
        <Edge d="M44 220C48 211 56 205 64 203" width={1.4} opacity={dark ? 0.35 : 0.85} />
        <Edge d="M45 226C52 226 58 222 61 216" color="#6b3f08" width={1.3} opacity={0.85} />
        <circle cx="55" cy="213" r="3.2" fill="#14100a" stroke="#fff0b8" strokeWidth="1.1" />
        <circle cx="54.2" cy="212" r="0.9" fill="#fff" />
        <path d="M66 203C73 205 77 211 76 218M62 200C66 194 72 192 77 194" fill="none" stroke="#d99a2a" strokeWidth="1.7" strokeLinecap="round" />
    </>
);

const Petal = ({ shape, p, deep = false }) => (
    <>
        <path d={shape.rim.d} fill={p.gold} stroke="#4a3208" strokeWidth="1.1" strokeLinejoin="round" />
        <Blade shape={shape.jade} fill={deep ? p.jadeDeep : p.jade} line="#02382a" width={0.9} ridge="#e6fff0" ridgeWidth={1.2} ridgeOpacity={deep ? 0.4 : 0.75} />
    </>
);

export const LotusAsiaTop = ({ p }) => (
    <>
        {BACK.map((shape) => (
            <Petal key={shape.rim.d} shape={shape} p={p} deep />
        ))}

        {STAMENS.map(([dx, y]) => (
            <g key={dx}>
                <Edge d={`M${120 + dx * 0.5} 140C${120 + dx * 0.8} 120 ${120 + dx} 108 ${120 + dx} ${y}`} color="#f2c24a" width={2.6} opacity={1} />
                <Stud x={120 + dx} y={y} r={3.6} fill={p.gold} />
            </g>
        ))}
        <Gem shape={HEART} fill={p.coral} line="#5c140a" width={1.4} table={0.3} />
        <Edge d="M104 81L111 89M107 78L120 49" width={1} opacity={0.7} />

        {FRONT.map((shape) => (
            <Petal key={shape.rim.d} shape={shape} p={p} />
        ))}
        {FRONT_VEINS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#e6fff0" strokeOpacity="0.4" strokeWidth="0.9" />
        ))}

        <Metal d={STEM} fill={p.goldBar} />
        <Edge d="M112 246C116 252 124 254 129 250M111 256C116 262 124 264 129 260M111 266C117 272 125 273 131 270" color="#4a3208" width={1.3} opacity={0.6} />
        <Koi p={p} />
        <Mirror>
            <Koi p={p} dark />
        </Mirror>

        <Metal d={band(222, 24, 10, 5)} fill={p.goldBar} />
        <Metal d={band(212, 32, 11, 5)} fill={p.goldBar} />
        <Edge d="M92 215H138" width={1.6} />
        {[96, 108, 132, 144].map((x) => (
            <Stud key={x} x={x} y={217.6} r={2.6} fill={p.pearl} line="#7c4e5a" />
        ))}
        <Stud x={120} y={217.6} r={4.4} fill={p.coral} line="#5c140a" />

        <Metal d={step(296, 8, 56, 62)} fill={p.goldBar} />
        <Metal d={step(304, 22, 62, 69)} fill={p.jadeBar} line="#021d13" width={1.2} />
        <Edge d="M62 322C62 312 74 310 76 317C77 321 71 322 71 318M80 322C82 310 96 310 97 317C97 322 91 321 92 317M142 322C142 310 156 310 158 317C158 322 152 321 153 317M162 322C164 311 176 312 178 320" color="#f4cf63" width={1.6} opacity={0.95} />
        <Edge d="M101 320C108 310 116 310 120 316C124 310 132 310 139 320" color="#f4cf63" width={1.8} opacity={1} />
        <Glint d="M60 304H84L78 326H52Z" opacity={0.14} />
        <Shadow d="M156 304H182L189 326H164Z" opacity={0.32} />
        <Metal d={step(326, 9, 72, 76)} fill={p.goldBar} />
        <Edge d="M50 328.4H150" width={1.6} />
    </>
);
