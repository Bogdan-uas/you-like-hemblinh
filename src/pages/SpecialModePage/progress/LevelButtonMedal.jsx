import { useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import lb from "./LevelButton.module.css";
import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import { at, bevel, path, shadeOf } from "./medalShapes.jsx";
import { levelInfo } from "./progressConfig.js";
import { levelLook, medalMetal } from "./levelLooks.js";
import { levelFx, useLevelOf, useLevelUpPulse } from "./progressUi.js";
import { mix } from "./shows/paint.js";

const CHARGE_MS = 260;
const FLOW_MS = 1000;
const SPARKS = 10;
const LEAVES = [0.62, 0.32, 0.02, -0.28, -0.58];
const FEATHERS = [-34, -8, 18];

const clamp01 = (p) => Math.max(0, Math.min(1, p || 0));

const FILLS = {
    gold: ["linear-gradient(180deg, #fff3a6, #ffd21f 45%, #ffab00)", "#ffc61a"],
    ice: ["linear-gradient(180deg, #ffffff, #7deaff 45%, #22b8f0)", "#5fe0ff"],
};

const DEEP_FILLS = {
    gold: ["linear-gradient(180deg, #ffc61a, #ffa200 50%, #f58300)", "#ff9d00"],
    ice: ["linear-gradient(180deg, #45cdfb, #0ea5ea 50%, #0a80d0)", "#1aa9ee"],
};

const isGolden = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return r > 150 && g > r * 0.55 && b < g * 0.72;
};

const spikes = (metal) =>
    [0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2 - Math.PI / 2;
        return (
            <g key={`s${i}`}>
                <path d={path([at(angle, 24.8), at(angle - 0.27, 20.4), at(angle, 20)])} fill={shadeOf(metal, 0.86)} />
                <path d={path([at(angle, 24.8), at(angle + 0.27, 20.4), at(angle, 20)])} fill={shadeOf(metal, 0.3)} />
            </g>
        );
    });

