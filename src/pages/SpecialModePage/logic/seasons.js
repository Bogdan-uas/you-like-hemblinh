import { useSyncExternalStore } from "react";
import { SEASON_LS_KEY, TEAM_RATINGS_LS_KEY } from "./storageKeys.js";
import {
    PEM_SMALL_TYPE_ID,
    PEM_BIG_TYPE_ID,
    GPL_TYPE_ID,
    PBS_TYPE_ID,
    PGX_GM_TYPE_ID,
    ESS_TYPE_ID,
    SWC_TYPE_ID,
    EWC_TYPE_ID,
    ACTIVE_TOURNAMENT_TYPE,
    PREMIER_GROUPS_TYPE_ID,
    PREMIER_SHOWDOWN_TYPE_ID,
    PREMIER_FINAL_TYPE_ID,
    PREMIER_WORLD_TYPE_ID,
    PREMIER_CIRCUIT_READY,
    FIVEFOLD_MASTERS_TYPE_ID,
    NIGHTFALL_MASTERS_TYPE_ID,
    LOTUS_TYPE_ID,
    STORMDRAFT_CLASH_TYPE_ID,
    NORTHLIGHT_TYPE_ID,
    FACEOFF_ELO_TYPE_ID,
    COMPASS_TYPE_ID,
    FORTUNE_TYPE_ID,
    CLUTCH_ISLAND_TYPE_ID,
    ROTATION_TIER1_READY,
} from "./tournamentTypes.jsx";
import { HOST_CITIES } from "./hostCities.js";
import { PGX_CITIES } from "./pgx.jsx";
import { hallRecordTime, readSeasonHistory, saveSeasonEntries, clearSeasonHistoryStore } from "./hallOfFameDb.js";
import { makeSeed } from "./seededRandom.js";
import { pickResting, setFatigueRecords } from "./fatigue.js";
import { PARALLEL_GROUPS, PARALLEL_CHANCE, parallelGroupOf } from "./parallel.js";
import { standingsFromRecords } from "./seasonStandings.js";
import toast from "./renderSafeToast.js";
import { OFFICIAL_SEASON_TYPE, familyOfRecord, isFinalRecord, groupRuns, deriveSeasons } from "./seasonRecords.js";

export { OFFICIAL_SEASON_TYPE, familyOfRecord, isFinalRecord, groupRuns, deriveSeasons };

export const ROTATION_BIG = [PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID];
export const ROTATION_SMALL = [PEM_SMALL_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID];
export const ROTATION_HIGH_OPEN = [PGX_GM_TYPE_ID, LOTUS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID];
export const ROTATION_LOW = [PBS_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID];
const ROTATION_ORIGINALS = [PBS_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, PGX_GM_TYPE_ID];
const LOW_SLOTS = 3;

const queuedListeners = new Set();

const notifyLater = (group) => {
    if (queuedListeners.has(group)) return;
    queuedListeners.add(group);
    queueMicrotask(() => {
        queuedListeners.delete(group);
        group.forEach((listener) => listener());
    });
};

let rotationReady = new Set([...ROTATION_ORIGINALS, ...ROTATION_TIER1_READY]);

export const setRotationReady = (types) => {
    rotationReady = new Set([...ROTATION_ORIGINALS, ...(types ?? [])]);
};

const readyOf = (pool) => pool.filter((type) => rotationReady.has(type));

export const SEASON_LOW_TIER1 = ROTATION_LOW;
export const SEASON_HIGH_TIER1 = [...ROTATION_BIG, ...ROTATION_SMALL, ...ROTATION_HIGH_OPEN];

const pickOne = (pool, previous, rng) => {
    const ready = readyOf(pool);
    if (!ready.length) return null;
    const fresh = ready.filter((type) => !previous.includes(type));
    const from = fresh.length ? fresh : ready;
    return from[Math.floor(rng() * from.length)];
};

const pickMany = (pool, count, previous, rng) => {
    const ready = readyOf(pool);
    const fresh = shuffle(ready.filter((type) => !previous.includes(type)), rng);
    const rest = shuffle(ready.filter((type) => previous.includes(type)), rng);
    return [...fresh, ...rest].slice(0, count);
};

