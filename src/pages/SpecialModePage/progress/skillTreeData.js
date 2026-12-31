import { trAs } from "../../../i18n/translate.js";

export const SKILL_BRANCHES = [
    { key: "strategist", label: "Strategist", tagline: "Pick'em", color: "#747bff", glow: "rgba(116, 123, 255, 0.55)" },
    { key: "endurance", label: "Endurance", tagline: "Streaks", color: "#f59e0b", glow: "rgba(245, 158, 11, 0.55)" },
    { key: "scholar", label: "Scholar", tagline: "XP", color: "#10b981", glow: "rgba(16, 185, 129, 0.55)" },
    { key: "engineer", label: "Engineer", tagline: "Stats' Overload", color: "#0ea5e9", glow: "rgba(14, 165, 233, 0.55)" },
    { key: "showman", label: "Showman", tagline: "Cosmetics", color: "#ec4899", glow: "rgba(236, 72, 153, 0.55)" },
];

const s = (n, one, many = `${one}s`) => (n === 1 ? one : many);

const pts = (n) => `+${n} Pick'em ${s(n, "point")}`;

const R = {
    xpBoost: [[3, 2], [28, 5], [45, 8], [65, 10], [85, 13], [100, 16], [140, 20], [190, 25], [250, 30], [375, 40], [500, 50], [625, 60], [750, 70], [875, 85], [1000, 100], [1500, 110], [2000, 120], [3000, 135], [4000, 150], [5000, 165], [6500, 180], [8000, 190], [10000, 200]],
    insurance: [[5, 1], [20, 2], [60, 3], [100, 4], [150, 5], [300, 6], [550, 7], [750, 8], [1000, 10], [2000, 11], [3500, 12], [5500, 13], [8000, 14], [10000, 15]],
    insurePct: [[5, 50], [20, 55], [40, 60], [60, 65], [90, 70], [150, 75], [225, 80], [350, 85], [500, 90], [800, 95], [2500, 96], [5000, 98], [10000, 100]],
    needed: [[10, 5], [15, 7], [25, 10], [40, 12], [50, 15], [75, 17], [100, 20], [200, 23], [325, 26], [500, 30], [650, 32], [850, 34], [950, 36], [1000, 40], [1750, 44], [3000, 48], [4500, 52], [7000, 56], [10000, 60]],
    gfBonus: [[30, 2], [125, 3], [250, 4], [450, 5], [700, 6], [1000, 8], [2200, 9], [4800, 10], [9000, 12]],
    upsetBonus: [[45, 1], [175, 2], [350, 3], [600, 4], [900, 5], [2100, 6], [4600, 7], [8600, 8]],
    longShotBonus: [[22, 1], [70, 2], [180, 3], [475, 4], [775, 5], [1900, 6], [4400, 7], [8400, 8]],
    streakBonus: [[8, 1], [65, 2], [160, 3], [425, 4], [725, 5], [1850, 6], [4300, 7], [8300, 8]],
    comebackBonus: [[12, 1], [55, 2], [100, 3]],
    sweepBonus: [[18, 1], [110, 2], [275, 3], [575, 4], [925, 5], [2050, 6], [4500, 7], [8500, 8]],
    streakShield: [[35, 1], [200, 2], [500, 3], [950, 4], [2300, 5], [5200, 6], [9200, 7]],
    overtimeBonus: [[6, 1], [95, 2], [230, 3], [540, 4], [860, 5], [1950, 6], [4350, 7], [8350, 8]],
    deciderBonus: [[13, 1], [105, 2], [260, 3], [560, 4], [880, 5], [2000, 6], [4400, 7], [8400, 8]],
    knockoutBonus: [[16, 1], [120, 2], [290, 3], [610, 4], [910, 5], [2150, 6], [4700, 7], [8700, 8]],
    longSeriesBonus: [[24, 1], [130, 2], [310, 3], [620, 4], [940, 5], [2250, 6], [4900, 7], [8900, 8]],
    bonusCap: [[6, 3], [20, 4], [40, 5], [75, 6], [100, 7], [175, 8], [250, 9], [350, 10], [500, 11], [750, 12], [1000, 13], [2000, 14], [3500, 15], [5000, 16], [7500, 18], [10000, 20]],
    bonusPicks: [[50, 2], [100, 3], [250, 4], [500, 5], [1500, 6], [6000, 7]],
    taskBoost: [[8, 5], [25, 10], [45, 15], [70, 20], [100, 25], [150, 30], [250, 40], [400, 50], [600, 60], [800, 70], [1000, 80], [2000, 90], [3500, 100], [5500, 115], [8000, 130], [10000, 150]],
    achievementBoost: [[4, 5], [33, 10], [66, 15], [115, 20], [170, 25], [240, 30], [400, 40], [650, 50], [1000, 75], [2000, 85], [3500, 100], [6000, 115], [10000, 130]],
    overloadTeams: [[5, 3], [10, 5], [15, 8], [20, 10], [25, 12], [30, 15], [35, 18], [40, 21], [45, 24], [50, 28], [55, 32], [60, 36], [65, 40], [70, 44], [75, 48], [80, 52], [85, 56], [90, 60], [95, 62], [100, 64]],
    overloadPct: [[5, 10], [25, 20], [50, 30], [75, 40], [100, 50], [200, 60], [325, 70], [450, 80], [600, 90], [750, 100]],
    overloadStats: [[5, 1], [12, 2], [18, 3], [25, 4], [32, 5], [38, 6], [45, 7], [52, 8], [58, 9], [65, 10], [72, 11], [78, 12], [85, 13], [92, 14], [100, 15], [150, 16], [200, 17], [275, 18], [350, 19], [425, 20], [500, 21]],
    restDays: [[7, 1], [48, 2], [164, 3], [415, 4], [830, 5], [1650, 6], [3300, 7], [6600, 8]],
    momentum: [[11, 10], [37, 20], [88, 30], [195, 40], [365, 50], [715, 65], [1400, 80], [2900, 100], [5900, 125], [9600, 150]],
    freshPct: [[23, 25], [62, 30], [142, 35], [285, 40], [555, 50], [1150, 60], [3150, 75], [7700, 100]],
    freshSeries: [[118, 2], [340, 3], [905, 4], [2450, 5], [6300, 6]],
    taskRerolls: [[19, 1], [132, 2], [470, 3], [1250, 4], [3800, 5], [8800, 6]],
    closeSetBonus: [[9, 1], [73, 2], [212, 3], [515, 4], [1050, 5], [2600, 6], [6900, 7]],
    bagelBonus: [[27, 2], [152, 3], [395, 4], [790, 5], [1700, 6], [4100, 8], [9300, 10]],
    dominationBonus: [[31, 1], [146, 2], [333, 3], [666, 4], [1333, 5], [3333, 6], [7777, 7]],
    warmUpPct: [[15, 10], [60, 20], [150, 30], [400, 40], [1000, 50], [2500, 65], [5000, 80], [8000, 100]],
    giantSlayer: [[30, 10], [90, 20], [200, 30], [450, 40], [900, 50], [2000, 65], [4500, 80], [9000, 100]],
    podium: [[36, 10], [96, 20], [210, 30], [460, 40], [920, 50], [2050, 65], [4600, 80], [9100, 100]],
    marathon: [[42, 10], [102, 20], [220, 30], [470, 40], [940, 50], [2100, 65], [4700, 80], [9200, 100]],
};

