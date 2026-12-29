import { useSyncExternalStore } from "react";
import { canPack } from "./codec.js";
import { readRecordKeys } from "./collect.js";
import { readLocalEntries } from "./saveKeys.js";
import { isBehind, summaryOfEntries } from "./summary.js";
import { sendFacts } from "./profile.js";
import { noteSent, readAccountName, readAutoSave, readIsAdmin, readSync, takeOwnSave, writeAccountName, writeAutoSave, writeIsAdmin, writeSync } from "./sync.js";
import { isOnlyTab } from "./openTab.js";
import { backupInfo, emptySlot, freeSlot } from "./vault.js";
import { planRestore } from "./restore.js";
import { readPageState } from "../pages/SpecialModePage/logic/pageStateStore.js";

const FLUSH_EVENT = "special-mode-save-flush";
const MOVED_TRIES = 4;

let state = { phase: "idle", user: null, name: readAccountName(), current: null, history: [], usage: null, ban: null, admin: null, news: null, backup: null, job: null, ask: null, discord: false, mail: false, recovery: null, waysRound: 0, auto: { on: readAutoSave(), trouble: null } };
let worker = null;
let stopJob = null;
let cancelled = false;
const listeners = new Set();

const setState = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useAccount = () => useSyncExternalStore(subscribe, () => state);

export const readAccount = () => state;

export const askFirst = (ask) => setState({ ask });

export const problem = (code, extra = null) => Object.assign(new Error(code), { code, extra });

export const keepSaveInBrowser = async ({ mayAsk = false } = {}) => {
    try {
        if (!navigator.storage?.persist || (!mayAsk && navigator.userAgent.includes("Firefox/"))) return;
        if (!(await navigator.storage.persisted())) await navigator.storage.persist();
    } catch {
        return;
    }
};

const OWN_CODES = {
    UNAUTHORIZED: "signed-out",
    SESSION_NOT_FRESH: "login-again",
    PASSKEY_NOT_FOUND: "no-passkey",
    CHALLENGE_NOT_FOUND: "passkey-failed",
    AUTHENTICATION_FAILED: "passkey-failed",
    FAILED_TO_VERIFY_REGISTRATION: "passkey-failed",
};

export const askServer = async (path, options = {}) => {
    let response;
    let data;
    try {
        response = await fetch(`/api/${path}`, { credentials: "same-origin", cache: "no-store", ...options });
        data = await response.json();
    } catch {
        throw problem(response?.ok || response?.status === 404 ? "not-set-up" : "offline");
    }
    if (!response.ok) throw problem(data?.error ?? OWN_CODES[data?.code] ?? (response.status === 429 ? "slow-down" : "server"), data);
    return data;
};

const takeOverview = ({ user, current, history, usage, ban = null, admin = null, news = null }) => {
    writeAccountName(user.name || user.email);
    takeOwnSave(user.id, current);
    if (readIsAdmin() !== !!admin) writeIsAdmin(!!admin);
    setState({ phase: "signed-in", user, name: user.name || user.email, current, history, usage, ban, admin, news });
};

const showBanned = ({ user, ban }) => {
    writeAccountName(user.name || user.email);
    setState({ phase: "banned", user, name: user.name || user.email, current: null, history: [], usage: null, ban, admin: null, news: null });
};

export const noteAdmin = (counts) => {
    if (state.admin) setState({ admin: { ...state.admin, ...counts } });
};

export const noteNews = (news) => setState({ news });

export const lookForNews = async () => {
    if (!readAccountName()) return;
    try {
        const { news } = await askServer("cloud/news");
        if (readAccountName()) noteNews(news);
    } catch {
        return;
    }
};

export const noteAuto = (trouble) => {
    if (state.auto.trouble !== trouble) setState({ auto: { ...state.auto, trouble } });
};

export const setAutoSave = (on) => {
    writeAutoSave(on);
    setState({ auto: { on, trouble: null } });
};

const showSignedOut = () => {
    writeAccountName(null);
    writeIsAdmin(false);
    setState({ phase: "signed-out", user: null, name: null, current: null, history: [], usage: null, ban: null, admin: null, news: null });
};

export const refreshBackup = async () => setState({ backup: await backupInfo().catch(() => null) });

export const refreshAccount = async () => {
    if (state.phase === "idle" || state.phase === "offline") setState({ phase: "loading" });
    refreshBackup();
    try {
        const { ready, discord = false, mail = false } = await askServer("cloud/status");
        if (!ready) throw problem("not-set-up");
        if (state.discord !== discord || state.mail !== mail) setState({ discord, mail });
        takeOverview(await askServer("cloud/overview"));
    } catch ({ code, extra }) {
        if (code === "signed-out") {
            showSignedOut();
        } else if (code === "banned") {
            showBanned(extra);
        } else {
            setState({ phase: code === "not-set-up" ? "off" : "offline" });
        }
    }
};

