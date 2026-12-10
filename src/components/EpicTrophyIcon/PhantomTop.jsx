import { band, lathe, poly } from "./trophyShapes.js";
import { cutGem, diamond, step } from "./trophySolids.js";
import { Edge, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Gem } from "./TrophySolids.jsx";

const SKY = ["#ff3b3b", "#ff8a1f", "#ffe11f", "#25b84a", "#2f5bff", "#5a1fa8", "#a35cf0"];

const LINE = "#1c1f33";

const VEIL =
    "M120 6C150 10 176 34 186 70C194 98 196 128 204 152C208 166 214 176 220 186C206 184 198 178 192 172C190 186 184 196 176 204C172 194 166 188 158 184C154 194 146 202 136 206C132 198 126 194 120 192C114 194 108 198 104 206C94 202 86 194 82 184C74 188 68 194 64 204C56 196 50 186 48 172C42 178 34 184 20 186C26 176 32 166 36 152C44 128 46 98 54 70C64 34 90 10 120 6Z";

const HOOD = "M120 22C146 26 166 48 172 82C176 104 174 128 168 146C156 134 140 128 120 128C100 128 84 134 72 146C66 128 64 104 68 82C74 48 94 26 120 22Z";

const MASK = "M120 46C144 46 160 66 160 96C160 128 144 152 120 160C96 152 80 128 80 96C80 66 96 46 120 46Z";

const EYE_L = "M92 92C98 84 110 84 114 94C108 102 98 102 92 92Z";
const EYE_R = "M148 92C142 84 130 84 126 94C132 102 142 102 148 92Z";

const CRACK = "M126 47L122 62L128 70L119 84L124 96L117 112L121 124";

const KNOT = cutGem(diamond(120, 206, 13, 15), 0.42);

const STEM = lathe([10, 176], [[9, 186]], [[6, 196]], [[6, 214]], [[9, 224], [14, 232], [16, 238]]);

export const PhantomTop = ({ p }) => (
    <>
        <path d={VEIL} fill={p.veil} fillOpacity="0.92" stroke={LINE} strokeOpacity="0.55" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M120 6C150 10 176 34 186 70C194 98 196 128 204 152C208 166 214 176 220 186C206 184 198 178 192 172C190 186 184 196 176 204C172 194 166 188 158 184C154 194 146 202 136 206C132 198 126 194 120 192Z" fill="#0b0d1c" fillOpacity="0.22" />
        <Edge d="M58 72C66 40 88 18 114 12M44 150C50 130 52 104 58 80" color="#ffffff" width={1.4} opacity={0.55} />
        <Edge d="M88 176C96 160 100 146 102 132M152 176C144 160 140 146 138 132M120 190V164" color="#e4e8ff" width={1} opacity={0.4} />

        <path d={HOOD} fill={p.hood} stroke={LINE} strokeOpacity="0.7" strokeWidth="1.1" />
        <Shadow d="M120 22C146 26 166 48 172 82C176 104 174 128 168 146C156 134 140 128 120 128Z" opacity={0.18} />

        <path d={MASK} fill={p.porcelain} stroke={LINE} strokeWidth="1.3" />
        <Shadow d="M120 46C144 46 160 66 160 96C160 128 144 152 120 160Z" opacity={0.12} />
        <Glint d="M92 70C98 58 108 52 116 51C106 58 99 68 96 80Z" opacity={0.75} />
        <path d={EYE_L} fill="#0a0b16" stroke={LINE} strokeWidth="0.9" />
        <path d={EYE_R} fill="#0a0b16" stroke={LINE} strokeWidth="0.9" />
        <circle cx="104" cy="93" r="2.6" fill={p.wisp} />
        <circle cx="136" cy="93" r="2.6" fill={p.wisp} />
        <path d="M108 128C114 132 126 132 132 128" fill="none" stroke={LINE} strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
        <path d={CRACK} fill="none" stroke="#1a1c2e" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d={CRACK} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.6" strokeLinejoin="round" transform="translate(1.2 0.4)" />

        <Metal d={band(166, 30, 9, 2.5)} fill={p.silver} line={LINE} />
        <Edge d="M94 168H146" color="#ffffff" width={0.9} opacity={0.7} />

        <Metal d={STEM} fill={p.silver} line={LINE} width={1.1} />
        <Edge d="M115 180V232" color="#ffffff" width={1} opacity={0.6} />
        <Gem shape={KNOT} fill={p.void} line="#05060d" width={1} table={0.3} />

        <Metal d={step(240, 12, 56, 62)} fill={p.obsidian} line={LINE} width={1.1} />
        <Metal d={step(252, 14, 68, 74)} fill={p.obsidian} line={LINE} width={1.1} />
        {SKY.map((color, i) => (
            <path key={color} d={poly([[78 + i * 12, 257], [88 + i * 12, 257], [88 + i * 12, 261], [78 + i * 12, 261]])} fill={color} fillOpacity="0.8" />
        ))}
        <Metal d={step(266, 16, 82, 90)} fill={p.obsidianDeep} line={LINE} width={1.2} />
        <Edge d="M65 241H175M53 253H187M39 267H201" color="#c9d2f0" width={1.2} opacity={0.85} />
        <Shadow d="M28 282H212V286H28Z" opacity={0.25} />
    </>
);
