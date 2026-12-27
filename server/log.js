import { ObjectId } from "mongodb";
import { ApiError } from "./respond.js";

const PAGE = 40;
const KEEP_SECONDS = 365 * 24 * 60 * 60;

const entryOf = ({ _id, ...entry }) => ({ id: String(_id), ...entry });

export const ensureLogIndexes = (db) => {
    const log = db.collection("adminLog");
    return Promise.all([log.createIndex({ at: 1 }, { expireAfterSeconds: KEEP_SECONDS }), log.createIndex({ target: 1, at: -1 })]);
};

export const createLog = ({ db, now = () => Date.now() }) => {
    const log = db.collection("adminLog");

    const add = async ({ action, target = null, name = null, by = "admin", before = null, after = null }) => {
        const entry = { _id: new ObjectId(), at: new Date(now()), action, target, name, by, before, after, undoneAt: null };
        await log.insertOne(entry);
        return entryOf(entry);
    };

    const list = async ({ page = 0, target = null } = {}) => {
        const filter = target ? { target } : {};
        const at = Math.max(0, Math.floor(Number(page)) || 0);
        const [total, found] = await Promise.all([log.countDocuments(filter), log.find(filter).sort({ at: -1, _id: -1 }).skip(at * PAGE).limit(PAGE).toArray()]);
        return { total, page: at, pages: Math.max(1, Math.ceil(total / PAGE)), entries: found.map(entryOf) };
    };

    const take = async (id) => {
        const entry = await log.findOneAndUpdate({ _id: id, undoneAt: null }, { $set: { undoneAt: new Date(now()) } }, { returnDocument: "before" });
        if (!entry) throw new ApiError(409, "already-undone");
        return entry;
    };

    const giveBack = (id) => log.updateOne({ _id: id }, { $set: { undoneAt: null } });

    const removeAll = (userId) => log.updateMany({ target: userId }, { $set: { target: null, name: null, before: null, after: null } });

    return { add, list, take, giveBack, removeAll };
};
