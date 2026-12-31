import { ObjectId } from "mongodb";
import { FRESH_LOGIN_MS } from "./config.js";
import { realEmail } from "./loginRules.js";
import { wayOf } from "./logins.js";
import { ApiError } from "./respond.js";

const PAGE = 30;
const USER = /^[a-f0-9]{24}$/;
const OUTCOMES = ["fine", "done"];
const EDITABLE = ["name", "banner", "team", "teamBanner", "pins", "picture"];
const UNDO = ["edit", "numbers", "flags", "photo-hidden", "photo-shown", "ban"];

const isShown = (time) => ({ "profile.public": true, "profile.bannedUntil": { $not: { $gt: time } } });

const FILTERS = {
    all: () => ({}),
    public: isShown,
    hidden: (time) => ({ $nor: [isShown(time)] }),
    photo: () => ({ $or: [{ "profile.photo": { $exists: true } }, { "profile.cover": { $exists: true } }] }),
    corrected: () => ({ "profile.fixes": { $exists: true } }),
    banned: (time) => ({ "profile.bannedUntil": { $gt: time } }),
};

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const idOf = (value) => {
    if (!USER.test(value ?? "")) throw new ApiError(404, "no-player");
    return value;
};

const objectId = (value) => new ObjectId(idOf(value));

