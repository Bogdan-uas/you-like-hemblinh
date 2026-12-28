export const REASONS = { cheating: "Cheating", picture: "Bad picture", banner: "Bad banner", name: "Bad name", other: "Something else" };

export const BAN_KINDS = { profile: "Profile ban", account: "Account ban", network: "Login ban for a network" };

export const LENGTHS = [
    { days: 1, label: "1 day" },
    { days: 7, label: "7 days" },
    { days: 30, label: "30 days" },
    { days: 0, label: "Forever" },
];

export const FLAGS = [
    { key: "unlisted", label: "Hide from the Players page", hint: "The profile still opens with its link, but nobody finds it in the list." },
    { key: "noUploads", label: "Stop uploads", hint: "The player can only use the drawn pictures and banners. The current own ones stay." },
    { key: "nameLocked", label: "Lock the name", hint: "Only you can change the name then." },
];

export const NUMBERS = [
    { title: "Level", keys: [["xp", "XP"]] },
    {
        title: "Special Mode",
        keys: [
            ["special.season", "Season"],
            ["special.tournaments", "Tournaments"],
            ["special.series", "Series"],
            ["special.correct", "Right picks"],
            ["special.pickemWon", "Pick'ems won"],
            ["special.champions", "Champions picked"],
            ["special.upsets", "Upsets picked"],
            ["special.comebacks", "Comebacks"],
            ["special.perfectRounds", "Perfect rounds"],
            ["special.bestStreak", "Best pick streak"],
            ["special.bestDailyStreak", "Best daily streak"],
            ["special.daysPlayed", "Days played"],
        ],
    },
    {
        title: "Gambling Page",
        keys: [
            ["gambling.runs", "Runs"],
            ["gambling.won", "Runs won"],
            ["gambling.extendedWon", "Extended wins"],
            ["gambling.cleared", "Difficulties cleared"],
            ["gambling.bestGoal", "Highest goal"],
            ["gambling.biggestWin", "Biggest win"],
            ["gambling.bestStreak", "Best win streak"],
            ["gambling.bestRunStreak", "Best run streak"],
            ["gambling.jackpots", "Jackpots"],
            ["gambling.superJackpots", "Super Jackpots"],
            ["gambling.dailies", "Daily Challenges"],
            ["gambling.dailyWins", "Daily wins"],
            ["gambling.bestDailyStreak", "Best daily win streak"],
            ["gambling.series", "Series"],
            ["gambling.seriesWon", "Series won"],
        ],
    },
];

const LABELS = Object.fromEntries(NUMBERS.flatMap(({ title, keys }) => keys.map(([key, label]) => [key, key === "xp" ? label : `${label} (${title})`])));

export const timeText = (at) => (at ? new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "never");

export const untilText = (until) => (until ? `until ${timeText(until)}` : "forever");

const uploadName = ({ before, after }) => (after?.kind ?? before?.kind ?? "picture");

const ACTIONS = {
    edit: () => "Changed the profile",
    numbers: () => "Corrected the numbers",
    flags: () => "Changed the limits",
    "photo-hidden": (entry) => (entry.by === "reports" ? `Hidden by itself after 3 reports: the ${uploadName(entry)}` : `Hid the ${uploadName(entry)}`),
    "photo-shown": (entry) => `Showed the ${uploadName(entry)} again`,
    "photo-removed": (entry) => `Removed the ${uploadName(entry)} for good`,
    ban: ({ after }) => `${BAN_KINDS[after?.kind] ?? "Ban"} ${untilText(after?.until)}${after?.networks ? ", with the network" : ""}`,
    unban: ({ before }) => `Lifted: ${BAN_KINDS[before?.kind] ?? "Ban"}`,
    "reports-closed": ({ after }) => `Closed ${after?.count ?? ""} ${after?.count === 1 ? "report" : "reports"}: ${after?.outcome === "fine" ? "all fine" : "taken care of"}`,
    "login-link": ({ after }) => `Made a one-time link for a new password${after?.until ? `, open until ${timeText(after.until)}` : ""}`,
    "login-link-stopped": () => "Stopped the one-time link",
    "account-deleted": () => "Deleted an account",
};

export const actionText = (entry) => ACTIONS[entry.action]?.(entry) ?? entry.action;

export const canUndo = ({ action, target, undoneAt }) => !!target && !undoneAt && ["edit", "numbers", "flags", "photo-hidden", "photo-shown", "ban"].includes(action);

const FIELDS = { name: "Name", banner: "Banner", team: "Favourite team", pins: "Showcase", picture: "Picture", ...Object.fromEntries(FLAGS.map(({ key, label }) => [key, label])) };

const valueText = (value) => {
    if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) return "nothing";
    if (typeof value === "boolean") return value ? "on" : "off";
    if (typeof value === "number") return value.toLocaleString("en-US");
    if (Array.isArray(value)) return value.join(", ");
    return /^(mine|held|photo):/.test(value) || value === "photo" ? "own upload" : String(value);
};

export const changesOf = ({ action, before, after }) => {
    if (action === "ban" || action === "unban") return [["Reason", null, (after ?? before)?.reason ?? ""]];
    if (!["edit", "numbers", "flags"].includes(action)) return [];
    const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];
    const empty = action === "numbers" ? "own number" : null;
    const text = (values, key) => (empty && values?.[key] === undefined ? empty : valueText(values?.[key]));
    return keys.filter((key) => JSON.stringify(before?.[key]) !== JSON.stringify(after?.[key])).map((key) => [FIELDS[key] ?? LABELS[key] ?? key, text(before, key), text(after, key)]);
};
