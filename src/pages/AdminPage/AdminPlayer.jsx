import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import css from "./Admin.module.css";
import players from "../PlayersPage/Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { HoldButton } from "../SpecialModePage/progress/HoldButton.jsx";
import { SettingsSwitch } from "../SpecialModePage/components/SettingsSwitch.jsx";
import { refreshAccount } from "../../cloud/account.js";
import { resetPath } from "../../cloud/logins.js";
import { ADMIN_PAGE, fromHere } from "../../cloud/ownPage.js";
import { Banner } from "../PlayersPage/banners.jsx";
import { ProfileBody } from "../PlayersPage/ProfileBody.jsx";
import { pinsOf } from "../PlayersPage/pins.js";
import { ProfileHeader } from "../PlayersPage/ProfileHeader.jsx";
import { BannerChoice, PinChoice, TeamChoice } from "../PlayersPage/ProfileEditor.jsx";
import { Picture } from "../PlayersPage/pictures.jsx";
import { SaveBar } from "../PlayersPage/SaveBar.jsx";
import { BANNERS } from "../PlayersPage/profileLooks.js";
import { useAdminAction, useAdminData } from "./adminApi.js";
import { BanRow, LogRow, ReportList, ShownTag, Trouble, Waiting } from "./AdminParts.jsx";
import { FLAGS, LENGTHS, NUMBERS, timeText } from "./adminTexts.js";

const EDITS = [
    { key: "banner", label: "Banner" },
    { key: "team", label: "Favourite team" },
    { key: "pins", label: "Showcase" },
];

const VIEWS = [
    { key: "manage", label: "Manage" },
    { key: "profile", label: "Whole profile" },
];

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const Part = ({ title, note, children }) => (
    <section className={css.part}>
        <h2 className={css.part_title}>{title}</h2>
        {note ? <p className={css.part_note}>{note}</p> : null}
        {children}
    </section>
);

