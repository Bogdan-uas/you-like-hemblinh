import { FaHandPointer } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";

export const PickBadge = ({ className = css.card_pick }) => (
    <span className={className} title="Your pick">
        <FaHandPointer size={12} />
    </span>
);
