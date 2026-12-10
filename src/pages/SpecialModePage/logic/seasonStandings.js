import { recordPlacingAwards } from "./placingsHistory.js";
import { TROPHY_WEIGHTS, SECOND_PLACE_WEIGHTS, THIRD_PLACE_WEIGHTS } from "./teamData.js";

const matchesWithRatings = (record, out = []) => {
    const walk = (value, depth) => {
        if (!value || typeof value !== "object" || depth > 10) return;
        if (Array.isArray(value)) {
            value.forEach((item) => walk(item, depth + 1));
            return;
        }
        if (value.ratingMeta?.after && value.played) {
            out.push(value);
            return;
        }
        Object.values(value).forEach((item) => walk(item, depth + 1));
    };
    walk(record, 0);
    return out;
};

export const standingsFromRecords = (records) => {
    const latest = {};
    (records || []).forEach((record) => {
        matchesWithRatings(record).forEach((match) => {
            const at = Number(match.ratingMeta?.debug?.playedAtMs) || 0;
            Object.entries(match.ratingMeta.after || {}).forEach(([id, entry]) => {
                const points = Number(entry?.points);
                if (!Number.isFinite(points)) return;
                if (!latest[id] || at >= latest[id].at) latest[id] = { at, points };
            });
        });
    });
    const standings = Object.fromEntries(Object.entries(latest).map(([id, entry]) => [id, entry.points]));
    return Object.keys(standings).length ? standings : null;
};

const PLACE_VALUES = { ...TROPHY_WEIGHTS, ...SECOND_PLACE_WEIGHTS, ...THIRD_PLACE_WEIGHTS };

export const placingValue = (key) => PLACE_VALUES[key] ?? 0;

export const seasonRace = (records, standings = null) => {
    const byTeam = {};
    (records || []).forEach((record) => {
        recordPlacingAwards(record).forEach(({ teamId, key }) => {
            const value = placingValue(key);
            if (!value) return;
            const entry = (byTeam[teamId] ||= { teamId: String(teamId), value: 0, awards: [] });
            entry.value += value;
            entry.awards.push({ key, value, recordId: record.id });
        });
    });
    const officialWinner = (records || []).find((record) => record && !record.event)?.results?.winner?.id;
    const order = Object.entries(standings || {})
        .sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))
        .map(([id]) => String(id));
    const rankOf = (id) => {
        const index = order.indexOf(String(id));
        return index < 0 ? 999 : index;
    };
    const wonOfficial = (id) => (officialWinner != null && String(id) === String(officialWinner) ? 1 : 0);
    return Object.values(byTeam).sort((a, b) => b.value - a.value || wonOfficial(b.teamId) - wonOfficial(a.teamId) || rankOf(a.teamId) - rankOf(b.teamId));
};
