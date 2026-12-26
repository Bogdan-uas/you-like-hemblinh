const rand = (from, to) => from + Math.random() * (to - from);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const blend = (from, to, t) => from + (to - from) * t;
const ramp = (t, from, to) => {
    const u = clamp((t - from) / (to - from), 0, 1);
    return u * u * (3 - 2 * u);
};

const ACTS = { wave: 2, hop: 1.1, tip: 1.9, giggle: 1.4, dance: 2.8, look: 3, lunge: 1.7, cackle: 2.1, snap: 2.6, dark: 3.2, claws: 3, stare: 3.4 };
const TAPS = ["wave", "hop", "tip", "dance", "giggle"];
const IDLES = ["look", "look", "wave", "giggle", "dance", "tip"];
const SPOOK_TAPS = ["lunge", "cackle", "snap", "dark", "claws"];
const SPOOK_IDLES = ["stare", "stare", "snap", "claws", "cackle", "dark"];
const BORN = 3.4;

export const newMind = (grown = false, spooky = false) => ({ spooky, age: grown ? 99 : 0, act: null, t: 0, tap: 0, idle: rand(6, 13), blink: rand(1.5, 4), shut: 0, bump: 9, gazeX: 0, gazeY: 0, sway: 0 });

export const startAct = (mind) => {
    if (mind.age < BORN) return;
    const taps = mind.spooky ? SPOOK_TAPS : TAPS;
    mind.act = taps[mind.tap % taps.length];
    mind.tap += 1;
    mind.t = 0;
};

export const stepMind = (mind, dt, eye) => {
    mind.age += dt;
    mind.bump += dt;
    if (mind.act) {
        mind.t += dt;
        if (mind.t >= ACTS[mind.act]) {
            mind.act = null;
            mind.idle = rand(7, 15);
        }
    } else if (mind.age > BORN) {
        mind.idle -= dt;
        if (mind.idle <= 0) {
            const idles = mind.spooky ? SPOOK_IDLES : IDLES;
            mind.act = idles[Math.floor(Math.random() * idles.length)];
            mind.t = 0;
        }
    }
    mind.blink -= dt;
    if (mind.blink <= 0) {
        mind.shut = 0.17;
        mind.blink = Math.random() < 0.2 ? 0.32 : rand(2.4, 5.6);
    }
    mind.shut = Math.max(0, mind.shut - dt);
    const follow = 1 - Math.exp(-dt * 7);
    let goalX = eye?.x ?? 0;
    let goalY = eye?.y ?? 0;
    if (mind.act === "look") {
        goalX = Math.sin((mind.t / ACTS.look) * Math.PI * 2);
        goalY = -0.35;
    }
    mind.gazeX += (goalX - mind.gazeX) * follow;
    mind.gazeY += (goalY - mind.gazeY) * follow;
};

