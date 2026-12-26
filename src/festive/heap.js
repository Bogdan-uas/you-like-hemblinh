import { CELL } from "./pileField.js";

const SLOPE = 0.55;
const STEEP = 3.2;
const BEHIND = 9;
const AHEAD = 96;

const least = (a, b, soft) => (a + b - Math.sqrt((a - b) * (a - b) + soft * soft)) / 2;
const most = (a, b, soft) => (a + b + Math.sqrt((a - b) * (a - b) + soft * soft)) / 2;

const profile = (d, top) => least(top - SLOPE * d, top + STEEP * d, 14);

export const newHeap = (base, pile, side, cut) => ({ base, pile, side, cut, back: 0, area: 0, top: -400, cells: [], list: [], rows: null });

export const liftHeap = (heap) => {
    const { pile, cells } = heap;
    cells.forEach(([i, add]) => {
        pile[i] -= add;
        if (pile[i] >= 0) return;
        heap.area = Math.max(0, heap.area + pile[i] * CELL);
        pile[i] = 0;
    });
    heap.cells = [];
};

export const cutPile = (heap, from, to, front, level) => {
    const { pile, side, top } = heap;
    const low = Math.max(0, Math.ceil(Math.min(from, to, front) / CELL));
    const high = Math.min(pile.length - 1, Math.floor(Math.max(from, to, front) / CELL));
    for (let i = low; i <= high; i += 1) {
        const inside = side * (front - i * CELL);
        if (inside < CELL / 2 || pile.shut?.[i]) continue;
        const was = pile[i];
        let next = level;
        if (was < level) {
            const wanted = Math.min(level, most(was, profile(-inside, top), 6));
            next = was + Math.min(wanted - was, Math.max(0, heap.area) / CELL);
        }
        heap.area += (was - next) * CELL;
        pile[i] = next;
    }
};

export const layHeap = (heap, front, level, cap, closed) => {
    const { pile, side } = heap;
    const last = pile.length - 1;
    const near = side > 0 ? Math.floor(front / CELL) : Math.ceil(front / CELL);
    const spots = [];
    let extra = 0;
    for (let k = -BEHIND; k < AHEAD; k += 1) {
        const i = near + side * k;
        const out = i < 0 || i > last;
        if ((out && closed) || (!out && pile.shut?.[i])) {
            if (k > 0) break;
            continue;
        }
        const own = out ? 0 : pile[i];
        const covered = Math.max(0, Math.min(1, (side * (front - i * CELL)) / CELL + 0.5));
        const ground = own > level && covered < 1 ? own + (level - own) * covered : own;
        extra += (own - ground) * CELL;
        spots.push({ i, out, own, ground, d: side * (i * CELL - front) });
    }
    const areaAt = (top) => {
        let sum = 0;
        spots.forEach(({ ground, d }) => {
            sum += most(ground, profile(d, top), 6) - ground;
        });
        return sum * CELL;
    };
    const area = heap.area + extra;
    let low = -400;
    let high = cap;
    let lost = 0;
    if (areaAt(cap) <= area) {
        lost = area - areaAt(cap);
        low = cap;
    } else
        for (let k = 0; k < 22; k += 1) {
            const middle = (low + high) / 2;
            if (areaAt(middle) < area) low = middle;
            else high = middle;
        }
    lost = Math.min(lost, Math.max(0, heap.area));
    heap.area -= lost;
    heap.top = low;
    spots.forEach(({ i, out, own, ground, d }) => {
        if (out) return;
        const add = most(ground, profile(d, low), 6) - own;
        if (Math.abs(add) < 0.02) return;
        pile[i] += add;
        heap.cells.push([i, add]);
    });
    return lost;
};

export const stackSlot = (heap, size, area) => {
    if (!heap.rows) heap.rows = new Float32Array(90);
    const { rows } = heap;
    const half = Math.max(1, Math.round((size * 0.55) / CELL));
    let at = 0;
    let best = Infinity;
    for (let i = 0; i < rows.length - half; i += 1) {
        const cost = rows[i] + i * CELL * 0.62;
        if (cost < best) {
            best = cost;
            at = i;
        }
    }
    const from = Math.max(0, at - half);
    const up = rows[at];
    const rise = area / ((at + half - from + 1) * CELL);
    for (let i = from; i <= at + half; i += 1) rows[i] += rise;
    return { d: at * CELL + size * 0.3, up };
};
