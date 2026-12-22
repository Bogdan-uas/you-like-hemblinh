import { levelInfo } from "./progressConfig.js";
import { pointsForLevel, rankCost } from "./skillTreeData.js";
import { ROLL_EDGE_MAX, edgeChance } from "../../GamblingPage/logic/series.js";
import { gBoostSpentOf } from "./gamblingBoosters.js";

const s = (n, one, many = `${one}s`) => (n === 1 ? one : many);

export const GAMBLING_BRANCHES = [
    { key: "bankroll", label: "Bankroll", tagline: "Points", color: "#d4a106", glow: "rgba(212, 161, 6, 0.55)" },
    { key: "fortune", label: "Fortune", tagline: "Luck", color: "#a855f7", glow: "rgba(168, 85, 247, 0.55)" },
    { key: "daredevil", label: "Daredevil", tagline: "Risk", color: "#ef4444", glow: "rgba(239, 68, 68, 0.55)" },
    { key: "showdown", label: "Showdown", tagline: "Series", color: "#3b82f6", glow: "rgba(59, 130, 246, 0.55)" },
    { key: "tactician", label: "Tactician", tagline: "Boosters & Twists", color: "#14b8a6", glow: "rgba(20, 184, 166, 0.55)" },
    { key: "bookkeeper", label: "Bookkeeper", tagline: "XP & Tasks", color: "#22c55e", glow: "rgba(34, 197, 94, 0.55)" },
];

