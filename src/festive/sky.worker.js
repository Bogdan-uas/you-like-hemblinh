import { CELL, addBump, createField, heightAt, levelAt, meanOf, openX, packField, plainOf, relax, scoop, setShut, slopeAt } from "./pileField.js";
import { drawCap, drawDrift, drawGhost, drawSnow } from "./pileArt.js";
import { drawFigure } from "./figureArt.js";
import { newMind, poseOf, startAct, stepMind } from "./figureMind.js";
import { cutPile, layHeap, liftHeap, newHeap, stackSlot } from "./heap.js";
import { drawSpook } from "./spookArt.js";
import { TOOL_LONG, drawTool } from "./toolArt.js";

const TAU = Math.PI * 2;
const GRAVITY = 1500;
const STACK = 0.84;
const FULL = 3;
const MAX_BALLS = 9;
const MAX_LOOSE = 70;
const MAX_BURST = 190;
const HARD_FALL = 1150;
const HARD_SIDE = 760;
const HARD_HELD = 1700;
const DENSE = 0.9;
const CALM_RATE = 76;
const SOFT_WAIT = 0.12;

const nextFrame = self.requestAnimationFrame ? (run) => self.requestAnimationFrame(run) : (run) => setTimeout(() => run(performance.now()), 16);

const KINDS = {
    dust: { size: [3.5, 8], fall: [26, 58], ease: 0.5, sway: [8, 22], rate: [0.1, 0.22], dip: 0, tilt: 0, spin: 0, stir: 1.2, pack: 0.5 },
    snow: { size: [15, 34], fall: [36, 72], ease: 0.6, sway: [12, 30], rate: [0.09, 0.2], dip: 0.12, tilt: 0.25, spin: 0.5, turn: [0.12, 0.35], thin: 0.5, stir: 1, pack: 0.24 },
    leaf: { size: [18, 34], fall: [46, 82], ease: 0.32, sway: [34, 70], rate: [0.22, 0.38], dip: 0.42, tilt: 0.85, spin: 0.35, turn: [0.08, 0.24], stir: 1.1, pack: 0.2, slide: 1 },
    petal: { size: [13, 25], fall: [34, 62], ease: 0.3, sway: [22, 48], rate: [0.26, 0.46], dip: 0.35, tilt: 0.8, spin: 0.5, turn: [0.2, 0.5], stir: 1.3, pack: 0.18, slide: 1 },
    flower: { size: [16, 30], fall: [42, 72], ease: 0.4, sway: [12, 28], rate: [0.16, 0.3], dip: 0.15, tilt: 0.2, spin: 2.2, turn: [0.05, 0.15], stir: 1, pack: 0.2, slide: 1 },
    heart: { size: [15, 31], fall: [44, 78], ease: 0.38, sway: [18, 40], rate: [0.18, 0.32], dip: 0.25, tilt: 0.55, spin: 0.1, stir: 1, pack: 0.22, bounce: 0.18, slide: 1 },
    confetti: { size: [8, 14], fall: [54, 96], ease: 0.22, sway: [10, 26], rate: [0.4, 0.8], dip: 0.3, tilt: 0.5, spin: 2.4, turn: [0.7, 1.7], stir: 1.4, pack: 0.42, slide: 0.6 },
    spark: { size: [14, 27], fall: [38, 70], ease: 0.5, sway: [10, 24], rate: [0.12, 0.24], dip: 0, tilt: 0.2, spin: 0.7, glint: 1, stir: 1, pack: 0.14 },
    egg: { size: [18, 31], fall: [92, 140], ease: 0.8, sway: [4, 10], rate: [0.12, 0.2], dip: 0, tilt: 0.2, spin: 1, stir: 0.5, pack: 0.42, bounce: 0.46, slide: 0.5 },
    hat: { size: [18, 31], fall: [66, 108], ease: 0.55, sway: [14, 30], rate: [0.18, 0.3], dip: 0.15, tilt: 0.5, spin: 0.9, stir: 0.8, pack: 0.3, bounce: 0.34, slide: 0.7 },
    ember: { size: [14, 28], fall: [-26, -58], ease: 0.6, sway: [14, 34], rate: [0.1, 0.2], dip: 0, tilt: 0.2, spin: 0.6, glint: 1, stir: 1 },
    lantern: { size: [28, 56], fall: [-22, -44], ease: 0.9, sway: [14, 32], rate: [0.07, 0.12], dip: 0.15, tilt: 0.16, spin: 0, stir: 0.7 },
    bat: { size: [22, 44], fall: [0, 0], ease: 0.35, sway: [0, 0], rate: [0.1, 0.16], dip: 0, tilt: 0, spin: 0, stir: 0.8 },
};

const rand = (from, to) => from + Math.random() * (to - from);
const mix = (pair, t) => pair[0] + (pair[1] - pair[0]) * t;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

let sky = null;
let ground = null;
let ctx = null;
let gtx = null;
let stage = null;
let stx = null;
let high = 0;
let staged = false;
let sprites = [];
let plan = null;
let view = null;
let floorY = 0;
let strip = 0;
let resized = false;
let dirty = true;
let stale = false;
let soft = 0;
let beat = 16;
let ticked = 0;
let turn = 0;
let clock = 0;
let before = 0;

let field = null;
let pieces = [];
let balls = [];
let flakes = [];
let loose = [];
let bits = [];
let pours = [];
let ledges = [];
let wipe = null;
let settling = [];
let slumps = [];
let heap = null;
let hidden = false;
let seed = 1;
let held = null;
let brush = false;
let ghost = null;
let pressed = null;
let gust = null;
let gustAt = 6;
let toldAt = 0;
let changed = true;
let saveAt = 0;
let dotSprite = null;
let lumps = [];

const tool = { x: 0, y: 0, angle: 0, show: 0, held: false, dx: 0, dy: 0, sink: 0, base: null, spray: 0, moving: false };

const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, at: 0 };

const snowy = () => plan.pile === "snow";
const piles = () => !!plan.pile;
const topLimit = () => (view.width < 600 ? 30 : 44) * view.unit;
const pieceLimit = () => Math.round(clamp(view.width * 0.24, 90, 500));
const maxBall = () => clamp(view.width * 0.034, 25, 44);

const touch = () => {
    dirty = true;
    changed = true;
    if (!saveAt) saveAt = clock + 8;
};

const touchSoft = () => {
    changed = true;
    if (!soft) soft = clock;
    if (!saveAt) saveAt = clock + 8;
};

const windAt = (x, y) => {
    const base = plan.wind ?? 0;
    const breeze = Math.sin(clock * 0.21 + 1) * 11 + Math.sin(clock * 0.53 + y * 0.003) * 6 + Math.sin(clock * 1.7 + y * 0.011 + x * 0.002) * 3;
    if (!gust) return base + breeze;
    const front = (x - gust.x) / 380;
    return base + breeze + gust.power * Math.exp(-front * front);
};

const newFlake = (seedling, first) => {
    const kind = KINDS[seedling.kind];
    const depth = seedling.depth;
    return {
        ...seedling,
        k: kind,
        size: mix(kind.size, depth) * (seedling.scale ?? 1) * view.unit,
        fall: mix(kind.fall, depth) * rand(0.88, 1.12) * view.unit,
        sway: rand(...kind.sway) * view.unit,
        rate: rand(...kind.rate) * TAU,
        phase: rand(0, TAU),
        angle: kind.tilt && kind.spin < 0.3 ? rand(-0.3, 0.3) : rand(0, TAU),
        spin: rand(-1, 1) * kind.spin,
        flip: rand(0, TAU),
        turn: kind.turn ? rand(...kind.turn) * TAU : 0,
        x: first ? rand(0, view.width) : rand(-40, view.width + 40),
        y: 0,
        vx: 0,
        vy: 0,
        land: null,
        alpha: mix(seedling.kind === "dust" ? [0.35, 0.75] : [0.55, 0.92], depth),
    };
};

const respawn = (flake, first = false) => {
    delete flake.fade;
    Object.assign(flake, newFlake(flake, first));
    if (flake.kind === "bat") {
        flake.dir = Math.random() < 0.5 ? -1 : 1;
        flake.x = first ? rand(0, view.width) : flake.dir > 0 ? -60 : view.width + 60;
        flake.y = rand(0.08, 0.72) * view.height;
        flake.cruise = rand(80, 150) * view.unit * (0.7 + flake.depth * 0.5);
        return;
    }
    const up = flake.fall < 0;
    if (first) flake.y = rand(-0.1, up ? 1 : 0.86) * view.height;
    else flake.y = up ? view.height + flake.size + rand(0, 90) : -flake.size - rand(0, 90);
    flake.vy = flake.fall;
};

const fieldOf = (base) => (base ? base.snow : field);
const startOf = (base) => (base ? base.x : 0);
const topOf = (base, x) => {
    if (!base) return floorY;
    const edge = clamp(Math.min(x - base.x, base.x + base.w - x), 0, base.round);
    const side = base.round - edge;
    return base.y + base.round - Math.sqrt(Math.max(0, base.round * base.round - side * side));
};
const depthOn = (base, x) => heightAt(fieldOf(base), x - startOf(base));
const surfaceOn = (base, x) => topOf(base, x) - depthOn(base, x);
const surface = (x) => surfaceOn(null, x);
const ledgeAt = (x) => (hidden ? null : ledges.find((ledge) => !ledge.covered && x > ledge.x + 1 && x < ledge.x + ledge.w - 1) ?? null);
const pieceY = (piece) => topOf(piece.base, piece.x) - piece.up;

const spareSnow = (area, base) => {
    const pile = fieldOf(base);
    const width = base ? base.w : view.width;
    const total = meanOf(pile) * width;
    const limit = (base ? Math.min(17 * view.unit, base.h * 0.4) : topLimit()) * width;
    const over = Math.min(total + area - limit, area * 3);
    if (over <= 0) return;
    const keep = Math.max(0, 1 - over / Math.max(1, total));
    for (let i = 0; i < pile.length; i += 1) pile[i] *= keep;
};

const trimEdges = (ledge) => {
    const { snow } = ledge;
    const last = snow.length - 1;
    const count = Math.min(9, Math.floor(last / 2));
    for (let i = 0; i < count; i += 1) {
        const most = 1.5 + i * 2.6;
        [i, last - i].forEach((at) => {
            if (snow[at] <= most) return;
            const spare = (snow[at] - most) * CELL;
            snow[at] = most;
            const x = at === i ? ledge.x - 9 : ledge.x + ledge.w + 9;
            if (x > 0 && x < view.width && spare > 0.4) {
                addBump(field, x, 24, spare);
                relax(field, x, 70, 0.3, 2);
            }
        });
    }
};

const addSnow = (x, half, area, base = null, steep = 0.3, mark = touch) => {
    addBump(fieldOf(base), x - startOf(base), half, area);
    relax(fieldOf(base), x - startOf(base), half * 2 + 40, steep, 4);
    if (base) trimEdges(base);
    mark();
};

const areaOf = (size, kind) => size * size * KINDS[kind].pack;

