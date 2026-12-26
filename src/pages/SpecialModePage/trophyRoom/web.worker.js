const H = 72;
const RAYS = 24;
const REACH = 0.5 * H;
const LEAST_RUN = 7;
const CEILING = -0.035 * H;
const RAIL = 0.37 * H;
const RINGS = [0.2, 0.36, 0.53, 0.7, 0.87];

const round = (n) => Math.round(n * 100) / 100;

const cast = (blocked, x, y, angle) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    for (let r = 1; r <= REACH; r++) if (blocked(x + dx * r, y + dy * r)) return r + 0.6;
    return 0;
};

const longestRun = (hits) => {
    if (hits.every(Boolean)) return { from: 0, count: RAYS };
    let best = { from: 0, count: 0 };
    let count = 0;
    for (let i = 0; i < RAYS * 2; i++) {
        count = hits[i % RAYS] ? count + 1 : 0;
        if (count > best.count && count <= RAYS) best = { from: (i - count + 1 + RAYS) % RAYS, count };
    }
    return best;
};

const hubsOf = (mask, hanging, right) => {
    const blocked = (x, y) => (hanging ? y <= CEILING && Math.abs(x - mask.width / 2) < RAIL : y >= H) || mask.solid(x, y);
    const [from, to] = right ? [mask.width / 2, mask.width + REACH * 0.8] : [-REACH * 0.8, mask.width / 2];
    const found = [];
    for (let x = from; x < to; x += 2.5) {
        for (let y = 2; y < H - 1; y += 2.5) {
            if (blocked(x, y)) continue;
            const hits = Array.from({ length: RAYS }, (_, i) => cast(blocked, x, y, (i / RAYS) * Math.PI * 2));
            const run = longestRun(hits);
            if (run.count < LEAST_RUN) continue;
            const used = Array.from({ length: run.count }, (_, i) => hits[(run.from + i) % RAYS]);
            const mean = used.reduce((sum, r) => sum + r, 0) / used.length;
            const least = Math.min(...used);
            if (mean < 0.1 * H || least < 0.045 * H) continue;
            found.push({ x, y, hits, ...run, score: Math.min(run.count, 16) - Math.abs(mean - 0.21 * H) * 0.45 + Math.min(least, 7) * 0.4 });
        }
    }
    return found.sort((a, b) => b.score - a.score);
};

const drawWeb = ({ x, y, hits, from, count }, seed) => {
    const wobble = (i, k) => Math.sin(seed * 3.7 + i * 12.9898 + k * 4.1);
    const step = (Math.PI * 2) / RAYS;
    const angleOf = (i) => (from + i) * step;
    const pointOf = (angle, r) => [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
    const spokes = [];
    for (let i = 0; i < count; i += 2) spokes.push({ angle: angleOf(i), r: hits[(from + i) % RAYS] });
    if (count < RAYS && count % 2 === 0) spokes.push({ angle: angleOf(count - 1), r: hits[(from + count - 1) % RAYS] });

    const first = spokes[0];
    const last = spokes.at(-1);
    const gap = Math.PI * 2 - (last.angle - first.angle);
    const closed = count === RAYS;
    let frame = "";
    if (!closed && gap < Math.PI * 0.94) {
        const [ax, ay] = pointOf(last.angle, last.r);
        const [bx, by] = pointOf(first.angle, first.r);
        const extra = Math.max(1, Math.round(gap / step / 2) - 1);
        for (let i = 1; i <= extra; i++) {
            const angle = last.angle + (gap * i) / (extra + 1);
            const dx = Math.cos(angle);
            const dy = Math.sin(angle);
            const cross = dx * (by - ay) - dy * (bx - ax);
            const r = ((ax - x) * (by - ay) - (ay - y) * (bx - ax)) / cross;
            if (r > 0) spokes.push({ angle, r });
        }
        frame = `M${round(ax)} ${round(ay)}L${round(bx)} ${round(by)}`;
    }
    const whole = closed || !!frame;
    const threads = spokes.map(({ angle, r }) => `M${round(x)} ${round(y)}L${pointOf(angle, r).map(round).join(" ")}`).join("") + frame;
    const rings = RINGS.map((share, k) =>
        spokes
            .map((spoke, i) => {
                const next = spokes[i + 1] ?? (whole ? { ...spokes[0], angle: spokes[0].angle + Math.PI * 2 } : null);
                if (!next || (k > 2 && wobble(i, k) > 0.86)) return "";
                const [x0, y0] = pointOf(spoke.angle, spoke.r * (share + wobble(i, k) * 0.018));
                const [x1, y1] = pointOf(next.angle, next.r * (share + wobble((i + 1) % spokes.length, k) * 0.018));
                const pull = 0.13;
                const cx = (x0 + x1) / 2 + (x - (x0 + x1) / 2) * pull;
                const cy = (y0 + y1) / 2 + (y - (y0 + y1) / 2) * pull;
                return `M${round(x0)} ${round(y0)}Q${round(cx)} ${round(cy)} ${round(x1)} ${round(y1)}`;
            })
            .join(""),
    ).join("");
    return { threads, rings };
};

self.onmessage = ({ data: { key, alpha, width, hanging, variant, rightFirst } }) => {
    const mask = { width, solid: (x, y) => x >= 0 && y >= 0 && x < width && y < H && alpha[Math.floor(y) * width + Math.floor(x)] > 110 };
    const drawn = [rightFirst, !rightFirst]
        .map((right, i) => {
            const hubs = hubsOf(mask, hanging, right);
            const good = hubs.filter((hub) => hub.score > hubs[0].score - 1.6);
            return good.length ? drawWeb(good[(variant * 3) % good.length], variant + i * 7) : null;
        })
        .filter(Boolean);
    self.postMessage({ key, width, height: H, drawn });
};
