import { OVERFLOW_DB, upgradeDatabase } from "../../../cloud/databases.js";
import { STORAGE_KEY } from "./storageKeys.js";

export const PAGE_STATE_OVERFLOW_LS_KEY = "specialMode_pageStateOverflow_v1";

const STORE = "saves";
const MOVE_BACK_CHARS = 1500000;

let frozen = false;
let cached = null;
let overflowed = false;
let entering = false;
let epoch = 0;
let lastJob = 0;
let queue = Promise.resolve();
let dbPromise = null;
const pendingRetries = new Map();

export const isQuotaError = (error) =>
    !!error &&
    (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED" || error.code === 22 || error.code === 1014);

const lsGet = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const lsRemove = (key) => {
    try {
        localStorage.removeItem(key);
    } catch {
        return;
    }
};

const openDb = () =>
    new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
            reject(new Error("IndexedDB is not available in this browser."));
            return;
        }
        const request = indexedDB.open(OVERFLOW_DB.name, OVERFLOW_DB.version);
        request.onupgradeneeded = () => upgradeDatabase(request.result, OVERFLOW_DB);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

const db = () => {
    dbPromise ??= openDb().catch((error) => {
        dbPromise = null;
        throw error;
    });
    return dbPromise;
};

const run = (mode, action) =>
    db().then(
        (database) =>
            new Promise((resolve, reject) => {
                const tx = database.transaction(STORE, mode);
                const request = action(tx.objectStore(STORE));
                tx.oncomplete = () => resolve(request.result);
                tx.onerror = () => reject(tx.error);
                tx.onabort = () => reject(tx.error);
            }),
    );

const enqueue = (task) => {
    const job = queue.then(task, task);
    queue = job.catch(() => null);
    return job;
};

const retryPending = () => {
    [...pendingRetries].forEach(([key, value]) => {
        pendingRetries.delete(key);
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.error(`Couldn't save "${key}" even after making room:`, error);
        }
    });
};

const leaveOverflow = () => {
    overflowed = false;
    entering = false;
    cached = null;
    epoch += 1;
    lsRemove(PAGE_STATE_OVERFLOW_LS_KEY);
    enqueue(() => run("readwrite", (store) => store.delete(STORAGE_KEY))).catch(() => null);
};

const writeOverflow = (text) => {
    cached = text;
    if (!overflowed) entering = true;
    const myEpoch = epoch;
    const myJob = ++lastJob;
    return enqueue(async () => {
        if (myEpoch !== epoch) return true;
        if (myJob !== lastJob && overflowed) return true;
        await run("readwrite", (store) => store.put(text, STORAGE_KEY));
        if (myEpoch !== epoch) return true;
        if (!overflowed) {
            lsRemove(STORAGE_KEY);
            try {
                localStorage.setItem(PAGE_STATE_OVERFLOW_LS_KEY, "1");
            } catch (error) {
                console.error("Couldn't mark the save as moved to IndexedDB:", error);
            }
            overflowed = true;
            entering = false;
            console.warn("The browser storage got full, so the tournament save was moved to IndexedDB.");
            retryPending();
        }
        return true;
    }).catch((error) => {
        console.error("Couldn't move the tournament save to IndexedDB:", error);
        if (myEpoch === epoch && !overflowed) {
            entering = false;
            cached = null;
        }
        return false;
    });
};

export const preloadPageState = async () => {
    if (!lsGet(PAGE_STATE_OVERFLOW_LS_KEY)) return;
    if (lsGet(STORAGE_KEY) != null) {
        leaveOverflow();
        return;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const text = await run("readonly", (store) => store.get(STORAGE_KEY));
            if (typeof text === "string") {
                cached = text;
                overflowed = true;
            }
            return;
        } catch (error) {
            console.error("Couldn't read the tournament save from IndexedDB:", error);
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
    }
};

export const readPageState = () => {
    const local = lsGet(STORAGE_KEY);
    if (local != null) return local;
    return overflowed ? cached : null;
};

export const hasPageState = () => readPageState() != null;

export const freezePageState = () => {
    frozen = true;
};

export const savePageState = (text) => {
    if (frozen) return Promise.resolve(true);
    if (!overflowed && !entering) {
        try {
            localStorage.setItem(STORAGE_KEY, text);
            return Promise.resolve(true);
        } catch (error) {
            if (!isQuotaError(error)) return Promise.resolve(false);
        }
    } else if (overflowed && text.length <= MOVE_BACK_CHARS) {
        try {
            localStorage.setItem(STORAGE_KEY, text);
            leaveOverflow();
            console.info("The tournament save is small again, so it moved back to localStorage.");
            return Promise.resolve(true);
        } catch {
            cached = text;
        }
    }
    return writeOverflow(text);
};

export const clearPageState = () => {
    if (frozen) return;
    lsRemove(STORAGE_KEY);
    if (overflowed || entering || lsGet(PAGE_STATE_OVERFLOW_LS_KEY)) leaveOverflow();
};

export const clearPageStateStore = () => {
    overflowed = false;
    entering = false;
    cached = null;
    epoch += 1;
    return enqueue(() => run("readwrite", (store) => store.clear()));
};

const evictPageState = () => {
    if (overflowed || entering) return;
    const text = lsGet(STORAGE_KEY);
    if (!text) return;
    writeOverflow(text);
};

export const installStorageGuard = () => {
    const proto = Storage.prototype;
    if (proto.setItem.guarded) return;
    const originalSet = proto.setItem;
    const originalRemove = proto.removeItem;
    const guardedSet = function (key, value) {
        try {
            originalSet.call(this, key, value);
            if (this === localStorage) pendingRetries.delete(String(key));
        } catch (error) {
            if (this === localStorage && isQuotaError(error) && String(key) !== STORAGE_KEY) {
                pendingRetries.set(String(key), String(value));
                evictPageState();
            }
            throw error;
        }
    };
    const guardedRemove = function (key) {
        if (this === localStorage) pendingRetries.delete(String(key));
        return originalRemove.call(this, key);
    };
    guardedSet.guarded = true;
    proto.setItem = guardedSet;
    proto.removeItem = guardedRemove;
};
