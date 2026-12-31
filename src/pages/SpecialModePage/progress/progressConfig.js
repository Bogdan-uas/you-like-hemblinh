import { GAMBLING_ACHIEVEMENTS, GAMBLING_ACHIEVEMENT_CATEGORIES } from "./gamblingAchievements.js";
import { COMEBACK_RULE_TEXT, comebackMaxFor } from "../logic/comebacks.js";
import { STAT_KEYS } from "../logic/teamStats.js";
import { trAs } from "../../../i18n/translate.js";

export const OVERLOAD_ALL_STATS = STAT_KEYS.length;

export const PROGRESS_LS_KEY = "specialMode_progress_v1";
export const PROGRESS_SNAPSHOT_LS_KEY = "specialMode_progressSnapshot_v1";

export const FLAT_CURVE_FROM = 20;
export const FLAT_LEVEL_XP = 16300;
export const XP_CURVE = 2;

export const xpToNext = (level) => Math.round((FLAT_LEVEL_XP * Math.pow(Math.min(level, FLAT_CURVE_FROM) / FLAT_CURVE_FROM, 1.15)) / 10) * 10;

const legacyXpToNext = (level) =>
    Math.round(
        (120 *
            Math.pow(Math.min(level, 30), 1.15) *
            (level > 30 ? Math.pow(Math.min(level, 50) / 30, 0.35) : 1) *
            (level > 50 ? Math.pow(level / 50, 0.2) : 1)) /
            10,
    ) * 10;

const makeCurve = (stepOf) => {
    const cumulative = [0, 0];
    const grow = (level) => {
        while (cumulative.length <= level) {
            const next = cumulative.length;
            cumulative.push(cumulative[next - 1] + stepOf(next - 1));
        }
    };
    const total = (level) => {
        if (level <= 1) return 0;
        grow(level);
        return cumulative[level];
    };
    const info = (totalXp) => {
        const xp = Math.max(0, Math.floor(totalXp || 0));
        while (cumulative[cumulative.length - 1] <= xp) grow(cumulative.length * 2);
        let lo = 1;
        let hi = cumulative.length - 1;
        while (lo < hi) {
            const mid = Math.ceil((lo + hi) / 2);
            if (cumulative[mid] <= xp) lo = mid;
            else hi = mid - 1;
        }
        const need = stepOf(lo);
        const into = xp - cumulative[lo];
        return { level: lo, into, need, progress: need ? into / need : 0 };
    };
    return { total, info };
};

const curve = makeCurve(xpToNext);
const legacyCurve = makeCurve(legacyXpToNext);

export const totalXpForLevel = curve.total;

export const levelInfo = curve.info;

export const migrateCurveXp = (xp) => {
    const value = Math.max(0, Math.floor(Number(xp) || 0));
    if (!value) return 0;
    const { level, progress } = legacyCurve.info(value);
    return totalXpForLevel(level) + Math.floor(progress * xpToNext(level));
};

export const curveXpOf = (raw) => {
    const xp = Number(raw?.xp);
    if (!Number.isFinite(xp) || xp <= 0) return 0;
    return (raw?.curve ?? 1) >= XP_CURVE ? xp : migrateCurveXp(xp);
};

export const BIG_ANNIVERSARY_LEVELS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];

const ANNIVERSARY_STEPS = [
    [5, 100, 5],
    [100, 250, 10],
    [250, 500, 25],
    [500, 1000, 50],
    [1000, 2500, 100],
    [2500, 5000, 250],
    [5000, 10000, 500],
    [10000, Infinity, 1000],
];

export const anniversaryRank = (level) => {
    const big = BIG_ANNIVERSARY_LEVELS.indexOf(level);
    if (big >= 0) return big + 2;
    return ANNIVERSARY_STEPS.some(([from, to, every]) => level >= from && level < to && level % every === 0) ? 1 : 0;
};

export const PROGRESS_VERSION = 10;

export const XP = {
    series: 40,
    extraSet: 22,
    pickemPoint: 14,
    upset: 110,
    upsetPerPct: 8,
    longShot: 280,
    longShotPerPct: 28,
    longShotMax: 700,
    comeback: { 1: 70, 2: 165, 3: 330 },
    sweep: { 3: 55, 5: 125, 7: 220, 9: 345 },
    decider: { 3: 40, 5: 85, 7: 150, 9: 250 },
    grandFinal: 55,
    grandFinalPerSet: 14,
    overtime: 22,
    extendedRounds: 70,
    penalties: 110,
    bagel: 700,
    streakPerPick: 16,
    streakMax: 800,
    daily: 50,
    dailyStep: 5,
    dailyStepLate: 1,
    dailyStepDays: 50,
    bounceBack: 28,
    bounceBackMin: 3,
    bounceBackMax: 280,
    busyDay: { 10: 110, 25: 275, 50: 550, 100: 1100 },
    sharpEyeFrom: 0.7,
    sharpEyePerPct: 28,
    sharpEyeMin: 6,
    championPerPct: 11,
    perfectRoundPerMatch: 40,
    flawlessPerSeries: 55,
    flawlessMax: 2750,
    finish: { qualifier: 410, tier2: 620, tier15: 825, tier1: 1240, official: 1240 },
    pickemWon: { qualifier: 200, tier2: 300, tier15: 410, tier1: 620, official: 620 },
    marginPerPoint: 8,
    marginMax: 410,
    pickemStreak: 110,
    pickemStreakMax: 6,
    champion: 140,
    flawless: 825,
    firstTime: 410,
    anniversary: 220,
};

export const UPSET_CHANCE = 0.35;
export const LONG_SHOT_CHANCE = 0.15;
export const FAVORITE_CHANCE = 0.65;
export const STREAK_STEP = 5;
export const PERFECT_ROUND_MIN = 4;
export const FLAWLESS_MIN = 6;
export const INSURANCE_MIN_BEST_OF = 3;
export const DOMINATION_MARGIN = 5;

const pctOf = (chance) => Math.round((chance ?? 0) * 100);
const byBestOf = (table, bestOf) => {
    const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
    const key = keys.filter((k) => k <= bestOf).pop();
    return key ? table[key] : 0;
};

export const upsetXp = (chance) => XP.upset + Math.max(0, pctOf(UPSET_CHANCE) - pctOf(chance)) * XP.upsetPerPct;
export const longShotXp = (chance) => Math.min(XP.longShotMax, XP.longShot + Math.max(0, pctOf(LONG_SHOT_CHANCE) - pctOf(chance)) * XP.longShotPerPct);
export const sweepXp = (bestOf) => byBestOf(XP.sweep, bestOf);
export const deciderXp = (bestOf) => byBestOf(XP.decider, bestOf);
export const grandFinalXp = (bestOf) => XP.grandFinal + XP.grandFinalPerSet * Math.max(1, bestOf || 1);
export const pickStreakXp = (streak) => Math.min(XP.streakMax, streak * XP.streakPerPick);
export const dailyWarmUpXp = (day) => {
    const days = Math.max(1, day || 1);
    const early = Math.min(days, XP.dailyStepDays) - 1;
    const late = Math.max(0, days - XP.dailyStepDays);
    return XP.daily + early * XP.dailyStep + late * XP.dailyStepLate;
};
export const bounceBackXp = (misses) => (misses >= XP.bounceBackMin ? Math.min(XP.bounceBackMax, misses * XP.bounceBack) : 0);
export const busyDayXp = (series) => XP.busyDay[series] ?? 0;
export const sharpEyeXp = (correct, series) => {
    if (series < XP.sharpEyeMin || correct >= series) return 0;
    const pct = Math.floor((correct / series) * 100);
    return pct >= XP.sharpEyeFrom * 100 ? (pct - (XP.sharpEyeFrom * 100 - 5)) * XP.sharpEyePerPct : 0;
};
export const championXp = (chance) => XP.champion + (Number.isFinite(chance) ? Math.max(0, 50 - pctOf(chance)) * XP.championPerPct : 0);
export const perfectRoundXp = (matches) => matches * XP.perfectRoundPerMatch;
export const flawlessXp = (series) => Math.min(XP.flawlessMax, XP.flawless + Math.max(0, series - FLAWLESS_MIN) * XP.flawlessPerSeries);

