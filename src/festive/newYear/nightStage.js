import { nightShow } from "./nightShow.js";

const STEP = 1 / 90;
const MAX_FRAME = 0.1;
const STILL_AT = 5;

export const playNight = ({ canvas, env: firstEnv, year, zeroAt, late, label, names }) => {
    const g = canvas.getContext("2d");
    const now = () => (performance.timeOrigin + performance.now() - zeroAt) / 1000;
    let env = null;
    let show = null;
    let frame = 0;
    let last = null;
    let taken = null;

    const build = (next) => {
        env = next;
        canvas.width = Math.round(env.w * env.scale);
        canvas.height = Math.round(env.h * env.scale);
        show = nightShow({ ...env, year, late, label, names });
        if (taken) show.keepOff(...taken);
    };

    const paint = (t) => {
        g.setTransform(env.scale, 0, 0, env.scale, 0, 0);
        g.clearRect(0, 0, env.w, env.h);
        g.globalAlpha = 1;
        show.draw(g, t);
    };

    const paintStill = () => {
        for (let at = 0; at < STILL_AT; at += 1 / 40) show.update(1 / 40, at);
        paint(STILL_AT);
    };

    const tick = () => {
        const t = now();
        const passed = last == null ? 0 : Math.min(MAX_FRAME, t - last);
        last = t;
        const steps = Math.ceil(passed / STEP);
        for (let i = 1; i <= steps; i += 1) show.update(passed / steps, t - passed + (passed * i) / steps);
        paint(t);
        frame = requestAnimationFrame(tick);
    };

    build(firstEnv);
    let stillTimer = null;
    if (env.still) stillTimer = setTimeout(paintStill, Math.max(0, -now() * 1000));
    else frame = requestAnimationFrame(tick);

    return {
        resize: (next) => {
            build(next);
            if (env.still && now() >= 0) paintStill();
        },
        tap: (x, y) => !env.still && show.tap(x, y, now()),
        keepOff: (...area) => {
            taken = area;
            show.keepOff(...area);
        },
        point: (x, y) => !env.still && show.point(x, y, now()),
        stop: () => {
            clearTimeout(stillTimer);
            cancelAnimationFrame(frame);
        },
    };
};
