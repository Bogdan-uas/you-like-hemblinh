import { isOpsEvent, opsEventOf } from "./eventKinds.js";
import { officialHostOf } from "./officialHosts.js";
import { PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID, FACEOFF_ELO_TYPE_ID, FORTUNE_TYPE_ID, COMPASS_TYPE_ID, CLUTCH_ISLAND_TYPE_ID } from "./tournamentTypes.jsx";

const OPS_MEDALS = {
    [STORMDRAFT_CLASH_TYPE_ID]: "clash",
    [NORTHLIGHT_TYPE_ID]: "northlight",
    [LOTUS_TYPE_ID]: "lotusac",
    [FACEOFF_ELO_TYPE_ID]: "eloclash",
    [FORTUNE_TYPE_ID]: "fortune",
    [COMPASS_TYPE_ID]: "compass",
    [CLUTCH_ISLAND_TYPE_ID]: "island",
};

const PEM_MEDALS = { [FIVEFOLD_MASTERS_TYPE_ID]: "fivefold", [NIGHTFALL_MASTERS_TYPE_ID]: "nightfall", [PEM_BIG_TYPE_ID]: "pembig" };

const EVENT_MEDALS = { pmWorld: "premierworld", pmsFinal: "season", ewc: "ewc", swc: "swc", ess: "ess", pgxGm: "pgx", pbs: "bounty", gpl: "gpl" };

export const medalVariantOf = (record) => {
    if (!record) return null;
    const { event, type, number } = record;
    if (isOpsEvent(event)) {
        const ops = opsEventOf(event);
        return ops.main ? OPS_MEDALS[ops.typeId] ?? OPS_MEDALS[type] ?? null : null;
    }
    if (EVENT_MEDALS[event]) return EVENT_MEDALS[event];
    if (event === "main") return PEM_MEDALS[type] ?? "pemsmall";
    if (event) return null;
    if (number == null) return "original";
    const { host, creator } = officialHostOf(number);
    return creator ? "original" : `official-${host.id}`;
};
