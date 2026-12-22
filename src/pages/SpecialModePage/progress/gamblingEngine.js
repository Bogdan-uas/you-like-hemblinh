import { GAMBLING_DAY_BETS, GXP, levelInfo } from "./progressConfig.js";
import { addDayLog, boostXpOf, dayKey, evaluateAchievements, finishWithTasks, gainXp, makeGain, pushGains, stepPlayedDay, withBoost } from "./progressEngine.js";
import { emptyGStats, gstatsFromHall, isHardOrHarder, runIntoGStats } from "./gamblingStats.js";
import { gamblingPerksOf } from "./gamblingTree.js";
import { difficultyName } from "../../GamblingPage/logic/config.js";
import { perksOf } from "./skillTree.js";

const DETAIL = "Gambling Page";

const bump = (map, key, by = 1) => ({ ...(map || {}), [key]: ((map || {})[key] ?? 0) + by });

const streakStep = (g, ev, gains) => {
    g.streak = ev.streak;
    g.bestStreak = Math.max(g.bestStreak, ev.streak);
    if (ev.won && ev.streak >= 5 && ev.streak % 5 === 0) {
        gains.push(makeGain("gStreak", `Win streak: ${ev.streak} in a row`, Math.min(GXP.streakMax, ev.streak * GXP.streakPerWin), DETAIL));
    }
};

const betStep = (g, ev, gains, flags, perks) => {
    g.bets += 1;
    if (ev.won) g.betWins += 1;
    streakStep(g, ev, gains);
    g.bestX = Math.max(g.bestX, Math.round(ev.x * 100));
    if (ev.net > 0) {
        g.earned += ev.net;
        g.biggestWin = Math.max(g.biggestWin, ev.net);
    } else g.lost += -ev.net;
    g.riskBets = bump(g.riskBets, ev.risk);
    if (ev.won && ev.risk === "wild") g.wildWins += 1;
    if (ev.won && ev.risk === "safe") g.safeWins += 1;
    if (ev.shieldSaved) g.shieldSaves += 1;
    if (ev.rerollSaved) {
        g.rerollSaves += 1;
        flags.add("gSecondChance");
    }
    if (ev.rerollOverpaid) flags.add("gOverpaid");
    if (g.runId !== ev.runId) {
        g.runId = ev.runId;
        g.runJackpots = 0;
        g.runAllIn = false;
    }
    if (ev.jackpot) {
        g.jackpots += ev.jackpot === "jackpot" ? 1 : 0;
        g.superJackpots += ev.jackpot === "superjackpot" ? 1 : 0;
        g.runJackpots += 1;
        if (g.runJackpots >= 2) flags.add("gTwice");
        if (ev.booster === "double") flags.add("gDoubleJackpot");
        gains.push(ev.jackpot === "superjackpot" ? makeGain("gJackpot", "Super Jackpot", GXP.superJackpot, DETAIL) : makeGain("gJackpot", "Jackpot", GXP.jackpot, DETAIL));
    }
    if (ev.allIn) {
        g.allInStreak = ev.won ? g.allInStreak + 1 : 0;
        if (ev.won) {
            flags.add("gAllIn");
            if (!g.runAllIn) gains.push(makeGain("gAllIn", "All in and won", GXP.allIn, DETAIL));
            g.runAllIn = true;
        }
        if (g.allInStreak >= 3) flags.add("gIronNerves");
    } else g.allInStreak = 0;
    if (ev.x <= 0) flags.add("gWipeout");
    if (ev.share >= GXP.betShare) {
        g.betBatch += 1;
        if (g.betBatch >= GXP.betBatch) {
            g.betBatch = 0;
            gains.push(makeGain("gBets", `${GXP.betBatch} bets placed`, GXP.betBatchXp * (perks.gGrinder ? 2 : 1), DETAIL));
        }
    }
};

const seriesStep = (g, ev, gains, flags) => {
    g.series += 1;
    g.sets += ev.setsWon + ev.setsLost;
    g.setsWon += ev.setsWon;
    g.overtimes += ev.overtimes ?? 0;
    if (ev.won) {
        g.seriesWon += 1;
        if (ev.bestOf >= 3 && ev.setsLost === 0) g.seriesSweeps += 1;
        if (ev.bestOf === 9) flags.add("gBestOfNine");
        if (ev.reverse) flags.add("gReverseSweep");
        gains.push(makeGain("gSeries", `Series won (Best of ${ev.bestOf})`, GXP.seriesWon * Math.ceil(ev.bestOf / 2), DETAIL));
    }
    if (ev.bagel) flags.add("gBagel");
    streakStep(g, ev, gains);
};

const ordinal = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"}`;

export const repeatWinShare = (wins) => GXP.repeatWin[Math.min(Math.max(wins, 0), GXP.repeatWin.length - 1)];

export const todayWinsOf = (g, difficulty, day) => (g.dayWins?.day === day ? g.dayWins.counts?.[difficulty] ?? 0 : 0);

