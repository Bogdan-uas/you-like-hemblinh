import { createHash, randomBytes } from "node:crypto";
import { Binary } from "mongodb";
import { DAY_MS } from "./config.js";
import { ApiError } from "./respond.js";

const ID = /^[a-f0-9]{32}$/;
const DUPLICATE = 11000;
export const FORMATS = ["jpeg", "png", "webp"];
const MOVING_FORMATS = ["gif", "webp"];
export const MOST_PIXELS = 4096 * 4096;
const MOST_MOVING_PIXELS = 300 * 1000 * 1000;
const MOST_FRAMES = 300;
const MOST_MS = 15000;
const MOST_MOVING_BYTES = 2 * 1024 * 1024;
const TRIES = [
    { quality: 75, scale: 1 },
    { quality: 60, scale: 0.85 },
    { quality: 50, scale: 0.65 },
    { quality: 40, scale: 0.45 },
];
const DAILY_PHOTOS = 10;
const UNUSED_MS = 10 * 60 * 1000;
const LIKENESS = 10;
const PLAIN = 12;

export const KINDS = {
    picture: { field: "photo", uploads: "uploads", width: 384, height: 384, least: [48, 48], small: "small-photo" },
    banner: { field: "cover", uploads: "coverUploads", width: 1536, height: 320, least: [400, 100], small: "small-banner" },
};

const FIELDS = Object.values(KINDS).map(({ field }) => field);

const kindOf = (photo) => (photo.kind === "banner" ? "banner" : "picture");

const signsOf = (pixels, width, height, next) => {
    let bits = "";
    for (let y = 0; y < 8; y += 1) for (let x = 0; x < 8; x += 1) bits += pixels[y * width + x] < pixels[next(y, x, width)] ? "1" : "0";
    return bits;
};

const lookOf = async (sharp, data, page = 0) => {
    const grey = (width, height) => sharp(data, { page }).greyscale().resize(width, height, { fit: "fill" }).raw().toBuffer();
    const [wide, tall] = await Promise.all([grey(9, 8), grey(8, 9)]);
    return signsOf(wide, 9, 8, (y, x, width) => y * width + x + 1) + signsOf(tall, 8, 9, (y, x, width) => (y + 1) * width + x);
};

const isPlain = (look) => {
    const ones = look.split("1").length - 1;
    return ones < PLAIN || ones > look.length - PLAIN;
};

const isNear = (a, b) => !isPlain(a) && !isPlain(b) && [...a].filter((bit, i) => bit !== b[i]).length <= LIKENESS;

const looksOf = ({ look, looks }) => looks ?? [look];

const isAlike = (a, b) => a.hash === b.hash || looksOf(a).some((one) => looksOf(b).some((other) => isNear(one, other)));

const hashOf = (data) => createHash("sha256").update(data).digest("hex");

export const loadSharp = async () => {
    const { default: sharp } = await import("sharp");
    sharp.cache(false);
    return sharp;
};

const refuse = (code) => () => {
    throw new ApiError(400, code);
};

const draw = async (body, { width: wide, height: tall, least, small }) => {
    const sharp = await loadSharp();
    const open = () => sharp(body, { limitInputPixels: MOST_PIXELS, failOn: "error" });
    const { format, width, height } = await open().metadata().catch(() => ({}));
    if (!FORMATS.includes(format)) throw new ApiError(400, "bad-photo");
    if (Math.max(width, height) < least[0] || Math.min(width, height) < least[1]) throw new ApiError(400, small);
    const data = await open()
        .rotate()
        .resize(wide, tall, { fit: "cover" })
        .flatten({ background: "#ffffff" })
        .webp({ quality: 84 })
        .toBuffer()
        .catch(refuse("bad-photo"));
    return { data, hash: hashOf(data), look: await lookOf(sharp, data) };
};

const boxOf = (text) => {
    const parts = text.split(",").map(Number);
    const [left, top, across, down] = parts;
    if (parts.length !== 4 || !parts.every((part) => part >= 0 && part <= 1) || !across || !down) throw new ApiError(400, "bad-photo");
    return { left, top, across, down };
};

const lengthOf = (delays = []) => delays.reduce((sum, delay) => sum + (delay > 10 ? delay : 100), 0);