const G = {
    gStart: [[2, 10], [8, 20], [18, 30], [35, 40], [60, 50], [100, 60], [180, 75], [300, 90], [500, 100], [750, 115], [1000, 130], [1500, 150], [2000, 175], [3000, 200], [4500, 225], [6500, 250], [8500, 275], [10000, 300]],
    gGoal: [[5, 3], [15, 6], [30, 9], [55, 12], [90, 15], [150, 18], [250, 20], [400, 22], [650, 24], [1000, 26], [1750, 28], [3000, 30], [5000, 32], [7500, 34], [10000, 35]],
    gInterest: [[3, 1], [11, 2], [24, 3], [38, 4], [52, 5], [68, 6], [86, 7], [110, 8], [150, 9], [210, 10], [300, 12], [450, 14], [700, 16], [1000, 18], [1600, 20], [2500, 22], [4000, 24], [6000, 26], [8000, 28], [10000, 30]],
    gLifeline: [[12, 10], [40, 20], [80, 30], [150, 40], [300, 50], [550, 60], [900, 70], [1600, 80], [3200, 90], [6400, 100]],
    gHouseMoney: [[25, 2], [70, 4], [140, 6], [260, 8], [450, 10], [700, 12], [1100, 14], [2000, 16], [3600, 18], [6000, 20], [9000, 22]],
    gRefund: [[10, 10], [20, 15], [34, 20], [50, 25], [72, 30], [100, 35], [150, 40], [240, 45], [400, 50], [650, 55], [1000, 60], [1700, 65], [2800, 70], [4500, 80], [7000, 90], [10000, 100]],
    gRefundMax: [[18, 1], [55, 2], [130, 3], [350, 4], [900, 5], [2400, 6], [6500, 7]],
    gJackpot: [[4, 10], [14, 20], [28, 30], [50, 40], [85, 50], [140, 65], [230, 80], [400, 100], [600, 120], [850, 140], [1200, 160], [1800, 180], [2700, 200], [4000, 225], [6000, 250], [8000, 275], [10000, 300]],
    gSuperLuck: [[9, 10], [21, 20], [36, 30], [58, 40], [82, 50], [115, 60], [170, 75], [260, 90], [420, 110], [650, 130], [1000, 150], [1700, 175], [3000, 200], [5000, 225], [7500, 250], [10000, 275]],
    gStreakCap: [[7, 0.2], [22, 0.4], [45, 0.6], [80, 0.8], [130, 1], [220, 1.5], [400, 2], [700, 2.5], [1100, 3], [2000, 3.5], [3500, 4], [6000, 4.5], [10000, 5]],
    gStreakStart: [[20, 1], [120, 2], [1500, 3]],
    gStreakStep: [[26, 0.01], [42, 0.02], [64, 0.03], [88, 0.04], [125, 0.05], [190, 0.06], [300, 0.07], [500, 0.08], [850, 0.09], [1500, 0.1], [3000, 0.11], [6000, 0.12], [10000, 0.13]],
    gStreakShield: [[16, 1], [60, 2], [160, 3], [350, 4], [800, 5], [1700, 6], [3500, 7], [7000, 8]],
    gSoftLanding: [[10, 0.03], [30, 0.06], [65, 0.1], [120, 0.15], [220, 0.2], [400, 0.25], [700, 0.3], [1200, 0.35], [2200, 0.4], [4000, 0.45], [7000, 0.5], [10000, 0.55]],
    gWildWin: [[2, 2], [7, 4], [15, 6], [25, 8], [37, 10], [50, 12], [66, 14], [84, 16], [105, 18], [140, 20], [200, 22], [300, 24], [450, 26], [700, 28], [1100, 30], [1800, 32], [3000, 34], [5000, 36], [7500, 38], [10000, 40]],
    gWildLoss: [[8, 2], [19, 4], [32, 6], [47, 8], [63, 10], [81, 12], [102, 14], [135, 16], [190, 18], [280, 20], [420, 22], [650, 24], [1000, 26], [1600, 28], [2700, 30], [4500, 32], [7000, 34], [10000, 36]],
    gBigBet: [[4, 0.02], [12, 0.04], [22, 0.06], [34, 0.08], [48, 0.1], [64, 0.12], [83, 0.14], [108, 0.16], [150, 0.18], [220, 0.2], [330, 0.22], [500, 0.24], [780, 0.26], [1200, 0.28], [2000, 0.3], [3300, 0.32], [5500, 0.34], [8000, 0.37], [10000, 0.4]],
    gAllInEdge: [[15, 0.05], [30, 0.1], [46, 0.15], [62, 0.2], [80, 0.25], [104, 0.3], [140, 0.35], [200, 0.4], [300, 0.45], [460, 0.5], [720, 0.55], [1100, 0.6], [1800, 0.65], [3000, 0.7], [5000, 0.75], [7500, 0.8], [10000, 0.9]],
    gSafeWin: [[3, 3], [9, 6], [18, 9], [29, 12], [41, 15], [55, 18], [71, 21], [89, 24], [112, 27], [150, 30], [210, 33], [310, 36], [470, 39], [720, 42], [1100, 45], [1800, 48], [3000, 51], [5000, 54], [7500, 57], [10000, 60]],
    gSafeLoss: [[6, 2], [16, 4], [28, 6], [42, 8], [58, 10], [76, 12], [96, 14], [125, 16], [175, 18], [260, 20], [390, 22], [600, 24], [950, 26], [1500, 28], [2500, 30], [4200, 32], [6800, 34], [10000, 36]],
    gSeriesPay: [[3, 3], [10, 6], [20, 9], [31, 12], [44, 15], [59, 18], [76, 21], [95, 24], [125, 27], [175, 30], [250, 35], [370, 40], [560, 45], [850, 50], [1300, 55], [2100, 60], [3500, 65], [5500, 70], [8000, 75], [10000, 80]],
    gSweepPay: [[12, 5], [27, 10], [43, 15], [61, 20], [80, 25], [105, 30], [150, 35], [220, 40], [330, 50], [500, 60], [780, 70], [1200, 80], [2000, 90], [3300, 100], [5500, 110], [8000, 120], [10000, 130]],
    gSeriesCushion: [[5, 3], [14, 6], [26, 9], [39, 12], [53, 15], [69, 18], [87, 21], [110, 24], [150, 27], [215, 30], [320, 33], [480, 36], [740, 39], [1150, 42], [1900, 45], [3200, 48], [5300, 51], [7800, 54], [10000, 57]],
    gDecider: [[22, 0.03], [40, 0.06], [60, 0.09], [85, 0.12], [120, 0.15], [180, 0.18], [270, 0.21], [420, 0.24], [650, 0.27], [1000, 0.3], [1700, 0.35], [3000, 0.4], [5200, 0.45], [8000, 0.5], [10000, 0.55]],
    gHomeEdge: [[6, 0.01], [17, 0.02], [30, 0.03], [45, 0.04], [61, 0.05], [79, 0.06], [100, 0.07], [135, 0.08], [190, 0.09], [270, 0.1], [400, 0.11], [620, 0.12], [1000, 0.13], [1600, 0.14], [2700, 0.15], [4500, 0.16], [7000, 0.18], [10000, 0.2]],
    gOvertimeEdge: [[18, 0.03], [35, 0.06], [54, 0.09], [74, 0.12], [97, 0.15], [135, 0.18], [200, 0.21], [300, 0.24], [460, 0.27], [720, 0.3], [1150, 0.33], [1900, 0.36], [3200, 0.4], [5500, 0.45], [8000, 0.5], [10000, 0.55]],
    gBoosterCost: [[3, 5], [12, 10], [25, 15], [45, 20], [75, 25], [120, 30], [200, 40], [350, 50], [600, 55], [1000, 60], [2000, 65], [4000, 70], [7000, 75]],
    gCooldown: [[18, 1], [90, 2]],
    gShieldPower: [[6, 52], [16, 54], [29, 56], [44, 58], [62, 60], [84, 62], [115, 64], [165, 66], [240, 68], [360, 70], [560, 72], [900, 74], [1500, 76], [2600, 78], [4500, 80], [7500, 82], [10000, 85]],
    gDoublePower: [[14, 2.05], [33, 2.1], [57, 2.15], [85, 2.2], [130, 2.25], [200, 2.3], [320, 2.35], [520, 2.4], [850, 2.45], [1400, 2.5], [2400, 2.6], [4200, 2.7], [7000, 2.8], [10000, 3]],
    gTwistEvery: [[9, 1], [30, 2], [70, 3], [140, 4], [260, 5], [700, 6], [2000, 7], [6000, 8]],
    gXpBoost: [[3, 3], [15, 6], [30, 10], [55, 15], [90, 20], [150, 30], [250, 40], [400, 50], [700, 65], [1000, 80], [2000, 100], [3000, 115], [4000, 130], [5000, 145], [6500, 160], [8000, 180], [10000, 200]],
    gDailyXp: [[6, 10], [25, 25], [60, 40], [120, 60], [250, 80], [500, 100], [800, 120], [1200, 140], [2000, 160], [3500, 180], [6000, 200], [10000, 225]],
    gRunXp: [[5, 5], [13, 10], [27, 15], [43, 20], [61, 25], [83, 30], [110, 35], [160, 40], [240, 50], [380, 60], [600, 70], [950, 80], [1500, 90], [2500, 100], [4000, 115], [6000, 130], [8500, 145], [10000, 160]],
    gThrillXp: [[10, 5], [23, 10], [39, 15], [56, 20], [76, 25], [100, 30], [145, 35], [220, 40], [340, 50], [540, 60], [850, 70], [1350, 80], [2200, 90], [3600, 100], [5600, 115], [8000, 130], [10000, 145]],
    gSeriesXp: [[17, 5], [34, 10], [53, 15], [73, 20], [95, 25], [135, 30], [205, 40], [320, 50], [510, 60], [820, 70], [1300, 80], [2100, 90], [3400, 100], [5400, 115], [7800, 130], [10000, 145]],
    gTaskBoost: [[8, 5], [25, 10], [50, 20], [90, 30], [150, 40], [250, 50], [400, 65], [700, 80], [1000, 100], [2000, 115], [3500, 130], [5500, 140], [8000, 150], [10000, 160]],
    gTaskRerolls: [[19, 1], [130, 2], [470, 3], [1250, 4], [3800, 5], [8800, 6]],
};

