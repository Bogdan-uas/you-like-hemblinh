import { poly, starPoints } from "./trophyShapes.js";
import { blade, both, diamond, flipPath, spike, turn } from "./trophySolids.js";

const INK = "#171b26";
const GOLD = "#f0bf45";
const GOLD_DARK = "#b87d1b";
const ink = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" };
const thin = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" };
const MIRROR = "translate(240 0) scale(-1 1)";

const FIVE_BLADES = [-54, 54, -28, 28, 0].map((angle) => spike([120, 128], turn([[120, angle ? 12 : -2]], angle, 120, 128)[0], 18, { shoulder: 0.62, foot: 0.6 }).d);

export const FivefoldMini = () => (
    <>
        <g fill={GOLD} {...ink}>
            {FIVE_BLADES.map((d) => (
                <path key={d} d={d} />
            ))}
        </g>
        {[false, true].map((mirrored) => (
            <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined} fill="none" strokeLinejoin="round">
                <path d="M62 118L14 110L24 156L52 192L92 210" stroke={INK} strokeWidth="23" />
                <path d="M62 118L14 110L24 156L52 192L92 210" stroke={GOLD} strokeWidth="11" />
            </g>
        ))}
        <path d="M102 222H138L146 262L158 290H82L94 262Z" fill={GOLD} {...ink} />
        <path d="M44 98L120 120L196 98L190 124L178 168L146 208L120 224L94 208L62 168L50 124Z" fill={GOLD} {...ink} />
        <path d="M120 122L194 100L188 124L176 167L145 206L120 221Z" fill={GOLD_DARK} />
        <path d="M78 128L120 140L162 128L157 178L120 210L83 178Z" fill="#2740ae" {...thin} />
        <path d={poly(starPoints(120, 168, 32, 13, 5))} fill="#fff0b8" {...thin} />
        <path d="M54 292H186V346H54Z" fill="#23338a" {...ink} />
        <path d="M76 306H164V334H76Z" fill={GOLD} />
    </>
);

const MOONS = both((curve) => blade(curve, [[0, 0.4], [0.5, 21], [1, 2]]).d, [[104, 42], [58, 44], [26, 84], [26, 128], [26, 178], [66, 216], [116, 226]]);

export const NightfallMini = () => (
    <>
        <path d={MOONS[0]} fill="#f1f0fb" {...ink} />
        <path d={MOONS[1]} fill="#b3add8" {...ink} />
        {[[68, 106], [66, 148], [174, 100], [172, 146]].map(([x, y]) => (
            <path key={`${x}-${y}`} d={poly(starPoints(x, y, 14, 5, 4))} fill={GOLD} />
        ))}
        <path d="M120 -2L142 58L152 118L137 192L120 226L103 192L88 118L98 58Z" fill="#6a35d8" {...ink} />
        <path d="M120 2L100 60L92 118L112 122L114 64Z" fill="#b59cff" />
        <path d="M94 138H146L134 190L120 222L106 190Z" fill="#f08cc0" />
        <path d="M92 212L120 232L148 212L142 244H98Z" fill="#f1f0fb" {...ink} />
        <path d="M102 246H138L152 264L138 282L180 304L192 334H48L60 304L102 282L88 264Z" fill="#4a2cae" {...ink} />
        <path d="M60 306H180L184 316H56Z" fill="#f1f0fb" />
        <path d={poly(diamond(120, 264, 11, 11))} fill="#ff9be0" />
    </>
);

const CLASH_ARM = "M92 250L6 190L40 170L-2 100L36 82L114 18L118 46L76 102L46 112L84 174L54 190L112 226Z";

