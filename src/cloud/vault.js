import { VAULT_DB, inStore, withDatabase } from "./databases.js";
import { fromText, hashOf, joinText, splitText, unzip, zip } from "./codec.js";
import { KINDS } from "./collect.js";

const BACKUP = "backup";

const damaged = () => Object.assign(new Error("The save is damaged"), { code: "damaged" });

export const packItem = async ({ kind, key, text }) => {
    const pieces = splitText(text);
    return {
        kind,
        key,
        hashes: await Promise.all(pieces.map(hashOf)),
        parts: await Promise.all(pieces.map(zip)),
    };
};

export const openItem = async ({ kind, key, hashes, parts }) => {
    if (!KINDS.includes(kind) || !hashes?.length || hashes.length !== parts?.length) throw damaged();
    const pieces = await Promise.all(parts.map((part) => unzip(part).catch(() => Promise.reject(damaged()))));
    const found = await Promise.all(pieces.map(hashOf));
    if (found.some((hash, i) => hash !== hashes[i])) throw damaged();
    try {
        return { kind, key, value: fromText(joinText(pieces)) };
    } catch {
        throw damaged();
    }
};

const metaOf = (database, key) => inStore(database, "meta", "readonly", (store) => store.get(key));

export const slotInfo = (slot) => withDatabase(VAULT_DB, (database) => metaOf(database, slot));

export const backupSlot = () => withDatabase(VAULT_DB, (database) => metaOf(database, BACKUP));

export const otherSlot = (slot) => (slot === "a" ? "b" : "a");

export const freeSlot = async () => otherSlot((await backupSlot()) ?? "b");

export const backupInfo = async () => {
    const slot = await backupSlot();
    const info = slot && (await slotInfo(slot));
    return info?.complete ? { slot, ...info } : null;
};

export const fillSlot = (slot, info, fill) =>
    withDatabase(VAULT_DB, async (database) => {
        await inStore(database, "meta", "readwrite", (store) => store.delete(slot));
        await inStore(database, slot, "readwrite", (store) => store.clear());
        let count = 0;
        const put = async (index, packed) => {
            await inStore(database, slot, "readwrite", (store) => store.put(packed, index));
            count += 1;
        };
        const extra = await fill(put);
        const stored = await inStore(database, slot, "readonly", (store) => store.count());
        if (!count || stored !== count) throw new Error("The save wasn't stored completely");
        await inStore(database, "meta", "readwrite", (store) => store.put({ ...info, ...extra, count, complete: true }, slot));
        return count;
    });

export const readSlot = (slot, onItem) =>
    withDatabase(VAULT_DB, async (database) => {
        const info = await metaOf(database, slot);
        if (!info?.complete) throw damaged();
        for (let i = 0; i < info.count; i += 1) {
            const packed = await inStore(database, slot, "readonly", (store) => store.get(i));
            if (!packed) throw damaged();
            await onItem(await openItem(packed), i, info.count);
        }
    });

export const markBackup = (slot) =>
    withDatabase(VAULT_DB, async (database) => {
        await inStore(database, "meta", "readwrite", (store) => store.put(slot, BACKUP));
    });

export const emptySlot = (slot) =>
    withDatabase(VAULT_DB, async (database) => {
        await inStore(database, "meta", "readwrite", (store) => store.delete(slot));
        await inStore(database, slot, "readwrite", (store) => store.clear());
    });
