import { useContext, useId } from "react";
import { FaHandPointer } from "react-icons/fa6";
import { PickSideContext } from "../logic/pickSide.js";
import { HUD_PICK_SHAPES } from "./HudPickShapes.jsx";
import css from "./HudPick.module.css";

export const HudPick = ({ side, hud }) => {
    const [pickSide, look = "classic", place = "live"] = (useContext(PickSideContext) ?? "").split(":");
    const id = `hp${useId().replace(/\W/g, "")}`;
    if (pickSide !== side) return null;
    const shape = HUD_PICK_SHAPES[look] ?? HUD_PICK_SHAPES.classic;
    return (
        <span className={`${css.pick} ${css[`at_${hud}`] ?? ""}`} title="Your pick" data-side={side} data-look={look} data-place={place}>
            <svg className={css.shape} viewBox="0 0 32 32" aria-hidden="true">
                {shape(id)}
            </svg>
            <FaHandPointer className={css.hand} aria-hidden="true" />
        </span>
    );
};

export const HudPickSpot = ({ side, hud, children }) => (
    <span className={css.spot}>
        {children}
        <HudPick side={side} hud={hud} />
    </span>
);
