import { STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID, FACEOFF_ELO_TYPE_ID, FORTUNE_TYPE_ID, COMPASS_TYPE_ID, CLUTCH_ISLAND_TYPE_ID } from "./tournamentTypes.jsx";

const roundsHoldersOf = (ev) => [
    ...(ev?.rounds || []).map((round, i) => ({ section: "rounds", group: `R${i + 1}`, holder: { rounds: round.matches } })),
    { section: "playoffs", group: "P", holder: ev?.playoffs },
];

const roundsEvent = (typeId, winsKey, rest) => ({ typeId, tier: "tier1", main: true, winsKey, recordKey: "eventState", holdersOf: roundsHoldersOf, ...rest });

const LATE_POINTS = { sf: "GRAND FINAL POINT!!!", tp: "THIRD PLACE POINT!!!", gf: "CHAMPIONSHIP POINT!!!" };

export const OPS_EVENTS = {
    sdClash: {
        typeId: STORMDRAFT_CLASH_TYPE_ID,
        tier: "tier1",
        main: true,
        winsKey: "clashWins",
        recordKey: "eventState",
        holdersOf: (ev) => [{ section: "bracket", group: "C", holder: ev?.bracket }],
    },
    nlMain: {
        typeId: NORTHLIGHT_TYPE_ID,
        tier: "tier1",
        main: true,
        winsKey: "northlightWins",
        recordKey: "eventState",
        holdersOf: (ev) => [
            ...(ev?.rounds || []).map((round, i) => ({ section: "lives", group: `R${i + 1}`, holder: { lives: round.matches } })),
            { section: "playoffs", group: "P", holder: ev?.playoffs },
        ],
    },
    lotusCh: {
        typeId: LOTUS_CH_TYPE_ID,
        tier: "tier15",
        main: false,
        recordKey: "eventState",
        holdersOf: (ev) => [{ section: "bracket", group: "L", holder: ev?.bracket }],
    },
    lotusMain: {
        typeId: LOTUS_TYPE_ID,
        tier: "tier1",
        main: true,
        winsKey: "lotusWins",
        recordKey: "eventState",
        holdersOf: (ev) => [
            ...Object.entries(ev?.groups || {}).map(([group, holder]) => ({ section: "groups", group, holder: { rr: holder?.matches || [] } })),
            { section: "playoffs", group: "P", holder: ev?.playoffs },
        ],
    },
    eloMain: roundsEvent(FACEOFF_ELO_TYPE_ID, "eloClashWins", {
        partsOf: (section, group) => ["Elo Stage", `Round ${String(group ?? "").replace("R", "")}`],
        points: { ...LATE_POINTS, qf: "SEMIFINAL POINT!!!" },
        hallSections: [["Elo Stage", "L"], ["Playoffs", "PO"]],
    }),
    fortuneMain: roundsEvent(FORTUNE_TYPE_ID, "fortuneWins", {
        partsOf: () => ["Draw Stage"],
        points: { ...LATE_POINTS, r6: "SEMIFINAL POINT!!!" },
        hallSections: [["Draw Stage", "L"], ["Playoffs", "PO"]],
    }),
    compassMain: roundsEvent(COMPASS_TYPE_ID, "compassWins", {
        partsOf: () => ["Throne Stage"],
        points: { ...LATE_POINTS, kh: "THRONE POINT!!!" },
        hallSections: [["Throne Stage", "L"], ["Playoffs", "PO"]],
    }),
    islandMain: roundsEvent(CLUTCH_ISLAND_TYPE_ID, "islandWins", {
        partsOf: (section, group, stage) => [`Day ${String(stage ?? "").replace("d", "")}`, `Pod ${group}`],
        points: LATE_POINTS,
        hallSections: [["Day 1", "D1"], ["Day 2", "D2"], ["Day 3", "D3"], ["Playoffs", "PO"]],
    }),
};

export const opsPartsOf = (event, section, group, stage) => {
    const parts = OPS_EVENTS[event]?.partsOf;
    if (!parts) return null;
    return section === "playoffs" ? ["Playoffs"] : parts(section, group, stage);
};

export const opsPointLabelOf = (event, stage) => {
    const points = OPS_EVENTS[event]?.points;
    return points ? points[stage] ?? "MATCH POINT!!!" : null;
};

export const isOpsEvent = (event) => !!OPS_EVENTS[event];

export const opsEventOf = (event) => OPS_EVENTS[event] ?? null;

export const isOpsMainType = (typeId) => Object.values(OPS_EVENTS).some((event) => event.main && event.typeId === typeId);
