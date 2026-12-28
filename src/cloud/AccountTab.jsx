import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCloudArrowDown, FaCloudArrowUp, FaFileArrowDown, FaFileArrowUp, FaRotateLeft } from "react-icons/fa6";
import css from "./Account.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import progress from "../pages/SpecialModePage/progress/Progress.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { FadeOut } from "../pages/SpecialModePage/components/FadeOut.jsx";
import { HoldButton } from "../pages/SpecialModePage/progress/HoldButton.jsx";
import { Dialog } from "../pages/PlayersPage/Dialog.jsx";
import {
    askFirst,
    cancelJob,
    deleteAccount,
    downloadSave,
    forgetSaveFile,
    loadFromCloud,
    loadSaveFile,
    mySummary,
    readAccount,
    readSaveFile,
    refreshAccount,
    saveToCloud,
    setAutoSave,
    signOut,
    undoLoad,
    useAccount,
} from "./account.js";
import { BanNotice } from "./BanNotice.jsx";
import { LoginAgain } from "./LoginAgain.jsx";
import { LoginBox } from "./LoginBox.jsx";
import { readWays } from "./logins.js";
import { WaysPart } from "./WaysPart.jsx";
import { SettingsSwitch } from "../pages/SpecialModePage/components/SettingsSwitch.jsx";
import { AUTO_TROUBLE, errorText } from "./messages.js";
import { OWN_PAGE, fromHere } from "./ownPage.js";
import { readSync } from "./sync.js";

const STEPS = {
    upload: "Saving to the cloud...",
    auto: "Saving automatically...",
    commit: "Finishing the save in the cloud...",
    download: "Getting your save from the cloud...",
    export: "Preparing the file...",
    import: "Reading the file...",
    undo: "Getting your old save...",
    delete: "Deleting your account...",
};