export const seasonTier1Lineup = ({ previous = [], played = [], rng = Math.random } = {}) => {
    const fixed = (pool) => played.find((type) => pool.includes(type)) ?? null;
    const big = fixed(ROTATION_BIG) ?? pickOne(ROTATION_BIG, previous, rng);
    const small = fixed(ROTATION_SMALL) ?? pickOne(ROTATION_SMALL, previous, rng);
    const open = fixed(ROTATION_HIGH_OPEN) ?? pickOne(ROTATION_HIGH_OPEN, previous, rng);
    const lowPlayed = played.filter((type) => ROTATION_LOW.includes(type)).slice(0, LOW_SLOTS);
    const lowRest = pickMany(ROTATION_LOW.filter((type) => !lowPlayed.includes(type)), LOW_SLOTS - lowPlayed.length, previous, rng);
    return { low: [...lowPlayed, ...lowRest], high: [big, small, open].filter(Boolean) };
};
export const SEASON_LEAGUE = GPL_TYPE_ID;
export const SEASON_SHOWPIECE = EWC_TYPE_ID;
export const SEASON_PREMIER_STAGES = [PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID];
export const SEASON_PREMIER = [PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID];
export const SEASON_FAMILIES = [...SEASON_LOW_TIER1, ...SEASON_HIGH_TIER1, SEASON_LEAGUE, SEASON_SHOWPIECE, ...SEASON_PREMIER, OFFICIAL_SEASON_TYPE];
const PEM_CLASS = [...ROTATION_BIG, ...ROTATION_SMALL];

let premierReady = PREMIER_CIRCUIT_READY;

export const setPremierCircuitReady = (value) => {
    premierReady = !!value;
    const upgraded = withPremierSeason(state);
    if (upgraded && upgraded !== state) publish(upgraded);
};

export const seasonHasShowpiece = (number) => number >= 2 && number % 2 === 0;

export const seasonHasPremier = (number) => premierReady && number % 2 === 1;

const showpieceOf = (number) => (seasonHasShowpiece(number) ? SEASON_SHOWPIECE : seasonHasPremier(number) ? PREMIER_WORLD_TYPE_ID : null);

export const isStageSlot = (slot) => SEASON_PREMIER_STAGES.includes(slot?.typeId ?? slot);

export const seasonEventTotal = (slots) => (slots || []).filter((slot) => !isStageSlot(slot)).length;

export const seasonSlotInfo = (slots, index) => {
    const list = slots || [];
    const before = list.slice(0, index).filter((slot) => !isStageSlot(slot)).length;
    const total = seasonEventTotal(list);
    const slot = list[index];
    if (isStageSlot(slot)) return { stage: true, after: before, before: before + 1, total, label: `Between Events ${before} and ${before + 1}`, short: `${before}–${before + 1}` };
    const number = before + 1;
    const finale = slot?.typeId === OFFICIAL_SEASON_TYPE;
    return { stage: false, number, total, finale, label: finale ? "Finale" : `Event ${number} of ${total}`, short: `${number}/${total}` };
};

const shuffle = (list, rng = Math.random) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
};

const pickCity = (typeId, previous = null, rng = Math.random) => {
    if (typeId === PGX_GM_TYPE_ID) {
        const pool = PGX_CITIES.filter((city) => city !== previous);
        return pool[Math.floor(rng() * pool.length)] ?? null;
    }
    const list = HOST_CITIES[typeId] ?? [];
    if (list.length < 2) return null;
    const pool = list.length > 2 ? list.filter((entry) => entry.city !== previous) : list;
    return pool[Math.floor(rng() * pool.length)].city;
};

const isPemClash = (order) => order.some((type, i) => i > 0 && PEM_CLASS.includes(type) && PEM_CLASS.includes(order[i - 1]) && type !== order[i - 1]);

export const seasonFamiliesFor = (number, lineup = seasonTier1Lineup()) => {
    const tier1 = [...lineup.low, ...lineup.high];
    return SEASON_FAMILIES.filter((type) =>
        type === SEASON_SHOWPIECE ? seasonHasShowpiece(number) : SEASON_PREMIER.includes(type) ? seasonHasPremier(number) : SEASON_LOW_TIER1.includes(type) || SEASON_HIGH_TIER1.includes(type) ? tier1.includes(type) : true,
    );
};