const dropPiece = (index) => {
    const [gone] = pieces.splice(index, 1);
    const half = gone.size * 0.62;
    const peak = gone.area / half;
    if (gone.slot) {
        touch();
        return gone;
    }
    addBump(fieldOf(gone.base), gone.x - startOf(gone.base), half, -gone.area);
    pieces.forEach((piece) => {
        if (piece.slot || piece.order < gone.order || piece.base !== gone.base) return;
        const d = Math.abs(piece.x - gone.x) / half;
        if (d < 1) piece.up = Math.max(piece.size * 0.12, piece.up - (peak * (1 + Math.cos(Math.PI * d))) / 2);
    });
    touch();
    return gone;
};

const restSpot = (x, size, slide, base, from = -Infinity, to = Infinity) => {
    const low = Math.max(from, base ? base.x + 4 : 0);
    const high = Math.min(to, base ? base.x + base.w - 4 : view.width);
    const settled = (spot) => (base ? spot : openX(field, spot));
    let at = settled(clamp(x, low, high));
    for (let i = 0; i < 14; i += 1) {
        const left = depthOn(base, at - size * 0.6);
        const right = depthOn(base, at + size * 0.6);
        const own = depthOn(base, at);
        if (own - Math.min(left, right) < size * 0.3 * (slide ?? 1)) break;
        at = settled(clamp(at + (left < right ? -1 : 1) * size * 0.35, low, high));
    }
    return at;
};

const stamp = (piece) => {
    gtx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    drawPiece(gtx, piece, pieceY(piece) - (floorY - strip));
};

const drawPiece = (to, piece, y) => {
    to.save();
    to.translate(piece.x + (piece.ox ?? 0), y + (piece.oy ?? 0));
    to.rotate(piece.angle);
    to.scale(1, piece.squash);
    to.globalAlpha = piece.alpha;
    if (piece.tone) {
        const tall = piece.size * 0.45;
        to.fillStyle = piece.tone;
        to.beginPath();
        to.roundRect(-piece.size / 2, -tall / 2, piece.size, tall, 2);
        to.fill();
    } else to.drawImage(sprites[piece.sprite], -piece.size / 2, -piece.size / 2, piece.size, piece.size);
    to.restore();
};

const nearBall = (x, size) => balls.some((ball) => Math.abs(ball.x - x) < ball.r + size);

const layPiece = (piece) => {
    if (piece.base && !ledges.includes(piece.base)) piece.base = null;
    addBump(fieldOf(piece.base), piece.x - startOf(piece.base), piece.size * 0.62, piece.area);
    piece.order = seed;
    seed += 1;
    pieces.push(piece);
    changed = true;
    if (!saveAt) saveAt = clock + 8;
    const kin = piece.base ? pieces.filter((other) => other.base === piece.base) : null;
    if (kin && kin.length > piece.base.w * 0.13) dropPiece(pieces.indexOf(kin[0]));
    else if (pieces.length > pieceLimit()) {
        const spare = Math.min(3, pieces.length - pieceLimit());
        for (let i = 0; i < spare; i += 1) dropPiece(0);
    } else if (dirty || nearBall(piece.x, piece.size)) dirty = true;
    else stamp(piece);
};

const settle = (flake, base) => {
    const { k } = flake;
    const x = restSpot(flake.x, flake.size, k.slide, base);
    const area = areaOf(flake.size, flake.kind);
    const lean = Math.atan(-slopeAt(fieldOf(base), x - startOf(base), flake.size * 0.6));
    const flat = k.bounce ? 1 : rand(0.5, 0.95);
    const near = Math.round((flake.angle - lean) / Math.PI) * Math.PI;
    const angle = k.bounce || k.spin > 1 ? flake.angle : lean * 0.8 + near + rand(-0.4, 0.4);
    flake.land = {
        t: 0,
        long: k.bounce ? 0.16 : 0.34,
        x0: flake.x,
        y0: flake.y,
        a0: flake.angle + flake.lean,
        s0: flake.squash,
        o0: flake.shown,
        piece: { base, x, up: depthOn(base, x) + flake.size * (k.bounce ? 0.34 : 0.2), angle, squash: flat, size: flake.size, area, alpha: 0.94, sprite: flake.sprite, tone: flake.tone, kind: flake.kind },
    };
};

const finish = (list, index) => {
    const flake = list[index];
    if (list === loose) list.splice(index, 1);
    else respawn(flake);
};

const stepLanding = (flake, dt, list, index) => {
    const { land } = flake;
    land.t = Math.min(1, land.t + dt / land.long);
    const e = 1 - (1 - land.t) ** 2;
    if (land.melt) {
        flake.shown = land.o0 * (1 - land.t);
        if (land.t >= 1) finish(list, index);
        return;
    }
    const { piece } = land;
    flake.x = land.x0 + (piece.x - land.x0) * e;
    flake.y = land.y0 + (pieceY(piece) - land.y0) * e;
    flake.drawAngle = land.a0 + (piece.angle - land.a0) * e;
    flake.squash = land.s0 + (piece.squash * (land.s0 < 0 ? -1 : 1) - land.s0) * e;
    flake.shown = land.o0 + (piece.alpha - land.o0) * e;
    if (land.t >= 1) {
        piece.squash = flake.squash;
        layPiece(piece);
        finish(list, index);
    }
};

const stirred = (flake, dt) => {
    if (clock - pointer.at > 0.12) return;
    const dx = flake.x - pointer.x;
    const dy = flake.y - pointer.y;
    const far = dx * dx + dy * dy;
    if (far > 16900) return;
    const pull = (1 - far / 16900) * flake.k.stir * Math.min(1, dt * 9);
    flake.vx += (clamp(pointer.vx, -900, 900) * 0.55 - flake.vx) * pull;
    flake.vy += (clamp(pointer.vy, -900, 900) * 0.45 - flake.vy) * pull;
};

const stepBat = (flake, dt) => {
    flake.phase += flake.rate * dt;
    const aim = flake.dir * flake.cruise;
    const lift = Math.sin(flake.phase * 3.1) * 46 + Math.sin(flake.phase * 1.3 + 2) * 30 - 6;
    flake.vx += (aim + windAt(flake.x, flake.y) * 0.4 - flake.vx) * Math.min(1, dt / flake.k.ease);
    flake.vy += (lift - flake.vy) * Math.min(1, dt / flake.k.ease);
    stirred(flake, dt);
    flake.x += flake.vx * dt;
    flake.y += flake.vy * dt;
    flake.beat = (flake.beat ?? rand(0, 5)) + dt * (flake.vy < 0 ? 10.5 : 7);
    flake.squash = 1 - 0.55 * (0.5 - 0.5 * Math.cos(flake.beat));
    flake.drawAngle = clamp(flake.vy / 320, -0.4, 0.4) * flake.dir;
    flake.shown = flake.alpha;
    if (flake.x < -90 || flake.x > view.width + 90 || flake.y < -120 || flake.y > view.height + 60) respawn(flake);
};

const stepFlake = (flake, dt, list, index) => {
    if (flake.land) {
        stepLanding(flake, dt, list, index);
        return;
    }
    if (flake.kind === "bat") {
        stepBat(flake, dt);
        return;
    }
    const { k } = flake;
    flake.phase += flake.rate * dt;
    const swing = Math.cos(flake.phase);
    const drift = windAt(flake.x, flake.y) * (0.55 + flake.depth * 0.6);
    const aimX = drift + flake.sway * flake.rate * swing;
    const aimY = flake.fall * (1 + k.dip * Math.cos(flake.phase * 2));
    const ease = 1 - Math.exp(-dt / k.ease);
    flake.vx += (aimX - flake.vx) * ease;
    flake.vy += (aimY - flake.vy) * ease;
    stirred(flake, dt);
    const foot = flake.size * (k.bounce ? 0.34 : 0.2);
    const was = flake.y + foot;
    const fromX = flake.x;
    flake.x += flake.vx * dt;
    flake.y += flake.vy * dt;
    flake.angle += (flake.spin + clamp(flake.vx - aimX, -400, 400) * 0.004) * dt;
    flake.lean = k.tilt * swing;
    flake.drawAngle = flake.angle + flake.lean;
    flake.flip += flake.turn * dt;
    const face = Math.cos(flake.flip);
    flake.squash = flake.turn ? (face < 0 ? -1 : 1) * Math.max(k.thin ?? 0.16, Math.abs(face)) : 1;
    flake.shown = k.glint ? flake.alpha * (0.55 + 0.45 * Math.sin(flake.phase * 5)) : flake.alpha;

    if (flake.fade !== undefined) {
        flake.fade -= dt;
        flake.shown *= clamp(flake.fade / 0.6, 0, 1);
        if (flake.fade <= 0) finish(list, index);
        return;
    }

    const wide = view.width + 140;
    if (flake.x < -70) flake.x += wide;
    else if (flake.x > view.width + 70) flake.x -= wide;

    const ledge = ledges.length ? ledgeAt(flake.x) : null;
    let base = null;
    if (ledge && flake.y + foot > ledge.y - 60 && flake.y < ledge.y + ledge.h) {
        const top = surfaceOn(ledge, flake.x);
        if (flake.fall > 0 && was <= top + 5) base = ledge;
        else if (flake.y + foot > topOf(ledge, flake.x) + 3) {
            if (ledgeAt(fromX) === ledge) flake.land = { t: 0, long: 0.25, melt: true, o0: flake.shown };
            else {
                flake.x = fromX;
                flake.vx *= -0.3;
            }
            return;
        }
    }

    if (flake.fall < 0) {
        if (flake.y < -flake.size - 20) finish(list, index);
        return;
    }
    if (!piles() || hidden) {
        if (flake.y > view.height + flake.size) finish(list, index);
        return;
    }
    const inside = flake.x >= 0 && flake.x <= view.width;
    if (!inside) {
        if (flake.y > floorY + flake.size) finish(list, index);
        return;
    }
    const deep = flake.y + foot - surfaceOn(base, flake.x);
    if (flake.vy <= 0 || deep < 0) return;
    if (deep > 46) {
        flake.fade = 0.4;
        return;
    }
    if (snowy()) {
        const uneven = 0.75 + 0.5 * (0.5 + 0.5 * Math.sin(flake.x * 0.0083 + 2) * Math.sin(flake.x * 0.0021 + 0.7));
        flake.land = { t: 0, long: 0.3, melt: true, o0: flake.shown };
        const area = areaOf(flake.size, flake.kind) * uneven;
        spareSnow(area, base);
        addSnow(flake.x, flake.size + 22, area, base, 0.3, touchSoft);
        return;
    }
    if (k.bounce && flake.vy > 34) {
        flake.vy *= -k.bounce;
        flake.vx = flake.vx * 0.7 + slopeAt(fieldOf(base), flake.x - startOf(base), 10) * 50 + rand(-14, 14);
        flake.spin += flake.vx * 0.02;
        flake.y = surfaceOn(base, flake.x) - foot;
        return;
    }
    settle(flake, base);
};