const drawMoving = async (body, { width: wide, height: tall, least, small }, text) => {
    const box = boxOf(text);
    const sharp = await loadSharp();
    const open = () => sharp(body, { animated: true, limitInputPixels: MOST_MOVING_PIXELS, failOn: "error" });
    const { format, width, height, pageHeight = height, pages = 1, delay } = await open().metadata().catch(refuse("bad-photo"));
    if (!MOVING_FORMATS.includes(format)) throw new ApiError(400, "bad-photo");
    if (width < least[0] || pageHeight < least[1]) throw new ApiError(400, small);
    if (pages > MOST_FRAMES || lengthOf(delay) > MOST_MS) throw new ApiError(400, "long-animation");
    if (width * pageHeight * pages > MOST_MOVING_PIXELS) throw new ApiError(400, "heavy-animation");
    const left = Math.min(width - 1, Math.round(box.left * width));
    const top = Math.min(pageHeight - 1, Math.round(box.top * pageHeight));
    const part = {
        left,
        top,
        width: Math.min(width - left, Math.max(1, Math.round(box.across * width))),
        height: Math.min(pageHeight - top, Math.max(1, Math.round(box.down * pageHeight))),
    };
    const most = Math.min(wide, part.width);
    let data = null;
    for (let at = 0; at < TRIES.length; at += at < 2 && data.length > 2 * MOST_MOVING_BYTES ? 2 : 1) {
        const { quality, scale } = TRIES[at];
        const across = Math.max(1, Math.round(most * scale));
        data = await open()
            .extract(part)
            .resize(across, Math.max(1, Math.round((across * tall) / wide)), { fit: "fill" })
            .flatten({ background: "#ffffff" })
            .webp({ quality, effort: 2 })
            .toBuffer()
            .catch(refuse("bad-photo"));
        if (data.length <= MOST_MOVING_BYTES) break;
    }
    if (data.length > MOST_MOVING_BYTES) throw new ApiError(400, "heavy-animation");
    const { pages: kept = 1 } = await sharp(data).metadata();
    const looks = [];
    for (const page of new Set([0, 0.25, 0.5, 0.75].map((share) => Math.floor(share * kept)))) looks.push(await lookOf(sharp, data, page));
    return { data, still: await sharp(data).webp({ quality: 84 }).toBuffer(), hash: hashOf(data), look: looks[0], looks };
};

export const ensurePhotoIndexes = (db) => db.collection("photos").createIndex({ userId: 1 });