const spookPose = (mind, clock, id, base, held) => {
    const { age, act, t } = mind;
    const beat = clock + id * 1.7;
    const flicker = 0.86 + 0.08 * Math.sin(beat * 11) + 0.06 * Math.sin(beat * 17.3 + 1) + 0.05 * Math.sin(beat * 29);
    const pulse = (beat * 0.23) % 1;
    const twitch = pulse < 0.045 ? Math.sin((pulse / 0.045) * Math.PI * 3) : 0;
    const pose = {
        age,
        beat,
        hop: 0,
        grow: 0,
        shake: 0,
        lean: 0.022 * Math.sin(beat * 0.8),
        squash: 0.012 * Math.sin(beat * 1.6),
        tilt: -0.07 + 0.05 * Math.sin(beat * 0.6) + mind.gazeX * 0.08 + 0.13 * twitch,
        left: 0.28 + 0.07 * Math.sin(beat * 0.9),
        right: 0.28 + 0.07 * Math.sin(beat * 0.9 + 1.4),
        wristLeft: -0.55 + 0.1 * Math.sin(beat * 1.3),
        wristRight: -0.55 + 0.1 * Math.sin(beat * 1.3 + 1.1),
        curl: 0.5 + 0.4 * Math.sin(beat * 1.9),
        open: mind.shut > 0 ? Math.abs(mind.shut - 0.085) / 0.085 : 1,
        narrow: 0.12,
        rage: 0,
        glow: flicker,
        eyes: flicker + 0.1,
        gape: 0.28 + 0.05 * Math.sin(beat * 1.1),
        gazeX: mind.gazeX,
        gazeY: mind.gazeY,
        sway: 0,
    };
    if (mind.bump < 1) pose.squash += 0.08 * Math.exp(-mind.bump * 6) * Math.cos(mind.bump * 19);
    const roar = (on, time) => {
        pose.grow += 0.17 * on;
        pose.shake += 0.022 * Math.sin(time * 52) * on;
        pose.left = blend(pose.left, 0.5 + 0.05 * Math.sin(time * 40), on);
        pose.right = blend(pose.right, 0.5 + 0.05 * Math.sin(time * 40 + 1), on);
        pose.wristLeft = blend(pose.wristLeft, 0.42, on);
        pose.wristRight = blend(pose.wristRight, 0.42, on);
        pose.curl = blend(pose.curl, 1, on);
        pose.gape = blend(pose.gape, 1, on);
        pose.rage = on;
        pose.narrow *= 1 - on;
        pose.open = blend(pose.open, 1, on);
        pose.glow += 0.4 * on;
        pose.eyes += 0.4 * on;
    };
    if (age < BORN) {
        const spark = ramp(age, 1, 1.7) * (age < 1.7 && Math.sin(age * 61) > 0.35 ? 0.25 : 1);
        pose.eyes *= spark;
        pose.glow *= ramp(age, 1.75, 2.15);
        pose.gape = 0.05 + 0.23 * ramp(age, 1.75, 2.15);
        pose.tilt += 0.32 * (1 - ramp(age, 1.8, 2.2));
        roar(ramp(age, 2.2, 2.38) * (1 - ramp(age, 2.95, BORN)), age);
    } else if (act) {
        const whole = ACTS[act];
        const on = ramp(t, 0, 0.22) * (1 - ramp(t, whole - 0.4, whole));
        if (act === "lunge") {
            const crouch = ramp(t, 0, 0.28) * (1 - ramp(t, 0.28, 0.4));
            pose.squash += 0.1 * crouch;
            pose.narrow += 0.5 * crouch;
            roar(ramp(t, 0.3, 0.42) * (1 - ramp(t, 1.2, whole)), t);
        } else if (act === "cackle") {
            const laugh = Math.sin(t * 27);
            pose.squash += 0.026 * laugh * on;
            pose.lean -= 0.07 * on;
            pose.tilt += (0.12 * Math.sin(t * 4.5) + 0.03 * laugh) * on;
            pose.gape = blend(pose.gape, 0.72 + 0.26 * laugh, on);
            pose.narrow = blend(pose.narrow, 0.75, on);
            pose.left = blend(pose.left, 0.6 + 0.05 * laugh, on);
            pose.right = blend(pose.right, 0.6 - 0.05 * laugh, on);
        } else if (act === "snap") {
            const slow = ramp(t, 0, 1.1);
            const back = ramp(t, 1.35, 1.43);
            pose.tilt += 0.62 * slow * (1 - back) - 0.3 * back * Math.exp(-Math.max(0, t - 1.43) * 5) * Math.cos(Math.max(0, t - 1.43) * 24);
            pose.narrow = blend(pose.narrow, 0, on);
            pose.gape = blend(pose.gape, 0.05 + 0.85 * back, on);
        } else if (act === "dark") {
            const out = ramp(t, 0.05, 0.3) * (1 - ramp(t, 1.75, 1.85));
            const eyes = ramp(t, 0.05, 0.3) * (1 - ramp(t, 1.1, 1.25));
            pose.glow *= 1 - out;
            pose.eyes *= 1 - eyes;
            pose.gape = blend(pose.gape, 0.05, out);
            pose.tilt += 0.16 * out;
            roar(ramp(t, 1.78, 1.9) * (1 - ramp(t, 2.6, whole)), t);
        } else if (act === "claws") {
            pose.left = blend(pose.left, 0.72 + 0.34 * Math.sin(t * 3.4), on);
            pose.right = blend(pose.right, 0.72 - 0.34 * Math.sin(t * 3.4), on);
            pose.wristLeft = blend(pose.wristLeft, 0.05, on);
            pose.wristRight = blend(pose.wristRight, 0.05, on);
            pose.curl = blend(pose.curl, 0.5 + 0.5 * Math.sin(t * 8), on);
            pose.lean += 0.05 * Math.sin(t * 3.4) * on;
            pose.narrow = blend(pose.narrow, 0.55, on);
            pose.gape = blend(pose.gape, 0.45, on);
        } else if (act === "stare") {
            pose.narrow = blend(pose.narrow, 0.45, on);
            pose.tilt += 0.2 * on;
            pose.open = 1;
            pose.eyes += 0.25 * on;
        }
    }
    if (held) {
        pose.left = 0.9 + 0.3 * Math.sin(clock * 24);
        pose.right = 0.9 + 0.3 * Math.sin(clock * 24 + 1.3);
        pose.wristLeft = 0.4 * Math.sin(clock * 24 + 0.7);
        pose.wristRight = 0.4 * Math.sin(clock * 24 + 2);
        pose.curl = 0.5 + 0.5 * Math.sin(clock * 20);
        pose.lean = clamp(-base.vx / 5200, -0.2, 0.2);
        pose.gape = Math.max(pose.gape, 0.8);
        pose.rage = 1;
        pose.narrow = 0;
    }
    pose.sway = pose.lean * 1.6 + pose.tilt * 0.6 + 0.06 * Math.sin(beat * 1.4);
    return pose;
};

