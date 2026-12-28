import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import css from "./ResetPasswordPage.module.css";
import login from "../../cloud/Login.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import { pageScrollTo } from "../../components/PageScrollbar/scrollLock.js";
import { refreshAccount } from "../../cloud/account.js";
import { ForgotBox } from "../../cloud/ForgotBox.jsx";
import { readResetLink, resetPassword } from "../../cloud/logins.js";
import { errorText } from "../../cloud/messages.js";
import { OWN_PAGE } from "../../cloud/ownPage.js";
import { PasswordField, RepeatField, StrengthMeter } from "../../cloud/PasswordField.jsx";
import { usePasswordStrength } from "../../cloud/usePasswordStrength.js";

function NewPassword({ token, name, onDone, onOver }) {
    const [password, setPassword] = useState("");
    const [again, setAgain] = useState("");
    const [busy, setBusy] = useState(false);
    const strength = usePasswordStrength(password, name);
    const ready = !!strength?.isEnough && again === password && !busy;

    const save = async (event) => {
        event.preventDefault();
        if (!ready) return;
        setBusy(true);
        try {
            await resetPassword({ token, password });
            onDone();
        } catch (error) {
            toast.error(errorText(error), { duration: 7000 });
            setBusy(false);
            if (error.code === "link-over") onOver();
        }
    };

    return (
        <form className={login.form} onSubmit={save}>
            <p className={login.pane_text}>Choose a new password for <strong translate="no">{name}</strong>. Afterwards you get a new recovery code, and all your devices are logged out except this one.</p>
            <input type="text" autoComplete="username" value={name} readOnly hidden />
            <PasswordField label="New password" value={password} onChange={setPassword} isNew autoFocus />
            <StrengthMeter strength={strength} />
            <RepeatField value={again} wanted={password} onChange={setAgain} />
            <button type="submit" className={`${page.gamble_button} ${ready ? "" : page.locked}`} disabled={!ready}>Save the password</button>
        </form>
    );
}

export default function ResetPasswordPage() {
    useGlobalTips();
    const { hash } = useLocation();
    const navigate = useNavigate();
    const token = hash.slice(1);
    const [link, setLink] = useState({ token: null, name: null, error: null });
    const [done, setDone] = useState(false);
    const [tries, setTries] = useState(0);
    const [username, setUsername] = useState("");

    useEffect(() => {
        pageScrollTo(0);
        refreshAccount();
    }, []);

    useEffect(() => {
        if (!token) return undefined;
        let alive = true;
        readResetLink(token).then(
            ({ name }) => alive && setLink({ token, name, error: null }),
            (error) => alive && setLink({ token, name: null, error }),
        );
        return () => {
            alive = false;
        };
    }, [token, tries]);

    const onDone = () => {
        setDone(true);
        navigate("/reset-password", { replace: true });
    };

    const isOver = link.error?.code === "link-over";
    const isWaiting = !!token && link.token !== token;

    return (
        <article className={css.reset} data-reset-page>
            <h1 className={css.title}>New password</h1>
            <div className={css.card}>
                {done && !token ? (
                    <>
                        <p className={login.pane_text}>Your new password is saved, and you&apos;re logged in!</p>
                        <div className={login.pane_buttons}>
                            <Link to={`${OWN_PAGE}/settings`} className={`${page.gamble_button} ${css.link}`}>Account & Settings</Link>
                            <Link to="/" className={`${page.cancel_button} ${css.link}`}>Home page</Link>
                        </div>
                    </>
                ) : isWaiting ? (
                    <p className={login.pane_text}>Checking your link...</p>
                ) : token && link.name ? (
                    <NewPassword key={token} token={token} name={link.name} onDone={onDone} onOver={() => setTries(tries + 1)} />
                ) : token && !isOver ? (
                    <>
                        <p className={login.pane_text}>{errorText(link.error)}</p>
                        <button type="button" className={page.gamble_button} onClick={() => setTries(tries + 1)}>Try again</button>
                    </>
                ) : (
                    <>
                        {isOver ? <p className={css.over}>{errorText(link.error)}</p> : null}
                        <ForgotBox username={username} onUsername={setUsername} />
                    </>
                )}
            </div>
        </article>
    );
}
