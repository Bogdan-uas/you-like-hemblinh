import { ApiError } from "./respond.js";
import { GAMBLING_KEYS, SPECIAL_KEYS, cleanFacts } from "./profileFacts.js";
import { FOREVER } from "./bans.js";
import { KINDS } from "./photos.js";

const DUPLICATE = 11000;
const PAGE = 25;
const MOST_PAGES = 400;
const RESERVED = new Set(["me", "admin", "administrator", "moderator", "mod", "owner", "support", "system", "official", "staff", "you", "null", "undefined"]);
const NAME = /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M} ._-]*[\p{L}\p{N}\p{M}])?$/u;
const LOOK = /^[a-zA-Z0-9_-]{1,40}$/;
const TEAM = /^(?:[1-9]|[1-5][0-9]|6[0-4])$/;
const PIN = /^(?:ach:[a-zA-Z0-9]{2,40}|win:[1-9][0-9]?:[a-zA-Z0-9]{2,20}|pantheon)$/;
const MOST_PINS = 3;
const MINE = /^mine:[a-f0-9]{32}$/;
const FIXABLE = new Set(["xp", ...SPECIAL_KEYS.map((key) => `special.${key}`), ...GAMBLING_KEYS.map((key) => `gambling.${key}`)]);

export const FLAGS = ["unlisted", "noUploads", "nameLocked"];

const SORTS = {
    level: "facts.xp",
    season: "facts.special.season",
    tournaments: "facts.special.tournaments",
    correct: "facts.special.correct",
    gambling: "facts.gambling.won",
};

export const cleanName = (value) => {
    const name = typeof value === "string" ? value.normalize("NFKC").replace(/\s+/g, " ").trim() : "";
    const length = [...name].length;
    if (length < 3 || length > 20 || !NAME.test(name)) throw new ApiError(400, "bad-name");
    return name;
};

export const slugOf = (name) => name.normalize("NFKC").toLowerCase().replace(/[ ._-]+/g, "-");

const lookOf = (value) => {
    if (value === null) return null;
    if (typeof value !== "string" || !LOOK.test(value)) throw new ApiError(400, "bad-profile");
    return value;
};

const ownOrLook = (value) => (typeof value === "string" && MINE.test(value) ? "photo" : lookOf(value));

const CLEAN = {
    picture: ownOrLook,
    banner: ownOrLook,
    team: (value) => {
        if (value === null) return null;
        if (typeof value !== "string" || !TEAM.test(value)) throw new ApiError(400, "bad-profile");
        return value;
    },
    pins: (value) => {
        if (!Array.isArray(value) || value.length > MOST_PINS || !value.every((pin) => typeof pin === "string" && PIN.test(pin))) throw new ApiError(400, "bad-profile");
        return [...new Set(value)];
    },
    public: (value) => value === true,
    teamBanner: (value) => value !== false,
};

export const ensureProfileIndexes = (db) => {
    const profiles = db.collection("profiles");
    return Promise.all([
        profiles.createIndex({ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: "string" } } }),
        ...Object.values(SORTS).map((field) => profiles.createIndex({ public: 1, [field]: -1, _id: 1 })),
    ]);
};

const pinCount = (pin, facts) => {
    const [kind, id, award] = pin.split(":");
    if (kind === "pantheon") return facts.pantheon ? 1 : 0;
    if (kind === "ach") return facts.achievements?.[id] ?? 0;
    return facts.teams?.[id]?.[award] ?? 0;
};

export const visibleAt = (time) => ({ public: true, $or: [{ bannedUntil: null }, { bannedUntil: { $lte: new Date(time) } }] });

const UPLOADS = Object.entries(KINDS).map(([key, { field }]) => ({ key, field }));

const publicLook = (doc, kind) => {
    const photo = doc[KINDS[kind].field];
    if (doc[kind] !== "photo") return doc[kind] ?? null;
    return photo && !photo.hidden ? `photo:${photo.id}` : null;
};

const ownLook = (doc, kind, prefix = "mine") => {
    const photo = doc?.[KINDS[kind].field];
    if (doc?.[kind] !== "photo") return doc?.[kind] ?? null;
    return photo ? `${prefix}:${photo.id}` : null;
};

const uploadOf = (photo) => (photo ? { id: photo.id, hidden: photo.hidden === true } : null);

