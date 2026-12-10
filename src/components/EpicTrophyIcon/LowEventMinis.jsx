import { poly, polar, r1, starPoints } from "./trophyShapes.js";

const INK = "#171b26";
const GOLD = "#f0bf45";
const GOLD_DARK = "#b87d1b";
const MIRROR = "translate(240 0) scale(-1 1)";

const ELO_BLADES = [
    [[8, 128], [44, 144], [78, 148], [88, 182], [52, 178], [24, 162]],
    [[3, 76], [36, 110], [74, 118], [80, 154], [42, 150], [15, 124]],
    [[16, 14], [42, 70], [70, 86], [76, 128], [36, 118], [16, 82]],
];
const ELO_CUP = "M60 80L120 94V224H101L70 148Z";
const ELO_FOOT = "M120 220H98L92 229L106 240V249L90 259L104 270L70 296L48 332H120Z";

export const EloMini = () => (
    <>
        <path d="M120 2L138 52L154 40L162 74L154 112H86L78 74L86 40L102 52Z" fill="#ff6a1a" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
        <path d="M120 2V112H104L102 52Z" fill="#ffb27a" />
        {[["#f2f5fa", false], ["#626b7d", true]].map(([fill, mirrored]) => (
            <g key={fill} transform={mirrored ? MIRROR : undefined} fill={fill} stroke={INK} strokeWidth="7" strokeLinejoin="round">
                {ELO_BLADES.map((points) => (
                    <path key={points[0][1]} d={poly(points)} />
                ))}
                <path d={ELO_FOOT} />
                <path d={ELO_CUP} />
            </g>
        ))}
        <path d="M91 152L120 132L149 152M98 182L120 166L142 182" fill="none" stroke="#ff6a1a" strokeWidth="11" strokeLinejoin="miter" />
        <path d="M120 249L132 259.5L120 270L108 259.5Z" fill="#ff6a1a" />
        <path d="M55 320H185L192 332H48Z" fill="#ff6a1a" />
    </>
);

const COMPASS_SIDE = [[-1, 146], [36, 127], [52, 98], [56, 146], [52, 194], [36, 165]];
const COMPASS_STAR = starPoints(120, 146, 56, 17, 4);

export const CompassMini = () => (
    <>
        <g fill={GOLD} stroke={INK} strokeWidth="7" strokeLinejoin="round">
            {[false, true].map((mirrored) => (
                <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined}>
                    <path d="M114 254L70 240L44 204L56 186L120 222Z" fill={GOLD_DARK} />
                    <path d="M43 68L92 84L58 118Z" fill="#dfeef2" />
                    <path d={poly(COMPASS_SIDE)} />
                </g>
            ))}
            <path d="M94 218H146L138 246L150 256L138 268L180 294L190 331H50L60 294L102 268L90 256L102 246Z" />
            <path d="M78 62L64 20L94 46L120 2L146 46L176 20L162 62V80H78Z" />
            <circle cx="120" cy="146" r="74" />
        </g>
        <circle cx="120" cy="146" r="59" fill="#14768f" stroke={INK} strokeWidth="4" />
        <path d={poly(COMPASS_STAR)} fill="#fff3cf" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M120 24L129 42L120 60L111 42Z M57 304H183L187 320H53Z M104 250H136L143 256L136 262H104L97 256Z" fill="#14768f" />
    </>
);

