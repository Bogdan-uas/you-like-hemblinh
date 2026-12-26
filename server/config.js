const REQUIRED = ["MONGODB_URI", "BETTER_AUTH_SECRET", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"];

export const DB_NAME = "you_like_gambling";
export const DEV_DB_NAME = "you_like_gambling_dev";
export const MAX_PIECE_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = MAX_PIECE_BYTES + 16 * 1024;
export const MAX_ITEMS = 20000;
export const HISTORY_SIZE = 3;
export const SAVE_FORMAT = 1;
export const ORPHAN_AGE_MS = 60 * 60 * 1000;

const DEFAULT_LIMIT_MB = 200;

export const missingSettings = (env) => REQUIRED.filter((name) => !env[name]?.trim());

export const saveLimitBytes = (env) => {
    const megabytes = Number(env.SAVE_LIMIT_MB);
    return (megabytes > 0 ? megabytes : DEFAULT_LIMIT_MB) * 1024 * 1024;
};

export const siteUrl = (env, fallback) => {
    if (env.BETTER_AUTH_URL) return env.BETTER_AUTH_URL.replace(/\/+$/, "");
    if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
    return fallback ?? "http://localhost:5173";
};