function Facts({ data }) {
    const { user, ways, save, seen } = data;
    const logins = [ways.google && "Google", ways.discord && "Discord", ways.password && `password (${ways.password.name})`, ways.passkeys.length && `${ways.passkeys.length} passkey${ways.passkeys.length === 1 ? "" : "s"}`].filter(Boolean);
    const rows = [
        ["Email", user.email ?? "none"],
        ["Account name", user.name],
        ["Logs in with", logins.join(", ")],
        ...(ways.password?.email ? [["Email for a forgotten password", ways.password.email]] : []),
        ["Account since", timeText(user.createdAt)],
        ["Last login used", timeText(seen)],
        ["Last cloud save", save.current ? timeText(save.current.at) : "never"],
        ["Space in the cloud", `${(save.usage.bytes / 1024 / 1024).toFixed(1)} MB`],
    ];
    return (
        <dl className={css.facts}>
            {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
    );
}

function Upload({ kind, upload: photo, act, busy }) {
    const lock = busy ? page.locked : "";
    const isBanner = kind === "banner";
    return (
        <Part title={`Own ${kind}`} note={`Removing it is final: the same ${kind} can't be uploaded again by anyone.`}>
            {photo ? (
                <div className={css.photo_row}>
                    <span className={isBanner ? css.cover : css.photo}>{isBanner ? <Banner banner={`held:${photo.id}`} /> : <Picture picture={`held:${photo.id}`} />}</span>
                    <div className={css.actions}>
                        <button type="button" className={`${page.gamble_button} ${lock}`} disabled={busy} onClick={() => act("photo", { id: photo.id, to: photo.hidden ? "shown" : "hidden" }, photo.hidden ? `The ${kind} is visible again.` : `The ${kind} is hidden.`)}>{photo.hidden ? "Show it again" : "Hide it"}</button>
                        <button type="button" className={`${page.confirm_button} ${lock}`} disabled={busy} onClick={() => act("photo", { id: photo.id, to: "removed" }, `The ${kind} is removed.`)}>Remove it for good</button>
                    </div>
                </div>
            ) : <p className={players.empty}>There&apos;s no uploaded {kind}.</p>}
        </Part>
    );
}

const valueAt = (facts, path) => path.split(".").reduce((part, key) => part?.[key], facts) ?? 0;

function Numbers({ profile, act, busy }) {
    const { ownFacts, fixes } = profile;
    const start = useMemo(() => Object.fromEntries(Object.entries(fixes).map(([key, value]) => [key, String(value)])), [fixes]);
    const [texts, setTexts] = useState(start);
    const wanted = Object.fromEntries(Object.entries(texts).filter(([, text]) => text.trim() !== "").map(([key, text]) => [key, Number(text)]));
    const isBad = Object.values(wanted).some((value) => !Number.isFinite(value) || value < 0);
    const changed = !same(Object.entries(wanted).sort(), Object.entries(fixes).sort());
    if (!ownFacts) return <Part title="Numbers"><p className={players.empty}>This player never saved to the cloud, so there are no numbers yet.</p></Part>;
    return (
        <Part title="Numbers" note="Write a number to show it instead of the player's own one. It stays after new saves, and the real save never changes. An empty field shows the own number again.">
            {NUMBERS.map(({ title, keys }) => (
                <div key={title} className={css.numbers}>
                    <h3 className={css.numbers_title}>{title}</h3>
                    {keys.map(([key, label]) => (
                        <label key={key} className={css.number} data-on={texts[key]?.trim() ? "" : undefined}>
                            <span>{label}</span>
                            <input type="text" inputMode="numeric" className={players.input} value={texts[key] ?? ""} placeholder={valueAt(ownFacts, key).toLocaleString("en-US")} maxLength={32} data-number={key} onChange={(event) => setTexts({ ...texts, [key]: event.target.value })} />
                        </label>
                    ))}
                </div>
            ))}
            <div className={css.actions}>
                <button type="button" className={`${page.gamble_button} ${changed && !isBad && !busy ? "" : page.locked}`} disabled={!changed || isBad || busy} onClick={() => act("numbers", { fixes: wanted }, "The numbers are saved.")}>{isBad ? "Only whole numbers" : "Save the numbers"}</button>
                <button type="button" className={`${page.cancel_button} ${Object.keys(texts).length ? "" : page.locked}`} disabled={!Object.keys(texts).length} onClick={() => setTexts({})}>Empty all fields</button>
            </div>
        </Part>
    );
}

function BanForm({ networks, act }) {
    const [kind, setKind] = useState("profile");
    const [days, setDays] = useState(7);
    const [reason, setReason] = useState("");
    const [network, setNetwork] = useState(false);
    const [round, setRound] = useState(0);
    const others = networks.reduce((sum, { others: count }) => sum + count, 0);
    const ready = reason.trim().length >= 3;

    const ban = async () => {
        const result = await act("ban", { kind, days, reason, network: kind === "account" && network }, "The ban is active.");
        if (!result) setRound(round + 1);
        if (result?.skipped) toast.always("Your own network was left out, so you can still log in.", { icon: "ℹ️", duration: 6000 });
    };

    return (
        <div className={css.ban_form}>
            <div className={players.sorts} role="group" aria-label="Kind of ban">
                <button type="button" className={players.sort} aria-pressed={kind === "profile"} onClick={() => setKind("profile")}>Only the profile</button>
                <button type="button" className={players.sort} aria-pressed={kind === "account"} onClick={() => setKind("account")}>The whole account</button>
            </div>
            <p className={css.part_note}>{kind === "profile" ? "No public profile, no uploads and no reports. Cloud saves keep working." : "No cloud saves and no profile. It counts for the email address too, so deleting the account and starting again doesn't help."} Playing always stays possible.</p>
            <div className={players.sorts} role="group" aria-label="How long">
                {LENGTHS.map(({ days: value, label }) => <button key={value} type="button" className={players.sort} aria-pressed={days === value} onClick={() => setDays(value)}>{label}</button>)}
            </div>
            <label className={players.report_more}>
                <span>Reason (the player sees it)</span>
                <textarea className={players.textarea} rows={2} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} />
            </label>
            {kind === "account" && networks.length ? (
                <SettingsSwitch
                    id="admin-network"
                    label="Block logins from the network too"
                    hint={`Only when really needed: families, schools and mobile networks share one address, so others can't log in there either. For 30 days at most. ${others ? `${others} other ${others === 1 ? "account" : "accounts"} used the same network.` : "No other account used the same network lately."}`}
                    checked={network}
                    onChange={setNetwork}
                />
            ) : null}
            {ready ? <HoldButton key={`${kind}-${days}-${network}-${round}`} text="Hold to ban" doneText="Banning..." onDone={ban} /> : <button type="button" className={`${page.gamble_button} ${page.locked}`} disabled>Write a reason first</button>}
        </div>
    );
}

