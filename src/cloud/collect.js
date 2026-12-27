import { HALL_DB, RUNS_DB, inStore, openDatabase } from "./databases.js";
import { toText } from "./codec.js";

const SEASONS_PER_ITEM = 50;
const RUNS_PER_ITEM = 100;

export const KINDS = ["local", "page", "hall", "seasons", "runs"];

const groups = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

const keysIn = (database, store) => inStore(database, store, "readonly", (target) => target.getAllKeys());

export const readRecordKeys = async () => {
    const hall = await openDatabase(HALL_DB);
    try {
        const runs = await openDatabase(RUNS_DB);
        try {
            return {
                hall: await keysIn(hall, "tournaments"),
                seasons: await keysIn(hall, "seasons"),
                runs: await keysIn(runs, "runs"),
            };
        } finally {
            runs.close();
        }
    } finally {
        hall.close();
    }
};

const sameKeys = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const collectSave = async ({ local, page, keys }, onItem) => {
    const hall = await openDatabase(HALL_DB);
    try {
        const runs = await openDatabase(RUNS_DB);
        try {
            const seasonList = (await inStore(hall, "seasons", "readonly", (store) => store.getAll())).sort((a, b) => a.number - b.number);
            const runList = (await inStore(runs, "runs", "readonly", (store) => store.getAll())).sort(
                (a, b) => (a.at ?? 0) - (b.at ?? 0) || (String(a.id) < String(b.id) ? -1 : 1),
            );
            const seasonGroups = groups(seasonList, SEASONS_PER_ITEM);
            const runGroups = groups(runList, RUNS_PER_ITEM);
            const total = 1 + (page == null ? 0 : 1) + keys.hall.length + seasonGroups.length + runGroups.length;
            let index = 0;
            const give = async (kind, key, value) => {
                await onItem({ kind, key, text: toText(value), value }, index, total);
                index += 1;
            };

            await give("local", "", local);
            if (page != null) await give("page", "", page);
            for (const id of keys.hall) {
                const record = await inStore(hall, "tournaments", "readonly", (store) => store.get(id));
                if (record === undefined) throw Object.assign(new Error("The Hall of Fame changed"), { code: "moved" });
                await give("hall", id, record);
            }
            for (const [i, group] of seasonGroups.entries()) await give("seasons", i, group);
            for (const [i, group] of runGroups.entries()) await give("runs", i, group);

            const after = {
                hall: await keysIn(hall, "tournaments"),
                seasons: await keysIn(hall, "seasons"),
                runs: await keysIn(runs, "runs"),
            };
            if (!sameKeys(after, keys)) throw Object.assign(new Error("The save changed while it was read"), { code: "moved" });
            return total;
        } finally {
            runs.close();
        }
    } finally {
        hall.close();
    }
};
