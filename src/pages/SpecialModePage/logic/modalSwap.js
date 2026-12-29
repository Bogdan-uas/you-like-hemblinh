const STILL_FRAMES = 3;

let frame = null;
let still = null;

const release = () => {
    if (still) delete still.dataset.swap;
    still = null;
    frame = null;
};

export const holdModalStill = () => {
    const overlay = document.querySelector("[data-match-modal-open]");
    if (!overlay) return;
    if (frame !== null) cancelAnimationFrame(frame);
    if (still && still !== overlay) delete still.dataset.swap;
    still = overlay;
    overlay.dataset.swap = "";
    let left = STILL_FRAMES;
    const wait = () => {
        left -= 1;
        if (left > 0) frame = requestAnimationFrame(wait);
        else release();
    };
    frame = requestAnimationFrame(wait);
};
