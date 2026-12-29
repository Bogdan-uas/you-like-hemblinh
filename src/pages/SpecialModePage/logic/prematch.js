import { ewcHomeOf } from "./ewcHomes.js";
import { isFinalRecord, familyOfRecord } from "./seasonRecords.js";
import { hallRecordTime } from "./hallOfFameDb.js";
import { expectedScore } from "./ratings.js";

const SIDES = ["left", "right"];
const RHYTHM_PUSH = 0.05;
const RHYTHM_PER_SET = 13;
const RHYTHM_STAGES = [10, 35, 70];
const RHYTHM_CARRY_LOSS = 35;
const RHYTHM_MISSED = 18;
const RHYTHM_MISSED_MAX = 35;
const RHYTHM_FADE_ROUNDS = 34;
const RHYTHM_SHOWN_FROM = 0.006;

const LEGS_REST = 0.93;
const LEGS_FROM = 40;
const LEGS_FULL = 150;
const LEGS_START = 26;
const LEGS_STAGES = [4, 11, 18];

const HOME_PUSH = [0.012, 0.018];

const FORM_MATCHES = 10;
const FORM_MIN = 4;
const FORM_FADE = 0.87;
const FORM_FULL = 0.4;
const FORM_STAGES = [0.4, 0.7, 0.95];
const FORM_PUSH = 0.022;

const REVENGE_PUSH = [0.008, 0.014];
const FEAR_FROM = 4;
const FEAR_PUSH = [0.008, 0.013, 0.018];
const REVENGE_MEMORY = 40;
const DECISIVE_STAGES = ["gf", "final", "uf", "lf", "cf", "sf"];

const ROSTER_PUSH = { rebuild: 0.032, departure: 0.024, signing: 0.016 };
const ROSTER_SETS = 14;

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const round4 = (n) => Math.round(n * 10000) / 10000;
const statOf = (stats, key, fallback = 50) => clamp(Number.isFinite(Number(stats?.[key])) ? Number(stats[key]) : fallback, 0, 150);
const stageOf = (value, stages) => stages.filter((from) => value >= from).length;
const between = (low, high, stat) => low + ((high - low) * stat) / 100;
const foeOf = (side) => (side === "left" ? "right" : "left");

const EMPTY = { viewsOf: null, records: [], liveTimes: [], host: null, offseason: null };

const FACT_KEYS = ["viewsOf", "records", "liveTimes", "offseason"];

let source = EMPTY;
let chain = { records: null, ids: new Set() };
let facts = new Map();

const chainIdsOf = (all) => {
    const records = all.filter(Boolean).sort((a, b) => hallRecordTime(a) - hallRecordTime(b));
    const ids = new Set();
    let family = null;
    for (let i = records.length - 1; i >= 0; i--) {
        const record = records[i];
        if (record.event === "skylines") continue;
        const own = familyOfRecord(record);
        if (isFinalRecord(record) || (family && own !== family)) break;
        family = own;
        ids.add(record.id);
    }
    return ids;
};

export const setPrematchSource = (next) => {
    if (Object.keys(next).every((key) => source[key] === next[key])) return;
    const kept = FACT_KEYS.every((key) => source[key] === (next[key] ?? EMPTY[key]));
    source = { ...EMPTY, ...next };
    if (chain.records !== source.records) chain = { records: source.records, ids: chainIdsOf(source.records ?? []) };
    if (!kept) facts = new Map();
};

const setsOf = (view) => Math.max(1, view.sets?.length ?? 0);

const formOf = (views) => {
    const recent = views.slice(0, FORM_MATCHES);
    if (recent.length < FORM_MIN) return 0;
    let total = 0;
    let above = 0;
    let wins = 0;
    recent.forEach((view, i) => {
        const weight = Math.pow(FORM_FADE, i);
        const foePoints = view.entry.match.ratingMeta?.before?.[String(view.opponent?.id)]?.points;
        const expected = view.pointsBefore != null && foePoints != null ? expectedScore(view.pointsBefore, foePoints) : 0.5;
        const result = view.result === "W" ? 1 : view.result === "T" ? 0.5 : 0;
        total += weight;
        above += weight * (result - expected);
        wins += weight * (result - 0.5);
    });
    const reliable = Math.min(1, recent.length / FORM_MATCHES + 0.3);
    return clamp(((0.75 * above + 0.25 * wins) / total / FORM_FULL) * reliable, -1, 1);
};