const runStep = (g, ev, gains, flags, day) => {
    const firstClear = ev.won && !g.cleared.includes(ev.difficulty);
    Object.assign(g, runIntoGStats(g, ev));
    const base = Math.round((GXP.run[ev.difficulty] ?? GXP.run.Normal) * (ev.mode === "extended" ? 1.25 : 1));
    if (ev.won) {
        const before = ev.daily ? 0 : todayWinsOf(g, ev.difficulty, day);
        const share = repeatWinShare(before);
        if (!ev.daily) g.dayWins = { day, counts: { ...(g.dayWins?.day === day ? g.dayWins.counts : {}), [ev.difficulty]: before + 1 } };
        const label = share < 1 ? `${difficultyName(ev.difficulty)} run won (${ordinal(before + 1)} today, ${Math.round(share * 100)}% XP)` : `${difficultyName(ev.difficulty)} run won`;
        gains.push(makeGain("gRun", label, Math.round(base * share), DETAIL));
        if (firstClear) gains.push(makeGain("gFirst", `First ${difficultyName(ev.difficulty)} win`, GXP.firstClear[ev.difficulty] ?? GXP.firstClear.Normal, DETAIL));
        if (ev.minPoints < ev.start * 0.25) gains.push(makeGain("gComeback", "Comeback run", Math.round(base * GXP.comebackShare * share), DETAIL));
        if (ev.bets <= 12) flags.add("gSpeedrun");
        if (ev.minPoints < ev.start * 0.1) flags.add("gComebackKid");
        if (ev.bets >= 5 && ev.lostBets === 0) flags.add("gCleanRun");
        if (ev.final <= ev.goal * 1.05) flags.add("gOnTarget");
        if (ev.difficulty === "LUCK GOD") flags.add("gLuckGod");
        if (ev.difficulty === "Eternal Madness") flags.add("gBeyondMadness");
        if ((ev.twists ?? 0) >= 3) flags.add("gFullHouse");
    } else {
        const played = Math.min(1, (ev.bets ?? 0) / GXP.runLostBets);
        const lostXp = Math.round(Math.max(GXP.runLostMin, base * GXP.runLostShare) * played);
        if (lostXp > 0) gains.push(makeGain("gRun", `${difficultyName(ev.difficulty)} run lost`, lostXp, DETAIL));
        if (ev.best >= ev.goal * 0.9) flags.add("gAlmost");
    }
    if (ev.daily) {
        g.dailies += 1;
        const daily = [makeGain("gDaily", "Daily Challenge finished", GXP.daily, DETAIL)];
        if (ev.won) {
            g.dailyWins += 1;
            g.dailyStreak = ev.dailyStreak ?? 1;
            g.bestDailyStreak = Math.max(g.bestDailyStreak, g.dailyStreak);
            g.lastDailyWin = ev.daily;
            daily.push(makeGain("gDaily", "Daily Challenge won", GXP.dailyWon, DETAIL));
            if (g.dailyStreak > 1) daily.push(makeGain("gDaily", `Daily wins in a row: ${g.dailyStreak}`, GXP.dailyStreak * Math.min(GXP.dailyStreakMax, g.dailyStreak), DETAIL));
            if (ev.difficulty === "Impossible") flags.add("gDailyImpossible");
            if (ev.perfectWeek) flags.add("gPerfectWeek");
        } else g.dailyStreak = 0;
        gains.push(...daily);
    }
};

const SOURCE_BOOSTS = [
    ["gRunXp", "Closing Bell", ["gRun", "gFirst", "gComeback"]],
    ["gThrillXp", "Big Ticket", ["gJackpot", "gStreak", "gAllIn"]],
    ["gSeriesXp", "Prize Fight", ["gSeries"]],
];

const boosted = (gains, g, perks) => {
    if (!gains.length) return gains;
    const total = gainXp(gains);
    const daily = gainXp(gains.filter((gain) => gain.source === "gDaily"));
    const extra = [];
    if (perks.gXpBoost) extra.push(makeGain("boost", `Lucky Ledger (+${perks.gXpBoost}%)`, Math.round((total * perks.gXpBoost) / 100), DETAIL));
    if (perks.gDailyXp && daily) extra.push(makeGain("boost", `Daily Grind (+${perks.gDailyXp}%)`, Math.round((daily * perks.gDailyXp) / 100), DETAIL));
    SOURCE_BOOSTS.forEach(([perk, name, sources]) => {
        const part = gainXp(gains.filter((gain) => sources.includes(gain.source)));
        if (perks[perk] && part) extra.push(makeGain("boost", `${name} (+${perks[perk]}%)`, Math.round((part * perks[perk]) / 100), DETAIL));
    });
    const banker = perks.gBanker ? Math.min(50, 5 * g.runStreak) : 0;
    if (banker) extra.push(makeGain("boost", `Compound Interest (+${banker}%)`, Math.round((total * banker) / 100), DETAIL));
    return [...gains, ...extra.filter((gain) => gain.xp > 0)];
};

