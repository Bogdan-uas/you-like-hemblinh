const soon = new Set();
const later = new Set();
let soonQueued = false;
let laterFrame = null;
const parked = new WeakMap();

const park = (job) => {
    const row = job.node.closest("[data-offscreen]");
    if (!row) return false;
    if (!parked.has(row)) parked.set(row, new Set());
    parked.get(row).add(job);
    return true;
};

const roomOf = (job, parent) => {
    if (!job.pad) return parent.clientWidth;
    const box = getComputedStyle(parent);
    return parent.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
};

const runJobs = (jobs) => {
    const live = [...jobs].filter((job) => job.alive && job.node.isConnected && job.node.parentElement && !park(job));
    jobs.clear();
    if (!live.length) return;
    live.forEach((job) => {
        if (job.node.style.fontSize) job.node.style.fontSize = "";
        if (job.valign && job.node.style.verticalAlign) job.node.style.verticalAlign = "";
    });
    let active = live.map((job) => {
        const parent = job.node.parentElement;
        job.parentWidth = parent.clientWidth;
        job.parentHeight = parent.clientHeight;
        const room = roomOf(job, parent);
        const size = job.px ? parseFloat(getComputedStyle(job.node).fontSize) || 16 : 100;
        return { job, room, size, width: room > 0 ? job.node.scrollWidth : 0 };
    });
    active = active.filter((item) => item.room > 0 && item.width > item.room);
    for (let i = 0; active.length; i++) {
        active = active.filter((item) => i < item.job.max);
        active.forEach((item) => {
            const step = item.job.px ? 100 : 10;
            item.size = Math.floor(item.size * (item.room / item.width) * step) / step;
            item.job.node.style.fontSize = item.job.px ? `${item.size}px` : `${item.size}%`;
            if (item.job.valign) item.job.node.style.verticalAlign = "middle";
        });
        active.forEach((item) => {
            item.width = item.job.node.scrollWidth;
        });
        active = active.filter((item) => item.width > item.room);
    }
};

const flushSoon = () => {
    soonQueued = false;
    runJobs(soon);
};

const flushLater = () => {
    laterFrame = null;
    runJobs(later);
};

const fitSoon = (job) => {
    later.delete(job);
    soon.add(job);
    if (soonQueued) return;
    soonQueued = true;
    queueMicrotask(flushSoon);
};

const fitLater = (job) => {
    if (soon.has(job)) return;
    later.add(job);
    if (laterFrame == null) laterFrame = requestAnimationFrame(flushLater);
};

export const releaseFits = (row) => {
    const jobs = parked.get(row);
    parked.delete(row);
    jobs?.forEach((job) => job.alive && fitSoon(job));
};

export const watchFit = (node, { pad = false, px = false, valign = false, max = 4, observe = false } = {}) => {
    node.setAttribute("data-fit", "");
    const job = { node, pad, px, valign, max, alive: true, parentWidth: null, parentHeight: null };
    fitSoon(job);
    const fonts = document.fonts;
    if (fonts && fonts.status !== "loaded") fonts.ready?.then(() => job.alive && fitSoon(job));
    const onFonts = () => fitLater(job);
    fonts?.addEventListener?.("loadingdone", onFonts);
    const parent = node.parentElement;
    const observer =
        observe && parent && typeof ResizeObserver === "function"
            ? new ResizeObserver(() => {
                  if (job.parentWidth != null && parent.clientWidth === job.parentWidth && parent.clientHeight === job.parentHeight) return;
                  fitLater(job);
              })
            : null;
    observer?.observe(parent);
    return () => {
        job.alive = false;
        soon.delete(job);
        later.delete(job);
        observer?.disconnect();
        fonts?.removeEventListener?.("loadingdone", onFonts);
    };
};