const one = (level) => [[level, 1]];

export const G_COST_SCALE = 0.56;

const node = (id, branch, path, row, ranks, name, describe, extra = {}) => ({ id, branch, path, row, perk: id, ranks, name, describe, kind: "skill", requires: [], game: "gambling", costScale: G_COST_SCALE, ...extra });

const x = (v) => `${Number(v).toFixed(2)}x`;

export const GAMBLING_NODES = [
    node("gStart", "bankroll", 0, 0, G.gStart, "Deep Pockets", (v) => `Start every run with ${v}% more points`, { unit: "pct" }),
    node("gInterest", "bankroll", 1, 0, G.gInterest, "Interest", (v) => `Every winning bet pays ${v}% more`, { unit: "pct" }),
    node("gGoal", "bankroll", 2, 0, G.gGoal, "Short Road", (v) => `Every goal is ${v}% lower`, { unit: "minusPct" }),
    node("gLifeline", "bankroll", 1, 1, G.gLifeline, "Lifeline", (v) => `Once per run, a wipe-out keeps ${v}% of the bet (after a negative roll, only by chance)`, { unit: "plainPct" }),
    node("gHouseMoney", "bankroll", 1, 2, G.gHouseMoney, "House Money", (v) => `Every losing bet gives ${v}% of it back`, { requires: ["gLifeline"], unit: "plainPct" }),
    node("gOldMoney", "bankroll", 0, 3, one(150), "Old Money", () => "Start every run with double points", { kind: "keystone", requires: ["gStart"], exclusive: "bankrollKey", title: "Old Money" }),
    node("gShortcut", "bankroll", 2, 3, one(150), "Shortcut", () => "Every goal is 20% lower on top of Short Road", { kind: "keystone", requires: ["gGoal"], exclusive: "bankrollKey", title: "The Shortcut" }),
    node("gRefund", "bankroll", 3, 0, G.gRefund, "Refund", (v) => `Take back ${v}% of the points your last losing bet cost, with 1 refund per run`, { unit: "plainPct" }),
    node("gRefundMax", "bankroll", 3, 1, G.gRefundMax, "Return Policy", (v) => `${v} more ${s(v, "refund")} per run`, { requires: ["gRefund"] }),
    node("gRefundAll", "bankroll", 3, 3, one(150), "Bulk Refund", () => "Refund any of your last 10 losing bets, several at once, with twice as many refunds per run. But every 2nd refunded bet also uses up 1 more bet of the run", { kind: "keystone", requires: ["gRefundMax"], exclusive: "bankrollKey", title: "Unhappy Customer" }),

    node("gJackpot", "fortune", 0, 0, G.gJackpot, "Lucky Charm", (v) => `+${v}% chance of a Jackpot and a Super Jackpot`, { unit: "pct" }),
    node("gSuperLuck", "fortune", 0, 1, G.gSuperLuck, "Rainbow", (v) => `+${v}% more chance of a Super Jackpot on top of Lucky Charm`, { requires: ["gJackpot"], unit: "pct" }),
    node("gStreakCap", "fortune", 1, 0, G.gStreakCap, "Hot Streak", (v) => `The win streak bonus can go +${x(v)} higher than the cap of the difficulty`, { unit: "x" }),
    node("gStreakStart", "fortune", 1, 1, G.gStreakStart, "Quick Start", (v) => `The win streak bonus starts ${v} ${s(v, "win")} earlier`, { requires: ["gStreakCap"] }),
    node("gStreakStep", "fortune", 1, 2, G.gStreakStep, "Heat Wave", (v) => `Every win of a win streak adds +${x(v)} more to its bonus`, { requires: ["gStreakStart"], unit: "x" }),
    node("gStreakShield", "fortune", 2, 0, G.gStreakShield, "Streak Shield", (v) => `${v} losing ${s(v, "bet")} per run won't break a win streak of 3 or more`),
    node("gSoftLanding", "fortune", 2, 1, G.gSoftLanding, "Soft Landing", (v) => `Every losing multiplier gets +${x(v)}`, { requires: ["gStreakShield"], unit: "x" }),
    node("gLuckySeven", "fortune", 0, 3, one(150), "Lucky Seven", () => "Every 7th bet of a run gets +0.77x", { kind: "keystone", requires: ["gSuperLuck"], exclusive: "fortuneKey", title: "Lucky Seven" }),
    node("gBigSpender", "fortune", 2, 3, one(150), "Big Spender", () => "Jackpots and Super Jackpots roll 1.5 times as high", { kind: "keystone", requires: ["gSoftLanding"], exclusive: "fortuneKey", title: "High Roller" }),

    node("gWildWin", "daredevil", 0, 0, G.gWildWin, "Wild Card", (v) => `Winning Wild bets win ${v}% more`, { unit: "pct" }),
    node("gWildLoss", "daredevil", 0, 1, G.gWildLoss, "Thrill Seeker", (v) => `Losing Wild bets lose ${v}% less`, { requires: ["gWildWin"], unit: "minusPct" }),
    node("gBigBet", "daredevil", 1, 0, G.gBigBet, "Heavy Hitter", (v) => `Bets of at least half your points get +${x(v)}, but not on Safe`, { unit: "x" }),
    node("gAllInEdge", "daredevil", 1, 1, G.gAllInEdge, "All or Nothing", (v) => `All-in bets get +${x(v)} more on top of Heavy Hitter, but not on Safe`, { requires: ["gBigBet"], unit: "x" }),
    node("gSafeWin", "daredevil", 2, 0, G.gSafeWin, "Slow Burn", (v) => `Winning Safe bets win ${v}% more`, { unit: "pct" }),
    node("gSafeLoss", "daredevil", 2, 1, G.gSafeLoss, "Seatbelt", (v) => `Losing Safe bets lose ${v}% less`, { requires: ["gSafeWin"], unit: "minusPct" }),
    node("gDaredevil", "daredevil", 0, 2, one(150), "Daredevil", () => "Losing Wild bets lose no more than Normal ones", { kind: "keystone", requires: ["gWildLoss"], exclusive: "daredevilKey", title: "The Daredevil" }),
    node("gIceCold", "daredevil", 2, 2, one(150), "Ice Cold", () => "Safe bets can roll Jackpots and Super Jackpots too", { kind: "keystone", requires: ["gSafeLoss"], exclusive: "daredevilKey", title: "Ice Cold" }),

    node("gSeriesPay", "showdown", 0, 0, G.gSeriesPay, "Prize Purse", (v) => `Won Extended series pay ${v}% more`, { unit: "pct" }),
    node("gSweepPay", "showdown", 0, 1, G.gSweepPay, "Clean Sweep", (v) => `Series won without losing a set (Best of 3 or longer) pay ${v}% more on top`, { requires: ["gSeriesPay"], unit: "pct" }),
    node("gSeriesCushion", "showdown", 1, 0, G.gSeriesCushion, "Padding", (v) => `Lost Extended series cost ${v}% less (all cushions at most 50%)`, { unit: "minusPct" }),
    node("gDecider", "showdown", 1, 1, G.gDecider, "Decider", (v) => `Rolls in the last set of a Best of 3 or longer win ${edgeChance(v)} more often`, { requires: ["gSeriesCushion"], unit: "chance" }),
    node("gHomeEdge", "showdown", 2, 0, G.gHomeEdge, "Home Edge", (v) => `Every series roll wins ${edgeChance(v)} more often (all edges at most +${Math.round(ROLL_EDGE_MAX * 1000) / 10}%)`, { unit: "chance" }),
    node("gOvertimeEdge", "showdown", 2, 1, G.gOvertimeEdge, "Overtime Nerves", (v) => `Every roll in Overtime wins ${edgeChance(v)} more often`, { requires: ["gHomeEdge"], unit: "chance" }),
    node("gHeadliner", "showdown", 0, 2, one(150), "Headliner", () => "Won Extended series pay 25% more, on top of Big Stage", { kind: "keystone", requires: ["gSweepPay"], exclusive: "showdownKey", title: "The Headliner" }),
    node("gSurvivor", "showdown", 2, 2, one(150), "Survivor", () => "Lost Extended series cost half as much, the cushion maximum", { kind: "keystone", requires: ["gOvertimeEdge"], exclusive: "showdownKey", title: "The Survivor" }),

    node("gBoosterCost", "tactician", 0, 0, G.gBoosterCost, "Bargain Hunter", (v) => `Boosters cost ${v}% less`, { unit: "minusPct" }),
    node("gCooldown", "tactician", 0, 1, G.gCooldown, "Quick Hands", (v) => `You can buy the next booster ${v} ${s(v, "bet")} sooner`, { requires: ["gBoosterCost"] }),
    node("gShieldPower", "tactician", 1, 0, G.gShieldPower, "Tower Shield", (v) => `The Shield blocks ${v}% of the loss instead of 50%`, { unit: "plainPct" }),
    node("gDoublePower", "tactician", 1, 1, G.gDoublePower, "Double Trouble", (v) => `A winning Double Down multiplies its win by ${Number(v).toFixed(2)} instead of 2`, { requires: ["gShieldPower"], unit: "times" }),
    node("gTwistEvery", "tactician", 2, 0, G.gTwistEvery, "Plot Twist", (v) => `Twists come every ${15 - v} bets instead of every 15`),
    node("gTwistChoice", "tactician", 2, 1, one(40), "More Options", () => "Pick a twist out of 4 instead of 3", { kind: "unlock", requires: ["gTwistEvery"] }),
    node("gTwistSlot", "tactician", 2, 2, one(100), "Fourth Twist", () => "A run can have 4 twists instead of 3", { kind: "unlock", requires: ["gTwistChoice"] }),
    node("gArmory", "tactician", 0, 3, one(150), "Armory", () => "Boosters have no wait at all after you use one", { kind: "keystone", requires: ["gCooldown"], exclusive: "tacticianKey", title: "Quartermaster" }),
    node("gDirector", "tactician", 2, 3, one(150), "Director's Cut", () => "Once per run, swap the twists you are offered for new ones", { kind: "keystone", requires: ["gTwistSlot"], exclusive: "tacticianKey", title: "The Director" }),

    node("gXpBoost", "bookkeeper", 0, 0, G.gXpBoost, "Lucky Ledger", (v) => `+${v}% XP from every bet, series and run on the Gambling Page`, { unit: "pct", cheap: true }),
    node("gDailyXp", "bookkeeper", 0, 1, G.gDailyXp, "Daily Grind", (v) => `+${v}% XP from the Daily Challenge`, { requires: ["gXpBoost"], unit: "pct" }),
    node("gRunXp", "bookkeeper", 1, 0, G.gRunXp, "Closing Bell", (v) => `+${v}% XP from finished runs, first wins and comeback runs`, { unit: "pct" }),
    node("gThrillXp", "bookkeeper", 1, 1, G.gThrillXp, "Big Ticket", (v) => `+${v}% XP from Jackpots, win streaks and all-in wins`, { requires: ["gRunXp"], unit: "pct" }),
    node("gSeriesXp", "bookkeeper", 1, 2, G.gSeriesXp, "Prize Fight", (v) => `+${v}% XP from won Extended series`, { requires: ["gThrillXp"], unit: "pct" }),
    node("gTaskBoost", "bookkeeper", 2, 0, G.gTaskBoost, "Bookkeeping", (v) => `+${v}% XP from Gambling tasks`, { unit: "pct" }),
    node("gTaskRerolls", "bookkeeper", 2, 1, G.gTaskRerolls, "Fresh Deck", (v) => `+${v} task re-${s(v, "roll")} for the Gambling daily, weekly and monthly tasks`, { requires: ["gTaskBoost"] }),
    node("gExtraDaily", "bookkeeper", 2, 2, one(40), "Extra Table", () => "A 4th Gambling daily task every day", { kind: "unlock", requires: ["gTaskRerolls"] }),
    node("gGrinder", "bookkeeper", 0, 2, one(150), "Grinder", () => "The XP for every 10 bets you place is doubled", { kind: "keystone", requires: ["gDailyXp"], exclusive: "bookkeeperKey", title: "The Grinder" }),
    node("gBanker", "bookkeeper", 2, 3, one(150), "Compound Interest", () => "+5% XP from the Gambling Page for every run won in a row (at most +50%)", { kind: "keystone", requires: ["gExtraDaily"], exclusive: "bookkeeperKey", title: "The Banker" }),
];