const factsOf = (ev) => {
    if (ev.kind === "bet") return { kind: "gBet", won: ev.won, share: ev.share, allIn: ev.allIn, jackpot: ev.jackpot, x: ev.x, net: ev.net, streak: ev.streak, risk: ev.risk, booster: ev.booster, shieldSaved: ev.shieldSaved };
    if (ev.kind === "series") return { kind: "gSeries", won: ev.won, bestOf: ev.bestOf, overtimes: ev.overtimes ?? 0, setsWon: ev.setsWon, sweep: ev.setsLost === 0 && ev.bestOf >= 3, streak: ev.streak };
    if (ev.kind === "run")
        return { kind: "gRun", won: ev.won, hard: isHardOrHarder(ev.difficulty), extended: ev.mode === "extended", twists: ev.twists ?? 0, quick: ev.bets < 30 ? 30 - ev.bets : 0, comeback: ev.minPoints < ev.start * 0.25, daily: !!ev.daily, goal: ev.goal };
    if (ev.kind === "twist") return { kind: "gTwist" };
    return { kind: "gOther" };
};

export const applyGamblingEvent = (input, ev, at = Date.now()) => {
    const levelBefore = levelInfo(input.xp).level;
    const event = input.event;
    const day = dayKey(at);
    const stats = { ...input.stats };
    const activity = { b: ev.kind === "bet" ? 1 : 0, g: ev.kind === "run" ? 1 : 0, gs: ev.kind === "series" ? 1 : 0 };
    stats.dayLog = addDayLog(stats, day, activity);
    const gains = [];
    const flags = new Set();
    const entry = stats.dayLog[day];
    if (!entry.gd && (activity.g || activity.gs || (entry.b ?? 0) >= GAMBLING_DAY_BETS)) {
        stats.dayLog = addDayLog(stats, day, { gd: 1 });
        const warm = [];
        if (stepPlayedDay(stats, day, perksOf(input), warm, DETAIL, flags)) gains.push(...withBoost(warm, input, DETAIL));
    }
    const g = { ...emptyGStats(), ...(input.gstats || {}) };
    const perks = gamblingPerksOf(input);
    const own = [];
    if (ev.kind === "bet") betStep(g, ev, own, flags, perks);
    else if (ev.kind === "series") seriesStep(g, ev, own, flags);
    else if (ev.kind === "run") runStep(g, ev, own, flags, day);
    else if (ev.kind === "booster") {
        g.boosters += 1;
        g.boosterKinds = bump(g.boosterKinds, ev.key);
        g.boosterSpent += ev.price ?? 0;
    } else if (ev.kind === "refund") {
        g.refunds += ev.bets;
        g.refundPoints += ev.points;
    } else if (ev.kind === "twist") {
        g.twists += 1;
        g.twistKinds = bump(g.twistKinds, ev.key);
    }
    const ownAll = boosted(own, g, perks);
    const all = [...gains, ...ownAll];
    stats.boostXp = (stats.boostXp ?? 0) + boostXpOf(all);
    const base = pushGains({ ...input, event: null, stats, gstats: g }, all);
    const evaluated = evaluateAchievements(base, flags);
    const done = finishWithTasks(evaluated, levelBefore, all, { game: "gambling", ...factsOf(ev) });
    const gained = done.state.xp - input.xp;
    const gstats = { ...done.state.gstats, xp: (done.state.gstats.xp ?? 0) + gained };
    return {
        state: {
            ...done.state,
            gstats,
            event: event ? { ...event, startXp: (event.startXp ?? input.xp) + gained } : event,
            stats: { ...done.state.stats, dayLog: gained ? addDayLog(done.state.stats, day, { x: gained }) : done.state.stats.dayLog },
        },
        gains: [...all, ...done.gains],
    };
};

export const seedGamblingStats = (input, hall) => {
    if (input.gstats?.hallSeeded) return { state: input, gains: [] };
    const seeded = gstatsFromHall(hall);
    const current = { ...emptyGStats(), ...(input.gstats || {}) };
    const gstats = current.runs ? { ...current, hallSeeded: true } : { ...seeded, xp: current.xp };
    const flags = new Set();
    (Array.isArray(hall) ? hall : []).forEach((run) => {
        if (!run?.won) return;
        if ((run.bets ?? 99) <= 12) flags.add("gSpeedrun");
        if (run.difficulty === "LUCK GOD") flags.add("gLuckGod");
        if (run.difficulty === "Eternal Madness") flags.add("gBeyondMadness");
        if ((run.modifiers || []).length >= 3) flags.add("gFullHouse");
        if ((run.jackpots ?? 0) + (run.superJackpots ?? 0) >= 2) flags.add("gTwice");
        if (run.bets >= 5 && run.wins === run.bets) flags.add("gCleanRun");
        if (run.final <= run.goal * 1.05) flags.add("gOnTarget");
    });
    const event = input.event;
    const evaluated = evaluateAchievements({ ...input, event: null, gstats }, flags);
    const gained = evaluated.state.xp - input.xp;
    return { state: { ...evaluated.state, gstats: { ...evaluated.state.gstats, xp: (evaluated.state.gstats.xp ?? 0) + gained }, event: event ? { ...event, startXp: (event.startXp ?? input.xp) + gained } : event }, gains: evaluated.gains };
};
