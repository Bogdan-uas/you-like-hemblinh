export const HALL_DB = {
    name: "specialModeHallOfFame",
    version: 2,
    stores: { tournaments: { keyPath: "id" }, seasons: { keyPath: "number" } },
};

export const RUNS_DB = {
    name: "gamblingHallOfFame",
    version: 1,
    stores: { runs: { keyPath: "id" } },
};

export const OVERFLOW_DB = {
    name: "specialModeOverflow",
    version: 1,
    stores: { saves: undefined },
};

export const VAULT_DB = {
    name: "saveVault",
    version: 1,
    stores: { a: undefined, b: undefined, meta: undefined },
};

export const upgradeDatabase = (database, { stores }) =>
    Object.entries(stores).forEach(([name, options]) => {
        if (!database.objectStoreNames.contains(name)) database.createObjectStore(name, options);
    });

export const openDatabase = (config) =>
    new Promise((resolve, reject) => {
        const request = indexedDB.open(config.name, config.version);
        request.onupgradeneeded = () => upgradeDatabase(request.result, config);
        request.onsuccess = () => {
            const database = request.result;
            database.onversionchange = () => database.close();
            resolve(database);
        };
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("blocked"));
    });

export const inStore = (database, store, mode, action) =>
    new Promise((resolve, reject) => {
        const transaction = database.transaction(store, mode, mode === "readwrite" ? { durability: "strict" } : undefined);
        const request = action(transaction.objectStore(store));
        transaction.oncomplete = () => resolve(request?.result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error ?? new Error("aborted"));
    });

export const withDatabase = async (config, action) => {
    const database = await openDatabase(config);
    try {
        return await action(database);
    } finally {
        database.close();
    }
};
