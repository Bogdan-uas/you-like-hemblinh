import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SettingsChangeContext, SettingsOpenContext } from "../components/GameShell/activeGame.js";
import { SettingsPanel } from "../pages/SpecialModePage/components/SettingsPanel.jsx";
import { SettingsContext, loadSettings, saveSettings } from "../pages/SpecialModePage/logic/settings.js";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { takeRestoreResult } from "./restore.js";
import { AUTO_TROUBLE, RESTORED, errorText, loginErrorText } from "./messages.js";
import { startAutoSave } from "./autoSave.js";
import { refreshAccount } from "./account.js";
import { OWN_PAGE, isAdminPage, isOwnPage } from "./ownPage.js";
import { NewsNote } from "./NewsNote.jsx";
import { RecoveryCode } from "./RecoveryCode.jsx";
import { readIsAdmin } from "./sync.js";

const LOGIN_PARAM = "account";
const REPORTS_MS = 5 * 60000;

const tabOf = (path) => {
    if (path.startsWith("/gambling")) return "gambling";
    return path.replace(/\/+$/, "") === "/special-mode" ? "special" : "account";
};

export default function AccountShell({ children }) {
    const { pathname, search, hash, state } = useLocation();
    const navigate = useNavigate();
    const [settings, setSettings] = useState(loadSettings);
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState("account");
    const [openPath, setOpenPath] = useState(pathname + hash);
    if (openPath !== pathname + hash) {
        setOpenPath(pathname + hash);
        setOpen(false);
    }

    const updateSettings = useCallback((next) => {
        setSettings(next);
        saveSettings(next);
    }, []);

    const openValue = useMemo(
        () => ({
            open,
            setOpen: (next) => {
                if (next && isOwnPage(pathname)) {
                    navigate(`${OWN_PAGE}/settings`, { replace: true, state });
                    return;
                }
                if (next) setTab(tabOf(pathname));
                setOpen(next);
            },
        }),
        [open, pathname, navigate, state],
    );

    useEffect(() => {
        const result = takeRestoreResult();
        if (!result) return;
        if (result.ok) toast.always(RESTORED[result.kind], { icon: "💾", duration: 4000 });
        else toast.error(errorText({ code: result.error }), { duration: 9000 });
    }, []);

    useEffect(() => startAutoSave((code) => toast.error(`Automatic saving is off for now. ${AUTO_TROUBLE[code]}`, { duration: 8000 })), []);

    useEffect(() => {
        const look = () => {
            if (readIsAdmin() && !document.hidden) refreshAccount();
        };
        look();
        const timer = setInterval(look, REPORTS_MS);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(search);
        const login = params.get(LOGIN_PARAM);
        if (!login) return;
        const reason = params.get("error");
        [LOGIN_PARAM, "error", "error_description"].forEach((name) => params.delete(name));
        navigate({ pathname, search: params.toString() }, { replace: true, state });
        if (!isOwnPage(pathname) && !isAdminPage(pathname)) {
            setTab("account");
            setOpen(true);
        }
        if (login === "banned") toast.error(errorText({ code: "network-banned" }), { duration: 9000 });
        if (login === "failed") toast.error(loginErrorText(reason), { duration: 7000 });
        if (login === "linked") toast.always("It's connected! You can use it to log in from now on.", { icon: "🔑", duration: 4000 });
    }, [search, pathname, navigate, state]);

    return (
        <SettingsContext.Provider value={settings}>
            <SettingsOpenContext.Provider value={openValue}>
                <SettingsChangeContext.Provider value={updateSettings}>{children}</SettingsChangeContext.Provider>
                <NewsNote />
                <RecoveryCode />
                {pathname.startsWith("/get-out") ? null : (
                    <SettingsPanel tab={tab} setTab={setTab} settings={settings} onChange={updateSettings} open={open} setOpen={openValue.setOpen} />
                )}
            </SettingsOpenContext.Provider>
        </SettingsContext.Provider>
    );
}
