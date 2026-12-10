import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import fx from "./Tension.module.css";
import { getLiveSetResult, getSetResultWinner } from "../logic/series.js";
import { winnerSideOf } from "./hud/hudFlow.js";
import { closenessOf, isDeciderSet, leanOf, reliefPowerOf, tensionLayersOf, tensionPowerOf } from "./tension.js";

const RELIEF_DELAY_MS = 260;
const PAUSE_AFTER_MS = 1600;
const SIDES = ["left", "right"];

const shiftOf = (side, reach, lean) => {
    const inward = -30 + 22 * reach;
    return `translateX(${(side === "left" ? inward : -inward) + 7 * lean}vw)`;
};

function Relief({ relief, onDone }) {
    const rootRef = useRef(null);
    const { power, color, side } = relief;
    const waves = side ? 1 + (power > 0.7 ? 1 : 0) : 0;

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;
        const anims = [];
        let total = 0;
        const run = (el, frames, options) => {
            anims.push(el.animate(frames, { fill: "both", ...options }));
            total = Math.max(total, (options.delay ?? 0) + options.duration);
        };
        const dir = side === "left" ? 1 : -1;
        root.querySelectorAll("[data-wave]").forEach((el, i) => {
            run(
                el,
                [
                    { transform: `translateX(${-dir * 60}vw)`, opacity: 0 },
                    { transform: `translateX(${-dir * 12}vw)`, opacity: (0.18 + 0.26 * power) * (i ? 0.6 : 1), offset: 0.38 },
                    { transform: `translateX(${dir * 70}vw)`, opacity: 0 },
                ],
                { duration: 1300 + 1000 * power + i * 300, delay: i * 340, easing: "cubic-bezier(0.33, 0, 0.2, 1)" },
            );
        });
        root.querySelectorAll("[data-wash]").forEach((el) => {
            run(el, [{ opacity: 0 }, { opacity: 0.025 + 0.045 * power, offset: 0.3 }, { opacity: 0 }], { duration: 1600 + 1200 * power, delay: 120, easing: "ease-out" });
        });
        const timer = setTimeout(onDone, total + 80);
        return () => {
            clearTimeout(timer);
            anims.forEach((anim) => anim.cancel());
        };
    }, [power, side, onDone]);

    return (
        <div ref={rootRef} className={fx.relief} style={{ "--team": color }} data-side={side ?? "none"}>
            {side ? <span className={fx.wash} data-wash /> : null}
            {Array.from({ length: waves }, (_, i) => (
                <span key={i} className={`${fx.wave} ${side === "right" ? fx.wave_right : ""}`} data-wave />
            ))}
        </div>
    );
}

