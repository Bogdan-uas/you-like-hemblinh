import { releaseFits } from "../series/hud/fitQueue.js";

const MARGIN = "700px 0px";
const WAKES_PER_FRAME = 2;

export const contentSizeOf = (node) => {
    const style = getComputedStyle(node);
    const px = (...names) => names.reduce((sum, name) => sum + (parseFloat(style[name]) || 0), 0);
    const bordered = style.boxSizing === "border-box";
    const width = px("width") - (bordered ? px("paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth") : 0);
    const height = px("height") - (bordered ? px("paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth") : 0);
    return `${width}px ${height}px`;
};

const restRow = (node) => {
    const running = node.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running" && animation.effect?.getTiming().iterations === Infinity);
    running.forEach((animation) => animation.pause());
    return running;
};

const wakeRow = (resting) => resting?.forEach((animation) => animation.playState === "paused" && animation.play());

export const createRowWatch = () => {
    let observer = null;
    let frame = null;
    let guess = null;
    const rows = new Set();
    const waking = new Set();
    const resting = new WeakMap();

    const wake = (node) => {
        waking.delete(node);
        if (!node.hasAttribute("data-offscreen")) return;
        node.removeAttribute("data-offscreen");
        wakeRow(resting.get(node));
        resting.delete(node);
        releaseFits(node);
    };

    const inView = (node, root) => {
        const rect = node.getBoundingClientRect();
        return rect.bottom > root.top && rect.top < root.bottom;
    };

    const wakeSome = () => {
        frame = null;
        if (!waking.size) return;
        const root = observer?.root?.getBoundingClientRect();
        const list = [...waking];
        const seen = root ? list.filter((node) => inView(node, root)) : list;
        const rest = list.filter((node) => !seen.includes(node));
        seen.concat(rest.slice(0, Math.max(0, WAKES_PER_FRAME - seen.length))).forEach(wake);
        if (waking.size) frame = requestAnimationFrame(wakeSome);
    };

    const onChange = (entries) => {
        const leaving = entries.filter((entry) => !entry.isIntersecting && entry.target.isConnected && !entry.target.hasAttribute("data-offscreen"));
        const sizes = leaving.map((entry) => contentSizeOf(entry.target));
        leaving.forEach((entry) => resting.set(entry.target, restRow(entry.target)));
        leaving.forEach((entry, i) => {
            entry.target.style.containIntrinsicSize = sizes[i];
            entry.target.setAttribute("data-offscreen", "");
        });
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                waking.delete(entry.target);
                return;
            }
            if (entry.target.hasAttribute("data-offscreen")) waking.add(entry.target);
        });
        if (waking.size && frame === null) wakeSome();
    };

    const guessSize = () => {
        if (guess) return guess;
        const sizes = [...rows].filter((node) => !node.hasAttribute("data-offscreen")).map(contentSizeOf);
        guess = sizes.sort((a, b) => sizes.filter((size) => size === b).length - sizes.filter((size) => size === a).length)[0] ?? null;
        return guess;
    };

    const watch = (node) => {
        const root = node?.closest("[data-breakdown-scroll]");
        if (!root || typeof IntersectionObserver !== "function") return undefined;
        observer ??= new IntersectionObserver(onChange, { root, rootMargin: MARGIN });
        if (node.hasAttribute("data-late")) {
            const size = guessSize();
            if (size) {
                node.style.containIntrinsicSize = size;
                node.setAttribute("data-offscreen", "");
            }
        }
        rows.add(node);
        observer.observe(node);
        return () => {
            rows.delete(node);
            waking.delete(node);
            observer?.unobserve(node);
            if (rows.size) return;
            observer?.disconnect();
            observer = null;
            guess = null;
            if (frame !== null) cancelAnimationFrame(frame);
            frame = null;
        };
    };

    return watch;
};
