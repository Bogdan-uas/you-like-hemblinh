import { poly, starPoints } from "./trophyShapes.js";
import { blade, both, diamond, flipPath, spike } from "./trophySolids.js";

const INK = "#171b26";
const GOLD = "#f0bf45";
const ink = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" };
const thin = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" };

export const Plinth = ({ gem }) => (
    <>
        <path d="M78 284H162L188 300V342L200 358H40L52 342V300Z" fill="#3a3c50" {...ink} />
        <path d="M80 306H160V338H80Z" fill={GOLD} />
        <path d={poly(diamond(66, 322, 8, 11))} fill={gem} />
        <path d={poly(diamond(174, 322, 8, 11))} fill={gem} />
    </>
);

const PRONGS = [
    ...both((points) => spike(points[0], points[1], 14, { shoulder: 0.5, foot: 0.8 }).d, [[58, 118], [-4, 52]]),
    ...both((points) => spike(points[0], points[1], 15, { shoulder: 0.5, foot: 0.8 }).d, [[78, 120], [40, 14]]),
];
const PRONG_GEMS = [
    ...both((points) => spike(points[0], points[1], 5, { shoulder: 0.5 }).d, [[46, 106], [12, 69]]),
    ...both((points) => spike(points[0], points[1], 5, { shoulder: 0.5 }).d, [[70, 98], [48, 38]]),
];
const CAGE = "M120 286H106C106 254 92 238 70 222C50 206 36 186 28 168L-2 160L22 150C18 138 10 130 -4 114C18 118 34 122 46 124H120V150C114 160 108 166 100 172C112 182 118 192 120 206Z";
const CAGE_EYE = "M54 130C42 164 56 200 102 238C112 244 112 198 104 178C88 170 66 152 54 130Z";

export const DominionMini = () => (
    <>
        <path d="M62 120H178C186 156 164 198 138 224L130 280H110L102 224C76 198 54 156 62 120Z" fill="#e8263c" {...ink} />
        {PRONGS.map((d) => (
            <path key={d} d={d} fill={GOLD} {...ink} />
        ))}
        {PRONG_GEMS.map((d) => (
            <path key={d} d={d} fill="#e8263c" />
        ))}
        <path d={spike([120, 124], [120, -6], 19, { shoulder: 0.5, foot: 0.8 }).d} fill={GOLD} {...ink} />
        <path d={spike([120, 100], [120, 24], 7, { shoulder: 0.5 }).d} fill="#e8263c" />
        <g {...ink} fillRule="evenodd">
            <path d={CAGE + CAGE_EYE} fill="#5c667a" />
            <path d={flipPath(CAGE + CAGE_EYE)} fill="#2f3646" />
        </g>
        <path d={spike([120, 288], [120, 140], 14, { shoulder: 0.7, foot: 0.8 }).d} fill={GOLD} {...ink} />
        <path d="M44 100C90 114 150 114 196 100L200 124C152 140 88 140 40 124Z" fill={GOLD} {...ink} />
        <path d={poly([[120, 98], [138, 110], [138, 130], [120, 148], [102, 130], [102, 110]])} fill="#ff5468" {...thin} />
        <Plinth gem="#f0283c" />
    </>
);

const STORM_RINGS = [
    { y: 74, rx: 98, ry: 30, tilt: -8 },
    { y: 140, rx: 76, ry: 25, tilt: 7 },
    { y: 198, rx: 55, ry: 20, tilt: -6 },
].map(({ y, rx, ry, tilt }) => ({
    y,
    turn: `rotate(${tilt} 120 ${y})`,
    back: `M${120 - rx} ${y}A${rx} ${ry} 0 0 1 ${120 + rx} ${y}`,
    front: `M${120 - rx} ${y}A${rx} ${ry} 0 0 0 ${120 + rx} ${y}`,
    ends: [120 - rx, 120 + rx],
    crest: y + ry,
}));
const STORM_STRUT = "M100 276L50 238L70 224L18 164L42 150L-4 58L32 98L72 148L54 160L98 214L86 226L122 258Z";

export const TempestMini = () => (
    <>
        <path d={STORM_STRUT} fill={GOLD} {...ink} />
        <path d={flipPath(STORM_STRUT)} fill="#b87d1b" {...ink} />
        {STORM_RINGS.map(({ y, turn, back }) => (
            <g key={y} transform={turn} fill="none">
                <path d={back} stroke={INK} strokeWidth="17" />
                <path d={back} stroke="#64789a" strokeWidth="7" />
            </g>
        ))}
        <path d={poly([[178, -12], [160, 46], [194, 42], [150, 112], [172, 110], [136, 176], [120, 264], [112, 188], [94, 188], [108, 128], [78, 132], [106, 68], [70, 72], [122, 2]])} fill="#3d9bff" {...ink} />
        <path d="M126 10L84 64M110 78L92 122" stroke="#dff4ff" strokeWidth="7" strokeLinecap="round" />
        {STORM_RINGS.map(({ y, turn, front, ends, crest }) => (
            <g key={y} transform={turn} fill="none">
                <path d={front} stroke={INK} strokeWidth="30" />
                <path d={front} stroke={GOLD} strokeWidth="20" />
                <path d={front} stroke="#1f4fae" strokeWidth="10" />
                {ends.map((x) => (
                    <path key={x} d={poly(diamond(x, y, 13, 18))} fill={GOLD} {...thin} />
                ))}
                <path d={poly(diamond(120, crest, 15, 15))} fill="#a6dcff" {...thin} />
            </g>
        ))}
        <path d="M62 238H178L166 264L146 288H94L74 264Z" fill="#b9cbe0" {...ink} />
        <path d="M120 242H174L163 263L144 285H120Z" fill="#5f7694" />
        <path d="M56 232H184V250H56Z" fill={GOLD} {...thin} />
        <Plinth gem="#6cc4ff" />
    </>
);

