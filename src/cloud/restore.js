import { HALL_DB, RUNS_DB, inStore, withDatabase } from "./databases.js";
import { collectSave, readRecordKeys } from "./collect.js";
import { readLocalEntries, replaceLocalEntries } from "./saveKeys.js";
import { emptySlot, fillSlot, markBackup, otherSlot, packItem, readSlot } from "./vault.js";
import { PAGE_STATE_OVERFLOW_LS_KEY, clearPageStateStore, preloadPageState, readPageState, savePageState } from "../pages/SpecialModePage/logic/pageStateStore.js";
import { preloadHallOfFame } from "../pages/GamblingPage/logic/hallOfFame.js";
import { STORAGE_KEY, SETTINGS_LS_KEY } from "../pages/SpecialModePage/logic/storageKeys.js";
import { summaryOfEntries } from "./summary.js";
import { SYNC_KEY } from "./sync.js";

export const RESTORE_KEY = "saveRestore_v1";
export const RESTORE_DONE_KEY = "saveRestore_done";

const LOCK = "save-restore";

const readPlan = () => {
    try {
        return JSON.parse(localStorage.getItem(RESTORE_KEY) || "null");
    } catch {
        return null;
    }
};

const writePlan = (plan) => localStorage.setItem(RESTORE_KEY, JSON.stringify(plan));

export const hasPendingRestore = () => {
    try {
        return localStorage.getItem(RESTORE_KEY) != null;
    } catch {
        return false;
    }
};

export const planRestore = (plan) => writePlan({ ...plan, phase: "backup" });

const codeOf = (error) => {
    if (error?.name === "QuotaExceededError") return "storage-full";
    return typeof error?.code === "string" ? error.code : "storage";
};

const fail = (code) => Object.assign(new Error(code), { code });

const makeBackup = async (slot, reason, onProgress) => {
    const keys = await readRecordKeys();
    const local = readLocalEntries();
    const page = readPageState();
    const info = { at: Date.now(), reason, summary: summaryOfEntries(local, keys) };
    await fillSlot(slot, info, async (put) => {
        await collectSave({ local, page, keys }, async (item, i, total) => {
            await put(i, await packItem(item));
            onProgress?.((i + 1) / total);
        });
    });
};

const checkSlot = async (slot, onProgress) => {
    const expected = { local: 0, tournaments: 0, seasons: 0, runs: 0 };
    await readSlot(slot, async ({ kind, value }, i, total) => {
        if (kind === "local") {
            if (!value || typeof value !== "object" || Array.isArray(value)) throw fail("damaged");
            expected.local += 1;
        } else if (kind === "page") {
            if (typeof value !== "string") throw fail("damaged");
        } else if (kind === "hall") {
            if (value?.id == null) throw fail("damaged");
            expected.tournaments += 1;
        } else {
            if (!Array.isArray(value)) throw fail("damaged");
            if (value.some((entry) => (kind === "seasons" ? entry?.number : entry?.id) == null)) throw fail("damaged");
            expected[kind] += value.length;
        }
        onProgress?.((i + 1) / total);
    });
    if (expected.local !== 1) throw fail("damaged");
    return expected;
};

const withOwnSecret = (entries) => {
    try {
        const own = JSON.parse(localStorage.getItem(SETTINGS_LS_KEY) || "null");
        if (!own?.secretUnlock) return entries;
        const next = JSON.parse(entries[SETTINGS_LS_KEY] || "null");
        return { ...entries, [SETTINGS_LS_KEY]: JSON.stringify({ ...next, secretUnlock: own.secretUnlock }) };
    } catch {
        return entries;
    }
};

