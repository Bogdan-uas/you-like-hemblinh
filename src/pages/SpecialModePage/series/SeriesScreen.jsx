import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import CountUp from "react-countup";
import css from "../SpecialModePage.module.css";
import { FestiveTwistTag } from "../../../festive/FestiveTwistTag.jsx";
import { setSeriesToastMode, setSeriesHud } from "../logic/renderSafeToast.js";
import Header from "../../../components/Header/Header.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FaCaretLeft, FaCaretRight } from "react-icons/fa";
import { FaRotateLeft } from "react-icons/fa6";
import { PenaltyCircles } from "../components/PenaltyCircles.jsx";
import { ExtendedRoundsOverlay } from "../components/ExtendedRounds.jsx";
import { QualifierBadge } from "../components/QualifierBadge.jsx";
import { ClassicCondition } from "../components/ConditionBadges.jsx";
import { MomentumStreakBadge } from "../components/StreakBadges.jsx";
import { PemSeriesTrophy, GplTrophy, PbsTrophy, PgxTrophy, SwcTrophy, EwcTrophy, OfficialTrophy, OfficialHostTrophy, PlaceMedal } from "../components/Trophies.jsx";
import { pgxStageLabel } from "../logic/pgx.jsx";
import { isSingleEclStage, eclStageLabel } from "../logic/ecl.jsx";
import { FM_GROUP, NIGHTFALL_MASTERS_TYPE_ID } from "../logic/masters.jsx";
import { isOpsEvent, opsEventOf, opsPartsOf, opsPointLabelOf } from "../logic/eventKinds.js";
import { knockoutPointLabelOf, playoffsPointLabelOf } from "../logic/pointLabels.js";
import { lotusRoundOfMatchId } from "../logic/lotus.jsx";
import { SKYLINES_ROOF, SKYLINES_FLOOR_COUNT, skylinesStageLabel, getSkylinesFloorName } from "../logic/skylines.jsx";
import { PENALTY_DISPLAY_CIRCLES } from "../logic/gameConstants.js";
import { isSinglePemGroupStage, pemGroupStageLabel, PEM_GROUP_QUALIFYING_STAGES } from "../logic/pemSeries.jsx";
import { isSinglePemStage1Stage, pemStage1StageLabel, PEM_STAGE1_QUALIFYING_STAGES } from "../logic/pemStage1.jsx";
import { PBS_STAGE_TITLES, PBS_VIEW_OF_ROUND } from "../logic/pbsConfig.js";
import { stageLabelPlayoffs } from "../logic/playoffs.js";
import { usesPlayoffsHud } from "../logic/playoffsHud.js";
import { isSingleQualifierStage, qualifierStageLabel, QUALIFIER_QUALIFYING_STAGES, PLAY_IN_GROUP } from "../logic/qualifier.jsx";
import { swissNetTitle, GPL_SWISS_FORMAT, PGX_SWISS_FORMAT } from "../logic/swiss.js";
import { getDisplayedRoundNumber } from "../logic/series.js";
import { getBrightness } from "../logic/colors.js";
import { LeadingIndicator } from "../components/LeadingIndicator.jsx";
import { RoundScore } from "../components/RoundScore.jsx";
import { SeriesBanner } from "../components/SeriesBanner.jsx";
import { GameControlModals } from "../screens/GameControlModals.jsx";
import { BestOfBadge } from "../components/BestOfBadge.jsx";
import { HudInsurance } from "../progress/HudPerks.jsx";
import { SetBadge, OvertimeBadge, SetHistory, PenaltyBadge, RoundBadge } from "../components/SeriesBadges.jsx";
import { useSpecialModeSettings, shortKeyCode } from "../logic/settings.js";
import { SimulateAttachment } from "../components/SimulateAttachment.jsx";
import { SecretPanel } from "../components/SecretPanel.jsx";
import { isCheatTargeting } from "../logic/secretCheats.js";
import { PickSideContext, pickLookOf } from "../logic/pickSide.js";
import { HudPick } from "../components/HudPick.jsx";
import { mirrorDeep } from "../logic/matchSides.js";
import { PemScorebug, PemIntro } from "./hud/PemHud.jsx";
import { PemExtendedRoundsOverlay } from "./hud/PemExtendedRounds.jsx";
import { PbsScorebug, PbsIntro, PbsExtendedRoundsOverlay } from "./hud/PbsHud.jsx";
import { SwcScorebug, SwcIntro, SwcExtendedRoundsOverlay } from "./hud/SwcHud.jsx";
import { EwcScorebug, EwcIntro, EwcExtendedRoundsOverlay } from "./hud/EwcHud.jsx";
import { PgxScorebug, PgxIntro } from "./hud/PgxHud.jsx";
import { CstScorebug, CstIntro } from "./hud/CstHud.jsx";
import { FaceoffScorebug, FaceoffIntro } from "./hud/FaceoffHud.jsx";
import { kitHudOf } from "./hud/kitHuds.js";
import { LotusScorebug, LotusIntro, LotusExtendedRoundsOverlay, LotusDuel } from "./hud/LotusHud.jsx";
import { NightfallScorebug, NightfallIntro, NightfallExtendedRoundsOverlay, NightfallDuel } from "./hud/NightfallHud.jsx";
import { NorthlightScorebug, NorthlightIntro, NorthlightExtendedRoundsOverlay, NorthlightDuel } from "./hud/NorthlightHud.jsx";
import { EssScorebug, EssIntro, EssExtendedRoundsOverlay } from "./hud/EssHud.jsx";
import { HudTrophy } from "./hud/HudTrophies.jsx";
import { RollDuel } from "./hud/RollDuel.jsx";
import { essRungLabel, essFinalStageLabel, isSingleEssFinalStage, ESS_CH_STAGE_LABELS, ESS_TOP_RUNG } from "../logic/ess.jsx";
import { swcStageLabel, isSingleSwcStage } from "../logic/swc.jsx";
import { ewcStageLabel, isSingleEwcStage } from "../logic/ewc.jsx";
import { premierStageLabel } from "../logic/premier.jsx";
import { isFreshPemSeries, PEM_ENTRANCE_MS } from "./hud/pemHud.js";
import { OfficialIntro } from "./hud/OfficialIntro.jsx";
import { FitDown, FitScene } from "../../../components/FitBox/FitDown.jsx";
import { HostBadge } from "../worldMap/HostCity.jsx";
import { SkylinePlate, SkylineFloorFrame, SkylineStreak } from "./hud/SkylinesHud.jsx";
import skyCss from "./hud/Skylines.module.css";
import { TensionLayer } from "./TensionLayer.jsx";
import { SixSevenCue } from "../components/SixSeven.jsx";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import { PhantomIntro } from "../phantom/PhantomIntro.jsx";
import { PhantomBackdrop } from "../phantom/PhantomBackdrop.jsx";
import { PHANTOM_TROPHY_NAME, formatEggDate } from "../phantom/phantomQuest.js";
import { importanceOf } from "./tension.js";
import { trTeam } from "../../../i18n/translate.js";

const INTRO_ROOM = { official: 1250, ess: 1250, swc: 1140, cst: 1120, ewc: 1100 };

