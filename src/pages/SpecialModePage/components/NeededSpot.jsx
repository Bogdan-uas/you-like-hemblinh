import { createPortal } from "react-dom";
import css from "../SpecialModePage.module.css";
import { useCompact } from "../../../components/FitBox/compact.js";

export const NeededSpot = ({ top = 96, right = "calc(50% - 670px)", children }) => {
    const compact = useCompact();
    if (compact) return <div className={css.needed_inline}>{children}</div>;
    return createPortal(
        <div className={css.pickem_buttons} style={{ gap: 0, position: "fixed", top, left: "auto", right, zIndex: 19, transition: "none" }}>
            {children}
        </div>,
        document.body,
    );
};
