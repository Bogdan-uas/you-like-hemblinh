import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { gunzip } from "node:zlib";
import { Binary, ObjectId } from "mongodb";
import { AUTO_KEEP_MS, HISTORY_SIZE, MAX_ITEMS, MAX_PIECE_BYTES, MAX_UPLOAD_BYTES, ORPHAN_AGE_MS, SAVE_FORMAT } from "./config.js";
import { ApiError } from "./respond.js";

const unzip = promisify(gunzip);
const HASH = /^[a-f0-9]{64}$/;
const KINDS = new Set(["local", "page", "hall", "seasons", "runs"]);
const DUPLICATE = 11000;

const isHash = (value) => typeof value === "string" && HASH.test(value);

const pieceId = (userId, hash) => `${userId}:${hash}`;

const refsOf = (save) => save.items.flatMap((item) => item.pieces);

const allSaves = (doc) => (doc ? [doc.current, ...(doc.history ?? [])].filter(Boolean) : []);

const cardOf = (save) => ({ revision: save.revision, at: save.at, summary: save.summary, auto: save.auto === true, ...(save.mark ? { mark: save.mark } : {}) });

const historyAfter = (doc, { auto, same }) => {
    const history = doc.history ?? [];
    if (same) return history;
    const passing = auto && doc.current.auto && history.length && doc.current.at - history[0].at < AUTO_KEEP_MS;
    return passing ? history : [doc.current, ...history].slice(0, HISTORY_SIZE);
};

const fingerprintOf = (items) => createHash("sha256").update(JSON.stringify(items)).digest("hex");

const text = (value, max) => (typeof value === "string" ? value.slice(0, max) : null);

const count = (value) => (Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0);

const cleanSummary = (summary) => ({
    level: count(summary?.level),
    xp: count(summary?.xp),
    season: count(summary?.season),
    tournaments: count(summary?.tournaments),
    runs: count(summary?.runs),
    device: text(summary?.device, 60),
});

const cleanItems = (items) => {
    if (!Array.isArray(items) || !items.length || items.length > MAX_ITEMS) throw new ApiError(400, "bad-save");
    const seen = new Set();
    return items.map((item) => {
        const { kind, key, pieces } = item ?? {};
        const keyOk = typeof key === "number" ? Number.isFinite(key) : typeof key === "string" && key.length <= 200;
        const piecesOk = Array.isArray(pieces) && pieces.length > 0 && pieces.length <= 100 && pieces.every(isHash);
        const id = `${kind}|${typeof key}|${key}`;
        if (!KINDS.has(kind) || !keyOk || !piecesOk || seen.has(id)) throw new ApiError(400, "bad-save");
        seen.add(id);
        return { kind, key, pieces };
    });
};

export const ensureIndexes = (db) =>
    Promise.all([
        db.collection("pieces").createIndex({ userId: 1, size: 1 }),
        db.collection("pieceData").createIndex({ userId: 1, _id: 1 }),
    ]);

