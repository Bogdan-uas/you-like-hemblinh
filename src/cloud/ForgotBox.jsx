import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import { useAccount } from "./account.js";
import { CONTACT_EMAIL } from "./contact.js";
import { EmailCode } from "./EmailCode.jsx";
import { askMailCode, getMailLink, getResetLink } from "./logins.js";
import { Choice, Pane, Submit } from "./LoginParts.jsx";
import { UsernameField } from "./PasswordField.jsx";
import { useAction } from "./useAction.js";

const WAYS = [
    { key: "code", label: "Recovery code" },
    { key: "email", label: "Email" },
];

export function ForgotBox({ name = null, username, onUsername, email = "", backLabel = null, onBack }) {
    const { mail } = useAccount();
    const navigate = useNavigate();
    const codeId = useId();
    const [by, setBy] = useState("code");
    const [code, setCode] = useState("");
    const { busy, run } = useAction();
    const user = name ?? username;
    const isMail = mail && by === "email";
    const back = backLabel ? <button type="button" className={css.text_button} onClick={onBack}>{backLabel}</button> : null;

    return (
        <div className={css.forgot}>
            <p className={css.pane_text}>{mail ? "How do you want to get back in?" : "Your recovery code opens a one-time link, where you choose a new password. You got the code when you created your account."}</p>
            {mail ? <Choice label="How do you want to get back in?" tabs={WAYS} value={by} onPick={setBy} /> : null}
            <div className={css.panes}>
                <Pane shown={!isMail} onSubmit={() => run(async () => navigate(await getResetLink({ username: user, code })))}>
                    {name ? null : <UsernameField value={username} onChange={onUsername} />}
                    <div className={css.field}>
                        <label className={page.settings_info_text} htmlFor={codeId}>Recovery code</label>
                        <input
                            id={codeId}
                            className={`${css.input} ${css.code_input}`}
                            type="text"
                            value={code}
                            maxLength={40}
                            placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
                            autoComplete="off"
                            autoCapitalize="characters"
                            spellCheck={false}
                            onChange={(event) => setCode(event.target.value)}
                        />
                    </div>
                    <div className={css.pane_buttons}>
                        <Submit ready={user.trim().length > 2 && code.replace(/[^a-z0-9]/gi, "").length === 20} busy={busy}>Continue</Submit>
                        {back}
                    </div>
                </Pane>
                {mail ? (
                    <div className={css.pane} data-on={isMail || undefined} inert={!isMail}>
                        <EmailCode
                            start={email}
                            note="You get a code by email. It works with the email you added to your account, or with the one of your Google login."
                            sent="If this email belongs to an account, the code is on its way to"
                            useLabel="Continue"
                            onAsk={askMailCode}
                            onUse={async (values) => navigate(await getMailLink(values))}
                            extra={back}
                        />
                    </div>
                ) : null}
            </div>
            <p className={css.pane_text}>Nothing works? Write to <a className={css.link} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        </div>
    );
}
