import { createPortal } from "react-dom";
import css from "../SpecialModePage.module.css";

export const NeededSpot = ({ top = 96, children }) =>
    createPortal(
        <div className={css.pickem_buttons} style={{ gap: 0, position: "fixed", top, left: "auto", right: "calc(50% - 670px)", zIndex: 19, transition: "none" }}>
            {children}
        </div>,
        document.body,
    );
