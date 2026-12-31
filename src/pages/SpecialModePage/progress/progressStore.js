import { useSyncExternalStore } from "react";
import {
    INSURANCE_MIN_BEST_OF,
    isLongShotBonusChance,
    PROGRESS_LS_KEY,
    PROGRESS_SNAPSHOT_LS_KEY,
    PROGRESS_VERSION,
    STREAK_STEP,
    isUpsetBonusChance,
    applyNeededPerk,
    bonusCapPoints,
    bonusOptionsFor,
    bonusPicksFor,
    bonusPointsUsed,
    levelInfo,
    achievementById,
    achievementXp,
    SECRET_ID,
    SIX_SEVEN_ID,
    hasSixSeven,
    gameOfAchievement,
} from "./progressConfig.js";
import { eggOf, rainbowStep } from "../phantom/phantomQuest.js";
import { applyFestiveGambling, applyFestiveSeries, applyMainDayBonus, festiveFactsOf } from "./festiveProgress.js";
import { getFestive } from "../../../festive/festiveState.js";
import { missedMainDays } from "../../../festive/calendar.js";
import { eventOf as festiveEventOf } from "../../../festive/quests.js";
import { bannersOf, gBuy, gRefundSkill, hangBanners, buyCosmetic, buySkill, cosmeticRefundStatus, perksOf, refundCosmetic, refundSkill, refundStatus, pointsOf, resetTree, setFocus, showmanOf, skillStatus, tradeShowman, wearCosmetic } from "./skillTree.js";
import { gPointsOf } from "./gamblingTree.js";
import { gBuyBooster, gSetBoosterSlots } from "./gamblingBoosters.js";
import { isHardOrHarder } from "./gamblingStats.js";
import { CHEST_PARTS, CHEST_POINTS } from "./skillTreeData.js";
import { chooseLine, recordVisit, shopContextOf } from "./shopkeeper.js";
import { eggById } from "./shopTalk.js";
import { ensureTasks, markTasksSeen, mergeTasksOnRestore, rerollTask, unseenTaskIds as unseenTaskIdsOf } from "./tasks.js";
import { applyGamblingEvent, seedGamblingStats } from "./gamblingEngine.js";
import { applyEventFinish, applySeries, computeBackfill, computeCatchUp, dayKey, emptyProgress, lowerAchievementTier, makeGain, normalizeProgress, recheckAchievements, resetAchievements } from "./progressEngine.js";

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
        return null;
    }
};

