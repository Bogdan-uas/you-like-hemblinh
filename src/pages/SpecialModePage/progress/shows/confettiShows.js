import { COIN_FRAMES, FLAKE_KINDS, GEM_KINDS, balloonOf, coinsOf, drawPlane, flakeOf, gemOf, heartOf, starOf } from "./confettiArt.js";
import { TAU, bake, clamp, easeOut, fade, glintOf, glowOf, mix, noise, smooth, stamp } from "./paint.js";

const PARTY = ["#ff4d6d", "#ffd23f", "#2fd6a3", "#4f8dff", "#b76bff", "#ff8c42"];

export const paperBits = ({ random, u }, colors) => {
    const bits = [];
    const add = (x, y, vx, vy, delay = 0) => {
        const color = colors[Math.floor(random() * colors.length)];
        bits.push({
            x, y, vx, vy, delay,
            front: color,
            back: mix(color, "#1a1030", 0.34),
            w: (8 + random() * 7) * u,
            h: (11 + random() * 10) * u,
            round: random() < 0.22,
            angle: random() * TAU,
            spin: (random() - 0.5) * 7,
            tilt: random() * TAU,
            flip: (5 + random() * 9) * (random() < 0.5 ? -1 : 1),
            sway: (18 + random() * 34) * u,
            pace: 2 + random() * 2.4,
            fall: (105 + random() * 95) * u,
            age: random() * 10,
        });
    };
    const update = (dt) => {
        bits.forEach((bit) => {
            if (bit.delay > 0) {
                bit.delay -= dt;
                return;
            }
            const drag = Math.exp(-1.9 * dt);
            bit.age += dt;
            bit.vx *= drag;
            bit.vy = bit.vy < 0 ? bit.vy * drag + 620 * u * dt : bit.vy + (bit.fall - bit.vy) * Math.min(1, 3 * dt);
            bit.x += (bit.vx + Math.sin(bit.age * bit.pace) * bit.sway) * dt;
            bit.y += bit.vy * dt;
            bit.angle += bit.spin * dt * 0.6;
            bit.tilt += bit.flip * dt;
        });
    };
    const draw = (g, h) => {
        bits.forEach((bit) => {
            if (bit.delay > 0 || bit.y > h + 30 * u) return;
            const face = Math.cos(bit.tilt);
            const cos = Math.cos(bit.angle);
            const sin = Math.sin(bit.angle);
            const squeeze = Math.max(0.08, Math.abs(face));
            g.save();
            g.transform(cos, sin, -sin * squeeze, cos * squeeze, bit.x, bit.y);
            g.fillStyle = face > 0 ? bit.front : bit.back;
            if (bit.round) {
                g.beginPath();
                g.arc(0, 0, bit.w * 0.55, 0, TAU);
                g.fill();
            } else g.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
            g.restore();
        });
    };
    return { add, update, draw, bits };
};

const cannons = (env, bits, volley, delay, count, power = 1) => {
    const { w, h, u, random } = env;
    for (let i = 0; i < count; i += 1) {
        const left = i % 2 === 0;
        const angle = -Math.PI / 2 + (left ? 1 : -1) * (0.1 + random() ** 0.8 * 0.92);
        const speed = (0.5 + random() * 0.8) * (h * 1.45 + Math.min(w, h * 2.2) * 0.42) * power;
        bits.add(left ? -6 * u : w + 6 * u, h * 0.98, Math.cos(angle) * speed, Math.sin(angle) * speed, delay + random() * 0.16);
    }
};

const STREAMER_POINTS = 22;

