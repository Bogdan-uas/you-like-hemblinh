import { MongoClient } from "mongodb";
import { DB_NAME, MAX_ANIMATION_BYTES, MAX_PHOTO_BYTES, MAX_PROFILE_BYTES, MAX_UPLOAD_BYTES, isAdmin, missingSettings, saveLimitBytes, siteUrl } from "./config.js";
import { createAccounts } from "./accounts.js";
import { createAdmin } from "./admin.js";
import { createAuth } from "./auth.js";
import { banText, createBans, ensureBanIndexes, networkOfRequest } from "./bans.js";
import { createLog, ensureLogIndexes } from "./log.js";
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

const slugFrom = (part) => {
    try {
        return decodeURIComponent(part);
    } catch {
        throw new ApiError(404, "no-player");
    }
};

const readBody = async (request, max) => {
    if (Number(request.headers.get("content-length")) > max) throw new ApiError(413, "too-big");
    const body = Buffer.from(await request.arrayBuffer());
    if (body.length > max) throw new ApiError(413, "too-big");
    return body;
};

const LOGIN = /^\/api\/auth\/(sign-in|sign-up|callback)(\/|$)/;

const readJson = async (request, max = MAX_UPLOAD_BYTES) => {
    const body = await readBody(request, max);
    try {
        return JSON.parse(body.toString("utf8"));
    } catch {
        throw new ApiError(400, "bad-save");
    }
};

export const createApi = ({ env = process.env, baseURL, authOptions, dbName = DB_NAME } = {}) => {
    let connecting = null;

    const connect = async () => {
        const client = new MongoClient(env.MONGODB_URI, { maxPoolSize: 5, maxIdleTimeMS: 60000, serverSelectionTimeoutMS: 8000 });
        try {
            await client.connect();
            const db = client.db(dbName);
            const extras = [ensureProfileIndexes, ensurePhotoIndexes, ensureReportIndexes, ensureBanIndexes, ensureLogIndexes].map((ensure) => ensure(db).catch((error) => console.error("Couldn't prepare the profiles:", error)));
            await Promise.all([ensureIndexes(db), ...extras]);
            const auth = createAuth({ client, db, env, baseURL: siteUrl(env, baseURL), options: authOptions });
            const saves = createSaves({ db, limit: saveLimitBytes(env) });
            const profiles = createProfiles({ db });
            const visible = () => visibleAt(Date.now());
            const log = createLog({ db });
            const bans = createBans({ db, secret: env.BETTER_AUTH_SECRET });
            const photos = createPhotos({ db, visible });
            const reports = createReports({ db, photos, log, visible });
            const accounts = createAccounts({ client, db, stores: [saves, profiles, photos, reports, bans, log] });
            const admin = createAdmin({ db, saves, profiles, photos, reports, bans, log, accounts });
            return { client, auth, saves, profiles, photos, reports, bans, accounts, admin };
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
        const last = decodeURIComponent(url.pathname.split("/").at(-1));
        if (route === "GET status") return json({ ready: !missingSettings(env).length });
        if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
        if (request.method !== "GET" && request.headers.get("x-cloud-save") !== "1") throw new ApiError(403, "forbidden");

        const { auth, saves, profiles, photos, reports, bans, accounts } = await context();
        const session = await auth.api.getSession({ headers: request.headers });
        const userId = session?.user?.id;
        if (!userId) {
            if (route === "DELETE account" && (await accounts.isGone(last))) return json({ deleted: true });
            throw new ApiError(401, "signed-out");
        }

        const isOwner = isAdmin(env, session.user);
        const ban = isOwner ? null : await bans.of({ userId, email: session.user.email });
        const user = { id: userId, name: session.user.name, email: session.user.email };
        if (ban?.kind === "account" && route !== "DELETE account") throw new ApiError(403, "banned", { ban: banText(ban), user });

        const written = async (result) => {
            if (await accounts.keepOnlyIfAlive(userId, result)) return json(result);
            throw new ApiError(401, "signed-out");
        };

        const kind = route.endsWith(" cover") ? "banner" : "picture";
        const box = url.searchParams.get("box");

        switch (route) {
            case "GET overview":
                return json({ user, ...(await saves.overview(userId)), ban: banText(ban), ...(isOwner ? { admin: { reports: await reports.countPlayers() } } : {}) });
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
                return written(await saves.putPiece(userId, last, await readBody(request, MAX_UPLOAD_BYTES)));
            case "POST commit":
                return written(await saves.commit(userId, await readJson(request)));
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

    const manage = async (request, url) => {
        if (missingSettings(env).length) throw new ApiError(404, "not-found");
        const { auth, admin } = await context();
        const session = await auth.api.getSession({ headers: request.headers });
        if (!isAdmin(env, session?.user)) throw new ApiError(404, "not-found");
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

    const handle = async (original) => {
        try {
            const { request, url } = restoreRequest(original);
            if (url.pathname.startsWith("/api/cloud/")) return await cloud(request, url);
            if (/^\/api\/players(\/|$)/.test(url.pathname)) return await players(request, url);
            if (url.pathname.startsWith("/api/photos/")) return await readPhoto(request, url);
            if (url.pathname.startsWith("/api/admin/")) return await manage(request, url);
            if (!url.pathname.startsWith("/api/auth/")) throw new ApiError(404, "not-found");
            if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
            const { auth } = await context();
            const refused = LOGIN.test(url.pathname) ? await keepOut(request) : null;
            return refused ?? (await auth.handler(request));
        } catch (error) {
            return failure(error);
        }
    };

    return { handle, context, close: async () => connecting && (await connecting).client.close() };
};