export const GAMBLING_XP_PERKS = ["gXpBoost", "gDailyXp", "gRunXp", "gThrillXp", "gSeriesXp", "gTaskBoost", "gTaskRerolls", "gExtraDaily", "gGrinder", "gBanker"];

export const gSkillById = Object.fromEntries(GAMBLING_NODES.map((skill) => [skill.id, skill]));

const UNLOCKS = new Set(GAMBLING_NODES.filter((skill) => skill.kind !== "skill").map((skill) => skill.id));

export const NO_GAMBLING_PERKS = Object.fromEntries(GAMBLING_NODES.map((skill) => [skill.perk, 0]));

export const emptyGTree = () => ({ ranks: {} });

export const gTreeOf = (state) => {
    const tree = state?.gtree;
    return { ranks: tree?.ranks && typeof tree.ranks === "object" ? tree.ranks : {} };
};

export const gOwnedRanks = (tree, id) => Math.max(0, Math.min(gSkillById[id]?.ranks.length ?? 0, Math.floor(Number(tree.ranks[id]) || 0)));

export const gActiveRanks = (tree, id, level) => {
    const skill = gSkillById[id];
    if (!skill) return 0;
    const owned = gOwnedRanks(tree, id);
    let active = 0;
    while (active < owned && skill.ranks[active][0] <= level) active++;
    return active;
};