export const XP_SOURCE_GROUPS = [
    {
        title: "Every series",
        rows: [
            { source: "Series played", criteria: "Any series that is played to its end", xp: `+${XP.series}, +${XP.extraSet} for every set after the first one` },
            { source: "Pick'em points", criteria: "Every Pick'em point a series gives you (skills included)", xp: `+${XP.pickemPoint} per point` },
            { source: "Upset pick", criteria: `Your pick had more than ${Math.round(LONG_SHOT_CHANCE * 100)}% and up to ${Math.round(UPSET_CHANCE * 100)}% predicted and still won. The smaller its chance, the more XP`, xp: `+${upsetXp(UPSET_CHANCE)} at ${Math.round(UPSET_CHANCE * 100)}%, +${XP.upsetPerPct} for every % less (+${upsetXp(LONG_SHOT_CHANCE + 0.01)} at ${Math.round(LONG_SHOT_CHANCE * 100) + 1}%)` },
            { source: "Long shot", criteria: `Your pick had ${Math.round(LONG_SHOT_CHANCE * 100)}% or less predicted and still won (instead of the upset). The smaller its chance, the more XP`, xp: `+${XP.longShot} at ${Math.round(LONG_SHOT_CHANCE * 100)}%, +${XP.longShotPerPct} for every % less (at most +${XP.longShotMax})` },
            { source: "Comeback", criteria: `Your pick came back ${COMEBACK_RULE_TEXT}, and won. A big comeback (3 sets behind, or 2 with the opponent one set from winning) and a huge one (from 0-3 in a Best of 7 or 0-4 in a Best of 9) give more`, xp: `+${XP.comeback[1]} / +${XP.comeback[2]} / +${XP.comeback[3]}` },
            { source: "Sweep", criteria: "Your pick won a Best of 3 or longer without losing a set. The longer the series, the more XP", xp: `Best of 3 / 5 / 7 / 9: +${sweepXp(3)} / ${sweepXp(5)} / ${sweepXp(7)} / ${sweepXp(9)}` },
            { source: "Down to the wire", criteria: "The series went all the way to its last possible set. The longer the series, the more XP", xp: `Best of 3 / 5 / 7 / 9: +${deciderXp(3)} / ${deciderXp(5)} / ${deciderXp(7)} / ${deciderXp(9)}` },
            { source: "Grand Final", criteria: "Any Grand Final played. The longer the series, the more XP", xp: `+${XP.grandFinal} and +${XP.grandFinalPerSet} for every set of its Best of (+${grandFinalXp(1)} in a Best of 1, +${grandFinalXp(7)} in a Best of 7)` },
            { source: "Overtime", criteria: "Every Overtime played in a set", xp: `+${XP.overtime}` },
            { source: "Extended Rounds", criteria: "A set goes into the Extended Rounds", xp: `+${XP.extendedRounds}` },
            { source: "Penalties", criteria: "A set goes into the Penalties", xp: `+${XP.penalties}` },
            { source: "Bagel", criteria: "A set ends 13-0 (it's even rarer than the Penalties)", xp: `+${XP.bagel}` },
            { source: "Pick streak", criteria: `Every ${STREAK_STEP} correct picks in a row. The longer the streak, the more XP`, xp: `+${XP.streakPerPick} for every pick of the streak (+${pickStreakXp(STREAK_STEP)} at ${STREAK_STEP}, at most +${XP.streakMax} from ${XP.streakMax / XP.streakPerPick} on)` },
            { source: "Bounce back", criteria: `Needs the Bounce Back skill (Endurance). Your pick is correct after ${XP.bounceBackMin} or more wrong picks in a row`, xp: `+${XP.bounceBack} for every wrong pick before it (at most +${XP.bounceBackMax})` },
            { source: "Daily warm-up", criteria: "The first series you play on a day. Your daily streak (days in a row with a played series) makes it bigger", xp: `+${XP.daily} and +${XP.dailyStep} for every day of the streak after the first one (day 2: +${dailyWarmUpXp(2)}), from day ${XP.dailyStepDays + 1} on only +${XP.dailyStepLate} per day` },
            { source: "Busy day", criteria: `Needs the Busy Day skill (Endurance). Your ${Object.keys(XP.busyDay).map((n) => `${n}th`).join(", ").replace(/, (?=[^,]*$)/, " and ")} series of the same day`, xp: Object.values(XP.busyDay).map((xp) => `+${xp}`).join(" / ") },
        ],
    },
    {
        title: "Every tournament (each event of a series counts on its own)",
        rows: [
            { source: "Tournament finished", criteria: "Qualifier / Tier 2 / Tier 1.5 / Tier 1 and Official", xp: `+${XP.finish.qualifier} / ${XP.finish.tier2} / ${XP.finish.tier15} / ${XP.finish.tier1}` },
            { source: "Pick'em challenge won", criteria: "Half of the XP of finishing it", xp: `+${XP.pickemWon.qualifier} / ${XP.pickemWon.tier2} / ${XP.pickemWon.tier15} / ${XP.pickemWon.tier1}` },
            { source: "Pick'em margin", criteria: `Every Pick'em point above the needed ones (at most +${XP.marginMax})`, xp: `+${XP.marginPerPoint} per point` },
            { source: "Pick'em win streak", criteria: `Every Pick'em challenge won in a row from the 2nd one on (counts up to ${XP.pickemStreakMax} in a row)`, xp: `+${XP.pickemStreak} for every challenge of the streak` },
            { source: "Champion guessed", criteria: "Your pick won the last match of the tournament. The smaller its chance in that match, the more XP", xp: `+${XP.champion}, +${XP.championPerPct} for every % below 50%` },
            { source: "Perfect round", criteria: `Every pick of a knockout round with ${PERFECT_ROUND_MIN} or more matches is correct`, xp: `+${XP.perfectRoundPerMatch} for every match of the round (+${perfectRoundXp(PERFECT_ROUND_MIN)} for ${PERFECT_ROUND_MIN})` },
            { source: "Sharp eye", criteria: `Needs the Sharp Eye skill (Scholar). At least ${Math.round(XP.sharpEyeFrom * 100)}% of your picks of a tournament with ${XP.sharpEyeMin} or more series are correct (but not all of them)`, xp: `+${sharpEyeXp(7, 10)} at ${Math.round(XP.sharpEyeFrom * 100)}%, +${XP.sharpEyePerPct} for every % more` },
            { source: "Flawless Pick'em", criteria: `Every single pick of a tournament with ${FLAWLESS_MIN} or more series is correct`, xp: `+${XP.flawless}, +${XP.flawlessPerSeries} for every series after the ${FLAWLESS_MIN}th (at most +${XP.flawlessMax.toLocaleString("en-US")})` },
            { source: "First time", criteria: "The first time you finish a kind of event (every qualifier, tier 2 event and main event kind counts once)", xp: `+${XP.firstTime}` },
            { source: "Anniversary tournament", criteria: "A tournament with an anniversary number (#5, #10, #25, #50...)", xp: `+${XP.anniversary}` },
            { source: "Logo collection", criteria: "The logos of all 64 teams are in your collection (only once)", xp: "+64,000" },
        ],
    },
    {
        title: "Skills",
        rows: [
            { source: "Experience", criteria: "Scholar skill: adds a share on top of all the XP of every series and tournament (not of achievements and tasks)", xp: "+2% up to +200%" },
            { source: "Giant Slayer", criteria: "Scholar skill: adds a share on top of the XP of Upset picks and Long shots", xp: "+10% up to +100%" },
            { source: "Marathon", criteria: "Scholar skill: adds a share on top of the XP of Sweeps, Down to the wire, Grand Finals, Overtimes, Extended Rounds and Penalties", xp: "+10% up to +100%" },
            { source: "Podium", criteria: "Scholar skill: adds a share on top of the XP of every finished tournament (all of its results)", xp: "+10% up to +100%" },
            { source: "Momentum", criteria: "Endurance skill: adds a share on top of the XP of your Pick streak, Bounce back, Daily warm-up and Pick'em win streak", xp: "+10% up to +150%" },
            { source: "Warm Hands", criteria: "Endurance skill: adds a share on top of the Daily warm-up", xp: "+10% up to +100%" },
            { source: "Fresh Legs", criteria: "Endurance skill: the first series of every day give a share more XP (the Daily warm-up not counted). Long Morning makes it work for more series", xp: "+25% up to +100%, for 1 up to 6 series" },
            { source: "Collector's Eye", criteria: "Scholar skill: adds a share on top of the XP of every achievement step", xp: "+5% up to +130%" },
            { source: "Diligence", criteria: "Scholar skill: adds a share on top of the XP of every completed task. The Focus keystone doubles the XP of one kind of tasks", xp: "+5% up to +150%, Focus +100%" },
        ],
    },
];

