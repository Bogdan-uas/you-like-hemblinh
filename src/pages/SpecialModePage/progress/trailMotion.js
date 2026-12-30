const TRAILS = {
    sparks: { drops: 15, life: 560, size: [0.5, 1.35], spread: 16, back: 12, fall: 40, spin: 170, twinkle: true, streak: true, burst: 11, reach: 40 },
    bubbles: { drops: 7, life: 780, size: [0.4, 1], spread: 14, back: 4, fall: -32, spin: 0, sway: 4, swell: true, burst: 7, reach: 28 },
    comets: { drops: 10, life: 400, size: [0.35, 0.95], spread: 5, back: 6, fall: 4, spin: 0, streak: true, burst: 8, reach: 34 },
    hearts: { drops: 6, life: 740, size: [0.6, 1.15], spread: 16, back: 4, fall: -28, spin: 26, sway: 5, burst: 8, reach: 32 },
    coins: { drops: 6, life: 640, size: [0.65, 1.1], spread: 14, back: 6, fall: 50, spin: 30, flip: true, burst: 8, reach: 34 },
    petals: { drops: 7, life: 920, size: [0.65, 1.1], spread: 20, back: 4, fall: 34, spin: 200, sway: 9, burst: 8, reach: 34 },
    snowflakes: { drops: 8, life: 900, size: [0.55, 1.1], spread: 18, back: 4, fall: 30, spin: 160, sway: 7, burst: 9, reach: 36 },
    pixels: { drops: 11, life: 520, size: [0.6, 1.25], spread: 14, back: 8, fall: 26, spin: 0, stepped: true, burst: 8, reach: 40 },
    lightning: { drops: 8, life: 240, size: [0.75, 1.2], spread: 6, back: 0, fall: 0, spin: 0, tilt: 360, flicker: true, streak: true, burst: 8, reach: 40 },
    fireballs: { drops: 13, life: 580, size: [0.45, 1.2], spread: 13, back: 12, fall: -32, spin: 40, streak: true, burst: 11, reach: 46 },
};

export const FLIGHT_EASE = "cubic-bezier(.5,.02,.42,1)";
const [X1, Y1, X2, Y2] = [0.5, 0.02, 0.42, 1];
const bezier = (a, b, s) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
const momentOf = (progress) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 18; i++) {
        const mid = (low + high) / 2;
        if (bezier(Y1, Y2, mid) < progress) low = mid;
        else high = mid;
    }
    return bezier(X1, X2, low);
};

const between = (low, high) => low + Math.random() * (high - low);
const LIFE_MARKS = [0, 0.12, 0.3, 0.5, 0.75, 1];

const add = (container, className) => {
    const el = document.createElement("span");
    el.className = className;
    container.appendChild(el);
    return el;
};

const play = (el, frames, options) => {
    el.animate(frames, { fill: "both", ...options }).onfinish = () => el.remove();
};

const particleFrames = (look, from, push, fall) => {
    const size = between(...look.size);
    const start = look.tilt ? between(0, look.tilt) : look.spin ? between(-40, 40) : 0;
    const spin = look.spin * (Math.random() < 0.5 ? -1 : 1);
    const phase = between(0, Math.PI * 2);
    return LIFE_MARKS.map((q, i) => {
        const eased = 1 - (1 - q) * (1 - q);
        const x = from.x + push.x * eased + (look.sway ?? 0) * (Math.sin(phase + q * 6) - Math.sin(phase));
        const y = from.y + push.y * eased + fall * (fall > 0 ? q * q : q);
        const fade = look.swell ? 0.55 + q * 0.75 : 1 - q * 0.7;
        const shine = look.twinkle && i % 2 === 0 && i ? 0.62 : 1;
        const scale = size * (i ? fade * shine : 0.3);
        const flat = look.flip ? Math.cos(phase + q * 9) : 1;
        const lit = look.flicker ? [1, 0.25, 1, 0.3, 0.8, 0][i] : i === 0 || i === LIFE_MARKS.length - 1 ? 0 : q > 0.6 ? 0.7 : 1;
        return {
            offset: q,
            transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(start + spin * q).toFixed(1)}deg) scale(${(scale * flat).toFixed(3)}, ${scale.toFixed(3)})`,
            opacity: i === 0 ? 0 : lit,
        };
    });
};

const headingsOf = (path) => {
    let last = null;
    return path.map((p, i) => {
        const a = path[Math.max(0, i - 1)];
        const b = path[Math.min(path.length - 1, i + 1)];
        let angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        while (last !== null && angle - last > 180) angle -= 360;
        while (last !== null && angle - last < -180) angle += 360;
        last = angle;
        return angle;
    });
};

const pointAt = (path, t) => {
    const at = Math.min(path.length - 1.001, t * (path.length - 1));
    const i = Math.floor(at);
    const k = at - i;
    return { x: path[i].x + (path[i + 1].x - path[i].x) * k, y: path[i].y + (path[i + 1].y - path[i].y) * k };
};

export const trailLookOf = (kind) => TRAILS[kind] ?? null;

export const flyHead = (container, classes, look, path, { ms, delay, onArrive }) => {
    const steps = path.length - 1;
    const headings = headingsOf(path);
    if (look.streak) {
        play(
            add(container, classes.streak),
            path.map((p, i) => {
                const pace = Math.sin((Math.PI * i) / steps);
                return { transform: `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${headings[i].toFixed(1)}deg) scale(${(0.1 + pace * 0.9).toFixed(3)}, ${(0.4 + pace * 0.6).toFixed(3)})`, opacity: (pace * 0.95).toFixed(3) };
            }),
            { duration: ms, delay, easing: FLIGHT_EASE },
        );
    }
    for (let i = 0; i < look.drops; i++) {
        const t = 0.04 + ((i + Math.random() * 0.8) / look.drops) * 0.92;
        const heading = (headings[Math.round(t * steps)] * Math.PI) / 180;
        const aside = between(-look.spread, look.spread);
        const back = between(0.2, 1) * look.back;
        const push = { x: -Math.cos(heading) * back - Math.sin(heading) * aside, y: -Math.sin(heading) * back + Math.cos(heading) * aside };
        play(add(container, classes.wisp), particleFrames(look, pointAt(path, t), push, look.fall * between(0.6, 1.2)), {
            duration: look.life * between(0.75, 1.2),
            delay: delay + ms * momentOf(t),
            easing: look.stepped ? "steps(8, end)" : "linear",
        });
    }
    const head = add(container, classes.soul);
    head.animate(
        path.map((p, i) => {
            const t = i / steps;
            const grow = t < 0.2 ? 0.45 + (t / 0.2) * 0.65 : 1.1 - (t - 0.2) * 0.35;
            return { translate: `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`, transform: `scale(${grow.toFixed(3)})`, opacity: t < 0.1 ? t / 0.1 : 1 };
        }),
        { duration: ms, delay, easing: FLIGHT_EASE, fill: "both" },
    ).onfinish = () => {
        head.remove();
        onArrive();
    };
};

export const burstAt = (container, classes, look, at) => {
    for (let i = 0; i < look.burst; i++) {
        const angle = ((i + between(0, 0.7)) / look.burst) * Math.PI * 2;
        const reach = look.reach * between(0.65, 1.1);
        play(add(container, classes.spark), particleFrames({ ...look, size: [0.7, 1.3] }, at, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach }, look.fall * 0.4), {
            duration: Math.max(380, look.life * 0.85) * between(0.85, 1.15),
            easing: look.stepped ? "steps(8, end)" : "linear",
        });
    }
};
