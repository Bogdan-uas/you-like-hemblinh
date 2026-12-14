import { useLayoutEffect, useRef } from "react";

const FIT_STYLE = { display: "inline-block", whiteSpace: "nowrap", flex: "0 0 auto" };

export const FitText = ({ children, className }) => {
    const ref = useRef(null);
    const fitKey = typeof children === "number" ? String(children) : children;

    useLayoutEffect(() => {
        const node = ref.current;
        const parent = node?.parentElement;
        if (!node || !parent) return undefined;
        let frame = null;
        const fit = () => {
            node.style.fontSize = "";
            node.style.verticalAlign = "";
            const box = getComputedStyle(parent);
            const room = parent.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
            if (!(room > 0)) return;
            let scale = 100;
            for (let i = 0; i < 8 && node.scrollWidth > room; i++) {
                scale = Math.floor(scale * (room / node.scrollWidth) * 10) / 10;
                node.style.fontSize = `${scale}%`;
                node.style.verticalAlign = "middle";
            }
        };
        const schedule = () => {
            if (frame != null) cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                frame = null;
                fit();
            });
        };
        fit();
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
        observer?.observe(parent);
        let alive = true;
        document.fonts?.ready?.then(() => alive && fit());
        document.fonts?.addEventListener?.("loadingdone", schedule);
        return () => {
            alive = false;
            if (frame != null) cancelAnimationFrame(frame);
            observer?.disconnect();
            document.fonts?.removeEventListener?.("loadingdone", schedule);
        };
    }, [fitKey]);

    return (
        <span ref={ref} className={className} style={FIT_STYLE}>
            {children}
        </span>
    );
};
