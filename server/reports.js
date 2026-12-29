import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { DAY_MS, KEEP_CLOSED_MS } from "./config.js";
import { ApiError } from "./respond.js";
import { KINDS } from "./photos.js";

const DUPLICATE = 11000;
const REASONS = ["cheating", "picture", "banner", "name", "other"];
const DAILY_REPORTS = 10;
const HIDE_AFTER = 3;
const MOST_TEXT = 300;
const MOST_OPEN = 500;

export const cleanText = (value, most = MOST_TEXT) =>
    typeof value === "string"
        ? value
              .replace(/[^\P{C}\n]/gu, "")
              .replace(/\n{3,}/g, "\n\n")
              .trim()
              .slice(0, most)
        : "";

export const ensureReportIndexes = (db) => {
    const reports = db.collection("reports");
    return Promise.all([
        reports.createIndex({ reporter: 1, target: 1 }, { unique: true, partialFilterExpression: { open: true } }),
        reports.createIndex({ open: 1, at: -1 }),
        reports.createIndex({ target: 1, open: 1 }),
        reports.createIndex({ reporter: 1, at: -1 }),
        reports.createIndex({ closedAt: 1 }, { expireAfterSeconds: KEEP_CLOSED_MS / 1000 }),
    ]);
};

export const createReports = ({ db, photos, log, visible, now = () => Date.now() }) => {
    const reports = db.collection("reports");
    const profiles = db.collection("profiles");
    const pictures = db.collection("photos");

    const hideIfNeeded = async (target, kind, photo, name) => {
        if (!photo || photo.checked || photo.hidden) return;
        const reporters = await reports.distinct("reporter", { target, open: true, reason: kind, [KINDS[kind].field]: photo.id });
        if (reporters.length < HIDE_AFTER) return;
        if (await photos.setHidden(target, photo.id, true)) await log.add({ action: "photo-hidden", target, name, by: "reports", before: { hidden: false, photo: photo.id, kind }, after: { hidden: true, photo: photo.id, kind } });
    };

    const add = async (reporter, { slug, reason, text } = {}) => {
        if (!REASONS.includes(reason) || typeof slug !== "string") throw new ApiError(400, "bad-report");
        const profile = await profiles.findOne({ slug, ...visible() }, { projection: { name: 1, slug: 1, picture: 1, photo: 1, banner: 1, cover: 1 } });
        if (!profile) throw new ApiError(404, "no-player");
        if (profile._id === reporter) throw new ApiError(400, "bad-report");
        const at = new Date(now());
        if ((await reports.countDocuments({ reporter, at: { $gt: new Date(at.getTime() - DAY_MS) } })) >= DAILY_REPORTS) throw new ApiError(429, "too-many-reports");
        const shownUpload = (kind) => {
            const upload = profile[KINDS[kind].field];
            return profile[kind] === "photo" && upload && !upload.hidden ? upload : null;
        };
        const uploads = { picture: shownUpload("picture"), banner: shownUpload("banner") };
        const isAboutUpload = Object.hasOwn(uploads, reason);
        if (isAboutUpload && !uploads[reason]) throw new ApiError(400, `drawn-${reason}`);
        try {
            await reports.insertOne({ _id: new ObjectId(), reporter, target: profile._id, reason, text: cleanText(text), at, open: true, name: profile.name, slug: profile.slug, photo: uploads.picture?.id ?? null, cover: uploads.banner?.id ?? null });
        } catch (error) {
            throw error.code === DUPLICATE ? new ApiError(409, "already-reported") : error;
        }
        for (const upload of Object.values(uploads).filter(Boolean)) await photos.hold(upload.id, true);
        if (isAboutUpload) await hideIfNeeded(profile._id, reason, uploads[reason], profile.name);
        return { ok: true };
    };

    const countPlayers = async () => (await reports.distinct("target", { open: true })).length;

    const namesOf = async (ids) => new Map((await profiles.find({ _id: { $in: ids } }, { projection: { name: 1, slug: 1, photo: 1, cover: 1 } }).toArray()).map((doc) => [doc._id, doc]));

    const idsOf = ({ photo, cover }) => [photo, cover].filter(Boolean);

    const photosOf = async (list) => {
        const ids = [...new Set(list.flatMap(idsOf))];
        return new Set((await pictures.find({ _id: { $in: ids } }, { projection: { _id: 1 } }).toArray()).map(({ _id }) => _id));
    };

    const shownOf = (report, names, kept) => ({
        id: String(report._id),
        reason: report.reason,
        text: report.text,
        at: report.at,
        name: report.name,
        photo: kept.has(report.photo) ? report.photo : null,
        cover: kept.has(report.cover) ? report.cover : null,
        reporter: names.has(report.reporter) || ObjectId.isValid(report.reporter) ? { id: report.reporter, name: names.get(report.reporter)?.name ?? null } : null,
        closedAt: report.closedAt ?? null,
        outcome: report.outcome ?? null,
    });

    const inbox = async () => {
        const open = await reports.find({ open: true }).sort({ at: -1 }).limit(MOST_OPEN).toArray();
        const names = await namesOf([...new Set(open.flatMap(({ target, reporter }) => [target, reporter]))]);
        const kept = await photosOf(open);
        const groups = new Map();
        open.forEach((report) => {
            const group = groups.get(report.target) ?? groups.set(report.target, []).get(report.target);
            group.push(report);
        });
        return [...groups].map(([target, list]) => {
            const now_ = names.get(target);
            return { target, name: now_?.name ?? list[0].name, hidden: Object.keys(KINDS).filter((kind) => now_?.[KINDS[kind].field]?.hidden), at: list[0].at, reports: list.map((report) => shownOf(report, names, kept)) };
        });
    };

    const about = async (target) => {
        const list = await reports.find({ target }).sort({ open: -1, at: -1 }).limit(50).toArray();
        const names = await namesOf([...new Set(list.map(({ reporter }) => reporter))]);
        const kept = await photosOf(list);
        return list.map((report) => shownOf(report, names, kept));
    };

    const close = async (target, outcome) => {
        const open = await reports.find({ target, open: true }, { projection: { photo: 1, cover: 1 } }).toArray();
        if (!open.length) return 0;
        await reports.updateMany({ _id: { $in: open.map(({ _id }) => _id) } }, { $set: { open: false, closedAt: new Date(now()), outcome } });
        for (const id of new Set(open.flatMap(idsOf))) {
            if (!(await reports.countDocuments({ $or: [{ photo: id }, { cover: id }], open: true }))) await photos.hold(id, false);
        }
        await photos.clean(target);
        return open.length;
    };

    const removeAll = async (userId) => {
        await reports.deleteMany({ target: userId });
        await reports.deleteMany({ reporter: userId, open: false });
        const mine = await reports.find({ reporter: userId }, { projection: { _id: 1 } }).toArray();
        for (const { _id } of mine) await reports.updateOne({ _id }, { $set: { reporter: `gone-${randomBytes(8).toString("hex")}` } });
    };

    return { add, inbox, about, close, countPlayers, removeAll };
};
