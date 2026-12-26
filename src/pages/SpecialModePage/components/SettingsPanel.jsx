import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FaCheck, FaXmark, FaKeyboard, FaBroom, FaLock, FaLockOpen, FaUser } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";
import toast from "../logic/renderSafeToast.js";
import { SECRET_KEY_CODE_HASH } from "../logic/storageKeys.js";
import {
    resetSettingsKeepingSecret,
    GAMBLE_KEY_PRESETS,
    MAP_KEY_BINDS,
    MAP_KEY_PRESETS,
    IGNORED_KEY_CODES,
    formatKeyCode,
    isDefaultSettings,
    isSecretUnlocked,
    SIMULATE_MODES,
    DAILY_BADGE_PLACES,
    SIMULATE_SPEEDS,
    SIMULATE_INSTANT_MODES,
    SIMULATE_YES_NO,
} from "../logic/settings.js";
import { checkResetCode, checkSecretCode, isResetCodeConfigured, isSecretCodeConfigured } from "../logic/codeHash.js";
import { ResetEverything } from "../progress/ResetEverything.jsx";
import { ScrollBox } from "./ScrollBox.jsx";
import { clearPile } from "../../../festive/pileTouch.js";
import { AccountTab } from "../../../cloud/AccountTab.jsx";
import { useAccount } from "../../../cloud/account.js";

const CUSTOM_KEY = "custom";
const SECRET_REVEAL_CLICKS = 5;
const SECRET_REVEAL_WINDOW_MS = 2000;

const SETTINGS_TABS = [
    { id: "account", label: "Account" },
    { id: "general", label: "General" },
    { id: "special", label: "Special Mode" },
    { id: "gambling", label: "Gambling" },
];

const TAB_NAMES = { general: "General", special: "Special Mode", gambling: "Gambling Page" };

const TAB_HINTS = {
    account: "Keep your progress safe and take it to another device.",
    general: "These count for the whole website.",
    special: "Make the Special Mode play the way you like it.",
    gambling: "Make the Gambling Page play the way you like it.",
};

