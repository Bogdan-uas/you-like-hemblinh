import { launchPaper, paperBits } from "../../pages/SpecialModePage/progress/shows/confettiShows.js";
import { fireworksOf, lit, skyOf, starfield } from "../../pages/SpecialModePage/progress/shows/levelShows.js";
import { TAU, bake, clamp, easeOut, fade, glintOf, glowOf, hazeOf, lerp, mix, seeded, smooth, stamp } from "../../pages/SpecialModePage/progress/shows/paint.js";
import { strokesOf, widthOf } from "./digits.js";
import { TEAM_LIGHTS, partyOf } from "./party.js";
import { partyPlan } from "./partyPlan.js";

const COLORS = ["#ffd257", "#b76bff", "#ff5d8f", "#4fd8ff", "#ff8c42", "#5df0a5", "#fff1c9"];
const PAPER = ["#ffd257", "#7a55d0", "#e3527a", "#3fa7d6", "#ffffff", "#f7b733"];
const COUNT_FROM = 10;
const WRITE = 0.5;
const DIGIT_POINTS = 90;
const YEAR_POINTS = 210;
const GATHER_AT = 0.5;
const GATHER = 0.95;
const VOLLEYS = [0.1, 1.5, 3.4];

const GLOW = [
    ...Array.from({ length: 10 }, (_, i) => [0.27 - i * 0.018, "#ff9a2e", 0.016 + i * 0.0068]),
    [0.088, "#ffc04a", 0.6],
    [0.066, "#ffd876", 0.6],
    [0.044, "#fffbe8", 1],
];

const trace = (g, points, upTo = points.length) => {
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < upTo; i += 1) g.lineTo(points[i][0], points[i][1]);
};

const glowStroke = (g, points, size, power, upTo) => {
    if (upTo === 0) return;
    trace(g, points, upTo);
    GLOW.forEach(([wide, color, alpha]) => {
        g.lineWidth = size * wide;
        g.strokeStyle = fade(color, alpha * power);
        g.stroke();
    });
};

const pineOn = (g, x, y, size, random) => {
    g.fillStyle = "#0c1530";
    g.fillRect(x - size * 0.035, y - size * 0.1, size * 0.07, size * 0.14);
    for (let i = 0; i < 4; i += 1) {
        const top = y - size * (1 - i * 0.2);
        const wide = size * (0.13 + i * 0.075);
        const deep = size * 0.32;
        g.fillStyle = i % 2 ? "#142449" : "#10203f";
        g.beginPath();
        g.moveTo(x, top);
        g.quadraticCurveTo(x + wide * 0.4, top + deep * 0.7, x + wide, top + deep);
        g.quadraticCurveTo(x, top + deep * 0.86, x - wide, top + deep);
        g.quadraticCurveTo(x - wide * 0.4, top + deep * 0.7, x, top);
        g.fill();
        g.fillStyle = "rgba(214,228,255,0.72)";
        g.beginPath();
        g.moveTo(x, top);
        g.quadraticCurveTo(x - wide * 0.4, top + deep * 0.7, x - wide, top + deep);
        g.quadraticCurveTo(x - wide * (0.4 + random() * 0.2), top + deep * 0.74, x + wide * 0.08, top + deep * 0.34);
        g.closePath();
        g.fill();
    }
};

const windowOn = (g, x, y, wide, tall, random, round = false) => {
    const isLit = random() < 0.82;
    g.fillStyle = isLit ? mix("#ffb648", "#ffe39a", random()) : "#1b2548";
    g.beginPath();
    if (round) g.roundRect(x, y, wide, tall, [wide / 2, wide / 2, 0, 0]);
    else g.rect(x, y, wide, tall);
    g.fill();
    g.fillStyle = "#141c3a";
    g.fillRect(x + wide * 0.45, y, wide * 0.1, tall);
    g.fillRect(x, y + tall * 0.48, wide, tall * 0.07);
    g.fillStyle = "#dfe9ff";
    g.fillRect(x - wide * 0.1, y + tall, wide * 1.2, tall * 0.1);
};