function LoginLink({ ways, helpLink, act, busy }) {
    const [made, setMade] = useState("");
    const link = helpLink ? made : "";
    const canCopy = !!link && !busy;
    const canStop = !!helpLink && !busy;

    const open = async () => {
        const result = await act("link", { open: true }, "The link is ready.");
        if (result?.token) setMade(`${window.location.origin}${resetPath(result.token)}`);
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(link);
            toast.always("The link is copied.", { icon: "📋", duration: 2500 });
        } catch {
            toast.error("Copying didn't work. Click the link and copy it yourself.", { duration: 5000 });
        }
    };

    if (!ways.password)
        return (
            <Part title="Lost password">
                <p className={players.empty}>This account has no username and password, so there&apos;s no password to replace.</p>
            </Part>
        );

    return (
        <Part title="Lost password" note="For a player who lost the password and the recovery code. The link lets them choose a new password. It works once, for 24 hours, and you only see it right after making it.">
            <p className={css.part_note}><strong>Whoever has the link gets the account.</strong> Ask first for something only the real player knows, like when they made the account or last saved to the cloud, and compare it with the dates above.</p>
            <input type="text" className={`${players.input} ${css.login_link}`} value={link} readOnly placeholder={helpLink ? "Make a new link to see it again" : "The link shows up here"} aria-label="One-time link" data-login-link onFocus={(event) => event.target.select()} />
            <p className={css.part_note}>{helpLink ? `A link is open until ${timeText(helpLink)}. A new one replaces it.` : "No link is open right now."}</p>
            <div className={css.actions}>
                <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={open}>Make a one-time link</button>
                <button type="button" className={`${page.gamble_button} ${canCopy ? "" : page.locked}`} disabled={!canCopy} onClick={copy}>Copy the link</button>
                <button type="button" className={`${page.confirm_button} ${canStop ? "" : page.locked}`} disabled={!canStop} onClick={() => act("link", { open: false }, "The link doesn't work anymore.")}>Stop the link</button>
            </div>
        </Part>
    );
}

function WholeProfile({ profile }) {
    const { facts, team, pins } = profile;
    const shown = useMemo(() => (facts ? { ...facts, team: team ? facts.teams[team] ?? {} : null } : null), [facts, team]);
    const pinned = useMemo(() => (facts ? pinsOf(pins, facts) : []), [pins, facts]);
    if (!shown) return <div className={players.notice}><p>This player never saved to the cloud, so there&apos;s nothing to show yet.</p></div>;
    return <ProfileBody facts={shown} team={team} pins={pinned} />;
}

