const SLAM_KEY = "getOut_slammed";
const AWAY_KEY = "getOut_away";
const STYLE_KEY = "getOut_lastStyle";

export const EXIT_STYLES = ["fuse", "broom", "slot", "lights"];

export const LEAVING_KEYS = [SLAM_KEY, AWAY_KEY];
export const GRASS_MS = 24 * 60 * 60 * 1000;
export const RETURN_EVENT = "get-out-return";

let leaving = false;

export const isLeaving = () => leaving;

export const markSlammed = () => {
    leaving = true;
    try {
        localStorage.removeItem(AWAY_KEY);
        localStorage.setItem(SLAM_KEY, String(Date.now()));
    } catch {
        return;
    }
};

export const noteReturn = () => {
    if (leaving || document.visibilityState !== "visible") return null;
    try {
        const at = Number(localStorage.getItem(SLAM_KEY));
        if (!at) return null;
        const away = Math.max(0, Date.now() - at);
        localStorage.removeItem(SLAM_KEY);
        localStorage.setItem(AWAY_KEY, String(away));
        return away;
    } catch {
        return null;
    }
};

export const takeReturn = () => {
    try {
        const away = localStorage.getItem(AWAY_KEY);
        if (away === null) return null;
        localStorage.removeItem(AWAY_KEY);
        return Number(away) || 0;
    } catch {
        return null;
    }
};

export const pickExitStyle = () => {
    let last = null;
    try {
        last = localStorage.getItem(STYLE_KEY);
    } catch {
        last = null;
    }
    const pool = EXIT_STYLES.filter((style) => style !== last);
    const style = pool[Math.floor(Math.random() * pool.length)];
    try {
        localStorage.setItem(STYLE_KEY, style);
    } catch {
        return style;
    }
    return style;
};

const CLOSER_MESSAGE = { source: "you-like-gambling", type: "close-tab" };
const CLOSER_WAIT_MS = 900;
const BLANK_WAIT_MS = 250;

export const hasTabCloser = () => document.documentElement.dataset.tabCloser === "ready";

export const closeSite = () => {
    const viaCloser = hasTabCloser();
    if (viaCloser) window.postMessage(CLOSER_MESSAGE, location.origin);
    setTimeout(
        () => {
            window.close();
            setTimeout(() => {
                if (!window.closed) window.location.href = "about:blank";
            }, BLANK_WAIT_MS);
        },
        viaCloser ? CLOSER_WAIT_MS : 0
    );
};