const houseOn = (g, x, floor, wide, tall, random, u) => {
    const roof = wide * (0.42 + random() * 0.2);
    const top = floor - tall;
    const wall = ["#27305c", "#30305e", "#24365f", "#3a2f58"][Math.floor(random() * 4)];
    const chimney = x + wide * (random() < 0.5 ? 0.18 : 0.7);
    g.fillStyle = "#83506a";
    g.fillRect(chimney, top - roof * 0.86, wide * 0.11, roof * 0.7);
    g.fillStyle = "#eaf1ff";
    g.beginPath();
    g.roundRect(chimney - wide * 0.015, top - roof * 0.93, wide * 0.14, roof * 0.12, roof * 0.05);
    g.fill();
    const paint = g.createLinearGradient(0, top, 0, floor);
    paint.addColorStop(0, wall);
    paint.addColorStop(1, mix(wall, "#0a0f26", 0.45));
    g.fillStyle = paint;
    g.fillRect(x, top, wide, tall + 4 * u);
    g.beginPath();
    g.moveTo(x, top + 1);
    g.lineTo(x + wide / 2, top - roof);
    g.lineTo(x + wide, top + 1);
    g.fill();
    g.lineJoin = "round";
    g.lineCap = "round";
    [["#a9bfe8", 0.13, 0.03], ["#f2f6ff", 0.1, 0]].forEach(([color, thick, drop]) => {
        g.strokeStyle = color;
        g.lineWidth = wide * thick;
        g.beginPath();
        g.moveTo(x - wide * 0.06, top + wide * (0.02 + drop));
        g.lineTo(x + wide / 2, top - roof + wide * drop);
        g.lineTo(x + wide * 1.06, top + wide * (0.02 + drop));
        g.stroke();
    });
    const columns = wide > 88 * u ? 3 : 2;
    const cell = wide / columns;
    const rows = Math.max(1, Math.floor(tall / (40 * u)));
    for (let row = 0; row < rows; row += 1)
        for (let column = 0; column < columns; column += 1) windowOn(g, x + cell * column + cell * 0.28, top + 13 * u + row * 38 * u, cell * 0.44, 20 * u, random);
    g.fillStyle = "#ffcf72";
    g.beginPath();
    g.arc(x + wide / 2, top - roof * 0.36, wide * 0.06, 0, TAU);
    g.fill();
};

const driftOn = (g, w, h, base, rise, seed, from, to) => {
    const paint = g.createLinearGradient(0, base - rise, 0, h);
    paint.addColorStop(0, from);
    paint.addColorStop(1, to);
    g.fillStyle = paint;
    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= 60; i += 1) {
        const p = i / 60;
        g.lineTo(p * w, base - (Math.sin(p * 7.3 + seed) * 0.5 + Math.sin(p * 15.1 + seed * 2.3) * 0.22) * rise);
    }
    g.lineTo(w, h);
    g.fill();
};

const moundOn = (g, x, top, foot, half, deep) => {
    const paint = g.createLinearGradient(0, top, 0, foot);
    paint.addColorStop(0, "#eef3ff");
    paint.addColorStop(1, "#c3d3f5");
    g.fillStyle = paint;
    g.beginPath();
    g.moveTo(x - half * 1.9, foot + deep);
    g.bezierCurveTo(x - half * 1.25, foot, x - half * 1.15, top, x - half * 0.6, top);
    g.quadraticCurveTo(x, top - (foot - top) * 0.12, x + half * 0.6, top);
    g.bezierCurveTo(x + half * 1.15, top, x + half * 1.25, foot, x + half * 1.9, foot + deep);
    g.fill();
};

