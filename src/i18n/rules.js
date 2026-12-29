const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday";
const MONTH = "(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)";
const DATE = new RegExp(`^(?:(${WEEKDAYS}),? )?(?:(\\d{1,2}) )?${MONTH}(?: (\\d{1,2})(?!\\d))?(?:,? (\\d{4}))?(?:(?:,| at) (\\d{2}:\\d{2}))?$`);

const GROUPED = /(\d),(?=\d{3}(?!\d))/g;
const ORDINAL = /(\d+)(?:st|nd|rd|th)\b/g;
const ONLY_ORDINALS = /^[^\p{L}]*\d+(?:st|nd|rd|th)(?:[^\p{L}]+\d+(?:st|nd|rd|th))*[^\p{L}]*$/u;
const RANGE = /(\d+)(?:st|nd|rd|th)(\s?[–-]\s?)(?=\d+(?:st|nd|rd|th)\b)/g;

const PLACE = /^(.*\d(?:st|nd|rd|th)) place$/;

const ukrainian = (n) => {
    const last = n % 10;
    if (n % 100 > 10 && n % 100 < 20) return `${n}-те`;
    if (n === 40) return "40-ве";
    return `${n}-${last === 1 ? "ше" : last === 2 ? "ге" : last === 3 ? "тє" : last === 7 || last === 8 ? "ме" : "те"}`;
};

const ORDINALS = {
    de: { one: (n) => `${n}.`, sharesRange: false },
    es: { one: (n) => `${n}.º`, onPlace: (n) => (n === 1 || n === 3 ? `${n}.er` : `${n}.º`), sharesRange: false, place: "puesto" },
    fr: { one: (n) => (n === 1 ? "1re" : `${n}e`), sharesRange: false },
    pt: { one: (n) => `${n}º`, sharesRange: false, place: "lugar" },
    pl: { one: (n) => `${n}.`, sharesRange: false, place: "miejsce" },
    uk: { one: ukrainian, sharesRange: true, place: "місце", hasSign: true },
    ru: { one: (n) => `${n}-е`, sharesRange: true, place: "место", hasSign: true },
};

let hasEnglishNumbers = false;

export const keepEnglishNumbers = () => {
    hasEnglishNumbers = true;
};

export const localNumbers = (text) => (!hasEnglishNumbers && text.includes(",") ? text.replace(GROUPED, "$1\u00a0") : text);

export const hasLocalNumbers = (text) => !hasEnglishNumbers && text.includes(",") && text.search(GROUPED) >= 0;

const TIME = /^(?:\d+[dhms](?: |$))+$/;
const TIME_UNITS = {
    uk: { d: "д", h: "г", m: "хв", s: "с" },
    ru: { d: "д", h: "ч", m: "м", s: "с" },
    es: { d: "d", h: "h", m: "min", s: "s" },
    fr: { d: "j", h: "h", m: "min", s: "s" },
    pt: { d: "d", h: "h", m: "min", s: "s" },
    pl: { d: "d", h: "h", m: "min", s: "s" },
};

export const localTime = (text, language) => {
    const units = TIME_UNITS[language];
    return units && TIME.test(text) ? text.replace(/[dhms]/g, (unit) => units[unit]) : text;
};

export const localColon = (text, language) => (language === "fr" && text.startsWith(": ") ? `\u00a0${text}` : text);

const localOrdinals = (text, language) => {
    const rule = ORDINALS[language];
    const [, places] = (rule?.place && PLACE.exec(text)) || [];
    if (!rule || !ONLY_ORDINALS.test(places ?? text)) return null;
    const shown = places ?? text;
    const from = rule.sharesRange ? shown.replace(RANGE, "$1$2") : shown;
    if (places) return `${from.replace(ORDINAL, (_, n) => (rule.onPlace ?? rule.one)(Number(n)))} ${rule.place}`;
    return rule.hasSign ? from.replace(ORDINAL, "$1").replace(/\d+(?:\s?[–-]\s?\d+)?/g, "№$&") : from.replace(ORDINAL, (_, n) => rule.one(Number(n)));
};

const formats = new Map();

const formatOf = (language, options) => {
    const key = JSON.stringify(options);
    if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(language, options));
    return formats.get(key);
};

const localDate = (text, language) => {
    const match = DATE.exec(text);
    if (!match) return null;
    const [, weekday, before, month, after, year, time] = match;
    const day = before ?? after;
    if (!day && !year) return null;
    const at = MONTHS.findIndex((name) => name.startsWith(month.slice(0, 3)));
    const isLong = MONTHS[at] === month && (month !== "May" || !!weekday);
    const date = new Date(Number(year ?? 2024), at, Number(day ?? 1), 12);
    const options = { month: isLong ? "long" : "short" };
    if (weekday) options.weekday = "long";
    if (day) options.day = "numeric";
    if (year) options.year = "numeric";
    const plain = formatOf(language, options).format(date).replace(/\s[рг]\.$/, "");
    const shown = language === "fr" ? plain.replace(/(^|\s)1 (?=\p{L})/u, "$11er ") : plain;
    return time ? `${shown}, ${time}` : shown;
};

export const byRule = (text, language) => localOrdinals(text, language) ?? localDate(text, language);
