export const OWN_PAGE = "/players/me";

export const isOwnPage = (path) => path === OWN_PAGE || path.startsWith(`${OWN_PAGE}/`);

export const ADMIN_PAGE = "/admin";

export const isAdminPage = (path) => path === ADMIN_PAGE || path.startsWith(`${ADMIN_PAGE}/`);

export const isPlayersPage = (path) => path === "/players" || path.startsWith("/players/");

const kept = (state) => (state?.from ? { from: state.from, ...(state.under ? { under: state.under } : {}) } : null);

export const fromHere = ({ pathname, search, state }) => {
    if (isPlayersPage(pathname)) return kept(state);
    const under = isAdminPage(pathname) ? kept(state) : null;
    return { from: `${pathname}${search}`, ...(under ? { under } : {}) };
};
