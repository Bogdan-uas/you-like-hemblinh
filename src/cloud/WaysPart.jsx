import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowRightFromBracket, FaAt, FaEnvelope, FaKey } from "react-icons/fa6";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { Dialog } from "../pages/PlayersPage/Dialog.jsx";
import { connect, refreshAccount, useAccount } from "./account.js";
import { EmailCode } from "./EmailCode.jsx";
import { ForgotBox } from "./ForgotBox.jsx";
import { LoginAgain } from "./LoginAgain.jsx";
import { addPasskey, addPassword, askEmailCode, changePassword, confirmEmail, hasPasskeys, logOutOthers, newRecoveryCode, readWays, removeEmail, removeWay } from "./logins.js";
import { Pane } from "./LoginParts.jsx";
import { errorText } from "./messages.js";
import { CurrentPasswordField, PasswordField, RepeatField, StrengthMeter, UsernameField } from "./PasswordField.jsx";
import { SERVICES } from "./services.jsx";
import { usePasswordStrength } from "./usePasswordStrength.js";

const dayText = (at) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const REMOVALS = {
    google: "You can't log in with Google anymore, and your email address is deleted from your account. Devices that logged in with Google are logged out.",
    discord: "You can't log in with Discord anymore. Devices that logged in with Discord are logged out.",
    password: "Your username, your password and your recovery code are deleted. Devices that logged in with them are logged out.",
    email: "You can't get a code by email anymore if you forget your password. Your recovery code still works.",
    passkey: "You can't log in with this passkey anymore. Delete it on your device too, or it still offers it to you.",
};

const FormEnd = ({ ready, onCancel }) => (
    <div className={css.dialog_end}>
        <button type="button" className={page.cancel_button} onClick={onCancel}>Cancel</button>
        <button type="submit" className={`${page.gamble_button} ${ready ? "" : page.locked}`} disabled={!ready}>Save the password</button>
    </div>
);

function NewPassword({ busy, onAdd, onCancel }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const strength = usePasswordStrength(password, username);
    return (
        <form
            className={css.form}
            onSubmit={(event) => {
                event.preventDefault();
                onAdd({ username, password });
            }}
        >
            <UsernameField value={username} onChange={setUsername} isNew />
            <PasswordField value={password} onChange={setPassword} isNew />
            <StrengthMeter strength={strength} />
            <FormEnd ready={!!strength?.isEnough && username.trim().length > 2 && !busy} onCancel={onCancel} />
        </form>
    );
}

function ChangePassword({ name, email, busy, onChange, onCancel }) {
    const [forgot, setForgot] = useState(false);
    const [current, setCurrent] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [password, setPassword] = useState("");
    const [again, setAgain] = useState("");
    const strength = usePasswordStrength(password, name);
    return (
        <div className={css.panes}>
            <Pane shown={!forgot} onSubmit={() => onChange({ current, password })}>
                <input type="text" autoComplete="username" value={name} readOnly hidden />
                <CurrentPasswordField value={current} onChange={setCurrent} onChecked={setIsChecked} />
                <button type="button" className={`${css.text_button} ${css.forgot_link}`} onClick={() => setForgot(true)}>Forgot your password?</button>
                <PasswordField label="New password" value={password} onChange={setPassword} isNew />
                <StrengthMeter strength={strength} />
                <RepeatField value={again} wanted={password} onChange={setAgain} />
                <p className={css.field_note}>This logs out all your other devices.</p>
                <FormEnd ready={isChecked && !!strength?.isEnough && again === password && !busy} onCancel={onCancel} />
            </Pane>
            <div className={css.pane} data-on={forgot || undefined} inert={!forgot}>
                <ForgotBox name={name} email={email} backLabel="Back" onBack={() => setForgot(false)} />
            </div>
        </div>
    );
}

const Way = ({ icon, name, detail, children }) => (
    <div className={css.way}>
        <span className={css.way_icon}>{icon}</span>
        <span className={css.way_text}>
            <span className={css.way_name}>{name}</span>
            <span className={css.way_detail}>{detail}</span>
        </span>
        <span className={css.way_buttons}>{children}</span>
    </div>
);

const likelyWays = ({ name, email }) => ({ google: email ? { at: 0 } : null, discord: null, password: email ? null : { name, email: null }, passkeys: [], others: 0 });

