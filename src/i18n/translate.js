import { cloneElement, isValidElement } from "react";
import { fitRef } from "./autoFit.js";
import { hasWords, planOf, templateKey, tidy } from "./keyOf.js";
import { byRule, hasLocalNumbers, localColon, localNumbers, localTime } from "./rules.js";

const CACHE_SIZE = 6000;
const SEPARATORS = /( · | • | \| | — | – | - | \/ |: |, |\n)/;
const EVERY_SEPARATOR = new RegExp(SEPARATORS, "g");

const twoAges = (size) => {
    let young = new Map();
    let old = new Map();
    return {
        get(key) {
            if (young.has(key)) return young.get(key);
            const value = old.get(key);
            if (value !== undefined) young.set(key, value);
            return value;
        },
        set(key, value) {
            if (young.size >= size) {
                old = young;
                young = new Map();
            }
            young.set(key, value);
        },
        clear() {
            young = new Map();
            old = new Map();
        },
    };
};

const texts = new Map();
const upperTexts = new Map();
const teamNames = new Map();
const plans = new WeakMap();
const templateKeys = new WeakMap();
const finished = new WeakSet();
const originals = new WeakMap();
const results = twoAges(CACHE_SIZE);
const written = twoAges(CACHE_SIZE);
let patterns = null;
let find = (key) => texts.get(key);
let plural = null;
let forms = ["other"];
let onMiss = null;
let spoken = "en";

export let active = false;

const PLURAL_ORDER = ["zero", "one", "two", "few", "many", "other"];

export const startTranslating = (language, { lookup = null, missed = null, counting = language } = {}) => {
    active = true;
    spoken = lookup ? "en" : language;
    plural = new Intl.PluralRules(lookup && counting === language ? "en" : counting);
    forms = PLURAL_ORDER.filter((name) => plural.resolvedOptions().pluralCategories.includes(name));
    if (lookup) find = lookup;
    onMiss = missed;
};

const TEAM_USE = "@of";

export const addTexts = (entries) => {
    for (const [key, value] of Object.entries(entries)) {
        texts.set(key, value);
        upperTexts.set(key.toUpperCase(), value);
        if (!key.endsWith(TEAM_USE)) continue;
        const name = key.slice(0, -TEAM_USE.length);
        for (const form of [name, entries[name]]) {
            teamNames.set(form, value);
            teamNames.set(form.toUpperCase(), value.toUpperCase());
        }
    }
    patterns = null;
    results.clear();
};

const numberIn = (value) => {
    if (typeof value === "number") return value;
    if (typeof value?.props?.end === "number") return value.props.end;
    if (value?.props?.children != null) return numberIn(value.props.children);
    const number = typeof value === "string" ? Number(value.replace(/[,\s]/g, "")) : NaN;
    return Number.isFinite(number) && value.trim() ? number : NaN;
};

const pluralOf = (value, options) => {
    const number = numberIn(value);
    if (options.length === 3 && !Number.isNaN(number) && !Number.isInteger(number)) return options[1];
    const form = Number.isNaN(number) ? "other" : plural.select(number);
    const at = forms.indexOf(form);
    return options[Math.min(at < 0 ? options.length - 1 : at, options.length - 1)];
};

const SLOT = /\{(\d+)([!^*]?)((?:\|[^}]*)?)\}|<(\d+)([!^*]?)(?:\|([^<>]*))?>/g;

const ofTeam = (value) => {
    if (isValidElement(value)) {
        const name = teamNames.get(value.props.children);
        return name ? cloneElement(value, undefined, name) : value;
    }
    return teamNames.get(value) ?? value;
};

const slotOf = (at, kind, options, values, raw) => {
    if (options) return pluralOf(values[at], options.slice(1).split("|"));
    if (kind === "!") return raw[at];
    if (kind === "*") return ofTeam(values[at]);
    return (kind === "^" ? countedWord(raw[at], raw[at - 1], true) : null) ?? values[at];
};

const withText = (value, text) => (isValidElement(value) ? cloneElement(value, undefined, text) : text);