function Player({ data, setData, reload }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { busy, run } = useAdminAction();
    const [draft, setDraft] = useState({});
    const [edit, setEdit] = useState(null);
    const [round, setRound] = useState(0);
    const [view, setView] = useState("manage");
    const { user, ways, helpLink, profile, reports, bans, networks, log, isYou } = data;
    const shown = { ...profile, ...draft };
    const active = bans.filter((ban) => ban.active);
    const isOpen = reports.some(({ closedAt }) => !closedAt);
    const isShown = profile.public && !active.length;
    const path = `players/${user.id}`;

    const act = async (action, body, done) => {
        const result = await run(`${path}/${action}`, body, done);
        if (result?.player) setData(result.player);
        if (result && action === "reports") refreshAccount();
        return result;
    };

    const onPick = (next) => {
        const all = { ...draft, ...next };
        if ("team" in next) all.pins = (all.pins ?? profile.pins).filter((pin) => !pin.startsWith("win:") || pin.startsWith(`win:${next.team}:`));
        setDraft(Object.fromEntries(Object.entries(all).filter(([key, value]) => !same(value, profile[key]) && !(key === "name" && value === "" && !profile.name))));
    };

    const onSave = async () => {
        if (await act("edit", draft, "The profile is saved.")) setDraft({});
    };

    const remove = async () => {
        if (await run(`${path}/delete`, { id: user.id }, "The account is deleted.")) navigate(`${ADMIN_PAGE}/players`, { replace: true, state: location.state });
        else setRound(round + 1);
        refreshAccount();
    };

    return (
        <>
            <ProfileHeader profile={shown} />
            <div className={css.view_row}>
                <div className={players.sorts} role="group" aria-label="What to see">
                    {VIEWS.map(({ key, label }) => <button key={key} type="button" className={players.sort} aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>)}
                </div>
                <ShownTag isPublic={isShown} unlisted={profile.unlisted} />
                {isShown ? <Link className={css.link} to={`/players/${encodeURIComponent(profile.slug)}`} state={fromHere(location)}>Open the public profile</Link> : null}
            </div>
            {view === "profile" ? <WholeProfile profile={shown} /> : null}
            <div className={css.manage} hidden={view !== "manage"}>
                {isYou ? <p className={css.part_note}>This is your own account.</p> : null}
                <Facts data={data} />

                {reports.length ? (
                    <Part title="Reports">
                        <ReportList reports={reports} current={[profile.photo?.id, profile.cover?.id]} busy={busy} onRemove={(id, kind) => act("photo", { id, to: "removed" }, `The ${kind} is removed.`)} />
                        {isOpen ? (
                            <div className={css.actions}>
                                <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={() => act("reports", { outcome: "fine" }, "Closed. Everything stays as it is.")}>All fine, close</button>
                                <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={() => act("reports", { outcome: "done" }, "Closed.")}>Taken care of, close</button>
                            </div>
                        ) : null}
                    </Part>
                ) : null}

                {isYou ? null : <LoginLink ways={ways} helpLink={helpLink} act={act} busy={busy} />}

                <Part title="Limits">
                    {FLAGS.map(({ key, label, hint }) => <SettingsSwitch key={key} id={`admin-${key}`} label={label} hint={hint} checked={profile[key]} disabled={busy} onChange={(on) => act("flags", { [key]: on }, "Saved.")} />)}
                </Part>

                <Upload kind="picture" upload={profile.photo} act={act} busy={busy} />
                <Upload kind="banner" upload={profile.cover} act={act} busy={busy} />

                <Part title="Profile">
                    <label className={css.name_field}>
                        <span>Name</span>
                        <input type="text" className={players.input} value={shown.name ?? ""} maxLength={20} autoComplete="off" spellCheck={false} data-admin-name onChange={(event) => onPick({ name: event.target.value })} />
                    </label>
                    <div className={players.sorts} role="group" aria-label="What to change">
                        {EDITS.map(({ key, label }) => <button key={key} type="button" className={players.sort} aria-pressed={edit === key} onClick={() => setEdit(edit === key ? null : key)}>{label}</button>)}
                    </div>
                    {edit === "banner" ? <BannerChoice value={shown.banner ?? BANNERS[0].key} onPick={onPick} /> : null}
                    {edit === "team" ? <TeamChoice value={shown.team} banner={shown.teamBanner !== false} onPick={onPick} /> : null}
                    {edit === "pins" ? <PinChoice pins={shown.pins} facts={shown.facts} team={shown.team} onPick={onPick} /> : null}
                </Part>

                <Numbers key={JSON.stringify(profile.fixes)} profile={profile} act={act} busy={busy} />

                <Part title="Bans">
                    {bans.length ? <ul className={players.list}>{bans.map((ban) => <BanRow key={ban.id} ban={ban} onChange={reload} />)}</ul> : null}
                    {isYou ? <p className={players.empty}>You can&apos;t ban yourself.</p> : active.length ? <p className={css.part_note}>Lift the ban first if you want to change it.</p> : <BanForm networks={networks} act={act} />}
                </Part>

                {log.length ? <Part title="Changed so far"><ul className={players.list}>{log.map((entry) => <LogRow key={entry.id} entry={entry} onChange={reload} />)}</ul></Part> : null}

                {isYou ? null : (
                    <Part title="Delete the account" note="Deletes the account, the profile with its uploads, all cloud saves and every login, forever. The progress in the player's browser stays. Without a ban, the same person can make a new account.">
                        <HoldButton key={round} text="Hold to delete this account" doneText="Deleting..." onDone={remove} />
                    </Part>
                )}
            </div>
            <SaveBar changed={Object.keys(draft).length > 0} saving={busy} label="Save the profile" onSave={onSave} onUndo={() => setDraft({})} />
        </>
    );
}

export function AdminPlayer({ id }) {
    const { data, error, reload, setData } = useAdminData(`players/${encodeURIComponent(id)}`);
    if (error) return <Trouble error={error} onRetry={reload} />;
    if (!data || data.user.id !== id) return <Waiting />;
    return <Player key={id} data={data} setData={setData} reload={reload} />;
}