const townOf = (env, tower, { floor, wendel, cat, snowman }) => {
    const { w, h, u, scale, random } = env;
    return bake(w, h, Math.min(1.6, scale), (g) => {
        const hills = Math.min(1, w / (1300 * u));
        g.fillStyle = "#1a2450";
        g.beginPath();
        g.moveTo(0, h);
        for (let i = 0; i <= 80; i += 1) {
            const p = (i / 80) * hills;
            g.lineTo((i / 80) * w, h * (0.8 - Math.abs(Math.sin(p * 5.1 + 0.8)) * 0.09 - Math.abs(Math.sin(p * 13.7)) * 0.022));
        }
        g.lineTo(w, h);
        g.fill();
        driftOn(g, w, h, h * 0.86, 14 * u, 2.2, "#4a5c96", "#26335f");
        for (let x = -30 * u; x < w; x += (30 + random() * 46) * u) if (random() < 0.5) pineOn(g, x, h * 0.865, (54 + random() * 46) * u, random);
        const step = Math.max(92 * u, Math.min(130 * u, w * 0.17));
        for (let x = -20 * u; x < w; x += step * (0.86 + random() * 0.5)) {
            const wide = step * (0.62 + random() * 0.24);
            if (Math.abs(x + wide / 2 - tower.x) < tower.wide * 0.5 + wide * 0.45) continue;
            houseOn(g, x, h * (0.895 + random() * 0.02), wide, (46 + random() * 52) * u, random, u);
        }
        towerOn(g, env, tower);
        [
            [snowman.x, snowman.tall * 0.42],
            [cat.x, cat.tall * 0.72],
            [wendel.x + (w - wendel.x) * 0.5, wendel.tall * 0.4 + (w - wendel.x) * 0.55],
        ].forEach(([x, half]) => moundOn(g, x, floor - 5 * u, Math.max(floor + 14 * u, h * 0.915), half, 16 * u));
        driftOn(g, w, h, h * 0.915, 12 * u, 5.4, "#c9d8f8", "#6d82bd");
        for (let i = 0; i < 9; i += 1) pineOn(g, (i < 5 ? random() * 0.2 : 0.8 + random() * 0.2) * w, h * (0.955 + random() * 0.03), (74 + random() * 60) * u, random);
        driftOn(g, w, h, h * 0.97, 10 * u, 9.1, "#f0f5ff", "#a9bce6");
    });
};

const towerOn = (g, env, { x, wide, top, face, r }) => {
    const { h, u } = env;
    const left = x - wide / 2;
    const paint = g.createLinearGradient(left, 0, left + wide, 0);
    paint.addColorStop(0, "#40487e");
    paint.addColorStop(0.55, "#2c3567");
    paint.addColorStop(1, "#1d254c");
    g.fillStyle = paint;
    g.fillRect(left, top, wide, h * 0.93 - top);
    g.fillStyle = "rgba(10,15,40,0.35)";
    for (let y = top + r * 2.75; y < h * 0.92; y += 13 * u) g.fillRect(left, y, wide, 1.4 * u);
    for (let i = 0; i < 3; i += 1) windowOn(g, x - wide * 0.09, top + r * 3 + i * 46 * u, wide * 0.18, 26 * u, () => 0.5, true);
    g.fillStyle = "#4a5390";
    g.fillRect(left - wide * 0.07, top + r * 2.35, wide * 1.14, 9 * u);
    g.fillStyle = "#eef4ff";
    g.beginPath();
    g.roundRect(left - wide * 0.09, top + r * 2.35 - 6 * u, wide * 1.18, 8 * u, 4 * u);
    g.fill();
    g.fillStyle = "#59306d";
    g.beginPath();
    g.moveTo(left - wide * 0.1, top + 2 * u);
    g.quadraticCurveTo(x - wide * 0.12, top - wide * 0.45, x, top - wide * 1.25);
    g.quadraticCurveTo(x + wide * 0.12, top - wide * 0.45, left + wide * 1.1, top + 2 * u);
    g.fill();
    g.fillStyle = "#eaf1ff";
    g.beginPath();
    g.moveTo(left - wide * 0.1, top + 2 * u);
    g.quadraticCurveTo(x - wide * 0.12, top - wide * 0.45, x, top - wide * 1.25);
    g.quadraticCurveTo(x - wide * 0.02, top - wide * 0.4, x - wide * 0.12, top + 2 * u);
    g.fill();
    g.strokeStyle = "#ffd257";
    g.lineWidth = 2.4 * u;
    g.beginPath();
    g.moveTo(x, top - wide * 1.22);
    g.lineTo(x, top - wide * 1.48);
    g.stroke();
    g.fillStyle = "#ffe08a";
    g.beginPath();
    g.arc(x, top - wide * 1.5, 4.5 * u, 0, TAU);
    g.fill();
    const glow = g.createRadialGradient(x, face, r * 0.2, x, face, r);
    glow.addColorStop(0, "#fff8dc");
    glow.addColorStop(1, "#ffd98a");
    g.fillStyle = "#171d40";
    g.beginPath();
    g.arc(x, face, r * 1.13, 0, TAU);
    g.fill();
    g.fillStyle = glow;
    g.beginPath();
    g.arc(x, face, r, 0, TAU);
    g.fill();
    g.fillStyle = "#3a2b52";
    for (let i = 0; i < 12; i += 1) {
        g.save();
        g.translate(x, face);
        g.rotate((i / 12) * TAU);
        g.fillRect(-r * (i % 3 ? 0.02 : 0.04), -r * 0.92, r * (i % 3 ? 0.04 : 0.08), r * (i % 3 ? 0.12 : 0.2));
        g.restore();
    }
};