export const createAdmin = ({ db, saves, profiles, photos, reports, bugs, bans, log, accounts, logins, now = () => Date.now() }) => {
    const users = db.collection("user");
    const sessions = db.collection("session");

    const userOf = async (id) => {
        const user = await users.findOne({ _id: objectId(id) }, { projection: { name: 1, email: 1, createdAt: 1 } });
        if (!user) throw new ApiError(404, "no-player");
        return { id, name: user.name, email: user.email, createdAt: user.createdAt };
    };

    const players = async ({ search, filter, page }) => {
        const words = typeof search === "string" ? search.trim().slice(0, 60) : "";
        const time = new Date(now());
        const match = (Object.hasOwn(FILTERS, filter ?? "") ? FILTERS[filter] : FILTERS.all)(time);
        const word = { $regex: escaped(words), $options: "i" };
        const at = Math.max(0, Math.floor(Number(page)) || 0);
        const [result] = await users
            .aggregate([
                { $project: { name: 1, email: 1, createdAt: 1, uid: { $toString: "$_id" } } },
                { $lookup: { from: "profiles", localField: "uid", foreignField: "_id", as: "profile", pipeline: [{ $project: { name: 1, slug: 1, public: 1, picture: 1, photo: 1, bannedUntil: 1, fixes: 1, unlisted: 1, factsAt: 1, "facts.xp": 1 } }] } },
                { $set: { profile: { $first: "$profile" } } },
                ...(words ? [{ $lookup: { from: "logins", localField: "uid", foreignField: "userId", as: "login", pipeline: [{ $project: { name: 1, email: 1 } }] } }] : []),
                { $match: { $and: [match, words ? { $or: [{ name: word }, { email: word }, { "profile.name": word }, { "profile.slug": word }, { "login.name": word }, { "login.email": word }] } : {}] } },
                { $sort: { createdAt: -1, _id: 1 } },
                { $facet: { total: [{ $count: "n" }], shown: [{ $match: isShown(time) }, { $count: "n" }], list: [{ $skip: at * PAGE }, { $limit: PAGE }] } },
            ])
            .toArray();
        const total = result.total[0]?.n ?? 0;
        return {
            total,
            shown: result.shown[0]?.n ?? 0,
            page: at,
            pages: Math.max(1, Math.ceil(total / PAGE)),
            players: result.list.map(({ uid, name, email, createdAt, profile }) => ({
                id: uid,
                account: name,
                email: realEmail(email),
                createdAt,
                name: profile?.name ?? null,
                public: profile?.public === true && !(profile.bannedUntil > time),
                unlisted: profile?.unlisted === true,
                picture: profile?.picture === "photo" ? (profile.photo ? `held:${profile.photo.id}` : null) : profile?.picture ?? null,
                xp: profile?.facts?.xp ?? 0,
                at: profile?.factsAt ?? null,
                banned: profile?.bannedUntil > time,
                corrected: !!profile?.fixes,
            })),
        };
    };

    const player = async (id, adminId) => {
        const user = await userOf(id);
        const [profile, save, about, history, networks, changes, last, ways, helpLink] = await Promise.all([
            profiles.forAdmin(id),
            saves.overview(id, id === adminId),
            reports.about(id),
            bans.list({ userId: id, email: user.email }),
            bans.networksOf(id),
            log.list({ target: id }),
            sessions.find({ userId: new ObjectId(id) }).sort({ updatedAt: -1 }).limit(1).toArray(),
            logins.readWays(id),
            logins.helpLinkOf(id),
        ]);
        return {
            user: { ...user, email: realEmail(user.email) },
            ways,
            helpLink,
            isYou: id === adminId,
            profile,
            save: { current: save.current, usage: save.usage },
            reports: about,
            bans: history,
            networks: networks.map(({ text, others }) => ({ text, others })),
            log: changes.entries,
            seen: last[0]?.updatedAt ?? null,
        };
    };

    const partsOf = (profile) => Object.fromEntries(EDITABLE.map((key) => [key, profile[key]]));

    const edit = async (user, patch) => {
        const wanted = Object.fromEntries(Object.entries(patch ?? {}).filter(([key]) => EDITABLE.includes(key) && key !== "picture"));
        if (patch?.picture === null) wanted.picture = null;
        if (!Object.keys(wanted).length) throw new ApiError(400, "bad-profile");
        const before = partsOf(await profiles.mine(user.id));
        const after = partsOf(await profiles.change(user.id, wanted, { byAdmin: true }));
        const changed = Object.keys(wanted).filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
        if (!changed.length) return;
        const pick = (parts) => Object.fromEntries(changed.map((key) => [key, parts[key]]));
        await log.add({ action: "edit", target: user.id, name: after.name, before: pick(before), after: pick(after) });
    };

    const nameOf = async (id) => (await profiles.mine(id)).name;

    const setNumbers = async (user, fixes) => {
        const change = await profiles.setFixes(user.id, fixes);
        await log.add({ action: "numbers", target: user.id, name: await nameOf(user.id), ...change });
    };

    const setFlags = async (user, flags) => {
        const change = await profiles.setFlags(user.id, flags);
        await log.add({ action: "flags", target: user.id, name: await nameOf(user.id), ...change });
    };

    const changePhoto = async (user, { id, to }) => {
        if (typeof id !== "string") throw new ApiError(404, "no-photo");
        const name = await nameOf(user.id);
        if (to === "removed") {
            const kind = await photos.block(user.id, id);
            await log.add({ action: "photo-removed", target: user.id, name, after: { kind } });
            return;
        }
        if (!["hidden", "shown"].includes(to)) throw new ApiError(400, "bad-profile");
        const kind = await photos.setHidden(user.id, id, to === "hidden");
        if (!kind) throw new ApiError(404, "no-photo");
        await log.add({ action: `photo-${to}`, target: user.id, name, before: { hidden: to !== "hidden", photo: id, kind }, after: { hidden: to === "hidden", photo: id, kind } });
    };

    const addBan = async (user, body, adminNetworks) => {
        const networks = body?.network === true ? (await bans.networksOf(user.id)).map(({ network }) => network) : [];
        const allowed = networks.filter((network) => !adminNetworks.includes(network));
        const name = await nameOf(user.id);
        const ban = await bans.add({ userId: user.id, email: user.email, name, kind: body?.kind, days: body?.days, reason: body?.reason, networks: allowed, loginKeys: await logins.keysOf(user.id) });
        await log.add({ action: "ban", target: user.id, name, after: { ban: String(ban._id), kind: ban.kind, until: ban.until, reason: ban.reason, networks: allowed.length } });
        return { skipped: networks.length - allowed.length };
    };

    const lift = async (id) => {
        const ban = await bans.lift(objectId(id));
        await log.add({ action: "unban", target: ban.userId, name: ban.name, before: { ban: id, kind: ban.kind, until: ban.until, reason: ban.reason } });
    };

    const close = async (id, outcome, { user = null } = {}) => {
        if (!OUTCOMES.includes(outcome)) throw new ApiError(400, "bad-report");
        const profile = user ? await profiles.forAdmin(id) : null;
        if (outcome === "fine") for (const upload of [profile?.photo, profile?.cover].filter(Boolean)) await photos.setHidden(id, upload.id, false);
        const count = await reports.close(id, outcome);
        if (count) await log.add({ action: "reports-closed", target: id, name: profile?.name ?? null, after: { outcome, count } });
    };

    const changeHelpLink = async (user, open) => {
        if (typeof open !== "boolean") throw new ApiError(400, "bad-link");
        const name = (await nameOf(user.id)) ?? user.name;
        if (open) {
            const link = await logins.openHelpLink(user.id);
            await log.add({ action: "login-link", target: user.id, name, after: { until: link.until } });
            return { token: link.token };
        }
        if (await logins.stopHelpLink(user.id)) await log.add({ action: "login-link-stopped", target: user.id, name });
        return {};
    };

    const remove = async (user) => {
        await accounts.remove(user.id);
        await log.add({ action: "account-deleted" });
    };

    const undo = async (id) => {
        const entry = await log.take(objectId(id));
        try {
            const { action, target, before, after } = entry;
            if (!UNDO.includes(action) || !target) throw new ApiError(409, "cant-undo");
            if (action === "ban") {
                await lift(after.ban);
                return;
            }
            const user = await userOf(target);
            if (action === "edit") await edit(user, before);
            else if (action === "numbers") await setNumbers(user, before);
            else if (action === "flags") await setFlags(user, before);
            else await changePhoto(user, { id: before.photo, to: before.hidden ? "hidden" : "shown" });
        } catch (error) {
            await log.giveBack(entry._id);
            throw error;
        }
    };

    const handle = async ({ method, path, query, readBody, session, networks }) => {
        const [area, id, action] = path;
        const { user: admin, session: login } = session;
        if (wayOf(login) !== "google" || now() - new Date(login.createdAt).getTime() > FRESH_LOGIN_MS) throw new ApiError(403, "login-again");
        const route = `${method} ${area}${id ? "/:id" : ""}${action ? `/${action}` : ""}`;

        switch (route) {
            case "GET inbox":
                return { groups: await reports.inbox() };
            case "GET bugs":
                return bugs.list({ past: query.past === "1", page: query.page });
            case "GET bugs/:id/picture":
                return { photo: await bugs.readPicture(id) };
            case "POST bugs/:id/close":
                await bugs.close(id, (await readBody()) ?? {});
                return { ok: true };
            case "POST bugs/:id/review":
                await bugs.review(id);
                return { ok: true };
            case "POST bugs/:id/answer":
                await bugs.answer(id, (await readBody())?.text);
                return { ok: true };
            case "POST bugs/:id/heard":
                return bugs.heard(id, (await readBody())?.until);
            case "POST bugs/:id/reopen":
                await bugs.reopen(id);
                return { ok: true };
            case "POST bugs/:id/delete":
                await bugs.remove(id);
                return { ok: true };
            case "GET players":
                return players(query);
            case "GET players/:id":
                return player(idOf(id), admin.id);
            case "GET bans":
                return { bans: await bans.list({ past: query.past === "1" }) };
            case "GET log":
                return log.list({ page: query.page });
            case "GET photo/:id":
                return { photo: await photos.readAny(id, query.still !== undefined) };
            case "POST log/:id/undo":
                await undo(id);
                return { ok: true };
            case "POST bans/:id/lift":
                await lift(id);
                return { ok: true };
            default:
        }

        if (method !== "POST" || area !== "players" || !action) throw new ApiError(404, "not-found");
        const user = await userOf(idOf(id));
        const body = await readBody();
        const isAdmin = user.id === admin.id;
        if (isAdmin && ["ban", "delete", "link"].includes(action)) throw new ApiError(409, "own-account");
        let more = {};
        if (action === "edit") await edit(user, body);
        else if (action === "numbers") await setNumbers(user, body?.fixes);
        else if (action === "flags") await setFlags(user, body);
        else if (action === "photo") await changePhoto(user, body ?? {});
        else if (action === "ban") more = await addBan(user, body, [...networks, ...(await bans.networksOf(admin.id)).map(({ network }) => network)]);
        else if (action === "link") more = await changeHelpLink(user, body?.open);
        else if (action === "reports") await close(user.id, body?.outcome, { user });
        else if (action === "delete") {
            if (body?.id !== user.id) throw new ApiError(409, "other-account");
            await remove(user);
            return { deleted: true };
        } else throw new ApiError(404, "not-found");
        await accounts.keepOnlyIfAlive(user.id, true);
        return { ...more, player: await player(user.id, admin.id) };
    };

    return { handle };
};
