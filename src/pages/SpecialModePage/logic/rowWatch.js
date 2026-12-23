const MARGIN = "500px 0px";

const contentSizeOf = (node) => {
    const style = getComputedStyle(node);
    const width = node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = node.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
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
    const rows = new Set();
    const resting = new WeakMap();

    const onChange = (entries) => {
        const leaving = entries.filter((entry) => !entry.isIntersecting && entry.target.isConnected && !entry.target.hasAttribute("data-offscreen"));
        const sizes = leaving.map((entry) => contentSizeOf(entry.target));
        leaving.forEach((entry) => resting.set(entry.target, restRow(entry.target)));
        leaving.forEach((entry, i) => {
            entry.target.style.containIntrinsicSize = sizes[i];
            entry.target.setAttribute("data-offscreen", "");
        });
        entries.forEach((entry) => {
            if (!entry.isIntersecting || !entry.target.hasAttribute("data-offscreen")) return;
            entry.target.removeAttribute("data-offscreen");
            wakeRow(resting.get(entry.target));
            resting.delete(entry.target);
        });
    };

    return (node) => {
        const root = node?.closest("[data-breakdown-scroll]");
        if (!root || typeof IntersectionObserver !== "function") return undefined;
        observer ??= new IntersectionObserver(onChange, { root, rootMargin: MARGIN });
        rows.add(node);
        observer.observe(node);
        return () => {
            rows.delete(node);
            observer?.unobserve(node);
            if (rows.size) return;
            observer?.disconnect();
            observer = null;
        };
    };
};