const streamersOf = (env, colors) => {
    const { u, random } = env;
    const list = [];
    const add = (x, y, angle, speed, delay) => {
        const color = colors[list.length % colors.length];
        const gap = (13 + random() * 5) * u;
        list.push({
            delay, gap, color,
            back: mix(color, "#160a2a", 0.36),
            light: mix(color, "#ffffff", 0.4),
            width: (12 + random() * 6) * u,
            curl: random() * TAU,
            twist: 0.62 + random() * 0.3,
            pace: 2.4 + random() * 2,
            points: Array.from({ length: STREAMER_POINTS }, (_, i) => {
                const part = 1 - (i / STREAMER_POINTS) * 0.62;
                const wide = angle + (random() - 0.5) * 0.1;
                return { x: x - Math.cos(angle) * i * 0.6, y: y - Math.sin(angle) * i * 0.6, vx: Math.cos(wide) * speed * part, vy: Math.sin(wide) * speed * part };
            }),
        });
    };
    const update = (dt, t) => {
        list.forEach((ribbon) => {
            if (ribbon.delay > 0) {
                ribbon.delay -= dt;
                return;
            }
            const drag = Math.exp(-1.75 * dt);
            ribbon.curl += ribbon.pace * dt;
            ribbon.points.forEach((p, i) => {
                p.vx = p.vx * drag + Math.sin(ribbon.curl * 1.4 + i * 0.55) * 190 * u * dt;
                p.vy = p.vy < 0 ? p.vy * drag + 560 * u * dt : p.vy + (168 * u - p.vy) * Math.min(1, 2.6 * dt);
                p.px = p.x;
                p.py = p.y;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
            });
            for (let pass = 0; pass < 3; pass += 1) {
                for (let i = 1; i < STREAMER_POINTS; i += 1) {
                    const a = ribbon.points[i - 1];
                    const b = ribbon.points[i];
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const far = Math.hypot(dx, dy) || 1;
                    if (far <= ribbon.gap) continue;
                    const pull = ((far - ribbon.gap) / far) * 0.5;
                    a.x += dx * pull;
                    a.y += dy * pull;
                    b.x -= dx * pull;
                    b.y -= dy * pull;
                }
            }
            ribbon.points.forEach((p) => {
                p.vx = p.vx * 0.4 + ((p.x - p.px) / dt) * 0.6;
                p.vy = p.vy * 0.4 + ((p.y - p.py) / dt) * 0.6;
            });
        });
        return t;
    };
    const draw = (g, h) => {
        g.lineJoin = "round";
        list.forEach((ribbon) => {
            if (ribbon.delay > 0 || ribbon.points.every((p) => p.y > h + 40 * u)) return;
            let last = null;
            ribbon.points.forEach((p, i) => {
                const next = ribbon.points[Math.min(i + 1, STREAMER_POINTS - 1)];
                const before = ribbon.points[Math.max(i - 1, 0)];
                const angle = Math.atan2(next.y - before.y, next.x - before.x) + Math.PI / 2;
                const wave = Math.sin(ribbon.curl + i * ribbon.twist);
                const taper = Math.min(1, (STREAMER_POINTS - 1 - i) / 4 + 0.15);
                const half = ribbon.width * 0.5 * (0.18 + Math.abs(wave) * 0.82) * taper;
                const side = { ax: p.x + Math.cos(angle) * half, ay: p.y + Math.sin(angle) * half, bx: p.x - Math.cos(angle) * half, by: p.y - Math.sin(angle) * half };
                if (last) {
                    g.beginPath();
                    g.moveTo(last.ax, last.ay);
                    g.lineTo(side.ax, side.ay);
                    g.lineTo(side.bx, side.by);
                    g.lineTo(last.bx, last.by);
                    g.closePath();
                    g.fillStyle = wave < 0 ? ribbon.back : wave > 0.72 ? ribbon.light : ribbon.color;
                    g.fill();
                    g.strokeStyle = g.fillStyle;
                    g.lineWidth = 0.6 * u;
                    g.stroke();
                }
                last = side;
            });
        });
    };
    return { add, update, draw };
};

const ribbons = (env) => {
    const { w, h, u, random } = env;
    const bits = paperBits(env, PARTY);
    const tapes = streamersOf(env, PARTY);
    [0, 0.75].forEach((delay, volley) => {
        cannons(env, bits, volley, delay, volley ? 110 : 140);
        for (let i = 0; i < 18; i += 1) {
            const left = i % 2 === 0;
            const angle = -Math.PI / 2 + (left ? 1 : -1) * (0.12 + random() * 0.86);
            tapes.add(left ? -4 * u : w + 4 * u, h, angle, (0.6 + random() * 0.75) * (h * 1.5 + Math.min(w, h * 2.2) * 0.45), delay + random() * 0.2);
        }
    });
    return {
        length: 6.4,
        update: (dt, t) => {
            bits.update(dt);
            tapes.update(dt, t);
        },
        draw: (g) => {
            bits.draw(g, h);
            tapes.draw(g, h);
        },
    };
};

