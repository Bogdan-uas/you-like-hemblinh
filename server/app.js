import { MongoClient } from "mongodb";
import { DB_NAME, MAX_ANIMATION_BYTES, MAX_BUG_BYTES, MAX_PHOTO_BYTES, MAX_PROFILE_BYTES, MAX_UPLOAD_BYTES, hasDiscord, hasMail, isOwner, missingSettings, saveLimits, siteUrl } from "./config.js";
import { createAccounts } from "./accounts.js";
import { createAdmin } from "./admin.js";
import { createAuth, isOpenPath } from "./auth.js";
import { banText, createBans, ensureBanIndexes, networkOfRequest } from "./bans.js";
import { createBugs, ensureBugIndexes } from "./bugs.js";
import { createLimits, ensureLimitIndexes } from "./limits.js";
import { createLog, ensureLogIndexes } from "./log.js";
import { realEmail } from "./loginRules.js";
import { createLogins, ensureLoginIndexes } from "./logins.js";
import { createMail } from "./mail.js";
import { createMailCodes, ensureMailIndexes } from "./mailCodes.js";
import { createPhotos, ensurePhotoIndexes } from "./photos.js";
import { createReports, ensureReportIndexes } from "./reports.js";
import { ApiError, failure, json, picture } from "./respond.js";
import { createProfiles, ensureProfileIndexes, visibleAt } from "./profiles.js";
import { createSaves, ensureIndexes } from "./saves.js";

const ROUTE_PARAM = "__route";

const requestedPath = (url) => {
    const route = url.searchParams.get(ROUTE_PARAM);
    if (route != null && /^\/api(\/index)?\/?$/.test(url.pathname)) return `/api/${route.replace(/^\/+/, "")}`;
    return url.pathname;
};

const restoreRequest = (request) => {
    const url = new URL(request.url);
    const path = requestedPath(url);
    if (path === url.pathname && !url.searchParams.has(ROUTE_PARAM)) return { request, url };
    url.pathname = path;
    url.searchParams.delete(ROUTE_PARAM);
    const init = { method: request.method, headers: request.headers, signal: request.signal };
    if (request.body) Object.assign(init, { body: request.body, duplex: "half" });
    return { request: new Request(url, init), url };
};

const decoded = (part, code = "not-found") => {
    try {
        return decodeURIComponent(part);
    } catch {
        throw new ApiError(404, code);
    }
};

const slugFrom = (part) => decoded(part, "no-player");

const readBody = async (request, max) => {
    if (Number(request.headers.get("content-length")) > max) throw new ApiError(413, "too-big");
    const body = Buffer.from(await request.arrayBuffer());
    if (body.length > max) throw new ApiError(413, "too-big");
    return body;
};

const AUTH = "/api/auth/";
const LOGIN = /^(sign-(in|up)|callback|password\/(register|sign-in|forgot|mail|mail-code|link|reset)|passkey\/verify-authentication)(\/|$)/;
const OWN_HEADER = /^(password|ways|link-social)(\/|$)/;
const PASSKEY_OPTIONS = /^passkey\/generate-(register|authenticate)-options$/;
const NEW_PASSKEY = /^passkey\/(generate-register-options|verify-registration)$/;

const readJson = async (request, max = MAX_UPLOAD_BYTES) => {
    const body = await readBody(request, max);
    try {
        return JSON.parse(body.toString("utf8"));
    } catch {
        throw new ApiError(400, "bad-save");
    }
};

