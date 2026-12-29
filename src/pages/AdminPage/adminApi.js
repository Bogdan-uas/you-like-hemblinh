import { createContext, use, useCallback, useEffect, useState } from "react";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { askServer } from "../../cloud/account.js";
import { errorText } from "../../cloud/messages.js";

const TEXTS = {
    "no-bug": "This bug report isn't there anymore. Reload the page.",
    "no-answer": "Write an answer first.",
    "no-reader": "This report has no account behind it anymore, so nobody would get the answer.",
    "many-answers": "This report has 50 messages of yours already.",
    "bad-reason": "Write a reason with 3 to 200 letters. The player sees it.",
    "bad-ban": "This ban doesn't work. Reload the page and try again.",
    "own-account": "That's your own account, so this isn't possible here.",
    "already-undone": "This was already undone.",
    "cant-undo": "This can't be undone.",
    "no-password": "This account has no username and password, so there's no password to replace.",
    "no-ban": "This ban is over already.",
    "needs-save": "This player never saved to the cloud, so there are no numbers to correct.",
    "no-player": "This account doesn't exist anymore.",
};

export const GateContext = createContext({ onGate: () => {} });

export const adminError = (error) => TEXTS[error?.code] ?? errorText(error);

export const readAdmin = (path) => askServer(`admin/${path}`);

export const sendAdmin = (path, body = {}) =>
    askServer(`admin/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "x-cloud-save": "1" }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });

export const isGate = (error) => ["login-again", "not-found", "signed-out"].includes(error?.code);

export const useAdminData = (path) => {
    const { onGate } = use(GateContext);
    const [result, setResult] = useState({ path: null, data: null, error: null });
    const [tries, setTries] = useState(0);

    useEffect(() => {
        let alive = true;
        readAdmin(path).then(
            (data) => alive && setResult({ path, data, error: null }),
            (error) => {
                if (!alive) return;
                if (isGate(error)) onGate(error.code);
                else setResult({ path, data: null, error });
            },
        );
        return () => {
            alive = false;
        };
    }, [path, tries, onGate]);

    const reload = useCallback(() => setTries((count) => count + 1), []);
    const setData = useCallback((data) => setResult((now) => ({ ...now, data: typeof data === "function" ? data(now.data) : data })), []);
    return { data: result.data, error: result.error, waiting: result.path !== path, reload, setData };
};

export const useAdminAction = () => {
    const { onGate } = use(GateContext);
    const [busy, setBusy] = useState(false);

    const run = useCallback(
        async (path, body, done) => {
            setBusy(true);
            try {
                const result = await sendAdmin(path, body);
                if (done) toast.always(done, { icon: "✅", duration: 2500 });
                return result;
            } catch (error) {
                if (isGate(error)) onGate(error.code);
                else toast.error(adminError(error), { duration: 6000 });
                return null;
            } finally {
                setBusy(false);
            }
        },
        [onGate],
    );

    return { busy, run };
};
