import { lazy, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { refreshAccount, useAccount } from "../../cloud/account.js";
import { readIsAdmin } from "../../cloud/sync.js";

const AdminPage = lazy(() => import("../../pages/AdminPage/AdminPage.jsx"));

export default function AdminGate() {
    const { admin } = useAccount();
    const [isAsking, setIsAsking] = useState(() => !admin && readIsAdmin());

    useEffect(() => {
        if (!isAsking) return undefined;
        let alive = true;
        refreshAccount().finally(() => alive && setIsAsking(false));
        return () => {
            alive = false;
        };
    }, [isAsking]);

    if (admin) return <AdminPage />;
    return isAsking ? null : <Navigate to="/" replace />;
}