const LEAF = "M0 6C-7 -7 -24 -12 -24 -28C-24 -42 -9 -46 0 -35C9 -46 24 -42 24 -28C24 -12 7 -7 0 6Z";
const WHEEL_SPOKES = Array.from({ length: 4 }, (_, i) => {
    const [x1, y1] = polar(120, 162, 27, i * 45);
    const [x2, y2] = polar(120, 162, 27, i * 45 + 180);
    return `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
}).join("");

export const FortuneMini = () => (
    <>
        <g fill="none" strokeLinecap="round">
            {[false, true].map((mirrored) => (
                <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined}>
                    <path d="M66 136C44 110 18 112 16 140C14 168 42 190 88 200" stroke={INK} strokeWidth="23" />
                    <path d="M66 136C44 110 18 112 16 140C14 168 42 190 88 200" stroke={GOLD} strokeWidth="12" />
                </g>
            ))}
        </g>
        <g fill={GOLD} stroke={INK} strokeWidth="7" strokeLinejoin="round">
            <path d="M114 60H126V92H114Z" />
            <path d="M106 226H134L142 244L134 260C138 276 150 284 172 290L186 324H54L68 290C90 284 102 276 106 260L98 244Z" />
            <path d="M57 124H183C188 172 170 206 134 228H106C70 206 52 172 57 124Z" />
            <path d="M54 126V114H60C64 96 92 88 120 88C148 88 176 96 180 114H186V126Z" />
            {[45, 135, 225, 315].map((angle) => (
                <path key={angle} d={LEAF} transform={`translate(120 46) rotate(${angle})`} fill="#1fae67" />
            ))}
        </g>
        <circle cx="120" cy="46" r="8" fill={GOLD} />
        <circle cx="120" cy="162" r="34" fill="#0d5c3a" stroke={INK} strokeWidth="3" />
        <circle cx="120" cy="162" r="27" fill="#fff6d8" />
        <path d={WHEEL_SPOKES} stroke="#1fae67" strokeWidth="8" />
        <circle cx="120" cy="162" r="9" fill={GOLD_DARK} />
        <path d="M64 300H176L180 314H60Z M102 238H138V250H102Z" fill="#0d7a4a" />
    </>
);

const ISLAND_BIG = "M104 244C62 232 46 200 54 160C60 130 70 104 60 80C54 62 36 56 20 67C6 77 3 94 8 112C15 96 25 92 33 99C45 110 38 130 30 152C18 186 34 226 80 246Z";
const ISLAND_SMALL = "M100 248C62 246 40 228 36 200C34 183 36 170 26 161C16 153 2 158 -3 170C-6 179 -6 188 -3 197C3 187 10 186 15 191C22 199 16 209 20 220C28 240 60 256 100 256Z";

export const IslandMini = () => (
    <>
        <g stroke={INK} strokeWidth="7" strokeLinejoin="round">
            <path d="M104 248H136V274C142 288 160 294 176 298L188 333H52L64 298C80 294 98 288 104 274Z" fill={GOLD} />
            {[false, true].map((mirrored) => (
                <g key={String(mirrored)} transform={mirrored ? MIRROR : undefined}>
                    <path d={ISLAND_BIG} fill="#35cbd2" />
                    <path d="M60 80C54 62 36 56 20 67C6 77 3 94 8 112C15 96 25 92 33 99C40 92 50 88 60 80Z" fill="#f4fffd" />
                    <path d={ISLAND_SMALL} fill={GOLD} />
                </g>
            ))}
            <path d="M120 0C146 26 165 74 165 122C165 166 154 200 144 222V236H96V222C86 200 75 166 75 122C75 74 94 26 120 0Z" fill={GOLD} />
        </g>
        <path d="M120 18C139 40 153 78 153 122V148H87V122C87 78 101 40 120 18Z" fill="#f0584f" />
        <circle cx="120" cy="112" r="28" fill="#ffe07a" />
        <path d="M117 156C120 128 119 110 121 94M121 94C112 82 100 82 92 90M121 94C130 82 142 82 150 90M121 94C118 78 108 70 98 70M121 94C124 78 134 70 144 70" fill="none" stroke="#5a2410" strokeWidth="7" strokeLinecap="round" />
        <path d="M98 160C102 142 110 136 120 136C130 136 138 142 142 160Z" fill="#8a4a1c" />
        <path d="M87 144C98 136 109 152 120 144C131 136 142 152 153 144C153 172 146 192 138 212H102C94 192 87 172 87 144Z" fill="#1ba6b4" />
        <circle cx="120" cy="260" r="13" fill="#f8effa" stroke={INK} strokeWidth="4" />
        <path d="M62 308H178L182 322H58Z" fill="#0b5a75" />
    </>
);
