import { toBaseTeam } from "./teams.js";
import { classifyTeamsForStages } from "./teamData.js";
import { buildPemSeeds, splitQualifierGroups, getOpenQualifierEntrants, buildQualifier, buildOpenQualifier } from "./qualifier.jsx";
import { getPemSeriesConfig, isPemSeriesType } from "./pemConfig.js";
import { CLASH_FIELD } from "./clash.jsx";
import { NORTHLIGHT_FIELD } from "./northlight.jsx";
import { ELO_FIELD } from "./eloClash.jsx";
import { FORTUNE_FIELD } from "./fortune.jsx";
import { COMPASS_FIELD } from "./compass.jsx";
import { ISLAND_FIELD } from "./clutchIsland.jsx";
import { LOTUS_DIRECT, LOTUS_CH_FROM, LOTUS_CH_FIELD } from "./lotus.jsx";
import { splitParallelField } from "./parallel.js";
import { buildGplSeeds } from "./gpl.js";
import { buildPbsSeeds } from "./pbs.jsx";
import { buildPgxSeeds, buildPgxCandidate } from "./pgx.jsx";
import { buildEssSeeds, ESS_LADDERS, buildEssLadderQualifier } from "./ess.jsx";
import { buildSwcSeeds, buildSwcStormChase } from "./swc.jsx";
import { buildEwcSeeds, buildEwcOpenQualifier, EWC_OQ_GROUPS } from "./ewc.jsx";
import { SKYLINES_TEAM_COUNT, splitSkylinesFloors, buildSkylines } from "./skylines.jsx";
import { withSeededRandom } from "./seededRandom.js";
import { buildSwissStage, OFFICIAL_SWISS_FORMAT } from "./swiss.js";
import {
    PEM_SMALL_TYPE_ID,
    PEM_BIG_TYPE_ID,
    GPL_TYPE_ID,
    PBS_TYPE_ID,
    PGX_GM_TYPE_ID,
    ESS_TYPE_ID,
    SWC_TYPE_ID,
    EWC_TYPE_ID,
    PREMIER_GROUPS_TYPE_ID,
    STORMDRAFT_CLASH_TYPE_ID,
    NORTHLIGHT_TYPE_ID,
    FACEOFF_ELO_TYPE_ID,
    FORTUNE_TYPE_ID,
    COMPASS_TYPE_ID,
    CLUTCH_ISLAND_TYPE_ID,
    LOTUS_TYPE_ID,
    PREMIER_SHOWDOWN_TYPE_ID,
    PREMIER_FINAL_TYPE_ID,
    PREMIER_WORLD_TYPE_ID,
} from "./tournamentTypes.jsx";
import { PREMIER_GROUP_KEYS, premierGroupsSeeds, premierShowdownSeeds, premierFinalSeeds, premierWorldSeeds } from "./premier.jsx";

export const orderRatingsOf = (rankingTeams) =>
    Object.fromEntries(rankingTeams.map((team, i) => [team.id, rankingTeams.length - i]));

export const rankingTeamsOf = (allTeams, rankingIds, fallbackSorted) => {
    if (!Array.isArray(rankingIds) || !rankingIds.length) return fallbackSorted;
    const byId = new Map(allTeams.map((team) => [String(team.id), team]));
    const ordered = rankingIds.map((id) => byId.get(String(id))).filter(Boolean);
    const seen = new Set(ordered.map((team) => String(team.id)));
    return [...ordered, ...fallbackSorted.filter((team) => !seen.has(String(team.id)))];
};

const ids = (teams) => (teams || []).filter(Boolean).map((team) => team.id);
const section = (key, label, teams, extra = {}) => ({ key, label, teamIds: ids(teams), ...extra });

const openQualifierSections = (owner, sortedBase) => {
    const entrants = getOpenQualifierEntrants(owner, sortedBase);
    const split = splitQualifierGroups(entrants.direct);
    return [
        section("oqGroupA", "Open Qualifier · Group A", split.A),
        section("oqGroupB", "Open Qualifier · Group B", split.B),
        section("oqPlayIn", "Open Qualifier · Play-in", entrants.playIn),
    ];
};

