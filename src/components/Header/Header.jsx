import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaBars, FaEarthEurope, FaXmark } from "react-icons/fa6";
import css from './Header.module.css';

const DOCK = "[data-header-dock]";

const rootSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

const useHeaderFit = (headerRef, rowRef, signature) => {
    const widthsRef = useRef({ signature: null, full: 0, items: {} });
    const [fit, setFit] = useState({ signature: null, collapsed: false, shown: [] });
    const measuring = fit.signature !== signature;

    const update = useCallback(() => {
        const header = headerRef.current;
        const row = rowRef.current;
        if (!header || !row) return;
        const rem = rootSize();
        const known = widthsRef.current;
        if (known.signature !== signature) {
            const items = {};
            row.querySelectorAll("[data-header-item]").forEach((el) => {
                items[el.dataset.headerItem] = el.offsetWidth / rem;
            });
            widthsRef.current = { signature, full: row.scrollWidth / rem, items };
        }
        const { full, items } = widthsRef.current;
        const docks = [...document.querySelectorAll(DOCK)].map((el) => el.getBoundingClientRect()).filter((r) => r.width);
        const right = docks.length ? Math.min(...docks.map((r) => r.left)) : header.clientWidth;
        const room = right / rem - 2;
        const collapsed = full > room;
        const shown = [];
        if (collapsed) {
            let left = room - 2.125;
            row.dataset.order.split(",").filter(Boolean).forEach((key) => {
                const need = (items[key] ?? 99) + 0.625;
                if (need > left) return;
                left -= need;
                shown.push(key);
            });
        }
        setFit((prev) =>
            prev.signature === signature && prev.collapsed === collapsed && prev.shown.join() === shown.join()
                ? prev
                : { signature, collapsed, shown }
        );
    }, [headerRef, rowRef, signature]);

    useLayoutEffect(() => {
        update();
        const observer = new ResizeObserver(update);
        const watch = () => document.querySelectorAll(DOCK).forEach((el) => observer.observe(el));
        watch();
        if (headerRef.current) observer.observe(headerRef.current);
        const late = setTimeout(() => {
            watch();
            update();
        }, 400);
        return () => {
            clearTimeout(late);
            observer.disconnect();
        };
    }, [update, headerRef]);

    return { collapsed: !measuring && fit.collapsed, shown: fit.shown };
};

