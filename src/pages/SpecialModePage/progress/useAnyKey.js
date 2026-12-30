import { useEffect, useLayoutEffect, useRef } from "react";

export const useAnyKey = (onKey) => {
    const latest = useRef(onKey);

    useLayoutEffect(() => {
        latest.current = onKey;
    });

    useEffect(() => {
        const swallow = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
        };
        const onKeyDown = (e) => {
            swallow(e);
            if (!e.repeat) latest.current();
        };
        window.addEventListener("keydown", onKeyDown, true);
        window.addEventListener("keyup", swallow, true);
        window.addEventListener("keypress", swallow, true);
        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            window.removeEventListener("keyup", swallow, true);
            window.removeEventListener("keypress", swallow, true);
        };
    }, []);
};
