import { useId } from "react";
import EwcTrophyIcon from "../EwcTrophyIcon/EwcTrophyIcon.jsx";
import OriginalTrophyIcon from "./OriginalTrophyIcon.jsx";
import EpicTrophyIcon from "./EpicTrophyIcon.jsx";
import OfficialHostTrophyIcon from "../OfficialHostTrophyIcon/OfficialHostTrophyIcon.jsx";
import { MEDAL_LOOKS, MEDAL_METALS } from "./medalLooks.js";
import { MEDAL_SHAPES } from "./medalShapes.js";
import { EPIC_LOOKS } from "./epicLooks.js";
import { EPIC_HOSTS } from "./hostLooks.js";

const PLATE = { x: 3, y: 35, k: 0.58 };
const LUMA = "0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0.3 0.59 0.11 0 0 0 0 0 1 0";

const channelsOf = (colors) => {
    const values = colors.map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));
    return [0, 1, 2].map((channel) => values.map((value) => value[channel].toFixed(3)).join(" "));
};

const ratioOf = (variant, look) => {
    if (look.ratio) return look.ratio;
    const bounds = variant.startsWith("official-") ? EPIC_HOSTS[variant.slice(9)]?.bounds : EPIC_LOOKS[variant]?.bounds;
    return bounds ? bounds.w / bounds.h : 0.7;
};

const scaled = (size, k) => (typeof size === "number" ? size * k : `calc(${size} * ${k})`);

const inset = ([cx, cy], k) => `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`;

const PendantArt = ({ variant, size }) =>
    variant === "ewc" ? (
        <EwcTrophyIcon size={size} />
    ) : variant === "original" ? (
        <OriginalTrophyIcon size={size} gold />
    ) : variant.startsWith("official-") ? (
        <OfficialHostTrophyIcon host={variant.slice(9)} size={size} />
    ) : (
        <EpicTrophyIcon variant={variant} size={size} />
    );

