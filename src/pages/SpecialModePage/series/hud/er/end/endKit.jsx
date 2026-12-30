import { FaCrown } from "react-icons/fa";
import { useCompact } from "../../../../../../components/FitBox/compact.js";
import { FitText } from "../../FitText.jsx";
import { ErCircle } from "../erKit.jsx";
import scene from "../erKit.module.css";
import css from "./endKit.module.css";

export const EndScene = ({ end, className = "", children }) => {
    const compact = useCompact();
    return (
        <div className={`${scene.scene} ${css.end} ${className}`} data-roomy={compact ? "false" : "true"} data-still={end.still ? "true" : "false"} data-side-won={end.side} data-official={end.official ? "true" : "false"} style={end.vars} role="status">
            {children}
        </div>
    );
};

export const EndTeam = ({ end, className = "" }) => (
    <span className={`${css.team} ${className}`}>
        <ErCircle team={end.team} className={css.team_circle} />
        <FaCrown className={css.team_crown} aria-hidden="true" />
    </span>
);

export const EndSets = ({ end, className = "" }) => (
    <span className={`${css.sets} ${className}`}>
        <span data-won={end.side === "left" ? "true" : "false"}>{end.sets[0]}</span>
        <i aria-hidden="true">:</i>
        <span data-won={end.side === "right" ? "true" : "false"}>{end.sets[1]}</span>
    </span>
);

export const EndLine = ({ end, className = "" }) => (
    <span className={`${css.line} ${className}`}>
        <FitText>{end.text}</FitText>
    </span>
);

export const Pieces = ({ count, className, styleOf = null }) =>
    Array.from({ length: count }, (_, i) => <span key={i} className={className} style={{ "--i": i, ...styleOf?.(i) }} aria-hidden="true" />);
