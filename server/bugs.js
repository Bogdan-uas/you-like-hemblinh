import { Binary, ObjectId } from "mongodb";
import { KEEP_CLOSED_MS } from "./config.js";
import { FORMATS, MOST_PIXELS, loadSharp } from "./photos.js";
import { cleanText } from "./reports.js";
import { ApiError } from "./respond.js";

const PAGE = 20;
const KINDS = ["broken", "looks", "text", "slow"];
const OUTCOMES = ["fixed", "no-bug"];
const LEAST_TEXT = 5;
const MOST_TEXT = 1000;
const MOST_OPEN = 2000;
const MOST_ERRORS = 5;
const MOST_ANSWERS = 50;
const MOST_OWN = 50;
const MOST_PICTURES = 200;
const MOST_PICTURE_BYTES = 400 * 1024;
const PICTURE_TRIES = [
    { side: 1920, quality: 75 },
    { side: 1920, quality: 50 },
    { side: 1280, quality: 50 },
    { side: 960, quality: 40 },
];
const DETAILS = { page: 200, title: 120, language: 20, screen: 40, browser: 300, version: 20 };
const MOST_ERROR_TEXT = 400;
const ID = /^[a-f0-9]{24}$/;

const cleanLine = (value, most) => cleanText(typeof value === "string" ? value.slice(0, most * 2).replace(/\s+/g, " ") : "", most);

const objectId = (value) => {
    if (!ID.test(value ?? "")) throw new ApiError(404, "no-bug");
    return new ObjectId(value);
};

const timeOf = (value) => {
    const time = new Date(typeof value === "string" ? value : NaN);
    if (Number.isNaN(time.getTime())) throw new ApiError(400, "bad-report");
    return time;
};

const drawPicture = async (text) => {
    if (typeof text !== "string") throw new ApiError(400, "bad-photo");
    const body = Buffer.from(text, "base64");
    if (!body.length) throw new ApiError(400, "bad-photo");
    const sharp = await loadSharp();
    const open = () => sharp(body, { limitInputPixels: MOST_PIXELS, failOn: "error" });
    const { format } = await open().metadata().catch(() => ({}));
    if (!FORMATS.includes(format)) throw new ApiError(400, "bad-photo");
    let drawn = null;
    for (const { side, quality } of PICTURE_TRIES) {
        drawn = await open()
            .rotate()
            .resize(side, side, { fit: "inside", withoutEnlargement: true })
            .flatten({ background: "#ffffff" })
            .webp({ quality })
            .toBuffer({ resolveWithObject: true })
            .catch(() => {
                throw new ApiError(400, "bad-photo");
            });
        if (drawn.data.length <= MOST_PICTURE_BYTES) break;
    }
    return { data: drawn.data, width: drawn.info.width, height: drawn.info.height };
};

export const ensureBugIndexes = (db) => {
    const bugs = db.collection("bugs");
    return Promise.all([bugs.createIndex({ open: 1, last: -1, at: -1 }), bugs.createIndex({ by: 1 }), bugs.createIndex({ closedAt: 1 }, { expireAfterSeconds: KEEP_CLOSED_MS / 1000 }), db.collection("bugPictures").createIndex({ closedAt: 1 }, { expireAfterSeconds: KEEP_CLOSED_MS / 1000 })]);
};