const write = (key, value) => {
    try {
        if (value == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
    } catch {
        return;
    }
};

let progress = ensureTasks(normalizeProgress(read(PROGRESS_LS_KEY)));
write(PROGRESS_LS_KEY, progress);
let ui = { displayXp: progress.xp, queue: [], screen: null, summary: null, catchUp: null, insuranceArmed: false, bonusArmed: [], lastPick: null };
let snapshot = { progress, ui };
const listeners = new Set();
let queueKey = 0;

let notifyQueued = false;

const notify = () => {
    notifyQueued = false;
    listeners.forEach((listener) => listener());
};

const publish = () => {
    snapshot = { progress, ui };
    if (notifyQueued) return;
    notifyQueued = true;
    queueMicrotask(notify);
};

const setProgress = (next) => {
    progress = ensureTasks(next);
    write(PROGRESS_LS_KEY, progress);
};

const setUi = (patch) => {
    ui = { ...ui, ...patch };
};

export const subscribeProgress = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const getProgress = () => snapshot;

export const useProgress = () => useSyncExternalStore(subscribeProgress, getProgress);

export const useOwnBanners = () => useSyncExternalStore(subscribeProgress, () => bannersOf(snapshot.progress));

export const useHudPerksShown = () => {
    const { progress: state } = useProgress();
    return !!(state.activePick?.insured || state.activePick?.allIn || state.activePick?.bonus || state.activePick?.bonuses?.length);
};

export const progressSixSeven = (kind) => {
    if (hasSixSeven(progress)) return false;
    const a = achievementById[SIX_SEVEN_ID];
    const before = progress.xp;
    const gain = { ...makeGain("achievement", a.name, achievementXp(a), "Achievement"), unlock: { id: a.id, tier: -1 } };
    setProgress({ ...progress, xp: progress.xp + gain.xp, achievements: { ...progress.achievements, [SIX_SEVEN_ID]: { tier: 1, at: new Date().toISOString(), seen: false, via: kind } } });
    enqueue(before, [gain]);
    publish();
    return true;
};

export const progressUnlockSecret = (id, via = null) => {
    const a = achievementById[id];
    if (!a || (progress.achievements[id]?.tier ?? 0) > 0) return false;
    const before = progress.xp;
    const gain = { ...makeGain("achievement", a.name, achievementXp(a), "Achievement"), unlock: { id: a.id, tier: -1 } };
    setProgress({ ...progress, xp: progress.xp + gain.xp, achievements: { ...progress.achievements, [id]: { tier: 1, at: new Date().toISOString(), seen: false, ...(via ? { via } : {}) } } });
    enqueue(before, [gain]);
    publish();
    return true;
};

export const progressHomeXp = (source, label, xp, detail = "") => {
    if (!(xp > 0)) return false;
    const before = progress.xp;
    const gain = makeGain(source, label, xp, detail);
    setProgress({ ...progress, xp: progress.xp + gain.xp });
    enqueue(before, [gain]);
    publish();
    return true;
};

const SIX_SEVEN_MARK = 67;

const sixSevenLater = (kind) => setTimeout(() => progressSixSeven(kind), 0);

const enqueue = (fromXp, gains) => {
    if (levelInfo(fromXp).level < SIX_SEVEN_MARK && levelInfo(progress.xp).level >= SIX_SEVEN_MARK) sixSevenLater("level");
    const plain = gains.filter((g) => g.source !== "achievement" && g.source !== "task" && g.source !== "pantheon");
    const awards = gains.filter((g) => g.source === "pantheon");
    const tasks = gains.filter((g) => g.source === "task");
    const achievements = gains.filter((g) => g.source === "achievement");
    const items = [];
    let cursor = fromXp;
    if (plain.length) {
        const sum = plain.reduce((total, g) => total + g.xp, 0);
        items.push({ key: ++queueKey, type: "xp", gains: plain, fromXp: cursor, toXp: cursor + sum });
        cursor += sum;
    }
    tasks.forEach((gain) => {
        items.push({ key: ++queueKey, type: "task", gain, fromXp: cursor, toXp: cursor + gain.xp });
        cursor += gain.xp;
    });
    achievements.forEach((gain) => {
        items.push({ key: ++queueKey, type: "achievement", gain, fromXp: cursor, toXp: cursor + gain.xp });
        cursor += gain.xp;
    });
    if (awards.length) {
        const sum = awards.reduce((total, g) => total + g.xp, 0);
        items.push({ key: ++queueKey, type: "xp", gains: awards, fromXp: cursor, toXp: cursor + sum });
        cursor += sum;
    }
    if (!items.length) return;
    const queue = [...ui.queue];
    items.forEach((item) => {
        const last = queue[queue.length - 1];
        if (item.type === "xp" && last?.type === "xp" && queue.length >= 2) {
            queue[queue.length - 1] = { ...last, gains: [...last.gains, ...item.gains], toXp: item.toXp };
        } else {
            queue.push(item);
        }
    });
    setUi({ queue });
};

export const progressSeriesFinished = (info) => {
    const before = progress.xp;
    const streakBefore = progress.stats.dailyStreak ?? 0;
    const result = applySeries(progress, info);
    let state = result.state;
    let gains = result.gains;
    if (info.festive) {
        const festive = applyFestiveSeries(state, info.festive, festiveFactsOf(info, result.gains));
        state = festive.state;
        gains = [...gains, ...festive.gains];
    }
    const mainBonus = applyMainDayBonus(state, getFestive().event, gains);
    state = mainBonus.state;
    gains = [...gains, ...mainBonus.gains];
    setProgress(state);
    setUi({ lastPick: result.pick });
    enqueue(before, gains);
    const rainbow = rainbowStep(eggOf(progress), { pickedName: info.pickedName, correct: !info.tie && info.pickedSets > info.otherSets, tie: !!info.tie });
    if (rainbow) {
        setProgress({ ...progress, egg: rainbow.egg });
        setUi({ eggGlint: { ...rainbow.glint, key: Date.now() } });
    }
    publish();
    const rounds = (info.sets || []).reduce((sum, set) => sum + (set.left ?? 0) + (set.right ?? 0), 0);
    if (rounds === SIX_SEVEN_MARK) sixSevenLater("rounds");
    if (streakBefore !== SIX_SEVEN_MARK && progress.stats.dailyStreak === SIX_SEVEN_MARK) sixSevenLater("streak");
};

export const progressSeedGambling = (hall) => {
    if (progress.gstats?.hallSeeded) return;
    const before = progress.xp;
    const result = seedGamblingStats(progress, hall);
    setProgress(result.state);
    if (result.gains.length) enqueue(before, result.gains);
    publish();
};

const RUN_LEDGER_KEY = "gamblingRunLedger";
let runLedger = read(RUN_LEDGER_KEY);

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const keysOf = (...objects) => [...new Set(objects.flatMap((o) => (o && typeof o === "object" ? Object.keys(o) : [])))];
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const LEDGER_SKIP = new Set(["xp", "achievements", "tasks", "taskHistory", "stats", "event", "eventStash", "festive"]);

const bonusOf = (state, key) => state.festive?.runs?.[key]?.main?.bonusXp ?? 0;

const withoutFestiveBonus = (festive, bonus) => {
    const runs = { ...(festive?.runs || {}) };
    Object.entries(bonus || {}).forEach(([key, xp]) => {
        const run = runs[key];
        if (!run?.main) return;
        runs[key] = { ...run, main: { ...run.main, bonusXp: Math.max(0, (run.main.bonusXp ?? 0) - xp) } };
    });
    return { ...festive, runs };
};

const noteChanges = (bucket, a, b, keys) =>
    keys.forEach((k) => {
        if (same(a?.[k], b?.[k])) return;
        bucket[k] = { prev: k in bucket ? bucket[k].prev : a?.[k] ?? null, after: b?.[k] ?? null };
    });

const undoChanges = (bucket, target) => {
    const out = { ...(target || {}) };
    Object.entries(bucket || {}).forEach(([k, { prev, after }]) => {
        if (isNum(prev ?? 0) && isNum(after) && isNum(out[k] ?? 0)) {
            out[k] = (out[k] ?? 0) - (after - (prev ?? 0));
            return;
        }
        if (!same(out[k], after)) return;
        if (prev == null) delete out[k];
        else out[k] = prev;
    });
    return out;
};

const noteRun = (before, after) => {
    if (!runLedger) return;
    const ledger = runLedger;
    ledger.xp += after.xp - before.xp;
    noteChanges(ledger.keys, before, after, keysOf(before, after).filter((k) => !LEDGER_SKIP.has(k)));
    noteChanges(ledger.ach, before.achievements, after.achievements, keysOf(before.achievements, after.achievements));
    noteChanges(ledger.stats, before.stats, after.stats, keysOf(before.stats, after.stats).filter((k) => k !== "dayLog"));
    keysOf(after.stats?.dayLog).forEach((day) => {
        const a = before.stats?.dayLog?.[day] || {};
        const b = after.stats.dayLog[day] || {};
        keysOf(a, b).forEach((field) => {
            const d = (isNum(b[field]) ? b[field] : 0) - (isNum(a[field]) ? a[field] : 0);
            if (!d) return;
            ledger.days[day] = { ...(ledger.days[day] || {}), [field]: (ledger.days[day]?.[field] ?? 0) + d };
        });
    });
    keysOf(after.tasks).forEach((cat) => {
        (after.tasks[cat]?.list || []).forEach((task) => {
            const old = (before.tasks?.[cat]?.list || []).find((t) => t.uid === task.uid) ?? null;
            if (same(old, task)) return;
            const key = `${cat}:${task.uid}`;
            ledger.tasks[key] = { prev: key in ledger.tasks ? ledger.tasks[key].prev : old, after: task };
        });
    });
    keysOf(after.festive?.runs).forEach((key) => {
        const d = bonusOf(after, key) - bonusOf(before, key);
        if (d) ledger.festive = { ...ledger.festive, [key]: (ledger.festive?.[key] ?? 0) + d };
    });
    const oldLog = new Set(before.taskHistory?.log || []);
    ledger.history.push(...(after.taskHistory?.log || []).filter((entry) => !oldLog.has(entry)));
    if (before.event && after.event && isNum(before.event.startXp) && isNum(after.event.startXp) && after.event.startXp !== before.event.startXp) {
        ledger.eventShift += after.event.startXp - before.event.startXp;
        ledger.eventAfter = after.event.startXp;
    }
    write(RUN_LEDGER_KEY, ledger);
};

export const progressStartGamblingRun = (runId) => {
    runLedger = { runId, xp: 0, keys: {}, ach: {}, stats: {}, days: {}, tasks: {}, history: [], festive: {}, eventShift: 0, eventAfter: null };
    write(RUN_LEDGER_KEY, runLedger);
};

export const progressEndGamblingRun = () => {
    runLedger = null;
    write(RUN_LEDGER_KEY, null);
};

export const progressRollbackGamblingRun = () => {
    const ledger = runLedger;
    progressEndGamblingRun();
    if (!ledger) return null;
    const touched = ledger.xp || keysOf(ledger.keys, ledger.ach, ledger.stats, ledger.days, ledger.tasks).length || ledger.history.length;
    if (!touched) return null;
    const next = undoChanges(ledger.keys, progress);
    next.xp = Math.max(0, progress.xp - ledger.xp);
    if (keysOf(ledger.festive).length) next.festive = withoutFestiveBonus(progress.festive, ledger.festive);
    next.achievements = undoChanges(ledger.ach, progress.achievements);
    const stats = undoChanges(ledger.stats, progress.stats);
    const dayLog = { ...(progress.stats?.dayLog || {}) };
    Object.entries(ledger.days).forEach(([day, fields]) => {
        if (!dayLog[day]) return;
        const entry = { ...dayLog[day] };
        Object.entries(fields).forEach(([field, d]) => {
            if (!isNum(entry[field])) return;
            entry[field] -= d;
            if (!entry[field]) delete entry[field];
        });
        if (Object.values(entry).some(Boolean)) dayLog[day] = entry;
        else delete dayLog[day];
    });
    next.stats = { ...stats, dayLog };
    const tasks = { ...(progress.tasks || {}) };
    Object.entries(ledger.tasks).forEach(([key, { prev, after }]) => {
        const cut = key.indexOf(":");
        const cat = key.slice(0, cut);
        const uid = key.slice(cut + 1);
        if (!tasks[cat]?.list) return;
        tasks[cat] = {
            ...tasks[cat],
            list: tasks[cat].list.map((task) => {
                if (String(task.uid) !== uid || !same(task, after)) return task;
                return prev ?? { ...task, progress: 0, done: false, doneAt: null, seen: true };
            }),
        };
    });
    next.tasks = tasks;
    if (ledger.history.length && progress.taskHistory) {
        const left = [...ledger.history];
        const log = [];
        [...progress.taskHistory.log].reverse().forEach((entry) => {
            const i = left.findIndex((item) => same(item, entry));
            if (i >= 0) left.splice(i, 1);
            else log.unshift(entry);
        });
        const done = { ...progress.taskHistory.done };
        const xp = { ...progress.taskHistory.xp };
        ledger.history.forEach((entry) => {
            done[entry.c] = Math.max(0, (done[entry.c] ?? 0) - 1);
            xp[entry.c] = Math.max(0, (xp[entry.c] ?? 0) - entry.x);
        });
        Object.keys(done).forEach((c) => {
            if (!done[c]) delete done[c];
        });
        Object.keys(xp).forEach((c) => {
            if (!xp[c]) delete xp[c];
        });
        next.taskHistory = { ...progress.taskHistory, log, done, xp };
    }
    if (ledger.eventShift && progress.event && progress.event.startXp === ledger.eventAfter) next.event = { ...progress.event, startXp: Math.max(0, progress.event.startXp - ledger.eventShift) };
    setProgress(next);
    setUi({ queue: [], displayXp: progress.xp });
    publish();
    return { xp: ledger.xp };
};

const festiveFromGambling = (ev) => {
    const { event: holiday, dayKey: festiveDay } = getFestive();
    if (!holiday) return [];
    const startBefore = progress.event?.startXp;
    const quests = applyFestiveGambling(progress, { ...holiday, dayKey: festiveDay }, { twists: ev.festiveTwists ?? 0, day: !!progress.stats.dayLog?.[dayKey(Date.now())]?.gd });
    if (quests.state === progress) return [];
    const mainBonus = applyMainDayBonus(quests.state, holiday, quests.gains, "quest");
    setProgress(mainBonus.state);
    if (runLedger?.eventAfter != null && runLedger.eventAfter === startBefore) {
        runLedger.eventAfter = progress.event.startXp;
        write(RUN_LEDGER_KEY, runLedger);
    }
    return [...quests.gains, ...mainBonus.gains];
};

export const progressGamblingEvent = (ev) => {
    const before = progress.xp;
    const streakBefore = progress.stats.dailyStreak ?? 0;
    const stateBefore = progress;
    const result = applyGamblingEvent(progress, ev);
    const mainBonus = applyMainDayBonus(result.state, getFestive().event, result.gains, "gambling");
    const gains = [...result.gains, ...mainBonus.gains];
    setProgress(mainBonus.state);
    if (ev.kind === "run") progressEndGamblingRun();
    else noteRun(stateBefore, progress);
    gains.push(...festiveFromGambling(ev));
    if (gains.length) enqueue(before, gains);
    if (ev.kind === "run" && ev.won && isHardOrHarder(ev.difficulty)) giveChestPart("gambling");
    publish();
    if (streakBefore !== SIX_SEVEN_MARK && progress.stats.dailyStreak === SIX_SEVEN_MARK) sixSevenLater("streak");
};

export const progressPatchEgg = (patch) => {
    const egg = eggOf(progress);
    const next = typeof patch === "function" ? patch(egg) : { ...egg, ...patch };
    setProgress({ ...progress, egg: next });
    publish();
};

export const progressPhantomResult = (attempt) => {
    const egg = eggOf(progress);
    const first = attempt.won && !egg.won;
    const before = progress.xp;
    let next = {
        ...progress,
        egg: { ...egg, stage: "met", attempts: [...egg.attempts, attempt], won: egg.won ?? (attempt.won ? { at: attempt.at, attemptId: attempt.id, witnessId: attempt.witnessId, score: [attempt.setLeft, attempt.setRight] } : null) },
    };
    const gains = [];
    if (first && !next.achievements[SECRET_ID]) {
        const a = achievementById[SECRET_ID];
        const gain = { ...makeGain("achievement", a.name, achievementXp(a), "Achievement"), unlock: { id: a.id, tier: -1 } };
        next = { ...next, xp: next.xp + gain.xp, achievements: { ...next.achievements, [SECRET_ID]: { tier: 1, at: attempt.at, seen: false } } };
        gains.push(gain);
    }
    const mainBonus = applyMainDayBonus(next, getFestive().event, gains);
    setProgress(mainBonus.state);
    enqueue(before, [...gains, ...mainBonus.gains]);
    publish();
};

export const progressOpenArena = (arena) => {
    setUi({ arena: { ...arena, key: Date.now() } });
    publish();
};

export const progressHoldQueue = (delta) => {
    setUi({ holds: Math.max(0, (ui.holds ?? 0) + delta) });
    publish();
};

export const progressCloseArena = () => {
    setUi({ arena: null });
    publish();
};

export const progressSetPhantomHost = (on) => {
    setUi({ phantomHost: !!on, phantomSeries: on ? ui.phantomSeries ?? null : null });
    publish();
};

export const progressRequestPhantomSeries = (request) => {
    if (!ui.phantomHost) return false;
    setUi({ phantomSeries: { ...request, key: Date.now() }, arena: null, screen: null });
    publish();
    return true;
};

export const progressTakePhantomSeries = () => {
    const request = ui.phantomSeries ?? null;
    if (request) {
        setUi({ phantomSeries: null });
        publish();
    }
    return request;
};

const keepEgg = (saved, current) => {
    const now = eggOf({ egg: current });
    return now.stage === "riddle" ? { ...now, rainbow: eggOf({ egg: saved }).rainbow } : now;
};

const keepSecret = (state, current) => {
    if (!state.egg?.won || state.achievements[SECRET_ID] || !current.achievements[SECRET_ID]) return state;
    return { ...state, xp: state.xp + achievementXp(achievementById[SECRET_ID]), achievements: { ...state.achievements, [SECRET_ID]: { ...current.achievements[SECRET_ID], seen: true } } };
};

const withoutPrize = (gains) => gains.filter((gain) => gain.source !== "logoPrize");

export const progressEventFinished = (record) => {
    if (!record) return;
    const before = progress.xp;
    const champion = !!record.pickemWon && !!record.results?.winner && !!(progress.event?.finalCorrect ?? progress.event?.lastCorrect);
    const result = applyEventFinish(progress, record);
    const mainBonus = applyMainDayBonus(result.state, getFestive().event, withoutPrize(result.gains));
    const summary = mainBonus.state.lastSummary;
    setProgress(mainBonus.gains.length && summary ? { ...mainBonus.state, lastSummary: { ...summary, endXp: mainBonus.state.xp, gains: [...summary.gains, ...mainBonus.gains] } } : mainBonus.state);
    enqueue(before, [...result.gains, ...mainBonus.gains]);
    if (champion) giveChestPart("special");
    publish();
    if (record.pickemSixSeven) sixSevenLater("pickem");
};

export const progressCompleteQueueItem = (key) => {
    const item = ui.queue.find((q) => q.key === key);
    setUi({ queue: ui.queue.filter((q) => q.key !== key), displayXp: item ? item.toXp : ui.displayXp });
    publish();
};

export const progressWithNeededPerk = (record) => {
    const cut = progress.event?.neededCut;
    return cut && record && cut.after === record.neededPickemPoints && cut.before > cut.after ? { ...record, neededPerk: cut } : record;
};

export const currentLevel = () => levelInfo(progress.xp).level;

export const currentPerks = () => perksOf(progress);

const ensureEvent = (state) => (state.event ? state : { ...state, event: { startXp: state.xp, gains: [], series: 0, simulated: false, insuranceUsed: 0, rounds: {}, lastCorrect: null, perkUses: [] } });

export const insuranceLeft = () => Math.max(0, currentPerks().insurance - (progress.event?.insuranceUsed ?? 0));

export const progressSetInsuranceArmed = (armed) => {
    setUi({ insuranceArmed: !!armed && insuranceLeft() > 0 });
    publish();
};

export const insuranceMinBestOf = (perks = currentPerks()) => (perks.safeHands ? 1 : INSURANCE_MIN_BEST_OF);

export const allInLeft = (state = progress) => (perksOf(state).allIn ? Math.max(0, 1 - (state.event?.allInUsed ?? 0)) : 0);

export const hotHandUsed = (state = progress) => (state.event?.perkUses ?? []).filter((use) => use.type === "hotHand").length;

export const HOT_HAND_STREAK = 10;
export const HOT_HAND_MAX = 3;

export const progressSetAllInArmed = (armed) => {
    setUi({ allInArmed: !!armed && allInLeft() > 0 });
    publish();
};

export const progressSetBonusArmed = (types) => {
    setUi({ bonusArmed: Array.isArray(types) ? types : types ? [types] : [] });
    publish();
};

export const streakReadyNext = (state = progress) => ((state.stats.streak ?? 0) + 1) % STREAK_STEP === 0;

const PICK_PERK_KEYS = ["insured", "insurePct", "insureUp", "allIn", "hotHand", "streakBefore", "shieldReady", "bonusMode", "bonuses", "bonusCap", "bonusLeft", "gfBonus", "upsetBonus", "longShotBonus", "streakBonus", "comebackBonus", "sweepBonus", "overtimeBonus", "deciderBonus", "knockoutBonus", "longSeriesBonus"];

export const progressSetNeeded = (points) => {
    const needed = Number.isFinite(points) ? points : null;
    if (ui.needed === needed) return;
    setUi({ needed });
    publish();
};

export const progressBonusCap = (state = progress, needed = ui.needed) => {
    const pct = perksOf(state).bonusCap;
    const cap = bonusCapPoints(needed, pct);
    return { pct, cap, left: Math.max(0, cap - bonusPointsUsed(state.event)) };
};

export const progressBuildPickPerks = ({ chance, stage, label = "", bestOf = 1, roundKey = null, knockout = false, elimination = knockout, needed = ui.needed }) => {
    const perks = currentPerks();
    const known = Number.isFinite(chance);
    const cap = progressBonusCap(progress, needed);
    const options = bonusOptionsFor({ perks, stage, bestOf, knockout: elimination, streakReady: streakReadyNext(), chance: known ? chance : null });
    const armed = Array.isArray(ui.bonusArmed) ? ui.bonusArmed : [];
    const chosen = cap.left > 0 ? options.filter((option) => armed.includes(option.type)).slice(0, bonusPicksFor(perks)) : [];
    const readyOf = (type) => (type === "upsetBonus" ? isUpsetBonusChance(chance) : type === "longShotBonus" ? isLongShotBonusChance(chance) : true);
    const insured = ui.insuranceArmed && insuranceLeft() > 0 && bestOf >= insuranceMinBestOf(perks);
    const allIn = !!ui.allInArmed && allInLeft() > 0;
    const hotHand = !!perks.hotHand && (progress.stats.streak ?? 0) >= HOT_HAND_STREAK && hotHandUsed() < HOT_HAND_MAX && cap.left - chosen.reduce((sum, option) => sum + (option.value || 0), 0) > 0;
    const pick = {
        chance: known ? chance : null,
        stage: stage ?? null,
        label,
        bestOf,
        roundKey,
        knockout,
        insured,
        insurePct: insured ? perks.insurePct || 50 : 0,
        insureUp: insured && !!perks.safeHands,
        allIn,
        hotHand,
        streakBefore: progress.stats.streak ?? 0,
        shieldReady: Math.max(0, perks.streakShield - (progress.event?.shieldsUsed ?? 0)) > 0,
        bonusMode: "pick",
        bonuses: chosen.length ? chosen.map((option) => ({ type: option.type, value: option.value, ready: readyOf(option.type) })) : null,
        bonusCap: cap.cap,
        bonusLeft: cap.left,
    };
    let next = ensureEvent(progress);
    if (insured) next = { ...next, event: { ...next.event, insuranceUsed: (next.event.insuranceUsed ?? 0) + 1 } };
    if (allIn) next = { ...next, event: { ...next.event, allInUsed: (next.event.allInUsed ?? 0) + 1 } };
    setProgress({ ...next, activePick: pick });
    setUi({ insuranceArmed: false, allInArmed: false, bonusArmed: [], lastPick: null });
    publish();
    return Object.fromEntries(PICK_PERK_KEYS.filter((key) => pick[key]).map((key) => [key, pick[key]]));
};

export const progressRecallPick = () => {
    const pick = progress.activePick;
    if (!pick) return;
    const event = progress.event ? { ...progress.event } : null;
    if (event && pick.insured) event.insuranceUsed = Math.max(0, (event.insuranceUsed ?? 0) - 1);
    if (event && pick.allIn) event.allInUsed = Math.max(0, (event.allInUsed ?? 0) - 1);
    if (event && pick.simulatedFirst) event.simulated = false;
    setProgress({ ...progress, event, activePick: null });
    publish();
};

export const progressMarkSimulated = () => {
    const next = ensureEvent(progress);
    if (next.event.simulated) return;
    setProgress({ ...next, event: { ...next.event, simulated: true }, activePick: next.activePick ? { ...next.activePick, simulatedFirst: true } : next.activePick });
    publish();
};

export const progressNeededPreview = (roll) => applyNeededPerk(roll, currentPerks());

export const progressApplyNeededPerk = (roll, slot = null) => {
    const reduced = applyNeededPerk(roll, currentPerks());
    if (reduced !== roll.points) {
        const cut = { before: roll.points, after: reduced, pct: currentPerks().needed, min: roll.min };
        if (slot && slot !== (progress.eventSlot ?? "main")) {
            const stash = { ...(progress.eventStash || {}) };
            const target = stash[slot] ?? ensureEvent({ ...progress, event: null }).event;
            setProgress({ ...progress, eventStash: { ...stash, [slot]: { ...target, neededCut: cut } } });
        } else {
            const next = ensureEvent(progress);
            setProgress({ ...next, event: { ...next.event, neededCut: cut } });
        }
        publish();
    }
    return reduced;
};

export const progressUseEventSlot = (slot) => {
    const current = progress.eventSlot ?? "main";
    if (!slot || slot === current) return;
    const stash = { ...(progress.eventStash || {}) };
    stash[current] = progress.event ?? null;
    const event = stash[slot] ?? null;
    delete stash[slot];
    setProgress({ ...progress, event, eventSlot: slot, eventStash: stash });
    setUi({ insuranceArmed: false, bonusArmed: [] });
    publish();
};


export const progressTakeSnapshot = () => write(PROGRESS_SNAPSHOT_LS_KEY, progress);

export const progressEnsureSnapshot = () => {
    if (!read(PROGRESS_SNAPSHOT_LS_KEY)) write(PROGRESS_SNAPSHOT_LS_KEY, progress);
};

export const progressClearSnapshot = () => write(PROGRESS_SNAPSHOT_LS_KEY, null);

export const progressRestoreSnapshot = (droppedRecordIds = []) => {
    const saved = read(PROGRESS_SNAPSHOT_LS_KEY);
    write(PROGRESS_SNAPSHOT_LS_KEY, null);
    if (!saved) return;
    const dropped = new Set(droppedRecordIds);
    const lastSummary = dropped.has(progress.lastSummary?.id) ? saved.lastSummary ?? null : progress.lastSummary;
    const pendingSummary = dropped.has(progress.pendingSummary) ? saved.pendingSummary ?? null : progress.pendingSummary;
    setProgress(keepSecret({ ...normalizeProgress(saved), tasks: mergeTasksOnRestore(saved.tasks, progress.tasks), lastSummary, pendingSummary, event: null, eventSlot: "main", eventStash: null, activePick: null, catchUpDone: true, egg: keepEgg(saved.egg, progress.egg), festive: progress.festive ? { ...saved.festive, lastOpen: progress.festive.lastOpen, mainSeen: progress.festive.mainSeen } : saved.festive }, progress));
    setUi({ queue: [], displayXp: progress.xp, insuranceArmed: false });
    publish();
};

export const openProgressScreen = (tab = "level") => {
    setUi({ screen: tab });
    publish();
};

export const closeProgressScreen = () => {
    setUi({ screen: null });
    publish();
};

export const progressOpenSummaryThen = (onContinue) => {
    if (!progress.pendingSummary) return false;
    const data = progress.lastSummary?.id === progress.pendingSummary ? progress.lastSummary : null;
    setProgress({ ...progress, pendingSummary: null });
    if (!data) {
        publish();
        return false;
    }
    setUi({ summary: { data, onContinue } });
    publish();
    return true;
};

export const progressOpenLastSummary = () => {
    if (!progress.lastSummary) return;
    setUi({ summary: { data: progress.lastSummary, onContinue: null, replay: true }, screen: null });
    publish();
};

export const progressCloseSummary = () => {
    const onContinue = ui.summary?.onContinue;
    setUi({ summary: null, displayXp: Math.max(ui.displayXp, ui.queue.length ? ui.displayXp : progress.xp) });
    publish();
    if (onContinue) onContinue();
};

export const progressRunCatchUp = (records) => {
    if (progress.catchUpDone) return;
    if (!records?.length) {
        setProgress({ ...progress, catchUpDone: true });
        publish();
        return;
    }
    const { state, summary } = computeCatchUp(records);
    setProgress({ ...state, catchUpDone: true });
    setUi({ catchUp: summary, displayXp: 0, queue: [] });
    publish();
};

export const progressRecheck = () => {
    if (ui.summary || ui.catchUp) return;
    const before = progress.xp;
    const checked = recheckAchievements(progress);
    if (!checked.gains.length) return;
    const mainBonus = applyMainDayBonus(checked.state, getFestive().event, withoutPrize(checked.gains));
    const result = { ...checked, gains: [...checked.gains, ...mainBonus.gains], endXp: checked.endXp + mainBonus.gains.reduce((sum, gain) => sum + gain.xp, 0) };
    setProgress(mainBonus.state);
    if ((progress.event?.series ?? 0) > 0) {
        enqueue(before, result.gains);
    } else {
        const steps = result.gains.filter((gain) => gain.source === "achievement").length;
        setUi({
            displayXp: result.startXp,
            queue: [],
            summary: {
                data: {
                    id: `recheck-${Date.now()}`,
                    name: "Your progress was updated",
                    subtitle: steps ? `${steps} new achievement step${steps === 1 ? "" : "s"} from your progress` : "Your logo collection is complete!",
                    startXp: result.startXp,
                    endXp: result.endXp,
                    gains: result.gains,
                },
                onContinue: null,
            },
        });
    }
    publish();
};

export const progressFestiveVisit = (festive, isGreetingLater = false) => {
    const seen = progress.festive ?? {};
    if (!festive?.dayKey || seen.lastOpen === festive.dayKey) return null;
    if (isGreetingLater) {
        if (festive.event?.isMain && !seen.mainSeen?.[festive.event.key]) {
            setProgress({ ...progress, festive: { ...seen, mainSeen: { ...seen.mainSeen, [festive.event.key]: festive.dayKey } } });
            publish();
        }
        return null;
    }
    let missed = null;
    let greet = null;
    if (festive.eventsOn) {
        if (seen.lastOpen) {
            const [y, m, d] = seen.lastOpen.split("-").map(Number);
            missed = missedMainDays(new Date(y, m - 1, d), festive.date).find((day) => festiveEventOf(day.id) && !seen.mainSeen?.[day.key]) ?? null;
        }
        if (festive.event?.isMain && (seen.mainSeen?.[festive.event.key] ?? festive.dayKey) === festive.dayKey) greet = festive.event;
    }
    const mainSeen = greet ? { ...seen.mainSeen, [greet.key]: festive.dayKey } : seen.mainSeen;
    setProgress({ ...progress, festive: { ...seen, lastOpen: festive.dayKey, mainSeen } });
    publish();
    return missed || greet ? { missed, greet } : null;
};

export const progressRunBackfill = (records) => {
    if ((progress.v ?? 1) >= PROGRESS_VERSION) return;
    if (!records?.length) {
        setProgress({ ...progress, v: PROGRESS_VERSION });
        publish();
        return;
    }
    const result = computeBackfill(progress, records);
    setProgress(result.state);
    if (result.gains.length) {
        const steps = withoutPrize(result.gains).length;
        setUi({
            displayXp: result.startXp,
            queue: [],
            summary: {
                data: {
                    id: "history-backfill",
                    name: "Your history counts",
                    subtitle: steps ? `Your Hall of Fame already earned ${steps} new achievement steps` : "Your logo collection is complete!",
                    startXp: result.startXp,
                    endXp: result.endXp,
                    gains: result.gains,
                },
                onContinue: null,
            },
        });
    }
    publish();
};

export const unseenTaskIds = (state = progress, game = null) => unseenTaskIdsOf(state, game);

export const progressRefreshTasks = () => {
    const next = ensureTasks(progress);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const progressRerollTask = (cat, uid) => {
    const next = rerollTask(ensureTasks(progress), cat, uid);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const progressMarkTasksSeen = (uids) => {
    const next = markTasksSeen(progress, uids);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const unseenAchievementIds = (state = progress, game = null) =>
    Object.entries(state.achievements || {})
        .filter(([id, record]) => record?.seen === false && (!game || gameOfAchievement(achievementById[id]) === game))
        .map(([id]) => id);

export const progressResetAchievements = (ids) => {
    const result = resetAchievements(progress, ids);
    setProgress(result.state);
    setUi({ displayXp: progress.xp, queue: [] });
    publish();
    return result.removed;
};

export const progressLowerAchievement = (id, toTier) => {
    const result = lowerAchievementTier(progress, id, toTier);
    setProgress(result.state);
    setUi({ displayXp: progress.xp, queue: [] });
    publish();
    return result.removed;
};

export const progressMarkSeen = (ids) => {
    const fresh = ids.filter((id) => progress.achievements[id]?.seen === false);
    if (!fresh.length) return;
    const achievements = { ...progress.achievements };
    fresh.forEach((id) => {
        achievements[id] = { ...achievements[id], seen: true };
    });
    setProgress({ ...progress, achievements });
    publish();
};

export const progressMarkPantheonSeen = () => {
    if (!progress.pantheon || progress.pantheon.seen) return;
    setProgress({ ...progress, pantheon: { ...progress.pantheon, seen: true } });
    publish();
};

export const progressCloseCatchUp = () => {
    setUi({ catchUp: null, displayXp: progress.xp });
    publish();
};

export const progressResetAll = () => {
    write(PROGRESS_LS_KEY, null);
    write(PROGRESS_SNAPSHOT_LS_KEY, null);
    progress = emptyProgress();
    setUi({ displayXp: 0, queue: [], screen: null, summary: null, catchUp: null, insuranceArmed: false });
    publish();
};

export const progressBuySkill = (id) => {
    const before = progress;
    const next = buySkill(progress, id);
    if (next === before) return false;
    setProgress(next);
    publish();
    return true;
};

export const progressBuyGSkill = (id) => {
    const next = gBuy(progress, id);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

export const progressRefundGSkill = (id) => {
    const result = gRefundSkill(progress, id);
    if (result.state === progress) return null;
    const from = progress.xp;
    setProgress(result.state);
    setUi({ displayXp: progress.xp, queue: [] });
    publish();
    return { xp: result.xp, from, to: progress.xp };
};

export const progressRefundSkill = (id) => {
    const result = refundSkill(progress, id);
    if (result.state === progress) return null;
    const from = progress.xp;
    setProgress(result.state);
    setUi({ displayXp: progress.xp, queue: [] });
    publish();
    return { xp: result.xp, from, to: progress.xp };
};

export const progressBuyCosmetic = (category, key) => {
    const next = buyCosmetic(progress, category, key);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

export const progressRefundCosmetic = (category, key) => {
    const result = refundCosmetic(progress, category, key);
    if (result.state === progress) return null;
    const from = progress.xp;
    setProgress(result.state);
    setUi({ displayXp: progress.xp, queue: [] });
    publish();
    return { xp: result.xp, from, to: progress.xp };
};

export const progressWearCosmetic = (category, key) => {
    const next = wearCosmetic(progress, category, key);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const progressHangBanners = (ids) => {
    const next = hangBanners(progress, ids);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const progressVisitShop = () => {
    const festive = getFestive();
    const ctx = shopContextOf(progress, { now: Date.now(), dayKey: festive.dayKey, holiday: festive.event?.name ?? null, holidayId: festive.event?.id ?? null, daysToHoliday: festive.event?.daysToMain ?? 0 });
    const line = chooseLine(ctx);
    return { ...line, ctx };
};

export const progressRecordShopVisit = (visit) => {
    if (!visit?.ctx) return;
    setProgress(recordVisit(progress, visit.ctx, visit));
    publish();
};

export const progressBuyBooster = (key) => {
    const next = gBuyBooster(progress, key, gPointsOf(progress).free);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

export const progressSetBoosterSlots = (slots) => {
    const next = gSetBoosterSlots(progress, slots);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

export const progressTradeShowman = (kind, page, amount) => {
    const pageFree = page === "special" ? pointsOf(progress).free : gPointsOf(progress).free;
    const next = tradeShowman(progress, kind, page, amount, pageFree);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

const heldShop = { from: null, gains: [] };

export const progressShopEgg = (id) => {
    const egg = eggById[id];
    if (!egg) return null;
    const showman = showmanOf(progress);
    if (showman.shop.eggs[id]) return null;
    const shop = { ...showman.shop, eggs: { ...showman.shop.eggs, [id]: Date.now() } };
    const ledger = egg.prize.points ? { ...showman.ledger, gift: showman.ledger.gift + egg.prize.points } : showman.ledger;
    const xp = egg.prize.xp ?? 0;
    if (xp > 0) {
        if (heldShop.from === null) heldShop.from = progress.xp;
        heldShop.gains.push(makeGain(`shop:${id}`, egg.name, xp, "Wendel's Wonders"));
    }
    setProgress({ ...progress, xp: progress.xp + xp, showman: { ...showman, ledger, shop } });
    publish();
    return egg;
};

const chestListeners = new Set();

export const onChestPart = (listener) => {
    chestListeners.add(listener);
    return () => chestListeners.delete(listener);
};

const withChest = (patch) => {
    const showman = showmanOf(progress);
    setProgress({ ...progress, showman: { ...showman, chest: { ...showman.chest, ...patch(showman.chest) } } });
};

const giveChestPart = (part, seen = false) => {
    const chest = showmanOf(progress).chest;
    if (!CHEST_PARTS.includes(part) || chest.parts[part] || chest.opened) return false;
    withChest((c) => ({ parts: { ...c.parts, [part]: Date.now() }, seen: seen ? { ...c.seen, [part]: true } : c.seen }));
    if (!seen) setTimeout(() => chestListeners.forEach((listener) => listener(part)), 1800);
    return true;
};

export const progressChestPart = (part) => {
    if (!giveChestPart(part, true)) return false;
    publish();
    return true;
};

export const progressChestSeen = () => {
    const chest = showmanOf(progress).chest;
    if (Object.keys(chest.parts).every((part) => chest.seen[part])) return;
    withChest((c) => ({ seen: Object.fromEntries(Object.keys(c.parts).map((part) => [part, true])) }));
    publish();
};

export const progressChestTold = () => {
    if (showmanOf(progress).chest.told) return;
    withChest(() => ({ told: Date.now() }));
    publish();
};

export const progressOpenChest = () => {
    const showman = showmanOf(progress);
    if (showman.chest.opened || !CHEST_PARTS.every((part) => showman.chest.parts[part])) return false;
    setProgress({ ...progress, showman: { ...showman, ledger: { ...showman.ledger, gift: showman.ledger.gift + CHEST_POINTS }, chest: { ...showman.chest, opened: Date.now() } } });
    publish();
    return true;
};

export const progressFlushShopPrizes = () => {
    if (!heldShop.gains.length) return;
    const from = heldShop.from;
    const gains = heldShop.gains;
    heldShop.from = null;
    heldShop.gains = [];
    enqueue(from, gains);
    publish();
};

export const progressSetFocus = (kind) => {
    const next = setFocus(progress, kind);
    if (next === progress) return;
    setProgress(next);
    publish();
};

export const progressResetTree = () => {
    const next = resetTree(progress);
    if (next === progress) return false;
    setProgress(next);
    publish();
    return true;
};

export { cosmeticRefundStatus, refundStatus, skillStatus };

export const progressIsPristine = () => progress.xp === 0 && !Object.keys(progress.achievements).length;

if (import.meta.hot) import.meta.hot.accept(() => window.location.reload());
