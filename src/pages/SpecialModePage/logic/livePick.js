import { useSyncExternalStore } from "react";

let live = { key: null, teamId: null };
const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const setLivePick = (key = null, teamId = null) => {
    if (live.key === key && live.teamId === teamId) return;
    live = { key, teamId };
    listeners.forEach((listener) => listener());
};

export const useIsLivePick = (key, teamId) => useSyncExternalStore(subscribe, () => teamId != null && live.key === key && live.teamId === teamId);