export const createBugs = ({ db, limits, now = () => Date.now() }) => {
    const bugs = db.collection("bugs");
    const pictures = db.collection("bugPictures");
    const profiles = db.collection("profiles");

    const countOpen = () => bugs.countDocuments({ open: true });
    const countFresh = () => bugs.countDocuments({ $or: [{ open: true, reviewedAt: { $exists: false } }, { asked: { $exists: true } }] });

    const isFull = (bug, mine) => (bug.answers ?? []).filter((answer) => !!answer.mine === mine).length >= MOST_ANSWERS;

    const forPlayer = ({ _id, kind, text, at, open, reviewedAt = null, outcome = null, answers = [], news = null, letter = null }) => ({ id: String(_id), kind, text, at, open, reviewedAt, outcome, answers, news, letter });

    const add = async ({ userId = null, network = null }, body) => {
        const text = cleanText(body?.text, MOST_TEXT);
        if (!KINDS.includes(body?.kind) || text.length < LEAST_TEXT) throw new ApiError(400, "bad-bug");
        const details = Object.fromEntries(Object.entries(DETAILS).map(([key, most]) => [key, cleanLine(body[key], most)]));
        const errors = (Array.isArray(body.errors) ? body.errors : []).slice(-MOST_ERRORS).map((error) => cleanLine(error, MOST_ERROR_TEXT)).filter(Boolean);
        if (userId) await limits.take("bug-user", userId);
        await limits.take("bug-network", network ?? "unknown");
        await limits.take("bug-all", "all");
        if ((await countOpen()) >= MOST_OPEN) throw new ApiError(429, "bugs-full");
        const hasPicture = body.picture != null;
        const drawn = hasPicture && (await pictures.estimatedDocumentCount()) < MOST_PICTURES ? await drawPicture(body.picture) : null;
        const _id = new ObjectId();
        const at = new Date(now());
        if (drawn) await pictures.insertOne({ _id, data: new Binary(drawn.data) });
        await bugs.insertOne({ _id, by: userId, kind: body.kind, text, ...details, errors, ...(drawn ? { picture: { width: drawn.width, height: drawn.height } } : {}), at, last: at, open: true });
        return { ok: true, ...(hasPicture ? { picture: !!drawn } : {}) };
    };

    const list = async ({ past = false, page = 0 } = {}) => {
        const filter = { open: !past };
        const at = Math.max(0, Math.floor(Number(page)) || 0);
        const [total, open, fresh, found] = await Promise.all([bugs.countDocuments(filter), countOpen(), countFresh(), bugs.find(filter).sort({ last: -1, at: -1, _id: -1 }).skip(at * PAGE).limit(PAGE).toArray()]);
        const ids = [...new Set(found.map(({ by }) => by).filter(Boolean))];
        const names = new Map((await profiles.find({ _id: { $in: ids } }, { projection: { name: 1 } }).toArray()).map(({ _id, name }) => [_id, name]));
        return { total, open, fresh, page: at, pages: Math.max(1, Math.ceil(total / PAGE)), bugs: found.map(({ _id, by, ...bug }) => ({ id: String(_id), ...bug, by: by ? { id: by, name: names.get(by) ?? null } : null })) };
    };

    const tell = async (id, set, words = "") => {
        const _id = objectId(id);
        const bug = await bugs.findOne({ _id }, { projection: { by: 1, answers: 1 } });
        if (!bug) throw new ApiError(404, "no-bug");
        const text = cleanText(words, MOST_TEXT);
        if (text && !bug.by) throw new ApiError(409, "no-reader");
        if (text && isFull(bug, false)) throw new ApiError(409, "many-answers");
        const at = new Date(now());
        const { matchedCount } = await bugs.updateOne(
            { _id, by: bug.by },
            { $set: { reviewedAt: at, ...set, ...(bug.by ? { news: at } : {}) }, ...(text ? { $push: { answers: { text, at } }, $min: { letter: at } } : {}) },
        );
        if (!matchedCount) throw new ApiError(404, "no-bug");
    };

    const review = (id) => tell(id, {});

    const answer = async (id, words) => {
        if (!cleanText(words, MOST_TEXT)) throw new ApiError(400, "no-answer");
        await tell(id, {}, words);
    };

    const reply = async (userId, { id, text: words } = {}) => {
        const _id = objectId(typeof id === "string" ? id : "");
        const text = cleanText(words, MOST_TEXT);
        if (!text) throw new ApiError(400, "no-answer");
        const bug = await bugs.findOne({ _id, by: userId });
        if (!bug) throw new ApiError(404, "no-bug");
        if (!bug.open) throw new ApiError(409, "bug-closed");
        if (isFull(bug, true)) throw new ApiError(409, "many-answers");
        await limits.take("bug-reply", userId);
        const at = new Date(now());
        const next = await bugs.findOneAndUpdate({ _id, by: userId, open: true }, { $set: { asked: at, last: at }, $push: { answers: { text, at, mine: true } } }, { returnDocument: "after" });
        if (!next) throw new ApiError(409, "bug-closed");
        return { bug: forPlayer(next) };
    };

    const heard = async (id, until) => {
        await bugs.updateOne({ _id: objectId(id), asked: { $lte: timeOf(until) } }, { $unset: { asked: "" } });
        return { fresh: await countFresh() };
    };

    const close = async (id, { outcome = null, text } = {}) => {
        if (outcome !== null && !OUTCOMES.includes(outcome)) throw new ApiError(400, "bad-report");
        const closedAt = new Date(now());
        await tell(id, { open: false, closedAt, outcome }, text);
        await pictures.updateOne({ _id: objectId(id) }, { $set: { closedAt } });
    };

    const reopen = async (id) => {
        const { matchedCount } = await bugs.updateOne({ _id: objectId(id) }, { $set: { open: true }, $unset: { closedAt: "", outcome: "" } });
        if (!matchedCount) throw new ApiError(404, "no-bug");
        await pictures.updateOne({ _id: objectId(id) }, { $unset: { closedAt: "" } });
    };

    const newsOf = async (userId) => {
        const found = await bugs.find({ by: userId, news: { $exists: true } }, { projection: { news: 1 } }).sort({ news: -1 }).toArray();
        return { count: found.length, at: found[0]?.news ?? null };
    };

    const own = async (userId) => {
        const found = await bugs.find({ by: userId }).sort({ at: -1, _id: -1 }).limit(MOST_OWN).toArray();
        return { bugs: found.map(forPlayer) };
    };

    const seen = async (userId, { id, until } = {}) => {
        const which = id === undefined ? { letter: { $exists: false } } : { _id: objectId(typeof id === "string" ? id : "") };
        await bugs.updateMany({ ...which, by: userId, news: { $lte: timeOf(until) } }, { $unset: { news: "", letter: "" } });
        return { news: await newsOf(userId) };
    };

    const readPicture = async (id) => {
        const found = await pictures.findOne({ _id: objectId(id) });
        if (!found) throw new ApiError(404, "no-photo");
        return Buffer.from(found.data.buffer);
    };

    const remove = async (id) => {
        await pictures.deleteOne({ _id: objectId(id) });
        await bugs.deleteOne({ _id: objectId(id) });
    };

    const removeAll = async (userId) => {
        const shown = await bugs.find({ by: userId, picture: { $exists: true } }, { projection: { _id: 1 } }).toArray();
        await pictures.deleteMany({ _id: { $in: shown.map(({ _id }) => _id) } });
        await bugs.deleteMany({ by: userId, open: false });
        await bugs.updateMany({ by: userId }, { $set: { by: null }, $unset: { picture: "", answers: "", news: "", letter: "", asked: "" } });
    };

    return { add, list, review, answer, reply, heard, close, newsOf, own, seen, reopen, remove, readPicture, countOpen, countFresh, removeAll };
};