export const GXP = {
    betBatch: 10,
    betBatchXp: 40,
    betShare: 0.1,
    jackpot: 220,
    superJackpot: 700,
    streakPerWin: 12,
    streakMax: 600,
    allIn: 60,
    seriesWon: 60,
    runLostShare: 0.15,
    runLostMin: 40,
    runLostBets: 20,
    firstClear: { Easy: 150, Normal: 220, Challenging: 300, Advanced: 400, Hard: 550, Brutal: 750, Insane: 1000, Impossible: 1400, "Tuff Luck": 1900, "LUCK GOD": 2500, "Eternal Madness": 3000 },
    comebackShare: 0.5,
    daily: 250,
    dailyWon: 600,
    dailyStreak: 60,
    dailyStreakMax: 10,
    repeatWin: [1, 0.6, 0.4, 0.25, 0.15],
    run: { Easy: 120, Normal: 180, Challenging: 250, Advanced: 330, Hard: 450, Brutal: 600, Insane: 800, Impossible: 1100, "Tuff Luck": 1500, "LUCK GOD": 2200, "Eternal Madness": 3500 },
};

export const REWARD_XP = 3;

export const DIFFICULTIES = {
    easy: { label: "Easy", xp: 140, oldXp: 50, color: "#4caf50" },
    medium: { label: "Medium", xp: 330, oldXp: 120, color: "#2f80ed" },
    hard: { label: "Hard", xp: 690, oldXp: 250, color: "#f2994a" },
    extreme: { label: "Extreme", xp: 1380, oldXp: 500, color: "#e53935" },
    legendary: { label: "Legendary", xp: 2750, oldXp: 1000, color: "#9b51e0" },
    secret: { label: "Secret", xp: 27500, oldXp: 10000, color: "#121218" },
};

export const PUBLIC_DIFFICULTIES = Object.keys(DIFFICULTIES).filter((key) => key !== "secret");

export const TIERS = [
    { key: "bronze", label: trAs("Bronze", "tier"), mult: 1, color: "#cd7f32", light: "#f0c08a", dark: "#7a4616" },
    { key: "silver", label: trAs("Silver", "tier"), mult: 2, color: "#b8bcc4", light: "#f4f6fa", dark: "#6c717b" },
    { key: "gold", label: trAs("Gold", "tier"), mult: 4, color: "#f5c400", light: "#fff3a6", dark: "#a67c00" },
    { key: "diamond", label: trAs("Diamond", "tier"), mult: 7, color: "#4fd8ff", light: "#d8f7ff", dark: "#1574a8" },
    { key: "platinum", label: trAs("Platinum", "tier"), mult: 12, color: "#c9b8ff", light: "#ffffff", dark: "#5b47b8" },
    { key: "master", label: trAs("Master", "tier"), mult: 20, color: "#ff5ec8", light: "#fff0fa", dark: "#9c1677" },
];

export const ONE_TIME_LOOK = { key: "unlocked", label: "Unlocked", color: "#2ecc71", light: "#c9f7dc", dark: "#127a43" };

export const ACHIEVEMENT_CATEGORIES = [
    { key: "tournaments", label: "Tournaments" },
    { key: "pickem", label: "Pick'em" },
    { key: "matches", label: "Matches" },
    { key: "stories", label: "Stories" },
    { key: "circuits", label: "Circuits" },
    { key: "milestones", label: "Milestones" },
    { key: "seasons", label: "Seasons" },
    { key: "benefits", label: "Skill Tree" },
    ...GAMBLING_ACHIEVEMENT_CATEGORIES,
];

const s = (n, one, many = `${one}s`) => (n === 1 ? one : many);