const hearts = (env) => {
    const { w, h, u, scale, random } = env;
    const tones = ["#ff2e55", "#ff5c8a", "#ff9dbb", "#d90f4a"];
    const sprites = tones.map((tone) => heartOf(tone, scale * 1.5));
    const halo = glowOf("#ff7aa2", scale);
    const list = Array.from({ length: 104 }, (_, i) => {
        const near = random() ** 1.6;
        return {
            delay: i < 40 ? random() * 0.25 : 0.3 + random() * 2.3,
            x: w * (0.5 + (random() - 0.5) * (i < 40 ? 0.12 : 0.9)),
            y: h + 40 * u,
            vx: i < 40 ? (random() - 0.5) * w * 0.85 : (random() - 0.5) * 60 * u,
            vy: -h * (i < 40 ? 0.95 + random() * 1.1 : 0.42 + random() * 0.3),
            rise: h * (0.13 + near * 0.12),
            size: 0.62 + near * 1.45,
            sprite: sprites[i % sprites.length],
            sway: random() * TAU,
            beat: random() * TAU,
            top: h * (0.06 + random() * 0.42),
            burst: random() < 0.45,
        };
    }).sort((a, b) => a.size - b.size);
    const crumbs = [];
    return {
        length: 6.6,
        update: (dt) => {
            list.forEach((heart) => {
                if (heart.gone) return;
                if (heart.delay > 0) {
                    heart.delay -= dt;
                    return;
                }
                heart.sway += dt * 1.7;
                heart.beat += dt * 7;
                heart.vx *= Math.exp(-1.5 * dt);
                heart.vy += (-heart.rise - heart.vy) * Math.min(1, 1.5 * dt);
                heart.x += (heart.vx + Math.sin(heart.sway) * 26 * u) * dt;
                heart.y += heart.vy * dt;
                if (heart.y > heart.top) return;
                heart.end = (heart.end ?? 0) + dt;
                if (heart.end < 0.22) return;
                heart.gone = true;
                if (!heart.burst) return;
                for (let i = 0; i < 7; i += 1) {
                    const angle = (i / 7) * TAU + random();
                    const speed = (90 + random() * 130) * u;
                    crumbs.push({ x: heart.x, y: heart.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, size: 0.16 + random() * 0.16, sprite: heart.sprite, angle: random() * TAU });
                }
            });
            crumbs.forEach((crumb) => {
                crumb.life += dt;
                crumb.vx *= Math.exp(-2.2 * dt);
                crumb.vy += 240 * u * dt;
                crumb.x += crumb.vx * dt;
                crumb.y += crumb.vy * dt;
            });
        },
        draw: (g) => {
            list.forEach((heart) => {
                if (heart.gone || heart.delay > 0) return;
                const end = clamp((heart.end ?? 0) / 0.22);
                const pump = 1 + Math.max(0, Math.sin(heart.beat)) ** 6 * 0.12;
                const size = heart.size * u * pump * (heart.burst ? 1 + end * 0.55 : 1);
                if (heart.size > 1.1) stamp(g, halo, heart.x, heart.y, { sx: size * 1.7, alpha: 0.3 * (1 - end) });
                stamp(g, heart.sprite, heart.x, heart.y, { angle: Math.sin(heart.sway) * 0.24, sx: size, alpha: 1 - end });
            });
            crumbs.forEach((crumb) => {
                if (crumb.life < 1) stamp(g, crumb.sprite, crumb.x, crumb.y, { angle: crumb.angle, sx: crumb.size * u * 1.3, alpha: 1 - crumb.life ** 2 });
            });
        },
    };
};

