import { useSyncExternalStore } from "react";

let index = null;
const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const getBreakdownSet = () => index;

export const setBreakdownSet = (next) => {
    if (index === next) return;
    index = next;
    listeners.forEach((listener) => listener());
};

export const useBreakdownSet = () => useSyncExternalStore(subscribe, getBreakdownSet);

export const useIsBreakdownOpen = () => useSyncExternalStore(subscribe, () => index !== null);
