import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

export const COMPACT_QUERY = "(max-width: 1023.98px)";
export const PHONE_QUERY = "(max-width: 599.98px)";

const mediaStore = (text) => {
    const query = window.matchMedia(text);
    return {
        subscribe: (notify) => {
            query.addEventListener("change", notify);
            return () => query.removeEventListener("change", notify);
        },
        read: () => query.matches,
    };
};

const compact = mediaStore(COMPACT_QUERY);

const phone = mediaStore(PHONE_QUERY);

export const useCompact = () => useSyncExternalStore(compact.subscribe, compact.read);

export const usePhone = () => useSyncExternalStore(phone.subscribe, phone.read);

export const layoutScale = (element) => {
    const scale = element ? element.getBoundingClientRect().width / element.offsetWidth : 1;
    return Number.isFinite(scale) && Math.abs(scale - 1) > 0.02 ? scale : 1;
};

const sizeStore = {
    subscribe: (notify) => {
        window.addEventListener("resize", notify);
        return () => window.removeEventListener("resize", notify);
    },
    read: () => {
        const unit = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
        return `${Math.round(window.innerWidth / unit)}x${Math.round(window.innerHeight / unit)}`;
    },
};

export const useSceneRoom = () => {
    const [width, height] = useSyncExternalStore(sizeStore.subscribe, sizeStore.read).split("x").map(Number);
    return { width, height };
};

const plainScene = { vw: (part) => `${part}vw`, vh: (part) => `${part}vh` };

export const SceneContext = createContext(plainScene);

export const ScreenFitContext = createContext(true);

export const useScene = () => useContext(SceneContext);

const headerBottom = () => {
    const header = document.querySelector("header");
    const rect = header?.getBoundingClientRect();
    return rect && getComputedStyle(header).position === "fixed" ? Math.max(0, rect.bottom) : 0;
};

export const useHeaderBottom = () => {
    const [top, setTop] = useState(headerBottom);
    useEffect(() => {
        const measure = () => setTop(headerBottom());
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, []);
    return top;
};
