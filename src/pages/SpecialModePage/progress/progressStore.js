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
} from "./progressConfig.js";
import { eggOf, rainbowStep } from "../phantom/phantomQuest.js";
import { applyFestiveSeries, applyMainDayBonus, festiveFactsOf } from "./festiveProgress.js";
import { getFestive } from "../../../festive/festiveState.js";
import { missedMainDays } from "../../../festive/calendar.js";
import { eventOf as festiveEventOf } from "../../../festive/quests.js";
import { buyCosmetic, buySkill, cosmeticRefundStatus, perksOf, refundCosmetic, refundSkill, refundStatus, resetTree, setFocus, skillStatus, wearCosmetic } from "./skillTree.js";
import { ensureTasks, markTasksSeen, mergeTasksOnRestore, rerollTask, unseenTaskIds as unseenTaskIdsOf } from "./tasks.js";
import { applyEventFinish, applySeries, computeBackfill, computeCatchUp, emptyProgress, lowerAchievementTier, makeGain, normalizeProgress, recheckAchievements, resetAchievements } from "./progressEngine.js";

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

export const useHudPerksShown = () => {
    const { progress: state } = useProgress();
    return !!(state.activePick?.insured || state.activePick?.allIn || state.activePick?.bonus || state.activePick?.bonuses?.length);
};

const enqueue = (fromXp, gains) => {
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

export const progressEventFinished = (record) => {
    if (!record) return;
    const before = progress.xp;
    const result = applyEventFinish(progress, record);
    const mainBonus = applyMainDayBonus(result.state, getFestive().event, result.gains);
    const summary = mainBonus.state.lastSummary;
    setProgress(mainBonus.gains.length && summary ? { ...mainBonus.state, lastSummary: { ...summary, endXp: mainBonus.state.xp, gains: [...summary.gains, ...mainBonus.gains] } } : mainBonus.state);
    enqueue(before, [...result.gains, ...mainBonus.gains]);
    publish();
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

export const progressMarkSimulated = () => {
    const next = ensureEvent(progress);
    if (next.event.simulated) return;
    setProgress({ ...next, event: { ...next.event, simulated: true } });
    publish();
};

export const progressNeededPreview = (points) => applyNeededPerk(points, currentPerks());

export const progressApplyNeededPerk = (points, slot = null) => {
    const reduced = applyNeededPerk(points, currentPerks());
    if (reduced !== points && Number.isFinite(points)) {
        const cut = { before: points, after: reduced, pct: currentPerks().needed };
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
    const mainBonus = applyMainDayBonus(checked.state, getFestive().event, checked.gains);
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
                    subtitle: `${steps} new achievement step${steps === 1 ? "" : "s"} from your progress`,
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

export const progressFestiveVisit = (festive) => {
    const seen = progress.festive ?? {};
    if (!festive?.dayKey || seen.lastOpen === festive.dayKey) return null;
    let missed = null;
    let greet = null;
    if (festive.eventsOn) {
        if (seen.lastOpen) {
            const [y, m, d] = seen.lastOpen.split("-").map(Number);
            missed = missedMainDays(new Date(y, m - 1, d), festive.date).find((day) => festiveEventOf(day.id) && !seen.mainSeen?.[day.key]) ?? null;
        }
        if (festive.event?.isMain && !seen.mainSeen?.[festive.event.key]) greet = festive.event;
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
        setUi({
            displayXp: result.startXp,
            queue: [],
            summary: {
                data: {
                    id: "history-backfill",
                    name: "Your history counts",
                    subtitle: `Your Hall of Fame already earned ${result.gains.length} new achievement steps`,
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

export const unseenTaskIds = (state = progress) => unseenTaskIdsOf(state);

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

export const unseenAchievementIds = (state = progress) =>
    Object.entries(state.achievements || {}).filter(([, record]) => record?.seen === false).map(([id]) => id);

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
