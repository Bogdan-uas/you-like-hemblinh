import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScrollRest } from "./useScrollRest.js";
import { Link, useLocation, useParams } from "react-router-dom";
import { FaGear, FaGoogle, FaLock, FaPen, FaUser, FaUsers } from "react-icons/fa6";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { levelInfo } from "../SpecialModePage/progress/progressConfig.js";
import { BanNotice } from "../../cloud/BanNotice.jsx";
import { InlineSettings } from "../../cloud/InlineSettings.jsx";
import { refreshAccount, signIn, useAccount } from "../../cloud/account.js";
import { errorText } from "../../cloud/messages.js";
import { keepDraft, keepMine, readMine, useMine } from "../../cloud/mine.js";
import { OWN_PAGE } from "../../cloud/ownPage.js";
import { changeMyProfile } from "../../cloud/profile.js";
import { CopyLink } from "./CopyLink.jsx";
import { HeadLink, PageHead } from "./PageHead.jsx";
import { ProfileBody } from "./ProfileBody.jsx";
import { ProfileEditor } from "./ProfileEditor.jsx";
import { ProfileHeader } from "./ProfileHeader.jsx";
import { SaveBar } from "./SaveBar.jsx";
import { dayText } from "./format.js";
import { pinsOf } from "./pins.js";
import { safeWorn } from "./worn.js";

const TABS = [
    { key: "profile", label: "Profile", path: OWN_PAGE, icon: <FaUser aria-hidden="true" /> },
    { key: "edit", label: "Edit", path: `${OWN_PAGE}/edit`, icon: <FaPen aria-hidden="true" /> },
    { key: "settings", label: "Account & Settings", path: `${OWN_PAGE}/settings`, icon: <FaGear aria-hidden="true" /> },
];

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const Notice = ({ children, button, onClick }) => (
    <div className={css.notice}>
        <p>{children}</p>
        <button type="button" className={page.gamble_button} onClick={onClick}>{button}</button>
    </div>
);

const NoticeLink = ({ children, button, to }) => {
    const { state } = useLocation();
    return (
        <div className={css.notice}>
            <p>{children}</p>
            <Link to={to} state={state} replace className={`${page.gamble_button} ${css.button_link}`}>{button}</Link>
        </div>
    );
};

const logIn = () => signIn().catch((error) => toast.error(errorText(error), { duration: 6000 }));

function MyProfile({ userId, revision, tab }) {
    const { profile: mine, draft } = useMine(userId);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);
    const [tries, setTries] = useState(0);

    useEffect(() => {
        let alive = true;
        readMine(userId).then(
            () => alive && setError(null),
            (problem) => alive && setError(problem),
        );
        return () => {
            alive = false;
        };
    }, [userId, revision, tries]);

    const profile = useMemo(() => (mine ? { ...mine, ...draft } : null), [mine, draft]);
    const facts = profile?.facts ?? null;
    const team = profile?.team ?? null;
    const pins = profile?.pins;
    const shown = useMemo(() => (facts ? { facts: { ...facts, team: team ? facts.teams[team] ?? {} : null }, pins: pinsOf(pins, facts) } : null), [facts, team, pins]);
    const worn = useMemo(() => safeWorn(facts?.worn), [facts]);

    const onChange = useCallback(
        (next) => {
            const all = { ...draft, ...next };
            if ("team" in next) all.pins = (all.pins ?? mine.pins).filter((pin) => !pin.startsWith("win:") || pin.startsWith(`win:${next.team}:`));
            keepDraft(Object.fromEntries(Object.entries(all).filter(([key, value]) => !same(value, key === "name" && value === "" ? mine.name ?? "" : mine[key]))));
        },
        [mine, draft],
    );

    if (tab === "settings") return null;
    if (!profile) return error ? <Notice button="Try again" onClick={() => setTries(tries + 1)}>{errorText(error)}</Notice> : <div className={css.header_waiting} aria-label="Loading your profile" />;

    const changed = Object.keys(draft).length > 0;

    const onSave = async () => {
        if (!changed || saving) return;
        setSaving(true);
        try {
            const saved = await changeMyProfile(draft);
            keepMine(userId, saved, true);
            toast.always(saved.public ? "Your public profile is saved!" : "Your profile is saved!", { icon: "✨", duration: 2500 });
        } catch (problem) {
            toast.error(errorText(problem), { duration: 6000 });
            if (!problem.code) console.error(problem);
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            {!facts ? (
                <NoticeLink button="Open Account & Settings" to={`${OWN_PAGE}/settings`}>
                    Your profile shows your progress from the cloud, but there&apos;s none yet. Use Save to cloud once, then you can make your profile public.
                </NoticeLink>
            ) : tab === "profile" && !mine.name && !changed ? (
                <NoticeLink button="Edit my profile" to={`${OWN_PAGE}/edit`}>Choose a name, a picture and a banner, then you can show your profile to other players.</NoticeLink>
            ) : null}
            <ProfileHeader profile={profile} />
            {tab === "edit" ? (
                <ProfileEditor userId={userId} profile={profile} level={levelInfo(facts?.xp ?? 0).level} worn={worn} onChange={onChange} onSave={onSave} />
            ) : shown ? (
                <>
                    <ProfileBody facts={shown.facts} team={team} pins={shown.pins} />
                    <p className={css.updated}>Updated with your last cloud save on {dayText(profile.at)}</p>
                </>
            ) : null}
            <SaveBar changed={changed} saving={saving} onSave={onSave} onUndo={() => keepDraft({})} />
        </>
    );
}