export const createPhotos = ({ db, limits, visible, now = () => Date.now() }) => {
    const photos = db.collection("photos");
    const profiles = db.collection("profiles");
    const blocked = db.collection("blockedPhotos");

    const clean = async (userId) => {
        const doc = await profiles.findOne({ _id: userId }, { projection: { photo: 1, cover: 1 } });
        await photos.deleteMany({ userId, _id: { $nin: FIELDS.map((field) => doc?.[field]?.id ?? null) }, held: { $ne: true }, newSince: { $not: { $gt: new Date(now() - UNUSED_MS) } } });
    };

    const ensureProfile = (userId, at) =>
        profiles.updateOne({ _id: userId }, { $setOnInsert: { createdAt: at } }, { upsert: true }).catch((error) => {
            if (error.code !== DUPLICATE) throw error;
        });

    const claim = async (userId, kind, id, at) => {
        const { field, uploads } = KINDS[kind];
        const recent = { $filter: { input: { $ifNull: [`$${uploads}`, []] }, cond: { $gt: ["$$this", new Date(at.getTime() - DAY_MS)] } } };
        await ensureProfile(userId, at);
        const { matchedCount } = await profiles.updateOne({ _id: userId, $expr: { $lt: [{ $size: recent }, DAILY_PHOTOS] } }, [{ $set: { [uploads]: { $concatArrays: [recent, [at]] } } }, { $unset: field }, { $set: { [field]: { id, at }, [kind]: "photo" } }]);
        return matchedCount > 0;
    };

    const put = async (userId, body, kind = "picture", box = null) => {
        const { uploads } = KINDS[kind];
        const profile = await profiles.findOne({ _id: userId }, { projection: { noUploads: 1, [uploads]: 1 } });
        if (profile?.noUploads) throw new ApiError(403, "no-uploads");
        await limits.take("photo-try", userId);
        const at = new Date(now());
        if ((profile?.[uploads] ?? []).filter((time) => at - time < DAY_MS).length >= DAILY_PHOTOS) throw new ApiError(429, "too-many-photos");
        const drawn = await (box === null ? draw(body, KINDS[kind]) : drawMoving(body, KINDS[kind], box));
        const never = await blocked.find({}, { projection: { look: 1, looks: 1 } }).toArray();
        if (never.some(({ _id, look, looks }) => isAlike(drawn, { hash: _id, look, looks }))) throw new ApiError(403, "photo-blocked");
        const waiting = await photos.find({ userId, hidden: true }, { projection: { hash: 1, look: 1, looks: 1 } }).toArray();
        if (waiting.some((photo) => isAlike(drawn, photo))) throw new ApiError(403, "photo-waiting");
        const id = randomBytes(16).toString("hex");
        await photos.insertOne({ _id: id, userId, kind, data: new Binary(drawn.data), hash: drawn.hash, look: drawn.look, ...(drawn.still ? { still: new Binary(drawn.still), looks: drawn.looks } : {}), at, newSince: at });
        if (!(await claim(userId, kind, id, at))) {
            await photos.deleteOne({ _id: id });
            throw new ApiError(429, "too-many-photos");
        }
        await photos.updateOne({ _id: id }, { $unset: { newSince: "" } });
        await clean(userId);
    };

    const drop = async (userId, kind = "picture") => {
        const { field } = KINDS[kind];
        const doc = await profiles.findOneAndUpdate({ _id: userId }, { $unset: { [field]: "" } }, { returnDocument: "before" });
        if (doc?.[kind] === "photo") await profiles.updateOne({ _id: userId, [kind]: "photo", [field]: { $exists: false } }, { $set: { [kind]: null } });
        await clean(userId);
    };

    const setHidden = async (userId, id, hidden) => {
        const photo = await photos.findOneAndUpdate({ _id: id, userId }, { $set: { hidden } }, { projection: { kind: 1 } });
        if (!photo) return null;
        const kind = kindOf(photo);
        const { field } = KINDS[kind];
        const { matchedCount } = await profiles.updateOne({ _id: userId, [`${field}.id`]: id }, { $set: { [`${field}.hidden`]: hidden, ...(hidden ? {} : { [`${field}.checked`]: true }) } });
        return matchedCount > 0 ? kind : null;
    };

    const block = async (userId, id) => {
        const photo = await photos.findOne({ _id: id, userId }, { projection: { hash: 1, look: 1, looks: 1, kind: 1 } });
        if (!photo) throw new ApiError(404, "no-photo");
        const kind = kindOf(photo);
        const { field } = KINDS[kind];
        await blocked.updateOne({ _id: photo.hash }, { $set: { look: photo.look, ...(photo.looks ? { looks: photo.looks } : {}), at: new Date(now()) } }, { upsert: true });
        const doc = await profiles.findOne({ _id: userId }, { projection: { [field]: 1 } });
        if (doc?.[field]?.id === id) await drop(userId, kind);
        await photos.deleteOne({ _id: id });
        return kind;
    };

    const hold = (id, held) => photos.updateOne({ _id: id }, { $set: { held } });

    const find = async (filter, still) => {
        const projection = { userId: 1, kind: 1, data: still ? { $ifNull: ["$still", "$data"] } : 1 };
        const photo = ID.test(filter._id) ? await photos.findOne(filter, { projection }) : null;
        if (!photo) throw new ApiError(404, "no-photo");
        return photo;
    };

    const read = async (filter, still) => Buffer.from((await find(filter, still)).data.buffer);

    const readPublic = async (id, still = false) => {
        const photo = await find({ _id: id }, still);
        const kind = kindOf(photo);
        const { field } = KINDS[kind];
        const shown = await profiles.findOne({ _id: photo.userId, [`${field}.id`]: id, [`${field}.hidden`]: { $ne: true }, [kind]: "photo", ...visible() }, { projection: { _id: 1 } });
        if (!shown) throw new ApiError(404, "no-photo");
        return Buffer.from(photo.data.buffer);
    };

    const removeAll = (userId) => photos.deleteMany({ userId });

    return { put, drop, setHidden, block, hold, clean, readPublic, readOwn: (userId, id, still = false) => read({ _id: id, userId }, still), readAny: (id, still = false) => read({ _id: id }, still), removeAll };
};
