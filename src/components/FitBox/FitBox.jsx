import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import css from "./FitBox.module.css";
import { ScreenFitContext, useCompact, usePhone } from "./compact.js";

const FOCUS = "[class*='match_current']";

const FittedBox = ({ children, min, focus }) => {
    const boxRef = useRef(null);
    const contentRef = useRef(null);
    const zoomRef = useRef(1);
    const focusRef = useRef(null);
    const [zoom, setZoom] = useState(1);

    useLayoutEffect(() => {
        const box = boxRef.current;
        const content = contentRef.current;
        if (!box || !content) return undefined;

        const edges = () => {
            const max = box.scrollWidth - box.clientWidth;
            box.toggleAttribute("data-more-left", max > 2 && box.scrollLeft > 4);
            box.toggleAttribute("data-more-right", max > 2 && box.scrollLeft < max - 4);
        };
        const fit = () => {
            const style = getComputedStyle(box);
            const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const spill = Math.max(1, content.scrollWidth / (content.clientWidth || 1));
            const natural = (content.getBoundingClientRect().width / zoomRef.current) * spill;
            if (room <= 0 || !natural) return;
            const next = Math.min(1, Math.max(min, Math.floor((room / natural) * 200) / 200));
            if (Math.abs(next - zoomRef.current) > 0.004) {
                zoomRef.current = next;
                setZoom(next);
            }
            const hang = content.getBoundingClientRect().height * Math.max(0, content.scrollHeight / (content.clientHeight || 1) - 1);
            box.style.setProperty("--hang", `${Math.ceil(hang)}px`);
            edges();
        };

        const host = box.parentElement;
        host?.setAttribute("data-fit-host", "");
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(box);
        observer.observe(content);
        box.addEventListener("scroll", edges, { passive: true });
        return () => {
            observer.disconnect();
            host?.removeAttribute("data-fit-host");
            box.removeEventListener("scroll", edges);
        };
    }, [min]);

    useEffect(() => {
        const box = boxRef.current;
        const target = focus ? box?.querySelector(focus) : null;
        if (!target || box.scrollWidth - box.clientWidth < 3) return;
        const frame = box.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        const left = Math.round(rect.left - frame.left + box.scrollLeft);
        if (focusRef.current !== null && Math.abs(focusRef.current - left) < 8) return;
        const first = focusRef.current === null;
        focusRef.current = left;
        box.scrollTo({ left: Math.max(0, left - (box.clientWidth - rect.width) / 2), behavior: first ? "auto" : "smooth" });
    });

    return (
        <div ref={boxRef} className={css.box} data-fit-box="">
            <div ref={contentRef} className={css.content} style={{ zoom }}>
                {children}
            </div>
        </div>
    );
};

const TALL_MIN = 0.7;
const TALL_FLOOR = 18;
const TALL_AIR = 12;
const TALL_PARTS = "[data-bracket-rect], [class*='column_title']";
const TALL_TITLE = "[class*='stage_title']";
const TALL_ABOVE = "[class*='end_row'] button, [class*='resultsNavigationButton'], [class*='pickem_buttons']";

const shown = (list) => list.map((element) => element.getBoundingClientRect()).filter((rect) => rect.width && rect.height);

const textsBefore = (target, main) => {
    const list = [];
    for (let element = target; element && element !== main; element = element.parentElement) {
        for (let before = element.previousElementSibling; before; before = before.previousElementSibling) {
            list.push(...[before, ...before.querySelectorAll("*")].filter((item) => item.tagName === "BUTTON" || [...item.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())));
        }
    }
    return list;
};

const ScreenFit = ({ children, centered }) => {
    const markRef = useRef(null);

    useLayoutEffect(() => {
        const target = markRef.current?.firstElementChild;
        const main = target?.closest("main");
        if (!target || !main) return undefined;

        const clear = () => {
            for (const name of ["zoom", "position", "top", "transition"]) target.style.removeProperty(name);
            main.style.removeProperty("max-height");
            main.style.removeProperty("overflow-y");
        };

        const measure = () => {
            const parts = shown([...target.querySelectorAll(TALL_PARTS)]);
            const above = shown([...document.querySelectorAll(TALL_ABOVE)].filter((element) => !target.contains(element)).concat(centered ? textsBefore(target, main) : []));
            const title = shown([...document.querySelectorAll(TALL_TITLE)]);
            const top = Math.min(...parts.map((rect) => rect.top));
            const bottom = Math.max(...parts.map((rect) => rect.bottom)) + window.scrollY;
            let room = top - Math.max(0, ...title.map((rect) => rect.bottom)) - TALL_AIR;
            for (const part of parts) {
                for (const item of above) {
                    if (part.left < item.right + TALL_AIR && part.right > item.left - TALL_AIR && part.top > item.top) room = Math.min(room, part.top - item.bottom - TALL_AIR);
                }
            }
            const over = bottom - (window.innerHeight - TALL_FLOOR);
            if (centered) return { parts, lift: Math.min(room, Math.max(over, (top + window.scrollY + bottom - window.innerHeight) / 2)), spare: room - over };
            const lift = Math.max(0, over);
            const even = (Math.max(0, room) - (window.innerHeight - bottom)) / 2;
            return { parts, lift: Math.max(lift, even), spare: Math.max(0, room) - lift };
        };

        const scrolls = () => {
            if (document.documentElement.scrollHeight > window.innerHeight + 1) return true;
            for (let element = target; element && element !== main; element = element.parentElement) {
                if (element.getBoundingClientRect().bottom + window.scrollY > window.innerHeight + 1) return true;
            }
            return false;
        };

        const fit = () => {
            clear();
            if (!centered && !scrolls()) return;
            target.style.transition = "none";
            let zoom = 1;
            let state = measure();
            if (!state.parts.length) return;
            for (let step = 0; step < 6 && state.spare < 0; step++) {
                const top = Math.min(...state.parts.map((rect) => rect.top));
                const height = Math.max(...state.parts.map((rect) => rect.bottom)) - top;
                zoom = Math.floor(zoom * (1 + Math.min(state.spare, -4) / height) * 200) / 200;
                if (zoom < TALL_MIN) {
                    clear();
                    return;
                }
                target.style.zoom = zoom;
                state = measure();
            }
            if (state.lift > 0 || centered) {
                target.style.position = "relative";
                target.style.top = `${-Math.ceil(state.lift) / zoom}px`;
            }
            if (!scrolls()) return;
            main.style.maxHeight = "100vh";
            main.style.overflowY = "clip";
        };

        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(target);
        for (let element = target.parentElement; element && element !== main; element = element.parentElement) {
            if (element !== markRef.current) observer.observe(element);
        }
        window.addEventListener("resize", fit);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", fit);
            clear();
        };
    }, [centered]);

    return (
        <div ref={markRef} style={{ display: "contents" }}>
            {children}
        </div>
    );
};

export const FitBox = ({ children, min, focus = FOCUS, tall = false, centered = false }) => {
    const compact = useCompact();
    const phone = usePhone();
    const screen = useContext(ScreenFitContext);
    if (!compact && tall && screen) return <ScreenFit centered={centered}>{children}</ScreenFit>;
    return compact ? <FittedBox min={min ?? (phone ? 0.72 : 0.54)} focus={focus}>{children}</FittedBox> : children;
};