const insertPremier = (order, rng) => {
    const tail = order.filter((type) => type === SEASON_SHOWPIECE || type === PREMIER_WORLD_TYPE_ID || type === OFFICIAL_SEASON_TYPE);
    const body = order.filter((type) => !tail.includes(type));
    const finalAfter = rng() < 0.5 ? 5 : 6;
    const out = [];
    body.forEach((type, i) => {
        out.push(type);
        if (i + 1 === 3) out.push(PREMIER_GROUPS_TYPE_ID);
        if (i + 1 === 4) out.push(PREMIER_SHOWDOWN_TYPE_ID);
        if (i + 1 === finalAfter) out.push(PREMIER_FINAL_TYPE_ID);
    });
    [PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID].forEach((type) => {
        if (!out.includes(type)) out.push(type);
    });
    return [...out, ...tail];
};

const templateOrder = (number, rng, lineup) => {
    const lows = shuffle(lineup.low, rng);
    const highs = shuffle(lineup.high, rng);
    const order = [lows[0], highs[0], lows[1], SEASON_LEAGUE, highs[1], lows[2], highs[2]];
    const showpiece = showpieceOf(number);
    if (showpiece) order.push(showpiece);
    order.push(OFFICIAL_SEASON_TYPE);
    return seasonHasPremier(number) ? insertPremier(order, rng) : order;
};

const categoryOf = (type) => (SEASON_LOW_TIER1.includes(type) ? "low" : type === OFFICIAL_SEASON_TYPE || type === SEASON_SHOWPIECE || type === PREMIER_WORLD_TYPE_ID ? "end" : "high");

const fillOrder = (remaining, lastPlayed, rng) => {
    const tail = [SEASON_SHOWPIECE, PREMIER_WORLD_TYPE_ID, OFFICIAL_SEASON_TYPE].filter((type) => remaining.includes(type));
    const body = remaining.filter((type) => !tail.includes(type));
    let best = null;
    for (let attempt = 0; attempt < 60; attempt++) {
        const lows = shuffle(body.filter((type) => categoryOf(type) === "low"), rng);
        const highs = shuffle(body.filter((type) => categoryOf(type) === "high"), rng);
        const order = [];
        let next = lastPlayed && categoryOf(lastPlayed) === "low" ? "high" : "low";
        while (lows.length || highs.length) {
            const pool = next === "low" ? (lows.length ? lows : highs) : highs.length ? highs : lows;
            order.push(pool.shift());
            next = next === "low" ? "high" : "low";
        }
        const full = [lastPlayed, ...order].filter(Boolean);
        best = order;
        if (!isPemClash(full)) break;
    }
    return [...(best ?? []), ...tail];
};

const makeSlot = (typeId, previousCities, rng) => {
    const city = pickCity(typeId, previousCities[typeId] ?? null, rng);
    if (city) previousCities[typeId] = city;
    return { typeId, city, status: "planned", recordIds: [] };
};

export const PARALLEL_TYPES = PARALLEL_GROUPS.flat();

export const slotParallelType = (slot) => slot?.parallel?.typeId ?? null;

export const slotTypes = (slot) => [slot?.typeId, slotParallelType(slot)].filter(Boolean);

const withParallel = (slots, previousTypes, cities, rng) => {
    if (!slots?.length || slots.some((slot) => slot.parallel)) return slots;
    if (rng() >= PARALLEL_CHANCE) return slots;
    const used = slots.map((slot) => slot.typeId);
    const options = slots
        .map((slot, at) => {
            const group = slot.status === "planned" && rotationReady.has(slot.typeId) ? parallelGroupOf(slot.typeId) : null;
            const pool = group ? readyOf(group).filter((type) => !used.includes(type)) : [];
            return pool.length ? { at, pool, group } : null;
        })
        .filter(Boolean);
    if (!options.length) return slots;
    const groups = PARALLEL_GROUPS.filter((group) => options.some((option) => option.group === group));
    const group = groups[Math.floor(rng() * groups.length)];
    const inGroup = options.filter((option) => option.group === group);
    const { at, pool } = inGroup[Math.floor(rng() * inGroup.length)];
    const fresh = pool.filter((type) => !previousTypes.includes(type));
    const from = fresh.length ? fresh : pool;
    const typeId = from[Math.floor(rng() * from.length)];
    const city = pickCity(typeId, cities[typeId] ?? null, rng);
    if (city) cities[typeId] = city;
    return slots.map((slot, i) => (i === at ? { ...slot, parallel: { typeId, city } } : slot));
};