const LOW_FIELDS = {
    [FACEOFF_ELO_TYPE_ID]: { size: ELO_FIELD, title: "Elo Stage", short: "Elo" },
    [FORTUNE_TYPE_ID]: { size: FORTUNE_FIELD, title: "In the first draw", short: "Draw" },
    [COMPASS_TYPE_ID]: { size: COMPASS_FIELD, title: "Challengers", short: "Challenger", first: { title: "Starts as King", short: "King" } },
    [CLUTCH_ISLAND_TYPE_ID]: { size: ISLAND_FIELD, title: "On the island", short: "Island" },
};

export const predictField = (typeId, allTeams, rankingTeams, { seed = null, records = [] } = {}) => {
    const ratings = orderRatingsOf(rankingTeams);
    const sortedBase = rankingTeams.map(toBaseTeam);

    if (typeId === STORMDRAFT_CLASH_TYPE_ID) {
        const field = sortedBase.slice(0, CLASH_FIELD);
        return {
            typeId,
            seeds: { field },
            sections: [
                section("byes", "Straight to the Upper Quarterfinals", field.slice(0, 4), { short: "Bye" }),
                section("opening", "Opening Round", field.slice(4), { short: "Opening" }),
            ],
        };
    }
    if (typeId === LOTUS_TYPE_ID) {
        const main = sortedBase.slice(0, LOTUS_DIRECT);
        const field = sortedBase.slice(LOTUS_CH_FROM, LOTUS_CH_FROM + LOTUS_CH_FIELD);
        return {
            typeId,
            seeds: { field, main },
            sections: [
                section("main", "Straight to the Group Stage", main, { short: "Groups" }),
                section("challenger", "Lotus Challenger", field, { short: "Challenger" }),
            ],
        };
    }
    if (typeId === NORTHLIGHT_TYPE_ID) {
        const field = sortedBase.slice(0, NORTHLIGHT_FIELD);
        return {
            typeId,
            seeds: { field },
            sections: [section("field", "Three lives each", field, { short: "Lives" })],
        };
    }
    if (LOW_FIELDS[typeId]) {
        const { size, title, short, first = null } = LOW_FIELDS[typeId];
        const field = sortedBase.slice(0, size);
        return {
            typeId,
            seeds: { field },
            sections: first
                ? [section("first", first.title, field.slice(0, 1), { short: first.short }), section("field", title, field.slice(1), { short })]
                : [section("field", title, field, { short })],
        };
    }
    if (typeId === PREMIER_GROUPS_TYPE_ID) {
        const seeds = withSeededRandom(seed, () => premierGroupsSeeds(sortedBase));
        return {
            typeId,
            seeds,
            drawn: Number.isFinite(seed),
            sections: PREMIER_GROUP_KEYS.map((group) => section(`group${group}`, `Group ${group}`, seeds.groups[group], { drawn: Number.isFinite(seed) })),
        };
    }
    if (typeId === PREMIER_SHOWDOWN_TYPE_ID) {
        const seeds = premierShowdownSeeds(sortedBase, records);
        return {
            typeId,
            seeds,
            sections: [
                section("fromGroups", "From the Premier Season Groups", seeds.fromGroups || [], { short: "Groups", ...(seeds.fromGroups ? {} : { pending: 10, pendingLabel: "Decided by the Premier Season Groups" }) }),
                section("direct", "Invited from the Leaderboard", seeds.direct, { short: "Invited" }),
            ],
        };
    }
    if (typeId === PREMIER_FINAL_TYPE_ID) {
        const seeds = premierFinalSeeds(records);
        return {
            typeId,
            seeds,
            note: "The field is decided by the Premier Season Groups and the Premier Season Showdown",
            sections: [
                section("fromGroups", "Qualified through the Premier Season Groups", seeds.fromGroups || [], { short: "Groups", ...(seeds.fromGroups ? {} : { pending: 6, pendingLabel: "Decided by the Premier Season Groups" }) }),
                section("fromShowdown", "Qualified through the Premier Season Showdown", seeds.fromShowdown || [], { short: "Showdown", ...(seeds.fromShowdown ? {} : { pending: 2, pendingLabel: "Decided by the Premier Season Showdown" }) }),
            ],
        };
    }
    if (typeId === PREMIER_WORLD_TYPE_ID) {
        const seeds = premierWorldSeeds(sortedBase, records);
        const pendingSpots = seeds.spots.filter((spot) => !spot.team);
        return {
            typeId,
            seeds,
            sections: [
                section("qualified", "Qualified as Season winners", seeds.qualified, { short: "Winner", ...(pendingSpots.length ? { pending: pendingSpots.length, pendingLabel: pendingSpots.map((spot) => spot.label).join(" · ") } : {}) }),
                section("fill", "Highest places of the Leaderboard", seeds.fill, { short: "Leaderboard" }),
            ],
        };
    }

    if (isPemSeriesType(typeId)) {
        const seeds = buildPemSeeds(allTeams, ratings, typeId);
        const { secondEvent } = getPemSeriesConfig(typeId);
        const groups = splitQualifierGroups(seeds.qualifier);
        return {
            typeId,
            seeds,
            sections: [
                section("main", "Main event", seeds.mainEvent),
                section("qualifierA", "Qualifier · Group A", groups.A),
                section("qualifierB", "Qualifier · Group B", groups.B),
                section(secondEvent, secondEvent === "cst" ? "Champions Series Tour" : "Elite Competition League", seeds[secondEvent]),
            ],
        };
    }
    if (typeId === GPL_TYPE_ID) {
        const seeds = buildGplSeeds(allTeams, ratings);
        return {
            typeId,
            seeds,
            sections: [
                section("stage2Auto", "Stage II", seeds.stage2Auto),
                section("stage1", "Stage I", seeds.stage1),
                section("gcc", "Global Challenger Cup", seeds.gcc),
                ...openQualifierSections("gpl", sortedBase),
            ],
        };
    }
    if (typeId === PBS_TYPE_ID) {
        const seeds = buildPbsSeeds(allTeams, ratings);
        return {
            typeId,
            seeds,
            sections: [section("direct", "Premier Bounty Series", seeds, { bounties: Object.fromEntries(seeds.map((team) => [team.id, { seed: team.seed, bounty: team.bounty }])) }), ...openQualifierSections("pbs", sortedBase)],
        };
    }
    if (typeId === PGX_GM_TYPE_ID) {
        const seeds = buildPgxSeeds(sortedBase);
        return {
            typeId,
            seeds,
            sections: [
                section("gm", "PGX Grandmasters", seeds.gm),
                section("im", "PGX International Masters", seeds.im),
                section("cmGroups", "Candidate Masters · Group Stage", seeds.cmGroups),
                section("cmPlayIn", "Candidate Masters · Play-ins", seeds.cmPlayIn),
            ],
        };
    }
    if (typeId === ESS_TYPE_ID) {
        const seeds = buildEssSeeds(sortedBase);
        const lq = buildEssLadderQualifier(seeds.ladder);
        return {
            typeId,
            seeds,
            sections: [
                section("finals", "Elite Star Series", seeds.finals),
                section("challenger", "Challenger", seeds.challenger),
                ...ESS_LADDERS.map((ladder) => section(`ladder${ladder}`, `Ladder Qualifier · Ladder ${ladder}`, lq.ladders[ladder]?.teams)),
            ],
        };
    }
    if (typeId === SWC_TYPE_ID) {
        const seeds = buildSwcSeeds(sortedBase);
        return {
            typeId,
            seeds,
            sections: [
                section("resting", "Taking a break", seeds.resting),
                section("direct", "Stormdraft World Championship", seeds.direct),
                section("chase", "Storm Chase", seeds.chase),
            ],
        };
    }
    if (typeId === EWC_TYPE_ID) {
        const seeds = buildEwcSeeds(sortedBase);
        const oq = withSeededRandom(seed, () => buildEwcOpenQualifier(seeds.oqGroups, seeds.playIn));
        return {
            typeId,
            seeds,
            drawn: Number.isFinite(seed),
            sections: [
                section("direct", "Esports World Cup", seeds.direct),
                ...EWC_OQ_GROUPS.map((group) => section(`oq${group}`, `Open Qualifier · Group ${group}`, oq.groups[group]?.teams, { drawn: Number.isFinite(seed) })),
                section("oqPlayIn", "Open Qualifier · Play-in", seeds.playIn),
            ],
        };
    }
    const seeds = classifyTeamsForStages(allTeams, ratings);
    const pulled = new Set(ids([...seeds.stage3Seeds, ...seeds.stage2Seeds, ...seeds.stage1Seeds]).map(String));
    const skylinesTeams = sortedBase.filter((team) => !pulled.has(String(team.id))).slice(0, SKYLINES_TEAM_COUNT);
    return {
        typeId,
        seeds,
        skylinesTeams,
        sections: [
            section("stage3", "Stage III", seeds.stage3Seeds),
            section("stage2", "Stage II", seeds.stage2Seeds),
            section("stage1", "Stage I", seeds.stage1Seeds),
            ...splitSkylinesFloors(skylinesTeams).map((floor, i) => section(`skylinesFloor${i + 1}`, `Official Skylines · Floor ${i + 1}`, floor)),
        ],
    };
};