const one = (level) => [[level, 1]];

const node = (id, branch, path, row, perk, ranks, name, describe, extra = {}) => ({ id, branch, path, row, perk, ranks, name, describe, kind: "skill", requires: [], ...extra });

const bonusNode = (id, path, row, requires, name, describe) => node(id, "strategist", path, row, id, R[id], name, describe, { requires: [requires], group: "bonus" });

export const SKILL_NODES = [
    node("insurance", "strategist", 0, 0, "insurance", R.insurance, "Pick'em Insurance", (v) => `${v} Pick'em ${s(v, "Insurance")} per tournament: an insured pick that loses wins back a share of the points it missed`),
    node("insurePct", "strategist", 0, 1, "insurePct", R.insurePct, "Safety Margin", (v) => `An insured wrong pick wins back ${v}% of the points it missed`, { requires: ["insurance"] }),
    node("needed", "strategist", 1, 0, "needed", R.needed, "Trimmed Target", (v) => `The needed Pick'em points above a tournament's lowest possible target are cut by ${v}%`),
    node("bonusCap", "strategist", 3, 0, "bonusCap", R.bonusCap, "Bonus Budget", (v) => `Bonus skills can give up to ${v}% of the needed Pick'em points per tournament`),
    node("bonusPicks", "strategist", 5, 1, "bonusPicks", R.bonusPicks, "Bonus Slots", (v) => `Choose up to ${v} bonus skills for a single pick`, { requires: ["bonusCap"] }),
    bonusNode("overtimeBonus", 2, 1, "bonusCap", "Overtime Bonus", (v) => `${pts(v)}, when your pick wins a series with an Overtime`),
    bonusNode("streakBonus", 3, 1, "bonusCap", "Streak Bonus", (v) => `${pts(v)} for every 5th correct pick in a row`),
    bonusNode("closeSetBonus", 4, 1, "bonusCap", "Close Set Bonus", (v) => `${pts(v)}, when your pick wins and takes a set 13-11`),
    bonusNode("comebackBonus", 2, 2, "overtimeBonus", "Comeback Bonus", (v) => `Up to ${pts(v)}, when your pick comes back and wins (+1 for a comeback${v > 1 ? ", +2 for a big one" : ""}${v > 2 ? ", +3 for a huge one" : ""})`),
    bonusNode("knockoutBonus", 3, 2, "streakBonus", "Knockout Bonus", (v) => `${pts(v)} for a correct pick in a knockout match (its loser is out)`),
    bonusNode("deciderBonus", 4, 2, "closeSetBonus", "Decider Bonus", (v) => `${pts(v)}, when your pick wins a series that goes to its last possible set`),
    bonusNode("sweepBonus", 2, 3, "comebackBonus", "Sweep Bonus", (v) => `${pts(v)}, when your pick wins a Best of 3 or longer without losing a set`),
    bonusNode("longShotBonus", 3, 3, "knockoutBonus", "Long Shot Bonus", (v) => `${pts(v)} for a correct long shot pick (15% or less)`),
    bonusNode("gfBonus", 4, 3, "deciderBonus", "Grand Final Bonus", (v) => `${pts(v)} for a correct Grand Final pick`),
    bonusNode("longSeriesBonus", 2, 4, "sweepBonus", "Long Series Bonus", (v) => `${pts(v)} for a correct pick in a Best of 5 or longer`),
    bonusNode("bagelBonus", 3, 4, "longShotBonus", "Bagel Bonus", (v) => `${pts(v)}, when your pick wins and takes a set 13-0`),
    bonusNode("dominationBonus", 4, 4, "gfBonus", "Domination Bonus", (v) => `${pts(v)}, when your pick wins every set by 5 or more rounds`),
    bonusNode("upsetBonus", 2, 5, "longSeriesBonus", "Upset Bonus", (v) => `${pts(v)} for a correct upset pick (more than 15% and up to 35%)`),
    node("allIn", "strategist", 4, 6, "allIn", one(150), "All-in", () => "Once per tournament, go all-in on a pick: it gives double Pick'em points if it wins, and costs as many points if it loses", { kind: "keystone", requires: ["bonusPicks"], exclusive: "strategistKey", title: "The Gambler" }),
    node("safeHands", "strategist", 1, 6, "safeHands", one(150), "Safe Hands", () => "The Pick'em Insurance works in a Best of 1 as well, and its share is rounded up", { kind: "keystone", requires: ["insurePct"], exclusive: "strategistKey", title: "Safe Hands" }),

    node("streakShield", "endurance", 0, 0, "streakShield", R.streakShield, "Streak Shield", (v) => `${v} wrong ${s(v, "pick")} per tournament won't break your pick streak`),
    node("restDays", "endurance", 1, 0, "restDays", R.restDays, "Rest Days", (v) => `${v} missed ${s(v, "day")} per month won't break your daily streak`),
    node("momentum", "endurance", 2, 0, "momentum", R.momentum, "Momentum", (v) => `+${v}% XP from your pick streak, Bounce back, Daily warm-up and Pick'em win streak`),
    node("bounceBack", "endurance", 2, 1, "bounceBack", one(14), "Bounce Back", () => "XP source: a correct pick after 3 or more wrong ones in a row gives XP for each of them", { kind: "unlock", requires: ["momentum"] }),
    node("warmUpPct", "endurance", 3, 0, "warmUpPct", R.warmUpPct, "Warm Hands", (v) => `+${v}% XP from the Daily warm-up`),
    node("busyDay", "endurance", 3, 1, "busyDay", one(26), "Busy Day", () => "XP source: your 10th, 25th, 50th and 100th series of the same day give XP", { kind: "unlock", requires: ["warmUpPct"] }),
    node("freshPct", "endurance", 4, 0, "freshPct", R.freshPct, "Fresh Legs", (v) => `The first series of every day gives +${v}% XP`),
    node("freshSeries", "endurance", 4, 1, "freshSeries", R.freshSeries, "Long Morning", (v) => `Fresh Legs works for the first ${v} series of every day`, { requires: ["freshPct"] }),
    node("ironStreak", "endurance", 1, 3, "ironStreak", one(150), "Iron Streak", () => "Your Rest days come back every week instead of every month", { kind: "keystone", requires: ["restDays"], exclusive: "enduranceKey", title: "Iron Will" }),
    node("hotHand", "endurance", 0, 2, "hotHand", one(150), "Hot Hand", () => "From 10 correct picks in a row on, every further correct pick gives +1 Pick'em point (3 times per tournament, within your bonus budget)", { kind: "keystone", requires: ["streakShield"], exclusive: "enduranceKey", title: "On Fire" }),

    node("xpBoost", "scholar", 0, 0, "xpBoost", R.xpBoost, "Experience", (v) => `+${v}% XP from every series and tournament`, { cheap: true }),
    node("giantSlayer", "scholar", 0, 1, "giantSlayer", R.giantSlayer, "Giant Slayer", (v) => `+${v}% XP from upset and long shot picks`, { requires: ["xpBoost"] }),
    node("marathon", "scholar", 0, 2, "marathon", R.marathon, "Marathon", (v) => `+${v}% XP from sweeps, deciders, Grand Finals, Overtimes, Extended Rounds and Penalties`, { requires: ["giantSlayer"] }),
    node("achievementBoost", "scholar", 1, 0, "achievementBoost", R.achievementBoost, "Collector's Eye", (v) => `+${v}% XP from achievements`),
    node("sharpEye", "scholar", 1, 1, "sharpEye", one(21), "Sharp Eye", () => "XP source: at least 70% correct picks in a tournament with 6 or more series gives XP", { kind: "unlock", requires: ["achievementBoost"] }),
    node("podium", "scholar", 1, 2, "podium", R.podium, "Podium", (v) => `+${v}% XP from the results of every finished tournament`, { requires: ["sharpEye"] }),
    node("taskBoost", "scholar", 2, 0, "taskBoost", R.taskBoost, "Diligence", (v) => `+${v}% XP from tasks`),
    node("taskRerolls", "scholar", 2, 1, "taskRerolls", R.taskRerolls, "Second Draw", (v) => `+${v} task re-${s(v, "roll")} for the daily, weekly and monthly tasks`, { requires: ["taskBoost"] }),
    node("extraDaily", "scholar", 2, 2, "extraDaily", one(40), "Extra Shift", () => "A 4th daily task every day", { kind: "unlock", requires: ["taskRerolls"] }),
    node("focus", "scholar", 2, 3, "focus", one(150), "Focus", () => "Choose one kind of tasks: its tasks give double XP", { kind: "keystone", requires: ["extraDaily"], exclusive: "scholarKey", title: "The Focused" }),
    node("collector", "scholar", 1, 3, "collector", one(150), "Collector", () => "Every Platinum tier and every Legendary achievement gives you +1 skill point", { kind: "keystone", requires: ["podium"], exclusive: "scholarKey", title: "The Collector" }),

    node("overloadTeams", "engineer", 0, 0, "overloadTeams", R.overloadTeams, "Wider Overload", (v) => `Choose ${v} ${s(v, "team")} to overload`),
    node("overloadStats", "engineer", 1, 0, "overloadStats", R.overloadStats, "Deeper Overload", (v) => (v >= 21 ? "All stats can be overloaded" : `${v} ${s(v, "stat")} can be overloaded`)),
    node("overloadPct", "engineer", 2, 0, "overloadPct", R.overloadPct, "Higher Limit", (v) => `Overloaded stats can go up to ${100 + v} (+${v}%)`),
    node("specialist", "engineer", 0, 1, "specialist", one(200), "Specialist", () => "+50% more limit for the overloaded stats, but at most 5 teams can be overloaded", { kind: "keystone", requires: ["overloadPct"], exclusive: "engineerKey", title: "The Specialist" }),
    node("wideNet", "engineer", 2, 1, "wideNet", one(200), "Wide Net", () => "+15% more limit for the overloaded stats of every overloaded team", { kind: "keystone", requires: ["overloadPct"], exclusive: "engineerKey", title: "The Engineer" }),
];