export const ACHIEVEMENTS = [
    { id: "regular", name: "Tournament Regular", category: "tournaments", difficulty: "medium", stat: "mainFinished", tiers: [1, 3, 10, 25, 60], text: (n) => `Finish ${n} whole ${s(n, "tournament")} (an Official or the main event of a series)` },
    { id: "hallOfFamer", name: "Hall of Famer", category: "tournaments", difficulty: "easy", stat: "eventsFinished", tiers: [5, 20, 50, 120, 250], text: (n) => `Get ${n} records into the Hall of Fame (every event counts)` },
    { id: "globetrotter", name: "Globetrotter", category: "tournaments", difficulty: "hard", stat: "pgxCityCount", tiers: [1, 3, 6, 10, 15], text: (n) => `Finish PGX Grandmasters in ${n} different host ${s(n, "city", "cities")}` },
    { id: "anniversary", name: "Anniversary", category: "tournaments", difficulty: "hard", stat: "maxNumber", tiers: [5, 10, 20, 40, 75], text: (n) => `Finish a tournament with the number #${n} or higher` },
    { id: "roadWarrior", name: "Road Warrior", category: "tournaments", difficulty: "easy", since: 2, stat: "tier:qualifier", tiers: [2, 6, 15, 35, 70], text: (n) => `Finish ${n} ${s(n, "qualifier")} of any kind` },
    { id: "contender", name: "Contender", category: "tournaments", difficulty: "easy", since: 2, stat: "tier:tier2", tiers: [2, 6, 15, 35, 70], text: (n) => `Finish ${n} Tier 2 ${s(n, "event")}` },
    { id: "eliteCompany", name: "Elite Company", category: "tournaments", difficulty: "medium", since: 2, stat: "tier:tier1", tiers: [2, 6, 15, 35, 70], text: (n) => `Finish ${n} Tier 1 ${s(n, "event")}` },
    { id: "kingmaker", name: "Kingmaker", category: "tournaments", difficulty: "medium", since: 2, stat: "championsGuessed", tiers: [1, 5, 15, 40, 100], text: (n) => `Guess the champion of ${n} ${s(n, "event")}` },
    { id: "manyCrowns", name: "Many Crowns", category: "tournaments", difficulty: "hard", since: 2, stat: "championCount", tiers: [3, 6, 10, 15, 20], text: (n) => `Watch ${n} different teams win a whole tournament` },
    { id: "worldTour", name: "World Tour", category: "tournaments", difficulty: "extreme", stat: "mainTypeCount", once: 7, text: () => "Finish every kind of tournament: Official, PEM Small, PEM Big, Global Pro League, Premier Bounty Series, PGX Grandmasters and Elite Star Series" },
    { id: "handsOn", name: "Hands On", category: "tournaments", difficulty: "hard", flag: true, text: () => "Finish a tournament without using Simulate a single time" },
    { id: "partyTime", name: "Party Time", category: "tournaments", difficulty: "easy", since: 2, flag: true, text: () => "Finish a tournament with an anniversary number (#5, #10, #25...)" },
    { id: "longHaul", name: "Long Haul", category: "tournaments", difficulty: "medium", since: 2, flag: true, text: () => "Finish an event with 60 or more series" },

    { id: "oracle", name: "Oracle", category: "pickem", difficulty: "medium", stat: "pickemWon", tiers: [1, 5, 15, 35, 75], text: (n) => `Win ${n} Pick'em ${s(n, "challenge")}` },
    { id: "sharpshooter", name: "Sharpshooter", category: "pickem", difficulty: "easy", stat: "correctPicks", tiers: [50, 250, 1000, 2500, 6000], text: (n) => `Pick the winner of ${n} series` },
    { id: "upsetWhisperer", name: "Upset Whisperer", category: "pickem", difficulty: "hard", stat: "upsetPicks", tiers: [3, 10, 25, 50, 100], text: (n) => `Pick ${n} ${s(n, "upset")} correctly (${Math.round(UPSET_CHANCE * 100)}% or less predicted)` },
    { id: "hotHand", name: "Hot Hand", category: "pickem", difficulty: "medium", stat: "bestStreak", tiers: [5, 10, 15, 20, 25], text: (n) => `Pick ${n} winners in a row` },
    { id: "pointHoarder", name: "Point Hoarder", category: "pickem", difficulty: "easy", since: 2, stat: "pickemPoints", tiers: [250, 1500, 6000, 20000, 50000], text: (n) => `Collect ${n.toLocaleString("en-US")} Pick'em points` },
    { id: "onARoll", name: "On a Roll", category: "pickem", difficulty: "extreme", since: 2, stat: "bestPickemStreak", tiers: [2, 3, 4, 5, 7], text: (n) => `Win ${n} Pick'em challenges in a row` },
    { id: "longShotHunter", name: "Long Shot Hunter", category: "pickem", difficulty: "extreme", since: 2, stat: "longShots", tiers: [1, 3, 6, 10, 20], text: (n) => `Pick ${n} ${s(n, "winner")}, who had ${Math.round(LONG_SHOT_CHANCE * 100)}% or less predicted` },
    { id: "safeHands", name: "Safe Hands", category: "pickem", difficulty: "easy", since: 2, stat: "favoritesCorrect", tiers: [25, 100, 300, 800, 2000], text: (n) => `Pick ${n} ${s(n, "favorite")} correctly (${Math.round(FAVORITE_CHANCE * 100)}% or more predicted)` },
    { id: "finalWord", name: "Final Word", category: "pickem", difficulty: "medium", since: 2, stat: "grandFinalsCorrect", tiers: [2, 5, 12, 25, 50], text: (n) => `Pick the winner of ${n} Grand ${s(n, "Final")}` },
    { id: "byAHair", name: "By a Hair", category: "pickem", difficulty: "medium", flag: true, text: () => "Win a Pick'em challenge by exactly 1 point" },
    { id: "photoFinish", name: "Photo Finish", category: "pickem", difficulty: "medium", since: 2, flag: true, text: () => "Win a Pick'em challenge with exactly the needed points" },
    { id: "crushingIt", name: "Crushing It", category: "pickem", difficulty: "hard", flag: true, text: () => "Win a Pick'em challenge with at least 50% more points than needed" },
    { id: "soClose", name: "So Close", category: "pickem", difficulty: "easy", since: 2, flag: true, text: () => "Lose a Pick'em challenge by exactly 1 point" },
    { id: "againstAllOdds", name: "Against All Odds", category: "pickem", difficulty: "hard", flag: true, text: () => `Pick a winner, who had ${Math.round(LONG_SHOT_CHANCE * 100)}% or less predicted` },
    { id: "coinFlip", name: "Coin Flip", category: "pickem", difficulty: "easy", since: 2, flag: true, text: () => "Pick the winner of a series, which was predicted 48% to 52%" },
    { id: "perfectRound", name: "Perfect Round", category: "pickem", difficulty: "medium", flag: true, text: () => `Guess every match of a knockout round with ${PERFECT_ROUND_MIN} or more matches` },
    { id: "clairvoyant", name: "Clairvoyant", category: "pickem", difficulty: "legendary", since: 2, flag: true, text: () => "Guess every single series of an event with 8 or more series" },
    { id: "underdogChampion", name: "Underdog Champion", category: "pickem", difficulty: "hard", flag: true, text: () => `Pick the winner of a Grand Final, who had ${Math.round(UPSET_CHANCE * 100)}% or less predicted` },
    { id: "roughPatch", name: "Rough Patch", category: "pickem", difficulty: "medium", since: 2, flag: true, text: () => "Miss 6 picks in a row (it happens to the best)" },

    { id: "grinder", name: "Grinder", category: "matches", difficulty: "easy", stat: "seriesPlayed", tiers: [50, 250, 1000, 2500, 6000], text: (n) => `Play ${n} series` },
    { id: "setCollector", name: "Set Collector", category: "matches", difficulty: "easy", since: 2, stat: "setsPlayed", tiers: [100, 500, 2000, 5000, 12000], text: (n) => `Play ${n.toLocaleString("en-US")} sets` },
    { id: "marathon", name: "Marathon", category: "matches", difficulty: "easy", stat: "overtimes", tiers: [10, 50, 200, 600, 1500], text: (n) => `Play ${n} Overtimes` },
    { id: "bigStage", name: "Big Stage", category: "matches", difficulty: "medium", stat: "grandFinals", tiers: [3, 10, 25, 50, 100], text: (n) => `Play ${n} Grand Finals` },
    { id: "comebackKid", name: "Comeback Kid", category: "matches", difficulty: "medium", since: 2, stat: "comebacks", tiers: [3, 15, 50, 150, 400], text: (n) => `See your pick come back and win ${n} ${s(n, "series", "series")} (${COMEBACK_RULE_TEXT})` },
    { id: "sweeper", name: "Sweeper", category: "matches", difficulty: "easy", since: 2, stat: "sweeps", tiers: [10, 50, 200, 600, 1500], text: (n) => `See your pick win ${n} Best of 3 or longer without losing a set` },
    { id: "downToTheWire", name: "Down to the Wire", category: "matches", difficulty: "easy", since: 2, stat: "deciders", tiers: [10, 50, 150, 500, 1200], text: (n) => `Play ${n} series, which go to their last possible set` },
    { id: "extendedStay", name: "Extended Stay", category: "matches", difficulty: "extreme", since: 2, stat: "erSets", tiers: [1, 2, 4, 7, 12], text: (n) => `Play ${n} ${s(n, "set")}, which go into the Extended Rounds` },
    { id: "fromTheSpot", name: "From the Spot", category: "matches", difficulty: "extreme", since: 2, stat: "penaltySets", tiers: [1, 2, 3, 5, 8], text: (n) => `Play ${n} ${s(n, "set")}, which go into the Penalties` },
    { id: "baker", name: "Baker", category: "matches", difficulty: "hard", since: 2, stat: "bagels", tiers: [2, 3, 5, 8, 12], text: (n) => `Play ${n} ${s(n, "set")}, which end 13-0` },
    { id: "doubleTrouble", name: "Double Trouble", category: "matches", difficulty: "medium", flag: true, text: () => "Play a set that goes into the Double Overtime" },
    { id: "tripleThreat", name: "Triple Threat", category: "matches", difficulty: "hard", since: 2, flag: true, text: () => "Play a set that goes into the Triple Overtime" },
    { id: "endlessSet", name: "Endless Set", category: "matches", difficulty: "extreme", since: 2, flag: true, text: () => "Play a set that is decided in the Quadruple Overtime" },
    { id: "tiebreaker", name: "Tiebreaker", category: "matches", difficulty: "hard", flag: true, text: () => "Play a set that goes into the Extended Rounds" },
    { id: "spotKick", name: "Spot Kick", category: "matches", difficulty: "extreme", flag: true, text: () => "Play a set that goes into the Penalties" },
    { id: "bagel", name: "Bagel", category: "matches", difficulty: "hard", flag: true, text: () => "Play a set that ends 13-0" },
    { id: "nailBiter", name: "Nail-Biter", category: "matches", difficulty: "hard", since: 2, flag: true, text: () => "Play a series of 2 or more sets, in which every set goes into the Overtime" },
    { id: "reverseSweep", name: "Reverse Sweep", category: "matches", difficulty: "hard", flag: true, text: () => "Play a Best of 5, which is won 3:2 after 0:2" },
    { id: "fullDistance", name: "Full Distance", category: "matches", difficulty: "extreme", flag: true, text: () => "Play a Best of 9, which ends 5:4" },
    { id: "cleanSweep", name: "Clean Sweep", category: "matches", difficulty: "medium", flag: true, text: () => "Play a Best of 7 or longer, which is won without losing a single set" },

    { id: "fromTheBottom", name: "From the Bottom", category: "stories", difficulty: "hard", flag: true, text: () => "Watch a team from a Play-in or from Rung 1 qualify" },
    { id: "allTheWayUp", name: "All the Way Up", category: "stories", difficulty: "legendary", flag: true, text: () => "Watch a team, which came through a qualifying event, win the main event of its series" },
    { id: "backToBack", name: "Back to Back", category: "stories", difficulty: "medium", since: 2, flag: true, text: () => "Watch the same team win 2 whole tournaments in a row" },
    { id: "dynasty", name: "Dynasty", category: "stories", difficulty: "extreme", flag: true, text: () => "Watch the same team win 3 whole tournaments in a row" },
    { id: "newBlood", name: "New Blood", category: "stories", difficulty: "easy", since: 2, flag: true, text: () => "Watch a team win its very first whole tournament (after 5 whole tournaments of yours)" },
    { id: "bountyKing", name: "Bounty King", category: "stories", difficulty: "hard", flag: true, text: () => "Watch a Premier Bounty Series champion finish with 150 or more Bounty Gems" },
    { id: "ragsToRiches", name: "Rags to Riches", category: "stories", difficulty: "extreme", since: 2, flag: true, text: () => "Watch a team, which started the Premier Bounty Series without a single Bounty Gem, win it" },

    { id: "officialBusiness", name: "Official Business", category: "circuits", difficulty: "medium", since: 2, stat: "kind:official", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Official ${s(n, "tournament")}` },
    { id: "pemRegular", name: "PEM Regular", category: "circuits", difficulty: "medium", since: 2, stat: "kind:pem", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} PEM main ${s(n, "event")} (Small or Big)` },
    { id: "proLeaguer", name: "Pro Leaguer", category: "circuits", difficulty: "medium", since: 2, stat: "kind:gpl", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Global Pro ${s(n, "League")}` },
    { id: "bountyHunter", name: "Bounty Hunter", category: "circuits", difficulty: "medium", since: 2, stat: "kind:pbs", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Premier Bounty ${s(n, "Series", "Series")}` },
    { id: "grandmaster", name: "Grandmaster", category: "circuits", difficulty: "medium", since: 2, stat: "kind:pgx", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} PGX ${s(n, "Grandmasters", "Grandmasters")}` },
    { id: "starPower", name: "Star Power", category: "circuits", difficulty: "medium", since: 2, stat: "kind:ess", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Elite Star ${s(n, "Series", "Series")}` },
    { id: "skylineWalker", name: "Skyline Walker", category: "circuits", difficulty: "easy", since: 2, stat: "kind:skylines", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Official Skylines` },
    { id: "cupRunner", name: "Cup Runner", category: "circuits", difficulty: "easy", since: 2, stat: "kind:gcc", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Global Challenger ${s(n, "Cup")}` },

    { id: "climber", name: "Climber", category: "milestones", difficulty: "hard", since: 2, stat: "level", tiers: [10, 25, 50, 75, 100], text: (n) => `Reach Level ${n}` },
    { id: "starlight", name: "Starlight", category: "milestones", difficulty: "easy", since: 2, stat: "xpTotal", tiers: [10000, 50000, 150000, 400000, 1000000], text: (n) => `Earn ${n.toLocaleString("en-US")} XP in total` },
    { id: "completionist", name: "Completionist", category: "milestones", difficulty: "hard", since: 2, stat: "achievementSteps", tiers: [10, 30, 60, 100, 140], text: (n) => `Reach ${n} achievement steps (every tier counts)` },
    { id: "dailyHabit", name: "Daily Habit", category: "milestones", difficulty: "easy", since: 2, stat: "daysPlayed", tiers: [3, 10, 25, 50, 100], text: (n) => `Play on ${n} different ${s(n, "day")}` },

    { id: "insured", name: "Safety Net", category: "benefits", difficulty: "easy", flag: true, text: () => "Get points back from a Pick'em Insurance on a pick that loses" },
    { id: "riskManager", name: "Risk Manager", category: "benefits", difficulty: "medium", since: 2, stat: "insurancePaid", tiers: [1, 3, 8, 15, 30], text: (n) => `Get ${n} ${s(n, "payout")} from your Pick'em Insurance` },
    { id: "bonusHunter", name: "Bonus Hunter", category: "benefits", difficulty: "easy", since: 2, stat: "perkPoints", tiers: [10, 50, 200, 600, 1500], text: (n) => `Collect ${n} bonus Pick'em points from your skills` },
    { id: "trimmedDown", name: "Trimmed Down", category: "benefits", difficulty: "easy", since: 2, stat: "neededCuts", tiers: [1, 10, 30, 75, 150], text: (n) => `Play ${n} ${s(n, "event")} with fewer needed Pick'em points` },
    { id: "secondWind", name: "Second Wind", category: "benefits", difficulty: "hard", since: 2, flag: true, text: () => "Keep your pick streak alive with a Streak Shield" },

    { id: "hatTrick", name: "Hat Trick", category: "tournaments", difficulty: "hard", since: 3, flag: true, text: () => "Guess the champion of 3 events in a row" },
    { id: "explorer", name: "Explorer", category: "tournaments", difficulty: "easy", since: 3, stat: "eventKindCount", tiers: [3, 6, 9, 12, 16], text: (n) => `Finish ${n} different kinds of events` },
    { id: "untouchable", name: "Untouchable", category: "pickem", difficulty: "extreme", since: 3, flag: true, text: () => "Win a Pick'em challenge with at least twice the needed points" },
    { id: "sharpEye", name: "Sharp Eye", category: "pickem", difficulty: "hard", since: 3, flag: true, text: () => "Pick 40 winners correctly in a single event" },
    { id: "upsetNight", name: "Upset Night", category: "pickem", difficulty: "hard", since: 3, flag: true, text: () => `Pick 3 upsets correctly in a single event (${Math.round(UPSET_CHANCE * 100)}% or less predicted)` },
    { id: "closeCalls", name: "Close Calls", category: "matches", difficulty: "easy", since: 3, stat: "closeSets", tiers: [10, 50, 150, 400, 1000], text: (n) => `Play ${n.toLocaleString("en-US")} ${s(n, "set")}, which end 13-11` },
    { id: "sevenWonders", name: "Seven Wonders", category: "matches", difficulty: "hard", since: 3, flag: true, text: () => "Play a Best of 7, which goes all 7 sets" },
    { id: "blowout", name: "Blowout", category: "matches", difficulty: "medium", since: 3, flag: true, text: () => "Play a series of 2 or more sets, in which every set is won by 8 or more rounds" },
    { id: "endurance", name: "Endurance", category: "matches", difficulty: "medium", since: 3, flag: true, text: () => "Play a series with 3 or more Overtimes in total" },
    { id: "openEra", name: "Open Era", category: "stories", difficulty: "medium", since: 3, flag: true, text: () => "Watch 5 different teams win 5 whole tournaments in a row" },
    { id: "openDoors", name: "Open Doors", category: "circuits", difficulty: "easy", since: 3, stat: "event:qualifier", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Official or Open ${s(n, "Qualifier")}` },
    { id: "tourGuide", name: "Tour Guide", category: "circuits", difficulty: "easy", since: 3, stat: "event:cst", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Champions Series ${s(n, "Tour")}` },
    { id: "leagueClimber", name: "League Climber", category: "circuits", difficulty: "easy", since: 3, stat: "event:ecl", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} ECL ${s(n, "event")}` },
    { id: "candidate", name: "Candidate", category: "circuits", difficulty: "easy", since: 3, stat: "event:pgxCm", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} PGX Candidate ${s(n, "Masters", "Masters")}` },
    { id: "international", name: "International", category: "circuits", difficulty: "easy", since: 3, stat: "event:pgxIm", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} PGX International ${s(n, "Masters", "Masters")}` },
    { id: "ladderClimber", name: "Ladder Climber", category: "circuits", difficulty: "easy", since: 3, stat: "event:essLq", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Elite Star Series Ladder ${s(n, "Qualifier")}` },
    { id: "stormChaser", name: "Storm Chaser", category: "circuits", difficulty: "easy", since: 4, stat: "event:swcSc", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Stormdraft World Championship Storm ${s(n, "Chase")}` },
    { id: "eyeOfTheStorm", name: "Eye of the Storm", category: "circuits", difficulty: "medium", since: 4, stat: "kind:swc", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Stormdraft World ${s(n, "Championship")}` },
    { id: "openWorld", name: "Open World", category: "circuits", difficulty: "easy", since: 5, stat: "event:ewcOq", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Esports World Cup Open ${s(n, "Qualifier")}` },
    { id: "worldStage", name: "World Stage", category: "circuits", difficulty: "medium", since: 5, stat: "kind:ewc", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Esports World ${s(n, "Cup")}` },
    { id: "premierGroups", name: "Group Draw", category: "circuits", difficulty: "easy", since: 7, stat: "event:pmsGroups", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Premier Season Groups` },
    { id: "premierShowdown", name: "Showdown", category: "circuits", difficulty: "easy", since: 7, stat: "event:pmsShowdown", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Premier Season ${s(n, "Showdown")}` },
    { id: "premierFinal", name: "Season Finalist", category: "circuits", difficulty: "medium", since: 7, stat: "kind:pmsFinal", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Premier Season ${s(n, "Final")}` },
    { id: "premierWorld", name: "World Finalist", category: "circuits", difficulty: "medium", since: 7, stat: "kind:pmWorld", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Premier World ${s(n, "Final")}` },
    { id: "challengerCircuit", name: "Challenger", category: "circuits", difficulty: "easy", since: 3, stat: "event:essCh", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Elite Star Series ${s(n, "Challenger")}` },
    { id: "benefitCollector", name: "Benefit Collector", category: "milestones", difficulty: "medium", since: 3, stat: "perkMilestones", tiers: [5, 15, 30, 50, 75], text: (n) => `Equip ${n} skill ranks in the skill tree` },
    { id: "nightOwl", name: "Night Owl", category: "milestones", difficulty: "easy", since: 3, flag: true, text: () => "Play a series between midnight and 5 AM" },
    { id: "earlyBird", name: "Early Bird", category: "milestones", difficulty: "easy", since: 3, flag: true, text: () => "Play a series between 5 AM and 8 AM" },
    { id: "shieldBearer", name: "Shield Bearer", category: "benefits", difficulty: "medium", since: 3, stat: "shieldSaves", tiers: [1, 3, 8, 15, 30], text: (n) => `Keep your pick streak alive ${n} ${s(n, "time")} with a Streak Shield` },
    { id: "boosted", name: "Boosted", category: "benefits", difficulty: "easy", since: 3, stat: "boostXp", tiers: [500, 2500, 10000, 30000, 80000], text: (n) => `Earn ${n.toLocaleString("en-US")} XP from your XP and achievement boosts` },
    { id: "luckyCharm", name: "Lucky Charm", category: "benefits", difficulty: "medium", since: 3, flag: true, text: () => "Get 3 or more bonus Pick'em points from your skills in a single series" },
    { id: "overtimePayday", name: "Overtime Payday", category: "benefits", difficulty: "easy", since: 3, stat: "overtimeBonusPoints", tiers: [5, 25, 75, 200, 500], text: (n) => `Collect ${n} bonus Pick'em points from the overtime bonus` },
    { id: "knockoutArtist", name: "Knockout Artist", category: "benefits", difficulty: "easy", since: 3, stat: "knockoutBonusPoints", tiers: [5, 25, 75, 200, 500], text: (n) => `Collect ${n} bonus Pick'em points from the knockout bonus` },

    { id: "livingLegend", name: "Living Legend", category: "tournaments", difficulty: "legendary", since: 4, stat: "eventsFinished", once: 400, text: () => "Get 400 records into the Hall of Fame" },
    { id: "propheticRun", name: "Prophetic Run", category: "pickem", difficulty: "legendary", since: 4, flag: true, text: () => "Guess the champion of 6 events in a row" },
    { id: "theEpic", name: "The Epic", category: "matches", difficulty: "legendary", since: 4, flag: true, text: () => "Play a series with 8 or more Overtimes in total" },
    { id: "penaltyDrama", name: "Penalty Drama", category: "matches", difficulty: "legendary", since: 4, flag: true, text: () => "Play a series, in which 2 or more sets go into the Penalties" },
    { id: "dynastySupreme", name: "Dynasty Supreme", category: "stories", difficulty: "legendary", since: 4, flag: true, text: () => "Watch the same team win 5 whole tournaments in a row" },
    { id: "circuitMaster", name: "Circuit Master", category: "circuits", difficulty: "legendary", since: 4, stat: "circuitGolds", once: 0, text: () => "Reach Gold in every Circuits achievement" },
    { id: "legendaryCollector", name: "Legendary Collector", category: "milestones", difficulty: "legendary", since: 4, stat: "legendaryUnlocked", once: 0, text: () => "Unlock every other Legendary achievement" },
    { id: "fullyInsured", name: "Fully Insured", category: "benefits", difficulty: "legendary", since: 4, flag: true, text: () => "Get points back from 3 Pick'em Insurances in a single event" },

    { id: "seasonVeteran", name: "Season Veteran", category: "seasons", difficulty: "medium", since: 6, stat: "seasonsCompleted", tiers: [1, 3, 6, 12, 25], text: (n) => `Complete ${n} ${s(n, "Season")} (its Official closes it)` },
    { id: "onTheCalendar", name: "On the Calendar", category: "seasons", difficulty: "easy", since: 6, stat: "seasonEvents", tiers: [5, 20, 50, 100, 200], text: (n) => `Finish ${n} Season ${s(n, "event")} (an event counts, when its main event is over)` },
    { id: "curtainRaiser", name: "Curtain Raiser", category: "seasons", difficulty: "easy", since: 6, stat: "seasonOpeners", tiers: [1, 3, 6, 12, 25], text: (n) => `Finish ${n} Season ${s(n, "opener")} (the first event of a Season)` },
    { id: "everyOtherYear", name: "Every Other Season", category: "seasons", difficulty: "medium", since: 6, stat: "showpieceSeasons", tiers: [1, 2, 4, 7, 12], text: (n) => `Complete ${n} ${s(n, "Season")} with the Esports World Cup` },
    { id: "crowned", name: "Crowned", category: "seasons", difficulty: "hard", since: 6, stat: "seasonChampionCount", tiers: [2, 4, 6, 9, 12], text: (n) => `Watch ${n} different teams become Season Champion` },
    { id: "winningSeason", name: "Winning Season", category: "seasons", difficulty: "hard", since: 6, stat: "winningSeasons", tiers: [1, 3, 6, 10, 18], text: (n) => `Win more Pick'em challenges than you lose in ${n} ${s(n, "Season")}` },
    { id: "grandFinale", name: "Grand Finale", category: "seasons", difficulty: "hard", since: 6, stat: "seasonFinalesGuessed", tiers: [1, 3, 6, 10, 18], text: (n) => `Guess the champion of ${n} Season ${s(n, "finale")} (the Official, which closes a Season)` },
    { id: "seasonHaul", name: "Season Haul", category: "seasons", difficulty: "hard", since: 6, stat: "bestSeasonPoints", tiers: [500, 1000, 1500, 2100, 2800], text: (n) => `Collect ${n.toLocaleString("en-US")} Pick'em points in a single Season` },
    { id: "seasonTicket", name: "Season Ticket", category: "seasons", difficulty: "hard", since: 6, stat: "bestSeasonPickem", tiers: [4, 8, 12, 16, 20], text: (n) => `Win ${n} Pick'em challenges in a single Season (every tournament of it counts)` },
    { id: "seasonForm", name: "In Form", category: "seasons", difficulty: "extreme", since: 6, stat: "bestSeasonPickemStreak", tiers: [2, 3, 5, 7, 9], text: (n) => `Win the Pick'em challenges of ${n} Season events in a row` },
    { id: "openingNight", name: "Opening Night", category: "seasons", difficulty: "easy", since: 6, flag: true, text: () => "Win the Pick'em challenge of a Season opener" },
    { id: "strongFinish", name: "Strong Finish", category: "seasons", difficulty: "hard", since: 6, flag: true, text: () => "Win the Pick'em challenges of the last 3 events of a whole Season" },
    { id: "turnaround", name: "Turnaround", category: "seasons", difficulty: "medium", since: 6, flag: true, text: () => "Lose the Pick'em challenges of the first 2 events of a whole Season, but win the one of its Official" },
    { id: "doubleCrown", name: "Double Crown", category: "seasons", difficulty: "medium", since: 6, flag: true, text: () => "Watch the winner of the Official become the Season Champion of a whole Season as well" },
    { id: "splitCrowns", name: "Split Crowns", category: "seasons", difficulty: "easy", since: 6, flag: true, text: () => "Watch a whole Season, whose Season Champion didn't win its Official" },
    { id: "dominantForce", name: "Dominant Force", category: "seasons", difficulty: "medium", since: 6, flag: true, text: () => "Watch the same team win 4 or more events of a single Season" },
    { id: "titleDefence", name: "Title Defence", category: "seasons", difficulty: "hard", since: 6, flag: true, text: () => "Watch the same team become Season Champion 2 Seasons in a row" },
    { id: "spreadTheWealth", name: "Spread the Wealth", category: "seasons", difficulty: "extreme", since: 6, flag: true, text: () => "Watch every event of a whole Season be won by a different team" },
    { id: "consistency", name: "Consistency", category: "seasons", difficulty: "extreme", since: 6, flag: true, text: () => "Watch a team become Season Champion without winning a single event of the Season" },
    { id: "cleanSheet", name: "Clean Sheet", category: "seasons", difficulty: "extreme", since: 6, flag: true, text: () => "Win the Pick'em challenge of every event of a whole Season" },
    { id: "perfectSeason", name: "Perfect Season", category: "seasons", difficulty: "legendary", since: 6, flag: true, text: () => "Win every single Pick'em challenge of a whole Season (qualifiers and side events included)" },
    { id: "calledIt", name: "Called It", category: "seasons", difficulty: "legendary", since: 6, flag: true, text: () => "Guess the champion of every event of a whole Season" },
    { id: "premierSeason", name: "Premier Season", category: "seasons", difficulty: "medium", since: 7, stat: "premierSeasons", tiers: [1, 2, 4, 7, 12], text: (n) => `Complete ${n} ${s(n, "Season")} with the Premier circuit` },
    { id: "backFromTheBrink", name: "Back from the Brink", category: "stories", difficulty: "hard", since: 7, flag: true, text: () => "Watch a team, which dropped to the Premier Season Showdown, win the Premier Season Final" },
    { id: "premierDouble", name: "Premier Double", category: "stories", difficulty: "hard", since: 7, flag: true, text: () => "Watch the winner of the Premier Season Final win the Premier World Final as well" },
    { id: "openInvitation", name: "Open Invitation", category: "stories", difficulty: "medium", since: 7, flag: true, text: () => "Watch a team, which was invited via the Leaderboard, win the Premier World Final" },
    { id: "era", name: "Era", category: "seasons", difficulty: "legendary", since: 6, flag: true, text: () => "Watch the same team become Season Champion 3 Seasons in a row" },
    { id: "dailyRitual", name: "Daily Ritual", category: "milestones", difficulty: "hard", since: 8, stat: "bestDailyStreak", tiers: [3, 7, 21, 60, 180], text: (n) => `Reach a daily streak of ${n} ${s(n, "day")} (play a series on ${n} days in a row)` },
    { id: "busyDay", name: "Busy Day", category: "milestones", difficulty: "medium", since: 8, flag: true, text: () => "Play 50 series on a single day" },
    { id: "dayOff", name: "Day Off", category: "benefits", difficulty: "easy", since: 8, flag: true, text: () => "Keep your daily streak alive with a Rest day" },
    ...GAMBLING_ACHIEVEMENTS,
];