export const gSpentPointsOf = (tree) =>
    GAMBLING_NODES.reduce((sum, skill) => {
        let total = 0;
        for (let i = 0; i < gOwnedRanks(tree, skill.id); i++) total += rankCost(skill, i);
        return sum + total;
    }, 0);

export const gPointsOf = (state) => {
    const level = levelInfo(state?.xp ?? 0).level;
    const earned = pointsForLevel(level);
    const spent = gSpentPointsOf(gTreeOf(state));
    const traded = Math.trunc(Number(state?.showman?.ledger?.gambling) || 0);
    const boosters = gBoostSpentOf(state);
    return { level, earned, collector: 0, spent, traded, boosters, free: earned - spent - traded - boosters };
};

const perksCache = new WeakMap();

export const gamblingPerksOf = (state) => {
    const level = levelInfo(state?.xp ?? 0).level;
    const key = state?.gtree && typeof state.gtree === "object" ? state.gtree : null;
    if (key) {
        const cached = perksCache.get(key);
        if (cached && cached.level === level) return { ...cached.perks };
    }
    const tree = gTreeOf(state);
    const perks = { ...NO_GAMBLING_PERKS };
    GAMBLING_NODES.forEach((skill) => {
        const active = gActiveRanks(tree, skill.id, level);
        if (active) perks[skill.perk] = UNLOCKS.has(skill.id) ? 1 : skill.ranks[active - 1][1];
    });
    if (key) perksCache.set(key, { level, perks });
    return { ...perks };
};