export const COSMETIC_CATEGORIES = [
    { key: "frame", label: "Level frame", note: "Around the level button" },
    { key: "number", label: "Level number", note: "The style of your level" },
    { key: "emblem", label: "Level emblem", note: "Around the big level ring" },
    { key: "sun", label: "Daily badge", note: "The sun below the level button" },
    { key: "bar", label: "XP bar", note: "The fill of every XP bar" },
    { key: "widget", label: "XP widget", note: "The XP card after every series" },
    { key: "chip", label: "XP chips", note: "The chips after every series" },
    { key: "trail", label: "XP trail", note: "The XP flying into the bar" },
    { key: "levelUp", label: "Level Up screen", note: "The big level-up celebration" },
    { key: "achPop", label: "Achievement popup", note: "The card of a new achievement" },
    { key: "seal", label: "Task seal", note: "The seal on a completed task" },
    { key: "taskPop", label: "Task popup", note: "The card of a completed task" },
    { key: "flame", label: "Pick streak flame", note: "The flame of your pick streak" },
    { key: "calendar", label: "Calendar", note: "The daily streak calendar" },
    { key: "confetti", label: "Pick'em win", note: "Confetti when you win a Pick'em challenge" },
    { key: "summary", label: "XP summary", note: "The summary after a tournament" },
    { key: "backdrop", label: "Backdrop", note: "Behind the whole progress screen" },
    { key: "tabs", label: "Tabs", note: "The tabs of the progress screen" },
    { key: "badge", label: "Badges", note: "The counters of new things" },
    { key: "title", label: "Title", note: "Shown below your level" },
];