export const generateSeasonSlots = (number, options = {}) => {
    const cities = { ...(options.previousCities ?? {}) };
    const slots = generateBaseSlots(number, { ...options, previousCities: cities });
    return withParallel(slots, options.previousTypes ?? [], cities, options.rng ?? Math.random);
};

const generateBaseSlots = (number, { played = [], rng = Math.random, previousCities = {}, previousTypes = [] } = {}) => {
    const cities = previousCities;
    const doneSlots = played.map((run) => ({ typeId: run.typeId, city: run.city ?? null, status: "done", recordIds: run.recordIds ?? [], finishedAt: run.finishedAt ?? null }));
    const playedTypes = played.map((run) => run.typeId);
    const lineup = seasonTier1Lineup({ previous: previousTypes, played: playedTypes, rng });
    if (!played.length) {
        let order = templateOrder(number, rng, lineup);
        for (let attempt = 0; attempt < 30 && isPemClash(order.filter((type) => !SEASON_PREMIER.includes(type))); attempt++) order = templateOrder(number, rng, lineup);
        return order.map((type) => makeSlot(type, cities, rng));
    }
    const remaining = seasonFamiliesFor(number, lineup).filter((type) => !playedTypes.includes(type));
    if (!remaining.includes(OFFICIAL_SEASON_TYPE)) remaining.push(OFFICIAL_SEASON_TYPE);
    const premierLeft = remaining.filter((type) => type !== PREMIER_WORLD_TYPE_ID && SEASON_PREMIER.includes(type));
    const mainPlayed = playedTypes.filter((type) => !premierLeft.includes(type) && !SEASON_PREMIER_STAGES.includes(type) && type !== PREMIER_FINAL_TYPE_ID);
    let order = fillOrder(remaining.filter((type) => !premierLeft.includes(type)), mainPlayed[mainPlayed.length - 1] ?? null, rng);
    if (premierLeft.length) {
        const left = [...playedTypes];
        order = insertPremier([...mainPlayed, ...order], rng).filter((type) => {
            const at = left.indexOf(type);
            if (at < 0) return true;
            left.splice(at, 1);
            return false;
        });
    }
    return [...doneSlots, ...order.map((type) => makeSlot(type, cities, rng))];
};

export const withPremierSlots = (number, slots, rng = Math.random) => {
    if (!seasonHasPremier(number) || !slots?.length) return slots;
    if (slots.some((slot) => SEASON_PREMIER.includes(slot.typeId))) return slots;
    let fixedCount = 0;
    while (fixedCount < slots.length && slots[fixedCount].status !== "planned") fixedCount++;
    const fixed = slots.slice(0, fixedCount);
    const planned = slots.slice(fixedCount);
    const types = slots.map((slot) => slot.typeId);
    const showpieceAt = types.indexOf(SEASON_SHOWPIECE);
    if (showpieceAt >= fixedCount) types.splice(showpieceAt, 1, PREMIER_WORLD_TYPE_ID);
    else if (showpieceAt < 0) {
        const officialAt = types.lastIndexOf(OFFICIAL_SEASON_TYPE);
        if (officialAt >= fixedCount) types.splice(officialAt, 0, PREMIER_WORLD_TYPE_ID);
    }
    const left = fixed.map((slot) => slot.typeId);
    const order = insertPremier(types, rng).filter((type) => {
        const at = left.indexOf(type);
        if (at < 0) return true;
        left.splice(at, 1);
        return false;
    });
    const pool = planned.filter((slot) => slot.typeId !== SEASON_SHOWPIECE || !order.includes(PREMIER_WORLD_TYPE_ID));
    const cities = citiesOf(slots);
    const rebuilt = order.map((type) => {
        const at = pool.findIndex((slot) => slot.typeId === type);
        if (at >= 0) return pool.splice(at, 1)[0];
        return makeSlot(type, cities, rng);
    });
    const tidied = rebuilt.map((slot, i) => {
        if (i === 0 || !slot.invites) return slot;
        const rest = { ...slot };
        delete rest.invites;
        return rest;
    });
    return [...fixed, ...tidied];
};

