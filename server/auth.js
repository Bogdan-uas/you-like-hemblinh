import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { passkey } from "@better-auth/passkey";
import { FRESH_CHANGE_MS, hasDiscord } from "./config.js";
import { loginEndpoints } from "./loginEndpoints.js";
import { newPlaceholderEmail } from "./loginRules.js";

const DAY = 60 * 60 * 24;

const OPEN_PATHS = /^(sign-in\/social|sign-out|link-social|error|callback\/(google|discord)|passkey\/(generate-register-options|verify-registration|generate-authenticate-options|verify-authentication)|password\/(register|sign-in|forgot|link|reset|confirm|check|add|change|code|mail|mail-code|email|email-confirm|email-remove)|ways(\/(remove|others))?)$/;

export const isOpenPath = (path) => OPEN_PATHS.test(path);

const wayFrom = (context) => {
    const path = context?.path ?? "";
    if (path.startsWith("/callback/")) return context.params?.id ?? "other";
    if (path === "/sign-in/social") return context.body?.provider ?? "other";
    return path.startsWith("/passkey/") ? "passkey" : "other";
};

const discord = (env) => ({
    clientId: env.DISCORD_CLIENT_ID,
    clientSecret: env.DISCORD_CLIENT_SECRET,
    disableDefaultScope: true,
    scope: ["identify"],
    mapProfileToUser: () => ({ email: newPlaceholderEmail(), emailVerified: false }),
});

export const createAuth = ({ client, db, env, baseURL, logins, mailCodes, bans, options = {} }) =>
    betterAuth({
        appName: "You like gambling?",
        baseURL,
        basePath: "/api/auth",
        secret: env.BETTER_AUTH_SECRET,
        database: mongodbAdapter(db, { client }),
        trustedOrigins: [baseURL],
        socialProviders: {
            google: {
                clientId: env.GOOGLE_CLIENT_ID,
                clientSecret: env.GOOGLE_CLIENT_SECRET,
                prompt: "select_account",
            },
            ...(hasDiscord(env) ? { discord: discord(env) } : {}),
        },
        account: {
            encryptOAuthTokens: true,
            accountLinking: { disableImplicitLinking: true, allowDifferentEmails: true, trustedProviders: ["google", "discord"] },
        },
        session: {
            expiresIn: 60 * DAY,
            updateAge: DAY,
            freshAge: FRESH_CHANGE_MS / 1000,
            additionalFields: { way: { type: "string", required: false, input: false } },
        },
        databaseHooks: {
            session: { create: { before: async (session, context) => ({ data: { way: session.way ?? wayFrom(context) } }) } },
            account: {
                create: {
                    before: async ({ userId, providerId }) => !(await logins.hasService(String(userId), providerId)),
                    after: async ({ userId, providerId, accountId }) => {
                        await bans.follow(String(userId), `${providerId}:${accountId}`);
                    },
                },
            },
        },
        plugins: [
            loginEndpoints(logins, mailCodes),
            passkey({
                rpID: new URL(baseURL).hostname,
                rpName: "You like gambling?",
                origin: baseURL,
                authenticatorSelection: { residentKey: "required", userVerification: "required" },
            }),
        ],
        onAPIError: { errorURL: `${baseURL}/?account=failed` },
        telemetry: { enabled: false },
        ...options,
    });
