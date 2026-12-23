import { getTournamentNumberStyle } from "../logic/winnersAndPickem.js";

export const TournamentNumber = ({ theme, className, style, children }) => {
    const text = [children].flat(Infinity).filter((part) => part != null && typeof part !== "boolean").join("");

    return (
        <span className={className} style={{ ...style, ...getTournamentNumberStyle(theme) }}>
            {text}
            {theme?.glint ? (
                <span className="anniversary_shine" aria-hidden="true">
                    <span className="anniversary_band" data-text={text} />
                </span>
            ) : null}
        </span>
    );
};
