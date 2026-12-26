import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const DAY = 60 * 60 * 24;

export const createAuth = ({ client, db, env, baseURL, options = {} }) =>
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
        },
        account: { encryptOAuthTokens: true },
        session: { expiresIn: 60 * DAY, updateAge: DAY },
        onAPIError: { errorURL: `${baseURL}/?account=failed` },
        telemetry: { enabled: false },
        ...options,
    });
