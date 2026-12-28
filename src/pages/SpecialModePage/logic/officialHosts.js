import { PEM_OFFICIAL_CITIES } from "./pemCities.js";

export const OFFICIAL_CREATOR = {
    id: "fivefold",
    name: "Fivefold",
    fullName: "Fivefold Games",
    shortName: "Fivefold",
    trophyName: "The Original",
    hud: "official",
    cities: ["Budapest"],
};

export const OFFICIAL_HOSTS = [
    { id: "pem", name: "PEM", longName: "Pro Extreme Masters", trophyName: "The Paragon", hud: "pem", cities: PEM_OFFICIAL_CITIES },
    { id: "pgx", name: "PGX", trophyName: "The Dominion", hud: "pgx", cities: ["Antwerp", "Bucharest", "Kraków", "Copenhagen", "Singapore"], firstCities: ["Antwerp", "Bucharest", "Kraków", "Vienna", "Singapore"] },
    { id: "premier", name: "Premier", trophyName: "The Apex", hud: "pbs", cities: ["Copenhagen", "Paris", "Lisbon", "Austin", "Abu Dhabi"] },
    { id: "elite", name: "Elite", trophyName: "The Bastion", hud: "ess", cities: ["Budapest", "Madrid", "Kyiv", "Warsaw", "Prague"] },
    { id: "stormdraft", name: "Stormdraft", trophyName: "The Tempest", hud: "swc", cities: ["Malta", "Athens", "Istanbul", "Dubai", "Belgrade"] },
    { id: "lotus", name: "Lotus", trophyName: "The Bloom", hud: "lotus", cities: ["Shanghai", "Shenzhen", "Hangzhou", "Tokyo", "Seoul"] },
    { id: "faceoff", name: "Faceoff", trophyName: "The Sovereign", hud: "faceoff", cities: ["London", "Birmingham", "Dublin", "Amsterdam", "Los Angeles"] },
];

export const OFFICIAL_HOST_BAN = 4;

const STORE_KEY = "specialMode_officialHosts_v1";
const MAX_NUMBER = 5000;
const RENAMED_HOSTS = { global: "pem" };

const migratePicks = (picks) =>
    Object.fromEntries(
        Object.entries(picks ?? {}).map(([number, pick]) => [number, pick?.host in RENAMED_HOSTS ? { ...pick, host: RENAMED_HOSTS[pick.host] } : pick]),
    );

const hashOf = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

let cache = null;
let freshStore = false;

const LEGACY_PICK = { host: OFFICIAL_CREATOR.id, city: OFFICIAL_CREATOR.cities[0] };

const readStore = () => {
    if (cache) return cache;
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
    } catch {
        saved = null;
    }
    const store = saved && typeof saved === "object" ? { salt: saved.salt, picks: migratePicks(saved.picks), checked: !!saved.checked } : { salt: null, picks: {}, checked: false };
    if (!store.salt) {
        store.salt = Math.random().toString(36).slice(2, 10);
        writeStore(store);
    }
    cache = store;
    if (!saved) freshStore = true;
    return store;
};

const writeStore = (store) => {
    cache = store;
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
        return;
    }
};

const hasHosted = (host, city) => !!host && (host.cities.includes(city) || !!host.firstCities?.includes(city));

const hostById = (id) => (id === OFFICIAL_CREATOR.id ? OFFICIAL_CREATOR : OFFICIAL_HOSTS.find((host) => host.id === id) ?? null);

export const officialHostById = hostById;

const resolveSequence = (upTo, store) => {
    const list = [null, { host: OFFICIAL_CREATOR, city: OFFICIAL_CREATOR.cities[0] }];
    for (let n = 2; n <= upTo; n++) {
        const recent = list.slice(Math.max(2, n - OFFICIAL_HOST_BAN), n).map((entry) => entry.host.id);
        const previousCity = list[n - 1].city;
        const picked = store.picks[n];
        const fixedHost = picked ? hostById(picked.host) : null;
        let host = fixedHost;
        if (!host) {
            const eligible = OFFICIAL_HOSTS.filter((item) => !recent.includes(item.id));
            const pool = eligible.length ? eligible : OFFICIAL_HOSTS;
            host = pool[hashOf(`${store.salt}#host#${n}`) % pool.length];
        }
        let city = picked?.city && hasHosted(host, picked.city) ? picked.city : null;
        if (!city) {
            const cities = host.cities.filter((item) => item !== previousCity);
            city = cities[hashOf(`${store.salt}#city#${n}`) % cities.length];
        }
        list.push({ host, city });
    }
    return list;
};

const numberOf = (number) => Math.max(1, Math.min(MAX_NUMBER, Math.floor(Number(number) || 1)));