const applySlot = async (slot, { keepSecret } = {}, onProgress) => {
    const expected = await checkSlot(slot, (part) => onProgress?.(part * 0.4));

    let page = null;
    await withDatabase(HALL_DB, (hall) =>
        withDatabase(RUNS_DB, async (runs) => {
            await inStore(hall, "tournaments", "readwrite", (store) => store.clear());
            await inStore(hall, "seasons", "readwrite", (store) => store.clear());
            await inStore(runs, "runs", "readwrite", (store) => store.clear());
            await readSlot(slot, async ({ kind, value }, i, total) => {
                if (kind === "local") {
                    const entries = keepSecret ? withOwnSecret(value) : value;
                    localStorage.removeItem(STORAGE_KEY);
                    localStorage.removeItem(PAGE_STATE_OVERFLOW_LS_KEY);
                    await clearPageStateStore();
                    replaceLocalEntries(entries);
                } else if (kind === "page") {
                    page = value;
                } else if (kind === "hall") {
                    await inStore(hall, "tournaments", "readwrite", (store) => store.put(value));
                } else {
                    const [database, name] = kind === "seasons" ? [hall, "seasons"] : [runs, "runs"];
                    await inStore(database, name, "readwrite", (store) => {
                        value.forEach((entry) => store.put(entry));
                    });
                }
                onProgress?.(0.4 + ((i + 1) / total) * 0.55);
            });
            if (page != null && (!(await savePageState(page)) || readPageState() !== page)) throw fail("storage-full");

            const stored = {
                tournaments: await inStore(hall, "tournaments", "readonly", (store) => store.count()),
                seasons: await inStore(hall, "seasons", "readonly", (store) => store.count()),
                runs: await inStore(runs, "runs", "readonly", (store) => store.count()),
            };
            if (Object.entries(stored).some(([name, count]) => count !== expected[name])) throw fail("storage-full");
        }),
    );
    onProgress?.(1);
};

const stopSaving = () => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
        if (this === localStorage) return undefined;
        return original.call(this, key, value);
    };
};

const finish = (result) => {
    stopSaving();
    try {
        sessionStorage.setItem(RESTORE_DONE_KEY, JSON.stringify(result));
    } catch {
        console.error("Couldn't note the result of the loaded save");
    }
    localStorage.removeItem(RESTORE_KEY);
};

const undoRestore = async (plan, error, onStep) => {
    onStep?.({ step: "rollback", progress: 0 });
    await applySlot(otherSlot(plan.target), {}, (progress) => onStep?.({ step: "rollback", progress }));
    finish({ ok: false, kind: plan.kind, error });
};

const run = async (onStep) => {
    let plan = readPlan();
    if (!plan || !["a", "b"].includes(plan.target)) {
        localStorage.removeItem(RESTORE_KEY);
        return;
    }
    await preloadHallOfFame();
    const backup = otherSlot(plan.target);

    if (plan.phase === "backup") {
        try {
            await checkSlot(plan.target, (part) => onStep?.({ step: "check", progress: part }));
            await preloadPageState();
            await makeBackup(backup, plan.kind, (progress) => onStep?.({ step: "backup", progress }));
            await checkSlot(backup);
        } catch (error) {
            console.error("The save couldn't be prepared, so nothing was changed:", error);
            finish({ ok: false, kind: plan.kind, error: codeOf(error) });
            return;
        }
        plan = { ...plan, phase: "apply" };
        writePlan(plan);
    }

    if (plan.phase === "rollback") {
        await undoRestore(plan, plan.error ?? "storage", onStep);
        return;
    }

    try {
        await applySlot(plan.target, plan, (progress) => onStep?.({ step: "apply", progress }));
    } catch (error) {
        console.error("The save couldn't be loaded, so the old one comes back:", error);
        const code = codeOf(error);
        try {
            writePlan({ ...plan, phase: "rollback", error: code });
        } catch {
            console.error("Couldn't note that the old save has to come back");
        }
        await undoRestore(plan, code, onStep);
        return;
    }

    await markBackup(backup);
    if (plan.sync) localStorage.setItem(SYNC_KEY, JSON.stringify(plan.sync));
    else localStorage.removeItem(SYNC_KEY);
    finish({ ok: true, kind: plan.kind });
    await emptySlot(plan.target).catch(() => null);
};

export const runPendingRestore = (onStep) =>
    navigator.locks ? navigator.locks.request(LOCK, () => run(onStep)) : run(onStep);

export const takeRestoreResult = () => {
    try {
        const result = JSON.parse(sessionStorage.getItem(RESTORE_DONE_KEY) || "null");
        sessionStorage.removeItem(RESTORE_DONE_KEY);
        return result;
    } catch {
        return null;
    }
};
