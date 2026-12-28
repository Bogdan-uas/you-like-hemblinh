import { ObjectId } from "mongodb";
import { getAuthenticatorName } from "@better-auth/passkey";
import { FRESH_CHANGE_MS, HELP_LINK_MS, LINK_MS, hasMail, isOwner } from "./config.js";
import { cleanPassword, cleanUsername, newPlaceholderEmail, realEmail, usernameKey } from "./loginRules.js";
import { ApiError } from "./respond.js";
import { checkPassword, hashCode, hashPassword, hashToken, isSame, newCode, newToken } from "./secrets.js";

const SERVICES = ["google", "discord"];
const MOST_PASSKEYS = 10;

export const wayOf = (session) => session?.way ?? "google";

export const ensureLoginIndexes = (db) =>
    Promise.all([
        db.collection("logins").createIndex({ userId: 1 }, { unique: true }),
        db.collection("loginLinks").createIndex({ until: 1 }, { expireAfterSeconds: 0 }),
        db.collection("loginLinks").createIndex({ userId: 1 }),
        db.collection("session").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        db.collection("verification").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);

export const createLogins = ({ client, db, env, bans, limits, now = () => Date.now() }) => {
    const logins = db.collection("logins");
    const links = db.collection("loginLinks");
    const users = db.collection("user");
    const accounts = db.collection("account");
    const sessions = db.collection("session");
    const passkeys = db.collection("passkey");
    const mailCodes = db.collection("mailCodes");

    const ofUser = (userId) => logins.findOne({ userId });
    const isTaken = async (name) => !!(await logins.findOne({ _id: usernameKey(name) }, { projection: { _id: 1 } }));

    const insert = async ({ userId, name, password }) => {
        const code = newCode();
        const at = new Date(now());
        const entry = { _id: usernameKey(name), userId, name, password: await hashPassword(password), code: hashCode(code), at, passwordAt: at, codeAt: at };
        try {
            await logins.insertOne(entry);
        } catch (error) {
            if (error.code === 11000) throw new ApiError(409, error.keyPattern?.userId ? "way-exists" : "name-taken");
            throw error;
        }
        await bans.follow(userId, `password:${entry._id}`);
        return code;
    };

    const triesOf = (name, network) => [
        ["login", `${network}|${name}`],
        ["login-name", name],
        ["login-network", network],
    ];

    const register = async ({ username, password }, network, createUser) => {
        const name = cleanUsername(username);
        const secret = await cleanPassword(password, name);
        await limits.take("register", network);
        if (await isTaken(name)) throw new ApiError(409, "name-taken");
        await limits.take("new-account", network);
        let user = null;
        try {
            user = await createUser({ name, email: newPlaceholderEmail(), emailVerified: false });
            return { user, name, code: await insert({ userId: user.id, name, password: secret }), askEmail: hasMail(env) };
        } catch (error) {
            if (user) await users.deleteOne({ _id: new ObjectId(user.id) });
            await limits.giveBack("new-account", network);
            throw error;
        }
    };

    const logIn = ({ username, password }, network) => {
        const name = usernameKey(username);
        return limits.guard(triesOf(name, network), async () => {
            const login = await logins.findOne({ _id: name });
            if (!(await checkPassword(password, login?.password))) throw new ApiError(401, "wrong-login");
            return login.userId;
        });
    };

    const checkOwn = async (userId, password, network) => {
        const login = await ofUser(userId);
        if (!login) throw new ApiError(409, "no-password");
        await limits.guard(triesOf(login._id, network), async () => {
            if (!(await checkPassword(password, login.password))) throw new ApiError(401, "wrong-password");
        });
        return login;
    };

    const isOwnPassword = async (userId, password) => {
        const login = await ofUser(userId);
        if (!login) throw new ApiError(409, "no-password");
        await limits.take("own-password", userId);
        const right = await checkPassword(password, login.password);
        if (right) await limits.giveBack("own-password", userId);
        return { right };
    };

    const openLink = async (userId, length, more = {}) => {
        const token = newToken();
        const until = new Date(now() + length);
        await links.deleteMany({ userId });
        await links.insertOne({ _id: hashToken(token), userId, until, ...more });
        return { token, until };
    };

    const startReset = ({ username, code }, network) => {
        const name = usernameKey(username);
        return limits.guard(triesOf(name, network), async () => {
            const login = await logins.findOne({ _id: name });
            if (typeof code !== "string" || !isSame(login?.code, hashCode(code.slice(0, 100)))) throw new ApiError(401, "wrong-code");
            const { token } = await openLink(login.userId, LINK_MS);
            return { token, minutes: LINK_MS / 60000 };
        });
    };

    const linkAfterMail = async (userId) => ({ token: (await openLink(userId, LINK_MS)).token, minutes: LINK_MS / 60000 });

    const endResets = async (userId, options) => {
        await links.deleteMany({ userId }, options);
        await mailCodes.deleteMany({ _id: `reset:${userId}` }, options);
    };

    const openHelpLink = async (userId) => {
        if (!(await ofUser(userId))) throw new ApiError(409, "no-password");
        return openLink(userId, HELP_LINK_MS, { byAdmin: true });
    };

    const stopHelpLink = async (userId) => (await links.deleteMany({ userId, byAdmin: true, until: { $gt: new Date(now()) } })).deletedCount > 0;

    const helpLinkOf = async (userId) => (await links.findOne({ userId, byAdmin: true, until: { $gt: new Date(now()) } }, { projection: { until: 1 } }))?.until ?? null;

    const linkFilter = (token) => {
        if (typeof token !== "string" || token.length > 100) throw new ApiError(410, "link-over");
        return { _id: hashToken(token), until: { $gt: new Date(now()) } };
    };

    const readLink = async (token, network) => {
        await limits.take("link", network);
        const link = await links.findOne(linkFilter(token));
        const login = link ? await ofUser(link.userId) : null;
        if (!login) throw new ApiError(410, "link-over");
        return login;
    };

    const reset = async ({ token, password }, network) => {
        const login = await readLink(token, network);
        const secret = await cleanPassword(password, login.name);
        const hash = await hashPassword(secret);
        if (!(await links.findOneAndDelete(linkFilter(token)))) throw new ApiError(410, "link-over");
        const code = newCode();
        const at = new Date(now());
        const saved = await logins.updateOne({ _id: login._id, userId: login.userId }, { $set: { password: hash, passwordAt: at, code: hashCode(code), codeAt: at } });
        if (!saved.matchedCount) throw new ApiError(410, "link-over");
        await endResets(login.userId);
        await sessions.deleteMany({ userId: new ObjectId(login.userId) });
        return { userId: login.userId, name: login.name, code };
    };

    const isFresh = (session) => now() - new Date(session.createdAt).getTime() < FRESH_CHANGE_MS;

    const needFresh = async ({ user, session }) => {
        if (!isFresh(session)) throw new ApiError(403, "login-again");
        const ban = isOwner(env, user) ? null : await bans.of({ userId: user.id, email: user.email });
        if (ban?.kind === "account") throw new ApiError(403, "banned");
    };

    const logOutOthers = (userId, { except, way = null }) => sessions.deleteMany({ userId: new ObjectId(userId), token: { $ne: except }, ...(way ? { way: way === "google" ? { $in: ["google", null] } : way } : {}) });

    const addPassword = async (login, { username, password }, network) => {
        await needFresh(login);
        const name = cleanUsername(username);
        const secret = await cleanPassword(password, name);
        await limits.take("register", network);
        if (await ofUser(login.user.id)) throw new ApiError(409, "way-exists");
        if (await isTaken(name)) throw new ApiError(409, "name-taken");
        const code = await insert({ userId: login.user.id, name, password: secret });
        return { name, code, askEmail: hasMail(env) && !realEmail(login.user.email) };
    };

    const changePassword = async (login, { current, password }, network) => {
        const { user, session } = login;
        const own = await checkOwn(user.id, current, network);
        const secret = await cleanPassword(password, own.name);
        if (await checkPassword(secret, own.password)) throw new ApiError(400, "same-password");
        await logins.updateOne({ _id: own._id, userId: user.id }, { $set: { password: await hashPassword(secret), passwordAt: new Date(now()) } });
        await endResets(user.id);
        await logOutOthers(user.id, { except: session.token });
        return { changed: true };
    };

    const replaceCode = async (login) => {
        await needFresh(login);
        const code = newCode();
        const own = await logins.findOneAndUpdate({ userId: login.user.id }, { $set: { code: hashCode(code), codeAt: new Date(now()) } });
        if (!own) throw new ApiError(409, "no-password");
        await links.deleteMany({ userId: login.user.id });
        return { name: own.name, code };
    };

    const readWays = async (userId, session = undefined) => {
        const id = new ObjectId(userId);
        const own = { userId: { $in: [id, userId] } };
        const reads = [
            () => logins.findOne({ userId }, { projection: { name: 1, passwordAt: 1, codeAt: 1, email: 1 }, session }),
            () => accounts.find({ ...own, providerId: { $in: SERVICES } }, { projection: { providerId: 1, createdAt: 1 }, session }).toArray(),
            () => passkeys.find(own, { projection: { name: 1, aaguid: 1, createdAt: 1 }, session }).sort({ createdAt: 1 }).toArray(),
        ];
        const found = [];
        if (session) for (const read of reads) found.push(await read());
        else found.push(...(await Promise.all(reads.map((read) => read()))));
        const [login, services, keys] = found;
        const of = (provider) => services.find(({ providerId }) => providerId === provider);
        return {
            google: of("google") ? { at: of("google").createdAt } : null,
            discord: of("discord") ? { at: of("discord").createdAt } : null,
            password: login ? { name: login.name, at: login.passwordAt, codeAt: login.codeAt, email: login.email ?? null } : null,
            passkeys: keys.map(({ _id, name, aaguid, createdAt }) => ({ id: String(_id), name: getAuthenticatorName(aaguid) ?? name ?? null, at: createdAt })),
        };
    };

    const countOf = ({ google, discord, password, passkeys: keys }) => [google, discord, password].filter(Boolean).length + keys.length;

    const countOthers = (userId, except) => sessions.countDocuments({ userId: new ObjectId(userId), token: { $ne: except }, expiresAt: { $gt: new Date(now()) } });

    const mayDelete = async (session, network) => isFresh(session) || !!(await bans.ofNetwork(network));

    const ways = async ({ user, session }, network) => {
        const [found, others, deletable] = await Promise.all([readWays(user.id), countOthers(user.id, session.token), mayDelete(session, network)]);
        return { ...found, others, fresh: isFresh(session), deletable, way: wayOf(session), needsGoogle: isOwner(env, user) };
    };

    const logOutRest = async ({ user, session }) => ({ loggedOut: (await logOutOthers(user.id, { except: session.token })).deletedCount });

    const nameWithoutGoogle = (user, login) => ({ email: newPlaceholderEmail(), emailVerified: false, image: null, name: login?.name ?? user.name });

    const remove = async (login, { way, id }) => {
        await needFresh(login);
        const { user, session } = login;
        if (way === "google" && isOwner(env, user)) throw new ApiError(409, "owner-needs-google");
        const userId = new ObjectId(user.id);
        const own = { userId: { $in: [userId, user.id] } };
        await client.withSession((dbSession) =>
            dbSession.withTransaction(async () => {
                const options = { session: dbSession };
                await users.updateOne({ _id: userId }, { $set: { updatedAt: new Date(now()) } }, options);
                const have = await readWays(user.id, dbSession);
                const has = way === "passkey" ? have.passkeys.some((key) => key.id === id) : ["google", "discord", "password"].includes(way) && !!have[way];
                if (!has) throw new ApiError(404, "no-way");
                if (countOf(have) < 2) throw new ApiError(409, "last-way");
                if (way === "passkey") await passkeys.deleteOne({ _id: new ObjectId(id), ...own }, options);
                else if (way === "password") await logins.deleteOne({ userId: user.id }, options);
                else await accounts.deleteMany({ ...own, providerId: way }, options);
                if (way === "google" && realEmail(user.email)) await users.updateOne({ _id: userId }, { $set: nameWithoutGoogle(user, have.password) }, options);
            }),
        );
        if (way === "password") {
            await links.deleteMany({ userId: user.id });
            await mailCodes.deleteMany({ userId: user.id });
        }
        await logOutOthers(user.id, { except: session.token, way });
        return { removed: true };
    };

    const checkAdding = async (login, way) => {
        if (!login) throw new ApiError(401, "signed-out");
        await needFresh(login);
        const have = await readWays(login.user.id);
        if (way === "passkey") {
            if (have.passkeys.length >= MOST_PASSKEYS) throw new ApiError(409, "too-many-passkeys");
        } else if (!SERVICES.includes(way) || have[way]) throw new ApiError(409, "way-exists");
    };

    const keysOf = async (userId) => {
        const id = new ObjectId(userId);
        const services = await accounts.find({ userId: { $in: [id, userId] }, providerId: { $in: SERVICES } }, { projection: { providerId: 1, accountId: 1 } }).toArray();
        const login = await logins.findOne({ userId }, { projection: { _id: 1 } });
        return [...services.map(({ providerId, accountId }) => `${providerId}:${accountId}`), ...(login ? [`password:${login._id}`] : [])];
    };

    const nameForMail = async (login) => {
        await needFresh(login);
        const own = await ofUser(login.user.id);
        if (!own) throw new ApiError(409, "no-password");
        return own.name;
    };

    const hasService = async (userId, providerId) => !!(await accounts.findOne({ userId: { $in: [new ObjectId(userId), userId] }, providerId }, { projection: { _id: 1 } }));

    const deleteOf = async (userId, options) => {
        await logins.deleteMany({ userId }, options);
        await links.deleteMany({ userId }, options);
        await mailCodes.deleteMany({ userId }, options);
        await passkeys.deleteMany({ userId: { $in: [new ObjectId(userId), userId] } }, options);
    };

    return { register, logIn, checkOwn, isOwnPassword, startReset, openHelpLink, stopHelpLink, helpLinkOf, linkAfterMail, nameForMail, readLink, reset, addPassword, changePassword, replaceCode, readWays, ways, mayDelete, logOutRest, remove, checkAdding, keysOf, hasService, deleteOf };
};