const withPremierSeason = (value) => {
    if (!value || !premierReady) return value;
    const slots = withPremierSlots(value.number, value.slots);
    const upcomingSlots = value.upcoming ? withPremierSlots(value.upcoming.number, value.upcoming.slots) : null;
    if (slots === value.slots && (!value.upcoming || upcomingSlots === value.upcoming.slots)) return value;
    return { ...value, slots, ...(value.upcoming ? { upcoming: { ...value.upcoming, slots: upcomingSlots } } : {}) };
};

const readRatings = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(TEAM_RATINGS_LS_KEY) || "null");
        return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
        return null;
    }
};

const isValidState = (state) => state && state.v === 1 && Number.isInteger(state.number) && Array.isArray(state.slots) && state.slots.length > 0;

const readState = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(SEASON_LS_KEY) || "null");
        return isValidState(parsed) ? parsed : null;
    } catch {
        return null;
    }
};

let state = readState();
const listeners = new Set();

const compactSlot = (slot) => {
    if (slot?.status !== "done" || !slot.invites) return slot;
    const rest = { ...slot };
    delete rest.invites;
    return rest;
};

const compactState = (value) =>
    value
        ? {
              ...value,
              slots: (value.slots ?? []).map(compactSlot),
              history: (value.history ?? []).map((entry) => (entry.slots ? { ...entry, slots: entry.slots.map(compactSlot) } : entry)),
          }
        : value;

let warnedFull = false;
let historyReady = false;
let loadedHistory = null;
let persistedHistory = new Map();

const withoutHistory = (value) => {
    if (!value || !historyReady) return value;
    const rest = { ...value };
    delete rest.history;
    return rest;
};

const persistHistory = (history) => {
    if (!historyReady) return;
    const list = history ?? [];
    const numbers = new Set(list.map((entry) => entry.number));
    const removed = [...persistedHistory.keys()].some((number) => !numbers.has(number));
    const changed = list.filter((entry) => persistedHistory.get(entry.number) !== JSON.stringify(entry));
    if (!removed && !changed.length) return;
    const snapshot = new Map(list.map((entry) => [entry.number, JSON.stringify(entry)]));
    persistedHistory = snapshot;
    const write = removed ? clearSeasonHistoryStore().then(() => saveSeasonEntries(list)) : saveSeasonEntries(changed);
    write.catch((error) => {
        console.error("Couldn't save the Season history", error);
        persistedHistory = new Map();
    });
};

export const loadSeasonHistory = async () => {
    if (historyReady) return;
    let stored;
    try {
        stored = await readSeasonHistory();
    } catch (error) {
        console.error("The Season history could not be loaded", error);
        return;
    }
    if (historyReady) return;
    const merged = new Map((state?.history ?? []).map((entry) => [entry.number, entry]));
    stored.forEach((entry) => merged.set(entry.number, entry));
    persistedHistory = new Map(stored.map((entry) => [entry.number, JSON.stringify(entry)]));
    loadedHistory = [...merged.values()].sort((a, b) => a.number - b.number);
    historyReady = true;
    if (state) publish({ ...state, history: loadedHistory });
};

const publish = (next) => {
    state = compactState(next);
    persistHistory(state?.history);
    try {
        if (state) localStorage.setItem(SEASON_LS_KEY, JSON.stringify(withoutHistory(state)));
        else localStorage.removeItem(SEASON_LS_KEY);
        warnedFull = false;
    } catch (error) {
        console.error("Couldn't save the season", error);
        if (!warnedFull) {
            warnedFull = true;
            toast.error("The browser storage is full, so the Season couldn't be saved. It will be repaired from the Hall of Fame on the next load.", { duration: 8000 });
        }
    }
    notifyLater(listeners);
};

export const reconcileSeasonWithRecords = (records) => {
    if (!state || state.exhibition || !records?.length) return;
    const pending = (records || [])
        .filter((record) => record?.season && !record.season.exhibition && record.season.number === state.number && Number.isInteger(record.season.slot))
        .filter((record) => {
            const slot = state.slots[record.season.slot - 1];
            return slot && slot.status !== "done" && !(slot.recordIds ?? []).includes(record.id);
        })
        .sort((a, b) => hallRecordTime(a) - hallRecordTime(b));
    for (const record of pending) {
        if (!state || record.season.number !== state.number) break;
        const index = record.season.slot - 1;
        const slot = state.slots[index];
        if (!slot || slot.status === "done") continue;
        if (slot.status !== "live") {
            const slots = state.slots.map((item, i) => (i === index ? { ...item, status: "live" } : item.status === "live" ? { ...item, status: "planned" } : item));
            publish({ ...state, slots });
        }
        seasonRecordSaved(record);
    }
};

