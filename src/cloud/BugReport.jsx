import { useEffect, useRef, useState } from "react";
import { FaImage } from "react-icons/fa6";
import account from "./Account.module.css";
import css from "../pages/PlayersPage/Players.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { Dialog } from "../pages/PlayersPage/Dialog.jsx";
import { readErrors } from "../errorNotes.js";
import { language } from "../i18n/language.js";
import { askServer, useAccount } from "./account.js";
import { BUG_KINDS } from "./bugKinds.js";
import { errorText } from "./messages.js";
import { openScreenshot, textOfScreenshot } from "./screenshot.js";

const LEAST_TEXT = 5;
const MOST_TEXT = 1000;

const TROUBLE = {
    offline: "Your report couldn't be sent, there's no connection. Your text stays here, so you can try again.",
    server: "Your report couldn't be sent. Your text stays here, please try again later.",
    "not-set-up": "Bug reports don't work on this website yet.",
};

const EMPTY = { kind: null, text: "", picture: null };

let draft = EMPTY;

const detailsNow = () => ({
    page: window.location.pathname,
    title: document.title,
    language,
    screen: `${window.innerWidth} x ${window.innerHeight}, ${window.devicePixelRatio}x`,
    browser: navigator.userAgent,
    version: import.meta.env.SITE_VERSION,
    errors: readErrors(),
});

function BugForm({ onClose }) {
    const [{ kind, text, picture }, setReport] = useState(draft);
    const [sending, setSending] = useState(false);
    const [adding, setAdding] = useState(false);
    const fileRef = useRef(null);
    const addRef = useRef(null);
    const { name } = useAccount();
    const ready = kind && text.trim().length >= LEAST_TEXT && !sending && !adding;

    const change = (patch) => {
        draft = { ...draft, ...patch };
        setReport(draft);
    };

    const setPicture = (next) => {
        if (draft.picture) URL.revokeObjectURL(draft.picture.url);
        change({ picture: next });
    };

    const add = async (file) => {
        if (!file || adding || sending) return;
        setAdding(true);
        try {
            setPicture(await openScreenshot(file));
        } catch (error) {
            toast.error(errorText(error), { duration: 6000 });
        }
        setAdding(false);
    };

    useEffect(() => {
        addRef.current = add;
    });

    useEffect(() => {
        const onPaste = (event) => {
            const file = [...(event.clipboardData?.files ?? [])].find(({ type }) => type.startsWith("image/"));
            if (!file) return;
            event.preventDefault();
            addRef.current(file);
        };
        document.addEventListener("paste", onPaste);
        return () => document.removeEventListener("paste", onPaste);
    }, []);

    const send = async (event) => {
        event.preventDefault();
        if (!ready) return;
        setSending(true);
        try {
            const shot = picture ? { picture: await textOfScreenshot(picture) } : {};
            const saved = await askServer("bugs", { method: "POST", headers: { "Content-Type": "application/json", "x-cloud-save": "1" }, body: JSON.stringify({ kind, text, ...detailsNow(), ...shot }), signal: AbortSignal.timeout(60000) });
            if (picture) URL.revokeObjectURL(picture.url);
            draft = EMPTY;
            if (saved.picture === false) toast.always("Your bug report has arrived, but without the screenshot. There are too many of them right now.", { icon: "🐛", duration: 6000 });
            else toast.always("Thank you! Your bug report has arrived.", { icon: "🐛", duration: 3500 });
            onClose();
        } catch (error) {
            toast.error(TROUBLE[error.code] ?? errorText(error), { duration: 6000 });
            setSending(false);
        }
    };

    return (
        <form className={css.dialog_form} data-settings-dialog data-bug-form onSubmit={send}>
            <div className={css.reasons} role="radiogroup" aria-label="What's wrong?">
                {BUG_KINDS.map(({ key, label, hint }) => (
                    <label key={key} className={css.reason} data-on={kind === key || undefined}>
                        <input type="radio" name="bug" value={key} checked={kind === key} onChange={() => change({ kind: key })} />
                        <span className={css.reason_text}>
                            <strong>{label}</strong>
                            <span>{hint}</span>
                        </span>
                    </label>
                ))}
            </div>
            <label className={css.report_more}>
                <span>What happened, and what did you do right before it?</span>
                <textarea className={css.textarea} rows={4} maxLength={MOST_TEXT} value={text} onChange={(event) => change({ text: event.target.value })} />
            </label>
            <div className={account.shot}>
                {picture ? <img className={account.shot_picture} src={picture.url} alt="Your screenshot" /> : <span className={account.shot_picture} aria-hidden="true"><FaImage /></span>}
                <div className={`${css.dialog_note} ${account.shot_notes}`}>
                    <p data-off={!!picture || undefined}>
                        <span>A screenshot helps a lot, but you don&apos;t have to add one.</span> <span className={account.shot_paste}>You can also paste it with Ctrl+V.</span>
                    </p>
                    <p data-off={!picture || undefined}>Make sure it shows nothing private.</p>
                </div>
                <button type="button" className={`${page.gamble_button} ${adding || sending ? page.locked : ""}`} disabled={adding || sending} onClick={() => (picture ? setPicture(null) : fileRef.current.click())}>{picture ? "Remove" : "Add"}</button>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className={css.file}
                    aria-label="Add a screenshot"
                    tabIndex={-1}
                    onChange={(event) => {
                        add(event.target.files[0]);
                        event.target.value = "";
                    }}
                />
            </div>
            <p className={css.dialog_note}>
                The page you&apos;re on, your language, your browser, the size of its window and the last error messages of the website are sent too, so the bug is easier to find.
            </p>
            <p className={css.dialog_note}>{name ? "The owner of the website sees that it came from your account and can answer you." : "You don't need an account for this, but only with one you can get an answer."}</p>
            <div className={css.dialog_buttons}>
                <button type="button" className={page.cancel_button} onClick={onClose}>Cancel</button>
                <button type="submit" className={`${page.gamble_button} ${ready ? "" : page.locked}`} disabled={!ready}>{sending ? "Sending..." : "Send the bug report"}</button>
            </div>
        </form>
    );
}

export function BugReport({ open, onClose }) {
    return (
        <Dialog open={open} title="Report a bug" onClose={onClose}>
            <BugForm onClose={onClose} />
        </Dialog>
    );
}
