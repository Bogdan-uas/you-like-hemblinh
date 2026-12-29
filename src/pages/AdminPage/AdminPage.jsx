import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { FaBan, FaBug, FaClockRotateLeft, FaGoogle, FaInbox, FaUsers } from "react-icons/fa6";
import players from "../PlayersPage/Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import { readAccount, refreshAccount, signIn, useAccount } from "../../cloud/account.js";
import { ADMIN_PAGE } from "../../cloud/ownPage.js";
import { useScrollRest } from "../PlayersPage/useScrollRest.js";
import { PageHead } from "../PlayersPage/PageHead.jsx";
import { AdminLog, AdminPlayers, Bans, Inbox } from "./AdminLists.jsx";
import { AdminBugs } from "./AdminBugs.jsx";
import { AdminPlayer } from "./AdminPlayer.jsx";
import { AdminLink, Trouble, Waiting } from "./AdminParts.jsx";
import { GateContext, adminError, isGate, readAdmin } from "./adminApi.js";

const TABS = [
    { key: "inbox", label: "Inbox", path: ADMIN_PAGE, icon: <FaInbox aria-hidden="true" /> },
    { key: "bugs", label: "Bugs", path: `${ADMIN_PAGE}/bugs`, icon: <FaBug aria-hidden="true" /> },
    { key: "players", label: "Players", path: `${ADMIN_PAGE}/players`, icon: <FaUsers aria-hidden="true" /> },
    { key: "bans", label: "Bans", path: `${ADMIN_PAGE}/bans`, icon: <FaBan aria-hidden="true" /> },
    { key: "log", label: "Log", path: `${ADMIN_PAGE}/log`, icon: <FaClockRotateLeft aria-hidden="true" /> },
];

const logIn = () => signIn().catch((error) => toast.error(adminError(error), { duration: 6000 }));

function Admin({ gate, setGate, error, onRetry }) {
    useGlobalTips();
    const pageRef = useRef(null);
    useScrollRest(pageRef);
    const { tab = "inbox", id } = useParams();
    const { admin } = useAccount();
    const counts = { inbox: admin?.reports, bugs: admin?.bugs };
    const value = useMemo(() => ({ onGate: setGate }), [setGate]);

    return (
        <article ref={pageRef} className={players.page} data-admin>
            <PageHead key={`${tab}-${id ?? ""}`} title="Admin page" />
            {gate === "login-again" ? (
                <div className={players.notice}>
                    <p>The admin page needs a login with Google from the last 12 hours. Please log in again.</p>
                    <button type="button" className={`${page.gamble_button} ${players.with_icon}`} onClick={logIn}>
                        <FaGoogle aria-hidden="true" />
                        Continue with Google
                    </button>
                </div>
            ) : error ? <Trouble error={error} onRetry={onRetry} /> : gate !== "open" ? <Waiting /> : (
                <GateContext.Provider value={value}>
                    <nav className={players.main_tabs} aria-label="Admin page">
                        {TABS.map(({ key, label, path, icon }) => (
                            <AdminLink key={key} to={path} className={players.main_tab} aria-current={tab === key ? "page" : undefined}>
                                {icon}
                                {label}{counts[key] ? ` (${counts[key]})` : ""}
                            </AdminLink>
                        ))}
                    </nav>
                    {tab === "players" ? id ? <AdminPlayer key={id} id={id} /> : <AdminPlayers /> : tab === "bugs" ? <AdminBugs /> : tab === "bans" ? <Bans /> : tab === "log" ? <AdminLog /> : <Inbox />}
                </GateContext.Provider>
            )}
        </article>
    );
}

export default function AdminPage() {
    const [gate, setGate] = useState("asking");
    const [error, setError] = useState(null);
    const [tries, setTries] = useState(0);

    useEffect(() => {
        let alive = true;
        readAdmin("inbox").then(
            () => {
                if (!alive) return;
                setError(null);
                setGate("open");
                if (!readAccount().admin) refreshAccount();
            },
            (problem) => {
                if (!alive) return;
                if (problem.code === "login-again" && !readAccount().admin) refreshAccount();
                if (isGate(problem) || problem.code === "not-set-up") setGate(problem.code);
                else setError(problem);
            },
        );
        return () => {
            alive = false;
        };
    }, [tries]);

    const onRetry = useCallback(() => setTries((count) => count + 1), []);

    if (["not-found", "not-set-up", "signed-out"].includes(gate)) return <Navigate to="/" replace />;
    if (gate === "asking" && !error) return null;
    return <Admin gate={gate} setGate={setGate} error={error} onRetry={onRetry} />;
}
