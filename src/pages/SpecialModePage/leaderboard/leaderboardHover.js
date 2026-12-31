import { useEffect, useRef, useSyncExternalStore } from "react";
import css from "../SpecialModePage.module.css";

const NAME = `.${css.leaderboard_plate}, .${css.leaderboard_tail_name}`;
const SIDE = `.${css.leaderboard_side_left}, .${css.leaderboard_side_right}`;

const FAST_SCROLL = 0.5;
const CALM_SCROLL = 0.25;
const SETTLE_MS = 160;

export const createLeaderboardHoverStore = () => {
    let team = null;
    let held = false;
    const listeners = new Set();
    return {
        get: () => team,
        set: (next) => {
            if (team === next || (held && next)) return;
            team = next;
            listeners.forEach((listener) => listener());
        },
        hold: (next) => {
            held = next;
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
        let settle = 0;
        let fast = false;
        let lastY = window.scrollY;
        let lastAt = 0;
        let hotRow = null;
        const light = (hit) => {
            const row = hit?.closest?.("[data-leaderboard-team]") ?? null;
            if (hotRow !== row) hotRow?.removeAttribute("data-hot");
            hotRow = row;
            const part = row && hit.closest(NAME) && !hit.closest(SIDE) ? "name" : "row";
            if (row && row.getAttribute("data-hot") !== part) row.setAttribute("data-hot", part);
        };
        const onOver = (e) => {
            if (!fast) light(e.target);
        };
        const onLeave = () => light(null);
        const onMove = (e) => {
            cursorRef.current = { x: e.clientX, y: e.clientY };
        };
        const pick = () => {
            frame = 0;
            const { x, y } = cursorRef.current ?? {};
            if (!Number.isFinite(x) || !Number.isFinite(y)) return;
            const hit = document.elementFromPoint(x, y);
            light(hit);
            const row = hit?.closest?.("[data-leaderboard-team]");
            if (!row || hit.closest("[data-stats-hover-off]")) {
                store.set(null);
                return;
            }
            const id = row.getAttribute("data-leaderboard-team");
            const team = (teamsRef.current ?? []).find((t) => String(t.id) === id) ?? null;
            store.set(team);
        };
        const setFast = (next) => {
            if (fast === next) return;
            fast = next;
            store.hold(next);
            if (!next) return;
            store.set(null);
            light(null);
        };
        const pickSoon = () => {
            if (!frame) frame = requestAnimationFrame(pick);
        };
        const calm = () => {
            setFast(false);
            pickSoon();
        };
        const onScroll = (e) => {
            if (e.target !== document && !e.target.contains(document.querySelector("[data-leaderboard-team]"))) return;
            if (e.target === document) {
                const now = performance.now();
                const speed = Math.abs(window.scrollY - lastY) / Math.max(1, Math.min(50, now - lastAt));
                lastY = window.scrollY;
                lastAt = now;
                if (speed > (fast ? CALM_SCROLL : FAST_SCROLL)) {
                    setFast(true);
                    clearTimeout(settle);
                    settle = setTimeout(calm, SETTLE_MS);
                }
                if (fast) return;
            }
            pickSoon();
        };
        window.addEventListener("mousemove", onMove, { passive: true });
        document.addEventListener("pointerover", onOver, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave, { passive: true });
        document.addEventListener("scroll", onScroll, { passive: true, capture: true });
        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(settle);
            setFast(false);
            light(null);
            window.removeEventListener("mousemove", onMove);
            document.removeEventListener("pointerover", onOver);
            document.documentElement.removeEventListener("pointerleave", onLeave);
            document.removeEventListener("scroll", onScroll, { capture: true });
        };
    }, [store, cursorRef]);
};