const throwUp = (piece, vx, vy, most = MAX_LOOSE) => {
    if (loose.length >= most) return false;
    const y = piece.y ?? pieceY(piece);
    const flake = newFlake({ kind: piece.kind, depth: 0.6, sprite: piece.sprite, tone: piece.tone, scale: 1 }, true);
    Object.assign(flake, { size: piece.size, x: piece.x, y, vx, vy, angle: piece.angle, flip: 0, squash: piece.squash, shown: piece.alpha, alpha: piece.alpha, lean: 0, drawAngle: piece.angle });
    loose.push(flake);
    return true;
};

const puff = (x, y, power, count, size = 2.6) => {
    if (!snowy()) return;
    for (let i = 0; i < count && bits.length < 160; i += 1) {
        const angle = rand(-Math.PI, 0);
        const speed = rand(0.25, 1) * power;
        bits.push({ x: x + rand(-6, 6), y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - power * 0.2, r: rand(0.5, 1) * size, look: seed++ % 4, rot: angle, spin: rand(-7, 7) });
    }
};

const fling = (x, y, vx, vy, area) => {
    bits.push({ x, y, vx, vy, area, r: Math.max(1.3, Math.sqrt(area / Math.PI)), look: seed++ % 4, rot: rand(0, TAU), spin: rand(-7, 7) });
};

const stepBits = (dt) => {
    for (let i = bits.length - 1; i >= 0; i -= 1) {
        const bit = bits[i];
        const was = bit.y;
        const fromX = bit.x;
        bit.vy += GRAVITY * 0.55 * dt;
        bit.vx *= Math.exp(-dt * 1.6);
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        bit.rot += bit.spin * dt;
        if (bit.y < view.top + bit.r && bit.vy < 0) {
            bit.y = view.top + bit.r;
            bit.vy *= -0.3;
        }
        if (bit.x < 2 || bit.x > view.width - 2) {
            bit.x = clamp(bit.x, 2, view.width - 2);
            bit.vx *= -0.3;
        }
        const ledge = ledgeAt(bit.x);
        let base = null;
        if (ledge && bit.y > ledge.y - 40 && bit.y < ledge.y + ledge.h) {
            if (was <= surfaceOn(ledge, bit.x) + 4) base = ledge;
            else if (bit.y > topOf(ledge, bit.x) + 4) {
                bit.x = ledgeAt(fromX) === ledge ? (bit.x < ledge.x + ledge.w / 2 ? ledge.x - 2 : ledge.x + ledge.w + 2) : fromX;
                bit.vx *= -0.3;
            }
        }
        if (bit.y > surfaceOn(base, bit.x) + 2 && bit.vy > 0) {
            if (bit.area) addSnow(bit.x, 10 + bit.r * 1.6, bit.area, base, 0.4);
            bits.splice(i, 1);
        }
    }
    for (let i = pours.length - 1; i >= 0; i -= 1) {
        const pour = pours[i];
        const base = pour.base && ledges.includes(pour.base) ? pour.base : null;
        const part = Math.min(pour.left, pour.rate * dt);
        pour.left -= part;
        addSnow(pour.x, pour.half, part, base, 0.42);
        if (pour.left <= 0) pours.splice(i, 1);
    }
};

const rootOf = (ball) => (ball.on ? rootOf(ball.on) : ball);
const riderOf = (ball) => balls.find((other) => other.on === ball) ?? null;
const stackFrom = (ball) => {
    const list = [ball];
    for (let top = riderOf(ball); top; top = riderOf(top)) list.push(top);
    return list;
};
const isFigure = (root) => stackFrom(root).length === FULL;
const peakOf = (ball) => {
    const stack = stackFrom(ball);
    const top = stack[stack.length - 1];
    const tall = stack.reduce((sum, one, i) => (i ? sum + (stack[i - 1].r + one.r) * STACK : 0), 0);
    return tall + top.r * (stack.length === FULL ? 2 : 1);
};
const roofFor = (ball) => Math.min(view.top + peakOf(ball), floorFor(ball, null));
const seatOf = (ball, under) => under.y - (under.r + ball.r) * STACK;
const levelOn = (base, x, half) => levelAt(fieldOf(base), x - startOf(base), half);
const floorFor = (ball, base = ball.base) => topOf(base, ball.x) - levelOn(base, ball.x, ball.r * 0.5) - ball.r * 0.9;

const newBall = (x, y, r) => ({ id: seed++, x, y, r, vx: 0, vy: 0, rot: 0, on: null, mind: null, still: false, base: null, mass: 0, leaves: [] });

const removeBall = (ball) => {
    balls = balls.filter((other) => other !== ball);
    balls.forEach((other) => {
        if (other.on === ball) {
            other.on = null;
            other.still = false;
        }
    });
    if (held === ball) held = null;
    touch();
};

const crumble = (ball, push = null) => {
    const kick = push ?? { x: 0, y: 0 };
    const room = floorFor(ball) - ball.y;
    if (snowy()) {
        const airy = room > ball.r;
        const count = Math.round(clamp(ball.r * 1.15, 6, 52) * (airy ? 1.5 : 1));
        const flung = ball.mass * (airy ? 1 : 0.45);
        const shares = Array.from({ length: count }, () => 0.18 + Math.random() ** 3 * 3.4);
        const whole = shares.reduce((sum, share) => sum + share, 0);
        for (let i = 0; i < count; i += 1) {
            const angle = rand(0, TAU);
            const far = Math.sqrt(Math.random()) * ball.r * 0.9;
            const speed = rand(30, 130 + Math.hypot(kick.x, kick.y) * 0.16);
            fling(ball.x + Math.cos(angle) * far, ball.y + Math.sin(angle) * far, Math.cos(angle) * speed + kick.x * 0.22, Math.sin(angle) * speed - rand(30, 150) - Math.abs(kick.y) * 0.08, (flung * shares[i]) / whole);
        }
        if (!airy) pours.push({ x: clamp(ball.x, 0, view.width), base: ball.base, left: ball.mass - flung, rate: (ball.mass - flung) / 0.22, half: ball.r * 1.35 + 8 });
    } else {
        ball.leaves.forEach((leaf) => {
            const angle = rand(0, TAU);
            const far = Math.sqrt(Math.random()) * ball.r * 0.85;
            const x = clamp(ball.x + Math.cos(angle) * far, 1, view.width - 1);
            const piece = { ...leaf, base: null, x, y: Math.min(ball.y + Math.sin(angle) * far, surface(x) - 4), angle: rand(0, TAU), squash: rand(0.5, 1), alpha: 0.94 };
            if (throwUp(piece, Math.cos(angle) * rand(30, 190) + kick.x * 0.25, -rand(40, 270) - Math.abs(kick.y) * 0.1, MAX_BURST)) return;
            const spot = restSpot(ball.x + rand(-2.4, 2.4) * ball.r, leaf.size, 1, null);
            layPiece({ ...leaf, base: null, x: spot, up: depthOn(null, spot) + leaf.size * 0.2, angle: rand(0, TAU), squash: rand(0.5, 0.95), alpha: 0.94, area: areaOf(leaf.size, leaf.kind) });
        });
    }
    removeBall(ball);
};

const shatter = (ball, push) => stackFrom(ball).forEach((one) => crumble(one, push));

const grow = (ball, area, most = 1) => {
    if (ball.r >= maxBall()) return;
    ball.r = Math.min(maxBall(), ball.r + most, Math.sqrt(ball.r * ball.r + area / Math.PI));
};

const gather = (ball, rolled) => {
    if (snowy()) {
        const half = Math.max(8, ball.r * 0.7);
        const most = rolled * (view.width < 600 ? 0.13 : 0.06);
        const wanted = ball.r < maxBall() ? (Math.PI * most * (2 * ball.r + most)) / DENSE : 0;
        const pile = fieldOf(ball.base);
        const at = ball.x - startOf(ball.base);
        const area = scoop(pile, at, half, Math.min(6, wanted / (half * 1.33)));
        ball.mass += area;
        relax(pile, at, half * 2 + 24, 0.55, 2);
        if (area > 0.2) touch();
        grow(ball, area * DENSE, most);
        if (rolled > 5 && Math.random() < 0.25) puff(ball.x, ball.y + ball.r, 70, 2, 1.8);
        return;
    }
    for (let i = pieces.length - 1; i >= 0 && ball.leaves.length < 90; i -= 1) {
        const piece = pieces[i];
        const dx = piece.x - ball.x;
        const dy = pieceY(piece) - ball.y;
        const reach = ball.r + piece.size * 0.35;
        if (dx * dx + dy * dy > reach * reach) continue;
        dropPiece(i);
        ball.leaves.push({ size: piece.size, sprite: piece.sprite, tone: piece.tone, kind: piece.kind });
        grow(ball, piece.size * piece.size * 0.42, 1.1);
    }
};

const seatFor = (ball) => {
    const size = stackFrom(ball).length;
    let best = null;
    balls.forEach((other) => {
        if (rootOf(other) === rootOf(ball) || riderOf(other)) return;
        const root = rootOf(other);
        if (!root.still || stackFrom(root).length + size > FULL) return;
        const y = seatOf(ball, other);
        const dx = Math.abs(ball.x - other.x);
        if (dx > other.r * 0.8 || Math.abs(ball.y - y) > Math.max(26, ball.r)) return;
        if (!best || dx < best.dx) best = { ball: other, dx, x: other.x, y };
    });
    return best;
};

const seat = (ball, under) => {
    ball.on = under;
    ball.base = null;
    ball.vx = 0;
    ball.vy = 0;
    ball.still = false;
    puff(under.x, under.y - under.r * 0.8, 90, 6, 2);
    touch();
};

const blockBy = (ball, ledge) => {
    if (ledge.covered) return null;
    const reach = ball.r * 0.94;
    const px = clamp(ball.x, ledge.x, ledge.x + ledge.w);
    const cap = Math.min(ledge.h * 0.5, levelOn(ledge, px, ball.r * 0.4));
    const top = ledge.y - cap;
    const py = clamp(ball.y, top, ledge.y + ledge.h);
    const dx = ball.x - px;
    const dy = ball.y - py;
    const far = Math.hypot(dx, dy);
    if (far >= reach) return null;
    if (far < 0.01) return { x: 0, y: -1, deep: ball.y - top + reach };
    return { x: dx / far, y: dy / far, deep: reach - far };
};

const travel = (ball, dx, dy) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (ball.r * 0.4)));
    const walls = [];
    ball.base = null;
    for (let i = 0; i < steps; i += 1) {
        ball.x += dx / steps;
        ball.y += dy / steps;
        ledges.forEach((ledge) => {
            const block = blockBy(ball, ledge);
            if (!block) return;
            ball.x += block.x * block.deep;
            ball.y += block.y * block.deep;
            walls.push(block);
            if (block.y < -0.7) ball.base = ledge;
        });
    }
    return walls;
};

const impact = (walls, vx, vy) => walls.reduce((most, wall) => Math.max(most, -(vx * wall.x + vy * wall.y)), 0);

const rush = (was, now, dt) => (Math.sign(was) !== Math.sign(now) || Math.abs(now) >= Math.abs(was) ? now : Math.max(Math.abs(now), Math.abs(was) * Math.exp(-dt * 8)) * Math.sign(was));

