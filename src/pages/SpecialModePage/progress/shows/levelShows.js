import { launchPaper, paperBits } from "./confettiShows.js";
import { TAU, bake, clamp, easeOut, fade, glintOf, glowOf, hazeOf, lerp, mix, noise, polygon, smooth, stamp } from "./paint.js";

const PARTY = ["#ffd700", "#747bff", "#ff4d6d", "#2ecc71", "#4fd8ff", "#ffffff", "#f2994a"];
const DAY_PARTY = ["#f0305a", "#1f9be6", "#ffa812", "#8f4dff", "#16b86c", "#ff6a1f", "#4a63f0", "#f03fb4"];

export const lit = (g, paint, light = false) => {
    g.save();
    if (!light) g.globalCompositeOperation = "lighter";
    paint();
    g.restore();
};

export const skyOf = ({ w, h }, stops) =>
    bake(w, h, 0.5, (g) => {
        const paint = g.createLinearGradient(0, 0, 0, h);
        stops.forEach(([at, color]) => paint.addColorStop(at, color));
        g.fillStyle = paint;
        g.fillRect(0, 0, w, h);
    });

const fill = (g, { w, h }, sprite) => g.drawImage(sprite.image, 0, 0, w, h);

export const starfield = ({ w, h, u, random }, g, count, bottom = 1) => {
    for (let i = 0; i < count; i += 1) {
        const size = (0.4 + random() ** 3 * 1.3) * u;
        g.fillStyle = `rgba(${220 + random() * 35},${225 + random() * 30},255,${0.25 + random() * 0.65})`;
        g.beginPath();
        g.arc(random() * w, random() * h * bottom, size, 0, TAU);
        g.fill();
    }
};

const raysOf = ({ scale, random }, size, color, count, strength) =>
    bake(size, size, scale * 0.6, (g) => {
        const r = size / 2;
        g.translate(r, r);
        let angle = 0;
        for (let i = 0; i < count; i += 1) {
            const step = (TAU / count) * (0.7 + random() * 0.6);
            const wide = step * (0.26 + random() * 0.34);
            for (let k = 0; k < 5; k += 1) {
                const part = 1 - k / 5;
                g.beginPath();
                g.moveTo(0, 0);
                g.arc(0, 0, r, angle - wide * part, angle + wide * part);
                g.closePath();
                g.fillStyle = fade(color, (strength / 5) * (0.55 + random() * 0.45));
                g.fill();
            }
            angle += step;
        }
        g.globalCompositeOperation = "destination-in";
        const mask = g.createRadialGradient(0, 0, 0, 0, 0, r);
        mask.addColorStop(0, "rgba(0,0,0,1)");
        mask.addColorStop(0.25, "rgba(0,0,0,0.8)");
        mask.addColorStop(0.65, "rgba(0,0,0,0.22)");
        mask.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = mask;
        g.fillRect(-r, -r, size, size);
    });

const ridge = (g, { w, h, u }, { base, height, rough, color, seed }) => {
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 6 * u; x += 6 * u) {
        const at = x / (260 * u) + seed;
        const peak = Math.abs(noise(at * 0.8)) * 0.75 + Math.abs(noise(at * 2.3 + 4)) * 0.25 + noise(at * 9) * rough;
        g.lineTo(x, base - peak * height);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = color;
    g.fill();
};

const burstOf = (env, colors, { count = 110, power = 1 } = {}) => {
    const { cx, cy, u, r, random, impact } = env;
    const list = Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * TAU + random() * 0.4;
        const speed = (380 + random() ** 0.6 * 900) * u * power;
        return { x: cx + Math.cos(angle) * r * 0.8, y: cy + Math.sin(angle) * r * 0.8, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, span: 0.7 + random() * 0.95, wide: (1.3 + random() * 2.6) * u, color: colors[i % colors.length] };
    });
    return {
        update: (dt, t) => {
            if (t < impact) return;
            list.forEach((spark) => {
                spark.life += dt / spark.span;
                const drag = Math.exp(-2.3 * dt);
                spark.vx *= drag;
                spark.vy = spark.vy * drag + 260 * u * dt;
                spark.x += spark.vx * dt;
                spark.y += spark.vy * dt;
            });
        },
        draw: (g, t) => {
            if (t < impact) return;
            lit(g, () => {
                g.lineCap = "round";
                list.forEach((spark) => {
                    if (spark.life >= 1) return;
                    g.strokeStyle = fade(spark.color, 1 - spark.life ** 2);
                    g.lineWidth = spark.wide * (1 - spark.life * 0.6);
                    g.beginPath();
                    g.moveTo(spark.x, spark.y);
                    g.lineTo(spark.x - spark.vx * 0.045, spark.y - spark.vy * 0.045);
                    g.stroke();
                });
            }, env.light);
        },
    };
};

const flareOf = (env, color) => {
    const { cx, cy, w, u, scale, impact } = env;
    const glow = hazeOf(color, scale, 200, 0.95);
    const white = hazeOf("#ffffff", scale, 200, 1);
    return (g, t) => {
        const age = t - impact;
        if (age < -0.12 || age > 1.5) return;
        const power = age < 0 ? smooth((age + 0.12) / 0.12) : (1 - clamp(age / 1.5)) ** 2;
        lit(g, () => {
            stamp(g, glow, cx, cy, { sx: (4.2 + easeOut(age) * 2.5) * u, alpha: power * 0.9 });
            stamp(g, white, cx, cy, { sx: 3.1 * u, alpha: power * 0.8 });
            stamp(g, white, cx, cy, { sx: (w / 200) * (0.5 + easeOut(age * 1.4) * 0.8), sy: 0.09 * u * (0.5 + power), alpha: power });
            stamp(g, glow, cx, cy, { sx: (w / 200) * (0.6 + easeOut(age) * 0.8), sy: 0.32 * u, alpha: power * 0.8 });
        }, env.light);
    };
};

const motesOf = (env, color, count = 46) => {
    const { w, h, u, scale, random } = env;
    const dot = glowOf(color, scale, 32, 0.2);
    const soft = hazeOf(color, scale * 0.5, 96, 0.3);
    const list = Array.from({ length: count }, (_, i) => ({ x: random() * w, y: random() * h, far: random(), rise: (9 + random() * 32) * u, sway: random() * TAU, blink: random() * TAU, big: i % 6 === 0 }));
    return {
        update: (dt) =>
            list.forEach((mote) => {
                mote.sway += dt * 0.6;
                mote.blink += dt * (0.8 + mote.far);
                mote.x += Math.sin(mote.sway) * 9 * u * dt;
                mote.y -= mote.rise * dt;
                if (mote.y < -40 * u) mote.y = h + 40 * u;
            }),
        draw: (g, power = 1) =>
            lit(g, () =>
                list.forEach((mote) => {
                    const alpha = (0.35 + Math.sin(mote.blink) * 0.3) * power;
                    if (mote.big) stamp(g, soft, mote.x, mote.y, { sx: (0.5 + mote.far) * u, alpha: alpha * 0.8 });
                    else stamp(g, dot, mote.x, mote.y, { sx: (0.18 + mote.far * 0.32) * u, alpha });
                }),
                env.light,
            ),
    };
};

const SHELLS = ["peony", "double", "peony", "ring", "willow", "peony", "palm", "double"];

export const fireworksOf = (env, { colors = PARTY, from = 0.2, every = 0.62, volley = 0, until = Infinity, ground = 1 } = {}) => {
    const { w, h, u, cx, random, scale } = env;
    const rockets = [];
    const sparks = [];
    const flashes = [];
    const halos = Object.fromEntries(colors.map((color) => [color, hazeOf(color, scale * 0.5, 160, 0.75)]));
    let next = from;
    let count = 0;
    let fired = false;
    const launch = (x, color = colors[count % colors.length]) => {
        const top = h * (0.1 + random() * 0.32);
        const flight = 0.78 + random() * 0.25;
        rockets.push({ x, y: h * ground, top, vx: (random() - 0.5) * 70 * u, vy: (-2 * (h * ground - top)) / flight, pull: (2 * (h * ground - top)) / flight ** 2, color, second: colors[(count + 3) % colors.length], shell: SHELLS[(count * 3 + Math.floor(random() * 3)) % SHELLS.length], tail: 0 });
        count += 1;
    };
    const explode = (rocket) => {
        const { shell } = rocket;
        flashes.push({ x: rocket.x, y: rocket.y, color: rocket.color, life: 0 });
        const number = shell === "ring" ? 56 : shell === "palm" ? 34 : shell === "willow" ? 90 : 112;
        const reach = (290 + random() * 170) * u;
        const lean = (random() - 0.5) * 1.1;
        for (let i = 0; i < number; i += 1) {
            const angle = (i / number) * TAU * (shell === "peony" || shell === "willow" ? 7.31 : 1) + random() * 0.08;
            const inner = shell === "double" && i % 3 === 0;
            const force = shell === "ring" ? 1 : shell === "palm" ? 0.75 + (i % 2) * 0.3 : inner ? 0.42 + random() * 0.06 : Math.sqrt(1 - (random() * 1.06 - 0.06) ** 2) * (0.92 + random() * 0.1);
            const flat = shell === "ring" ? 0.42 : 1;
            const ox = Math.cos(angle) * reach * force;
            const oy = Math.sin(angle) * reach * force * flat;
            sparks.push({
                x: rocket.x, y: rocket.y,
                vx: ox * Math.cos(lean) - oy * Math.sin(lean),
                vy: ox * Math.sin(lean) + oy * Math.cos(lean),
                life: 0,
                span: shell === "willow" ? 1.9 + random() * 0.7 : 1.15 + random() * 0.5,
                drag: shell === "willow" ? 1.25 : 1.75,
                pull: (shell === "willow" ? 150 : 105) * u,
                wide: (shell === "palm" ? 3.4 : 2.1) * u,
                color: shell === "willow" ? "#ffcf6b" : inner ? rocket.second : rocket.color,
                twinkle: random() < 0.34,
                blink: random() * TAU,
                lag: shell === "willow" ? 2.1 : shell === "palm" ? 2.6 : 4.2,
                tx: rocket.x, ty: rocket.y,
            });
        }
    };
    return {
        launch,
        update: (dt, t) => {
            if (volley && !fired && t > env.impact - 0.75) {
                fired = true;
                for (let i = 0; i < volley; i += 1) launch(cx + ((i + 0.5) / volley - 0.5) * w * 0.86);
            }
            if (t > next && t < until) {
                next = t + every * (0.65 + random() * 0.8);
                const left = random() < 0.5;
                launch(w * (left ? 0.05 + random() * 0.3 : 0.65 + random() * 0.3));
            }
            for (let i = rockets.length - 1; i >= 0; i -= 1) {
                const rocket = rockets[i];
                rocket.vy += rocket.pull * dt;
                rocket.x += rocket.vx * dt;
                rocket.y += rocket.vy * dt;
                rocket.tail += dt;
                if (rocket.tail > 0.016) {
                    rocket.tail = 0;
                    sparks.push({ x: rocket.x, y: rocket.y, tx: rocket.x, ty: rocket.y, lag: 16, vx: (random() - 0.5) * 34 * u, vy: (30 + random() * 80) * u, life: 0, span: 0.5, drag: 1, pull: 60 * u, wide: 1.6 * u, color: "#ffd9a0" });
                }
                if (rocket.vy > -40 * u) {
                    explode(rocket);
                    rockets.splice(i, 1);
                }
            }
            for (let i = sparks.length - 1; i >= 0; i -= 1) {
                const spark = sparks[i];
                spark.life += dt / spark.span;
                if (spark.life >= 1) {
                    sparks[i] = sparks[sparks.length - 1];
                    sparks.pop();
                    continue;
                }
                const drag = Math.exp(-spark.drag * dt);
                spark.vx *= drag;
                spark.vy = spark.vy * drag + spark.pull * dt;
                spark.x += spark.vx * dt;
                spark.y += spark.vy * dt;
                const pull = 1 - Math.exp(-spark.lag * dt);
                spark.tx += (spark.x - spark.tx) * pull;
                spark.ty += (spark.y - spark.ty) * pull;
            }
            for (let i = flashes.length - 1; i >= 0; i -= 1) {
                flashes[i].life += dt * 1.5;
                if (flashes[i].life >= 1) flashes.splice(i, 1);
            }
        },
        flashes,
        draw: (g, t) =>
            lit(g, () => {
                flashes.forEach((flash) => stamp(g, halos[flash.color] ?? halos[colors[0]], flash.x, flash.y, { sx: 5.4 * u, alpha: (1 - flash.life) ** 2 * (flash.color === "#ffffff" ? 0.2 : 0.5) * (env.light ? 0.7 : 1) }));
                g.lineCap = "round";
                const groups = new Map();
                sparks.forEach((spark) => {
                    if (spark.twinkle && spark.life > 0.45 && Math.sin(t * 34 + spark.blink) < 0) return;
                    const level = Math.ceil((1 - spark.life ** 1.7) * 5);
                    const key = `${spark.color}|${level}|${spark.wide}`;
                    if (!groups.has(key)) groups.set(key, []);
                    groups.get(key).push(spark);
                });
                groups.forEach((list, key) => {
                    const [color, level, wide] = key.split("|");
                    g.beginPath();
                    list.forEach((spark) => {
                        g.moveTo(spark.x, spark.y);
                        g.lineTo(spark.tx, spark.ty);
                    });
                    const width = Number(wide) * (0.5 + level / 10);
                    g.strokeStyle = fade(color, (level / 5) * 0.3);
                    g.lineWidth = width * 2.9;
                    g.stroke();
                    g.strokeStyle = fade(color, (level / 5) * 0.85);
                    g.lineWidth = width;
                    g.stroke();
                    g.beginPath();
                    list.forEach((spark) => {
                        g.moveTo(spark.x, spark.y);
                        g.lineTo(lerp(spark.x, spark.tx, 0.16), lerp(spark.y, spark.ty, 0.16));
                    });
                    g.strokeStyle = fade(env.light ? mix(color, "#30104a", 0.1) : mix(color, "#ffffff", 0.75), level / 5);
                    g.lineWidth = width * 1.35;
                    g.stroke();
                });
            }, env.light),
    };
};

