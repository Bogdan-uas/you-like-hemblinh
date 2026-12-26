import css from "./MatchHead.module.css";

export const MatchSurface = ({ win = null, staged = false }) => (
    <span className={css.surface} data-staged={staged || undefined} aria-hidden="true">
        <span className={css.wash} data-side="left" data-on={win === "left" || undefined} />
        <span className={css.wash} data-side="right" data-on={win === "right" || undefined} />
        <span className={css.wash} data-side="tie" data-on={win === "tie" || undefined} />
    </span>
);

export const MatchTitle = ({ caption = null, title, number = null, result = null, plate = null, heading = false }) => {
    const Tag = heading ? "h3" : "span";
    return (
    <>
        {caption ? <span className={css.caption}>{caption}</span> : null}
        <Tag className={css.title}>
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