const laurels = (metal, out) =>
    [-1, 1].map((side) => (
        <g key={`l${side}`} transform={side < 0 ? "scale(-1 1)" : undefined}>
            {LEAVES.map((angle, i) => {
                const [x, y] = at(angle, 21.6 + out);
                return (
                    <g key={angle} transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI + 32}) scale(${1 - Math.abs(i - 2) * 0.08})`}>
                        <path d="M0 1 C2.9 -1.4, 2.8 -5.6, 0 -8.6 C-2.8 -5.6, -2.9 -1.4, 0 1 Z" fill={metal.mid} stroke={metal.dark} strokeWidth="0.9" strokeLinejoin="round" />
                        <path d="M0 0.4 C-2.2 -1.6, -2.1 -5.2, 0 -7.8 Z" fill={metal.light} />
                    </g>
                );
            })}
        </g>
    ));

const wings = (metal, out) =>
    [-1, 1].map((side) => (
        <g key={`w${side}`} transform={side < 0 ? "scale(-1 1)" : undefined}>
            {FEATHERS.map((turn, i) => (
                <g key={turn} transform={`translate(${19 + out} ${-3 + i * 4.4}) rotate(${turn})`}>
                    <path d={`M0 2.4 C4 3, 8 2, ${11.4 - i * 1.3} -0.6 C8 -2.8, 3 -2.6, 0 -2 Z`} fill={metal.mid} stroke={metal.dark} strokeWidth="0.8" strokeLinejoin="round" />
                    <path d={`M0 -1.4 C3 -2, 7 -2.2, ${10.4 - i * 1.3} -0.6 L0 0.4 Z`} fill={metal.light} />
                </g>
            ))}
        </g>
    ));

const crown = (metal) => (
    <g transform="translate(0 -16.6) scale(0.94)">
        <path d="M-8 2.6 L-9.4 -5 L-4.4 -1.8 L0 -7.4 L4.4 -1.8 L9.4 -5 L8 2.6 Z" fill={metal.mid} stroke={metal.dark} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-7 1.8 L-8.2 -3.4 L-4.2 -0.8 L0 -5.6 L0 1.8 Z" fill={metal.light} fillOpacity="0.8" />
        <circle cy="-0.2" r="1.7" fill={metal.glow} stroke={metal.dark} strokeWidth="0.7" />
    </g>
);

const gem = (metal) => (
    <g transform="translate(0 -20.6)">
        <path d="M0 -4.4 L3.7 -2.1 V2.1 L0 4.4 L-3.7 2.1 V-2.1 Z" fill={metal.dark} />
        <path d="M0 -3.4 L2.8 -1.6 L0 0 L-2.8 -1.6 Z" fill="#ffffff" />
        <path d="M-2.8 -1.6 L0 0 V3.4 L-2.8 1.6 Z" fill={metal.light} />
        <path d="M2.8 -1.6 L0 0 V3.4 L2.8 1.6 Z" fill={metal.mid} />
    </g>
);

function Words({ quiet }) {
    const [silent] = useState(quiet);
    return silent ? null : <span className={`${css.lvup_text} ${css.lvup_text_ring}`}>LEVEL UP!</span>;
}

export function LevelButtonMedal({ xpMV, theme, frame = null, pantheon = false, quiet = false, light = false, children }) {
    const level = useLevelOf(xpMV);
    const pulse = useLevelUpPulse(level);
    const fx = useMemo(() => levelFx(level), [level]);
    const metal = useMemo(() => medalMetal(fx, levelLook(theme, fx).metal, light), [fx, theme, light]);
    const medalRef = useRef(null);
    const lastRef = useRef(xpMV.get());
    const timerRef = useRef(null);
    const flowRef = useRef(null);
    const angle = useTransform(xpMV, (x) => clamp01(levelInfo(x).progress) * 360);
    const right = useTransform(angle, (a) => Math.min(a, 180));
    const left = useTransform(angle, (a) => Math.max(0, a - 180));
    const rightShown = useTransform(angle, (a) => (a >= 179.5 ? 0 : 1));
    const leftShown = useTransform(angle, (a) => (a >= 359.5 ? 0 : 1));

    useMotionValueEvent(xpMV, "change", (x) => {
        const grew = x > lastRef.current;
        lastRef.current = x;
        const medal = medalRef.current;
        if (!grew || !medal) return;
        if (medal.dataset.charging === undefined) medal.dataset.charging = "";
        if (medal.dataset.flowing === undefined) medal.dataset.flowing = "";
        clearTimeout(timerRef.current);
        clearTimeout(flowRef.current);
        timerRef.current = setTimeout(() => delete medal.dataset.charging, CHARGE_MS);
        flowRef.current = setTimeout(() => delete medal.dataset.flowing, CHARGE_MS + FLOW_MS);
    });
    useEffect(
        () => () => {
            clearTimeout(timerRef.current);
            clearTimeout(flowRef.current);
        },
        [],
    );

    const { rank } = fx;
    const framed = !!frame;
    const out = framed ? 1.4 : 0;
    const decor = useMemo(
        () => (
            <svg viewBox="-22 -22 44 44" className={`${lb.art} ${framed ? lb.above : ""}`} aria-hidden="true">
                {(rank === 1 || rank === 2) && frame !== "laurel" ? laurels(metal, out) : null}
                {rank >= 3 ? wings(metal, out) : null}
                {framed || rank === 1 || rank === 2 ? null : spikes(metal)}
            </svg>
        ),
        [metal, rank, frame, framed, out],
    );
    const top = useMemo(
        () =>
            rank >= 2 && !pantheon ? (
                <svg viewBox="-22 -22 44 44" className={`${lb.art} ${lb.above}`} aria-hidden="true">
                    {rank >= 5 ? crown(metal) : gem(metal)}
                </svg>
            ) : null,
        [metal, rank, pantheon],
    );
    const rim = useMemo(
        () => (
            <svg viewBox="-22 -22 44 44" className={lb.rim} aria-hidden="true">
                <circle r="22" fill={metal.dark} />
                {bevel(metal, 21.5, 19.6, 1, 0.08, 24)}
                <circle r="21.2" fill="none" stroke={metal.light} strokeOpacity="0.85" strokeWidth="0.5" />
                {[0, 1, 2, 3, 4, 5].map((i) => {
                    const [cx, cy] = at((i / 6) * Math.PI * 2 + 0.52, 20.6);
                    return <circle key={i} cx={cx} cy={cy} r="0.65" fill={metal.dark} />;
                })}
                <circle r="19.7" fill={metal.bright ? metal.dark : "#05060d"} />
            </svg>
        ),
        [metal],
    );

    const fills = light ? DEEP_FILLS : FILLS;
    const [fill, fillGlow] = isGolden(metal.mid) ? fills.ice : fills.gold;

    return (
        <span
            ref={medalRef}
            className={`${lb.medal} ${light ? `${lb.light} ${cos.light_plate}` : cos.dark_plate}`}
            style={{
                "--glow": metal.glow,
                "--dim": light ? mix(metal.glow, "#ffffff", 0.76) : mix(metal.dark, "#0b0c1a", 0.78),
                "--line": light ? metal.dark : "#05060d",
                "--fill": fill,
                "--fill-glow": fillGlow,
                "--p1": light ? "#ffffff" : mix(metal.glow, "#14152a", 0.62),
                "--p2": light ? mix(metal.glow, "#ffffff", 0.9) : mix(metal.glow, "#0b0c1a", 0.86),
                "--p3": light ? mix(metal.glow, "#ffffff", 0.66) : "#05060d",
            }}
        >
            {fx.strength ? <span className={lb.glow} style={{ background: fx.ring }} /> : null}
            {decor}
            {rim}
            <span className={lb.groove} />
            <span className={lb.charge} />
            <span className={lb.half_r}>
                <motion.span className={lb.cover} style={{ rotate: right, opacity: rightShown }} />
            </span>
            <span className={lb.half_l}>
                <motion.span className={lb.cover} style={{ rotate: left, opacity: leftShown }} />
            </span>
            <span className={lb.plate} />
            <motion.span className={lb.head} style={{ rotate: angle }} />
            <span className={lb.sweep} />
            {top}
            <span key={`c${pulse}`} className={`${lb.center} ${pulse ? lb.hit : ""}`}>
                {children}
            </span>
            {pulse ? (
                <span key={`h${pulse}`} aria-hidden="true">
                    <span className={lb.wave} style={{ position: "absolute", inset: 0, borderRadius: "50%" }} />
                    <span className={lb.wave} style={{ position: "absolute", inset: 0, borderRadius: "50%", animationDelay: "0.16s" }} />
                    <span className={lb.sparks}>
                        {Array.from({ length: SPARKS }, (_, i) => (
                            <span key={i} style={{ transform: `rotate(${(i / SPARKS) * 360}deg)` }}>
                                <i />
                            </span>
                        ))}
                    </span>
                    <Words quiet={quiet} />
                </span>
            ) : null}
        </span>
    );
}
