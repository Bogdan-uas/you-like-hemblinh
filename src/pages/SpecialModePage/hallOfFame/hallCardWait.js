import { flushSync } from "react-dom";

const MARGIN = "0px 900px";
const FIRST_FILL_MS = 1400;
const FILL_STEP_MS = 45;
const SCROLL_REST_MS = 260;

const waiting = new Map();
let watcher = null;
let row = null;
let timer = null;
let scrolledAt = 0;

const onScroll = () => {
    scrolledAt = performance.now();
};

const fill = (ms) => {
    if (timer !== null || !waiting.size) return;
    timer = setTimeout(() => {
        timer = null;
        const quiet = performance.now() - scrolledAt;
        if (quiet < SCROLL_REST_MS) return fill(SCROLL_REST_MS - quiet);
        const middle = (row?.scrollLeft ?? 0) + (row?.clientWidth ?? 0) / 2;
        let next = null;
        waiting.forEach((show, node) => {
            const far = Math.abs(node.offsetLeft - middle);
            if (!next || far < next.far) next = { far, show };
        });
        next?.show();
        return fill(FILL_STEP_MS);
    }, ms);
};

const release = () => {
    if (waiting.size) return;
    clearTimeout(timer);
    timer = null;
    watcher?.disconnect();
    watcher = null;
    row?.removeEventListener("scroll", onScroll);
    row = null;
};

export const waitForCard = (node, show) => {
    if (!watcher) {
        row = node.parentElement;
        row.addEventListener("scroll", onScroll, { passive: true });
        watcher = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && waiting.get(entry.target)?.()), { root: row, rootMargin: MARGIN });
    }
    waiting.set(node, show);
    watcher.observe(node);
    fill(FIRST_FILL_MS);
    return () => {
        waiting.delete(node);
        watcher?.unobserve(node);
        release();
    };
};

export const showHallCard = (id) => {
    const found = [...waiting].find(([node]) => node.dataset.hallId === String(id));
    if (found) flushSync(found[1]);
};