export const getSeason = () => state;

export const subscribeSeason = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useSeason = () => useSyncExternalStore(subscribeSeason, getSeason, getSeason);

const freshState = (number, slots, extra = {}) => ({ v: 1, number, slots, exhibition: null, history: [], epoch: null, ...extra });

export const ensureSeasonState = ({ records = [], liveTypeId = null } = {}) => {
    if (state) {
        const upgraded = withPremierSeason(state);
        if (upgraded !== state) publish(upgraded);
        return state;
    }
    const { past, current, open } = deriveSeasons(records);
    const slots = generateSeasonSlots(current.number, { played: current.runs, previousTypes: (past[past.length - 1]?.runs ?? []).map((run) => run.typeId) });
    if (liveTypeId) {
        const live = slots.findIndex((slot) => slot.status === "planned");
        if (live >= 0) {
            const at = slots.findIndex((slot, i) => i >= live && slot.typeId === liveTypeId && slot.status === "planned");
            const recordIds = open?.typeId === liveTypeId ? open.recordIds : [];
            if (at >= 0) {
                const [moved] = slots.splice(at, 1);
                slots.splice(live, 0, { ...moved, status: "live", recordIds });
            } else {
                slots.splice(live, 0, { typeId: liveTypeId, city: null, status: "live", recordIds });
            }
        }
    }
    publish(freshState(current.number, slots, { history: loadedHistory?.length ? loadedHistory : derivedHistory(past, records) }));
    return state;
};

const runToSlot = (run) => ({ typeId: run.typeId, city: run.city ?? null, status: "done", recordIds: run.recordIds ?? [], finishedAt: run.finishedAt ?? null });

const derivedHistory = (past, records) => {
    const byId = new Map((records || []).map((record) => [record.id, record]));
    return past.map((season) => {
        const slots = season.runs.map(runToSlot);
        const finale = season.runs[season.runs.length - 1];
        const finaleRecords = (finale?.recordIds || []).map((id) => byId.get(id)).filter(Boolean);
        const skylines = (records || []).filter((record) => record.event === "skylines" && finaleRecords.some((item) => Number(item.skylinesNumber) === Number(record.number)));
        return { number: season.number, endedAt: finale?.finishedAt ?? null, standings: standingsFromRecords([...finaleRecords, ...skylines]), slots, derived: true };
    });
};

export const upgradeSeasonHistory = (records) => {
    if (!state || !records?.length) return;
    const history = state.history ?? [];
    if (!history.some((entry) => entry.derived && (!entry.slots || !entry.standings))) return;
    const rebuilt = derivedHistory(deriveSeasons(records).past, records);
    const next = history.map((entry) => {
        if (!entry.derived || (entry.slots && entry.standings)) return entry;
        const match = rebuilt.find((item) => item.number === entry.number);
        return match ? { ...entry, slots: entry.slots ?? match.slots, standings: entry.standings ?? match.standings } : entry;
    });
    publish({ ...state, history: next });
};

export const seasonNumberByRecord = (records, seasonState = state) => {
    const map = new Map();
    const { past, current } = deriveSeasons(records);
    [...past, current].forEach((season) => season.runs.forEach((run) => run.recordIds.forEach((id) => map.set(id, season.number))));
    (records || []).forEach((record) => {
        if (record?.season?.number && !record.season.exhibition) map.set(record.id, record.season.number);
    });
    (seasonState?.slots ?? []).forEach((slot) => (slot.recordIds || []).forEach((id) => map.set(id, seasonState.number)));
    return map;
};

export const nextSeasonSlotIndex = (season = state) => season?.slots.findIndex((slot) => slot.status !== "done") ?? -1;

export const nextSeasonSlot = (season = state) => {
    const index = nextSeasonSlotIndex(season);
    return index >= 0 ? season.slots[index] : null;
};

const makeInvites = (typeId, rankingIds) => {
    const resting = pickResting(typeId, rankingIds);
    const restIds = new Set(resting.map((entry) => entry.id));
    const ranking = rankingIds.map(String);
    return {
        ranking: restIds.size ? [...ranking.filter((id) => !restIds.has(id)), ...ranking.filter((id) => restIds.has(id))] : ranking,
        ...(resting.length ? { resting } : {}),
        seed: makeSeed(),
        lockedAt: new Date().toISOString(),
    };
};

