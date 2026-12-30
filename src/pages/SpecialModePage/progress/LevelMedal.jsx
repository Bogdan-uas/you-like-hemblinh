import { useId, useMemo } from "react";
import lv from "./LevelUp.module.css";
import { EmblemDecor } from "./Showcase.jsx";
import { HolidayHat } from "./HolidayHat.jsx";
import { PantheonCrown } from "./Cosmetics.jsx";
import { annivTint, emblemTint } from "./cosmeticLooks.js";
import { CHEST_KEY } from "./skillTreeData.js";
import { LIGHT, at, bevel, path, shadeOf } from "./medalShapes.jsx";
import { mix } from "./shows/paint.js";

const TICKS = 44;

function StarPlate({ metal, spread }) {
    const points = 16;
    return (
        <svg viewBox="-200 -200 400 400" className={`${lv.layer} ${lv.star_plate}`} style={{ scale: spread }} aria-hidden="true">
            {Array.from({ length: points }, (_, i) => {
                const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
                const far = i % 4 === 0 ? 182 : i % 2 === 0 ? 166 : 152;
                const half = Math.PI / points;
                const facing = Math.cos(angle - Math.PI / 2 - LIGHT);
                return (
                    <g key={i}>
                        <path d={path([at(angle, far), at(angle - half, 128), [0, 0]])} fill={shadeOf(metal, 0.5 + facing * 0.38)} />
                        <path d={path([at(angle, far), at(angle + half, 128), [0, 0]])} fill={shadeOf(metal, 0.36 - facing * 0.34)} />
                    </g>
                );
            })}
        </svg>
    );
}

function Laurel({ metal, side, spread }) {
    const count = 9;
    const stem = `M${at(1.46, 150).join(" ")} A150 150 0 0 0 ${at(-0.92, 150).join(" ")}`;
    return (
        <svg viewBox="-200 -200 400 400" className={`${lv.layer} ${side < 0 ? lv.laurel_left : lv.laurel_right}`} style={{ scale: spread }} aria-hidden="true">
            <g transform={side < 0 ? "scale(-1 1)" : undefined}>
                <path d={stem} fill="none" stroke={metal.dark} strokeWidth="6" strokeLinecap="round" />
                <path d={stem} fill="none" stroke={metal.mid} strokeWidth="3" strokeLinecap="round" />
                {Array.from({ length: count }, (_, i) => {
                    const angle = 1.36 - (i / (count - 1)) * 2.24;
                    const size = 0.86 + Math.sin(((i + 1) / (count + 1)) * Math.PI) * 0.3;
                    const [x, y] = at(angle, 151);
                    const deg = (angle * 180) / Math.PI;
                    return [14, 52].map((turn, k) => (
                        <g key={`${i}${k}`} transform={`translate(${x} ${y}) rotate(${deg + turn}) scale(${size * (k ? 0.92 : 1.06)})`}>
                            <path d="M0 0 C 11 -12, 11 -32, 0 -48 C -11 -32, -11 -12, 0 0 Z" fill={metal.dark} stroke={metal.dark} strokeWidth="2.4" strokeLinejoin="round" />
                            <path d="M0 0 C 11 -12, 11 -32, 0 -48 Z" fill={shadeOf(metal, k ? 0.6 : 0.4)} />
                            <path d="M0 0 C -11 -12, -11 -32, 0 -48 Z" fill={shadeOf(metal, k ? 0.95 : 0.76)} />
                        </g>
                    ));
                })}
            </g>
        </svg>
    );
}

function Wing({ metal, side, feathers, spread }) {
    return (
        <svg viewBox="-300 -200 600 400" className={`${lv.wing} ${side < 0 ? lv.wing_left : lv.wing_right}`} style={{ scale: spread }} aria-hidden="true">
            <g transform={side < 0 ? "scale(-1 1)" : undefined}>
                {[0, 1].map((row) =>
                    Array.from({ length: feathers + (row ? -1 : 1) }, (_, i) => {
                        const part = i / feathers;
                        const angle = -56 + part * 74 + row * 7;
                        const length = (row ? 108 : 184) * (1 - part * 0.42);
                        const wide = row ? 15 : 17;
                        return (
                            <g key={`${row}${i}`} transform={`translate(${100 + part * 4} ${-24 + part * 52}) rotate(${angle})`}>
                                <path d={`M0 0 C ${length * 0.25} ${-wide * 1.25}, ${length * 0.75} ${-wide}, ${length} ${-wide * 0.15} L 0 0 Z`} fill={shadeOf(metal, row ? 0.98 : 0.84 - part * 0.16)} />
                                <path d={`M0 0 C ${length * 0.3} ${wide * 0.95}, ${length * 0.8} ${wide * 0.8}, ${length} ${-wide * 0.15} L 0 0 Z`} fill={shadeOf(metal, row ? 0.6 : 0.36 - part * 0.1)} />
                                <path d={`M0 0 L${length * 0.94} ${-wide * 0.13}`} stroke={metal.dark} strokeOpacity="0.5" strokeWidth="1.4" />
                            </g>
                        );
                    }),
                )}
            </g>
        </svg>
    );
}

