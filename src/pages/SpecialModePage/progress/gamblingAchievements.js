const s = (n, one, many = `${one}s`) => (n === 1 ? one : many);
const fmt = (n) => Number(n).toLocaleString("en-US");
const xOf = (n) => `${(n / 100).toFixed(n % 100 ? 2 : 0)}x`;

export const GAMBLING_ACHIEVEMENT_CATEGORIES = [
    { key: "gRuns", label: "Runs", game: "gambling" },
    { key: "gBets", label: "Bets", game: "gambling" },
    { key: "gSeries", label: "Series", game: "gambling" },
    { key: "gKit", label: "Risk, Boosters & Twists", game: "gambling" },
    { key: "gDaily", label: "Daily Challenge", game: "gambling" },
];

const A = (id, name, category, difficulty, rest) => ({ id, name, category, difficulty, game: "gambling", since: 9, ...rest });

export const GAMBLING_ACHIEVEMENTS = [
    A("gRegular", "Bankroll Regular", "gRuns", "medium", { stat: "g:runs", tiers: [3, 10, 25, 60, 150], text: (n) => `Finish ${n} ${s(n, "run")} on the Gambling Page, won or lost` }),
    A("gCashOut", "Cash Out", "gRuns", "medium", { stat: "g:runsWon", tiers: [1, 5, 15, 40, 100], text: (n) => `Win ${n} ${s(n, "run")}` }),
    A("gLadder", "Climbing the Ladder", "gRuns", "medium", { stat: "g:clearedCount", tiers: [2, 4, 6, 8, 11], text: (n) => `Win a run on ${n} different ${s(n, "difficulty", "difficulties")}` }),
    A("gThrill", "Thrill Seeker", "gRuns", "hard", { stat: "g:hardWins", tiers: [1, 3, 8, 20, 50], text: (n) => `Win ${n} ${s(n, "run")} on Hard or harder` }),
    A("gLongGame", "Long Game", "gRuns", "medium", { stat: "g:extendedWins", tiers: [1, 3, 8, 20, 50], text: (n) => `Win ${n} Extended ${s(n, "run")}` }),
    A("gBigMoney", "Big Money", "gRuns", "hard", { stat: "g:bestGoal", tiers: [10000, 50000, 250000, 1000000, 10000000], text: (n) => `Win a run with a goal of ${fmt(n)} points or more` }),
    A("gWinStreak", "On a Heater", "gRuns", "extreme", { stat: "g:bestRunStreak", tiers: [2, 3, 5, 7, 10], text: (n) => `Win ${n} runs in a row` }),
    A("gSpeedrun", "Speedrun", "gRuns", "hard", { flag: true, text: () => "Win a run with 12 bets or fewer" }),
    A("gComebackKid", "Comeback Kid", "gRuns", "hard", { flag: true, text: () => "Win a run after dropping below 10% of your starting points" }),
    A("gCleanRun", "Clean Run", "gRuns", "extreme", { flag: true, text: () => "Win a run of 5 or more bets without losing a single bet" }),
    A("gOnTarget", "Right on Target", "gRuns", "medium", { flag: true, text: () => "Win a run with at most 5% more points than its goal" }),
    A("gAlmost", "Almost There", "gRuns", "easy", { flag: true, text: () => "Lose a run after reaching 90% of its goal" }),
    A("gLuckGod", "Blessed", "gRuns", "extreme", { flag: true, text: () => "Win a run on LUCK GOD" }),
    A("gBeyondMadness", "Beyond Madness", "gRuns", "legendary", { flag: true, text: () => "Win a run on Eternal Madness" }),

    A("gVolume", "High Volume", "gBets", "easy", { stat: "g:bets", tiers: [100, 500, 2000, 6000, 15000], text: (n) => `Place ${fmt(n)} ${s(n, "bet")}` }),
    A("gWinningHand", "Winning Hand", "gBets", "easy", { stat: "g:betWins", tiers: [50, 250, 1000, 3000, 8000], text: (n) => `Win ${fmt(n)} ${s(n, "bet")} (a multiplier above 1.00x)` }),
    A("gHotTable", "Hot Table", "gBets", "medium", { stat: "g:bestStreak", tiers: [5, 8, 12, 16, 20], text: (n) => `Reach a win streak of ${n}` }),
    A("gJackpotHunter", "Jackpot Hunter", "gBets", "hard", { stat: "g:jackpots", tiers: [1, 5, 15, 40, 100], text: (n) => `Hit ${n} ${s(n, "Jackpot")}` }),
    A("gSuperJackpot", "Super Jackpot", "gBets", "extreme", { stat: "g:superJackpots", tiers: [1, 3, 8, 20, 50], text: (n) => `Hit ${n} Super ${s(n, "Jackpot")}` }),
    A("gMoonshot", "Moonshot", "gBets", "hard", { stat: "g:bestX", tiers: [300, 500, 1000, 2500, 5000], text: (n) => `Roll a multiplier of ${xOf(n)} or more` }),
    A("gPayday", "Big Payday", "gBets", "medium", { stat: "g:biggestWin", tiers: [1000, 10000, 100000, 1000000, 100000000], text: (n) => `Win ${fmt(n)} points or more with a single bet` }),
    A("gFortune", "Fortune", "gBets", "easy", { stat: "g:earned", tiers: [10000, 100000, 1000000, 10000000, 1000000000], text: (n) => `Win ${fmt(n)} points in total with your bets` }),
    A("gAllIn", "All In", "gBets", "easy", { flag: true, text: () => "Bet all your points on Normal or Wild risk and win" }),
    A("gIronNerves", "Iron Nerves", "gBets", "hard", { flag: true, text: () => "Bet all your points 3 times in a row on Normal or Wild risk and win every time" }),
    A("gWipeout", "Total Wipeout", "gBets", "easy", { flag: true, text: () => "Roll a multiplier of 0.00x or lower" }),
    A("gTwice", "Lightning Strikes Twice", "gBets", "extreme", { flag: true, text: () => "Hit 2 Jackpots in a single run" }),

    A("gSeriesPlayer", "Series Player", "gSeries", "easy", { stat: "g:series", tiers: [3, 10, 30, 80, 200], text: (n) => `Play ${n} ${s(n, "series", "series")} against the House` }),
    A("gHouseBreaker", "House Breaker", "gSeries", "medium", { stat: "g:seriesWon", tiers: [1, 5, 20, 50, 120], text: (n) => `Win ${n} ${s(n, "series", "series")} against the House` }),
    A("gCleanSweep", "Clean Sweep", "gSeries", "hard", { stat: "g:seriesSweeps", tiers: [1, 3, 8, 20, 50], text: (n) => `Win ${n} Best of 3 or longer ${s(n, "series", "series")} without losing a set` }),
    A("gOvertime", "Overtime Grinder", "gSeries", "medium", { stat: "g:overtimes", tiers: [1, 5, 15, 40, 100], text: (n) => `Play ${n} ${s(n, "Overtime")} against the House` }),
    A("gBestOfNine", "Nine Lives", "gSeries", "extreme", { flag: true, text: () => "Win a Best of 9 series against the House" }),
    A("gReverseSweep", "Reverse Sweep", "gSeries", "extreme", { flag: true, text: () => "Win a Best of 5 or longer series after losing its first 2 sets" }),
    A("gBagel", "Bagel Bakery", "gSeries", "hard", { flag: true, text: () => "Win a set against the House 13-0" }),

    A("gEquipped", "Well Equipped", "gKit", "easy", { stat: "g:boosters", tiers: [3, 15, 50, 150, 400], text: (n) => `Use ${n} ${s(n, "booster")}` }),
    A("gShieldUp", "Shield Up", "gKit", "medium", { stat: "g:shieldSaves", tiers: [1, 5, 20, 60, 150], text: (n) => `Let a Shield halve ${n} ${s(n, "loss", "losses")}` }),
    A("gTwistCollector", "Twist Collector", "gKit", "easy", { stat: "g:twists", tiers: [3, 15, 50, 120, 300], text: (n) => `Pick ${n} ${s(n, "twist")}` }),
    A("gSeenItAll", "Seen It All", "gKit", "medium", { stat: "g:twistKindCount", tiers: [2, 4, 6, 8, 9], text: (n) => `Pick ${n} different ${s(n, "twist")}` }),
    A("gWildCard", "Wild Card", "gKit", "medium", { stat: "g:wildWins", tiers: [10, 50, 200, 600, 1500], text: (n) => `Win ${fmt(n)} ${s(n, "bet")} on Wild risk` }),
    A("gSteady", "Steady Earner", "gKit", "easy", { stat: "g:safeWins", tiers: [10, 50, 200, 600, 1500], text: (n) => `Win ${fmt(n)} ${s(n, "bet")} on Safe risk` }),
    A("gSecondChance", "Second Chance", "gKit", "easy", { flag: true, text: () => "Let a Re-roll turn a losing roll into a winning one" }),
    A("gOverpaid", "Overpaid", "gKit", "easy", { flag: true, text: () => "Get a better roll from a Re-roll that still earns you fewer points than it cost" }),
    A("gFullHouse", "Full House", "gKit", "hard", { flag: true, text: () => "Win a run with 3 twists" }),
    A("gDoubleJackpot", "Double or Nothing", "gKit", "legendary", { flag: true, text: () => "Hit a Jackpot with Double Down armed" }),

    A("gDailyPlayer", "Daily Player", "gDaily", "medium", { stat: "g:dailies", tiers: [1, 5, 15, 40, 100], text: (n) => `Finish ${n} Daily ${s(n, "Challenge")}` }),
    A("gDailyChampion", "Daily Champion", "gDaily", "hard", { stat: "g:dailyWins", tiers: [1, 3, 10, 25, 60], text: (n) => `Win ${n} Daily ${s(n, "Challenge")}` }),
    A("gDailyHabit", "Daily Habit", "gDaily", "extreme", { stat: "g:bestDailyStreak", tiers: [2, 3, 5, 7, 10], text: (n) => `Win the Daily Challenge ${n} days in a row` }),
    A("gDailyImpossible", "Impossible Day", "gDaily", "extreme", { flag: true, text: () => "Win a Daily Challenge on Impossible" }),
    A("gPerfectWeek", "Perfect Week", "gDaily", "legendary", { flag: true, text: () => "Win 7 Daily Challenges of the same week (Monday to Sunday)" }),
];