const requiresMet = (tree, skill, level) => skill.requires.every((id) => gActiveRanks(tree, id, level) > 0);

const exclusiveOwner = (tree, skill) =>
    skill.exclusive ? GAMBLING_NODES.find((other) => other.id !== skill.id && other.exclusive === skill.exclusive && gOwnedRanks(tree, other.id) > 0) ?? null : null;

export const gSkillStatus = (state, id) => {
    const skill = gSkillById[id];
    const tree = gTreeOf(state);
    const { level, free } = gPointsOf(state);
    const owned = gOwnedRanks(tree, id);
    const maxed = owned >= skill.ranks.length;
    const nextGate = maxed ? null : skill.ranks[owned][0];
    const cost = maxed ? 0 : rankCost(skill, owned);
    const requires = requiresMet(tree, skill, level);
    const blockedBy = exclusiveOwner(tree, skill);
    let reason = null;
    if (maxed) reason = "maxed";
    else if (blockedBy) reason = "exclusive";
    else if (!requires) reason = "requires";
    else if (level < nextGate) reason = "level";
    else if (free < cost) reason = "points";
    return { skill, owned, active: gActiveRanks(tree, id, level), maxed, nextGate, cost, requires, blockedBy, reason, canBuy: !reason, open: level >= skill.ranks[0][0], level, free };
};