const knock = (ball, speed) => {
    const push = { x: ball.vx, y: ball.vy };
    const target = balls.find((other) => {
        if (rootOf(other) === rootOf(ball) || other === held) return false;
        const dx = other.x - ball.x;
        const dy = other.y - ball.y;
        const far = Math.hypot(dx, dy);
        if (far > (other.r + ball.r) * 0.94) return false;
        return (dx * ball.vx + dy * ball.vy) / Math.max(1, far) > speed;
    });
    if (!target) return false;
    const strong = Math.hypot(ball.vx, ball.vy) > speed * 1.45;
    shatter(ball, push);
    if (strong) shatter(target, { x: push.x * 0.7, y: push.y * 0.5 });
    return true;
};

const stepHeld = (ball, dt) => {
    const { unit } = view;
    const follow = 1 - Math.exp(-dt * 24);
    const alone = !riderOf(ball);
    const wantX = clamp(pointer.x + ball.dx, -ball.r, view.width + ball.r);
    const fromX = ball.x;
    const fromY = ball.y;
    const walls = travel(ball, (wantX - ball.x) * follow, (pointer.y + ball.dy - ball.y) * follow);
    const side = clamp(ball.x, ball.r * 0.9, view.width - ball.r * 0.9);
    if (side !== ball.x) walls.push({ x: Math.sign(side - ball.x), y: 0 });
    ball.x = side;
    const roof = roofFor(ball);
    if (ball.y < roof) {
        walls.push({ x: 0, y: 1 });
        ball.y = roof;
    }
    const floor = floorFor(ball, null);
    if (ball.y >= floor - 3) walls.push({ x: 0, y: -1 });
    if (ball.y >= floor) {
        ball.y = floor;
        ball.base = null;
    }
    const rolled = ball.x - fromX;
    const paceX = clamp(rolled / dt, -4000, 4000);
    const paceY = clamp((ball.y - fromY) / dt, -4000, 4000);
    ball.vx += (paceX - ball.vx) * Math.min(1, dt * 18);
    ball.vy += (paceY - ball.vy) * Math.min(1, dt * 18);
    ball.rushX = rush(ball.rushX ?? 0, paceX, dt);
    ball.rushY = rush(ball.rushY ?? 0, paceY, dt);
    const hit = impact(walls, ball.rushX, ball.rushY);
    if (hit > HARD_HELD * unit) {
        shatter(ball, { x: ball.rushX * 0.4, y: ball.rushY * 0.4 });
        ghost = null;
        return;
    }
    if (knock(ball, HARD_HELD * 1.25 * unit)) {
        ghost = null;
        return;
    }
    if (alone && (ball.base || ball.y >= floor - 3)) {
        ball.rot += rolled / ball.r;
        if (Math.abs(rolled) > 0.02) gather(ball, Math.abs(rolled));
        ghost = null;
        return;
    }
    ghost = seatFor(ball);
};

const stepFree = (ball, dt) => {
    const { unit } = view;
    ball.vy += GRAVITY * dt;
    const was = ball.y;
    const speedX = ball.vx;
    const speedY = ball.vy;
    const hit = impact(travel(ball, ball.vx * dt, ball.vy * dt), ball.vx, ball.vy);
    const push = { x: speedX, y: speedY };
    ball.rot += (ball.vx * dt) / ball.r;
    if (ball.x < ball.r * 0.9 || ball.x > view.width - ball.r * 0.9) {
        ball.x = clamp(ball.x, ball.r * 0.9, view.width - ball.r * 0.9);
        if (Math.abs(speedX) > HARD_SIDE * unit) {
            shatter(ball, { x: -speedX * 0.5, y: speedY });
            return;
        }
        ball.vx *= -0.35;
    }
    if (hit > (ball.base ? HARD_FALL : HARD_SIDE) * unit) {
        shatter(ball, ball.base ? push : { x: -speedX * 0.5, y: speedY });
        return;
    }
    if (hit > 0 && !ball.base) ball.vx *= -0.3;
    const roof = roofFor(ball);
    if (ball.y < roof) {
        ball.y = roof;
        if (-speedY > HARD_SIDE * 1.3 * unit) {
            shatter(ball, { x: speedX, y: -speedY * 0.3 });
            return;
        }
        ball.vy = Math.max(0, -ball.vy * 0.25);
    }
    if (knock(ball, HARD_SIDE * 1.15 * unit)) return;
    if (ball.vy > 0) {
        const spot = balls.find((other) => {
            const root = rootOf(other);
            if (root === rootOf(ball) || riderOf(other) || !root.still || stackFrom(root).length + stackFrom(ball).length > FULL) return false;
            const y = seatOf(ball, other);
            return Math.abs(other.x - ball.x) < other.r * 0.62 && was <= y + 4 && ball.y >= y;
        });
        if (spot) {
            seat(ball, spot);
            return;
        }
    }
    const ground = floorFor(ball, null);
    if (!ball.base) {
        if (ball.y < ground) return;
        ball.y = ground;
    }
    if (ball.vy > 60) puff(ball.x, ball.y + ball.r * 0.8, Math.min(220, ball.vy * 0.24), Math.min(14, Math.round(ball.vy / 60)), 2.4);
    if (ball.vy > HARD_FALL * unit) {
        shatter(ball, push);
        return;
    }
    ball.vy = ball.vy > 320 ? -ball.vy * 0.14 : 0;
    ball.vx *= Math.exp(-dt * 3.4);
    let pushed = false;
    balls.forEach((other) => {
        if (other === ball || other.on || other === held || other.base !== ball.base) return;
        const gap = (other.r + ball.r) * 0.92 - Math.abs(other.x - ball.x);
        if (gap <= 0 || Math.abs(other.y - ball.y) > other.r + ball.r) return;
        const side = ball.x < other.x ? -1 : 1;
        ball.x = clamp(ball.x + side * Math.min(gap, 220 * dt), ball.r * 0.5, view.width - ball.r * 0.5);
        const edge = ball.x <= ball.r * 0.9 || ball.x >= view.width - ball.r * 0.9;
        if (edge) other.x -= side * Math.min(gap, 220 * dt);
        ball.vx *= 0.8;
        pushed = gap > 1;
        dirty = true;
    });
    if (!pushed && Math.abs(ball.vx) < 5 && ball.vy === 0) {
        ball.vx = 0;
        ball.still = true;
        if (ball.mind) ball.mind.bump = 0;
        touch();
    }
};

const eyeFor = (head) => {
    if (clock - pointer.at > 4) return null;
    const dx = pointer.x - head.x;
    const dy = pointer.y - head.y;
    const far = Math.max(120, Math.hypot(dx, dy));
    return { x: dx / far, y: dy / far };
};

const toolSize = () => (view.width < 600 ? 0.72 : 0.95) * view.unit;

const toolHome = () => {
    const { unit } = view;
    const half = bladeHalf();
    let x = view.width - (view.width < 600 ? 26 : 34) * unit;
    const base = ledges.find((ledge) => ledge.wall && x > ledge.x - half && x < ledge.x + ledge.w + half) ?? null;
    if (base) x = clamp(x, base.x + half, base.x + base.w - half);
    return { x, y: Math.min(topOf(base, x), surfaceOn(base, x) + 24 * unit), base };
};

const toss = (piece, x, y, dir) => {
    if (!throwUp({ ...piece, base: null, x, y }, dir * rand(60, 260), -rand(160, 420), MAX_BURST)) return;
    loose[loose.length - 1].fade = rand(0.7, 1.1);
};

const bladeHalf = () => 25 * toolSize();

const heapTop = (base) => (base ? 30 : 92) * view.unit;

const powder = (area, x, y) => {
    tool.spray += area;
    if (tool.spray < 130) return;
    puff(x, y, 190, Math.min(6, Math.ceil(tool.spray / 130)), 3.2);
    tool.spray = 0;
};

const wallAhead = (front, dir) =>
    ledges
        .filter((ledge) => ledge.wall && (dir > 0 ? ledge.x >= front - 2 : ledge.x + ledge.w <= front + 2))
        .map((ledge) => ({ gap: dir > 0 ? ledge.x - front : front - ledge.x - ledge.w, tall: ledge.h - 20 * view.unit }))
        .sort((a, b) => a.gap - b.gap)[0] ?? null;

const pressSnow = (to) => {
    const { base } = tool;
    const pile = fieldOf(base);
    const start = startOf(base);
    const last = pile.length - 1;
    const half = bladeHalf();
    const low = Math.max(0, Math.ceil((to - half - start) / CELL));
    const high = Math.min(last, Math.floor((to + half - start) / CELL));
    const cutAt = Math.max(0, topOf(base, clamp(to, startOf(base) + (base?.round ?? 0), base ? base.x + base.w - base.round : view.width)) - tool.y);
    let taken = 0;
    for (let i = low; i <= high; i += 1) {
        if (pile.shut?.[i] || pile[i] <= cutAt) continue;
        taken += (pile[i] - cutAt) * CELL;
        pile[i] = cutAt;
    }
    if (taken < 0.05) return;
    const sides = [-1, 1];
    const reach = 330 * view.unit;
    sides.forEach((side) => {
        const edge = to + side * half - start;
        const first = side > 0 ? Math.floor(edge / CELL) + 1 : Math.ceil(edge / CELL) - 1;
        const share = taken / sides.length;
        const spots = [];
        let room = 0;
        let whole = 0;
        for (let k = 0; k < 12; k += 1) {
            const cell = first + side * k;
            if (pile.shut && cell >= 0 && cell <= last && pile.shut[cell]) break;
            whole += 12 - k;
            if (cell < 0 || cell > last) continue;
            room += 12 - k;
            spots.push([cell, 12 - k]);
        }
        spots.forEach(([cell, part]) => {
            pile[cell] += (share * part) / whole / CELL;
        });
        const lost = whole ? share * (1 - room / whole) : 0;
        if (!whole) powder(share, to + side * half, tool.y - 30);
        if (base && lost > 0.5) addBump(field, (side > 0 ? base.x + base.w : base.x) + side * 14, 26, lost);
        const area = [first * CELL + side * (reach / 2), reach / 2 + 8];
        const [a, b] = side > 0 ? [Math.min(last, Math.max(0, first)), last] : [0, Math.max(0, Math.min(last, first))];
        for (let k = 0; k < 3; k += 1) {
            relax(pile, area[0], area[1], 0.55, 2, a, b);
        }
        const wall = base ? null : wallAhead(to + side * half, side);
        const most = wall && wall.gap < 150 * view.unit ? Math.min(wall.tall, heapTop(null)) : heapTop(base) + cutAt;
        for (let k = 0; k < 40; k += 1) {
            const cell = first + side * k;
            if (cell < 0 || cell > last || pile[cell] <= most) continue;
            powder((pile[cell] - most) * CELL, cell * CELL + start, topOf(base, cell * CELL + start) - most);
            pile[cell] = most;
        }
    });
    if (base) trimEdges(base);
    touch();
};