export const ClashMini = () => (
    <>
        <path d={CLASH_ARM} fill="#3d9bff" {...ink} />
        <path d={flipPath(CLASH_ARM)} fill="#f8bd34" {...ink} />
        <path d="M66 196L92 118L104 138L120 62L138 138L152 112L174 196Z" fill="#b9c6d6" {...ink} />
        <path d="M120 66L136 140L152 116L172 194H120Z" fill="#6f8098" />
        <path d="M120 66L107 126L114 120L120 134L127 120L134 128Z" fill="#fff" />
        <path d="M56 200H184L166 230L138 256H102L74 230Z" fill="#d7e0ea" {...ink} />
        <path d="M120 204H180L164 228L137 252H120Z" fill="#7d8da3" />
        <path d="M42 184H198V212H42Z" fill="#1d3a78" {...ink} />
        <path d={poly([[120, 176], [144, 198], [120, 230], [96, 198]])} fill="#5cb6ff" stroke={GOLD} strokeWidth="6" strokeLinejoin="round" />
        <path d={poly(starPoints(120, 26, 34, 15, 7))} fill="#fff" {...ink} />
        <path d="M104 254H136L140 284L176 300L190 334H50L64 300L100 284Z" fill={GOLD} {...ink} />
        <path d="M64 306H176L180 320H60Z" fill="#1d3a78" />
    </>
);

const CURTAIN = [[114, 246], [38, 246], [0, 196], [22, 138], [38, 92], [0, 76], [16, 10]];
const CURTAINS = both((curve) => blade(curve, [[0, 5], [0.45, 21], [0.8, 16], [1, 1]]).d, CURTAIN);
const CURTAIN_TIPS = both((curve) => blade(curve, (t) => (t < 0.5 ? 0.05 : 11 * Math.sin(Math.PI * (t - 0.5) * 2) + 1)).d, CURTAIN);

export const NorthlightMini = () => (
    <>
        {CURTAINS.map((d, i) => (
            <path key={d} d={d} fill={i ? "#5a55d6" : "#7a6cf2"} {...ink} />
        ))}
        {CURTAIN_TIPS.map((d) => (
            <path key={d} d={d} fill="#4df0b6" />
        ))}
        <g fill="#c8f1ff" {...ink}>
            {both((points) => spike(points[0], points[1], 13, { shoulder: 0.6 }).d, [[78, 146], [56, 78]]).map((d) => (
                <path key={d} d={d} />
            ))}
            {both((points) => spike(points[0], points[1], 15, { shoulder: 0.62 }).d, [[98, 146], [84, 34]]).map((d) => (
                <path key={d} d={d} />
            ))}
            <path d={spike([120, 146], [120, -2], 20, { shoulder: 0.68 }).d} fill="#eefbff" />
        </g>
        <path d="M60 148H180L172 184L142 230H98L68 184Z" fill="#eaf3f8" {...ink} />
        <path d="M120 152H176L169 183L140 227H120Z" fill="#9fb8c9" />
        <path d="M72 152L80 186L88 152L96 176L104 152H136L144 176L152 152L160 186L168 152Z" fill="#7fd2ee" />
        <path d="M46 132H194V154H46Z" fill="#17476e" {...ink} />
        <path d={poly([[120, 126], [138, 136], [138, 156], [120, 174], [102, 156], [102, 136]])} fill="#35e6ac" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        <path d="M100 232H140L148 262L138 280L178 300L192 334H48L62 300L102 280L92 262Z" fill="#eaf3f8" {...ink} />
        <path d="M60 306H180L185 322H55Z" fill="#17476e" />
    </>
);

const petal = (width) => (t) => (t < 0.5 ? width * (0.45 + 0.55 * Math.sin(t * Math.PI)) : width * (1 - ((t - 0.5) * 2) ** 2.3));
const LOTUS_BACK = [
    ...both((curve) => blade(curve, petal(22)).d, [[100, 212], [52, 204], [14, 166], [4, 106]]),
    ...both((curve) => blade(curve, petal(26)).d, [[106, 206], [74, 180], [56, 120], [62, 44]]),
];
const LOTUS_FRONT = [...both((curve) => blade(curve, petal(26)).d, [[110, 216], [80, 204], [56, 170], [58, 110]]), blade([[120, 220], [120, 190], [120, 160], [120, 112]], petal(29)).d];

