export const ANCHORS = [154, 290, 426, 548, 652, 760, 858];
export const TOP = 48;
export const sagOf = (x0, x1) => (x1 - x0) * 0.16;

export const SWAGS = ANCHORS.slice(1).map((x1, j) => ({ j, x0: ANCHORS[j], x1, mid: (ANCHORS[j] + x1) / 2, sag: sagOf(ANCHORS[j], x1) }));

export const swagD = (s, cx = s.mid, cy = TOP + s.sag * 2) => `M${s.x0} ${TOP} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${s.x1} ${TOP}`;

const curveAt = (s, t, cx, cy) => [(1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * cx + t * t * s.x1, (1 - t) * (1 - t) * TOP + 2 * (1 - t) * t * cy + t * t * TOP];

const tugs = new WeakMap();

export const tugGarland = (svg, x) => {
    const root = svg?.querySelector('[data-hit="decor"][data-sub="garland"]');
    if (!root) return;
    const hit = SWAGS.find((s) => x >= s.x0 && x <= s.x1) ?? SWAGS.reduce((a, b) => (Math.abs(b.mid - x) < Math.abs(a.mid - x) ? b : a));
    const now = performance.now();
    let state = tugs.get(root);
    if (!state) {
        state = {
            impulses: [],
            raf: 0,
            last: now,
            swags: SWAGS.map((s) => {
                const el = root.querySelector(`[data-swag="${s.j}"]`);
                return {
                    ...s,
                    paths: el ? [...el.querySelectorAll("[data-rope] path")] : [],
                    hangs: el ? [...el.querySelectorAll("[data-hang]")].map((h, k) => ({ el: h, t: +h.dataset.t, fixed: h.hasAttribute("data-fixed"), side: k % 2 ? 1 : -1, th: 0, w: 0, px: 0, vx: 0, primed: false })) : [],
                };
            }),
        };
        tugs.set(root, state);
    }
    state.impulses.push({ start: now, j: hit.j, pull: Math.max(-0.45, Math.min(0.45, (x - hit.mid) / (hit.x1 - hit.x0))) });
    state.swags[hit.j]?.hangs.forEach((h) => {
        if (!h.fixed) h.w += h.side * (35 + Math.random() * 35) * (x < hit.mid ? 1 : -1);
    });
    if (state.raf) return;
    const L = 22;
    const w0 = (2 * Math.PI) / 0.85;
    const step = (time) => {
        const dt = Math.min(0.05, Math.max(0.008, (time - state.last) / 1000));
        state.last = time;
        state.impulses = state.impulses.filter((imp) => time - imp.start < 3200);
        let busy = state.impulses.length > 0;
        state.swags.forEach((s) => {
            let e = 0;
            let shift = 0;
            state.impulses.forEach((imp) => {
                const dist = Math.abs(s.j - imp.j);
                const amp = [0.65, 0.16, 0.06, 0.02][dist] ?? 0;
                const local = (time - imp.start) / 1000 - dist * 0.11;
                if (!amp || local <= 0) return;
                const wave = amp * Math.exp(-local / 0.5) * Math.sin((2 * Math.PI * local) / 0.62);
                const v = wave < 0 ? wave * 0.45 : wave;
                e += v;
                if (dist === 0) shift += imp.pull * (s.x1 - s.x0) * v * 0.5;
            });
            const cx = s.mid + shift;
            const cy = TOP + s.sag * 2 * (1 + e);
            const d = swagD(s, cx, cy);
            s.paths.forEach((p) => p.setAttribute("d", d));
            s.hangs.forEach((h) => {
                const [bx, by] = curveAt(s, h.t, s.mid, TOP + s.sag * 2);
                const [nx, ny] = curveAt(s, h.t, cx, cy);
                const dx = nx - bx + (s.mid - bx) * e * 0.14;
                const dy = ny - by;
                if (h.fixed) {
                    h.el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
                    return;
                }
                if (!h.primed) {
                    h.primed = true;
                    h.px = dx;
                    h.vx = 0;
                }
                const vx = (dx - h.px) / dt;
                const ax = (vx - h.vx) / dt;
                h.px = dx;
                h.vx = vx;
                h.w += (-(w0 * w0) * h.th - 2.6 * h.w - Math.max(-900, Math.min(900, (ax / L) * 57.3))) * dt;
                h.th = Math.max(-28, Math.min(28, h.th + h.w * dt));
                if (Math.abs(h.th) > 0.05 || Math.abs(h.w) > 0.5) busy = true;
                h.el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${h.th.toFixed(2)}deg)`;
            });
        });
        if (busy) {
            state.raf = requestAnimationFrame(step);
            return;
        }
        state.raf = 0;
        state.swags.forEach((s) => {
            const d = swagD(s);
            s.paths.forEach((p) => p.setAttribute("d", d));
            s.hangs.forEach((h) => {
                h.th = 0;
                h.w = 0;
                h.px = 0;
                h.vx = 0;
                h.primed = false;
                h.el.style.transform = "";
            });
        });
    };
    state.last = now;
    state.raf = requestAnimationFrame(step);
};
