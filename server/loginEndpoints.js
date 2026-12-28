import { APIError, createAuthEndpoint, getSessionFromCtx, sessionMiddleware } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import * as z from "zod";
import { networkOfRequest } from "./bans.js";
import { ApiError } from "./respond.js";

const NAMES = { 400: "BAD_REQUEST", 401: "UNAUTHORIZED", 403: "FORBIDDEN", 404: "NOT_FOUND", 409: "CONFLICT", 410: "GONE", 429: "TOO_MANY_REQUESTS", 502: "BAD_GATEWAY", 503: "SERVICE_UNAVAILABLE" };

const text = z.string().max(1000);

const networkFrom = (ctx) => (ctx.request && networkOfRequest(ctx.request)) || "unknown";

const answer = async (action) => {
    try {
        return await action();
    } catch (error) {
        if (error instanceof ApiError) throw new APIError(NAMES[error.status] ?? "BAD_REQUEST", { error: error.code, ...error.extra });
        throw error;
    }
};

export const loginEndpoints = (logins, mailCodes) => {
    const begin = async (ctx, userId) => {
        const { internalAdapter } = ctx.context;
        const before = await getSessionFromCtx(ctx).catch(() => null);
        const user = await internalAdapter.findUserById(userId);
        if (!user) throw new ApiError(401, "wrong-login");
        const session = await internalAdapter.createSession(user.id, false, { way: "password" });
        await setSessionCookie(ctx, { session, user });
        if (before?.session) await internalAdapter.deleteSession(before.session.token);
    };

    const open = (path, body, action) =>
        createAuthEndpoint(path, { method: "POST", body: z.object(body) }, (ctx) => answer(async () => ctx.json(await action(ctx, ctx.body, networkFrom(ctx)))));

    const own = (path, body, action) =>
        createAuthEndpoint(path, { method: "POST", body: z.object(body), use: [sessionMiddleware] }, (ctx) =>
            answer(async () => ctx.json(await action(ctx.context.session, ctx.body, networkFrom(ctx), ctx))),
        );

    return {
        id: "own-logins",
        endpoints: {
            passwordRegister: open("/password/register", { username: text, password: text }, async (ctx, body, network) => {
                const { user, ...recovery } = await logins.register(body, network, (data) => ctx.context.internalAdapter.createUser(data, { method: "password" }));
                await begin(ctx, user.id);
                return recovery;
            }),
            passwordSignIn: open("/password/sign-in", { username: text, password: text }, async (ctx, body, network) => {
                await begin(ctx, await logins.logIn(body, network));
                return { ok: true };
            }),
            passwordForgot: open("/password/forgot", { username: text, code: text }, (ctx, body, network) => logins.startReset(body, network)),
            passwordMail: open("/password/mail", { email: text, language: text.optional() }, (ctx, body, network) => mailCodes.askForReset(body, network)),
            passwordMailCode: open("/password/mail-code", { email: text, code: text }, async (ctx, body, network) => logins.linkAfterMail(await mailCodes.checkReset(body, network))),
            passwordLink: open("/password/link", { token: text }, async (ctx, { token }, network) => ({ name: (await logins.readLink(token, network)).name })),
            passwordReset: open("/password/reset", { token: text, password: text }, async (ctx, body, network) => {
                const { userId, name, code } = await logins.reset(body, network);
                await begin(ctx, userId);
                return { name, code };
            }),
            passwordConfirm: own("/password/confirm", { password: text }, async ({ user }, { password }, network, ctx) => {
                await logins.checkOwn(user.id, password, network);
                await begin(ctx, user.id);
                return { ok: true };
            }),
            passwordCheck: own("/password/check", { password: text }, ({ user }, { password }) => logins.isOwnPassword(user.id, password)),
            passwordAdd: own("/password/add", { username: text, password: text }, (login, body, network) => logins.addPassword(login, body, network)),
            passwordChange: own("/password/change", { current: text.optional(), password: text }, (login, body, network) => logins.changePassword(login, body, network)),
            passwordCode: own("/password/code", {}, (login) => logins.replaceCode(login)),
            passwordEmail: own("/password/email", { email: text, language: text.optional() }, async (login, body, network) => mailCodes.askToConfirm({ ...body, userId: login.user.id, name: await logins.nameForMail(login) }, network)),
            passwordEmailConfirm: own("/password/email-confirm", { code: text }, ({ user }, { code }, network) => mailCodes.confirm(user.id, code, network)),
            passwordEmailRemove: own("/password/email-remove", {}, async (login) => {
                await logins.nameForMail(login);
                return mailCodes.dropEmail(login.user.id);
            }),
            loginWays: own("/ways", {}, (login, body, network) => logins.ways(login, network)),
            loginWaysOthers: own("/ways/others", {}, (login) => logins.logOutRest(login)),
            loginWaysRemove: own("/ways/remove", { way: text, id: text.optional() }, (login, body) => logins.remove(login, body)),
        },
    };
};