export const createApi = ({ env = process.env, baseURL, authOptions, dbName = DB_NAME, isOpen = isOpenPath, openMail, mailAnswerMs } = {}) => {
    let connecting = null;

    const connect = async () => {
        const client = new MongoClient(env.MONGODB_URI, { maxPoolSize: 5, maxIdleTimeMS: 60000, serverSelectionTimeoutMS: 8000 });
        try {
            await client.connect();
            const db = client.db(dbName);
            const extras = [ensureProfileIndexes, ensurePhotoIndexes, ensureReportIndexes, ensureBugIndexes, ensureBanIndexes, ensureLogIndexes, ensureLimitIndexes, ensureLoginIndexes, ensureMailIndexes].map((ensure) => ensure(db).catch((error) => console.error("Couldn't prepare the profiles:", error)));
            await Promise.all([ensureIndexes(db), ...extras]);
            const saves = createSaves({ db, ...saveLimits(env) });
            const profiles = createProfiles({ db });
            const visible = () => visibleAt(Date.now());
            const log = createLog({ db });
            const bans = createBans({ db, secret: env.BETTER_AUTH_SECRET });
            const limits = createLimits({ db, secret: env.BETTER_AUTH_SECRET });
            const logins = createLogins({ client, db, env, bans, limits });
            const site = siteUrl(env, baseURL);
            const mailCodes = createMailCodes({ db, env, mail: createMail({ env, site, open: openMail }), limits, answerMs: mailAnswerMs });
            const auth = createAuth({ client, db, env, baseURL: site, logins, mailCodes, bans, options: authOptions });
            const photos = createPhotos({ db, limits, visible });
            const reports = createReports({ db, photos, log, visible });
            const bugs = createBugs({ db, limits });
            const accounts = createAccounts({ client, db, stores: [saves, profiles, photos, reports, bugs, bans, log], logins });
            const admin = createAdmin({ db, saves, profiles, photos, reports, bugs, bans, log, accounts, logins });
            return { client, auth, saves, profiles, photos, reports, bugs, bans, limits, logins, accounts, admin };
        } catch (error) {
            await client.close().catch(() => null);
            throw error;
        }
    };

    const context = () => {
        connecting ??= connect().catch((error) => {
            connecting = null;
            throw error;
        });
        return connecting;
    };

    const cloud = async (request, url) => {
        const route = `${request.method} ${url.pathname.slice("/api/cloud/".length).split("/")[0]}`;
        const last = decoded(url.pathname.split("/").at(-1));
        if (route === "GET status") return json({ ready: !missingSettings(env).length, discord: hasDiscord(env), mail: hasMail(env) });
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        if (request.method !== "GET" && request.headers.get("x-cloud-save") !== "1") throw new ApiError(403, "forbidden");

        const { auth, saves, profiles, photos, reports, bugs, bans, logins, accounts } = await context();
        const session = await auth.api.getSession({ headers: request.headers });
        const userId = session?.user?.id;
        if (!userId) {
            if (route === "DELETE account" && (await accounts.isGone(last))) return json({ deleted: true });
            throw new ApiError(401, "signed-out");
        }

        const isAdmin = isOwner(env, session.user);
        const ban = isAdmin ? null : await bans.of({ userId, email: session.user.email });
        const user = { id: userId, name: session.user.name || "Player", email: realEmail(session.user.email) };
        if (ban?.kind === "account" && route !== "DELETE account") throw new ApiError(403, "banned", { ban: banText(ban), user });

        const written = async (result) => {
            if (await accounts.keepOnlyIfAlive(userId, result)) return json(result);
            throw new ApiError(401, "signed-out");
        };

        const kind = route.endsWith(" cover") ? "banner" : "picture";
        const box = url.searchParams.get("box");

        switch (route) {
            case "GET overview":
                return json({ user, ...(await saves.overview(userId, isAdmin)), ban: banText(ban), news: await bugs.newsOf(userId), ...(isAdmin ? { admin: { reports: await reports.countPlayers(), bugs: await bugs.countOpen(), fresh: await bugs.countFresh() } } : {}) });
            case "GET news":
                return json({ news: await bugs.newsOf(userId) });
            case "GET bugs":
                return json(await bugs.own(userId));
            case "POST bugs":
                return json(await bugs.seen(userId, (await readJson(request, MAX_PROFILE_BYTES)) ?? {}));
            case "POST bug-reply":
                return written(await bugs.reply(userId, (await readJson(request, MAX_PROFILE_BYTES)) ?? {}));
            case "GET manifest":
                return json(await saves.manifest(userId, Number(last)));
            case "GET piece":
                return new Response(await saves.getPiece(userId, last), {
                    headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store" },
                });
            case "POST missing": {
                const body = await readJson(request);
                return json(await saves.missing(userId, body?.hashes, body?.first === true));
            }
            case "PUT piece":
                return written(await saves.putPiece(userId, last, await readBody(request, MAX_UPLOAD_BYTES), isAdmin));
            case "POST commit":
                return written(await saves.commit(userId, await readJson(request), isAdmin));
            case "GET profile":
                return json(await profiles.mine(userId));
            case "PUT profile":
                return written(await profiles.change(userId, await readJson(request, MAX_PROFILE_BYTES), { ban }));
            case "GET photo":
                return picture(await photos.readOwn(userId, last, url.searchParams.has("still")), "private, max-age=3600");
            case "PUT photo":
            case "PUT cover":
                if (ban) throw new ApiError(403, "no-uploads");
                await photos.put(userId, await readBody(request, box === null ? MAX_PHOTO_BYTES : MAX_ANIMATION_BYTES), kind, box);
                return written(await profiles.mine(userId));
            case "DELETE photo":
            case "DELETE cover":
                await photos.drop(userId, kind);
                return written(await profiles.mine(userId));
            case "POST report":
                if (ban) throw new ApiError(403, "no-reports");
                return written(await reports.add(userId, await readJson(request, MAX_PROFILE_BYTES)));
            case "PUT facts":
                return written(await profiles.putFacts(userId, await readJson(request, MAX_PROFILE_BYTES)));
            case "DELETE account": {
                if (last !== userId) throw new ApiError(409, "other-account");
                if (!(await logins.mayDelete(session.session, networkOfRequest(request)))) throw new ApiError(403, "login-again");
                await accounts.remove(userId).catch((error) => {
                    console.error("Couldn't delete an account:", error);
                    throw new ApiError(500, "delete-failed");
                });
                const signedOut = await auth.api.signOut({ headers: request.headers, asResponse: true });
                const response = json({ deleted: true });
                signedOut.headers.getSetCookie().forEach((cookie) => response.headers.append("Set-Cookie", cookie));
                return response;
            }
            default:
                throw new ApiError(404, "not-found");
        }
    };

    const players = async (request, url) => {
        if (request.method !== "GET") throw new ApiError(404, "not-found");
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        const { profiles } = await context();
        const [slug, ...rest] = url.pathname.slice("/api/players".length).split("/").filter(Boolean);
        if (rest.length) throw new ApiError(404, "not-found");
        if (slug) return json(await profiles.view(slugFrom(slug)));
        const { searchParams } = url;
        return json(await profiles.list({ sort: searchParams.get("sort"), page: searchParams.get("page"), search: searchParams.get("search") }));
    };

    const readPhoto = async (request, url) => {
        if (request.method !== "GET") throw new ApiError(404, "not-found");
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        const { photos } = await context();
        return picture(await photos.readPublic(url.pathname.slice("/api/photos/".length), url.searchParams.has("still")), "public, max-age=300, s-maxage=60");
    };

    const takeBug = async (request, url) => {
        if (request.method !== "POST" || !/^\/api\/bugs\/?$/.test(url.pathname)) throw new ApiError(404, "not-found");
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        if (request.headers.get("x-cloud-save") !== "1") throw new ApiError(403, "forbidden");
        const { auth, bugs, bans, accounts } = await context();
        const network = networkOfRequest(request);
        const session = await auth.api.getSession({ headers: request.headers });
        const userId = session?.user?.id ?? null;
        const ban = (await bans.ofNetwork(network)) ?? (userId && !isOwner(env, session.user) ? await bans.of({ userId, email: session.user.email }) : null);
        if (["network", "account"].includes(ban?.kind)) throw new ApiError(403, "no-bugs");
        const result = await bugs.add({ userId, network }, await readJson(request, MAX_BUG_BYTES));
        if (userId) await accounts.keepOnlyIfAlive(userId, result);
        return json(result);
    };

    const manage = async (request, url) => {
        if (missingSettings(env).length) throw new ApiError(404, "not-found");
        const { auth, admin } = await context();
        const session = await auth.api.getSession({ headers: request.headers });
        if (!isOwner(env, session?.user)) throw new ApiError(404, "not-found");
        if (request.method !== "GET" && request.headers.get("x-cloud-save") !== "1") throw new ApiError(403, "forbidden");
        const result = await admin.handle({
            method: request.method,
            path: url.pathname.slice("/api/admin/".length).split("/").filter(Boolean).map(slugFrom),
            query: Object.fromEntries(url.searchParams),
            readBody: () => readJson(request, MAX_PROFILE_BYTES),
            session,
            networks: [networkOfRequest(request)].filter(Boolean),
        });
        return result.photo ? picture(result.photo, "private, no-store") : json(result);
    };

    const keepOut = async (request) => {
        const { bans } = await context();
        const ban = await bans.ofNetwork(networkOfRequest(request));
        if (!ban) return null;
        if (request.method !== "GET") throw new ApiError(403, "network-banned", { ban: banText(ban) });
        return new Response(null, { status: 302, headers: { Location: `${siteUrl(env, baseURL)}/?account=banned`, "Cache-Control": "no-store" } });
    };

    const signIn = async (request, path) => {
        if (!isOpen(path)) throw new ApiError(404, "not-found");
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        if (OWN_HEADER.test(path) && request.headers.get("x-cloud-save") !== "1") throw new ApiError(403, "forbidden");
        const { auth, limits, logins } = await context();
        const refused = LOGIN.test(path) ? await keepOut(request) : null;
        if (refused) return refused;
        if (PASSKEY_OPTIONS.test(path)) await limits.take("passkey", networkOfRequest(request) ?? "unknown");
        const adds = path === "link-social" ? (await readJson(request.clone(), MAX_PROFILE_BYTES))?.provider : NEW_PASSKEY.test(path) ? "passkey" : null;
        if (adds !== null) await logins.checkAdding(await auth.api.getSession({ headers: request.headers }), adds);
        return auth.handler(request);
    };

    const handle = async (original) => {
        try {
            const { request, url } = restoreRequest(original);
            if (url.pathname.startsWith("/api/cloud/")) return await cloud(request, url);
            if (/^\/api\/players(\/|$)/.test(url.pathname)) return await players(request, url);
            if (url.pathname.startsWith("/api/photos/")) return await readPhoto(request, url);
            if (/^\/api\/bugs(\/|$)/.test(url.pathname)) return await takeBug(request, url);
            if (url.pathname.startsWith("/api/admin/")) return await manage(request, url);
            if (url.pathname.startsWith(AUTH)) return await signIn(request, url.pathname.slice(AUTH.length));
            throw new ApiError(404, "not-found");
        } catch (error) {
            return failure(error);
        }
    };

    return { handle, context, close: async () => connecting && (await connecting).client.close() };
};
