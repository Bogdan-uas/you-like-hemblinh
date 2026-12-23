import { useEffect, useLayoutEffect, useRef, useState } from "react";
import css from "./FitBox.module.css";
import { useCompact, usePhone } from "./compact.js";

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

        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(box);
        observer.observe(content);
        box.addEventListener("scroll", edges, { passive: true });
        return () => {
            observer.disconnect();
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
        <div ref={boxRef} className={css.box}>
            <div ref={contentRef} className={css.content} style={{ zoom }}>
                {children}
            </div>
        </div>
    );
};

export const FitBox = ({ children, min, focus = FOCUS }) => {
    const compact = useCompact();
    const phone = usePhone();
    return compact ? <FittedBox min={min ?? (phone ? 0.72 : 0.54)} focus={focus}>{children}</FittedBox> : children;
};