export const LotusAsiaMini = () => (
    <>
        <g fill="#159a68" {...ink}>
            {LOTUS_BACK.map((d) => (
                <path key={d} d={d} />
            ))}
            <path d={blade([[120, 204], [120, 150], [120, 90], [120, -2]], petal(30)).d} />
        </g>
        <path d={poly([[120, 42], [140, 78], [142, 106], [120, 136], [98, 106], [100, 78]])} fill="#f0583c" {...thin} />
        <g fill="#7fe8b4" {...ink}>
            {LOTUS_FRONT.map((d) => (
                <path key={d} d={d} />
            ))}
        </g>
        <path d="M94 212H146V232H136L132 262L146 294H94L108 262L104 232H94Z" fill={GOLD} {...ink} />
        {[false, true].map((mirrored) => (
            <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined}>
                <path d="M40 274L4 250L36 232Z" fill="#f0583c" {...thin} />
                <path d="M78 292C46 284 34 256 54 222" fill="none" stroke={INK} strokeWidth="32" strokeLinecap="round" />
                <path d="M78 292C46 284 34 256 54 222" fill="none" stroke={GOLD} strokeWidth="19" strokeLinecap="round" />
                <circle cx="54" cy="221" r="4.5" fill={INK} />
            </g>
        ))}
        <path d="M62 300H178L192 334H48Z" fill="#0d7a50" {...ink} />
        <path d="M58 320H182L186 331H54Z" fill={GOLD} />
    </>
);

const CAGE = "M120 270L106 264C104 234 92 218 70 198C54 184 44 172 38 156L8 138L34 138C30 126 24 114 8 92C30 102 38 106 44 108C48 86 44 64 30 40L60 -2C58 34 64 62 74 88C78 102 86 112 92 116C90 90 82 70 98 20C106 60 116 84 120 124Z";
const CAGE_EYE = "M58 108C50 140 60 172 100 208C112 214 110 168 104 144C92 138 72 126 58 108Z";

export const GrandmastersMini = () => (
    <>
        <path d="M78 62L158 26L172 90C188 126 172 170 138 208L130 262H110L102 208C68 170 52 124 68 92Z" fill="#2a63ec" {...ink} />
        <path d="M78 62L158 26L146 50L92 72Z" fill="#a9cdff" />
        <g {...ink} fillRule="evenodd">
            <path d={CAGE + CAGE_EYE} fill="#f2f5fa" />
            <path d={flipPath(CAGE + CAGE_EYE)} fill="#a9b3c5" />
        </g>
        <path d={spike([120, 274], [120, 126], 15, { shoulder: 0.6, foot: 0.8 }).d} fill={GOLD} {...ink} />
        <path d="M98 262H142V280C148 290 170 292 178 300H62C70 292 92 290 98 280Z" fill="#d6dde9" {...ink} />
        <path d="M54 300H186L192 334H48Z" fill="#1f4cc6" {...ink} />
        <path d="M52 314H188L190 324H50Z" fill={GOLD} />
    </>
);

const FUNNEL = [
    { y: 80, half: 100, width: 22 },
    { y: 124, half: 80, width: 20 },
    { y: 164, half: 60, width: 18 },
    { y: 200, half: 42, width: 15 },
    { y: 232, half: 27, width: 12 },
].map(({ y, half, width }, i) => ({
    d: blade([[120 - half, y + half * 0.1 - (i % 2 ? 0 : 12)], [120 - half * 0.6, y + half * 0.36], [120 + half * 0.6, y + half * 0.2], [120 + half, y - half * 0.14 - (i % 2 ? 12 : 0)]], (t) => width * Math.sin(Math.PI * t) ** 0.7).d,
    blue: i % 2 === 1,
}));

export const WorldStormMini = () => (
    <>
        <path d="M22 84C64 40 170 28 218 64L204 110C170 150 152 190 138 262H102C84 190 58 140 22 84Z" fill="#6b4710" {...ink} />
        <path d={poly([[192, -6], [160, 50], [198, 44], [146, 126], [128, 150], [92, 150], [120, 94], [82, 100], [142, 10]])} fill="#4aa6ff" {...ink} />
        {FUNNEL.map(({ d, blue }) => (
            <path key={d} d={d} fill={blue ? "#2b62c6" : GOLD} {...ink} />
        ))}
        <path d="M96 256H144L150 284L178 300L192 334H48L62 300L90 284Z" fill={GOLD} {...ink} />
        <path d="M62 304H178L185 324H55Z" fill="#23306e" />
    </>
);