const stars = (env) => {
    const { w, h, u, scale, random } = env;
    const sprites = ["#ffc71f", "#ffdd57", "#ffae00", "#fff0a3"].map((tone) => starOf(tone, scale * 1.4));
    const glow = glowOf("#ffcf3a", scale);
    const glint = glintOf("#ffe58a", scale);
    const falling = Array.from({ length: 84 }, () => {
        const near = random() ** 1.5;
        return {
            delay: random() * 2.6,
            x: random() * w,
            y: -50 * u,
            vy: h * (0.26 + near * 0.28),
            size: 0.55 + near * 1.15,
            angle: random() * TAU,
            spin: (random() - 0.5) * 3.2,
            tilt: random() * TAU,
            flip: 1.4 + random() * 2.4,
            sway: random() * TAU,
            blink: random() * TAU,
            sprite: sprites[Math.floor(random() * sprites.length)],
        };
    }).sort((a, b) => a.size - b.size);
    const comets = Array.from({ length: 11 }, (_, i) => {
        const left = random() < 0.5;
        return { delay: 0.05 + i * 0.34 + random() * 0.2, x: w * (left ? -0.05 + random() * 0.5 : 0.55 + random() * 0.5), y: -h * (0.02 + random() * 0.08), dir: left ? 1 : -1, slope: 0.42 + random() * 0.3, speed: w * (0.62 + random() * 0.35), length: (190 + random() * 180) * u, size: 0.85 + random() * 0.6, dust: 0 };
    });
    const dust = [];
    return {
        length: 6.2,
        update: (dt) => {
            falling.forEach((star) => {
                if (star.delay > 0) {
                    star.delay -= dt;
                    return;
                }
                star.sway += dt * 1.5;
                star.blink += dt * 4;
                star.x += Math.sin(star.sway) * 30 * u * dt;
                star.y += star.vy * dt;
                star.angle += star.spin * dt;
                star.tilt += star.flip * dt;
            });
            comets.forEach((comet) => {
                if (comet.delay > 0) {
                    comet.delay -= dt;
                    return;
                }
                const length = Math.hypot(1, comet.slope);
                comet.x += ((comet.dir * comet.speed) / length) * dt;
                comet.y += ((comet.speed * comet.slope) / length) * dt;
                comet.dust += dt;
                if (comet.dust > 0.026 && comet.y < h) {
                    comet.dust = 0;
                    dust.push({ x: comet.x, y: comet.y, vx: (random() - 0.5) * 50 * u, vy: (20 + random() * 60) * u, life: 0, size: 0.1 + random() * 0.24 });
                }
            });
            dust.forEach((speck) => {
                speck.life += dt * 1.15;
                speck.x += speck.vx * dt;
                speck.y += speck.vy * dt;
            });
        },
        draw: (g) => {
            comets.forEach((comet) => {
                if (comet.delay > 0 || comet.y > h + comet.length) return;
                const angle = Math.atan2(comet.slope, comet.dir);
                const tx = comet.x - Math.cos(angle) * comet.length;
                const ty = comet.y - Math.sin(angle) * comet.length;
                const trail = g.createLinearGradient(comet.x, comet.y, tx, ty);
                trail.addColorStop(0, "rgba(255,196,40,0.95)");
                trail.addColorStop(0.25, "rgba(255,170,30,0.5)");
                trail.addColorStop(1, "rgba(255,150,30,0)");
                const wide = 9 * u * comet.size;
                g.fillStyle = trail;
                g.beginPath();
                g.moveTo(comet.x - Math.sin(angle) * wide, comet.y + Math.cos(angle) * wide);
                g.lineTo(tx, ty);
                g.lineTo(comet.x + Math.sin(angle) * wide, comet.y - Math.cos(angle) * wide);
                g.closePath();
                g.fill();
                stamp(g, glow, comet.x, comet.y, { sx: comet.size * 1.8 * u, alpha: 0.9 });
                stamp(g, sprites[1], comet.x, comet.y, { angle: comet.x * 0.012, sx: comet.size * 1.15 * u });
            });
            dust.forEach((speck) => {
                if (speck.life < 1) stamp(g, glint, speck.x, speck.y, { sx: speck.size * 2 * u, alpha: 1 - speck.life });
            });
            falling.forEach((star) => {
                if (star.delay > 0 || star.y > h + 60 * u) return;
                const face = Math.cos(star.tilt);
                stamp(g, glow, star.x, star.y, { sx: star.size * 1.25 * u, alpha: 0.35 });
                stamp(g, star.sprite, star.x, star.y, { angle: star.angle, sx: star.size * u * (0.32 + Math.abs(face) * 0.68), sy: star.size * u });
                const shine = Math.max(0, Math.sin(star.blink)) ** 10;
                if (shine > 0.05) stamp(g, glint, star.x + 6 * u * star.size, star.y - 8 * u * star.size, { sx: star.size * u * shine, alpha: shine });
            });
        },
    };
};