function Crown({ metal, gem, big, place }) {
    return (
        <svg viewBox="-60 -50 120 80" className={`${lv.crown} ${big ? lv.crown_big : ""}`} data-place={place} aria-hidden="true">
            {big ? (
                <>
                    <path d="M-44 16 L-52 -22 L-26 -4 L-14 -34 L0 -8 L14 -34 L26 -4 L52 -22 L44 16 Z" fill={metal.mid} stroke={metal.dark} strokeWidth="2.4" strokeLinejoin="round" />
                    <path d="M-44 16 L-52 -22 L-26 -4 L-20 16 Z M-14 -34 L0 -8 L0 16 L-20 16 Z M14 -34 L26 -4 L20 16 L4 16 Z" fill={metal.light} fillOpacity="0.62" />
                    {[[-52, -24], [-14, -37], [14, -37], [52, -24]].map(([x, y]) => (
                        <circle key={x} cx={x} cy={y} r="5" fill={metal.light} stroke={metal.dark} strokeWidth="1.8" />
                    ))}
                    <path d="M-46 14 H46 L43 25 H-43 Z" fill={metal.light} stroke={metal.dark} strokeWidth="2.2" strokeLinejoin="round" />
                </>
            ) : null}
            <g transform={`translate(0 ${big ? 10 : 0}) scale(${big ? 0.82 : 1})`}>
                <path d="M0 -21 L17 -9 L17 9 L0 21 L-17 9 L-17 -9 Z" fill={metal.dark} />
                <path d="M0 -17 L13.6 -7 L0 -1 Z" fill={mix(gem, "#ffffff", 0.35)} />
                <path d="M0 -17 L-13.6 -7 L0 -1 Z" fill={mix(gem, "#ffffff", 0.75)} />
                <path d="M-13.6 -7 L-13.6 7 L0 -1 Z" fill={mix(gem, "#ffffff", 0.3)} />
                <path d="M13.6 -7 L13.6 7 L0 -1 Z" fill={mix(gem, "#000000", 0.18)} />
                <path d="M-13.6 7 L0 17 L0 -1 Z" fill={gem} />
                <path d="M13.6 7 L0 17 L0 -1 Z" fill={mix(gem, "#000000", 0.38)} />
            </g>
        </svg>
    );
}

function Halo({ metal }) {
    return (
        <svg viewBox="-240 -240 480 480" className={lv.halo} aria-hidden="true">
            <circle r="214" fill="none" stroke={metal.light} strokeOpacity="0.55" strokeWidth="1.6" />
            <circle r="226" fill="none" stroke={metal.glow} strokeOpacity="0.5" strokeWidth="4" strokeDasharray="2 14.35" strokeLinecap="round" />
            {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d="M0 -230 L6.5 -214 L0 -198 L-6.5 -214 Z" fill={i % 2 ? metal.mid : metal.light} transform={`rotate(${i * 45})`} />
            ))}
        </svg>
    );
}

export const MEDAL_TICKS = TICKS;

const deepen = (hex, part) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const warm = r >= g && g > b ? 1 - 0.34 * ((g - b) / r) : 1;
    return `#${[r, g * warm, b].map((v) => Math.round(v ** 1.35 * part * 255).toString(16).padStart(2, "0")).join("")}`;
};

const deeper = (tint) => (tint ? { ...tint, "--em-a": deepen(tint["--em-a"], 0.86), "--em-b": deepen(tint["--em-b"], 0.66) } : undefined);

const SPREAD = { constellation: 1.22, gear: 1.2, sunburst: 1.2, shield: 1.08 };

const crownPlace = (emblem, hat, pantheon) => {
    if (emblem === CHEST_KEY) return "behind";
    if (pantheon) return undefined;
    if (emblem === "crown") return "inside";
    return hat ? "aside" : undefined;
};

