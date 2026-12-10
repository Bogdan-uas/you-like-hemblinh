import { PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, GPL_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, ACTIVE_TOURNAMENT_TYPE, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "./tournamentTypes.jsx";
import { hallRecordTime } from "./hallOfFameDb.js";
import { isOpsEvent, opsEventOf } from "./eventKinds.js";

export const OFFICIAL_SEASON_TYPE = ACTIVE_TOURNAMENT_TYPE;

const FAMILY_OF_EVENT = {
    cst: PEM_SMALL_TYPE_ID,
    ecl: PEM_BIG_TYPE_ID,
    gcc: GPL_TYPE_ID,
    gpl: GPL_TYPE_ID,
    pbs: PBS_TYPE_ID,
    pgxCm: PGX_GM_TYPE_ID,
    pgxIm: PGX_GM_TYPE_ID,
    pgxGm: PGX_GM_TYPE_ID,
    essLq: ESS_TYPE_ID,
    essCh: ESS_TYPE_ID,
    ess: ESS_TYPE_ID,
    swcSc: SWC_TYPE_ID,
    swc: SWC_TYPE_ID,
    ewcOq: EWC_TYPE_ID,
    ewc: EWC_TYPE_ID,
    pmsGroups: PREMIER_GROUPS_TYPE_ID,
    pmsShowdown: PREMIER_SHOWDOWN_TYPE_ID,
    pmsFinal: PREMIER_FINAL_TYPE_ID,
    pmWorld: PREMIER_WORLD_TYPE_ID,
    skylines: OFFICIAL_SEASON_TYPE,
};

const FINAL_EVENTS = { sdClash: true, nlMain: true, lotusMain: true, eloMain: true, fortuneMain: true, compassMain: true, islandMain: true, main: true, gpl: true, pbs: true, pgxGm: true, ess: true, swc: true, ewc: true, pmsGroups: true, pmsShowdown: true, pmsFinal: true, pmWorld: true };

export const familyOfRecord = (record) => {
    if (!record) return null;
    const event = record.event ?? null;
    if (!event) return OFFICIAL_SEASON_TYPE;
    if (event === "main") return record.type ?? null;
    if (event === "qualifier") {
        if (record.owner === "gpl") return GPL_TYPE_ID;
        if (record.owner === "pbs") return PBS_TYPE_ID;
        return record.type ?? null;
    }
    if ((event === "cst" || event === "ecl") && record.seriesType) return record.seriesType;
    if (isOpsEvent(event)) return opsEventOf(event).family ?? opsEventOf(event).typeId;
    return FAMILY_OF_EVENT[event] ?? null;
};

export const isFinalRecord = (record) => !!record && (!record.event || !!FINAL_EVENTS[record.event]);

export const groupRuns = (records) => {
    const sorted = [...(records ?? [])]
        .filter((record) => record && !record.exhibition && familyOfRecord(record))
        .sort((a, b) => hallRecordTime(a) - hallRecordTime(b));
    const runs = [];
    let open = null;
    for (const record of sorted) {
        const typeId = familyOfRecord(record);
        if (!open || open.typeId !== typeId || open.closed) {
            open = { typeId, recordIds: [], finishedAt: null, closed: false, city: record.city ?? record.host?.city ?? null };
            runs.push(open);
        }
        open.recordIds.push(record.id);
        open.finishedAt = record.finishedAt ?? open.finishedAt;
        if (isFinalRecord(record) && familyOfRecord(record) === typeId) open.closed = true;
    }
    return runs.map(({ closed, ...run }) => ({ ...run, finished: closed }));
};

export const deriveSeasons = (records, { since = null } = {}) => {
    const filtered = since ? (records ?? []).filter((record) => hallRecordTime(record) >= since) : records;
    const all = groupRuns(filtered);
    const runs = all.filter((run) => run.finished);
    const last = all[all.length - 1];
    const open = last && !last.finished ? last : null;
    const seasons = [];
    let current = [];
    for (const run of runs) {
        current.push(run);
        if (run.typeId === OFFICIAL_SEASON_TYPE) {
            seasons.push({ number: seasons.length + 1, runs: current });
            current = [];
        }
    }
    return { past: seasons, current: { number: seasons.length + 1, runs: current }, open };
};
