import css from "../SpecialModePage.module.css";

export const NavMarker = ({ top, height, className = "" }) => (
    <div
        key={height > 0 ? "placed" : "waiting"}
        className={`${css.resultsNavigationIndicator} ${className}`}
        style={{ height, transform: `translateY(${top}px)` }}
        aria-hidden="true"
    />
);
