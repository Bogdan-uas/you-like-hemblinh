import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";

export function TeamPill({ team }) {
    return (
        <span className={css.team_pill}>
            <span className={`${page.team_circle} ${css.team_dot}`} style={{ background: team.color }} />
            <span>Team {team.name}</span>
        </span>
    );
}