const extrasOf = (env) => {
    const { rank, palette, impact } = env;
    const colors = rank >= 2 ? [...palette.colors.slice(0, 4), "#ffffff", "#ffd700"] : [...palette.colors.slice(0, 3), "#ffffff"];
    const paper = rank >= 1 ? paperBits(env, rank >= 4 ? PARTY : colors) : null;
    if (paper) for (let volley = 0; volley < Math.min(4, rank); volley += 1) launchPaper(env, paper, volley, impact + volley * 0.85, 46 + rank * 12, 0.94);
    const shells = rank >= 4 ? fireworksOf(env, { colors: env.light ? DAY_PARTY : rank >= 6 ? PARTY : [palette.glow, "#ffffff", "#ffd700", palette.colors[1]], from: impact + 0.5, every: Math.max(0.34, 0.95 - rank * 0.05), volley: Math.min(7, rank) }) : null;
    return {
        update: (dt, t) => {
            shells?.update(dt, t);
            if (t > impact - 0.05) paper?.update(dt);
        },
        back: (g, t) => shells?.draw(g, t),
        front: (g, t) => (t > impact - 0.05 ? paper?.draw(g, env.h) : null),
    };
};

const classic = (env) => {
    const { w, h, u, cx, cy, scale, palette, rank, impact, light } = env;
    const pale = light && rank >= 6;
    const tone = pale ? "#a98bff" : palette.glow;
    const back = bake(w, h, 0.5, (g) => {
        if (light) {
            const wash = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.62);
            wash.addColorStop(0, "#ffffff");
            wash.addColorStop(0.3, mix(tone, "#ffffff", 0.84));
            wash.addColorStop(1, mix(tone, "#ffffff", 0.5));
            g.fillStyle = wash;
            g.fillRect(0, 0, w, h);
            if (pale)
                [["#ff8fd2", 0.08, 0.2], ["#6fd0ff", 0.92, 0.18], ["#ffd36b", 0.1, 0.85], ["#8df0c4", 0.9, 0.86]].forEach(([color, x, y]) => {
                    const spot = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, w * 0.4);
                    spot.addColorStop(0, fade(color, 0.6));
                    spot.addColorStop(1, fade(color, 0));
                    g.fillStyle = spot;
                    g.fillRect(0, 0, w, h);
                });
            return;
        }
        g.fillStyle = "#07070f";
        g.fillRect(0, 0, w, h);
        const wash = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.62);
        wash.addColorStop(0, mix("#14142a", tone, 0.4));
        wash.addColorStop(0.32, mix("#0f0f20", tone, 0.2));
        wash.addColorStop(0.7, mix("#0a0a16", tone, 0.06));
        wash.addColorStop(1, "#06060d");
        g.fillStyle = wash;
        g.fillRect(0, 0, w, h);
    });
    const size = Math.max(w, h) * 1.25;
    const rays = raysOf(env, size, light ? "#ffffff" : mix(tone, "#ffffff", 0.45), 15, light ? 0.95 : 0.3);
    const fine = raysOf(env, size, mix(tone, "#ffffff", light ? 0.1 : 0.7), 34, light ? 0.22 : 0.13);
    const motes = motesOf(env, light ? tone : mix(tone, "#ffffff", 0.4), 54);
    const burst = burstOf(env, light ? [tone, mix(tone, "#2a1450", 0.3), palette.colors[1], "#ffb21a"] : ["#ffffff", mix(tone, "#ffffff", 0.5), tone, palette.spark], { count: 110 + rank * 14, power: 1 + rank * 0.04 });
    const flare = flareOf(env, tone);
    const pool = hazeOf(light ? "#ffffff" : tone, scale * 0.5, 240, 0.7);
    const extras = extrasOf(env);
    return {
        update: (dt, t) => {
            motes.update(dt);
            burst.update(dt, t);
            extras.update(dt, t);
        },
        draw: (g, t) => {
            fill(g, env, back);
            const wake = smooth((t - 0.1) / 1.1);
            const kick = t > impact ? Math.exp(-(t - impact) * 1.9) : 0;
            lit(g, () => {
                stamp(g, rays, cx, cy, { angle: t * 0.045, sx: 0.72 + wake * 0.28 + kick * 0.08, alpha: wake * (0.62 + kick * 0.38) });
                stamp(g, fine, cx, cy, { angle: -t * 0.07, sx: 0.8 + wake * 0.2, alpha: wake * (0.6 + kick * 0.4) });
                stamp(g, pool, cx, cy + 40 * u, { sx: (4 + Math.sin(t * 1.3) * 0.15 + kick) * u, alpha: 0.42 * wake + kick * 0.3 });
            }, light);
            extras.back(g, t);
            motes.draw(g, wake);
            flare(g, t);
            burst.draw(g, t);
            extras.front(g, t);
        },
    };
};

const skylineOf = (env, floor) => {
    const { w, h, u, scale, random, light } = env;
    return bake(w, h, Math.min(1.25, scale), (g) => {
        [[light ? "#b3bdf0" : "#141a3d", 0.23, 58], [light ? "#8b97dc" : "#0b0f29", 0.15, 78]].forEach(([color, tall, wide], layer) => {
            let x = -20 * u;
            while (x < w) {
                const bw = (wide * (0.6 + random() * 0.9)) * u;
                const middle = Math.abs(x / w - 0.5) * 2;
                const bh = h * tall * (0.35 + random() * 0.75) * (0.62 + middle * 0.5);
                g.fillStyle = color;
                g.fillRect(x, floor - bh, bw + 1, bh);
                if (random() < 0.24) g.fillRect(x + bw * 0.47, floor - bh - 22 * u, 2.4 * u, 22 * u);
                if (random() < 0.3) g.fillRect(x + bw * 0.25, floor - bh - 9 * u, bw * 0.5, 9 * u);
                for (let wy = floor - bh + 9 * u; wy < floor - 8 * u; wy += 11 * u) {
                    for (let wx = x + 7 * u; wx < x + bw - 8 * u; wx += 9.5 * u) {
                        if (random() > (layer ? 0.34 : 0.2)) continue;
                        g.fillStyle = light ? `rgba(255,255,${225 + random() * 30},${0.35 + random() * 0.5})` : random() < 0.75 ? `rgba(255,${200 + random() * 40},${120 + random() * 60},${0.35 + random() * 0.55})` : `rgba(150,205,255,${0.3 + random() * 0.4})`;
                        g.fillRect(wx, wy, 3.8 * u, 5.4 * u);
                    }
                }
                x += bw + (random() < 0.2 ? 14 * u : 0);
            }
        });
    });
};

