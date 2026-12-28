import css from "../SpecialModePage.module.css";
import { PickResultMark } from "./PickResultMark.jsx";

export const PickBadge = ({ className = css.card_pick, result }) =>
    result === undefined ? (
        <span className={className} title="Your pick">
            <span className={css.pick_hand} />
        </span>
    ) : (
        <span className={`${className} ${css.pick_result}`} title="Your pick">
            <PickResultMark won={result} />
        </span>
    );