export const SECRET_ID = "beyondTheVeil";
export const SIX_SEVEN_ID = "sixSeven";
export const CHANGED_MIND_ID = "changedMyMind";
export const DOOR_SLAMMER_ID = "doorSlammer";
export const BILINGUAL_ID = "bilingual";
export const TOUCH_GRASS_ID = "touchGrass";
export const SIX_SEVEN_TITLE = "ach:sixSeven";
export const SIX_SEVEN_POINTS = 67;
export const SIX_SEVEN_XP = 6700;
export const isSixSevenPoints = (points) => Number.isFinite(points) && points > 0 && points % 100 === 67;
export const isSixSevenXp = (xp) => Number.isFinite(xp) && /^6+7$/.test(String(xp));
export const hasSixSeven = (state) => (state?.achievements?.[SIX_SEVEN_ID]?.tier ?? 0) > 0;

export const SECRET_ACHIEVEMENTS = [
    { id: SECRET_ID, name: "Beyond the Veil", category: "secrets", difficulty: "secret", flag: true, secret: true, text: () => "Follow the rainbow, find Team Phantom and beat it" },
    { id: SIX_SEVEN_ID, name: "Six Seven", category: "secrets", difficulty: "secret", flag: true, secret: true, hidden: true, xp: 6767, text: () => "Catch a 67 moment. It unlocks the \"67\" title in the Showman tab" },
    { id: CHANGED_MIND_ID, name: "Changed My Mind", category: "secrets", difficulty: "secret", flag: true, secret: true, hidden: true, xp: 300, text: () => "Reconsider your decision on the way out" },
    { id: DOOR_SLAMMER_ID, name: "Door Slammer", category: "secrets", difficulty: "secret", flag: true, secret: true, hidden: true, xp: 500, text: () => "Let the door slam behind you, then come back anyway" },
    { id: BILINGUAL_ID, name: "Bilingual", category: "secrets", difficulty: "secret", flag: true, secret: true, hidden: true, xp: 600, text: () => "Learn a language nobody speaks" },
    { id: TOUCH_GRASS_ID, name: "Touch Some Grass!", category: "secrets", difficulty: "secret", flag: true, secret: true, hidden: true, xp: 700, text: () => "Let the door slam behind you and stay away for 24 hours" },
];

