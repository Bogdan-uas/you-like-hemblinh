import { freezePageState } from "../pages/SpecialModePage/logic/pageStateStore.js";

const TAB_LOCK = "site-open";
const OPENED_KEY = "siteOpened_v1";

let leave = null;
let stale = false;

const readOpened = () => {
    try {
        return localStorage.getItem(OPENED_KEY);
    } catch {
        return null;
    }
};

const noteOpened = () => {
    const mark = `${Date.now()}-${Math.random()}`;
    try {
        localStorage.setItem(OPENED_KEY, mark);
    } catch {
        return readOpened();
    }
    return mark;
};

const hold = () => {
    navigator.locks
        ?.request(TAB_LOCK, { mode: "shared" }, () => new Promise((resolve) => {
            leave = resolve;
        }))
        ?.catch(() => null);
};

const stopWriting = () => {
    freezePageState();
    ["setItem", "removeItem"].forEach((name) => {
        const original = Storage.prototype[name];
        Storage.prototype[name] = function (...args) {
            return this === localStorage ? undefined : original.apply(this, args);
        };
    });
};

export const holdTabLock = () => {
    const mark = noteOpened();
    hold();
    ["beforeunload", "pagehide", "visibilitychange"].forEach((type) =>
        window.addEventListener(type, (event) => stale && event.stopImmediatePropagation(), true),
    );
    window.addEventListener("pagehide", () => leave?.());
    window.addEventListener("pageshow", ({ persisted }) => {
        if (!persisted) return;
        if (readOpened() === mark) {
            hold();
            return;
        }
        stale = true;
        stopWriting();
        window.location.reload();
    });
};

export const isOnlyTab = async () => {
    if (!navigator.locks?.query) return true;
    const { held } = await navigator.locks.query();
    return held.filter((lock) => lock.name === TAB_LOCK).length <= 1;
};
