const SETTINGS_KEY = "specialMode_settings_v1";
const DATE_KEY = "festive_date";

export const readFestiveSettings = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null") ?? {};
        return { look: saved.festiveLook !== false, events: saved.festiveEvents !== false };
    } catch {
        return { look: true, events: true };
    }
};

export const festiveToday = () => {
    if (import.meta.env.DEV) {
        const forced = localStorage.getItem(DATE_KEY);
        if (forced) {
            const [day, hour] = forced.split("T");
            if (hour?.includes(":")) return new Date(new Date(forced).getTime() + performance.now());
            const [y, m, d] = day.split("-").map(Number);
            if (y && m && d) return new Date(y, m - 1, d, hour ? Number(hour) : 12);
        }
    }
    return new Date();
};
