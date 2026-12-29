import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowLeft, FaBug, FaClockRotateLeft, FaGear, FaPen, FaShieldHalved, FaUser, FaUsers } from "react-icons/fa6";
import css from "./Account.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { useAccount } from "./account.js";
import { errorText } from "./messages.js";
import { ADMIN_PAGE, OWN_PAGE, fromHere, isAdminPage, isPlayersPage } from "./ownPage.js";

const WINDOWS = {
    report: () => import("./BugReport.jsx").then(({ BugReport }) => BugReport),
    mine: () => import("./MyBugs.jsx").then(({ MyBugs }) => MyBugs),
};

export function AccountMenu({ name, isWindowOpen, onCloseWindow, onSettings }) {
    const location = useLocation();
    const [openAt, setOpenAt] = useState(null);
    const [showsBack, setShowsBack] = useState(false);
    const [windows, setWindows] = useState({});
    const [shown, setShown] = useState({ key: null, at: null });
    const boxRef = useRef(null);
    const buttonRef = useRef(null);
    const isOpen = openAt === location.key && !isWindowOpen;
    const state = fromHere(location);
    const { admin, news } = useAccount();
    const hasBack = isPlayersPage(location.pathname) || (!!admin && isAdminPage(location.pathname));
    const reports = (admin?.reports ?? 0) + (admin?.fresh ?? 0);
    const fresh = hasBack ? 0 : news?.count ?? 0;
    const count = reports + fresh;
    const label = hasBack ? "Go back" : "Profile & Settings";

    useEffect(() => {
        if (!isOpen) return undefined;
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            setOpenAt(null);
            buttonRef.current?.focus();
        };
        const onPress = (event) => {
            if (!boxRef.current?.contains(event.target)) setOpenAt(null);
        };
        window.addEventListener("keydown", onKeyDown, true);
        document.addEventListener("pointerdown", onPress, true);
        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            document.removeEventListener("pointerdown", onPress, true);
        };
    }, [isOpen]);

    const onButton = () => {
        if (isWindowOpen) onCloseWindow();
        else {
            if (!isOpen) {
                setShowsBack(hasBack);
                if (!hasBack) Object.values(WINDOWS).forEach((load) => load().catch(() => null));
            }
            setOpenAt(isOpen ? null : location.key);
        }
    };

    const close = () => setOpenAt(null);

    const { report: BugReport, mine: MyBugs } = windows;
    const isShown = (key) => shown.key === key && shown.at === location.key;
    const hideWindow = () => setShown({ key: null, at: null });

    const showWindow = async (key) => {
        close();
        try {
            const Window = await WINDOWS[key]();
            setWindows((now) => ({ ...now, [key]: Window }));
            setShown({ key, at: location.key });
        } catch {
            toast.error(errorText({ code: "offline" }), { duration: 6000 });
        }
    };

    return (
        <div ref={boxRef}>
            <button
                ref={buttonRef}
                type="button"
                className={`${page.info_button} ${page.settings_gear} ${isWindowOpen || isOpen ? page.settings_gear_open : ""}`}
                data-header-dock
                data-account-button
                aria-label={isWindowOpen ? "Close the account and settings" : hasBack ? "Go back" : name ? `Profile and settings of ${name}` : "Profile and settings"}
                title={isWindowOpen || isOpen ? undefined : label}
                aria-haspopup="true"
                aria-expanded={isWindowOpen || isOpen}
                onClick={onButton}
            >
                {name ? <span className={page.settings_initial} aria-hidden="true">{[...name][0].toUpperCase()}</span> : <FaUser className={page.settings_gear_icon} aria-hidden="true" />}
                {count ? <span className={css.badge} data-report-count aria-label={reports ? `${reports} open reports` : "News about your bug reports"}>{count > 99 ? "99+" : count}</span> : null}
            </button>
            <nav className={`${css.menu} ${showsBack ? css.menu_back : ""}`} data-open={isOpen || undefined} data-key-blocker={isOpen ? "" : undefined} aria-label={label} inert={!isOpen}>
                {showsBack ? (
                    <Link to={location.state?.from ?? "/"} state={location.state?.under ?? null} className={css.menu_item} onClick={close}>
                        <FaArrowLeft aria-hidden="true" />
                        Go back
                    </Link>
                ) : (
                    <>
                        <Link to={OWN_PAGE} state={state} className={css.menu_item} onClick={close}>
                            <FaUser aria-hidden="true" />
                            My profile
                        </Link>
                        <Link to={`${OWN_PAGE}/edit`} state={state} className={css.menu_item} onClick={close}>
                            <FaPen aria-hidden="true" />
                            Edit my profile
                        </Link>
                        <Link to="/players" state={state} className={css.menu_item} onClick={close}>
                            <FaUsers aria-hidden="true" />
                            All players
                        </Link>
                        {admin ? (
                            <Link to={ADMIN_PAGE} state={state} className={css.menu_item} onClick={close}>
                                <FaShieldHalved aria-hidden="true" />
                                Admin page
                                {reports ? <span className={css.menu_count}>{reports}</span> : null}
                            </Link>
                        ) : null}
                        <span className={css.menu_line} />
                        <button
                            type="button"
                            className={css.menu_item}
                            onClick={() => {
                                close();
                                onSettings();
                            }}
                        >
                            <FaGear aria-hidden="true" />
                            Account & Settings
                        </button>
                        <button type="button" className={css.menu_item} onClick={() => showWindow("report")}>
                            <FaBug aria-hidden="true" />
                            Report a bug
                        </button>
                        {name ? (
                            <button type="button" className={css.menu_item} onClick={() => showWindow("mine")}>
                                <FaClockRotateLeft aria-hidden="true" />
                                My bug reports
                                {fresh ? <span className={css.menu_count}>{fresh}</span> : null}
                            </button>
                        ) : null}
                    </>
                )}
            </nav>
            {BugReport ? <BugReport open={isShown("report")} onClose={hideWindow} /> : null}
            {MyBugs ? <MyBugs open={isShown("mine")} onClose={hideWindow} /> : null}
        </div>
    );
}
