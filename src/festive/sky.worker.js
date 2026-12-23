const TAU = Math.PI * 2;
const AXIS = [1, 0.5, 0.2].map((part) => part / Math.hypot(1, 0.5, 0.2));

const nextFrame = self.requestAnimationFrame ? (run) => self.requestAnimationFrame(run) : (run) => setTimeout(() => run(performance.now()), 16);

const loop = (time, length) => ((time % length) + length) % length / length;
const smooth = (t) => (1 - Math.cos(Math.PI * t)) / 2;
const swing = (time, length) => {
    const t = loop(time, length * 2) * 2;
    return smooth(t > 1 ? 2 - t : t);
};

let canvas = null;
let ctx = null;
let sprites = [];
let particles = [];
let drift = "fall";
let view = null;
let resized = false;

const pathOf = (p, time, w, h) => {
    const t = loop(time + p.lead, p.dur);
    if (drift === "rise") return [(p.x / 100) * w, (1.12 - 1.24 * t) * h];
    if (drift === "fly") return [(-0.08 + 1.16 * t) * w, (p.y / 100 - 0.14 * t) * h];
    if (drift === "breeze") return [(p.x / 100 - 0.28 * t) * w, (-0.12 + 1.24 * t) * h];
    return [(p.x / 100) * w, (-0.12 + 1.24 * t) * h];
};

const turnOf = (p, time) => {
    if (drift === "fly") {
        const beat = loop(time + p.lead, 0.9) * 2;
        return [1, 0, 0, 1 - 0.45 * smooth(beat > 1 ? 2 - beat : beat)];
    }
    if (drift === "breeze") {
        const angle = loop(time + p.lead, p.flip) * TAU;
        const [x, y, z] = AXIS;
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const a = c + x * x * (1 - c);
        const b = y * x * (1 - c) + z * s;
        const d = x * y * (1 - c) - z * s;
        const e = c + y * y * (1 - c);
        const cs = Math.cos(p.spin);
        const sn = Math.sin(p.spin);
        return [cs * a - sn * b, sn * a + cs * b, cs * d - sn * e, sn * d + cs * e];
    }
    const angle = loop(time + p.lead, p.dur) * p.spin;
    return [Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle)];
};

const draw = (now) => {
    if (resized) {
        canvas.width = Math.round(view.width * view.dpr);
        canvas.height = Math.round(view.height * view.dpr);
        resized = false;
    } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    const time = now / 1000;
    const { width, height, dpr } = view;
    particles.forEach((p) => {
        const [left, top] = pathOf(p, time, width, height);
        const sway = (swing(time + p.lead, p.swayDur) - 0.5) * p.sway;
        const tall = p.confetti ? p.size * 0.45 : p.size;
        const [a, b, c, d] = turnOf(p, time);
        ctx.setTransform(a * dpr, b * dpr, c * dpr, d * dpr, (left + sway + p.size / 2) * dpr, (top + tall / 2) * dpr);
        ctx.globalAlpha = p.alpha;
        if (p.confetti) {
            ctx.fillStyle = p.tone;
            ctx.beginPath();
            ctx.roundRect(-p.size / 2, -tall / 2, p.size, tall, 2);
            ctx.fill();
        } else {
            ctx.drawImage(sprites[p.sprite], -p.size / 2, -p.size / 2, p.size, p.size);
        }
    });
    nextFrame(draw);
};

self.onmessage = ({ data }) => {
    if (data.type === "size") {
        view = data.view;
        resized = true;
        return;
    }
    ({ canvas, sprites, particles, drift, view } = data);
    ctx = canvas.getContext("2d");
    resized = true;
    nextFrame(draw);
};
