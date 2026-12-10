import { useEffect, useRef, useSyncExternalStore } from "react";

export const createLeaderboardHoverStore = () => {
    let team = null;
    const listeners = new Set();
    return {
        get: () => team,
        set: (next) => {
            if (team === next) return;
            team = next;
            listeners.forEach((listener) => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
};

export const useLeaderboardHover = (store) => useSyncExternalStore(store.subscribe, store.get);

export const useHoverFollowsScroll = (store, cursorRef, teams) => {
    const teamsRef = useRef(teams);

    useEffect(() => {
        teamsRef.current = teams;
    }, [teams]);

    useEffect(() => {
        let frame = 0;
        const onMove = (e) => {
            cursorRef.current = { x: e.clientX, y: e.clientY };
        };
        const pick = () => {
            frame = 0;
            const { x, y } = cursorRef.current ?? {};
            if (!Number.isFinite(x) || !Number.isFinite(y)) return;
            const hit = document.elementFromPoint(x, y);
            const row = hit?.closest?.("[data-leaderboard-team]");
            if (!row || hit.closest("[data-stats-hover-off]")) {
                store.set(null);
                return;
            }
            const id = row.getAttribute("data-leaderboard-team");
            const team = (teamsRef.current ?? []).find((t) => String(t.id) === id) ?? null;
            store.set(team);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(pick);
        };
        window.addEventListener("mousemove", onMove, { passive: true });
        document.addEventListener("scroll", onScroll, { passive: true, capture: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("mousemove", onMove);
            document.removeEventListener("scroll", onScroll, { capture: true });
        };
    }, [store, cursorRef]);
};
