import { useLayoutEffect, useRef } from "react";
import { watchFit } from "../series/hud/fitQueue.js";
import css from "./MatchHead.module.css";

const useOneLine = (text) => {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const node = ref.current;
        if (!node?.parentElement) return undefined;
        return watchFit(node, { pad: true, px: true, max: 8, observe: true });
    }, [text]);
    return ref;
};

export const MatchSurface = ({ win = null, staged = false }) => (
    <span className={css.surface} data-staged={staged || undefined} aria-hidden="true">
        <span className={css.wash} data-side="left" data-on={win === "left" || undefined} />
        <span className={css.wash} data-side="right" data-on={win === "right" || undefined} />
        <span className={css.wash} data-side="tie" data-on={win === "tie" || undefined} />
    </span>
);

export const MatchTitle = ({ caption = null, title, number = null, result = null, plate = null, heading = false }) => {
    const Tag = heading ? "h3" : "span";
    const captionRef = useOneLine(caption);
    const titleRef = useOneLine(`${title}|${number ?? ""}|${plate ? "plate" : ""}`);
    return (
    <>
        {caption ? <span ref={captionRef} className={css.caption}>{caption}</span> : null}
        <Tag ref={titleRef} className={css.title}>
            {plate}
            <span>{title}</span>
            {number ? (
                <span className={css.number} data-result={result ?? undefined}>
                    #{number}
                </span>
            ) : null}
        </Tag>
    </>
    );
};