const withFixes = (facts, fixes, time) => {
    const fixed = structuredClone(facts);
    Object.entries(fixes ?? {}).forEach(([path, value]) => {
        const [group, key] = path.split(".");
        if (key) fixed[group][key] = value;
        else fixed[group] = value;
    });
    return cleanFacts(fixed, time);
};

const cleanFixes = (fixes) => {
    if (!fixes || typeof fixes !== "object" || Array.isArray(fixes)) throw new ApiError(400, "bad-profile");
    const entries = Object.entries(fixes);
    if (!entries.every(([path, value]) => FIXABLE.has(path) && Number.isFinite(value) && value >= 0)) throw new ApiError(400, "bad-profile");
    return Object.fromEntries(entries.map(([path, value]) => [path, Math.floor(value)]));
};

const cardOf = (doc) => ({
    name: doc.name,
    slug: doc.slug,
    picture: publicLook(doc, "picture"),
    banner: publicLook(doc, "banner"),
    team: doc.team ?? null,
    xp: doc.facts.xp,
    worn: { frame: doc.facts.worn.frame ?? null, number: doc.facts.worn.number ?? null, title: doc.facts.worn.title ?? null },
    pantheon: !!doc.facts.pantheon,
    season: doc.facts.special.season,
    tournaments: doc.facts.special.tournaments,
    correct: doc.facts.special.correct,
    series: doc.facts.special.series,
    gambling: doc.facts.gambling.won,
});

const viewOf = (doc) => {
    const { teams, ...facts } = doc.facts;
    const pins = (doc.pins ?? []).map((pin) => ({ pin, count: pinCount(pin, doc.facts) })).filter(({ count }) => count > 0);
    return {
        name: doc.name,
        slug: doc.slug,
        picture: publicLook(doc, "picture"),
        banner: publicLook(doc, "banner"),
        team: doc.team ?? null,
        teamBanner: doc.teamBanner !== false,
        pins,
        facts: { ...facts, team: doc.team ? teams[doc.team] ?? {} : null },
        since: doc.publicAt ?? doc.createdAt,
        at: doc.factsAt,
    };
};

const mineOf = (doc, prefix) => ({
    name: doc?.name ?? null,
    slug: doc?.slug ?? null,
    public: doc?.public === true,
    picture: ownLook(doc, "picture", prefix),
    photo: uploadOf(doc?.photo),
    cover: uploadOf(doc?.cover),
    ...Object.fromEntries(FLAGS.map((flag) => [flag, doc?.[flag] === true])),
    banner: ownLook(doc, "banner", prefix),
    team: doc?.team ?? null,
    teamBanner: doc?.teamBanner !== false,
    pins: doc?.facts ? (doc.pins ?? []).filter((pin) => pinCount(pin, doc.facts) > 0) : [],
    facts: doc?.facts ?? null,
    since: doc?.publicAt ?? doc?.createdAt ?? null,
    at: doc?.factsAt ?? null,
});

