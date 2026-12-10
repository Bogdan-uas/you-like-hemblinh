import { useEffect, useRef } from "react";
import css from "./PageScrollbar.module.css";
import { PAGE_SCROLL_LOCK_EVENT, isPageScrollLocked, pageScrollTo } from "./scrollLock.js";
import { attachFloatingScrollbar } from "./floatingScrollbar.js";

const NEAR_EDGE = 48;

export default function PageScrollbar() {
    const trackRef = useRef(null);
    const thumbRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const thumb = thumbRef.current;
        if (!track || !thumb) return undefined;
        const root = document.documentElement;

        return attachFloatingScrollbar(track, thumb, {
            size: () => ({ view: window.innerHeight, full: root.scrollHeight }),
            scrollTop: () => window.scrollY,
            scrollTo: pageScrollTo,
            isLocked: isPageScrollLocked,
            isNear: (x) => window.innerWidth - x <= NEAR_EDGE,
            subscribe: (schedule) => {
                const observer = new ResizeObserver(schedule);
                observer.observe(document.body);
                observer.observe(root);
                window.addEventListener("scroll", schedule, { passive: true });
                window.addEventListener("resize", schedule);
                window.addEventListener(PAGE_SCROLL_LOCK_EVENT, schedule);
                return () => {
                    observer.disconnect();
                    window.removeEventListener("scroll", schedule);
                    window.removeEventListener("resize", schedule);
                    window.removeEventListener(PAGE_SCROLL_LOCK_EVENT, schedule);
                };
            },
        });
    }, []);

    return (
        <div ref={trackRef} className={css.track} data-hidden="" data-state="idle" aria-hidden="true">
            <div ref={thumbRef} className={css.thumb} />
        </div>
    );
}
