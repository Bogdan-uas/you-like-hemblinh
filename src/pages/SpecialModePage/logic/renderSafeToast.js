import toastLib from "react-hot-toast";

let commentaryMuted = false;
let seriesToastMode = false;
let seriesHud = null;
let seriesSpot = null;
const LOWER_THIRD_HUDS = new Set(["pem", "gpl", "pbs", "pgx", "cst", "ess", "gcc", "swc", "ewc", "faceoff", "lotus", "bloom", "nightfall", "fortune", "compass", "island"]);

const HUD_TOAST_POSITION = {
    pem: "bottom-center",
    gpl: "bottom-center",
    gcc: "bottom-center",
    cst: "bottom-center",
    faceoff: "bottom-center",
    lotus: "bottom-center",
    bloom: "bottom-center",
    nightfall: "bottom-center",
    fortune: "bottom-center",
    compass: "bottom-center",
    island: "bottom-center",
    pbs: "bottom-right",
    ess: "bottom-right",
    swc: "bottom-right",
    ewc: "top-right",
    pgx: "top-right",
};

const SERIES_TRAIL_LENGTH = 4;
const SERIES_DEFAULT_DURATION = 2000;
let seriesFeed = { id: null, until: 0, seq: 0, trail: [] };

const SERIES_MIN_DWELL_MS = 1100;
const SERIES_QUEUE_LIMIT = 4;
const SERIES_ROUND_ICONS = new Set(["😜", "🔥"]);
let seriesQueue = [];
let seriesShownAt = 0;
let seriesTimer = null;
let seriesShownItem = null;
const seriesHeldTimers = new Set();

const isRoundToast = (item) => SERIES_ROUND_ICONS.has(item.options?.icon);
const isReplaceableBy = (item, group) => !item || isRoundToast(item) || (!!group && item.options?.group === group);

const showSeriesItem = (item) => {
    seriesShownAt = Date.now();
    seriesShownItem = item;
    item.fn(item.message, seriesOptions(item.options));
};

const pumpSeriesQueue = () => {
    if (seriesTimer || seriesQueue.length === 0) return;

    const wait = seriesShownAt + SERIES_MIN_DWELL_MS - Date.now();
    if (wait > 0) {
        seriesTimer = setTimeout(() => {
            seriesTimer = null;
            pumpSeriesQueue();
        }, wait);
        return;
    }

    showSeriesItem(seriesQueue.shift());
    pumpSeriesQueue();
};

const enqueueSeriesToast = (fn, message, options) => {
    const holdFor = options?.holdUntil && LOWER_THIRD_HUDS.has(seriesHud) ? options.holdUntil - Date.now() : 0;
    if (holdFor > 0) {
        const timer = setTimeout(() => {
            seriesHeldTimers.delete(timer);
            enqueueSeriesToast(fn, message, { ...options, holdUntil: null, jump: true });
        }, holdFor);
        seriesHeldTimers.add(timer);
        return;
    }

    const item = { fn, message, options };

    if (options?.jump) {
        seriesQueue = seriesQueue.filter((queued) => !isReplaceableBy(queued, options.group));
        const shownStillReadable = Date.now() < seriesShownAt + SERIES_MIN_DWELL_MS;
        if (!shownStillReadable || isReplaceableBy(seriesShownItem, options.group)) {
            if (seriesTimer) clearTimeout(seriesTimer);
            seriesTimer = null;
            showSeriesItem(item);
            pumpSeriesQueue();
        } else {
            seriesQueue.unshift(item);
            pumpSeriesQueue();
        }
        return;
    }

    if (isRoundToast(item)) seriesQueue = seriesQueue.filter((queued) => !isRoundToast(queued));
    seriesQueue.push(item);

    while (seriesQueue.length > SERIES_QUEUE_LIMIT) {
        const roundIndex = seriesQueue.findIndex(isRoundToast);
        seriesQueue.splice(roundIndex >= 0 ? roundIndex : 0, 1);
    }

    pumpSeriesQueue();
};

export const setSeriesToastMode = (active) => {
    seriesToastMode = active;
    if (!active) {
        seriesFeed = { ...seriesFeed, trail: [], current: null };
        seriesQueue = [];
        seriesShownItem = null;
        if (seriesTimer) clearTimeout(seriesTimer);
        seriesTimer = null;
        seriesHeldTimers.forEach((timer) => clearTimeout(timer));
        seriesHeldTimers.clear();
    }
};

const isSeriesItemAlive = () => !!seriesFeed.id && !!seriesShownItem && Date.now() < seriesFeed.until - 120;

const reshowSeriesItem = () => {
    toastLib.remove(seriesFeed.id);
    seriesFeed = { ...seriesFeed, id: null, current: null };
    showSeriesItem(seriesShownItem);
};

export const setSeriesHud = (hud) => {
    if (seriesHud === hud) return;
    seriesHud = hud;

    if (!hud || !isSeriesItemAlive()) return;
    reshowSeriesItem();
};

export const setSeriesSpot = (spot) => {
    if (seriesSpot === spot) return;
    seriesSpot = spot;
    if (spot && isSeriesItemAlive()) reshowSeriesItem();
};

const seriesOptions = (options) => {
    const now = Date.now();
    const duration = options?.duration ?? SERIES_DEFAULT_DURATION;
    const spot = LOWER_THIRD_HUDS.has(seriesHud) ? seriesSpot ?? HUD_TOAST_POSITION[seriesHud] ?? "bottom-left" : null;
    const visible = seriesFeed.id && now < seriesFeed.until - 120;
    const alive = visible && spot === seriesFeed.spot;
    if (visible && !alive) toastLib.dismiss(seriesFeed.id);
    const previous = seriesFeed.current ?? null;

    seriesFeed = {
        id: alive ? seriesFeed.id : `series-feed-${now}`,
        spot,
        until: now + duration,
        seq: seriesFeed.seq + 1,
        trail: previous ? [previous, ...seriesFeed.trail].slice(0, SERIES_TRAIL_LENGTH) : seriesFeed.trail,
        current: { icon: options?.icon ?? null, accent: options?.accent ?? null },
    };

    const position = spot ? { position: spot } : {};

    return { ...options, ...position, duration, variant: "series", hud: seriesHud, id: seriesFeed.id, seq: seriesFeed.seq, trail: seriesFeed.trail };
};

const inSeries = (fn) => (message, options) =>
    options?.variant === "series" || (seriesToastMode && !options?.variant)
        ? enqueueSeriesToast(fn, message, options)
        : fn(message, options);

const dismissOutsideSeries = (...args) => {
    if (seriesToastMode && args.length === 0) return;
    toastLib.dismiss(...args);
};

export const setCommentaryMuted = (muted) => {
    commentaryMuted = muted;
};

const afterRender = (fn) => (...args) => {
    queueMicrotask(() => fn(...args));
};

const unlessMuted = (fn) => (...args) => {
    if (!commentaryMuted) fn(...args);
};

const toast = afterRender(unlessMuted(inSeries(toastLib)));
toast.success = afterRender(toastLib.success);
toast.error = afterRender(toastLib.error);
toast.dismiss = afterRender(dismissOutsideSeries);
toast.always = afterRender(inSeries(toastLib));

export default toast;
