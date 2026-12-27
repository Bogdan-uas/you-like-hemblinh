import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { runLenisLoop } from "../../pages/SpecialModePage/logic/lenisLoop.js";
import { isNativeScrollArea } from "../../pages/SpecialModePage/logic/dom.js";
import { useSpecialModeSettings } from "../../pages/SpecialModePage/logic/settings.js";
import { PAGE_SCROLL_LOCK_EVENT, isPageScrollLocked, registerPageScroller } from "./scrollLock.js";

const hasOwnScroll = (path) => path.startsWith("/special-mode");

export default function SmoothPage() {
    const { pathname } = useLocation();
    const { smoothScroll } = useSpecialModeSettings();
    const lenisRef = useRef(null);
    const smoothRef = useRef(smoothScroll);
    const isOn = !hasOwnScroll(pathname);

    useEffect(() => {
        smoothRef.current = smoothScroll;
        if (lenisRef.current) lenisRef.current.options.smoothWheel = smoothScroll;
    }, [smoothScroll]);

    useEffect(() => {
        if (!isOn) return undefined;
        const lenis = new Lenis({ duration: 1.8, smoothWheel: smoothRef.current, prevent: isNativeScrollArea, naiveDimensions: true });
        lenisRef.current = lenis;
        const endLoop = runLenisLoop(lenis);
        const onLock = () => (isPageScrollLocked() ? lenis.stop() : lenis.start());
        window.addEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
        const unregister = registerPageScroller(lenis);
        onLock();
        return () => {
            window.removeEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
            unregister();
            endLoop();
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [isOn]);

    return null;
}