export function SeriesScreen({ header, series, labels, actions }) {
    useEffect(() => {
        document.documentElement.setAttribute("data-series-on", "");
        return () => document.documentElement.removeAttribute("data-series-on");
    }, []);

    const {
        isLeaderboardButtonShown,
        isLeaderboardOpen,
        isButtonLocked,
        isScoreBoardButtonLocked,
        isScoreBoardResetButtonLocked,
        handleAddPlacingsClick,
        handleRemovePlacingsClick,
        hasAnyPlacings,
        handleSecretButtonContextMenu,
        secret,
        isRestartModalOpen,
        confirmRestart,
        isTerminateModalOpen,
        confirmTerminate,
        setIsRestartModalOpen,
        setIsTerminateModalOpen,
        setIsLeaderboardOpen,
        setIsScoreBoardResetModalOpen,
        navigate,
        pageLink,
    } = header;
    const { gambleKey, showGambleKey, broadcastIntro } = useSpecialModeSettings();
    const {
        seriesState,
        activePhase,
        setsToWin,
        loserOpacity,
        extendedRoundDetails,
        roundLog,
        isSeriesPointWins,
        isSetPointWins,
        overtimeTarget,
        displayedMiniSquares,
        finalRoundMinis,
        isSeriesPointLosses,
        isSetPointLosses,
        overtimeToWin,
    } = series;
    const {
        tournamentLabel,
        pemLabel,
        qualifierLabel,
        cstLabel,
        eclLabel,
        skylinesLabel,
        pgxCmLabel,
        pgxImLabel,
        essLqLabel,
        essChLabel,
        essLabel,
        swcScLabel,
        swcLabel,
        ewcOqLabel,
        ewcLabel,
        premierLabel,
        isPgxMainPhase,
        isCstPhase,
        isPemMainPhase,
        isPemBigSeries,
        pemType,
        gccLabel,
        isGccPhase,
        isGplMainPhase,
        isPbsPhase,
        pbsLabel,
        getOvertimeLabel,
        getPenaltyMessage,
        seriesHud = "official",
        seriesSkin,
        officialHost = null,
        hudEventName,
        hudEventNumber,
        host = null,
        hostTitle = null,
        tensionTier = "official",
    } = labels;
    const shownCheat = seriesState.pickIsRight ? mirrorDeep(secret?.activeCheat) : secret?.activeCheat;
    const panelSecret = seriesState.pickIsRight && secret
        ? {
            ...secret,
            activeCheat: shownCheat,
            toggleTeamCheat: (side) => secret.toggleTeamCheat(mirrorDeep(side)),
            toggleScript: (script, side) => secret.toggleScript(script, mirrorDeep(side)),
            info: secret.info
                ? {
                    ...mirrorDeep(secret.info),
                    round: 1 - secret.info.round,
                    mini: { ...mirrorDeep(secret.info.mini), edgeLeft: secret.info.mini.edgeRight, edgeRight: secret.info.mini.edgeLeft },
                }
                : null,
            peekedRoll: mirrorDeep(secret.peekedRoll),
        }
        : secret;
    const isBroadcastHud = seriesHud === "pem" || seriesHud === "gpl" || seriesHud === "pbs" || seriesHud === "pgx" || seriesHud === "cst" || seriesHud === "ess" || seriesHud === "gcc" || seriesHud === "swc" || seriesHud === "ewc" || seriesHud === "faceoff" || seriesHud === "lotus" || seriesHud === "nightfall" || seriesHud === "northlight" || !!kitHudOf(seriesHud);
    const kitHud = kitHudOf(seriesHud, officialHost?.id);
    const toastHud = seriesHud === "lotus" && officialHost?.id === "lotus" ? "bloom" : seriesHud;
    const hudTrophyType = officialHost
        ? `official-${officialHost.id}`
        : seriesState.phase === "pmsGroups" || seriesState.phase === "pmsShowdown"
        ? "none"
        : seriesState.phase === "pmsFinal" || seriesState.phase === "pmWorld"
        ? seriesState.phase
        : isOpsEvent(seriesState.phase)
        ? opsEventOf(seriesState.phase).typeId
        : seriesHud === "pgx"
        ? seriesState.phase === "pgxCm" ? "pgxCm" : seriesState.phase === "pgxIm" ? "pgxIm" : "pgx"
        : seriesHud === "ess" ? "ecl" : seriesHud === "gpl" || seriesHud === "pbs" || seriesHud === "cst" || seriesHud === "gcc" || seriesHud === "swc" || seriesHud === "ewc" ? seriesHud : pemType;
    const officialStyle = officialHost?.id ?? null;
    const pemTheme = officialStyle === "pem" ? "pem_official" : seriesHud;
    const isEssEventSeries = seriesState.phase === "essLq" || seriesState.phase === "essCh" || seriesState.phase === "essFin";
    const essHudProps = {
        mark: officialHost ? "ELITE" : isEssEventSeries ? "ESS" : "ECL",
        trophy: officialHost ? <HudTrophy type={hudTrophyType} size={16} /> : seriesState.phase === "essFin" ? <HudTrophy type="ess" size={16} /> : seriesState.phase === "essCh" ? <HudTrophy type="essCh" size={16} /> : null,
        lite: seriesState.phase === "essLq",
    };
    const { handlePenaltyShot, handleSeriesGamble, setIntroPlaying, simulation, recall = null, quick = false } = actions;
    const phantom = seriesState.phase === "phantom" ? seriesState.phantom ?? {} : null;

    const labelParts = useMemo(() => {
        if (!seriesState.active || !seriesState.leftTeam || !seriesState.rightTeam) return null;

        let event = null;
        let stage = null;
        let big = "";
        let lead = null;

        if (seriesState.phase === "phantom") {
            const ph = seriesState.phantom ?? {};
            event = "Season 0";
            stage = ph.replay ? `Rewatch · ${formatEggDate(ph.at)}` : null;
            big = "Exhibition";
        } else if (seriesState.phase === "qualifier") {
            event = qualifierLabel ?? pemLabel;
            stage = seriesState.qualifierGroup === PLAY_IN_GROUP ? "Open Qualifier" : `Group ${seriesState.qualifierGroup}`;
            big = qualifierStageLabel(seriesState.qualifierStage);
        } else if (seriesState.phase === "pemGroup") {
            event = pemLabel;
            stage = seriesState.pemGroup === FM_GROUP ? "Main Bracket" : `${isPemBigSeries ? "Stage II · " : ""}Group ${seriesState.pemGroup}`;
            big = pemGroupStageLabel(seriesState.pemGroupStage, seriesState.pemGroup);
        } else if (seriesState.phase === "pemStage1") {
            event = pemLabel;
            stage = `${pemType === NIGHTFALL_MASTERS_TYPE_ID ? "Group Stage" : "Stage I"} · Group ${seriesState.pemStage1Group}`;
            big = pemStage1StageLabel(seriesState.pemStage1Stage);
        } else if (seriesState.phase === "ecl") {
            event = eclLabel;
            big = eclStageLabel(seriesState.eclStage);
        } else if (seriesState.phase === "skyline") {
            event = skylinesLabel;
            stage = seriesState.skylineRound === SKYLINES_ROOF
                ? "Rooftop Final"
                : `Round ${(seriesState.skylineRound ?? 0) + 1} · ${getSkylinesFloorName(seriesState.skylineFloor)}`;
            big = skylinesStageLabel(seriesState.skylineStage);
        } else if (seriesState.phase === "gccLeague") {
            event = gccLabel;
            stage = "League Phase";
            big = `Matchday ${seriesState.gccMatchday}`;
        } else if (seriesState.phase === "pgxCm") {
            event = pgxCmLabel;
            stage = seriesState.pgxSection === "playIn"
                ? "Play-ins"
                : seriesState.pgxSection === "deciders"
                    ? "Deciders"
                    : `Group Stage · Group ${seriesState.pgxGroup}`;
            big = pgxStageLabel("cm", seriesState.pgxStage);
        } else if (seriesState.phase === "pgxIm") {
            event = pgxImLabel;
            stage = seriesState.pgxSection === "entry" ? null : "Main Bracket";
            big = pgxStageLabel("im", seriesState.pgxStage);
        } else if (seriesState.phase === "essLq") {
            event = essLqLabel;
            stage = `Ladder ${seriesState.essGroup}`;
            big = essRungLabel(seriesState.essStage);
        } else if (seriesState.phase === "essCh") {
            event = essChLabel;
            stage = seriesState.essSection === "playoffs" ? "Playoffs" : `Group Stage · Group ${seriesState.essGroup}`;
            big = ESS_CH_STAGE_LABELS[seriesState.essStage] ?? "";
        } else if (seriesState.phase === "essFin") {
            event = essLabel;
            big = essFinalStageLabel(seriesState.essStage);
        } else if (seriesState.phase === "pmsGroups") {
            event = premierLabel;
            stage = seriesState.essSection === "qualification" ? "Qualification Matches" : `Groups · Group ${seriesState.essGroup}`;
            big = premierStageLabel("pmsGroups", seriesState.essStage);
        } else if (seriesState.phase === "pmsShowdown") {
            event = premierLabel;
            stage = "Bracket";
            big = premierStageLabel("pmsShowdown", seriesState.essStage);
        } else if (seriesState.phase === "pmsFinal" || seriesState.phase === "pmWorld") {
            event = premierLabel;
            stage = seriesState.essSection === "playoffs" ? "Playoffs" : `Group Stage · Group ${seriesState.essGroup}`;
            big = premierStageLabel(seriesState.phase, seriesState.essStage);
        } else if (isOpsEvent(seriesState.phase)) {
            event = premierLabel;
            const opsParts = opsPartsOf(seriesState.phase, seriesState.essSection, seriesState.essGroup, seriesState.essStage);
            stage = opsParts
                ? opsParts.join(" · ")
                : seriesState.phase === "sdClash"
                ? "Bracket"
                : seriesState.phase === "nlMain"
                ? (seriesState.essSection === "playoffs" ? "Playoffs" : `Lives Stage · Round ${String(seriesState.essGroup ?? "").replace("R", "")}`)
                : seriesState.phase === "lotusCh"
                ? "Lotus Challenger"
                : seriesState.essSection === "playoffs" ? "Playoffs" : `Group ${seriesState.essGroup}`;
            big = premierStageLabel(seriesState.phase, seriesState.essStage);
            if (seriesState.phase === "lotusMain" && seriesState.essSection === "groups") lead = `Round ${lotusRoundOfMatchId(seriesState.essMatchId)}`;
        } else if (seriesState.phase === "ewcOq") {
            event = ewcOqLabel;
            stage = seriesState.essSection === "playin" ? "Play-in" : seriesState.essSection === "knockout" ? "Knockout Stage" : `Group Stage · Group ${seriesState.essGroup}`;
            big = ewcStageLabel("ewcOq", seriesState.essStage);
        } else if (seriesState.phase === "ewcMain") {
            event = ewcLabel;
            stage = seriesState.essSection === "playoffs" ? "Playoffs" : `Group Stage · Group ${seriesState.essGroup}`;
            big = ewcStageLabel("ewcMain", seriesState.essStage);
        } else if (seriesState.phase === "swcSc") {
            event = swcScLabel;
            stage = `Bracket ${seriesState.essGroup}`;
            big = swcStageLabel("swcSc", seriesState.essStage);
        } else if (seriesState.phase === "swcMain") {
            event = swcLabel;
            stage = seriesState.essSection === "playoffs" ? "Playoffs" : `Group Stage · Group ${seriesState.essGroup}`;
            big = swcStageLabel("swcMain", seriesState.essStage);
        } else if (seriesState.phase === "cstGroup") {
            event = cstLabel;
            stage = "Group Stage";
            big = `Group ${seriesState.cstGroup}`;
        } else if (seriesState.phase === "playoffs" && isPbsPhase) {
            event = pbsLabel;
            stage = PBS_STAGE_TITLES[PBS_VIEW_OF_ROUND[seriesState.playoffsStage]];
            big = stageLabelPlayoffs(seriesState.playoffsStage);
        } else if (seriesState.phase === "playoffs") {
            event = isCstPhase ? cstLabel : isGccPhase ? gccLabel : isPemMainPhase ? pemLabel : tournamentLabel;
            stage = "Playoffs";
            big = stageLabelPlayoffs(seriesState.playoffsStage);
        } else if (seriesState.phase === "stage1" || seriesState.phase === "stage2" || seriesState.phase === "stage3") {
            event = tournamentLabel;
            stage = seriesState.swissFormat === PGX_SWISS_FORMAT ? "Swiss Stage" : { stage1: "Stage I", stage2: "Stage II", stage3: "Stage III" }[seriesState.phase];
            big = swissNetTitle(seriesState.swissNet);
        }

        const isPgxSeries = seriesState.phase === "pgxCm" || seriesState.phase === "pgxIm";
        const isSwcSeries = seriesState.phase === "swcSc" || seriesState.phase === "swcMain";
        const isEwcSeries = seriesState.phase === "ewcOq" || seriesState.phase === "ewcMain";
        const isEssSeries = seriesState.phase === "essLq" || seriesState.phase === "essCh" || seriesState.phase === "essFin" || isSwcSeries || isEwcSeries || seriesState.phase === "pmsGroups" || seriesState.phase === "pmsShowdown" || seriesState.phase === "pmsFinal" || seriesState.phase === "pmWorld" || isOpsEvent(seriesState.phase);
        const isQualifierSeries = seriesState.phase === "qualifier" || seriesState.phase === "pgxCm" || seriesState.phase === "essLq" || seriesState.phase === "swcSc" || seriesState.phase === "ewcOq" || seriesState.phase === "pmsGroups";
        const isPemGroupSeries = seriesState.phase === "pemGroup";
        const isPemStage1Series = seriesState.phase === "pemStage1";
        const isEclSeries = seriesState.phase === "ecl" || seriesState.phase === "skyline" || seriesState.phase === "pgxIm";
        const isGccSeries = isGccPhase && (seriesState.phase === "gccLeague" || seriesState.phase === "playoffs");
        const isCstSeries =
            (isCstPhase && (seriesState.phase === "cstGroup" || seriesState.phase === "playoffs")) || isEclSeries || isGccSeries;
        const isPemSeries = isPemMainPhase && (isPemGroupSeries || isPemStage1Series || seriesState.phase === "playoffs");

        const seriesMatchNumber =
            seriesState.phase === "playoffs"
                ? seriesState.playoffsMatchNumber
                : isPgxSeries
                    ? seriesState.pgxMatchNumber ?? 1
                : isEssSeries
                    ? seriesState.essMatchNumber ?? 1
                : isQualifierSeries
                    ? seriesState.qualifierMatchNumber ?? 1
                    : isPemGroupSeries
                        ? seriesState.pemGroupMatchNumber ?? 1
                        : isPemStage1Series
                            ? seriesState.pemStage1MatchNumber ?? 1
                            : isEclSeries
                                ? (seriesState.phase === "skyline" ? seriesState.skylineMatchNumber : seriesState.eclMatchNumber) ?? 1
                                : seriesState.phase === "cstGroup"
                                    ? seriesState.cstMatchNumber ?? 1
                                    : seriesState.phase === "gccLeague"
                                        ? seriesState.gccMatchNumber ?? 1
                                        : seriesState.swissMatchNumber ?? 1;

        const showSeriesMatchNumber = seriesState.phase === "essLq" || seriesState.phase === "phantom"
            ? false
            : isOpsEvent(seriesState.phase) || ["pmsGroups", "pmsShowdown", "pmsFinal", "pmWorld"].includes(seriesState.phase)
            ? seriesState.essMatchNumber != null
            : isSwcSeries
            ? !isSingleSwcStage(seriesState.phase, seriesState.essStage)
            : isEwcSeries
            ? !isSingleEwcStage(seriesState.phase, seriesState.essStage)
            : seriesState.phase === "essCh"
            ? ["uo", "qf", "sf"].includes(seriesState.essStage)
            : seriesState.phase === "essFin"
            ? !isSingleEssFinalStage(seriesState.essStage)
            : seriesState.phase === "pgxCm"
            ? ["pr1", "pr2", "uo", "dq"].includes(seriesState.pgxStage)
            : seriesState.phase === "pgxIm"
            ? seriesState.pgxStage === "er" || !isSingleEclStage(seriesState.pgxStage)
            : isQualifierSeries
            ? !isSingleQualifierStage(seriesState.qualifierStage)
            : isPemGroupSeries
                ? !isSinglePemGroupStage(seriesState.pemGroupStage, seriesState.pemGroup)
                : isPemStage1Series
                    ? !isSinglePemStage1Stage(seriesState.pemStage1Stage)
                    : isEclSeries
                        ? (seriesState.phase === "skyline" ? seriesState.skylineStage === "o" || seriesState.skylineStage === "sf" : !isSingleEclStage(seriesState.eclStage))
                        : seriesState.playoffsStage !== "gf" && seriesState.playoffsStage !== "thirdPlace";

        return { event, stage, lead, big, isQualifierSeries, isCstSeries, isPemSeries, seriesMatchNumber, showSeriesMatchNumber };
    }, [seriesState, tournamentLabel, pemLabel, qualifierLabel, cstLabel, eclLabel, skylinesLabel, pgxCmLabel, pgxImLabel, essLqLabel, essChLabel, essLabel, swcScLabel, swcLabel, ewcOqLabel, ewcLabel, premierLabel, gccLabel, pbsLabel, isCstPhase, isGccPhase, isPbsPhase, isPemMainPhase, isPemBigSeries, pemType]);

    const seriesLabelNode = useMemo(() => {
        if (!labelParts) return null;

        const { setsToWin, setNumber } = seriesState;
        const { event, stage, lead, big, isQualifierSeries, isCstSeries, isPemSeries, seriesMatchNumber, showSeriesMatchNumber } = labelParts;

        return (
            <>
                <span className={css.series_label}>
                    <span className={css.series_upper_label}>
                        <motion.span
                            key={`event-${`${seriesState.phase}-${seriesState.swissNet ?? seriesState.playoffsStage ?? seriesState.qualifierStage ?? seriesState.pemGroupStage ?? seriesState.pemStage1Stage ?? seriesState.eclStage ?? seriesState.skylineStage ?? seriesState.pgxStage}`}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 40 }}
                            transition={{ duration: 0.6 }}
                            className={css.series_label_side}
                            style={{ alignItems: "flex-end", textAlign: "right" }}
                        >
                            <span className={css.series_label_event}>{event}</span>
                            {stage ? <span className={css.series_label_caption}>{[stage, lead].filter(Boolean).join(" · ")}</span> : null}
                        </motion.span>
                        <motion.span
                            initial={{ opacity: 0, y: -40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            transition={{ duration: 0.6 }}
                            className={seriesState.phase === "skyline" ? skyCss.label_plate : `${css.series_label_medallion} ${isQualifierSeries ? css.series_label_medallion_wide : ""}`}
                        >
                            {seriesState.phase === "phantom" ? (
                                <EpicTrophyIcon variant="phantom" size={32} title={PHANTOM_TROPHY_NAME} />
                            ) : seriesState.phase === "skyline" ? (
                                <SkylinePlate seriesState={seriesState} />
                            ) : isQualifierSeries ? (
                                <QualifierBadge height={20} />
                            ) : seriesState.phase === "ewcMain" ? (
                                <EwcTrophy />
                            ) : seriesState.phase === "swcMain" ? (
                                <SwcTrophy />
                            ) : isCstSeries ? (
                                <span className={css.series_label_vs}><PlaceMedal place={1} /></span>
                            ) : isPemSeries || isGplMainPhase || isPbsPhase || isPgxMainPhase ? (
                                isPbsPhase ? <PbsTrophy /> : isGplMainPhase ? <GplTrophy /> : isPgxMainPhase ? <PgxTrophy /> : <PemSeriesTrophy type={pemType} />
                            ) : officialHost ? (
                                <OfficialHostTrophy host={officialHost.id} />
                            ) : (
                                <OfficialTrophy />
                            )}
                        </motion.span>
                        <motion.span
                            key={`big-${big}`}
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.6 }}
                            className={css.series_label_side}
                            style={{ alignItems: "flex-start" }}
                        >
                            <span className={css.series_label_title}>
                                {big}
                                {showSeriesMatchNumber ? (
                                    <span className={`${css.points} ${css.series_label_number}`}>#{seriesMatchNumber}</span>
                                ) : null}
                            </span>
                        </motion.span>
                    </span>
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className={css.round_text}
                        style={{ fontSize: "24px", marginBottom: "2px", marginTop: "10px", marginLeft: "-2px", display: "flex" }}
                    >
                        <BestOfBadge bestOf={setsToWin * 2 - 1} size={20} />
                    </motion.span>
                    <span className={css.hud_tokens_row}>
                        {seriesState.phase === "phantom" ? null : <HudInsurance variant="official" seriesState={seriesState} />}
                    </span>
                    {setsToWin !== 1 ? (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className={css.round_text}
                            style={{ fontSize: "24px", display: "flex", alignItems: "center", height: "24px", marginTop: "2px", marginBottom: "8px" }}
                        >
                            <SetBadge set={setNumber} isDecider={setNumber === setsToWin * 2 - 1} size={20} />
                        </motion.span>
                    ) : setsToWin !== 1 ? (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className={css.round_text}
                            style={{ fontSize: "28px", userSelect: "none" }}
                        >
                            &nbsp;
                        </motion.span>
                    ) : null}
                    {setsToWin !== 1 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                            style={{ display: "flex", justifyContent: "center", transition: "none" }}
                        >
                            <SetHistory seriesState={seriesState} />
                        </motion.div>
                    ) : null}
                </span>
            </>
        );
    }, [labelParts, seriesState, isGplMainPhase, isPbsPhase, isPgxMainPhase, pemType, officialHost]);

    const getPointLabel = () => {
        if (seriesState.phase === "cstGroup" || seriesState.phase === "gccLeague") return "MATCH POINT!!!";

        if (seriesState.phase === "qualifier") {
            if (!QUALIFIER_QUALIFYING_STAGES.includes(seriesState.qualifierStage)) return "MATCH POINT!!!";
            return qualifierLabel ? "QUALIFICATION POINT!!!" : "MAIN EVENT POINT!!!";
        }

        if (seriesState.phase === "pemGroup") {
            return PEM_GROUP_QUALIFYING_STAGES.includes(seriesState.pemGroupStage)
                ? "PLAYOFFS POINT!!!"
                : "MATCH POINT!!!";
        }

        if (seriesState.phase === "pemStage1") {
            return PEM_STAGE1_QUALIFYING_STAGES.includes(seriesState.pemStage1Stage)
                ? "STAGE II POINT!!!"
                : "MATCH POINT!!!";
        }

        if (seriesState.phase === "pmsShowdown") return knockoutPointLabelOf(seriesState.essStage, { sf: "SEASON FINAL POINT!!!" });

        if (seriesState.phase === "lotusCh") return knockoutPointLabelOf(seriesState.essStage, { sf: "QUALIFICATION POINT!!!" });

        const opsPoint = opsPointLabelOf(seriesState.phase, seriesState.essStage);
        if (opsPoint) return opsPoint;

        if (seriesState.phase === "nlMain" || seriesState.phase === "lotusMain") return knockoutPointLabelOf(seriesState.essStage);

        if (seriesState.phase === "sdClash") {
            if (seriesState.essStage === "gf") return "CHAMPIONSHIP POINT!!!";
            return seriesState.essStage === "uf" || seriesState.essStage === "cf" ? "GRAND FINAL POINT!!!" : "MATCH POINT!!!";
        }

        if (seriesState.phase === "pmsFinal" || seriesState.phase === "pmWorld") return knockoutPointLabelOf(seriesState.essStage, { uf: "SEMIFINAL POINT!!!" });

        if (seriesState.phase === "pmsGroups") {
            if (seriesState.essStage === "gf" || seriesState.essStage === "qm") return "SEASON FINAL POINT!!!";
            return seriesState.essStage === "uf" || seriesState.essStage === "cf" ? "GROUP FINAL POINT!!!" : "MATCH POINT!!!";
        }

        if (seriesState.phase === "ewcOq") {
            if (seriesState.essStage === "uf" || seriesState.essStage === "lr2") return "KNOCKOUT STAGE POINT!!!";
            return knockoutPointLabelOf(seriesState.essStage, { qf: "QUALIFICATION POINT!!!" });
        }

        if (seriesState.phase === "ewcMain") {
            if (seriesState.essStage === "us" || seriesState.essStage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(seriesState.essStage);
        }

        if (seriesState.phase === "swcSc") return knockoutPointLabelOf(seriesState.essStage, { sf: "FINAL POINT!!!", f: "QUALIFICATION POINT!!!" });

        if (seriesState.phase === "swcMain") {
            if (seriesState.essStage === "uf" || seriesState.essStage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(seriesState.essStage);
        }

        if (seriesState.phase === "essLq") return seriesState.essStage === ESS_TOP_RUNG ? "QUALIFICATION POINT!!!" : "NEXT RUNG POINT!!!";

        if (seriesState.phase === "essCh") {
            if (seriesState.essStage === "uf" || seriesState.essStage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(seriesState.essStage, { sf: "QUALIFICATION POINT!!!" });
        }

        if (seriesState.phase === "essFin") {
            if (seriesState.essStage === "uf" || seriesState.essStage === "cf") return "GRAND FINAL POINT!!!";
            if (seriesState.essStage === "gf") return "CHAMPIONSHIP POINT!!!";
            return "MATCH POINT!!!";
        }

        if (seriesState.phase === "pgxCm") {
            if (seriesState.pgxStage === "pr2") return "GROUP STAGE POINT!!!";
            if (seriesState.pgxStage === "uf" || seriesState.pgxStage === "lr2") return "DECIDERS POINT!!!";
            if (seriesState.pgxStage === "dq") return "QUALIFICATION POINT!!!";
            return "MATCH POINT!!!";
        }

        if (seriesState.phase === "pgxIm") {
            if (seriesState.pgxStage === "er") return "MAIN BRACKET POINT!!!";
            if (seriesState.pgxStage === "uf" || seriesState.pgxStage === "cf") return "GRAND FINAL POINT!!!";
            if (seriesState.pgxStage === "gf") return "GRANDMASTERS POINT!!!";
            return "MATCH POINT!!!";
        }

        if (seriesState.phase === "skyline") {
            if (seriesState.skylineStage === "w" && seriesState.skylineFloor > 1) return "ELEVATOR POINT!!!";
            return knockoutPointLabelOf(seriesState.skylineStage);
        }

        if (seriesState.phase === "ecl") {
            if (seriesState.eclStage === "gf") return "CHAMPIONSHIP POINT!!!";
            return seriesState.eclStage === "uf" || seriesState.eclStage === "cf"
                ? "GRAND FINAL POINT!!!"
                : "MATCH POINT!!!";
        }

        if (seriesState.phase === "playoffs") return playoffsPointLabelOf(seriesState.playoffsStage, isPbsPhase ? "pbs" : null);

        const pointNet = ["2:0", "2:1", "2:2"];

        if (!pointNet.includes(seriesState.swissNet)) {
            return "MATCH POINT!!!";
        }

        switch (seriesState.phase) {
            case "stage1":
                return seriesState.swissFormat === PGX_SWISS_FORMAT ? "PLAYOFFS POINT!!!" : "STAGE II POINT!!!";

            case "stage2":
                return seriesState.swissFormat === GPL_SWISS_FORMAT ? "PLAYOFFS POINT!!!" : "STAGE III POINT!!!";

            case "stage3":
                return "PLAYOFFS POINT!!!";

            default:
                return "MATCH POINT!!!";
        }
    };

    const leftAttempts = seriesState.penaltyLeftResults.length;
    const rightAttempts = seriesState.penaltyRightResults.length;

    const completedSuddenDeathPairs = Math.min(
        Math.max(0, leftAttempts - 5),
        Math.max(0, rightAttempts - 5)
    );

    const attemptsToDisplay =
        PENALTY_DISPLAY_CIRCLES + completedSuddenDeathPairs;

    const currentAttempt = seriesState.penaltyResolved
        ? Math.max(1, leftAttempts, rightAttempts)
        : Math.min(leftAttempts, rightAttempts) + 1;

    const inSuddenDeath = currentAttempt > 5 && !seriesState.penaltyResolved;

    const isPlayoffsStyleSeries = activePhase === "playoffs" || usesPlayoffsHud(seriesState.phase, seriesState);

    const {
        playerWonSets,
        playerLostSets,
        roundWins,
        roundLosses,
        miniWins,
        miniLosses,
        isOvertime,
        overtimeBlock,
        banner,
    } = seriesState;

    const displayedRound = getDisplayedRoundNumber(seriesState);
    const bannerAtMountRef = useRef(!!seriesState.banner);

    useEffect(() => {
        setSeriesToastMode(true);
        return () => setSeriesToastMode(false);
    }, []);

    useEffect(() => {
        setSeriesHud(toastHud);
        return () => setSeriesHud(null);
    }, [toastHud]);

    const [openingMode] = useState(() => (quick || !isFreshPemSeries(seriesState) ? "none" : broadcastIntro ? "intro" : isBroadcastHud ? "entrance" : "none"));
    const [isIntroPlaying, setIsIntroPlaying] = useState(openingMode !== "none");

    useEffect(() => {
        if (openingMode !== "entrance") return undefined;
        const timer = setTimeout(() => setIsIntroPlaying(false), PEM_ENTRANCE_MS);
        return () => clearTimeout(timer);
    }, [openingMode]);

    useLayoutEffect(() => {
        setIntroPlaying?.(isIntroPlaying);
    }, [isIntroPlaying, setIntroPlaying]);

    useLayoutEffect(() => () => setIntroPlaying?.(false), [setIntroPlaying]);
    const isGambleLocked = isButtonLocked || isIntroPlaying;

    const hudStageText = labelParts
        ? [
            seriesState.phase === "qualifier" && !String(labelParts.stage ?? "").includes("Qualifier") ? "Qualifier" : null,
            seriesState.phase === "playoffs" ? null : labelParts.stage,
            `${labelParts.lead ? `${labelParts.lead} · ` : ""}${labelParts.big}${labelParts.showSeriesMatchNumber ? ` #${labelParts.seriesMatchNumber}` : ""}`,
        ].filter(Boolean).join(isBroadcastHud ? " | " : " · ")
        : "";

    const hasLeftPoint = isSeriesPointWins || isSetPointWins;
    const hasRightPoint = isSeriesPointLosses || isSetPointLosses;
    const hudPoint = hasLeftPoint || hasRightPoint
        ? {
            side: hasLeftPoint && hasRightPoint ? "both" : hasLeftPoint ? "left" : "right",
            label: ((hasLeftPoint ? isSeriesPointWins : isSeriesPointLosses) ? getPointLabel() : "Set point").replace(/!+$/, ""),
        }
        : null;

    const pointPillStyle = (team) => ({
        background: team?.gradient,
        color: getBrightness(team?.color ?? "#2e2f42") > 190 ? "#2e2f42" : "#ffffff",
    });

    return (
        <PickSideContext.Provider value={phantom ? null : `${seriesState.pickIsRight ? "right" : "left"}:${pickLookOf(seriesHud, officialHost?.id, seriesState.phase)}`}>
            {phantom ? <PhantomBackdrop replay={!!phantom.replay} /> : null}
            <TensionLayer seriesState={seriesState} importance={importanceOf(labelParts?.big, seriesState.phase === "skyline" ? labelParts?.stage : null)} setsToWin={setsToWin} tier={tensionTier} disabled={quick} />
            {seriesState.phase === "phantom" ? null : <SixSevenCue seriesState={seriesState} disabled={quick} />}
            {host ? <HostBadge host={host} title={hostTitle} className={css.host_corner} /> : null}
            <AnimatePresence>
                {secret?.unlocked && secret.panelOpen ? (
                    <SecretPanel key="secret-panel" secret={panelSecret} teams={{ left: seriesState.leftTeam, right: seriesState.rightTeam }} />
                ) : null}
            </AnimatePresence>
            <FitScene width={INTRO_ROOM[seriesHud] ?? 960}>
            {openingMode === "intro" && phantom ? (
                <PhantomIntro
                    seriesState={seriesState}
                    kicker={[labelParts?.event, labelParts?.stage].filter(Boolean).join(" · ")}
                    title={labelParts?.big}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && !isBroadcastHud ? (
                <OfficialIntro
                    seriesState={seriesState}
                    labelParts={labelParts}
                    medallion={labelParts?.isQualifierSeries ? <QualifierBadge height={30} /> : seriesState.phase === "ewcMain" ? <EwcTrophy /> : seriesState.phase === "swcMain" ? <SwcTrophy /> : labelParts?.isPemSeries ? <PemSeriesTrophy type={pemType} /> : <OfficialTrophy />}
                    plate={seriesState.phase === "skyline" ? <SkylinePlate seriesState={seriesState} size={84} caption /> : null}
                    ride={seriesState.phase === "skyline" ? (seriesState.skylineRound === SKYLINES_ROOF ? SKYLINES_FLOOR_COUNT : SKYLINES_FLOOR_COUNT - (seriesState.skylineFloor ?? SKYLINES_FLOOR_COUNT)) : null}
                    rideTop={seriesState.phase === "skyline" && seriesState.skylineRound === SKYLINES_ROOF}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && kitHud ? (
                <kitHud.Intro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "ess" ? (
                <EssIntro
                    mark={essHudProps.mark}
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "nightfall" ? (
                <NightfallIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "northlight" ? (
                <NorthlightIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "lotus" ? (
                <LotusIntro
                    official={!!officialHost}
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "faceoff" ? (
                <FaceoffIntro
                    official={officialStyle === "faceoff"}
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "cst" ? (
                <CstIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "pgx" ? (
                <PgxIntro
                    official={officialStyle === "pgx"}
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "ewc" ? (
                <EwcIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "swc" ? (
                <SwcIntro
                    official={officialStyle === "stormdraft"}
                    pemType={hudTrophyType}
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" && seriesHud === "pbs" ? (
                <PbsIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : openingMode === "intro" ? (
                <PemIntro
                    seriesState={seriesState}
                    eventName={hudEventName}
                    eventNumber={hudEventNumber}
                    stageText={hudStageText}
                    setsToWin={setsToWin}
                    pemType={hudTrophyType} theme={pemTheme}
                    onDone={() => setIsIntroPlaying(false)}
                />
            ) : null}
            </FitScene>
            <Header
                setIsRestartModalOpen={() => setIsRestartModalOpen(true)}
                setIsTerminateModalOpen={() => setIsTerminateModalOpen(true)}
                setIsScoreBoardOpen={() => {
                    setIsLeaderboardOpen(false);
                }}
                setIsScoreBoard={() => setIsLeaderboardOpen(true)}
                isIntroClosed={isLeaderboardButtonShown}
                isLeaderboardOpen={isLeaderboardOpen}
                isButtonLocked={isButtonLocked}
                isScoreBoardButtonLocked={isScoreBoardButtonLocked}
                isScoreBoardResetButtonLocked={isScoreBoardResetButtonLocked}
                setIsScoreBoardResetModalOpen={() => setIsScoreBoardResetModalOpen(true)}
                setIsAddTournamentPlacingsModalOpen={handleAddPlacingsClick}
                setIsRemoveTournamentPlacingsModalOpen={handleRemovePlacingsClick}
                showSecretButtons={!!secret?.unlocked}
                hasAnyPlacings={hasAnyPlacings}
                onInfoPage={() => navigate("/special-mode-info")}
                pageLink={pageLink}
                onLeaveExhibition={phantom ? () => (phantom.replay ? confirmTerminate() : setIsTerminateModalOpen(true)) : undefined}
            />
            <div style={{ marginTop: isBroadcastHud ? (setsToWin === 1 ? "-20px" : "-60px") : setsToWin === 1 ? "0px" : "-120px" }} className={css.series_container}>
                <div className={css.series_top} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", transition: "none" }}>
                    {secret?.unlocked ? <button
                        type="button"
                        onClick={secret.togglePanel}
                        onContextMenu={handleSecretButtonContextMenu}
                        data-secret-button
                        tabIndex={-1}
                        className={css.gamble_button}
                        style={{
                            position: "absolute",
                            bottom: "calc(100% + 12px)",
                            left: "50%",
                            transform: "translateX(-50%)",
                            background: "#f7f7f7ff",
                            color: "transparent",
                            fontSize: "12px",
                            border: "none",
                            cursor: "auto",
                            opacity: 0,
                            zIndex: 9999,
                        }}
                    >
                        Secret
                    </button> : null}
                    <FitDown live>
                    {isBroadcastHud ? (
                        seriesHud === "ess" ? (
                        <EssScorebug
                            {...essHudProps}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : kitHud ? (
                        <kitHud.Scorebug
                            roundLog={roundLog}
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "northlight" ? (
                        <NorthlightScorebug
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "nightfall" ? (
                        <NightfallScorebug
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "lotus" ? (
                        <LotusScorebug
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "faceoff" ? (
                        <FaceoffScorebug
                            official={officialStyle === "faceoff"}
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "cst" ? (
                        <CstScorebug
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "pgx" ? (
                        <PgxScorebug
                            official={officialStyle === "pgx"}
                            fast={quick || !!simulation?.running}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            pemType={hudTrophyType}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "ewc" ? (
                        <EwcScorebug
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "swc" ? (
                        <SwcScorebug
                            official={officialStyle === "stormdraft"}
                            pemType={hudTrophyType}
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            displayedMiniSquares={displayedMiniSquares}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : seriesHud === "pbs" ? (
                        <PbsScorebug
                            entrance={openingMode === "entrance"}
                            ready={!isIntroPlaying}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            pemType={hudTrophyType}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        ) : (
                        <PemScorebug
                            entrance={openingMode === "entrance"}
                            seriesState={seriesState}
                            setsToWin={setsToWin}
                            displayedRound={displayedRound}
                            eventName={hudEventName}
                            eventNumber={hudEventNumber}
                            stageText={hudStageText}
                            pemType={hudTrophyType} theme={pemTheme}
                            displayedMiniSquares={displayedMiniSquares}
                            overtimeToWin={overtimeToWin}
                            point={banner ? null : hudPoint}
                            loserOpacity={loserOpacity}
                            activeCheat={shownCheat}
                            finalRoundMinis={finalRoundMinis}
                            penaltyAttempt={currentAttempt}
                            suddenDeath={inSuddenDeath}
                            penaltyAttempts={attemptsToDisplay}
                        />
                        )
                    ) : seriesLabelNode}
                    </FitDown>
                </div>
                <FitScene width={isBroadcastHud || kitHud ? 1240 : 480}>
                {seriesState.tiebreakerPhase === "extended" && extendedRoundDetails && (
                    seriesHud === "ess" ? (
                        <EssExtendedRoundsOverlay mark={essHudProps.mark} seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} />
                    ) : seriesHud === "ewc" ? (
                        <EwcExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} />
                    ) : seriesHud === "swc" ? (
                        <SwcExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} official={officialStyle === "stormdraft"} />
                    ) : seriesHud === "pbs" ? (
                        <PbsExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} />
                    ) : seriesHud === "nightfall" ? (
                        <NightfallExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} />
                    ) : kitHud ? (
                        <kitHud.ErOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} />
                    ) : seriesHud === "northlight" ? (
                        <NorthlightExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} />
                    ) : seriesHud === "lotus" ? (
                        <LotusExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} eventName={hudEventName} eventNumber={hudEventNumber} pemType={hudTrophyType} />
                    ) : isBroadcastHud ? (
                        <PemExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} pemType={hudTrophyType} theme={pemTheme} />
                    ) : (
                        <ExtendedRoundsOverlay seriesState={seriesState} details={extendedRoundDetails} setsToWin={setsToWin} />
                    )
                )}
                </FitScene>
                <div className={css.turn_slot_floating}>
                        <AnimatePresence mode="wait" initial={false}>
                            {!isBroadcastHud && seriesState.tiebreakerPhase === "penalties" && !seriesState.penaltyResolved ? (
                                <motion.div
                                    key={seriesState.penaltyTurn}
                                    initial={{ opacity: 0, rotateX: -90, y: 6 }}
                                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                                    exit={{ opacity: 0, rotateX: 90, y: -6 }}
                                    transition={{ duration: 0.32, ease: "easeInOut" }}
                                    className={css.turn_pill}
                                    style={{
                                        ...pointPillStyle(seriesState.penaltyTurn === "left" ? seriesState.leftTeam : seriesState.rightTeam),
                                        flexDirection: seriesState.penaltyTurn === "left" ? "row" : "row-reverse",
                                        transformPerspective: 500,
                                    }}
                                >
                                    <motion.span
                                        className={css.turn_pill_arrow}
                                        animate={{ x: seriesState.penaltyTurn === "left" ? [0, -3, 0] : [0, 3, 0] }}
                                        transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
                                    >
                                        {seriesState.penaltyTurn === "left" ? <FaCaretLeft /> : <FaCaretRight />}
                                    </motion.span>
                                    <span>
                                        Team {seriesState.penaltyTurn === "left" ? seriesState.leftTeam?.name : seriesState.rightTeam?.name}&apos;s turn
                                    </span>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                </div>
                {!isBroadcastHud ? (<>
                <FitDown min={0.24} spread={isPlayoffsStyleSeries ? `${seriesState.leftTeam?.name}-${seriesState.rightTeam?.name}` : null}>
                <div className={`${css.scoreboard} ${seriesState.phase === "skyline" ? skyCss.host : ""}`} style={phantom ? { background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(255, 255, 255, 0.96) 40%, rgba(255, 255, 255, 0) 100%)" } : undefined}>
                    {seriesState.phase === "skyline" ? <SkylineFloorFrame seriesState={seriesState} /> : null}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative" }}>
                        {isPlayoffsStyleSeries ? null : <ClassicCondition side="left" layout="top" seriesState={seriesState} />}
                        <AnimatePresence initial={false}>
                            {isSeriesPointWins || isSetPointWins ? (
                                <motion.span
                                    key={isSeriesPointWins ? "series-point" : "set-point"}
                                    initial={{ opacity: 0, y: 8, scale: 0.85 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 8, scale: 0.85 }}
                                    transition={{ duration: 0.55, ease: "easeInOut" }}
                                    className={css.point_pill}
                                    style={{
                                        ...pointPillStyle(seriesState.leftTeam),
                                        position: "absolute",
                                        bottom: isPlayoffsStyleSeries ? "calc(100% + 8px)" : "calc(100% + 4px)",
                                        left: isPlayoffsStyleSeries ? "0" : "8px",
                                        transformOrigin: "left bottom",
                                        zIndex: 2
                                    }}
                                >
                                    {isSeriesPointWins ? getPointLabel() : "Set point!"}
                                </motion.span>
                            ) : null}
                        </AnimatePresence>
                        {!isPlayoffsStyleSeries ? (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: loserOpacity === "win" ? 0.4 : 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                                style={{
                                    display: "inline-block",

                                    "--team-color": seriesState.leftTeam?.color,
                                    backgroundImage: seriesState.leftTeam?.gradient,
                                    backgroundRepeat: "no-repeat",
                                    backgroundSize: "100% 100%",

                                    WebkitBackgroundClip: "text",
                                    backgroundClip: "text",

                                    WebkitTextFillColor: "transparent",
                                    color: "transparent",

                                    transition: "all 500ms ease-in-out",
                                }}
                                className={`${css.team_name_left} ${css.team_name_fancy}`} data-side="left">
                                <span className={css.team_name_prefix}>Team</span>{" "}
                                <span className={css.team_name_main}>{trTeam(seriesState.leftTeam?.name)}</span>
                                <HudPick side="left" hud="classic" />
                                {isCheatTargeting(shownCheat, "left") ? <span className={`${css.cheat_indicator} ${css.cheat_indicator_left}`} aria-hidden="true" /> : null}
                            </motion.span>
                        ) : null}

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row-reverse",
                                alignItems: "center",
                                gap: "14px",
                                opacity: loserOpacity === "win" ? 0.4 : 1,
                                position: 'relative'
                            }}
                        >
                            {isPlayoffsStyleSeries ? <ClassicCondition side="left" layout="side" seriesState={seriesState} /> : null}
                            <div style={{ display: "flex", alignItems: "center", flexDirection: 'column', width: '50.1px', position: 'relative' }}>
                                <RoundScore value={roundWins} team={seriesState.leftTeam} highlighted={roundWins === overtimeTarget} />
                                <div className={css.lines}>
                                    {!isPlayoffsStyleSeries && setsToWin === 3 ? (
                                        <>
                                            {[...Array(3)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={css.line}
                                                    style={{
                                                        boxShadow:
                                                            playerWonSets >= i + 1
                                                                ? `
                                                                        0 0 3px ${seriesState.leftTeam?.color},
                                                                        0 0 7px ${seriesState.leftTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                                : "none",
                                                        width: "16px",
                                                    }}
                                                >
                                                    <div
                                                        className={css.lineUnlit}
                                                        style={{
                                                            background: seriesState.leftTeam?.unlitGradient,
                                                        }}
                                                    />

                                                    <div
                                                        className={css.lineLit}
                                                        style={{
                                                            background: seriesState.leftTeam?.gradient,
                                                            opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </>
                                    ) : !isPlayoffsStyleSeries && setsToWin === 2 ? (
                                        <>
                                            {[...Array(2)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={css.line}
                                                    style={{
                                                        boxShadow:
                                                            playerWonSets >= i + 1
                                                                ? `
                                                                        0 0 3px ${seriesState.leftTeam?.color},
                                                                        0 0 7px ${seriesState.leftTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                                : "none",
                                                    }}
                                                >
                                                    <div
                                                        className={css.lineUnlit}
                                                        style={{
                                                            background: seriesState.leftTeam?.unlitGradient,
                                                        }}
                                                    />

                                                    <div
                                                        className={css.lineLit}
                                                        style={{
                                                            background: seriesState.leftTeam?.gradient,
                                                            opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </>
                                    ) : !isPlayoffsStyleSeries && setsToWin === 1 ? (
                                        <div
                                            className={css.line}
                                            style={{
                                                boxShadow:
                                                    playerWonSets >= 1
                                                        ? `
                                                                        0 0 3px ${seriesState.leftTeam?.color},
                                                                        0 0 7px ${seriesState.leftTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                        : "none",
                                            }}
                                        >
                                            <div
                                                className={css.lineUnlit}
                                                style={{
                                                    background: seriesState.leftTeam?.unlitGradient,
                                                }}
                                            />

                                            <div
                                                className={css.lineLit}
                                                style={{
                                                    background: seriesState.leftTeam?.gradient,
                                                    opacity: playerWonSets >= 1 ? 1 : 0,
                                                }}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                                {seriesState.phase === "skyline" ? (
                                    <SkylineStreak value={seriesState.tiebreakerPhase === "idle" && !banner ? seriesState.liveStats?.left?.momentum ?? 0 : 0} />
                                ) : seriesState.tiebreakerPhase === "idle" && (
                                    <MomentumStreakBadge value={seriesState.liveStats?.left?.momentum} team={seriesState.leftTeam} animated />
                                )}
                            </div>
                            {seriesState.tiebreakerPhase === "penalties" ? (
                                <PenaltyCircles
                                    results={seriesState.penaltyLeftResults}
                                    team="left"
                                    attemptsToDisplay={attemptsToDisplay}
                                    resolved={seriesState.penaltyResolved}
                                    shouldHaveMargin={seriesState.tiebreakerPhase === "penalties" ? false : true}
                                />
                            ) : (
                                <div className={css.miniSquares}>
                                    {[...Array(displayedMiniSquares)].map((_, i) => {
                                        const isLit = i < (finalRoundMinis ? finalRoundMinis.left : miniWins);

                                        return (
                                            <div
                                                key={i}
                                                className={css.square}
                                                style={{
                                                    boxShadow: isLit
                                                        ? `
                                                            0 0 3px ${seriesState.leftTeam?.color},
                                                            0 0 7px ${seriesState.leftTeam?.color}66,
                                                            0 1px 3px rgba(0,0,0,0.4)
                                                        `
                                                        : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.squareUnlit}
                                                    style={{
                                                        background: seriesState.leftTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.squareLit}
                                                    style={{
                                                        background: seriesState.leftTeam?.gradient,
                                                        opacity: isLit ? 1 : 0,
                                                    }}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <div className={css.verticalLines}>
                                {isPlayoffsStyleSeries && setsToWin === 5 ? (
                                    <>
                                        {[...Array(5)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "12px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerWonSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.leftTeam?.color},
                                                                0 0 7px ${seriesState.leftTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLineUnlit}
                                                    style={{
                                                        background: seriesState.leftTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLineLit}
                                                    style={{
                                                        background: seriesState.leftTeam?.gradient,
                                                        opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 4 ? (
                                    <>
                                        {[...Array(4)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "14px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerWonSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.leftTeam?.color},
                                                                0 0 7px ${seriesState.leftTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLineUnlit}
                                                    style={{
                                                        background: seriesState.leftTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLineLit}
                                                    style={{
                                                        background: seriesState.leftTeam?.gradient,
                                                        opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 3 ? (
                                    <>
                                        {[...Array(3)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "16px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerWonSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.leftTeam?.color},
                                                                0 0 7px ${seriesState.leftTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLineUnlit}
                                                    style={{
                                                        background: seriesState.leftTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLineLit}
                                                    style={{
                                                        background: seriesState.leftTeam?.gradient,
                                                        opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 2 ? (
                                    <>
                                        {[...Array(2)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerWonSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.leftTeam?.color},
                                                                0 0 7px ${seriesState.leftTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLineUnlit}
                                                    style={{
                                                        background: seriesState.leftTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLineLit}
                                                    style={{
                                                        background: seriesState.leftTeam?.gradient,
                                                        opacity: playerWonSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 1 ? (
                                    <div
                                        className={css.verticalLine}
                                        style={{
                                            width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                            boxShadow:
                                                playerWonSets >= 1
                                                    ? `
                                                                0 0 3px ${seriesState.leftTeam?.color},
                                                                0 0 7px ${seriesState.leftTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                    : "none",
                                        }}
                                    >
                                        <div
                                            className={css.verticalLineUnlit}
                                            style={{
                                                background: seriesState.leftTeam?.unlitGradient,
                                            }}
                                        />

                                        <div
                                            className={css.verticalLineLit}
                                            style={{
                                                background: seriesState.leftTeam?.gradient,
                                                opacity: playerWonSets >= 1 ? 1 : 0,
                                                width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                            }}
                                        />
                                    </div>
                                ) : null}
                            </div>
                            {isPlayoffsStyleSeries ? (
                                <motion.span
                                    key={seriesState.leftTeam?.name}
                                    initial={{ x: -36, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    exit={{ x: -36, opacity: 0 }}
                                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                    style={{
                                        display: "inline-block",

                                        "--team-color": seriesState.leftTeam?.color,
                                    backgroundImage: seriesState.leftTeam?.gradient,
                                        backgroundRepeat: "no-repeat",
                                        backgroundSize: "100% 100%",

                                        WebkitBackgroundClip: "text",
                                        backgroundClip: "text",

                                        WebkitTextFillColor: "transparent",
                                        color: "transparent",

                                        transition: "background 500ms ease-in-out",

                                        margin: "0",
                                        position: "absolute",
                                        right: "110%",
                                        zIndex: -1,
                                        fontSize: "28px",
                                    }}
                                    className={`${css.team_name_left} ${css.team_name_fancy}`} data-side="left">
                                    <span className={css.team_name_prefix}>Team</span>{" "}
                                    <span className={css.team_name_main}>{trTeam(seriesState.leftTeam?.name)}</span>
                                    <HudPick side="left" hud="classic" />
                                    {isCheatTargeting(shownCheat, "left") ? <span className={`${css.cheat_indicator} ${css.cheat_indicator_left}`} aria-hidden="true" /> : null}
                                </motion.span>
                            ) : null}
                        </div>
                    </div>
                        <div
                            style={{
                                marginTop: isPlayoffsStyleSeries ? "16px" : "24px",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                            }}
                        >
                            <div
                                style={{
                                    width: "63.8px",
                                    height: "42px",
                                    marginBottom: isPlayoffsStyleSeries ? "-12px" : "0",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    overflow: "visible",
                                }}
                            >
                                <LeadingIndicator
                                    leftTeam={seriesState.leftTeam}
                                    rightTeam={seriesState.rightTeam}
                                    leftScore={roundWins}
                                    rightScore={roundLosses}
                                    size={28}
                                    width={64}
                                />
                            </div>
                            {!isPlayoffsStyleSeries && seriesState.tiebreakerPhase === "penalties"
                                ? null
                                : (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.4 }}
                                        className={css.round_text}
                                        style={{
                                            fontSize: "14px",
                                            width: "63.8px",
                                            textAlign: "center",
                                            display: "flex",
                                            justifyContent: "center",
                                            marginTop: isPlayoffsStyleSeries ? "8px" : "0px",
                                        }}
                                    >
                                        {seriesState.tiebreakerPhase === "penalties" ? (
                                            <RoundBadge size={14} style={{ visibility: "hidden" }}>0</RoundBadge>
                                        ) : (
                                            <RoundBadge size={14}>
                                                <CountUp
                                                    key={displayedRound}
                                                    start={Math.max(displayedRound - 1, 0)}
                                                    end={displayedRound}
                                                    duration={1}
                                                />
                                            </RoundBadge>
                                        )}
                                    </motion.span>
                                )
                            }
                        </div>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-end",
                            position: "relative",
                        }}
                        >
                        {isPlayoffsStyleSeries ? null : <ClassicCondition side="right" layout="top" seriesState={seriesState} />}
                        <AnimatePresence initial={false}>
                            {isSeriesPointLosses || isSetPointLosses ? (
                                <motion.span
                                    key={isSeriesPointLosses ? "series-point" : "set-point"}
                                    initial={{ opacity: 0, y: 8, scale: 0.85 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 8, scale: 0.85 }}
                                    transition={{ duration: 0.55, ease: "easeInOut" }}
                                    className={css.point_pill}
                                    style={{
                                        ...pointPillStyle(seriesState.rightTeam),
                                        position: "absolute",
                                        bottom: isPlayoffsStyleSeries ? "calc(100% + 8px)" : "calc(100% + 4px)",
                                        right: isPlayoffsStyleSeries ? "0" : "8px",
                                        transformOrigin: "right bottom",
                                        zIndex: 2
                                    }}
                                >
                                    {isSeriesPointLosses ? getPointLabel() : "Set point!"}
                                </motion.span>
                            ) : null}
                        </AnimatePresence>
                        {!isPlayoffsStyleSeries ? (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: loserOpacity === "loss" ? 0.4 : 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                                style={{
                                    display: "inline-block",

                                    "--team-color": seriesState.rightTeam?.color,
                                    backgroundImage: seriesState.rightTeam?.gradient,
                                    backgroundRepeat: "no-repeat",
                                    backgroundSize: "100% 100%",

                                    WebkitBackgroundClip: "text",
                                    backgroundClip: "text",

                                    WebkitTextFillColor: "transparent",
                                    color: "transparent",

                                    transition: "all 500ms ease-in-out",
                                }}
                                className={`${css.team_name_right} ${css.team_name_fancy}`} data-side="right">
                                <span className={css.team_name_prefix}>Team</span>{" "}
                                <span className={css.team_name_main}>{trTeam(seriesState.rightTeam?.name)}</span>
                                <HudPick side="right" hud="classic" />
                                {isCheatTargeting(shownCheat, "right") ? <span className={`${css.cheat_indicator} ${css.cheat_indicator_right}`} aria-hidden="true" /> : null}
                            </motion.span>
                        ) : null}

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "14px",
                                opacity: loserOpacity === "loss" ? 0.4 : 1,
                                position: 'relative'
                            }}
                        >
                            {isPlayoffsStyleSeries ? <ClassicCondition side="right" layout="side" seriesState={seriesState} /> : null}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    flexDirection: 'column',
                                    width: '50.1px',
                                    position: 'relative'
                                }}
                            >
                                <RoundScore value={roundLosses} team={seriesState.rightTeam} highlighted={roundLosses === overtimeTarget} />
                                <div className={css.lossLines}>
                                    {!isPlayoffsStyleSeries && setsToWin === 3 ? (
                                        <>
                                            {[...Array(3)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={css.line}
                                                    style={{
                                                        boxShadow:
                                                            playerLostSets >= i + 1
                                                                ? `
                                                                        0 0 3px ${seriesState.rightTeam?.color},
                                                                        0 0 7px ${seriesState.rightTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                                : "none",
                                                        width: "16px",
                                                    }}
                                                >
                                                    <div
                                                        className={css.lossLineUnlit}
                                                        style={{
                                                            background: seriesState.rightTeam?.unlitGradient,
                                                        }}
                                                    />

                                                    <div
                                                        className={css.lossLineLit}
                                                        style={{
                                                            background: seriesState.rightTeam?.gradient,
                                                            opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </>
                                    ) : !isPlayoffsStyleSeries && setsToWin === 2 ? (
                                        <>
                                            {[...Array(2)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={css.line}
                                                    style={{
                                                        boxShadow:
                                                            playerLostSets >= i + 1
                                                                ? `
                                                                        0 0 3px ${seriesState.rightTeam?.color},
                                                                        0 0 7px ${seriesState.rightTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                                : "none"
                                                    }}
                                                >
                                                    <div
                                                        className={css.lossLineUnlit}
                                                        style={{
                                                            background: seriesState.rightTeam?.unlitGradient,
                                                        }}
                                                    />

                                                    <div
                                                        className={css.lossLineLit}
                                                        style={{
                                                            background: seriesState.rightTeam?.gradient,
                                                            opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </>
                                    ) : !isPlayoffsStyleSeries && setsToWin === 1 ? (
                                        <div
                                            className={css.line}
                                            style={{
                                                boxShadow:
                                                    playerLostSets >= 1
                                                        ? `
                                                                        0 0 3px ${seriesState.rightTeam?.color},
                                                                        0 0 7px ${seriesState.rightTeam?.color}66,
                                                                        0 1px 3px rgba(0,0,0,0.4)
                                                                    `
                                                        : "none"
                                            }}
                                        >
                                            <div
                                                className={css.lossLineUnlit}
                                                style={{
                                                    background: seriesState.rightTeam?.unlitGradient,
                                                }}
                                            />

                                            <div
                                                className={css.lossLineLit}
                                                style={{
                                                    background: seriesState.rightTeam?.gradient,
                                                    opacity: playerLostSets >= 1 ? 1 : 0,
                                                }}
                                            />
                                        </div>
                                    ) : null}
                                </div>
                                {seriesState.phase === "skyline" ? (
                                    <SkylineStreak value={seriesState.tiebreakerPhase === "idle" && !banner ? seriesState.liveStats?.right?.momentum ?? 0 : 0} />
                                ) : seriesState.tiebreakerPhase === "idle" && (
                                    <MomentumStreakBadge value={seriesState.liveStats?.right?.momentum} team={seriesState.rightTeam} animated />
                                )}
                            </div>
                            {seriesState.tiebreakerPhase === "penalties" ? (
                                <PenaltyCircles
                                    results={seriesState.penaltyRightResults}
                                    team="right"
                                    attemptsToDisplay={attemptsToDisplay}
                                    resolved={seriesState.penaltyResolved}
                                    shouldHaveMargin={seriesState.tiebreakerPhase === "penalties" ? false : true}
                                />
                            ) : (
                                <div className={css.miniSquares} style={{ flexDirection: 'row-reverse' }}>
                                    {[...Array(displayedMiniSquares)].map((_, i) => {
                                        const isLit = i < (finalRoundMinis ? finalRoundMinis.right : miniLosses);

                                        return (
                                            <div
                                                key={i}
                                                className={css.lossSquare}
                                                style={{
                                                    boxShadow: isLit
                                                        ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                        : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.lossSquareUnlit}
                                                    style={{
                                                        background: seriesState.rightTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.lossSquareLit}
                                                    style={{
                                                        background: seriesState.rightTeam?.gradient,
                                                        opacity: isLit ? 1 : 0,
                                                    }}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <div className={css.verticalLossLines}>
                                {isPlayoffsStyleSeries && setsToWin === 5 ? (
                                    <>
                                        {[...Array(5)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "12px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerLostSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLossLineUnlit}
                                                    style={{
                                                        background: seriesState.rightTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLossLineLit}
                                                    style={{
                                                        background: seriesState.rightTeam?.gradient,
                                                        opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 4 ? (
                                    <>
                                        {[...Array(4)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "14px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerLostSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLossLineUnlit}
                                                    style={{
                                                        background: seriesState.rightTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLossLineLit}
                                                    style={{
                                                        background: seriesState.rightTeam?.gradient,
                                                        opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 3 ? (
                                    <>
                                        {[...Array(3)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    height: "16px",
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerLostSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLossLineUnlit}
                                                    style={{
                                                        background: seriesState.rightTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLossLineLit}
                                                    style={{
                                                        background: seriesState.rightTeam?.gradient,
                                                        opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 2 ? (
                                    <>
                                        {[...Array(2)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={css.verticalLine}
                                                style={{
                                                    width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                                    boxShadow:
                                                        playerLostSets >= i + 1
                                                            ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                            : "none",
                                                }}
                                            >
                                                <div
                                                    className={css.verticalLossLineUnlit}
                                                    style={{
                                                        background: seriesState.rightTeam?.unlitGradient,
                                                    }}
                                                />

                                                <div
                                                    className={css.verticalLossLineLit}
                                                    style={{
                                                        background: seriesState.rightTeam?.gradient,
                                                        opacity: playerLostSets >= i + 1 ? 1 : 0,
                                                        width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ) : isPlayoffsStyleSeries && setsToWin === 1 ? (
                                    <div
                                        className={css.verticalLine}
                                        style={{
                                            width: seriesState.tiebreakerPhase === "penalties" ? "4.7px" : "5px",
                                            boxShadow:
                                                playerLostSets >= 1
                                                    ? `
                                                                0 0 3px ${seriesState.rightTeam?.color},
                                                                0 0 7px ${seriesState.rightTeam?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `
                                                    : "none",
                                        }}
                                    >
                                        <div
                                            className={css.verticalLossLineUnlit}
                                            style={{
                                                background: seriesState.rightTeam?.unlitGradient,
                                            }}
                                        />

                                        <div
                                            className={css.verticalLossLineLit}
                                            style={{
                                                background: seriesState.rightTeam?.gradient,
                                                opacity: playerLostSets >= 1 ? 1 : 0,
                                                width: seriesState.tiebreakerPhase === "penalties" ? "5.2px" : "5.5px",
                                            }}
                                        />
                                    </div>
                                ) : null}
                            </div>
                            {isPlayoffsStyleSeries ? (
                                <motion.span
                                    key={seriesState.rightTeam?.name}
                                    initial={{ x: 36, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    exit={{ x: 36, opacity: 0 }}
                                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                    style={{
                                        display: "inline-block",

                                        "--team-color": seriesState.rightTeam?.color,
                                    backgroundImage: seriesState.rightTeam?.gradient,
                                        backgroundRepeat: "no-repeat",
                                        backgroundSize: "100% 100%",

                                        WebkitBackgroundClip: "text",
                                        backgroundClip: "text",

                                        WebkitTextFillColor: "transparent",
                                        color: "transparent",

                                        transition: "background 500ms ease-in-out",

                                        margin: "0",
                                        position: "absolute",
                                        left: "110%",
                                        zIndex: -1,
                                        fontSize: "28px",
                                    }}
                                    className={`${css.team_name_right} ${css.team_name_fancy}`} data-side="right">
                                    <span className={css.team_name_prefix}>Team</span>{" "}
                                    <span className={css.team_name_main}>{trTeam(seriesState.rightTeam?.name)}</span>
                                    <HudPick side="right" hud="classic" />
                                    {isCheatTargeting(shownCheat, "right") ? <span className={`${css.cheat_indicator} ${css.cheat_indicator_right}`} aria-hidden="true" /> : null}
                                </motion.span>
                            ) : null}
                        </div>
                    </div>
                </div>
                </FitDown>

                <div className={css.game_info_text} style={{ height: "55px", flexShrink: 0, justifyContent: "flex-end", paddingBottom: "2px" }}>
                    <AnimatePresence mode="wait" initial={false}>
                        {!banner && isOvertime && seriesState.tiebreakerPhase === "idle" ? (
                            <motion.div
                                key={`ot-${Math.max(overtimeBlock, 1)}`}
                                className={css.series_info_badge}
                                initial={{ opacity: 0, y: -10, scale: 0.85 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.85 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                            >
                                <OvertimeBadge label={getOvertimeLabel(overtimeBlock === 0 ? 1 : overtimeBlock)} level={overtimeBlock === 0 ? 1 : overtimeBlock} firstTo={overtimeToWin} size={18} />
                            </motion.div>
                        ) : seriesState.tiebreakerPhase === "penalties" && !banner ? (
                            <motion.div
                                key={inSuddenDeath ? "pens-sudden" : "pens"}
                                className={css.series_info_badge}
                                initial={{ opacity: 0, y: -10, scale: 0.85 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.85 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                            >
                                <PenaltyBadge attempt={currentAttempt} suddenDeath={inSuddenDeath} size={18} />
                            </motion.div>
                        ) : null}
                    </AnimatePresence>
                </div>
                </>) : null}

                <div className={css.seriesGambleMessage}>
                    {!banner && seriesState.festiveTwist ? (
                        <FestiveTwistTag key={seriesState.festiveTwist.key} twist={seriesState.festiveTwist} leftTeam={seriesState.leftTeam} rightTeam={seriesState.rightTeam} />
                    ) : null}
                    {banner && !isBroadcastHud ? (
                        <div className={css.series_banner_slot}>
                            <SeriesBanner
                                tie={!!banner.tie}
                                team={playerWonSets >= playerLostSets ? seriesState.leftTeam : seriesState.rightTeam}
                                celebrate={!bannerAtMountRef.current}
                            />
                        </div>
                    ) : null}
                    {!banner &&
                        seriesState.lastMultiplierLeft != null &&
                        seriesState.lastMultiplierRight != null && (() => {
                            const isPens = seriesState.tiebreakerPhase === "penalties";
                            const tie = seriesState.lastMultiplierLeft === seriesState.lastMultiplierRight;
                            const attackerSucceeded = seriesState.lastPenaltyAttacker === "left"
                                ? seriesState.lastMultiplierLeft > seriesState.lastMultiplierRight
                                : seriesState.lastMultiplierRight > seriesState.lastMultiplierLeft;
                            const duel = (() => {
                            if (seriesHud !== "official") {
                                const duelSides = ["left", "right"].map((side) => {
                                    const own = side === "left" ? seriesState.lastMultiplierLeft : seriesState.lastMultiplierRight;
                                    const other = side === "left" ? seriesState.lastMultiplierRight : seriesState.lastMultiplierLeft;
                                    const isAttacker = seriesState.lastPenaltyAttacker === side;
                                    const good = tie ? null : isPens ? (isAttacker ? attackerSucceeded : !attackerSucceeded) : own > other;
                                    const caption = tie
                                        ? isPens ? "Retake the attempt" : "No one gets it"
                                        : isPens
                                            ? getPenaltyMessage(isAttacker, attackerSucceeded).replace(/!$/, "")
                                            : own > other ? "Gets this mini-round" : "Doesn’t get it";
                                    return { side, team: side === "left" ? seriesState.leftTeam : seriesState.rightTeam, value: own, good, caption };
                                });
                                const duelWinner = tie ? "tie" : seriesState.lastMultiplierLeft > seriesState.lastMultiplierRight ? "left" : "right";
                                const duelKey = `${seriesState.lastMultiplierLeft}-${seriesState.lastMultiplierRight}-${seriesState.roundNumber}`;
                                if (kitHud) return <kitHud.Duel key={duelKey} sides={duelSides} winner={duelWinner} />;
                                if (seriesHud === "nightfall") return <NightfallDuel key={duelKey} sides={duelSides} winner={duelWinner} />;
                                if (seriesHud === "northlight") return <NorthlightDuel key={duelKey} sides={duelSides} winner={duelWinner} />;
                                if (seriesHud === "lotus") return <LotusDuel key={duelKey} sides={duelSides} winner={duelWinner} />;
                                return (
                                    <RollDuel
                                        key={`${seriesState.lastMultiplierLeft}-${seriesState.lastMultiplierRight}-${seriesState.roundNumber}`}
                                        hud={seriesHud}
                                        official={officialStyle}
                                        sides={duelSides}
                                        winner={duelWinner}
                                    />
                                );
                            }
                            return (
                                <div className={css.roll_duel}>
                                    {["left", "right"].map((side) => {
                                        const team = side === "left" ? seriesState.leftTeam : seriesState.rightTeam;
                                        const own = side === "left" ? seriesState.lastMultiplierLeft : seriesState.lastMultiplierRight;
                                        const other = side === "left" ? seriesState.lastMultiplierRight : seriesState.lastMultiplierLeft;
                                        const isAttacker = seriesState.lastPenaltyAttacker === side;
                                        const good = tie ? null : isPens ? (isAttacker ? attackerSucceeded : !attackerSucceeded) : own > other;
                                        const caption = tie
                                            ? isPens ? "Retake the attempt" : "No one gets it"
                                            : isPens
                                                ? getPenaltyMessage(isAttacker, attackerSucceeded).replace(/!$/, "")
                                                : own > other ? "Gets this mini-round" : "Doesn’t get it";
                                        return (
                                            <div
                                                key={side}
                                                className={`${css.roll_side} ${good === true ? css.roll_side_win : good === false ? css.roll_side_loss : css.roll_side_tie}`}
                                                style={{ "--roll-color": team?.color ?? "#2e2f42" }}
                                            >
                                                <span className={css.roll_value}>{own.toFixed(2)}</span>
                                                <span className={css.roll_caption}>
                                                    <span className={css.roll_team}>{team?.name}</span>
                                                    {caption.charAt(0).toLowerCase() + caption.slice(1)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    <span className={css.roll_divider} aria-hidden="true" />
                                </div>
                            );
                            })();
                            return <FitDown>{duel}</FitDown>;
                        })()}
                </div>

                {!banner && (
                    <div className={css.series_gamble_wrapper} data-match-skin={seriesSkin}>
                        <div className={css.series_gamble_row}>
                        <button
                            className={`${css.gamble_button} ${isGambleLocked || banner ? css.locked : ""}`}
                            disabled={isGambleLocked || !!banner}
                            data-gamble-button
                            onClick={
                                seriesState.tiebreakerPhase === "penalties"
                                    ? handlePenaltyShot
                                    : handleSeriesGamble
                            }
                        >
                            Gamble
                            {gambleKey && showGambleKey ? (
                                <kbd className={css.gamble_key_hint}>{shortKeyCode(gambleKey)}</kbd>
                            ) : null}
                        </button>
                        <AnimatePresence initial={false}>
                            {recall ? (
                                <motion.span
                                    key="recall"
                                    className={css.series_recall_spot}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2, ease: "easeOut" }}
                                    style={{ transition: "none" }}
                                >
                                    <button
                                        type="button"
                                        className={css.series_recall}
                                        disabled={isButtonLocked}
                                        aria-label="Recall the series and choose again"
                                        data-no-press
                                        onClick={recall}
                                    >
                                        <FaRotateLeft aria-hidden="true" />
                                        Recall
                                    </button>
                                </motion.span>
                            ) : null}
                        </AnimatePresence>
                        </div>
                        {simulation?.enabled && (simulation.running || (simulation.inSeries && seriesState.tiebreakerPhase === "idle")) ? (
                            <SimulateAttachment
                                variant="series"
                                canSimulate={!isGambleLocked}
                                running={simulation.running}
                                onSimulate={simulation.start}
                                onStop={simulation.stop}
                            />
                        ) : null}
                    </div>
                )}
            </div>
            <GameControlModals
                exhibition={phantom ? (phantom.replay ? "replay" : "live") : null}
                controls={{ isRestartModalOpen, confirmRestart, isTerminateModalOpen, confirmTerminate, setIsRestartModalOpen, setIsTerminateModalOpen }}
            />
        </PickSideContext.Provider>
    );
}
