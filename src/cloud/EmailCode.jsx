import { useEffect, useId, useRef, useState } from "react";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { Pane, Submit } from "./LoginParts.jsx";
import { useAction } from "./useAction.js";

const CODE_LENGTH = 8;
const NEXT_MAIL_MS = 30000;

const digitsOf = (text) => text.replace(/\D/g, "").slice(0, CODE_LENGTH);

const inHalves = (digits) => (digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits);

export function EmailCode({ start = "", note, sent, useLabel, onAsk, onUse, extra = null }) {
    const emailId = useId();
    const codeId = useId();
    const codeRef = useRef(null);
    const [email, setEmail] = useState(start);
    const [sentTo, setSentTo] = useState(null);
    const [code, setCode] = useState("");
    const [resting, setResting] = useState(false);
    const { busy, run } = useAction();
    const typed = email.trim();

    useEffect(() => {
        if (!resting) return undefined;
        const timer = setTimeout(() => setResting(false), NEXT_MAIL_MS);
        return () => clearTimeout(timer);
    }, [resting]);

    useEffect(() => {
        if (sentTo) codeRef.current?.focus({ preventScroll: true });
    }, [sentTo]);

    const ask = async (again) => {
        await onAsk(typed);
        setCode("");
        setResting(true);
        setSentTo(typed);
        if (again) toast.always("A new code is on its way.", { icon: "📨", duration: 2500 });
    };

    return (
        <div className={css.panes}>
            <Pane shown={!sentTo} onSubmit={() => run(() => ask(false))}>
                <div className={css.field}>
                    <label className={page.settings_info_text} htmlFor={emailId}>Email</label>
                    <input id={emailId} className={css.input} type="email" value={email} maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} onChange={(event) => setEmail(event.target.value)} />
                    <span className={css.field_note}>{note}</span>
                </div>
                <div className={css.pane_buttons}>
                    <Submit ready={/^\S+@\S+\.\S{2,}$/.test(typed)} busy={busy}>Send me a code</Submit>
                    {extra}
                </div>
            </Pane>
            <Pane shown={!!sentTo} onSubmit={() => run(() => onUse({ email: sentTo, code }))}>
                <p className={css.pane_text}>{sent} <strong className={css.sent_to} translate="no">{sentTo ?? "\u00a0"}</strong></p>
                <div className={css.field}>
                    <label className={page.settings_info_text} htmlFor={codeId}>Code from the email</label>
                    <input ref={codeRef} id={codeId} className={`${css.input} ${css.code_input}`} type="text" inputMode="numeric" value={inHalves(code)} placeholder="0000 0000" autoComplete="one-time-code" spellCheck={false} onChange={(event) => setCode(digitsOf(event.target.value))} />
                    <span className={css.field_note}>It can take a minute. Look into your spam folder too.</span>
                </div>
                <div className={css.pane_buttons}>
                    <Submit ready={code.length === CODE_LENGTH} busy={busy}>{useLabel}</Submit>
                    <button type="button" className={css.text_button} disabled={busy || resting} onClick={() => run(() => ask(true))}>Send a new code</button>
                    <button type="button" className={css.text_button} disabled={busy} onClick={() => setSentTo(null)}>Use another email</button>
                </div>
            </Pane>
        </div>
    );
}
