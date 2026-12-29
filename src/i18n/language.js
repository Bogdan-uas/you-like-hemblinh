import { mendSlantedTe } from "./slantedTe.js";
import { JOKE, checkPrank, endPrank, findJoke, isJokeFound } from "./prank.js";
import { keepEnglishNumbers } from "./rules.js";
import { addTexts, startTranslating } from "./translate.js";

const STORAGE_KEY = "site_language";
const NOTE_KEY = "site_language_note";
const LEAVE_MS = 260;

const hasFake = import.meta.env.DEV || import.meta.env.VITE_FAKE_LANGUAGE === "1";

const LOADERS = import.meta.glob("./locales/*/site.js");
const PAGE_LOADERS = import.meta.glob("./locales/*/info.js");

const NAMES = [
    { id: "en", name: "English" },
    { id: "de", name: "Deutsch" },
    { id: "es", name: "Español", beta: true },
    { id: "fr", name: "Français", beta: true },
    { id: "pt", name: "Português", beta: true },
    { id: "pl", name: "Polski", beta: true },
    { id: "uk", name: "Українська" },
    { id: "ru", name: "Русский" },
    { id: "zh", name: "简体中文" },
    { id: "ja", name: "日本語" },
    { id: "ko", name: "한국어" },
];

const isReady = (id) => id === "en" || !!LOADERS[`./locales/${id}/site.js`];

const LANGUAGES = [...NAMES.filter(({ id }) => isReady(id)), ...(hasFake ? [{ id: "xx", name: "[Ƒäkë]" }] : [])];

const JOKE_LANGUAGE = { id: JOKE, name: "Gäämblïsh" };

const CYRILLIC = ["uk", "ru"];

const HTML_LANGUAGES = { zh: "zh-Hans", pt: "pt-BR", xx: "en", [JOKE]: "en" };

const read = (storage, key) => {
    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
};

const write = (storage, key, value) => {
    try {
        if (value == null) storage.removeItem(key);
        else storage.setItem(key, value);
    } catch {
        return;
    }
};

const known = (id) => id === JOKE || LANGUAGES.some((language) => language.id === id);

const startsByItself = (id) => LANGUAGES.some((language) => language.id === id && !language.beta);

const guess = () => {
    const wanted = navigator.languages?.length ? navigator.languages : [navigator.language ?? "en"];
    return wanted.map((tag) => tag.toLowerCase().split("-")[0]).find((id) => id !== "xx" && startsByItself(id)) ?? "en";
};

const choose = () => {
    const chosen = read(localStorage, STORAGE_KEY);
    if (known(chosen)) return chosen;
    const next = guess();
    if (next !== "en") {
        write(localStorage, STORAGE_KEY, next);
        write(sessionStorage, NOTE_KEY, "1");
    }
    return next;
};

const chosen = choose();
const prank = chosen === JOKE || chosen === "xx" ? null : checkPrank();
if (prank === "over") write(sessionStorage, NOTE_KEY, "fools");

export const isPrank = prank === "on";

export const isPrankWaiting = prank === "later";

export const homeLanguage = chosen === JOKE ? "en" : chosen;

export const language = isPrank ? JOKE : chosen;

export const allLanguages = () => (language === JOKE || isJokeFound() ? [...LANGUAGES, JOKE_LANGUAGE] : LANGUAGES);

export const HTML_LANGUAGE = HTML_LANGUAGES[language] ?? language;

const load = async (loaders, file) => {
    const module = await loaders[`./locales/${language}/${file}.js`]?.();
    if (module) addTexts(module.default);
};

export const prepareLanguage = async () => {
    document.documentElement.lang = HTML_LANGUAGE;
    if (language === "en") return;
    if (language === JOKE) {
        try {
            const [{ bentText, speakPlainly }, home] = await Promise.all([import("./gamblish.js"), LOADERS[`./locales/${homeLanguage}/site.js`]?.().catch(() => null)]);
            if (home) speakPlainly(home.default, homeLanguage);
            keepEnglishNumbers();
            startTranslating(language, { lookup: bentText, counting: home ? homeLanguage : "en" });
        } catch (error) {
            console.error("The language couldn't be loaded:", error);
        }
        return;
    }
    document.documentElement.style.setProperty("--capitalize", "none");
    if (hasFake && language === "xx") {
        const { fakeText, missing } = await import("./fake.js");
        startTranslating(language, { lookup: fakeText, missed: missing });
        return;
    }
    const letter = CYRILLIC.includes(language) ? mendSlantedTe() : null;
    if (CYRILLIC.includes(language)) import("./cyrillic.css").catch(() => null);
    try {
        await Promise.all([load(LOADERS, "site"), letter]);
        const { missing = null } = hasFake ? await import("./fake.js") : {};
        startTranslating(language, { missed: missing });
    } catch (error) {
        console.error("The language couldn't be loaded:", error);
        document.documentElement.lang = "en";
    }
};

let pageTexts = null;

export const hasPageTexts = !!PAGE_LOADERS[`./locales/${language}/info.js`];

export const hasOwnPage = hasPageTexts || language === "xx" || language === JOKE;

export const loadPageTexts = () => (pageTexts ??= load(PAGE_LOADERS, "info").catch(() => null));

const reload = () => {
    const root = document.getElementById("root");
    root?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LEAVE_MS, easing: "ease-out", fill: "forwards" });
    setTimeout(() => window.location.reload(), LEAVE_MS);
};

export const startPrank = reload;

export const changeLanguage = (id) => {
    if (!known(id) || (id === language && !isPrank)) return;
    if (isPrank) endPrank();
    if (id === JOKE) findJoke();
    write(localStorage, STORAGE_KEY, id);
    write(sessionStorage, NOTE_KEY, id === JOKE ? "joke" : isPrank ? "fools" : null);
    reload();
};

export const takeLanguageNote = () => {
    const note = read(sessionStorage, NOTE_KEY);
    if (note) write(sessionStorage, NOTE_KEY, null);
    return note;
};
