import { STAT_KEYS, DEFAULT_TEAM_STAT_VALUES, clampStat } from "./teamStats.js";
import { withSeededRandom } from "./seededRandom.js";
import { isFinalRecord, familyOfRecord, OFFICIAL_SEASON_TYPE } from "./seasonRecords.js";
import { hallRecordTime } from "./hallOfFameDb.js";

export const OFFSEASON_DECAY = 0.25;

export const OFFSEASON_FORM_KEYS = ["clutch", "composure", "finisher", "bounceBack", "antiTilt", "otStamina", "elimNerve"];

export const OFFSEASON_TITLE_SEASONS = 1;
export const OFFSEASON_STAGE_SEASONS = 2;
const DEPARTURE_TOP = 8;
const DEPARTURE_CHANCE = 0.4;
const DEPARTURE_MAX = 1;
const SIGNING_COUNT = 4;
const REBUILD_CHANCE = 0.3;
const REBUILD_FROM_RANK = 33;
const NOT_TITLES = new Set(["pmsGroups", "pmsShowdown"]);

const bigEventsOf = (records) =>
    (records || [])
        .filter((record) => record && !record.exhibition && isFinalRecord(record) && !NOT_TITLES.has(record.event))
        .sort((a, b) => hallRecordTime(a) - hallRecordTime(b));

const placeIn = (record, id) => (record.places || []).find((entry) => String(entry?.team?.id) === id)?.place ?? null;

const seasonsOf = (records) => {
    const seasons = [];
    let current = [];
    bigEventsOf(records).forEach((record) => {
        current.push(record);
        if (familyOfRecord(record) === OFFICIAL_SEASON_TYPE) {
            seasons.push(current);
            current = [];
        }
    });
    return seasons;
};

const droughtOf = (seasons, id, reached) => {
    let count = 0;
    for (let i = seasons.length - 1; i >= 0; i--) {
        if (seasons[i].some((record) => reached(placeIn(record, id)))) return count;
        count++;
    }
    return count;
};

const wonTitle = (place) => place === 1;
const madeTopEight = (place) => place != null && place <= 8;

export const OFFSEASON_KINDS = {
    departure: { label: "Lost a star player", short: "Star left" },
    signing: { label: "New signing", short: "Signing" },
    rebuild: { label: "Rebuilt the roster", short: "Rebuild" },
};

const hashOf = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

const between = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) * 10) / 10;

const pickWeighted = (pool, weightOf) => {
    const total = pool.reduce((sum, item) => sum + weightOf(item), 0);
    if (!(total > 0)) return null;
    let roll = Math.random() * total;
    for (const item of pool) {
        roll -= weightOf(item);
        if (roll <= 0) return item;
    }
    return pool[pool.length - 1];
};

const pickKeys = (count) => {
    const keys = [...OFFSEASON_FORM_KEYS];
    const out = [];
    while (out.length < count && keys.length) out.push(keys.splice(Math.floor(Math.random() * keys.length), 1)[0]);
    return out;
};

export const planOffseason = ({ number, rankingIds, records = [] }) =>
    withSeededRandom(hashOf(`offseason-${number}`), () => {
        const ranked = (rankingIds || []).map(String);
        const rankOf = new Map(ranked.map((id, i) => [id, i + 1]));
        const seasons = seasonsOf(records);
        const taken = new Set();
        const moves = [];

        if (seasons.length >= OFFSEASON_TITLE_SEASONS && Math.random() < DEPARTURE_CHANCE) {
            const strugglers = ranked
                .slice(0, DEPARTURE_TOP)
                .map((id) => ({ id, drought: droughtOf(seasons, id, wonTitle) }))
                .filter((entry) => entry.drought >= OFFSEASON_TITLE_SEASONS)
                .sort((a, b) => b.drought - a.drought || rankOf.get(a.id) - rankOf.get(b.id))
                .slice(0, DEPARTURE_MAX);
            strugglers.forEach(({ id, drought }) => {
                const changes = Object.fromEntries(pickKeys(3).map((key) => [key, -between(9, 15)]));
                changes.topSeed = -between(8, 14);
                moves.push({ teamId: id, kind: "departure", rank: rankOf.get(id), drought, changes });
                taken.add(id);
            });
        }

        for (let i = 0; i < SIGNING_COUNT; i++) {
            const pool = ranked.slice(5, 40).filter((id) => !taken.has(id));
            const id = pickWeighted(pool, (item) => (rankOf.get(item) <= 24 ? 1 : 0.5));
            if (!id) break;
            const changes = Object.fromEntries(pickKeys(3).map((key) => [key, between(6, 12)]));
            moves.push({ teamId: id, kind: "signing", rank: rankOf.get(id), changes });
            taken.add(id);
        }

        if (seasons.length >= OFFSEASON_STAGE_SEASONS && Math.random() < REBUILD_CHANCE) {
            const pool = ranked
                .slice(REBUILD_FROM_RANK - 1)
                .filter((id) => !taken.has(id))
                .map((id) => ({ id, drought: droughtOf(seasons, id, madeTopEight) }))
                .filter((entry) => entry.drought >= OFFSEASON_STAGE_SEASONS);
            const longest = Math.max(0, ...pool.map((entry) => entry.drought));
            const worst = pool.filter((entry) => entry.drought === longest);
            const pick = worst[Math.floor(Math.random() * worst.length)];
            if (pick) {
                const roster = Object.fromEntries(OFFSEASON_FORM_KEYS.map((key) => [key, Math.round((DEFAULT_TEAM_STAT_VALUES[key] + between(-10, 14)) * 100) / 100]));
                moves.push({ teamId: pick.id, kind: "rebuild", rank: rankOf.get(pick.id), drought: pick.drought, roster });
                taken.add(pick.id);
            }
        }

        return moves;
    });

const decayed = (stats) => {
    const next = { ...stats };
    STAT_KEYS.forEach((key) => {
        const start = DEFAULT_TEAM_STAT_VALUES[key];
        const value = Number(stats?.[key]);
        if (!Number.isFinite(value) || !Number.isFinite(start)) return;
        next[key] = Math.round((value + (start - value) * OFFSEASON_DECAY) * 100) / 100;
    });
    return next;
};

export const applyOffseason = (teamStats, moves) => {
    const out = {};
    Object.entries(teamStats ?? {}).forEach(([id, stats]) => {
        out[id] = decayed({ ...DEFAULT_TEAM_STAT_VALUES, ...stats });
    });
    (moves || []).forEach((move) => {
        const stats = out[move.teamId];
        if (!stats) return;
        if (move.kind === "rebuild") {
            const fresh = { ...stats };
            STAT_KEYS.forEach((key) => {
                fresh[key] = DEFAULT_TEAM_STAT_VALUES[key];
            });
            out[move.teamId] = { ...fresh, ...move.roster, unbeatenStreak: 0 };
            return;
        }
        const next = { ...stats };
        Object.entries(move.changes || {}).forEach(([key, delta]) => {
            next[key] = Math.round(clampStat((Number(next[key]) || 0) + delta) * 100) / 100;
        });
        out[move.teamId] = next;
    });
    return out;
};