const HORNS = both((curve) => blade(curve, (t) => 5 * (1 - t) + 20 * Math.sin(Math.PI * t ** 0.72) + 0.4).d, [[108, 254], [40, 246], [0, 180], [10, 104], [14, 66], [34, 38], [72, 2]]);
const HORN_GLOWS = both((curve) => blade(curve, (t) => (t > 0.14 && t < 0.86 ? 6 * Math.sin((Math.PI * (t - 0.14)) / 0.72) : 0.05), { steps: 24 }).d, [[108, 254], [40, 246], [0, 180], [10, 104], [14, 66], [34, 38], [72, 2]]);

export const SovereignMini = () => (
    <>
        {HORNS.map((d, i) => (
            <path key={d} d={d} fill={i ? "#2c313d" : "#5d6575"} {...ink} />
        ))}
        {HORN_GLOWS.map((d) => (
            <path key={d} d={d} fill="#ff6a2a" />
        ))}
        <g fill="#ff5a24" {...ink}>
            {both((points) => spike(points[0], points[1], 15, { shoulder: 0.42, foot: 0.8 }).d, [[82, 136], [56, 58]]).map((d) => (
                <path key={d} d={d} />
            ))}
            {both((points) => spike(points[0], points[1], 16, { shoulder: 0.46, foot: 0.8 }).d, [[100, 136], [84, 24]]).map((d) => (
                <path key={d} d={d} />
            ))}
            <path d={spike([120, 136], [120, -8], 20, { shoulder: 0.5, foot: 0.8 }).d} fill="#ff8a4a" />
        </g>
        <path d="M90 152H150L146 178L154 204L148 232L164 262V290H76V262L92 232L86 204L94 178Z" fill="#3b4250" {...ink} />
        <path d="M60 126H180L188 140L172 158H136L120 166L104 158H68L52 140Z" fill={GOLD} {...ink} />
        <path d={poly([[120, 176], [144, 190], [144, 218], [120, 232], [96, 218], [96, 190]])} fill="#ff6a2a" stroke={GOLD} strokeWidth="7" strokeLinejoin="round" />
        <path d="M120 246L130 266L120 286L110 266Z" fill="#ff6a2a" />
        <Plinth gem="#ff4a1f" />
    </>
);

const petal = (root, width) => (t) => (t < 0.5 ? root + (width - root) * Math.sin(t * Math.PI) : width * (1 - ((t - 0.5) * 2) ** 2.1) + 0.3);
const BLOOM_BACK = both((curve) => blade(curve, petal(10, 22)).d, [[112, 240], [88, 170], [80, 90], [94, -4]]);
const BLOOM_SIDE = both((curve) => blade(curve, petal(10, 18)).d, [[110, 248], [42, 206], [14, 116], [54, 20]]);
const BLOOM_LOW = both((curve) => blade(curve, petal(9, 16)).d, [[108, 256], [64, 258], [20, 230], [-2, 170]]);

export const BloomMini = () => (
    <>
        {BLOOM_BACK.map((d) => (
            <path key={d} d={d} fill="#8f9db8" {...ink} />
        ))}
        <path d={blade([[120, 236], [120, 170], [120, 110], [120, 24]], petal(12, 40)).d} fill="#e8358a" {...ink} />
        <path d={blade([[120, 236], [120, 170], [120, 110], [120, 50]], petal(8, 20)).d} fill="#ff9cc9" />
        {BLOOM_SIDE.map((d, i) => (
            <path key={d} d={d} fill={i ? "#a9b6ce" : "#f2f6fc"} {...ink} />
        ))}
        {BLOOM_LOW.map((d, i) => (
            <path key={d} d={d} fill={i ? "#8c9ab6" : "#dbe3f0"} {...ink} />
        ))}
        <path d={blade([[120, 268], [120, 236], [120, 206], [120, 150]], petal(13, 22)).d} fill="#f2f6fc" {...ink} />
        <path d="M120 188C132 202 132 222 120 236C108 222 108 202 120 188Z" fill="#f53d8f" />
        <path d="M92 254H148V270H140L146 290H94L100 270H92Z" fill="#dbe3f0" {...ink} />
        <Plinth gem="#ff4f9a" />
    </>
);

const FINS = [spike([54, 262], [0, 92], 18, { shoulder: 0.45, foot: 0.8 }).d, spike([186, 262], [232, 120], 18, { shoulder: 0.45, foot: 0.8 }).d];

export const ApexMini = () => (
    <>
        {FINS.map((d) => (
            <path key={d} d={d} fill="#2fd0e6" {...ink} />
        ))}
        <path d="M84 136H156V168H84Z" fill="#8f98ae" {...thin} />
        <path d="M126 76L142 98L156 88L140 66Z" fill="#8f98ae" {...thin} />
        {["M132 -6L184 138L110 44Z", "M100 50L170 144H64Z", "M62 157H178L222 278H18Z"].map((d) => (
            <path key={d} d={d} fill="#eaeef6" {...ink} />
        ))}
        {["M134 22L160 96L122 46Z", "M102 76L148 132H82Z", "M74 172H166L198 264H42Z"].map((d) => (
            <path key={d} d={d} fill="#5b41d6" />
        ))}
        <path d="M120 186L160 262H80Z" fill="#2fe0f0" {...ink} />
        <path d={poly(starPoints(120, 238, 12, 4, 4))} fill="#fff" />
        <Plinth gem="#00e5ff" />
    </>
);