const C = (category, key, name, level, describe) => ({ category, key, name: trAs(name, "look"), level, describe });

export const COSMETICS = [
    C("frame", "laurel", "Laurel", 3, "A golden laurel wreath"),
    C("frame", "neon", "Neon", 16, "A buzzing neon tube"),
    C("frame", "thorns", "Thorns", 28, "A thorny vine with roses"),
    C("frame", "crystal", "Crystal", 44, "Facets of cut crystal"),
    C("frame", "circuit", "Circuit", 95, "Running circuit traces"),
    C("frame", "origami", "Origami", 210, "Folded paper petals"),
    C("frame", "sakura", "Sakura", 300, "Cherry blossoms in bloom"),
    C("frame", "liquidGold", "Liquid Gold", 480, "Molten gold that keeps flowing"),
    C("frame", "frost", "Frost", 1100, "Ice crystals growing around"),
    C("frame", "hexShield", "Hex Shield", 1800, "A humming hexagon shield"),
    C("frame", "galaxy", "Galaxy", 3000, "A spinning galaxy"),
    C("frame", "pixel", "Pixel", 7000, "An 8-bit ring"),
    C("frame", "solarFlare", "Solar Flare", 9000, "The blazing rays of the sun"),
    C("number", "chrome", "Chrome", 6, "Polished chrome"),
    C("number", "stencil", "Stencil", 15, "Sprayed through a stencil"),
    C("number", "embossed", "Embossed", 34, "Pressed into the paper"),
    C("number", "bubble", "Bubble", 70, "Big puffy bubble letters"),
    C("number", "handwritten", "Handwritten", 130, "Written by hand"),
    C("number", "glitch", "Glitch", 400, "A broken signal"),
    C("number", "fire", "Fire", 800, "A level on fire"),
    C("number", "outlineGlow", "Outline Glow", 1500, "Hollow and glowing"),
    C("number", "retro", "Retro", 5000, "A VHS label from the 80s"),
    C("number", "digital", "Digital", 7500, "A glowing LCD display"),
    C("sun", "moon", "Moon Phases", 9, "A moon instead of the sun"),
    C("sun", "heart", "Heart", 24, "A beating heart"),
    C("sun", "flame", "Flame", 38, "A burning flame"),
    C("sun", "clover", "Clover", 75, "A lucky four-leaf clover"),
    C("sun", "lotus", "Lotus", 120, "A blooming lotus"),
    C("sun", "compass", "Compass Star", 330, "A compass rose"),
    C("sun", "snowflake", "Snowflake", 900, "A slowly turning snowflake"),
    C("sun", "crown", "Crown", 1600, "A royal crown"),
    C("sun", "pixelSun", "Pixel Sun", 2400, "An 8-bit sun"),
    C("sun", "corona", "Corona", 6500, "The corona of an eclipse"),
    C("sun", "atom", "Atom", 9200, "Electrons on their orbits"),
    C("bar", "stripes", "Stripes", 4, "Moving candy stripes"),
    C("bar", "dots", "Polka Dots", 12, "Rolling polka dots"),
    C("bar", "flow", "Flowing Gradient", 22, "A gradient that keeps flowing"),
    C("bar", "liquid", "Liquid", 70, "A wavy liquid surface"),
    C("bar", "honeycomb", "Honeycomb", 110, "Golden honeycomb cells"),
    C("bar", "segmented", "Segmented", 180, "Separate glowing cells"),
    C("bar", "comet", "Comet", 520, "A comet head on the fill"),
    C("bar", "starlight", "Starlight", 800, "Twinkling stars"),
    C("bar", "embers", "Embers", 1300, "Glowing embers rising"),
    C("bar", "circuitPulse", "Circuit Pulse", 4200, "A pulse running along the bar"),
    C("bar", "lava", "Lava", 7800, "Glowing cracks in the lava"),
    C("chip", "ticket", "Tickets", 12, "Torn paper tickets"),
    C("chip", "sticky", "Sticky Notes", 30, "Notes stuck to the screen"),
    C("chip", "stamp", "Stamps", 55, "Inked postage stamps"),
    C("chip", "holo", "Holo Cards", 240, "Shiny holographic cards"),
    C("chip", "pixelChip", "Pixel", 400, "8-bit chips"),
    C("chip", "chalk", "Chalk", 750, "Chalk on a blackboard"),
    C("chip", "goldBar", "Gold Bars", 1600, "Shiny gold bars"),
    C("chip", "neonChip", "Neon", 2800, "Glowing neon signs"),
    C("chip", "cosmic", "Cosmic", 6800, "A piece of the night sky"),
    C("trail", "sparks", "Sparks", 8, "A trail of sparks"),
    C("trail", "bubbles", "Bubbles", 26, "Soap bubbles"),
    C("trail", "comets", "Comets", 48, "Little comets"),
    C("trail", "hearts", "Hearts", 90, "Flying hearts"),
    C("trail", "coins", "Coins", 150, "Spinning coins"),
    C("trail", "petals", "Petals", 440, "Falling petals"),
    C("trail", "snowflakes", "Snowflakes", 700, "Spinning snowflakes"),
    C("trail", "pixels", "Pixels", 1250, "8-bit pixels"),
    C("trail", "lightning", "Lightning", 3600, "Crackling lightning"),
    C("trail", "fireballs", "Fireballs", 7200, "Blazing fireballs"),
    C("levelUp", "fireworks", "Fireworks", 14, "Fireworks behind the new level"),
    C("levelUp", "sunrise", "Sunrise", 30, "The sun rises behind your level"),
    C("levelUp", "aurora", "Aurora", 60, "Northern lights"),
    C("levelUp", "arcade", "Arcade", 160, "An 8-bit arcade screen"),
    C("levelUp", "comic", "Comic Pop", 380, "A comic book panel"),
    C("levelUp", "disco", "Disco", 600, "Disco lights on the dance floor"),
    C("levelUp", "warp", "Space Warp", 1000, "Jumping to light speed"),
    C("levelUp", "stadium", "Stadium Lights", 2600, "Floodlights of a stadium"),
    C("levelUp", "vortex", "Vortex", 5000, "A spinning vortex"),
    C("levelUp", "ink", "Ink Brush", 8000, "Strokes of a brush"),
    C("seal", "wax", "Wax", 18, "A red wax seal"),
    C("seal", "starSticker", "Star Sticker", 40, "A shiny star sticker"),
    C("seal", "rubber", "Rubber Stamp", 85, "An inked rubber stamp"),
    C("seal", "rosette", "Rosette", 160, "A prize rosette"),
    C("seal", "neonSeal", "Neon", 300, "A neon sign"),
    C("seal", "pixelSeal", "Pixel Check", 600, "An 8-bit check mark"),
    C("seal", "holoSeal", "Holo", 1000, "A holographic sticker"),
    C("seal", "goldLeaf", "Gold Leaf", 4800, "Hammered gold leaf"),
    C("seal", "diamond", "Diamond", 7000, "A sparkling diamond"),
    C("flame", "blue", "Blue Flame", 10, "A hot blue flame"),
    C("flame", "emerald", "Emerald", 75, "A green flame"),
    C("flame", "violet", "Violet", 260, "A violet flame"),
    C("flame", "golden", "Golden", 500, "A golden flame"),
    C("flame", "rainbow", "Rainbow", 1200, "Every color at once"),
    C("flame", "frostFlame", "Frost", 2500, "A freezing flame"),
    C("flame", "shadow", "Shadow", 3800, "A flame of shadows"),
    C("flame", "ghost", "Ghost", 5500, "A pale ghost flame"),
    C("flame", "inferno", "Inferno", 8000, "A roaring inferno"),
    C("calendar", "paper", "Paper", 20, "A paper desk calendar"),
    C("calendar", "chalkboard", "Chalkboard", 45, "Chalk on a blackboard"),
    C("calendar", "night", "Night", 110, "A calendar at night"),
    C("calendar", "terminal", "Terminal", 300, "An old green terminal"),
    C("calendar", "garden", "Garden", 600, "A calendar in bloom"),
    C("calendar", "ocean", "Ocean", 1100, "A calendar under the sea"),
    C("calendar", "blueprint", "Blueprint", 2200, "A technical blueprint"),
    C("calendar", "royal", "Royal", 5000, "Purple velvet and gold"),
    C("confetti", "ribbons", "Ribbons", 25, "Curling ribbons"),
    C("confetti", "hearts", "Hearts", 60, "A shower of hearts"),
    C("confetti", "stars", "Stars", 140, "Falling stars"),
    C("confetti", "balloons", "Balloons", 350, "Balloons flying up"),
    C("confetti", "coinRain", "Coin Rain", 700, "A rain of coins"),
    C("confetti", "snow", "Snowfall", 1500, "Gentle snowflakes"),
    C("confetti", "planes", "Paper Planes", 3300, "Paper planes flying by"),
    C("confetti", "gems", "Gems", 6000, "A rain of gems"),
    C("title", "rookie", "Rookie", 2, "Everyone starts somewhere"),
    C("title", "regular", "Regular", 30, "Always around"),
    C("title", "analyst", "The Analyst", 80, "Reads every match"),
    C("title", "longShotHunter", "Long Shot Hunter", 200, "Loves the underdogs"),
    C("title", "nightOwl", "Night Owl", 350, "Plays when the others sleep"),
    C("title", "crowdFavorite", "Crowd Favorite", 450, "Everyone cheers for you"),
    C("title", "veteran", "Veteran", 600, "Seen it all"),
    C("title", "oracle", "The Oracle", 1000, "Knows how it ends"),
    C("title", "headliner", "Headliner", 1800, "The main event"),
    C("title", "maestro", "Maestro", 2500, "Conducts every Pick'em"),
    C("title", "hallOfFamer", "Hall of Famer", 3200, "A place among the greats"),
    C("title", "mythic", "Mythic", 4000, "Spoken of in stories"),
    C("title", "eternal", "Eternal", 6000, "Never stops"),
    C("title", "legend", "Living Legend", 8500, "There is only one"),
    C("title", "tenThousand", "Ten Thousand", 10000, "The very top"),
    C("emblem", "ribbon", "Ribbon", 7, "A ribbon banner below the ring"),
    C("emblem", "wings", "Wings", 26, "Feathered wings on both sides"),
    C("emblem", "shield", "Shield", 60, "A sturdy crest behind the ring"),
    C("emblem", "gear", "Gear", 130, "A turning cogwheel"),
    C("emblem", "crown", "Crown", 260, "A crown on top of the ring"),
    C("emblem", "sunburst", "Sunburst", 520, "Rays of light behind the ring"),
    C("emblem", "orbit", "Orbit", 1000, "Moons circling the ring"),
    C("emblem", "crystal", "Crystal", 2000, "Shards of glowing crystal"),
    C("emblem", "phoenix", "Phoenix", 4500, "Burning wings of a phoenix"),
    C("emblem", "constellation", "Constellation", 9600, "A ring of linked stars"),
    C("widget", "glass", "Frosted Glass", 5, "A see-through glass card"),
    C("widget", "notebook", "Notebook", 20, "A page from a notebook"),
    C("widget", "sunset", "Sunset", 48, "Warm evening colors"),
    C("widget", "midnight", "Midnight", 110, "A starry night card"),
    C("widget", "neon", "Neon Sign", 240, "A buzzing neon sign"),
    C("widget", "carbon", "Carbon", 480, "Racing carbon fiber"),
    C("widget", "candy", "Candy", 900, "Sweet candy stripes"),
    C("widget", "goldPlate", "Gold Plate", 1700, "An engraved gold plate"),
    C("widget", "aurora", "Aurora", 3800, "Northern lights"),
    C("widget", "arcade", "Arcade", 8200, "An 8-bit game screen"),
    C("achPop", "parchment", "Parchment", 9, "An old scroll with a wax seal"),
    C("achPop", "comic", "Comic", 32, "Straight out of a comic book"),
    C("achPop", "midnight", "Midnight", 75, "A card under the night sky"),
    C("achPop", "blueprint", "Blueprint", 150, "Drawn on a blueprint"),
    C("achPop", "neon", "Neon", 320, "Glowing neon tubes"),
    C("achPop", "frost", "Frost", 650, "A card of ice"),
    C("achPop", "holo", "Holo Foil", 1300, "A shiny holographic card"),
    C("achPop", "royal", "Royal", 2600, "Velvet and gold"),
    C("achPop", "arcade", "Arcade", 5200, "An 8-bit victory screen"),
    C("achPop", "cosmic", "Cosmic", 9400, "A card made of the galaxy"),
    C("taskPop", "sticky", "Sticky Note", 11, "A note stuck to the screen"),
    C("taskPop", "polaroid", "Polaroid", 36, "An instant photo"),
    C("taskPop", "ticket", "Ticket", 85, "A torn admission ticket"),
    C("taskPop", "chalkboard", "Chalkboard", 190, "Written on a blackboard"),
    C("taskPop", "envelope", "Letter", 400, "A letter with a stamp"),
    C("taskPop", "scroll", "Scroll", 800, "An unrolled scroll"),
    C("taskPop", "neon", "Neon", 1500, "A glowing neon card"),
    C("taskPop", "holo", "Holo Foil", 3000, "A shiny holographic card"),
    C("taskPop", "galaxy", "Galaxy", 6200, "A card full of stars"),
    C("taskPop", "golden", "Golden", 9800, "A card of pure gold"),
    C("summary", "sunrise", "Sunrise", 13, "A morning sky over the summary"),
    C("summary", "notebook", "Notebook", 42, "A lined notebook page"),
    C("summary", "stage", "Stage", 95, "Spotlights and a curtain"),
    C("summary", "ocean", "Ocean", 210, "Waves rolling under the summary"),
    C("summary", "blueprint", "Blueprint", 440, "Drawn on a blueprint"),
    C("summary", "party", "Party", 850, "Bunting and balloons"),
    C("summary", "mountains", "Mountains", 1600, "Peaks at dawn"),
    C("summary", "city", "City Lights", 3400, "A skyline at night"),
    C("summary", "arcade", "Arcade", 6600, "An 8-bit high score screen"),
    C("summary", "gold", "Gold Rush", 9900, "Gold everywhere"),
    C("backdrop", "dots", "Soft Dots", 4, "Gentle polka dots"),
    C("backdrop", "waves", "Pastel Waves", 22, "Soft pastel waves"),
    C("backdrop", "graph", "Graph Paper", 55, "A math notebook"),
    C("backdrop", "confetti", "Confetti", 120, "Scattered confetti"),
    C("backdrop", "bokeh", "Bokeh", 280, "Blurry lights"),
    C("backdrop", "leaves", "Leaves", 560, "Drifting leaves"),
    C("backdrop", "honeycomb", "Honeycomb", 1150, "Golden honeycomb"),
    C("backdrop", "clouds", "Clouds", 2400, "A sky full of clouds"),
    C("backdrop", "aurora", "Aurora", 5600, "Northern lights"),
    C("backdrop", "prism", "Prism", 9200, "Light broken into colors"),
    C("tabs", "pill", "Pill", 8, "Rounded pills"),
    C("tabs", "ink", "Ink Brush", 30, "A brush stroke under the tab"),
    C("tabs", "chalk", "Chalk", 70, "Chalk lines"),
    C("tabs", "folder", "Folder", 160, "Folder tabs"),
    C("tabs", "neon", "Neon", 340, "Glowing neon"),
    C("tabs", "pixel", "Pixel", 720, "8-bit buttons"),
    C("tabs", "stitch", "Stitched", 1400, "Sewn fabric patches"),
    C("tabs", "ribbon", "Ribbon", 2800, "A silk ribbon"),
    C("tabs", "glass", "Glass", 5800, "Frosted glass"),
    C("tabs", "gold", "Gold", 9700, "Gold plates"),
    C("badge", "candy", "Candy", 6, "A sweet candy drop"),
    C("badge", "heart", "Heart", 24, "A little heart"),
    C("badge", "star", "Star", 65, "A shining star"),
    C("badge", "speech", "Speech Bubble", 140, "A comic speech bubble"),
    C("badge", "coin", "Coin", 300, "A gold coin"),
    C("badge", "pixel", "Pixel", 620, "An 8-bit counter"),
    C("badge", "neon", "Neon", 1250, "A glowing neon ring"),
    C("badge", "gem", "Gem", 2600, "A cut gem"),
    C("badge", "shield", "Shield", 5400, "A tiny crest"),
    C("badge", "flame", "Flame", 9500, "A burning counter"),
];