const dateText = (at) =>
    new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const sizeText = (bytes) => {
    const megabytes = bytes / 1024 / 1024;
    return `${megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
};

const FACTS = [
    ["level", "Level"],
    ["season", "Season"],
    ["tournaments", "Tournaments"],
    ["runs", "Gambling runs"],
];

const numberText = (value) => (value ? value.toLocaleString("en-US") : "0");

function SaveCard({ title, at, summary, auto = false }) {
    return (
        <div className={css.card}>
            <span className={css.card_title}>{title}</span>
            <span className={css.card_date}>{[at ? dateText(at) : "Right now", summary?.device, auto ? "saved automatically" : null].filter(Boolean).join(" · ")}</span>
            <dl className={css.facts}>
                {FACTS.map(([key, label]) => (
                    <div key={key} className={css.fact}>
                        <dt>{label}</dt>
                        <dd>{numberText(summary?.[key])}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

const run = async (action, done) => {
    try {
        const result = await action();
        if (done) done(result);
    } catch (error) {
        if (error.code !== "cancelled") toast.error(errorText(error), { duration: 7000 });
        if (!error.code) console.error(error);
    }
};

const save = (options) =>
    run(
        () => saveToCloud(options),
        ({ ask, saved }) => {
            if (saved) toast.always("Your progress is saved in the cloud!", { icon: "☁️", duration: 3000 });
            if (ask) {
                askFirst({ type: "over", mine: ask.mine, other: ask.cloud });
                if (!document.querySelector("[data-account-tab]")) toast.error("The cloud has another save. Open your Account to decide which one stays.", { duration: 7000 });
            }
        },
    );

const DIALOGS = {
    over: {
        title: "Replace the save in the cloud?",
        text: "The save in the cloud comes from another device, or it's further than this one. You can still find it in the older saves afterwards.",
        other: "In the cloud",
        confirm: "Replace it",
        action: ({ other }) => save({ over: other.revision }),
    },
    cloud: {
        title: "Load this save?",
        text: "It replaces everything on this device. Your current save is kept as a backup, so you can bring it back.",
        other: "In the cloud",
        confirm: "Load it",
        action: ({ other }) => run(() => loadFromCloud(other.revision)),
    },
    file: {
        title: "Load this file?",
        text: "It replaces everything on this device. Your current save is kept as a backup, so you can bring it back.",
        other: "In the file",
        confirm: "Load it",
        action: ({ slot }) => run(() => loadSaveFile(slot)),
        cancel: ({ slot }) => forgetSaveFile(slot),
    },
    undo: {
        title: "Bring your old save back?",
        text: "It replaces everything on this device. The save you have now becomes the backup, so you can switch again.",
        other: "The backup",
        confirm: "Bring it back",
        action: () => run(undoLoad),
    },
    delete: {
        title: "Delete your account?",
        text: "Your account, your profile, your picture, all your saves in the cloud and every login are deleted forever, and nobody can bring them back. The progress in your browser stays.",
        hold: "Hold to delete my account",
        action: ({ user }) => run(() => deleteAccount(user.id), () => toast.always("Your account and your cloud saves are deleted.", { icon: "👋", duration: 5000 })),
    },
};

const dropQuestion = () => {
    const { ask } = readAccount();
    if (!ask) return;
    askFirst(null);
    DIALOGS[ask.type].cancel?.(ask);
};

function Question({ ask }) {
    const dialog = DIALOGS[ask.type];
    const confirm = () => {
        askFirst(null);
        dialog.action(ask);
    };

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            dropQuestion();
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => window.removeEventListener("keydown", onKeyDown, true);
    }, []);

    return (
        <>
            <p className={page.restart_text}>
                <strong>{dialog.title}</strong>
                <br />
                {dialog.text}
            </p>
            {dialog.hold ? (
                <>
                    <p className={css.dialog_email} translate="no">{ask.user.email ?? ask.user.name}</p>
                    <HoldButton text={dialog.hold} doneText="Deleting..." onDone={confirm} />
                </>
            ) : (
                <div className={css.compare}>
                    <SaveCard title="On this device" summary={ask.mine} />
                    <SaveCard title={dialog.other} at={ask.other.at} summary={ask.other.summary} />
                </div>
            )}
            <div className={page.restart_buttons}>
                <button type="button" className={page.cancel_button} onClick={dropQuestion}>
                    Cancel
                </button>
                {dialog.hold ? null : (
                    <button type="button" className={page.confirm_button} onClick={confirm}>
                        {dialog.confirm}
                    </button>
                )}
            </div>
        </>
    );
}

const autoTrouble = ({ auto, user, current }) => {
    if (!auto.on) return null;
    const sync = readSync();
    const isOther = sync?.user === user.id && sync.revision !== (current?.revision ?? 0);
    return isOther ? "conflict" : auto.trouble;
};

const autoText = ({ auto, user }, trouble) => {
    if (!auto.on) return "Off. Only the Save to cloud button saves to the cloud.";
    if (trouble) return AUTO_TROUBLE[trouble] ?? "The last try didn't work. It's tried again by itself.";
    if (readSync()?.user !== user.id) return "Starts after you use Save to cloud or Load from cloud once on this device.";
    return "After every finished tournament and run, and every 5 minutes while you play. It never loads anything by itself.";
};

const askToLoad = (other) => run(mySummary, (mine) => askFirst({ type: "cloud", mine, other }));

function CloudPart({ account, busy }) {
    const { phase, user, current, usage, ban } = account;
    const lock = busy ? page.locked : "";
    const trouble = phase === "signed-in" ? autoTrouble(account) : null;

    if (phase === "idle" || phase === "loading") return <p className={page.settings_hint}>Checking your account...</p>;
    if (phase === "off") return <p className={page.settings_hint}>Cloud saves aren&apos;t set up on this website yet. You can still keep your progress in a file.</p>;
    if (phase === "offline")
        return (
            <div className={page.settings_option}>
                <p className={page.settings_hint}>The cloud can&apos;t be reached right now. Your progress on this device is safe.</p>
                <button type="button" className={page.gamble_button} onClick={refreshAccount}>
                    Try again
                </button>
            </div>
        );
    if (phase === "signed-out")
        return (
            <div className={page.settings_option}>
                <p className={page.settings_info_text}>Log in to save your progress in the cloud</p>
                <p className={page.settings_hint}>
                    Then you can continue on another device, and clearing the browser doesn&apos;t cost you anything. Other players only see something if you make your profile public. What&apos;s stored and how to delete it: <Link to="/privacy" className={css.link}>Privacy</Link>
                </p>
                <LoginBox />
            </div>
        );

    const person = (
        <div className={css.person}>
            <span className={css.person_initial} aria-hidden="true">{[...(user.name || user.email)][0].toUpperCase()}</span>
            <span className={css.person_text}>
                <span className={css.person_name} translate="no">{user.name}</span>
                <span className={css.person_email}>{user.email ?? "Account without Google"}</span>
            </span>
            <button type="button" className={`${page.cancel_button} ${lock}`} disabled={busy} onClick={() => run(signOut)}>
                Log out
            </button>
        </div>
    );

    if (phase === "banned")
        return (
            <>
                {person}
                <BanNotice ban={ban} />
            </>
        );

    return (
        <>
            {person}
            {ban ? <BanNotice ban={ban} /> : null}

            {current ? (
                <SaveCard title="Your save in the cloud" at={current.at} summary={current.summary} auto={current.auto} />
            ) : (
                <div className={`${css.card} ${css.card_empty}`}>Nothing is saved in the cloud yet.</div>
            )}

            <div className={css.buttons}>
                <button type="button" className={`${page.gamble_button} ${css.with_icon} ${lock}`} disabled={busy} onClick={() => save()}>
                    <FaCloudArrowUp aria-hidden="true" />
                    Save to cloud
                </button>
                <button
                    type="button"
                    className={`${page.gamble_button} ${css.with_icon} ${lock || (current ? "" : page.locked)}`}
                    disabled={busy || !current}
                    onClick={() => askToLoad(current)}
                >
                    <FaCloudArrowDown aria-hidden="true" />
                    Load from cloud
                </button>
            </div>

            <div className={css.usage}>
                <span className={css.bar}>
                    <span className={css.bar_fill} style={{ transform: `scaleX(${Math.min(1, usage.bytes / usage.limit)})` }} />
                </span>
                <span className={css.usage_text}>{sizeText(usage.bytes)} of {sizeText(usage.limit)} used</span>
            </div>

            <div className={css.auto} data-trouble={trouble || undefined}>
                <SettingsSwitch id="account-auto-save" label="Save automatically" hint={autoText(account, trouble)} checked={account.auto.on} onChange={setAutoSave} />
            </div>
        </>
    );
}

function DeletePart({ busy }) {
    const [ways, setWays] = useState(null);
    const [checking, setChecking] = useState(false);
    const off = busy || checking;
    const close = () => setWays(null);
    const ask = () => askFirst({ type: "delete", user: readAccount().user });

    const start = async () => {
        setChecking(true);
        await run(readWays, (found) => (found.deletable ? ask() : setWays(found)));
        setChecking(false);
    };

    return (
        <div className={page.settings_option}>
            <p className={page.settings_info_text}>Delete my account</p>
            <p className={page.settings_hint}>
                Deletes your account, your profile and all your saves in the cloud. Your progress in this browser stays. What&apos;s stored: <Link to="/privacy" className={css.link}>Privacy</Link>
            </p>
            <button type="button" className={`${page.confirm_button} ${off ? page.locked : ""}`} disabled={off} onClick={start}>
                Delete my account
            </button>
            <Dialog open={!!ways} title="Log in again" onClose={close}>
                {ways ? (
                    <LoginAgain
                        ways={ways}
                        note="Your last login is a while ago. Logging in again makes sure that nobody else deletes your account."
                        onDone={() => {
                            close();
                            ask();
                        }}
                        onClose={close}
                    />
                ) : null}
            </Dialog>
        </div>
    );
}

export function AccountTab({ inProfile = false }) {
    const account = useAccount();
    const location = useLocation();
    const { job, ask, backup, history } = account;
    const fileRef = useRef(null);
    const busy = !!job;
    const lock = busy ? page.locked : "";

    useEffect(() => {
        refreshAccount();
        return () => {
            cancelJob(["download", "import"]);
            dropQuestion();
        };
    }, []);

    const openFile = (event) => {
        const [file] = event.target.files;
        event.target.value = "";
        if (!file) return;
        run(
            () => readSaveFile(file),
            ({ slot, at, summary, mine }) => {
                if (document.querySelector("[data-account-tab]")) askFirst({ type: "file", slot, mine, other: { at, summary } });
                else forgetSaveFile(slot);
            },
        );
    };

    return (
        <div data-account-tab>
            <h3 className={page.settings_section_title}>Cloud</h3>
            <div className={css.cloud} data-known={(!!account.name && account.phase !== "banned") || undefined} data-open={(!account.name && ["idle", "loading", "signed-out"].includes(account.phase)) || undefined}>
                <CloudPart account={account} busy={busy} />
            </div>

            <div className={css.job} data-on={busy || undefined} role="status">
                <span className={css.job_text}>{busy ? STEPS[job.step] ?? STEPS[job.kind] : ""}</span>
                <span className={css.bar}>
                    <span className={css.bar_fill} style={{ transform: `scaleX(${job?.progress ?? 0})` }} />
                </span>
                <button type="button" className={css.job_cancel} disabled={!busy || ["commit", "delete"].includes(job.step)} tabIndex={busy ? 0 : -1} onClick={() => cancelJob()}>
                    Cancel
                </button>
            </div>

            <div className={page.settings_divider} />
            <h3 className={page.settings_section_title}>Save file</h3>
            <div className={page.settings_row}>
                <div className={page.settings_option}>
                    <p className={page.settings_info_text}>Download my save</p>
                    <p className={page.settings_hint}>Everything in one file: both games, both Halls of Fame, your level and your settings. No account needed.</p>
                    <button
                        type="button"
                        className={`${page.gamble_button} ${css.with_icon} ${css.at_bottom} ${lock}`}
                        disabled={busy}
                        onClick={() => run(downloadSave, ({ size }) => toast.always(`Your save file is ready (${sizeText(size)})!`, { icon: "💾", duration: 3000 }))}
                    >
                        <FaFileArrowDown aria-hidden="true" />
                        Download my save
                    </button>
                </div>
                <div className={page.settings_option}>
                    <p className={page.settings_info_text}>Load a save file</p>
                    <p className={page.settings_hint}>Opens a file you downloaded before. You see what&apos;s inside before anything is replaced.</p>
                    <button type="button" className={`${page.gamble_button} ${css.with_icon} ${css.at_bottom} ${lock}`} disabled={busy} onClick={() => fileRef.current?.click()}>
                        <FaFileArrowUp aria-hidden="true" />
                        Choose a file
                    </button>
                    <input ref={fileRef} type="file" className={css.file} aria-label="Save file" tabIndex={-1} onChange={openFile} />
                </div>
            </div>

            {backup ? (
                <>
                    <div className={page.settings_divider} />
                    <h3 className={page.settings_section_title}>Undo</h3>
                    <div className={page.settings_option}>
                        <p className={page.settings_info_text}>Your save from before the last load</p>
                        <p className={page.settings_hint}>
                            {dateText(backup.at)} · Level {numberText(backup.summary?.level)} · Season {numberText(backup.summary?.season)} · {numberText(backup.summary?.tournaments)} tournaments
                        </p>
                        <button
                            type="button"
                            className={`${page.cancel_button} ${css.with_icon} ${lock}`}
                            disabled={busy}
                            onClick={() => run(mySummary, (mine) => askFirst({ type: "undo", mine, other: backup }))}
                        >
                            <FaRotateLeft aria-hidden="true" />
                            Bring it back
                        </button>
                    </div>
                </>
            ) : null}

            {account.phase === "signed-in" && !inProfile ? (
                <>
                    <div className={page.settings_divider} />
                    <h3 className={page.settings_section_title}>Profile</h3>
                    <div className={page.settings_option}>
                        <p className={page.settings_info_text}>Show other players how far you are</p>
                        <p className={page.settings_hint}>Choose a name, a picture and a banner. Your profile is private until you make it public.</p>
                        <Link to={OWN_PAGE} state={fromHere(location)} className={`${page.gamble_button} ${css.link_button}`}>My profile</Link>
                    </div>
                </>
            ) : null}

            {history.length ? (
                <>
                    <div className={page.settings_divider} />
                    <h3 className={page.settings_section_title}>Older saves in the cloud</h3>
                    <div className={css.older}>
                        {history.map((old) => (
                            <div key={old.revision} className={css.older_row}>
                                <span className={css.older_date}>{dateText(old.at)}{old.auto ? " · automatic" : ""}</span>
                                <span className={css.older_facts}>
                                    Level {numberText(old.summary.level)} · Season {numberText(old.summary.season)}
                                </span>
                                <button type="button" className={css.older_load} disabled={busy} onClick={() => askToLoad(old)}>
                                    Load
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            ) : null}

            {account.phase === "signed-in" ? (
                <>
                    <div className={page.settings_divider} />
                    <h3 className={page.settings_section_title}>Ways to log in</h3>
                    <p className={`${page.settings_hint} ${css.ways_hint}`}>All of them open this same account. With two or more, you can still get in if you lose one.</p>
                    <WaysPart busy={busy} />
                </>
            ) : null}

            {["signed-in", "banned"].includes(account.phase) ? (
                <>
                    <div className={page.settings_divider} />
                    <h3 className={page.settings_section_title}>Delete account</h3>
                    <DeletePart busy={busy} />
                </>
            ) : null}

            <FadeOut>
                {ask && !busy ? (
                    <div className={`${page.restart_modal} ${progress.reset_dialog} ${css.dialog}`} role="alertdialog" aria-label={DIALOGS[ask.type].title} data-key-blocker data-settings-dialog>
                        <Question ask={ask} />
                    </div>
                ) : null}
            </FadeOut>
        </div>
    );
}
