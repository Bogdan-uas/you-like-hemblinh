import { themeOf } from "./themes.js";
import { gamblingTwistOf } from "./gamblingTwists.js";
import fx from "./Festive.module.css";

export function GamblingTwistTag({ twist, low = false }) {
    const info = gamblingTwistOf(twist?.id);
    if (!info) return null;
    const theme = themeOf(twist.id);
    const Icon = theme.icon;
    return (
        <span className={fx.twist_top} data-low={low ? "" : undefined}>
            <span key={twist.key} className={fx.twist_tag} style={{ "--fx-accent": theme.accent, "--fx-team": twist.good ? "#1f9d55" : "#e5484d" }}>
                <Icon className={fx.twist_icon} />
                <span className={fx.twist_name}>{info.name}</span>
                <span className={fx.twist_line}>
                    <span className={fx.twist_dot} />
                    {twist.text}
                </span>
            </span>
        </span>
    );
}