const settleFor = (x, half, steep, time) => {
    settling = settling.filter((spot) => Math.abs(spot.x - x) > 40);
    settling.push({ x, half, steep, time });
};

const stepSettling = (dt) => {
    settling = settling.filter((spot) => {
        relax(field, spot.x, spot.half, spot.steep, 3);
        spot.time -= dt;
        dirty = true;
        return spot.time > 0;
    });
    if (settling.length) touch();
};

const dropHeap = () => {
    if (!heap) return;
    const { list, base, side } = heap;
    heap = null;
    list.forEach((piece) => {
        if (!piece.slot || !pieces.includes(piece)) return;
        piece.slot = null;
        addBump(fieldOf(base), piece.x - startOf(base), piece.size * 0.62, piece.area);
        piece.order = seed;
        seed += 1;
    });
    if (base) {
        if (snowy() && ledges.includes(base)) trimEdges(base);
    } else if (snowy()) settleFor(tool.x + side * bladeHalf(), 330, 0.56, 0.9);
    else slumpAt(tool.x + side * (bladeHalf() + 20));
    touch();
};

const levelOfBlade = (base, x) => Math.max(0, topOf(base, clamp(x, startOf(base) + (base?.round ?? 0), base ? base.x + base.w - base.round : view.width)) - tool.y);

const heapFor = (from, to, dir, rise) => {
    const { base } = tool;
    const level = levelOfBlade(base, to);
    if (heap) {
        heap.back = dir && dir !== heap.side ? heap.back + Math.abs(to - from) : dir ? 0 : heap.back;
        if (heap.base !== base || heap.pile !== fieldOf(base) || heap.back > 6 || level > heap.cut + rise) dropHeap();
    }
    if (!heap && dir) heap = newHeap(base, fieldOf(base), dir, level);
    if (!heap) return null;
    const sinking = level < heap.cut - 0.01;
    heap.cut = Math.min(heap.cut, level);
    return { level, sinking };
};

const capOf = (front, side, level) => {
    const { base } = tool;
    const free = heapTop(base) + level;
    if (base) return Math.min(free, 1.5 + 0.55 * (side > 0 ? base.x + base.w - front : front - base.x));
    const wall = wallAhead(front, side);
    if (!wall) return free;
    const t = clamp((wall.gap - 60 * view.unit) / (180 * view.unit), 0, 1);
    return Math.min(free, wall.tall + (free - wall.tall) * t * t * (3 - 2 * t));
};

const shoveSnow = (from, to, dir, dt) => {
    const { base } = tool;
    const fresh = heap;
    const plan = heapFor(from, to, dir, 2);
    if (!plan) {
        if (settling.length) stepSettling(dt);
        pressSnow(to);
        return;
    }
    if (heap !== fresh && !base) settleFor(from - dir * bladeHalf(), 150, 0.8, 0.6);
    liftHeap(heap);
    if (settling.length) stepSettling(dt);
    const start = startOf(base);
    const { side } = heap;
    const front = to + side * bladeHalf();
    const rear = plan.sinking ? to - side * bladeHalf() : to;
    cutPile(heap, from - start, rear - start, front - start, plan.level);
    const lost = layHeap(heap, front - start, plan.level, capOf(front, side, plan.level), Boolean(base));
    if (lost > 0.01) {
        if (base && heap.top < heapTop(base) + plan.level - 0.5) addBump(field, (side > 0 ? base.x + base.w : base.x) + side * 14, 26, lost);
        else powder(lost, front, topOf(base, clamp(front, 0, view.width)) - heap.top);
    }
    touch();
};

const pressPieces = (to) => {
    const { base } = tool;
    const half = bladeHalf();
    const low = to - half;
    const high = to + half;
    const moved = [];
    for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        if (piece.base !== base || piece.x <= low || piece.x >= high) continue;
        const y = pieceY(piece);
        if (y > tool.y + 1) continue;
        moved.push({ piece, x: piece.x + (piece.ox ?? 0), y: y + (piece.oy ?? 0) });
        dropPiece(i);
    }
    if (!moved.length) return;
    const left = base ? base.x : 0;
    const right = base ? base.x + base.w : view.width;
    moved.reverse().forEach(({ piece, x, y }) => {
        const side = piece.x < to ? -1 : 1;
        const front = to + side * (half + 1);
        if (front < left + 12 || front > right - 12) {
            if (base) throwUp({ ...piece, base: null, x: clamp(front + side * 14, 1, view.width - 1), y }, side * rand(30, 130), -rand(0, 70), MAX_BURST);
            else toss(piece, clamp(x, 1, view.width - 1), y, side);
            return;
        }
        const spot = restSpot(front + side * rand(0, 9), piece.size, 1, base, side > 0 ? front : -Infinity, side > 0 ? Infinity : front);
        const up = depthOn(base, spot) + piece.size * (KINDS[piece.kind].bounce ? 0.34 : 0.2);
        if (up > heapTop(base)) {
            toss(piece, x, y, side);
            return;
        }
        const next = { ...piece, x: spot, up };
        layPiece(next);
        next.ox = x - spot;
        next.oy = y - pieceY(next);
    });
    dirty = true;
};

const shovePieces = (from, to, dir, dt) => {
    const { base } = tool;
    const plan = heapFor(from, to, dir, 7);
    if (!plan) {
        pressPieces(to);
        return;
    }
    const half = bladeHalf();
    const { side } = heap;
    const front = to + side * half;
    const rear = plan.sinking ? to - side * half : to;
    const low = Math.min(from, rear, front);
    const high = Math.max(from, rear, front);
    for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        if (piece.slot || piece.base !== base || piece.x < low || piece.x > high) continue;
        const y = pieceY(piece);
        if (y > tool.y + 1) continue;
        dropPiece(i);
        const slot = stackSlot(heap, piece.size, piece.area);
        const x = front + side * slot.d;
        const next = { ...piece, slot, x, ox: piece.x + (piece.ox ?? 0) - x, oy: piece.oy ?? 0, order: seed };
        seed += 1;
        pieces.push(next);
        heap.list.push(next);
    }
    const wall = base ? null : wallAhead(front, side);
    const reach = heap.list.reduce((far, { slot, size }) => Math.max(far, slot.d + size * 0.5), 1);
    const squeeze = wall ? Math.max(0.04, Math.min(1, wall.gap / reach)) : 1;
    const cap = capOf(front, side, 0);
    const follow = 1 - Math.exp(-dt * 9);
    const gone = new Set();
    heap.list.forEach((piece) => {
        const { slot } = piece;
        const x = front + side * slot.d * squeeze;
        const goal = depthOn(base, clamp(x, 0, view.width)) + slot.up / squeeze + piece.size * (KINDS[piece.kind].bounce ? 0.34 : 0.2);
        piece.x = x;
        piece.up += (goal - piece.up) * follow;
        piece.angle += (to - from) * 0.0035 * (0.4 + (piece.order % 5) * 0.3);
        const out = base ? x < base.x + 3 || x > base.x + base.w - 3 : x < -piece.size || x > view.width + piece.size;
        if (!out && (base || goal <= cap + 12)) return;
        gone.add(piece);
        if (base) throwUp({ ...piece, slot: null, base: null, ox: 0, oy: 0, x: clamp(x + side * 14, 1, view.width - 1), y: pieceY(piece) }, side * rand(30, 130), -rand(0, 70), MAX_BURST);
        else if (!out) toss({ ...piece, slot: null, ox: 0, oy: 0 }, x, pieceY(piece), side);
    });
    if (gone.size) {
        pieces = pieces.filter((piece) => !gone.has(piece));
        heap.list = heap.list.filter((piece) => !gone.has(piece));
    }
    if (dir || heap.list.length) touch();
};

const shoveBalls = (to, speed) => {
    const half = bladeHalf();
    balls
        .filter((ball) => !ball.on && ball !== held && !isFigure(ball))
        .forEach((ball) => {
            const side = ball.x < to ? -1 : 1;
            const deep = half + ball.r * 0.82 - Math.abs(ball.x - to);
            if (deep <= 0 || tool.y < ball.y - ball.r * 0.5 || tool.y - TOOL_LONG * toolSize() > ball.y) return;
            const toward = speed * side;
            if (toward > HARD_HELD * view.unit) {
                shatter(ball, { x: side * 300, y: 0 });
                return;
            }
            const was = ball.x;
            travel(ball, side * deep, 0);
            ball.x = clamp(ball.x, ball.r * 0.9, view.width - ball.r * 0.9);
            ball.rot += (ball.x - was) / ball.r;
            if (Math.abs(ball.x - was) < deep * 0.4 && toward > 60) {
                shatter(ball, { x: side * 120, y: 0 });
                return;
            }
            ball.vx = side * Math.min(620, Math.max(0, toward) * 0.8);
            ball.still = false;
            touch();
        });
};

const glide = (dt) => {
    const fade = Math.exp(-dt * 20);
    pieces.forEach((piece) => {
        if (!piece.ox && !piece.oy) return;
        piece.ox *= fade;
        piece.oy *= fade;
        if (Math.abs(piece.ox) + Math.abs(piece.oy) < 0.3) {
            piece.ox = 0;
            piece.oy = 0;
        }
        dirty = true;
    });
};

const slumpAt = (x) => {
    slumps = slumps.filter((spot) => Math.abs(spot.x - x) > 60);
    slumps.push({ x, time: 1.6 });
};

const stepSlumps = (dt) => {
    slumps.forEach((spot) => {
        spot.time -= dt;
        const reach = 170 * view.unit;
        for (let i = pieces.length - 1, tries = 0, done = 0; i >= 0 && tries < 26 && done < 3; i -= 1) {
            const piece = pieces[i];
            if (piece.slot || piece.base || Math.abs(piece.x - spot.x) > reach || Math.random() < 0.6) continue;
            tries += 1;
            const lean = slopeAt(field, piece.x, piece.size * 0.6);
            if (Math.abs(lean) < 0.62) continue;
            const x = openX(field, clamp(piece.x - Math.sign(lean) * piece.size * rand(0.6, 1.5), 1, view.width - 1));
            const fromX = piece.x + (piece.ox ?? 0);
            const fromY = pieceY(piece) + (piece.oy ?? 0);
            dropPiece(i);
            const spotX = restSpot(x, piece.size, 1, null);
            const next = { ...piece, x: spotX, up: depthOn(null, spotX) + piece.size * (KINDS[piece.kind].bounce ? 0.34 : 0.2), angle: piece.angle + rand(-0.5, 0.5) };
            layPiece(next);
            next.ox = fromX - spotX;
            next.oy = fromY - pieceY(next);
            done += 1;
        }
    });
    slumps = slumps.filter((spot) => spot.time > 0);
};

const jammed = (from, to) => {
    const dir = Math.sign(to - from);
    if (!snowy() || !dir) return false;
    const front = from + dir * bladeHalf();
    const next = wallAhead(front, dir);
    if (!next || next.gap > 90 * view.unit) return false;
    let area = 0;
    for (let x = 2; x < next.gap; x += CELL) area += heightAt(field, front + dir * x) * CELL;
    return area > next.gap * Math.min(next.tall, heapTop(null)) * 0.94;
};

