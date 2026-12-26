export const CELL = 4;

export const createField = (width, heights = null) => {
    const count = Math.max(2, Math.ceil(width / CELL) + 1);
    const h = new Float32Array(count);
    if (heights?.length > 1) {
        for (let i = 0; i < count; i += 1) {
            const at = (i / (count - 1)) * (heights.length - 1);
            const low = Math.floor(at);
            const high = Math.min(heights.length - 1, low + 1);
            h[i] = heights[low] + (heights[high] - heights[low]) * (at - low);
        }
    }
    return h;
};

const clampCell = (h, i) => Math.max(0, Math.min(h.length - 1, i));

export const setShut = (h, ranges) => {
    const last = h.length - 1;
    h.shut = null;
    h.near = null;
    if (!ranges.length) return;
    const shut = new Uint8Array(h.length);
    ranges.forEach(([from, to]) => {
        for (let i = clampCell(h, Math.ceil(from / CELL)); i <= clampCell(h, Math.floor(to / CELL)); i += 1) shut[i] = 1;
    });
    const near = new Int32Array(h.length);
    let left = -1;
    for (let i = 0; i <= last; i += 1) {
        if (!shut[i]) left = i;
        near[i] = left;
    }
    if (left < 0) return;
    let right = -1;
    for (let i = last; i >= 0; i -= 1) {
        if (!shut[i]) right = i;
        if (near[i] < 0 || (right >= 0 && right - i < i - near[i])) near[i] = right;
    }
    h.shut = shut;
    h.near = near;
};

const openCell = (h, i) => (h.near ? h.near[i] : i);

export const openX = (h, x) => {
    const cell = clampCell(h, Math.round(x / CELL));
    const free = openCell(h, cell);
    return free === cell ? x : free * CELL;
};

export const plainOf = (h) => {
    if (!h.near) return h;
    const all = new Float32Array(h.length);
    for (let i = 0; i < h.length; i += 1) all[i] = h[h.near[i]];
    return all;
};

export const heightAt = (h, x) => {
    const at = Math.max(0, Math.min(h.length - 1, x / CELL));
    const low = Math.floor(at);
    const high = Math.min(h.length - 1, low + 1);
    const from = h[openCell(h, low)];
    return from + (h[openCell(h, high)] - from) * (at - low);
};

export const levelAt = (h, x, half) => {
    const from = clampCell(h, Math.floor((x - half) / CELL));
    const to = clampCell(h, Math.ceil((x + half) / CELL));
    let sum = 0;
    for (let i = from; i <= to; i += 1) sum += h[openCell(h, i)];
    return sum / (to - from + 1);
};

export const slopeAt = (h, x, half) => (heightAt(h, x + half) - heightAt(h, x - half)) / (half * 2);

export const meanOf = (h) => {
    let sum = 0;
    for (let i = 0; i < h.length; i += 1) sum += h[i];
    return sum / h.length;
};

export const addBump = (h, wanted, half, area) => {
    const x = openX(h, wanted);
    const middle = clampCell(h, Math.round(x / CELL));
    let from = clampCell(h, Math.floor((x - half) / CELL));
    let to = clampCell(h, Math.ceil((x + half) / CELL));
    if (h.shut) {
        for (let i = middle; i >= from; i -= 1) if (h.shut[i]) from = i + 1;
        for (let i = middle; i <= to; i += 1) if (h.shut[i]) to = i - 1;
    }
    const share = (i) => 1 + Math.cos(Math.PI * Math.min(1, Math.abs(i * CELL - x) / half));
    let whole = 0;
    for (let i = from; i <= to; i += 1) whole += share(i);
    if (whole <= 0) return;
    const peak = area / (whole * CELL);
    for (let i = from; i <= to; i += 1) h[i] = Math.max(0, h[i] + peak * share(i));
};

export const relax = (h, x, half, steep, passes = 3, low = 0, high = h.length - 1) => {
    const from = Math.max(low, clampCell(h, Math.floor((x - half) / CELL)));
    const to = Math.min(high, clampCell(h, Math.ceil((x + half) / CELL)));
    const { shut } = h;
    const most = steep * CELL;
    for (let pass = 0; pass < passes; pass += 1) {
        for (let i = from; i < to; i += 1) {
            const gap = h[i] - h[i + 1];
            if (Math.abs(gap) <= most || (shut && (shut[i] || shut[i + 1]))) continue;
            const move = (Math.abs(gap) - most) / 2;
            h[i] -= Math.sign(gap) * move;
            h[i + 1] += Math.sign(gap) * move;
        }
        for (let i = to; i > from; i -= 1) {
            const gap = h[i] - h[i - 1];
            if (Math.abs(gap) <= most || (shut && (shut[i] || shut[i - 1]))) continue;
            const move = (Math.abs(gap) - most) / 2;
            h[i] -= Math.sign(gap) * move;
            h[i - 1] += Math.sign(gap) * move;
        }
    }
};

export const scoop = (h, x, half, depth) => {
    const from = clampCell(h, Math.floor((x - half) / CELL));
    const to = clampCell(h, Math.ceil((x + half) / CELL));
    let area = 0;
    for (let i = from; i <= to; i += 1) {
        const d = Math.min(1, Math.abs(i * CELL - x) / half);
        if (h.shut?.[i]) continue;
        const take = Math.min(Math.max(0, h[i] - 1.5), depth * (1 - d * d));
        h[i] -= take;
        area += take * CELL;
    }
    return area;
};

export const packField = (h) => {
    const step = 4;
    const out = [];
    for (let i = 0; i < h.length; i += step) out.push(Math.round(h[i] * 10) / 10);
    out.push(Math.round(h[h.length - 1] * 10) / 10);
    return out;
};
