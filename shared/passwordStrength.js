import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import { adjacencyGraphs, dictionary } from "@zxcvbn-ts/language-common";
import { MAX_LENGTH, MIN_LENGTH } from "./passwordLength.js";

export { MAX_LENGTH, MIN_LENGTH };

const SITE_WORDS = `gambling youlikegambling youlike gambler gamble hemblinh youlikehemblinh jackpot casino roulette wendel biscuit pickem stormdraft nightfall northlight lotus premier fivefold elite
compass fortune island faceoff esports tournament series champion champions trophy special showman pantheon season level`;

const COMMON_WORDS = `red blue green yellow black white orange purple pink brown grey gray gold silver cyan lime teal violet indigo magenta maroon navy olive jade ruby emerald
hallo passwort schatz sommer winter fruehling frühling herbst sonne mond sterne liebe ichliebedich geheim deutschland berlin hamburg muenchen münchen fussball fußball hund katze maus pferd auto haus familie freunde
schalke bayern dortmund michael thomas andreas stefan daniel alexander sebastian julia anna laura lisa sarah rot blau gruen grün gelb schwarz weiss weiß mein meine und der die das ist nicht
bonjour motdepasse soleil chouchou doudou amour jetaime france paris marseille chocolat nicolas thomas camille chien chat maison rouge bleu vert jaune noir blanc
пароль привет привіт любовь любов кохання солнце сонце мама тато папа киев київ україна украина россия москва львів одеса одесса наташа марина алексей олексій александр олександр андрей андрій дмитрий дмитро
сергей сергій владимир володимир максим иван іван анна мария марія катя настя оля кошка кіт собака красный червоний синий синій зеленый зелений жёлтый желтый жовтий черный чорний белый білий
parol privet privit lyubov solnce sonce mama papa kiev kyiv ukraine ukraina slavaukraini natasha marina andrey andriy dmitry sergey vladimir maksim gfhjkm ghbdtn ghbdsn rbtd erhfbyf
hola contrasena contraseña amor senha brasil haslo polska kocham`;

const listOf = (text) => [...new Set(text.toLowerCase().split(/\s+/))];

const judge = new ZxcvbnFactory({ graphs: adjacencyGraphs, dictionary: { ...dictionary, site: listOf(SITE_WORDS), words: listOf(COMMON_WORDS) } });

export const NEEDED_LEVEL = 2;

const LEVELS = [6, 9, 11, 14];
const GUESSES_PER_SECOND = 1e4;

const partsOf = (username) => [username, ...username.split(/[._-]|\d+/)].filter((part) => part.length > 2);

const reasonOf = ({ pattern, dictionaryName, l33t, reversed, token }, password) => {
    if (dictionaryName === "userInputs") return "username";
    if (dictionaryName === "site") return "site";
    if (pattern === "dictionary" && (l33t || reversed)) return "swapped";
    if (dictionaryName?.startsWith("passwords")) return token.length >= password.length - 5 ? "common" : "word";
    if (pattern === "dictionary") return "word";
    if (pattern === "spatial") return "keyboard";
    return { repeat: "repeated", sequence: "sequence", date: "date", regex: "date", separator: null, bruteforce: null }[pattern] ?? null;
};

const mainReason = (sequence, password) => {
    const found = sequence.map((part) => ({ size: part.token.length, reason: reasonOf(part, password) })).filter(({ reason }) => reason);
    return found.sort((a, b) => b.size - a.size)[0]?.reason ?? null;
};

export const ratePassword = (value, username = "") => {
    const password = value.normalize("NFKC");
    const length = [...password].length;
    if (!length) return { level: 0, reason: null, seconds: 0, share: 0, length, isEnough: false };
    const { guessesLog10, sequence } = judge.check([...password].slice(0, MAX_LENGTH).join(""), partsOf(username));
    const level = LEVELS.filter((least) => guessesLog10 >= least).length;
    const isShort = length < MIN_LENGTH;
    const shown = isShort ? Math.min(level, NEEDED_LEVEL - 1) : level;
    return {
        level: shown,
        reason: isShort ? "short" : level < NEEDED_LEVEL + 1 ? mainReason(sequence, password) : null,
        seconds: 10 ** guessesLog10 / GUESSES_PER_SECOND,
        share: Math.min(1, Math.max(0.04, guessesLog10 / 16)),
        length,
        isEnough: !isShort && length <= MAX_LENGTH && level >= NEEDED_LEVEL,
    };
};