const balloons = (env) => {
    const { w, h, u, scale, random } = env;
    const tones = ["#ff3f62", "#ffc21f", "#19c99a", "#3f7dff", "#a65bff", "#ff7f2e"];
    const sprites = tones.map((tone) => balloonOf(tone, scale));
    const list = Array.from({ length: 34 }, (_, i) => {
        const near = random();
        return {
            delay: random() * 2 * (i / 34) ** 0.6,
            x: w * ((i * 0.618) % 1),
            y: h + 90 * u,
            size: 0.72 + near * 0.72,
            rise: h * (0.34 + near * 0.16),
            sway: random() * TAU,
            pace: 0.9 + random() * 0.8,
            lag: 0,
            tone: tones[i % tones.length],
            sprite: sprites[i % sprites.length],
            pop: random() < 0.5 ? h * (0.12 + random() * 0.42) : -Infinity,
        };
    }).sort((a, b) => a.size - b.size);
    const bits = paperBits(env, PARTY);
    const rings = [];
    return {
        length: 7.4,
        update: (dt) => {
            bits.update(dt);
            rings.forEach((ring) => {
                ring.life += dt * 3.4;
            });
            list.forEach((balloon) => {
                if (balloon.gone) return;
                if (balloon.delay > 0) {
                    balloon.delay -= dt;
                    return;
                }
                balloon.sway += dt * balloon.pace;
                const drift = Math.sin(balloon.sway) * 34 * u;
                balloon.lag += (drift - balloon.lag) * Math.min(1, dt * 1.6);
                balloon.x += drift * dt;
                balloon.y -= balloon.rise * dt;
                if (balloon.y > balloon.pop) return;
                balloon.gone = true;
                rings.push({ x: balloon.x, y: balloon.y, size: balloon.size, tone: balloon.tone, life: 0 });
                for (let i = 0; i < 16; i += 1) {
                    const angle = random() * TAU;
                    const speed = (160 + random() * 330) * u;
                    bits.add(balloon.x, balloon.y, Math.cos(angle) * speed, Math.sin(angle) * speed - 80 * u);
                }
            });
        },
        draw: (g) => {
            g.lineCap = "round";
            list.forEach((balloon) => {
                if (balloon.gone || balloon.delay > 0 || balloon.y < -160 * u) return;
                const size = balloon.size * u;
                const lean = Math.cos(balloon.sway) * 0.1;
                const kx = balloon.x - Math.sin(lean) * 54 * size;
                const ky = balloon.y + Math.cos(lean) * 54 * size;
                g.strokeStyle = "rgba(120,120,150,0.75)";
                g.lineWidth = 1.3 * u;
                g.beginPath();
                g.moveTo(kx, ky);
                g.bezierCurveTo(kx - balloon.lag * 0.35, ky + 34 * size, kx - balloon.lag * 0.95 + Math.sin(balloon.sway * 2.3) * 7 * size, ky + 66 * size, kx - balloon.lag * 0.7, ky + 104 * size);
                g.stroke();
                stamp(g, balloon.sprite, balloon.x, balloon.y, { angle: lean, sx: size });
            });
            rings.forEach((ring) => {
                if (ring.life >= 1) return;
                const r = (28 + easeOut(ring.life) * 62) * ring.size * u;
                g.strokeStyle = fade(ring.tone, 1 - ring.life);
                g.lineWidth = (1 - ring.life) * 7 * u;
                for (let i = 0; i < 12; i += 1) {
                    const angle = (i / 12) * TAU;
                    g.beginPath();
                    g.moveTo(ring.x + Math.cos(angle) * r * 0.72, ring.y + Math.sin(angle) * r * 0.72);
                    g.lineTo(ring.x + Math.cos(angle) * r, ring.y + Math.sin(angle) * r);
                    g.stroke();
                }
            });
            bits.draw(g, h);
        },
    };
};

const bouncing = (env, items, { bounce, spinLoss }) => {
    const { h, u, random } = env;
    return (dt) =>
        items.forEach((item) => {
            if (item.delay > 0) {
                item.delay -= dt;
                return;
            }
            item.age = (item.age ?? 0) + dt;
            item.vy += 980 * u * dt;
            item.x += item.vx * dt;
            item.y += item.vy * dt;
            item.turn += item.flip * dt;
            item.angle += item.spin * dt;
            const floor = h - item.size * 19 * u;
            if (item.y < floor || item.vy < 0 || item.hits > 2) return;
            item.hits += 1;
            if (item.hits > 2) return;
            item.y = floor;
            item.vy *= -(bounce + random() * 0.14);
            item.vx = item.vx * 0.7 + (random() - 0.5) * 190 * u;
            item.flip *= spinLoss;
            item.hit = 1;
        });
};