const fireworks = (env) => {
    const { w, h, u, light } = env;
    const floor = h * 0.9;
    const sky = skyOf(env, light ? [[0, "#a9d3fb"], [0.45, "#d8ebff"], [0.75, "#ffe9e2"], [0.9, "#ffd3cf"], [1, "#ffd3cf"]] : [[0, "#040717"], [0.5, "#0d1236"], [0.8, "#2a1c4d"], [0.9, "#48274f"], [1, "#0a0c20"]]);
    if (!light) starfield(env, sky.g, 190, 0.6);
    const city = skylineOf(env, floor);
    const shells = fireworksOf(env, { colors: light ? DAY_PARTY : ["#ff4d6d", "#4fd8ff", "#ffd257", "#b76bff", "#3dea8f", "#ff8c42", "#6f8bff", "#ff7ad6"], from: 0.05, every: 0.36, volley: 8, ground: 0.88 });
    const burst = burstOf(env, light ? ["#ff9d1a", "#ffc21f", "#f0305a"] : ["#fff3c4", "#ffd257", "#ffffff"]);
    const flare = flareOf(env, "#ffce5c");
    return {
        update: (dt, t) => {
            shells.update(dt, t);
            burst.update(dt, t);
        },
        draw: (g, t) => {
            fill(g, env, sky);
            shells.draw(g, t);
            fill(g, env, city);
            const water = g.createLinearGradient(0, floor, 0, h);
            water.addColorStop(0, light ? "#f3cfe0" : "#1c1a40");
            water.addColorStop(1, light ? "#b9c4f5" : "#060818");
            g.fillStyle = water;
            g.fillRect(0, floor, w, h - floor);
            lit(g, () => {
                shells.flashes.forEach((flash) => {
                    const power = (1 - flash.life) ** 2;
                    for (let i = 0; i < 9; i += 1) {
                        const y = floor + ((i + 0.5) / 9) * (h - floor);
                        const wide = (150 - i * 9) * u * (0.7 + Math.sin(t * 7 + i * 2.1) * 0.3);
                        g.fillStyle = fade(flash.color, power * 0.42 * (1 - i / 11));
                        g.fillRect(flash.x - wide / 2 + Math.sin(t * 4 + i) * 12 * u, y, wide, 2.6 * u);
                    }
                });
                for (let i = 0; i < 46; i += 1) {
                    const x = ((i * 0.6180339) % 1) * w;
                    const y = floor + 5 * u + (((i * 7) % 11) / 11) * (h - floor);
                    g.fillStyle = `rgba(${light ? "255,255,255" : "255,205,140"},${(0.1 + Math.max(0, Math.sin(t * 2.1 + i * 1.9)) * 0.22) * (light ? 2.4 : 1)})`;
                    g.fillRect(x, y, (10 + (i % 5) * 7) * u, 1.6 * u);
                }
            }, light);
            flare(g, t);
            burst.draw(g, t);
        },
    };
};

const sunrise = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact, light } = env;
    const night = skyOf(env, light ? [[0, "#b3c1f7"], [0.4, "#dcc4f2"], [0.68, "#ffcfd6"], [1, "#ffdcc4"]] : [[0, "#0d1036"], [0.4, "#2b1d55"], [0.68, "#5c2c62"], [1, "#8a4157"]]);
    if (!light) starfield(env, night.g, 150, 0.55);
    const dawn = skyOf(env, light ? [[0, "#93d2ff"], [0.26, "#c6e6ff"], [0.46, "#ffe6da"], [0.62, "#ffdba6"], [0.78, "#fff0bd"], [1, "#fffbe3"]] : [[0, "#2f4b93"], [0.24, "#7a65ae"], [0.45, "#e0798f"], [0.62, "#ffa566"], [0.78, "#ffdf95"], [1, "#fff0c0"]]);
    const [far, high, low, near] = light ? ["#f0bfcb", "#d8a7cd", "#b592cc", "#9480c4"] : ["#a65f86", "#74406f", "#472a55", "#24183a"];
    const layer = (options) => bake(w, h, Math.min(1.1, scale), (g) => options.forEach((one) => ridge(g, env, one)));
    const hills = [
        layer([{ base: h * 0.83, height: h * 0.2, rough: 0.05, color: far, seed: 3.1 }]),
        layer([{ base: h * 0.89, height: h * 0.17, rough: 0.05, color: high, seed: 8.4 }]),
        layer([{ base: h * 0.96, height: h * 0.15, rough: 0.045, color: low, seed: 14.2 }]),
        layer([{ base: h * 1.03, height: h * 0.14, rough: 0.04, color: near, seed: 21.7 }]),
    ];
    const rays = raysOf(env, Math.max(w, h) * 1.5, light ? "#fffbe6" : "#ffe9a8", 20, light ? 0.95 : 0.42);
    const halo = hazeOf(light ? "#ffd98a" : "#ffc46b", scale * 0.5, 256, 0.95);
    const disc = bake(256, 256, scale, (g) => {
        const paint = g.createRadialGradient(128, 128, 0, 128, 128, 126);
        paint.addColorStop(0, "#fffef0");
        paint.addColorStop(0.55, "#fff0a6");
        paint.addColorStop(0.9, "#ffcb57");
        paint.addColorStop(0.97, "#ffad3d");
        paint.addColorStop(1, "rgba(255,173,61,0)");
        g.fillStyle = paint;
        g.fillRect(0, 0, 256, 256);
    });
    const puff = Array.from({ length: 4 }, () =>
        bake(560, 120, scale * 0.7, (g) => {
            for (let i = 0; i < 34; i += 1) {
                const x = 110 + random() * 340;
                const reach = 1 - Math.abs(x - 280) / 230;
                const size = (26 + random() * 60) * reach + 14;
                const y = 78 - random() * 34 * reach;
                g.save();
                g.translate(x, y);
                g.scale(1.9, 0.42);
                const paint = g.createRadialGradient(0, size * 0.2, 0, 0, 0, size);
                paint.addColorStop(0, y > 62 ? (light ? "rgba(255,240,214,0.34)" : "rgba(255,226,178,0.3)") : light ? "rgba(255,255,255,0.3)" : "rgba(255,190,170,0.22)");
                paint.addColorStop(0.6, light ? "rgba(255,236,232,0.16)" : "rgba(240,150,160,0.12)");
                paint.addColorStop(1, light ? "rgba(255,222,228,0)" : "rgba(190,120,170,0)");
                g.fillStyle = paint;
                g.fillRect(-size, -size, size * 2, size * 2);
                g.restore();
            }
        }),
    );
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: random() * w, y: h * (0.08 + random() * 0.5), size: 0.7 + random() * 1.2, pace: (7 + random() * 14) * u, sprite: puff[i % 4] }));
    const birds = Array.from({ length: 9 }, (_, i) => ({ x: -60 * u - Math.abs(i - 4) * 34 * u - random() * 12 * u, y: h * 0.3 + (i - 4) * 19 * u, flap: random() * TAU, size: (8 + random() * 3) * u }));
    const motes = motesOf(env, light ? "#ffb84a" : "#ffe7ae", 34);
    const burst = burstOf(env, light ? ["#ff9d1a", "#ffc021", "#ff7a59"] : ["#ffffff", "#fff0b0", "#ffc65c"]);
    const flare = flareOf(env, "#ffd07a");
    return {
        update: (dt, t) => {
            clouds.forEach((cloud) => {
                cloud.x += cloud.pace * dt;
                if (cloud.x > w + 560 * u) cloud.x = -560 * u;
            });
            if (t > impact) birds.forEach((bird) => {
                bird.flap += dt * 9;
                bird.x += 92 * u * dt;
                bird.y += Math.sin(t * 1.1 + bird.flap * 0.1) * 5 * u * dt - 5 * u * dt;
                if (bird.x > w + 300 * u) bird.x = -200 * u;
            });
            motes.update(dt);
            burst.update(dt, t);
        },
        draw: (g, t) => {
            const rise = easeOut((t - 0.05) / (impact + 0.75));
            fill(g, env, night);
            g.save();
            g.globalAlpha *= smooth(rise * 1.05);
            fill(g, env, dawn);
            g.restore();
            const sy = lerp(h * 0.98, cy, rise);
            lit(g, () => {
                stamp(g, rays, cx, sy, { angle: t * 0.05, alpha: 0.65 * smooth((rise - 0.3) / 0.7) });
                stamp(g, halo, cx, sy, { sx: (r / 42) * (1 + Math.sin(t * 1.4) * 0.02), alpha: 0.5 + rise * 0.3 });
            }, light);
            stamp(g, disc, cx, sy, { sx: (r * 1.62) / 126 });
            clouds.forEach((cloud) => stamp(g, cloud.sprite, cloud.x, cloud.y, { sx: cloud.size * u, alpha: 0.35 + rise * 0.6 }));
            hills.forEach((hill, i) => stamp(g, hill, w / 2, h / 2 + (1 - rise) * (18 + i * 22) * u));
            g.strokeStyle = "rgba(58,30,62,0.85)";
            g.lineWidth = 2.1 * u;
            g.lineCap = "round";
            g.lineJoin = "round";
            birds.forEach((bird) => {
                const lift = Math.sin(bird.flap) * 0.6;
                g.beginPath();
                g.moveTo(bird.x - bird.size, bird.y - lift * bird.size * 0.7);
                g.quadraticCurveTo(bird.x - bird.size * 0.45, bird.y - bird.size * 0.45, bird.x, bird.y);
                g.quadraticCurveTo(bird.x + bird.size * 0.45, bird.y - bird.size * 0.45, bird.x + bird.size, bird.y - lift * bird.size * 0.7);
                g.stroke();
            });
            motes.draw(g, rise);
            flare(g, t);
            burst.draw(g, t);
        },
    };
};

const pine = (g, x, y, size, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x, y - size);
    for (let i = 1; i <= 5; i += 1) {
        const at = y - size + (size * i) / 5;
        g.lineTo(x + size * (0.055 + i * 0.045), at);
        g.lineTo(x + size * (0.02 + i * 0.022), at - size * 0.02);
    }
    for (let i = 5; i >= 1; i -= 1) {
        const at = y - size + (size * i) / 5;
        g.lineTo(x - size * (0.02 + i * 0.022), at - size * 0.02);
        g.lineTo(x - size * (0.055 + i * 0.045), at);
    }
    g.closePath();
    g.fill();
};

