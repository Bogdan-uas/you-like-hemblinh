import { onScrollFrame } from "./scrollFrame.js";

export const trackStuck = (element) => {
    if (!element) return undefined;

    const measure = () => {
        const { position, top } = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        const line = (parseFloat(top) || 0) + 1;
        const stuck = String(position === "sticky" && rect.top <= line && rect.bottom > line);
        if (element.getAttribute("data-stuck") !== stuck) element.setAttribute("data-stuck", stuck);
    };

    measure();
    return onScrollFrame(measure);
};
