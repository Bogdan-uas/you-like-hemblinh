import { themeOf } from "./themes.js";
import { twistOf } from "./twists.js";
import fx from "./Festive.module.css";

const lineOf = (twist, team) => {
    if (twist.text === "swapped") return "both rolls swap sides";
    if (twist.text === "flipped") return "both rolls flip upside down";
    if (twist.id === "sakura") return `${twist.text} blows over to ${team?.name ?? "the other side"}`;
    if (twist.text === "lucky") return `${team?.name ?? "A team"} gets the mini-round`;
    return `${team?.name ?? "A team"} ${twist.text}`;
};

export function FestiveTwistTag({ twist, leftTeam, rightTeam }) {
    const info = twistOf(twist?.id);
    if (!info) return null;
    const theme = themeOf(twist.id);
    const Icon = theme.icon;
    const team = twist.side === "left" ? leftTeam : twist.side === "right" ? rightTeam : null;
    return (
        <div className={fx.twist_anchor}>
            <span className={fx.twist_tag} style={{ "--fx-accent": theme.accent, "--fx-team": team?.color ?? theme.accent }}>
                <Icon className={fx.twist_icon} />
                <span className={fx.twist_name}>{info.name}</span>
                <span className={fx.twist_line}>
                    {team ? <span className={fx.twist_dot} /> : null}
                    {lineOf(twist, team)}
                </span>
            </span>
        </div>
    );
}