const aurora = (env) => {
    const { w, h, u, scale, random, impact, light } = env;
    const sky = skyOf(env, light ? [[0, "#cfe6ff"], [0.45, "#e0f5ff"], [0.8, "#edfff8"], [1, "#f6fffc"]] : [[0, "#030819"], [0.45, "#071a30"], [0.8, "#0c2f3c"], [1, "#0e3a40"]]);
    if (!light) starfield(env, sky.g, 300, 0.85);
    const land = bake(w, h, Math.min(1.25, scale), (g) => {
        ridge(g, env, { base: h * 0.9, height: h * 0.16, rough: 0.05, color: light ? "#c3e4ea" : "#0a2632", seed: 5.2 });
        const snowy = g.createLinearGradient(0, h * 0.9, 0, h);
        snowy.addColorStop(0, light ? "#ffffff" : "#1b5057");
        snowy.addColorStop(1, light ? "#d3edf0" : "#0a2430");
        g.fillStyle = snowy;
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w; x += 12 * u) g.lineTo(x, h * 0.925 + noise(x / (320 * u) + 2) * 12 * u);
        g.lineTo(w, h);
        g.fill();
        for (let i = 0; i < 120; i += 1) {
            const x = random() * w;
            const middle = Math.abs(x / w - 0.5) * 2;
            pine(g, x, h * (0.93 + random() * 0.05), (34 + random() * 66 + middle ** 2 * 96) * u, random() < 0.5 ? (light ? "#5aa39f" : "#04141c") : light ? "#7cbdb5" : "#061d26");
        }
    });
    const strip = (low, high) =>
        bake(8, 256, 1, (g) => {
            const paint = g.createLinearGradient(0, 0, 0, 256);
            paint.addColorStop(0, fade(high, 0));
            paint.addColorStop(0.3, fade(high, 0.2));
            paint.addColorStop(0.68, fade(low, 0.5));
            paint.addColorStop(0.9, fade(mix(low, "#ffffff", 0.35), 0.95));
            paint.addColorStop(0.96, fade(low, 0.45));
            paint.addColorStop(1, fade(low, 0));
            g.fillStyle = paint;
            g.fillRect(0, 0, 8, 256);
        });
    const curtains = [
        { strip: light ? strip("#14d98a", "#a56bff") : strip("#2dff9a", "#8b3cff"), y: 0.5, tall: 0.5, pace: 0.21, seed: 2.2, alpha: 0.85, wave: 0.12 },
        { strip: light ? strip("#1fc9e6", "#6f8dff") : strip("#19e3d4", "#3f6bff"), y: 0.36, tall: 0.36, pace: -0.16, seed: 9.7, alpha: 0.6, wave: 0.09 },
        { strip: light ? strip("#7ee03f", "#ff7acb") : strip("#8dff5a", "#ff4fc0"), y: 0.68, tall: 0.42, pace: 0.13, seed: 17.3, alpha: 0.42, wave: 0.1 },
    ];
    const step = 11 * u;
    const glints = Array.from({ length: 22 }, () => ({ x: random() * w, y: random() * h * 0.5, size: 0.2 + random() * 0.3, at: random() * TAU }));
    const glint = glintOf("#cfe9ff", scale);
    const pool = hazeOf("#2dffa2", scale * 0.5, 240, 0.5);
    const burst = burstOf(env, light ? ["#12b87a", "#1fc9e6", "#8f5cff", "#ff6fc0"] : ["#ffffff", "#9dffd2", "#37ff9f", "#b58cff"]);
    const flare = flareOf(env, "#4dffb0");
    const motes = motesOf(env, light ? "#3fd6a8" : "#b6ffe4", 30);
    return {
        update: (dt, t) => {
            burst.update(dt, t);
            motes.update(dt);
        },
        draw: (g, t) => {
            fill(g, env, sky);
            const wake = smooth(t / 1.5);
            const kick = t > impact ? Math.exp(-(t - impact) * 0.9) : 0;
            lit(g, () => {
                glints.forEach((one) => stamp(g, glint, one.x, one.y, { sx: one.size * u, alpha: 0.3 + Math.sin(t * 2 + one.at) * 0.4 }));
                curtains.forEach((curtain) => {
                    for (let x = -step; x < w + step; x += step) {
                        const at = x / (420 * u);
                        const drift = t * curtain.pace;
                        const fold = noise(at * 1.2 + drift * 2 + curtain.seed);
                        const shine = 0.5 + 0.5 * Math.sin(at * 9 + fold * 5 + drift * 6 + curtain.seed) * Math.cos(at * 2.4 - drift * 3);
                        const fine = 0.74 + 0.26 * Math.sin(at * 41 + t * 1.8 + fold * 9);
                        const y = h * (curtain.y + fold * curtain.wave + Math.sin(at * 1.7 + drift) * 0.05);
                        const tall = h * curtain.tall * (0.62 + shine * 0.6) * (0.45 + wake * 0.55 + kick * 0.22);
                        g.globalAlpha = clamp(curtain.alpha * (0.18 + shine * 0.82) * fine * wake * (0.8 + kick * 0.5));
                        g.drawImage(curtain.strip.image, x, y - tall, step + 0.8, tall);
                    }
                });
                g.globalAlpha = 1;
                stamp(g, pool, w / 2, h * 0.95, { sx: w / 150, sy: 0.7 * u, alpha: 0.55 * wake + kick * 0.3 });
            }, light);
            fill(g, env, land);
            motes.draw(g, 0.7 * wake);
            flare(g, t);
            burst.draw(g, t);
        },
    };
};

const PIXELS = {
    coin: ["..xxxx..", ".xooooxx", "xoowooox", "xoowooox", "xoowooox", "xoowooox", ".xooooxx", "..xxxx.."],
    heart: [".xx..xx.", "xooxxoox", "xowoooox", "xoooooox", ".xoooox.", "..xoox..", "...xx...", "........"],
    star: ["...xx...", "...oo...", "xxxoOxxx", ".xowoox.", "..xoox..", ".xooxox.", ".xx..xx.", "........"],
    gem: ["..xxxx..", ".xowwox.", "xowoooox", "xooooxox", ".xooxox.", "..xoox..", "...xx...", "........"],
    bolt: ["....xxx.", "...xox..", "..xox...", ".xoooox.", "...xox..", "..xox...", ".xx.....", "........"],
};

const PIXEL_TONES = { coin: ["#a86400", "#ffcf2e"], heart: ["#8b0a3a", "#ff3b6f"], star: ["#a05a00", "#fff04d"], gem: ["#0b5a8a", "#35d6ff"], bolt: ["#6a1b9a", "#d58bff"] };

const pixelOf = (kind, scale) =>
    bake(8, 8, scale, (g) => {
        const [edge, body] = PIXEL_TONES[kind];
        PIXELS[kind].forEach((row, y) =>
            [...row].forEach((cell, x) => {
                if (cell === ".") return;
                g.fillStyle = cell === "x" ? edge : cell === "w" ? "#ffffff" : body;
                g.fillRect(x, y, 1.02, 1.02);
            }),
        );
    });

const arcade = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact, light } = env;
    const horizon = Math.min(h * 0.8, cy + r * 1.16);
    const line = horizon / h;
    const sky = skyOf(env, light ? [[0, "#aee4ff"], [line * 0.5, "#e6dcff"], [line * 0.9, "#ffc4e6"], [line, "#fff0c2"], [line + 0.001, "#f7e0ff"], [1, "#d6c4ff"]] : [[0, "#07021c"], [line * 0.5, "#1d0747"], [line * 0.9, "#6b1277"], [line, "#ff4fa3"], [line + 0.001, "#0a0322"], [1, "#12062f"]]);
    for (let i = 0; i < 130; i += 1) {
        const size = random() < 0.2 ? 4 * u : 2.4 * u;
        sky.g.fillStyle = ["#ffffff", light ? "#ff8fd6" : "#ff9df0", light ? "#7fc4ff" : "#8ce8ff"][i % 3];
        sky.g.globalAlpha = 0.3 + random() * 0.6;
        sky.g.fillRect(random() * w, random() * horizon * 0.86, size, size);
    }
    const sunSize = r * 3.5;
    const sun = bake(sunSize, sunSize, scale, (g) => {
        const half = sunSize / 2;
        g.beginPath();
        g.arc(half, half, half * 0.98, 0, TAU);
        g.clip();
        const paint = g.createLinearGradient(0, 0, 0, sunSize);
        paint.addColorStop(0, "#fff36b");
        paint.addColorStop(0.45, "#ff9340");
        paint.addColorStop(1, "#ff2f9c");
        g.fillStyle = paint;
        g.fillRect(0, 0, sunSize, sunSize);
        g.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 9; i += 1) g.fillRect(0, sunSize * (0.44 + i * 0.066), sunSize, sunSize * (0.008 + i * 0.0045));
    });
    const halo = hazeOf(light ? "#fff6c9" : "#ff4fc8", scale * 0.5, 240, 0.8);
    const slope = light ? "#cdb0f7" : "#2a0a5e";
    const hills = bake(w, h, Math.min(1.25, scale), (g) => {
        [[-0.02, 0.3, slope], [0.72, 1.02, slope]].forEach(([from, to, color]) => {
            const points = [[from * w, horizon]];
            const count = 7;
            for (let i = 0; i <= count; i += 1) points.push([w * lerp(from, to, i / count), horizon - (i % 2 ? 0.13 + random() * 0.08 : 0.03 + random() * 0.04) * h * (from < 0 ? 1.15 - i / count : 0.15 + i / count)]);
            points.push([to * w, horizon]);
            polygon(g, points);
            g.fillStyle = color;
            g.fill();
            g.strokeStyle = light ? "#8f56e8" : "#35e8ff";
            g.lineWidth = 2 * u;
            g.stroke();
            for (let i = 2; i < points.length - 2; i += 1) {
                g.beginPath();
                g.moveTo(...points[i]);
                g.lineTo(points[i][0] + (random() - 0.5) * 50 * u, horizon);
                g.strokeStyle = light ? "rgba(143,86,232,0.35)" : "rgba(53,232,255,0.4)";
                g.lineWidth = 1.3 * u;
                g.stroke();
            }
        });
    });
    const kinds = Object.keys(PIXELS);
    const sprites = kinds.map((kind) => pixelOf(kind, Math.ceil(5 * scale)));
    const loot = Array.from({ length: 74 }, (_, i) => {
        const first = i < 46;
        const angle = -Math.PI / 2 + (random() - 0.5) * 2.7;
        const speed = (520 + random() * 760) * u;
        return { delay: first ? impact : impact + 0.4 + random() * 6, x: first ? cx : random() * w, y: first ? cy : -40 * u, vx: first ? Math.cos(angle) * speed : 0, vy: first ? Math.sin(angle) * speed : 130 * u, loop: !first, size: (2.6 + random() * 2.8) * u, sprite: sprites[i % sprites.length], step: random() * 4 };
    });
    const glow = glowOf("#fff38a", scale);
    return {
        update: (dt, t) =>
            loot.forEach((item) => {
                if (t < item.delay) return;
                item.step += dt * 7;
                item.vy += (item.loop ? 0 : 980) * u * dt;
                item.x += item.vx * dt;
                item.y += item.vy * dt;
                if (item.loop && item.y > h + 40 * u) {
                    item.y = -40 * u;
                    item.x = random() * w;
                }
            }),
        draw: (g, t) => {
            fill(g, env, sky);
            const rise = easeOut(t / (impact + 0.2));
            const kick = t > impact ? Math.exp(-(t - impact) * 2.2) : 0;
            g.save();
            g.beginPath();
            g.rect(0, 0, w, horizon);
            g.clip();
            const sy = lerp(horizon + sunSize * 0.4, cy, rise);
            lit(g, () => stamp(g, halo, cx, sy, { sx: (sunSize / 130) * (1 + kick * 0.2), alpha: 0.8 }), light);
            stamp(g, sun, cx, sy);
            g.restore();
            fill(g, env, hills);
            lit(g, () => {
                g.save();
                g.beginPath();
                g.rect(0, horizon, w, h - horizon);
                g.clip();
                (light ? [["rgba(240,60,190,0.14)", 6], ["rgba(236,64,190,0.75)", 1.6]] : [["rgba(255,61,242,0.22)", 6], ["rgba(255,120,246,0.9)", 1.6]]).forEach(([color, wide]) => {
                    g.strokeStyle = color;
                    g.beginPath();
                    for (let i = -26; i <= 26; i += 1) {
                        g.moveTo(cx + i * 26 * u, horizon);
                        g.lineTo(cx + i * 235 * u, h);
                    }
                    g.lineWidth = wide * u * 0.8;
                    g.stroke();
                    for (let i = 0; i < 15; i += 1) {
                        const z = ((i + 1 - ((t * (1.5 + kick * 5)) % 1)) / 15) ** 0.5;
                        const y = horizon + (h - horizon) * (0.045 / (z * 1.04 + 0.0035) - 0.0385) * 1.02;
                        g.beginPath();
                        g.moveTo(0, y);
                        g.lineTo(w, y);
                        g.lineWidth = wide * u * clamp((y - horizon) / (h - horizon) + 0.35);
                        g.stroke();
                    }
                });
                g.restore();
                const shine = g.createLinearGradient(0, horizon - 22 * u, 0, horizon + 22 * u);
                shine.addColorStop(0, "rgba(255,90,220,0)");
                shine.addColorStop(0.5, "rgba(255,190,240,0.85)");
                shine.addColorStop(1, "rgba(255,90,220,0)");
                g.fillStyle = shine;
                g.fillRect(0, horizon - 22 * u, w, 44 * u);
                stamp(g, glow, cx, cy, { sx: 14 * u * (1 - kick * 0.4), alpha: kick });
            }, light);
            g.imageSmoothingEnabled = false;
            loot.forEach((item) => {
                if (t < item.delay || item.y > h + 40 * u) return;
                const flip = [1, 0.62, 0.16, 0.62][Math.floor(item.step) % 4];
                const grid = 3 * u;
                stamp(g, item.sprite, Math.round(item.x / grid) * grid, Math.round(item.y / grid) * grid, { sx: item.size * flip, sy: item.size });
            });
            g.imageSmoothingEnabled = true;
        },
    };
};