const TITLES = { again: "Log in again", password: "Username and password", code: "New recovery code", email: "Email for a forgotten password", remove: "Remove this way to log in?", removeEmail: "Remove your email?" };

export function WaysPart({ busy: locked }) {
    const { user, discord, mail, waysRound } = useAccount();
    const [found, setFound] = useState(null);
    const [failed, setFailed] = useState(false);
    const [dialog, setDialog] = useState(null);
    const [busy, setBusy] = useState(false);
    const nextRef = useRef(null);
    const ways = found ?? likelyWays(user);
    const lock = busy || locked ? page.locked : "";
    const off = busy || locked;

    const load = useCallback(async () => {
        try {
            setFound(await readWays());
            setFailed(false);
        } catch (error) {
            if (error.code === "signed-out") refreshAccount();
            setFailed(true);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load, user.id, waysRound]);

    const close = () => {
        nextRef.current = null;
        setDialog(null);
    };

    const act = async (action, done) => {
        setBusy(true);
        try {
            await action();
            setDialog(null);
            await load();
            if (done) toast.always(done, { icon: "🔑", duration: 3000 });
        } catch (error) {
            if (error.code === "login-again") {
                nextRef.current = () => act(action, done);
                setDialog({ type: "again" });
            } else if (error.code !== "cancelled") toast.error(errorText(error), { duration: 6000 });
            if (error.code === "signed-out") refreshAccount();
            if (!error.code) console.error(error);
        }
        setBusy(false);
    };

    const start = (next) => {
        if (ways.fresh) {
            next();
            return;
        }
        nextRef.current = next;
        setDialog({ type: "again" });
    };

    const goOn = async () => {
        await load();
        const next = nextRef.current;
        close();
        next?.();
    };

    const { password, passkeys } = ways;
    const count = [ways.google, ways.discord, password].filter(Boolean).length + passkeys.length;
    const isLast = count < 2;
    const remove = (way, name, id = null) => start(() => setDialog({ type: "remove", way, name, id }));
    const removeButton = (way, name, id) => (
        <button
            type="button"
            className={`${css.text_button} ${css.danger}`}
            disabled={off || isLast || (way === "google" && ways.needsGoogle)}
            title={isLast ? "This is your only way to log in." : way === "google" && ways.needsGoogle ? "The admin page needs it." : undefined}
            onClick={() => remove(way, name, id)}
        >
            Remove
        </button>
    );

    return (
        <div className={css.ways} data-waiting={!found || undefined}>
            {found ? null : (
                <div className={css.ways_wait}>
                    {failed ? (
                        <button type="button" className={page.gamble_button} onClick={load}>Try again</button>
                    ) : (
                        <p className={page.settings_hint}>Checking your ways to log in...</p>
                    )}
                </div>
            )}
            {SERVICES.filter(({ way }) => way === "google" || ways[way] || discord).map(({ way, name, icon }) => (
                <Way key={way} icon={icon} name={name} detail={ways[way] ? `Connected since ${dayText(ways[way].at)}` : "Not connected"}>
                    {ways[way] ? removeButton(way, name) : (
                        <button type="button" className={`${page.gamble_button} ${lock}`} disabled={off} onClick={() => start(() => act(() => connect(way)))}>Connect</button>
                    )}
                </Way>
            ))}
            <Way icon={<FaAt aria-hidden="true" />} name="Username and password" detail={password ? <>Username: <strong translate="no">{password.name}</strong></> : "Not set up"}>
                {password ? (
                    <>
                        <button type="button" className={css.text_button} disabled={off} onClick={() => setDialog({ type: "password" })}>Change password</button>
                        <button type="button" className={css.text_button} disabled={off} onClick={() => start(() => setDialog({ type: "code" }))}>New recovery code</button>
                        {removeButton("password", "Username and password")}
                    </>
                ) : (
                    <button type="button" className={`${page.gamble_button} ${lock}`} disabled={off} onClick={() => start(() => setDialog({ type: "password" }))}>Set up</button>
                )}
            </Way>
            {password && mail ? (
                <Way icon={<FaEnvelope aria-hidden="true" />} name="Email for a forgotten password" detail={password.email ? <span translate="no">{password.email}</span> : user.email ? <><span translate="no">{user.email}</span> (from Google)</> : "Not added yet"}>
                    {password.email || user.email ? (
                        <button type="button" className={css.text_button} disabled={off} onClick={() => start(() => setDialog({ type: "email" }))}>{password.email ? "Change" : "Use another one"}</button>
                    ) : (
                        <button type="button" className={`${page.gamble_button} ${lock}`} disabled={off} onClick={() => start(() => setDialog({ type: "email" }))}>Add</button>
                    )}
                    {password.email ? <button type="button" className={`${css.text_button} ${css.danger}`} disabled={off} onClick={() => start(() => setDialog({ type: "removeEmail", way: "email" }))}>Remove</button> : null}
                </Way>
            ) : null}
            {passkeys.map(({ id, name, at }) => (
                <Way key={id} icon={<FaKey aria-hidden="true" />} name={<>Passkey{name ? <> · <span translate="no">{name}</span></> : null}</>} detail={`Added on ${dayText(at)}`}>
                    {removeButton("passkey", "Passkey", id)}
                </Way>
            ))}
            {hasPasskeys() ? (
                <Way icon={<FaKey aria-hidden="true" />} name={passkeys.length ? "Another passkey" : "Passkey"} detail="Your fingerprint, your face or the PIN of your device">
                    <button type="button" className={`${page.gamble_button} ${lock}`} disabled={off} onClick={() => start(() => act(() => addPasskey(password?.name ?? user.name), "Your passkey is ready!"))}>Add</button>
                </Way>
            ) : null}
            <Way
                icon={<FaArrowRightFromBracket aria-hidden="true" />}
                name="Your other devices"
                detail={ways.others > 1 ? `Logged in on ${ways.others} other devices` : ways.others ? "Logged in on one other device" : "Not logged in anywhere else"}
            >
                <button type="button" className={css.text_button} disabled={off || !ways.others} onClick={() => act(logOutOthers, "Your other devices are logged out!")}>Log them out</button>
            </Way>

            <Dialog open={!!dialog} title={dialog ? (dialog.type === "password" && password ? "Change password" : TITLES[dialog.type]) : ""} onClose={close}>
                {dialog?.type === "again" ? (
                    <LoginAgain ways={ways} note="Your last login is a while ago. Logging in again makes sure that nobody else changes how you log in." onDone={goOn} onClose={close} />
                ) : dialog?.type === "password" ? (
                    password ? (
                        <ChangePassword name={password.name} email={password.email ?? user.email ?? ""} busy={busy} onChange={(values) => act(() => changePassword(values), "Your new password is saved!")} onCancel={close} />
                    ) : (
                        <NewPassword busy={busy} onAdd={(values) => act(() => addPassword(values))} onCancel={close} />
                    )
                ) : dialog?.type === "email" ? (
                    <EmailCode
                        note="If you forget your password, you can get a code there. Other players never see it."
                        sent="The code is on its way to"
                        useLabel="Save this email"
                        onAsk={askEmailCode}
                        onUse={async (values) => {
                            await confirmEmail(values);
                            setDialog(null);
                            await load();
                            toast.always("Your email is added!", { icon: "📨", duration: 3000 });
                        }}
                        extra={<button type="button" className={css.text_button} onClick={close}>Cancel</button>}
                    />
                ) : dialog?.type === "code" ? (
                    <>
                        <p className={css.pane_text}>You get a new code, and the old one stops working right away.</p>
                        <div className={css.dialog_end}>
                            <button type="button" className={page.cancel_button} onClick={close}>Cancel</button>
                            <button type="button" className={`${page.gamble_button} ${lock}`} disabled={off} onClick={() => act(newRecoveryCode)}>Get a new code</button>
                        </div>
                    </>
                ) : dialog?.type === "remove" || dialog?.type === "removeEmail" ? (
                    <>
                        <p className={css.pane_text}>{REMOVALS[dialog.way]}</p>
                        <div className={css.dialog_end}>
                            <button type="button" className={page.cancel_button} onClick={close}>Cancel</button>
                            <button type="button" className={`${page.confirm_button} ${lock}`} disabled={off} onClick={() => act(() => (dialog.way === "email" ? removeEmail() : removeWay(dialog).then(refreshAccount)), "It's removed.")}>Remove</button>
                        </div>
                    </>
                ) : null}
            </Dialog>
        </div>
    );
}
