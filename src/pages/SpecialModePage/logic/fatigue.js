import { FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID } from "./tournamentTypes.jsx";

export const FATIGUE_MAX = 100;
export const FATIGUE_TIRED_AT = 40;
export const FATIGUE_REST_AT = 60;
export const FATIGUE_REST_TOP = 8;
export const FATIGUE_REST_MAX = 3;
export const FATIGUE_PENALTY_MAX = 0.05;
export const FATIGUE_EVENT_RECOVERY = 0.8;
export const FATIGUE_SEASON_RECOVERY = 0.35;

export const REST_EVENT_TYPES = [FACEOFF_ELO_TYPE_ID, COMPASS_TYPE_ID, FORTUNE_TYPE_ID, CLUTCH_ISLAND_TYPE_ID];

const LOW_EVENTS = new Set(["skylines", "cst", "ecl", "gcc", "pgxCm", "essLq", "ewcOq", "qualifier", "swcSc"]);
const MID_EVENTS = new Set(["essCh", "pgxIm", "lotusCh", "pmsGroups", "pmsShowdown"]);

const loadOfEvent = (record) => (LOW_EVENTS.has(record?.event) ? 0.4 : MID_EVENTS.has(record?.event) ? 0.6 : 1);
const loadOfPlace = (place) => (place === 1 ? 30 : place === 2 ? 26 : place <= 4 ? 20 : place <= 8 ? 14 : 10);

const timeOf = (record) => {
    const time = Date.parse(record?.finishedAt ?? "");
    return Number.isFinite(time) ? time : 0;
};

export const fatigueFromRecords = (records) => {
    const out = {};
    const ordered = (records || []).filter((record) => timeOf(record) > 0).sort((a, b) => timeOf(a) - timeOf(b));
    ordered.forEach((record) => {
        const places = (record.places || []).filter((entry) => entry?.team?.id != null && Number.isFinite(Number(entry.place)));
        if (places.length) {
            Object.keys(out).forEach((id) => {
                out[id] *= FATIGUE_EVENT_RECOVERY;
            });
            const load = loadOfEvent(record);
            places.forEach((entry) => {
                const id = String(entry.team.id);
                out[id] = Math.min(FATIGUE_MAX, (out[id] || 0) + load * loadOfPlace(Number(entry.place)));
            });
        }
        if (record.type === "Official") {
            Object.keys(out).forEach((id) => {
                out[id] *= FATIGUE_SEASON_RECOVERY;
            });
        }
    });
    Object.keys(out).forEach((id) => {
        out[id] = Math.round(out[id]);
    });
    return out;
};

let cache = { records: null, map: {} };

export const setFatigueRecords = (records) => {
    if (cache.records === records) return;
    cache = { records, map: fatigueFromRecords(records) };
};

export const fatigueOf = (teamId) => (teamId == null ? 0 : cache.map[String(teamId)] ?? 0);

export const fatigueMap = () => cache.map;

export const fatiguePenalty = (value) => {
    const share = (Math.min(FATIGUE_MAX, Number(value) || 0) - FATIGUE_TIRED_AT) / (FATIGUE_MAX - FATIGUE_TIRED_AT);
    return share > 0 ? Math.round(FATIGUE_PENALTY_MAX * share * 10000) / 10000 : 0;
};

export const fatigueLevelOf = (value) => (value >= FATIGUE_REST_AT ? "exhausted" : value >= FATIGUE_TIRED_AT ? "tired" : "fresh");

export const pickResting = (typeId, rankingIds) => {
    if (!REST_EVENT_TYPES.includes(typeId)) return [];
    return (rankingIds || [])
        .slice(0, FATIGUE_REST_TOP)
        .map((id) => ({ id: String(id), fatigue: fatigueOf(id) }))
        .filter((entry) => entry.fatigue >= FATIGUE_REST_AT)
        .sort((a, b) => b.fatigue - a.fatigue)
        .slice(0, FATIGUE_REST_MAX);
};
