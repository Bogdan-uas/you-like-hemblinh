const CATEGORY = /^[a-zA-Z]{2,12}$/;
const LOOK = /^[a-zA-Z0-9:_-]{1,40}$/;
const ACHIEVEMENT = /^[a-zA-Z0-9]{2,40}$/;
const AWARD = /^[a-zA-Z0-9]{2,20}$/;
const HARDEST = /^[a-zA-Z]+(?: [a-zA-Z]+)?$/;
const TEAM = /^(?:[1-9]|[1-5][0-9]|6[0-4])$/;
const SECRETS = new Set(["beyondTheVeil", "sixSeven", "changedMyMind", "doorSlammer", "bilingual", "touchGrass"]);
const MOST_XP = 1e12;
const MOST = 1e9;
const MOST_POINTS = 1e30;
const POINT_KEYS = new Set(["bestGoal", "biggestWin"]);
const TEAM_COUNT = 64;

export const SPECIAL_KEYS = ["season", "tournaments", "series", "correct", "pickemWon", "champions", "upsets", "comebacks", "perfectRounds", "bestStreak", "bestDailyStreak", "daysPlayed"];
export const GAMBLING_KEYS = ["runs", "won", "extendedWon", "cleared", "bestGoal", "biggestWin", "bestStreak", "bestRunStreak", "jackpots", "superJackpots", "dailies", "dailyWins", "bestDailyStreak", "series", "seriesWon"];

const PARTS = [
    ["special", "correct", "series"],
    ["special", "pickemWon", "tournaments"],
    ["gambling", "won", "runs"],
    ["gambling", "extendedWon", "won"],
    ["gambling", "dailyWins", "dailies"],
    ["gambling", "seriesWon", "series"],
];

const count = (value, most = MOST) => (Number.isFinite(value) && value > 0 ? Math.min(most, Math.floor(value)) : 0);

const counts = (source, keys) => Object.fromEntries(keys.map((key) => [key, count(source?.[key], POINT_KEYS.has(key) ? MOST_POINTS : MOST)]));

const fits = (value, rule) => (typeof value === "string" && rule.test(value) ? value : null);

const isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);

const cleanMap = (source, limit, keyRule, clean) =>
    Object.fromEntries(
        (isRecord(source) ? Object.entries(source) : [])
            .filter(([key]) => keyRule.test(key))
            .slice(0, limit)
            .map(([key, value]) => [key, clean(value)])
            .filter(([, value]) => value),
    );

const line = (value, most) =>
    typeof value === "string"
        ? value
              .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "")
              .trim()
              .slice(0, most)
        : "";

const when = (value, now) => {
    const at = typeof value === "number" ? value : Date.parse(value ?? "");
    return Number.isFinite(at) && at > 0 ? Math.min(at, now) : null;
};

export const cleanFacts = (facts, now = Date.now()) => {
    const clean = {
        xp: count(facts?.xp, MOST_XP),
        worn: cleanMap(facts?.worn, 30, CATEGORY, (look) => fits(look, LOOK)),
        pantheon: when(facts?.pantheon, now),
        achievements: cleanMap(facts?.achievements, 300, ACHIEVEMENT, (tier) => count(tier, 6)),
        special: counts(facts?.special, SPECIAL_KEYS),
        gambling: { ...counts(facts?.gambling, GAMBLING_KEYS), hardest: HARDEST.test(line(facts?.gambling?.hardest, 30)) ? facts.gambling.hardest.trim() : null },
        teams: cleanMap(facts?.teams, TEAM_COUNT, TEAM, (awards) => {
            const kept = cleanMap(awards, 40, AWARD, (value) => count(value, 1e6));
            return Object.keys(kept).length ? kept : null;
        }),
        logos: cleanMap(facts?.logos, TEAM_COUNT, TEAM, (times) => count(times, 1e6)),
        champions: (Array.isArray(facts?.champions) ? facts.champions : [])
            .slice(0, 5)
            .map((entry) => ({
                title: line(entry?.title, 80),
                team: fits(entry?.team, TEAM),
                award: fits(entry?.award, AWARD),
                number: count(entry?.number, 1e6),
                at: when(entry?.at, now),
            }))
            .filter((entry) => entry.title && entry.team),
    };
    SECRETS.forEach((id) => delete clean.achievements[id]);
    PARTS.forEach(([group, part, whole]) => {
        clean[group][part] = Math.min(clean[group][part], clean[group][whole]);
    });
    return clean;
};
