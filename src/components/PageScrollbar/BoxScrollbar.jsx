import { useEffect, useRef } from "react";
import css from "./PageScrollbar.module.css";
import { attachFloatingScrollbar } from "./floatingScrollbar.js";

const NEAR_EDGE = 48;

export default function BoxScrollbar({ targetRef, lenisRef }) {
    const trackRef = useRef(null);
    const thumbRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const thumb = thumbRef.current;
        const box = targetRef.current;
        if (!track || !thumb || !box) return undefined;

        return attachFloatingScrollbar(track, thumb, {
            size: () => ({ view: box.clientHeight, full: box.scrollHeight }),
            scrollTop: () => box.scrollTop,
            scrollTo: (top, smooth = false) => {
                const lenis = lenisRef?.current;
                if (lenis) {
                    lenis.scrollTo(top, smooth ? { force: true } : { immediate: true, force: true });
                    return;
                }
                box.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
            },
            isLocked: () => false,
            isNear: (x, y) => {
                const rect = box.getBoundingClientRect();
                return y >= rect.top && y <= rect.bottom && x <= rect.right && rect.right - x <= NEAR_EDGE;
            },
            subscribe: (schedule) => {
                const observer = new ResizeObserver(schedule);
                observer.observe(box);
                if (box.firstElementChild) observer.observe(box.firstElementChild);
                box.addEventListener("scroll", schedule, { passive: true });
                window.addEventListener("resize", schedule);
                return () => {
                    observer.disconnect();
                    box.removeEventListener("scroll", schedule);
                    window.removeEventListener("resize", schedule);
                };
            },
        });
    }, [targetRef, lenisRef]);

    return (
        <div ref={trackRef} className={`${css.track} ${css.box_track}`} data-hidden="" data-state="idle" aria-hidden="true">
            <div ref={thumbRef} className={css.thumb} />
        </div>
    );
}
