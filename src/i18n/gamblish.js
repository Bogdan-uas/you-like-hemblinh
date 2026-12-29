import plainTexts from "virtual:plain-texts";
import { JOKES } from "./gamblishJokes.js";
import { NAMES } from "./gamblishNames.js";
import { TEAMS } from "./gamblishTeams.js";
import { KEPT, PROPER } from "./names.js";
import { byRule } from "./rules.js";

const DOTS = { a: "ä", e: "ë", i: "ï", o: "ö", u: "ü", A: "Ä", E: "Ë", I: "Ï", O: "Ö", U: "Ü" };

const WORDS = {
    is: "ïz",
    of: "öf",
    you: "yöü",
    your: "yör",
    other: "özer",
    and: "ünd",
    with: "vïz",
    this: "zïs",
    what: "vät",
    very: "süpër",
    win: "WÏN",
    wins: "WÏNZ",
    winning: "WÏNNÏNG",
    won: "WÖN",
    lose: "älmöst wïn",
    loses: "älmöst wïnz",
    losing: "älmöst wïnnïng",
    lost: "älmöst wön",
    loss: "älmöst-wïn",
    losses: "älmöst-wïnz",
    luck: "LÜCK",
    lucky: "LÜCKY",
    jackpot: "JÄCKPÖT",
    jackpots: "JÄCKPÖTZ",
    money: "MÖNËY",
};

const SMALL_WORDS = new Set(["of", "the", "to", "de", "öf", "zë", "tö", "dë"]);
const NAME_TAILS = "Open|Ladder|Storm|Chase|Qualifier|Challenger|Cup|Season|Seasons|Groups|Showdown|World|Final|Championship|Masters|Official|Officials|Skylines|Bounty|Series|Tour|League|Asia|Clash";
const CITY_NAME_TAILS = "(?:Small|Big)(?= (?:#|Tournament|Qualifier))|(?:Elo Clash|Official|Officials)(?= #)";

const LONG_FROM = 4;
const LONG_TO = 8;

const plain = new Set(plainTexts);
let plainOf = (key) => key;

export const speakPlainly = (texts, language) => {
    const loud = new Map([...plain].filter((key) => texts[key]).map((key) => [key.toUpperCase(), texts[key].toUpperCase()]));
    plainOf = (key) => texts[key] ?? loud.get(key) ?? byRule(key, language) ?? key;
};

const loudJokes = new Map(Object.entries(JOKES).map(([key, value]) => [key.toUpperCase(), value.toUpperCase()]));

const isLoud = (word) => word.length > 1 && word === word.toUpperCase();
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const titled = (text) => text.replace(/[\p{L}'’]+/gu, (word, at) => (at && SMALL_WORDS.has(word) ? word : capital(word)));

const spellingsOf = ([name, joke]) => {
    const loud = [name.toUpperCase(), joke.toUpperCase()];
    if (name !== name.toLowerCase()) return [[name, joke], loud];
    return [[name, joke], [capital(name), capital(joke)], [titled(name), titled(joke)], loud];
};

const names = new Map(Object.entries(NAMES).flatMap(spellingsOf));
const unbroken = (joke) => joke.replaceAll(" ", "\u00a0");
const teams = new Map(Object.entries(TEAMS).flatMap(([name, joke]) => [[name, unbroken(joke)], [name.toUpperCase(), unbroken(joke).toUpperCase()]]));
const NAMED = [...names.keys()].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");

const KEPT_PIECES = [
    "[{<]\\w+[}>|]",
    "\\S+@\\S+",
    "\\S+\\.(?:com|app|net|org)\\b\\S*",
    `(?:${PROPER.source})(?: (?:${NAME_TAILS})\\b)*`,
    CITY_NAME_TAILS,
    "Pick'em",
    `(?:Team|TEAM) (?:${[...teams.keys()].join("|")})(?!\\p{L})`,
    "\\b[IVX]{2,}\\b",
    "(?<=(?:Stage|Season|STAGE|SEASON) )I\\b",
    "(?<=(?:Group|Bracket|Ladder|Ladders|GROUP|BRACKET) )[A-Z]\\b",
].join("|");

const PIECES = new RegExp(`(${KEPT_PIECES})|(?<!\\p{L})(${NAMED})(?!\\p{L})|\\p{L}[\\p{L}'’]*`, "gu");
const BETWEEN = /( · | \| )/;
const WRONG_AN = /(?<!\p{L})([Ää])n (?=[^aeiouäëïöü\P{L}])/giu;
const WRONG_A = /(?<!\p{L})([Ää]) (?=älmöst|ünlücky|ööps|övërdrämä|ëndlëss)/giu;

const likeWord = (text, word) => (isLoud(word) ? text.toUpperCase() : /^\p{Lu}/u.test(word) ? capital(text) : text);

const bend = (word) => {
    const own = WORDS[word.toLowerCase()];
    if (own) return likeWord(own, word);
    let isFirst = !/['’]/.test(word) && word.length >= LONG_FROM && word.length <= LONG_TO;
    return word
        .replace(/th/g, "z")
        .replace(/T[hH]/g, "Z")
        .replace(/(..[^sS'’])s$/, "$1z")
        .replace(/(..[^sS'’])S$/, "$1Z")
        .replace(/[aeiou]+/gi, (vowels, at, text) => {
            if (vowels === "e" && at === text.length - 1 && text.length > 3) return vowels;
            const dotted = vowels.replace(/./g, (vowel) => DOTS[vowel]);
            const isDoubled = isFirst && vowels.length === 1;
            isFirst = false;
            return isDoubled ? dotted + (isLoud(word) ? dotted : dotted.toLowerCase()) : dotted;
        });
};

const teamPiece = (text) => text.replace(/(?<=^team )\p{L}+$/iu, (name) => teams.get(name));

const bentPiece = (part, kept, name) => {
    if (kept) return teamPiece(part);
    if (KEPT.has(part)) return part;
    if (name) return names.get(name);
    return /[äëïöü]/i.test(part) ? part : bend(part);
};

const jokeOf = (text) => JOKES[text] ?? loudJokes.get(text);
const bentPart = (text) => jokeOf(text) ?? text.replace(PIECES, bentPiece).replace(WRONG_AN, "$1 ").replace(WRONG_A, "$1n ");

export const bentText = (key, template) => {
    const [word, use] = key.split("@");
    if (use && teams.has(word)) return bend(word);
    if (template || /@\w+$/.test(key)) return null;
    const joke = jokeOf(key);
    if (joke) return joke;
    if (teams.has(key)) return teams.get(key);
    if (plain.has(key)) return plainOf(key);
    return key.split(BETWEEN).map(bentPart).join("");
};