export const createSaves = ({ db, limit, ownerLimit = limit, now = () => Date.now() }) => {
    const saves = db.collection("saves");
    const pieces = db.collection("pieces");
    const pieceData = db.collection("pieceData");

    const usageOf = async (userId, isOwner) => {
        const [sum] = await pieces.aggregate([{ $match: { userId } }, { $group: { _id: null, bytes: { $sum: "$size" } } }]).toArray();
        return { bytes: sum?.bytes ?? 0, limit: isOwner ? ownerLimit : limit };
    };

    const clean = async (userId) => {
        const before = new Date(now() - ORPHAN_AGE_MS);
        const doc = await saves.findOne({ _id: userId });
        const used = new Set(allSaves(doc).flatMap(refsOf));
        const old = await pieces.find({ userId, usedAt: { $lt: before } }, { projection: { hash: 1, dataId: 1 } }).toArray();
        for (const piece of old.filter(({ hash }) => !used.has(hash))) {
            const { deletedCount } = await pieces.deleteOne({ _id: piece._id, dataId: piece.dataId, usedAt: { $lt: before } });
            if (deletedCount) await pieceData.deleteOne({ _id: piece.dataId });
        }
        const known = new Set((await pieces.find({ userId }, { projection: { dataId: 1 } }).toArray()).map(({ dataId }) => String(dataId)));
        const stored = await pieceData.find({ userId }, { projection: { _id: 1 } }).toArray();
        const lost = stored.map(({ _id }) => _id).filter((id) => !known.has(String(id)) && id.getTimestamp() < before);
        if (lost.length) await pieceData.deleteMany({ _id: { $in: lost } });
    };

    const overview = async (userId, isOwner = false) => {
        const doc = await saves.findOne({ _id: userId }, { projection: { "current.items": 0, "history.items": 0 } });
        return {
            current: doc?.current ? cardOf(doc.current) : null,
            history: (doc?.history ?? []).map(cardOf),
            usage: await usageOf(userId, isOwner),
        };
    };

    const manifest = async (userId, revision) => {
        const save = allSaves(await saves.findOne({ _id: userId })).find((entry) => entry.revision === revision);
        if (!save) throw new ApiError(404, "no-save");
        return { format: save.format, ...cardOf(save), items: save.items };
    };

    const missing = async (userId, hashes, first) => {
        if (!Array.isArray(hashes) || hashes.length > 1000 || !hashes.every(isHash)) throw new ApiError(400, "bad-save");
        if (first) await clean(userId);
        const ids = [...new Set(hashes)].map((hash) => pieceId(userId, hash));
        await pieces.updateMany({ _id: { $in: ids } }, { $set: { usedAt: new Date(now()) } });
        const found = new Set((await pieces.find({ _id: { $in: ids } }, { projection: { hash: 1 } }).toArray()).map(({ hash }) => hash));
        return { missing: [...new Set(hashes)].filter((hash) => !found.has(hash)) };
    };

    const putPiece = async (userId, hash, body, isOwner = false) => {
        if (!HASH.test(hash)) throw new ApiError(400, "bad-save");
        if (!body.length || body.length > MAX_UPLOAD_BYTES) throw new ApiError(413, "too-big");
        const raw = await unzip(body, { maxOutputLength: MAX_PIECE_BYTES }).catch(() => null);
        if (!raw || createHash("sha256").update(raw).digest("hex") !== hash) throw new ApiError(422, "damaged");
        const { bytes, limit: space } = await usageOf(userId, isOwner);
        if (bytes + body.length > space) throw new ApiError(413, "full", { bytes, limit: space });
        const dataId = new ObjectId();
        await pieceData.insertOne({ _id: dataId, userId, data: new Binary(body) });
        const claimed = await pieces
            .updateOne(
                { _id: pieceId(userId, hash) },
                { $set: { usedAt: new Date(now()) }, $setOnInsert: { userId, hash, size: body.length, dataId } },
                { upsert: true },
            )
            .catch((error) => {
                if (error.code === DUPLICATE) return { upsertedCount: 0 };
                throw error;
            });
        if (!claimed.upsertedCount) await pieceData.deleteOne({ _id: dataId });
        return { ok: true };
    };

    const getPiece = async (userId, hash) => {
        if (!HASH.test(hash)) throw new ApiError(400, "bad-save");
        const piece = await pieces.findOne({ _id: pieceId(userId, hash) });
        const stored = piece && (await pieceData.findOne({ _id: piece.dataId, userId }));
        if (!stored) throw new ApiError(404, "no-piece");
        return Buffer.from(stored.data.buffer);
    };

    const commit = async (userId, body, isOwner = false) => {
        if (body?.format !== SAVE_FORMAT) throw new ApiError(400, "bad-save");
        const items = cleanItems(body.items);
        const fingerprint = fingerprintOf(items);
        const doc = await saves.findOne({ _id: userId });
        const revision = doc?.current?.revision ?? 0;
        if (doc?.current && body.base === revision - 1 && doc.current.fingerprint === fingerprint) return { ...(await overview(userId, isOwner)), unchanged: true };
        if (body.base !== revision) throw new ApiError(409, "conflict", { current: doc?.current ? cardOf(doc.current) : null });

        const ids = [...new Set(items.flatMap((item) => item.pieces))].map((hash) => pieceId(userId, hash));
        const { matchedCount } = await pieces.updateMany({ _id: { $in: ids } }, { $set: { usedAt: new Date(now()) } });
        if (matchedCount !== ids.length) throw new ApiError(422, "incomplete");

        const same = doc?.current?.fingerprint === fingerprint;
        const auto = body.auto === true;
        const next = { revision: revision + 1, at: new Date(now()), format: SAVE_FORMAT, auto: same ? auto && doc.current.auto === true : auto, summary: cleanSummary(body.summary), mark: text(body.mark, 40), fingerprint, items };
        if (!doc) {
            await saves.insertOne({ _id: userId, current: next, history: [] }).catch((error) => {
                throw error.code === DUPLICATE ? new ApiError(409, "conflict") : error;
            });
        } else {
            const { matchedCount: changed } = await saves.updateOne({ _id: userId, "current.revision": revision }, { $set: { current: next, history: historyAfter(doc, { auto, same }) } });
            if (!changed) throw new ApiError(409, "conflict");
        }
        await clean(userId).catch((error) => console.error("Couldn't clean up old cloud pieces:", error));
        return { ...(await overview(userId, isOwner)), unchanged: same };
    };

    const removeAll = async (userId) => {
        await saves.deleteOne({ _id: userId });
        await pieces.deleteMany({ userId });
        await pieceData.deleteMany({ userId });
    };

    return { overview, manifest, missing, putPiece, getPiece, commit, clean, removeAll };
};
