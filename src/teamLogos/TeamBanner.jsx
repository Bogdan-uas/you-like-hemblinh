import css from "./TeamBanner.module.css";
import { TeamLogo } from "./TeamLogo.jsx";
import { isOwnCloth, lookOf } from "./teamLook.js";

const EMPTY_CLOTH = { background: "#eceef4", "--edge": "#e0e3ec", "--band": "#dfe2eb", "--gold": "#d0d4e0" };

export function TeamCloth({ team, empty = false }) {
    const look = lookOf(team);
    if (empty)
        return (
            <span className={css.cloth} style={EMPTY_CLOTH}>
                <span className={css.chevron} />
                <span className={css.chevron} data-gold="" />
                <TeamLogo team={team} className={css.logo} ink="#c3c8d6" />
            </span>
        );
    return (
        <span className={css.cloth} style={{ background: look?.on ?? team.color, "--edge": look && !isOwnCloth(team) ? team.color : "transparent", "--band": look && !isOwnCloth(team) ? team.color : "rgba(255, 255, 255, 0.28)" }}>
            <span className={css.chevron} />
            <span className={css.chevron} data-gold="" />
            {look ? <TeamLogo team={team} className={css.logo} /> : null}
        </span>
    );
}

export function TeamPennant({ team, className = "", empty = false }) {
    return (
        <span className={`${css.pennant} ${className}`} data-empty={empty || undefined} aria-hidden="true">
            <span className={css.shade} />
            <TeamCloth team={team} empty={empty} />
            <span className={css.rod} />
        </span>
    );
}

export function UnfurlingBanner({ team, className, live = null, at = 0, side }) {
    return (
        <span className={`${css.hung} ${className}`} data-live={live ?? undefined} data-side={side} style={{ "--at": `${at}s` }} aria-hidden="true">
            {side ? <span className={css.cords} /> : null}
            <span className={css.window}>
                <span className={css.roll_out}>
                    <span className={css.shade} />
                    <TeamCloth team={team} />
                </span>
            </span>
            <span className={css.rod} />
            {live === "unfurl" ? <span className={css.roll} style={{ background: `linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 35%, rgba(0, 0, 0, 0.45)), ${lookOf(team)?.on ?? team.color}` }} /> : null}
        </span>
    );
}
