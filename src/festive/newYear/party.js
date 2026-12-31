import { COLORS } from "../../pages/SpecialModePage/logic/colors.js";
import { TAU, easeOut, lerp, mix, smooth } from "../../pages/SpecialModePage/progress/shows/paint.js";
import { drawFigure } from "../figureArt.js";
import { newMind, poseOf, stepMind } from "../figureMind.js";
import { bannerOf, buttonOf, catOf, headsOf, letterOf, owlOf, playersOf, put, shadowOf, tagOf, wendelOf } from "./partyArt.js";
import { isTalking, partySpot } from "./partyPlan.js";

const TEAM_KEYS = Object.keys(COLORS);
const TEAM_COLORS = Object.values(COLORS).map((team) => team.color.slice(0, 7));
const SNOWMAN = { stuff: "snow", hat: "santa", face: "snow", button: "#39404e", scarf: "#7a55d0", scarfDark: "#5a3bab", scarfLight: "#ffe08a" };
const STEP_TIME = 0.34;
const WAVE_EVERY = 5.2;
const WAVE_FROM = 4.4;
const ACTS = { hop: 1.1, dance: 2.8, wave: 2, giggle: 1.4 };
const DANCES = ["dance", "hop", "wave", "dance", "giggle", "hop"];
const PLACES = [-18.4, 18.4, 0];
const CAT_SLEEPS_AT = 24.6;
const CALL_FROM = 2.1;
const CALL_TIME = 2.7;
const CALL_EVERY = 0.42;
const OWL_TRIPS = [
    { from: 5.6, to: 14.6, side: 1 },
    { from: 17.4, to: 26.4, side: -1 },
];

const arc = (p) => (p <= 0 || p >= 1 ? 0 : 4 * p * (1 - p));

const glowing = (color) => {
    const n = parseInt(color.slice(1), 16);
    const light = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    return light < 110 ? mix(color, "#ffffff", 0.45 - light / 400) : color;
};

export const TEAM_LIGHTS = TEAM_COLORS.map(glowing);

const shuffled = (list, random) => {
    const next = [...list];
    for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
};

const beatOf = (t) => {
    const n = Math.ceil(-t);
    return n >= 1 && n <= 10 ? { n, age: n + t } : null;
};

const popperOf = ({ u, random }) => {
    const bits = [];
    return {
        pop: (x, y, colors, count = 18) => {
            for (let i = 0; i < count && bits.length < 260; i += 1) {
                const angle = -Math.PI / 2 + (random() - 0.5) * 1.1;
                const speed = (260 + random() * 430) * u;
                bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, turn: random() * TAU, spin: 5 + random() * 9, life: 0, span: 1.7 + random() * 0.9, color: colors[i % colors.length], size: (3 + random() * 3.4) * u });
            }
        },
        update: (dt) => {
            const drag = Math.exp(-1.9 * dt);
            for (let i = bits.length - 1; i >= 0; i -= 1) {
                const bit = bits[i];
                bit.life += dt / bit.span;
                if (bit.life >= 1) {
                    bits[i] = bits[bits.length - 1];
                    bits.pop();
                    continue;
                }
                bit.vx *= drag;
                bit.vy = bit.vy * drag + 420 * u * dt;
                bit.x += bit.vx * dt;
                bit.y += bit.vy * dt;
            }
        },
        draw: (g, t) => {
            bits.forEach((bit) => {
                const flip = Math.cos(bit.turn + t * bit.spin);
                g.save();
                g.globalAlpha = Math.min(1, (1 - bit.life) * 4);
                g.translate(bit.x, bit.y);
                g.rotate(bit.turn + t * bit.spin * 0.4);
                g.fillStyle = bit.color;
                g.fillRect(-bit.size, -bit.size * 0.55 * flip, bit.size * 2, bit.size * 1.1 * flip);
                g.restore();
            });
        },
    };
};