export function MedalArt({ fx, metal, rank, emblem: wornEmblem, hat = false, pantheon = false, tickOf, children }) {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const ring = useMemo(
        () => (
            <svg viewBox="-150 -150 300 300" className={lv.layer} aria-hidden="true">
                <defs>
                    <radialGradient id={`p${id}`} cx="0.5" cy="0.32" r="0.78">
                        <stop offset="0" stopColor={metal.bright ? "#ffffff" : mix(metal.glow, "#14152a", 0.62)} />
                        <stop offset="0.55" stopColor={metal.bright ? mix(metal.glow, "#ffffff", 0.9) : mix(metal.glow, "#0b0c1a", 0.86)} />
                        <stop offset="1" stopColor={metal.bright ? mix(metal.glow, "#ffffff", 0.66) : "#05060d"} />
                    </radialGradient>
                    <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
                        <stop offset="1" stopColor="#ffffff" stopOpacity="0.02" />
                    </linearGradient>
                </defs>
                <circle r="139" fill={metal.dark} />
                {bevel(metal, 137, 127, 1)}
                {bevel(metal, 127, 116, 1, 0.2)}
                {bevel(metal, 116, 106, -1)}
                <circle r="127" fill="none" stroke={metal.light} strokeOpacity="0.75" strokeWidth="1" />
                <circle r="116" fill="none" stroke={metal.dark} strokeOpacity="0.55" strokeWidth="1" />
                {Array.from({ length: 12 }, (_, i) => {
                    const [x, y] = at((i / 12) * Math.PI * 2 + Math.PI / 12, 121.5);
                    return (
                        <g key={i} transform={`translate(${x} ${y})`}>
                            <circle r="3.6" fill={metal.dark} />
                            <circle r="2.7" fill={metal.mid} />
                            <circle cx="-0.7" cy="-0.9" r="1.2" fill={metal.light} />
                        </g>
                    );
                })}
                <circle r="105.5" fill={`url(#p${id})`} stroke={metal.bright ? metal.dark : mix(metal.dark, "#000000", 0.4)} strokeWidth="2.5" />
                <circle r="84" fill="none" stroke={metal.glow} strokeOpacity="0.26" strokeWidth="1.2" />
                <path d="M-79 -39 A88 88 0 0 1 79 -39 C 44 -21, -44 -21, -79 -39 Z" fill={`url(#g${id})`} />
            </svg>
        ),
        [metal, id],
    );
    const emblem = pantheon && wornEmblem === "crown" ? null : wornEmblem;
    const place = crownPlace(emblem, hat, pantheon);
    const spread = SPREAD[emblem];
    const levelCrown = rank >= 2 && !pantheon ? <Crown metal={metal} gem={fx.spark?.startsWith("#") && fx.spark.length === 7 ? mix(fx.spark, metal.glow, 0.5) : metal.glow} big={rank >= 5} place={place} /> : null;
    const crown = pantheon ? (
        <span className={`${lv.crown} ${lv.crown_big}`} data-place={place}>
            <PantheonCrown className={lv.pantheon} />
        </span>
    ) : (
        levelCrown
    );
    return (
        <>
            {rank >= 5 ? <Halo metal={metal} /> : null}
            {rank >= 3 ? [-1, 1].map((side) => <Wing key={side} metal={metal} side={side} feathers={rank >= 5 ? 7 : 5} spread={spread} />) : null}
            {rank === 1 || rank === 2 ? [-1, 1].map((side) => <Laurel key={side} metal={metal} side={side} spread={spread} />) : <StarPlate metal={metal} spread={spread} />}
            {place === "behind" ? crown : null}
            {emblem ? (
                <span className={lv.emblem}>
                    <EmblemDecor kind={emblem} tint={deeper(emblemTint(fx))} />
                </span>
            ) : null}
            {ring}
            <span className={lv.ticks} style={metal.bright ? { "--tick-a": metal.tick, "--tick-b": metal.dark, "--tick-glow": "transparent" } : undefined} aria-hidden="true">
                {Array.from({ length: TICKS }, (_, i) => (
                    <span key={i} style={{ transform: `rotate(${(i / TICKS) * 360}deg)` }}>
                        <i {...tickOf(i)} />
                    </span>
                ))}
            </span>
            {place === "behind" ? null : crown}
            <span className={lv.face}>
                {children}
                <span className={lv.sheen} style={metal.bright ? { "--sheen": 0.85 } : undefined} aria-hidden="true" />
            </span>
            {hat ? (
                <span className={lv.hat}>
                    <HolidayHat place="emblem" look={pantheon && emblem !== CHEST_KEY ? "crown" : emblem} tint={annivTint(fx)} />
                </span>
            ) : null}
        </>
    );
}

const lightUp = (i) => ({ style: { animationDelay: `${(0.16 + (i / TICKS) * 0.86).toFixed(3)}s` } });

export function LevelMedal({ medalRef, fx, metal, rank, emblem, hat, pantheon, impact, children }) {
    return (
        <div ref={medalRef} className={lv.medal}>
            {Array.from({ length: rank >= 3 ? 3 : 2 }, (_, i) => (
                <span key={i} className={lv.wave} style={{ animationDelay: `${impact + i * 0.17}s` }} aria-hidden="true" />
            ))}
            <div className={lv.medal_in}>
                <div className={lv.medal_hit}>
                    <MedalArt fx={fx} metal={metal} rank={rank} emblem={emblem} hat={hat} pantheon={pantheon} tickOf={lightUp}>
                        {children}
                    </MedalArt>
                </div>
            </div>
        </div>
    );
}