export const achievementById = Object.fromEntries([...ACHIEVEMENTS, ...SECRET_ACHIEVEMENTS].map((a) => [a.id, a]));

export const CIRCUIT_IDS = ACHIEVEMENTS.filter((a) => a.category === "circuits" && Array.isArray(a.tiers)).map((a) => a.id);
export const LEGENDARY_IDS = ACHIEVEMENTS.filter((a) => a.difficulty === "legendary" && a.id !== "legendaryCollector").map((a) => a.id);
achievementById.circuitMaster.once = CIRCUIT_IDS.length;
achievementById.legendaryCollector.once = LEGENDARY_IDS.length;

export const isTiered = (a) => Array.isArray(a.tiers);

export const COMPLETIONIST_MASTER_STEPS = ACHIEVEMENTS.reduce((sum, a) => (a.id === "completionist" ? sum : sum + (isTiered(a) ? a.tiers.length : 1)), 0);

const completionist = ACHIEVEMENTS.find((a) => a.id === "completionist");
completionist.tiers = [...[0.12, 0.3, 0.5, 0.7, 0.85].map((share) => Math.round(COMPLETIONIST_MASTER_STEPS * share)), COMPLETIONIST_MASTER_STEPS];
completionist.text = (n) =>
    n >= COMPLETIONIST_MASTER_STEPS
        ? `Get every step of every other achievement (all ${COMPLETIONIST_MASTER_STEPS} steps)`
        : `Reach ${n} achievement steps (every tier counts)`;

