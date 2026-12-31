import { trAs } from "../i18n/translate.js";

const DAY = 86400000;

const at = (year, month, day) => new Date(year, month - 1, day);
const shift = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const dayOf = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const between = (a, b) => Math.round((dayOf(b) - dayOf(a)) / DAY);

export const easterSunday = (year) => {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return at(year, month, day);
};

const LUNAR_NEW_YEAR = {
    2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3],
    2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15],
    2038: [2, 4], 2039: [1, 24], 2040: [2, 12],
};

const lunarCache = new Map();

const lunarFromIntl = (year) => {
    try {
        const format = new Intl.DateTimeFormat("en-u-ca-chinese", { month: "numeric", day: "numeric", timeZone: "Asia/Shanghai" });
        for (let offset = 0; offset < 36; offset += 1) {
            const date = new Date(Date.UTC(year, 0, 19 + offset, 4));
            const parts = format.formatToParts(date);
            const month = parts.find((part) => part.type === "month")?.value;
            const day = parts.find((part) => part.type === "day")?.value;
            if (month === "1" && day === "1") return at(year, date.getUTCMonth() + 1, date.getUTCDate());
        }
    } catch {
        return null;
    }
    return null;
};

export const lunarNewYear = (year) => {
    if (lunarCache.has(year)) return lunarCache.get(year);
    const known = LUNAR_NEW_YEAR[year];
    const date = known ? at(year, known[0], known[1]) : lunarFromIntl(year) ?? at(year, 2, 5);
    lunarCache.set(year, date);
    return date;
};

const fixed = (startMonth, startDay, endMonth, endDay, mainMonth, mainDay) => (year) => ({
    start: at(year, startMonth, startDay),
    end: at(year, endMonth, endDay),
    main: at(year, mainMonth, mainDay),
});

const around = (mainOf, before, after) => (year) => {
    const main = mainOf(year);
    return { start: shift(main, -before), end: shift(main, after), main };
};

export const HOLIDAYS = [
    { id: "valentine", name: "Valentine's Day", window: fixed(2, 7, 2, 16, 2, 14) },
    { id: "lunarNewYear", name: "Lunar New Year", window: around(lunarNewYear, 7, 4) },
    { id: "stPatrick", name: "St. Patrick's Day", window: fixed(3, 10, 3, 20, 3, 17) },
    { id: "aprilFools", name: "April Fools' Day", window: fixed(3, 30, 4, 2, 4, 1) },
    { id: "easter", name: "Easter", window: around(easterSunday, 7, 3) },
    { id: "sakura", name: "Sakura Festival", window: fixed(4, 29, 5, 10, 5, 4) },
    { id: "midsummer", name: "Midsummer", window: fixed(6, 18, 6, 25, 6, 21) },
    { id: "halloween", name: "Halloween", window: fixed(10, 20, 11, 5, 10, 31) },
    { id: "christmas", name: "Christmas", window: fixed(12, 1, 12, 26, 12, 25) },
    { id: "newYear", name: "New Year", window: (year) => ({ start: at(year - 1, 12, 27), end: at(year, 1, 10), main: at(year, 1, 1) }) },
];

export const holidayById = Object.fromEntries(HOLIDAYS.map((holiday) => [holiday.id, holiday]));

export const SEASONS = {
    winter: { id: "winter", name: "Winter" },
    spring: { id: "spring", name: trAs("Spring", "season") },
    summer: { id: "summer", name: "Summer" },
    autumn: { id: "autumn", name: "Autumn" },
};

export const seasonOf = (date) => {
    const month = date.getMonth() + 1;
    if (month === 12 || month <= 2) return "winter";
    if (month <= 5) return "spring";
    if (month <= 8) return "summer";
    return "autumn";
};

const windowsAround = (holiday, date) => {
    const year = date.getFullYear();
    return [year - 1, year, year + 1].map((y) => ({ ...holiday.window(y), year: y }));
};

export const activeHolidays = (date) => {
    const today = dayOf(date);
    const found = [];
    HOLIDAYS.forEach((holiday) => {
        windowsAround(holiday, today).forEach((range) => {
            if (today >= range.start && today <= range.end) found.push({ ...holiday, ...range });
        });
    });
    return found.sort((a, b) => Math.abs(between(today, a.main)) - Math.abs(between(today, b.main)) || between(a.start, a.end) - between(b.start, b.end));
};

export const festiveOf = (date = new Date()) => {
    const holiday = activeHolidays(date)[0] ?? null;
    const season = seasonOf(date);
    if (!holiday) return { holiday: null, season, theme: season };
    const today = dayOf(date);
    return {
        holiday: {
            id: holiday.id,
            name: holiday.name,
            year: holiday.year,
            key: `${holiday.id}-${holiday.year}`,
            start: holiday.start,
            end: holiday.end,
            main: holiday.main,
            isMain: between(today, holiday.main) === 0,
            daysToMain: between(today, holiday.main),
            daysLeft: between(today, holiday.end),
        },
        season,
        theme: holiday.id,
    };
};

export const missedMainDays = (from, to) => {
    const after = dayOf(from);
    const before = dayOf(to);
    const found = [];
    HOLIDAYS.forEach((holiday) => {
        windowsAround(holiday, before).forEach((range) => {
            if (range.main > after && range.main < before) found.push({ id: holiday.id, name: holiday.name, year: range.year, key: `${holiday.id}-${range.year}`, main: range.main });
        });
    });
    return found.sort((a, b) => b.main - a.main);
};

export const upcomingHolidays = (date = new Date(), count = 3) => {
    const today = dayOf(date);
    const next = [];
    HOLIDAYS.forEach((holiday) => {
        windowsAround(holiday, today).forEach((range) => {
            if (range.start > today) next.push({ id: holiday.id, name: holiday.name, start: range.start, end: range.end, main: range.main, year: range.year });
        });
    });
    return next.sort((a, b) => a.start - b.start).slice(0, count);
};