export const gBuySkill = (state, id) => {
    const status = gSkillStatus(state, id);
    if (!status.canBuy) return state;
    const tree = gTreeOf(state);
    return { ...state, gtree: { ...tree, ranks: { ...tree.ranks, [id]: status.owned + 1 } } };
};

export const gRefundStatus = (state, id, refundCostOf, xpIntoLevel) => {
    const skill = gSkillById[id];
    const tree = gTreeOf(state);
    const owned = gOwnedRanks(tree, id);
    if (!owned) return { can: false, reason: "none", xp: 0, points: 0 };
    const points = rankCost(skill, owned - 1);
    const xp = refundCostOf(points);
    const dependents = owned === 1 ? GAMBLING_NODES.filter((other) => other.requires.includes(id) && gOwnedRanks(tree, other.id) > 0) : [];
    if (dependents.length) return { can: false, reason: "dependents", dependents, xp, points };
    if (xp > xpIntoLevel(state)) return { can: false, reason: "xp", xp, points, into: xpIntoLevel(state) };
    return { can: true, reason: null, xp, points };
};

export const gWithoutRank = (state, id) => {
    const tree = gTreeOf(state);
    const owned = gOwnedRanks(tree, id);
    const ranks = { ...tree.ranks };
    if (owned - 1 > 0) ranks[id] = owned - 1;
    else delete ranks[id];
    return { ...state, gtree: { ...tree, ranks } };
};

export const gKeystoneTitles = (state) =>
    GAMBLING_NODES.filter((skill) => skill.kind === "keystone" && gOwnedRanks(gTreeOf(state), skill.id) > 0).map((skill) => ({ key: `gks:${skill.id}`, name: skill.title, keystone: skill.id }));

export const hasGSkillToBuy = (state) => gPointsOf(state).free > 0 && GAMBLING_NODES.some((skill) => gSkillStatus(state, skill.id).canBuy);

export const gSkillRankCount = (state) => GAMBLING_NODES.reduce((sum, skill) => sum + gOwnedRanks(gTreeOf(state), skill.id), 0);