const stepTool = (dt) => {
    const { unit } = view;
    const enough = snowy() ? meanOf(field) > 6.5 : pieces.length > 20;
    const goal = tool.held || (enough && !wipe) ? 1 : 0;
    const shown = tool.show;
    tool.show = clamp(tool.show + Math.sign(goal - tool.show) * (dt / 0.4), Math.min(tool.show, goal), Math.max(tool.show, goal));
    glide(dt);
    if (!tool.held) {
        const home = toolHome();
        if (tool.show === 0 || shown === 0) Object.assign(tool, home, { angle: 0.15 });
        tool.base = home.base;
        const k = 1 - Math.exp(-dt * 8);
        const far = Math.abs(home.x - tool.x) + Math.abs(home.y - tool.y);
        tool.x += (home.x - tool.x) * k;
        tool.y += (home.y - Math.min(90, Math.abs(home.x - tool.x) * 0.2) - tool.y) * k;
        tool.angle += (0.15 - tool.angle) * k;
        const moving = far > 0.6 || tool.show !== shown;
        if (tool.moving && !moving) changed = true;
        tool.moving = moving;
        return;
    }
    tool.moving = true;
    tool.dx *= Math.exp(-dt * 6);
    tool.sink += (24 * unit - tool.sink) * (1 - Math.exp(-dt * 8));
    const half = bladeHalf();
    const from = tool.x;
    let x = from + (clamp(pointer.x + tool.dx, 0, view.width) - from) * (1 - Math.exp(-dt * 24));
    let rest = floorY;
    let base = null;
    ledges.forEach((ledge) => {
        const left = ledge.x - half;
        const right = ledge.x + ledge.w + half;
        const over = tool.y <= ledge.y + 3;
        if (!over && ledge.wall) {
            if (from <= ledge.x + ledge.w / 2) x = Math.min(x, left);
            else x = Math.max(x, right);
            return;
        }
        if (over && x > left && x < right) {
            rest = ledge.y;
            base = ledge;
        }
    });
    if (!base && tool.y > floorY - 60 * unit && jammed(from, x)) x = from;
    const wantY = clamp(pointer.y + tool.dy + tool.sink, view.top + TOOL_LONG * toolSize() * 0.4, rest);
    tool.x = x;
    tool.y = Math.min(rest, tool.y + (wantY - tool.y) * (1 - Math.exp(-dt * 26)));
    tool.base = base;
    const moved = x - from;
    const dir = Math.abs(moved) < 0.08 ? 0 : Math.sign(moved);
    if (snowy()) shoveSnow(from, x, dir, dt);
    else shovePieces(from, x, dir, dt);
    shoveBalls(x, moved / dt);
    tool.angle += (clamp(-moved / dt / 2400, -0.4, 0.4) - tool.angle) * (1 - Math.exp(-dt * 12));
};

const startWipe = () => {
    if (held) held = null;
    tool.held = false;
    dropHeap();
    ghost = null;
    brush = false;
    pressed = null;
    wipe = { x: -30 };
};

const stepWipe = (dt) => {
    const from = wipe.x;
    wipe.x += (view.width / 0.9) * dt;
    const past = (x) => x <= wipe.x;
    [null, ...ledges].forEach((base) => {
        const pile = fieldOf(base);
        const start = startOf(base);
        if (!snowy()) return;
        for (let i = Math.max(0, Math.floor((from - start) / CELL)); i < pile.length && past(i * CELL + start); i += 1) {
            if (pile[i] > 3 && Math.random() < 0.13) puff(i * CELL + start, topOf(base, i * CELL + start) - pile[i], 230, 1, 4);
            pile[i] = 0;
        }
    });
    for (let i = pieces.length - 1; i >= 0; i -= 1) {
        if (!past(pieces[i].x)) continue;
        const y = pieceY(pieces[i]);
        const piece = dropPiece(i);
        toss(piece, clamp(piece.x, 1, view.width - 1), y, 1);
    }
    balls.filter((ball) => past(ball.x)).forEach((ball) => {
        const spare = ball.leaves;
        ball.leaves = [];
        ball.mass = 0;
        puff(ball.x, ball.y, 280, 14, ball.r * 0.16);
        spare.slice(0, 24).forEach((leaf) => toss({ ...leaf, angle: rand(0, TAU), squash: 1, alpha: 0.94 }, ball.x + rand(-0.7, 0.7) * ball.r, ball.y + rand(-0.7, 0.7) * ball.r, 1));
        removeBall(ball);
    });
    pours = [];
    touch();
    if (wipe.x < view.width + 40) return;
    wipe = null;
    saveAt = clock;
};

const stepBalls = (dt) => {
    [...balls].forEach((ball) => {
        if (ball === held) stepHeld(ball, dt);
        else if (!ball.on && !ball.still) stepFree(ball, dt);
    });
    balls.filter((ball) => !ball.on).forEach((root) => {
        if (root.still && root !== held) {
            const gap = floorFor(root) - root.y;
            const step = gap < 0 ? -Math.min(-gap, 18 * dt) : gap * (1 - Math.exp(-dt * 14));
            root.y += step;
            if (Math.abs(step) > 0.01) stale = true;
        }
        const stack = stackFrom(root);
        const full = stack.length === FULL;
        stack.slice(1).forEach((ball, i) => {
            const y = seatOf(ball, ball.on);
            const follow = 1 - Math.exp(-dt * (root.still ? 16 : 60));
            const off = Math.abs(ball.x - ball.on.x) + Math.abs(ball.y - y);
            ball.x += (ball.on.x - ball.x) * follow;
            ball.y += (y - ball.y) * follow;
            const fit = full ? root.r * (i ? 0.84 : 0.77) : ball.on.r * 0.84;
            if (root.still && (ball.r > fit + 0.02 || (full && ball.r < fit - 0.02))) {
                ball.r += (fit - ball.r) * (1 - Math.exp(-dt * 9));
                if (Math.abs(ball.r - fit) < 0.05) ball.r = fit;
                touch();
            }
            if (off > 0.1) stale = true;
        });
        if (!full) root.mind = null;
        else if (!root.mind) {
            root.mind = newMind(false, plan.figure?.spooky);
            puff(root.x, stack[2].y, 150, 16, 2.6);
            touch();
        }
        if (root.mind) stepMind(root.mind, dt, eyeFor(stack[2]));
    });
};

const moveBrush = (dt) => {
    const speed = Math.hypot(pointer.vx, pointer.vy);
    const reach = 34 * view.unit;
    let taken = 0;
    for (let i = pieces.length - 1; i >= 0 && taken < 5; i -= 1) {
        const piece = pieces[i];
        const dx = piece.x - pointer.x;
        const dy = pieceY(piece) - pointer.y;
        if (dx * dx + dy * dy > reach * reach) continue;
        if (loose.length >= MAX_LOOSE) return;
        dropPiece(i);
        taken += 1;
        throwUp(piece, clamp(pointer.vx, -900, 900) * rand(0.35, 0.7) + rand(-50, 50), clamp(pointer.vy, -500, 100) * 0.5 - rand(60, 130) - Math.min(260, speed * 0.25));
    }
    if (dt) pointer.vx *= Math.exp(-dt * 6);
};

const stepGust = (dt) => {
    if (gust) {
        gust.x += gust.speed * dt;
        if (!snowy() && pieces.length > 30 && Math.random() < dt * 2.2) {
            const at = pieces.length - 1 - Math.floor(Math.random() * 14);
            const piece = pieces[at];
            if (KINDS[piece.kind].slide && Math.abs(piece.x - gust.x) < 260 && !KINDS[piece.kind].bounce) {
                dropPiece(at);
                throwUp(piece, gust.power * rand(0.8, 1.4), -rand(50, 120));
            }
        }
        if (gust.x < -900 || gust.x > view.width + 900) {
            gust = null;
            gustAt = clock + rand(12, 28);
        }
    } else if (clock > gustAt) {
        const side = (plan.wind ?? 0) < 0 ? -1 : (plan.wind ?? 0) > 0 ? 1 : Math.random() < 0.5 ? -1 : 1;
        gust = { x: side > 0 ? -800 : view.width + 800, speed: side * rand(380, 620), power: side * rand(60, 130) * (plan.gusty ?? 1) };
    }
};

const lookOf = () => ({ ...plan.figure, stuff: snowy() ? "snow" : "leaf", sprites, leaves: plan.leaves });
let look = null;