const factsOf = (team) => {
    const id = team?.id;
    if (id == null || !source.viewsOf) return null;
    if (facts.has(id)) return facts.get(id);
    const views = source.viewsOf(id) ?? [];
    const live = views.filter((view) => view.entry.source === "live");
    const earlier = views.filter((view) => view.entry.source === "hall" && chain.ids.has(view.entry.record?.id));
    const setsIn = (list) => list.reduce((sum, view) => sum + setsOf(view), 0);
    const load = live.reduce((sum, view) => {
        const since = source.liveTimes.filter((time) => time > view.entry.time).length;
        return sum + (view.roundsFor + view.roundsAgainst) * Math.pow(LEGS_REST, since);
    }, 0);
    const offseason = source.offseason;
    const move = offseason?.moves?.find((entry) => String(entry.teamId) === String(id)) ?? null;
    const movedAt = Date.parse(offseason?.appliedAt ?? "");
    const next = {
        views,
        liveSets: setsIn(live),
        earlierSets: setsIn(earlier),
        lastLive: live[0]?.entry.time ?? null,
        liveAt: live.map((view) => view.entry.time),
        load,
        form: formOf(views),
        home: ewcHomeOf(team),
        move: move && Number.isFinite(movedAt) && ROSTER_PUSH[move.kind] ? { kind: move.kind, sets: setsIn(views.filter((view) => view.entry.time > movedAt)) } : null,
    };
    facts.set(id, next);
    return next;
};

const rhythmOf = (own, foe, stats) => {
    const perSet = RHYTHM_PER_SET * between(0.85, 1.25, statOf(stats, "battleTested", 0));
    const before = Math.max(0, Math.min(100, own.earlierSets * perSet) - RHYTHM_CARRY_LOSS);
    const missed = own.lastLive == null ? 0 : Math.max(0, foe.liveAt.filter((time) => time > own.lastLive).length - 1);
    const value = Math.min(100, before + own.liveSets * perSet);
    const waited = Math.min(RHYTHM_MISSED_MAX, missed * RHYTHM_MISSED);
    return Math.max(0, value - waited);
};

const homeOf = (own) => {
    const host = source.host;
    if (!host || host.relation === "main" || !own.home || own.home.code !== host.code) return 0;
    return own.home.hq?.city === host.city ? 2 : 1;
};

const revengeOf = (own, foe, foeId, stats) => {
    const meetings = own.views.filter((view) => String(view.opponent?.id) === String(foeId));
    let losses = 0;
    while (meetings[losses]?.result === "L") losses += 1;
    if (losses >= FEAR_FROM) {
        const stage = Math.min(3, losses - FEAR_FROM + 1);
        return { key: "fear", stage, push: -FEAR_PUSH[stage - 1] * between(1.3, 0.6, statOf(stats, "clutch")) };
    }
    if (!losses || own.views.indexOf(meetings[0]) >= REVENGE_MEMORY) return null;
    const last = meetings[0].entry;
    const stage = losses > 1 || last.source === "live" || DECISIVE_STAGES.includes(last.ctx?.stage) ? 2 : 1;
    return { key: "revenge", stage, push: REVENGE_PUSH[stage - 1] * between(0.6, 1.4, statOf(stats, "bounceBack")) };
};

const rosterOf = (own, stats) => {
    if (!own.move) return null;
    const left = 1 - own.move.sets / (ROSTER_SETS * between(1.3, 0.7, statOf(stats, "composure")));
    if (left <= 0) return null;
    return { key: "roster", stage: own.move.kind === "rebuild" && left > 0.5 ? 2 : 1, push: -ROSTER_PUSH[own.move.kind] * left };
};

const legsOf = (own, stats) => {
    const stamina = Math.min(100, (statOf(stats, "marathon") + statOf(stats, "endurance")) / 2);
    const start = LEGS_START * clamp((own.load - LEGS_FROM) / LEGS_FULL, 0, 1) * between(1.3, 0.7, stamina);
    return { start: Math.round(start * 10) / 10, stage: stageOf(start, LEGS_STAGES) };
};

const formFactorOf = (form, stats) => {
    const stage = stageOf(Math.abs(form), FORM_STAGES);
    if (!stage) return null;
    const nerve = form > 0 ? between(0.75, 1.25, statOf(stats, "unbeatenNerve")) : between(1.25, 0.75, statOf(stats, "antiTilt"));
    return { key: form > 0 ? "hot" : "cold", stage, push: FORM_PUSH * form * nerve };
};

const factsWith = (own, view, time) => {
    const views = [view, ...own.views];
    const sets = setsOf(view);
    return {
        ...own,
        views,
        liveSets: own.liveSets + sets,
        lastLive: time,
        liveAt: [time, ...own.liveAt],
        load: own.load * LEGS_REST + view.roundsFor + view.roundsAgainst,
        form: formOf(views),
        move: own.move && { ...own.move, sets: own.move.sets + sets },
    };
};

