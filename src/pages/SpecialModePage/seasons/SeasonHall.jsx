import css from "./Season.module.css";
import { FaCrown, FaListOl } from "react-icons/fa6";

export function SeasonPillar({ number, current = false, position = null, champion = null, onSummary = null, classic = false }) {
    return (
        <div className={`${css.pillar} ${current ? css.pillar_current : ""} ${classic ? css.pillar_classic : ""}`} data-hall-fade="">
            <span className={css.pillar_glow} aria-hidden="true" />
            <span className={css.pillar_kicker}>Season</span>
            <span className={css.pillar_number}>{number}</span>
            {current ? (
                <span className={css.pillar_state}>
                    {position?.live ? <span className={css.live_dot} aria-hidden="true" /> : null}
                    {position ? position.label : "In progress"}
                </span>
            ) : (
                <span className={css.pillar_state}>Finished</span>
            )}
            {champion ? (
                <span className={css.pillar_champion}>
                    <FaCrown className={css.pillar_crown} aria-hidden="true" />
                    <span className={css.pillar_dot} style={{ background: champion.gradient || champion.color }} />
                    <span className={css.pillar_name}>Team {champion.name}</span>
                    <span className={css.pillar_label}>Season Champion</span>
                </span>
            ) : null}
            {onSummary ? (
                <button type="button" className={css.pillar_button} onClick={onSummary}>
                    <FaListOl aria-hidden="true" />
                    Season summary
                </button>
            ) : null}
        </div>
    );
}
