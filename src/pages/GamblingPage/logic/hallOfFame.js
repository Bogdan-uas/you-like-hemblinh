import { announceMilestone } from "../../../cloud/milestone.js";
import { RUNS_DB, upgradeDatabase } from "../../../cloud/databases.js";

export const HALL_KEY = "gamblingHallOfFame";

const RUN_STORE = "runs";
const EMPTY = [];

let cache = null;
let loading = null;
let dbPromise = null;
let useIndexedDb = true;
const listeners = new Set();

const readLegacy = () => {
    try {
        const list = JSON.parse(localStorage.getItem(HALL_KEY) || "[]");
        return Array.isArray(list) ? list.filter((run) => run && typeof run === "object") : [];
    } catch {
        return [];
    }
};

const withIds = (list) => list.map((run, i) => (run.id != null ? run : { ...run, id: `legacy-${list.length - i}-${run.at ?? 0}` }));

const byNewest = (list) => [...list].sort((a, b) => (b.at ?? 0) - (a.at ?? 0));

const notify = () => listeners.forEach((listener) => listener());

const openDb = () => {
    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            if (typeof indexedDB === "undefined") {
                reject(new Error("IndexedDB is not available in this browser."));
                return;
            }
            const request = indexedDB.open(RUNS_DB.name, RUNS_DB.version);
            request.onupgradeneeded = () => upgradeDatabase(request.result, RUNS_DB);
            request.onsuccess = () => {
                const db = request.result;
                db.onversionchange = () => {
                    db.close();
                    dbPromise = null;
                };
                resolve(db);
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => reject(new Error("IndexedDB is blocked."));
        });
        dbPromise.catch(() => {
            dbPromise = null;
        });
    }
    return dbPromise;
};

const writeRuns = (db, runs) =>
    new Promise((resolve, reject) => {
        const tx = db.transaction(RUN_STORE, "readwrite");
        const store = tx.objectStore(RUN_STORE);
        runs.forEach((run) => store.put(run));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });

const readRuns = (db) =>
    new Promise((resolve, reject) => {
        const request = db.transaction(RUN_STORE, "readonly").objectStore(RUN_STORE).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });

const load = async () => {
    let db;
    try {
        db = await openDb();
    } catch {
        useIndexedDb = false;
        return withIds(readLegacy());
    }
    const legacy = withIds(readLegacy());
    if (!legacy.length) return readRuns(db);
    await writeRuns(db, legacy);
    const stored = await readRuns(db);
    const ids = new Set(stored.map((run) => run.id));
    if (legacy.every((run) => ids.has(run.id))) {
        try {
            localStorage.removeItem(HALL_KEY);
        } catch {
            return stored;
        }
    }
    return stored;
};

export const preloadHallOfFame = () => {
    if (!loading) {
        loading = load()
            .catch(() => {
                useIndexedDb = false;
                return withIds(readLegacy());
            })
            .then((list) => {
                const known = new Set(list.map((run) => run.id));
                cache = byNewest([...(cache || []).filter((run) => !known.has(run.id)), ...list]);
                notify();
                return cache;
            });
    }
    return loading;
};

export const peekHallOfFame = () => cache ?? EMPTY;

export const hallOfFameReady = () => cache !== null;

export const subscribeHallOfFame = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const saveToLegacy = (run) => {
    try {
        const list = readLegacy();
        if (!list.some((other) => other.id === run.id)) localStorage.setItem(HALL_KEY, JSON.stringify([run, ...list]));
        return true;
    } catch {
        return false;
    }
};

export const saveRunToHall = async (run) => {
    await preloadHallOfFame();
    if (cache.some((other) => other.id === run.id)) return true;
    cache = [run, ...cache];
    notify();
    if (useIndexedDb) {
        try {
            await writeRuns(await openDb(), [run]);
            announceMilestone();
            return true;
        } catch {
            return saveToLegacy(run);
        }
    }
    return saveToLegacy(run);
};

export const newRunId = () => `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const downsample = (list, max) => {
    if (!Array.isArray(list) || list.length <= max) return list ?? [];
    const out = [];
    for (let i = 0; i < max; i++) out.push(list[Math.round((i * (list.length - 1)) / (max - 1))]);
    return out;
};

if (typeof window !== "undefined") preloadHallOfFame();
