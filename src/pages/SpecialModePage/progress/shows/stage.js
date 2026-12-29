import { CONFETTI_SHOWS } from "./confettiShows.js";
import { LEVEL_SHOWS } from "./levelShows.js";
import { seeded, smooth } from "./paint.js";

const STEP = 1 / 120;
const MAX_FRAME = 0.1;
const FADE = 0.7;
const STILL_AT = 3;

const makeShow = (type, kind, env) => {
    const shows = type === "level" ? LEVEL_SHOWS : CONFETTI_SHOWS;
    return (shows[kind] ?? shows.classic)?.({ ...env, random: seeded(env.seed ?? 7) }) ?? null;
};

export const playShow = ({ canvas, type, kind, env, startedAt, onReady, onDone }) => {
    const { w, h, scale } = env;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const g = canvas.getContext("2d", { alpha: type !== "level" });
    const show = makeShow(type, kind, env);
    if (!show || (env.still && type !== "level")) {
        onDone?.();
        return () => {};
    }
    if (env.still) {
        for (let at = 0; at < STILL_AT; at += 1 / 40) show.update(1 / 40, at);
        g.setTransform(scale, 0, 0, scale, 0, 0);
        show.draw(g, STILL_AT);
        onReady?.();
        return () => {};
    }
    let frame = 0;
    let last = null;
    let time = 0;
    let started = false;
    let live = true;
    const tick = (now) => {
        if (!live) return;
        const passed = last == null ? 0 : Math.min(MAX_FRAME, (now - last) / 1000);
        last = now;
        if (!started) {
            started = true;
            const late = startedAt ? Math.min(1.5, (Date.now() - startedAt) / 1000) : 0;
            for (; time < late; time += 1 / 40) show.update(1 / 40, time);
            onReady?.();
        }
        const steps = Math.max(1, Math.round(passed / STEP / 1.4));
        for (let i = 0; i < steps && passed; i += 1) {
            time += passed / steps;
            show.update(passed / steps, time);
        }
        g.setTransform(scale, 0, 0, scale, 0, 0);
        if (type !== "level") g.clearRect(0, 0, w, h);
        g.globalAlpha = show.length ? 1 - smooth((time - show.length + FADE) / FADE) : 1;
        show.draw(g, time);
        g.globalAlpha = 1;
        if (show.length && time >= show.length) {
            live = false;
            onDone?.();
            return;
        }
        frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
        live = false;
        cancelAnimationFrame(frame);
    };
};