export const PANTHEON_KEY = "pantheon";

export const PANTHEON_SPECTRUM = ["#ff5c8a", "#ffa94d", "#ffe066", "#5ee39a", "#4cc9ff", "#5b7bff", "#a77bff", "#ff7ae0"];

export const PANTHEON_SET = [
    { category: "frame", key: PANTHEON_KEY, name: "Pantheon", describe: "Marble columns around the level button" },
    { category: "emblem", key: PANTHEON_KEY, name: "Pantheon", describe: "A temple crest with eight lit columns" },
    { category: "bar", key: PANTHEON_KEY, name: "Prism", describe: "White light split into every color" },
    { category: "achPop", key: PANTHEON_KEY, name: "Pantheon", describe: "Marble, gold and a prism glow" },
    { category: "title", key: PANTHEON_KEY, name: "The Immortal", describe: "Nothing left undone" },
];

export const CHEST_KEY = "wendelChest";

export const CHEST_POINTS = 5;

export const CHEST_PARTS = ["shop", "special", "gambling"];

export const CHEST_SET = [
    { category: "frame", key: CHEST_KEY, name: "Wendel's Hat", describe: "A starry wizard hat and a crescent moon around the level button" },
    { category: "emblem", key: CHEST_KEY, name: "Biscuit", describe: "The shop cat, curled up asleep on your crest" },
    { category: "title", key: CHEST_KEY, name: "Keeper of the Key", describe: "Opened the old chest in Wendel's Wonders" },
];

