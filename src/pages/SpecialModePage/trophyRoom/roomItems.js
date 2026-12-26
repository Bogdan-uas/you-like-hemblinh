import { recordTitle } from "../logic/trophyCase.js";
import { officialHostOf } from "../logic/officialHosts.js";
import { TROPHY_WEIGHTS } from "../logic/teamData.js";
import { getAnniversaryTheme } from "../logic/winnersAndPickem.js";

const PLACE_TEXT = { 1: "Champion", 2: "Runner-up", 3: "Third place" };
const MINOR_PLACE_TEXT = { 1: "1st place", 2: "2nd place", 3: "3rd place" };

export const placeTextOf = (item) => (/^tier(15|2)/.test(item.key) ? MINOR_PLACE_TEXT : PLACE_TEXT)[item.place];

const LONG_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const MONTH_DATE = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

export const formatDate = (iso) => {
    const time = Date.parse(iso ?? "");
    return Number.isFinite(time) ? LONG_DATE.format(new Date(time)) : null;
};

export const periodOf = (items) => {
    const times = items.map((item) => item.time).filter(Boolean);
    if (!times.length) return "The early days";
    const [from, to] = [Math.min(...times), Math.max(...times)].map((time) => MONTH_DATE.format(new Date(time)));
    return from === to ? from : `${from} – ${to}`;
};

export const buildItems = (defs, placings, cases, ewcTrophies, kind) => {
    const items = [];
    defs.forEach((def) => {
        const records = cases?.[def.key] ?? [];
        const count = Math.max(Number(placings?.[def.key]) || 0, records.length);
        for (let i = 0; i < count; i++) {
            const record = records[i] ?? null;
            const ewc = def.key === "ewcWins" ? ewcTrophies?.find((trophy) => trophy.id === record?.id) ?? ewcTrophies?.[i] ?? null : null;
            items.push({
                id: `${def.key}-${i}`,
                key: def.key,
                index: i,
                kind,
                def,
                record,
                ewc,
                place: def.place ?? 1,
                weight: TROPHY_WEIGHTS[def.key] ?? 0,
                time: Date.parse(record?.finishedAt ?? "") || 0,
            });
        }
    });
    return items;
};

export const titleOf = (item) => (item.record ? recordTitle(item.record) : item.def.label);

export const matchesFocus = (item, focus) => {
    if (!focus) return false;
    if (focus.place != null) return item.kind === "medal" && item.place === focus.place && item.key !== "tier15Wins" && item.key !== "tier2Wins";
    if (focus.key !== item.key) return false;
    return focus.index == null || focus.index === item.index;
};

export const mostPreciousOf = (trophies) => {
    if (!trophies.length) return null;
    const original = trophies.find((item) => item.key === "wins" && officialHostOf(item.record?.number).creator && item.record);
    if (original) return original;
    const top = Math.max(...trophies.map((item) => item.weight));
    const best = trophies.filter((item) => item.weight === top);
    const anniversaries = best.filter((item) => getAnniversaryTheme(Number(item.record?.number) || 0));
    if (anniversaries.length) return [...anniversaries].sort((a, b) => Number(b.record.number) - Number(a.record.number))[0];
    return [...best].sort((a, b) => (a.time || Infinity) - (b.time || Infinity) || a.index - b.index)[0];
};

export const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
