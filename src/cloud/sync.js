const SYNC_KEY = "cloudSync_v1";
const SENT_KEY = "cloudSent_v1";
export const SYNC_KEYS = [SYNC_KEY, SENT_KEY];
const NAME_KEY = "cloudName_v1";
const AUTO_KEY = "cloudAuto_v1";
const ADMIN_KEY = "cloudAdmin_v1";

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

export const writeSync = (value) => {
    write(SYNC_KEY, value);
    write(SENT_KEY, null);
};

export const noteSent = (user, mark) => write(SENT_KEY, { user, mark });

export const takeOwnSave = (user, current) => {
    const sent = read(SENT_KEY);
    if (!sent?.mark || sent.user !== user || sent.mark !== current?.mark) return;
    writeSync({ user, revision: current.revision, at: Math.min(Date.now(), Date.parse(current.at)) });
};

export const readAutoSave = () => read(AUTO_KEY) !== false;

export const writeAutoSave = (on) => write(AUTO_KEY, on ? null : false);

export const readIsAdmin = () => read(ADMIN_KEY) === true;

export const writeIsAdmin = (on) => write(ADMIN_KEY, on ? true : null);

export const readAccountName = () => read(NAME_KEY);

export const writeAccountName = (name) => write(NAME_KEY, name);
