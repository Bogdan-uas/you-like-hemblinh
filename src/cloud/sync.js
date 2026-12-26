export const SYNC_KEY = "cloudSync_v1";
const NAME_KEY = "cloudName_v1";

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
        return null;
    }
};

const write = (key, value) => {
    try {
        if (value == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
    } catch {
        return;
    }
};

export const readSync = () => read(SYNC_KEY);

export const writeSync = (value) => write(SYNC_KEY, value);

export const readAccountName = () => read(NAME_KEY);

export const writeAccountName = (name) => write(NAME_KEY, name);
