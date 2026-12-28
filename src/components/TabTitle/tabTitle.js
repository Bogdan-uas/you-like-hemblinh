import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ADMIN_PAGE, OWN_PAGE } from "../../cloud/ownPage.js";
import { tr } from "../../i18n/translate.js";

const HOME_TITLE = "Gambling is everything";
const MOST = 30;

const PAGE_TITLES = [
    ["/get-out", "Get Out"],
    ["/special-mode-info", "Info Page"],
    ["/special-mode", "Special Mode"],
    ["/gambling", "Gambling Page"],
    [`${OWN_PAGE}/edit`, "Edit My Profile"],
    [`${OWN_PAGE}/settings`, "Account & Settings"],
    [OWN_PAGE, "My Profile"],
    ["/players", "All Players"],
    [ADMIN_PAGE, "Admin Page"],
    ["/privacy", "Privacy"],
    ["/reset-password", "New Password"],
];

const titleOfPath = (path) => {
    const title = PAGE_TITLES.find(([start]) => path === start || path.startsWith(`${start}/`))?.[1];
    if (!title) return HOME_TITLE;
    return title === "All Players" && path.length > "/players/".length ? "Player" : title;
};

export const fitTitle = (...options) => {
    const texts = options.filter(Boolean).map(tr);
    return texts.find((text) => text.length <= MOST) ?? texts.at(-1);
};

export const setTabTitle = (title) => {
    const text = tr(title);
    if (text && document.title !== text) document.title = text;
};

export const useTabTitle = (title) => {
    useEffect(() => setTabTitle(title), [title]);
};

export const TabTitle = () => {
    const { pathname } = useLocation();
    useEffect(() => setTabTitle(titleOfPath(pathname)), [pathname]);
    return null;
};
