const SLAM_KEY = "getOut_slammed";
const STYLE_KEY = "getOut_lastStyle";

export const EXIT_STYLES = ["fuse", "broom", "slot", "lights"];

export const markSlammed = () => {
    try {
        localStorage.setItem(SLAM_KEY, String(Date.now()));
    } catch {
        return;
    }
};

export const takeSlammed = () => {
    try {
        const value = localStorage.getItem(SLAM_KEY);
        if (value) localStorage.removeItem(SLAM_KEY);
        return !!value;
    } catch {
        return false;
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