const comic = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact } = env;
    const size = Math.hypot(w, h) * 1.12;
    const wheel = bake(size, size, scale * 0.6, (g) => {
        g.translate(size / 2, size / 2);
        for (let i = 0; i < 28; i += 1) {
            g.beginPath();
            g.moveTo(0, 0);
            g.arc(0, 0, size / 2, (i / 28) * TAU, ((i + 1) / 28) * TAU + 0.002);
            g.closePath();
            g.fillStyle = i % 2 ? "#ffd21f" : "#ff9d0a";
            g.fill();
        }
    });
    const dots = bake(w, h, Math.min(1.25, scale), (g) => {
        const gap = 17 * u;
        const reach = Math.hypot(w, h) * 0.52;
        for (let row = 0, y = 0; y < h + gap; y += gap * 0.86, row += 1) {
            for (let x = row % 2 ? gap / 2 : 0; x < w + gap; x += gap) {
                const far = Math.hypot(x - cx, y - cy) / reach;
                const dot = clamp((far - 0.42) / 0.6) * gap * 0.6;
                if (dot < 0.7 * u) continue;
                g.fillStyle = "#e2341d";
                g.beginPath();
                g.arc(x, y, dot, 0, TAU);
                g.fill();
            }
        }
    });
    const spikes = (count, inner, outer, wild) =>
        Array.from({ length: count * 2 }, (_, i) => {
            const angle = (i / (count * 2)) * TAU - Math.PI / 2;
            const far = i % 2 ? inner * (0.94 + random() * 0.1) : outer * (1 - wild + random() * wild * 1.6);
            return [Math.cos(angle) * far * 1.32, Math.sin(angle) * far];
        });
    const bursts = [
        { points: spikes(18, r * 1.72, r * 2.3, 0.14), paint: "#e2341d" },
        { points: spikes(18, r * 1.5, r * 2.04, 0.14), paint: "#fff7d6" },
    ];
    const speed = Array.from({ length: 5 }, () => Array.from({ length: 64 }, (_, i) => ({ angle: (i / 64) * TAU + (random() - 0.5) * 0.08, inner: 0.62 + random() * 0.34, wide: 0.007 + random() * 0.015 })));
    const bits = Array.from({ length: 34 }, () => {
        const angle = random() * TAU;
        const push = (500 + random() * 850) * u;
        return { x: cx, y: cy, vx: Math.cos(angle) * push, vy: Math.sin(angle) * push, size: (7 + random() * 15) * u, angle: random() * TAU, spin: (random() - 0.5) * 9, color: ["#ffffff", "#35b8ff", "#ff3b30", "#fff04d"][Math.floor(random() * 4)], star: random() < 0.5 };
    });
    return {
        update: (dt, t) => {
            if (t < impact) return;
            bits.forEach((bit) => {
                bit.vx *= Math.exp(-0.9 * dt);
                bit.vy = bit.vy * Math.exp(-0.9 * dt) + 760 * u * dt;
                bit.x += bit.vx * dt;
                bit.y += bit.vy * dt;
                bit.angle += bit.spin * dt;
            });
        },
        draw: (g, t) => {
            const kick = t > impact ? Math.exp(-(t - impact) * 5) * Math.cos((t - impact) * 26) : 0;
            stamp(g, wheel, cx, cy, { angle: t * 0.06 });
            fill(g, env, dots);
            const rush = t < impact ? smooth(t / 0.5) : Math.max(0.3, 1 - (t - impact) * 0.7);
            const reach = Math.hypot(w, h) * 0.62;
            g.fillStyle = "#1a1208";
            g.globalAlpha *= 0.5 + rush * 0.5;
            speed[Math.floor(t * 12) % speed.length].forEach((line, i) => {
                if (i / 64 > rush && i % 3) return;
                const from = reach * line.inner * (1.02 - rush * 0.13);
                g.beginPath();
                g.moveTo(cx + Math.cos(line.angle) * from, cy + Math.sin(line.angle) * from);
                g.lineTo(cx + Math.cos(line.angle - line.wide) * reach * 1.4, cy + Math.sin(line.angle - line.wide) * reach * 1.4);
                g.lineTo(cx + Math.cos(line.angle + line.wide) * reach * 1.4, cy + Math.sin(line.angle + line.wide) * reach * 1.4);
                g.closePath();
                g.fill();
            });
            g.globalAlpha = 1;
            const grow = t < impact ? 0.45 + easeOut(t / 0.6) * 0.3 : 0.75 + easeOut((t - impact) / 0.28) * 0.25 + kick * 0.07;
            g.lineJoin = "round";
            bursts.forEach((burst, i) => {
                g.save();
                g.translate(cx, cy + 6 * u);
                g.rotate(Math.sin(t * 1.5 + i) * 0.028 + kick * 0.03);
                g.scale(grow, grow);
                polygon(g, burst.points.map(([x, y]) => [x + 9 * u, y + 11 * u]));
                g.fillStyle = "#1a1208";
                if (!i) g.fill();
                polygon(g, burst.points);
                g.fillStyle = burst.paint;
                g.fill();
                g.strokeStyle = "#1a1208";
                g.lineWidth = 6 * u;
                g.stroke();
                g.restore();
            });
            if (t < impact) return;
            bits.forEach((bit) => {
                if (bit.y > h + 40 * u) return;
                g.save();
                g.translate(bit.x, bit.y);
                g.rotate(bit.angle);
                const points = bit.star ? Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * TAU) * bit.size * (i % 2 ? 0.45 : 1), Math.sin((i / 10) * TAU) * bit.size * (i % 2 ? 0.45 : 1)]) : [[-bit.size, bit.size * 0.6], [bit.size, bit.size * 0.4], [0, -bit.size]];
                polygon(g, points);
                g.fillStyle = bit.color;
                g.fill();
                g.strokeStyle = "#1a1208";
                g.lineWidth = 3 * u;
                g.stroke();
                g.restore();
            });
        },
    };
};

const DISCO = ["#ff3d6e", "#ffd23f", "#2fe0a6", "#4f8dff", "#c264ff", "#ff8c42"];