const handOn = (g, x, y, angle, length, wide, color) => {
    g.strokeStyle = color;
    g.lineWidth = wide;
    g.beginPath();
    g.moveTo(x - Math.sin(angle) * length * 0.16, y + Math.cos(angle) * length * 0.16);
    g.lineTo(x + Math.sin(angle) * length, y - Math.cos(angle) * length);
    g.stroke();
};

const embersOf = (env, dot) => {
    const { u, random } = env;
    const list = [];
    return {
        add: (x, y, power, count, color = 0) => {
            for (let i = 0; i < count && list.length < 900; i += 1) {
                const angle = random() * TAU;
                const speed = (40 + random() ** 2 * 380) * power * u;
                list.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40 * power * u, life: 0, span: 0.3 + random() * 0.65, big: random() < 0.12, color, blink: random() * TAU });
            }
        },
        drip: (x, y) => {
            if (list.length < 900) list.push({ x, y, vx: (random() - 0.5) * 16 * u, vy: random() * 22 * u, life: 0, span: 1.1 + random() * 1.1, big: random() < 0.1, color: 0, soft: true, blink: random() * TAU });
        },
        update: (dt) => {
            for (let i = list.length - 1; i >= 0; i -= 1) {
                const one = list[i];
                one.life += dt / one.span;
                if (one.life >= 1) {
                    list[i] = list[list.length - 1];
                    list.pop();
                    continue;
                }
                const drag = Math.exp(-(one.soft ? 0.6 : 2.6) * dt);
                one.vx *= drag;
                one.vy = one.vy * drag + (one.soft ? 70 : 300) * u * dt;
                one.x += one.vx * dt;
                one.y += one.vy * dt;
            }
        },
        draw: (g, t) => {
            for (let level = 0; level < 4; level += 1) {
                g.beginPath();
                let some = false;
                list.forEach((one) => {
                    if (Math.min(3, Math.floor(one.life * 4)) !== level) return;
                    if (one.soft && Math.sin(t * 19 + one.blink) < -0.35) return;
                    some = true;
                    const tail = one.soft ? 0.03 : 0.028;
                    g.moveTo(one.x, one.y);
                    g.lineTo(one.x - one.vx * tail, one.y - one.vy * tail - 0.6 * u);
                });
                if (!some) continue;
                g.strokeStyle = fade(["#fff6d6", "#ffe08a", "#ffb443", "#ff7a2e"][level], 0.95 - level * 0.2);
                g.lineWidth = (2.3 - level * 0.35) * u;
                g.stroke();
            }
            list.forEach((one) => {
                if (one.big) stamp(g, dot, one.x, one.y, { sx: 0.5 * u * (1 - one.life), alpha: 1 - one.life });
            });
        },
    };
};

