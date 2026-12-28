import { ObjectId } from "mongodb";

export const createAccounts = ({ client, db, stores, logins }) => {
    const users = db.collection("user");

    const clearData = async (userId) => {
        for (const store of stores) await store.removeAll(userId);
    };

    const exists = async (userId) => !!(await users.findOne({ _id: new ObjectId(userId) }, { projection: { _id: 1 } }));

    const isGone = async (userId) => /^[a-f0-9]{24}$/.test(userId) && !(await exists(userId));

    const remove = async (userId) => {
        const id = new ObjectId(userId);
        await clearData(userId);
        await client.withSession((session) =>
            session.withTransaction(async () => {
                await db.collection("account").deleteMany({ userId: id }, { session });
                await db.collection("session").deleteMany({ userId: id }, { session });
                await logins.deleteOf(userId, { session });
                await users.deleteOne({ _id: id }, { session });
            }),
        );
        await clearData(userId).catch((error) => console.error("Couldn't clear the last pieces of a deleted account:", error));
    };

    const keepOnlyIfAlive = async (userId, result) => {
        if (await exists(userId)) return result;
        await clearData(userId);
        return null;
    };

    return { remove, isGone, keepOnlyIfAlive };
};