const coinRain = (env) => {
    const { w, h, u, scale, random } = env;
    const frames = coinsOf(scale * 1.25);
    const glint = glintOf("#ffe17a", scale);
    const list = Array.from({ length: 130 }, () => {
        const near = random() ** 1.3;
        return { delay: random() * 2.5, x: w * random(), y: -60 * u, vx: (random() - 0.5) * 110 * u, vy: (40 + random() * 240) * u, size: 0.78 + near * 0.86, turn: random() * TAU, flip: (7 + random() * 9) * (random() < 0.5 ? -1 : 1), angle: (random() - 0.5) * 0.9, spin: (random() - 0.5) * 1.6, hits: 0, blink: random() * 5 };
    }).sort((a, b) => a.size - b.size);
    const move = bouncing(env, list, { bounce: 0.4, spinLoss: 0.8 });
    return {
        length: 5.6,
        update: move,
        draw: (g) => {
            list.forEach((coin) => {
                if (coin.delay > 0 || coin.y > h + 60 * u) return;
                const at = ((coin.turn / TAU) % 1) + 1;
                stamp(g, frames[Math.floor((at % 1) * COIN_FRAMES)], coin.x, coin.y, { angle: coin.angle, sx: coin.size * u });
                const facing = Math.max(0, Math.cos(coin.turn)) ** 18 * Math.max(0, Math.sin(coin.age * 2.6 + coin.blink));
                if (facing > 0.1) stamp(g, glint, coin.x - 7 * coin.size * u, coin.y - 9 * coin.size * u, { sx: coin.size * 1.1 * u * facing, alpha: facing });
            });
        },
    };
};

const gems = (env) => {
    const { w, h, u, scale, random } = env;
    const tones = ["#19b5f1", "#ff2f7e", "#16c784", "#9a4dff", "#ff9d1c", "#e8f6ff"];
    const sprites = tones.flatMap((tone, i) => [0, 1].map((k) => ({ tone, image: gemOf(GEM_KINDS[(i + k * 2) % GEM_KINDS.length], tone, scale * 1.35, 48, i * 7 + k) })));
    const glint = glintOf("#ffffff", scale);
    const glows = Object.fromEntries(tones.map((tone) => [tone, glowOf(tone, scale)]));
    const list = Array.from({ length: 92 }, () => {
        const near = random() ** 1.3;
        const look = sprites[Math.floor(random() * sprites.length)];
        return { delay: random() * 2.6, x: w * random(), y: -60 * u, vx: (random() - 0.5) * 130 * u, vy: random() * 220 * u, size: 0.74 + near * 1.02, turn: random() * TAU, flip: 2.4 + random() * 3.6, angle: random() * TAU, spin: (random() - 0.5) * 5, hits: 0, blink: random() * TAU, look };
    }).sort((a, b) => a.size - b.size);
    const move = bouncing(env, list, { bounce: 0.34, spinLoss: 0.7 });
    const shards = [];
    return {
        length: 5.8,
        update: (dt) => {
            move(dt);
            list.forEach((gem) => {
                if (!gem.hit) return;
                gem.hit = 0;
                for (let i = 0; i < 6; i += 1) shards.push({ x: gem.x, y: h - 4 * u, vx: (random() - 0.5) * 330 * u, vy: -(140 + random() * 300) * u, life: 0, tone: gem.look.tone });
            });
            shards.forEach((shard) => {
                shard.life += dt * 1.7;
                shard.vy += 900 * u * dt;
                shard.x += shard.vx * dt;
                shard.y += shard.vy * dt;
            });
        },
        draw: (g) => {
            list.forEach((gem) => {
                if (gem.delay > 0 || gem.y > h + 60 * u) return;
                const face = 0.55 + Math.abs(Math.cos(gem.turn)) * 0.45;
                stamp(g, glows[gem.look.tone], gem.x, gem.y, { sx: gem.size * 1.3 * u, alpha: 0.32 });
                stamp(g, gem.look.image, gem.x, gem.y, { angle: gem.angle, sx: gem.size * u * face, sy: gem.size * u });
                const shine = Math.max(0, Math.sin(gem.turn * 2 + gem.blink)) ** 14;
                if (shine > 0.05) stamp(g, glint, gem.x + 5 * gem.size * u, gem.y - 7 * gem.size * u, { angle: 0.3, sx: gem.size * 1.35 * u * shine, alpha: shine });
            });
            shards.forEach((shard) => {
                if (shard.life < 1) stamp(g, glows[shard.tone], shard.x, shard.y, { sx: 0.2 * u, alpha: 1 - shard.life });
            });
        },
    };
};