function SettingsSwitch({ id, label, hint, checked, disabled = false, onChange }) {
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

function SettingsChoice({ label, hint, value, options, disabled = false, onChange }) {
    return (
        <div className={`${css.settings_option} ${disabled ? css.settings_disabled : ""}`}>
            <p className={css.settings_info_text}>{label}</p>
            {hint ? <p className={css.settings_hint}>{hint}</p> : null}
            <div className={css.settings_choice} role="radiogroup" aria-label={label}>
                {options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={value === option.value}
                        className={`${css.settings_choice_option} ${value === option.value ? css.settings_choice_option_active : ""}`}
                        disabled={disabled}
                        data-no-press
                        onClick={() => onChange(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

const MAP_KEY_HINTS = {
    mapUpKey: "Moves the World Map up while you hold it.",
    mapLeftKey: "Moves the World Map to the left while you hold it.",
    mapDownKey: "Moves the World Map down while you hold it.",
    mapRightKey: "Moves the World Map to the right while you hold it.",
    mapZoomInKey: "Zooms into the World Map while you hold it.",
    mapZoomOutKey: "Zooms out of the World Map while you hold it.",
    mapResetKey: "Flies back out to the whole world.",
};

function KeySelect({ label, hint, value, onChange: setKey, capturing, setCapturing, takenKeys = [], showTaken = false, presets = GAMBLE_KEY_PRESETS }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const taken = takenKeys.filter((entry) => entry.code);
    const extraKeys = [value, ...(showTaken ? taken.map((entry) => entry.code) : [])].filter((key, i, list) =>
        key && !presets.includes(key) && list.indexOf(key) === i);
    const options = [null, ...presets, ...extraKeys, CUSTOM_KEY];
    const takenBy = (option) => (option && option !== CUSTOM_KEY ? taken.find((entry) => entry.code === option) : null);

    const onChange = (code) => {
        const owner = takenBy(code);
        if (owner) {
            toast.error(showTaken
                ? `${formatKeyCode(code)} is already your ${owner.label}!`
                : `${formatKeyCode(code)} is already taken!`);
            return;
        }
        setKey(code);
    };

    useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = (e) => {
            if (!containerRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    useEffect(() => {
        if (!capturing) return undefined;
        const onKeyDown = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.code === "Escape") {
                setCapturing(false);
                return;
            }
            if (IGNORED_KEY_CODES.includes(e.code)) return;
            onChange(e.code);
            setCapturing(false);
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => window.removeEventListener("keydown", onKeyDown, true);
    });

    const pick = (option) => {
        setOpen(false);
        if (option === CUSTOM_KEY) {
            setCapturing(true);
            return;
        }
        onChange(option);
    };

    return (
        <div className={css.settings_option}>
            <p className={css.settings_info_text}>{label}</p>
            <p className={css.settings_hint}>{hint}</p>
            <div ref={containerRef} className={css.settings_select}>
                <button
                    type="button"
                    className={`${css.settings_select_button} ${capturing ? css.settings_select_capturing : ""}`}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    data-no-press
                    onClick={() => {
                        if (capturing) {
                            setCapturing(false);
                            return;
                        }
                        setOpen((prev) => !prev);
                    }}
                >
                    <FaKeyboard className={css.settings_select_icon} aria-hidden="true" />
                    {capturing ? (
                        <span className={css.settings_select_waiting}>Press any key...</span>
                    ) : value ? (
                        <kbd className={css.settings_key}>{formatKeyCode(value)}</kbd>
                    ) : (
                        <span>Off</span>
                    )}
                    <span className={`${css.settings_arrow} ${open ? css.settings_arrow_open : ""}`} aria-hidden="true" />
                </button>
                <ul
                    className={`${css.settings_dropdown} ${open ? css.settings_dropdown_open : ""}`}
                    role="listbox"
                    data-lenis-prevent
                >
                    {options.map((option) => {
                        const selected = option === value;
                        const owner = showTaken ? takenBy(option) : null;
                        const locked = !!owner;
                        return (
                            <li
                                key={option ?? "off"}
                                role="option"
                                aria-selected={selected}
                                aria-disabled={locked || undefined}
                                aria-label={option === CUSTOM_KEY ? "Custom key" : formatKeyCode(option)}
                                title={locked ? `Already your ${owner.label}` : undefined}
                                tabIndex={open && !locked ? 0 : -1}
                                className={`${css.settings_dropdown_option} ${selected ? css.settings_dropdown_selected : ""} ${locked ? css.settings_dropdown_locked : ""}`}
                                onClick={() => !locked && pick(option)}
                                onKeyDown={(e) => {
                                    if (locked || (e.key !== "Enter" && e.key !== " ")) return;
                                    e.preventDefault();
                                    pick(option);
                                }}
                            >
                                {option === CUSTOM_KEY ? (
                                    "Custom key..."
                                ) : option ? (
                                    <kbd className={css.settings_key}>{formatKeyCode(option)}</kbd>
                                ) : (
                                    "Off"
                                )}
                                {locked ? (
                                    <span className={css.settings_dropdown_taken}>
                                        <FaLock aria-hidden="true" />
                                        {owner.label}
                                    </span>
                                ) : null}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

const UNLOCK_STEPS = {
    reset: {
        label: "Step 1 of 2: the reset code",
        hint: "Enter the reset code first.",
        placeholder: "Reset code",
    },
    secret: {
        label: "Step 2 of 2: the Secret code",
        hint: "The reset code is correct. Now enter the Secret code.",
        placeholder: "Secret code",
    },
};

function SecretUnlock({ onUnlock }) {
    const [step, setStep] = useState("reset");
    const [code, setCode] = useState("");
    const [checking, setChecking] = useState(false);
    const [wrongTries, setWrongTries] = useState(0);
    const [isWrong, setIsWrong] = useState(false);
    const inputRef = useRef(null);
    const { label, hint, placeholder } = UNLOCK_STEPS[step];

    useEffect(() => {
        inputRef.current?.focus();
    }, [step]);

    const fail = (backToStart) => {
        setWrongTries((tries) => tries + 1);
        setIsWrong(true);
        if (backToStart) setStep("reset");
        toast.error(backToStart ? "Wrong code! Start again from the reset code." : "Wrong code!");
    };

    const submit = async (e) => {
        e.preventDefault();
        if (checking || !code.trim()) return;
        if (!isResetCodeConfigured() || !isSecretCodeConfigured()) {
            toast.error("The Secret is not set up on this website.");
            return;
        }
        setChecking(true);
        const correct = step === "reset" ? await checkResetCode(code) : await checkSecretCode(code);
        setChecking(false);
        setCode("");
        if (!correct) {
            fail(step === "secret");
            return;
        }
        if (step === "reset") {
            setIsWrong(false);
            setStep("secret");
            return;
        }
        onUnlock();
        toast.always("The Secret has been unlocked", { icon: "🔓", duration: 2500 });
    };

    return (
        <form className={css.settings_option} onSubmit={submit}>
            <label className={css.settings_info_text} htmlFor="settings-secret-code">{label}</label>
            <p className={css.settings_hint}>{hint}</p>
            <div key={wrongTries} className={`${css.settings_code_row} ${isWrong ? css.settings_code_wrong : ""}`}>
                <span className={css.settings_code_field}>
                    <FaLock className={css.settings_select_icon} aria-hidden="true" />
                    <input
                        ref={inputRef}
                        id="settings-secret-code"
                        className={css.settings_code_input}
                        type="password"
                        value={code}
                        placeholder={placeholder}
                        autoComplete="off"
                        spellCheck={false}
                        onChange={(e) => {
                            setCode(e.target.value);
                            setIsWrong(false);
                        }}
                    />
                </span>
                <button
                    type="submit"
                    className={`${css.gamble_button} ${checking || !code.trim() ? css.locked : ""}`}
                    disabled={checking || !code.trim()}
                >
                    {step === "reset" ? "Next" : "Unlock"}
                </button>
            </div>
        </form>
    );
}

export function SettingsPanel({ tab, setTab, settings, onChange, open, setOpen }) {
    const special = tab === "special";
    const { name } = useAccount();
    const [capturing, setCapturing] = useState(null);
    const [secretRevealed, setSecretRevealed] = useState(false);
    const [secretVerified, setSecretVerified] = useState(false);
    const titleClicksRef = useRef([]);
    const secretRef = useRef(null);
    const secretUnlocked = isSecretUnlocked(settings);
    const showSecretKeys = secretVerified && secretUnlocked;

    const hideSecret = () => {
        setSecretRevealed(false);
        setSecretVerified(false);
        titleClicksRef.current = [];
    };

    useEffect(() => {
        if (!open || capturing) return undefined;
        const onKeyDown = (e) => {
            if (e.key !== "Escape" || document.querySelector("[data-settings-dialog]")) return;
            e.preventDefault();
            setSecretRevealed(false);
            setSecretVerified(false);
            titleClicksRef.current = [];
            setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => window.removeEventListener("keydown", onKeyDown, true);
    }, [open, capturing, setOpen]);

    const close = () => {
        setCapturing(null);
        hideSecret();
        setOpen(false);
    };

    const changeTab = (next) => {
        setCapturing(null);
        hideSecret();
        setTab(next);
    };

    const handleTitleClick = () => {
        if (!special) return;
        const now = Date.now();
        const recent = [...titleClicksRef.current.filter((at) => now - at < SECRET_REVEAL_WINDOW_MS), now];
        titleClicksRef.current = recent;
        if (recent.length < SECRET_REVEAL_CLICKS) return;
        if (secretRevealed) {
            setCapturing(null);
            hideSecret();
            return;
        }
        titleClicksRef.current = [];
        setSecretRevealed(true);
    };

    const handleSecretVerified = () => {
        if (!secretUnlocked) onChange({ ...settings, secretUnlock: SECRET_KEY_CODE_HASH });
        setSecretVerified(true);
    };

    const lockSecret = () => {
        setCapturing(null);
        setSecretVerified(false);
        onChange({ ...settings, secretPanelKey: null, secretLeftKey: null, secretRightKey: null, secretUnlock: null });
    };

    const update = (key) => (next) => onChange({ ...settings, [key]: next });
    const hasKey = !!settings.gambleKey;
    const hasPageKey = !!settings.gpGambleKey;

    const resetSettings = () => {
        if (isDefaultSettings(settings, tab)) {
            toast.error("These settings are already at their defaults!");
            return;
        }
        const previous = settings;
        onChange(resetSettingsKeepingSecret(settings, tab));
        toast.always((t) => (
            <span className={css.settings_undo_toast}>
                The {TAB_NAMES[tab]} settings have been reset.
                <button
                    type="button"
                    className={css.settings_undo_button}
                    onClick={() => {
                        onChange(previous);
                        toast.dismiss(t.id);
                    }}
                >
                    Undo
                </button>
            </span>
        ), { duration: 5000 });
    };

    return (
        <>
            <AnimatePresence>
                {open && (
                    <motion.div
                        key="settings-overlay"
                        className={css.settings_overlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        style={{ transition: "none" }}
                        onClick={close}
                    >
                        <motion.div
                            className={css.settings_modal}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Account and settings"
                            data-lenis-prevent
                            initial={{ opacity: 0, y: 40, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 24, scale: 0.97 }}
                            transition={{ type: "spring", stiffness: 260, damping: 24 }}
                            style={{ transition: "none" }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={css.settings_head}>
                                <div className={css.settings_container}>
                                    <h2 className={css.settings_title} onClick={handleTitleClick}>Account & Settings</h2>
                                    <button type="button" className={css.gamble_button} onClick={close}>
                                        Go back
                                    </button>
                                </div>
                                <div className={`${css.settings_choice} ${css.settings_tabs}`} role="tablist" aria-label="Account and settings">
                                    {SETTINGS_TABS.map(({ id, label }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            role="tab"
                                            id={`settings-tab-${id}`}
                                            aria-selected={tab === id}
                                            aria-controls="settings-tab-panel"
                                            className={`${css.settings_choice_option} ${tab === id ? css.settings_choice_option_active : ""}`}
                                            data-no-press
                                            onClick={() => changeTab(id)}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <ScrollBox key={tab} smooth={settings.smoothScroll} className={css.settings_scroll} contentClassName={css.settings_content}>
                            <div id="settings-tab-panel" className={css.settings_panel} role="tabpanel" aria-labelledby={`settings-tab-${tab}`}>
                            <p className={css.settings_description}>{TAB_HINTS[tab]}</p>

                            {tab === "account" ? <AccountTab /> : null}

                            {tab === "general" ? (
                            <>
                            <h3 className={css.settings_section_title}>Windows</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-close-with-escape"
                                    label="Close windows with Esc"
                                    hint="Closes the match window, the Detailed Match Breakdown, the Level window and the Restart / Terminate pop-ups."
                                    checked={settings.closeWithEscape}
                                    onChange={update("closeWithEscape")}
                                />
                                <SettingsSwitch
                                    id="settings-smooth-scroll"
                                    label="Smooth scrolling"
                                    hint="Turn it off for instant, native mouse wheel scrolling."
                                    checked={settings.smoothScroll}
                                    onChange={update("smoothScroll")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Level & XP</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-xp-all-at-once"
                                    label="All XP sources at once"
                                    hint="Whenever you earn XP, every XP source flies into the bar at the same time instead of one after another."
                                    checked={settings.xpAllAtOnce}
                                    onChange={update("xpAllAtOnce")}
                                />
                                <SettingsChoice
                                    label="Daily streak badge"
                                    hint="Where the daily streak badge of the Level button sits. Below hangs it under the button, so the Level ring and its progress stay fully visible."
                                    value={settings.dailyBadgePlace}
                                    options={DAILY_BADGE_PLACES}
                                    onChange={update("dailyBadgePlace")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Holidays & Seasons</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-festive-look"
                                    label="Seasonal and holiday look"
                                    hint="Styles the whole website for the current season, or for a holiday while it runs: colors, decorations and falling snow, leaves or confetti."
                                    checked={settings.festiveLook}
                                    onChange={update("festiveLook")}
                                />
                                <SettingsSwitch
                                    id="settings-festive-events"
                                    label="Holiday events"
                                    hint="During a holiday, series and bets get a themed twist now and then, and its event has its own quests, XP and album stamp. Turned off, everything plays as usual on both pages."
                                    checked={settings.festiveEvents}
                                    onChange={update("festiveEvents")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-festive-keep-piles"
                                    label="Keep the piles"
                                    hint="The piles at the bottom of the screen and everyone you built from them are still there after a reload or a new visit. Turned off, every visit starts clean."
                                    checked={settings.festiveKeepPiles}
                                    disabled={!settings.festiveLook}
                                    onChange={update("festiveKeepPiles")}
                                />
                                <div className={css.settings_option}>
                                    <p className={css.settings_info_text}>Clean up the piles</p>
                                    <p className={css.settings_hint}>Sweeps the whole pile off the screen, together with everyone you built. New ones pile up over time.</p>
                                    <button type="button" className={`${css.cancel_button} ${css.settings_lock_button}`} onClick={clearPile}>
                                        <FaBroom aria-hidden="true" />
                                        Sweep it all away
                                    </button>
                                </div>
                            </div>

                            <div className={css.settings_divider} />
                            <button type="button" className={css.confirm_button} onClick={resetSettings}>
                                Reset the {TAB_NAMES[tab]} settings
                            </button>
                            </>
                            ) : null}

                            {tab === "special" ? (
                            <>
                            <h3 className={css.settings_section_title}>Gambling</h3>
                            <div className={css.settings_row}>
                                <KeySelect
                                    label="Gambling Key"
                                    hint="Press this key to click the Gamble button during a series."
                                    value={settings.gambleKey}
                                    onChange={update("gambleKey")}
                                    capturing={capturing === "gamble"}
                                    setCapturing={(on) => setCapturing(on ? "gamble" : null)}
                                    takenKeys={[{ code: settings.simulateKey, label: "Simulate Key" }, ...(secretUnlocked ? [{ code: settings.secretPanelKey }, { code: settings.secretLeftKey }, { code: settings.secretRightKey }] : [])]}
                                />
                                <SettingsSwitch
                                    id="settings-gamble-key-proceeds"
                                    label="The key also presses Proceed and Continue"
                                    hint="Moves you through intros, results and Winners' Screens with the same key."
                                    checked={settings.gambleKeyProceeds}
                                    disabled={!hasKey}
                                    onChange={update("gambleKeyProceeds")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-hold-to-gamble"
                                    label="Hold to keep gambling"
                                    hint="Holding the Gambling Key keeps gambling whenever the button is ready."
                                    checked={settings.holdToGamble}
                                    disabled={!hasKey}
                                    onChange={update("holdToGamble")}
                                />
                                <SettingsSwitch
                                    id="settings-show-gamble-key"
                                    label="Show the key on the Gamble button"
                                    hint="Adds a small key badge next to the Gamble text."
                                    checked={settings.showGambleKey}
                                    disabled={!hasKey}
                                    onChange={update("showGambleKey")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Simulate</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-simulate-enabled"
                                    label="Show the Simulate button"
                                    hint="The Simulate tab below the match window and the Gamble button. Turn it off to hide it completely."
                                    checked={settings.simulateEnabled}
                                    onChange={update("simulateEnabled")}
                                />
                                <SettingsChoice
                                    label="Instant simulate"
                                    hint="Skips the playback and decides the set or the whole series at once, no matter the Bo format."
                                    value={settings.simulateInstant}
                                    options={SIMULATE_INSTANT_MODES}
                                    disabled={!settings.simulateEnabled}
                                    onChange={update("simulateInstant")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsChoice
                                    label="Keep it open in the match window"
                                    hint="Opens the Simulate tab right away every time you open a match."
                                    value={settings.simulateKeepOpen}
                                    options={SIMULATE_YES_NO}
                                    disabled={!settings.simulateEnabled}
                                    onChange={update("simulateKeepOpen")}
                                />
                                <SettingsChoice
                                    label="Show the Quick simulate button"
                                    hint="A button in the bottom-left corner of every tournament, which plays the current stage, the current event or the whole tournament by itself, with a random pick for every match."
                                    value={settings.quickSimEnabled}
                                    options={SIMULATE_YES_NO}
                                    onChange={update("quickSimEnabled")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsChoice
                                    label="Show it on the series screen"
                                    hint="The Simulate tab below the Gamble button. A running simulation still shows its Stop button."
                                    value={settings.simulateInSeries}
                                    options={SIMULATE_YES_NO}
                                    disabled={!settings.simulateEnabled}
                                    onChange={update("simulateInSeries")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsChoice
                                    label="What it simulates"
                                    hint="One set and then you decide again, or every set until the series is over."
                                    value={settings.simulateMode}
                                    options={SIMULATE_MODES}
                                    disabled={!settings.simulateEnabled || settings.simulateInstant !== "off"}
                                    onChange={update("simulateMode")}
                                />
                                <SettingsChoice
                                    label="Speed"
                                    hint="How fast the simulated rounds are played."
                                    value={settings.simulateSpeed}
                                    options={SIMULATE_SPEEDS.map((speed) => ({ value: speed, label: `${speed}x` }))}
                                    disabled={!settings.simulateEnabled || settings.simulateInstant !== "off"}
                                    onChange={update("simulateSpeed")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <KeySelect
                                    label="Simulate Key"
                                    hint="Presses Simulate (or Stop) while the Simulate tab is shown and opened."
                                    value={settings.simulateKey}
                                    onChange={update("simulateKey")}
                                    capturing={capturing === "simulate"}
                                    setCapturing={(on) => setCapturing(on ? "simulate" : null)}
                                    takenKeys={[{ code: settings.gambleKey, label: "Gambling Key" }, ...(secretUnlocked ? [{ code: settings.secretPanelKey }, { code: settings.secretLeftKey }, { code: settings.secretRightKey }] : [])]}
                                    showTaken={false}
                                />
                                <SettingsSwitch
                                    id="settings-simulate-slow-down"
                                    label="Slow down on important moments"
                                    hint="Plays the rounds slower when a team is one round away from taking the set."
                                    checked={settings.simulateSlowDown}
                                    disabled={!settings.simulateEnabled || settings.simulateInstant !== "off"}
                                    onChange={update("simulateSlowDown")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Pace</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-fast-extended-rounds"
                                    label="Faster Extended Rounds"
                                    hint="Halves the pauses between the Extended Rounds comparisons."
                                    checked={settings.fastExtendedRounds}
                                    onChange={update("fastExtendedRounds")}
                                />
                                <SettingsSwitch
                                    id="settings-commentary-toasts"
                                    label="Commentary notifications"
                                    hint="The play-by-play toasts, like &quot;Second Half begins&quot;. Warnings always show."
                                    checked={settings.commentaryToasts}
                                    onChange={update("commentaryToasts")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Broadcast HUD</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-broadcast-intro"
                                    label="Series opening"
                                    hint="Plays a series intro, which shows the teams playing, when a series starts, e.g. in an Official, PEM or Global Pro League. When it&apos;s off, the scoreboard gets a quick entrance instead."
                                    checked={settings.broadcastIntro}
                                    onChange={update("broadcastIntro")}
                                />
                                <SettingsSwitch
                                    id="settings-ewc-press-ceremony"
                                    label="Key press ceremony"
                                    hint="When a team is knocked out of the Esports World Cup, you crush its Key in the hydraulic press. Turn it off to skip the ceremony, the Key is still crushed."
                                    checked={settings.ewcPressCeremony}
                                    onChange={update("ewcPressCeremony")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-skip-series-end"
                                    label="Skip the series end"
                                    hint="When a series is over, you go back to the tournament view almost right away instead of watching the end-of-series animation (about 3.5 seconds)."
                                    checked={settings.skipSeriesEnd}
                                    onChange={update("skipSeriesEnd")}
                                />
                                <SettingsSwitch
                                    id="settings-classic-hall-cards"
                                    label="Classic Hall of Fame cards"
                                    hint="Show the Hall of Fame tournaments with the old card look instead of the redesigned cards."
                                    checked={settings.classicHallCards}
                                    onChange={update("classicHallCards")}
                                />
                                <SettingsSwitch
                                    id="settings-classic-hall-summary"
                                    label="Classic Hall of Fame summaries"
                                    hint="Open a Hall of Fame tournament with the old summary look instead of the redesigned one."
                                    checked={settings.classicHallSummary}
                                    onChange={update("classicHallSummary")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>World Map</h3>
                            {[0, 2, 4, 6].map((start) => (
                                <div key={start} className={css.settings_row}>
                                    {MAP_KEY_BINDS.slice(start, start + 2).map(({ key, label }) => (
                                        <KeySelect
                                            key={key}
                                            label={label}
                                            hint={MAP_KEY_HINTS[key]}
                                            value={settings[key]}
                                            onChange={update(key)}
                                            capturing={capturing === key}
                                            setCapturing={(on) => setCapturing(on ? key : null)}
                                            takenKeys={MAP_KEY_BINDS.filter((other) => other.key !== key).map((other) => ({ code: settings[other.key], label: `${other.label} key` }))}
                                            showTaken
                                            presets={MAP_KEY_PRESETS}
                                        />
                                    ))}
                                </div>
                            ))}

                            <div className={css.settings_divider} />
                            <h3 className={css.settings_section_title}>Winners&apos; Screen</h3>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-skip-podium-reveal"
                                    label="Skip the podium reveal"
                                    hint="Shows the Top 4 straight away instead of revealing them one by one."
                                    checked={settings.skipPodiumReveal}
                                    onChange={update("skipPodiumReveal")}
                                />
                                <SettingsSwitch
                                    id="settings-podium-effects"
                                    label="Winners' Screen effects"
                                    hint="Rays, sparkles and confetti around the podium."
                                    checked={settings.podiumEffects}
                                    disabled={settings.skipPodiumReveal}
                                    onChange={update("podiumEffects")}
                                />
                            </div>

                            <AnimatePresence initial={false}>
                                {secretRevealed && (
                                    <motion.div
                                        key="settings-secret"
                                        className={css.settings_secret}
                                        initial={{ height: 0, opacity: 0, overflow: "hidden" }}
                                        animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                                        exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                                        transition={{ duration: 0.35, ease: "easeInOut" }}
                                        style={{ transition: "none" }}
                                        onAnimationComplete={(definition) => {
                                            if (definition.height === "auto") secretRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                                        }}
                                        ref={secretRef}
                                    >
                                        <div className={css.settings_divider} />
                                        <h3 className={css.settings_section_title}>
                                            {showSecretKeys ? <FaLockOpen aria-hidden="true" /> : <FaLock aria-hidden="true" />}
                                            Secret
                                        </h3>
                                        {showSecretKeys ? (
                                            <>
                                                <div className={css.settings_row}>
                                                    <KeySelect
                                                        label="Secret Panel Key"
                                                        hint="Opens and closes the Secret panel during a series. A click on the hidden Secret button does the same."
                                                        value={settings.secretPanelKey}
                                                        onChange={update("secretPanelKey")}
                                                        capturing={capturing === "panel"}
                                                        setCapturing={(on) => setCapturing(on ? "panel" : null)}
                                                        takenKeys={[
                                                            { code: settings.gambleKey, label: "Gambling Key" },
                                                            { code: settings.simulateKey, label: "Simulate Key" },
                                                            { code: settings.secretLeftKey, label: "Left Team Key" },
                                                            { code: settings.secretRightKey, label: "Right Team Key" },
                                                        ]}
                                                        showTaken
                                                    />
                                                    <KeySelect
                                                        label="Left Team Key"
                                                        hint="Turns the cheat for the left team on or off, with the strength and the scope chosen in the Secret panel."
                                                        value={settings.secretLeftKey}
                                                        onChange={update("secretLeftKey")}
                                                        capturing={capturing === "left"}
                                                        setCapturing={(on) => setCapturing(on ? "left" : null)}
                                                        takenKeys={[
                                                            { code: settings.gambleKey, label: "Gambling Key" },
                                                            { code: settings.simulateKey, label: "Simulate Key" },
                                                            { code: settings.secretPanelKey, label: "Panel Key" },
                                                            { code: settings.secretRightKey, label: "Right Team Key" },
                                                        ]}
                                                        showTaken
                                                    />
                                                    <KeySelect
                                                        label="Right Team Key"
                                                        hint="Turns the cheat for the right team on or off, with the strength and the scope chosen in the Secret panel."
                                                        value={settings.secretRightKey}
                                                        onChange={update("secretRightKey")}
                                                        capturing={capturing === "right"}
                                                        setCapturing={(on) => setCapturing(on ? "right" : null)}
                                                        takenKeys={[
                                                            { code: settings.gambleKey, label: "Gambling Key" },
                                                            { code: settings.simulateKey, label: "Simulate Key" },
                                                            { code: settings.secretPanelKey, label: "Panel Key" },
                                                            { code: settings.secretLeftKey, label: "Left Team Key" },
                                                        ]}
                                                        showTaken
                                                    />
                                                </div>
                                                <div className={css.settings_row}>
                                                    <div className={css.settings_option}>
                                                        <p className={css.settings_info_text}>Lock the Secret</p>
                                                        <p className={css.settings_hint}>Turns all three Secret keys and the Secret panel off until the codes are entered again.</p>
                                                        <button
                                                            type="button"
                                                            className={`${css.cancel_button} ${css.settings_lock_button}`}
                                                            onClick={lockSecret}
                                                        >
                                                            <FaLock aria-hidden="true" />
                                                            Lock
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className={css.settings_row}>
                                                <SecretUnlock onUnlock={handleSecretVerified} />
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className={css.settings_divider} />
                            <button type="button" className={css.confirm_button} onClick={resetSettings}>
                                Reset the {TAB_NAMES[tab]} settings
                            </button>
                            <ResetEverything />
                            </>
                            ) : null}

                            {tab === "gambling" ? (
                            <>
                            <h3 className={css.settings_section_title}>Gambling</h3>
                            <div className={css.settings_row}>
                                <KeySelect
                                    label="Gambling Key"
                                    hint="Press this key to click the Gamble button. It also works while the bet box is focused, unless it's a key the box needs, like a digit or Enter."
                                    value={settings.gpGambleKey}
                                    onChange={update("gpGambleKey")}
                                    capturing={capturing === "gpGamble"}
                                    setCapturing={(on) => setCapturing(on ? "gpGamble" : null)}
                                />
                                <SettingsSwitch
                                    id="settings-gp-gamble-key-proceeds"
                                    label="The key also presses Start Game and Continue"
                                    hint="Starts the run from its briefing and closes the result of an Extended series with the same key."
                                    checked={settings.gpGambleKeyProceeds}
                                    disabled={!hasPageKey}
                                    onChange={update("gpGambleKeyProceeds")}
                                />
                            </div>
                            <div className={css.settings_row}>
                                <SettingsSwitch
                                    id="settings-gp-hold-to-gamble"
                                    label="Hold to keep gambling in a series"
                                    hint="Holding the Gambling Key keeps rolling during an Extended series whenever the button is ready. Normal bets always take one press each."
                                    checked={settings.gpHoldToGamble}
                                    disabled={!hasPageKey}
                                    onChange={update("gpHoldToGamble")}
                                />
                                <SettingsSwitch
                                    id="settings-gp-show-gamble-key"
                                    label="Show the key on the Gamble button"
                                    hint="Adds a small key badge next to the Gamble text."
                                    checked={settings.gpShowGambleKey}
                                    disabled={!hasPageKey}
                                    onChange={update("gpShowGambleKey")}
                                />
                            </div>

                            <div className={css.settings_divider} />
                            <button type="button" className={css.confirm_button} onClick={resetSettings}>
                                Reset the {TAB_NAMES[tab]} settings
                            </button>
                            </>
                            ) : null}
                            </div>
                            </ScrollBox>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                type="button"
                className={`${css.info_button} ${css.settings_gear} ${open ? css.settings_gear_open : ""}`}
                data-header-dock
                aria-label={open ? "Close the account and settings" : name ? `Account of ${name} and settings` : "Account and settings"}
                title={open ? undefined : "Account & Settings"}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => (open ? close() : setOpen(true))}
            >
                {name ? <span className={css.settings_initial} aria-hidden="true">{[...name][0].toUpperCase()}</span> : <FaUser className={css.settings_gear_icon} aria-hidden="true" />}
            </button>
        </>
    );
}