const withInvites = (slot, rankingIds) => (slot && !slot.invites && rankingIds?.length ? { ...slot, invites: makeInvites(slot.typeId, rankingIds) } : slot);

export const seasonSlotResting = (slot) => slot?.invites?.resting ?? [];

const citiesOf = (slots) =>
    Object.fromEntries(slots.flatMap((slot) => [slot.city ? [slot.typeId, slot.city] : null, slot.parallel?.city ? [slot.parallel.typeId, slot.parallel.city] : null]).filter(Boolean));

export const seasonStartSlot = (rankingIds = []) => {
    const index = nextSeasonSlotIndex();
    if (index < 0) return null;
    const slots = state.slots.map((slot, i) => {
        if (i === index) return { ...withInvites(slot, rankingIds), status: "live", startedAt: new Date().toISOString() };
        if (i === index + 1) return withInvites(slot, rankingIds);
        return slot;
    });
    let upcoming = state.upcoming ?? null;
    if (index === slots.length - 1) {
        const number = state.number + 1;
        const base =
            upcoming?.number === number
                ? upcoming.parallelRolled
                    ? upcoming
                    : { ...upcoming, slots: withParallel(upcoming.slots, slots.flatMap(slotTypes), citiesOf(slots), Math.random), parallelRolled: true }
                : { number, slots: generateSeasonSlots(number, { previousCities: citiesOf(slots), previousTypes: slots.flatMap(slotTypes) }), parallelRolled: true };
        upcoming = { ...base, slots: base.slots.map((slot, i) => (i === 0 ? withInvites(slot, rankingIds) : slot)) };
    }
    publish({ ...state, slots, upcoming, exhibition: null });
    return state.slots[index];
};

export const seasonOffseasonDue = (slot) => !!state && !!slot && state.number >= 2 && state.slots?.[0] === slot && state.offseason?.number !== state.number;

export const seasonMarkOffseason = (moves, ratingPull = null) => {
    if (!state) return;
    publish({ ...state, offseason: { number: state.number, moves, ...(ratingPull ? { ratingPull } : {}), appliedAt: new Date().toISOString() } });
};

export const seasonSlotRanking = (slot) => slot?.invites?.ranking ?? null;

export const seasonStartExhibition = (typeId) => {
    publish({ ...state, exhibition: { typeId, startedAt: new Date().toISOString() } });
};

export const seasonEndExhibition = () => {
    if (state?.exhibition) publish({ ...state, exhibition: null });
};

export const seasonCancelLive = () => {
    if (!state) return;
    if (state.exhibition) {
        publish({ ...state, exhibition: null });
        return;
    }
    const slots = state.slots.map((slot) => {
        if (slot.status !== "live") return slot;
        const rest = { ...slot, status: "planned", startedAt: null, recordIds: [] };
        delete rest.doneTypes;
        return rest;
    });
    publish({ ...state, slots });
};

export const seasonTagRecord = (record) => {
    if (!state || !record) return record;
    if (state.exhibition) {
        return { ...record, exhibition: true, season: { number: state.number, exhibition: true } };
    }
    const index = state.slots.findIndex((slot) => slot.status === "live");
    if (index < 0) return record;
    return { ...record, season: { number: state.number, slot: index + 1 } };
};

