import { MongoClient } from "mongodb";
import { DB_NAME, MAX_UPLOAD_BYTES, missingSettings, saveLimitBytes, siteUrl } from "./config.js";
import { createAccounts } from "./accounts.js";
import { createAuth } from "./auth.js";
import { ApiError, failure, json } from "./respond.js";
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

const readBody = async (request, max) => {
    if (Number(request.headers.get("content-length")) > max) throw new ApiError(413, "too-big");
    const body = Buffer.from(await request.arrayBuffer());
    if (body.length > max) throw new ApiError(413, "too-big");
    return body;
};

const readJson = async (request) => {
    const body = await readBody(request, MAX_UPLOAD_BYTES);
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
            await ensureIndexes(db);
            const auth = createAuth({ client, db, env, baseURL: siteUrl(env, baseURL), options: authOptions });
            const saves = createSaves({ db, limit: saveLimitBytes(env) });
            return { client, auth, saves, accounts: createAccounts({ client, db, saves }) };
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

        const { auth, saves, accounts } = await context();
        const session = await auth.api.getSession({ headers: request.headers });
        const userId = session?.user?.id;
        if (!userId) {
            if (route === "DELETE account" && (await accounts.isGone(last))) return json({ deleted: true });
            throw new ApiError(401, "signed-out");
        }

        const written = async (result) => {
            if (await accounts.keepOnlyIfAlive(userId, result)) return json(result);
            throw new ApiError(401, "signed-out");
        };

        switch (route) {
            case "GET overview":
                return json({ user: { id: userId, name: session.user.name, email: session.user.email }, ...(await saves.overview(userId)) });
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

    const handle = async (original) => {
        try {
            const { request, url } = restoreRequest(original);
            if (url.pathname.startsWith("/api/cloud/")) return await cloud(request, url);
            if (!url.pathname.startsWith("/api/auth/")) throw new ApiError(404, "not-found");
            if (missingSettings(env).length) throw new ApiError(503, "not-set-up");
            const { auth } = await context();
            return await auth.handler(request);
        } catch (error) {
            return failure(error);
        }
    };

    return { handle, context, close: async () => connecting && (await connecting).client.close() };
};