const frostOf = ({ w, h, u, scale, random }) =>
    bake(w, h, Math.min(1, scale), (g) => {
        const grow = (x, y, angle, length, width, depth) => {
            const ex = x + Math.cos(angle) * length;
            const ey = y + Math.sin(angle) * length;
            g.lineWidth = width;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(ex, ey);
            g.stroke();
            if (!depth) return;
            const twigs = 3 + Math.floor(length / (26 * u));
            for (let i = 1; i <= twigs; i += 1) {
                const part = i / (twigs + 0.4);
                [-1, 1].forEach((side) => grow(x + (ex - x) * part, y + (ey - y) * part, angle + side * (0.95 + random() * 0.14), length * 0.36 * (1.08 - part) * (0.7 + random() * 0.5), width * 0.6, depth - 1));
            }
        };
        [[0, 0, 0.78], [w, 0, 2.36], [0, h, -0.78], [w, h, -2.36]].forEach(([x, y, facing]) => {
            const mist = g.createRadialGradient(x, y, 0, x, y, 330 * u);
            mist.addColorStop(0, "rgba(214,238,255,0.72)");
            mist.addColorStop(0.5, "rgba(200,230,255,0.26)");
            mist.addColorStop(1, "rgba(200,230,255,0)");
            g.fillStyle = mist;
            g.fillRect(x - 340 * u, y - 340 * u, 680 * u, 680 * u);
            for (let i = 0; i < 9; i += 1) {
                g.strokeStyle = i % 2 ? "rgba(240,250,255,0.92)" : "rgba(142,200,240,0.85)";
                grow(x, y, facing + ((i - 4) / 4) * 0.74 + (random() - 0.5) * 0.08, (150 + random() * 175) * u, 2.5 * u, 2);
            }
        });
    });

const snow = (env) => {
    const { w, h, u, scale, random } = env;
    const sprites = Array.from({ length: FLAKE_KINDS }, (_, kind) => flakeOf(kind, scale * 1.5));
    const soft = glowOf("#a9d8ff", scale, 48, 0.4);
    const frost = frostOf(env);
    const list = Array.from({ length: 190 }, (_, i) => {
        const near = random() ** 1.8;
        return { delay: random() * 1.5, x: random() * w * 1.2 - w * 0.1, y: -40 * u - random() * 60 * u, near, vy: h * (0.19 + near * 0.27) * (0.8 + random() * 0.4), size: i % 3 ? 0.44 + near * 1.3 : 0, dot: 0.16 + random() * 0.3, angle: random() * TAU, spin: (random() - 0.5) * 1.6, tilt: random() * TAU, sway: random() * TAU, sprite: sprites[i % sprites.length] };
    }).sort((a, b) => a.near - b.near);
    return {
        length: 7.8,
        update: (dt, t) => {
            const wind = noise(t * 0.9) * 120 * u + smooth((t - 2) / 1.2) * (1 - smooth((t - 4) / 1.4)) * 260 * u;
            list.forEach((flake) => {
                if (flake.delay > 0) {
                    flake.delay -= dt;
                    return;
                }
                flake.sway += dt * 1.4;
                flake.tilt += dt * 1.7;
                flake.angle += (flake.spin + wind * 0.004) * dt;
                flake.x += (wind * (0.35 + flake.near * 0.65) + Math.sin(flake.sway) * 24 * u) * dt;
                flake.y += flake.vy * dt;
                if (flake.x > w * 1.12) flake.x -= w * 1.24;
                if (flake.x < -w * 0.12) flake.x += w * 1.24;
            });
        },
        draw: (g, t) => {
            const ice = smooth(t / 2.6) * (1 - smooth((t - 6) / 1.5));
            stamp(g, frost, w / 2, h / 2, { alpha: ice * 0.95, sx: 1.08 - ice * 0.08 });
            list.forEach((flake) => {
                if (flake.delay > 0 || flake.y > h + 40 * u) return;
                if (!flake.size) stamp(g, soft, flake.x, flake.y, { sx: flake.dot * u, alpha: 0.85 });
                else stamp(g, flake.sprite, flake.x, flake.y, { angle: flake.angle, sx: flake.size * u * (0.45 + Math.abs(Math.cos(flake.tilt)) * 0.55), sy: flake.size * u, alpha: 0.6 + flake.near * 0.4 });
            });
        },
    };
};

