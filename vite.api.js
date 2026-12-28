import { Readable } from "node:stream";
import { loadEnv } from "vite";

const ENV_PREFIXES = ["MONGODB_", "BETTER_AUTH_", "GOOGLE_", "DISCORD_", "MAIL_", "SAVE_LIMIT_", "ADMIN_"];

const toRequest = (req) => {
    const headers = new Headers();
    Object.entries(req.headers).forEach(([name, value]) => [value].flat().forEach((entry) => headers.append(name, entry)));
    const hasBody = !["GET", "HEAD"].includes(req.method);
    return new Request(`http://${req.headers.host}${req.originalUrl}`, {
        method: req.method,
        headers,
        ...(hasBody ? { body: Readable.toWeb(req), duplex: "half" } : {}),
    });
};

const send = async (response, res) => {
    res.statusCode = response.status;
    response.headers.forEach((value, name) => name !== "set-cookie" && res.setHeader(name, value));
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader("set-cookie", cookies);
    res.end(Buffer.from(await response.arrayBuffer()));
};

export const apiServer = (options = {}) => ({
    name: "cloud-api",
    apply: "serve",
    configureServer(server) {
        let api = null;
        const start = async () => {
            const { createApi } = await import("./server/app.js");
            const { DEV_DB_NAME } = await import("./server/config.js");
            const env = loadEnv(server.config.mode, server.config.root, ENV_PREFIXES);
            return createApi({ env, dbName: DEV_DB_NAME, baseURL: `http://localhost:${server.config.server.port ?? 5173}`, ...options });
        };
        server.middlewares.use("/api", async (req, res) => {
            try {
                api ??= start();
                await send(await (await api).handle(toRequest(req)), res);
            } catch (error) {
                console.error("Cloud request failed:", error);
                res.statusCode = 500;
                res.end();
            }
        });
    },
});
