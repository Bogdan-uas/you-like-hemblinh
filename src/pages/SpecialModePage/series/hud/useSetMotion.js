import { useLayoutEffect, useRef, useState } from "react";

const SLIDE = { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const SETTLE_MS = 700;
const WINDOW_SHARE = 0.97;

const signOf = (chips) => chips.map((chip) => (chip.result ? "d" : chip.status === "current" ? "l" : "-")).join("");

const freshBetween = (before, after) =>
    [...after].map((mark, i) => (mark === before[i] ? null : mark === "d" ? "done" : mark === "l" ? "live" : null));

const placeOf = (element) => {
    let x = 0;
    let y = 0;
    for (let node = element; node; node = node.offsetParent) {
        x += node.offsetLeft;
        y += node.offsetTop;
    }
    return { x, y, w: element.offsetWidth };
};

const PHONE = window.matchMedia("(max-width: 599.98px)");

const baseOf = (row) => row.closest("[data-chip-base]") ?? row.parentElement;

const fitRow = (row, height, share = 0) => {
    if (row.style.zoom) row.style.zoom = "";
    if (row.style.marginBottom) row.style.marginBottom = "";
    if (!share && !PHONE.matches) return null;
    const base = baseOf(row).getBoundingClientRect();
    const middle = (base.left + base.right) / 2;
    const room = base.width * (share || 1);
    let reach = 0;
    row.querySelectorAll("[data-chip]").forEach((chip) => {
        const box = chip.getBoundingClientRect();
        reach = Math.max(reach, middle - box.left, box.right - middle);
    });
    if (reach * 2 > room + 1) row.style.zoom = ((parseFloat(getComputedStyle(row).zoom) || 1) * room) / (reach * 2);
    const box = row.getBoundingClientRect().height;
    if (!box) return height;
    const scale = box / row.offsetHeight;
    const style = getComputedStyle(row);
    const below = parseFloat(style.marginBottom) || 0;
    const now = box + ((parseFloat(style.marginTop) || 0) + below) * scale;
    if (height && Math.abs(height - now) > 0.2) row.style.marginBottom = `${below + (height - now) / scale}px`;
    return height ?? now;
};

const slide = (element, from, to, grow) => {
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) element.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], SLIDE);
    if (!grow || to.w - from.w <= 1) return;
    const corner = getComputedStyle(element).borderTopLeftRadius;
    element.animate([{ clipPath: `inset(0px ${to.w - from.w}px 0px 0px round ${corner})` }, { clipPath: `inset(0px 0px 0px 0px round ${corner})` }], SLIDE);
};

const widen = (frame, from, to) => {
    const side = (to.w - from.w) / 2;
    if (side > 0.5) frame.animate([{ clipPath: `inset(-20px ${side}px)` }, { clipPath: "inset(-20px 0px)" }], SLIDE);
};

export const useSetMotion = (chips, { live = false, grow = false } = {}) => {
    const rowRef = useRef(null);
    const sign = signOf(chips);
    const [track, setTrack] = useState({ sign, fresh: [] });
    if (track.sign !== sign) setTrack({ sign, fresh: live ? freshBetween(track.sign, sign) : [] });

    useLayoutEffect(() => {
        const row = rowRef.current;
        if (!row) return undefined;
        if (!live) {
            const base = baseOf(row);
            let fitted = 0;
            const fit = () => {
                if (base.offsetWidth === fitted) return;
                fitted = base.offsetWidth;
                fitRow(row, null, WINDOW_SHARE);
            };
            fit();
            const observer = new ResizeObserver(fit);
            observer.observe(base);
            return () => observer.disconnect();
        }
        const mountedAt = performance.now();
        let places = new Map();
        let width = window.innerWidth;
        let height = null;
        const check = () => {
            const settled = performance.now() - mountedAt > SETTLE_MS && width === window.innerWidth;
            const next = new Map();
            height = fitRow(row, settled ? height : null);
            const base = placeOf(baseOf(row));
            row.querySelectorAll("[data-chip], [data-chip-frame]").forEach((chip) => {
                const place = placeOf(chip);
                next.set(chip, { ...place, x: place.x - base.x, y: place.y - base.y });
            });
            if (settled) next.forEach((to, chip) => {
                if (!places.has(chip)) return;
                if (chip.hasAttribute("data-chip-frame")) widen(chip, places.get(chip), to);
                else slide(chip, places.get(chip), to, grow);
            });
            places = next;
            width = window.innerWidth;
        };
        const observer = new ResizeObserver(check);
        row.querySelectorAll("[data-chip]").forEach((chip) => observer.observe(chip));
        return () => observer.disconnect();
    }, [live, grow, chips.length]);

    return { rowRef, freshOf: (i) => (track.sign === sign ? track.fresh[i] ?? undefined : undefined) };
};
