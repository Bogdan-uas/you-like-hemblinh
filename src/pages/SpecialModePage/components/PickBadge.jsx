import css from "../SpecialModePage.module.css";

export const PickBadge = ({ className = css.card_pick }) => (
    <span className={className} title="Your pick">
        <span className={css.pick_hand} />
    </span>
);
