import { useEffect, useState } from "react";
import { FaFlag, FaGoogle } from "react-icons/fa6";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { refreshAccount, signIn, useAccount } from "../../cloud/account.js";
import { errorText } from "../../cloud/messages.js";
import { reportPlayer } from "../../cloud/profile.js";
import { Dialog } from "./Dialog.jsx";

const REASONS = [
    { key: "cheating", label: "Cheating", hint: "The numbers can't be real." },
    { key: "picture", label: "Bad picture", hint: "The uploaded picture doesn't belong here." },
    { key: "banner", label: "Bad banner", hint: "The uploaded banner doesn't belong here." },
    { key: "name", label: "Bad name", hint: "The name is insulting or pretends to be someone else." },
    { key: "other", label: "Something else", hint: "Please explain it below." },
];

const MOST_TEXT = 300;

const tell = (error) => toast.error(errorText(error), { duration: 6000 });

function ReportForm({ slug, uploads, onClose }) {
    const [reason, setReason] = useState(null);
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const ready = reason && (reason !== "other" || text.trim()) && !sending;

    const send = async (event) => {
        event.preventDefault();
        if (!ready) return;
        setSending(true);
        try {
            await reportPlayer({ slug, reason, text });
            toast.always("Thank you! Your report will be checked.", { icon: "🚩", duration: 3500 });
            onClose();
        } catch (error) {
            tell(error);
            if (error.code === "already-reported") onClose();
            setSending(false);
        }
    };

    return (
        <form className={css.dialog_form} onSubmit={send}>
            <p className={css.dialog_text}>What&apos;s wrong? The player never finds out who reported it.</p>
            <div className={css.reasons} role="radiogroup" aria-label="Reason">
                {REASONS.filter(({ key }) => !Object.hasOwn(uploads, key) || uploads[key]).map(({ key, label, hint }) => (
                    <label key={key} className={css.reason} data-on={reason === key || undefined}>
                        <input type="radio" name="reason" value={key} checked={reason === key} onChange={() => setReason(key)} />
                        <span className={css.reason_text}>
                            <strong>{label}</strong>
                            <span>{hint}</span>
                        </span>
                    </label>
                ))}
            </div>
            <label className={css.report_more}>
                <span>{reason === "other" ? "What happened?" : "Anything else? (optional)"}</span>
                <textarea className={css.textarea} rows={3} maxLength={MOST_TEXT} value={text} onChange={(event) => setText(event.target.value)} />
            </label>
            <div className={css.dialog_buttons}>
                <button type="button" className={page.cancel_button} onClick={onClose}>Cancel</button>
                <button type="submit" className={`${page.confirm_button} ${ready ? "" : page.locked}`} disabled={!ready}>{sending ? "Sending..." : "Send the report"}</button>
            </div>
        </form>
    );
}

export function ReportButton({ slug, name, uploads }) {
    const [open, setOpen] = useState(false);
    const { phase } = useAccount();
    const close = () => setOpen(false);

    useEffect(() => {
        if (open && phase === "idle") refreshAccount();
    }, [open, phase]);

    return (
        <>
            <button type="button" className={`${page.gamble_button} ${css.with_icon} ${css.report_button}`} onClick={() => setOpen(true)}>
                <FaFlag aria-hidden="true" />
                Report
            </button>
            <Dialog open={open} title={`Report ${name}`} onClose={close}>
                {phase === "signed-in" ? (
                    <ReportForm slug={slug} uploads={uploads} onClose={close} />
                ) : (
                    <>
                        <p className={css.dialog_text}>
                            {phase === "signed-out" ? "Log in first, then you can report this player." : phase === "banned" ? errorText({ code: "banned" }) : ["off", "offline"].includes(phase) ? errorText({ code: phase === "off" ? "not-set-up" : phase }) : "Checking your account..."}
                        </p>
                        <div className={css.dialog_buttons}>
                            <button type="button" className={page.cancel_button} onClick={close}>Cancel</button>
                            {phase === "signed-out" ? (
                                <button type="button" className={`${page.gamble_button} ${css.with_icon}`} onClick={() => signIn().catch(tell)}>
                                    <FaGoogle aria-hidden="true" />
                                    Continue with Google
                                </button>
                            ) : null}
                        </div>
                    </>
                )}
            </Dialog>
        </>
    );
}
