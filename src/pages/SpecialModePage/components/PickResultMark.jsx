import { FaCheck, FaCircle, FaXmark } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";

export const PickResultMark = ({ won }) => (
    <span className={css.pick_result_mark}>
        <FaCircle size={24} color={won ? "#37b737" : "#be3939"} />
        {won ? <FaCheck size={14} color="#ffffff" /> : <FaXmark size={14} color="#ffffff" />}
    </span>
);
