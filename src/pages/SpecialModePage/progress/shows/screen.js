export const canUseWorker = () => typeof Worker === "function" && typeof OffscreenCanvas === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype;

export const wantsStill = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const unitOf = () => (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;

const MOST_PIXELS = 3.4e6;

export const screenOf = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return { w, h, u: unitOf(), scale: Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (w * h))) };
};
