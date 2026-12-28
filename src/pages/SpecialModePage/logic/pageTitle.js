import { useEffect, useMemo } from "react";
import { fitTitle, setTabTitle } from "../../../components/TabTitle/tabTitle.js";
import { trTeam } from "../../../i18n/translate.js";
import { officialHostOf } from "./officialHosts.js";
import { formatTournamentNumber } from "./tournamentNames.js";
import {
    CLUTCH_ISLAND_TYPE_ID,
    COMPASS_TYPE_ID,
    CST_TYPE_ID,
    ECL_TYPE_ID,
    ESS_CH_TYPE_ID,
    ESS_LQ_TYPE_ID,
    ESS_TYPE_ID,
    EWC_OQ_TYPE_ID,
    EWC_TYPE_ID,
    FACEOFF_ELO_TYPE_ID,
    FIVEFOLD_MASTERS_TYPE_ID,
    FORTUNE_TYPE_ID,
    GCC_TYPE_ID,
    GPL_TYPE_ID,
    LOTUS_CH_TYPE_ID,
    LOTUS_TYPE_ID,
    NIGHTFALL_MASTERS_TYPE_ID,
    NORTHLIGHT_TYPE_ID,
    PBS_TYPE_ID,
    PEM_BIG_TYPE_ID,
    PEM_SMALL_TYPE_ID,
    PGX_CM_TYPE_ID,
    PGX_GM_TYPE_ID,
    PGX_IM_TYPE_ID,
    PREMIER_FINAL_TYPE_ID,
    PREMIER_GROUPS_TYPE_ID,
    PREMIER_SHOWDOWN_TYPE_ID,
    PREMIER_WORLD_TYPE_ID,
    SWC_SC_TYPE_ID,
    SWC_TYPE_ID,
} from "./tournamentTypes.jsx";
import { SKYLINES_TYPE_ID } from "./skylines.jsx";

const SHORT_NAMES = {
    [PEM_SMALL_TYPE_ID]: "PEM Small",
    [PEM_BIG_TYPE_ID]: "PEM Big",
    [CST_TYPE_ID]: "CST",
    [ECL_TYPE_ID]: "ECL",
    [GPL_TYPE_ID]: "GPL",
    [GCC_TYPE_ID]: "GCC",
    [PBS_TYPE_ID]: "Bounty",
    [PGX_GM_TYPE_ID]: "PGX GM",
    [PGX_IM_TYPE_ID]: "PGX IM",
    [PGX_CM_TYPE_ID]: "PGX CM",
    [ESS_TYPE_ID]: "ESS",
    [ESS_CH_TYPE_ID]: "ESS Challenger",
    [ESS_LQ_TYPE_ID]: "ESS Ladder",
    [SWC_TYPE_ID]: "SWC",
    [SWC_SC_TYPE_ID]: "Storm Chase",
    [EWC_TYPE_ID]: "EWC",
    [EWC_OQ_TYPE_ID]: "EWC Qualifier",
    [PREMIER_GROUPS_TYPE_ID]: "Premier Groups",
    [PREMIER_SHOWDOWN_TYPE_ID]: "Premier Showdown",
    [PREMIER_FINAL_TYPE_ID]: "Premier Final",
    [PREMIER_WORLD_TYPE_ID]: "Premier World",
    [FIVEFOLD_MASTERS_TYPE_ID]: "Fivefold",
    [NIGHTFALL_MASTERS_TYPE_ID]: "Nightfall",
    [LOTUS_TYPE_ID]: "Lotus",
    [LOTUS_CH_TYPE_ID]: "Lotus Challenger",
    [NORTHLIGHT_TYPE_ID]: "Northlight",
    [FACEOFF_ELO_TYPE_ID]: "Elo Clash",
    [COMPASS_TYPE_ID]: "Compass",
    [FORTUNE_TYPE_ID]: "Fortune",
    [CLUTCH_ISLAND_TYPE_ID]: "Clutch Island",
    [SKYLINES_TYPE_ID]: "Skylines",
};

const shortEvent = ([typeId, number]) => {
    const known = Number(number) > 0;
    const name = typeId !== "Official" ? SHORT_NAMES[typeId] ?? typeId : known ? `${officialHostOf(number).host.name} Official` : "Official";
    return known ? `${name} ${formatTournamentNumber(typeId, number)}` : name;
};

const activeText = (selector) => [...document.querySelectorAll(selector)].find((node) => !node.closest('[data-sticky-anchor$="-switch"]'))?.textContent.trim() ?? "";

const shownPart = () => ({
    phase: activeText('[data-results-active="true"]').replace(/^Results of (the )?/, ""),
    group: activeText('[data-group-active="true"]'),
});

const tournamentTitle = (name, qualifier) => {
    const { phase, group } = shownPart();
    const step = qualifier ? "Qualifier" : group.startsWith("Group") && phase.startsWith("Group") ? "" : phase;
    const spot = group && step ? `${step}, ${group}` : group || step;
    return fitTitle(spot && `${name} · ${spot}`, group && step && `${name} · ${step} ${group.replace("Group ", "")}`, group && `${name} · ${group}`, step && `${name} · ${step}`, name);
};

const viewTitle = (name, view) => fitTitle(`${name} · ${view}`, `${name.replace(/^.+ (?=Official #)/, "")} · ${view}`, name);

const seriesTitle = ({ leftTeam, rightTeam, setsToWin, playerWonSets, playerLostSets, roundWins, roundLosses }) => {
    const left = trTeam(leftTeam?.name ?? "?");
    const right = trTeam(rightTeam?.name ?? "?");
    if (setsToWin === 1) {
        const over = playerWonSets || playerLostSets;
        return `${left} ${over ? playerWonSets : roundWins}:${over ? playerLostSets : roundLosses} ${right}`;
    }
    const sets = `${left} ${playerWonSets}:${playerLostSets} ${right}`;
    return fitTitle(roundWins || roundLosses ? `${sets} · ${roundWins}:${roundLosses}` : sets, sets);
};

export const usePageTitle = (screen) => {
    const { series, modal, summary, winners, hall, leaderboard, trophies, map, profile, intro, event, qualifier } = screen;
    const [typeId, number] = hall?.record ? [hall.record.event ? hall.record.type : "Official", hall.record.number] : event;
    const name = useMemo(() => shortEvent([typeId, number]), [typeId, number]);
    useEffect(() => {
        if (series) setTabTitle(series.phase === "phantom" ? "Special Mode" : seriesTitle(series));
        else if (modal) setTabTitle(`${modal[0].name} vs. ${modal[1].name}`);
        else if (summary) setTabTitle(viewTitle(name, "Pick'em"));
        else if (winners) setTabTitle(viewTitle(name, "Winners"));
        else if (hall) setTabTitle(hall.record ? viewTitle(name, hall.record.preview ? "Preview" : "Results") : "Hall of Fame");
        else if (leaderboard) setTabTitle(trophies ? "Trophy Room" : map ? "World Map" : profile ? `Team ${profile.name}` : "Leaderboard");
        else if (intro) setTabTitle("Special Mode");
        else setTabTitle(tournamentTitle(name, qualifier));
    });
};
