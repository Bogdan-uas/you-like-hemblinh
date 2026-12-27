import { FaCheck, FaXmark } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";

export function SettingsSwitch({ id, label, hint, checked, disabled = false, onChange }) {
    return (
        <div className={`${css.settings_option} ${disabled ? css.settings_disabled : ""}`}>
            <label className={css.settings_info_text} htmlFor={id}>{label}</label>
            {hint ? <p className={css.settings_hint}>{hint}</p> : null}
            <input
                className={css.settings_switch_input}
                type="checkbox"
                id={id}
                checked={checked}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked)}
            />
            <label
                className={css.settings_switch}
                htmlFor={id}
                role="switch"
                aria-checked={checked}
                tabIndex={disabled ? -1 : 0}
                onKeyDown={(e) => {
                    if (disabled || (e.key !== "Enter" && e.key !== " ")) return;
                    e.preventDefault();
                    onChange(!checked);
                }}
            >
                <span className={css.settings_switch_circle}>
                    <FaCheck className={css.settings_switch_on} aria-hidden="true" />
                    <FaXmark className={css.settings_switch_off} aria-hidden="true" />
                </span>
            </label>
        </div>
    );
}