const disco = (env) => {
    const { w, h, u, cx, scale, random, impact, light } = env;
    const floor = h * 0.7;
    const room = skyOf(env, light ? [[0, "#f3e2ff"], [0.4, "#ffe6f7"], [0.7, "#ffd9ee"], [0.701, "#f6eaff"], [1, "#e6d6ff"]] : [[0, "#0a0220"], [0.4, "#240a4d"], [0.7, "#3c1068"], [0.701, "#0b031c"], [1, "#1a0838"]]);
    const by = Math.min(h * 0.115, 96 * u);
    const br = Math.min(h * 0.082, 68 * u);
    const beam = Object.fromEntries(DISCO.map((color) => [color, bake(180, 900, scale * 0.4, (g) => {
        const paint = g.createLinearGradient(0, 0, 0, 900);
        paint.addColorStop(0, fade(color, 0.75));
        paint.addColorStop(0.6, fade(color, 0.2));
        paint.addColorStop(1, fade(color, 0));
        for (let i = 0; i < 6; i += 1) {
            const wide = 1 - i / 6;
            polygon(g, [[90 - 5 * wide, 0], [90 + 5 * wide, 0], [90 + 88 * wide, 900], [90 - 88 * wide, 900]]);
            g.fillStyle = paint;
            g.globalAlpha = 0.2;
            g.fill();
        }
    })]));
    const spot = Object.fromEntries([...DISCO, "#ffffff"].map((color) => [color, glowOf(color, scale, 40, 0.3)]));
    const lights = Array.from({ length: 190 }, (_, i) => ({ turn: random() * TAU, tilt: (random() - 0.32) * 1.35, color: i % 4 ? DISCO[i % DISCO.length] : "#ffffff", size: 0.35 + random() * 0.4 }));
    const tiles = [];
    const rows = 8;
    const cols = 16;
    const row = (i) => floor + (h - floor) * ((i / rows) ** 1.75) * 1.06;
    const wide = (y) => 0.3 + ((y - floor) / (h - floor)) * 1.15;
    for (let i = 0; i < rows; i += 1) for (let k = 0; k < cols; k += 1) tiles.push({ i, k, tone: Math.floor(random() * DISCO.length), beat: Math.floor(random() * 4) });
    const facets = [];
    for (let a = 0; a < 13; a += 1) {
        const count = Math.max(5, Math.round(Math.sin(((a + 0.5) / 13) * Math.PI) * 26));
        for (let b = 0; b < count; b += 1) facets.push({ low: (a / 13) * Math.PI, high: ((a + 1) / 13) * Math.PI, from: (b / count) * TAU, to: ((b + 1) / count) * TAU, tone: random() });
    }
    const glint = glintOf("#ffffff", scale);
    const halo = hazeOf(light ? "#ffffff" : "#d9c4ff", scale * 0.5, 200, 0.7);
    const paper = paperBits(env, DISCO);
    launchPaper(env, paper, 0, impact, 80, 0.95);
    const burst = burstOf(env, light ? DISCO : ["#ffffff", ...DISCO]);
    return {
        update: (dt, t) => {
            burst.update(dt, t);
            if (t > impact - 0.05) paper.update(dt);
        },
        draw: (g, t) => {
            fill(g, env, room);
            const beat = Math.floor(t * 3.4);
            const pulse = 1 - ((t * 3.4) % 1);
            const wake = smooth(t / 0.9);
            tiles.forEach((tile) => {
                const y0 = row(tile.i);
                const y1 = row(tile.i + 1);
                const at = (k, y) => cx + (k / cols - 0.5) * w * 1.5 * wide(y);
                const on = (tile.beat + beat + tile.i + tile.k) % 4 === 0;
                polygon(g, [[at(tile.k, y0) + 1, y0 + 1], [at(tile.k + 1, y0) - 1, y0 + 1], [at(tile.k + 1, y1) - 2, y1 - 1.5], [at(tile.k, y1) + 2, y1 - 1.5]]);
                const color = DISCO[(tile.tone + beat) % DISCO.length];
                g.fillStyle = on ? mix(color, "#ffffff", 0.12 + pulse * 0.2) : mix(light ? "#ffffff" : "#1c0b3d", color, light ? 0.3 : 0.22);
                g.globalAlpha = wake * (on ? 0.72 : 0.85);
                g.fill();
            });
            g.globalAlpha = 1;
            lit(g, () => {
                for (let i = 0; i < 12; i += 1) {
                    const swing = Math.sin(t * 0.55 + i * 1.31) * 0.32 + ((i + 0.5) / 12 - 0.5) * 2.7;
                    const sprite = beam[DISCO[i % DISCO.length]];
                    g.save();
                    g.translate(cx, by);
                    g.rotate(-swing);
                    g.globalAlpha = wake * (0.42 + pulse * 0.2) * (light ? 0.8 : 1);
                    g.drawImage(sprite.image, -90 * u, br * 0.5, 180 * u, h * 1.25);
                    g.restore();
                }
                lights.forEach((dot) => {
                    const turn = dot.turn + t * 0.42;
                    const front = Math.cos(turn);
                    const side = Math.sin(turn);
                    const down = Math.tan(dot.tilt * 0.86);
                    const depth = 0.75 + front * 0.35;
                    const x = cx + side * w * 0.66 * depth;
                    const y = by + down * h * 0.62 * (0.8 + front * 0.2) + h * 0.12;
                    if (y < 0 || y > h) return;
                    const flat = y > floor ? 0.45 : 1;
                    stamp(g, spot[dot.color], x, y, { angle: side * 0.7, sx: dot.size * u * (1.15 + Math.abs(side) * 1.1), sy: dot.size * u * flat, alpha: wake * (0.45 + front * 0.3) });
                });
                stamp(g, halo, cx, by, { sx: (br / 100) * 3.2, alpha: 0.75 });
            }, light);
            g.fillStyle = "#8a86a8";
            g.fillRect(cx - 1.5 * u, 0, 3 * u, by - br + 2);
            g.fillStyle = light ? "#8f86bd" : "#14102a";
            g.beginPath();
            g.arc(cx, by, br, 0, TAU);
            g.fill();
            facets.forEach((facet) => {
                const turn = t * 0.85;
                const a = facet.from + turn;
                const b = facet.to + turn;
                const middle = (a + b) / 2;
                if (Math.cos(middle) < 0.02) return;
                const point = (lat, lon) => [cx + Math.sin(lat) * Math.sin(lon) * br, by - Math.cos(lat) * br];
                const lat = (facet.low + facet.high) / 2;
                const inset = 0.02;
                polygon(g, [point(facet.low + inset, a + inset), point(facet.low + inset, b - inset), point(facet.high - inset, b - inset), point(facet.high - inset, a + inset)]);
                const flash = Math.max(0, Math.sin(middle * 5 + facet.tone * 40 + lat * 7)) ** 5;
                const shade = 0.2 + Math.cos(middle - 0.5) * 0.35 + (1 - lat / Math.PI) * 0.25 + (facet.tone - 0.5) * 0.3;
                const tint = DISCO[Math.floor(facet.tone * DISCO.length + t * 1.4) % DISCO.length];
                g.fillStyle = mix(mix(light ? "#8d87ba" : "#322c55", light ? "#ffffff" : "#e8ecff", clamp(shade)), flash > 0.4 ? "#ffffff" : tint, flash > 0.4 ? flash : 0.2);
                g.fill();
            });
            lit(g, () => {
                for (let i = 0; i < 4; i += 1) {
                    const shine = Math.max(0, Math.sin(t * (1.7 + i * 0.4) + i * 2)) ** 6;
                    stamp(g, glint, cx + Math.sin(i * 2.4 + 0.6) * br * 0.62, by + Math.cos(i * 1.9) * br * 0.55, { sx: 1.3 * u * shine, alpha: shine });
                }
            });
            burst.draw(g, t);
            if (t > impact - 0.05) paper.draw(g, h);
        },
    };
};

const warp = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact, light } = env;
    const space = bake(w, h, 0.5, (g) => {
        g.fillStyle = light ? "#f1f7ff" : "#02030d";
        g.fillRect(0, 0, w, h);
        [["#1d3cff", 0.2, 0.25, 0.42], ["#7a22e0", 0.82, 0.3, 0.4], ["#0fb6d9", 0.7, 0.85, 0.36], ["#c0287a", 0.16, 0.86, 0.3]].forEach(([color, x, y, size]) => {
            for (let i = 0; i < 9; i += 1) {
                const px = (x + (random() - 0.5) * 0.24) * w;
                const py = (y + (random() - 0.5) * 0.24) * h;
                const reach = size * w * (0.35 + random() * 0.55);
                const paint = g.createRadialGradient(px, py, 0, px, py, reach);
                paint.addColorStop(0, fade(color, 0.09));
                paint.addColorStop(1, fade(color, 0));
                g.fillStyle = paint;
                g.fillRect(0, 0, w, h);
            }
        });
        if (!light) starfield(env, g, 240);
    });
    const tones = light ? ["#2f74ff", "#18b0e6", "#8a55ff", "#ff5cae"] : ["#ffffff", "#bfe0ff", "#7fb8ff", "#c9b0ff"];
    const place = (star, z) => {
        const angle = random() * TAU;
        const far = (0.12 + random() ** 0.7 * 1.25) * w * 0.5;
        star.x = Math.cos(angle) * far;
        star.y = Math.sin(angle) * far;
        star.z = z;
    };
    const list = Array.from({ length: 560 }, (_, i) => {
        const star = { tone: tones[i % tones.length], wide: (0.8 + random() * 1.9) * u };
        place(star, 0.05 + random() * 0.95);
        return star;
    });
    const flare = flareOf(env, "#6fa8ff");
    const burst = burstOf(env, light ? tones : ["#ffffff", "#bfe0ff", "#7fb8ff"], { count: 130, power: 1.25 });
    const tunnel = hazeOf(light ? "#ffffff" : "#4f86ff", scale * 0.5, 240, 0.8);
    const speedAt = (t) => (t < impact ? 0.12 + (t / impact) ** 3 * 2.9 : 0.13 + 2.7 * Math.exp(-(t - impact) * 2.4));
    return {
        update: (dt, t) => {
            const speed = speedAt(t);
            list.forEach((star) => {
                star.z -= speed * dt;
                if (star.z <= 0.03) place(star, 1);
            });
            burst.update(dt, t);
        },
        draw: (g, t) => {
            fill(g, env, space);
            const speed = speedAt(t);
            const length = 0.012 + speed * 0.075;
            lit(g, () => {
                stamp(g, tunnel, cx, cy, { sx: (r / 60) * (1 + speed * 0.3), alpha: 0.35 + clamp(speed / 3) * 0.5 });
                g.lineCap = "round";
                const groups = new Map();
                list.forEach((star) => {
                    const near = 0.17 / star.z;
                    const x = cx + star.x * near;
                    const y = cy + star.y * near;
                    if (x < -60 * u || x > w + 60 * u || y < -60 * u || y > h + 60 * u) return;
                    const before = 0.17 / (star.z + length);
                    const bright = Math.ceil(clamp(1.12 - star.z) * 5);
                    if (!bright) return;
                    const key = `${star.tone}|${bright}`;
                    if (!groups.has(key)) groups.set(key, []);
                    groups.get(key).push([x, y, cx + star.x * before, cy + star.y * before]);
                });
                groups.forEach((lines, key) => {
                    const [tone, bright] = key.split("|");
                    g.beginPath();
                    lines.forEach(([x, y, bx, by]) => {
                        g.moveTo(x, y);
                        g.lineTo(bx, by);
                    });
                    g.strokeStyle = fade(tone, bright / 5);
                    g.lineWidth = (0.6 + bright * 0.42) * u;
                    g.stroke();
                });
            }, light);
            flare(g, t);
            burst.draw(g, t);
        },
    };
};

const cloudsOn = ({ w, u, random }, g, bottom) => {
    for (let i = 0; i < 7; i += 1) {
        const x = ((i + random() * 0.8) / 7) * w;
        const y = bottom * (0.12 + random() * 0.72);
        const wide = Math.min((90 + random() * 90) * u, w * 0.13);
        for (let k = 0; k < 9; k += 1) {
            const part = (k / 8 - 0.5) * 2;
            const size = wide * (0.42 - Math.abs(part) * 0.2) * (0.8 + random() * 0.4);
            const px = x + part * wide;
            const py = y - size * 0.3 * random();
            const paint = g.createRadialGradient(px, py, 0, px, py, size);
            paint.addColorStop(0, "rgba(255,255,255,0.75)");
            paint.addColorStop(0.55, "rgba(255,255,255,0.42)");
            paint.addColorStop(1, "rgba(255,255,255,0)");
            g.fillStyle = paint;
            g.fillRect(px - size, py - size, size * 2, size * 2);
        }
    }
};