export const createProfiles = ({ db, now = () => Date.now() }) => {
    const profiles = db.collection("profiles");

    const mine = async (userId) => mineOf(await profiles.findOne({ _id: userId }));

    const save = async (userId, set) => {
        const at = new Date(now());
        try {
            const doc = await profiles.findOneAndUpdate({ _id: userId }, { $set: set, $setOnInsert: { createdAt: at } }, { upsert: true, returnDocument: "after" });
            return mineOf(doc);
        } catch (error) {
            if (error.code !== DUPLICATE) throw error;
            if (error.keyPattern?.slug) throw new ApiError(409, "name-taken");
            return mineOf(await profiles.findOneAndUpdate({ _id: userId }, { $set: set }, { returnDocument: "after" }));
        }
    };

    const putFacts = async (userId, facts) => {
        const own = cleanFacts(facts, now());
        const at = new Date(now());
        for (let attempt = 1; ; attempt += 1) {
            const doc = await profiles.findOne({ _id: userId }, { projection: { fixes: 1 } });
            const fixes = doc?.fixes ?? null;
            const set = fixes ? { facts: withFixes(own, fixes, now()), ownFacts: own, factsAt: at } : { facts: own, factsAt: at };
            const saved = await save(userId, set);
            const after = await profiles.findOne({ _id: userId }, { projection: { fixes: 1 } });
            if (attempt >= 3 || JSON.stringify(after?.fixes ?? null) === JSON.stringify(fixes)) return saved;
        }
    };

    const setFixes = async (userId, value) => {
        const fixes = cleanFixes(value);
        const doc = await profiles.findOne({ _id: userId }, { projection: { facts: 1, ownFacts: 1, fixes: 1 } });
        if (!doc?.facts) throw new ApiError(400, "needs-save");
        const own = doc.ownFacts ?? doc.facts;
        const on = Object.keys(fixes).length > 0;
        await profiles.updateOne({ _id: userId }, on ? { $set: { fixes, ownFacts: own, facts: withFixes(own, fixes, now()) } } : { $set: { facts: own }, $unset: { fixes: "", ownFacts: "" } });
        return { before: doc.fixes ?? {}, after: fixes };
    };

    const setFlags = async (userId, value) => {
        const wanted = Object.entries(value ?? {}).filter(([flag]) => FLAGS.includes(flag));
        if (!wanted.length || !wanted.every(([, on]) => typeof on === "boolean")) throw new ApiError(400, "bad-profile");
        const doc = await profiles.findOne({ _id: userId });
        const before = Object.fromEntries(wanted.map(([flag]) => [flag, doc?.[flag] === true]));
        await save(userId, Object.fromEntries(wanted));
        return { before, after: Object.fromEntries(wanted) };
    };

    const change = async (userId, patch, { ban = null, byAdmin = false } = {}) => {
        if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new ApiError(400, "bad-profile");
        const set = Object.fromEntries(
            Object.entries(CLEAN)
                .filter(([key]) => Object.hasOwn(patch, key))
                .map(([key, clean]) => [key, clean(patch[key])]),
        );
        if (Object.hasOwn(patch, "name")) {
            set.name = cleanName(patch.name);
            set.slug = slugOf(set.name);
            if (RESERVED.has(set.slug)) throw new ApiError(409, "name-taken");
        }
        if (!Object.keys(set).length) return mine(userId);
        const uploads = UPLOADS.filter(({ key }) => set[key] === "photo");
        if (!byAdmin && (set.name || uploads.length)) {
            const doc = await profiles.findOne({ _id: userId }, { projection: { name: 1, nameLocked: 1, photo: 1, cover: 1 } });
            if (set.name && doc?.nameLocked && doc.name !== set.name) throw new ApiError(403, "name-locked");
            if (uploads.some(({ field }) => !doc?.[field])) throw new ApiError(404, "no-photo");
        }
        if (ban) set.bannedUntil = ban.until ?? FOREVER;
        if (set.public) {
            const doc = await profiles.findOne({ _id: userId }, { projection: { name: 1, public: 1, factsAt: 1 } });
            if (!set.name && !doc?.name) throw new ApiError(400, "needs-name");
            if (!doc?.factsAt) throw new ApiError(400, "needs-save");
            if (!doc.public) set.publicAt = new Date(now());
        }
        return save(userId, set);
    };

    const view = async (slug) => {
        const doc = await profiles.findOne({ slug, ...visibleAt(now()) });
        if (!doc?.facts) throw new ApiError(404, "no-player");
        return viewOf(doc);
    };

    const list = async ({ sort, page, search }) => {
        const field = Object.hasOwn(SORTS, sort ?? "") ? SORTS[sort] : SORTS.level;
        const words = typeof search === "string" ? slugOf(search.trim().slice(0, 20)) : "";
        const filter = { ...visibleAt(now()), unlisted: { $ne: true }, factsAt: { $exists: true }, ...(words ? { slug: { $regex: words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } } : {}) };
        const total = await profiles.countDocuments(filter);
        const pages = Math.max(1, Math.min(MOST_PAGES, Math.ceil(total / PAGE)));
        const at = Math.min(pages - 1, Math.max(0, Math.floor(Number(page)) || 0));
        const docs = await profiles
            .find(filter, { projection: { ownFacts: 0, "facts.achievements": 0, "facts.teams": 0, "facts.champions": 0, "facts.logos": 0 } })
            .sort({ [field]: -1, _id: 1 })
            .skip(at * PAGE)
            .limit(PAGE)
            .toArray();
        return { total, page: at, pages, from: at * PAGE + 1, players: docs.map(cardOf) };
    };

    const removeAll = (userId) => profiles.deleteOne({ _id: userId });

    const forAdmin = async (userId) => {
        const doc = await profiles.findOne({ _id: userId });
        return { ...mineOf(doc, "held"), ownFacts: doc?.ownFacts ?? doc?.facts ?? null, fixes: doc?.fixes ?? {}, since: doc?.createdAt ?? null };
    };

    return { setFixes, setFlags, forAdmin, mine, putFacts, change, view, list, removeAll };
};
