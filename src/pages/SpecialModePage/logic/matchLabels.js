import { swissNetTitle, PGX_SWISS_FORMAT } from "./swiss.js";
import { qualifierStageLabel, PLAY_IN_GROUP } from "./qualifier.jsx";
import { pemGroupStageLabel } from "./pemSeries.jsx";
import { eclStageLabel } from "./ecl.jsx";
import { skylinesStageLabel, SKYLINES_ROOF, getSkylinesFloorName } from "./skylines.jsx";
import { pgxStageLabel } from "./pgx.jsx";
import { essStageLabel } from "./ess.jsx";
import { swcStageLabel } from "./swc.jsx";
import { ewcStageLabel } from "./ewc.jsx";
import { premierStageLabel } from "./premier.jsx";
import { lotusRoundOfMatchId } from "./lotus.jsx";
import { isOpsEvent, opsPartsOf } from "./eventKinds.js";
import { pemStage1StageLabel } from "./pemStage1.jsx";
import { stageLabelPlayoffs } from "./playoffs.js";
import { FM_GROUP, NIGHTFALL_MASTERS_TYPE_ID } from "./masters.jsx";

export const matchTitleOf = (ctx) => {
    if (!ctx) return "";
    if (ctx.type === "swiss") return swissNetTitle(ctx.net);
    if (ctx.type === "qualifier") return qualifierStageLabel(ctx.stage);
    if (ctx.type === "pemGroup") return pemGroupStageLabel(ctx.stage, ctx.group);
    if (ctx.type === "ecl") return eclStageLabel(ctx.stage);
    if (ctx.type === "skyline") return skylinesStageLabel(ctx.stage);
    if (ctx.type === "pgxCm" || ctx.type === "pgxIm") return pgxStageLabel(ctx.type === "pgxIm" ? "im" : "cm", ctx.stage);
    if (ctx.type === "essLq" || ctx.type === "essCh" || ctx.type === "essFin") return essStageLabel(ctx.type, ctx.stage);
    if (ctx.type === "swcSc" || ctx.type === "swcMain") return swcStageLabel(ctx.type, ctx.stage);
    if (ctx.type === "ewcOq" || ctx.type === "ewcMain") return ewcStageLabel(ctx.type, ctx.stage);
    if (ctx.type === "pmsGroups" || ctx.type === "pmsShowdown" || ctx.type === "pmsFinal" || ctx.type === "pmWorld" || isOpsEvent(ctx.type)) return premierStageLabel(ctx.type, ctx.stage);
    if (ctx.type === "pemStage1") return pemStage1StageLabel(ctx.stage);
    if (ctx.type === "cstGroup") return `Group ${ctx.group}`;
    if (ctx.type === "gccLeague") return `Matchday ${ctx.matchday}`;
    return stageLabelPlayoffs(ctx.stage);
};

export const matchSmallLabelOf = (ctx, isPemBig = false, pemType = null) => {
    if (!ctx) return "";
    if (ctx.type === "playoffs") return "";
    if (ctx.type === "qualifier") return ctx.group === PLAY_IN_GROUP ? "Open Qualifier" : `Group ${ctx.group}`;
    if (ctx.type === "pemGroup") return ctx.group === FM_GROUP ? "Main Bracket" : isPemBig ? `Stage II | Group ${ctx.group}` : `Group ${ctx.group}`;
    if (ctx.type === "pemStage1") return pemType === NIGHTFALL_MASTERS_TYPE_ID ? `Group Stage | Group ${ctx.group}` : `Stage I | Group ${ctx.group}`;
    if (ctx.type === "ecl") return "";
    if (ctx.type === "pgxCm") {
        return ctx.section === "playIn" ? "Play-ins" : ctx.section === "deciders" ? "Deciders" : `Group Stage | Group ${ctx.group}`;
    }
    if (ctx.type === "pgxIm") return ctx.section === "entry" ? "" : "Main Bracket";
    if (ctx.type === "essLq") return `Ladder ${ctx.group}`;
    if (ctx.type === "essCh") return ctx.section === "playoffs" ? "Playoffs" : `Group Stage | Group ${ctx.group}`;
    if (ctx.type === "essFin") return "";
    if (ctx.type === "swcSc") return `Storm Chase | Bracket ${ctx.group}`;
    if (ctx.type === "swcMain") return ctx.section === "playoffs" ? "Playoffs" : `Group Stage | Group ${ctx.group}`;
    if (ctx.type === "ewcOq") return ctx.section === "playin" ? "Open Qualifier | Play-in" : ctx.section === "knockout" ? "Open Qualifier | Knockout Stage" : `Open Qualifier | Group ${ctx.group}`;
    if (ctx.type === "ewcMain") return ctx.section === "playoffs" ? "Playoffs" : `Group Stage | Group ${ctx.group}`;
    if (ctx.type === "pmsGroups") return ctx.section === "qualification" ? "Groups | Qualification" : `Groups | Group ${ctx.group}`;
    if (ctx.type === "pmsShowdown" || ctx.type === "sdClash") return "Bracket";
    if (ctx.type === "nlMain") return ctx.section === "playoffs" ? "Playoffs" : `Lives Stage | Round ${String(ctx.group ?? "").replace("R", "")}`;
    const opsParts = opsPartsOf(ctx.type, ctx.section, ctx.group, ctx.stage);
    if (opsParts) return opsParts.join(" | ");
    if (ctx.type === "lotusCh") return "Lotus Challenger";
    if (ctx.type === "lotusMain") return ctx.section === "playoffs" ? "Playoffs" : `Group ${ctx.group} | Round ${lotusRoundOfMatchId(ctx.matchId)}`;
    if (ctx.type === "pmsFinal" || ctx.type === "pmWorld") return ctx.section === "playoffs" ? "Playoffs" : `Group Stage | Group ${ctx.group}`;
    if (ctx.stageKey === "stage1" && ctx.format === PGX_SWISS_FORMAT) return "Swiss Stage";
    if (ctx.type === "skyline") {
        return ctx.round === SKYLINES_ROOF ? "Rooftop Final" : `Round ${ctx.round + 1} | ${getSkylinesFloorName(ctx.floor)}`;
    }
    if (ctx.type === "cstGroup") return "Group Stage";
    if (ctx.type === "gccLeague") return "League Phase";
    if (ctx.stageKey === "stage1") return "Stage I";
    if (ctx.stageKey === "stage2") return "Stage II";
    if (ctx.stageKey === "stage3") return "Stage III";
    return "";
};