const stadium = (env) => {
    const { w, h, u, cx, scale, random, impact, palette, light } = env;
    const field = h * 0.76;
    const night = skyOf(env, light ? [[0, "#6cc0ff"], [0.42, "#b9e3ff"], [0.76, "#eefaff"], [1, "#d3f0d0"]] : [[0, "#050a1c"], [0.45, "#0f2145"], [0.76, "#274a72"], [1, "#0a1a14"]]);
    if (light) cloudsOn(env, night.g, h * 0.36);
    else starfield(env, night.g, 90, 0.3);
    const crowdTones = ["#e9edf7", "#c0392b", "#2f6fd6", "#e8b923", "#6d7a94", "#f2f2f2", "#43506b"];
    const bowl = bake(w, h, Math.min(1.25, scale), (g) => {
        const edge = (x, y, bend) => y - ((x / w - 0.5) * 2) ** 2 * bend * h;
        [{ top: 0.46, bottom: 0.6, bend: 0.13 }, { top: 0.63, bottom: 0.765, bend: 0.1 }].forEach((tier) => {
            g.beginPath();
            for (let x = 0; x <= w; x += 20 * u) g.lineTo(x, edge(x, tier.top * h, tier.bend));
            for (let x = w; x >= -20 * u; x -= 20 * u) g.lineTo(x, edge(x, tier.bottom * h, tier.bend));
            g.closePath();
            g.fillStyle = light ? "#6f8ac0" : "#121a2e";
            g.fill();
            for (let y = tier.top * h + 7 * u; y < tier.bottom * h - 3 * u; y += 7 * u) {
                for (let x = random() * 7 * u; x < w; x += (6.4 + random() * 2) * u) {
                    if (random() < 0.12) continue;
                    const at = edge(x, y, tier.bend) + (random() - 0.5) * 2.4 * u;
                    const tone = crowdTones[Math.floor(random() ** 1.3 * crowdTones.length)];
                    g.fillStyle = light ? mix(tone, "#3d5488", random() * 0.3) : mix(tone, "#0a1122", 0.45 + random() * 0.32);
                    g.beginPath();
                    g.arc(x, at, 2.3 * u, 0, TAU);
                    g.fill();
                    g.fillRect(x - 2.6 * u, at + 1.7 * u, 5.2 * u, 3.6 * u);
                }
            }
            g.strokeStyle = light ? "#eaf2ff" : "#3b5078";
            g.lineWidth = 3.4 * u;
            g.beginPath();
            for (let x = 0; x <= w + 20 * u; x += 20 * u) g.lineTo(x, edge(x, tier.bottom * h, tier.bend));
            g.stroke();
        });
        g.strokeStyle = light ? "#ffffff" : "#cfe0ff";
        g.lineWidth = 5 * u;
        g.beginPath();
        for (let x = 0; x <= w + 20 * u; x += 20 * u) g.lineTo(x, edge(x, 0.455 * h, 0.13));
        g.stroke();
        for (let i = 0; i < 18; i += 1) {
            const band = (y, k) => [cx + (k / 9 - 1) * w * lerp(0.42, 1.15, (y - field) / (h - field)), y];
            polygon(g, [band(field, i), band(field, i + 1), band(h, i + 1), band(h, i)]);
            g.fillStyle = i % 2 ? (light ? "#45b85f" : "#1f7a37") : light ? "#59cb72" : "#29934a";
            g.fill();
        }
        const shade = g.createLinearGradient(0, field, 0, h);
        shade.addColorStop(0, `rgba(6,30,16,${light ? 0.12 : 0.45})`);
        shade.addColorStop(0.35, "rgba(6,30,16,0)");
        shade.addColorStop(1, `rgba(4,18,10,${light ? 0.1 : 0.55})`);
        g.fillStyle = shade;
        g.fillRect(0, field, w, h - field);
        g.strokeStyle = "rgba(255,255,255,0.72)";
        g.lineWidth = 3.4 * u;
        g.beginPath();
        g.ellipse(cx, field + (h - field) * 0.62, w * 0.15, (h - field) * 0.32, 0, 0, TAU);
        g.moveTo(0, field + 5 * u);
        g.lineTo(w, field + 5 * u);
        g.moveTo(cx, field + 5 * u);
        g.lineTo(cx, h);
        g.stroke();
    });
    const masts = [0.075, 0.925].flatMap((x) => [{ x: x * w, y: h * 0.2, size: 1 }]).concat([0.27, 0.73].map((x) => ({ x: x * w, y: h * 0.13, size: 0.72 })));
    const rig = bake(210, 150, scale, (g) => {
        g.fillStyle = light ? "#8ea2cc" : "#28344f";
        g.fillRect(8, 14, 194, 116);
        for (let y = 0; y < 4; y += 1)
            for (let x = 0; x < 6; x += 1) {
                const px = 28 + x * 31;
                const py = 30 + y * 28;
                const paint = g.createRadialGradient(px, py, 0, px, py, 13);
                paint.addColorStop(0, "#ffffff");
                paint.addColorStop(0.55, "#fffbe0");
                paint.addColorStop(1, "#c9d6ee");
                g.fillStyle = paint;
                g.beginPath();
                g.arc(px, py, 12, 0, TAU);
                g.fill();
            }
    });
    const halo = hazeOf("#e6f0ff", scale * 0.5, 240, 0.9);
    const cone = bake(300, 1000, scale * 0.4, (g) => {
        const paint = g.createLinearGradient(0, 0, 0, 1000);
        paint.addColorStop(0, "rgba(240,247,255,0.85)");
        paint.addColorStop(0.5, "rgba(220,236,255,0.24)");
        paint.addColorStop(1, "rgba(220,236,255,0)");
        g.fillStyle = paint;
        g.globalAlpha = 0.17;
        for (let i = 0; i < 8; i += 1) {
            const wide = 1 - i / 8;
            polygon(g, [[150 - 14 * wide, 0], [150 + 14 * wide, 0], [150 + 148 * wide, 1000], [150 - 148 * wide, 1000]]);
            g.fill();
        }
    });
    const glint = glintOf("#eaf3ff", scale);
    const cameras = [];
    const paper = paperBits(env, [...palette.colors.slice(0, 3), "#ffffff", "#ffd700", "#e63946"]);
    [0, 0.9].forEach((delay, i) => launchPaper(env, paper, i, impact + delay, 105, 0.98));
    const burst = burstOf(env, light ? ["#ffae1a", "#ffd02e", "#ff6a3d"] : ["#ffffff", "#fff3c4", "#ffd257"]);
    const flare = flareOf(env, light ? "#fff0b8" : "#dbe9ff");
    return {
        update: (dt, t) => {
            burst.update(dt, t);
            if (t > impact - 0.05) paper.update(dt);
            const rush = t > impact - 0.2 ? 46 * Math.exp(-(t - impact) * 1.1) + 7 : 5;
            if (random() < rush * dt) {
                const x = random() * w;
                const y = (random() < 0.5 ? 0.47 + random() * 0.12 : 0.64 + random() * 0.11) * h;
                cameras.push({ x, y: y - ((x / w - 0.5) * 2) ** 2 * 0.115 * h, life: 0, size: 0.5 + random() * 0.7 });
            }
            for (let i = cameras.length - 1; i >= 0; i -= 1) {
                cameras[i].life += dt * 5;
                if (cameras[i].life > 1) cameras.splice(i, 1);
            }
        },
        draw: (g, t) => {
            fill(g, env, night);
            fill(g, env, bowl);
            masts.forEach((mast, i) => {
                const on = smooth((t - 0.12 - i * 0.16) / 0.1) * (0.8 + 0.2 * smooth((t - 0.3 - i * 0.16) / 0.2));
                g.fillStyle = light ? "#8ea2cc" : "#1b2740";
                g.fillRect(mast.x - 5 * u * mast.size, mast.y, 10 * u * mast.size, h * 0.34);
                stamp(g, rig, mast.x, mast.y, { sx: 0.82 * u * mast.size, alpha: 0.35 + on * 0.65 });
                lit(g, () => {
                    stamp(g, halo, mast.x, mast.y, { sx: 3.1 * u * mast.size, alpha: on * (light ? 0.22 : 0.75) });
                    if (light) return;
                    [-1, 1].forEach((side) => {
                        const toward = Math.atan2(cx - mast.x, h * 0.62);
                        g.save();
                        g.translate(mast.x, mast.y);
                        g.rotate(-toward * 0.8 + side * 0.17 + Math.sin(t * 0.7 + i * 1.9 + side) * 0.16);
                        g.globalAlpha = on * 0.62;
                        g.drawImage(cone.image, -150 * u * mast.size * 1.25, 0, 300 * u * mast.size * 1.25, h * 1.05);
                        g.restore();
                    });
                });
            });
            lit(g, () => cameras.forEach((camera) => stamp(g, glint, camera.x, camera.y, { sx: camera.size * u * 1.25, alpha: 1 - camera.life })));
            flare(g, t);
            burst.draw(g, t);
            if (t > impact - 0.05) paper.draw(g, h);
        },
    };
};

const vortex = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact, light } = env;
    const reach = Math.hypot(w, h) * 0.55;
    const deep = bake(w, h, 0.5, (g) => {
        g.fillStyle = light ? "#d9ccff" : "#04010f";
        g.fillRect(0, 0, w, h);
        const wash = g.createRadialGradient(cx, cy, r, cx, cy, reach);
        wash.addColorStop(0, light ? "#ffffff" : "#3a0f6e");
        wash.addColorStop(0.4, light ? "#f6eaff" : "#1d0a47");
        wash.addColorStop(1, light ? "#d9ccff" : "#04010f");
        g.fillStyle = wash;
        g.fillRect(0, 0, w, h);
        if (!light) starfield(env, g, 180);
    });
    const arms = bake(1200, 1200, scale * 0.75, (g) => {
        g.translate(600, 600);
        if (!light) g.globalCompositeOperation = "lighter";
        for (let i = 0; i < 430; i += 1) {
            const part = random() ** 0.7;
            const arm = Math.floor(random() * 3);
            const angle = (arm / 3) * TAU + part * 5.4 + (random() + random() - 1) * (0.55 - part * 0.2);
            const far = 105 + part * 490;
            const size = (44 + random() * 78) * (0.5 + part * 0.7);
            const color = ["#ff4fc6", "#8a5cff", "#19cfff"][arm];
            const x = Math.cos(angle) * far;
            const y = Math.sin(angle) * far;
            const paint = g.createRadialGradient(x, y, 0, x, y, size);
            paint.addColorStop(0, fade(color, 0.17 * (1.1 - part)));
            paint.addColorStop(0.5, fade(color, 0.06 * (1.1 - part)));
            paint.addColorStop(1, fade(color, 0));
            g.fillStyle = paint;
            g.fillRect(x - size, y - size, size * 2, size * 2);
        }
    });
    const tones = light ? ["#ff3db4", "#7a4dff", "#12a8e0", "#ffa51f"] : ["#ff7ad6", "#a58bff", "#5fe3ff", "#ffffff"];
    const list = Array.from({ length: 460 }, (_, i) => ({ far: r + random() ** 0.8 * reach, angle: random() * TAU, tone: tones[i % 4], wide: (0.9 + random() * 2) * u, pace: 0.8 + random() * 0.5 }));
    const ring = hazeOf("#ff86dc", scale * 0.5, 240, 0.9);
    const flare = flareOf(env, "#c86bff");
    const burst = burstOf(env, light ? tones : ["#ffffff", ...tones], { count: 150, power: 1.2 });
    let spin = 0;
    return {
        update: (dt, t) => {
            const hurry = t < impact ? 1 + (t / impact) ** 2 * 3.4 : 1 + 2 * Math.exp(-(t - impact) * 2);
            spin += dt * 0.2 * hurry;
            const push = t > impact ? 1500 * u * Math.exp(-(t - impact) * 4.5) : 0;
            list.forEach((one) => {
                const near = r / one.far;
                one.angle += near ** 0.85 * 1.7 * one.pace * hurry * dt;
                one.far += (push - (26 + 75 * near) * u * hurry) * dt;
                if (one.far < r * 1.02 || one.far > reach * 1.35) {
                    one.far = reach * (0.75 + random() * 0.35);
                    one.angle = random() * TAU;
                }
            });
            burst.update(dt, t);
        },
        draw: (g, t) => {
            fill(g, env, deep);
            const wake = smooth(t / 0.9);
            const kick = t > impact ? Math.exp(-(t - impact) * 2) : 0;
            lit(g, () => {
                stamp(g, arms, cx, cy, { angle: spin * 1.6, sx: (reach * 2) / 1150, alpha: wake });
                stamp(g, arms, cx, cy, { angle: spin * 2.7 + 1, sx: (reach * 1.1) / 1150, alpha: wake * 0.9 });
                g.lineCap = "round";
                const groups = new Map();
                list.forEach((one) => {
                    const near = clamp(r / one.far + 0.12);
                    const bright = Math.max(1, Math.round((0.25 + near * 0.8) * 5));
                    const key = `${one.tone}|${bright}`;
                    if (!groups.has(key)) groups.set(key, []);
                    groups.get(key).push([one, 0.05 + near * 0.3]);
                });
                groups.forEach((group, key) => {
                    const [tone, bright] = key.split("|");
                    g.beginPath();
                    group.forEach(([one, trail]) => {
                        g.moveTo(cx + Math.cos(one.angle - trail) * one.far, cy + Math.sin(one.angle - trail) * one.far);
                        g.arc(cx, cy, one.far, one.angle - trail, one.angle);
                    });
                    g.strokeStyle = fade(tone, Math.min(1, bright / 5) * wake);
                    g.lineWidth = (0.7 + bright * 0.36) * u * (light ? 1.5 : 1);
                    g.stroke();
                });
                stamp(g, ring, cx, cy, { sx: (r / 62) * (1 + Math.sin(t * 2) * 0.03 + kick * 0.3), alpha: 0.85 });
            }, light);
            flare(g, t);
            burst.draw(g, t);
        },
    };
};

