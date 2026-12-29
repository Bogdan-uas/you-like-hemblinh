const REQUIRED = ["MONGODB_URI", "BETTER_AUTH_SECRET", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"];

export const DB_NAME = "you_like_gambling";
export const DEV_DB_NAME = "you_like_gambling_dev";
export const MAX_PIECE_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = MAX_PIECE_BYTES + 16 * 1024;
export const MAX_PROFILE_BYTES = 128 * 1024;
export const MAX_BUG_BYTES = 3 * 1024 * 1024;
export const MAX_ITEMS = 20000;
export const HISTORY_SIZE = 3;
export const AUTO_KEEP_MS = 12 * 60 * 60 * 1000;
export const SAVE_FORMAT = 1;
export const ORPHAN_AGE_MS = 60 * 60 * 1000;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_ANIMATION_BYTES = 4 * 1024 * 1024;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const KEEP_CLOSED_MS = 90 * DAY_MS;
export const FRESH_LOGIN_MS = 12 * 60 * 60 * 1000;
export const FRESH_CHANGE_MS = 30 * 60 * 1000;
export const LINK_MS = 15 * 60 * 1000;
export const HELP_LINK_MS = DAY_MS;
export const MAIL_CODE_MS = 15 * 60 * 1000;

const PLAYER_LIMIT_MB = 60;
const OWNER_LIMIT_MB = 200;
const MB = 1024 * 1024;

export const missingSettings = (env) => REQUIRED.filter((name) => !env[name]?.trim());

export const saveLimits = (env) => {
    const megabytes = Number(env.SAVE_LIMIT_MB);
    const owner = Math.max(megabytes || 0, OWNER_LIMIT_MB) * MB;
    if (megabytes > 0) return { limit: megabytes * MB, ownerLimit: owner };
    return { limit: env.ADMIN_EMAIL?.trim() ? PLAYER_LIMIT_MB * MB : owner, ownerLimit: owner };
};

export const hasDiscord = (env) => !!env.DISCORD_CLIENT_ID?.trim() && !!env.DISCORD_CLIENT_SECRET?.trim();

export const hasMail = (env) => !!env.MAIL_USER?.trim() && !!env.MAIL_PASSWORD?.trim();

export const isOwner = (env, user) => {
    const admin = env.ADMIN_EMAIL?.trim().toLowerCase();
    return !!admin && user?.emailVerified === true && user.email.trim().toLowerCase() === admin;
};

export const siteUrl = (env, fallback) => {
    if (env.BETTER_AUTH_URL) return env.BETTER_AUTH_URL.replace(/\/+$/, "");
    if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
    return fallback ?? "http://localhost:5173";
};