const SHIFT_SLOTS = [["rhythm"], ["hot", "cold"], ["revenge", "fear"], ["roster"], ["legs"]];

export const buildPrematchShift = ({ prematch, leftTeam, rightTeam, stats, viewOf }) => {
    const teams = { left: leftTeam, right: rightTeam };
    const own = { left: factsOf(leftTeam), right: factsOf(rightTeam) };
    if (!prematch?.factors || !own.left || !own.right) return null;
    const time = Date.now();
    const next = {};
    SIDES.forEach((side) => {
        next[side] = factsWith(own[side], viewOf(teams[side].id), time);
    });
    const shift = {};
    SIDES.forEach((side) => {
        const foe = foeOf(side);
        const mine = stats?.[side];
        const legs = legsOf(next[side], mine).stage;
        const after = [
            { key: "rhythm", stage: stageOf(rhythmOf(next[side], next[foe], mine), RHYTHM_STAGES) },
            formFactorOf(next[side].form, mine),
            revengeOf(next[side], next[foe], teams[foe].id, mine),
            rosterOf(next[side], mine),
            legs ? { key: "legs", stage: legs } : null,
        ];
        const rhythmBefore = stageOf(rhythmOf(own[side], own[foe], mine), RHYTHM_STAGES);
        shift[teams[side].id] = SHIFT_SLOTS.flatMap((keys, i) => {
            const was = prematch.factors[side].find(([key]) => keys.includes(key));
            const now = after[i];
            if (was ? was[0] === now?.key && was[1] === now.stage : !now || (now.key === "rhythm" && now.stage <= rhythmBefore)) return [];
            return [[was?.[0] ?? "", was?.[1] ?? 0, now?.key ?? "", now?.stage ?? 0]];
        });
    });
    return shift;
};

export const buildPrematch = (leftTeam, rightTeam, stats) => {
    const own = { left: factsOf(leftTeam), right: factsOf(rightTeam) };
    if (!own.left || !own.right) return null;
    const teams = { left: leftTeam, right: rightTeam };
    const rhythm = {};
    const legs = {};
    const steady = {};
    const factors = {};
    SIDES.forEach((side) => {
        const foe = foeOf(side);
        rhythm[side] = rhythmOf(own[side], own[foe], stats?.[side]);
        legs[side] = legsOf(own[side], stats?.[side]);
    });
    const homes = { left: homeOf(own.left), right: homeOf(own.right) };
    SIDES.forEach((side) => {
        const foe = foeOf(side);
        const mine = stats?.[side];
        const list = [];
        const add = (key, stage, push) => list.push([key, stage, round4(push)]);
        if (homes[side]) {
            const crowd = between(0.8, 1.2, statOf(mine, "bigStage", 0)) * between(1.25, 0.75, statOf(stats?.[foe], "composure"));
            add("home", homes[side], HOME_PUSH[homes[side] - 1] * crowd);
        }
        const form = formFactorOf(own[side].form, mine);
        if (form) add(form.key, form.stage, form.push);
        const revenge = revengeOf(own[side], own[foe], teams[foe].id, mine);
        if (revenge) add(revenge.key, revenge.stage, revenge.push);
        const roster = rosterOf(own[side], mine);
        if (roster) add(roster.key, roster.stage, roster.push);
        steady[side] = list.reduce((sum, [, , push]) => sum + push, 0);
        factors[side] = list;
    });
    const ahead = rhythm.left >= rhythm.right ? "left" : "right";
    const rusty = foeOf(ahead);
    const start = statOf(stats?.[rusty], "earlyForm");
    const stages = { left: stageOf(rhythm.left, RHYTHM_STAGES), right: stageOf(rhythm.right, RHYTHM_STAGES) };
    const rhythmGap = stages.left === stages.right ? 0 : ((rhythm[ahead] - rhythm[rusty]) / 100) * RHYTHM_PUSH * between(1.25, 0.75, start);
    if (rhythmGap >= RHYTHM_SHOWN_FROM) {
        factors[ahead].unshift(["rhythm", stages[ahead], round4(rhythmGap)]);
        factors[rusty].unshift(["rhythm", stages[rusty], 0]);
    }
    SIDES.forEach((side) => {
        if (legs[side].stage) factors[side].push(["legs", legs[side].stage, 0]);
    });
    return {
        steady: round4(steady.left - steady.right),
        rhythm: rhythmGap >= RHYTHM_SHOWN_FROM ? round4(ahead === "left" ? rhythmGap : -rhythmGap) : 0,
        fade: Math.round(RHYTHM_FADE_ROUNDS * between(1.2, 0.8, start)),
        legs: { left: legs.left.stage ? legs.left.start : 0, right: legs.right.stage ? legs.right.start : 0 },
        factors,
    };
};