const piecesOf = (pattern, values, raw = values) => {
    const pieces = [];
    let last = 0;
    for (const match of pattern.matchAll(SLOT)) {
        if (match.index > last) pieces.push(pattern.slice(last, match.index));
        const [, at, kind, options, elementAt, elementKind, elementText] = match;
        pieces.push(elementText ? withText(values[Number(elementAt)], elementText) : slotOf(Number(at ?? elementAt), kind ?? elementKind, options, values, raw));
        last = match.index + match[0].length;
    }
    if (last < pattern.length) pieces.push(pattern.slice(last));
    return pieces;
};

const textOf = (value) => (typeof value === "string" ? tr(value) : value);

const countedWord = (word, count, isObject = false) => {
    if (typeof word !== "string") return null;
    const name = `#${tidy(word)}`;
    const isLoud = name === name.toUpperCase();
    const own = texts.get(name);
    const options = (own ?? texts.get(name.toLowerCase()) ?? (isLoud ? upperTexts.get(name) : null))?.split("|");
    if (!options) return null;
    const [, few, many, object] = options;
    const plain = pluralOf(count, isObject && object ? [object, few, many] : options.slice(0, 3));
    const text = own || name[1] === name[1].toLowerCase() ? plain : plain[0].toUpperCase() + plain.slice(1);
    return word.match(/^\s*/)[0] + (isLoud ? text.toUpperCase() : text) + word.match(/\s*$/)[0];
};

const COUNTED = /^([+-]?\d[\d.,]*) (\p{L}.*)$/su;

const countedText = (text) => {
    const match = COUNTED.exec(text);
    const word = match && countedWord(match[2], match[1]);
    return word ? `${localNumbers(match[1])} ${word}` : null;
};

const countedPieces = (key, values) => {
    if (values.length !== 1 || !key.startsWith("{0} ") || Number.isNaN(numberIn(values[0]))) return null;
    const word = countedWord(key.slice(4), values[0]);
    return word ? [typeof values[0] === "string" ? localNumbers(values[0]) : values[0], ` ${word}`] : null;
};

const standTogether = (key, i) => key == null || new RegExp(`[{<]${i - 1}[}>] ?(\\p{L}+ )?[{<]${i}[}>]`, "u").test(key);

const localValues = (values, toText, key = null) => {
    let count = null;
    return values.map((value, i) => {
        if (typeof value === "string" && !value.trim()) return value;
        const word = count != null && typeof value === "string" && hasWords(value) && standTogether(key, i) ? countedWord(value, count) : null;
        count = Number.isNaN(numberIn(value)) ? null : value;
        return word ?? toText(value);
    });
};

