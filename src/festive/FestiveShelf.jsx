import { useLayoutEffect, useRef } from "react";
import { useIsPresent } from "framer-motion";
import { addShelf } from "./shelf.js";

const OPENING_MS = 260;

export function FestiveShelf() {
    const ref = useRef(null);
    const present = useIsPresent();

    useLayoutEffect(() => {
        if (!present) return undefined;
        let remove = null;
        const timer = setTimeout(() => {
            remove = addShelf(ref.current);
        }, OPENING_MS);
        return () => {
            clearTimeout(timer);
            remove?.();
        };
    }, [present]);

    return <div ref={ref} className="festive_ground festive_shelf" aria-hidden="true" />;
}
