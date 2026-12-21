import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import fx from "./JackpotFx.module.css";

const RAINBOW = ["#ff4d6d", "#ffb703", "#ffe14d", "#5ee26b", "#2ec5ff", "#8b5cf6", "#ff4dd2", "#ffffff"];
const LIFE = { jackpot: 2400, superjackpot: 4200 };

const seeded = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const hash = (text) => [...String(text)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

const coinsOf = (rng) =>
    Array.from({ length: 20 }, (_, i) => {
        const angle = (-90 + (rng() - 0.5) * 150) * (Math.PI / 180);
        const reach = 170 + rng() * 260;
        return {
            "--dx": `${Math.round(Math.cos(angle) * reach * 1.5)}px`,
            "--dy": `${Math.round(Math.sin(angle) * reach)}px`,
            "--fall": `${Math.round(260 + rng() * 180)}px`,
            "--s": `${Math.round(22 + rng() * 14)}px`,
            "--t": `${Math.round(1300 + rng() * 500)}ms`,
            "--d": `${Math.round((i % 5) * 45 + rng() * 60)}ms`,
        };
    });

const sparklesOf = (rng, count, spread) =>
    Array.from({ length: count }, () => {
        const angle = rng() * Math.PI * 2;
        const reach = spread * (0.35 + rng() * 0.65);
        return {
            "--x": `${Math.round(Math.cos(angle) * reach * 1.6)}px`,
            "--y": `${Math.round(Math.sin(angle) * reach * 0.8)}px`,
            "--s": `${Math.round(12 + rng() * 16)}px`,
            "--d": `${Math.round(120 + rng() * 900)}ms`,
        };
    });

const starsOf = (rng) =>
    Array.from({ length: 26 }, (_, i) => {
        const angle = ((360 / 26) * i + rng() * 10) * (Math.PI / 180);
        const reach = 220 + rng() * 380;
        return {
            "--dx": `${Math.round(Math.cos(angle) * reach * 1.5)}px`,
            "--dy": `${Math.round(Math.sin(angle) * reach)}px`,
            "--r": `${Math.round((rng() - 0.5) * 720)}deg`,
            "--s": `${Math.round(14 + rng() * 14)}px`,
            "--c": RAINBOW[i % RAINBOW.length],
            "--d": `${Math.round(240 + rng() * 120)}ms`,
        };
    });

const confettiOf = (rng) =>
    Array.from({ length: 64 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        return {
            "--dx": `${(side * (6 + rng() * 52)).toFixed(1)}vw`,
            "--dy": `${(-(18 + rng() * 52)).toFixed(1)}vh`,
            "--fall": `${(80 + rng() * 40).toFixed(1)}vh`,
            "--r": `${Math.round(side * (360 + rng() * 900))}deg`,
            "--t": `${Math.round(2500 + rng() * 1100)}ms`,
            "--d": `${Math.round(230 + rng() * 260)}ms`,
            "--c": RAINBOW[i % RAINBOW.length],
            "--w": `${Math.round(7 + rng() * 6)}px`,
            "--h": `${Math.round(11 + rng() * 9)}px`,
        };
    });

const Burst = ({ kind, seed, front }) => {
    const parts = useMemo(() => {
        const rng = seeded(seed);
        return kind === "superjackpot"
            ? { stars: starsOf(rng), sparkles: sparklesOf(rng, 14, 260) }
            : { coins: coinsOf(rng), sparkles: sparklesOf(rng, 12, 200) };
    }, [kind, seed]);

    if (!front) {
        return (
            <span className={fx.layer} data-kind={kind} aria-hidden="true">
                <span className={fx.origin}>
                    {kind === "superjackpot" ? <i className={fx.rays} /> : null}
                    <i className={fx.bloom} />
                    {Array.from({ length: kind === "superjackpot" ? 4 : 2 }, (_, i) => (
                        <i key={i} className={fx.ring} style={{ "--i": i, "--c": kind === "superjackpot" ? RAINBOW[[0, 4, 1, 6][i]] : "#f2b300" }} />
                    ))}
                </span>
            </span>
        );
    }

    return (
        <span className={`${fx.layer} ${fx.front}`} data-kind={kind} aria-hidden="true">
            {kind === "superjackpot" ? <i className={fx.flash} /> : <i className={fx.sweep} />}
            <span className={fx.origin}>
                {(parts.coins ?? []).map((style, i) => (
                    <i key={`c${i}`} className={fx.coin} style={style} />
                ))}
                {(parts.stars ?? []).map((style, i) => (
                    <i key={`s${i}`} className={fx.star} style={style} />
                ))}
                {parts.sparkles.map((style, i) => (
                    <i key={`k${i}`} className={fx.sparkle} style={style} />
                ))}
            </span>
        </span>
    );
};

const ScreenBoom = ({ seed, panelRef, shown }) => {
    const layerRef = useRef(null);
    const confetti = useMemo(() => confettiOf(seeded(seed + 7)), [seed]);

    useLayoutEffect(() => {
        const panel = panelRef.current;
        const layer = layerRef.current;
        if (!panel || !layer) return;
        const r = panel.getBoundingClientRect();
        layer.style.setProperty("--cx", `${Math.round(r.left + r.width / 2)}px`);
        layer.style.setProperty("--cy", `${Math.round(r.top + r.height * 0.46)}px`);
    }, [panelRef]);

    return createPortal(
        <div ref={layerRef} className={fx.screen} aria-hidden="true">
            <i className={fx.screen_flash} />
            <span className={fx.screen_origin}>
                <i className={fx.shock} />
                <i className={fx.shock} />
                {confetti.slice(0, shown).map((style, i) => (
                    <i key={i} className={fx.confetti} style={style} data-star={i % 7 === 0 || undefined} />
                ))}
            </span>
        </div>,
        document.body
    );
};

const CHUNK = 16;

export const JackpotFx = ({ kind, id, panelRef, front = false }) => {
    const [done, setDone] = useState(false);
    const [stage, setStage] = useState(0);
    const seed = hash(id);
    const boom = front && kind === "superjackpot";
    const lastStage = boom ? 3 + Math.ceil(64 / CHUNK) : front ? 2 : 1;

    useEffect(() => {
        if (stage >= lastStage) return undefined;
        const frame = requestAnimationFrame(() => setStage((s) => s + 1));
        return () => cancelAnimationFrame(frame);
    }, [stage, lastStage]);

    useEffect(() => {
        const timer = setTimeout(() => setDone(true), LIFE[kind] ?? 2400);
        return () => clearTimeout(timer);
    }, [kind]);

    if (done) return null;
    return (
        <>
            {stage >= (front ? 2 : 1) ? <Burst kind={kind} seed={seed} front={front} /> : null}
            {boom && stage >= 3 ? <ScreenBoom seed={seed} panelRef={panelRef} shown={(stage - 3) * CHUNK} /> : null}
        </>
    );
};