const SURE_LENGTH = 9;
const PAIR_LENGTH = 80;
const TEAM = "Team";
const TEAM_NAMED = "Team {0}";
const NAMES = /^[\p{Lu}\d#][^\s,]*(,? [\p{Lu}\d#][^\s,]*)*$/u;

const isUnsure = (values) => {
    const worded = values.filter(hasWords);
    return worded.length > 1 || worded.some((value) => SEPARATORS.test(value) || /^\p{Ll}/u.test(value.trim()) && tr(value) === value);
};

const fromPatterns = (text) => {
    if (!patterns) {
        patterns = [];
        for (const [key, value] of texts) {
            if (!/\{\d/.test(key) || key.includes("<")) continue;
            const literal = key.replace(/\{\d+\}/g, "").trim();
            if (literal.length < 4) continue;
            const pieces = key.split(/\{\d+\}/);
            const longest = pieces.reduce((best, part) => (part.length > best.length ? part : best), "");
            const source = pieces.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.*?)");
            patterns.push({ key, longest, source, test: null, value, weight: literal.length });
        }
        patterns.sort((a, b) => b.weight - a.weight);
    }
    for (const pattern of patterns) {
        if (!text.includes(pattern.longest)) continue;
        pattern.test ??= new RegExp(`^${pattern.source}$`, "s");
        const match = pattern.test.exec(text);
        if (!match || (pattern.weight < SURE_LENGTH && isUnsure(match.slice(1))) || (pattern.key.startsWith(TEAM_NAMED) && !teamNames.has(match[1]))) continue;
        return piecesOf(pattern.value, localValues(match.slice(1), textOf, pattern.key), match.slice(1)).join("");
    }
    return null;
};

const NUMBERED = /^(\p{L}[\p{L}' -]*?) ([+×x#-]?\d[\d.,]*[%x]?)$/u;

const MARKED = /^(.*\p{L}.*) (#\d+)$/su;

const markedText = (text) => {
    const match = MARKED.exec(text);
    const word = match && searchPart(match[1], match[1]);
    return word ? `${word} ${match[2]}` : null;
};

const numberedText = (text) => {
    const match = NUMBERED.exec(text);
    const word = match && search(match[1], match[1]);
    return word ? `${word} ${localNumbers(match[2])}` : null;
};

const searchPart = (key, text) => countedText(key) ?? search(key, text) ?? byRule(key, spoken) ?? markedText(key) ?? numberedText(key) ?? fromPatterns(key);

const fromLines = (text) => {
    const lines = /\S\n+\S/.test(text) ? /(\n+)/ : text.includes(" · ") ? /( · )/ : null;
    return lines ? text.split(lines).map(tr).join("") : null;
};

const fromPair = (text) => {
    const pair = text.length <= PAIR_LENGTH && text.match(/^(.+) and (.+)$/);
    if (!pair || !texts.has("and")) return null;
    const [first, last] = [pair[1], pair[2]].map((part) => searchPart(tidy(part), part) ?? fromParts(part) ?? (NAMES.test(part) ? part : null));
    return first == null || last == null ? null : `${first} ${texts.get("and")} ${last}`;
};

const fromParts = (text) => {
    if (!SEPARATORS.test(text)) return null;
    let known = false;
    const parts = text.split(EVERY_SEPARATOR).map((part, i) => {
        if (i % 2 || !hasWords(part)) return localColon(part, spoken);
        const next = searchPart(tidy(part), part);
        if (next == null) return part;
        known = true;
        return next;
    });
    return known ? parts.join("") : null;
};

const search = (key, text) => {
    const template = written.get(text);
    const direct = find(key, template);
    if (direct != null) return direct;
    if (template) {
        const pattern = find(template.key);
        if (pattern != null) return piecesOf(pattern, localValues(template.values, textOf, template.key), template.values).join("");
    }
    if (/^\p{Ll}/u.test(key)) {
        const capital = texts.get(key[0].toUpperCase() + key.slice(1));
        if (capital != null) return capital[0].toLowerCase() + capital.slice(1);
    }
    if (key === key.toUpperCase()) {
        const upper = upperTexts.get(key);
        if (upper != null) return upper.toUpperCase();
    }
    return null;
};

export const tr = (text) => {
    if (!active || typeof text !== "string") return text;
    if (!hasWords(text)) return localColon(localTime(localNumbers(text), spoken), spoken);
    const known = results.get(text);
    if (known !== undefined) return known;
    const key = tidy(text);
    let next = countedText(key) ?? search(key, text) ?? byRule(key, spoken) ?? markedText(key) ?? (text.includes("\n") ? null : fromPatterns(key)) ?? numberedText(key) ?? fromLines(text) ?? fromPair(key) ?? fromParts(text);
    if (next == null) {
        onMiss?.(written.get(text)?.key ?? key);
        next = localNumbers(text);
    } else if (next !== text) {
        next = text.match(/^\s*/)[0] + next.trim() + text.match(/\s*$/)[0];
        if (!texts.has(next)) results.set(next, next);
    }
    results.set(text, next);
    return next;
};

export const trNumbers = (text) => (active ? localNumbers(text) : text);

const sources = new Map();

export const keep = (text) => {
    if (active) results.set(text, text);
    return text;
};

export const trAs = (text, use) => {
    if (!active) return text;
    const next = keep(find(`${text}@${use}`) ?? tr(text));
    if (next !== text) sources.set(next, text);
    return next;
};

export const trCounted = (word, count) => {
    const text = active ? countedWord(word, count) : null;
    return text ? keep(text) : word;
};

export const trTeam = (name) => (active ? keep(teamNames.get(name) ?? tr(name)) : name);

export const trShort = (text) => trAs(text, "short");

export const __text = (strings, ...values) => {
    const text = strings.reduce((sum, part, i) => sum + (i ? values[i - 1] : "") + part, "");
    if (active) {
        let key = templateKeys.get(strings);
        if (key === undefined) {
            key = templateKey(strings);
            templateKeys.set(strings, key);
        }
        written.set(text, { key, values });
    }
    return text;
};

const isPlain = (value) => value == null || typeof value !== "object";

const shown = (value) => (value == null || typeof value === "boolean" ? "" : String(value));

const words = (children) => children.filter((child) => typeof child === "string").join("");

const sizesOf = (children, next) => {
    const isMixed = !children.every(isPlain);
    const join = isMixed ? words : (list) => list.map(shown).join("");
    return { english: join(children), translated: join(next), isMixed };
};

const childOf = (value) => {
    if (typeof value === "string") return tr(value);
    return Array.isArray(value) && !finished.has(value) && value.some((item) => typeof item === "string") ? localValues(value, childOf) : value;
};

export const __parts = (children, kinds) => {
    if (!active) return children;
    let plan = plans.get(kinds);
    if (!plan) {
        plan = planOf(kinds[0], (i) => children[i]);
        plans.set(kinds, plan);
    }
    if (plan.key === TEAM && plan.to < children.length) {
        const named = children.map((child, i) => (i < plan.to ? childOf(child) : ofTeam(child)));
        finished.add(named);
        originals.set(named, sizesOf(children, named));
        return named;
    }
    const raw = plan.slots.map((i) => children[i]);
    const values = localValues(raw, childOf, plan.key);
    const pattern = find(plan.key);
    const counted = countedPieces(plan.key, raw);
    let next;
    if (counted) {
        next = [...children.slice(0, plan.from), plan.lead, ...counted, plan.tail, ...children.slice(plan.to)];
    } else if (pattern == null) {
        onMiss?.(plan.key);
        const own = localValues(children, childOf);
        next = children.map((child, i) => (kinds[0][i] === "s" ? child : own[i]));
    } else {
        next = [...children.slice(0, plan.from), plan.lead, ...piecesOf(pattern, values, raw), plan.tail, ...children.slice(plan.to)];
    }
    finished.add(next);
    originals.set(next, sizesOf(children, next));
    return next;
};

const TEXT_PROPS = ["title", "alt", "placeholder", "aria-label", "aria-description", "aria-valuetext", "data-text", "data-caption"];

const withFit = (set, english, text, ref, isMixed = false) => {
    const next = fitRef(english, text, ref, isMixed);
    if (next !== ref) set("ref", next);
};

export const translateProps = (props, fits = true) => {
    if (!props || props.translate === "no") return props;
    let next = props;
    const set = (name, value) => {
        if (next === props) next = { ...props };
        next[name] = value;
    };
    const { children } = props;
    if (typeof children === "string") {
        const text = tr(children);
        if (text !== children) {
            set("children", text);
            if (fits) withFit(set, children, text, props.ref);
        } else if (fits && sources.has(children)) {
            withFit(set, sources.get(children), children, props.ref);
        }
    } else if (Array.isArray(children) && !finished.has(children) && children.some((child) => typeof child === "string" && (hasWords(child) || hasLocalNumbers(child)))) {
        const list = localValues(children, childOf);
        finished.add(list);
        set("children", list);
        const sizes = sizesOf(children, list);
        if (fits) withFit(set, sizes.english, sizes.translated, props.ref, sizes.isMixed);
    } else if (fits && Array.isArray(children) && originals.has(children)) {
        const sizes = originals.get(children);
        withFit(set, sizes.english, sizes.translated, props.ref, sizes.isMixed);
    }
    for (const name of TEXT_PROPS) {
        const value = props[name];
        if (typeof value !== "string") continue;
        const text = tr(value);
        if (text !== value) set(name, text);
    }
    return next;
};
