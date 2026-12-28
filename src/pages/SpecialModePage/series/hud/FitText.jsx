import { useLayoutEffect, useRef } from "react";
import { watchFit } from "./fitQueue.js";
import { tr } from "../../../../i18n/translate.js";

const FIT_STYLE = { display: "inline-block", whiteSpace: "nowrap", flex: "0 0 auto" };

export const FitText = ({ children, className, watch }) => {
    const ref = useRef(null);
    const fitKey = watch ?? (typeof children === "number" ? String(children) : children);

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

const LEAD = /^очко до /i;

const LINE_STYLE = { display: "block" };

export const PointLabel = ({ children }) => {
    const label = tr(children);
    const cut = / point$/i.test(children) && label.length > 11 ? (LEAD.exec(label)?.[0].length ?? Math.max(label.lastIndexOf(" "), label.lastIndexOf("-")) + 1) : 0;
    const words = cut > 0 ? [label.slice(0, cut).trim(), label.slice(cut)] : [label];
    return (
        <FitText watch={label}>
            {words.length > 1 ? words.map((word) => <span key={word} style={LINE_STYLE}>{word}</span>) : label}
        </FitText>
    );
};