export const poseOf = (mind, clock, id, base, held) => {
    if (mind.spooky) return spookPose(mind, clock, id, base, held);
    const { age, act, t } = mind;
    const beat = clock + id * 1.7;
    const pose = {
        age,
        hop: 0,
        lean: 0.008 * Math.sin(beat * 1.1),
        squash: 0.011 * Math.sin(beat * 2.2),
        tilt: 0.03 * Math.sin(beat * 0.9) + mind.gazeX * 0.035,
        left: 0.38 + 0.06 * Math.sin(beat * 1.5),
        right: 0.38 + 0.06 * Math.sin(beat * 1.5 + 0.9),
        wristLeft: 0.1 * Math.sin(beat * 1.5 + 0.5),
        wristRight: 0.1 * Math.sin(beat * 1.5 + 1.4),
        open: mind.shut > 0 ? Math.abs(mind.shut - 0.085) / 0.085 : 1,
        happy: false,
        gazeX: mind.gazeX,
        gazeY: mind.gazeY,
        mouth: "smile",
        hat: 0,
        hatTurn: 0,
        sway: 0,
    };
    if (mind.bump < 1) pose.squash += 0.1 * Math.exp(-mind.bump * 6) * Math.cos(mind.bump * 19);
    if (age < BORN) {
        pose.squash += 0.12 * Math.exp(-age * 4) * Math.sin(age * 17);
        pose.open = clamp((age - 1.05) / 0.13, 0, 1);
        if (age > 1.9) pose.squash += 0.11 * Math.exp(-(age - 1.9) * 7) * Math.cos((age - 1.9) * 21);
        const wild = ramp(age, 1.1, 1.35) * (1 - ramp(age, 2.95, BORN));
        pose.left = blend(pose.left, 0.86 + 0.3 * Math.sin(age * 20), wild);
        pose.right = blend(pose.right, 0.86 + 0.3 * Math.sin(age * 20 + 1.1), wild);
        pose.wristLeft += 0.55 * Math.sin(age * 20 + 0.9) * wild;
        pose.wristRight += 0.55 * Math.sin(age * 20 + 2) * wild;
        pose.lean += 0.045 * Math.sin(age * 10) * wild;
        if (age > 2.1 && age < 3) {
            const jump = Math.sin(((age - 2.1) / 0.9) * Math.PI * 2);
            pose.hop = Math.abs(jump) * 0.24;
            pose.squash -= Math.abs(jump) * 0.04;
        }
        pose.happy = age > 2.15 && age < 3.1;
        if (age > 1.9 && age < 3.25) pose.mouth = "open";
    } else if (act) {
        const whole = ACTS[act];
        const on = ramp(t, 0, 0.22) * (1 - ramp(t, whole - 0.3, whole));
        if (act === "wave") {
            pose.right = blend(pose.right, 0.5 + 0.2 * Math.sin(t * 15), on);
            pose.wristRight += (0.35 + 0.5 * Math.sin(t * 15 + 0.8)) * on;
            pose.lean += 0.03 * Math.sin(t * 7.5) * on;
            pose.tilt += 0.08 * on;
            if (on > 0.4) pose.mouth = "open";
        } else if (act === "hop") {
            const jump = Math.abs(Math.sin((t / whole) * Math.PI * 2));
            pose.hop = jump * 0.42;
            pose.squash += 0.05 - jump * 0.1 * on;
            pose.left = blend(pose.left, 0.5 + jump * 0.6, on);
            pose.right = blend(pose.right, 0.5 + jump * 0.6, on);
            pose.happy = on > 0.3;
            pose.mouth = "open";
        } else if (act === "tip") {
            pose.hat = 0.62 * on;
            pose.hatTurn = 0.34 * on;
            pose.right = blend(pose.right, 0.78, on);
            pose.wristRight += 0.35 * on;
            pose.tilt -= 0.1 * on;
            pose.happy = on > 0.6;
        } else if (act === "giggle") {
            pose.squash += 0.028 * Math.sin(t * 30) * on;
            pose.lean += 0.02 * Math.sin(t * 15) * on;
            pose.left = blend(pose.left, 0.05, on);
            pose.right = blend(pose.right, 0.05, on);
            pose.wristLeft += 0.9 * on;
            pose.wristRight += 0.9 * on;
            pose.happy = on > 0.3;
            if (on > 0.3) pose.mouth = "open";
        } else if (act === "dance") {
            const step = Math.sin(t * 7.5);
            pose.lean += 0.085 * step * on;
            pose.tilt -= 0.1 * step * on;
            pose.hop = 0.06 * Math.abs(Math.cos(t * 7.5)) * on;
            pose.left = blend(pose.left, 0.5 - 0.6 * step, on);
            pose.right = blend(pose.right, 0.5 + 0.6 * step, on);
            pose.happy = on > 0.4;
            if (on > 0.4) pose.mouth = "open";
        }
    }
    if (held) {
        pose.left = 0.95 + 0.32 * Math.sin(clock * 21);
        pose.right = 0.95 + 0.32 * Math.sin(clock * 21 + 1.3);
        pose.wristLeft = 0.5 * Math.sin(clock * 21 + 0.7);
        pose.wristRight = 0.5 * Math.sin(clock * 21 + 2);
        pose.lean = clamp(-base.vx / 5200, -0.2, 0.2);
        pose.happy = false;
        pose.open = Math.max(pose.open, age > 1.05 ? 1 : 0);
        pose.mouth = "o";
    }
    pose.sway = pose.lean * 1.6 + pose.tilt * 0.8 + 0.05 * Math.sin(beat * 1.9);
    return pose;
};