const ink = (env) => {
    const { w, h, u, cx, cy, r, scale, random, impact } = env;
    const paper = bake(w, h, Math.min(1.25, scale), (g) => {
        g.fillStyle = "#f3ead6";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i += 1) {
            g.strokeStyle = random() < 0.5 ? "rgba(150,120,70,0.085)" : "rgba(255,255,255,0.32)";
            g.lineWidth = (0.6 + random()) * u;
            const x = random() * w;
            const y = random() * h;
            const angle = random() * TAU;
            const length = (12 + random() * 44) * u;
            g.beginPath();
            g.moveTo(x, y);
            g.quadraticCurveTo(x + Math.cos(angle) * length * 0.5 + (random() - 0.5) * 14 * u, y + Math.sin(angle) * length * 0.5, x + Math.cos(angle) * length, y + Math.sin(angle) * length);
            g.stroke();
        }
        [[h * 0.86, h * 0.24, 0.13, 2.4], [h * 0.95, h * 0.2, 0.2, 7.3], [h * 1.03, h * 0.17, 0.34, 12.8]].forEach(([base, height, dark, seed]) => {
            const wash = bake(w, h, 1, (p) => {
                ridge(p, env, { base, height, rough: 0.05, color: "#1b1a18", seed });
                p.globalCompositeOperation = "destination-in";
                const mask = p.createLinearGradient(0, base - height, 0, base + h * 0.05);
                mask.addColorStop(0, `rgba(0,0,0,${dark * 2})`);
                mask.addColorStop(0.45, `rgba(0,0,0,${dark})`);
                mask.addColorStop(1, "rgba(0,0,0,0)");
                p.fillStyle = mask;
                p.fillRect(0, 0, w, h);
            });
            g.drawImage(wash.image, 0, 0, w, h);
        });
        const edge = g.createRadialGradient(cx, h / 2, h * 0.35, cx, h / 2, w * 0.66);
        edge.addColorStop(0, "rgba(120,86,40,0)");
        edge.addColorStop(1, "rgba(120,86,40,0.3)");
        g.fillStyle = edge;
        g.fillRect(0, 0, w, h);
    });
    const sheet = bake(w, h, Math.min(1.25, scale), () => {});
    const strokes = [
        { from: 0.12, time: 0.95, wide: r * 0.36, bristles: 70, color: "18,17,16", path: (p) => { const a = 2.02 + p * TAU * 0.86; const far = r * (1.5 + Math.sin(p * 5) * 0.03); return [cx + Math.cos(a) * far, cy + Math.sin(a) * far, a + Math.PI / 2]; } },
        { from: 0.34, time: 0.5, wide: 44 * u, bristles: 40, color: "18,17,16", path: (p) => { const x = lerp(w * 0.03, w * 0.26, p); return [x, h * 0.2 - Math.sin(p * 2.6) * 46 * u, -0.25 + p * 0.6]; } },
        { from: 0.62, time: 0.4, wide: 20 * u, bristles: 26, color: "178,28,40", path: (p) => [lerp(w * 0.05, w * 0.2, p), h * 0.29 - p * 12 * u, -0.08] },
        { from: 0.5, time: 0.5, wide: 38 * u, bristles: 36, color: "18,17,16", path: (p) => [lerp(w * 0.98, w * 0.77, p), h * 0.66 + Math.sin(p * 2.8) * 36 * u, 2.9 + p * 0.5] },
    ].map((stroke) => ({ ...stroke, at: 0, hairs: Array.from({ length: stroke.bristles }, () => ({ off: (random() + random() - 1) * 1.05, dry: 0.45 + random() * 0.75, wide: (0.8 + random() * 2.6) * u, alpha: 0.35 + random() * 0.6 })) }));
    const paintStroke = (stroke, upTo) => {
        const g = sheet.g;
        const steps = Math.ceil((upTo - stroke.at) * 90);
        g.lineCap = "round";
        for (let i = 0; i < steps; i += 1) {
            const a = stroke.at + ((upTo - stroke.at) * i) / steps;
            const b = stroke.at + ((upTo - stroke.at) * (i + 1)) / steps + 0.004;
            const [ax, ay, at] = stroke.path(a);
            const [bx, by, bt] = stroke.path(b);
            const press = 0.42 + Math.sin(Math.min(1, a * 1.12 + 0.16) * Math.PI) * 0.6;
            stroke.hairs.forEach((hair) => {
                if (a > hair.dry && random() < (a - hair.dry) * 3.4) return;
                const side = hair.off * stroke.wide * 0.5 * press;
                g.strokeStyle = `rgba(${stroke.color},${hair.alpha * (1 - Math.max(0, a - 0.65) * 0.7)})`;
                g.lineWidth = hair.wide * press * 1.25;
                g.beginPath();
                g.moveTo(ax + Math.cos(at + Math.PI / 2) * side, ay + Math.sin(at + Math.PI / 2) * side);
                g.lineTo(bx + Math.cos(bt + Math.PI / 2) * side, by + Math.sin(bt + Math.PI / 2) * side);
                g.stroke();
            });
        }
        stroke.at = upTo;
    };
    const drops = Array.from({ length: 58 }, (_, i) => {
        const angle = random() * TAU;
        const far = r * (1.45 + random() ** 2 * 3.1);
        return { x: cx + Math.cos(angle) * far * 1.25, y: cy + Math.sin(angle) * far * 0.85, angle, size: (2 + random() ** 3 * 21) * u, at: impact + random() * 0.24 + (far / r) * 0.035, color: i % 9 ? "18,17,16" : "178,28,40", lobes: Array.from({ length: 12 }, () => 0.75 + random() * 0.5) };
    });
    const paintDrop = (drop) => {
        const g = sheet.g;
        g.fillStyle = `rgba(${drop.color},0.88)`;
        g.beginPath();
        drop.lobes.forEach((lobe, i) => {
            const a = (i / 12) * TAU;
            const b = ((i + 0.5) / 12) * TAU;
            const next = drop.lobes[(i + 1) % 12];
            if (!i) g.moveTo(drop.x + Math.cos(a) * drop.size * lobe, drop.y + Math.sin(a) * drop.size * lobe);
            g.quadraticCurveTo(drop.x + Math.cos(b) * drop.size * lobe * 1.12, drop.y + Math.sin(b) * drop.size * lobe * 1.12, drop.x + Math.cos(((i + 1) / 12) * TAU) * drop.size * next, drop.y + Math.sin(((i + 1) / 12) * TAU) * drop.size * next);
        });
        g.fill();
        for (let i = 1; i < 4; i += 1) {
            g.beginPath();
            g.arc(drop.x + Math.cos(drop.angle) * drop.size * (1.1 + i * 0.75), drop.y + Math.sin(drop.angle) * drop.size * (1.1 + i * 0.75), (drop.size * 0.26) / i, 0, TAU);
            g.fill();
        }
    };
    const petals = Array.from({ length: 26 }, () => ({ x: random() * w * 1.2, y: -random() * h, size: (5 + random() * 6) * u, sway: random() * TAU, angle: random() * TAU, pace: (34 + random() * 42) * u }));
    return {
        update: (dt, t) => {
            strokes.forEach((stroke) => {
                const p = clamp((t - stroke.from) / stroke.time);
                const eased = p * p * (3 - 2 * p);
                if (eased > stroke.at) paintStroke(stroke, eased);
            });
            drops.forEach((drop) => {
                if (drop.done || t < drop.at) return;
                drop.done = true;
                paintDrop(drop);
            });
            petals.forEach((petal) => {
                petal.sway += dt * 1.5;
                petal.angle += dt * 0.9;
                petal.x += (Math.sin(petal.sway) * 34 * u - 22 * u) * dt;
                petal.y += petal.pace * dt;
                if (petal.y > h + 20 * u) {
                    petal.y = -20 * u;
                    petal.x = random() * w * 1.15;
                }
            });
        },
        draw: (g) => {
            fill(g, env, paper);
            fill(g, env, sheet);
            petals.forEach((petal) => {
                if (petal.y < -20 * u) return;
                g.save();
                g.translate(petal.x, petal.y);
                g.rotate(petal.angle);
                g.scale(1, 0.45 + Math.abs(Math.sin(petal.sway)) * 0.5);
                g.fillStyle = "rgba(214,74,92,0.78)";
                g.beginPath();
                g.moveTo(0, petal.size);
                g.bezierCurveTo(-petal.size * 1.1, petal.size * 0.1, -petal.size * 0.7, -petal.size, 0, -petal.size * 0.62);
                g.bezierCurveTo(petal.size * 0.7, -petal.size, petal.size * 1.1, petal.size * 0.1, 0, petal.size);
                g.fill();
                g.restore();
            });
        },
    };
};

export const LEVEL_SHOWS = { classic, fireworks, sunrise, aurora, arcade, comic, disco, warp, stadium, vortex, ink };
