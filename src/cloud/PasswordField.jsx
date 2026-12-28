import { useEffect, useId, useState } from "react";
import { FaCheck, FaEye, FaEyeSlash, FaXmark } from "react-icons/fa6";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import { trAs } from "../i18n/translate.js";
import { usePasswordCheck } from "./usePasswordCheck.js";

const LEVELS = ["Very weak", "Weak", "Okay", "Strong", "Very strong"];

const REASONS = {
    username: "It contains your username. That's the first thing someone would try.",
    site: "Words from this website are easy to guess.",
    common: "This is one of the most used passwords, or very close to one.",
    swapped: "Swapping letters, like a and @, or writing words backwards hardly helps.",
    word: "Common words are easy to guess on their own. Add two or three more.",
    keyboard: "Keys next to each other are easy to guess.",
    repeated: "Repeating something hardly makes it stronger.",
    sequence: "Sequences like abcd or 1234 are easy to guess.",
    date: "Dates and years are easy to guess.",
};

const START = "A few words that don't belong together work best, like a tiny story only you know.";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const YEAR = 365 * DAY;

const crackTime = (seconds) => {
    const of = (unit) => Math.floor(seconds / unit);
    if (seconds < MINUTE) return "less than a minute";
    if (seconds < 2 * HOUR) return `${of(MINUTE)} min`;
    if (seconds < 2 * DAY) return `${of(HOUR)} hours`;
    if (seconds < 60 * DAY) return `${of(DAY)} days`;
    if (seconds < 2 * YEAR) return `${of(30 * DAY)} months`;
    return seconds < 200 * YEAR ? `${of(YEAR)} years` : "centuries";
};

const adviceOf = ({ level, reason, length }, least) => {
    if (reason === "short") return `At least ${least} characters, so ${least - length} more to go.`;
    if (reason) return REASONS[reason];
    if (level < 2) return "Make it longer, or add another word.";
    if (level === 2) return "That's enough. One more word would make it strong.";
    return "Nobody guesses this one quickly. Keep it somewhere safe.";
};

export function StrengthMeter({ strength }) {
    return (
        <div className={css.meter} data-level={strength ? strength.level : undefined} role="status">
            <span className={css.meter_bars} aria-hidden="true">
                {LEVELS.map((label, i) => (
                    <span key={label} className={css.meter_bar} data-on={(strength && strength.level >= i) || undefined} />
                ))}
            </span>
            <span className={css.meter_head}>
                <span className={css.meter_level} data-on={!!strength || undefined}>
                    {strength?.isEnough ? <FaCheck aria-hidden="true" /> : null}
                    {strength ? trAs(LEVELS[strength.level], "password") : "Not checked yet"}
                </span>
                {strength ? <span className={css.meter_time}>Time to crack it: {crackTime(strength.seconds)}</span> : null}
            </span>
            <span className={css.meter_advice}>{strength ? adviceOf(strength, strength.least) : START}</span>
        </div>
    );
}

export function PasswordField({ label = "Password", value, onChange, onFocus, onBlur, isNew = false, autoFocus = false }) {
    const id = useId();
    const [shown, setShown] = useState(false);
    return (
        <div className={css.field}>
            <label className={page.settings_info_text} htmlFor={id}>{label}</label>
            <span className={css.input_row}>
                <input
                    id={id}
                    className={css.input}
                    type={shown ? "text" : "password"}
                    value={value}
                    maxLength={200}
                    autoComplete={isNew ? "new-password" : "current-password"}
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus={autoFocus}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    onChange={(event) => onChange(event.target.value)}
                />
                <button type="button" className={css.eye} aria-label={shown ? "Hide the password" : "Show the password"} aria-pressed={shown} onClick={() => setShown(!shown)}>
                    {shown ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>
            </span>
        </div>
    );
}

const CHECK_NOTES = {
    empty: "It's checked as soon as you've typed it.",
    asking: "Checking...",
    right: "That's your current password.",
    wrong: "That's not your current password.",
    unknown: "It can't be checked right now, only when you save.",
};

export function CurrentPasswordField({ value, onChange, onChecked }) {
    const [isLeft, setIsLeft] = useState(false);
    const state = usePasswordCheck(value, isLeft);
    const isFine = state === "right" || state === "unknown";

    useEffect(() => {
        onChecked(isFine);
    }, [isFine, onChecked]);

    return (
        <div className={css.field}>
            <PasswordField label="Current password" value={value} onChange={onChange} onFocus={() => setIsLeft(false)} onBlur={() => setIsLeft(true)} autoFocus />
            <span className={css.repeat_note} data-on={state === "right" || undefined} data-wrong={state === "wrong" || undefined} role="status">
                {state === "right" ? <FaCheck aria-hidden="true" /> : state === "wrong" ? <FaXmark aria-hidden="true" /> : null}
                {CHECK_NOTES[state]}
            </span>
        </div>
    );
}

export function RepeatField({ value, wanted, onChange }) {
    const isSame = !!value && value === wanted;
    return (
        <div className={css.field}>
            <PasswordField label="New password again" value={value} onChange={onChange} isNew />
            <span className={css.repeat_note} data-on={isSame || undefined} role="status">
                {isSame ? <FaCheck aria-hidden="true" /> : null}
                {!value ? "Type it a second time, so there's no typo in it." : isSame ? "Both passwords match." : "The two passwords don't match yet."}
            </span>
        </div>
    );
}

export function UsernameField({ value, onChange, isNew = false }) {
    const id = useId();
    return (
        <div className={css.field}>
            <label className={page.settings_info_text} htmlFor={id}>Username</label>
            <input
                id={id}
                className={css.input}
                type="text"
                value={value}
                maxLength={isNew ? 20 : 40}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                onChange={(event) => onChange(event.target.value)}
            />
            {isNew ? <span className={css.field_note}>3 to 20 English letters and numbers. It&apos;s only for logging in, other players never see it.</span> : null}
        </div>
    );
}
