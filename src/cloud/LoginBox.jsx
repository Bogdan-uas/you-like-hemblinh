import { useState } from "react";
import { FaDiscord, FaGoogle, FaKey } from "react-icons/fa6";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import { signIn, useAccount } from "./account.js";
import { ForgotBox } from "./ForgotBox.jsx";
import { hasPasskeys, logIn, logInWithPasskey, register } from "./logins.js";
import { Choice, Pane, Submit } from "./LoginParts.jsx";
import { PasswordField, StrengthMeter, UsernameField } from "./PasswordField.jsx";
import { useAction } from "./useAction.js";
import { usePasswordStrength } from "./usePasswordStrength.js";

const TABS = [
    { key: "login", label: "Log in" },
    { key: "new", label: "Create account" },
];

export function LoginBox() {
    const { discord } = useAccount();
    const [pane, setPane] = useState("login");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const { busy, run } = useAction();
    const strength = usePasswordStrength(newPassword, username);
    const hasName = username.trim().length > 2;
    const isForgot = pane === "forgot";
    const lock = busy ? page.locked : "";

    return (
        <div className={css.box}>
            <div className={css.services}>
                <button type="button" className={`${page.gamble_button} ${css.service} ${lock}`} disabled={busy} onClick={() => run(() => signIn("google"))}>
                    <FaGoogle aria-hidden="true" />
                    Continue with Google
                </button>
                {discord ? (
                    <button type="button" className={`${page.gamble_button} ${css.service} ${lock}`} disabled={busy} onClick={() => run(() => signIn("discord"))}>
                        <FaDiscord aria-hidden="true" />
                        Continue with Discord
                    </button>
                ) : null}
                {hasPasskeys() ? (
                    <button type="button" className={`${page.gamble_button} ${css.service} ${lock}`} disabled={busy} onClick={() => run(logInWithPasskey, "You're logged in!")}>
                        <FaKey aria-hidden="true" />
                        Use a passkey
                    </button>
                ) : null}
            </div>
            <p className={css.or}><span>or with a username</span></p>
            <Choice label="Log in or create an account" tabs={TABS} value={isForgot ? "login" : pane} onPick={setPane} />
            <div className={css.panes}>
                <Pane shown={pane === "login"} onSubmit={() => run(() => logIn({ username, password }), "You're logged in!")}>
                    <UsernameField value={username} onChange={setUsername} />
                    <PasswordField value={password} onChange={setPassword} />
                    <div className={css.pane_buttons}>
                        <Submit ready={hasName && !!password} busy={busy}>Log in</Submit>
                        <button type="button" className={css.text_button} onClick={() => setPane("forgot")}>Forgot your password?</button>
                    </div>
                </Pane>
                <Pane shown={pane === "new"} onSubmit={() => run(() => register({ username, password: newPassword }), "Your account is ready!")}>
                    <UsernameField value={username} onChange={setUsername} isNew />
                    <PasswordField value={newPassword} onChange={setNewPassword} isNew />
                    <StrengthMeter strength={strength} />
                    <div className={css.pane_buttons}>
                        <Submit ready={hasName && !!strength?.isEnough} busy={busy}>Create my account</Submit>
                    </div>
                </Pane>
                <div className={css.pane} data-on={isForgot || undefined} inert={!isForgot}>
                    <ForgotBox username={username} onUsername={setUsername} backLabel="Back to the login" onBack={() => setPane("login")} />
                </div>
            </div>
        </div>
    );
}
