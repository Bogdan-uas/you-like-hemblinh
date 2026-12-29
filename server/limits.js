import { createHmac } from "node:crypto";
import { ApiError } from "./respond.js";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const LIMITS = {
    login: { most: 6, ms: 15 * MINUTE },
    "login-name": { most: 60, ms: HOUR },
    "login-network": { most: 60, ms: HOUR },
    register: { most: 40, ms: HOUR },
    "new-account": { most: 3, ms: 24 * HOUR },
    "own-password": { most: 20, ms: 15 * MINUTE },
    link: { most: 60, ms: HOUR },
    passkey: { most: 60, ms: HOUR },
    "photo-try": { most: 40, ms: HOUR },
    "bug-user": { most: 10, ms: 24 * HOUR },
    "bug-reply": { most: 60, ms: 24 * HOUR },
    "bug-network": { most: 15, ms: 24 * HOUR },
    "bug-all": { most: 300, ms: 24 * HOUR },
    "mail-network": { most: 12, ms: HOUR },
    "mail-address": { most: 4, ms: HOUR },
    "mail-user": { most: 8, ms: 24 * HOUR },
    "mail-all": { most: 400, ms: 24 * HOUR },
    "mail-code": { most: 30, ms: HOUR },
    "mail-code-address": { most: 15, ms: HOUR },
};

const ERRORS = { "new-account": "too-many-accounts", "mail-network": "too-many-mails", "mail-address": "too-many-mails", "mail-user": "too-many-mails", "mail-all": "mail-full", "bug-user": "too-many-bugs", "bug-network": "too-many-bugs", "bug-all": "bugs-full" };

export const ensureLimitIndexes = (db) => db.collection("tries").createIndex({ until: 1 }, { expireAfterSeconds: 0 });

export const createLimits = ({ db, secret, now = () => Date.now() }) => {
    const tries = db.collection("tries");
    const idOf = (kind, value) => createHmac("sha256", secret).update(`tries:${kind}:${value}`).digest("base64url");

    const count = async (kind, value, again = true) => {
        const time = new Date(now());
        const isRunning = { $gt: ["$until", time] };
        const change = {
            count: { $cond: [isRunning, { $add: ["$count", 1] }, 1] },
            until: { $cond: [isRunning, "$until", new Date(time.getTime() + LIMITS[kind].ms)] },
        };
        try {
            return await tries.findOneAndUpdate({ _id: idOf(kind, value) }, [{ $set: change }], { upsert: true, returnDocument: "after" });
        } catch (error) {
            if (error.code === 11000 && again) return count(kind, value, false);
            throw error;
        }
    };

    const take = async (kind, value) => {
        const { count: used, until } = await count(kind, value);
        if (used <= LIMITS[kind].most) return;
        throw new ApiError(429, ERRORS[kind] ?? "too-many-tries", { minutes: Math.max(1, Math.ceil((until.getTime() - now()) / MINUTE)) });
    };

    const giveBack = (kind, value) => tries.updateOne({ _id: idOf(kind, value), count: { $gt: 0 } }, { $inc: { count: -1 } });

    const guard = async (entries, action) => {
        for (const [kind, value] of entries) await take(kind, value);
        const result = await action();
        await Promise.all(entries.map(([kind, value]) => giveBack(kind, value)));
        return result;
    };

    return { take, giveBack, guard };
};
