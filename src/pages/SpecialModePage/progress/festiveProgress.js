import { addDayLog, dayKey, makeGain } from "./progressEngine.js";
import { COMPLETE_XP, MAIN_KEYS, MAIN_QUEST_XP, QUEST_XP, emptyMain, emptyRun, eventOf, mainValue, runValue } from "../../../festive/quests.js";

const UPSET_SOURCES = new Set(["upset", "longShot"]);

export const festiveFactsOf = (info, gains) => {
    const sources = new Set(gains.map((gain) => gain.source));
    return {
        correct: !info.tie && info.pickedSets > info.otherSets,
        twists: Math.max(0, Number(info.festiveTwists) || 0),
        upset: [...sources].some((source) => UPSET_SOURCES.has(source)) ? 1 : 0,
        comeback: sources.has("comeback") ? 1 : 0,
        sweep: sources.has("sweep") ? 1 : 0,
        decider: sources.has("decider") ? 1 : 0,
        overtime: (info.sets ?? []).filter((set) => Math.max(set.left ?? 0, set.right ?? 0) > 13).length,
    };
};

export const applyFestiveSeries = (state, festive, facts) => {
    const event = eventOf(festive?.id);
    if (!event) return { state, gains: [] };
    const runs = state.festive?.runs ?? {};
    const before = runs[festive.key] ?? emptyRun(festive);
    const run = {
        ...before,
        series: before.series + 1,
        correct: before.correct + (facts.correct ? 1 : 0),
        twists: before.twists + facts.twists,
        upset: before.upset + facts.upset,
        comeback: before.comeback + facts.comeback,
        sweep: before.sweep + facts.sweep,
        decider: before.decider + facts.decider,
        overtime: before.overtime + facts.overtime,
        days: before.days.includes(festive.dayKey) ? before.days : [...before.days, festive.dayKey],
    };
    const done = [...run.done];
    const gains = [];
    event.quests.forEach((quest, index) => {
        if (done.includes(index) || runValue(run, quest.key) < quest.goal) return;
        done.push(index);
        gains.push(makeGain("festiveQuest", `${event.title}: ${quest.label}`, QUEST_XP[index], event.title));
    });
    let main = run.main ?? null;
    if (festive.main && event.mainQuest) {
        main = { ...emptyMain(), ...main };
        MAIN_KEYS.forEach((key) => {
            main[key] += key === "series" ? 1 : typeof facts[key] === "boolean" ? (facts[key] ? 1 : 0) : facts[key] ?? 0;
        });
        if (!main.done && mainValue({ main }, event.mainQuest.key) >= event.mainQuest.goal) {
            main.done = Date.now();
            gains.push(makeGain("festiveMainQuest", `${event.mainDay}: ${event.mainQuest.label}`, MAIN_QUEST_XP, event.title));
        }
    }
    let complete = run.complete;
    if (!complete && done.length === event.quests.length) {
        complete = Date.now();
        gains.push(makeGain("festiveStamp", `${event.stamp} ${festive.year} stamp`, COMPLETE_XP, event.title));
    }
    const xp = gains.reduce((sum, gain) => sum + gain.xp, 0);
    const pickEvent = state.event && gains.length ? { ...state.event, gains: [...state.event.gains, ...gains] } : state.event;
    return {
        state: { ...state, xp: state.xp + xp, event: pickEvent, festive: { ...state.festive, runs: { ...runs, [festive.key]: { ...run, main, done, complete } } } },
        gains,
    };
};

export const applyMainDayBonus = (state, holiday, gains) => {
    const event = eventOf(holiday?.id);
    if (!holiday?.isMain || !event?.mainBonus || !gains.length) return { state, gains: [] };
    const base = gains.reduce((sum, gain) => sum + Math.max(0, gain.xp), 0);
    const xp = Math.round((base * event.mainBonus) / 100);
    if (xp <= 0) return { state, gains: [] };
    const gain = makeGain("festiveMain", `${event.mainDay} (+${event.mainBonus}%)`, xp, event.title);
    const runs = state.festive?.runs ?? {};
    const run = runs[holiday.key] ?? emptyRun(holiday);
    const main = { ...emptyMain(), ...run.main };
    return {
        state: {
            ...state,
            xp: state.xp + xp,
            event: state.event ? { ...state.event, gains: [...state.event.gains, gain] } : state.event,
            stats: { ...state.stats, dayLog: addDayLog(state.stats, dayKey(Date.now()), { x: xp }) },
            festive: { ...state.festive, runs: { ...runs, [holiday.key]: { ...run, main: { ...main, bonusXp: main.bonusXp + xp } } } },
        },
        gains: [gain],
    };
};