export const seasonRecordSaved = (record) => {
    if (!state || !record) return;
    if (state.exhibition) {
        if (isFinalRecord(record) && familyOfRecord(record) === state.exhibition.typeId) publish({ ...state, exhibition: null });
        return;
    }
    const index = state.slots.findIndex((slot) => slot.status === "live");
    if (index < 0) return;
    const live = state.slots[index];
    const types = slotTypes(live);
    const family = familyOfRecord(record);
    const closes = isFinalRecord(record) && types.includes(family);
    const doneTypes = closes ? [...new Set([...(live.doneTypes ?? []), family])] : live.doneTypes ?? [];
    const finished = closes && types.every((type) => doneTypes.includes(type));
    const slots = state.slots.map((slot, i) =>
        i === index
            ? {
                  ...slot,
                  recordIds: [...new Set([...(slot.recordIds ?? []), record.id])],
                  ...(live.parallel ? { doneTypes } : {}),
                  ...(finished ? { status: "done", finishedAt: record.finishedAt ?? new Date().toISOString() } : {}),
              }
            : slot,
    );
    if (finished && live.typeId === OFFICIAL_SEASON_TYPE) {
        const ended = { number: state.number, endedAt: record.finishedAt ?? new Date().toISOString(), standings: readRatings(), slots };
        const number = state.number + 1;
        const nextSlots =
            state.upcoming?.number === number
                ? state.upcoming.parallelRolled
                    ? state.upcoming.slots
                    : withParallel(state.upcoming.slots, slots.flatMap(slotTypes), citiesOf(slots), Math.random)
                : generateSeasonSlots(number, { previousCities: citiesOf(slots), previousTypes: slots.flatMap(slotTypes) });
        publish({ ...state, number, slots: nextSlots, upcoming: null, exhibition: null, pendingSummary: ended.number, history: [...(state.history ?? []), ended] });
        return;
    }
    publish({ ...state, slots });
};

export const resetSeasons = () => {
    publish(freshState(1, generateSeasonSlots(1), { epoch: { startedAt: new Date().toISOString() } }));
};

export const seasonPosition = (season = state) => {
    if (!season) return null;
    const live = season.slots.findIndex((slot) => slot.status === "live");
    const index = live >= 0 ? live : nextSeasonSlotIndex(season);
    const info = seasonSlotInfo(season.slots, index);
    return { number: season.number, index: info.stage ? info.after : info.number, total: info.total, live: live >= 0, stage: info.stage, slotIndex: index, typeId: season.slots[index]?.typeId ?? null, label: info.label, short: info.short };
};

let ui = { screen: false, preview: null, summary: null };
const uiListeners = new Set();

const setUi = (patch) => {
    ui = { ...ui, ...patch };
    notifyLater(uiListeners);
};

const subscribeSeasonUi = (listener) => {
    uiListeners.add(listener);
    return () => uiListeners.delete(listener);
};

const getSeasonUi = () => ui;

export const useSeasonUi = () => useSyncExternalStore(subscribeSeasonUi, getSeasonUi, getSeasonUi);

export const openSeasonScreen = () => setUi({ screen: true });

export const closeSeasonScreen = () => setUi({ screen: false, preview: null });

export const openSeasonPreview = (preview) => setUi({ preview });

export const closeSeasonPreview = () => setUi({ preview: null });

export const seasonOpenSummaryThen = (onContinue) => {
    const number = state?.pendingSummary;
    if (!number) return false;
    const entry = (state.history ?? []).find((item) => item.number === number);
    publish({ ...state, pendingSummary: null });
    if (!entry) return false;
    setUi({ summary: { number, onContinue }, screen: false, preview: null });
    return true;
};

export const openSeasonSummary = (number) => setUi({ summary: { number, onContinue: null, replay: true }, screen: false, preview: null });

export const closeSeasonSummary = () => {
    const onContinue = ui.summary?.onContinue;
    setUi({ summary: null });
    if (onContinue) onContinue();
};

export const HALL_FOCUS_EVENT = "season-hall-focus";

let hallFocus = null;
let seasonHallRecords = [];

export const setSeasonHallRecords = (records) => {
    seasonHallRecords = records || [];
    setFatigueRecords(seasonHallRecords);
};

export const getSeasonHallRecords = () => seasonHallRecords;

export const peekHallFocus = () => hallFocus;

export const takeHallFocus = () => {
    const focus = hallFocus;
    hallFocus = null;
    return focus;
};

export const requestHallPreview = (scope, index) => {
    hallFocus = { preview: { scope, index }, at: Date.now() };
    setUi({ screen: false, preview: null });
    window.dispatchEvent(new CustomEvent(HALL_FOCUS_EVENT, { detail: { preview: true } }));
};

export const requestHallFocus = (recordId) => {
    if (recordId == null) return;
    hallFocus = { recordId, at: Date.now() };
    setUi({ screen: false, preview: null, summary: null });
    window.dispatchEvent(new CustomEvent(HALL_FOCUS_EVENT, { detail: { recordId } }));
};

{
    const upgraded = withPremierSeason(state);
    if (upgraded && upgraded !== state) publish(upgraded);
}