const PLANE_PAINTS = [
    ["#ffffff", "#c3d3f2", "#93a9d8", "#6f86bb"],
    ["#fff1b8", "#ffcf4a", "#d99a12", "#a87408"],
    ["#ffd9e6", "#ff86ad", "#d94a7c", "#a92f5b"],
    ["#d3f5e6", "#66d6a6", "#2b9d70", "#1c7552"],
    ["#dcd6ff", "#9a8bff", "#6655d6", "#4638a8"],
];

const planes = (env) => {
    const { w, h, u, random } = env;
    const list = Array.from({ length: 16 }, (_, i) => {
        const right = i % 2 === 0;
        return {
            delay: i * 0.17 + random() * 0.15,
            x: right ? -70 * u : w + 70 * u,
            y: h * (0.2 + ((i * 0.618) % 1) * 0.62),
            heading: right ? -0.16 : Math.PI + 0.16,
            dir: right ? 1 : -1,
            speed: Math.max(w * (0.27 + random() * 0.12), 330 * u),
            size: (42 + random() * 32) * u,
            loopAt: 0.7 + random() * 1.5,
            loop: random() < 0.72,
            turned: 0,
            wave: random() * TAU,
            bank: 0,
            trail: [],
            gap: 0,
            paint: PLANE_PAINTS[i % PLANE_PAINTS.length],
            age: 0,
        };
    }).sort((a, b) => a.size - b.size);
    return {
        length: 6.8,
        update: (dt) => {
            list.forEach((plane) => {
                if (plane.delay > 0) {
                    plane.delay -= dt;
                    return;
                }
                plane.age += dt;
                const looping = plane.loop && plane.age > plane.loopAt && plane.turned < TAU;
                const rate = looping ? 4.1 : 0;
                const calm = Math.sin(plane.age * 1.7 + plane.wave) * 0.42 * plane.dir;
                if (looping) {
                    plane.turned += rate * dt;
                    plane.heading -= plane.dir * rate * dt;
                } else plane.heading += calm * dt;
                const target = looping ? -0.95 * plane.dir : 0.5 * plane.dir + Math.sin(plane.age * 1.7 + plane.wave) * 0.45;
                plane.bank += (target - plane.bank) * Math.min(1, dt * 4);
                const speed = plane.speed * (looping ? 1.25 : 1);
                plane.x += Math.cos(plane.heading) * speed * dt;
                plane.y += Math.sin(plane.heading) * speed * dt;
                plane.gap += speed * dt;
                if (plane.gap > 13 * u) {
                    plane.gap = 0;
                    plane.trail.push({ x: plane.x - Math.cos(plane.heading) * plane.size * 0.8, y: plane.y - Math.sin(plane.heading) * plane.size * 0.8, at: plane.age });
                }
            });
        },
        draw: (g) => {
            const base = g.globalAlpha;
            g.lineCap = "round";
            list.forEach((plane) => {
                if (plane.delay > 0) return;
                g.strokeStyle = plane.paint[2];
                g.lineWidth = 2.6 * u;
                for (let i = 1; i < plane.trail.length; i += 2) {
                    const from = plane.trail[i - 1];
                    const to = plane.trail[i];
                    const alpha = 1 - (plane.age - to.at) / 1.7;
                    if (alpha <= 0) continue;
                    g.globalAlpha = alpha * 0.75 * base;
                    g.beginPath();
                    g.moveTo(from.x, from.y);
                    g.lineTo(to.x, to.y);
                    g.stroke();
                }
                g.globalAlpha = base;
                drawPlane(g, plane.x, plane.y, plane.size, plane.heading, plane.bank, 0.62, plane.paint);
            });
        },
    };
};

export const CONFETTI_SHOWS = { ribbons, hearts, stars, balloons, coinRain, snow, planes, gems };

export const launchPaper = cannons;