export const partyOf = ({ w, h, scale, random, late, label, names }, plan, { sparks, rocket }) => {
    const { u, r, spots, floor } = plan;
    const cx = w / 2;
    const heads = headsOf(r, scale);
    const order = shuffled(TEAM_COLORS.map((_, i) => i), random);
    const crowd = spots.map(({ x, y, row }, i) => {
        const team = order[i];
        const side = x < cx ? -1 : 1;
        const from = side < 0 ? -r * 3 : w + r * 3;
        const time = 0.9 + (Math.abs(x - from) / w) * 3.4;
        const lands = -6.6 + random() * 3.6;
        return {
            x: x + (random() - 0.5) * r * 0.16,
            y: y + (random() - 0.5) * r * 0.2,
            row,
            team,
            banner: bannerOf(TEAM_COLORS[team], TEAM_KEYS[team], team, r, scale),
            poses: playersOf(TEAM_COLORS[team], r, scale),
            players: PLACES.map((at) => ({ at: at * (r / 30), late: random() * 0.13, mood: random() * TAU, tall: random() * r * 0.13, head: Math.floor(random() * heads.length) })),
            from,
            starts: lands - time,
            time,
            steps: Math.max(2, Math.round(time / STEP_TIME)),
            wave: (Math.abs(x - cx) / w) * 0.75 + random() * 0.05,
            pace: 0.56 + random() * 0.3,
            phase: random(),
            power: 0.35 + random() * 0.75,
            lean: random() * TAU,
            kick: -9,
            called: -9,
            tag: null,
        };
    });
    const queue = shuffled(crowd, random);
    const calls = [];
    const mostCalls = Math.max(2, Math.min(7, Math.floor(w / (230 * u))));
    let nextCall = CALL_FROM;
    let pointed = null;
    let pointedAt = 0;
    let taken = null;
    const shadow = shadowOf(scale);
    const wendel = { ...plan.wendel, art: wendelOf(plan.wendel.tall, scale), kick: -9 };
    const cat = { ...plan.cat, art: catOf(plan.cat.tall, scale), kick: -9 };
    const giftTop = 46 * cat.art.grow;
    const button = { ...plan.button, art: buttonOf(plan.button.tall, label, scale) };
    const owl = owlOf(58 * u, scale);
    const zed = letterOf(24 * u, scale);
    const ball = plan.snowman.tall / 4.7;
    const base = { id: 1, rot: 0.4, x: plan.snowman.x, y: floor - ball * 0.9, r: ball, vx: 0 };
    const chest = { id: 2, rot: 1.9, x: base.x, y: base.y - ball * 1.76 * 0.82, r: ball * 0.76 };
    const head = { id: 3, rot: 3.1, x: base.x, y: chest.y - ball * 1.34 * 0.8, r: ball * 0.58 };
    const mind = newMind(true);
    let dances = 0;
    let kicked = -9;
    const poppers = popperOf({ u, random });
    let nextPop = 1.4;
    let clock = 0;

    const cheerOf = (one, t) => {
        const jump = t - one.wave;
        const settle = smooth((jump - 1.5) / 1.4);
        const calm = 1 - 0.45 * smooth((t - 15) / 8);
        const beat = (t / one.pace + one.phase) % 1;
        const round = (t - WAVE_FROM) % WAVE_EVERY;
        const crest = t > WAVE_FROM ? (round - (one.x / w) * 1.9) / 0.62 : 0;
        const high = Math.max(arc(jump / 0.7) * 1.15, arc((jump - 0.7) / 0.55) * 0.7, arc(beat) * one.power * 0.4 * settle * calm, arc(crest) * 0.85, arc((t - one.called) / 0.62) * 0.8, arc((t - one.kick) / 0.7) * 1.2);
        return { high, tilt: Math.sin(t * 2.6 + one.lean) * 0.035 * settle };
    };

    const placeOf = (one, t) => {
        if (late && t < 0) return { x: one.x, y: one.y, high: 0, tilt: 0 };
        if (t >= 0) return { x: one.x, y: one.y, ...cheerOf(one, t) };
        const part = (t - one.starts) / one.time;
        if (part <= 0) return null;
        if (part < 1) {
            const walk = part * one.steps;
            return { x: lerp(one.from, one.x, part), y: one.y, high: arc(walk % 1) * 0.2, tilt: Math.sin(walk * Math.PI) * 0.03 };
        }
        const beat = beatOf(t);
        const high = beat ? arc((beat.age - one.phase * 0.09) / 0.5) * (0.12 + (10 - beat.n) * 0.045) : 0;
        return { x: one.x, y: one.y, high, tilt: Math.sin(t * 1.7 + one.lean) * 0.015 };
    };

    const tagFor = (one) => {
        one.tag ??= tagOf(names[one.team], TEAM_COLORS[one.team], Math.max(12.5, 15.5 * u), scale);
        return one.tag;
    };

    const nearest = (x, y) => {
        let best = null;
        crowd.forEach((one) => {
            const far = Math.hypot(one.x - x, (one.y - r * 0.3 - y) * 0.75);
            if (!best || far < best.far) best = { one, far };
        });
        return best.one;
    };

    const tagX = (one) => {
        const half = tagFor(one).w / 2 + 4;
        return Math.max(half, Math.min(w - half, one.x));
    };

    const isApart = (one, other) => Math.abs(tagX(one) - tagX(other)) > (tagFor(one).w + tagFor(other).w) / 2;

    const makeRoom = (one, t) =>
        calls.forEach((call) => {
            if (call.one !== one && !isApart(call.one, one)) call.from = Math.min(call.from, t - CALL_TIME + 0.12);
        });

    const callNext = (t) => {
        const i = queue.findIndex((one) => one !== pointed && calls.every((call) => isApart(call.one, one)) && (!pointed || isApart(pointed, one)));
        if (i < 0) return;
        const [one] = queue.splice(i, 1);
        queue.push(one);
        one.called = t;
        calls.push({ one, from: t });
    };

    const drawTag = (g, one, t, shift, age, left) => {
        const show = Math.min(1, age / 0.22);
        const size = left < 0.2 ? left / 0.2 : 1 - (1 - show) ** 3 + Math.sin(show * Math.PI) * 0.12;
        if (size <= 0.01) return;
        const tag = tagFor(one);
        const x = tagX(one);
        const y = one.y + shift - placeOf(one, t).high * r - r * 1.86;
        const isUnder = taken && x + tag.w / 2 > taken.left && x - tag.w / 2 < taken.right;
        put(g, tag, x, isUnder ? Math.max(y, taken.bottom + tag.h) : y, 0, size, size);
    };

    const poseOfPlayer = (one, player, t, high) => {
        if (late && t < 0) return "calm";
        if (t < one.wave) {
            const beat = beatOf(t);
            return beat && t > one.starts + one.time && beat.age > player.late && beat.age < 0.46 + player.late ? (beat.n <= 3 ? "up" : "fist") : "calm";
        }
        if (high > 0.62 || t < one.wave + 1.8) return "up";
        const mood = Math.sin(t * 1.1 + player.mood);
        return mood > 0.15 ? "up" : mood > -0.6 ? "fist" : "calm";
    };

    const drawTeam = (g, one, t, shift) => {
        const place = placeOf(one, t);
        if (!place) return;
        const ground = one.y + shift;
        put(g, shadow, place.x, ground + r * 0.98, 0, r / 27, r / 31);
        one.players.forEach((player) => {
            const { high } = placeOf(one, t - player.late) ?? place;
            const y = ground - high * r - player.tall;
            put(g, one.poses[poseOfPlayer(one, player, t, high)], place.x + player.at, y, place.tilt);
            put(g, heads[player.head], place.x + player.at, y, place.tilt + Math.sin(t * 2.2 + player.mood) * 0.03);
        });
        put(g, one.banner, place.x, ground - place.high * r * 0.55, place.tilt);
    };

    const wendelAt = (t) => {
        const walk = late ? 1 : smooth((t + 8.6) / 3.2);
        const steps = walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * Math.PI * 7)) * 7 * u : 0;
        const beat = beatOf(t);
        const nod = beat && walk >= 1 ? arc(beat.age / 0.45) : 0;
        const party = smooth(t / 0.45);
        const leap = t > 0 ? arc(t / 0.7) * 0.12 + arc((t - wendel.kick) / 0.7) * 0.1 : 0;
        return {
            x: wendel.x + (1 - walk) * (w - wendel.x + wendel.tall * 0.5),
            y: wendel.y - steps - leap * wendel.tall,
            sway: Math.sin(t * 2.3) * 0.028 * party + (walk < 1 ? Math.sin(walk * Math.PI * 7) * 0.03 : 0),
            tilt: Math.sin(t * 2.3 + 0.7) * 0.055 * party - nod * 0.05,
            right: 0.34 + nod * 0.24 + party * (1.62 + Math.sin(t * 4.6) * 0.16),
            left: 0.5 + nod * 0.12 + party * (1.35 + Math.sin(t * 3.1 + 1) * 0.2),
            mood: t < 0 ? (beat && beat.age < 0.42 && walk > 0.6 ? "talk" : "wait") : isTalking(t) ? (Math.sin(t * 19) > 0 ? "talk" : "happy") : "happy",
        };
    };

    const crystalAt = (pose) => {
        const { grow } = wendel.art;
        const hand = [102 + Math.sin(pose.right) * 111 + 12 * Math.cos(pose.right), -312 + Math.cos(pose.right) * 111];
        const angle = 0.1 + (pose.right - 1.6) * 0.2;
        const tip = [hand[0] + Math.sin(angle) * 138, hand[1] - Math.cos(angle) * 138];
        const cos = Math.cos(pose.sway);
        const sin = Math.sin(pose.sway);
        const turn = ([x, y]) => [pose.x + (x * cos - y * sin) * grow, pose.y + (x * sin + y * cos) * grow];
        return { hand, angle, tip: turn(tip) };
    };

    const drawWendel = (g, t, shift) => {
        const { art } = wendel;
        const { grow } = art;
        const pose = wendelAt(t);
        const { hand, angle } = crystalAt(pose);
        g.save();
        g.translate(pose.x, pose.y + shift);
        g.rotate(pose.sway);
        put(g, art.body, 0, 0);
        put(g, art.staff, hand[0] * grow, hand[1] * grow, angle);
        put(g, art.arm, 102 * grow, -312 * grow, -pose.right);
        const cup = [-(102 + Math.sin(pose.left) * 111 + 12 * Math.cos(pose.left)), -312 + Math.cos(pose.left) * 111];
        put(g, art.glass, cup[0] * grow, (cup[1] + 6) * grow, Math.sin(t * 3.1) * 0.12 - 0.08);
        put(g, art.arm, -102 * grow, -312 * grow, pose.left, -1, 1);
        put(g, art[pose.mood], 0, -340 * grow, pose.tilt);
        g.restore();
    };

    const drawCat = (g, t, shift) => {
        const { art } = cat;
        const { grow } = art;
        const wakes = t >= 0.14;
        const sleeps = !wakes || (t > CAT_SLEEPS_AT && t - cat.kick > 2.5);
        const shock = !sleeps && (t < 1.7 || t - cat.kick < 0.9);
        const jump = arc((t - 0.14) / 0.75) * 0.62 + arc((t - cat.kick) / 0.7) * 0.5;
        const breath = Math.sin(clock * 1.9) * (sleeps ? 0.022 : 0.012);
        const y = cat.y + shift;
        put(g, art.gifts, cat.x, y);
        const seat = y - giftTop - jump * cat.tall;
        const wag = sleeps ? Math.sin(clock * 0.9) * 0.08 : Math.sin(clock * 7) * 0.26 + (shock ? -0.5 : 0);
        put(g, art.tail, cat.x + 22 * grow, seat - 12 * grow, wag);
        put(g, art.body, cat.x, seat, 0, 1 - breath * 0.5, 1 + breath);
        const nod = sleeps ? 0.17 + Math.sin(clock * 1.9) * 0.03 : Math.sin(clock * 2.1) * 0.08;
        put(g, art[sleeps ? "asleep" : shock ? "shock" : "happy"], cat.x, seat - (sleeps ? 54 : 58) * grow, nod);
        if (!sleeps) return;
        for (let i = 0; i < 3; i += 1) {
            const p = (clock * 0.4 + i / 3) % 1;
            g.globalAlpha = Math.sin(p * Math.PI) * 0.9;
            put(g, zed, cat.x + (30 + p * 34) * grow, seat - (112 + p * 46) * grow, 0.2 + Math.sin(p * 5) * 0.2, 0.55 + p * 0.6, 0.55 + p * 0.6);
        }
        g.globalAlpha = 1;
    };

    const drawSnowman = (g, t, shift) => {
        const jump = arc(t / 0.8) * 0.7 + arc((t - kicked) / 0.8) * 0.6;
        const pose = poseOf(mind, clock, 1, base, false);
        const beat = beatOf(t);
        if (beat) {
            pose.left += arc(beat.age / 0.5) * 0.5;
            pose.right += arc(beat.age / 0.5) * 0.5;
        }
        pose.hop += jump;
        if (jump > 0) {
            pose.left = lerp(pose.left, 1.05, Math.min(1, jump * 2));
            pose.right = lerp(pose.right, 1.05, Math.min(1, jump * 2));
        }
        if (t >= 0) {
            pose.mouth = "open";
            pose.happy = pose.happy || Math.sin(t * 0.8) > 0.3;
        }
        g.save();
        g.translate(0, shift);
        put(g, shadow, base.x, floor, 0, ball / 24, ball / 24);
        drawFigure(g, [base, chest, head], SNOWMAN, pose);
        g.restore();
    };

    const buttonAt = (t) => {
        const out = t - 2.7;
        const rise = easeOut(out / 0.7);
        const ride = Math.sin(Math.max(0, out - 0.7) * 0.42);
        const toss = arc(((out - 1.5) % 3.1) / 0.95) * smooth(out / 2.4);
        const x = button.x + ride * w * (plan.isTall ? 0.12 : 0.045);
        const sea = Math.sin(t * 5.3 + x * 0.012) * r * 0.16;
        const high = toss * 0.55;
        return { x, y: floor - r * 1.75 + (1 - rise) * r * 4 + sea - high * button.tall, tilt: Math.sin(t * 3.7) * 0.06 + toss * 0.16 * Math.sin(out), out };
    };

    const drawButton = (g, t, shift) => {
        if (t < 2.7) return;
        const at = buttonAt(t);
        put(g, button.art, at.x, at.y + shift, at.tilt);
    };

    const tripAt = ({ from, to, side }, t) => {
        const p = (t - from) / (to - from);
        return { x: side > 0 ? lerp(-90 * u, w + 520 * u, p) : lerp(w + 90 * u, -520 * u, p), y: h * (plan.isTall ? 0.8 : 0.79) + Math.sin(t * 1.5) * h * 0.018 };
    };

    const drawOwl = (g, t) => {
        const trip = OWL_TRIPS.find((one) => t > one.from && t < one.to);
        if (!trip) return;
        const at = tripAt(trip, t);
        const flap = Math.sin(t * 13);
        g.save();
        const speed = Math.abs(tripAt(trip, t + 0.5).x - at.x) * 2;
        const gap = 34 * u;
        const points = Array.from({ length: 13 }, (_, i) => {
            const past = (30 * u + i * gap) / speed;
            const old = tripAt(trip, t - past);
            return [old.x, old.y + 12 * u + Math.sin(t * 6 - i * 0.7) * (2 + i * 0.35) * u];
        });
        g.strokeStyle = "#fff3cf";
        g.lineWidth = 2 * u;
        g.beginPath();
        g.moveTo(at.x, at.y + 10 * u);
        points.forEach(([x, y]) => g.lineTo(x, y));
        g.stroke();
        points.slice(0, -1).forEach(([x, y], i) => {
            const [nx, ny] = points[i + 1];
            g.fillStyle = TEAM_LIGHTS[(i * 5 + (trip.side > 0 ? 0 : 33)) % TEAM_LIGHTS.length];
            g.beginPath();
            g.moveTo(lerp(x, nx, 0.08), lerp(y, ny, 0.08));
            g.lineTo(lerp(x, nx, 0.92), lerp(y, ny, 0.92));
            g.lineTo((x + nx) / 2 - Math.sin(t * 6 - i * 0.7) * 4 * u, (y + ny) / 2 + 27 * u);
            g.fill();
        });
        const turn = trip.side * 0.16 + flap * 0.03;
        const lift = -flap * 3 * u;
        put(g, owl.wing, at.x + 10 * u, at.y + lift - 4 * u, -0.15 - flap * 0.75);
        put(g, owl.wing, at.x - 10 * u, at.y + lift - 4 * u, 0.15 + flap * 0.75, -1, 1);
        put(g, owl.body, at.x, at.y + lift, turn);
        g.restore();
    };

    return {
        update: (dt, t) => {
            clock += dt;
            stepMind(mind, dt, { x: Math.sin(t * 0.6) * 0.7, y: -0.8 });
            poppers.update(dt);
            const pose = wendelAt(t);
            const tip = crystalAt(pose).tip;
            if (t < 0) {
                mind.act = null;
                if (!late && t > -5.2) sparks(tip[0], tip[1], 0.24, random() < dt * 40 ? 1 : 0);
                return;
            }
            if (t < 0.6) sparks(tip[0], tip[1], 1.1, 3);
            else sparks(tip[0], tip[1], 0.42, random() < dt * 75 ? 1 : 0);
            if (!mind.act && t > 0.9 && mind.idle > 0.5) {
                mind.act = DANCES[dances % DANCES.length];
                mind.t = 0;
                dances += 1;
            }
            if (mind.act && mind.t + dt >= (ACTS[mind.act] ?? 0)) mind.act = null;
            for (let i = calls.length - 1; i >= 0; i -= 1) if (t - calls[i].from > CALL_TIME) calls.splice(i, 1);
            if (t > nextCall && calls.length < mostCalls) {
                nextCall = t + CALL_EVERY;
                callNext(t);
            }
            if (t > nextPop) {
                nextPop = t + (0.5 + random() * 0.6) * (t > 15 ? 1.7 : 1);
                const one = crowd[Math.floor(random() * crowd.length)];
                const place = placeOf(one, t);
                poppers.pop(place.x, one.y - place.high * r - r * 1.6, [TEAM_LIGHTS[one.team], "#ffd257", "#ffffff", TEAM_LIGHTS[one.team]]);
            }
        },
        keepOff: (left, right, bottom) => {
            taken = { left, right, bottom };
        },
        point: (x, y, t) => {
            const one = t > 0.9 && partySpot(plan, x, y) === "crowd" ? nearest(x, y) : null;
            if (one === pointed) return;
            pointed = one;
            pointedAt = t;
            if (!one) return;
            const i = calls.findIndex((call) => call.one === one);
            if (i >= 0) calls.splice(i, 1);
            makeRoom(one, t);
        },
        tap: (x, y, t) => {
            const spot = partySpot(plan, x, y);
            if (t < 0.9 || !spot) return;
            if (spot === "wendel") {
                wendel.kick = t;
                const [tx, ty] = crystalAt(wendelAt(t)).tip;
                sparks(tx, ty, 1.3, 90);
                rocket(tx, "#ffd257");
                return;
            }
            if (spot === "cat") {
                cat.kick = t;
                return;
            }
            if (spot === "snowman") {
                kicked = t;
                return;
            }
            const one = nearest(x, y);
            one.kick = t;
            makeRoom(one, t);
            const i = calls.findIndex((call) => call.one === one);
            if (i >= 0) calls[i].from = Math.max(calls[i].from, t - 0.22);
            else if (one !== pointed) calls.push({ one, from: t });
            const color = TEAM_LIGHTS[one.team];
            poppers.pop(one.x, one.y - r * 1.6, [color, "#ffffff", color, "#ffd257"], 26);
            rocket(one.x, color);
        },
        draw: (g, t, shift) => {
            drawSnowman(g, t, shift);
            drawCat(g, t, shift);
            drawWendel(g, t, shift);
            drawButton(g, t, shift);
            crowd.forEach((one) => drawTeam(g, one, t, shift));
            poppers.draw(g, t);
            drawOwl(g, t);
            calls.forEach(({ one, from }) => drawTag(g, one, t, shift, t - from, from + CALL_TIME - t));
            if (pointed) drawTag(g, pointed, t, shift, t - pointedAt, 1);
        },
    };
};