export const officialHostOf = (number) => {
    const n = numberOf(number);
    const entry = resolveSequence(n, readStore())[n];
    return { number: n, host: entry.host, city: entry.city, creator: entry.host.id === OFFICIAL_CREATOR.id };
};

const NAME_CITY = { "Rio de Janeiro": "Rio" };

export const nameCityOf = (city) => (city ? NAME_CITY[city] ?? city : city);

export const officialNameOf = (number) => {
    const { host, city } = officialHostOf(number);
    return `${host.name} ${nameCityOf(city)} Official`;
};

export const officialLongNameOf = (number) => {
    const { host, city } = officialHostOf(number);
    return `${host.longName ?? host.name} ${nameCityOf(city)} Official`;
};

const CITYLESS_NAME = new RegExp(`\\b(${[OFFICIAL_CREATOR, ...OFFICIAL_HOSTS].map((host) => host.name).join("|")}) Official #(\\d+)`, "g");

export const withOfficialCities = (value) => {
    const text = JSON.stringify(value);
    if (!text?.includes(" Official #")) return value;
    return JSON.parse(text.replace(CITYLESS_NAME, (old, host, number) => (officialHostOf(number).host.name === host ? `${officialNameOf(number)} #${number}` : old)));
};

export const lockOfficialHosts = (upTo) => {
    const n = numberOf(upTo);
    let store = readStore();
    if (!store.checked) {
        const picks = { ...store.picks };
        if (freshStore) {
            for (let k = 2; k <= n; k++) if (!picks[k]) picks[k] = LEGACY_PICK;
        }
        store = { ...store, picks, checked: true };
        writeStore(store);
    }
    if (n < 2) return;
    const list = resolveSequence(n, store);
    let changed = false;
    const picks = { ...store.picks };
    for (let k = 2; k <= n; k++) {
        if (picks[k]?.host && picks[k]?.city) continue;
        picks[k] = { host: list[k].host.id, city: list[k].city };
        changed = true;
    }
    if (changed) writeStore({ ...store, picks });
};

export const officialHostBans = (nextNumber) => {
    const n = numberOf(nextNumber);
    const list = resolveSequence(Math.max(1, n - 1), readStore());
    return OFFICIAL_HOSTS.map((host) => {
        let last = null;
        for (let k = Math.min(list.length - 1, n - 1); k >= 2; k--) {
            if (list[k].host.id === host.id) {
                last = k;
                break;
            }
        }
        const gap = last ? n - last : Infinity;
        const seasonsLeft = gap <= OFFICIAL_HOST_BAN ? OFFICIAL_HOST_BAN - gap + 1 : 0;
        return { host, last, seasonsLeft, banned: seasonsLeft > 0 };
    });
};

export const resetOfficialHosts = () => writeStore({ salt: Math.random().toString(36).slice(2, 10), picks: {}, checked: true });

export const creatorEditionsLabel = (nextNumber) => {
    const n = numberOf(nextNumber);
    const list = resolveSequence(Math.max(1, n - 1), readStore());
    const numbers = list.flatMap((entry, k) => (entry?.host.id === OFFICIAL_CREATOR.id ? [k] : []));
    if (numbers.length <= 1) return "Official #1";
    if (numbers.every((value, i) => value === numbers[0] + i)) return `Officials #${numbers[0]}–#${numbers.at(-1)}`;
    return `Officials ${numbers.slice(0, -1).map((value) => `#${value}`).join(", ")} and #${numbers.at(-1)}`;
};

export const officialHostField = (number) => {
    const { host, city } = officialHostOf(number);
    return { id: host.id, city };
};

const pickOfRecord = (record) => {
    const saved = record.officialHost;
    if (saved?.id && hasHosted(hostById(saved.id), saved.city)) return { host: saved.id, city: saved.city };
    const city = record.host?.city;
    if (!city || OFFICIAL_CREATOR.cities.includes(city)) return LEGACY_PICK;
    const host = OFFICIAL_HOSTS.find((item) => item.id !== "pem" && (item.firstCities ?? item.cities).includes(city)) ?? OFFICIAL_HOSTS.find((item) => item.cities.includes(city));
    return host ? { host: host.id, city } : LEGACY_PICK;
};

export const syncOfficialHosts = (records) => {
    const store = readStore();
    const picks = { ...store.picks };
    let changed = false;
    for (const record of records ?? []) {
        if (!record || record.event || (record.type && record.type !== "Official") || !(Number(record.number) >= 2)) continue;
        const pick = pickOfRecord(record);
        const current = picks[record.number];
        if (current?.host === pick.host && current?.city === pick.city) continue;
        picks[record.number] = pick;
        changed = true;
    }
    if (changed) writeStore({ ...store, picks });
};