const paintGround = () => {
    const { dpr, width } = view;
    gtx.setTransform(1, 0, 0, 1, 0, 0);
    gtx.clearRect(0, 0, ground.width, ground.height);
    if (!piles()) return;
    gtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shift = view.height - view.lift - strip;
    const base = floorY - shift;
    const shape = snowy() ? plainOf(field) : null;
    let top = 0;
    if (shape) {
        for (let i = 0; i < shape.length; i += 1) top = Math.max(top, shape[i]);
        drawDrift(gtx, shape, CELL, base, width, top);
    } else {
        pieces.forEach((piece) => {
            if (piece.tone) {
                gtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                drawPiece(gtx, piece, pieceY(piece) - shift);
                return;
            }
            const cos = Math.cos(piece.angle) * dpr;
            const sin = Math.sin(piece.angle) * dpr;
            gtx.setTransform(cos, sin, -sin * piece.squash, cos * piece.squash, (piece.x + (piece.ox ?? 0)) * dpr, (pieceY(piece) - shift + (piece.oy ?? 0)) * dpr);
            gtx.globalAlpha = piece.alpha;
            gtx.drawImage(sprites[piece.sprite], -piece.size / 2, -piece.size / 2, piece.size, piece.size);
        });
        gtx.globalAlpha = 1;
        gtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (shape) {
        drawSnow(gtx, shape, CELL, base, width, top);
        ledges.forEach((ledge) => drawCap(gtx, ledge, CELL, (x) => topOf(ledge, x) - shift));
    }
};

const paintBalls = (to, root, loosely) => (look.spooky && root.mind && stackFrom(root).length > 2 ? drawSpook : drawFigure)(to, stackFrom(root), look, root.mind ? poseOf(root.mind, clock, root.id, root, loosely) : null);

const cutBelow = (root) => {
    const from = root.x - root.r * 1.3;
    const to = root.x + root.r * 1.3;
    stx.beginPath();
    stx.moveTo(from, floorY + 4);
    for (let x = from; x <= to; x += 5) stx.lineTo(x, surfaceOn(root.base, clamp(x, 0, view.width)) - 0.5);
    stx.lineTo(to, floorY + 4);
    stx.closePath();
    stx.globalCompositeOperation = "destination-out";
    stx.fill();
    stx.globalCompositeOperation = "source-over";
};

const paintTool = (to) => {
    if (!tool.show) return;
    const size = toolSize();
    drawTool(to, plan.tool, tool.x, tool.y + (1 - tool.show) * TOOL_LONG * 1.2 * size, tool.angle, size);
};

const paintStage = () => {
    const resting = balls.filter((ball) => !ball.on && ball.still && ball !== held);
    const alive = resting.some((ball) => ball.mind) || tool.moving;
    if (!alive && !dirty && !stale && !staged) return;
    staged = alive;
    stale = false;
    const { dpr } = view;
    stx.setTransform(1, 0, 0, 1, 0, 0);
    stx.clearRect(0, 0, stage.width, stage.height);
    if (!piles()) return;
    stx.setTransform(dpr, 0, 0, dpr, 0, -(floorY - high) * dpr);
    if (!tool.held && tool.show) {
        paintTool(stx);
        cutBelow({ x: tool.x, r: 40, base: tool.base });
    }
    resting.forEach((root) => {
        paintBalls(stx, root, false);
        if (snowy()) cutBelow(root);
    });
};

const drawFlake = (flake) => {
    const { dpr } = view;
    if (flake.kind === "dust") {
        ctx.setTransform(dpr, 0, 0, dpr, flake.x * dpr, flake.y * dpr);
        ctx.globalAlpha = flake.shown;
        ctx.drawImage(dotSprite, -flake.size / 2, -flake.size / 2, flake.size, flake.size);
        return;
    }
    const cos = Math.cos(flake.drawAngle);
    const sin = Math.sin(flake.drawAngle);
    const squash = flake.squash;
    const mirror = flake.kind === "bat" && flake.dir < 0 ? -1 : 1;
    ctx.setTransform(cos * dpr * mirror, sin * dpr * mirror, -sin * squash * dpr, cos * squash * dpr, flake.x * dpr, flake.y * dpr);
    ctx.globalAlpha = clamp(flake.shown, 0, 1);
    if (flake.tone) {
        const tall = flake.size * 0.45;
        ctx.fillStyle = flake.tone;
        ctx.beginPath();
        ctx.roundRect(-flake.size / 2, -tall / 2, flake.size, tall, 2);
        ctx.fill();
        return;
    }
    ctx.drawImage(sprites[flake.sprite], -flake.size / 2, -flake.size / 2, flake.size, flake.size);
};

const paintSky = () => {
    const { dpr } = view;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sky.width, sky.height);
    flakes.forEach(drawFlake);
    loose.forEach(drawFlake);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    if (bits.length) {
        bits.forEach((bit) => {
            const cos = Math.cos(bit.rot) * dpr;
            const sin = Math.sin(bit.rot) * dpr;
            ctx.setTransform(cos, sin, -sin, cos, bit.x * dpr, bit.y * dpr);
            ctx.drawImage(lumps[bit.look], -bit.r * 1.3, -bit.r * 1.3, bit.r * 2.6, bit.r * 2.6);
        });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (ghost && held) drawGhost(ctx, ghost.x, ghost.y, held.r, plan.accent);
    balls.forEach((ball) => {
        if (ball.on || (ball.still && ball !== held)) return;
        paintBalls(ctx, ball, true);
    });
    if (tool.held) {
        paintTool(ctx);
        ctx.globalAlpha = 1;
    }
};

const packCap = (ledge) => {
    const spots = [];
    for (let x = 0; x <= ledge.w; x += 16) spots.push(Math.round(heightAt(ledge.snow, x)));
    return spots;
};

const toolSpot = () => {
    if (tool.show < 1) return null;
    const long = TOOL_LONG * toolSize();
    return [tool.x, tool.y, tool.x + Math.sin(tool.angle) * long, tool.y - Math.cos(tool.angle) * long].map(Math.round);
};

const tell = () => {
    const spots = [];
    for (let x = 0; x <= view.width; x += 16) spots.push(Math.round(heightAt(field, x)));
    self.postMessage({ type: "ground", spots, step: 16, floor: floorY, tool: toolSpot(), caps: ledges.filter((ledge) => !ledge.covered).map((ledge) => ({ x: ledge.x, y: ledge.y, spots: packCap(ledge) })), balls: balls.map((ball) => [Math.round(ball.x), Math.round(ball.y), Math.round(ball.r)]) });
    changed = false;
    toldAt = clock;
};

const save = () => {
    saveAt = 0;
    const kept = balls.filter((ball) => ball !== held);
    const shot = {
        w: view.width,
        pieces: pieces.filter((p) => !p.base || p.base.wall).map((p) => [Math.round(p.x), Math.round(p.up * 10) / 10, Math.round(p.angle * 100) / 100, Math.round(p.squash * 100) / 100, Math.round(p.size), p.sprite ?? -1, p.tone ?? 0, p.kind]),
        balls: kept.map((ball) => [Math.round(ball.x), Math.round(ball.r * 10) / 10, kept.indexOf(ball.on), Math.round(ball.rot * 100) / 100, Math.round(ball.mass), ball.leaves.map((leaf) => [Math.round(leaf.size), leaf.sprite])]),
    };
    if (snowy()) {
        const all = field.slice();
        ledges.forEach((ledge) => {
            if (!ledge.wall) return;
            for (let i = Math.ceil(ledge.x / CELL); i < all.length && i * CELL <= ledge.x + ledge.w; i += 1) all[i] = heightAt(ledge.snow, i * CELL - ledge.x);
        });
        shot.heights = packField(all);
    }
    self.postMessage({ type: "save", shot });
};

const leavesFor = (r, saved) => {
    if (snowy()) return [];
    if (saved?.length) return saved.map(([size, sprite]) => ({ size, sprite: plan.leaves.includes(sprite) ? sprite : plan.leaves[0], tone: null, kind: "leaf" }));
    return Array.from({ length: Math.round((r * r) / 90) }, (_, i) => ({ size: Math.round(rand(19, 32)), sprite: plan.leaves[i % plan.leaves.length], tone: null, kind: "leaf" }));
};

const restore = (shot) => {
    const width = view.width;
    field = createField(width, snowy() ? shot?.heights : null);
    pieces = [];
    balls = [];
    heap = null;
    if (!piles()) return;
    if (!shot) {
        if (snowy()) for (let i = 0; i < field.length; i += 1) field[i] = 4 + 2 * Math.sin(i * 0.031) + 1.4 * Math.sin(i * 0.083 + 2);
        return;
    }
    const stretch = width / (shot.w || width);
    (snowy() ? [] : shot.pieces ?? []).slice(-pieceLimit()).forEach(([x, up, angle, squash, size, sprite, tone, kind]) => {
        if (!KINDS[kind]?.pack) return;
        const piece = { x: x * stretch, up, angle, squash, size, area: areaOf(size, kind), alpha: 0.94, base: null, sprite: sprite >= 0 ? sprite % sprites.length : undefined, tone: tone || null, kind, order: seed++ };
        if (!piece.tone && piece.sprite === undefined) return;
        addBump(field, piece.x, piece.size * 0.62, piece.area);
        pieces.push(piece);
    });
    if (!plan.figure) return;
    balls = (shot.balls ?? []).slice(0, MAX_BALLS)
        .map(([x, r, , rot, mass, leaves]) => {
        const ball = newBall(clamp(x * stretch, r, width - r), 0, r);
        ball.rot = rot;
        ball.mass = mass ?? (Math.PI * r * r) / DENSE;
        ball.leaves = leavesFor(r, leaves);
        ball.still = true;
        return ball;
    });
    balls.forEach((ball, i) => {
        const on = shot.balls[i][2];
        if (on >= 0 && balls[on] && on !== i) ball.on = balls[on];
    });
    balls.filter((ball) => !ball.on).forEach((root) => {
        root.y = floorFor(root);
        stackFrom(root).slice(1).forEach((ball) => {
            ball.x = ball.on.x;
            ball.y = seatOf(ball, ball.on);
        });
        root.mind = isFigure(root) ? newMind(true, plan.figure?.spooky) : null;
    });
};

const absorb = (ledge) => {
    if (snowy()) {
        const from = Math.max(0, Math.ceil(ledge.x / CELL));
        const { snow } = ledge;
        let area = 0;
        for (let i = from; i < field.length && i * CELL <= ledge.x + ledge.w; i += 1) {
            const at = clamp(Math.round((i * CELL - ledge.x) / CELL), 0, snow.length - 1);
            snow[at] += field[i];
            area += field[i] * CELL;
            field[i] = 0;
        }
        if (area < 1) return;
        const total = meanOf(snow) * ledge.w;
        const most = Math.min(17 * view.unit, ledge.h * 0.4) * ledge.w;
        if (total > most) for (let i = 0; i < snow.length; i += 1) snow[i] *= most / total;
        trimEdges(ledge);
        return;
    }
    const inside = pieces.filter((piece) => !piece.base && piece.x > ledge.x - 2 && piece.x < ledge.x + ledge.w + 2);
    if (!inside.length) return;
    pieces = pieces.filter((piece) => !inside.includes(piece));
    field.fill(0);
    pieces.forEach((piece) => {
        if (!piece.base) addBump(field, piece.x, piece.size * 0.62, piece.area);
    });
    inside.forEach((piece) => {
        const x = restSpot(piece.x, piece.size, 1, ledge);
        layPiece({ ...piece, base: ledge, x, up: depthOn(ledge, x) + piece.size * 0.2 });
    });
};

const refreshWalls = () => {
    if (!field) return;
    dropHeap();
    ledges.forEach((ledge) => {
        ledge.wall = ledge.y + ledge.h >= floorY - 14;
    });
    const walls = ledges.filter((ledge) => ledge.wall);
    setShut(field, []);
    walls.forEach(absorb);
    setShut(field, walls.map((ledge) => [ledge.x, ledge.x + ledge.w]));
    balls.forEach((ball) => {
        if (ball.on || ball === held || ball.base) return;
        const wall = walls.find((ledge) => ball.x > ledge.x - ball.r * 0.8 && ball.x < ledge.x + ledge.w + ball.r * 0.8 && ball.y > ledge.y);
        if (!wall) return;
        const x = clamp(ball.x, wall.x + ball.r * 0.6, wall.x + wall.w - ball.r * 0.6);
        stackFrom(ball).forEach((one) => {
            one.x += x - ball.x;
        });
        ball.base = wall;
        const y = floorFor(ball);
        stackFrom(ball)
            .reverse()
            .forEach((one) => {
                one.y += y - ball.y;
            });
    });
};

const applyView = (next) => {
    if (field) dropHeap();
    const old = view;
    view = next;
    floorY = view.height - view.lift;
    strip = Math.min(380, Math.round(view.height * 0.6));
    high = Math.min(480, Math.round(view.height * 0.75));
    if (old && field && old.width !== view.width) {
        const stretch = view.width / old.width;
        field = createField(view.width, field);
        pieces.forEach((piece) => {
            if (!piece.base) piece.x *= stretch;
        });
        balls.forEach((ball) => {
            if (!ball.base) ball.x = clamp(ball.x * stretch, ball.r, view.width - ball.r);
        });
        flakes.forEach((flake) => {
            flake.x *= stretch;
        });
    }
    if (old && old.lift !== view.lift) {
        balls.forEach((ball) => {
            ball.y += floorY - (old.height - old.lift);
        });
    }
    refreshWalls();
    resized = true;
    dirty = true;
    changed = true;
};

const clearLedge = (ledge) => {
    if (snowy()) {
        if (ledge.wall) settleFor(ledge.x + ledge.w / 2, ledge.w / 2 + 320, 0.16, 1.2);
        const area = meanOf(ledge.snow) * ledge.w;
        const count = Math.max(1, Math.round(ledge.w / 60));
        for (let i = 0; i < count; i += 1) pours.push({ x: ledge.x + ((i + 0.5) / count) * ledge.w, base: null, left: area / count, rate: area / count / 0.8, half: 60 });
    }
    loose.concat(flakes).forEach((flake) => {
        if (flake.land?.piece?.base === ledge) flake.land.piece.base = null;
    });
    const riding = pieces.filter((piece) => piece.base === ledge);
    pieces = pieces.filter((piece) => piece.base !== ledge);
    riding.forEach((piece) => {
        const x = restSpot(piece.x, piece.size, KINDS[piece.kind].slide, null);
        layPiece({ ...piece, base: null, x, up: depthOn(null, x) + piece.size * (KINDS[piece.kind].bounce ? 0.34 : 0.2) });
    });
    balls.forEach((ball) => {
        if (ball.base !== ledge) return;
        ball.base = null;
        ball.y = Math.max(ball.y, floorFor(ball, null));
        stackFrom(ball).slice(1).forEach((rider) => {
            rider.y = seatOf(rider, rider.on);
        });
    });
};

const applyLedges = (list) => {
    if (!piles()) return;
    const old = ledges;
    ledges = list.map((next) => {
        const now = old.find((ledge) => ledge.id === next.id);
        if (!now) return { ...next, snow: createField(next.w) };
        const shift = next.x - now.x;
        if (shift || next.w !== now.w) {
            pieces.forEach((piece) => {
                if (piece.base === now) piece.x = next.x + ((piece.x - now.x) / now.w) * next.w;
            });
            balls.forEach((ball) => {
                if (ball.base === now) ball.x = clamp(next.x + ((ball.x - now.x) / now.w) * next.w, next.x, next.x + next.w);
            });
        }
        if (next.w !== now.w) now.snow = createField(next.w, now.snow);
        return Object.assign(now, next);
    });
    const gone = old.filter((ledge) => !ledges.includes(ledge));
    refreshWalls();
    gone.forEach(clearLedge);
    touch();
};

const toolHit = ([x0, y0, x1, y1], x, y) => {
    const at = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1);
    const slack = view.width < 1024 ? 12 : 2;
    return Math.hypot(x0 + (x1 - x0) * at - x, y0 + (y1 - y0) * at - y) < (at < 0.36 ? 24 : 11) + slack;
};

