import { useState, useEffect, useRef } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, useAnimation } from "framer-motion";
import {
    PICKEM_WIN_COUNT_MS,
    PICKEM_LOSS_COUNT_MS,
    PICKEM_LOSS_CLOSE_MS,
    PICKEM_LOSS_STALL_MS,
    PICKEM_SLOWDOWN,
    PICKEM_SNAP_DELAY_MS,
    PICKEM_INTRO_SCALE,
    PICKEM_INTRO_HOLD_S,
    PICKEM_INTRO_MOVE_S,
} from "../logic/winnersAndPickem.js";

const EXTRA_COUNT_MS = 900;

export const PickemAchievedCounter = ({ run, instant, finalPoints, neededPoints, onSettled, onProgress, className, style, extra = 0, extraRun = false, children = null }) => {
    const anchorRef = useRef(null);
    const controls = useAnimation();
    const onSettledRef = useRef(onSettled);
    const onProgressRef = useRef(onProgress);
    const [display, setDisplay] = useState(() => (instant ? finalPoints + extra : 0));

    useEffect(() => {
        onSettledRef.current = onSettled;
        onProgressRef.current = onProgress;
    });

    useEffect(() => {
        if (run && instant) setDisplay(finalPoints + extra);
    }, [run, instant, finalPoints, extra]);

    useEffect(() => {
        if (!extraRun || !extra || instant) return undefined;
        const from = finalPoints;
        const startTime = performance.now();
        let rafId = 0;
        let last = -1;
        const tick = (now) => {
            const p = Math.min(1, (now - startTime) / EXTRA_COUNT_MS);
            const eased = 1 - Math.pow(1 - p, 3);
            const value = from + extra * eased;
            onProgressRef.current?.(value);
            const shown = Math.round(value);
            if (shown !== last) {
                last = shown;
                setDisplay(shown);
            }
            if (p < 1) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [extraRun]);

    useEffect(() => {
        if (!run) {
            setDisplay(0);
            controls.set({ opacity: 0, x: 0, y: 0, scale: 1 });
            return undefined;
        }

        if (instant) {
            controls.set({ opacity: 1, x: 0, y: 0, scale: 1 });
            setDisplay(finalPoints + extra);
            onSettledRef.current?.();
            return undefined;
        }

        let cancelled = false;
        let rafId = 0;
        let snapTimer = 0;

        const needed = neededPoints;
        const final = finalPoints;
        const won = final >= needed;
        const endValue = won ? needed : final;
        const closeness = needed > 0 ? Math.min(1, Math.max(0, final / needed)) : 0;
        const duration = won ? PICKEM_WIN_COUNT_MS : PICKEM_LOSS_COUNT_MS + PICKEM_LOSS_CLOSE_MS * closeness;
        const qEnd = endValue > 0 && needed > 0
            ? 1 - Math.pow(1 - endValue / needed, 1 / PICKEM_SLOWDOWN)
            : 0;
        const valueAt = (t) => {
            const p = Math.min(t / duration, 1);
            if (!won) return endValue * (1 - Math.pow(1 - p, PICKEM_SLOWDOWN));
            const q = qEnd * p;
            return needed * (1 - Math.pow(1 - q, PICKEM_SLOWDOWN));
        };

        const strain = async () => {
            await new Promise((resolve) => {
                snapTimer = setTimeout(resolve, PICKEM_LOSS_STALL_MS);
            });
            for (let i = 0; i < 2 && !cancelled; i++) {
                await controls.start({
                    x: [0, -4, 4, -3, 3, -2, 2, 0],
                    scale: [1, 1.06, 1.06, 1.04, 1.04, 1.02, 1.02, 1],
                    transition: { duration: 0.75, ease: "easeInOut" },
                });
                if (cancelled) return;
                await new Promise((resolve) => {
                    snapTimer = setTimeout(resolve, 260);
                });
            }
            if (cancelled) return;
            onSettledRef.current?.();
            await controls.start({ y: [0, 7, 0], scale: [1, 0.94, 1], transition: { duration: 0.5, ease: "easeOut" } });
        };

        const finish = () => {
            if (won) {
                snapTimer = setTimeout(() => {
                    if (cancelled) return;
                    setDisplay(final);
                    onSettledRef.current?.();
                }, PICKEM_SNAP_DELAY_MS);
            } else {
                strain();
            }
        };

        const startCounting = () => {
            if (qEnd === 0) {
                setDisplay(final);
                finish();
                return;
            }
            const startTime = performance.now();
            let last = -1;
            const tick = (now) => {
                if (cancelled) return;
                const t = now - startTime;
                const done = t >= duration;
                const value = done ? endValue : Math.floor(valueAt(t) + 1e-6);
                onProgressRef.current?.(done ? endValue : valueAt(t));
                if (value !== last) {
                    last = value;
                    setDisplay(value);
                }
                if (done) finish();
                else rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        };

        const playIntro = async () => {
            const rect = anchorRef.current.getBoundingClientRect();
            const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
            const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

            controls.set({ opacity: 0, x: dx, y: dy, scale: PICKEM_INTRO_SCALE });
            await controls.start({ opacity: 1, transition: { duration: 0.4 } });
            if (cancelled) return;
            await controls.start({
                x: 0,
                y: 0,
                scale: 1,
                transition: { delay: PICKEM_INTRO_HOLD_S, duration: PICKEM_INTRO_MOVE_S, ease: [0.22, 1, 0.36, 1] },
            });
            if (cancelled) return;
            startCounting();
        };
        playIntro();

        return () => {
            cancelled = true;
            cancelAnimationFrame(rafId);
            clearTimeout(snapTimer);
            controls.stop();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [run]);

    return (
        <span ref={anchorRef} style={{ display: "inline-block", position: "relative" }}>
            <motion.span
                animate={controls}
                initial={{ opacity: instant ? 1 : 0, x: 0, y: 0, scale: 1 }}
                className={className}
                style={{
                    display: "inline-block",
                    position: "relative",
                    zIndex: 1000,
                    fontVariantNumeric: "tabular-nums",
                    minWidth: `${String(finalPoints + extra).length}ch`,
                    ...style,
                }}
            >
                {display}
            </motion.span>
            {children}
        </span>
    );
};