export const seasonFieldPreview = (slot, allTeams, liveSorted, records = []) => {
    if (!slot) return null;
    const locked = !!slot.invites?.ranking?.length;
    const rankingTeams = rankingTeamsOf(allTeams, locked ? slot.invites.ranking : null, liveSorted);
    const options = { seed: locked ? slot.invites.seed : null, records };
    const status = locked ? "invited" : "predicted";
    const twinType = slot.parallel?.typeId ?? null;
    if (!twinType) return { status, field: predictField(slot.typeId, allTeams, rankingTeams, options) };
    const split = splitParallelField(rankingTeams, slot.typeId, twinType);
    return { status, field: predictField(slot.typeId, allTeams, split.main, options), twin: predictField(twinType, allTeams, split.twin, options) };
};

const byIds = (allTeams) => {
    const map = new Map(allTeams.map((team) => [String(team.id), team]));
    return (list) => (list || []).map((id) => map.get(String(id))).filter(Boolean).map(toBaseTeam);
};

const buildOpening = (typeId, field, allTeams, rankingTeams, seed) => {
    const sortedBase = rankingTeams.map(toBaseTeam);
    const s = field.seeds;
    if (isPemSeriesType(typeId)) return { qualifier: buildQualifier(splitQualifierGroups(s.qualifier)) };
    if (typeId === GPL_TYPE_ID) return { openQualifier: buildOpenQualifier("gpl", sortedBase) };
    if (typeId === PBS_TYPE_ID) return { openQualifier: buildOpenQualifier("pbs", sortedBase, { directSeeds: s }) };
    if (typeId === PGX_GM_TYPE_ID) return { candidate: buildPgxCandidate(s) };
    if (typeId === ESS_TYPE_ID) return { ladder: buildEssLadderQualifier(s.ladder) };
    if (typeId === SWC_TYPE_ID) return { stormChase: buildSwcStormChase(s.chase) };
    if (typeId === EWC_TYPE_ID) return { ewcOq: withSeededRandom(seed, () => buildEwcOpenQualifier(s.oqGroups, s.playIn)) };
    if ([PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID].includes(typeId) || LOW_FIELDS[typeId]) return {};
    return { stage1: buildSwissStage("stage1", s.stage1Seeds.map(toBaseTeam), OFFICIAL_SWISS_FORMAT), skylines: buildSkylines(field.skylinesTeams || []) };
};

export const buildSeasonPreview = (slot, allTeams, liveSorted, records = []) => {
    if (!slot) return null;
    const locked = !!slot.invites?.ranking?.length;
    const rankingTeams = rankingTeamsOf(allTeams, locked ? slot.invites.ranking : null, liveSorted);
    const seed = locked ? slot.invites.seed : null;
    const fieldTeams = slot.parallelTwinOf
        ? splitParallelField(rankingTeams, slot.parallelTwinOf, slot.typeId).twin
        : slot.parallel?.typeId
          ? splitParallelField(rankingTeams, slot.typeId, slot.parallel.typeId).main
          : rankingTeams;
    const field = predictField(slot.typeId, allTeams, fieldTeams, { seed, records });
    const teamsOf = byIds(allTeams);
    const sections = field.sections.map((item) => ({ ...item, teams: teamsOf(item.teamIds) }));
    return { status: locked ? "invited" : "predicted", field: { ...field, sections }, opening: withSeededRandom(Number.isFinite(seed) ? seed : 1, () => buildOpening(slot.typeId, field, allTeams, rankingTeams, seed)), ranking: rankingTeams.map((team) => String(team.id)) };
};