const grab = (x, y) => {
    if (wipe) return;
    pointer.x = x;
    pointer.y = y;
    pointer.vx = 0;
    pointer.vy = 0;
    pressed = { x, y, at: clock, far: 0, ball: null };
    if (!piles()) return;
    const hit = [...balls].reverse().find((ball) => Math.hypot(ball.x - x, ball.y - y) < ball.r + 6);
    if (hit) {
        pressed.ball = hit;
        pressed.under = hit.on;
        return;
    }
    const spot = toolSpot();
    if (spot && toolHit(spot, x, y)) {
        pressed.tool = true;
        tool.held = true;
        tool.dx = tool.x - x;
        tool.dy = tool.y - y;
        tool.sink = 0;
        dirty = true;
        return;
    }
    if (plan.figure) pressed.fresh = true;
    else brush = true;
};

const pickUp = () => {
    if (pressed.ball) {
        held = pressed.ball;
        held.on = null;
    } else {
        if (balls.length >= MAX_BALLS) {
            const old = balls.find((ball) => !ball.on && !riderOf(ball));
            if (old) crumble(old);
            else return;
        }
        held = newBall(pressed.x, pressed.y, (snowy() ? 8 : 11) * view.unit);
        const base = ledgeAt(pressed.x);
        held.base = base && pressed.y < base.y + 6 ? base : null;
        if (snowy()) held.mass = scoop(fieldOf(held.base), held.x - startOf(held.base), 18, 9);
        balls.push(held);
    }
    held.still = false;
    held.rushX = 0;
    held.rushY = 0;
    held.dx = held.x - pressed.x;
    held.dy = held.y - pressed.y;
    touch();
};

const move = (x, y, stamped) => {
    const dt = Math.max(0.004, Math.min(0.1, (stamped - (pointer.stamp ?? stamped - 16)) / 1000));
    const blend = 0.5;
    pointer.vx += ((x - pointer.x) / dt - pointer.vx) * blend;
    pointer.vy += ((y - pointer.y) / dt - pointer.vy) * blend;
    pointer.x = x;
    pointer.y = y;
    pointer.stamp = stamped;
    pointer.at = clock;
    if (!pressed) return;
    pressed.far = Math.max(pressed.far, Math.hypot(x - pressed.x, y - pressed.y));
    if (pressed.far > 4 && !held && !brush && !pressed.tool) pickUp();
};

const release = () => {
    const tap = pressed && pressed.far <= 4;
    if (tool.held) {
        tool.held = false;
        dropHeap();
        if (!tool.base && snowy()) settleFor(tool.x, 420, 0.42, 0.7);
        dirty = true;
    } else if (held) {
        const ball = held;
        held = null;
        if (ghost) {
            const under = ghost.ball;
            ball.x = ghost.x + (ball.x - ghost.x) * 0.6;
            seat(ball, under);
        } else if (clock - pointer.at > 0.08) {
            ball.vx = 0;
            ball.vy = 0;
        }
        if (!ball.on && ball.r < (snowy() ? 12 : 14) * view.unit) crumble(ball);
    } else if (tap && pressed.ball) {
        const root = rootOf(pressed.ball);
        if (isFigure(root)) startAct(root.mind);
        else if (pressed.ball.tapped && clock - pressed.ball.tapped < 0.45) crumble(pressed.ball);
        else pressed.ball.tapped = clock;
    } else if (tap && piles()) {
        if (snowy()) puff(pressed.x, Math.min(pressed.y, surface(pressed.x)), 170, 12);
        else {
            pointer.vy = -260;
            moveBrush(0);
        }
    }
    ghost = null;
    brush = false;
    pressed = null;
    touch();
    saveAt = clock + 1.6;
};

const makeDot = () => {
    dotSprite = new OffscreenCanvas(32, 32);
    const dot = dotSprite.getContext("2d");
    const fill = dot.createRadialGradient(16, 16, 1, 16, 16, 15);
    fill.addColorStop(0, plan.dust ?? "#a9c6ec");
    fill.addColorStop(0.45, plan.dust ?? "#a9c6ec");
    fill.addColorStop(1, "rgba(190, 212, 240, 0)");
    dot.fillStyle = fill;
    dot.fillRect(0, 0, 32, 32);
};

const makeLumps = () => {
    lumps = Array.from({ length: 4 }, () => {
        const sprite = new OffscreenCanvas(48, 48);
        const lump = sprite.getContext("2d");
        const points = Array.from({ length: 9 }, (_, i) => {
            const angle = (i / 9) * TAU;
            const far = rand(15, 21.5);
            return [24 + Math.cos(angle) * far, 24 + Math.sin(angle) * far];
        });
        lump.beginPath();
        points.forEach(([x, y], i) => {
            const [nx, ny] = points[(i + 1) % points.length];
            if (i === 0) lump.moveTo((x + nx) / 2, (y + ny) / 2);
            const [mx, my] = points[(i + 2) % points.length];
            lump.quadraticCurveTo(nx, ny, (nx + mx) / 2, (ny + my) / 2);
        });
        lump.closePath();
        const fill = lump.createRadialGradient(20, 18, 2, 24, 24, 23);
        fill.addColorStop(0, "#ffffff");
        fill.addColorStop(0.55, "#edf4fc");
        fill.addColorStop(1, "#bcd2ec");
        lump.fillStyle = fill;
        lump.fill();
        return sprite;
    });
};

const isBusy = () => !!(held || brush || wipe || tool.held || tool.moving || bits.length || pours.length || balls.some((ball) => !ball.on && !ball.still));

const isSpare = (now) => {
    const gap = now - ticked;
    ticked = now;
    if (gap > 3) beat = Math.min(gap, beat * 1.002);
    const every = Math.min(3, Math.floor(1000 / beat / CALM_RATE));
    turn = every > 1 ? (turn + 1) % every : 0;
    return turn > 0 && !resized && !isBusy();
};

const frame = (now) => {
    if (isSpare(now)) {
        nextFrame(frame);
        return;
    }
    const dt = clamp((now - before) / 1000, 0.001, 0.034);
    before = now;
    clock += dt;
    if (resized) {
        const { width, height, dpr } = view;
        sky.width = Math.round(width * dpr);
        sky.height = Math.round(height * dpr);
        ground.width = Math.round(width * dpr);
        ground.height = Math.round(strip * dpr);
        stage.width = Math.round(width * dpr);
        stage.height = Math.round(high * dpr);
        stx.imageSmoothingQuality = "medium";
        ctx.imageSmoothingQuality = "medium";
        gtx.imageSmoothingQuality = "medium";
        resized = false;
        dirty = true;
    }
    stepGust(dt);
    for (let i = 0; i < flakes.length; i += 1) stepFlake(flakes[i], dt, flakes, i);
    for (let i = loose.length - 1; i >= 0; i -= 1) stepFlake(loose[i], dt, loose, i);
    if (piles()) {
        stepBits(dt);
        if (brush) moveBrush(dt);
        stepBalls(dt);
        stepTool(dt);
        if (settling.length && !(tool.held && snowy())) stepSettling(dt);
        if (slumps.length) stepSlumps(dt);
        if (wipe) stepWipe(dt);
    }
    if (soft && clock - soft > SOFT_WAIT) dirty = true;
    paintStage();
    if (dirty) {
        paintGround();
        dirty = false;
        soft = 0;
    }
    paintSky();
    if (piles()) {
        if (changed && clock - toldAt > 0.25) tell();
        if (saveAt && clock > saveAt && !held) save();
    }
    nextFrame(frame);
};

self.onmessage = ({ data }) => {
    if (data.type === "move") move(data.x, data.y, data.at);
    else if (data.type === "down") grab(data.x, data.y);
    else if (data.type === "up") release();
    else if (data.type === "size") applyView(data.view);
    else if (data.type === "clear") {
        if (piles() && !wipe) startWipe();
    } else if (data.type === "save") save();
    else if (data.type === "hidden") hidden = data.hidden;
    else if (data.type === "ledges") applyLedges(data.ledges);
    else if (data.type === "start") {
        ({ sky, ground, stage, sprites, plan } = data);
        applyView(data.view);
        ctx = sky.getContext("2d");
        gtx = ground.getContext("2d");
        stx = stage.getContext("2d");
        look = plan.figure ? lookOf() : null;
        makeDot();
        makeLumps();
        restore(data.shot);
        flakes = data.flakes.map((flake) => {
            const own = { ...flake };
            respawn(own, true);
            return own;
        });
        before = performance.now();
        nextFrame(frame);
    }
};