const Header = ({
    isGameWon = false,
    setIsRestartModalOpen,
    setIsTerminateModalOpen,
    setIsScoreBoardOpen,
    setIsScoreBoard,
    isScoreBoardResetButtonLocked,
    setIsScoreBoardResetModalOpen,
    isIntroClosed = false,
    isLeaderboardOpen = false,
    isHallOfFameOpen = false,
    setIsHallOfFameClose,
    isButtonLocked = false,
    isScoreBoardButtonLocked,
    setIsAddTournamentPlacingsModalOpen,
    setIsRemoveTournamentPlacingsModalOpen,
    showSecretButtons = false,
    hasAnyPlacings = false,
    onInfoPage,
    onHallOfFame,
    onWorldMap,
    isWorldMapOpen = false,
    onLeaveExhibition,
    pageLink,
}) => {
    const headerRef = useRef(null);
    const rowRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const adminTools = showSecretButtons && isLeaderboardOpen && !isHallOfFameOpen;
    const items = onLeaveExhibition
        ? [{ key: "leave", label: "Leave the exhibition?", look: css.restart_button, locked: isButtonLocked, onClick: onLeaveExhibition, rank: 1 }]
        : [
            { key: "restart", label: "Restart the game?", look: css.restart_button, locked: isButtonLocked, onClick: setIsRestartModalOpen },
            { key: "terminate", label: "Terminate the game?", look: css.restart_button, locked: isButtonLocked, onClick: setIsTerminateModalOpen },
            isHallOfFameOpen
                ? { key: "closeHall", label: "Close Hall of Fame", look: css.gamble_button, onClick: setIsHallOfFameClose, rank: 1, apart: true }
                : isLeaderboardOpen
                    ? { key: "closeBoard", label: "Close leaderboard?", look: css.gamble_button, locked: isScoreBoardButtonLocked, onClick: setIsScoreBoardOpen, rank: 1, apart: true }
                    : isIntroClosed
                        ? { key: "board", label: "Leaderboard", look: `${css.gamble_button} ${css.back_back_back_button}`, locked: isScoreBoardButtonLocked, onClick: setIsScoreBoard, rank: 1, apart: true }
                        : onInfoPage
                            ? { key: "info", label: "Info Page", look: css.gamble_button, locked: isButtonLocked, onClick: onInfoPage, rank: 1, apart: true }
                            : null,
            isLeaderboardOpen && !isHallOfFameOpen && showSecretButtons
                ? { key: "reset", label: "Reset the leaderboard?", look: css.restart_button, locked: isScoreBoardResetButtonLocked, onClick: setIsScoreBoardResetModalOpen }
                : null,
            onHallOfFame && !isHallOfFameOpen
                ? { key: "hall", label: "Hall of Fame", look: css.gamble_button, locked: isScoreBoardButtonLocked, onClick: onHallOfFame, rank: 2 }
                : null,
            isLeaderboardOpen && !isHallOfFameOpen && onWorldMap
                ? { key: "world", label: "World map", look: `${css.gamble_button} ${css.world_button}`, icon: <FaEarthEurope className={css.world_icon} aria-hidden="true" />, locked: isScoreBoardButtonLocked, gone: isWorldMapOpen, onClick: onWorldMap, rank: 3 }
                : null,
            pageLink ? { key: "page", label: pageLink.label, look: `${css.gamble_button} ${css.page_link}`, locked: !!pageLink.locked, onClick: pageLink.onClick, rank: 4 } : null,
        ].filter(Boolean);
    const extras = adminTools
        ? [
            { key: "add", label: "Add tournament placings?", look: css.restart_button, locked: isScoreBoardButtonLocked, onClick: setIsAddTournamentPlacingsModalOpen },
            hasAnyPlacings ? { key: "remove", label: "Remove tournament placings?", look: css.restart_button, locked: isScoreBoardButtonLocked, onClick: setIsRemoveTournamentPlacingsModalOpen } : null,
        ].filter(Boolean)
        : [];

    const { collapsed, shown } = useHeaderFit(headerRef, rowRef, items.map((item) => item.label).join("|"));
    const menuItems = collapsed ? [...items.filter((item) => !shown.includes(item.key)), ...extras] : [];
    const showsMenu = isMenuOpen && menuItems.length > 0;

    useEffect(() => {
        if (!showsMenu) return undefined;
        const close = () => setIsMenuOpen(false);
        const onKey = (event) => {
            if (event.key === "Escape") close();
        };
        const onPress = (event) => {
            if (!headerRef.current?.contains(event.target)) close();
        };
        window.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPress, true);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPress, true);
        };
    }, [showsMenu]);

    const renderButton = (item, inMenu = false) => (
        <button
            key={item.key}
            data-header-item={item.key}
            className={`${item.look} ${item.locked ? css.locked : ""}`}
            onClick={(event) => {
                setIsMenuOpen(false);
                item.onClick?.(event);
            }}
            disabled={!!item.locked || !!item.gone}
            aria-hidden={item.gone || undefined}
            tabIndex={item.gone || (inMenu && !showsMenu) ? -1 : undefined}
            style={{
                pointerEvents: isGameWon || item.gone ? "none" : "auto",
                ...(item.apart && !collapsed ? { marginLeft: "64px" } : null),
                ...(item.gone !== undefined ? { opacity: item.gone ? 0 : 1 } : null),
            }}
        >
            {item.icon}
            {item.label}
        </button>
    );

    const order = items.filter((item) => item.rank).sort((a, b) => a.rank - b.rank).map((item) => item.key);

    return (
        <header ref={headerRef} className={css.header} data-festive-ceiling="">
            <div ref={rowRef} className={css.bottom_buttons} data-order={order.join(",")} data-collapsed={collapsed || undefined}>
                {collapsed && menuItems.length ? (
                    <button
                        type="button"
                        className={css.burger}
                        aria-label={showsMenu ? "Close the menu" : "Open the menu"}
                        aria-expanded={showsMenu}
                        onClick={() => setIsMenuOpen((open) => !open)}
                    >
                        <FaBars className={css.burger_icon} data-on={!showsMenu || undefined} aria-hidden="true" />
                        <FaXmark className={css.burger_icon} data-on={showsMenu || undefined} aria-hidden="true" />
                    </button>
                ) : null}
                {(collapsed ? items.filter((item) => shown.includes(item.key)) : items).map((item) => renderButton(item))}

                {extras.length && !collapsed ? (
                    <div style={{ position: "fixed", top: "calc(7% + 54px)", left: "2%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                        {extras.map((item) => renderButton(item))}
                    </div>
                ) : null}
            </div>
            {collapsed ? (
                <nav className={css.menu} data-open={showsMenu || undefined} aria-label="Menu" aria-hidden={!showsMenu}>
                    {menuItems.map((item) => renderButton(item, true))}
                </nav>
            ) : null}
        </header>
    );
};

export default Header;
