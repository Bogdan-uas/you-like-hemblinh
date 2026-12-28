import { useState } from "react";
import { FaKey } from "react-icons/fa6";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { problem, readAccount, refreshAccount, signIn } from "./account.js";
import { confirmPassword, hasPasskeys, logInWithPasskey } from "./logins.js";
import { errorText } from "./messages.js";
import { PasswordField } from "./PasswordField.jsx";
import { SERVICES } from "./services.jsx";

export function LoginAgain({ ways, note, onDone, onClose }) {
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const lock = busy ? page.locked : "";

    const again = async (action) => {
        const id = readAccount().user?.id;
        setBusy(true);
        try {
            await action();
            await refreshAccount();
            if (readAccount().user?.id !== id) throw problem("switched");
            await onDone();
        } catch (error) {
            if (error.code !== "cancelled") toast.error(errorText(error), { duration: 6000 });
            if (!error.code) console.error(error);
            if (error.code === "switched") onClose();
            setBusy(false);
        }
    };

    return (
        <>
            <p className={css.pane_text}>{note}</p>
            {ways.password ? (
                <form
                    className={css.form}
                    onSubmit={(event) => {
                        event.preventDefault();
                        again(() => confirmPassword(password));
                    }}
                >
                    <input type="text" autoComplete="username" value={ways.password.name} readOnly hidden />
                    <PasswordField value={password} onChange={setPassword} autoFocus />
                    <button type="submit" className={`${page.gamble_button} ${password ? lock : page.locked}`} disabled={!password || busy}>Log in</button>
                </form>
            ) : null}
            <div className={css.services}>
                {ways.passkeys.length && hasPasskeys() ? (
                    <button type="button" className={`${page.gamble_button} ${css.service} ${lock}`} disabled={busy} onClick={() => again(logInWithPasskey)}>
                        <FaKey aria-hidden="true" />
                        Use a passkey
                    </button>
                ) : null}
                {SERVICES.filter(({ way }) => ways[way]).map(({ way, name, icon }) => (
                    <button key={way} type="button" className={`${page.gamble_button} ${css.service} ${lock}`} disabled={busy} onClick={() => again(() => signIn(way))}>
                        {icon}
                        {way === "google" ? "Continue with Google" : way === "discord" ? "Continue with Discord" : name}
                    </button>
                ))}
            </div>
        </>
    );
}
