import { useEffect, useState } from "react";
import { FaCheck, FaCopy, FaFileArrowDown } from "react-icons/fa6";
import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { Dialog } from "../pages/PlayersPage/Dialog.jsx";
import { tr } from "../i18n/translate.js";
import { noteWays, showRecovery, useAccount } from "./account.js";
import { EmailCode } from "./EmailCode.jsx";
import { askEmailCode, confirmEmail } from "./logins.js";

const saveAsFile = ({ name, code }) => {
    const text = ["You like gambling?", "", `${tr("Username")}: ${name}`, `${tr("Recovery code")}: ${code}`, "", window.location.origin, ""].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "you-like-gambling-recovery-code.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
};

function Content({ recovery, kept, setKept, onClose }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(recovery.code);
            setCopied(true);
        } catch {
            toast.error("Copying didn't work. Please write the code down.", { duration: 4000 });
        }
    };

    return (
        <>
            <p className={css.pane_text}>If you ever forget your password, this code brings your account back. It&apos;s shown just this once, so save it now and keep it to yourself.</p>
            <p className={css.recovery_name}>Username: <strong translate="no">{recovery.name}</strong></p>
            <p className={css.recovery_code} translate="no" data-recovery-code>
                {recovery.code.split("-").map((part, i) => <span key={i}>{part}</span>)}
            </p>
            <div className={css.pane_buttons}>
                <button type="button" className={`${page.gamble_button} ${css.service}`} onClick={copy}>
                    {copied ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
                    Copy the code
                </button>
                <button type="button" className={`${page.gamble_button} ${css.service}`} onClick={() => saveAsFile(recovery)}>
                    <FaFileArrowDown aria-hidden="true" />
                    Save as a file
                </button>
            </div>
            <label className={css.kept}>
                <input type="checkbox" checked={kept} onChange={(event) => setKept(event.target.checked)} />
                I saved my recovery code
            </label>
            <div className={css.dialog_end}>
                <button type="button" className={`${page.gamble_button} ${kept ? "" : page.locked}`} disabled={!kept} onClick={onClose}>
                    Done
                </button>
            </div>
        </>
    );
}

function AddEmail({ onClose }) {
    return (
        <>
            <p className={css.pane_text}>Then you can also get a code by email if you ever forget your password. You don&apos;t have to, and other players never see it.</p>
            <EmailCode
                note="It's only used for these codes."
                sent="The code is on its way to"
                useLabel="Add this email"
                onAsk={askEmailCode}
                onUse={async (values) => {
                    await confirmEmail(values);
                    noteWays();
                    toast.always("Your email is added!", { icon: "📨", duration: 3000 });
                    onClose();
                }}
                extra={<button type="button" className={css.text_button} onClick={onClose}>Not now</button>}
            />
        </>
    );
}

export function RecoveryCode() {
    const { recovery } = useAccount();
    const [kept, setKept] = useState(false);
    const [isAsking, setIsAsking] = useState(false);

    useEffect(() => {
        if (!recovery || isAsking) return undefined;
        const warn = (event) => event.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [recovery, isAsking]);

    const close = () => {
        showRecovery(null);
        setKept(false);
        setIsAsking(false);
    };

    const next = () => {
        if (isAsking) close();
        else if (kept && recovery?.askEmail) setIsAsking(true);
        else if (kept) close();
    };

    return (
        <Dialog open={!!recovery} title={isAsking ? "Add your email?" : "Your recovery code"} onClose={next}>
            {!recovery ? null : isAsking ? <AddEmail onClose={close} /> : <Content recovery={recovery} kept={kept} setKept={setKept} onClose={next} />}
        </Dialog>
    );
}
