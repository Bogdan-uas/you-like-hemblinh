import { useLayoutEffect, useRef } from "react";
import { watchFit } from "./fitQueue.js";

const FIT_STYLE = { display: "inline-block", whiteSpace: "nowrap", flex: "0 0 auto" };

export const FitText = ({ children, className }) => {
    const ref = useRef(null);
    const fitKey = typeof children === "number" ? String(children) : children;

    useLayoutEffect(() => {
        const node = ref.current;
        if (!node?.parentElement) return undefined;
        return watchFit(node, { pad: true, valign: true, max: 8, observe: true });
    }, [fitKey]);

    return (
        <span ref={ref} className={className} style={FIT_STYLE}>
            {children}
        </span>
    );
};
