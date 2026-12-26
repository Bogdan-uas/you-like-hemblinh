const ROW_PITCH_PX = 230;
const LIST_TOP_PX = 150;
const MIN_FIRST = 3;
const MAX_FIRST = 7;

export const firstRoundsFor = (topOffset) =>
    Math.min(MAX_FIRST, Math.max(MIN_FIRST, Math.ceil((window.innerHeight - topOffset - LIST_TOP_PX) / ROW_PITCH_PX)));

export const createRoundGate = (first, id) => {
    const listeners = new Set();
    let limit = first;
    let frame = null;

    const open = (next) => {
        limit = next;
        [...listeners].forEach((listener) => listener());
    };

    const stop = () => {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
    };

    return {
        id,
        isLate: (order) => order >= first,
        isReady: (order) => order < limit,
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        start: (total) => {
            const step = () => {
                frame = null;
                if (limit >= total) return;
                open(limit + 1);
                frame = requestAnimationFrame(step);
            };
            stop();
            frame = requestAnimationFrame(step);
        },
        finish: () => {
            stop();
            if (limit !== Infinity) open(Infinity);
        },
        stop,
    };
};
