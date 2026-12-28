import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { ObjectId } from "mongodb";
import { DAY_MS, KEEP_CLOSED_MS } from "./config.js";
import { ApiError } from "./respond.js";

const KINDS = ["profile", "account"];
const DAYS = [0, 1, 7, 30];
const MOST_NETWORK_DAYS = 30;
const RECENT_LOGINS_MS = 30 * DAY_MS;

export const FOREVER = new Date("9999-12-31T00:00:00Z");

const groupsOf = (address) => {
    const [left, right] = address.split("::");
    const first = left ? left.split(":") : [];
    const last = right ? right.split(":") : [];
    const zeros = right === undefined ? [] : Array(Math.max(0, 8 - first.length - last.length)).fill("0");
    return [...first, ...zeros, ...last].map((group) => Number.parseInt(group, 16).toString(16));
};

export const networkOf = (value) => {
    const address = value?.trim().split("%")[0].toLowerCase() ?? "";
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(address)?.[1] ?? address;
    if (isIP(mapped) === 4) return mapped;
    return isIP(mapped) === 6 ? groupsOf(mapped).slice(0, 4).join(":") : null;
};

export const networkOfRequest = (request) => {
    const { headers } = request;
    return networkOf(headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]);
};

const maskOf = (network) => (network.includes(".") ? network.split(".").slice(0, 2).join(".") + ".x.x" : network.split(":").slice(0, 2).join(":") + ":x:x");

export const cleanReason = (value) => {
    const reason = typeof value === "string" ? value.replace(/[\p{C}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/g, " ").trim() : "";
    if (reason.length < 3 || reason.length > 200) throw new ApiError(400, "bad-reason");
    return reason;
};

export const banText = (ban) => (ban ? { kind: ban.kind, reason: ban.reason, at: ban.at, until: ban.until } : null);

export const ensureBanIndexes = (db) => {
    const bans = db.collection("bans");
    return Promise.all([
        bans.createIndex({ userId: 1 }),
        bans.createIndex({ emailKey: 1 }),
        bans.createIndex({ networkKey: 1 }),
        bans.createIndex({ loginKeys: 1 }),
        bans.createIndex({ others: 1 }),
        bans.createIndex({ purgeAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
};

export const createBans = ({ db, secret, now = () => Date.now() }) => {
    const bans = db.collection("bans");
    const profiles = db.collection("profiles");
    const sessions = db.collection("session");

    const keyOf = (kind, value) => createHmac("sha256", secret).update(`${kind}:${value}`).digest("hex");
    const emailKeyOf = (email) => keyOf("email", email.trim().toLowerCase());
    const running = () => ({ endedAt: null, $or: [{ until: null }, { until: { $gt: new Date(now()) } }] });

    const of = async ({ userId, email }) => {
        const found = await bans.find({ kind: { $in: KINDS }, $and: [running(), { $or: [{ userId }, { others: userId }, { emailKey: emailKeyOf(email) }] }] }).toArray();
        return found.find(({ kind }) => kind === "account") ?? found[0] ?? null;
    };

    const follow = (userId, loginKey) => bans.updateMany({ loginKeys: keyOf("login", loginKey), userId: { $ne: userId }, ...running() }, { $addToSet: { others: userId } });

    const ofNetwork = async (network) => (network ? bans.findOne({ kind: "network", networkKey: keyOf("network", network), ...running() }) : null);

    const markProfile = async (userId, ban) => {
        const until = ban ? ban.until ?? FOREVER : null;
        await profiles.updateOne({ _id: userId }, until ? { $set: { bannedUntil: until } } : { $unset: { bannedUntil: "" } });
    };

    const networksOf = async (userId) => {
        const id = new ObjectId(userId);
        const since = new Date(now() - RECENT_LOGINS_MS);
        const own = await sessions.find({ userId: id, updatedAt: { $gt: since } }, { projection: { ipAddress: 1 } }).toArray();
        const networks = [...new Set(own.map(({ ipAddress }) => networkOf(ipAddress)).filter(Boolean))];
        if (!networks.length) return [];
        const others = await sessions.find({ userId: { $ne: id }, updatedAt: { $gt: since } }, { projection: { ipAddress: 1, userId: 1 } }).toArray();
        return networks.map((network) => ({
            network,
            text: maskOf(network),
            others: new Set(others.filter(({ ipAddress }) => networkOf(ipAddress) === network).map(({ userId: other }) => String(other))).size,
        }));
    };

    const end = async (filter) => {
        const at = new Date(now());
        await bans.updateMany({ ...filter, endedAt: null }, { $set: { endedAt: at, purgeAt: new Date(at.getTime() + KEEP_CLOSED_MS) } });
    };

    const add = async ({ userId, email, name, kind, days, reason, networks = [], loginKeys = [] }) => {
        if (!KINDS.includes(kind) || !DAYS.includes(days)) throw new ApiError(400, "bad-ban");
        const text = cleanReason(reason);
        const at = new Date(now());
        const untilOf = (length) => (length ? new Date(at.getTime() + length * DAY_MS) : null);
        const entry = (more, until) => ({ _id: new ObjectId(), userId, name, reason: text, at, until, endedAt: null, purgeAt: until ? new Date(until.getTime() + KEEP_CLOSED_MS) : null, ...more });
        const main = entry({ kind, emailKey: emailKeyOf(email), loginKeys: loginKeys.map((key) => keyOf("login", key)) }, untilOf(days));
        const extra = networks.map((network) => entry({ kind: "network", networkKey: keyOf("network", network), text: maskOf(network) }, untilOf(days || MOST_NETWORK_DAYS)));
        await end({ $or: [{ userId }, { others: userId }, { emailKey: main.emailKey }] });
        await bans.insertMany([main, ...extra]);
        await markProfile(userId, main);
        return main;
    };

    const lift = async (id) => {
        const ban = await bans.findOne({ _id: id, endedAt: null });
        if (!ban) throw new ApiError(404, "no-ban");
        await end({ _id: id });
        if (ban.kind !== "network") await markProfile(ban.userId, null);
        return ban;
    };

    const list = async ({ past = false, userId = null, email = null } = {}) => {
        const time = new Date(now());
        const filter = userId ? { $or: [{ userId }, { others: userId }, { emailKey: emailKeyOf(email) }] } : past ? { $or: [{ endedAt: { $ne: null } }, { until: { $ne: null, $lte: time } }] } : running();
        const found = await bans.find(filter, { projection: { emailKey: 0, networkKey: 0, loginKeys: 0, others: 0, purgeAt: 0 } }).sort({ at: -1 }).limit(200).toArray();
        return found.map(({ _id, ...ban }) => ({ id: String(_id), ...ban, active: !ban.endedAt && (!ban.until || ban.until > time) }));
    };

    const removeAll = async (userId) => {
        await bans.updateMany({ userId }, { $set: { userId: null, name: null } });
        await bans.updateMany({ others: userId }, { $pull: { others: userId } });
    };

    return { of, follow, ofNetwork, networksOf, add, lift, list, removeAll };
};