export const COLLECTOR_KEY = "logoCollector";

export const COLLECTOR_SET = [
    { category: "frame", key: COLLECTOR_KEY, name: "Banner Ring", describe: "64 small pennants around the level button, one for every team" },
    { category: "emblem", key: COLLECTOR_KEY, name: "Hall of Banners", describe: "Eight banners with real team logos around your level, and you choose the teams" },
    { category: "bar", key: COLLECTOR_KEY, name: "Team Colors", describe: "The colors of all 64 teams, side by side" },
    { category: "title", key: COLLECTOR_KEY, name: "The Curator", describe: "Owns the logos of all 64 teams" },
];

export const HAT_KEY = "newYearHat";

export const HAT_HOLIDAYS = ["christmas", "newYear"];

export const HAT_SET = [
    { category: "hatButton", key: HAT_KEY, label: "Level button", name: "New Year Hat", describe: "A red hat with white fur on the level button, over any level frame" },
    { category: "hatEmblem", key: HAT_KEY, label: "Level emblem", name: "New Year Hat", describe: "A red hat with white fur on the big LEVEL ring, over any emblem" },
];

export const KEYSTONE_COST = 40;

export const COST_KNOTS = [[1, 1], [60, 1], [120, 2], [250, 4], [500, 10], [1000, 24], [2000, 52], [3500, 82], [6000, 105], [10000, 115]];

export const RESPEC_XP_PER_POINT = 400;

export const costAtLevel = (level) => {
    const i = COST_KNOTS.findIndex(([knot]) => knot >= level);
    if (i < 0) return COST_KNOTS[COST_KNOTS.length - 1][1];
    if (i === 0) return COST_KNOTS[0][1];
    const [a, ca] = COST_KNOTS[i - 1];
    const [b, cb] = COST_KNOTS[i];
    const t = Math.log(level / a) / Math.log(b / a);
    return Math.exp(Math.log(ca) * (1 - t) + Math.log(cb) * t);
};

export const rankCost = (skill, index) => {
    if (skill.kind === "keystone") return KEYSTONE_COST;
    const level = skill.ranks[index]?.[0] ?? 1;
    return Math.max(1, Math.round((costAtLevel(level) * (skill.costScale ?? 1)) / (skill.cheap ? 4 : 1)));
};

export const COSMETIC_COST = 1;

export const BONUS_POINT_LEVEL = 200;

export const pointsForLevel = (level) => Math.max(0, level - 1) + Math.floor(Math.min(Math.max(level, 0), BONUS_POINT_LEVEL) / 2);

export const levelUpPoints = (level) => pointsForLevel(level) - pointsForLevel(level - 1);
