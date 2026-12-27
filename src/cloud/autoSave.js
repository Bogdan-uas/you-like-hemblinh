import { noteAuto, readAccount, readSave, saveToCloud } from "./account.js";
import { MILESTONE_EVENT } from "./milestone.js";
import { readAccountName, readSync } from "./sync.js";

const CHECK_MS = 15000;
const EVERY_MS = 5 * 60000;
const AFTER_MILESTONE_MS = 12000;
const RETRY_MS = 5 * 60000;
const LONGEST_WAIT_MS = 10 * 60000;
const LOCK = "cloud-auto-save";
const VOLATILE = "festive_pile";
const LOUD = ["conflict", "full", "database-full", "too-big", "banned"];
const QUIET = ["busy", "cancelled", "moved", "incomplete"];

let saved = null;

const sameLocal = (a, b) => {
    const names = Object.keys(b).filter((name) => !name.startsWith(VOLATILE));
    return names.length === Object.keys(a).filter((name) => !name.startsWith(VOLATILE)).length && names.every((name) => a[name] === b[name]);
};

const isSame = (a, b) => !!a && a.page === b.page && JSON.stringify(a.keys) === JSON.stringify(b.keys) && sameLocal(a.local, b.local);

const whenIdle = () =>
    new Promise((resolve) => {
        if (window.requestIdleCallback) window.requestIdleCallback(resolve, { timeout: 4000 });
        else setTimeout(resolve, 200);
    });

const withLock = async (action) => {
    if (!navigator.locks) return action();
    return navigator.locks.request(LOCK, { ifAvailable: true }, (lock) => (lock ? action() : null));
};

const seriesRuns = () => document.documentElement.hasAttribute("data-series-on");

export const startAutoSave = (onTrouble) => {
    let milestoneAt = 0;
    let dueSince = 0;
    let retryAt = 0;
    let running = false;
    const told = new Set();

    const trouble = (code) => {
        noteAuto(code);
        if (!LOUD.includes(code) || told.has(code)) return;
        told.add(code);
        onTrouble(code);
    };

    const save = async () => {
        await whenIdle();
        const { auto, ask, job } = readAccount();
        if (!auto.on || ask || job) return;
        const before = await readSave();
        if (isSame(saved, before)) {
            retryAt = Date.now() + EVERY_MS;
            return;
        }
        const { saved: done } = await saveToCloud({ auto: true });
        if (!done) {
            retryAt = Date.now() + RETRY_MS;
            trouble("conflict");
            return;
        }
        saved = before;
        told.clear();
    };

    const check = async () => {
        const { auto, ask, job } = readAccount();
        const sync = readSync();
        if (running || !auto.on || !sync || !readAccountName() || ask || job || Date.now() < retryAt) return;
        if (sync.at > milestoneAt) milestoneAt = 0;
        const now = Date.now();
        const due = (milestoneAt && now - milestoneAt >= AFTER_MILESTONE_MS) || now - (sync.at ?? 0) >= EVERY_MS;
        if (!due) return;
        dueSince ||= now;
        if (seriesRuns() && now - dueSince < LONGEST_WAIT_MS) return;
        running = true;
        const milestone = milestoneAt;
        try {
            await withLock(save);
        } catch (error) {
            retryAt = Date.now() + (QUIET.includes(error.code) ? CHECK_MS * 2 : RETRY_MS);
            if (!QUIET.includes(error.code)) trouble(error.code ?? "server");
        } finally {
            running = false;
            dueSince = 0;
            if (milestoneAt === milestone) milestoneAt = 0;
        }
    };

    const onMilestone = () => {
        milestoneAt = Date.now();
        if (!readAccount().auto.trouble) retryAt = 0;
    };

    const timer = setInterval(check, CHECK_MS);
    window.addEventListener(MILESTONE_EVENT, onMilestone);
    return () => {
        clearInterval(timer);
        window.removeEventListener(MILESTONE_EVENT, onMilestone);
    };
};
