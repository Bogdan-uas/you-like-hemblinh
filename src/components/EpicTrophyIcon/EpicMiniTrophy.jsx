import { useId } from "react";
import { MINI_LOOKS } from "./miniLooks.js";

const EpicMiniTrophy = ({ variant, size = 24 }) => {
    const { Mini, view, white } = MINI_LOOKS[variant] ?? MINI_LOOKS.eloclash;
    const id = `mini-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const ratio = view.w / view.h;
    return (
        <svg
            viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
            style={{ display: "block", width: typeof size === "number" ? size * ratio : `calc(${size} * ${ratio})`, height: size, flexShrink: 0, overflow: "visible", transition: "none", filter: white ? "drop-shadow(0 0 1px rgba(0, 0, 0, 0.4))" : undefined }}
            aria-hidden="true"
        >
            <Mini id={id} />
        </svg>
    );
};

export default EpicMiniTrophy;
