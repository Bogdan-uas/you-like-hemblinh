import { MAIL_CODE_MS, hasMail } from "./config.js";
import { cleanEmail, realEmail } from "./loginRules.js";
import { ApiError } from "./respond.js";
import { isSame, newMailCode, signCode } from "./secrets.js";

const MOST_TRIES = 5;
const SHORTEST_ANSWER_MS = 2500;

export const ensureMailIndexes = (db) =>
    Promise.all([
        db.collection("mailCodes").createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
        db.collection("mailCodes").createIndex({ userId: 1 }),
        db.collection("logins").createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: "string" } } }),
    ]);

const evenly = async (action, ms) => {
    const waiting = new Promise((resolve) => setTimeout(resolve, ms));
    try {
        return await action();
    } finally {
        await waiting;
    }
};

export const createMailCodes = ({ db, env, mail, limits, answerMs = SHORTEST_ANSWER_MS, now = () => Date.now() }) => {
    const codes = db.collection("mailCodes");
    const logins = db.collection("logins");
    const users = db.collection("user");

    const needMail = () => {
        if (!hasMail(env)) throw new ApiError(503, "no-mail");
    };

    const sendCode = async ({ kind, userId, name, email, language }) => {
        await limits.take("mail-all", "all");
        const id = `${kind}:${userId}`;
        const code = newMailCode();
        await codes.replaceOne({ _id: id }, { userId, email, code: signCode(env.BETTER_AUTH_SECRET, `${id}:${email}`, code), tries: 0, until: new Date(now() + MAIL_CODE_MS) }, { upsert: true });
        try {
            await mail.send({ to: email, kind, name, language, code });
        } catch (error) {
            await codes.deleteOne({ _id: id });
            throw error;
        }
    };

    const spendCode = async ({ kind, userId, email = null, code }) => {
        const id = `${kind}:${userId}`;
        const entry = await codes.findOneAndUpdate({ _id: id, ...(email ? { email } : {}), until: { $gt: new Date(now()) }, tries: { $lt: MOST_TRIES } }, { $inc: { tries: 1 } });
        const typed = typeof code === "string" ? code.replace(/\D/g, "") : "";
        if (!entry || typed.length !== 8 || !isSame(entry.code, signCode(env.BETTER_AUTH_SECRET, `${id}:${entry.email}`, typed))) return null;
        const used = await codes.findOneAndDelete({ _id: id, code: entry.code });
        return used ? entry : null;
    };

    const ownersOf = async (email) => {
        const [added, user] = await Promise.all([logins.findOne({ email }, { projection: { userId: 1, name: 1 } }), users.findOne({ email, emailVerified: true }, { projection: { name: 1 } })]);
        const userId = user && realEmail(email) ? String(user._id) : null;
        const google = userId && userId !== added?.userId ? await logins.findOne({ userId }, { projection: { userId: 1, name: 1 } }) : null;
        return { owners: [added, google].filter(Boolean), withoutPassword: userId && !google && userId !== added?.userId ? { name: user.name } : null };
    };

    const askForReset = async ({ email: typed, language }, network) => {
        needMail();
        const email = cleanEmail(typed);
        await limits.take("mail-network", network);
        await limits.take("mail-address", email);
        return evenly(async () => {
            const { owners, withoutPassword } = await ownersOf(email);
            await Promise.all(owners.map(({ userId, name }) => sendCode({ kind: "reset", userId, name, email, language })));
            if (!owners.length && withoutPassword) {
                await limits.take("mail-all", "all");
                await mail.send({ to: email, kind: "none", name: withoutPassword.name, language });
            }
            return { sent: true };
        }, answerMs);
    };

    const checkReset = async ({ email: typed, code }, network) => {
        needMail();
        const email = cleanEmail(typed);
        return limits.guard([["mail-code", network], ["mail-code-address", email]], async () => {
            const { owners } = await ownersOf(email);
            for (const { userId } of owners) if (await spendCode({ kind: "reset", userId, email, code })) return userId;
            throw new ApiError(401, "wrong-mail-code");
        });
    };

    const askToConfirm = async ({ userId, name, email: typed, language }, network) => {
        needMail();
        const email = cleanEmail(typed);
        await limits.take("mail-network", network);
        await limits.take("mail-user", userId);
        await limits.take("mail-address", email);
        await sendCode({ kind: "confirm", userId, name, email, language });
        return { sent: true };
    };

    const confirm = (userId, code, network) =>
        limits.guard([["mail-code", network]], async () => {
            const entry = await spendCode({ kind: "confirm", userId, code });
            if (!entry) throw new ApiError(401, "wrong-mail-code");
            try {
                const saved = await logins.updateOne({ userId }, { $set: { email: entry.email, emailAt: new Date(now()) } });
                if (!saved.matchedCount) throw new ApiError(409, "no-password");
            } catch (error) {
                if (error.code === 11000) throw new ApiError(409, "email-taken");
                throw error;
            }
            await codes.deleteOne({ _id: `reset:${userId}` });
            return { email: entry.email };
        });

    const dropEmail = async (userId) => {
        await logins.updateOne({ userId }, { $unset: { email: "", emailAt: "" } });
        await codes.deleteMany({ userId });
        return { removed: true };
    };

    const deleteOf = (userId, options) => codes.deleteMany({ userId }, options);

    return { askForReset, checkReset, askToConfirm, confirm, dropEmail, deleteOf };
};
