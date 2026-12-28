import { tr } from "./translate.js";
import { KEPT, isName } from "./names.js";

const GROWTH = 0.4;
const SHORT_GROWTH = 0.6;
const VOWELS = { a: "ä", e: "ë", i: "ï", o: "ö", u: "ü", A: "Ä", E: "Ë", I: "Ï", O: "Ö", U: "Ü" };

const seen = new Set();
const missed = new Set();

export const missing = (key) => missed.add(key);

const grow = (word) => {
    const loud = word.length > 1 && word === word.toUpperCase();
    let extra = Math.round(word.length * (word.length < 6 ? SHORT_GROWTH : GROWTH));
    let text = "";
    for (const letter of word) {
        const next = VOWELS[letter] ?? letter;
        text += next;
        if (extra > 0 && VOWELS[letter]) {
            const more = Math.min(extra, 2);
            text += (loud ? next : next.toLowerCase()).repeat(more);
            extra -= more;
        }
    }
    return text + (extra > 0 && word.length > 2 ? (loud ? "N" : "n").repeat(extra) : "");
};

export const fakeText = (key, template) => {
    if (template) return null;
    seen.add(key);
    if (isName(key)) return key;
    return key.replace(/[{<]\d+[}>]|&?\p{L}[\p{L}']*/gu, (part) => (/^[{<]/.test(part) || KEPT.has(part) || /[äëïöü]{2}/i.test(part) ? part : grow(part)));
};

window.__texts = { seen, missed };
window.__tr = tr;