export const LOGO_PRIZE = { count: 64, xp: 64000 };

export const PANTHEON = { name: "The Pantheon", levels: 10, xp: 10 * xpToNext(FLAT_CURVE_FROM) };

export const pantheonProgress = (achievements = {}) => {
    const done = ACHIEVEMENTS.reduce((sum, a) => {
        if (a.id === "completionist") return sum;
        const tier = achievements[a.id]?.tier ?? 0;
        return sum + Math.min(tier, isTiered(a) ? a.tiers.length : 1);
    }, 0);
    return { done, total: COMPLETIONIST_MASTER_STEPS, complete: done >= COMPLETIONIST_MASTER_STEPS };
};

export const achievementXp = (a, tierIndex = 0, legacy = false) => a.xp ?? DIFFICULTIES[a.difficulty][legacy ? "oldXp" : "xp"] * (isTiered(a) ? TIERS[tierIndex].mult : 1);

export const MAIN_TOURNAMENT_KINDS = ["official", "pemSmall", "pemBig", "gpl", "pbs", "pgxGm", "ess", "swc", "ewc"];

export const NO_PERKS = {
    insurance: 0,
    insurePct: 0,
    needed: 0,
    gfBonus: 0,
    upsetBonus: 0,
    longShotBonus: 0,
    streakBonus: 0,
    comebackBonus: 0,
    sweepBonus: 0,
    streakShield: 0,
    xpBoost: 0,
    overtimeBonus: 0,
    deciderBonus: 0,
    knockoutBonus: 0,
    longSeriesBonus: 0,
    bonusCap: 0,
    achievementBoost: 0,
    taskBoost: 0,
    bonusPicks: 0,
    overloadTeams: 0,
    overloadPct: 0,
    overloadStats: 0,
    restDays: 0,
    momentum: 0,
    freshSeries: 0,
    freshPct: 0,
    taskRerolls: 0,
    closeSetBonus: 0,
    bagelBonus: 0,
    dominationBonus: 0,
};