const TrophyMedal = ({ variant, place = 2, size = "1em", title, style }) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const id = (name) => `tm-${name}-${uid}`;
    const url = (name) => `url(#${id(name)})`;
    const look = MEDAL_LOOKS[variant];
    const shape = MEDAL_SHAPES[look.shape] ?? MEDAL_SHAPES.circle;
    const metal = MEDAL_METALS[place] ?? MEDAL_METALS[2];
    const [deep, low, mid, high, shine] = metal;
    const [r1, r2, stripe] = look.ribbon;
    const [tableR, tableG, tableB] = channelsOf([low, mid, high, shine, shine]);
    const crop = look.crop ?? 1;
    const [ex, ey, ew, eh] = shape.emblem;
    const boxW = ew * PLATE.k;
    const boxH = eh * PLATE.k;
    const shown = Math.min(boxH, (boxW * crop) / ratioOf(variant, look));
    const centerX = PLATE.x + ex * PLATE.k;
    const top = PLATE.y + ey * PLATE.k - shown / 2;
    const plate = `translate(${PLATE.x} ${PLATE.y}) scale(${PLATE.k})`;

    return (
        <span
            role={title ? "img" : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            title={title}
            style={{ position: "relative", display: "inline-block", verticalAlign: "middle", height: size, width: scaled(size, 64 / 96), flexShrink: 0, transition: "none", filter: "drop-shadow(0 0 0.6px rgba(0, 0, 0, 0.75)) drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.4))", ...style }}
        >
            <svg viewBox="0 0 64 96" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
                <defs>
                    <linearGradient id={id("ribbon")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={r1} />
                        <stop offset="1" stopColor={r2} />
                    </linearGradient>
                    <linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={shine} />
                        <stop offset="0.35" stopColor={high} />
                        <stop offset="0.7" stopColor={mid} />
                        <stop offset="1" stopColor={low} />
                    </linearGradient>
                    <linearGradient id={id("bevel")} x1="1" y1="1" x2="0" y2="0">
                        <stop offset="0" stopColor={high} />
                        <stop offset="0.5" stopColor={mid} />
                        <stop offset="1" stopColor={low} />
                    </linearGradient>
                    <radialGradient id={id("field")} cx="0.4" cy="0.35" r="0.8">
                        <stop offset="0" stopColor={mid} />
                        <stop offset="1" stopColor={low} />
                    </radialGradient>
                    <linearGradient id={id("enamel")} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={stripe} />
                        <stop offset="0.35" stopColor={r1} />
                        <stop offset="1" stopColor={r2} />
                    </linearGradient>
                    <linearGradient id={id("shine")} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                        <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>
                    <filter id={id("relief")} x="-8%" y="-8%" width="116%" height="116%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
                        <feColorMatrix in="SourceGraphic" type="matrix" values={LUMA} result="luma" />
                        <feComponentTransfer in="luma" result="metal">
                            <feFuncR type="table" tableValues={tableR} />
                            <feFuncG type="table" tableValues={tableG} />
                            <feFuncB type="table" tableValues={tableB} />
                        </feComponentTransfer>
                        <feOffset in="SourceAlpha" dx="0.018" dy="0.016" result="drop" />
                        <feFlood floodColor={deep} floodOpacity="0.9" />
                        <feComposite in2="drop" operator="in" result="shadow" />
                        <feOffset in="SourceAlpha" dx="-0.012" dy="-0.012" result="lift" />
                        <feFlood floodColor="#ffffff" floodOpacity="0.85" />
                        <feComposite in2="lift" operator="in" result="light" />
                        <feMerge>
                            <feMergeNode in="shadow" />
                            <feMergeNode in="light" />
                            <feMergeNode in="metal" />
                        </feMerge>
                    </filter>
                </defs>
                <path d="M14 0 H30 L38 30 H22 Z" fill={url("ribbon")} />
                <path d="M50 0 H34 L26 30 H42 Z" fill={url("ribbon")} />
                <path d="M20.5 0 H23.5 L31 27 L28 27 Z" fill={stripe} fillOpacity="0.8" />
                <path d="M43.5 0 H40.5 L33 27 L36 27 Z" fill={stripe} fillOpacity="0.65" />
                <path d="M42 0 H50 L42 30 H38 Z" fill="#000" fillOpacity="0.14" />
                <rect x="24" y="25" width="16" height="6" rx="2" fill={url("rim")} stroke={deep} strokeOpacity="0.6" strokeWidth="0.6" />
                <circle cx="32" cy="33.6" r="2.4" fill="none" stroke={url("bevel")} strokeWidth="1.5" />
                <circle cx="32" cy="33.6" r="2.4" fill="none" stroke={deep} strokeOpacity="0.45" strokeWidth="0.4" />
                <g transform={plate}>
                    <path d={shape.d} fill={url("rim")} stroke={deep} strokeOpacity="0.75" strokeWidth="1.6" strokeLinejoin="round" />
                    <path d={shape.d} transform={inset(shape.center, 0.9)} fill={url("bevel")} />
                    <path d={shape.d} transform={inset(shape.center, 0.86)} fill={url("enamel")} stroke={deep} strokeOpacity="0.5" strokeWidth="1.2" strokeLinejoin="round" />
                    <path d={shape.d} transform={inset(shape.center, 0.75)} fill={url("field")} stroke={deep} strokeOpacity="0.45" strokeWidth="1.4" strokeLinejoin="round" />
                    <path d={shape.d} transform={inset(shape.center, 0.71)} fill="none" stroke={shine} strokeOpacity="0.5" strokeWidth="0.9" strokeDasharray="0.6 3.2" strokeLinecap="round" />
                </g>
            </svg>
            <span style={{ position: "absolute", left: `${(centerX / 64) * 100}%`, top: `${(top / 96) * 100}%`, height: scaled(size, shown / 96), transform: "translateX(-50%)", display: "flex", justifyContent: "center", overflow: "hidden", filter: url("relief") }}>
                <span style={{ display: "flex", flexShrink: 0 }}>
                    <PendantArt variant={variant} size={scaled(size, shown / 96 / crop)} />
                </span>
            </span>
            <svg viewBox="0 0 64 96" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
                <path d={shape.d} transform={plate} fill={url("shine")} />
            </svg>
        </span>
    );
};

export default TrophyMedal;
