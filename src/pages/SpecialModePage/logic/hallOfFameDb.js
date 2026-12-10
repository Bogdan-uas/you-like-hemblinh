import { syncOfficialHosts } from "./officialHosts.js";

const HALL_OF_FAME_DB_NAME = "specialModeHallOfFame";
const HALL_OF_FAME_STORE = "tournaments";
const SEASON_STORE = "seasons";

const openHallOfFameDb = () =>
    new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
            reject(new Error("IndexedDB is not available in this browser."));
            return;
        }
        const request = indexedDB.open(HALL_OF_FAME_DB_NAME, 2);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains(HALL_OF_FAME_STORE)) {
                request.result.createObjectStore(HALL_OF_FAME_STORE, { keyPath: "id" });
            }
            if (!request.result.objectStoreNames.contains(SEASON_STORE)) {
                request.result.createObjectStore(SEASON_STORE, { keyPath: "number" });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

export const hallRecordTime = (record) => {
    const time = Date.parse(record?.finishedAt ?? "");
    return Number.isFinite(time) ? time : 0;
};

export const sortHallOfFame = (list) =>
    [...list].sort((a, b) => hallRecordTime(b) - hallRecordTime(a) || (b.number ?? 0) - (a.number ?? 0));

export const readHallOfFame = async () => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(HALL_OF_FAME_STORE, "readonly")
            .objectStore(HALL_OF_FAME_STORE).getAll();
        request.onsuccess = () => {
            const list = request.result || [];
            syncOfficialHosts(list);
            resolve(sortHallOfFame(list));
        };
        request.onerror = () => reject(request.error);
    });
};

export const saveHallTournament = async (record) => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(HALL_OF_FAME_STORE, "readwrite")
            .objectStore(HALL_OF_FAME_STORE).put(record);
        request.onsuccess = () => resolve(record);
        request.onerror = () => reject(request.error);
    });
};

export const deleteHallTournament = async (id) => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(HALL_OF_FAME_STORE, "readwrite")
            .objectStore(HALL_OF_FAME_STORE).delete(id);
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
};

export const clearHallOfFameStore = async () => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(HALL_OF_FAME_STORE, "readwrite")
            .objectStore(HALL_OF_FAME_STORE).clear();
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
};

export const readSeasonHistory = async () => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(SEASON_STORE, "readonly").objectStore(SEASON_STORE).getAll();
        request.onsuccess = () => resolve((request.result || []).sort((a, b) => a.number - b.number));
        request.onerror = () => reject(request.error);
    });
};

export const saveSeasonEntries = async (entries) => {
    const list = (entries || []).filter((entry) => Number.isInteger(entry?.number));
    if (!list.length) return true;
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(SEASON_STORE, "readwrite");
        const store = transaction.objectStore(SEASON_STORE);
        list.forEach((entry) => store.put(entry));
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
};

export const clearSeasonHistoryStore = async () => {
    const db = await openHallOfFameDb();
    return new Promise((resolve, reject) => {
        const request = db.transaction(SEASON_STORE, "readwrite").objectStore(SEASON_STORE).clear();
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
};
