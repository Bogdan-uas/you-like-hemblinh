import { FitBox } from "../../../components/FitBox/FitBox.jsx";
import { FitText } from "../series/hud/FitText.jsx";
import { Fragment } from "react";
import { NeededSpot } from "../components/NeededSpot.jsx";
import { NeededPerkTag } from "../progress/HudPerks.jsx";
import CountUp from "react-countup";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FaCircle, FaCheck, FaXmark } from "react-icons/fa6";
import { LotusPlayoffsLayout, NorthlightLivesLayout, NorthlightPlayoffsLayout, ClashBracketLayout, PremierGroupBracketLayout, PremierShowdownLayout, PremierFinalsPlayoffsLayout, PremierFinalsGroupLayout, PemPlayoffsLayout, QualifierBracketLayout, PlayInBracketLayout, PemGroupBracketLayout, PemStage1BracketLayout, EclBracketLayout, GccKnockoutLayout, PbsStageLayout, PgxPlayInLayout, PgxMatchesLayout, EssLaddersLayout, EssChallengerPlayoffsLayout, EssFinalsBracketLayout, SwcStormChaseLayout, EwcOqKnockoutLayout, EwcGroupLayout, EwcPlayoffsLayout, SwcPlayoffsLayout } from "../components/BracketLayouts.jsx";
import {
    SWC_SC_BRACKETS,
    SWC_GROUPS,
    swcScSlotSource,
    canOpenSwcScMatch,
    findCurrentSwcScMatch,
    findNextSwcScMatch,
    getBestOfForSwcStormChase,
    swcMainSlotSource,
    canOpenSwcMainMatch,
    findCurrentSwcMainMatch,
    findNextSwcMainMatch,
    getBestOfForSwcMain,
    isSingleSwcStage,
} from "../logic/swc.jsx";
import {
    EWC_OQ_GROUPS,
    EWC_GROUPS,
    ewcOqSlotSource,
    canOpenEwcOqMatch,
    findCurrentEwcOqMatch,
    findNextEwcOqMatch,
    getBestOfForEwcOq,
    ewcMainSlotSource,
    canOpenEwcMainMatch,
    findCurrentEwcMainMatch,
    findNextEwcMainMatch,
    getBestOfForEwcMain,
    isSingleEwcStage,
} from "../logic/ewc.jsx";
import {
    PREMIER_GROUP_KEYS,
    premierGroupsSlotSource,
    canOpenPremierGroupsMatch,
    getBestOfForPremierGroups,
    isSinglePremierGroupsStage,
    findCurrentPremierGroupsMatch,
    findNextPremierGroupsMatch,
    premierShowdownSlotSource,
    PREMIER_FINAL_GROUP_KEYS,
    premierFinalsSlotSource,
    canOpenPremierFinalsMatch,
    getBestOfForPremierFinals,
    findCurrentPremierFinalsMatch,
    findNextPremierFinalsMatch,
    canOpenPremierShowdownMatch,
    getBestOfForPremierShowdown,
    findCurrentPremierShowdownMatch,
    findNextPremierShowdownMatch,
} from "../logic/premier.jsx";
import {
    ESS_CH_GROUPS,
    essLadderSlotSource,
    getBestOfForEssLadder,
    getEssLadderWinner,
    findCurrentEssLqMatch,
    findNextEssLqMatch,
    canOpenEssLqMatch,
    essChSlotSource,
    canOpenEssChallengerMatch,
    findCurrentEssChallengerMatch,
    findNextEssChallengerMatch,
    getBestOfForEssChallenger,
    essFinalSlotSource,
    canOpenEssFinalMatch,
    findCurrentEssFinalMatch,
    findNextEssFinalMatch,
    getBestOfForEssFinal,
    isSingleEssFinalStage,
} from "../logic/ess.jsx";
import { findCurrentBracketMatch } from "../logic/brackets.js";
import {
    PGX_CM_GROUPS,
    PGX_PLAYIN_STAGE_ORDER,
    PGX_DECIDER_STAGE,
    PGX_ENTRY_STAGE,
    pgxPlayInSlotSource,
    canOpenPgxCandidateMatch,
    findCurrentPgxCandidateMatch,
    findNextPgxCandidateMatch,
    getBestOfForPgxCandidate,
} from "../logic/pgx.jsx";
import { PbsDraftSlot, PbsDraftSpacer, PbsLandedPair } from "../components/PbsDraftShow.jsx";
import { QualifierBadge } from "../components/QualifierBadge.jsx";
import { QualifierGroupNav } from "../components/QualifierGroupNav.jsx";
import { SkylinesBuilding, SkylinesSwitch, SkylinesFloorNav } from "../components/SkylinesView.jsx";
import { getSkylinesNavEntries, SKYLINES_ROOF, SKYLINES_BLOCKS, SKYLINES_FLOOR_STAGES, SKYLINES_ROOF_STAGES, skylinesSlotSource, getBestOfForSkylines } from "../logic/skylines.jsx";
import { StickyBelow } from "../components/StickyBelow.jsx";
import { PlaceholderRect, MatchRect, SwissResultBox, SwissResultBoxGradients } from "../components/SwissMatch.jsx";
import { getMatchWinnerTeam, getMatchLoserTeam } from "../logic/brackets.js";
import { isCstGroupFinished, getCstStandings, CST_GROUPS, canOpenCstGroupMatch } from "../logic/cst.js";
import { eclSlotSource, canOpenEclMatch, getBestOfForEcl, isSingleEclStage, findCurrentEclMatch, findNextEclMatch } from "../logic/ecl.jsx";
import {
    GCC_LEAGUE_BEST_OF,
    GCC_DIRECT_QF_COUNT,
    GCC_KNOCKOUT_COUNT,
    canOpenGccLeagueMatch,
    findCurrentGccLeagueMatch,
    findNextGccLeagueMatch,
    gccZoneOf,
    getGccStandings,
    getGccClinchStatus,
} from "../logic/gcc.js";
import { lightenHex, darkenHex } from "../logic/colors.js";
import { GccTableInfo } from "../components/GccTableInfo.jsx";
import { getPbsSlotLanding } from "../logic/pbs.jsx";
import { PBS_STAGE_TITLES } from "../logic/pbsConfig.js";
import { isPemPlayoffsKind, pemGroupSlotSource, canOpenPemGroupMatch, getBestOfForPemGroup, isSinglePemGroupStage, findCurrentPemGroupMatch, findNextPemGroupMatch } from "../logic/pemSeries.jsx";
import { FM_GROUP, NIGHTFALL_GROUPS, fivefoldSlotSource } from "../logic/masters.jsx";
import { CLASH_CONNECTOR_SOURCE, canOpenClashMatch, findCurrentClashMatch, findNextClashMatch, getBestOfForClash, isSingleClashStage } from "../logic/clash.jsx";
import { opsEventOf } from "../logic/eventKinds.js";
import { eloEvent, getEloStandings, ELO_ADVANCE } from "../logic/eloClash.jsx";
import { fortuneEvent, isFortuneLucky, FORTUNE_ROUND_LABELS } from "../logic/fortune.jsx";
import { compassEvent, getCompassBoard, getCompassReigns, COMPASS_CROWN_DEFENCES, COMPASS_LOSSES_OUT } from "../logic/compass.jsx";
import { islandEvent, getIslandPodStandings, getIslandRecords } from "../logic/clutchIsland.jsx";
import { LOTUS_GROUPS, LOTUS_ADVANCE, getLotusStandings, findCurrentLotusGroupMatch, findNextLotusGroupMatch, canOpenLotusGroupMatch, lotusPlayoffSlotSource, canOpenLotusPlayoffMatch, findCurrentLotusPlayoffMatch, findNextLotusPlayoffMatch, getBestOfForLotus, lotusChallengerSlotSource, canOpenLotusChallengerMatch, findCurrentLotusChallengerMatch, findNextLotusChallengerMatch, getBestOfForLotusChallenger } from "../logic/lotus.jsx";
import { NORTHLIGHT_LIVES, NORTHLIGHT_PLAYOFF_STAGES, northlightSlotSource, canOpenNorthlightMatch, findCurrentNorthlightMatch, findNextNorthlightMatch, getBestOfForNorthlight, isSingleNorthlightStage } from "../logic/northlight.jsx";
import { pemStage1SlotSource, canOpenPemStage1Match, getBestOfForPemStage1, isSinglePemStage1Stage, findCurrentPemStage1Match, findNextPemStage1Match } from "../logic/pemStage1.jsx";
import { canOpenPlayoffsMatch, getBestOfForPlayoffs } from "../logic/playoffs.js";
import { qualifierSlotSource, canOpenQualifierMatch, getBestOfForQualifier, isSingleQualifierStage, findCurrentQualifierMatch, findNextQualifierMatch, PLAY_IN_GROUP, QUALIFIER_GROUPS, isByeOpeningBracket, makeByeOpeningSlotSource } from "../logic/qualifier.jsx";
import { getQualifiedBy, getEliminatedBy, getBo1Tiebreak } from "../logic/series.js";
import { matchDomKey } from "../logic/matchDomKey.js";
import { isNetUnlocked, teamsInNet, getBestOfForSwissNet, getSwissLayoutFormat, GPL_SWISS_FORMAT } from "../logic/swiss.js";

const PHASE_NAV_SPOT = { position: "fixed", top: 98, right: "calc(50% + 559px)" };