export const MAX_BONUS_PICKS = 7;

export const bonusPicksFor = (perks) => Math.max(1, Math.min(MAX_BONUS_PICKS, perks?.bonusPicks || 1));

export const pickedBonusesOf = (pick) =>
    pick?.bonuses?.length ? pick.bonuses : pick?.bonus ? [{ type: pick.bonus, value: pick.bonusValue || 0, ready: !!pick.bonusReady }] : [];

export const BONUS_PERK_TYPES = ["hotHand", "gfBonus", "upsetBonus", "longShotBonus", "streakBonus", "comebackBonus", "sweepBonus", "overtimeBonus", "deciderBonus", "knockoutBonus", "longSeriesBonus", "closeSetBonus", "bagelBonus", "dominationBonus"];

export const BONUS_OPTIONS = [
    { type: "gfBonus", label: "Grand Final", when: "your pick wins the Grand Final" },
    { type: "upsetBonus", label: "Upset", when: `your pick has more than ${Math.round(LONG_SHOT_CHANCE * 100)}% and up to ${Math.round(UPSET_CHANCE * 100)}% predicted and still wins` },
    { type: "longShotBonus", label: "Long shot", when: `your pick has ${Math.round(LONG_SHOT_CHANCE * 100)}% or less predicted and still wins` },
    { type: "streakBonus", label: "Streak", when: `your pick wins and it is your ${STREAK_STEP}th correct pick in a row` },
    { type: "comebackBonus", label: "Comeback", when: `your pick comes back ${COMEBACK_RULE_TEXT}, and wins` },
    { type: "sweepBonus", label: "Sweep", when: "your pick wins without losing a set" },
    { type: "overtimeBonus", label: "Overtime", when: "your pick wins a series with an Overtime" },
    { type: "deciderBonus", label: "Decider", when: "your pick wins in the last possible set" },
    { type: "knockoutBonus", label: "Knockout", when: "your pick wins this knockout match" },
    { type: "longSeriesBonus", label: "Long series", when: "your pick wins this Best of 5 or longer" },
    { type: "closeSetBonus", label: "Close set", when: "your pick wins and takes at least one set 13-11" },
    { type: "bagelBonus", label: "Bagel", when: "your pick wins and takes at least one set 13-0" },
    { type: "dominationBonus", label: "Domination", when: `your pick wins every set by ${DOMINATION_MARGIN} or more rounds` },
];

const NON_KNOCKOUT_CONTEXTS = ["swiss", "gccLeague", "cstGroup"];
const UPPER_BRACKET_STAGES = ["uo", "uqf", "usf", "us", "uf", "groupFinal"];
const OPEN_FORMAT_STAGES = ["rr", "el", "kh", "d1", "d2", "d3", "l3", "l2", "l1"];

export const isOpenFormatStage = (stage) => OPEN_FORMAT_STAGES.includes(stage);

export const progressStageOf = (context) => (context?.type === "pmsGroups" && context.stage === "gf" ? "groupFinal" : context?.stage ?? null);

export const isKnockoutRoundContext = (context) => {
    if (!context || NON_KNOCKOUT_CONTEXTS.includes(context.type)) return false;
    if (context.type === "skyline") return context.round === "roof";
    return !isOpenFormatStage(context.stage);
};

export const isKnockoutContext = (context) =>
    isKnockoutRoundContext(context) ? !UPPER_BRACKET_STAGES.includes(progressStageOf(context)) : context?.stage === "l1";

export const isUpsetBonusChance = (chance) => Number.isFinite(chance) && chance > LONG_SHOT_CHANCE && chance <= UPSET_CHANCE;

export const isLongShotBonusChance = (chance) => Number.isFinite(chance) && chance <= LONG_SHOT_CHANCE;

const BONUS_CONFLICTS = {
    sweepBonus: ["deciderBonus", "comebackBonus"],
    deciderBonus: ["sweepBonus", "dominationBonus"],
    comebackBonus: ["sweepBonus", "dominationBonus"],
    overtimeBonus: ["dominationBonus"],
    closeSetBonus: ["dominationBonus"],
    dominationBonus: ["deciderBonus", "comebackBonus", "overtimeBonus", "closeSetBonus"],
};

export const bonusConflictOf = (type, chosen = []) => chosen.find((other) => BONUS_CONFLICTS[type]?.includes(other)) ?? null;

export const bonusOptionsFor = ({ perks, stage = null, bestOf = 1, knockout = false, streakReady = false, chance = null }) =>
    BONUS_OPTIONS.filter((option) => {
        if (!(perks?.[option.type] > 0)) return false;
        if (option.type === "gfBonus") return stage === "gf";
        if (option.type === "upsetBonus") return isUpsetBonusChance(chance);
        if (option.type === "longShotBonus") return isLongShotBonusChance(chance);
        if (option.type === "streakBonus") return streakReady;
        if (["comebackBonus", "sweepBonus", "deciderBonus"].includes(option.type)) return bestOf >= 3;
        if (option.type === "knockoutBonus") return knockout;
        if (option.type === "longSeriesBonus") return bestOf >= 5;
        return true;
    }).map((option) => ({ ...option, value: option.type === "comebackBonus" ? Math.min(perks.comebackBonus, comebackMaxFor(bestOf)) : perks[option.type] }));

export const bonusCapPoints = (needed, pct) => (pct && Number.isFinite(needed) && needed > 0 ? Math.max(1, Math.round((needed * pct) / 100)) : 0);

export const bonusPointsUsed = (event) => (event?.perkUses ?? []).reduce((sum, use) => sum + (BONUS_PERK_TYPES.includes(use.type) ? use.points || 0 : 0), 0);

export const applyNeededPerk = ({ points, min }, perks) => {
    const cut = perks?.needed;
    const above = points - min;
    if (!cut || !(above > 0)) return points;
    return points - Math.max(1, Math.round((above * cut) / 100));
};

export const insurancePayout = (fullPoints, basePoints, pct, roundUp = false) => {
    const missed = Math.max(0, (fullPoints || 0) - (basePoints || 0));
    const share = (missed * (pct || 50)) / 100;
    return roundUp ? Math.ceil(share) : Math.floor(share);
};

export const gameOfAchievement = (a) => a?.game ?? "special";

export const achievementsOfGame = (game) => ACHIEVEMENTS.filter((a) => gameOfAchievement(a) === game);

export const GAMBLING_DAY_BETS = 10;
