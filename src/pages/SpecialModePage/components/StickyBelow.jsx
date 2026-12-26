import { useState, useLayoutEffect, useRef } from "react";
import css from "../SpecialModePage.module.css";

export const StickyBelow = ({ anchor, style, children }) => {
    const ref = useRef(null);
    const [layout, setLayout] = useState({ top: null, reach: 0 });

    useLayoutEffect(() => {
        const element = document.querySelector(anchor);
        if (!element) return undefined;

        const measure = () => {
            const anchorTop = parseFloat(window.getComputedStyle(element).top) || 0;
            const top = Math.round(anchorTop + element.offsetHeight);
            const reach = element.offsetHeight;
            const rect = ref.current?.getBoundingClientRect();
            const sticks = !!ref.current && window.getComputedStyle(ref.current).position === "sticky";
            const stuck = sticks && !!rect && rect.top <= top + 1 && rect.bottom > top + 1;

            ref.current?.setAttribute("data-stuck", String(stuck));

            setLayout((prev) => (prev.top === top && prev.reach === reach ? prev : { top, reach }));
        };

        measure();

        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        observer?.observe(element);
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", measure, { passive: true });

        return () => {
            observer?.disconnect();
            window.removeEventListener("resize", measure);
            window.removeEventListener("scroll", measure);
        };
    }, [anchor]);

    return (
        <div
            ref={ref}
            className={css.sticky_join}
            style={{ top: layout.top ?? 0, "--join-reach": `${layout.reach}px`, "--join-top": `${(layout.top ?? 0) - layout.reach}px`, ...style }}
        >
            {children}
        </div>
    );
};