const snowOf = ({ w, h, u, random }) => {
    const list = Array.from({ length: 90 }, () => ({ x: random() * w, y: random() * h, far: 0.3 + random() * 0.7, sway: random() * TAU }));
    return (g, t, alpha) => {
        g.fillStyle = `rgba(235,242,255,${0.62 * alpha})`;
        g.beginPath();
        list.forEach((flake) => {
            const y = (flake.y + (t + 20) * 34 * flake.far * u) % h;
            const x = flake.x + Math.sin(t * 0.7 + flake.sway) * 16 * u * flake.far;
            const r = 1.9 * flake.far * u;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, TAU);
        });
        g.fill();
    };
};

export const nightShow = ({ w, h, u: unit, scale, year, late, label, names }) => {
    const random = seeded(year);
    const plan = partyPlan({ w, h, u: unit });
    const { u } = plan;
    const cx = w / 2;
    const env = { w, h, u, scale, random, cx, impact: 0 };
    const sky = skyOf(env, [[0, "#040619"], [0.45, "#101548"], [0.74, "#33246a"], [0.88, "#5a3372"], [1, "#2a1f55"]]);
    starfield(env, sky.g, 220, 0.72);
    const wide = Math.min(92 * u, w * 0.17);
    const r = wide * 0.38;
    const top = h * 0.93 - Math.min(h * 0.27, 250 * u);
    const tower = { x: w > 700 ? w * 0.145 : w * 0.16, wide, top, r, face: top + r * 1.25 };
    const town = townOf(env, tower, plan);
    const snow = snowOf(env);
    const dot = glowOf("#ffd257", scale, 40, 0.2);
    const tip = glowOf("#ffc14a", scale, 120, 0.2);
    const glint = glintOf("#ffe7a8", scale, 90);
    const halo = hazeOf("#ffb63d", scale * 0.5, 220, 0.8);
    const blast = hazeOf("#fff4d0", scale * 0.5, 220, 1);
    const embers = embersOf(env, dot);
    const paper = paperBits(env, PAPER);
    VOLLEYS.forEach((at, i) => launchPaper(env, paper, i, at, w > 700 ? 90 : 46, 0.95));
    const shells = fireworksOf(env, { colors: [...COLORS, ...TEAM_LIGHTS], from: 0.7, every: w > 700 ? 0.3 : 0.5, ground: 0.86 });

    const text = String(year);
    const yearSize = Math.min(h * 0.33, (w * 0.86) / widthOf(text));
    const yearY = h * 0.32;
    const yearLines = strokesOf(text, cx, yearY, yearSize, YEAR_POINTS);
    const yearGlow = bake(w, yearSize * 1.7, scale, (g) => {
        g.lineCap = "round";
        g.lineJoin = "round";
        g.globalCompositeOperation = "lighter";
        g.translate(0, yearSize * 0.85 - yearY);
        yearLines.forEach((points) => glowStroke(g, points, yearSize, 0.92));
    });
    const targets = yearLines.flat();
    const reach = Math.min(w * 0.42, h * 0.62);
    const flights = targets
        .map(() => {
            const angle = random() * TAU;
            const force = (0.06 + Math.sqrt(random()) * 1.02) * reach;
            return [Math.cos(angle) * force, Math.sin(angle) * force * 0.82];
        })
        .sort((a, b) => a[0] - b[0]);
    const stars = [...targets]
        .sort((a, b) => a[0] - b[0])
        .map(([x, y], i) => ({ x, y, ox: flights[i][0], oy: flights[i][1], wait: random() * 0.24 + (i / targets.length) * 0.32, tone: Math.floor(random() * 5), blink: random() * TAU }));
    const tones = ["#ffc531", "#ffe08a", "#ff4d86", "#49b8ff", "#b06bff"];
    const placeOf = (star, t) => {
        const fly = 1 - Math.exp(-3.1 * Math.max(0, t));
        const x = cx + star.ox * fly;
        const y = yearY + star.oy * fly + 46 * u * t * t;
        const part = smooth((t - GATHER_AT - star.wait) / GATHER);
        return [lerp(x, star.x, part), lerp(y, star.y, part), part];
    };

    const countSize = Math.min(h * 0.42, (w * 0.62) / widthOf("10"));
    const countY = h * 0.4;
    const counts = Array.from({ length: COUNT_FROM + 1 }, (_, n) => (n ? strokesOf(String(n), cx, countY, countSize, DIGIT_POINTS) : null));
    const countOf = (t) => {
        const n = Math.ceil(-t);
        return n >= 1 && n <= COUNT_FROM ? { n, age: n + t } : null;
    };
    const headsOf = ({ n, age }) => {
        const lines = counts[n];
        const share = (age / WRITE) * lines.length;
        return lines.map((points, i) => ({ points, upTo: Math.round(clamp(share - i) * points.length), live: share - i > 0 && share - i < 1 }));
    };

    const rocketAt = (t) => {
        const part = clamp((t + 1) / 1);
        const y = lerp(h * 0.9, yearY, 1 - (1 - part) ** 1.7);
        return [cx + Math.sin(part * 9) * 7 * u * (1 - part), y];
    };

    const nightAt = (t) => {
        if (late) return smooth((t + 1) / 0.6);
        if (t >= -0.15) return 1;
        return 0.74 * smooth((t + 10.3) / 1.5) + 0.26 * smooth((t + 1.3) / 1.15);
    };

    const party = partyOf({ ...env, late, label, names }, plan, { sparks: embers.add, rocket: shells.launch });
    let drip = 0;
    let lastCount = null;

    return {
        tap: party.tap,
        point: party.point,
        keepOff: party.keepOff,
        update: (dt, t) => {
            embers.update(dt);
            party.update(dt, t);
            if (t < 0) {
                const now = late ? null : countOf(t);
                if (now) {
                    headsOf(now).forEach(({ points, upTo, live }) => {
                        if (!live || !upTo) return;
                        const [x, y] = points[Math.min(points.length, upTo) - 1];
                        embers.add(x, y, 1, 3);
                    });
                    if (now.age > 0.8 && lastCount !== now.n) {
                        lastCount = now.n;
                        counts[now.n].forEach((points) => points.forEach(([x, y], i) => i % 2 && embers.add(x, y, 0.32, 1)));
                    }
                }
                if (t > -1) embers.add(...rocketAt(t), 0.34, 4);
                return;
            }
            shells.update(dt, t);
            paper.update(dt);
            if (t > 1.9) {
                drip += dt * 70;
                for (; drip > 1; drip -= 1) {
                    const [x, y] = targets[Math.floor(random() * targets.length)];
                    embers.drip(x, y);
                }
            }
        },
        draw: (g, t) => {
            const night = nightAt(t);
            g.globalAlpha = night;
            g.drawImage(sky.image, 0, 0, w, h);
            g.globalAlpha = 1;
            snow(g, t, night * 0.8);
            if (t >= 0) shells.draw(g, t);

            const rise = late ? smooth((t + 1) / 0.9) : smooth((t + 10) / 2.6);
            const shift = (1 - rise) * h * 0.3;
            g.save();
            g.translate(0, shift);
            g.drawImage(town.image, 0, 0, w, h);
            const left = Math.min(0, t);
            g.lineCap = "round";
            handOn(g, tower.x, tower.face, (left / 3600 / 12) * TAU * 1, r * 0.5, r * 0.11, "#3a2b52");
            handOn(g, tower.x, tower.face, (left / 3600) * TAU, r * 0.76, r * 0.08, "#3a2b52");
            handOn(g, tower.x, tower.face, (Math.floor(Math.min(0, t + 0.02)) / 60) * TAU, r * 0.82, r * 0.035, "#d8345f");
            g.restore();
            party.draw(g, t, shift);

            lit(g, () => {
                stamp(g, halo, tower.x, tower.face + shift, { sx: (r / 60) * (t >= 0 ? 1.5 + Math.sin(t * 5) * 0.12 : 1), alpha: 0.42 * night });
                if (t < 0) return;
                shells.flashes.forEach((flash) => stamp(g, halo, flash.x, h * 0.95, { sx: 3.6 * u, sy: 0.55 * u, alpha: (1 - flash.life) ** 2 * 0.4 }));
            });

            lit(g, () => {
                g.lineCap = "round";
                g.lineJoin = "round";
                const now = late ? null : countOf(t);
                if (now) {
                    const power = 1 - smooth((now.age - 0.76) / 0.24);
                    stamp(g, halo, cx, countY, { sx: (countSize / 110) * 1.1, alpha: 0.32 * power * smooth(now.age / 0.4) });
                    headsOf(now).forEach(({ points, upTo, live }) => {
                        glowStroke(g, points, countSize * 0.92, power, upTo);
                        if (!live || !upTo) return;
                        const [x, y] = points[upTo - 1];
                        stamp(g, tip, x, y, { sx: 1.5 * u });
                        stamp(g, glint, x, y, { sx: (1.1 + Math.sin(t * 60) * 0.3) * u, angle: t * 5 });
                    });
                }
                if (t < 0 && t > -1) {
                    const [x, y] = rocketAt(t);
                    stamp(g, tip, x, y, { sx: 1.3 * u });
                    stamp(g, glint, x, y, { sx: 0.9 * u });
                }
                if (t >= 0) {
                    const flash = Math.exp(-t * 2.4);
                    stamp(g, blast, cx, yearY, { sx: (Math.max(w, h) / 220) * (0.7 + easeOut(t) * 0.9), alpha: flash });
                    const formed = smooth((t - 1.4) / 0.6);
                    if (formed > 0) {
                        stamp(g, halo, cx, yearY, { sx: (widthOf(text) * yearSize) / 170, sy: yearSize / 95, alpha: formed * (0.26 + Math.sin(t * 1.7) * 0.04) });
                        g.globalAlpha = formed * (0.94 + Math.sin(t * 23) * 0.03 + Math.sin(t * 37) * 0.03);
                        g.drawImage(yearGlow.image, 0, yearY - yearSize * 0.85, w, yearSize * 1.7);
                        g.globalAlpha = 1;
                    }
                    tones.forEach((color, tone) => {
                        g.beginPath();
                        stars.forEach((star) => {
                            if (star.tone !== tone) return;
                            const [x, y, part] = placeOf(star, t);
                            if (part >= 1 && Math.sin(t * 9 + star.blink) < 0.55) return;
                            const [bx, by] = part >= 1 ? [x, y - 0.8 * u] : placeOf(star, Math.max(0, t - 0.045));
                            g.moveTo(bx, by);
                            g.lineTo(x, y + 0.4 * u);
                        });
                        g.strokeStyle = fade(color, 0.26);
                        g.lineWidth = 7 * u;
                        g.stroke();
                        g.strokeStyle = fade(mix(color, "#ffffff", 0.12), 0.95);
                        g.lineWidth = 2.7 * u;
                        g.stroke();
                    });
                    if (formed >= 1) {
                        for (let i = 0; i < 5; i += 1) {
                            const beat = t * 0.9 + i * 0.37;
                            const part = beat % 1;
                            const [x, y] = targets[Math.floor(Math.abs(Math.sin((Math.floor(beat) + 1) * (i + 1) * 12.9898)) * (targets.length - 1))];
                            stamp(g, glint, x, y, { sx: 1.15 * u * Math.sin(part * Math.PI), angle: part * 0.7 });
                        }
                    }
                }
                embers.draw(g, t);
            });
            if (t >= 0) paper.draw(g, h);
        },
    };
};