export function TensionLayer({ seriesState: s, importance, setsToWin, tier = "official", disabled = false }) {
    const resolved = !!getLiveSetResult(s) || !!s.banner;
    const decider = isDeciderSet(s, setsToWin);
    const power = disabled || resolved || !importance ? 0 : tensionPowerOf(closenessOf(s, decider), importance, decider, tier);
    const active = power > 0;
    const winSide = resolved ? (s.banner ? winnerSideOf(s) : getSetResultWinner(getLiveSetResult(s))) : null;
    const layers = tensionLayersOf(power);
    const leanNow = active ? leanOf(s) : null;
    const leanRef = useRef(0);
    if (leanNow !== null) leanRef.current = leanNow;
    const lean = leanRef.current;
    const reachRef = useRef(0);
    if (active) reachRef.current = layers.reach;
    const reach = reachRef.current;

    const tugRef = useRef(null);
    const pressRef = useRef(null);
    const bandsRef = useRef(null);
    const releaseRefs = useRef({});
    const loopsRef = useRef([]);
    const releaseAnimsRef = useRef([]);
    const pauseTimerRef = useRef(null);
    const reliefTimerRef = useRef(null);
    const stateRef = useRef(s);
    const peakRef = useRef({ set: s.setNumber, power: 0, fired: false });
    const reliefIdRef = useRef(0);
    const [relief, setRelief] = useState(null);
    const colors = { left: s.leftTeam?.color ?? "#8b8fa3", right: s.rightTeam?.color ?? "#8b8fa3" };

    useEffect(() => {
        stateRef.current = s;
    });

    useLayoutEffect(() => {
        const loops = [];
        const loop = (el, kind, frames, options) => {
            if (!el) return;
            const anim = el.animate(frames, { iterations: Infinity, ...options });
            anim.pause();
            loops.push({ anim, kind });
        };
        loop(tugRef.current, "tug", [{ transform: "translateX(-1.4vw)" }, { transform: "translateX(1.4vw)" }], { duration: 2800, direction: "alternate", easing: "ease-in-out" });
        loop(pressRef.current, "press", [{ opacity: 0.78 }, { opacity: 1 }], { duration: 1700, direction: "alternate", easing: "ease-in-out" });
        loopsRef.current = loops;
        return () => {
            loops.forEach(({ anim }) => anim.cancel());
            loopsRef.current = [];
        };
    }, []);

    useEffect(() => {
        clearTimeout(pauseTimerRef.current);
        if (active) {
            releaseAnimsRef.current.forEach((anim) => anim.cancel());
            releaseAnimsRef.current = [];
            loopsRef.current.forEach(({ anim, kind }) => {
                if (anim.playState !== "running") anim.play();
                anim.updatePlaybackRate(kind === "tug" ? 0.7 + 1.1 * power : 0.6 + 1.4 * power);
            });
            return undefined;
        }
        pauseTimerRef.current = setTimeout(() => loopsRef.current.forEach(({ anim }) => anim.pause()), PAUSE_AFTER_MS);
        return () => clearTimeout(pauseTimerRef.current);
    }, [active, power]);

    useEffect(() => {
        const peak = peakRef.current;
        if (peak.set !== s.setNumber) peakRef.current = { set: s.setNumber, power, fired: false };
        else if (power > peak.power) peak.power = power;
    }, [s.setNumber, power]);

    useEffect(() => {
        if (!resolved || disabled) return;
        const peak = peakRef.current;
        if (peak.fired || peak.power <= 0 || peak.set !== s.setNumber) return;
        peak.fired = true;
        clearTimeout(reliefTimerRef.current);
        reliefTimerRef.current = setTimeout(() => {
            const cur = stateRef.current;
            const matchOver = !!cur.banner;
            const side = matchOver ? winnerSideOf(cur) : getSetResultWinner(getLiveSetResult(cur));
            const reliefPower = reliefPowerOf(peak.power, matchOver);
            const ease = "cubic-bezier(0.33, 0, 0.2, 1)";
            const anims = [];
            SIDES.forEach((key) => {
                const el = releaseRefs.current[key];
                if (!el) return;
                const out = key === "left" ? -1 : 1;
                const won = key === side;
                const frames = won
                    ? [{ transform: "translateX(0)" }, { transform: `translateX(${-out * (10 + 16 * reliefPower)}vw)` }]
                    : [{ transform: "translateX(0)" }, { transform: `translateX(${out * (18 + 14 * reliefPower)}vw)` }];
                anims.push(el.animate(frames, { duration: won ? 1100 + 600 * reliefPower : 900 + 400 * reliefPower, easing: ease, fill: "forwards" }));
            });
            if (bandsRef.current) {
                anims.push(bandsRef.current.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(1.6)" }], { duration: 1200, easing: ease, fill: "forwards" }));
            }
            releaseAnimsRef.current = anims;
            reliefIdRef.current += 1;
            setRelief({ id: reliefIdRef.current, power: reliefPower, color: side ? (side === "left" ? cur.leftTeam?.color : cur.rightTeam?.color) ?? "#ffffff" : "#ffffff", side });
        }, RELIEF_DELAY_MS);
    }, [resolved, disabled, s.setNumber]);

    useEffect(() => () => clearTimeout(reliefTimerRef.current), []);

    const finishRelief = useMemo(() => () => setRelief(null), []);

    return createPortal(
        <div className={fx.root} aria-hidden="true">
            <span className={fx.fade} style={{ opacity: layers.bands }}>
                <span ref={bandsRef} className={fx.bands}>
                    <span className={`${fx.band} ${fx.band_top}`} />
                    <span className={`${fx.band} ${fx.band_bottom}`} />
                </span>
            </span>
            <span ref={pressRef} className={fx.press}>
                <span ref={tugRef} className={fx.tug}>
                    {SIDES.map((key) => (
                        <span key={key} className={`${fx.side} ${key === "left" ? fx.side_left : fx.side_right}`} style={{ "--team": colors[key] }}>
                            <span ref={(el) => (releaseRefs.current[key] = el)} className={fx.release}>
                                <span className={fx.shift} style={{ transform: shiftOf(key, reach, lean) }}>
                                    <span className={fx.field} style={{ opacity: layers.fields, transition: winSide ? (winSide === key ? "opacity 1.5s ease 0.45s" : "opacity 0.7s ease") : undefined }} />
                                </span>
                            </span>
                        </span>
                    ))}
                </span>
            </span>
            {relief ? <Relief key={relief.id} relief={relief} onDone={finishRelief} /> : null}
        </div>,
        document.body,
    );
}
