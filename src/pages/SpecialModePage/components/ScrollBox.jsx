import { useImperativeHandle } from "react";
import css from "../SpecialModePage.module.css";
import BoxScrollbar from "../../../components/PageScrollbar/BoxScrollbar.jsx";
import { useScreenLenis } from "../progress/progressUi.js";

export function ScrollBox({ ref, smooth, className = "", scrollerClassName = "", contentClassName = "", children }) {
    const { wrapperRef, contentRef, lenisRef } = useScreenLenis(smooth);

    useImperativeHandle(ref, () => ({
        get scroller() {
            return wrapperRef.current;
        },
        scrollTo: (top, options) => {
            const lenis = lenisRef.current;
            if (lenis) lenis.scrollTo(top, { force: true, ...options });
            else wrapperRef.current?.scrollTo({ top, behavior: "smooth" });
        },
        onScroll: (listener) => {
            const box = wrapperRef.current;
            box?.addEventListener("scroll", listener, { passive: true });
            return () => box?.removeEventListener("scroll", listener);
        },
    }), [wrapperRef, lenisRef]);

    return (
        <div className={`${css.scroll_box} ${className}`}>
            <div ref={wrapperRef} className={`${css.scroll_box_scroller} ${css.hidden_scrollbar} ${scrollerClassName}`}>
                <div ref={contentRef} className={contentClassName}>
                    {children}
                </div>
            </div>
            <BoxScrollbar targetRef={wrapperRef} lenisRef={lenisRef} />
        </div>
    );
}
