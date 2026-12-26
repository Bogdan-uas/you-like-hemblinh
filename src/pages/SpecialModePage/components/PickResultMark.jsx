import css from "../SpecialModePage.module.css";

export const PickResultMark = ({ won }) => (
    <span className={css.pick_result_mark} data-won={won ? "" : undefined} />
);
