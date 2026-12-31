import { memo, useMemo, useState } from "react";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { SettingsSwitch } from "../SpecialModePage/components/SettingsSwitch.jsx";
import { Avatar } from "./Avatar.jsx";
import { Mark } from "./Mark.jsx";
import { OwnPhoto } from "./OwnPhoto.jsx";
import { Banner } from "./banners.jsx";
import { TeamPill } from "./TeamPill.jsx";
import { pinOf } from "./awards.jsx";
import { TEAMS, slugText } from "./format.js";
import { Picture } from "./pictures.jsx";
import { allPins, pinCount } from "./pins.js";
import { BANNERS, PICTURES } from "./profileLooks.js";

const MOST_PINS = 3;

const TABS = [
    { key: "picture", label: "Picture" },
    { key: "banner", label: "Banner" },
    { key: "team", label: "Favourite team" },
    { key: "pins", label: "Showcase" },
];

const PictureChoice = memo(function PictureChoice({ value, level, worn, onPick }) {
    return (
        <div className={css.picture_grid}>
            {PICTURES.map(({ key, name }) => (
                <button key={key} type="button" className={css.picture_choice} aria-pressed={value === key} aria-label={name} title={name} onClick={() => onPick({ picture: key })}>
                    <Picture picture={key} />
                    <Mark />
                </button>
            ))}
            <button type="button" className={css.picture_choice} aria-pressed={value === "level"} aria-label="My level and emblem" title="My level and emblem" onClick={() => onPick({ picture: "level" })}>
                <Avatar picture="level" level={level} worn={worn} size="choice" still />
                <Mark />
            </button>
        </div>
    );
});

export const BannerChoice = memo(function BannerChoice({ value, onPick }) {
    return (
        <div className={css.banner_grid}>
            {BANNERS.map(({ key, name }) => (
                <button key={key} type="button" className={css.banner_choice} aria-pressed={value === key} onClick={() => onPick({ banner: key })}>
                    <span className={css.banner_art}><Banner banner={key} /></span>
                    <span>{name}</span>
                    <Mark />
                </button>
            ))}
        </div>
    );
});

export const TeamChoice = memo(function TeamChoice({ value, banner, onPick }) {
    return (
        <>
            <SettingsSwitch
                id="profile-team-banner"
                label="Banner of your favourite team"
                hint="On: the banner with the logo of your favourite team hangs next to your name on your profile."
                checked={banner && value !== null}
                disabled={value === null}
                onChange={(on) => onPick({ teamBanner: on })}
            />
            <div className={css.team_grid}>
                <button type="button" className={css.team_choice} aria-pressed={value === null} onClick={() => onPick({ team: null })}>
                    <span className={`${css.team_pill} ${css.team_none}`}>No favourite team</span>
                </button>
                {TEAMS.map((team) => (
                    <button key={team.id} type="button" className={css.team_choice} aria-pressed={value === team.id} onClick={() => onPick({ team: team.id })}>
                        <TeamPill team={team} />
                    </button>
                ))}
            </div>
        </>
    );
});

export function PinChoice({ pins, facts, team, onPick }) {
    const options = useMemo(() => (facts ? [...new Set([...pins, ...allPins(facts, team)])].map((pin) => pinOf(pin, pinCount(pin, facts))).filter(Boolean) : []), [facts, team, pins]);
    if (!options.length) return <p className={css.empty}>Your achievements and your favourite team&apos;s trophies show up here after your next cloud save.</p>;
    const toggle = (pin) => onPick({ pins: pins.includes(pin) ? pins.filter((other) => other !== pin) : [...pins, pin] });
    return (
        <>
            <p className={css.empty}>{pins.length} of {MOST_PINS} chosen. {team ? "Trophies of your favourite team come first." : "Choose a favourite team to pin its trophies too."}</p>
            <div className={css.pins}>
                {options.map(({ pin, name, text, label, icon }) => {
                    const on = pins.includes(pin);
                    return (
                        <button key={pin} type="button" className={`${css.pin} ${css.pin_choice}`} aria-pressed={on} disabled={!on && pins.length >= MOST_PINS} onClick={() => toggle(pin)}>
                            <span className={css.pin_icon}>{icon}</span>
                            <span className={css.pin_text}>
                                <span className={css.pin_name}>{name}</span>
                                <span className={css.pin_note}>{label ? `${label} · ` : ""}{text}</span>
                            </span>
                            <Mark />
                        </button>
                    );
                })}
            </div>
        </>
    );
}

export function ProfileEditor({ userId, profile, level, worn, onChange, onSave }) {
    const [tab, setTab] = useState("picture");
    const { name, facts, pins, team } = profile;
    const slug = slugText(name ?? "");

    return (
        <form
            className={css.editor}
            onSubmit={(event) => {
                event.preventDefault();
                onSave();
            }}
        >
            <div className={css.editor_top}>
                <div className={page.settings_option}>
                    <label className={page.settings_info_text} htmlFor="profile-name">Name</label>
                    <p className={page.settings_hint}>{profile.nameLocked ? "Your name can't be changed right now." : "3 to 20 letters and numbers. Everyone can see it, so don't use your real name if you don't want to."}</p>
                    <input id="profile-name" type="text" className={css.input} value={name ?? ""} maxLength={20} disabled={profile.nameLocked} autoComplete="off" spellCheck={false} onChange={(event) => onChange({ name: event.target.value })} />
                    <p className={css.address}>{window.location.host}/players/{slug || "..."}</p>
                </div>
                <SettingsSwitch
                    id="profile-public"
                    label="Public profile"
                    hint="On: everyone can open your profile and find you on the Players page. Off: only you can see it. Your username for the login, your email, and your name and picture from Google or Discord are never shown."
                    checked={profile.public}
                    onChange={(on) => onChange({ public: on })}
                />
            </div>
            <div className={css.sorts} role="tablist" aria-label="Look of your profile">
                {TABS.map(({ key, label }) => (
                    <button key={key} type="button" role="tab" className={css.sort} aria-selected={tab === key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
                ))}
            </div>
            <div className={css.choices} role="tabpanel">
                {tab === "picture" ? (
                    <>
                        <OwnPhoto userId={userId} profile={profile} value={profile.picture} onPick={onChange} />
                        <PictureChoice value={profile.picture ?? PICTURES[0].key} level={level} worn={worn} onPick={onChange} />
                    </>
                ) : null}
                {tab === "banner" ? (
                    <>
                        <OwnPhoto key="banner" kind="banner" userId={userId} profile={profile} value={profile.banner} onPick={onChange} />
                        <BannerChoice value={profile.banner ?? BANNERS[0].key} onPick={onChange} />
                    </>
                ) : null}
                {tab === "team" ? <TeamChoice value={team} banner={profile.teamBanner !== false} onPick={onChange} /> : null}
                {tab === "pins" ? <PinChoice pins={pins} facts={facts} team={team} onPick={onChange} /> : null}
            </div>
        </form>
    );
}