export const postAuth = (path, body = {}) =>
    askServer(`auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "x-cloud-save": "1" }, body: JSON.stringify(body) });

const goToService = async (path, provider, done) => {
    const { pathname } = window.location;
    const { url } = await postAuth(path, {
        provider,
        callbackURL: `${pathname}?account=${done}`,
        errorCallbackURL: `${pathname}?account=failed`,
        disableRedirect: true,
    });
    if (!url) throw problem("server");
    window.location.assign(url);
    return new Promise(() => {});
};

export const signIn = (provider = "google") => goToService("sign-in/social", provider, "in");

export const connect = (provider) => goToService("link-social", provider, "linked");

export const showRecovery = (recovery) => setState({ recovery });

export const noteWays = () => setState({ waysRound: state.waysRound + 1 });

export const signOut = async () => {
    await postAuth("sign-out", {});
    showSignedOut();
};

const stopIfCancelled = () => {
    if (cancelled) throw problem("cancelled");
};

const runWorker = async (message) => {
    stopIfCancelled();
    return new Promise((resolve, reject) => {
        const settle = (action, value) => {
            worker?.terminate();
            worker = null;
            stopJob = null;
            action(value);
        };
        stopJob = () => settle(reject, problem("cancelled"));
        worker = new Worker(new URL("./save.worker.js", import.meta.url), { type: "module" });
        worker.onmessage = ({ data }) => {
            if (data.type === "progress") setState({ job: { ...state.job, step: data.step, progress: data.progress } });
            else if (data.type === "done") settle(resolve, data.result);
            else settle(reject, problem(data.code, data.extra));
        };
        worker.onerror = () => settle(reject, problem("storage"));
        worker.postMessage(message);
    });
};

export const cancelJob = (kinds) => {
    if (!state.job || (kinds && !kinds.includes(state.job.kind))) return;
    cancelled = true;
    stopJob?.();
};

const asJob = async (kind, action) => {
    if (state.job) throw problem("busy");
    if (!canPack()) throw problem("old-browser");
    cancelled = false;
    setState({ job: { kind, step: kind, progress: 0 } });
    try {
        return await action();
    } finally {
        setState({ job: null });
    }
};

export const readSave = async () => {
    window.dispatchEvent(new Event(FLUSH_EVENT));
    const keys = await readRecordKeys();
    const local = readLocalEntries();
    return { local, page: readPageState(), keys, summary: summaryOfEntries(local, keys) };
};

export const mySummary = async () => (await readSave()).summary;

const whileStill = async (action) => {
    for (let attempt = 1; ; attempt += 1) {
        try {
            return await action(await readSave());
        } catch (error) {
            if (!["moved", "incomplete"].includes(error.code) || attempt >= MOVED_TRIES) throw error;
        }
    }
};

export const saveToCloud = ({ over = null, auto = false } = {}) =>
    asJob(auto ? "auto" : "upload", async () => {
        if (!auto) keepSaveInBrowser({ mayAsk: true });
        takeOverview(await askServer("cloud/overview"));
        const { user, current } = state;
        const mine = await mySummary();
        const sync = readSync();
        if (auto && (!current || sync?.user !== user.id)) return { ask: { mine, cloud: current } };
        const known = !current || (sync?.user === user.id && sync.revision === current.revision && !isBehind(mine, current.summary));
        stopIfCancelled();
        if (!known && over !== current.revision) return { ask: { mine, cloud: current } };
        try {
            let sent = null;
            const mark = crypto.randomUUID();
            noteSent(user.id, mark);
            const saved = await whileStill((save) => {
                sent = save;
                return runWorker({ type: "upload", ...save, auto, mark, base: current?.revision ?? 0 });
            });
            writeSync({ user: user.id, revision: saved.current.revision, at: Date.now() });
            noteAuto(null);
            setState({ current: saved.current, history: saved.history, usage: saved.usage });
            await sendFacts(sent, saved.recent);
            return { saved: true };
        } catch (error) {
            if (error.code === "banned") refreshAccount();
            if (error.code !== "conflict") throw error;
            takeOverview(await askServer("cloud/overview"));
            return { ask: { mine, cloud: state.current } };
        }
    });

const needsOneTab = async () => {
    if (!(await isOnlyTab())) throw problem("other-tab");
};

const restart = (plan) => {
    stopIfCancelled();
    try {
        planRestore(plan);
    } catch {
        throw problem("storage-full");
    }
    window.location.reload();
    return new Promise(() => {});
};

const fillWith = async (message) => {
    try {
        return await runWorker(message);
    } catch (error) {
        await emptySlot(message.slot).catch(() => null);
        throw error;
    }
};

export const loadFromCloud = (revision) =>
    asJob("download", async () => {
        await needsOneTab();
        const { user, current } = state;
        const target = await freeSlot();
        await fillWith({ type: "download", revision, slot: target });
        await needsOneTab();
        return restart({ target, kind: "cloud", keepSecret: true, sync: { user: user.id, revision: current.revision } });
    });

export const readSaveFile = (file) =>
    asJob("import", async () => {
        const slot = await freeSlot();
        const { at, summary } = await fillWith({ type: "import", file, slot });
        return { slot, at, summary, mine: await mySummary() };
    });

export const forgetSaveFile = (slot) => emptySlot(slot).catch(() => null);

export const loadSaveFile = (slot) =>
    asJob("import", async () => {
        await needsOneTab();
        return restart({ target: slot, kind: "file", keepSecret: true });
    });

export const undoLoad = () =>
    asJob("undo", async () => {
        await needsOneTab();
        const backup = await backupInfo();
        if (!backup) throw problem("damaged");
        return restart({ target: backup.slot, kind: "undo" });
    });

export const downloadSave = () =>
    asJob("export", async () => {
        keepSaveInBrowser({ mayAsk: true });
        const file = await whileStill((save) => runWorker({ type: "export", ...save }));
        const link = document.createElement("a");
        const url = URL.createObjectURL(file);
        const now = new Date();
        const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
        link.href = url;
        link.download = `you-like-gambling-${day}.save`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        return { size: file.size };
    });

export const deleteAccount = (userId) =>
    asJob("delete", async () => {
        try {
            await askServer(`cloud/account/${encodeURIComponent(userId)}`, { method: "DELETE", headers: { "x-cloud-save": "1" } });
        } catch (error) {
            await refreshAccount();
            if (error.code === "offline" && state.phase !== "signed-out") throw problem(["signed-in", "banned"].includes(state.phase) ? "delete-failed" : "delete-unknown");
            if (error.code !== "offline") throw error;
        }
        writeSync(null);
        showSignedOut();
    });