export function createTournamentRenderers({
    exhibitionHasNext,
    pemLabel,
    qualifierLabel,
    navRef,
    viewPhase,
    indicator,
    activePhase,
    setViewPhase,
    tournamentLabel,
    isReadOnlyView,
    getSwissNetHighlights,
    isMatchRectLocked,
    openSwissMatchModal,
    playoffs,
    currentPlayablePlayoffsMatch,
    nextPlayoffsMatch,
    openPlayoffsMatchModal,
    openQualifierMatchModal,
    openArchivedQualifierMatchModal,
    openPemGroupMatchModal,
    openArchivedPemGroupMatchModal,
    openEclMatchModal,
    openArchivedEclMatchModal,
    openPemStage1MatchModal,
    openArchivedPemStage1MatchModal,
    isPemPlayoffs,
    isPemBigSeries,
    isFivefoldSeries,
    isNightfallSeries,
    pemMain,
    tournamentResults,
    showPickemLine2,
    neededPickemPoints,
    hover,
    handleBackToHome,
    handleBackToSpecialStart,
    handleBackToGambling,
    pemGroupView,
    setPemGroupView,
    pemStage1,
    openPickemSummary,
    setHover,
    setShowWinnersScreen,
    eclLabel,
    handlePemProceedToNextEvent,
    ecl,
    qualifierGroupView,
    setQualifierGroupView,
    qualifier,
    openArchivedCstGroupMatchModal,
    openCstGroupMatchModal,
    isCstPlayoffs,
    cstLabel,
    cst,
    gcc,
    gccLabel,
    isGccKnockout,
    isGplMainPhase,
    openGccLeagueMatchModal,
    openArchivedGccLeagueMatchModal,
    openArchivedSwissMatchModal,
    pbs,
    pbsLabel,
    pbsDraftView,
    teamsById,
    skylines,
    skylinesLabel,
    skylinesRoundView,
    setSkylinesRoundView,
    currentSkylinesMatchId,
    nextSkylinesMatchId,
    openSkylinesMatchModal,
    openArchivedSkylinesMatchModal,
    isSkylinesPhase,
    officialPausedStage,
    scrollPageTo,
    pgxCm,
    pgxIm,
    pgxView,
    setPgxView,
    pgxCmLabel,
    pgxImLabel,
    isPgxMainPhase,
    openPgxMatchModal,
    openArchivedPgxMatchModal,
    essLq,
    essCh,
    essFin,
    essView,
    setEssView,
    essLqLabel,
    essChLabel,
    essLabel,
    openEssMatchModal,
    openArchivedEssMatchModal,
    swcSc,
    swcMain,
    swcView,
    setSwcView,
    swcScLabel,
    swcLabel,
    ewcOq,
    ewcMain,
    ewcView,
    setEwcView,
    ewcOqLabel,
    ewcLabel,
    premierEvent,
    premierView,
    setPremierView,
    premierLabel,
    parallelOps,
}) {
    const renderQualifierTitle = ({ badgeHeight = 34, fontSize, label = qualifierLabel ?? pemLabel, gap = 6 } = {}) => (
        <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap, fontSize }}>
            <QualifierBadge height={badgeHeight} />
            <span>{label}</span>
        </span>
    );


    const renderResultsNav = () => {
        const phases = [
            {
                id: "playoffs",
                results: "results_playoffs",
                activeLabel: "Playoffs",
                resultsLabel: "Results of Playoffs",
            },
            {
                id: "stage3",
                results: "results_stage3",
                activeLabel: "Stage III",
                resultsLabel: "Results of Stage III",
            },
            {
                id: "stage2",
                results: "results_stage2",
                activeLabel: "Stage II",
                resultsLabel: "Results of Stage II",
            },
            {
                id: "stage1",
                results: "results_stage1",
                activeLabel: "Stage I",
                resultsLabel: "Results of Stage I",
            },
        ];

        const phaseNow = officialPausedStage ?? activePhase;

        if (isPgxMainPhase) {
            phases.forEach((phase) => {
                if (phase.id !== "stage1") return;
                phase.activeLabel = "Swiss Stage";
                phase.resultsLabel = "Results of Swiss Stage";
            });
        }

        const unlocked = phases.filter((phase) => {
            if (isGplMainPhase && phase.id === "stage3") return false;
            if (isPgxMainPhase && (phase.id === "stage2" || phase.id === "stage3")) return false;

            switch (phase.id) {
                case "playoffs":
                    return phaseNow === "playoffs";

                case "stage3":
                    return phaseNow === "stage3" || phaseNow === "playoffs";

                case "stage2":
                    return (
                        phaseNow === "stage2" ||
                        phaseNow === "stage3" ||
                        phaseNow === "playoffs"
                    );

                case "stage1":
                    return true;

                default:
                    return false;
            }
        });

        if (unlocked.length === 1 && unlocked[0].id === "stage1") {
            return null;
        }

        return (
            <div
                ref={navRef}
                className={css.phase_nav}
                style={{
                    ...PHASE_NAV_SPOT,
                    zIndex: 19,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 10,
                    pointerEvents: "auto",
                    transition: "none",
                }}
            >
                {unlocked.map((phase) => {
                    const viewingCurrent =
                        viewPhase === phase.id;

                    const viewingResults =
                        phase.results &&
                        viewPhase === phase.results;

                    const isLivePhase = activePhase === phase.id;

                    const label = isLivePhase
                        ? phase.activeLabel
                        : phase.resultsLabel ?? phase.activeLabel;

                    return (
                        <button
                            key={phase.id}
                            data-results-active={viewingCurrent || viewingResults}
                            onClick={() =>
                                setViewPhase(
                                    viewingCurrent
                                        ? phase.results ?? phase.id
                                        : phase.id
                                )
                            }
                            className={`${css.resultsNavigationButton} ${viewingCurrent || viewingResults
                                ? css.resultsNavigationButtonActive
                                : ""
                                }`}
                        >
                            {label}
                        </button>
                    );
                })}
                <motion.div
                    className={css.resultsNavigationIndicator}
                    initial={false}
                    animate={{
                        top: indicator.top,
                        height: indicator.height,
                    }}
                    transition={{
                        type: "tween",
                        stiffness: 300,
                        damping: 60,
                    }}
                />
            </div>
        );
    };

    const getStageTitleForView = () => {
        if (isPgxMainPhase && (viewPhase === "stage1" || viewPhase === "results_stage1"))
            return <>{tournamentLabel} | Swiss Stage</>;

        if (viewPhase === "stage1")
            return <>{tournamentLabel} | Stage I</>;

        if (viewPhase === "stage2")
            return <>{tournamentLabel} | Stage II</>;

        if (viewPhase === "stage3")
            return <>{tournamentLabel} | Stage III</>;

        if (viewPhase === "playoffs")
            return <>{tournamentLabel} | Playoffs</>;

        if (viewPhase === "results_stage1")
            return <>{tournamentLabel} | Stage I</>;

        if (viewPhase === "results_stage2")
            return <>{tournamentLabel} | Stage II</>;

        if (viewPhase === "results_stage3")
            return <>{tournamentLabel} | Stage III</>;

        return null;
    };

    const canOpenSwissMatch = (stageObj, net, match) => {
        if (!stageObj || !match || !match.slotA || !match.slotB) return false;

        const unlocked = isNetUnlocked(stageObj, net);

        if (isReadOnlyView) return !!match.played;

        if (!unlocked) return false;
        if (match.played) return false;

        const arr = stageObj.matchesByNet[net] || [];
        const index = arr.findIndex((m) => m.id === match.id);
        for (let i = 0; i < index; i++) {
            if (!arr[i].played) return false;
        }

        return true;
    };

    const buildLockedPlaceholdersForNet = (net, format = null) => {
        const defaultCountByNet = {
            "0:0": 16,
            "1:0": 8,
            "0:1": 8,
            "2:0": 4,
            "1:1": 8,
            "0:2": 4,
            "2:1": 6,
            "1:2": 6,
            "2:2": 6,
        };

        const count = (defaultCountByNet[net] || 4) / (format === GPL_SWISS_FORMAT ? 2 : 1);

        return Array.from({ length: count }, (_, i) => ({
            id: `locked-${net}-${i}`,
            slotA: null,
            slotB: null,
            played: false,
            scoreLeft: null,
            scoreRight: null,
            pickTeamId: null,
            winnerTeamId: null,
            loserTeamId: null,
        }));
    };

    const getPlaceholderHeightForNet = (net, format = null) => {
        if (format === GPL_SWISS_FORMAT) return `${buildLockedPlaceholdersForNet(net, format).length * 40 - 8}px`;

        const map = {
            "1:0": '312px',
            "0:1": '312px',

            "2:0": '152px',
            "1:1": '312px',
            "0:2": '152px',

            "2:1": '232px',
            "1:2": '232px',

            "2:2": '232px',
        };

        return map[net] ?? 180;
    };

    const renderSwissColumn = (stageObj, nets, { archived = false, record = null, format = null } = {}) => {
        return (
            <div className={format === GPL_SWISS_FORMAT ? css.gpl_net_column_container : css.net_column_container} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {nets.map((net) => {
                    const unlocked = stageObj ? isNetUnlocked(stageObj, net) : false;
                    const matches = stageObj?.matchesByNet?.[net] || [];
                    const placeholderTeams = stageObj ? teamsInNet(stageObj, net) : [];

                    const lockedRects =
                        !unlocked && placeholderTeams.length !== 0;

                    const { currentId, nextId } =
                        unlocked && !isReadOnlyView && !archived
                            ? getSwissNetHighlights(stageObj, net)
                            : { currentId: null, nextId: null };

                    return (
                        <div key={net} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                            <span className={css.net_label} style={{ fontWeight: 700 }}>
                                {net}
                            </span>

                            <div className={css.net_stack}>
                                <div className={css.net_base}>
                                    {(unlocked ? matches : buildLockedPlaceholdersForNet(net, format)).map((m, idx, arr) => {
                                        const isClickable = archived
                                            ? unlocked && !!m.played
                                            : unlocked && !isMatchRectLocked && (m.played || canOpenSwissMatch(stageObj, net, m));

                                        const highlightClass =
                                            unlocked && m.id === currentId ? css.match_current :
                                                unlocked && m.id === nextId ? css.match_next :
                                                    "";

                                        const isFirst = idx === 0;
                                        const isLast = idx === arr.length - 1;

                                        const isUnfilled = !m.slotA || !m.slotB;
                                        const notStartedEdge = isUnfilled && !m.played && (isFirst || isLast);

                                        return (
                                            <MatchRect
                                                key={m.id}
                                                match={m}
                                                bestOf={getBestOfForSwissNet(net, stageObj.stageKey, stageObj.format)}
                                                shouldBestOfBeShown={!unlocked && lockedRects}
                                                isClickable={isClickable}
                                                isButtonLocked={archived ? !unlocked : !unlocked || isMatchRectLocked}
                                                shouldPlaceholderCirclesBeRendered={!unlocked && lockedRects}
                                                onClick={
                                                    !unlocked
                                                        ? () => { }
                                                        : archived
                                                            ? () => {
                                                                if (m.played) openArchivedSwissMatchModal(record, stageObj.stageKey, net, idx, m);
                                                            }
                                                            : () => openSwissMatchModal(stageObj.stageKey, net, m.id, isReadOnlyView)
                                                }
                                                className={highlightClass}
                                                dataNet={net}
                                                dataFormat={format ?? undefined}
                                                dataIdx={idx + 1}
                                                dataPos={idx === 0 ? "first" : idx === arr.length - 1 ? "last" : undefined}
                                                dataNotStarted={notStartedEdge ? "true" : undefined}
                                            />
                                        );
                                    })}
                                </div>

                                {!unlocked && lockedRects && (
                                    <div className={css.net_overlay}>
                                        <PlaceholderRect height={getPlaceholderHeightForNet(net, format)} teams={placeholderTeams} />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const GPL_SWISS_BRACKET_PADDING = { paddingTop: 52, paddingBottom: 52 };

    const renderSwissBracket = (stageObj, { archived = false, record = null } = {}) => {
        if (!stageObj) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    This stage has not started yet.
                </div>
            );
        }

        const q30 = getQualifiedBy(stageObj, "3:0");
        const q31 = getQualifiedBy(stageObj, "3:1");
        const q32 = getQualifiedBy(stageObj, "3:2");

        const e03 = getEliminatedBy(stageObj, "0:3");
        const e13 = getEliminatedBy(stageObj, "1:3");
        const e23 = getEliminatedBy(stageObj, "2:3");
        const format = getSwissLayoutFormat(stageObj.format);
        const columnOptions = { archived, record, format };

        return (
            <FitBox>
            <div className={css.swiss_bracket} style={{ position: "relative", display: "flex", marginBottom: '48px', marginLeft: '156px', alignItems: "center", justifyContent: "center", transition: "none", ...(format === GPL_SWISS_FORMAT ? GPL_SWISS_BRACKET_PADDING : {}) }}>
                <div style={{ position: 'absolute', left: '47.05%', top: format === GPL_SWISS_FORMAT ? '42px' : '-13px' }}>
                    <SwissResultBox title="3:0" tone="green" teams={q30} format={format} />
                </div>
                <div style={{ position: 'absolute', left: '62.5%', top: format === GPL_SWISS_FORMAT ? '42px' : '-13px' }}>
                    <SwissResultBox title="3:1" tone="green" teams={q31} format={format} />
                </div>
                <div style={{ position: 'absolute', left: '70.2%', top: format === GPL_SWISS_FORMAT ? '42px' : '-13px' }}>
                    <SwissResultBox title="3:2" tone="green" teams={q32} format={format} />
                </div>
                <div style={{ position: 'absolute', left: '47.05%', bottom: format === GPL_SWISS_FORMAT ? '35px' : '-25px' }}>
                    <SwissResultBox title="0:3" tone="red" teams={e03} format={format} />
                </div>
                <div style={{ position: 'absolute', left: '62.5%', bottom: format === GPL_SWISS_FORMAT ? '35px' : '-25px' }}>
                    <SwissResultBox title="1:3" tone="red" teams={e13} format={format} />
                </div>
                <div style={{ position: 'absolute', left: '70.2%', bottom: format === GPL_SWISS_FORMAT ? '35px' : '-25px' }}>
                    <SwissResultBox title="2:3" tone="red" teams={e23} format={format} />
                </div>

                <SwissResultBoxGradients />

                <div style={{ display: "flex", gap: 60, alignItems: "center", paddingRight: 250, transition: "none" }}>
                    {renderSwissColumn(stageObj, ["0:0"], columnOptions)}
                    {renderSwissColumn(stageObj, ["1:0", "0:1"], columnOptions)}
                    {renderSwissColumn(stageObj, ["2:0", "1:1", "0:2"], columnOptions)}
                    {renderSwissColumn(stageObj, ["2:1", "1:2"], columnOptions)}
                    {renderSwissColumn(stageObj, ["2:2"], columnOptions)}
                </div>
            </div>
            </FitBox>
        );
    };

    const renderPlayoffsBracket = (pbsView = null) => {
        if (!playoffs) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    Playoffs are not built yet.
                </div>
            );
        }

        const getTeamById = (id, a, b) => {
            if (!id) return null;
            if (a?.id === id) return a;
            if (b?.id === id) return b;
            return null;
        };

        const getWinnerTeam = (m) => {
            if (!m?.played) return null;
            return getTeamById(m.winnerTeamId, m.slotA, m.slotB);
        };

        const getLoserTeam = (m) => {
            if (!m?.played) return null;
            return getTeamById(m.loserTeamId, m.slotA, m.slotB);
        };

        const bracketKind = playoffs.kind ?? null;
        const hasRoundOf16 = (playoffs.ro16?.length ?? 0) > 0;

        const currentStageKey = currentPlayablePlayoffsMatch?.stage ?? null;

        const nextStageKey =
            currentStageKey === "ro32" ? "ro16"
            : currentStageKey === "po" ? "qf"
            : currentStageKey === "ro16" ? "qf"
                : currentStageKey === "qf" ? "sf"
                    : currentStageKey === "sf" ? "gf"
                        : null;

        const isNextStage = (stageKey) => {
            if (!currentStageKey) return false;
            if (stageKey === nextStageKey) return true;
            if (currentStageKey === "sf" && stageKey === "thirdPlace") return true;
            return false;
        };

        const contendersForSlot = (stageKey, idx, slotKey) => {
            if (!playoffs) return [];

            const pickFromMatch = (m, want) => {
                if (!m) return [];

                if (m.played) {
                    const t = want === "winner" ? getWinnerTeam(m) : getLoserTeam(m);
                    return t ? [t] : [];
                }

                return [m.slotA, m.slotB].filter(Boolean);
            };

            if (bracketKind === "pbs" && (stageKey === "ro16" || stageKey === "qf" || stageKey === "sf")) return [];

            if (stageKey === "qf" && bracketKind === "gcc") {
                return slotKey === "slotB" ? pickFromMatch(playoffs.po?.[idx], "winner") : [];
            }

            if (stageKey === "qf") {
                const srcIdx = idx * 2 + (slotKey === "slotA" ? 0 : 1);
                return pickFromMatch(playoffs.ro16[srcIdx], "winner");
            }

            if (stageKey === "sf" && isPemPlayoffsKind(bracketKind)) {
                return slotKey === "slotB" ? pickFromMatch(playoffs.qf[idx], "winner") : [];
            }

            if (stageKey === "sf") {
                const srcIdx = idx * 2 + (slotKey === "slotA" ? 0 : 1);
                return pickFromMatch(playoffs.qf[srcIdx], "winner");
            }

            if (stageKey === "gf") {
                const srcIdx = slotKey === "slotA" ? 0 : 1;
                return pickFromMatch(playoffs.sf[srcIdx], "winner");
            }

            if (stageKey === "thirdPlace") {
                const srcIdx = slotKey === "slotA" ? 0 : 1;
                return pickFromMatch(playoffs.sf[srcIdx], "loser");
            }

            return [];
        };

        const PlaceholderWithContenders = ({ stageKey, idx, slotKey }) => {
            const sfSource = slotKey === "slotA" ? 0 : 1;
            const isPbsSfDraft =
                bracketKind === "pbs" &&
                (stageKey === "gf" || stageKey === "thirdPlace") &&
                pbsDraftView?.plan?.round === "sf" &&
                !playoffs.sf?.[sfSource]?.slotA;

            if (isPbsSfDraft) {
                return (
                    <PbsLandedPair
                        clock={pbsDraftView.clock}
                        timeline={pbsDraftView.timeline}
                        plan={pbsDraftView.plan}
                        matchIdx={sfSource}
                        teamsById={teamsById}
                    >
                        {(teams) => <ContendersCircle stageKey={stageKey} contenders={teams} />}
                    </PbsLandedPair>
                );
            }

            return <ContendersCircle stageKey={stageKey} contenders={contendersForSlot(stageKey, idx, slotKey)} />;
        };

        const ContendersCircle = ({ stageKey, contenders }) => {
            if (!contenders.length) {
                return <div style={{ fontSize: "20px" }} className={css.placeholder_circle}>?</div>;
            }

            const isThirdPlace = stageKey === "thirdPlace";
            const prefix = isThirdPlace ? "Loser of" : "Winner of";

            const nameA = contenders[0]?.name ? `Team ${contenders[0].name}` : "TBD";
            const nameB = contenders[1]?.name ? `Team ${contenders[1].name}` : "TBD";
            const matchupText = `${nameA} VS ${nameB}`;

            const Mini = ({ team, pos }) => {
                const common = {
                    position: "absolute",
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    boxShadow: "0 0 3px rgba(0,0,0,0.4)",
                    opacity: 0.75,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 800,
                    lineHeight: 1,
                    color: "#fff",
                    textShadow: "0 0 3px rgba(0,0,0,0.8)",
                    userSelect: "none",
                    ...(pos === "tl" ? { top: 5, left: 5 } : { bottom: 5, right: 5 }),
                };

                if (!team) {
                    return (
                        <div
                            style={{
                                ...common,
                                background: "rgba(0,0,0,0.25)",
                                border: "1px solid rgba(255,255,255,0.35)",
                                fontStyle: 'italic',
                            }}
                        >
                            ?
                        </div>
                    );
                }

                return (
                    <div
                        style={{
                            ...common,
                            background: team.color,
                        }}
                    />
                );
            };

            return (
                <div
                    className={css.placeholder_circle}
                    style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                    title={`${prefix} '${matchupText}' match-up`}
                >
                    <Mini team={contenders[0] ?? null} pos="tl" />

                    <Mini team={contenders[1] ?? null} pos="br" />

                    <span
                        style={{
                            fontSize: 10,
                            fontWeight: 700,
                            opacity: 0.75,
                            pointerEvents: "none",
                            fontStyle: "italic",
                            userSelect: "none",
                        }}
                    >
                        vs
                    </span>
                </div>
            );
        };

        const stageIndex = (k) => {
            if (k === "ro32") return -1;
            if (k === "po") return 0;
            if (k === "ro16") return 0;
            if (k === "qf") return 1;
            if (k === "sf") return 2;
            if (k === "thirdPlace") return 3;
            if (k === "gf") return 3;
            return 999;
        };

        const hasStageStarted = (stageKey) => {
            if (!currentStageKey) return false;
            return stageIndex(stageKey) <= stageIndex(currentStageKey);
        };

        const hasPreviewContenders = (stageKey, idx) => {
            const getMatch = () => {
                if (!playoffs) return null;
                if (stageKey === "po") return playoffs.po?.[idx] ?? null;
                if (stageKey === "ro16") return playoffs.ro16?.[idx] ?? null;
                if (stageKey === "qf") return playoffs.qf?.[idx] ?? null;
                if (stageKey === "sf") return playoffs.sf?.[idx] ?? null;
                if (stageKey === "thirdPlace") return playoffs.thirdPlace?.[idx] ?? null;
                if (stageKey === "gf") return playoffs.gf?.[idx] ?? null;
                return null;
            };

            const m = getMatch();
            if (m?.slotA || m?.slotB) return true;

            const a = contendersForSlot(stageKey, idx, "slotA");
            const b = contendersForSlot(stageKey, idx, "slotB");
            return (a?.length ?? 0) > 0 || (b?.length ?? 0) > 0;
        };

        const renderMatch = (m, stageKey, idx, baseClass, nextRect, bestOf, connectorStyle, isSingularMatch, pemLayout = false) => {
            const isPlayed = !!m.played;
            const pbsDraft = pbsDraftView?.plan?.round === stageKey && !m.slotA && !m.slotB ? pbsDraftView : null;
            const pbsPick = pbsDraft?.timeline?.picks?.[idx] ?? null;
            const renderPbsDraftSlot = (slotKey) => (
                <PbsDraftSlot
                    clock={pbsDraft.clock}
                    team={teamsById?.[slotKey === "slotA" ? pbsDraft.plan.low[idx] : pbsPick?.pickedId]}
                    landAt={getPbsSlotLanding(pbsDraft.timeline, idx, slotKey)}
                    slotDataKey={`${stageKey}-${idx}-${slotKey}`}
                    highlightWindow={slotKey === "slotA" && pbsPick ? [pbsPick.highlight[0], pbsPick.flight.end] : null}
                />
            );

            const isUserWin =
                isPlayed &&
                m.pickTeamId &&
                m.winnerTeamId &&
                m.pickTeamId === m.winnerTeamId;

            const shouldSwap =
                !!m.pickTeamId &&
                m.slotA &&
                m.slotB &&
                m.pickTeamId === m.slotB.id;

            const leftTeam = shouldSwap ? m.slotB : m.slotA;
            const rightTeam = shouldSwap ? m.slotA : m.slotB;

            const rawLeftScore = m.scoreLeft;
            const rawRightScore = m.scoreRight;

            const displayScoreLeft = shouldSwap ? rawRightScore : rawLeftScore;
            const displayScoreRight = shouldSwap ? rawLeftScore : rawRightScore;

            const resultClass = isPlayed ? (isUserWin ? css.playoffs_match_win : css.playoffs_match_loss) : "";

            const boLabelResultClass = isPlayed
                ? isUserWin
                    ? css.playoffs_match_win_label
                    : css.playoffs_match_loss_label
                : "";

            const noLabelResultClass = isPlayed
                ? isUserWin
                    ? css.playoffs_match_win_no_label
                    : css.playoffs_match_loss_no_label
                : "";

            const isCurrent =
                !!currentPlayablePlayoffsMatch &&
                currentPlayablePlayoffsMatch.stage === stageKey &&
                currentPlayablePlayoffsMatch.index === idx;

            const isNext =
                !!nextPlayoffsMatch &&
                nextPlayoffsMatch.stage === stageKey &&
                nextPlayoffsMatch.index === idx;

            const winnerIsLeft =
                isPlayed && m.winnerTeamId && leftTeam && m.winnerTeamId === leftTeam.id;
            const winnerIsRight =
                isPlayed && m.winnerTeamId && rightTeam && m.winnerTeamId === rightTeam.id;

            const isLeftLoser =
                isPlayed && m.loserTeamId && leftTeam && m.loserTeamId === leftTeam.id;
            const isRightLoser =
                isPlayed && m.loserTeamId && rightTeam && m.loserTeamId === rightTeam.id;

            const isClickable =
                !isMatchRectLocked &&
                (isReadOnlyView ? !!m.played : (m.played || canOpenPlayoffsMatch(playoffs, stageKey, idx)));

            const stageStarted = hasStageStarted(stageKey);
            const previewExists = hasPreviewContenders(stageKey, idx);

            const canClick =
                !isMatchRectLocked &&
                (m.played || (stageStarted && isClickable));

            const canHover =
                !isMatchRectLocked &&
                (canClick || (!stageStarted && previewExists));

            return (
                <div key={m.id} className={connectorStyle}>
                    <div
                        data-match-key={matchDomKey(m)}
                        data-bracket-rect={pemLayout ? `${stageKey}-${idx}` : undefined}
                        data-pbs-match={pbsDraft ? `${stageKey}-${idx}` : undefined}
                        className={`${baseClass} ${isMatchRectLocked || isNextStage(stageKey) ? nextRect : ""
                            } ${resultClass} ${isCurrent ? css.match_current : ""} ${isNext ? css.match_next : ""} ${canHover ? baseClass : css.no_hover
                            }`}
                        style={{
                            pointerEvents: canHover ? "auto" : "none",
                            cursor: canClick || isPlayed ? "pointer" : canHover ? "default" : "default",
                            borderColor: isPlayed ? (isUserWin ? "#2e7d32" : "#7d2e2e") : ""
                        }}
                        onClick={() => {
                            if (!canClick) return;
                            openPlayoffsMatchModal(stageKey, m.id, isReadOnlyView);
                        }}
                    >
                        {isPlayed && (
                            isUserWin ? (
                                <div className={css.playoffsSuccessPickemIndicator}>
                                    <FaCircle size={28} color="#37b737" />
                                    <FaCheck size={16} color="#ffffff" />
                                </div>
                            ) : (
                                <div className={css.playoffsSuccessPickemIndicator}>
                                    <FaCircle size={28} color="#be3939" />
                                    <FaXmark size={16} color="#fff" />
                                </div>
                            )
                        )}
                        <div
                            className={`${stageKey === "thirdPlace" ? css.bo_thirdPlaceDecider_label : css.bo_playoffs_label} ${boLabelResultClass}`}
                            style={isCurrent ? { outline: '2px solid #ffd700', border: 'none', boxShadow: '0 0 12px rgba(255, 215, 0, 0.9)' } : isNext ? { outline: '2px dashed #888', border: 'none', boxShadow: '0 0 12px rgba(160, 160, 160, 0.43)' } : {}}
                        >
                            BO{bestOf}
                        </div>
                        {!isSingularMatch ? (
                            <div
                                className={`${css.no_playoffs_label} ${noLabelResultClass}`}
                                style={isCurrent ? { outline: '2px solid #ffd700', border: 'none', boxShadow: '0 0 12px rgba(255, 215, 0, 0.9)' } : isNext ? { outline: '2px dashed #888', border: 'none', boxShadow: '0 0 12px rgba(160, 160, 160, 0.43)' } : {}}
                            >
                                #{idx + 1}
                            </div>
                        ) : null}
                        <div className={css.match_content}>
                            <div className={css.team_row}>
                                {pbsDraft ? renderPbsDraftSlot("slotA") : (
                                    <>
                                        <div className={css.team_cell}>
                                            {leftTeam ? (
                                                <div
                                                    className={css.team_circle}
                                                    style={{ background: leftTeam.color }}
                                                    title={`Team ${leftTeam.name}`}
                                                />
                                            ) : (
                                                <PlaceholderWithContenders
                                                    stageKey={stageKey}
                                                    idx={idx}
                                                    slotKey="slotA"
                                                />
                                            )}
                                        </div>

                                        <div
                                            style={{ color: !isPlayed ? "" : winnerIsLeft ? "#2e7d32" : "red" }}
                                            className={css.team_name_placeholder}
                                        >
                                            {leftTeam?.name ? `Team ${leftTeam?.name}` : "TBD"}
                                        </div>
                                    </>
                                )}
                                <span
                                    style={{
                                        color: winnerIsLeft ? "#2e7d32" : "red",
                                        fontWeight: 800,
                                        fontStyle: "italic",
                                        position: "absolute",
                                        left: "85%",
                                        zIndex: 1,
                                        fontSize: 72,
                                        opacity: isLeftLoser ? 0.4 : 1
                                    }}
                                    className={winnerIsLeft ? css.winnerScoreShadow : css.loserScoreShadow}
                                    data-score={displayScoreLeft}
                                >
                                    {displayScoreLeft}
                                </span>
                            </div>

                            <div className={css.vs_row}>
                                <div style={{ backgroundColor: isPlayed ? (isUserWin ? "#2e7d32" : "red") : "rgb(90, 90, 90)" }} className={css.divider} />
                                {!isPlayed || m.scoreLeft == null || m.scoreRight == null ? (
                                    <span
                                        style={{
                                                                                    }}
                                        className={css.vs_text}
                                    >
                                        VS
                                    </span>
                                ) : null}
                            </div>

                            <div className={css.team_row}>
                                {pbsDraft ? renderPbsDraftSlot("slotB") : (
                                    <>
                                        <div className={css.team_cell}>
                                            {rightTeam ? (
                                                <div
                                                    className={css.team_circle}
                                                    style={{ background: rightTeam.color }}
                                                    title={`Team ${rightTeam.name}`}
                                                />
                                            ) : (
                                                <PlaceholderWithContenders
                                                    stageKey={stageKey}
                                                    idx={idx}
                                                    slotKey="slotB"
                                                />
                                            )}
                                        </div>

                                        <div
                                            style={{ color: !isPlayed ? "" : winnerIsRight ? "#2e7d32" : "red" }}
                                            className={css.team_name_placeholder}
                                        >
                                            {rightTeam?.name ? `Team ${rightTeam?.name}` : "TBD"}
                                        </div>
                                    </>
                                )}
                                <span
                                    style={{
                                        color: winnerIsRight ? "#2e7d32" : "red",
                                        fontWeight: 800,
                                        fontStyle: "italic",
                                        position: "absolute",
                                        left: "83%",
                                        zIndex: 1,
                                        fontSize: 72,
                                        opacity: isRightLoser ? 0.4 : 1
                                    }}
                                    className={winnerIsRight ? css.winnerScoreShadow : css.loserScoreShadow}
                                    data-score={displayScoreRight}
                                >
                                    {displayScoreRight}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            );
        };

        if (bracketKind === "pbs") {
            const pbsRectClasses = {
                ro32: css.match_rect,
                ro16: css.match_rect,
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <PbsStageLayout
                    bracket={playoffs}
                    view={pbsView ?? "pbsStage1"}
                    renderMatch={(m, stageKey, idx) =>
                        renderMatch(
                            m,
                            stageKey,
                            idx,
                            pbsRectClasses[stageKey],
                            css.next_rect,
                            getBestOfForPlayoffs(stageKey, bracketKind),
                            css.pem_playoffs_wrapper,
                            stageKey === "gf" || stageKey === "thirdPlace",
                            true
                        )
                    }
                />
            );
        }

        if (bracketKind === "gcc") {
            const gccRectClasses = {
                po: css.quarters_rect,
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <GccKnockoutLayout
                    bracket={playoffs}
                    renderMatch={(m, stageKey, idx) =>
                        renderMatch(
                            m,
                            stageKey,
                            idx,
                            gccRectClasses[stageKey],
                            css.next_rect,
                            getBestOfForPlayoffs(stageKey, bracketKind),
                            css.pem_playoffs_wrapper,
                            stageKey === "gf" || stageKey === "thirdPlace",
                            true
                        )
                    }
                />
            );
        }

        if (isPemPlayoffsKind(bracketKind)) {
            const pemRectClasses = {
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <PemPlayoffsLayout
                    bracket={playoffs}
                    renderMatch={(m, stageKey, idx) =>
                        renderMatch(
                            m,
                            stageKey,
                            idx,
                            pemRectClasses[stageKey],
                            css.next_rect,
                            getBestOfForPlayoffs(stageKey, bracketKind),
                            css.pem_playoffs_wrapper,
                            stageKey === "gf" || stageKey === "thirdPlace",
                            true
                        )
                    }
                />
            );
        }

        const connectorWrapperFor = (stageKey, idx) => {
            const level = hasRoundOf16 ? stageKey : ({ qf: "ro16", sf: "qf" }[stageKey] ?? stageKey);
            const down = idx % 2 === 0;
            if (level === "ro16") return down ? css.ro16ConnectorWrapper_down : css.ro16ConnectorWrapper_up;
            if (level === "qf") return down ? css.qfConnectorWrapper_down : css.qfConnectorWrapper_up;
            return down ? css.sfConnectorWrapper_down : css.sfConnectorWrapper_up;
        };

        const thirdPlaceColumn = playoffs.thirdPlace ? (
            <div
                className={css.thirdPlace_container}
                style={hasRoundOf16 ? undefined : { top: "calc(100% + 28px)", left: "50%", transform: "translateX(-50%)", marginTop: 0 }}
            >
                <h4 style={{ width: '17ch' }} className={css.column_title}>Third Place Decider</h4>
                <div className={css.columnThirdPlace}>
                    {playoffs.thirdPlace.map((m, idx) =>
                        renderMatch(
                            m,
                            "thirdPlace",
                            idx,
                            css.thirdPlace_rect,
                            css.next_rect,
                            getBestOfForPlayoffs("thirdPlace", bracketKind),
                            css.thirdPlaceDeciderConnectorWrapper,
                            true
                        )
                    )}
                </div>
            </div>
        ) : null;

        return (
            <FitBox>
            <div
                className={css.bracket_container}
                style={{ transition: "none", marginLeft: hasRoundOf16 ? '28px' : 0, minWidth: bracketKind === "gpl" || (!bracketKind && !hasRoundOf16) ? 1171 : undefined }}
            >
                <div className={css.bracket_inner}>
                    {hasRoundOf16 && (
                        <div className={css.column_container}>
                            <h4 className={css.column_title}>Round of 16</h4>
                            <div className={css.columnRo16}>
                                {playoffs.ro16.map((m, idx) =>
                                    renderMatch(
                                        m,
                                        "ro16",
                                        idx,
                                        css.match_rect,
                                        css.next_rect,
                                        getBestOfForPlayoffs("ro16", bracketKind),
                                        idx % 2 === 0 ? css.ro16ConnectorWrapper_down : css.ro16ConnectorWrapper_up,
                                        false
                                    )
                                )}
                            </div>
                        </div>
                    )}

                    <div className={css.column_container}>
                        <h4 className={css.column_title}>Quarterfinals</h4>
                        <div className={hasRoundOf16 ? css.columnQuarters : css.columnRo16}>
                            {playoffs.qf.map((m, idx) =>
                                renderMatch(
                                    m,
                                    "qf",
                                    idx,
                                    css.quarters_rect,
                                    css.next_rect,
                                    getBestOfForPlayoffs("qf", bracketKind),
                                    connectorWrapperFor("qf", idx),
                                    false
                                )
                            )}
                        </div>
                    </div>

                    <div className={css.column_container}>
                        <h4 className={css.column_title}>Semifinals</h4>
                        <div className={hasRoundOf16 ? css.columnSemis : css.columnQuarters}>
                            {playoffs.sf.map((m, idx) =>
                                renderMatch(
                                    m,
                                    "sf",
                                    idx,
                                    css.semis_rect,
                                    css.next_rect,
                                    getBestOfForPlayoffs("sf", bracketKind),
                                    connectorWrapperFor("sf", idx),
                                    false
                                )
                            )}
                        </div>
                    </div>

                    <div className={css.column_container} style={hasRoundOf16 ? undefined : { position: "relative" }}>
                        <h4 className={css.column_title}>Grand Final</h4>
                        <div className={css.columnGrandFinal}>
                            {playoffs.gf.map((m, idx) =>
                                renderMatch(
                                    m,
                                    "gf",
                                    idx,
                                    css.grandFinal_rect,
                                    css.next_rect,
                                    getBestOfForPlayoffs("gf", bracketKind),
                                    css.gfConnectorWrapper,
                                    true
                                )
                            )}
                        </div>
                        {!hasRoundOf16 && thirdPlaceColumn}
                    </div>

                    {hasRoundOf16 && thirdPlaceColumn}
                </div>
            </div>
            </FitBox>
        );
    };


    const qualifierMatchFormat = {
        slotSource: qualifierSlotSource,
        canOpen: canOpenQualifierMatch,
        bestOf: getBestOfForQualifier,
        isSingle: isSingleQualifierStage,
        open: openQualifierMatchModal,
        openArchived: openArchivedQualifierMatchModal,
    };

    const pemGroupMatchFormat = {
        slotSource: pemGroupSlotSource,
        canOpen: canOpenPemGroupMatch,
        bestOf: getBestOfForPemGroup,
        isSingle: isSinglePemGroupStage,
        open: openPemGroupMatchModal,
        openArchived: openArchivedPemGroupMatchModal,
    };

    const fivefoldMatchFormat = {
        slotSource: fivefoldSlotSource,
        canOpen: canOpenPemGroupMatch,
        bestOf: (stage) => getBestOfForPemGroup(stage, FM_GROUP),
        isSingle: (stage) => isSinglePemGroupStage(stage, FM_GROUP),
        open: openPemGroupMatchModal,
        openArchived: openArchivedPemGroupMatchModal,
    };

    const eclMatchFormat = {
        slotSource: eclSlotSource,
        canOpen: canOpenEclMatch,
        bestOf: getBestOfForEcl,
        isSingle: isSingleEclStage,
        open: openEclMatchModal,
        openArchived: openArchivedEclMatchModal,
    };

    const pemStage1MatchFormat = {
        slotSource: pemStage1SlotSource,
        canOpen: canOpenPemStage1Match,
        bestOf: getBestOfForPemStage1,
        isSingle: isSinglePemStage1Stage,
        open: openPemStage1MatchModal,
        openArchived: openArchivedPemStage1MatchModal,
    };

    const getQualifierSlotContenders = (bracket, stage, idx, slotKey, slotSource = qualifierSlotSource) => {
        const source = slotSource(stage, idx, slotKey);
        const sourceMatch = source ? bracket?.[source.stage]?.[source.idx] : null;
        if (!sourceMatch) return { source, sourceMatch: null, contenders: [] };

        const contenders = sourceMatch.played
            ? [source.want === "winner" ? getMatchWinnerTeam(sourceMatch) : getMatchLoserTeam(sourceMatch)].filter(Boolean)
            : [sourceMatch.slotA, sourceMatch.slotB].filter(Boolean);

        return { source, sourceMatch, contenders };
    };

    const renderQualifierPlaceholder = (bracket, stage, idx, slotKey, slotSource = qualifierSlotSource) => {
        const { source, sourceMatch, contenders } = getQualifierSlotContenders(bracket, stage, idx, slotKey, slotSource);

        if (!contenders.length) {
            return <div style={{ fontSize: "20px" }} className={css.placeholder_circle}>?</div>;
        }

        const prefix = source?.want === "loser" ? "Loser of" : "Winner of";
        const teamA = sourceMatch?.slotA ?? null;
        const teamB = sourceMatch?.slotB ?? null;
        const matchupText = `${teamA?.name ? `Team ${teamA.name}` : "TBD"} VS ${teamB?.name ? `Team ${teamB.name}` : "TBD"}`;

        const mini = (team, pos) => {
            const common = {
                position: "absolute",
                width: 14,
                height: 14,
                borderRadius: "50%",
                boxShadow: "0 0 3px rgba(0,0,0,0.4)",
                opacity: 0.75,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 800,
                lineHeight: 1,
                color: "#fff",
                textShadow: "0 0 3px rgba(0,0,0,0.8)",
                userSelect: "none",
                ...(pos === "tl" ? { top: 5, left: 5 } : { bottom: 5, right: 5 }),
            };

            if (!team) {
                return (
                    <div
                        style={{
                            ...common,
                            background: "rgba(0,0,0,0.25)",
                            border: "1px solid rgba(255,255,255,0.35)",
                            fontStyle: "italic",
                        }}
                    >
                        ?
                    </div>
                );
            }

            return <div style={{ ...common, background: team.color }} />;
        };

        return (
            <div
                className={css.placeholder_circle}
                style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}
                title={`${prefix} '${matchupText}' match-up`}
            >
                {mini(teamA, "tl")}
                {mini(teamB, "br")}
                <span
                    style={{
                        fontSize: 10,
                        fontWeight: 700,
                        opacity: 0.75,
                        pointerEvents: "none",
                        fontStyle: "italic",
                        userSelect: "none",
                    }}
                >
                    vs
                </span>
            </div>
        );
    };

    const renderQualifierMatch = (bracket, m, stage, idx, { archived = false, record = null, current = null, next = null, format = qualifierMatchFormat } = {}) => {
        if (m.bye) {
            const byeTeam = m.slotA ?? m.slotB;
            return (
                <div key={m.id} className={css.qualifier_match_wrapper}>
                    <div data-bracket-rect={`${stage}-${idx}`} className={`${css.match_rect} ${css.match_bye} ${css.no_hover}`}>
                        <div className={css.match_content}>
                            <div className={css.team_row}>
                                <div className={css.team_cell}>
                                    {byeTeam ? <div className={css.team_circle} style={{ background: byeTeam.color }} title={`Team ${byeTeam.name}`} /> : null}
                                </div>
                                <div className={css.team_name_placeholder}>{byeTeam?.name ? `Team ${byeTeam.name}` : "TBD"}</div>
                            </div>
                            <div className={css.match_bye_label}>Bye</div>
                        </div>
                    </div>
                </div>
            );
        }

        const isPlayed = !!m.played;

        const isUserWin =
            isPlayed &&
            !!m.pickTeamId &&
            !!m.winnerTeamId &&
            m.pickTeamId === m.winnerTeamId;

        const shouldSwap =
            !!m.pickTeamId &&
            m.slotA &&
            m.slotB &&
            m.pickTeamId === m.slotB.id;

        const leftTeam = shouldSwap ? m.slotB : m.slotA;
        const rightTeam = shouldSwap ? m.slotA : m.slotB;

        const isBo1 = format.bestOf(stage) === 1;
        const bo1History = isBo1 && isPlayed && m.pickTeamId ? m.setHistory?.[0] ?? null : null;
        const bo1Tiebreak = getBo1Tiebreak(bo1History);

        const displayScoreLeft = bo1History ? bo1History.wins : shouldSwap ? m.scoreRight : m.scoreLeft;
        const displayScoreRight = bo1History ? bo1History.losses : shouldSwap ? m.scoreLeft : m.scoreRight;
        const isBo1Tie = !!bo1History && bo1History.wins === bo1History.losses;
        const isCornerScore = (score) => isBo1 && String(score ?? "").length > 1;
        const isWideMatch = isCornerScore(displayScoreLeft) || isCornerScore(displayScoreRight);
        const scorePositions = [
            isCornerScore(displayScoreLeft) ? { right: 3 } : { left: "84%" },
            isCornerScore(displayScoreRight) ? { right: 3 } : { left: "82%" },
        ];

        const resultClass = isPlayed ? (isUserWin ? css.playoffs_match_win : css.playoffs_match_loss) : "";
        const boLabelResultClass = isPlayed
            ? isUserWin ? css.playoffs_match_win_label : css.playoffs_match_loss_label
            : "";
        const noLabelResultClass = isPlayed
            ? isUserWin ? css.playoffs_match_win_no_label : css.playoffs_match_loss_no_label
            : "";

        const isCurrent = !archived && current?.stage === stage && current?.index === idx;
        const isNext = !archived && next?.stage === stage && next?.index === idx;

        const winnerIsLeft = isPlayed && !!leftTeam && m.winnerTeamId === leftTeam.id;
        const winnerIsRight = isPlayed && !!rightTeam && m.winnerTeamId === rightTeam.id;
        const isLeftLoser = isPlayed && !!leftTeam && m.loserTeamId === leftTeam.id;
        const isRightLoser = isPlayed && !!rightTeam && m.loserTeamId === rightTeam.id;

        const hasPreview =
            !!m.slotA ||
            !!m.slotB ||
            getQualifierSlotContenders(bracket, stage, idx, "slotA", format.slotSource).contenders.length > 0 ||
            getQualifierSlotContenders(bracket, stage, idx, "slotB", format.slotSource).contenders.length > 0;

        const canClick = archived
            ? isPlayed
            : !isMatchRectLocked && (isPlayed || format.canOpen(bracket, stage, idx));
        const canHover = canClick || (!archived && !isMatchRectLocked && hasPreview);

        const labelHighlight = isCurrent
            ? { outline: "2px solid #ffd700", border: "none", boxShadow: "0 0 12px rgba(255, 215, 0, 0.9)" }
            : isNext
                ? { outline: "2px dashed #888", border: "none", boxShadow: "0 0 12px rgba(160, 160, 160, 0.43)" }
                : {};

        const handleClick = () => {
            if (!canClick) return;
            if (archived) {
                format.openArchived(record, bracket.group, stage, idx, m);
                return;
            }
            format.open(bracket.group, stage, m.id);
        };

        const renderTeamRow = (team, slotKey, isWinner, isLoser, score, scorePosition) => (
            <div className={css.team_row}>
                <div className={css.team_cell}>
                    {team ? (
                        <div
                            className={css.team_circle}
                            style={{ background: team.color }}
                            title={`Team ${team.name}`}
                        />
                    ) : (
                        renderQualifierPlaceholder(bracket, stage, idx, slotKey, format.slotSource)
                    )}
                </div>

                <div
                    style={{ color: !isPlayed ? "" : isWinner ? "#2e7d32" : "red" }}
                    className={`${css.team_name_placeholder} ${isCornerScore(score) ? `${css.bo1_team_name} ${css.wide_score_team_name}` : ""}`}
                >
                    {!team?.name ? "TBD" : isCornerScore(score) ? <FitText>{team.name}</FitText> : isWideMatch ? team.name : `Team ${team.name}`}
                </div>
                <span
                    style={{
                        color: isBo1Tie ? "#5a5a5a" : isWinner ? "#2e7d32" : "red",
                        fontWeight: 800,
                        fontStyle: "italic",
                        position: "absolute",
                        ...scorePosition,
                        zIndex: 1,
                        fontSize: isCornerScore(score) ? 60 : 72,
                        letterSpacing: isCornerScore(score) ? "-4px" : undefined,
                        opacity: isLoser && !isBo1Tie ? 0.4 : 1,
                    }}
                    className={isBo1Tie ? css.tieScoreShadow : isWinner ? css.winnerScoreShadow : css.loserScoreShadow}
                    data-score={score}
                >
                    {score}
                </span>
            </div>
        );

        return (
            <div key={m.id} className={css.qualifier_match_wrapper}>
                <div
                    data-match-key={matchDomKey(m)}
                    data-bracket-rect={`${stage}-${idx}`}
                    className={`${css.match_rect} ${resultClass} ${isCurrent ? css.match_current : ""} ${isNext ? css.match_next : ""} ${canHover ? "" : css.no_hover}`}
                    style={{
                        pointerEvents: canHover ? "auto" : "none",
                        cursor: canClick ? "pointer" : "default",
                        borderColor: isPlayed ? (isUserWin ? "#2e7d32" : "#7d2e2e") : "",
                    }}
                    onClick={handleClick}
                >
                    {isPlayed && (
                        <div className={css.playoffsSuccessPickemIndicator}>
                            <FaCircle size={28} color={isUserWin ? "#37b737" : "#be3939"} />
                            {isUserWin ? <FaCheck size={16} color="#ffffff" /> : <FaXmark size={16} color="#fff" />}
                        </div>
                    )}
                    <div className={`${css.bo_playoffs_label} ${boLabelResultClass}`} style={labelHighlight}>
                        BO{format.bestOf(stage)}
                    </div>
                    {!format.isSingle(stage) ? (
                        <div className={`${css.no_playoffs_label} ${noLabelResultClass}`} style={labelHighlight}>
                            #{(bracket?.[stage] || []).slice(0, idx + 1).filter((match) => !match.bye).length}
                        </div>
                    ) : null}
                    <div className={css.match_content}>
                        {renderTeamRow(leftTeam, shouldSwap ? "slotB" : "slotA", winnerIsLeft, isLeftLoser, displayScoreLeft, scorePositions[0])}

                        {bo1Tiebreak ? (
                            <div className={css.tiebreak_divider_row}>
                                <div
                                    style={{ backgroundColor: isUserWin ? "#2e7d32" : "red" }}
                                    className={`${css.divider} ${css.tiebreak_divider_segment}`}
                                />
                                <span className={css.tiebreak_label}>
                                    <span style={{ color: winnerIsLeft ? "#2e7d32" : "red" }}>{bo1Tiebreak.left}</span>
                                    {" "}{bo1Tiebreak.type}{" "}
                                    <span style={{ color: winnerIsRight ? "#2e7d32" : "red" }}>{bo1Tiebreak.right}</span>
                                </span>
                                <div
                                    style={{ backgroundColor: isUserWin ? "#2e7d32" : "red" }}
                                    className={`${css.divider} ${css.tiebreak_divider_segment}`}
                                />
                            </div>
                        ) : (
                            <div className={css.vs_row}>
                                <div
                                    style={{ backgroundColor: isPlayed ? (isUserWin ? "#2e7d32" : "red") : "rgb(90, 90, 90)" }}
                                    className={css.divider}
                                />
                                {!isPlayed || m.scoreLeft == null || m.scoreRight == null ? (
                                    <span className={css.vs_text}>
                                        VS
                                    </span>
                                ) : null}
                            </div>
                        )}

                        {renderTeamRow(rightTeam, shouldSwap ? "slotA" : "slotB", winnerIsRight, isRightLoser, displayScoreRight, scorePositions[1])}
                    </div>
                </div>
            </div>
        );
    };

    const renderQualifierBracket = (bracket, { archived = false, record = null } = {}) => {
        if (!bracket) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    This Group has not been drawn yet.
                </div>
            );
        }

        const current = archived ? null : findCurrentQualifierMatch(bracket);
        const next = archived ? null : findNextQualifierMatch(bracket, current);
        const owner = archived ? record?.owner ?? null : qualifier?.owner ?? null;
        const format = {
            ...qualifierMatchFormat,
            ...(owner ? { bestOf: (stage) => getBestOfForQualifier(stage, owner) } : {}),
            ...(isByeOpeningBracket(bracket) ? { slotSource: makeByeOpeningSlotSource(bracket) } : {}),
        };

        if (bracket.group === PLAY_IN_GROUP) {
            return (
                <PlayInBracketLayout
                    key={`${archived ? "hall" : "live"}-${bracket.group}`}
                    bracket={bracket}
                    renderMatch={(m, stage, idx) =>
                        renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format })
                    }
                />
            );
        }

        return (
            <QualifierBracketLayout
                key={`${archived ? "hall" : "live"}-${bracket.group}`}
                bracket={bracket}
                renderMatch={(m, stage, idx) =>
                    renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format })
                }
            />
        );
    };

    const renderFivefoldMainBracket = (bracket, { archived = false, record = null } = {}) => {
        if (!bracket) return null;
        const current = archived ? null : findCurrentPemGroupMatch(bracket);
        const next = archived ? null : findNextPemGroupMatch(bracket, current);
        return (
            <EclBracketLayout
                key={`${archived ? "hall" : "live"}-fm`}
                bracket={bracket}
                renderMatch={(m, stage, idx) =>
                    renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format: fivefoldMatchFormat })
                }
            />
        );
    };

    const renderPemGroupBracket = (bracket, { archived = false, record = null } = {}) => {
        if (bracket?.group === FM_GROUP) return renderFivefoldMainBracket(bracket, { archived, record });
        if (!bracket) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    This Group has not been drawn yet.
                </div>
            );
        }

        const current = archived ? null : findCurrentPemGroupMatch(bracket);
        const next = archived ? null : findNextPemGroupMatch(bracket, current);

        return (
            <PemGroupBracketLayout
                key={`${archived ? "hall" : "live"}-${bracket.group}`}
                bracket={bracket}
                renderMatch={(m, stage, idx) =>
                    renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format: pemGroupMatchFormat })
                }
            />
        );
    };

    const renderPemStage1Bracket = (bracket, { archived = false, record = null } = {}) => {
        if (!bracket) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    This Group has not been drawn yet.
                </div>
            );
        }

        const current = archived ? null : findCurrentPemStage1Match(bracket);
        const next = archived ? null : findNextPemStage1Match(bracket, current);

        return (
            <PemStage1BracketLayout
                key={`${archived ? "hall" : "live"}-${bracket.group}`}
                bracket={bracket}
                renderMatch={(m, stage, idx) =>
                    renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format: pemStage1MatchFormat })
                }
            />
        );
    };

    const renderEclBracket = (bracket, { archived = false, record = null } = {}) => {
        if (!bracket) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    This bracket has not been drawn yet.
                </div>
            );
        }

        const current = archived ? null : findCurrentEclMatch(bracket);
        const next = archived ? null : findNextEclMatch(bracket, current);

        return (
            <EclBracketLayout
                key={archived ? "hall" : "live"}
                bracket={bracket}
                renderMatch={(m, stage, idx) =>
                    renderQualifierMatch(bracket, m, stage, idx, { archived, record, current, next, format: eclMatchFormat })
                }
            />
        );
    };

    const skylinesPositionOf = (holder, stages, matchId) => {
        if (!holder || !matchId) return null;
        for (const stage of stages) {
            const index = (holder[stage] || []).findIndex((m) => m.id === matchId);
            if (index >= 0) return { stage, index };
        }
        return null;
    };

    const skylinesMatchFormatFor = (floor, currentId) => ({
        slotSource: skylinesSlotSource,
        canOpen: (bracket, stage, idx) => !!currentId && bracket?.[stage]?.[idx]?.id === currentId,
        bestOf: (stage) => getBestOfForSkylines(stage, floor),
        isSingle: (stage) => stage !== "o" && stage !== "sf",
        open: (_group, _stage, matchId) => openSkylinesMatchModal(matchId),
        openArchived: (record, _group, _stage, _idx, match) => openArchivedSkylinesMatchModal(record, match),
    });

    const renderSkylinesBuilding = (sk, { archived = false, record = null, roundView = skylinesRoundView } = {}) => {
        if (!sk) return null;

        const currentId = archived ? null : currentSkylinesMatchId;
        const nextId = archived ? null : nextSkylinesMatchId;

        const renderWith = (holder, stages, floor) => (m, stage, idx) =>
            renderQualifierMatch(holder, m, stage, idx, {
                archived,
                record,
                current: skylinesPositionOf(holder, stages, currentId),
                next: skylinesPositionOf(holder, stages, nextId),
                format: skylinesMatchFormatFor(floor, currentId),
            });

        return (
            <SkylinesBuilding
                key={archived ? `hall-${record?.id}` : "live"}
                skylines={sk}
                roundView={roundView}
                currentMatchId={currentId}
                renderMatch={(floorRound, m, stage, idx) => renderWith(floorRound, SKYLINES_FLOOR_STAGES, floorRound.floor)(m, stage, idx)}
                renderRoofMatch={(rooftop, m, stage, idx) => renderWith(rooftop, SKYLINES_ROOF_STAGES, null)(m, stage, idx)}
            />
        );
    };

    const renderSkylinesSwitch = () => {
        if (!skylines || isGplMainPhase) return null;

        return (
            <SkylinesSwitch
                only={!!skylines.only}
                value={skylines.only || viewPhase === "skylines" ? "skylines" : "official"}
                onChange={(next) => {
                    if (next === "skylines") {
                        setViewPhase("skylines");
                        return;
                    }
                    setViewPhase(officialPausedStage ? `results_${officialPausedStage}` : activePhase);
                }}
            />
        );
    };

    const skylinesRoundCaption = (roundView) => {
        const block = SKYLINES_BLOCKS.findIndex((rounds) => rounds.includes(roundView));
        const after = ["Stage I", "Stage II", "Stage III"][block] ?? "Stage III";
        const isLive = isSkylinesPhase && skylines?.block === block;
        const isDone = skylines?.finished || (skylines?.block ?? -1) > block || (skylines?.block === block && !isSkylinesPhase && activePhase !== "stage1");

        if (skylines?.only) return isLive && roundView === SKYLINES_ROOF ? <>The 4 teams of the Penthouse play for the title.</> : isLive ? <>The Ground Floor starts, the Penthouse plays last.</> : isDone ? <>Played without the Official.</> : <>Starts once the Round before is finished.</>;
        if (isLive && roundView === SKYLINES_ROOF) return <>Played right after <b>{after}</b> of the Official. The 4 teams of the Penthouse play for the title.</>;
        if (isLive) return <>Played right after <b>{after}</b> of the Official. The Ground Floor starts, the Penthouse plays last.</>;
        if (isDone && !isLive) return <>Played after <b>{after}</b> of the Official.</>;
        return <>Starts as soon as <b>{after}</b> of the Official is finished.</>;
    };

    const renderSkylinesPage = () => {
        const champion = tournamentResults?.kind === "skylines" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;
        const roundView = skylinesRoundView;

        const jumpToFloor = (floor) => {
            const target = document.querySelector(`[data-skyline-floor="${floor}"]`);
            const sticky = document.querySelector("[data-skylines-sticky]");
            if (!target) return;
            const stickyBottom = sticky ? sticky.getBoundingClientRect().bottom : 0;
            scrollPageTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - stickyBottom - 24));
        };

        return (
            <>
            {renderSkylinesSwitch()}
            <div className={css.skylines_page}>
                <StickyBelow
                    anchor='[data-sticky-anchor="skylines-switch"]'
                    style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                >
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {skylinesLabel} | {roundView === SKYLINES_ROOF ? "Rooftop Final" : `Round ${roundView + 1}`}
                    </div>
                    <div data-skylines-sticky className={css.skylines_header_caption}>{skylinesRoundCaption(roundView)}</div>
                    {showEndButtons ? renderEndRow(champion, { chain: true }) : null}

                    {showEndButtons ? null : (
                        <NeededSpot>
                            <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                            <span className={css.points}>
                                <CountUp
                                    start={0}
                                    duration={1.2}
                                    end={skylines?.neededPickemPoints ?? 0}
                                    key={skylines?.neededPickemPoints ?? 0}
                                />
                            <NeededPerkTag value={skylines?.neededPickemPoints ?? 0} />
                            </span>
                        </NeededSpot>
                    )}
                </StickyBelow>

                {renderPhaseNav(getSkylinesNavEntries(skylines), "34%", { value: roundView, onChange: setSkylinesRoundView, fixedRight: "calc(50% + var(--skyline-side, 45.25rem))" })}
                <SkylinesFloorNav onJump={jumpToFloor} />

                {renderSkylinesBuilding(skylines, { roundView })}
            </div>
            </>
        );
    };

    const renderEndRow = (team, { chain = false } = {}) => (
        <div className={css.end_row}>
            <button className={`${css.gamble_button} ${css.back_button}`} onClick={() => openPickemSummary(true)}>
                Back to the Pick&apos;em challenge summary
            </button>
            <button
                className={`${css.gamble_button} ${css.back_back_button}`}
                style={team ? { backgroundColor: hover ? team.hoverOn : team.color } : undefined}
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                onClick={() => setShowWinnersScreen(true)}
            >
                Back to the Winners&apos; screen
            </button>
            {(exhibitionHasNext ?? chain) ? (
                <button className={css.gamble_button} onClick={handlePemProceedToNextEvent} data-proceed-button>
                    Proceed
                </button>
            ) : (
                <>
                    <button className={css.gamble_button} onClick={handleBackToHome}>
                        To Home Page
                    </button>
                    <button className={css.gamble_button} onClick={handleBackToSpecialStart}>
                        Back to the start of Special Mode
                    </button>
                    <button className={css.gamble_button} onClick={handleBackToGambling}>
                        To Gambling Page
                    </button>
                </>
            )}
        </div>
    );

    const renderPemMainPage = () => {
        const showingPlayoffs = viewPhase === "playoffs" && isPemPlayoffs;
        const showingStage1 = (isPemBigSeries && (viewPhase === "pemStage1" || !pemMain)) || isNightfallSeries;
        const groupStageTitle = isNightfallSeries ? "Group Stage" : isPemBigSeries ? (showingStage1 ? "Stage I" : isFivefoldSeries ? "Main Bracket" : "Stage II") : "Group Stage";
        const showingFivefoldMain = isFivefoldSeries && !showingStage1;
        const stage1Groups = isNightfallSeries ? NIGHTFALL_GROUPS : undefined;
        const champion = tournamentResults?.kind === "pem" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;

        const neededPickemCounter = (
            <>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp
                        start={0}
                        duration={1.2}
                        end={neededPickemPoints}
                        key={neededPickemPoints}
                    />
                <NeededPerkTag value={neededPickemPoints} />
                </span>
            </>
        );

        const endButtons = showEndButtons ? renderEndRow(champion) : null;

        const headerContent = (
            <>
                <div className={css.stage_title} style={{ marginBottom: 0, marginTop: showingFivefoldMain ? 0 : "-28px" }}>
                    {pemLabel} | {groupStageTitle}
                </div>
                {endButtons}

                {!endButtons && (
                    <NeededSpot>
                        {neededPickemCounter}
                    </NeededSpot>
                )}
            </>
        );

        if (showingPlayoffs) {
            return (
                <div className={css.cst_page} style={{ paddingTop: 118 }}>
                    {renderPemNav()}

                    {endButtons ? null : (
                        <NeededSpot>
                            {neededPickemCounter}
                        </NeededSpot>
                    )}

                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {pemLabel} | Playoffs
                    </div>
                    {endButtons}

                    {isNightfallSeries ? (
                        <div className={css.playoffs_area} style={{ width: "100%", marginTop: "-16px", height: "788px" }}>{renderPlayoffsBracket()}</div>
                    ) : (
                        <div className={css.playoffs_area} style={{ width: "100%", marginTop: "180px" }}>{renderPlayoffsBracket()}</div>
                    )}
                </div>
            );
        }

        if (showingFivefoldMain) {
            return (
                <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 84 }}>
                    {renderPemNav("98px")}

                    <div className={css.ecl_header} style={{ minHeight: 114, justifyContent: "center", padding: "8px 0 18px" }}>
                        {headerContent}
                    </div>

                    <div style={{ marginTop: 12, maxWidth: "100%" }}>{renderFivefoldMainBracket(pemMain?.[FM_GROUP])}</div>
                </div>
            );
        }

        return (
            <>
                <QualifierGroupNav fixed value={pemGroupView === FM_GROUP ? "A" : pemGroupView} onChange={setPemGroupView} groups={stage1Groups} />
                <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464 }}>
                    {renderPemNav()}

                    <StickyBelow
                        anchor='[data-sticky-anchor="qualifier-groups"]'
                        style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                    >
                        {headerContent}
                    </StickyBelow>

                    {showingStage1 ? (
                        <div className={css.pem_stage1_area}>
                            {renderPemStage1Bracket(pemStage1?.[pemGroupView === FM_GROUP ? "A" : pemGroupView])}
                        </div>
                    ) : (
                        renderPemGroupBracket(pemMain?.[pemGroupView])
                    )}
                </div>
            </>
        );
    };

    const renderEclPage = () => {
        const champion = tournamentResults?.kind === "ecl" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;

        return (
            <div className={css.cst_page} style={{ paddingTop: 56 }}>
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {eclLabel}
                    </div>
                    {showEndButtons ? renderEndRow(champion, { chain: true }) : null}

                    {showEndButtons ? null : (
                        <NeededSpot>
                            <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                            <span className={css.points}>
                                <CountUp
                                    start={0}
                                    duration={1.2}
                                    end={neededPickemPoints}
                                    key={neededPickemPoints}
                                />
                            <NeededPerkTag value={neededPickemPoints} />
                            </span>
                        </NeededSpot>
                    )}
                </div>

                <div style={{ marginTop: 24, maxWidth: "100%" }}>{renderEclBracket(ecl)}</div>
            </div>
        );
    };

    const pgxCandidateFormat = (cm, section, { archived, record }) => ({
        slotSource: section === "playIn" ? pgxPlayInSlotSource : section === "groups" ? pemStage1SlotSource : () => null,
        canOpen: (bracket, stage, idx) => !archived && canOpenPgxCandidateMatch(cm, section, bracket, stage, idx),
        bestOf: getBestOfForPgxCandidate,
        isSingle: (stage) => !["pr1", "pr2", "uo", "dq"].includes(stage),
        open: (_group, _stage, matchId) => openPgxMatchModal("pgxCm", matchId),
        openArchived: (_record, _group, _stage, _idx, match) => openArchivedPgxMatchModal("pgxCm", record, match, section),
    });

    const renderPgxCandidateSection = (cm, view, { archived = false, record = null } = {}) => {
        if (!cm) return null;
        const section = view === "P" ? "playIn" : view === "DQ" ? "deciders" : "groups";
        const holder = section === "playIn" ? cm.playIn : section === "deciders" ? cm.deciders : cm.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    {section === "deciders" ? "The Deciders start after the Group Stage." : "The Groups are drawn after the Play-ins."}
                </div>
            );
        }

        const current = archived
            ? null
            : section === "groups"
                ? findCurrentPgxCandidateMatch(cm, view)
                : cm.phase === section
                    ? findCurrentPgxCandidateMatch(cm)
                    : null;
        const next = archived ? null : findNextPgxCandidateMatch(cm, holder, section, current);
        const format = pgxCandidateFormat(cm, section, { archived, record });
        const renderMatch = (match, stage, idx) =>
            renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playIn") return <PgxPlayInLayout key={archived ? "hall-pi" : "pi"} playIn={holder} renderMatch={renderMatch} />;
        if (section === "deciders") {
            return (
                <PgxMatchesLayout
                    title={archived ? null : "Deciders"}
                    stage={PGX_DECIDER_STAGE}
                    matches={holder.dq}
                    renderMatch={renderMatch}
                    caption={() => <>Winner qualifies to <b>PGX International Masters</b></>}
                />
            );
        }
        return <PemStage1BracketLayout key={`${archived ? "hall" : "live"}-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const pgxInternationalFormat = (im, section, { archived, record }) => ({
        slotSource: section === "bracket" ? eclSlotSource : () => null,
        canOpen: (bracket, stage, idx) => !archived && im?.phase === section && (section === "bracket" ? canOpenEclMatch(bracket, stage, idx) : !bracket?.[stage]?.[idx]?.played),
        bestOf: (stage) => (stage === PGX_ENTRY_STAGE ? 3 : getBestOfForEcl(stage)),
        isSingle: (stage) => stage !== PGX_ENTRY_STAGE && isSingleEclStage(stage),
        open: (_group, _stage, matchId) => openPgxMatchModal("pgxIm", matchId),
        openArchived: (_record, _group, _stage, _idx, match) => openArchivedPgxMatchModal("pgxIm", record, match, section),
    });

    const renderPgxInternationalSection = (im, view, { archived = false, record = null } = {}) => {
        if (!im) return null;
        const section = view === "M" ? "bracket" : "entry";

        if (section === "entry") {
            const current = archived || im.phase !== "entry" ? null : findCurrentBracketMatch([PGX_ENTRY_STAGE], im.entry);
            const format = pgxInternationalFormat(im, "entry", { archived, record });
            return (
                <PgxMatchesLayout
                    title={archived ? null : "Entry Round"}
                    stage={PGX_ENTRY_STAGE}
                    matches={im.entry?.er}
                    renderMatch={(match, stage, idx) => renderQualifierMatch(im.entry, match, stage, idx, { archived, record, current, next: null, format })}
                    caption={() => <>Winner goes to the <b>Main Bracket</b></>}
                />
            );
        }

        if (!im.bracket) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Main Bracket is drawn after the Entry Round.
                </div>
            );
        }

        const current = archived || im.phase !== "bracket" ? null : findCurrentEclMatch(im.bracket);
        const next = archived ? null : findNextEclMatch(im.bracket, current);
        const format = pgxInternationalFormat(im, "bracket", { archived, record });
        return (
            <EclBracketLayout
                key={archived ? "hall-pgxi" : "pgxi"}
                bracket={im.bracket}
                renderMatch={(match, stage, idx) => renderQualifierMatch(im.bracket, match, stage, idx, { archived, record, current, next, format })}
            />
        );
    };

    const renderPgxPage = (kind) => {
        const isCm = kind === "pgxCm";
        const phases = isCm
            ? [
                { id: "P", label: "Play-ins" },
                ...(pgxCm?.groups ? [{ id: "G", label: "Group Stage" }] : []),
                ...(pgxCm?.deciders ? [{ id: "DQ", label: "Deciders" }] : []),
            ]
            : [
                { id: "E", label: "Entry Round" },
                ...(pgxIm?.bracket ? [{ id: "M", label: "Main Bracket" }] : []),
            ];
        const isGroupView = isCm && !!pgxCm?.groups && PGX_CM_GROUPS.includes(pgxView);
        const phaseValue = isGroupView
            ? "G"
            : phases.some((phase) => phase.id === pgxView) ? pgxView : phases[phases.length - 1].id;
        const view = isGroupView ? pgxView : phaseValue === "G" ? "A" : phaseValue;
        const sectionTitle = isCm
            ? ({ P: "Play-ins", DQ: "Deciders" }[view] ?? "Group Stage")
            : ({ E: "Entry Round", M: "Main Bracket" }[view]);
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setPgxView(id);
                return;
            }
            setPgxView(PGX_CM_GROUPS.find((group) => findCurrentPgxCandidateMatch(pgxCm, group)) ?? "A");
        };

        const finished = tournamentResults?.kind === kind;
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = isCm ? tournamentResults?.qualifiers?.[0] : tournamentResults?.winner;

        const title = isCm
            ? renderQualifierTitle({ badgeHeight: 34, label: <>{pgxCmLabel} | {sectionTitle}</> })
            : <>{pgxImLabel} | {sectionTitle}</>;

        const endRow = showEndButtons ? renderEndRow(highlightTeam, { chain: true }) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = isCm ? renderPgxCandidateSection(pgxCm, view) : renderPgxInternationalSection(pgxIm, view);
        const phaseNav = phases.length > 1 ? renderPhaseNav(phases, isGroupView ? "10%" : "72px", { value: phaseValue, onChange: handlePhaseChange }) : null;

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav fixed value={view} onChange={setPgxView} groups={PGX_CM_GROUPS} />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464 }}>
                        {phaseNav}
                        <StickyBelow
                            anchor='[data-sticky-anchor="qualifier-groups"]'
                            style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                        >
                            <div className={css.stage_title} style={{ marginBottom: 0, marginTop: "-28px" }}>
                                {title}
                            </div>
                            {endRow}
                            {side}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: isCm ? 112 : 56 }}>
                {phaseNav}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                    {side}
                </div>
                <div style={{ marginTop: 24 }}>{content}</div>
            </div>
        );
    };

    const renderEssQualified = (team, pending) => (team ? (
        <span className={css.pgx_qualified_badge}>
            <span className={css.ess_qualified_team} style={{ background: team.color }} />
            Team {team.name}
        </span>
    ) : (
        <span className={css.ess_qualified_pending}>{pending}</span>
    ));

    const essLadderFormat = (lq, ladder, { archived, record }) => ({
        slotSource: essLadderSlotSource(ladder),
        canOpen: (_bracket, stage) => !archived && canOpenEssLqMatch(lq, ladder.group, stage),
        bestOf: getBestOfForEssLadder,
        isSingle: () => true,
        open: (_group, _stage, matchId) => openEssMatchModal("essLq", matchId),
        openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("essLq", record, match, "ladders"),
    });

    const renderEssLadders = (lq, { archived = false, record = null } = {}) => {
        if (!lq) return null;
        const current = archived ? null : findCurrentEssLqMatch(lq);
        const next = archived ? null : findNextEssLqMatch(lq);
        return (
            <EssLaddersLayout
                key={archived ? "hall-essl" : "essl"}
                lq={lq}
                renderQualified={(ladder) => renderEssQualified(getEssLadderWinner(ladder), "Challenger spot")}
                renderMatch={(ladder, match, stage, idx) =>
                    renderQualifierMatch(ladder, match, stage, idx, {
                        archived,
                        record,
                        current: current?.group === ladder.group ? current : null,
                        next: next?.group === ladder.group ? next : null,
                        format: essLadderFormat(lq, ladder, { archived, record }),
                    })
                }
            />
        );
    };

    const essChallengerFormat = (ch, section, { archived, record }) => ({
        slotSource: essChSlotSource(section),
        canOpen: (holder, stage, idx) => !archived && canOpenEssChallengerMatch(ch, section, holder, stage, idx),
        bestOf: getBestOfForEssChallenger,
        isSingle: (stage) => !["uo", "qf", "sf"].includes(stage),
        open: (_group, _stage, matchId) => openEssMatchModal("essCh", matchId),
        openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("essCh", record, match, section),
    });

    const renderEssChallengerSection = (ch, view, { archived = false, record = null } = {}) => {
        if (!ch) return null;
        const section = view === "PO" ? "playoffs" : "groups";
        const holder = section === "playoffs" ? ch.playoffs : ch.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Playoffs start after the Group Stage.
                </div>
            );
        }

        const current = archived || ch.phase !== section ? null : findCurrentEssChallengerMatch(ch, section === "groups" ? view : null);
        const next = archived ? null : findNextEssChallengerMatch(holder, section, current);
        const format = essChallengerFormat(ch, section, { archived, record });
        const renderMatch = (match, stage, idx) =>
            renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playoffs") {
            return (
                <EssChallengerPlayoffsLayout
                    key={archived ? "hall-esscp" : "esscp"}
                    bracket={holder}
                    renderMatch={renderMatch}
                    renderQualified={(match) => renderEssQualified(getMatchWinnerTeam(match), "Finals spot")}
                />
            );
        }
        return <PemStage1BracketLayout key={`${archived ? "hall" : "live"}-essc-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const essFinalFormat = ({ archived, record }) => ({
        slotSource: essFinalSlotSource,
        canOpen: (bracket, stage, idx) => !archived && canOpenEssFinalMatch(bracket, stage, idx),
        bestOf: getBestOfForEssFinal,
        isSingle: isSingleEssFinalStage,
        open: (_group, _stage, matchId) => openEssMatchModal("essFin", matchId),
        openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("essFin", record, match, "finals"),
    });

    const renderEssFinalsBracket = (bracket, { archived = false, record = null } = {}) => {
        if (!bracket) return null;
        const current = archived ? null : findCurrentEssFinalMatch(bracket);
        const next = archived ? null : findNextEssFinalMatch(bracket, current);
        const format = essFinalFormat({ archived, record });
        return (
            <EssFinalsBracketLayout
                key={archived ? "hall-essf" : "essf"}
                bracket={bracket}
                renderMatch={(match, stage, idx) => renderQualifierMatch(bracket, match, stage, idx, { archived, record, current, next, format })}
            />
        );
    };

    const renderEssPage = (kind) => {
        const isLq = kind === "essLq";
        const isCh = kind === "essCh";
        const view = isCh
            ? ESS_CH_GROUPS.includes(essView) || (essView === "PO" && essCh?.playoffs) ? essView : essCh?.playoffs ? "PO" : "A"
            : null;
        const isGroupView = isCh && ESS_CH_GROUPS.includes(view);
        const phases = isCh
            ? [{ id: "G", label: "Group Stage" }, ...(essCh?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])]
            : [];
        const sectionTitle = isLq ? "Ladders" : isGroupView ? "Group Stage" : "Playoffs";
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setEssView(id);
                return;
            }
            setEssView(ESS_CH_GROUPS.find((group) => findCurrentEssChallengerMatch(essCh, group)) ?? "A");
        };

        const finished = tournamentResults?.kind === (isLq ? "essLq" : isCh ? "essCh" : "ess");
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = isLq || isCh ? tournamentResults?.qualifiers?.[0] : tournamentResults?.winner;

        const title = isLq
            ? renderQualifierTitle({ badgeHeight: 34, label: <>{essLqLabel} | {sectionTitle}</> })
            : isCh
                ? <>{essChLabel} | {sectionTitle}</>
                : essLabel;

        const isEndOfSeries = !isLq && !isCh;
        const endRow = showEndButtons ? renderEndRow(highlightTeam, { chain: !isEndOfSeries }) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = isLq ? renderEssLadders(essLq) : isCh ? renderEssChallengerSection(essCh, view) : renderEssFinalsBracket(essFin);
        const phaseNav = phases.length > 1 ? renderPhaseNav(phases, "10%", { value: isGroupView ? "G" : "PO", onChange: handlePhaseChange }) : null;

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav fixed value={view} onChange={setEssView} groups={ESS_CH_GROUPS} />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 112 }}>
                        {phaseNav}
                        <StickyBelow
                            anchor='[data-sticky-anchor="qualifier-groups"]'
                            style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                        >
                            <div className={css.stage_title} style={{ marginBottom: 0 }}>
                                {title}
                            </div>
                            {endRow}
                            {side}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: isCh ? 112 : 56 }}>
                {phaseNav}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                    {side}
                </div>
                <div style={{ marginTop: 24 }}>{content}</div>
            </div>
        );
    };

    const renderSwcStormChase = (sc, view, { archived = false, record = null } = {}) => {
        const bracket = sc?.brackets?.[view];
        if (!bracket) return null;
        const current = archived ? null : findCurrentSwcScMatch(sc, view);
        const next = archived ? null : findNextSwcScMatch(bracket, current);
        const format = {
            slotSource: swcScSlotSource,
            canOpen: (holder, stage, idx) => !archived && canOpenSwcScMatch(holder, stage, idx),
            bestOf: getBestOfForSwcStormChase,
            isSingle: (stage) => isSingleSwcStage("swcSc", stage),
            open: (_group, _stage, matchId) => openEssMatchModal("swcSc", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("swcSc", record, match, "brackets"),
        };
        return (
            <SwcStormChaseLayout
                key={`${archived ? "hall" : "live"}-swcs-${view}`}
                bracket={bracket}
                renderMatch={(match, stage, idx) => renderQualifierMatch(bracket, match, stage, idx, { archived, record, current, next, format })}
                renderQualified={(match) => renderEssQualified(getMatchWinnerTeam(match), "Main event spot")}
            />
        );
    };

    const renderSwcMainSection = (main, view, { archived = false, record = null } = {}) => {
        if (!main) return null;
        const section = view === "PO" ? "playoffs" : "groups";
        const holder = section === "playoffs" ? main.playoffs : main.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Playoffs start after the Group Stage.
                </div>
            );
        }

        const current = archived || main.phase !== section ? null : findCurrentSwcMainMatch(main, section === "groups" ? view : null);
        const next = archived ? null : findNextSwcMainMatch(holder, section, current);
        const format = {
            slotSource: swcMainSlotSource(section),
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenSwcMainMatch(main, section, bracketHolder, stage, idx),
            bestOf: getBestOfForSwcMain,
            isSingle: (stage) => isSingleSwcStage("swcMain", stage),
            open: (_group, _stage, matchId) => openEssMatchModal("swcMain", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("swcMain", record, match, section),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playoffs") {
            return <SwcPlayoffsLayout key={archived ? "hall-swcp" : "swcp"} bracket={holder} renderMatch={renderMatch} />;
        }
        return <PemStage1BracketLayout key={`${archived ? "hall" : "live"}-swcg-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderSwcPage = (kind) => {
        const isSc = kind === "swcSc";
        const view = isSc
            ? SWC_SC_BRACKETS.includes(swcView) ? swcView : "A"
            : SWC_GROUPS.includes(swcView) || (swcView === "PO" && swcMain?.playoffs) ? swcView : swcMain?.playoffs ? "PO" : "A";
        const isGroupView = isSc || SWC_GROUPS.includes(view);
        const phases = isSc ? [] : [{ id: "G", label: "Group Stage" }, ...(swcMain?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])];
        const sectionTitle = isSc ? `Bracket ${view}` : isGroupView ? "Group Stage" : "Playoffs";
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setSwcView(id);
                return;
            }
            setSwcView(SWC_GROUPS.find((group) => findCurrentSwcMainMatch(swcMain, group)) ?? "A");
        };

        const finished = tournamentResults?.kind === (isSc ? "swcSc" : "swc");
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = isSc ? tournamentResults?.qualifiers?.[0] : tournamentResults?.winner;

        const title = isSc
            ? renderQualifierTitle({ badgeHeight: 34, label: <>{swcScLabel} | {sectionTitle}</> })
            : <>{swcLabel} | {sectionTitle}</>;

        const endRow = showEndButtons ? renderEndRow(highlightTeam, { chain: isSc }) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = isSc ? renderSwcStormChase(swcSc, view) : renderSwcMainSection(swcMain, view);
        const phaseNav = phases.length > 1 ? renderPhaseNav(phases, "10%", { value: isGroupView ? "G" : "PO", onChange: handlePhaseChange }) : null;

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav
                        fixed
                        value={view}
                        onChange={setSwcView}
                        groups={isSc ? SWC_SC_BRACKETS : SWC_GROUPS}
                        {...(isSc ? { labelOf: (group) => `Bracket ${group}` } : {})}
                    />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 112 }}>
                        {phaseNav}
                        <StickyBelow
                            anchor='[data-sticky-anchor="qualifier-groups"]'
                            style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                        >
                            <div className={css.stage_title} style={{ marginBottom: 0 }}>
                                {title}
                            </div>
                            {endRow}
                            {side}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: 118 }}>
                {phaseNav}
                {showEndButtons ? null : (
                    <NeededSpot>
                        <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                        <span className={css.points}>
                            <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                            <NeededPerkTag value={neededPickemPoints} />
                        </span>
                    </NeededSpot>
                )}
                <div className={css.stage_title} style={{ marginBottom: 0 }}>
                    {title}
                </div>
                {endRow}
                <div style={{ width: "100%" }}>{content}</div>
            </div>
        );
    };

    const renderEwcOqSection = (oq, view, { archived = false, record = null } = {}) => {
        if (!oq) return null;
        const section = view === "PI" ? "playin" : view === "KO" ? "knockout" : "groups";
        const holder = section === "playin" ? oq.playIn : section === "knockout" ? oq.knockout : oq.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Knockout Stage starts after the Group Stage.
                </div>
            );
        }

        const current = archived || oq.phase !== section ? null : findCurrentEwcOqMatch(oq, section === "groups" ? view : null);
        const next = archived ? null : findNextEwcOqMatch(holder, section, current);
        const format = {
            slotSource: ewcOqSlotSource(section),
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenEwcOqMatch(oq, section, bracketHolder, stage, idx),
            bestOf: getBestOfForEwcOq,
            isSingle: (stage) => isSingleEwcStage("ewcOq", stage),
            open: (_group, _stage, matchId) => openEssMatchModal("ewcOq", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("ewcOq", record, match, section),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playin") return <PlayInBracketLayout key={archived ? "hall-ewcqp" : "ewcqp"} bracket={holder} renderMatch={renderMatch} />;
        if (section === "knockout") {
            return (
                <EwcOqKnockoutLayout
                    key={archived ? "hall-ewcqk" : "ewcqk"}
                    bracket={holder}
                    renderMatch={renderMatch}
                    renderQualified={(match) => renderEssQualified(getMatchWinnerTeam(match), "Main event spot")}
                />
            );
        }
        return <PemStage1BracketLayout key={`${archived ? "hall" : "live"}-ewcqg-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderEwcMainSection = (main, view, { archived = false, record = null } = {}) => {
        if (!main) return null;
        const section = view === "PO" ? "playoffs" : "groups";
        const holder = section === "playoffs" ? main.playoffs : main.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Playoffs start after the Group Stage.
                </div>
            );
        }

        const current = archived || main.phase !== section ? null : findCurrentEwcMainMatch(main, section === "groups" ? view : null);
        const next = archived ? null : findNextEwcMainMatch(holder, section, current);
        const format = {
            slotSource: ewcMainSlotSource(section),
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenEwcMainMatch(main, section, bracketHolder, stage, idx),
            bestOf: getBestOfForEwcMain,
            isSingle: (stage) => isSingleEwcStage("ewcMain", stage),
            open: (_group, _stage, matchId) => openEssMatchModal("ewcMain", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("ewcMain", record, match, section),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playoffs") return <EwcPlayoffsLayout key={archived ? "hall-ewcp" : "ewcp"} bracket={holder} renderMatch={renderMatch} />;
        return <EwcGroupLayout key={`${archived ? "hall" : "live"}-ewcg-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderPremierGroupsSection = (pg, view, { archived = false, record = null } = {}) => {
        if (!pg) return null;
        const section = view === "Q" ? "qualification" : "groups";
        const holder = section === "qualification" ? pg.qualification : pg.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Qualification Matches start after the Groups.
                </div>
            );
        }

        const current = archived || (section === "qualification" ? pg.phase !== "qualification" : pg.phase !== "groups") ? null : findCurrentPremierGroupsMatch(pg, section === "groups" ? view : null);
        const next = archived ? null : findNextPremierGroupsMatch(holder, section, current);
        const format = {
            slotSource: premierGroupsSlotSource(section),
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenPremierGroupsMatch(pg, section, bracketHolder, stage, idx),
            bestOf: getBestOfForPremierGroups,
            isSingle: isSinglePremierGroupsStage,
            open: (_group, _stage, matchId) => openEssMatchModal("pmsGroups", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("pmsGroups", record, match, section),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "qualification") {
            return (
                <PlayInBracketLayout
                    key={archived ? "hall-pmsgq" : "pmsgq"}
                    bracket={holder}
                    renderMatch={renderMatch}
                    stage="qm"
                    title="Qualification Matches"
                    destText={(match) => (
                        <>
                            Runners-up of <b>Groups {match.pair?.[0]} and {match.pair?.[1]}</b>
                        </>
                    )}
                />
            );
        }
        return <PremierGroupBracketLayout key={`${archived ? "hall" : "live"}-pmsg-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderPremierGroupsPage = () => {
        const fallbackView = premierEvent?.phase === "qualification" || premierEvent?.phase === "done" ? "Q" : "A";
        const view = PREMIER_GROUP_KEYS.includes(premierView) || (premierView === "Q" && premierEvent?.qualification) ? premierView : fallbackView;
        const isGroupView = PREMIER_GROUP_KEYS.includes(view);
        const phases = [{ id: "G", label: "Groups" }, ...(premierEvent?.qualification ? [{ id: "Q", label: "Qualification" }] : [])];
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setPremierView(id);
                return;
            }
            setPremierView(PREMIER_GROUP_KEYS.find((group) => findCurrentPremierGroupsMatch(premierEvent, group)) ?? "A");
        };
        const finished = tournamentResults?.kind === "pmsGroups";
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = tournamentResults?.qualifiers?.[0];
        const title = renderQualifierTitle({ badgeHeight: 34, label: <>{premierLabel} | {isGroupView ? "Groups" : "Qualification Matches"}</> });

        const endRow = showEndButtons ? renderEndRow(highlightTeam) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                    <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = renderPremierGroupsSection(premierEvent, view);
        const phaseNav = renderPhaseNav(phases, "10%", { value: isGroupView ? "G" : view, onChange: handlePhaseChange });

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav fixed value={view} onChange={setPremierView} groups={PREMIER_GROUP_KEYS} />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 112 }}>
                        {phaseNav}
                        {side}
                        <StickyBelow anchor='[data-sticky-anchor="qualifier-groups"]' style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}>
                            <div className={css.stage_title} style={{ marginBottom: 0 }}>
                                {title}
                            </div>
                            {endRow}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: 112 }}>
                {phaseNav}
                {side}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                </div>
                <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>{content}</div>
            </div>
        );
    };

    const renderPremierShowdownSection = (ps, { archived = false, record = null } = {}) => {
        if (!ps?.bracket) return null;
        const holder = ps.bracket;
        const current = archived ? null : findCurrentPremierShowdownMatch(ps);
        const next = archived ? null : findNextPremierShowdownMatch(holder, current);
        const format = {
            slotSource: premierShowdownSlotSource,
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenPremierShowdownMatch(ps, bracketHolder, stage, idx),
            bestOf: getBestOfForPremierShowdown,
            isSingle: () => false,
            open: (_group, _stage, matchId) => openEssMatchModal("pmsShowdown", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("pmsShowdown", record, match, "bracket"),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });
        return (
            <PremierShowdownLayout
                key={archived ? "hall-pmss" : "pmss"}
                bracket={holder}
                renderMatch={renderMatch}
                renderQualified={(match) => renderEssQualified(getMatchWinnerTeam(match), "Season Final spot")}
            />
        );
    };

    const renderPremierFinalsSection = (ev, view, { archived = false, record = null } = {}) => {
        if (!ev) return null;
        const kind = ev.kind ?? record?.event ?? "pmsFinal";
        const section = view === "PO" ? "playoffs" : "groups";
        const holder = section === "playoffs" ? ev.playoffs : ev.groups?.[view];

        if (!holder) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The Playoffs start after the Group Stage.
                </div>
            );
        }

        const current = archived || ev.phase !== section ? null : findCurrentPremierFinalsMatch(ev, section === "groups" ? view : null);
        const next = archived ? null : findNextPremierFinalsMatch(holder, section, current);
        const format = {
            slotSource: premierFinalsSlotSource(section),
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenPremierFinalsMatch(ev, section, bracketHolder, stage, idx),
            bestOf: (stage) => getBestOfForPremierFinals(kind, stage),
            isSingle: (stage) => stage !== "uo" && stage !== "qf" && stage !== "sf",
            open: (_group, _stage, matchId) => openEssMatchModal(kind, matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal(kind, record, match, section),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });

        if (section === "playoffs") {
            return <PremierFinalsPlayoffsLayout key={`${archived ? "hall" : "live"}-${kind}-po`} bracket={holder} renderMatch={renderMatch} />;
        }
        return <PremierFinalsGroupLayout key={`${archived ? "hall" : "live"}-${kind}-${view}`} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderPremierFinalsPage = () => {
        const ev = premierEvent;
        const view = PREMIER_FINAL_GROUP_KEYS.includes(premierView) || (premierView === "PO" && ev?.playoffs) ? premierView : ev?.playoffs ? "PO" : "A";
        const isGroupView = PREMIER_FINAL_GROUP_KEYS.includes(view);
        const phases = [{ id: "G", label: "Group Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])];
        const sectionTitle = isGroupView ? "Group Stage" : "Playoffs";
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setPremierView(id);
                return;
            }
            setPremierView(PREMIER_FINAL_GROUP_KEYS.find((group) => findCurrentPremierFinalsMatch(ev, group)) ?? "A");
        };
        const finished = tournamentResults?.kind === ev?.kind;
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = tournamentResults?.winner;
        const title = <>{premierLabel} | {sectionTitle}</>;

        const endRow = showEndButtons ? renderEndRow(highlightTeam) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                    <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = renderPremierFinalsSection(ev, view);
        const phaseNav = phases.length > 1 ? renderPhaseNav(phases, "10%", { value: isGroupView ? "G" : "PO", onChange: handlePhaseChange }) : null;

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav fixed value={view} onChange={setPremierView} groups={PREMIER_FINAL_GROUP_KEYS} />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 112 }}>
                        {phaseNav}
                        {side}
                        <StickyBelow anchor='[data-sticky-anchor="qualifier-groups"]' style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}>
                            <div className={css.stage_title} style={{ marginBottom: 0 }}>
                                {title}
                            </div>
                            {endRow}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: 112 }}>
                {phaseNav}
                {side}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                </div>
                <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>{content}</div>
            </div>
        );
    };

    const renderClashSection = (ev, { archived = false, record = null } = {}) => {
        if (!ev?.bracket) return null;
        const holder = ev.bracket;
        const current = archived ? null : findCurrentClashMatch(ev);
        const next = archived ? null : findNextClashMatch(holder, current);
        const format = {
            slotSource: CLASH_CONNECTOR_SOURCE,
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenClashMatch(ev, bracketHolder, stage, idx),
            bestOf: getBestOfForClash,
            isSingle: isSingleClashStage,
            open: (_group, _stage, matchId) => openEssMatchModal("sdClash", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("sdClash", record, match, "bracket"),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });
        return <ClashBracketLayout key={archived ? "hall-sdc" : "sdc"} bracket={holder} renderMatch={renderMatch} />;
    };

    const renderNorthlightLivesBoard = (ev) => (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, maxWidth: 940, margin: "0 auto 30px", transition: "none" }}>
            {(ev?.teams || []).map((team) => {
                const lives = ev.lives?.[String(team.id)] ?? 0;
                return (
                    <div key={team.id} title={`Team ${team.name}: ${lives} ${lives === 1 ? "life" : "lives"} left`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 12px 6px 6px", borderRadius: 999, background: "#fff", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)", opacity: lives > 0 ? 1 : 0.42, transition: "none" }}>
                        <div className={css.team_circle} style={{ background: team.color, width: 26, height: 26, flex: "0 0 auto" }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#2e2f42", textDecoration: lives > 0 ? "none" : "line-through" }}>{team.name}</span>
                        <span style={{ display: "flex", gap: 3 }}>
                            {Array.from({ length: NORTHLIGHT_LIVES }, (_, i) => (
                                <span key={i} style={{ width: 8, height: 11, clipPath: "polygon(50% 0, 100% 28%, 100% 72%, 50% 100%, 0 72%, 0 28%)", background: i < lives ? "linear-gradient(160deg, #7dffcf, #21c7b5 55%, #138a83)" : "#d6d8e2", transition: "none" }} />
                            ))}
                        </span>
                    </div>
                );
            })}
        </div>
    );

    const renderNorthlightSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.rounds) return null;
        const current = archived ? null : findCurrentNorthlightMatch(ev);
        const next = archived ? null : findNextNorthlightMatch(ev, current);
        if (view === "PO") {
            if (!ev.playoffs) return null;
            const holder = { ...ev.playoffs, group: "P" };
            const spotOf = (match) => {
                if (!match) return null;
                const stage = NORTHLIGHT_PLAYOFF_STAGES.find((key) => (ev.playoffs[key] || []).includes(match));
                return stage ? { stage, index: ev.playoffs[stage].indexOf(match) } : null;
            };
            const format = {
                slotSource: northlightSlotSource,
                canOpen: (_holder, stage, idx) => !archived && canOpenNorthlightMatch(ev, ev.playoffs[stage]?.[idx]),
                bestOf: getBestOfForNorthlight,
                isSingle: isSingleNorthlightStage,
                open: (_group, _stage, matchId) => openEssMatchModal("nlMain", matchId),
                openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("nlMain", record, match, "playoffs"),
            };
            const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current: spotOf(current), next: spotOf(next), format });
            return <NorthlightPlayoffsLayout key={archived ? "hall-nlp" : "nlp"} bracket={holder} renderMatch={renderMatch} />;
        }
        const keyOf = (round, match) => `${match.stage}-r${round.round}`;
        const typeOf = (round, match) => round.matches.filter((item) => item.stage === match.stage);
        const roundOf = (match) => (match ? ev.rounds.find((item) => item.matches.includes(match)) : null);
        const spotOf = (match) => {
            const round = roundOf(match);
            return round ? { stage: keyOf(round, match), index: typeOf(round, match).indexOf(match) } : null;
        };
        const typeCounts = Object.fromEntries(ev.rounds.flatMap((round) => round.matches.map((match) => [keyOf(round, match), typeOf(round, match).length])));
        const format = {
            slotSource: () => null,
            canOpen: (holder, stage, idx) => !archived && canOpenNorthlightMatch(ev, holder?.[stage]?.[idx]),
            bestOf: (stageKey) => getBestOfForNorthlight(String(stageKey).split("-")[0]),
            isSingle: (stageKey) => typeCounts[stageKey] === 1,
            open: (_group, _stage, matchId) => openEssMatchModal("nlMain", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("nlMain", record, match, "lives"),
        };
        const renderMatch = (round, match) => {
            const stageKey = keyOf(round, match);
            const list = typeOf(round, match);
            return renderQualifierMatch({ group: `R${round.round}`, [stageKey]: list }, match, stageKey, list.indexOf(match), { archived, record, current: spotOf(current), next: spotOf(next), format });
        };
        const renderResting = (round, teams, kind) => teams.map((team) => {
            const safe = kind === "qualified";
            const lives = ev.lives?.[String(team.id)] ?? 0;
            return (
                <div
                    key={`${kind}-${team.id}`}
                    title={safe ? `Team ${team.name} is the only team left with ${lives} ${lives === 1 ? "life" : "lives"}, so nobody can catch it: it rests until the Semifinals` : `Team ${team.name} rests in Round ${round.round}`}
                    style={{ display: "flex", alignItems: "center", gap: 10, width: 170, padding: "8px 10px", boxSizing: "border-box", borderRadius: 10, background: safe ? "#e6f6ec" : "#f1f2f6", boxShadow: safe ? "inset 0 0 0 1px rgba(46, 125, 50, 0.35)" : "inset 0 0 0 1px rgba(46, 47, 66, 0.12)", cursor: "default", transition: "none" }}
                >
                    <div className={css.team_circle} style={{ background: team.color, width: 30, height: 30, flex: "0 0 auto", transition: "none" }} />
                    <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "left", fontSize: 13, fontWeight: 700, color: "#2e2f42" }}>Team {team.name}</span>
                    <span style={{ flex: "0 0 auto", fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: safe ? "#2e7d32" : "#6b6e85" }}>{safe ? "Safe" : "Rest"}</span>
                </div>
            );
        });
        return (
            <div key={archived ? "hall-nll" : "nll"} style={{ width: "100%", transition: "none" }}>
                {renderNorthlightLivesBoard(ev)}
                <NorthlightLivesLayout rounds={ev.rounds} renderMatch={renderMatch} renderResting={renderResting} />
            </div>
        );
    };

    const renderLotusChallengerSection = (ev, { archived = false, record = null } = {}) => {
        if (!ev?.bracket) return null;
        const holder = ev.bracket;
        const current = archived ? null : findCurrentLotusChallengerMatch(ev);
        const next = archived ? null : findNextLotusChallengerMatch(holder, current);
        const format = {
            slotSource: lotusChallengerSlotSource,
            canOpen: (bracketHolder, stage, idx) => !archived && canOpenLotusChallengerMatch(ev, bracketHolder, stage, idx),
            bestOf: getBestOfForLotusChallenger,
            isSingle: () => false,
            open: (_group, _stage, matchId) => openEssMatchModal("lotusCh", matchId),
            openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("lotusCh", record, match, "bracket"),
        };
        const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });
        return (
            <PremierShowdownLayout
                key={archived ? "hall-lch" : "lch"}
                bracket={holder}
                renderMatch={renderMatch}
                renderQualified={(match) => renderEssQualified(getMatchWinnerTeam(match), "Main event spot")}
            />
        );
    };

    const renderLotusStandingsTable = (groupObj) => {
        const finished = (groupObj?.matches || []).every((m) => m.played);
        return (
            <table className={css.cst_table}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th style={{ textAlign: "left" }}>Team</th>
                        <th title="Matches">M</th>
                        <th title="Wins">W</th>
                        <th title="Losses">L</th>
                        <th title="Rounds Difference">RD</th>
                    </tr>
                </thead>
                <tbody>
                    {getLotusStandings(groupObj).map((row) => {
                        const inRange = row.position <= LOTUS_ADVANCE;
                        const rowClass = finished ? (inRange ? css.cst_row_qualified : css.cst_row_eliminated) : inRange ? css.cst_row_in : "";
                        return (
                            <tr key={row.team.id} className={rowClass}>
                                <td>{row.position}</td>
                                <td style={{ textAlign: "left" }}>
                                    <div className={css.cst_team_cell}>
                                        <span className={css.cst_team_dot} style={{ background: row.team.color }} />
                                        <span className={css.cst_team_name}>Team {row.team.name}</span>
                                        {finished ? (
                                            inRange ? (
                                                <FaCheck size={11} color="#2e7d32" title="Qualified to Playoffs" style={{ flexShrink: 0 }} />
                                            ) : (
                                                <FaXmark size={12} color="#be3939" title="Eliminated" style={{ flexShrink: 0 }} />
                                            )
                                        ) : null}
                                    </div>
                                </td>
                                <td>{row.m}</td>
                                <td>{row.w}</td>
                                <td>{row.l}</td>
                                <td style={{ color: row.rd > 0 ? "#2e7d32" : row.rd < 0 ? "red" : "" }}>{row.rd > 0 ? `+${row.rd}` : row.rd}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        );
    };

    const renderLotusSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.groups) return null;
        if (view === "PO") {
            if (!ev.playoffs) return null;
            const holder = ev.playoffs;
            const current = archived ? null : findCurrentLotusPlayoffMatch(ev);
            const next = archived ? null : findNextLotusPlayoffMatch(holder, current);
            const format = {
                slotSource: lotusPlayoffSlotSource,
                canOpen: (bracketHolder, stage, idx) => !archived && canOpenLotusPlayoffMatch(ev, bracketHolder, stage, idx),
                bestOf: getBestOfForLotus,
                isSingle: (stage) => stage === "tp" || stage === "gf",
                open: (_group, _stage, matchId) => openEssMatchModal("lotusMain", matchId),
                openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal("lotusMain", record, match, "playoffs"),
            };
            const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current, next, format });
            return <LotusPlayoffsLayout key={archived ? "hall-lacp" : "lacp"} bracket={holder} renderMatch={renderMatch} />;
        }
        const current = archived ? null : findCurrentLotusGroupMatch(ev);
        const next = archived ? null : findNextLotusGroupMatch(ev, current);
        return (
            <div className={css.cst_groups} style={{ gap: 56, marginTop: 44 }}>
                {LOTUS_GROUPS.map((group) => {
                    const groupObj = ev.groups[group];
                    const matches = groupObj?.matches || [];
                    const rounds = [...new Set(matches.map((m) => m.round))];
                    return (
                        <div key={group} className={`${css.cst_group} ${css.round_group}`}>
                            <h3 className={css.cst_group_title}>Group {group}</h3>
                            <div style={{ width: 380, transition: "none" }}>{renderLotusStandingsTable(groupObj)}</div>
                            <div className={css.round_grid} style={{ display: "grid", gap: "22px 18px", marginTop: 10, transition: "none" }}>
                                {rounds.map((round) => (
                                    <div key={round} className={css.ess_ladder_rung} style={{ gap: 8 }}>
                                        <span className={css.ess_ladder_rung_label}>Round {round}</span>
                                        {matches.filter((m) => m.round === round).map((m) => {
                                            const idx = matches.indexOf(m);
                                            const isClickable = archived ? m.played : !isMatchRectLocked && (m.played || canOpenLotusGroupMatch(ev, m));
                                            return (
                                                <MatchRect
                                                    key={m.id}
                                                    match={m}
                                                    bestOf={1}
                                                    shouldBestOfBeShown={false}
                                                    isClickable={isClickable}
                                                    isButtonLocked={!archived && isMatchRectLocked}
                                                    onClick={() => {
                                                        if (!isClickable) return;
                                                        if (archived) openArchivedEssMatchModal("lotusMain", record, m, "groups");
                                                        else openEssMatchModal("lotusMain", m.id);
                                                    }}
                                                    className={m === current ? css.match_current : m === next ? css.match_next : ""}
                                                    dataIdx={idx + 1}
                                                />
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const makeRoundsTools = (type, event, ev, { archived, record }) => {
        const current = archived ? null : event.findCurrent(ev);
        const next = archived ? null : event.findNext(ev, current);
        const open = (_group, _stage, matchId) => openEssMatchModal(type, matchId);
        const renderPlayoffs = () => {
            const holder = { ...ev.playoffs, group: "P" };
            const spotOf = (match) => {
                const stage = match ? event.playoffStages.find((key) => (ev.playoffs[key] || []).includes(match)) : null;
                return stage ? { stage, index: ev.playoffs[stage].indexOf(match) } : null;
            };
            const format = {
                slotSource: event.slotSource,
                canOpen: (_holder, stage, idx) => !archived && event.canOpen(ev, ev.playoffs[stage]?.[idx]),
                bestOf: event.bestOf,
                isSingle: event.isSingle,
                open,
                openArchived: (_record, _group, _stage, _idx, match) => openArchivedEssMatchModal(type, record, match, "playoffs"),
            };
            const renderMatch = (match, stage, idx) => renderQualifierMatch(holder, match, stage, idx, { archived, record, current: spotOf(current), next: spotOf(next), format });
            const Layout = event.playoffStages.includes("qf") ? LotusPlayoffsLayout : NorthlightPlayoffsLayout;
            return <Layout key={`${archived ? "hall" : "live"}-${type}-po`} bracket={holder} renderMatch={renderMatch} />;
        };
        const renderRoundMatch = (match, list, stageKey, group) => {
            const spotOf = (item) => (item && list.includes(item) ? { stage: stageKey, index: list.indexOf(item) } : null);
            const format = {
                slotSource: () => null,
                canOpen: (_holder, _stage, idx) => !archived && event.canOpen(ev, list[idx]),
                bestOf: () => event.bestOf(match.stage),
                isSingle: () => list.length === 1,
                open,
                openArchived: (_record, _group, _stage, _idx, item) => openArchivedEssMatchModal(type, record, item, "rounds"),
            };
            return renderQualifierMatch({ group, [stageKey]: list }, match, stageKey, list.indexOf(match), { archived, record, current: spotOf(current), next: spotOf(next), format });
        };
        return { renderPlayoffs, renderRoundMatch };
    };

    const renderTeamPill = (team, { out = false, faded = 0.42, title, children = null, accent = null } = {}) => (
        <div
            key={team.id}
            title={title}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 12px 6px 6px", borderRadius: 999, background: "#fff", boxShadow: `0 2px 8px rgba(0, 0, 0, 0.08)${accent ? `, inset 0 0 0 2px ${accent}` : ""}`, opacity: out ? faded : 1, transition: "none" }}
        >
            <div className={css.team_circle} style={{ background: team.color, width: 26, height: 26, flex: "0 0 auto" }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#2e2f42", textDecoration: out ? "line-through" : "none" }}>{team.name}</span>
            {children}
        </div>
    );

    const renderPillBoard = (pills) => (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, maxWidth: 980, margin: "0 auto 30px", transition: "none" }}>{pills}</div>
    );

    const renderNoteCard = (team, label, { title, tone = "safe" } = {}) => (
        <div
            title={title}
            style={{ display: "flex", alignItems: "center", gap: 10, width: 170, padding: "8px 10px", boxSizing: "border-box", borderRadius: 10, background: tone === "safe" ? "#e6f6ec" : "#f1f2f6", boxShadow: tone === "safe" ? "inset 0 0 0 1px rgba(46, 125, 50, 0.35)" : "inset 0 0 0 1px rgba(46, 47, 66, 0.12)", cursor: "default", transition: "none" }}
        >
            {team ? <div className={css.team_circle} style={{ background: team.color, width: 30, height: 30, flex: "0 0 auto", transition: "none" }} /> : null}
            <span style={{ flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textAlign: team ? "left" : "center", fontSize: 13, fontWeight: 700, color: "#2e2f42" }}><FitText>{team ? team.name : label}</FitText></span>
            {team && label ? <span style={{ flex: "0 0 auto", fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#2e7d32" }}>{label}</span> : null}
        </div>
    );

    const renderEloSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.rounds) return null;
        const { renderPlayoffs, renderRoundMatch } = makeRoundsTools("eloMain", eloEvent, ev, { archived, record });
        if (view === "PO") return ev.playoffs ? renderPlayoffs() : null;
        const finished = ev.phase !== "ladder";
        return (
            <div className={css.elo_board} style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: 34, transition: "none" }}>
                <div className={css.elo_table} style={{ width: 360, transition: "none" }}>
                    <table className={css.cst_table}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th style={{ textAlign: "left" }}>Team</th>
                                <th title="Wins">W</th>
                                <th title="Losses">L</th>
                                <th title="Elo gained or lost in the last match">Last</th>
                                <th>Elo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {getEloStandings(ev).map((row) => {
                                const inRange = row.position <= ELO_ADVANCE;
                                return (
                                    <tr key={row.team.id} className={finished ? (inRange ? css.cst_row_qualified : css.cst_row_eliminated) : inRange ? css.cst_row_in : ""}>
                                        <td>{row.position}</td>
                                        <td style={{ textAlign: "left" }}>
                                            <div className={css.cst_team_cell}>
                                                <span className={css.cst_team_dot} style={{ background: row.team.color }} />
                                                <span className={css.cst_team_name}>Team {row.team.name}</span>
                                            </div>
                                        </td>
                                        <td>{row.w}</td>
                                        <td>{row.l}</td>
                                        <td style={{ color: row.last > 0 ? "#2e7d32" : row.last < 0 ? "#be3939" : "#999" }}>{row.last == null ? "-" : row.last > 0 ? `+${row.last}` : row.last}</td>
                                        <td title={`Started with ${row.start} Elo`}>{row.elo}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <FitBox>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 34, transition: "none" }}>
                {ev.rounds.map((round) => (
                    <div key={round.round} className={css.column_container} style={{ width: 170, transition: "none" }}>
                        <h4 className={`${css.column_title} ${css.qualifier_column_title}`}>Round {round.round}</h4>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: "100%", transition: "none" }}>
                            {round.matches.map((match) => (
                                <div key={match.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: 170, transition: "none" }}>
                                    {renderRoundMatch(match, round.matches, `el-r${round.round}`, `R${round.round}`)}
                                    <span style={{ fontSize: 11, fontWeight: 700, color: match.played ? "#2e7d32" : "#6b6e85" }}>
                                        {match.played ? `+${match.eloDelta} Elo for ${String(match.winnerTeamId) === String(match.slotA.id) ? match.slotA.name : match.slotB.name}` : `${Math.abs(match.eloA - match.eloB)} Elo apart`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                </div>
                </FitBox>
            </div>
        );
    };

    const renderFortuneSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.rounds) return null;
        const { renderPlayoffs, renderRoundMatch } = makeRoundsTools("fortuneMain", fortuneEvent, ev, { archived, record });
        if (view === "PO") return ev.playoffs ? renderPlayoffs() : null;
        const last = ev.rounds[ev.rounds.length - 1];
        const hasTeam = (matches, team) => matches.some((match) => [match.slotA?.id, match.slotB?.id].map(String).includes(String(team.id)));
        const isIn = (team) => {
            if (ev.playoffs) return hasTeam(ev.playoffs.sf, team);
            const match = last.matches.find((item) => hasTeam([item], team));
            return !!match && !(match.played && String(match.loserTeamId) === String(team.id));
        };
        return (
            <div key={archived ? "hall-foc" : "foc"} style={{ width: "100%", transition: "none" }}>
                {renderPillBoard(ev.teams.map((team) => {
                    const lucky = isFortuneLucky(ev, team);
                    const out = !isIn(team);
                    return renderTeamPill(team, {
                        out,
                        title: `Team ${team.name}: ${out ? "out" : "still in"}${lucky ? ", was a Lucky Loser" : ""}`,
                        children: lucky ? <span role="img" aria-label="Lucky Loser" style={{ fontSize: 14 }}>🍀</span> : null,
                    });
                }))}
                <FitBox>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: 72, transition: "none" }}>
                    {ev.rounds.map((round) => (
                        <div key={round.round} className={css.column_container} style={{ width: 170, transition: "none" }}>
                            <h4 className={`${css.column_title} ${css.qualifier_column_title}`}>{FORTUNE_ROUND_LABELS[round.stage]}</h4>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: "100%", transition: "none" }}>
                                <div className={css.ess_ladder_rung} style={{ gap: 8 }}>
                                    <span className={css.ess_ladder_rung_label}>Lucky Loser</span>
                                    {round.lucky
                                        ? renderNoteCard(round.lucky.team, "🍀", { title: `Team ${round.lucky.team.name} lost to Team ${round.lucky.lostTo.name}, but was drawn as the Lucky Loser and stays in` })
                                        : renderNoteCard(null, "Drawn after the round", { tone: "wait", title: "One team that loses in this round comes back. Each team can be the Lucky Loser only once." })}
                                </div>
                                {round.matches.map((match) => (
                                    <Fragment key={match.id}>{renderRoundMatch(match, round.matches, round.stage, `R${round.round}`)}</Fragment>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                </FitBox>
            </div>
        );
    };

    const renderCompassSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.rounds) return null;
        const { renderPlayoffs, renderRoundMatch } = makeRoundsTools("compassMain", compassEvent, ev, { archived, record });
        if (view === "PO") return ev.playoffs ? renderPlayoffs() : null;
        const board = getCompassBoard(ev);
        const matches = ev.rounds[0].matches;
        const king = board.find((row) => row.place === "king") ?? null;
        const order = { king: 0, challenger: 1, queue: 2, crowned: 3, through: 4, out: 5 };
        const labels = { king: "King", challenger: "Challenger", crowned: "Crowned", through: "Semifinals", out: "Out" };
        const rows = [...board].sort((a, b) => order[a.place] - order[b.place] || (a.queueAt || 99) - (b.queueAt || 99));
        const pips = (count, total, color, shape) => (
            <span style={{ display: "flex", gap: 3 }}>
                {Array.from({ length: total }, (_, i) => (
                    <span key={i} style={{ width: 9, height: 9, borderRadius: shape === "dot" ? 999 : 2, transform: shape === "dot" ? "none" : "rotate(45deg)", background: i < count ? color : "#d6d8e2", transition: "none" }} />
                ))}
            </span>
        );
        return (
            <div key={archived ? "hall-cmp" : "cmp"} style={{ width: "100%", transition: "none" }}>
                {king ? (
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 22, transition: "none" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 12px", borderRadius: 16, background: "#fff", boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12), inset 0 0 0 2px #d8a441", transition: "none" }}>
                            <div className={css.team_circle} style={{ background: king.team.color, width: 46, height: 46, flex: "0 0 auto" }} />
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
                                <span style={{ fontSize: 17, fontWeight: 800, color: "#2e2f42" }}>👑 King Team {king.team.name}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, fontWeight: 700, color: "#6b6e85" }}>
                                    {pips(ev.streak, COMPASS_CROWN_DEFENCES, "#d8a441", "gem")}
                                    {ev.streak} of {COMPASS_CROWN_DEFENCES} defences, {king.wins} {king.wins === 1 ? "win" : "wins"} in total
                                </span>
                            </div>
                        </div>
                    </div>
                ) : null}
                {renderPillBoard(rows.map(({ team, place, queueAt, wins, losses, kingWins }) =>
                    renderTeamPill(team, {
                        out: place === "out",
                        faded: 0.62,
                        accent: place === "king" || place === "crowned" ? "#d8a441" : place === "through" ? "#63c384" : null,
                        title: `Team ${team.name}: ${place === "queue" ? `number ${queueAt} in the queue` : labels[place]}, ${wins} ${wins === 1 ? "win" : "wins"} (${kingWins} as King), ${losses} of ${COMPASS_LOSSES_OUT} losses`,
                        children: (
                            <>
                                {place === "crowned" ? <span role="img" aria-label="Crowned">👑</span> : null}
                                <span style={{ fontSize: 11, fontWeight: 800, color: place === "king" || place === "crowned" ? "#a9741a" : "#6b6e85" }}>{place === "queue" ? `#${queueAt}` : labels[place]}</span>
                                <span style={{ fontSize: 11, fontWeight: 800, color: wins ? "#2e7d32" : "#999" }}>{wins} {wins === 1 ? "win" : "wins"}</span>
                                {place === "out" ? null : pips(losses, COMPASS_LOSSES_OUT, "#be3939", "dot")}
                            </>
                        ),
                    }),
                ))}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "center", gap: "30px 34px", maxWidth: 1240, margin: "0 auto", transition: "none" }}>
                    {getCompassReigns(ev).map((reign) => (
                        <div key={reign.key} className={css.ess_ladder_rung} style={{ gap: 10 }}>
                            <span className={css.ess_ladder_rung_label} style={{ display: "flex", alignItems: "center", gap: 6, color: reign.crowned ? "#a9741a" : undefined }}>
                                {reign.crowned ? "👑 " : ""}King {reign.king?.name}
                            </span>
                            {reign.matches.map((match) => (
                                <Fragment key={match.id}>{renderRoundMatch(match, matches, "kh", "K")}</Fragment>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderIslandSection = (ev, { archived = false, record = null, view = null } = {}) => {
        if (!ev?.rounds) return null;
        const { renderPlayoffs, renderRoundMatch } = makeRoundsTools("islandMain", islandEvent, ev, { archived, record });
        if (view === "PO") {
            if (!ev.playoffs) return null;
            return (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transition: "none" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#6b6e85", textAlign: "center", marginBottom: 6 }}>
                        Semifinals: {ev.playoffs.sf.map((match) => `Team ${match[match.edge]?.name}`).join(" and ")} had the better record, so they start every set one mini-round up in its first round.
                    </div>
                    {renderPlayoffs()}
                </div>
            );
        }
        const dayIndex = Math.max(0, ev.rounds.findIndex((round) => `D${round.round}` === view));
        const day = ev.rounds[dayIndex];
        const dayDone = day.out.length > 0;
        const signed = (value) => (value > 0 ? `+${value}` : String(value));
        return (
            <div key={`${archived ? "hall" : "live"}-isl-${dayIndex}`} style={{ width: "100%", transition: "none" }}>
                {renderPillBoard(getIslandRecords(ev, archived ? dayIndex + 1 : null).map(({ team, w, l, rd, days, exit }) =>
                    renderTeamPill(team, {
                        out: !!exit,
                        faded: 0.62,
                        title: [
                            `Team ${team.name}: ${w}-${l} ${archived ? `after Day ${day.round}` : "overall"}, round difference ${signed(rd)}`,
                            ...(days.length > 1 ? days : []).map((item) => `Day ${item.day}: ${item.w}-${item.l}, round difference ${signed(item.rd)}`),
                            exit ? `Left the island on Day ${exit}` : "Still on the island",
                        ].join("\n"),
                        children: (
                            <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 800, color: "#6b6e85" }}>
                                <span>{w}-{l}</span>
                                <span style={{ color: rd > 0 ? "#2e7d32" : rd < 0 ? "#be3939" : "#6b6e85" }}>{signed(rd)}</span>
                                {exit ? <span style={{ color: "#be3939" }}>Left Day {exit}</span> : null}
                            </span>
                        ),
                    }),
                ))}
                <div className={css.cst_groups} style={{ flexWrap: "wrap", gap: "44px 60px" }}>
                    {day.pods.map((pod) => {
                        const list = day.matches.filter((match) => match.group === pod.key);
                        const waves = [...new Set(list.map((match) => match.wave))];
                        return (
                            <div key={pod.key} className={css.cst_group} style={{ width: 410 }}>
                                <h3 className={css.cst_group_title}>Pod {pod.key}</h3>
                                <table className={css.cst_table}>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th style={{ textAlign: "left" }}>Team</th>
                                            <th title="Wins">W</th>
                                            <th title="Losses">L</th>
                                            <th title="Rounds Difference">RD</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {getIslandPodStandings(ev, dayIndex, pod.key).map((row) => {
                                            const safe = row.position < pod.teams.length;
                                            return (
                                                <tr key={row.team.id} className={dayDone ? (safe ? css.cst_row_qualified : css.cst_row_eliminated) : safe ? css.cst_row_in : ""}>
                                                    <td>{row.position}</td>
                                                    <td style={{ textAlign: "left" }}>
                                                        <div className={css.cst_team_cell}>
                                                            <span className={css.cst_team_dot} style={{ background: row.team.color }} />
                                                            <span className={css.cst_team_name}>Team {row.team.name}</span>
                                                            {dayDone ? (
                                                                safe ? (
                                                                    <FaCheck size={11} color="#2e7d32" title="Stays on the island" style={{ flexShrink: 0 }} />
                                                                ) : (
                                                                    <FaXmark size={12} color="#be3939" title="Leaves the island" style={{ flexShrink: 0 }} />
                                                                )
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                    <td>{row.w}</td>
                                                    <td>{row.l}</td>
                                                    <td style={{ color: row.rd > 0 ? "#2e7d32" : row.rd < 0 ? "red" : "" }}>{row.rd > 0 ? `+${row.rd}` : row.rd}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                                <div style={{ display: "flex", flexDirection: "column", gap: 34, width: "100%", marginTop: 14, transition: "none" }}>
                                    {waves.map((wave) => (
                                        <div key={wave} className={css.ess_ladder_rung} style={{ gap: 14, width: "100%" }}>
                                            <span className={css.ess_ladder_rung_label}>Round {wave}</span>
                                            <div style={{ display: "flex", justifyContent: "center", gap: 66, width: "100%", transition: "none" }}>
                                                {list.filter((match) => match.wave === wave).map((match) => (
                                                    <div key={match.id} style={{ flex: "0 0 170px", width: 170, transition: "none" }}>
                                                        {renderRoundMatch(match, list, `${day.stage}-${pod.key}`, pod.key)}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const OPS_SECTION_RENDERERS = {
        sdClash: renderClashSection,
        nlMain: renderNorthlightSection,
        lotusCh: renderLotusChallengerSection,
        lotusMain: renderLotusSection,
        eloMain: renderEloSection,
        fortuneMain: renderFortuneSection,
        compassMain: renderCompassSection,
        islandMain: renderIslandSection,
    };

    const OPS_PAGE_PHASES = {
        nlMain: (ev) => [{ id: "L", label: "Lives Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
        lotusMain: (ev) => [{ id: "G", label: "Group Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
        eloMain: (ev) => [{ id: "L", label: "Elo Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
        fortuneMain: (ev) => [{ id: "L", label: "Draw Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
        compassMain: (ev) => [{ id: "L", label: "Throne Stage" }, ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
        islandMain: (ev) => [...(ev?.rounds || []).map((round) => ({ id: `D${round.round}`, label: `Day ${round.round}` })), ...(ev?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])],
    };

    const renderOpsEventSection = (type, ev, options = {}) => OPS_SECTION_RENDERERS[type]?.(ev, options) ?? null;

    const renderParallelSwitch = (parked, viewingParked) => {
        if (!parallelOps) return null;
        const { twin, role, labelOf, activeLabel, setView } = parallelOps;
        const parkedRole = role === "main" ? "twin" : "main";
        const names = { [role]: activeLabel, [parkedRole]: labelOf(twin.series) };
        return (
            <QualifierGroupNav
                fixed
                value={viewingParked ? parkedRole : role}
                onChange={(next) => {
                    if (next === role) {
                        setView(null);
                        return;
                    }
                    const parkedPhases = OPS_PAGE_PHASES[parked.type]?.(twin.event) ?? [];
                    setView(parkedPhases[parkedPhases.length - 1]?.id ?? "L");
                }}
                groups={["main", "twin"]}
                labelOf={(id) => names[id]}
                anchorId="parallel-switch"
            />
        );
    };

    const renderOpsEventPage = (type) => {
        const viewingParked = !!parallelOps && parallelOps.view != null;
        const parked = parallelOps ? { type: parallelOps.twin.phase, ev: parallelOps.twin.event, series: parallelOps.twin.series, needed: parallelOps.twin.needed } : null;
        const pageType = viewingParked ? parked.type : type;
        const pageEvent = viewingParked ? parked.ev : premierEvent;
        const finished = !viewingParked && tournamentResults?.kind === type;
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = tournamentResults?.winner ?? tournamentResults?.qualifiers?.[0];
        const phases = OPS_PAGE_PHASES[pageType]?.(pageEvent) ?? [];
        const wanted = viewingParked ? parallelOps.view : premierView;
        const view = phases.some((phase) => phase.id === wanted) ? wanted : phases[phases.length - 1]?.id ?? null;
        const label = viewingParked ? parallelOps.labelOf(parked.series) : premierLabel;
        const title = <>{label} | {phases.find((phase) => phase.id === view)?.label ?? (pageType === "sdClash" || pageType === "lotusCh" ? "Bracket" : "Main Event")}</>;
        const phaseNav = phases.length > 1 ? renderPhaseNav(phases, "10%", { value: view, onChange: viewingParked ? parallelOps.setView : setPremierView }) : null;
        const isChainStep = !opsEventOf(type)?.main || !!parallelOps?.pending;
        const endRow = showEndButtons ? renderEndRow(highlightTeam, { chain: isChainStep }) : null;
        const needed = viewingParked ? parked.needed : neededPickemPoints;
        const side = showEndButtons || (viewingParked && parked.ev?.phase === "done") ? null : (
            <NeededSpot top={parallelOps ? 150 : 96}>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={needed} key={`${pageType}-${needed}`} />
                    <NeededPerkTag value={needed} />
                </span>
            </NeededSpot>
        );
        const parkedRecord = viewingParked
            ? { id: `parallel-${parked.series.type}-${parked.series.edition}`, type: parked.series.type, event: parked.type, number: parked.series.edition, eventState: parked.ev, finishedAt: new Date().toISOString(), places: [] }
            : null;
        const caption = viewingParked ? (
            <div style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: "#6b6e85", textAlign: "center" }}>
                {parked.ev?.phase === "done" ? "Already finished." : parallelOps.twin.started ? "Paused while the other event plays. It goes on by itself." : "Starts once the other event finishes its first stage."}
            </div>
        ) : null;

        return (
            <>
                {renderParallelSwitch(parked, viewingParked)}
                <div className={css.cst_page} style={{ paddingTop: parallelOps ? 110 : 56 }}>
                    {phaseNav}
                    {side}
                    <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                        <div className={css.stage_title} style={{ marginBottom: 0 }}>
                            {title}
                        </div>
                        {caption}
                        {endRow}
                    </div>
                    <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>
                        {renderOpsEventSection(pageType, pageEvent, viewingParked ? { view, archived: true, record: parkedRecord } : { view })}
                    </div>
                </div>
            </>
        );
    };

    const renderPremierShowdownPage = () => {
        const finished = tournamentResults?.kind === "pmsShowdown";
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = tournamentResults?.qualifiers?.[0];
        const title = <>{premierLabel} | Bracket</>;
        const endRow = showEndButtons ? renderEndRow(highlightTeam) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                    <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        return (
            <div className={css.cst_page} style={{ paddingTop: 56 }}>
                {side}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                </div>
                <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>{renderPremierShowdownSection(premierEvent)}</div>
            </div>
        );
    };

    const renderEwcPage = (kind) => {
        const isOq = kind === "ewcOq";
        const groupsList = isOq ? EWC_OQ_GROUPS : EWC_GROUPS;
        const fallbackView = isOq
            ? ewcOq?.phase === "playin" ? "PI" : ewcOq?.phase === "knockout" || ewcOq?.phase === "done" ? "KO" : "A"
            : ewcMain?.playoffs ? "PO" : "A";
        const view = isOq
            ? ewcView === "PI" || groupsList.includes(ewcView) || (ewcView === "KO" && ewcOq?.knockout) ? ewcView : fallbackView
            : groupsList.includes(ewcView) || (ewcView === "PO" && ewcMain?.playoffs) ? ewcView : fallbackView;
        const isGroupView = groupsList.includes(view);
        const phases = isOq
            ? [{ id: "PI", label: "Play-in" }, { id: "G", label: "Group Stage" }, ...(ewcOq?.knockout ? [{ id: "KO", label: "Knockout Stage" }] : [])]
            : [{ id: "G", label: "Group Stage" }, ...(ewcMain?.playoffs ? [{ id: "PO", label: "Playoffs" }] : [])];
        const sectionTitle = view === "PI" ? "Play-in" : view === "KO" ? "Knockout Stage" : view === "PO" ? "Playoffs" : "Group Stage";
        const handlePhaseChange = (id) => {
            if (id !== "G") {
                setEwcView(id);
                return;
            }
            const container = isOq ? ewcOq : ewcMain;
            const find = isOq ? findCurrentEwcOqMatch : findCurrentEwcMainMatch;
            setEwcView(groupsList.find((group) => find(container, group)) ?? "A");
        };

        const finished = tournamentResults?.kind === (isOq ? "ewcOq" : "ewc");
        const showEndButtons = showPickemLine2 && finished;
        const highlightTeam = isOq ? tournamentResults?.qualifiers?.[0] : tournamentResults?.winner;

        const title = isOq
            ? renderQualifierTitle({ badgeHeight: 34, label: <>{ewcOqLabel} | {sectionTitle}</> })
            : <>{ewcLabel} | {sectionTitle}</>;

        const endRow = showEndButtons ? renderEndRow(highlightTeam, { chain: isOq }) : null;
        const side = showEndButtons ? null : (
            <NeededSpot>
                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                <span className={css.points}>
                    <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                    <NeededPerkTag value={neededPickemPoints} />
                </span>
            </NeededSpot>
        );

        const content = isOq ? renderEwcOqSection(ewcOq, view) : renderEwcMainSection(ewcMain, view);
        const phaseValue = isGroupView ? "G" : view;
        const phaseNav = renderPhaseNav(phases, "10%", { value: phaseValue, onChange: handlePhaseChange });

        if (isGroupView) {
            return (
                <>
                    <QualifierGroupNav fixed value={view} onChange={setEwcView} groups={groupsList} />
                    <div className={css.qualifier_page} style={{ position: "relative", minWidth: 1464, paddingTop: 112 }}>
                        {phaseNav}
                        <StickyBelow
                            anchor='[data-sticky-anchor="qualifier-groups"]'
                            style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                        >
                            <div className={css.stage_title} style={{ marginBottom: 0 }}>
                                {title}
                            </div>
                            {endRow}
                            {side}
                        </StickyBelow>
                        <div className={css.pem_stage1_area}>{content}</div>
                    </div>
                </>
            );
        }

        if (!isOq) {
            return (
                <div className={css.cst_page} style={{ paddingTop: 118, paddingBottom: 12 }}>
                    {phaseNav}
                    {showEndButtons ? null : (
                        <NeededSpot>
                            <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                            <span className={css.points}>
                                <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                                <NeededPerkTag value={neededPickemPoints} />
                            </span>
                        </NeededSpot>
                    )}
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                    <div style={{ width: "100%", marginTop: 0, display: "flex", justifyContent: "center" }}>{content}</div>
                </div>
            );
        }

        return (
            <div className={css.cst_page} style={{ paddingTop: 112 }}>
                {phaseNav}
                <div className={css.ecl_header} style={{ padding: "6px 0 16px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {title}
                    </div>
                    {endRow}
                    {side}
                </div>
                <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>{content}</div>
            </div>
        );
    };

    const renderQualifierPage = () => {
        const group = qualifierGroupView;
        const firstQualified = tournamentResults?.kind === "pemQualifier"
            ? tournamentResults.qualifiers?.A?.[0] ?? null
            : null;

        return (
            <>
                <QualifierGroupNav fixed value={group} onChange={setQualifierGroupView} groups={qualifier?.[PLAY_IN_GROUP] ? [PLAY_IN_GROUP, ...QUALIFIER_GROUPS] : QUALIFIER_GROUPS} />
                <div className={css.qualifier_page}>
                    <StickyBelow
                        anchor='[data-sticky-anchor="qualifier-groups"]'
                        style={{ width: "calc(100% + 48px)", margin: "0 -24px 4px", padding: "6px 0 16px" }}
                    >
                        <div className={css.stage_title} style={{ marginBottom: 0 }}>
                            {renderQualifierTitle({ badgeHeight: 34 })}
                        </div>

                        {showPickemLine2 ? renderEndRow(firstQualified, { chain: true }) : (
                            <NeededSpot>
                                <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                                <span className={css.points}>
                                    <CountUp
                                        start={0}
                                        duration={1.2}
                                        end={neededPickemPoints}
                                        key={neededPickemPoints}
                                    />
                                <NeededPerkTag value={neededPickemPoints} />
                                </span>
                            </NeededSpot>
                        )}
                    </StickyBelow>

                    {renderQualifierBracket(qualifier?.[group])}
                </div>
            </>
        );
    };

    const renderCstStandingsTable = (groupObj) => {
        const finished = isCstGroupFinished(groupObj);
        const rows = getCstStandings(groupObj);

        return (
            <table className={css.cst_table}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th style={{ textAlign: "left" }}>Team</th>
                        <th title="Matches">M</th>
                        <th title="Wins">W</th>
                        <th title="Ties">T</th>
                        <th title="Losses">L</th>
                        <th title="Rounds Difference">RD</th>
                        <th title="Points">P</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => {
                        const inRange = row.position <= 2;
                        const rowClass = finished
                            ? inRange ? css.cst_row_qualified : css.cst_row_eliminated
                            : inRange ? css.cst_row_in : "";

                        return (
                            <tr key={row.team.id} className={rowClass}>
                                <td>{row.position}</td>
                                <td style={{ textAlign: "left" }}>
                                    <div className={css.cst_team_cell}>
                                        <span className={css.cst_team_dot} style={{ background: row.team.color }} />
                                        <span className={css.cst_team_name}>Team {row.team.name}</span>
                                        {finished && (
                                            inRange ? (
                                                <FaCheck size={11} color="#2e7d32" title="Qualified to Playoffs" style={{ flexShrink: 0 }} />
                                            ) : (
                                                <FaXmark size={12} color="#be3939" title="Eliminated" style={{ flexShrink: 0 }} />
                                            )
                                        )}
                                    </div>
                                </td>
                                <td>{row.m}</td>
                                <td>{row.w}</td>
                                <td>{row.t}</td>
                                <td>{row.l}</td>
                                <td style={{ color: row.rd > 0 ? "#2e7d32" : row.rd < 0 ? "red" : "" }}>
                                    {row.rd > 0 ? `+${row.rd}` : row.rd}
                                </td>
                                <td>{row.points}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        );
    };

    const renderCstGroupStage = (stage, { archived = false, record = null } = {}) => (
        <div className={css.cst_groups}>
            {CST_GROUPS.map((group) => {
                const groupObj = stage?.[group];
                const matches = groupObj?.matches || [];
                const currentIndex = archived ? -1 : matches.findIndex((m) => !m.played);
                const nextIndex = currentIndex >= 0 && currentIndex + 1 < matches.length ? currentIndex + 1 : -1;

                return (
                    <div key={group} className={css.cst_group} data-cst-group={archived ? undefined : group}>
                        <h3 className={css.cst_group_title}>Group {group}</h3>
                        {renderCstStandingsTable(groupObj)}

                        <div className={css.cst_group_matches}>
                            {[matches.slice(0, 5), matches.slice(5)].map((column, columnIdx) => (
                                <div key={columnIdx} className={css.cst_match_column}>
                                    {column.map((m, columnRow) => {
                                        const idx = columnIdx * 5 + columnRow;
                                        const isClickable = archived
                                            ? m.played
                                            : !isMatchRectLocked && (m.played || canOpenCstGroupMatch(groupObj, idx));
                                        const highlightClass =
                                            idx === currentIndex ? css.match_current : idx === nextIndex ? css.match_next : "";

                                        return (
                                            <MatchRect
                                                key={m.id}
                                                match={m}
                                                bestOf={1}
                                                shouldBestOfBeShown={false}
                                                isClickable={isClickable}
                                                isButtonLocked={!archived && isMatchRectLocked}
                                                onClick={() => {
                                                    if (!isClickable) return;
                                                    if (archived) openArchivedCstGroupMatchModal(record, group, idx, m);
                                                    else openCstGroupMatchModal(group, m.id, false);
                                                }}
                                                className={highlightClass}
                                                dataIdx={idx + 1}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    const renderCstNav = () => (isCstPlayoffs ? renderGroupStageNav("cstGroups") : null);

    const renderPemNav = (top) => {
        if (isNightfallSeries) return isPemPlayoffs ? renderGroupStageNav("pemStage1") : null;
        if (!isPemBigSeries) return isPemPlayoffs ? renderGroupStageNav("pemGroups") : null;

        const entries = [
            isPemPlayoffs && { id: "playoffs", label: "Playoffs" },
            !!pemMain && { id: "pemGroups", label: isFivefoldSeries ? "Main Bracket" : "Stage II" },
            { id: "pemStage1", label: "Stage I" },
        ].filter(Boolean);

        return entries.length > 1 ? renderPhaseNav(entries, top) : null;
    };

    const renderGroupStageNav = (groupStageViewId) => renderPhaseNav([
        { id: "playoffs", label: "Playoffs" },
        { id: groupStageViewId, label: "Group Stage" },
    ]);

    const renderPhaseNav = (entries, _top, { value = viewPhase, onChange = setViewPhase, fixedRight = null, fixedTop = "34%" } = {}) => {
        const nav = (
            <div
                ref={navRef}
                className={css.phase_nav}
                style={{
                    ...(fixedRight ? { position: "fixed", top: fixedTop, right: fixedRight } : PHASE_NAV_SPOT),
                    pointerEvents: "auto",
                    zIndex: 19,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 10,
                    transition: "none",
                }}
            >
                {entries.map((entry) => {
                    const isActive = value === entry.id;
                    return (
                        <button
                            key={entry.id}
                            data-results-active={isActive}
                            data-quick-nav={entry.id === value ? "active" : ""}
                            onClick={() => onChange(entry.id)}
                            className={`${css.resultsNavigationButton} ${isActive ? css.resultsNavigationButtonActive : ""}`}
                        >
                            {entry.label}
                        </button>
                    );
                })}
                <motion.div
                    className={css.resultsNavigationIndicator}
                    initial={false}
                    animate={{
                        top: indicator.top,
                        height: indicator.height,
                    }}
                    transition={{
                        type: "tween",
                        stiffness: 300,
                        damping: 60,
                    }}
                />
            </div>
        );
        return nav;
    };

    const renderCstTitle = (suffix = null) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <span>
                {cstLabel}
                {suffix ? <> | {suffix}</> : null}
            </span>
        </span>
    );

    const renderCstPage = () => {
        const showingPlayoffs = viewPhase === "playoffs" && isCstPlayoffs;
        const champion = tournamentResults?.kind === "cst" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;

        return (
            <div className={css.cst_page}>
                {renderCstNav()}

                {showEndButtons ? null : (
                    <NeededSpot>
                        <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                        <span className={css.points}>
                            <CountUp
                                start={0}
                                duration={1.2}
                                end={neededPickemPoints}
                                key={neededPickemPoints}
                            />
                        <NeededPerkTag value={neededPickemPoints} />
                        </span>
                    </NeededSpot>
                )}

                <div className={css.stage_title} style={{ marginBottom: 0 }}>
                    {renderCstTitle(showingPlayoffs ? "Playoffs" : "Group Stage")}
                </div>
                {showEndButtons ? renderEndRow(champion, { chain: true }) : null}

                {showingPlayoffs ? (
                    <div className={css.playoffs_area} style={{ width: "100%", marginTop: "-16px", height: "788px" }}>{renderPlayoffsBracket()}</div>
                ) : (
                    <>
                        <div className={css.info_text} style={{ fontSize: 14, color: "#777", marginBottom: 4 }}>
                            Win = 3 points, Tie (15-15) = 1 point. The top 2 teams of every Group go to the Playoffs.
                        </div>
                        {renderCstGroupStage(cst)}
                    </>
                )}
            </div>
        );
    };

    const GCC_ZONES = {
        qf: { live: css.gcc_row_qf, done: css.gcc_row_qf_done, label: "Quarterfinals" },
        po: { live: css.gcc_row_po, done: css.gcc_row_po_done, label: "Knockout Play-offs" },
        out: { live: "", done: css.cst_row_eliminated, label: "Out" },
    };

    const GCC_FORM_GRADIENT = (color) => `linear-gradient(180deg, ${lightenHex(color, 0.18)} 0%, ${color} 45%, ${darkenHex(color, 0.35)} 100%)`;

    const renderGccForm = (league, teamId) => (
        <div className={css.gcc_form}>
            {(league.matchdays || []).map((day, dayIndex) => {
                const m = day.find((x) => x.slotA?.id === teamId || x.slotB?.id === teamId);
                if (!m) return <span key={dayIndex} className={css.gcc_form_slot} />;
                const opponent = m.slotA?.id === teamId ? m.slotB : m.slotA;

                if (!m.played) {
                    return (
                        <span
                            key={dayIndex}
                            className={`${css.gcc_form_slot} ${css.gcc_form_next}`}
                            style={{ background: opponent?.color }}
                            title={`Matchday ${dayIndex + 1}: vs Team ${opponent?.name}`}
                        />
                    );
                }

                const won = m.winnerTeamId === teamId;
                return (
                    <span
                        key={dayIndex}
                        className={css.gcc_form_slot}
                        style={{ backgroundImage: GCC_FORM_GRADIENT(won ? "#54CC54" : "#983333") }}
                        title={`Matchday ${dayIndex + 1}: ${won ? "won" : "lost"} against Team ${opponent?.name}`}
                    >
                        {won ? <FaCheck size={8} color="#fff" /> : <FaXmark size={9} color="#fff" />}
                    </span>
                );
            })}
        </div>
    );

    const gccClinchView = (status, position) => {
        if (status?.qf) return { row: css.gcc_row_qf_done, icon: "qf", title: "Quarterfinals clinched" };
        if (status?.top12 && status?.noQf) return { row: css.gcc_row_po_done, icon: "po", title: "Knockout Play-offs clinched" };
        if (status?.out) return { row: css.cst_row_eliminated, icon: "out", title: "Eliminated" };
        return {
            row: GCC_ZONES[gccZoneOf(position)].live,
            icon: status?.top12 ? "safe" : null,
            title: status?.top12 ? "At least the Knockout Play-offs clinched" : "",
        };
    };

    const renderGccStandingsTable = (league, playingIds = []) => {
        const rows = getGccStandings(league);
        const clinch = getGccClinchStatus(league);

        return (
            <table className={`${css.cst_table} ${css.gcc_standings}`}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th style={{ textAlign: "left" }}>Team</th>
                        <th title="Pot">Pot</th>
                        <th title="Matchdays 1-4">Form</th>
                        <th title="Wins">W</th>
                        <th title="Losses">L</th>
                        <th title="Sets Difference">SD</th>
                        <th title="Rounds Difference">RD</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => {
                        const view = gccClinchView(clinch[row.team.id], row.position);
                        const isCut = row.position === GCC_DIRECT_QF_COUNT || row.position === GCC_KNOCKOUT_COUNT;
                        const isPlaying = playingIds.includes(row.team.id);

                        return (
                            <tr
                                key={row.team.id}
                                className={`${view.row} ${isCut ? css.gcc_row_cut : ""} ${isPlaying ? css.gcc_row_playing : ""}`}
                            >
                                <td>{row.position}</td>
                                <td style={{ textAlign: "left" }}>
                                    <div className={css.cst_team_cell}>
                                        <span className={css.cst_team_dot} style={{ background: row.team.color }} />
                                        <span className={css.cst_team_name}>Team {row.team.name}</span>
                                        {view.icon === "out" ? (
                                            <FaXmark size={12} color="#be3939" title={view.title} style={{ flexShrink: 0 }} />
                                        ) : view.icon ? (
                                            <FaCheck
                                                size={11}
                                                color={view.icon === "qf" ? "#2e7d32" : "#a07800"}
                                                title={view.title}
                                                style={{ flexShrink: 0, opacity: view.icon === "safe" ? 0.5 : 1 }}
                                            />
                                        ) : null}
                                    </div>
                                </td>
                                <td><span className={css.gcc_pot}>{row.pot}</span></td>
                                <td>{renderGccForm(league, row.team.id)}</td>
                                <td>{row.w}</td>
                                <td>{row.l}</td>
                                <td style={{ color: row.sd > 0 ? "#2e7d32" : row.sd < 0 ? "red" : "" }}>
                                    {row.sd > 0 ? `+${row.sd}` : row.sd}
                                </td>
                                <td style={{ color: row.rd > 0 ? "#2e7d32" : row.rd < 0 ? "red" : "" }}>
                                    {row.rd > 0 ? `+${row.rd}` : row.rd}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        );
    };

    const renderGccLeague = (league, { archived = false, record = null } = {}) => {
        if (!league) {
            return (
                <div style={{ opacity: 0.75, textAlign: "center", marginTop: 40 }}>
                    The League Phase has not been drawn yet.
                </div>
            );
        }

        const current = archived ? null : findCurrentGccLeagueMatch(league);
        const next = archived ? null : findNextGccLeagueMatch(league, current);
        const currentMatch = current ? league.matchdays?.[current.day]?.[current.index] : null;
        const playingIds = currentMatch ? [currentMatch.slotA?.id, currentMatch.slotB?.id] : [];

        return (
            <div className={css.gcc_league}>
                <div className={css.gcc_table}>
                    <div className={css.gcc_table_title}>
                        <h3 className={css.cst_group_title}>League Table</h3>
                        <GccTableInfo />
                    </div>
                    {renderGccStandingsTable(league, playingIds)}
                    <div className={css.gcc_zone_legend}>
                        <span><i className={css.gcc_row_qf_done} /> Quarterfinals</span>
                        <span><i className={css.gcc_row_po_done} /> Knockout Play-offs</span>
                        <span><i className={css.cst_row_eliminated} /> Out</span>
                        <span><FaCheck size={11} color="#2e7d32" /><FaCheck size={11} color="#a07800" /> Clinched</span>
                        <span><FaXmark size={12} color="#be3939" /> Eliminated</span>
                    </div>
                </div>

                <div className={css.gcc_matchdays}>
                    {(league.matchdays || []).map((day, dayIndex) => (
                        <div key={dayIndex} className={css.gcc_matchday}>
                            <h4 className={`${css.column_title} ${css.qualifier_column_title}`}>Matchday {dayIndex + 1}</h4>
                            <div className={css.cst_match_column}>
                                {day.map((m, idx) => {
                                    const isClickable = archived
                                        ? m.played
                                        : !isMatchRectLocked && (m.played || canOpenGccLeagueMatch(league, dayIndex, idx));
                                    const highlightClass =
                                        current?.id === m.id ? css.match_current : next?.id === m.id ? css.match_next : "";

                                    return (
                                        <MatchRect
                                            key={m.id}
                                            match={m}
                                            bestOf={GCC_LEAGUE_BEST_OF}
                                            shouldBestOfBeShown={false}
                                            isClickable={isClickable}
                                            isButtonLocked={!archived && isMatchRectLocked}
                                            onClick={() => {
                                                if (!isClickable) return;
                                                if (archived) openArchivedGccLeagueMatchModal(record, dayIndex, idx, m);
                                                else openGccLeagueMatchModal(m.id, false);
                                            }}
                                            className={highlightClass}
                                            dataIdx={idx + 1}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderGccPage = () => {
        const showingKnockout = viewPhase === "playoffs" && isGccKnockout;
        const champion = tournamentResults?.kind === "gcc" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;

        return (
            <div className={css.cst_page} style={{ paddingBottom: 16 }}>
                {isGccKnockout
                    ? renderPhaseNav([
                        { id: "playoffs", label: "Knockout Stage" },
                        { id: "gccLeague", label: "League Phase" },
                    ])
                    : null}

                {showEndButtons ? null : (
                    <NeededSpot>
                        <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                        <span className={css.points}>
                            <CountUp
                                start={0}
                                duration={1.2}
                                end={neededPickemPoints}
                                key={neededPickemPoints}
                            />
                        <NeededPerkTag value={neededPickemPoints} />
                        </span>
                    </NeededSpot>
                )}

                <div className={css.stage_title} style={{ marginBottom: 0 }}>
                    {gccLabel} | {showingKnockout ? "Knockout Stage" : "League Phase"}
                </div>
                {showEndButtons ? renderEndRow(champion, { chain: true }) : null}

                {showingKnockout ? (
                    <div className={css.playoffs_area} style={{ width: "100%", marginTop: "24px" }}>{renderPlayoffsBracket()}</div>
                ) : (
                    <>
                        <div className={css.info_text} style={{ fontSize: 14, color: "#777", marginBottom: 4, textAlign: "center", maxWidth: 620 }}>
                            Every team plays one team of every Pot. Places 1-4 go straight to the Quarterfinals,
                            places 5-12 play the Knockout Play-offs, places 13-16 are out. Ties in the table are broken
                            by Sets Difference, Rounds Difference and then the opponents&apos; wins.
                        </div>
                        {renderGccLeague(gcc)}
                    </>
                )}
            </div>
        );
    };

    const renderPbsPage = () => {
        const view = PBS_STAGE_TITLES[viewPhase] ? viewPhase : "pbsStage1";
        const champion = tournamentResults?.kind === "pbs" ? tournamentResults.winner : null;
        const showEndButtons = showPickemLine2 && !!champion;
        const isRoundDone = (round) => (playoffs?.[round] || []).length > 0 && playoffs[round].every((m) => m.played);
        const draftRound = pbs?.draft?.round ?? null;

        const entries = [
            (isRoundDone("ro16") || draftRound === "qf" || draftRound === "sf") && { id: "pbsFinals", label: "Finals" },
            (isRoundDone("ro32") || draftRound === "ro16") && { id: "pbsStage2", label: "Stage II" },
            { id: "pbsStage1", label: "Stage I" },
        ].filter(Boolean);

        return (
            <div className={css.cst_page} style={{ paddingBottom: 16 }}>
                {entries.length > 1 ? renderPhaseNav(entries, "98px") : null}

                <div className={css.ecl_header} style={{ padding: "0 0 20px", margin: "0 -24px -20px" }}>
                    <div className={css.stage_title} style={{ marginBottom: 0 }}>
                        {pbsLabel} | {PBS_STAGE_TITLES[view]}
                    </div>
                    {showEndButtons ? renderEndRow(champion) : null}
                    {!showEndButtons ? (
                        <NeededSpot>
                            <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                            <span className={css.points}>
                                <CountUp
                                    start={0}
                                    duration={1.2}
                                    end={neededPickemPoints}
                                    key={neededPickemPoints}
                                />
                            <NeededPerkTag value={neededPickemPoints} />
                            </span>
                        </NeededSpot>
                    ) : null}
                </div>

                <div className={css.playoffs_area} style={{ width: "100%", marginTop: view === "pbsFinals" ? "64px" : "24px" }}>{renderPlayoffsBracket(view)}</div>

                {view === "pbsStage1" ? <PbsDraftSpacer active={!!pbsDraftView?.show} /> : null}
                {pbsDraftView?.show ?? null}
            </div>
        );
    };

    return {
        renderEndRow,
        renderPbsPage,
        renderGccPage,
        renderGccLeague,
        renderPemMainPage,
        renderQualifierPage,
        renderCstPage,
        renderEclPage,
        renderResultsNav,
        getStageTitleForView,
        renderPlayoffsBracket,
        renderSwissBracket,
        renderQualifierTitle,
        renderCstTitle,
        canOpenSwissMatch,
        renderCstGroupStage,
        renderEclBracket,
        renderPemStage1Bracket,
        renderPemGroupBracket,
        renderQualifierBracket,
        renderSkylinesPage,
        renderSkylinesBuilding,
        renderSkylinesSwitch,
        renderPgxPage,
        renderPgxCandidateSection,
        renderPgxInternationalSection,
        renderEssPage,
        renderEssLadders,
        renderEssChallengerSection,
        renderEssFinalsBracket,
        renderSwcPage,
        renderEwcPage,
        renderEwcOqSection,
        renderPremierGroupsPage,
        renderPremierGroupsSection,
        renderPremierShowdownPage,
        renderOpsEventPage,
        renderOpsEventSection,
        renderPremierShowdownSection,
        renderPremierFinalsPage,
        renderPremierFinalsSection,
        renderEwcMainSection,
        renderSwcStormChase,
        renderSwcMainSection,
    };
}