const Visibility = ({ isPublic }) => (
    <span className={css.visibility} title={isPublic ? "Everyone can open your profile and find you on the Players page." : "Only you can see your profile. You can make it public under Edit."}>
        {isPublic ? <FaUsers aria-hidden="true" /> : <FaLock aria-hidden="true" />}
        {isPublic ? "Public" : "Private"}
    </span>
);

export default function MyProfilePage() {
    const pageRef = useRef(null);
    useScrollRest(pageRef);
    const { phase, user, current, ban } = useAccount();
    const { state } = useLocation();
    const params = useParams();
    const tab = TABS.some(({ key }) => key === params.tab) ? params.tab : "profile";
    const { profile } = useMine(phase === "signed-in" ? user.id : null);

    useEffect(() => {
        refreshAccount();
    }, []);

    return (
        <article ref={pageRef} className={css.page} data-own-profile>
            <PageHead title="My profile">
                {profile?.public ? <CopyLink slug={profile.slug} /> : null}
                <HeadLink to="/players">All players</HeadLink>
            </PageHead>
            <nav className={css.main_tabs} aria-label="My profile">
                {TABS.map(({ key, label, path, icon }) => (
                    <Link key={key} to={path} state={state} replace className={css.main_tab} aria-current={tab === key ? "page" : undefined}>
                        {icon}
                        {label}
                    </Link>
                ))}
                {profile ? <Visibility isPublic={profile.public} /> : null}
            </nav>
            {tab === "settings" ? <div className={css.settings}><InlineSettings /></div> : null}
            {ban && tab !== "settings" ? <BanNotice ban={ban} /> : null}
            {phase === "signed-in" ? (
                <MyProfile key={user.id} userId={user.id} revision={current?.revision ?? 0} tab={tab} />
            ) : tab === "settings" || phase === "banned" ? null : phase === "signed-out" ? (
                <div className={css.notice}>
                    <p>Log in first, then you can make your own profile. It stays private until you make it public.</p>
                    <button type="button" className={`${page.gamble_button} ${css.with_icon}`} onClick={logIn}>
                        <FaGoogle aria-hidden="true" />
                        Continue with Google
                    </button>
                </div>
            ) : phase === "off" ? (
                <div className={css.notice}><p>{errorText({ code: "not-set-up" })}</p></div>
            ) : phase === "offline" ? (
                <Notice button="Try again" onClick={refreshAccount}>{errorText({ code: "offline" })}</Notice>
            ) : (
                <div className={css.header_waiting} aria-label="Checking your account" />
            )}
        </article>
    );
}
