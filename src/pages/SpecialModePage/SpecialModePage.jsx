import { TournamentNumber } from "./components/TournamentNumber.jsx";
import {
    useMemo,
    useState,
    useEffect,
    useLayoutEffect,
    useRef,
    useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import css from "./SpecialModePage.module.css";
import Header from "../../components/Header/Header.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import toast, { setCommentaryMuted } from "./logic/renderSafeToast.js";
import { SERIES_ACTIONS } from "../../../assets/constants.js";
import Lenis from "lenis";
import "./logic/storageUsageLog.js";
import { copyBracketStages, advanceBracket, getMatchLoserTeam, getMatchWinnerTeam } from "./logic/brackets.js";
import { TIE_BANNER_COLOR, TIE_BANNER_GRADIENT } from "./logic/breakdownStyles.js";
import { makeColorSequence, buildTournamentColorPool, lightenHex, darkenHex } from "./logic/colors.js";
import {
    CST_GROUPS,
    CST_PLAYOFFS_BEST_OF,
    getCstGroupMatches,
    cstGroupMatchPoints,
    CST_TIE_SCORE,
    isCstGroupStageFinished,
    buildCstPlayoffs,
    CST_BIG_STAGE_SCALE,
    splitCstGroups,
    buildCstGroupStage,
    getRandomCstNeededPickemPoints,
} from "./logic/cst.js";
import { isNativeScrollArea } from "./logic/dom.js";
import {
    GCC_LEAGUE_BEST_OF,
    GCC_KNOCKOUT_BEST_OF,
    buildGccLeague,
    buildGccKnockout,
    findGccLeagueMatch,
    gccLeagueMatchPoints,
    getGccLeagueMatches,
    getGccPlaces,
    getRandomGccNeededPickemPoints,
    isGccLeagueFinished,
    GCC_LEAGUE_MATCH_COUNT,
} from "./logic/gcc.js";
import {
    buildGplSeeds,
    getRandomGplNeededPickemPoints,
    GPL_PLAYOFFS_BIG_STAGE,
    GPL_SWISS_CLEAR_GAINS,
    GPL_SWISS_MATCH_COUNT,
} from "./logic/gpl.js";
import {
    isSingleEclStage,
    getBestOfForEcl,
    ECL_PICKEM_ROUNDS,
    getEclMatches,
    eclMatchPoints,
    ECL_STAGE_ORDER,
    ECL_BIG_STAGE_GAINS,
    ECL_ROUTES,
    getEclResults,
    buildEclBracket,
    getRandomEclNeededPickemPoints,
    getEclPlaces,
    getEclStakeTexts,
} from "./logic/ecl.jsx";
import {
    SKYLINES_TYPE_ID,
    SKYLINES_ROOF,
    SKYLINES_BLOCKS,
    SKYLINES_FIRST_PLACE,
    SKYLINES_TEAM_COUNT,
    SKYLINES_ROUND_COUNT,
    SKYLINES_BIG_STAGE_GAINS,
    SKYLINES_PICKEM_ROUNDS,
    buildSkylines,
    buildSkylinesRound,
    buildSkylinesRooftop,
    getSkylinesNextFloors,
    isSkylinesRoundFinished,
    isSkylinesBlockFinished,
    locateSkylinesMatch,
    updateSkylinesMatch,
    advanceSkylinesFloor,
    advanceSkylinesRooftop,
    findCurrentSkylinesMatch,
    getSkylinesPickem,
    getSkylinesPlaces,
    skylinesMatchPoints,
    getBestOfForSkylines,
    getSkylinesStakeTexts,
    getSkylinesTargetFloor,
    getRandomSkylinesNeededPickemPoints,
} from "./logic/skylines.jsx";
import {
    PGX_GM_TYPE_ID,
    PGX_IM_TYPE_ID,
    PGX_CM_TYPE_ID,
    PGX_SWISS_FORMAT,
    PGX_CM_GROUPS,
    PGX_CM_BIG_STAGE_GAINS,
    PGX_CM_PICKEM_ROUNDS,
    PGX_IM_PICKEM_ROUNDS,
    PGX_GM_PLAYOFFS_BIG_STAGE,
    pickPgxCity,
    rememberPgxCity,
    buildPgxSeeds,
    buildPgxCandidate,
    buildPgxGroups,
    buildPgxDeciders,
    getPgxPlayInWinners,
    getPgxDeciderWinners,
    isPgxPlayInFinished,
    isPgxGroupsFinished,
    isPgxDecidersFinished,
    getBestOfForPgxCandidate,
    getPgxCandidateMatches,
    locatePgxCandidateMatch,
    updatePgxCandidateMatch,
    advancePgxCandidate,
    pgxCandidateMatchPoints,
    getPgxCandidateStakeTexts,
    getPgxCandidatePlaces,
    getRandomPgxNeededPickemPoints,
    buildPgxInternational,
    isPgxEntryFinished,
    buildPgxImBracket,
    getBestOfForPgxInternational,
    getPgxInternationalMatches,
    locatePgxInternationalMatch,
    updatePgxInternationalMatch,
    pgxInternationalMatchPoints,
    getPgxInternationalStakeTexts,
    getPgxInternationalPlaces,
    getPgxInternationalResults,
    PGX_CM_QUALIFIER_COUNT,
} from "./logic/pgx.jsx";
import {
    ESS_TYPE_ID,
    ESS_CH_TYPE_ID,
    ESS_LQ_TYPE_ID,
    ESS_LADDERS,
    ESS_CH_GROUPS,
    ESS_LQ_BIG_STAGE_GAINS,
    ESS_LQ_PICKEM_ROUNDS,
    ESS_CH_BIG_STAGE_GAINS,
    ESS_CH_PICKEM_ROUNDS,
    ESS_FINAL_STAGE_ORDER,
    ESS_FINAL_BIG_STAGE_GAINS,
    ESS_FINAL_PICKEM_ROUNDS,
    buildEssSeeds,
    buildEssLadderQualifier,
    locateEssLadderMatch,
    updateEssLadderMatch,
    advanceEssLadder,
    isEssLadderQualifierFinished,
    getEssLadderQualifiers,
    getEssLadderMatches,
    getEssLadderPlaces,
    essLadderMatchPoints,
    essLadderPickemBand,
    getEssLadderPickemTotals,
    getEssLadderStakeTexts,
    getBestOfForEssLadder,
    buildEssChallenger,
    buildEssChPlayoffs,
    locateEssChallengerMatch,
    updateEssChallengerMatch,
    advanceEssChallenger,
    isEssChGroupsFinished,
    isEssChPlayoffsFinished,
    getEssChQualifiers,
    getEssChSemifinalLosers,
    getEssChallengerMatches,
    getEssChallengerPlaces,
    essChallengerMatchPoints,
    getEssChallengerStakeTexts,
    getBestOfForEssChallenger,
    buildEssFinals,
    locateEssFinalMatch,
    updateEssFinalMatch,
    advanceEssFinal,
    isEssFinalFinished,
    getEssFinalMatches,
    getEssFinalResults,
    getEssFinalPlaces,
    essFinalMatchPoints,
    getEssFinalStakeTexts,
    getBestOfForEssFinal,
    isSingleEssFinalStage,
    getRandomEssNeededPickemPoints,
    ESS_LQ_QUALIFIER_COUNT,
    ESS_CH_QUALIFIER_COUNT,
} from "./logic/ess.jsx";
import {
    SWC_TYPE_ID,
    SWC_SC_TYPE_ID,
    SWC_GROUPS,
    SWC_SC_BIG_STAGE_GAINS,
    SWC_SC_PICKEM_ROUNDS,
    SWC_MAIN_BIG_STAGE_GAINS,
    SWC_MAIN_PICKEM_ROUNDS,
    buildSwcSeeds,
    buildSwcStormChase,
    locateSwcScMatch,
    updateSwcScMatch,
    advanceSwcStormChase,
    isSwcStormChaseFinished,
    getSwcScQualifiers,
    getSwcScMatches,
    getSwcScPlaces,
    swcScMatchPoints,
    getSwcScStakeTexts,
    getBestOfForSwcStormChase,
    buildSwcMain,
    buildSwcPlayoffs,
    locateSwcMainMatch,
    updateSwcMainMatch,
    advanceSwcMain,
    isSwcGroupsFinished,
    isSwcMainFinished,
    getSwcMainMatches,
    getSwcMainResults,
    getSwcMainPlaces,
    swcMainMatchPoints,
    getSwcMainStakeTexts,
    getBestOfForSwcMain,
    getRandomSwcNeededPickemPoints,
    isSingleSwcStage,
    SWC_SC_QUALIFIER_COUNT,
} from "./logic/swc.jsx";
import {
    EWC_TYPE_ID,
    EWC_OQ_TYPE_ID,
    EWC_OQ_BIG_STAGE_GAINS,
    EWC_OQ_PICKEM_ROUNDS,
    EWC_MAIN_BIG_STAGE_GAINS,
    EWC_MAIN_PICKEM_ROUNDS,
    buildEwcSeeds,
    buildEwcOpenQualifier,
    progressEwcOpenQualifier,
    locateEwcOqMatch,
    updateEwcOqMatch,
    advanceEwcOq,
    getEwcOqMatches,
    getEwcOqPlaces,
    ewcOqMatchPoints,
    getEwcOqStakeTexts,
    getBestOfForEwcOq,
    buildEwcMain,
    buildEwcPlayoffs,
    locateEwcMainMatch,
    updateEwcMainMatch,
    advanceEwcMain,
    isEwcGroupsFinished,
    isEwcMainFinished,
    getEwcMainMatches,
    getEwcMainResults,
    getEwcMainPlaces,
    ewcMainMatchPoints,
    getEwcMainStakeTexts,
    getBestOfForEwcMain,
    getRandomEwcNeededPickemPoints,
    isSingleEwcStage,
    getEwcEliminatedTeam,
    getEwcDefeatedBy,
    latestEwcRecordBefore,
    ewcStageLabel,
    buildEwcTrophiesByTeam,
    EWC_GROUPS,
} from "./logic/ewc.jsx";
import {
    premierGroupsSeeds,
    buildPremierGroups,
    buildPremierShowdown,
    premierShowdownField,
    buildPremierFinals,
    premierFinalField,
    premierWorldField,
    PMS_FINAL_PICKEM_ROUNDS,
    PM_WORLD_PICKEM_ROUNDS,
    premierOpsOf,
    premierMatchNumberOf,
    isPremierEventType as isPremierType,
    premierTypeOfEvent,
    getRandomPremierNeededPickemPoints,
    PMS_GROUPS_PICKEM_ROUNDS,
    PMS_SHOWDOWN_PICKEM_ROUNDS,
    PMS_GROUPS_BIG_STAGE_GAINS,
} from "./logic/premier.jsx";
import { EWC_LANGUAGES, EWC_MOTTO_EN, ewcHomeOf } from "./logic/ewcHomes.js";
import { EwcPressCeremony, EwcKeyPickScreen } from "./components/EwcCeremonies.jsx";
import EwcKey from "./components/EwcKey.jsx";
import { Tier15Medal } from "./components/Trophies.jsx";
import {
    BASE_ROUNDS_TO_WIN,
    getRandomNeededPickemPoints,
    SECRET_TOAST_ID,
    SECRET_NUM_TWO_TOAST_ID,
    SECRET_NUM_THREE_TOAST_ID,
    MULTIPLIER_MIN,
    MULTIPLIER_MAX,
    BASE_MAX_ROUNDS,
    OT_ROUNDS_TO_WIN,
    OT_MAX_BLOCK,
    ROUND12_TOAST_ID,
    SAVE_FAILED_TOAST_ID,
    EXT_ROUND_FINAL_COMPARE_MS,
    EXT_ROUND_COMMENTARY_DELAY_MS,
    EXT_ROUND_REVEAL_MS,
    OFFICIAL_SWISS_MATCH_COUNT,
    SIMULATE_MINI_MS,
    SIMULATE_IMPORTANT_MINI_MS,
    SIMULATE_INSTANT_BATCH,
} from "./logic/gameConstants.js";
import { readHallOfFame, saveHallTournament as writeHallTournament, deleteHallTournament, sortHallOfFame, hallRecordTime } from "./logic/hallOfFameDb.js";
import { compactPlacings, placingsAtTime } from "./logic/placingsHistory.js";
import { applyPickPerks, pickBonusesOf, pickPerkBreakdown, tallyPickPerks } from "./progress/pickPerks.js";
import { isKnockoutContext, isKnockoutRoundContext, progressStageOf, isSixSevenPoints, SIX_SEVEN_POINTS } from "./progress/progressConfig.js";
import {
    progressApplyNeededPerk as perkNeeded,
    progressUseEventSlot,
    progressBuildPickPerks,
    progressRecallPick,
    progressClearSnapshot,
    progressEnsureSnapshot,
    progressEventFinished,
    progressWithNeededPerk,
    progressMarkSimulated,
    progressNeededPreview,
    progressIsPristine,
    progressOpenSummaryThen,
    progressRestoreSnapshot,
    progressSeriesFinished,
    progressSetNeeded,
    progressTakeSnapshot,
    getProgress,
    progressSetBonusArmed,
    progressSetInsuranceArmed,
    progressCloseSummary,
    progressOpenArena,
    progressPhantomResult,
    progressSetPhantomHost,
    progressTakePhantomSeries,
    subscribeProgress,
} from "./progress/progressStore.js";
import { PHANTOM_ENGINE, PHANTOM_RATING_EDGE, PHANTOM_SERIES_TEAM, canRewatch, eggOf, phantomPair, phantomTurn, withPhantomTape } from "./phantom/phantomQuest.js";
import { overloadMetaOf, seedWithLimits } from "./progress/overload.js";
import { useQuickSim } from "./quickSim/useQuickSim.js";
import { QuickSimControl } from "./quickSim/QuickSimControl.jsx";
import { schedulePristineCapture } from "./progress/resetStorage.js";
import {
    buildPbsSeeds,
    buildPbsSeedsFromTeams,
    buildPbsStatus,
    buildPbsBracket,
    planPbsDraftSteps,
    buildPbsDraftTimeline,
    resolvePbsResult,
    getPbsRoundWinners,
    isPbsRoundFinished,
    getPbsDraftRoundView,
    getPbsStakeTexts,
    getPbsBountyLine,
    getPbsBountyBonus,
    getPbsPlaces,
} from "./logic/pbs.jsx";
import { PBS_BEST_OF, PBS_BIG_STAGE, PBS_NEXT_DRAFT_ROUND, PBS_STAGE_ORDER, getRandomPbsNeededPickemPoints } from "./logic/pbsConfig.js";
import { usePbsDraftClock, clearPbsDraftProgress } from "./logic/pbsDraftClock.js";
import { PbsDraftShow } from "./components/PbsDraftShow.jsx";
import { buildStormdraftClash, getRandomClashNeededPickemPoints, CLASH_FIELD } from "./logic/clash.jsx";
import { buildNorthlightMasters, getRandomNorthlightNeededPickemPoints, NORTHLIGHT_FIELD, NORTHLIGHT_TYPE_ID } from "./logic/northlight.jsx";
import { buildLotusChallenger, buildLotusMain, getRandomLotusChallengerNeededPickemPoints, getRandomLotusNeededPickemPoints, LOTUS_CH_FROM, LOTUS_CH_FIELD, LOTUS_DIRECT, LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID, LOTUS_GROUPS, LOTUS_GROUP_SIZE } from "./logic/lotus.jsx";
import { DEFAULT_CHAIN_PICKER, loadChainPicker, saveChainPicker, toggleChainPick, toggleStepPick, resolveExhibitionPlan, planStartType, planNextStep, chainById, loadExhibitionPlan, saveExhibitionPlan } from "./logic/tournamentChains.jsx";
import { buildEloClash, getRandomEloNeededPickemPoints, ELO_FIELD, FACEOFF_ELO_TYPE_ID } from "./logic/eloClash.jsx";
import { buildFortuneCup, getRandomFortuneNeededPickemPoints, FORTUNE_FIELD, FORTUNE_TYPE_ID } from "./logic/fortune.jsx";
import { buildCompassCrown, getRandomCompassNeededPickemPoints, COMPASS_FIELD, COMPASS_TYPE_ID } from "./logic/compass.jsx";
import { buildClutchIsland, getRandomIslandNeededPickemPoints, ISLAND_FIELD, CLUTCH_ISLAND_TYPE_ID } from "./logic/clutchIsland.jsx";

const OPS_STARTS = {
    [FACEOFF_ELO_TYPE_ID]: { event: "eloMain", field: ELO_FIELD, build: buildEloClash, needed: getRandomEloNeededPickemPoints, withRatings: true },
    [FORTUNE_TYPE_ID]: { event: "fortuneMain", field: FORTUNE_FIELD, build: buildFortuneCup, needed: getRandomFortuneNeededPickemPoints },
    [COMPASS_TYPE_ID]: { event: "compassMain", field: COMPASS_FIELD, build: buildCompassCrown, needed: getRandomCompassNeededPickemPoints },
    [CLUTCH_ISLAND_TYPE_ID]: { event: "islandMain", field: ISLAND_FIELD, build: buildClutchIsland, needed: getRandomIslandNeededPickemPoints },
    [STORMDRAFT_CLASH_TYPE_ID]: { event: "sdClash", field: CLASH_FIELD, build: buildStormdraftClash, needed: getRandomClashNeededPickemPoints },
    [NORTHLIGHT_TYPE_ID]: { event: "nlMain", field: NORTHLIGHT_FIELD, build: buildNorthlightMasters, needed: getRandomNorthlightNeededPickemPoints },
    [LOTUS_TYPE_ID]: { event: "lotusCh", from: LOTUS_CH_FROM, field: LOTUS_CH_FIELD, build: buildLotusChallenger, needed: getRandomLotusChallengerNeededPickemPoints, editionType: LOTUS_TYPE_ID, keep: (sorted) => ({ main: sorted.slice(0, LOTUS_DIRECT) }) },
};
import { isOpsEvent, opsEventOf, opsPointLabelOf } from "./logic/eventKinds.js";
import { knockoutPointLabelOf, playoffsPointLabelOf } from "./logic/pointLabels.js";
import { tensionTierOf } from "./series/tension.js";
import { splitParallelField, parallelBreakReached, parallelBreakPassed, parallelTypeOf } from "./logic/parallel.js";
import { getPemSeriesConfig, isPemSeriesType, pemHudOf, PEM_BIG_PLAYOFFS_BEST_OF, PEM_PLAYOFFS_BEST_OF } from "./logic/pemConfig.js";
import {
    FIVEFOLD_MASTERS_TYPE_ID,
    NIGHTFALL_MASTERS_TYPE_ID,
    FM_GROUP,
    FM_PICKEM_ROUNDS,
    FM_BIG_STAGE_GAINS,
    NIGHTFALL_PLAYOFFS_BEST_OF,
    buildFivefoldMain,
    getFivefoldResults,
    getFivefoldPlaces,
    splitNightfallGroups,
    buildNightfallPlayoffs,
    getNightfallStage1StakeTexts,
} from "./logic/masters.jsx";
import {
    isPemMainPlayoffsKind,
    isSinglePemGroupStage,
    getBestOfForPemGroup,
    PEM_MAIN_GROUPS,
    buildPemMainEventTeams,
    PEM_GROUP_PICKEM_ROUNDS,
    getPemGroupMatches,
    pemGroupMatchPoints,
    PEM_GROUP_STAGE_ORDER,
    PEM_GROUP_QUALIFYING_STAGES,
    advancePemGroupBracket,
    isPemGroupStageFinished,
    buildPemPlayoffs,
    buildPemMainGroupStage,
    PEM_BIG_PLAYOFFS_BIG_STAGE,
    PEM_PLAYOFFS_BIG_STAGE,
    getRandomPemNeededPickemPoints,
    getPemGroupStakeTexts,
    pemGroupStageOrderOf,
    pemMainGroupsOf,

} from "./logic/pemSeries.jsx";
import {
    isSinglePemStage1Stage,
    getBestOfForPemStage1,
    buildPemStage1Teams,
    PEM_STAGE1_PICKEM_ROUNDS,
    getPemStage1Matches,
    pemStage1MatchPoints,
    PEM_STAGE1_STAGE_ORDER,
    PEM_STAGE1_QUALIFYING_STAGES,
    advancePemStage1Bracket,
    isPemStage1Finished,
    buildPemBigStage2Teams,
    buildPemStage1,
    getPemStage1StakeTexts,
    pemStage1GroupsOf,

    NIGHTFALL_GROUP_PICKEM_ROUNDS,
} from "./logic/pemStage1.jsx";
import { loadTeamPlacings, EMPTY_TEAM_PLACINGS, saveTeamPlacings } from "./logic/placings.jsx";
import { PGX_PLAYOFFS_BEST_OF, getBestOfForPlayoffs, buildPlayoffsBracket, buildGplPlayoffs, buildOfficialPlayoffs, buildPgxPlayoffs, canOpenPlayoffsMatch } from "./logic/playoffs.js";

const OFFICIAL_PLAYOFFS_POINTS_BEST_OF = { ro16: 5, qf: 5, sf: 7, thirdPlace: 7, gf: 9 };
import {
    isSingleQualifierStage,
    getBestOfForQualifier,
    QUALIFIER_GROUPS,
    buildPemSeeds,
    splitQualifierGroups,
    buildQualifier,
    getRandomQualifierNeededPickemPoints,
    QUALIFIER_PICKEM_ROUNDS,
    getQualifierMatches,
    qualifierMatchPoints,
    QUALIFIER_STAGE_ORDER,
    QUALIFIER_QUALIFYING_STAGES,
    QUALIFIER_ELIMINATION_STAGES,
    advanceQualifierBracket,
    isQualifierFinished,
    getQualifierGroupQualifiers,
    getQualifierStakeTexts,
    isByeOpeningBracket,
    PLAY_IN_GROUP,
    PLAY_IN_STAGE,
    buildOpenQualifier,
    getOpenQualifierEntrants,
    getRandomOpenQualifierNeededPickemPoints,
    isPlayInFinished,
    placePlayInWinner,
    copyQualifierBracket,
    resolveQualifierByes,
    getQualifierRoundTotals,
    OPEN_QUALIFIER_SPOTS,
} from "./logic/qualifier.jsx";
import { applyRatings, applyTieRatings, pullRatingsToAverage, SEASON_RATING_PULL } from "./logic/ratings.js";
import { setStartMinis, defaultSeriesState, buildExtendedRoundWinnerList, buildExtendedRoundDetails, round2, encodeMiniRound, buildSeriesRoundKey, getLiveSetResult, getSetResultWinner } from "./logic/series.js";
import { mirrorSetHistory, mirrorSeriesState, mirrorRoundLog, mirrorDeep } from "./logic/matchSides.js";
import { isFreshPemSeries } from "./series/hud/pemHud.js";
import {
    resetBattleExperience,
    pullStatsTowardStart,
    buildMatchStatContext,
    resolveSetConclusion,
    resolveSeriesEndStats,
    STAT_ACTIVATION_VERSION,
    resolveSeriesTieStats,
    getMatchWinPrediction,
} from "./logic/statActivation.js";
import {
    resolveRollEdge,
    applyOtStaminaPenaltyAttempt,
    computeClutchRoundFlag,
    resolveRoundConclusion,
    applyOtStaminaRoundResult,
    otherSide,
    buildStoredUpsetMeta,
    bumpStat,
} from "./logic/statEffects.js";
import { DEFAULT_STATS_PANELS_STATE, ROUND_LOG_LS_KEY, TEAM_PLACINGS_LS_KEY } from "./logic/storageKeys.js";
import { parseSave, stringifySave } from "./logic/savePacking.js";
import { clearPageState, hasPageState, readPageState, savePageState } from "./logic/pageStateStore.js";
import { conditionAfterRound, conditionAfterSet, conditionContextOf, conditionOf, encodeConditionBadges } from "./logic/condition.js";
import { buildTrophyCases } from "./logic/trophyCase.js";
import { OFFICIAL_TYPE_ID, hostOfLink, hostOfRecord, isHostRevealed, markHostRevealed, presetHostCity } from "./logic/hostCities.js";
import { officialHostOf, officialNameOf, lockOfficialHosts, officialHostField } from "./logic/officialHosts.js";
import { planOffseason, applyOffseason } from "./logic/offseason.js";
import { buildPrematchShift, setPrematchSource } from "./logic/prematch.js";
import { prematchMetaOf } from "./logic/prematchEdge.js";
import { HALL_FOCUS_EVENT, setSeasonHallRecords, ensureSeasonState, getSeason, resetSeasons, upgradeSeasonHistory, reconcileSeasonWithRecords, loadSeasonHistory, seasonCancelLive, seasonOpenSummaryThen, seasonRecordSaved, seasonSlotRanking, seasonStartExhibition, seasonEndExhibition, seasonStartSlot, seasonOffseasonDue, seasonMarkOffseason, seasonSlotResting, seasonTagRecord } from "./logic/seasons.js";
import { getFestive } from "../../festive/festiveState.js";
import { applyTwist } from "../../festive/twists.js";
import { orderRatingsOf, rankingTeamsOf } from "./logic/seasonFields.js";
import { withSeededRandom } from "./logic/seededRandom.js";
import { HostBadge, HostReveal } from "./worldMap/HostCity.jsx";
import {
    getBestOfForSwissNet,
    buildSwissStage,
    getSwissQualified,
    calcSetsToWin,
    tryBuildUnlockedNets,
    isSwissStageFinished,
    GPL_SWISS_FORMAT,
    OFFICIAL_SWISS_FORMAT,
} from "./logic/swiss.js";
import {
    loadRatingsSnapshot,
    buildModalStatsKey,
    loadStatsPanelMemory,
    loadTeamRatings,
    buildLeaderboard,
    loadTournamentNumber,
    saveStatsPanelMemory,
    classifyTeamsForStages,
    saveTournamentNumber,
    saveTeamRatings,
    clearRatingsSnapshot,
    saveRatingsSnapshot,
    saveRestartExtras,
    loadRestartExtras,
    clearRestartExtras,
    toggleStatsPanelEntry,
    loadLastTournamentChanges,
    saveLastTournamentChanges,
    buildTournamentChangesFromHallRecord,
    getTournamentChangesById,
    PLACEMENT_COLORS,
} from "./logic/teamData.js";
import { getAllTeams64, toBaseTeam, uniqById } from "./logic/teams.js";
import {
    loadStatsSnapshot,
    DEFAULT_TEAM_STAT_VALUES,
    loadTeamStats,
    normalizeTeamStats,
    saveTeamStats,
    clearStatsSnapshot,
    saveStatsSnapshot,
} from "./logic/teamStats.js";
import { loadCurrentTournamentType, PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID, CST_TYPE_ID, ECL_TYPE_ID, GPL_TYPE_ID, GCC_TYPE_ID, PBS_TYPE_ID, loadTournamentNumbers, saveTournamentNumbers, getTournamentTypeConfig, pickTournamentType, saveCurrentTournamentType, loadTournamentBans, saveTournamentBans, applyTournamentBan, DEFAULT_TOURNAMENT_BANS, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID } from "./logic/tournamentTypes.jsx";
import { formatTournamentNumber, isCityNamedType, tournamentLabelOf } from "./logic/tournamentNames.js";
import { usePageTitle } from "./logic/pageTitle.js";
import { useSkinMarks } from "./logic/skinMarks.js";
import { getAnniversaryTheme as getTournamentTheme, PICKEM_STEP_MS, PICKEM_PLAYOFF_KEYS, WINNERS_TIMELINE, PODIUM_QUOTES } from "./logic/winnersAndPickem.js";
import { useHallOfFame } from "./hallOfFame/useHallOfFame.js";
import { useLeaderboard } from "./leaderboard/useLeaderboard.js";
import { useHallOfFameManager } from "./hallOfFame/useHallOfFameManager.js";
import { usePlacingsAdmin } from "./leaderboard/usePlacingsAdmin.js";
import { useStatsAdmin } from "./leaderboard/useStatsAdmin.js";
import { useTournamentNumberAdmin } from "./leaderboard/useTournamentNumberAdmin.js";
import { useHallDragScroll } from "./hallOfFame/useHallDragScroll.js";
import { useHallPendingScroll } from "./hallOfFame/useHallPendingScroll.js";
import { HallOfFameView } from "./hallOfFame/HallOfFameView.jsx";
import { ScreenFitContext } from "../../components/FitBox/compact.js";
import { runLenisLoop } from "./logic/lenisLoop.js";
import { LeaderboardView } from "./leaderboard/LeaderboardView.jsx";
import { LeaderboardAdminModals } from "./leaderboard/LeaderboardAdminModals.jsx";
import { createTournamentRenderers } from "./renderers/tournamentRenderers.jsx";
import { skinOf } from "./logic/tournamentSkins.js";
import { SeriesScreen } from "./series/SeriesScreen.jsx";
import { loadGplIntro } from "./series/hud/gplPaper.js";
import { MatchModal } from "./matchModal/MatchModal.jsx";
import { createPortal } from "react-dom";
import { ProfileFloodOverlay } from "./components/TeamHistory.jsx";
import { matchTitleOf, matchSmallLabelOf } from "./logic/matchLabels.js";
import { getBreakdownSet, setBreakdownSet } from "./logic/breakdownSet.js";
import { useGlobalTips } from "./logic/useGlobalTips.js";
import { PAGE_SCROLL_LOCK_EVENT, isPageScrollLocked, registerPageScroller } from "../../components/PageScrollbar/scrollLock.js";
import { useMatchSpotlight, playSpotlight } from "./logic/useMatchSpotlight.js";
import { matchDomKey } from "./logic/matchDomKey.js";
import { holdModalStill } from "./logic/modalSwap.js";
import { buildHallEntries, buildLiveEntries, indexByTeam, matchSignature, teamEntries, teamStatsOf, teamView } from "./logic/teamHistory.js";
import { PickemSummary } from "./screens/PickemSummary.jsx";
import { QualifierWinnersScreen } from "./screens/QualifierWinnersScreen.jsx";
import { WinnersScreen } from "./screens/WinnersScreen.jsx";
import { StartPage } from "./screens/StartPage.jsx";
import { SwissTournamentView } from "./screens/SwissTournamentView.jsx";
import { TournamentIntros } from "./screens/TournamentIntros.jsx";
import { GameControlModals } from "./screens/GameControlModals.jsx";
import { useSettingsOpen } from "../../components/GameShell/activeGame.js";
import { useNewYearShowing } from "../../festive/newYear/midnight.js";
import { useGambleKey, useSecretKeys, useSimulateKey, isSecretUnlocked, useSpecialModeSettings, SECRET_EVENT } from "./logic/settings.js";
import { DEFAULT_CHEAT_DRAFT, CHEAT_SCRIPTS, TIE_SCORE, buildCheatAnchor, getCheatMiniWinner, isCheatFinished, describeCheat, getMiniRoundOdds, getRoundOdds, normalizeCheatDraft, loadCheatDraft, saveCheatDraft } from "./logic/secretCheats.js";
import { trAs } from "../../i18n/translate.js";

const withSixSeven = (record) => {
    const achieved = Number(record?.achievedPickemPoints);
    if (!record || record.pickemSixSeven || !isSixSevenPoints(achieved)) return record;
    record.pickemSixSeven = true;
    record.achievedPickemPoints = achieved + SIX_SEVEN_POINTS;
    record.pickemWon = record.achievedPickemPoints >= (Number(record.neededPickemPoints) || 0);
    return record;
};

const saveHallTournament = (input) => {
    const record = withSixSeven(input);
    progressUseEventSlot(record?.event === "skylines" ? "skylines" : record?.parallel?.role === "twin" ? "twin" : "main");
    const withPerk = progressWithNeededPerk(seasonTagRecord(record));
    progressEventFinished(withPerk);
    const saved = writeHallTournament(withPerk);
    seasonRecordSaved(withPerk);
    return saved;
};

const PRISTINE_CAPTURE_MS = 6000;

const SAVE_DEBOUNCE_MS = 1600;
const SAVE_MAX_WAIT_MS = 4000;
const SAVE_FLUSH_EVENT = "special-mode-save-flush";

function SpecialModePage() {
    useGlobalTips();
    const settings = useSpecialModeSettings();
    const { open: isSettingsOpen } = useSettingsOpen();
    const [freshStart] = useState(() => {
        try {
            return !hasPageState();
        } catch {
            return false;
        }
    });

    useEffect(() => {
        if (!freshStart) return undefined;
        return schedulePristineCapture(PRISTINE_CAPTURE_MS, async () => progressIsPristine() && !(await readHallOfFame()).length);
    }, [freshStart]);

    useGambleKey({
        code: settings.gambleKey,
        hold: settings.holdToGamble,
        proceeds: settings.gambleKeyProceeds,
        enabled: !isSettingsOpen,
    });

    useSimulateKey({
        code: settings.simulateEnabled ? settings.simulateKey : null,
        enabled: !isSettingsOpen,
    });

    useSecretKeys({
        panelCode: isSecretUnlocked(settings) ? settings.secretPanelKey : null,
        leftCode: isSecretUnlocked(settings) ? settings.secretLeftKey : null,
        rightCode: isSecretUnlocked(settings) ? settings.secretRightKey : null,
        enabled: !isSettingsOpen,
    });

    useEffect(() => {
        setCommentaryMuted(!settings.commentaryToasts);
    }, [settings.commentaryToasts]);

    return (
        <SpecialModeContent />
    );
}

function SpecialModeContent() {
    const settingsForSecret = useSpecialModeSettings();
    const secretUnlocked = isSecretUnlocked(settingsForSecret);
    const { smoothScroll, closeWithEscape, fastExtendedRounds, skipPodiumReveal, commentaryToasts, simulateEnabled, simulateMode, simulateSpeed, simulateSlowDown, simulateInstant, simulateInSeries, ewcPressCeremony, skipSeriesEnd, quickSimEnabled } = useSpecialModeSettings();
    const quickSimActiveRef = useRef(false);
    const quickSimApiRef = useRef(null);
    const quickSim = useQuickSim(quickSimApiRef);
    const extRoundPace = fastExtendedRounds ? 0.5 : 1;
    const navigate = useNavigate();
    const allTeams = useMemo(() => getAllTeams64(), []);

    const colorSeq = useMemo(
        () => makeColorSequence(buildTournamentColorPool().map(([, v]) => v)),
        []
    );

    const [showIntro, setShowIntro] = useState(true);
    const [isTournamentPickerOpen, setIsTournamentPickerOpen] = useState(false);
    const [tournamentPicker, setTournamentPicker] = useState(loadChainPicker);
    const [exhibitionPlan, setExhibitionPlan] = useState(loadExhibitionPlan);
    const exhibitionPlanRef = useRef(exhibitionPlan);
    const exhibitionJumpRef = useRef(null);
    const pendingExhibitionRef = useRef(null);
    const updateExhibitionPlan = (plan) => {
        exhibitionPlanRef.current = plan;
        setExhibitionPlan(plan);
        saveExhibitionPlan(plan);
    };
    const [currentTournamentType, setCurrentTournamentType] = useState(loadCurrentTournamentType);
    const [tournamentBans, setTournamentBans] = useState(loadTournamentBans);
    const [showTournamentIntro, setShowTournamentIntro] = useState(false);

    const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);
    const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);

    const [activePhase, setActivePhase] = useState("stage1");

    const [viewPhase, setViewPhase] = useState("stage1");

    const [stage1, setStage1] = useState(null);
    const [stage2, setStage2] = useState(null);
    const [stage3, setStage3] = useState(null);
    const [playoffs, setPlayoffs] = useState(null);

    const [pemSeries, setPemSeries] = useState(null);
    const [qualifier, setQualifier] = useState(null);
    const [qualifierGroupView, setQualifierGroupView] = useState("A");
    const qualifierRef = useRef(qualifier);

    useEffect(() => {
        qualifierRef.current = qualifier;
    }, [qualifier]);

    const isQualifierPhase = activePhase === "qualifier" && !!qualifier;

    const [cst, setCst] = useState(null);
    const cstRef = useRef(cst);

    useEffect(() => {
        cstRef.current = cst;
    }, [cst]);

    const isCstPhase = pemSeries?.event === "cst" && !!cst;
    const isCstPlayoffs = isCstPhase && playoffs?.kind === "cst";

    const [ecl, setEcl] = useState(null);
    const eclRef = useRef(ecl);

    useEffect(() => {
        eclRef.current = ecl;
    }, [ecl]);

    const isEclPhase = pemSeries?.event === "ecl" && !!ecl;

    const [pemStage1, setPemStage1] = useState(null);
    const pemStage1Ref = useRef(pemStage1);

    useEffect(() => {
        pemStage1Ref.current = pemStage1;
    }, [pemStage1]);

    const [pemMain, setPemMain] = useState(null);
    const [pemGroupView, setPemGroupView] = useState("A");
    const pemMainRef = useRef(pemMain);

    useEffect(() => {
        pemMainRef.current = pemMain;
    }, [pemMain]);

    const [gplSeries, setGplSeries] = useState(null);
    const [gcc, setGcc] = useState(null);
    const gccRef = useRef(gcc);

    useEffect(() => {
        gccRef.current = gcc;
    }, [gcc]);

    const isGccPhase = gplSeries?.event === "gcc" && !!gcc;
    const isGccKnockout = isGccPhase && playoffs?.kind === "gcc";
    const isGplMainPhase = gplSeries?.event === "gpl";
    useEffect(() => {
        if (isGplMainPhase) loadGplIntro();
    }, [isGplMainPhase]);

    const [pbs, setPbs] = useState(null);
    const pbsRef = useRef(pbs);

    useEffect(() => {
        pbsRef.current = pbs;
    }, [pbs]);

    const isPbsPhase = !!pbs;

    const [skylines, setSkylines] = useState(null);
    const [skylinesRoundView, setSkylinesRoundView] = useState(0);
    const skylinesRef = useRef(skylines);
    const skylinesScopeRef = useRef(false);
    const skylinesAutoAdvanceRef = useRef(null);

    useEffect(() => {
        skylinesRef.current = skylines;
    }, [skylines]);

    const isSkylinesPhase = activePhase === "skylines" && !!skylines;

    const [pgxSeries, setPgxSeries] = useState(null);
    const [pgxCm, setPgxCm] = useState(null);
    const [pgxIm, setPgxIm] = useState(null);
    const [pgxView, setPgxView] = useState("P");
    const pgxCmRef = useRef(pgxCm);
    const pgxImRef = useRef(pgxIm);

    useEffect(() => {
        pgxCmRef.current = pgxCm;
    }, [pgxCm]);

    useEffect(() => {
        pgxImRef.current = pgxIm;
    }, [pgxIm]);

    const isPgxCmPhase = pgxSeries?.event === "cm" && !!pgxCm;
    const isPgxImPhase = pgxSeries?.event === "im" && !!pgxIm;
    const isPgxMainPhase = pgxSeries?.event === "gm";

    const [essSeries, setEssSeries] = useState(null);
    const [essLq, setEssLq] = useState(null);
    const [essCh, setEssCh] = useState(null);
    const [essFin, setEssFin] = useState(null);
    const [essView, setEssView] = useState("L");
    const essLqRef = useRef(essLq);
    const essChRef = useRef(essCh);
    const essFinRef = useRef(essFin);

    useEffect(() => {
        essLqRef.current = essLq;
    }, [essLq]);

    useEffect(() => {
        essChRef.current = essCh;
    }, [essCh]);

    useEffect(() => {
        essFinRef.current = essFin;
    }, [essFin]);

    const isEssLqPhase = essSeries?.event === "lq" && !!essLq;
    const isEssChPhase = essSeries?.event === "ch" && !!essCh;
    const isEssMainPhase = essSeries?.event === "main" && !!essFin;

    const resetEssState = () => {
        setEssSeries(null);
        setEssLq(null);
        essLqRef.current = null;
        setEssCh(null);
        essChRef.current = null;
        setEssFin(null);
        essFinRef.current = null;
        setEssView("L");
    };

    const [swcSeries, setSwcSeries] = useState(null);
    const [swcSc, setSwcSc] = useState(null);
    const [swcMain, setSwcMain] = useState(null);
    const [swcView, setSwcView] = useState("A");
    const swcScRef = useRef(swcSc);
    const swcMainRef = useRef(swcMain);

    useEffect(() => {
        swcScRef.current = swcSc;
    }, [swcSc]);

    useEffect(() => {
        swcMainRef.current = swcMain;
    }, [swcMain]);

    const isSwcScPhase = swcSeries?.event === "sc" && !!swcSc;
    const isSwcMainPhase = swcSeries?.event === "main" && !!swcMain;

    const resetSwcState = () => {
        setSwcSeries(null);
        setSwcSc(null);
        swcScRef.current = null;
        setSwcMain(null);
        swcMainRef.current = null;
        setSwcView("A");
        resetEwcState();
    };

    const [ewcSeries, setEwcSeries] = useState(null);
    const [ewcOq, setEwcOq] = useState(null);
    const [ewcMain, setEwcMain] = useState(null);
    const [ewcView, setEwcView] = useState("PI");
    const ewcOqRef = useRef(ewcOq);
    const ewcMainRef = useRef(ewcMain);

    useEffect(() => {
        ewcOqRef.current = ewcOq;
    }, [ewcOq]);

    useEffect(() => {
        ewcMainRef.current = ewcMain;
    }, [ewcMain]);

    const [showEwcKeyPick, setShowEwcKeyPick] = useState(false);

    const isEwcOqPhase = ewcSeries?.event === "oq" && !!ewcOq;
    const isEwcMainPhase = ewcSeries?.event === "main" && !!ewcMain;

    function resetEwcState() {
        resetPremierState();
        setEwcSeries(null);
        setEwcOq(null);
        ewcOqRef.current = null;
        setEwcMain(null);
        ewcMainRef.current = null;
        setEwcView("PI");
    }

    const [premierSeries, setPremierSeries] = useState(null);
    const [premierEvent, setPremierEvent] = useState(null);
    const [premierView, setPremierView] = useState("A");
    const premierEventRef = useRef(premierEvent);

    useEffect(() => {
        premierEventRef.current = premierEvent;
    }, [premierEvent]);

    const isPmsGroupsPhase = premierSeries?.event === "groups" && !!premierEvent;
    const isPmsShowdownPhase = premierSeries?.event === "showdown" && !!premierEvent;
    const isPmsFinalPhase = premierSeries?.event === "final" && !!premierEvent;
    const isPmWorldPhase = premierSeries?.event === "world" && !!premierEvent;
    const isPremierPhase = !!premierSeries && !!premierEvent;
    const isOpsEventPhase = isPremierPhase && isOpsEvent(premierSeries?.event);
    const isLotusChPhase = isOpsEventPhase && premierSeries?.event === "lotusCh";
    const premierType = premierTypeOfEvent(premierSeries?.event) ?? "pmsGroups";

    const [opsTwin, setOpsTwin] = useState(null);
    const opsTwinRef = useRef(opsTwin);
    const [opsTwinView, setOpsTwinView] = useState(null);
    const opsTwinSwapDueRef = useRef(false);

    useEffect(() => {
        opsTwinRef.current = opsTwin;
    }, [opsTwin]);

    const isParallelOps = !!opsTwin && !!premierSeries?.parallel && isOpsEventPhase;
    const opsTwinPending = isParallelOps && opsTwin.event?.phase !== "done";
    const eventSlotNow = isSkylinesPhase ? "skylines" : premierSeries?.parallel === "twin" ? "twin" : "main";

    useEffect(() => {
        progressUseEventSlot(eventSlotNow);
    }, [eventSlotNow]);

    function resetPremierState() {
        setPremierSeries(null);
            setOpsTwin(null);
        setPremierEvent(null);
        premierEventRef.current = null;
        setPremierView("A");
    }
    const isSkylinesView = viewPhase === "skylines" && !!skylines;
    const officialPausedStage = isSkylinesPhase ? ["stage1", "stage2", "stage3"][skylines.block] ?? "stage3" : null;

    const pemType = pemSeries?.type ?? PEM_SMALL_TYPE_ID;
    const pemConfig = getPemSeriesConfig(pemType);
    const isPemBigSeries = !!pemSeries && pemConfig.stage1;
    const isFivefoldSeries = !!pemSeries && pemType === FIVEFOLD_MASTERS_TYPE_ID;
    const isNightfallSeries = !!pemSeries && pemType === NIGHTFALL_MASTERS_TYPE_ID;

    const isPemMainPhase = pemSeries?.event === "main" && (!!pemMain || !!pemStage1);
    const isPemPlayoffs = isPemMainPhase && isPemMainPlayoffsKind(playoffs?.kind);

    const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
    const [modalContext, setModalContext] = useState(null);
    const [statsPanelMemory, setStatsPanelMemory] = useState(() => loadStatsPanelMemory());
    const [modalLeftTeam, setModalLeftTeam] = useState(null);
    const [modalRightTeam, setModalRightTeam] = useState(null);
    const [hasChosen, setHasChosen] = useState(false);
    const [simulation, setSimulation] = useState(null);
    const isNewYearShowing = useNewYearShowing();
    const simulationRequestRef = useRef(false);
    const simulationPaceRef = useRef(1);
    const [hasPlayedWinnerAnimation, setHasPlayedWinnerAnimation] = useState(false);

    const [seriesState, setSeriesState] = useState(defaultSeriesState);
    const pressCeremony = seriesState.ewcPress ?? null;
    const [isCalculating, setIsCalculating] = useState(false);
    const [isLocked, setIsLocked] = useState(false);

    const [activeCheat, setActiveCheat] = useState(null);
    const [cheatDraftState, setCheatDraft] = useState(loadCheatDraft);
    const cheatDraft = normalizeCheatDraft(cheatDraftState);
    const [isSecretPanelOpen, setIsSecretPanelOpen] = useState(false);
    const [peekedRoll, setPeekedRoll] = useState(null);
    const peekedRawRef = useRef(null);

    const [neededPickemPoints, setNeededPickemPoints] = useState(() => progressNeededPreview(getRandomNeededPickemPoints()));
    const [finalPickemPoints, setFinalPickemPoints] = useState(0);

    useEffect(() => {
        progressSetNeeded(neededPickemPoints);
    }, [neededPickemPoints]);


    const [guessedCounts, setGuessedCounts] = useState({
        stage1: 0,
        stage2: 0,
        stage3: 0,
        ro16: 0,
        qf: 0,
        sf: 0,
        tpd: 0,
        gf: 0,
    });

    const [showPickemSummary, setShowPickemSummary] = useState(false);
    const [showPickemLine2, setShowPickemLine2] = useState(false);
    const [showPickemResult, setShowPickemResult] = useState(false);

    const [showWinnersScreen, setShowWinnersScreen] = useState(false);
    const [tournamentResults, setTournamentResults] = useState(null);
    const [showWinnerText, setShowWinnerText] = useState(false);
    const [showPodium, setShowPodium] = useState(false);
    const [showProceed, setShowProceed] = useState(false);
    const [winnersText, setWinnersText] = useState("And the Fourth Place is:");

    const [hover, setHover] = useState(false);

    const [teamRatings, setTeamRatings] = useState(() => loadTeamRatings(allTeams));
    const teamRatingsRef = useRef(teamRatings);

    useEffect(() => {
        teamRatingsRef.current = teamRatings;
    }, [teamRatings]);

    const [teamStats, setTeamStats] = useState(() => loadTeamStats(allTeams));
    const teamStatsRef = useRef(teamStats);

    useEffect(() => {
        teamStatsRef.current = teamStats;
    }, [teamStats]);

    const leaderboard = useMemo(() => buildLeaderboard(allTeams, teamRatings), [allTeams, teamRatings]);
    const { rankById } = leaderboard;
    const ratingsSnapshotRef = useRef(loadRatingsSnapshot());
    const statsSnapshotRef = useRef(loadStatsSnapshot());
    const [lastTournamentChanges, setLastTournamentChanges] = useState(loadLastTournamentChanges);

    const [teamPlacings, setTeamPlacings] = useState(() => loadTeamPlacings(allTeams));

    const teamPlacingsRef = useRef(teamPlacings);
    const tournamentSeedsRef = useRef(null);
    const netEntryCounterRef = useRef(1);

    useEffect(() => {
        teamPlacingsRef.current = teamPlacings;
    }, [teamPlacings]);

    const [tournamentNumber, setTournamentNumber] = useState(() => loadTournamentNumber());

    useEffect(() => {
        saveStatsPanelMemory(statsPanelMemory);
    }, [statsPanelMemory]);
    const [tournamentNumbers, setTournamentNumbers] = useState(() => loadTournamentNumbers());

    const [pickemSentenceStep, setPickemSentenceStep] = useState(0);
    const [showPickemAchieved, setShowPickemAchieved] = useState(false);
    const [pickemCountSettled, setPickemCountSettled] = useState(false);
    const [showPickemButtons, setShowPickemButtons] = useState(false);
    const [pickemSummarySeen, setPickemSummarySeen] = useState(false);

    const modalRef = useRef(null);
    const [modalScale, setModalScale] = useState(1);

    const lenisRef = useRef(null);
    const hallManagerScrollRef = useRef(null);
    const smoothScrollRef = useRef(smoothScroll);

    useEffect(() => {
        smoothScrollRef.current = smoothScroll;
        if (lenisRef.current) lenisRef.current.options.smoothWheel = smoothScroll;
    }, [smoothScroll]);

    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.8,
            smoothWheel: smoothScrollRef.current,
            prevent: (node) => node === hallManagerScrollRef.current || isNativeScrollArea(node),
        });

        lenisRef.current = lenis;

        const endLoop = runLenisLoop(lenis);

        const onLock = () => (isPageScrollLocked() ? lenis.stop() : lenis.start());
        window.addEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
        const unregister = registerPageScroller(lenis);
        onLock();

        return () => {
            window.removeEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
            unregister();
            endLoop();
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    const hall = useHallOfFame();
    const {
        selectedHallMatch,
        isHallOfFameOpen,
        setSelectedHallMatch,
        setHallOfFame,
        setIsHallOfFameOpen,
        hallOfFame,
        hallTeamSortMode,
        setSelectedHallTournament,
        hallPendingScroll,
        selectedHallTournament,
        setHallPendingScroll,
    } = hall;
    const leaderboardState = useLeaderboard({
        leaderboard,
        allTeams,
        teamRatings,
        teamPlacings,
        teamStats,
        lenisRef,
        tournamentResults,
        hallOfFame,
        pickemSummarySeen,
    });
    const { isLeaderboardOpen, setIsLeaderboardOpen, setLeaderboardStatsTab } = leaderboardState;

    useEffect(() => {
        setSeasonHallRecords(hallOfFame);
    }, [hallOfFame]);

    useEffect(() => {
        const onFocus = () => {
            setSelectedHallMatch(null);
            hall.setSelectedHallTournament(null);
            setIsHallOfFameOpen(true);
        };
        window.addEventListener(HALL_FOCUS_EVENT, onFocus);
        return () => window.removeEventListener(HALL_FOCUS_EVENT, onFocus);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (getSeason()) {
            loadSeasonHistory()
                .then(() => readHallOfFame())
                .then((records) => {
                    reconcileSeasonWithRecords(records);
                    upgradeSeasonHistory(records);
                })
                .catch(() => {});
            return undefined;
        }
        let cancelled = false;
        loadSeasonHistory()
            .then(() => readHallOfFame())
            .then((records) => {
                if (cancelled || getSeason()) return;
                let liveTypeId = null;
                try {
                    const saved = JSON.parse(readPageState() || "null");
                    if (saved && saved.showIntro === false && !saved.tournamentResults) liveTypeId = loadCurrentTournamentType();
                } catch {
                    liveTypeId = null;
                }
                ensureSeasonState({ records, liveTypeId });
            })
            .catch((error) => console.warn("The season could not be prepared:", error));
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const isTournamentLive = !showIntro && !tournamentResults;
        if (lastTournamentChanges !== undefined || isTournamentLive || !hallOfFame.length) return;
        const derived = buildTournamentChangesFromHallRecord(hallOfFame[0], teamRatingsRef.current);
        if (!derived) return;
        setLastTournamentChanges(derived);
        saveLastTournamentChanges(derived);
    }, [hallOfFame, lastTournamentChanges, showIntro, tournamentResults]);

    const tournamentChangesById = useMemo(
        () => getTournamentChangesById(allTeams, lastTournamentChanges),
        [allTeams, lastTournamentChanges]
    );
    const ewcTrophiesByTeam = useMemo(() => buildEwcTrophiesByTeam(hallOfFame), [hallOfFame]);
    const trophyCases = useMemo(() => buildTrophyCases(hallOfFame), [hallOfFame]);
    const hallManager = useHallOfFameManager({ allTeams, hallTeamSortMode, teamRatings, rankById, hallOfFame, setHallOfFame, setSelectedHallTournament });
    const placingsAdmin = usePlacingsAdmin({
        teamPlacings,
        isLeaderboardOpen,
        setLeaderboardStatsTab,
        allTeams,
        setTeamPlacings,
        setTeamRatings,
        teamRatingsRef,
        leaderboard,
        teamRatings,
    });
    const {
        isAddPlacingsCodeModalOpen,
        isAddPlacingsModalOpen,
        isAddPlacingsFinalModalOpen,
        isRemovePlacingsCodeModalOpen,
        isRemovePlacingsModalOpen,
        isRemovePlacingsFinalModalOpen,
        handleAddPlacingsClick,
        handleRemovePlacingsClick,
        hasAnyPlacings,
        setSelectedPlacingTeamIds,
        allTeamIds,
    } = placingsAdmin;
    const statsAdmin = useStatsAdmin({
        allTeams,
        setTeamRatings,
        teamRatingsRef,
        setTeamPlacings,
        teamPlacingsRef,
        setTeamStats,
        teamStatsRef,
        setTournamentNumber,
        setTournamentNumbers,
        resetTournamentBans: () => {
            setTournamentBans(DEFAULT_TOURNAMENT_BANS);
            saveTournamentBans(DEFAULT_TOURNAMENT_BANS);
            resetSeasons();
        },
        ratingsSnapshotRef,
        statsSnapshotRef,
        resetTournamentStateWithSeeds: (...args) => resetTournamentStateWithSeeds(...args),
        teamStats,
        rankById,
        teamRatings,
    });
    const {
        isScoreBoardResetModalOpen,
        isScoreBoardResetConfirmModalOpen,
        isStatsAdminModalOpen,
        setIsScoreBoardResetModalOpen,
    } = statsAdmin;
    const tournamentNumberAdmin = useTournamentNumberAdmin({ getTypeNumber: (...args) => getTypeNumber(...args), setTypeNumber: (...args) => setTypeNumberByAdmin(...args) });
    const {
        isTournamentNumberCodeModalOpen,
        isTournamentNumberTypeModalOpen,
        isTournamentNumberModalOpen,
        isTournamentNumberFinalModalOpen,
    } = tournamentNumberAdmin;
    const hallDrag = useHallDragScroll();


    const getStageObj = (key) => {
        if (key === "stage1") return stage1;
        if (key === "stage2") return stage2;
        if (key === "stage3") return stage3;
        return null;
    };

    const currentModalMatch = useMemo(() => {
        if (!modalContext) return null;

        if (modalContext.isArchivedHallOfFame) {
            return selectedHallMatch?.match || null;
        }

        if (modalContext.type === "swiss") {
            const stg = getStageObj(modalContext.stageKey);
            if (!stg) return null;
            const arr = stg.matchesByNet[modalContext.net] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "playoffs") {
            if (!playoffs) return null;
            const arr = playoffs[modalContext.stage] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "qualifier") {
            const arr = qualifier?.[modalContext.group]?.[modalContext.stage] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "cstGroup") {
            const arr = cst?.[modalContext.group]?.matches || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "pemGroup") {
            const arr = pemMain?.[modalContext.group]?.[modalContext.stage] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "ecl") {
            const arr = ecl?.[modalContext.stage] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "pemStage1") {
            const arr = pemStage1?.[modalContext.group]?.[modalContext.stage] || [];
            return arr.find((m) => m.id === modalContext.matchId) || null;
        }

        if (modalContext.type === "skyline") {
            return locateSkylinesMatch(skylines, modalContext.matchId)?.match ?? null;
        }

        if (modalContext.type === "pgxCm") {
            return locatePgxCandidateMatch(pgxCm, modalContext.matchId)?.match ?? null;
        }

        if (modalContext.type === "pgxIm") {
            return locatePgxInternationalMatch(pgxIm, modalContext.matchId)?.match ?? null;
        }

        if (modalContext.type === "essLq") return locateEssLadderMatch(essLq, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "essCh") return locateEssChallengerMatch(essCh, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "essFin") return locateEssFinalMatch(essFin, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "swcSc") return locateSwcScMatch(swcSc, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "swcMain") return locateSwcMainMatch(swcMain, modalContext.matchId)?.match ?? null;
        if (isPremierType(modalContext.type)) return premierOpsOf(modalContext.type).locate(premierEvent, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "ewcOq") return locateEwcOqMatch(ewcOq, modalContext.matchId)?.match ?? null;
        if (modalContext.type === "ewcMain") return locateEwcMainMatch(ewcMain, modalContext.matchId)?.match ?? null;

        if (modalContext.type === "gccLeague") {
            return findGccLeagueMatch(gcc, modalContext.matchId)?.match || null;
        }

        return null;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modalContext, stage1, stage2, stage3, playoffs, qualifier, cst, ecl, pemStage1, pemMain, gcc, skylines, pgxCm, pgxIm, essLq, essCh, essFin, swcSc, swcMain, ewcOq, ewcMain, premierEvent, selectedHallMatch]);

    const modalBestOf = useMemo(() => {
        if (!modalContext) return null;
        if (modalContext.type === "swiss") return getBestOfForSwissNet(modalContext.net, modalContext.stageKey, modalContext.format);
        if (modalContext.type === "gccLeague") return GCC_LEAGUE_BEST_OF;
        if (modalContext.type === "qualifier") return getBestOfForQualifier(modalContext.stage, modalContext.owner);
        if (modalContext.type === "pemGroup") return getBestOfForPemGroup(modalContext.stage, modalContext.group);
        if (modalContext.type === "ecl") return getBestOfForEcl(modalContext.stage);
        if (modalContext.type === "skyline") return getBestOfForSkylines(modalContext.stage, modalContext.floor);
        if (modalContext.type === "pgxCm") return getBestOfForPgxCandidate(modalContext.stage);
        if (modalContext.type === "pgxIm") return getBestOfForPgxInternational(modalContext.stage);
        if (modalContext.type === "essLq") return getBestOfForEssLadder(modalContext.stage);
        if (modalContext.type === "essCh") return getBestOfForEssChallenger(modalContext.stage);
        if (modalContext.type === "essFin") return getBestOfForEssFinal(modalContext.stage);
        if (modalContext.type === "swcSc") return getBestOfForSwcStormChase(modalContext.stage);
        if (modalContext.type === "swcMain") return getBestOfForSwcMain(modalContext.stage);
        if (isPremierType(modalContext.type)) return premierOpsOf(modalContext.type).bestOf(modalContext.stage);
        if (modalContext.type === "ewcOq") return getBestOfForEwcOq(modalContext.stage);
        if (modalContext.type === "ewcMain") return getBestOfForEwcMain(modalContext.stage);
        if (modalContext.type === "pemStage1") return getBestOfForPemStage1(modalContext.stage);
        if (modalContext.type === "cstGroup") return 1;
        return getBestOfForPlayoffs(modalContext.stage, modalContext.kind);
    }, [modalContext]);
    const isBo1Modal = modalBestOf === 1;

    const getModalSidesView = (match, isBo1) => {
        if (!match) {
            return {
                leftTeam: null,
                rightTeam: null,
                sets: [],
                pickIsRight: false,
                displayLeft: null,
                displayRight: null,
                didUserWin: false,
                leftIsPick: false,
                rightIsPick: false,
                winnerIsLeft: false,
                winnerIsRight: false,
                leftIsLoser: false,
                rightIsLoser: false,
            };
        }

        const slotA = match.slotA || null;
        const slotB = match.slotB || null;

        const pickIsRight = !!match.pickTeamId && !!slotA && !!slotB && match.pickTeamId === slotB.id;
        const sets = pickIsRight ? mirrorSetHistory(match.setHistory) : match.setHistory ?? [];

        const leftTeam = slotA;
        const rightTeam = slotB;

        const bo1History =
            isBo1 && sets.length
                ? sets[0]
                : null;

        const bo1MapScore = bo1History
            ? {
                left: bo1History.wins,
                right: bo1History.losses,
            }
            : null;

        const bo1Tiebreak =
            bo1History?.extendedRounds?.penalties
                ? {
                    type: "Pens",
                    left: bo1History.extendedRounds.penalties.leftScore,
                    right: bo1History.extendedRounds.penalties.rightScore,
                }
                : bo1History?.extendedRounds
                    ? (() => {
                        const winners = buildExtendedRoundWinnerList(bo1History.extendedRounds);

                        let left = 0;
                        let right = 0;

                        winners.forEach((w) => {
                            if (w.winner === "left") left++;
                            else if (w.winner === "right") right++;
                        });

                        return left || right
                            ? {
                                type: "ERs",
                                left,
                                right,
                            }
                            : null;
                    })()
                    : null;

        const displayLeft = bo1MapScore?.left ?? match.scoreLeft;
        const displayRight = bo1MapScore?.right ?? match.scoreRight;

        const didUserWin =
            !!match.played &&
            !!match.pickTeamId &&
            !!match.winnerTeamId &&
            match.pickTeamId === match.winnerTeamId;

        const leftIsPick = !!match.pickTeamId && leftTeam && match.pickTeamId === leftTeam.id;
        const rightIsPick = !!match.pickTeamId && rightTeam && match.pickTeamId === rightTeam.id;

        const winnerIsLeft = !!match.winnerTeamId && leftTeam && match.winnerTeamId === leftTeam.id;
        const winnerIsRight = !!match.winnerTeamId && rightTeam && match.winnerTeamId === rightTeam.id;

        const leftIsLoser = !!match.loserTeamId && leftTeam && match.loserTeamId === leftTeam.id;
        const rightIsLoser = !!match.loserTeamId && rightTeam && match.loserTeamId === rightTeam.id;

        return {
            leftTeam,
            rightTeam,
            sets,
            pickIsRight,
            displayLeft,
            displayRight,
            bo1Tiebreak,
            didUserWin,
            leftIsPick,
            rightIsPick,
            winnerIsLeft,
            winnerIsRight,
            leftIsLoser,
            rightIsLoser,
        };
    };

    const {
        displayLeft: modalScoreLeft,
        displayRight: modalScoreRight,
    } = getModalSidesView(
        currentModalMatch,
        isBo1Modal
    );

    const playedSets = isBo1Modal
        ? 1
        : (modalScoreLeft ?? 0) + (modalScoreRight ?? 0);

    useLayoutEffect(() => {
        const updateScale = () => {
            if (!modalRef.current) return;

            const modalHeight = modalRef.current.offsetHeight;
            const availableHeight = window.innerHeight * 0.95;

            setModalScale(
                modalHeight > availableHeight
                    ? availableHeight / modalHeight
                    : 1
            );
        };

        updateScale();

        window.addEventListener("resize", updateScale);
        return () => window.removeEventListener("resize", updateScale);
    }, [playedSets, currentModalMatch]);

    const lastToastTime = useRef(0);

    const roundLogRef = useRef(
        (() => {
            try {
                const raw = localStorage.getItem(ROUND_LOG_LS_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        })()
    );

    const persistRoundLog = () => {
        try {
            localStorage.setItem(ROUND_LOG_LS_KEY, JSON.stringify(roundLogRef.current));
        } catch {
            /* ignore */
        }
    };

    const logRound = (entry) => {
        const list = roundLogRef.current;
        if (list.some((e) => e.key === entry.key)) return;
        list.push(entry);
        persistRoundLog();
    };

    const clearRoundLog = () => {
        roundLogRef.current = [];
        try {
            localStorage.removeItem(ROUND_LOG_LS_KEY);
        } catch {
            /* ignore */
        }
    };

    useEffect(() => () => setBreakdownSet(null), []);


    const navRef = useRef(null);

    const [indicator, setIndicator] = useState({
        top: 0,
        height: 0,
    });

    const updateResultsIndicator = useCallback(() => {
        const nav = navRef.current;
        if (!nav) return;

        const active = nav.querySelector("[data-results-active='true']");
        const rect = active?.getBoundingClientRect();
        const next = rect
            ? { top: rect.top - nav.getBoundingClientRect().top, height: rect.height }
            : { top: 0, height: 0 };

        setIndicator((prev) => (Math.abs(prev.top - next.top) < 0.5 && Math.abs(prev.height - next.height) < 0.5 ? prev : next));
    }, []);

    const attachNav = useCallback((node) => {
        navRef.current = node;
        if (node) requestAnimationFrame(updateResultsIndicator);
    }, [updateResultsIndicator]);

    useEffect(() => {
        if (!navRef.current) return undefined;
        const frame = requestAnimationFrame(updateResultsIndicator);
        return () => cancelAnimationFrame(frame);
    });

    useEffect(() => {
        updateResultsIndicator();

        const handleResize = () => updateResultsIndicator();

        window.addEventListener("resize", handleResize);

        return () =>
            window.removeEventListener("resize", handleResize);
    }, [updateResultsIndicator]);

    const isSeriesActive = seriesState.active;
    const isLeaderboardButtonShown = showIntro || showPickemLine2 || !!tournamentResults;

    const lastPlayedCstGroupRef = useRef(null);

    const isBracketPageVisible =
        !showIntro &&
        !showTournamentIntro &&
        !isSeriesActive &&
        !showPickemSummary &&
        !showWinnersScreen &&
        !isHallOfFameOpen &&
        !isLeaderboardOpen;

    const pbsDraft = pbs?.draft ?? null;
    const pbsDraftPlan = pbsDraft?.plan ?? null;
    const pbsDraftTimeline = useMemo(() => (pbsDraftPlan ? buildPbsDraftTimeline(pbsDraftPlan) : null), [pbsDraftPlan]);
    const isPbsDraftLive = !!pbsDraftPlan && isBracketPageVisible && !isMatchModalOpen && viewPhase === getPbsDraftRoundView(pbsDraft.round);
    const pbsDraftClock = usePbsDraftClock({
        draftId: pbsDraftPlan ? pbsDraft.id : null,
        total: pbsDraftTimeline?.total ?? 0,
        speed: pbsDraft?.speed ?? 1,
        active: isPbsDraftLive && !pbsDraft?.paused,
        onComplete: (draftId) => completePbsDraft(draftId),
    });
    const pbsTeamsById = useMemo(() => Object.fromEntries(allTeams.map((team) => [team.id, team])), [allTeams]);
    const pbsDraftToPlan = pbsDraft && !pbsDraftPlan ? pbsDraft : null;

    useEffect(() => {
        if (!pbsDraftToPlan) return undefined;

        const { id: draftId, round, entrants } = pbsDraftToPlan;
        const steps = planPbsDraftSteps({ round, entrants, ratings: teamRatingsRef.current, teams: allTeams, stats: teamStatsRef.current });
        let timer = null;
        let cancelled = false;

        const run = () => {
            const startedAt = performance.now();
            let step = steps.next();
            while (!step.done && performance.now() - startedAt < 8) step = steps.next();
            if (cancelled) return;

            if (!step.done) {
                timer = setTimeout(run, 0);
                return;
            }

            setPbs((prev) => {
                if (prev?.draft?.id !== draftId || prev.draft.plan) return prev;
                const next = { ...prev, draft: { ...prev.draft, plan: step.value } };
                pbsRef.current = next;
                return next;
            });
        };

        timer = setTimeout(run, 0);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pbsDraftToPlan?.id]);

    useEffect(() => {
        if (!isBracketPageVisible) return;

        const t = setTimeout(() => {
            const preferredGroup = lastPlayedCstGroupRef.current;
            const current =
                (preferredGroup &&
                    document.querySelector(`[data-cst-group="${preferredGroup}"] .${css.match_current}`)) ||
                document.querySelector(`.${css.match_current}`);
            if (!current) return;

            const rect = current.getBoundingClientRect();
            const target = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            window.scrollTo({ top: Math.max(0, Math.min(target, maxScroll)), behavior: "smooth" });
        }, 450);

        return () => clearTimeout(t);
    }, [isBracketPageVisible, viewPhase, qualifierGroupView, pemGroupView, pbsDraft?.id]);

    const isButtonLocked =
        isCalculating ||
        isRestartModalOpen ||
        isTerminateModalOpen ||
        isScoreBoardResetModalOpen ||
        isScoreBoardResetConfirmModalOpen ||
        isStatsAdminModalOpen ||
        isAddPlacingsCodeModalOpen ||
        isAddPlacingsModalOpen ||
        isAddPlacingsFinalModalOpen ||
        isRemovePlacingsCodeModalOpen ||
        isRemovePlacingsModalOpen ||
        isRemovePlacingsFinalModalOpen ||
        isTournamentNumberCodeModalOpen ||
        isTournamentNumberTypeModalOpen ||
        isTournamentNumberModalOpen ||
        isTournamentNumberFinalModalOpen ||
        (showIntro && !(seriesState.active && seriesState.phase === "phantom")) ||
        isLocked;

    const isTournamentNumberButtonLocked =
        isCalculating ||
        isRestartModalOpen ||
        isTerminateModalOpen ||
        isScoreBoardResetModalOpen ||
        isScoreBoardResetConfirmModalOpen ||
        isStatsAdminModalOpen ||
        isAddPlacingsCodeModalOpen ||
        isAddPlacingsModalOpen ||
        isAddPlacingsFinalModalOpen ||
        isRemovePlacingsCodeModalOpen ||
        isRemovePlacingsModalOpen ||
        isRemovePlacingsFinalModalOpen ||
        isTournamentNumberCodeModalOpen ||
        isTournamentNumberTypeModalOpen ||
        isTournamentNumberModalOpen ||
        isTournamentNumberFinalModalOpen ||
        isLocked;

    const isMatchRectLocked =
        isCalculating ||
        isRestartModalOpen ||
        isTerminateModalOpen ||
        isScoreBoardResetModalOpen ||
        isScoreBoardResetConfirmModalOpen ||
        isStatsAdminModalOpen ||
        isAddPlacingsCodeModalOpen ||
        isAddPlacingsModalOpen ||
        isAddPlacingsFinalModalOpen ||
        isRemovePlacingsCodeModalOpen ||
        isRemovePlacingsModalOpen ||
        isRemovePlacingsFinalModalOpen ||
        isTournamentNumberCodeModalOpen ||
        isTournamentNumberTypeModalOpen ||
        isTournamentNumberModalOpen ||
        isTournamentNumberFinalModalOpen ||
        showIntro ||
        isLocked;

    const isScoreBoardButtonLocked =
        isTerminateModalOpen ||
        isRestartModalOpen ||
        isScoreBoardResetModalOpen ||
        isScoreBoardResetConfirmModalOpen ||
        isStatsAdminModalOpen ||
        isAddPlacingsCodeModalOpen ||
        isAddPlacingsModalOpen ||
        isAddPlacingsFinalModalOpen ||
        isRemovePlacingsCodeModalOpen ||
        isRemovePlacingsModalOpen ||
        isRemovePlacingsFinalModalOpen ||
        isTournamentNumberCodeModalOpen ||
        isTournamentNumberTypeModalOpen ||
        isTournamentNumberModalOpen ||
        isTournamentNumberFinalModalOpen ||
        isLocked;

    const isScoreBoardResetButtonLocked =
        isTerminateModalOpen ||
        isRestartModalOpen ||
        isScoreBoardResetModalOpen ||
        isScoreBoardResetConfirmModalOpen ||
        isStatsAdminModalOpen ||
        isAddPlacingsCodeModalOpen ||
        isAddPlacingsModalOpen ||
        isAddPlacingsFinalModalOpen ||
        isRemovePlacingsCodeModalOpen ||
        isRemovePlacingsModalOpen ||
        isRemovePlacingsFinalModalOpen ||
        isTournamentNumberCodeModalOpen ||
        isTournamentNumberTypeModalOpen ||
        isTournamentNumberModalOpen ||
        isTournamentNumberFinalModalOpen ||
        isLocked;

    const isReadOnlyView = viewPhase.startsWith("results_");

    useEffect(() => {
        const saved = readPageState();
        if (!saved) {
            const seeds = classifyTeamsForStages(allTeams, teamRatingsRef.current);
            tournamentSeedsRef.current = seeds;

            const s1 = buildSwissStage("stage1", seeds.stage1Seeds.map(toBaseTeam), OFFICIAL_SWISS_FORMAT);
            setStage1(s1);
            setStage2(null);
            setStage3(null);
            setPlayoffs(null);
            setActivePhase("stage1");
            setViewPhase("stage1");
            return;
        }

        try {
            const parsed = parseSave(saved);

            tournamentSeedsRef.current = parsed.tournamentSeeds ?? null;
            setShowIntro(parsed.showIntro ?? true);

            setActivePhase(parsed.activePhase ?? "stage1");
            setViewPhase(parsed.viewPhase ?? "stage1");

            setStage1(parsed.stage1 ?? null);
            setStage2(parsed.stage2 ?? null);
            setStage3(parsed.stage3 ?? null);
            setPlayoffs(parsed.playoffs ?? null);

            const savedPemSeries = parsed.pemSeries ?? parsed.pemSmall ?? null;
            const isLegacyPemMainPlaceholder = savedPemSeries?.event === "main" && !parsed.pemMain && !parsed.pemStage1;
            setPemSeries(isLegacyPemMainPlaceholder ? { ...savedPemSeries, event: "cst" } : savedPemSeries);
            setQualifier(parsed.qualifier ?? null);
            qualifierRef.current = parsed.qualifier ?? null;
            setQualifierGroupView([PLAY_IN_GROUP, ...QUALIFIER_GROUPS].includes(parsed.qualifierGroupView) ? parsed.qualifierGroupView : "A");
            setCst(parsed.cst ?? null);
            cstRef.current = parsed.cst ?? null;
            setEcl(parsed.ecl ?? null);
            eclRef.current = parsed.ecl ?? null;
            setPemStage1(parsed.pemStage1 ?? null);
            pemStage1Ref.current = parsed.pemStage1 ?? null;
            setPemMain(parsed.pemMain ?? null);
            pemMainRef.current = parsed.pemMain ?? null;
            setPemGroupView(PEM_MAIN_GROUPS.includes(parsed.pemGroupView) ? parsed.pemGroupView : "A");
            setGplSeries(parsed.gplSeries ?? null);
            setGcc(parsed.gcc ?? null);
            gccRef.current = parsed.gcc ?? null;
            setPbs(parsed.pbs ?? null);
            pbsRef.current = parsed.pbs ?? null;
            setSkylines(parsed.skylines ?? null);
            skylinesRef.current = parsed.skylines ?? null;
            skylinesScopeRef.current = parsed.activePhase === "skylines" && !!parsed.skylines;
            setSkylinesRoundView(parsed.skylinesRoundView ?? 0);
            setPgxSeries(parsed.pgxSeries ?? null);
            setPgxCm(parsed.pgxCm ?? null);
            pgxCmRef.current = parsed.pgxCm ?? null;
            setPgxIm(parsed.pgxIm ?? null);
            pgxImRef.current = parsed.pgxIm ?? null;
            setPgxView(parsed.pgxView ?? "P");
            setEssSeries(parsed.essSeries ?? null);
            setEssLq(parsed.essLq ?? null);
            essLqRef.current = parsed.essLq ?? null;
            setEssCh(parsed.essCh ?? null);
            essChRef.current = parsed.essCh ?? null;
            setEssFin(parsed.essFin ?? null);
            essFinRef.current = parsed.essFin ?? null;
            setEssView(parsed.essView ?? "L");
            setSwcSeries(parsed.swcSeries ?? null);
            setSwcSc(parsed.swcSc ?? null);
            swcScRef.current = parsed.swcSc ?? null;
            setSwcMain(parsed.swcMain ?? null);
            swcMainRef.current = parsed.swcMain ?? null;
            setSwcView(parsed.swcView ?? "A");
            setEwcSeries(parsed.ewcSeries ?? null);
            setEwcOq(parsed.ewcOq ?? null);
            ewcOqRef.current = parsed.ewcOq ?? null;
            setEwcMain(parsed.ewcMain ?? null);
            ewcMainRef.current = parsed.ewcMain ?? null;
            setEwcView(parsed.ewcView ?? "PI");
            setPremierSeries(parsed.premierSeries ?? null);
            setPremierEvent(parsed.premierEvent ?? parsed.pmsGroups ?? null);
            premierEventRef.current = parsed.premierEvent ?? parsed.pmsGroups ?? null;
            setPremierView(parsed.premierView ?? "A");
            setOpsTwin(parsed.opsTwin ?? null);
            opsTwinRef.current = parsed.opsTwin ?? null;

            setSeriesState(parsed.seriesState ? { ...defaultSeriesState, ...parsed.seriesState } : defaultSeriesState);

            setNeededPickemPoints(parsed.neededPickemPoints ?? perkNeeded(getRandomNeededPickemPoints()));
            setFinalPickemPoints(parsed.finalPickemPoints ?? 0);
            setGuessedCounts(parsed.guessedCounts ?? guessedCounts);

            setShowPickemSummary(parsed.showPickemSummary ?? false);
            setShowPickemLine2(parsed.showPickemLine2 ?? false);
            setShowPickemResult(parsed.showPickemResult ?? false);
            setPickemSummarySeen(parsed.pickemSummarySeen ?? (parsed.showPickemResult ?? false));

            setShowWinnersScreen(parsed.showWinnersScreen ?? false);
            setTournamentResults(parsed.tournamentResults ?? null);
            setShowWinnerText(parsed.showWinnerText ?? false)
            setShowPodium(parsed.showWinnerText ?? false)
            setShowProceed(parsed.showWinnerText ?? false)
            setWinnersText(parsed.winnersText ?? "And the Fourth Place is:");
            setHasPlayedWinnerAnimation(parsed.hasPlayedWinnerAnimation ?? false);
        } catch (e) {
            console.error(e);
            const seeds = tournamentSeedsRef.current ?? classifyTeamsForStages(allTeams, teamRatingsRef.current);
            const s1 = buildSwissStage("stage1", seeds.stage1Seeds.map(toBaseTeam), OFFICIAL_SWISS_FORMAT);
            setStage1(s1);
            setStage2(null);
            setStage3(null);
            setPlayoffs(null);
            setActivePhase("stage1");
            setViewPhase("stage1");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveFailedRef = useRef(false);
    const pendingSaveRef = useRef(null);
    const pendingSinceRef = useRef(0);

    const flushSave = useCallback(() => {
        const stateToSave = pendingSaveRef.current;
        if (!stateToSave) return;
        pendingSaveRef.current = null;
        pendingSinceRef.current = 0;
        let text;
        try {
            text = stringifySave(stateToSave);
        } catch (error) {
            console.error("Couldn't save the Special Mode progress:", error);
            return;
        }
        savePageState(text).then((saved) => {
            if (saved) {
                if (saveFailedRef.current) {
                    saveFailedRef.current = false;
                    toast.dismiss(SAVE_FAILED_TOAST_ID);
                }
                return;
            }
            saveFailedRef.current = true;
            toast.error("The browser storage is full, so the latest progress couldn't be saved!", {
                id: SAVE_FAILED_TOAST_ID,
                duration: Infinity,
            });
        });
    }, []);

    useEffect(() => {
        const onHidden = () => {
            if (document.visibilityState === "hidden") flushSave();
        };
        window.addEventListener("pagehide", flushSave);
        window.addEventListener("beforeunload", flushSave);
        window.addEventListener(SAVE_FLUSH_EVENT, flushSave);
        document.addEventListener("visibilitychange", onHidden);
        return () => {
            window.removeEventListener("pagehide", flushSave);
            window.removeEventListener("beforeunload", flushSave);
            window.removeEventListener(SAVE_FLUSH_EVENT, flushSave);
            document.removeEventListener("visibilitychange", onHidden);
            flushSave();
        };
    }, [flushSave]);

    useEffect(() => {
        const stateToSave = {
            showIntro,
            showTournamentIntro,
            activePhase,
            viewPhase,
            stage1,
            stage2,
            stage3,
            playoffs,
            pemSeries,
            qualifier,
            qualifierGroupView,
            cst,
            ecl,
            pemStage1,
            pemMain,
            pemGroupView,
            gplSeries,
            gcc,
            pbs,
            skylines,
            skylinesRoundView,
            pgxSeries,
            pgxCm,
            pgxIm,
            pgxView,
            essSeries,
            essLq,
            essCh,
            essFin,
            essView,
            swcSeries,
            swcSc,
            swcMain,
            swcView,
            ewcSeries,
            ewcOq,
            ewcMain,
            ewcView,
            premierSeries,
            premierEvent,
            premierView,
            opsTwin,
            seriesState,
            neededPickemPoints,
            finalPickemPoints,
            guessedCounts,
            showPickemSummary,
            showPickemLine2,
            showPickemResult,
            pickemSummarySeen,
            showWinnersScreen,
            tournamentResults,
            showWinnerText,
            showPodium,
            showProceed,
            winnersText,
            hasPlayedWinnerAnimation,

            tournamentSeeds: tournamentSeedsRef.current
                ? {
                    stage1Seeds: tournamentSeedsRef.current.stage1Seeds.map(toBaseTeam),
                    stage2Seeds: tournamentSeedsRef.current.stage2Seeds.map(toBaseTeam),
                    stage3Seeds: tournamentSeedsRef.current.stage3Seeds.map(toBaseTeam),
                }
                : null,
        };

        pendingSaveRef.current = stateToSave;
        if (!pendingSinceRef.current) pendingSinceRef.current = Date.now();
        const overdue = Date.now() - pendingSinceRef.current > SAVE_MAX_WAIT_MS;
        let idle = null;
        const timer = setTimeout(() => {
            if (window.requestIdleCallback) idle = window.requestIdleCallback(flushSave, { timeout: 1200 });
            else flushSave();
        }, overdue ? 0 : SAVE_DEBOUNCE_MS);
        return () => {
            clearTimeout(timer);
            if (idle != null) window.cancelIdleCallback?.(idle);
        };
    }, [
        showIntro,
        showTournamentIntro,
        activePhase,
        viewPhase,
        stage1,
        stage2,
        stage3,
        playoffs,
        pemSeries,
        qualifier,
        qualifierGroupView,
        cst,
        ecl,
        pemStage1,
        pemMain,
        pemGroupView,
        gplSeries,
        gcc,
        pbs,
        skylines,
        skylinesRoundView,
        pgxSeries,
        pgxCm,
        pgxIm,
        pgxView,
        essSeries,
        essLq,
        essCh,
        essFin,
        essView,
        swcSeries,
        swcSc,
        swcMain,
        swcView,
        ewcSeries,
        ewcOq,
        ewcMain,
        ewcView,
        premierSeries,
        premierEvent,
        premierView,
        opsTwin,
        seriesState,
        neededPickemPoints,
        finalPickemPoints,
        guessedCounts,
        showPickemSummary,
        showPickemLine2,
        showPickemResult,
        pickemSummarySeen,
        showWinnersScreen,
        tournamentResults,
        showWinnerText,
        showPodium,
        showProceed,
        winnersText,
        hasPlayedWinnerAnimation,
        flushSave,
    ]);

    useEffect(() => {
        saveTournamentNumber(tournamentNumber);
    }, [tournamentNumber]);


    const tournamentTheme = getTournamentTheme(tournamentNumber);

    const gplEdition = gplSeries?.edition ?? (tournamentNumbers?.[GPL_TYPE_ID] ?? 0);

    const gplLabel = useMemo(() => (
        <>
            Global Pro League{" "}
            <TournamentNumber theme={getTournamentTheme(gplEdition)}>
                {formatTournamentNumber(GPL_TYPE_ID, gplEdition)}
            </TournamentNumber>
        </>
    ), [gplEdition]);

    const pgxEdition = pgxSeries?.edition ?? (tournamentNumbers?.[PGX_GM_TYPE_ID] ?? 0);
    const pgxCity = pgxSeries?.city ?? "";

    const renderPgxLabel = useCallback((name, city = pgxCity, number = pgxEdition) => (
        <>
            {name} {city}{" "}
            <TournamentNumber theme={getTournamentTheme(number)}>
                #{number}
            </TournamentNumber>
        </>
    ), [pgxCity, pgxEdition]);

    const pgxCmLabel = useMemo(() => renderPgxLabel("PGX Candidate Masters"), [renderPgxLabel]);
    const pgxImLabel = useMemo(() => renderPgxLabel("PGX International Masters"), [renderPgxLabel]);
    const pgxGmLabel = useMemo(() => renderPgxLabel("PGX Grandmasters"), [renderPgxLabel]);

    const essEdition = essSeries?.edition ?? (tournamentNumbers?.[ESS_TYPE_ID] ?? 0);

    const renderEssLabel = useCallback((name, number = essEdition) => (
        <>
            {name}{" "}
            <TournamentNumber theme={getTournamentTheme(number)}>
                #{number}
            </TournamentNumber>
        </>
    ), [essEdition]);

    const essLqLabel = useMemo(() => renderEssLabel("Elite Star Series Ladder Qualifier"), [renderEssLabel]);
    const essChLabel = useMemo(() => renderEssLabel("Elite Star Series Challenger"), [renderEssLabel]);
    const essLabel = useMemo(() => renderEssLabel("Elite Star Series"), [renderEssLabel]);

    const swcEdition = swcSeries?.edition ?? (tournamentNumbers?.[SWC_TYPE_ID] ?? 0);

    const renderSwcLabel = useCallback((name, number = swcEdition) => (
        <>
            {name}{" "}
            <TournamentNumber theme={getTournamentTheme(number)}>
                #{number}
            </TournamentNumber>
        </>
    ), [swcEdition]);

    const swcScLabel = useMemo(() => renderSwcLabel("Stormdraft World Championship Storm Chase"), [renderSwcLabel]);
    const swcLabel = useMemo(() => renderSwcLabel("Stormdraft World Championship"), [renderSwcLabel]);

    const ewcEdition = ewcSeries?.edition ?? (tournamentNumbers?.[EWC_TYPE_ID] ?? 0);

    const renderEwcLabel = useCallback((name, number = ewcEdition) => (
        <>
            {name}{" "}
            <TournamentNumber theme={getTournamentTheme(number)}>
                #{number}
            </TournamentNumber>
        </>
    ), [ewcEdition]);

    const ewcOqLabel = useMemo(() => renderEwcLabel("Esports World Cup Open Qualifier"), [renderEwcLabel]);

    const premierEventType = premierSeries?.type ?? PREMIER_GROUPS_TYPE_ID;
    const premierEdition = premierSeries?.edition ?? (tournamentNumbers?.[premierEventType] ?? 0);

    const opsLabelOf = (series) => (
        <>
            {tournamentLabelOf(parallelTypeOf(series.type), series.edition)}{" "}
            <TournamentNumber theme={getTournamentTheme(series.edition)}>#{series.edition}</TournamentNumber>
        </>
    );

    const premierLabel = useMemo(() => (
        <>
            {tournamentLabelOf(premierEventType, premierEdition)}{" "}
            <TournamentNumber theme={getTournamentTheme(premierEdition)}>
                #{premierEdition}
            </TournamentNumber>
        </>
    ), [premierEdition, premierEventType]);
    const ewcLabel = useMemo(() => renderEwcLabel("Esports World Cup"), [renderEwcLabel]);

    const tournamentLabel = useMemo(() => (isGplMainPhase ? gplLabel : isPgxMainPhase ? pgxGmLabel : (
        <>
            {officialNameOf(tournamentNumber)}{" "}
            <TournamentNumber theme={tournamentTheme}>
                #{tournamentNumber}
            </TournamentNumber>
        </>
    )), [tournamentNumber, tournamentTheme, isGplMainPhase, gplLabel, isPgxMainPhase, pgxGmLabel]);

    const gccNumber = gplSeries?.gccNumber ?? (tournamentNumbers?.[GCC_TYPE_ID] ?? 0);

    const gccLabel = useMemo(() => (
        <>
            Global Challenger Cup{" "}
            <TournamentNumber theme={getTournamentTheme(gccNumber)}>
                #{gccNumber}
            </TournamentNumber>
        </>
    ), [gccNumber]);

    const pbsEdition = pbs?.edition ?? (tournamentNumbers?.[PBS_TYPE_ID] ?? 0);

    const pbsLabel = useMemo(() => (
        <>
            Premier Bounty Series{" "}
            <TournamentNumber theme={getTournamentTheme(pbsEdition)}>
                {formatTournamentNumber(PBS_TYPE_ID, pbsEdition)}
            </TournamentNumber>
        </>
    ), [pbsEdition]);

    const pemEdition = pemSeries?.edition ?? (tournamentNumbers?.[pemType] ?? 0);

    const isOfficialPhase = ["stage1", "stage2", "stage3", "playoffs"].includes(activePhase) && !pemSeries && !gplSeries && !pgxSeries && !essSeries && !swcSeries && !ewcSeries && !premierSeries && !pbs && !isSkylinesPhase && !isQualifierPhase;
    const hostLinkFor = (typeId, number, relation = "host") => ({ typeId, number, relation });
    const hostedEvent = isParallelOps && opsTwinView != null
        ? hostLinkFor(parallelTypeOf(opsTwin.series.type), opsTwin.series.edition, opsTwin.series.event === "lotusCh" ? "main" : "host")
        : isLotusChPhase
        ? hostLinkFor(LOTUS_TYPE_ID, premierEdition, "main")
        : isPmsGroupsPhase || isPmsFinalPhase || isPmWorldPhase || isOpsEventPhase
        ? hostLinkFor(premierEventType, premierEdition)
        : isEwcMainPhase || isEwcOqPhase
        ? hostLinkFor(EWC_TYPE_ID, ewcEdition, isEwcOqPhase ? "main" : "host")
        : isSwcMainPhase || isSwcScPhase
            ? hostLinkFor(SWC_TYPE_ID, swcEdition, isSwcScPhase ? "main" : "host")
            : isEssMainPhase || isEssChPhase || isEssLqPhase
                ? hostLinkFor(ESS_TYPE_ID, essEdition, isEssLqPhase ? "main" : "host")
                : (isPgxMainPhase || isPgxImPhase || isPgxCmPhase) && pgxCity
                    ? { ...hostLinkFor(PGX_GM_TYPE_ID, pgxEdition, isPgxCmPhase ? "main" : "host"), city: pgxCity }
                    : isQualifierPhase && qualifier?.owner === "pbs"
                        ? hostLinkFor(PBS_TYPE_ID, qualifier.edition ?? pbsEdition, "main")
                        : isPbsPhase
                            ? hostLinkFor(PBS_TYPE_ID, pbsEdition)
                            : isGplMainPhase
                                ? hostLinkFor(GPL_TYPE_ID, gplEdition)
                                : isQualifierPhase && !qualifier?.owner
                                    ? hostLinkFor(pemType, pemEdition, "main")
                                    : isPemMainPhase
                                        ? hostLinkFor(pemType, pemEdition)
                                        : isSkylinesPhase
                                            ? hostLinkFor(SKYLINES_TYPE_ID, skylines?.number ?? tournamentNumber)
                                            : isOfficialPhase
                                                ? hostLinkFor(OFFICIAL_TYPE_ID, tournamentNumber)
                                                : null;
    const hostedKey = hostedEvent ? `${hostedEvent.typeId}#${hostedEvent.number}#${hostedEvent.relation}#${hostedEvent.city ?? ""}` : null;
    const currentHost = useMemo(
        () => (hostedEvent ? hostOfLink(hostedEvent, { draw: true }) : null),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [hostedKey],
    );
    const [hostReveal, setHostReveal] = useState(null);
    const hostTitle = hostedEvent ? `${tournamentLabelOf(hostedEvent.typeId, hostedEvent.number)}${hostedEvent.city ? ` ${hostedEvent.city}` : ""} ${formatTournamentNumber(hostedEvent.typeId, hostedEvent.number)}` : null;
    const tensionTier = tensionTierOf(
        isOpsEventPhase ? opsEventOf(premierSeries?.event)?.typeId : isPmsFinalPhase ? PREMIER_FINAL_TYPE_ID : isPmWorldPhase ? PREMIER_WORLD_TYPE_ID : currentTournamentType,
        seriesState.phase === "phantom"
            ? "official"
            : isQualifierPhase || isPgxCmPhase || isEssLqPhase || isSwcScPhase || isEwcOqPhase || isPmsGroupsPhase
            ? "qualifier"
            : isCstPhase || isEclPhase || isGccPhase || isSkylinesPhase
            ? "tier2"
            : isPgxImPhase || isEssChPhase || isPmsShowdownPhase || isLotusChPhase
            ? "tier15"
            : null,
    );

    useEffect(() => {
        if (!showTournamentIntro || !hostedEvent || !currentHost || hostReveal) return;
        if (isHostRevealed(hostedEvent.typeId, hostedEvent.number)) return;
        setHostReveal({
            key: `${hostedEvent.typeId}#${hostedEvent.number}`,
            typeId: hostedEvent.typeId,
            number: hostedEvent.number,
            host: currentHost,
            title: hostTitle,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showTournamentIntro, hostedKey, currentHost]);

    const finishHostReveal = () => {
        if (hostReveal) markHostRevealed(hostReveal.typeId, hostReveal.number);
        setHostReveal(null);
    };

    const attachHost = (record) => {
        const host = hostOfRecord(record);
        if (host && !record.host) record.host = { city: host.city, code: host.code, lat: host.lat, lon: host.lon };
        if (!record.event && Number(record.number) >= 1 && !record.officialHost) record.officialHost = officialHostField(record.number);
        return record;
    };

    const qualifierOwner = qualifier?.owner ?? null;

    const currentExhibitionStep = (chain) => {
        switch (chain?.kind) {
            case "official":
                return activePhase === "skylines" || tournamentResults?.kind === "skylines" ? "skylines" : "official";
            case "pem":
                return pemSeries?.event ?? null;
            case "gpl":
                return gplSeries?.event ?? null;
            case "pbs":
                return qualifierOwner === "pbs" ? "openQualifier" : "pbs";
            case "pgx":
                return pgxSeries?.event ?? null;
            case "ess":
                return essSeries?.event ?? null;
            case "swc":
                return swcSeries?.event ?? null;
            case "ewc":
                return ewcSeries?.event ?? null;
            case "lotus":
                return premierSeries?.event ?? null;
            case "premier":
                return Object.keys(chain.stepTypes).find((key) => chain.stepTypes[key] === currentTournamentType) ?? null;
            default:
                return "main";
        }
    };
    const skippedNumberOf = (plan, chain) =>
        ({ gpl: plan.steps.includes("gcc") ? null : GCC_TYPE_ID, pgx: PGX_CM_TYPE_ID, ess: ESS_LQ_TYPE_ID, swc: SWC_SC_TYPE_ID, ewc: EWC_OQ_TYPE_ID, lotus: LOTUS_CH_TYPE_ID })[chain.kind];
    const exhibitionChain = chainById(exhibitionPlan?.chain);
    const exhibitionHasNext = exhibitionChain ? !!planNextStep(exhibitionPlan, currentExhibitionStep(exhibitionChain)) : null;

    useLayoutEffect(() => {
        const step = exhibitionJumpRef.current;
        if (!step) return;
        exhibitionJumpRef.current = null;
        const plan = exhibitionPlanRef.current;
        const chain = chainById(plan?.chain);
        if (!chain) return;
        const skippedNumber = skippedNumberOf(plan, chain);
        if (skippedNumber) setTypeNumber(skippedNumber, Math.max(0, getTypeNumber(skippedNumber) - 1));
        startExhibitionStep(chain, step);
    });

    useEffect(() => {
        if (!showIntro || !pendingExhibitionRef.current) return;
        const plan = pendingExhibitionRef.current;
        pendingExhibitionRef.current = null;
        startTournament(plan);
    });
    const pemLabel = useMemo(() => (
        <>
            {tournamentLabelOf(pemType, pemEdition)}{" "}
            <TournamentNumber theme={getTournamentTheme(pemEdition)}>
                #{pemEdition}
            </TournamentNumber>
        </>
    ), [pemEdition, pemType]);

    const pemStatsKey = `${pemConfig.statsKeyPrefix}${pemEdition}`;
    const qualifierLabel = qualifierOwner === "gpl" ? gccLabel : qualifierOwner === "pbs" ? pbsLabel : pemLabel;
    const qualifierEventName = qualifierOwner === "gpl" ? "the Global Challenger Cup" : qualifierOwner === "pbs" ? "the Premier Bounty Series" : "the main event";
    const qualifierStatsKey = qualifierOwner === "gpl" ? `gccQualifier${gccNumber}` : qualifierOwner === "pbs" ? `pbsQualifier${pbsEdition}` : pemStatsKey;

    const cstNumber = pemSeries?.cstNumber ?? (tournamentNumbers?.[CST_TYPE_ID] ?? 0);

    const cstLabel = useMemo(() => (
        <>
            Champions Series Tour{" "}
            <TournamentNumber theme={getTournamentTheme(cstNumber)}>
                #{cstNumber}
            </TournamentNumber>
        </>
    ), [cstNumber]);

    const eclNumber = pemSeries?.eclNumber ?? (tournamentNumbers?.[ECL_TYPE_ID] ?? 0);

    const skylinesNumber = skylines?.number ?? (tournamentNumbers?.[SKYLINES_TYPE_ID] ?? 0);

    const skylinesLabel = useMemo(() => (
        <>
            Official Skylines{" "}
            <TournamentNumber theme={getTournamentTheme(skylinesNumber)}>
                #{skylinesNumber}
            </TournamentNumber>
        </>
    ), [skylinesNumber]);

    const eclLabel = useMemo(() => (
        <>
            Elite Competition League{" "}
            <TournamentNumber theme={getTournamentTheme(eclNumber)}>
                #{eclNumber}
            </TournamentNumber>
        </>
    ), [eclNumber]);

    const getTypeNumber = (typeId) =>
        typeId === "Official"
            ? tournamentNumber
            : (tournamentNumbers?.[typeId] ?? 0);

    const setTypeNumber = (typeId, next) => {
        if (typeId === "Official") {
            setTournamentNumber(next);
            saveTournamentNumber(next);
            return;
        }
        setTournamentNumbers((prev) => {
            const updated = { ...prev, [typeId]: next };
            saveTournamentNumbers(updated);
            return updated;
        });
    };

    const setTypeNumberByAdmin = (typeId, next) => {
        const extras = loadRestartExtras();
        if (extras?.numbers) {
            const change = next - getTypeNumber(typeId);
            const { official, types } = extras.numbers;
            const numbers = typeId === "Official"
                ? { official: Math.max(0, official + change), types }
                : { official, types: { ...types, [typeId]: Math.max(0, (types?.[typeId] ?? 0) + change) } };
            saveRestartExtras({ ...extras, numbers });
        }
        setTypeNumber(typeId, next);
    };

    const startedTypesOf = () => {
        if (premierSeries) {
            const twin = premierSeries.parallel ? opsTwinRef.current?.series : null;
            return [premierSeries, ...(twin ? [twin] : [])].flatMap((series) =>
                series.event === "lotusCh" || series.event === "lotusMain" ? [LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID] : [series.type]);
        }
        if (ewcSeries) return [EWC_TYPE_ID, EWC_OQ_TYPE_ID];
        if (swcSeries) return [SWC_TYPE_ID, SWC_SC_TYPE_ID];
        if (essSeries) return [ESS_TYPE_ID, ESS_LQ_TYPE_ID, ...(essSeries.event === "lq" ? [] : [ESS_CH_TYPE_ID])];
        if (pgxSeries) return [PGX_GM_TYPE_ID, PGX_CM_TYPE_ID, ...(pgxSeries.event === "cm" ? [] : [PGX_IM_TYPE_ID])];
        if (pbs || qualifierOwner === "pbs") return [PBS_TYPE_ID];
        if (gplSeries) return [GCC_TYPE_ID, ...(gplSeries.event === "gpl" ? [GPL_TYPE_ID] : [])];
        if (pemSeries) return [pemType, ...(pemSeries.cstNumber ? [CST_TYPE_ID] : []), ...(pemSeries.eclNumber ? [ECL_TYPE_ID] : [])];
        return [...(skylines ? [SKYLINES_TYPE_ID] : []), ...(skylines?.only ? [] : ["Official"])];
    };

    const renderTournamentLabelFor = (typeId, number, { highlightName = true, qualifier = false, city = null } = {}) => {
        const config = getTournamentTypeConfig(typeId);
        const highlight = highlightName && config.highlightCard;
        return (
            <>
                <span
                    style={{
                        textShadow: highlight ? "0 0 24px rgba(255, 215, 0, 0.9)" : "",
                        color: highlight ? "rgba(255, 215, 0, 0.9)" : "",
                    }}
                >
                    {isCityNamedType(typeId) ? tournamentLabelOf(typeId, number, city) : qualifier ? config.label : tournamentLabelOf(typeId, number)}{city && !isCityNamedType(typeId) ? ` ${city}` : ""}{qualifier ? " Qualifier" : ""}
                </span>{" "}
                <TournamentNumber theme={getTournamentTheme(number)}>
                    {formatTournamentNumber(typeId, number)}
                </TournamentNumber>
            </>
        );
    };

    const confirmRestart = () => {
        pendingSaveRef.current = null;
        clearPageState();
        const plan = exhibitionPlanRef.current;
        const planChain = chainById(plan?.chain);
        const skippedType = planChain && exhibitionJumpOf(plan) ? skippedNumberOf(plan, planChain) : null;
        if (plan) {
            seasonEndExhibition();
            updateExhibitionPlan(null);
        }
        const extras = loadRestartExtras();
        const midway = !!extras?.midway;
        let droppedRecordIds = [];
        if (!tournamentResults || extras) {
            seasonCancelLive();
            if (extras) {
                const kept = new Set(extras.hofIds || []);
                droppedRecordIds = hallOfFame.filter((record) => !kept.has(record.id) && hallRecordTime(record) >= (extras.startedAt ?? 0)).map((record) => record.id);
                if (droppedRecordIds.length) {
                    droppedRecordIds.forEach((id) => deleteHallTournament(id).catch((error) => console.error("Couldn't remove a restarted tournament from Hall of Fame:", error)));
                    setHallOfFame((prev) => prev.filter((record) => !droppedRecordIds.includes(record.id)));
                }
                if (extras.placings && JSON.stringify(extras.placings) !== JSON.stringify(teamPlacings)) {
                    if (typeof extras.placingsRaw === "string") {
                        try {
                            localStorage.setItem(TEAM_PLACINGS_LS_KEY, extras.placingsRaw);
                        } catch (error) {
                            console.error("Couldn't restore the team placings:", error);
                        }
                    }
                    else saveTeamPlacings(extras.placings);
                    setTeamPlacings(extras.placings);
                }
                if (extras.bans && JSON.stringify(extras.bans) !== JSON.stringify(tournamentBans)) {
                    setTournamentBans(extras.bans);
                    saveTournamentBans(extras.bans);
                }
                if (midway && "lastChanges" in extras) {
                    setLastTournamentChanges(extras.lastChanges);
                    saveLastTournamentChanges(extras.lastChanges);
                }
            }
            if (extras?.numbers) {
                const { official, types } = extras.numbers;
                setTournamentNumber(official);
                saveTournamentNumber(official);
                setTournamentNumbers(types);
                saveTournamentNumbers(types);
            } else {
                startedTypesOf()
                    .filter((typeId) => typeId !== skippedType)
                    .forEach((typeId) => setTypeNumber(typeId, Math.max(0, getTypeNumber(typeId) - 1)));
            }
        }

        tournamentSeedsRef.current = null;

        if (ratingsSnapshotRef.current) {
            setTeamRatings(ratingsSnapshotRef.current);
            teamRatingsRef.current = ratingsSnapshotRef.current;
            saveTeamRatings(ratingsSnapshotRef.current);

            ratingsSnapshotRef.current = null;
            clearRatingsSnapshot();
        }

        if (statsSnapshotRef.current) {
            const restoredStats = normalizeTeamStats(allTeams, statsSnapshotRef.current);
            setTeamStats(restoredStats);
            teamStatsRef.current = restoredStats;
            saveTeamStats(restoredStats);

            statsSnapshotRef.current = null;
            clearStatsSnapshot();
        }
        progressRestoreSnapshot(droppedRecordIds);
        clearRestartExtras();

        const seeds = classifyTeamsForStages(allTeams, teamRatingsRef.current);
        tournamentSeedsRef.current = seeds;

        const s1 = buildSwissStage("stage1", seeds.stage1Seeds.map(toBaseTeam), OFFICIAL_SWISS_FORMAT);
        setStage1(s1);
        setStage2(null);
        setStage3(null);
        setPlayoffs(null);

        setPemSeries(null);
        setQualifier(null);
        setCst(null);
        cstRef.current = null;
        setEcl(null);
        eclRef.current = null;
        setPemStage1(null);
        pemStage1Ref.current = null;
        qualifierRef.current = null;
        setQualifierGroupView("A");
        setPemMain(null);
        pemMainRef.current = null;
        setPemGroupView("A");
        setGplSeries(null);
        setGcc(null);
        gccRef.current = null;
        setPbs(null);
        pbsRef.current = null;
        setPgxSeries(null);
        setPgxCm(null);
        pgxCmRef.current = null;
        setPgxIm(null);
        pgxImRef.current = null;
        resetEssState();
        resetSwcState();
        setSkylines(null);
        skylinesRef.current = null;
        skylinesScopeRef.current = false;
        clearPbsDraftProgress();

        setActivePhase("stage1");
        setViewPhase("stage1");
        setShowIntro(true);

        setSeriesState(defaultSeriesState);
        clearRoundLog();

        setNeededPickemPoints(perkNeeded(getRandomNeededPickemPoints()));
        setFinalPickemPoints(0);
        setGuessedCounts({ stage1: 0, stage2: 0, stage3: 0, ro16: 0, qf: 0, sf: 0, tpd: 0, gf: 0 });

        setShowPickemSummary(false);
        setShowPickemLine2(false);
        setShowPickemResult(false);
        setPickemSummarySeen(false);

        setShowWinnersScreen(false);
        setTournamentResults(null);

        setHasPlayedWinnerAnimation(false);
        setWinnersText("And the Fourth Place is:");

        setIsRestartModalOpen(false);
    };

    const confirmTerminate = () => {
        setIsTerminateModalOpen(false);
        navigate("/");
    };

    const resetSpecialModeState = () => {
        confirmRestart();
        setIsRestartModalOpen(false);
        setIsTerminateModalOpen(false);
    };

    const resetTournamentStateWithSeeds = (seededStage1Seeds) => {
        pendingSaveRef.current = null;
        clearPageState();
        clearRoundLog();
        clearRestartExtras();
        setLastTournamentChanges(null);
        saveLastTournamentChanges(null);

        const s1 = buildSwissStage("stage1", seededStage1Seeds, OFFICIAL_SWISS_FORMAT);
        setStage1(s1);
        setStage2(null);
        setStage3(null);
        setPlayoffs(null);

        setPemSeries(null);
        setQualifier(null);
        setCst(null);
        cstRef.current = null;
        setEcl(null);
        eclRef.current = null;
        setPemStage1(null);
        pemStage1Ref.current = null;
        qualifierRef.current = null;
        setQualifierGroupView("A");
        setPemMain(null);
        pemMainRef.current = null;
        setPemGroupView("A");
        setGplSeries(null);
        setGcc(null);
        gccRef.current = null;
        setPbs(null);
        pbsRef.current = null;
        setPgxSeries(null);
        setPgxCm(null);
        pgxCmRef.current = null;
        setPgxIm(null);
        pgxImRef.current = null;
        resetEssState();
        resetSwcState();
        setSkylines(null);
        skylinesRef.current = null;
        skylinesScopeRef.current = false;
        clearPbsDraftProgress();

        setActivePhase("stage1");
        setViewPhase("stage1");
        setShowIntro(true);

        setSeriesState(defaultSeriesState);
        clearRoundLog();

        setNeededPickemPoints(perkNeeded(getRandomNeededPickemPoints()));
        setFinalPickemPoints(0);
        setGuessedCounts({
            stage1: 0,
            stage2: 0,
            stage3: 0,
            ro16: 0,
            qf: 0,
            sf: 0,
            tpd: 0,
            gf: 0,
        });

        setShowPickemSummary(false);
        setShowPickemLine2(false);
        setShowPickemResult(false);
        setPickemSummarySeen(false);

        setShowWinnersScreen(false);
        setTournamentResults(null);
        setShowWinnerText(false);
        setShowPodium(false);
        setShowProceed(false);
        setHasPlayedWinnerAnimation(false);
        setWinnersText("And the Fourth Place is:");

        setIsRestartModalOpen(false);
        setIsTerminateModalOpen(false);
    };

    const closeTournamentSnapshots = (hasNextStep = false) => {
        const midway = hasNextStep && exhibitionHasNext !== false;
        const extras = loadRestartExtras();
        if (ratingsSnapshotRef.current) {
            const changes = { before: extras?.stepRatings ?? ratingsSnapshotRef.current, after: { ...teamRatingsRef.current } };
            setLastTournamentChanges(changes);
            saveLastTournamentChanges(changes);
        }

        if (midway && extras && ratingsSnapshotRef.current) {
            saveRestartExtras({ ...extras, midway: true, stepRatings: { ...teamRatingsRef.current } });
            return;
        }

        clearRestartExtras();
        ratingsSnapshotRef.current = null;
        clearRatingsSnapshot();
        statsSnapshotRef.current = null;
        clearStatsSnapshot();
        progressClearSnapshot();
    };

    const ensureRatingsSnapshot = () => {
        progressEnsureSnapshot();
        if (!ratingsSnapshotRef.current) {
            const snap = { ...teamRatingsRef.current };
            ratingsSnapshotRef.current = snap;
            saveRatingsSnapshot(snap);
        }

        if (!statsSnapshotRef.current) {
            const statsSnap = normalizeTeamStats(allTeams, teamStatsRef.current);
            statsSnapshotRef.current = statsSnap;
            saveStatsSnapshot(statsSnap);
        }
    };

    useEffect(() => {
        if (!showIntro && !tournamentResults) ensureRatingsSnapshot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showIntro]);

    const toggleSelectAllTeams = () => {
        setSelectedPlacingTeamIds(prev => {
            if (prev.length === allTeamIds.length) return [];
            return [...allTeamIds];
        });
    };

    const updateTournamentPicker = (next) => {
        setTournamentPicker(next);
        saveChainPicker(next);
    };

    const handlePickRandomTournament = () => {
        if (tournamentPicker.random) return;
        updateTournamentPicker(DEFAULT_CHAIN_PICKER);
    };

    const handleToggleChain = (chainId) => updateTournamentPicker(toggleChainPick(tournamentPicker, chainId));

    const handleToggleStep = (chainId, stepId) => updateTournamentPicker(toggleStepPick(tournamentPicker, chainId, stepId));

    useEffect(() => {
        if (!isTournamentPickerOpen) return undefined;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setIsTournamentPickerOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isTournamentPickerOpen]);

    const createPbsDraft = (round, entrants) => ({
        id: `${round}-${Date.now()}`,
        round,
        entrants: entrants.map(({ id, seed, bounty }) => ({ id, seed, bounty: bounty ?? 0 })),
        plan: null,
        speed: 1,
        paused: false,
    });

    const updatePbsDraft = (changes) => {
        setPbs((prev) => {
            const next = prev?.draft ? { ...prev, draft: { ...prev.draft, ...changes } } : prev;
            pbsRef.current = next;
            return next;
        });
    };

    const setPbsDraftSpeed = (speed) => updatePbsDraft({ speed });

    const togglePbsDraftPause = () => updatePbsDraft({ paused: !pbsRef.current?.draft?.paused });

    const skipPbsDraftShow = () => {
        if (pbsDraftClock && pbsDraftTimeline) {
            pbsDraftClock.setProgress(Math.max(pbsDraftClock.getProgress(), pbsDraftTimeline.rollOut[0]));
        }
        updatePbsDraft({ paused: false });
    };

    const banFinishedTournament = (number) => {
        const next = applyTournamentBan(tournamentBans, currentTournamentType, `${currentTournamentType}#${number}`);
        if (next === tournamentBans) return;
        setTournamentBans(next);
        saveTournamentBans(next);
    };

    const currentSeasonRecords = () => {
        const byId = new Map(hallOfFame.map((record) => [record.id, record]));
        return (getSeason()?.slots ?? []).flatMap((slot) => (slot.recordIds || []).map((id) => byId.get(id)).filter(Boolean));
    };

    const exhibitionJumpOf = (plan) => {
        const chain = chainById(plan?.chain);
        if (!chain || chain.stepTypes) return null;
        if (chain.kind === "official") return plan.steps.includes("official") ? null : "skylines";
        return plan.steps[0] !== chain.flow[0] ? plan.steps[0] : null;
    };

    const handleTournamentStart = () => startTournament();

    const startTournament = (forcedPlan = null) => {
        if (seasonOpenSummaryThen(() => startTournament(forcedPlan))) return;
        const plan = forcedPlan ?? (secretUnlocked ? resolveExhibitionPlan(tournamentPicker) : null);
        const isExhibition = !!plan;
        const officialPlan = chainById(plan?.chain)?.kind === "official" ? plan : null;
        const withSkylines = !officialPlan || officialPlan.steps.includes("skylines");
        const skylinesOnly = !!officialPlan && !officialPlan.steps.includes("official");
        ensureSeasonState({ records: hallOfFame });
        const liveRanking = buildLeaderboard(allTeams, teamRatingsRef.current).sorted;
        const seasonSlot = isExhibition ? null : seasonStartSlot(liveRanking.map((team) => team.id));
        if (seasonOffseasonDue(seasonSlot)) {
            const moves = planOffseason({ number: getSeason().number, rankingIds: liveRanking.map((team) => team.id), records: hallOfFame });
            const afterOffseason = applyOffseason(normalizeTeamStats(allTeams, teamStatsRef.current), moves);
            setTeamStats(afterOffseason);
            teamStatsRef.current = afterOffseason;
            saveTeamStats(afterOffseason);
            const pulled = pullRatingsToAverage(teamRatingsRef.current, allTeams.map((team) => team.id));
            setTeamRatings(pulled.next);
            teamRatingsRef.current = pulled.next;
            saveTeamRatings(pulled.next);
            seasonMarkOffseason(moves, { share: SEASON_RATING_PULL, average: pulled.average });
        }
        const resting = seasonSlotResting(seasonSlot).map((entry) => allTeams.find((team) => String(team.id) === String(entry.id))?.name).filter(Boolean);
        if (resting.length) {
            const names = resting.map((name) => `Team ${name}`);
            const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
            toast.always(`${list} ${names.length > 1 ? "take" : "takes"} a break: too tired after the last deep runs.`, { icon: "💤", duration: 6000 });
        }
        const rankingTeams = rankingTeamsOf(allTeams, seasonSlotRanking(seasonSlot), liveRanking);
        const seedRatings = orderRatingsOf(rankingTeams);
        const drawSeed = seasonSlot?.invites?.seed ?? null;
        const nextTournamentType = seasonSlot?.typeId ?? (plan ? planStartType(plan) : pickTournamentType(tournamentBans));
        if (isExhibition) seasonStartExhibition(nextTournamentType);
        updateExhibitionPlan(plan);
        exhibitionJumpRef.current = exhibitionJumpOf(plan);
        const seasonCity = seasonSlot?.city ?? null;
        if (seasonCity && nextTournamentType !== PGX_GM_TYPE_ID) presetHostCity(nextTournamentType, getTypeNumber(nextTournamentType) + 1, seasonCity);
        setCurrentTournamentType(nextTournamentType);
        saveCurrentTournamentType(nextTournamentType);
        setIsTournamentPickerOpen(false);

        const pemSeeds = isPemSeriesType(nextTournamentType)
            ? buildPemSeeds(allTeams, seedRatings, nextTournamentType)
            : null;
        const gplSeeds = nextTournamentType === GPL_TYPE_ID
            ? buildGplSeeds(allTeams, seedRatings)
            : null;
        const pbsSeeds = nextTournamentType === PBS_TYPE_ID
            ? buildPbsSeeds(allTeams, seedRatings)
            : null;
        const isPgxStart = nextTournamentType === PGX_GM_TYPE_ID;
        const isEssStart = nextTournamentType === ESS_TYPE_ID;
        const isSwcStart = nextTournamentType === SWC_TYPE_ID;
        const isEwcStart = nextTournamentType === EWC_TYPE_ID;
        const isPmsGroupsStart = nextTournamentType === PREMIER_GROUPS_TYPE_ID;
        const isPmsShowdownStart = nextTournamentType === PREMIER_SHOWDOWN_TYPE_ID;
        const isPmsFinalStart = nextTournamentType === PREMIER_FINAL_TYPE_ID;
        const isPmWorldStart = nextTournamentType === PREMIER_WORLD_TYPE_ID;
        const opsStart = OPS_STARTS[nextTournamentType] ?? null;
        const officialSeeds = !pemSeeds && !gplSeeds && !pbsSeeds && !isPgxStart && !isEssStart && !isSwcStart && !isEwcStart && !isPmsGroupsStart && !isPmsShowdownStart && !isPmsFinalStart && !isPmWorldStart && !opsStart
            ? classifyTeamsForStages(allTeams, seedRatings)
            : null;
        const openQualifierOwner = gplSeeds ? "gpl" : pbsSeeds ? "pbs" : null;
        const sortedBaseTeams = rankingTeams.map(toBaseTeam);
        const openQualifierEntrants = openQualifierOwner ? getOpenQualifierEntrants(openQualifierOwner, sortedBaseTeams) : null;
        const pgxSeeds = isPgxStart ? buildPgxSeeds(sortedBaseTeams) : null;
        const essSeeds = isEssStart ? buildEssSeeds(sortedBaseTeams) : null;
        const swcSeeds = isSwcStart ? buildSwcSeeds(sortedBaseTeams) : null;
        const ewcSeeds = isEwcStart ? buildEwcSeeds(sortedBaseTeams) : null;
        const pmsGroupsSeeds = isPmsGroupsStart ? withSeededRandom(drawSeed, () => premierGroupsSeeds(sortedBaseTeams)) : null;
        const twinType = opsStart && OPS_STARTS[seasonSlot?.parallel?.typeId] ? seasonSlot.parallel.typeId : null;
        const twinStart = twinType ? OPS_STARTS[twinType] : null;
        const parallelSplit = twinStart ? splitParallelField(sortedBaseTeams, nextTournamentType, twinType) : null;
        if (twinType && seasonSlot.parallel.city) presetHostCity(twinType, getTypeNumber(twinType) + 1, seasonSlot.parallel.city);
        const opsSeedsOf = (start, teams) => ({ field: teams.slice(start.from ?? 0, (start.from ?? 0) + start.field), ...(start.keep?.(teams) ?? {}) });
        const opsSeeds = opsStart ? opsSeedsOf(opsStart, parallelSplit ? parallelSplit.main : sortedBaseTeams) : null;
        const twinSeeds = parallelSplit ? opsSeedsOf(twinStart, parallelSplit.twin) : null;
        const pmsShowdownSeeds = isPmsShowdownStart ? premierShowdownField(sortedBaseTeams, currentSeasonRecords()) : null;
        const pmsFinalsSeeds = isPmsFinalStart
            ? withSeededRandom(drawSeed, () => premierFinalField(sortedBaseTeams, currentSeasonRecords()))
            : isPmWorldStart
            ? withSeededRandom(drawSeed, () => premierWorldField(sortedBaseTeams, currentSeasonRecords()))
            : null;
        const pulledTeamIds = pemSeeds
            ? pemSeeds.qualifier.map((team) => team.id)
            : openQualifierEntrants
                ? [...openQualifierEntrants.direct, ...openQualifierEntrants.playIn].map((team) => team.id)
                : pgxSeeds
                    ? [...pgxSeeds.cmGroups, ...pgxSeeds.cmPlayIn].map((team) => team.id)
                    : essSeeds
                    ? essSeeds.ladder.map((team) => team.id)
                    : swcSeeds
                    ? swcSeeds.chase.map((team) => team.id)
                    : ewcSeeds
                    ? [...ewcSeeds.oqGroups, ...ewcSeeds.playIn].map((team) => team.id)
                    : pmsGroupsSeeds
                    ? pmsGroupsSeeds.field.map((team) => team.id)
                    : pmsShowdownSeeds
                    ? pmsShowdownSeeds.field.map((team) => team.id)
                    : pmsFinalsSeeds
                    ? pmsFinalsSeeds.field.map((team) => team.id)
                    : opsSeeds
                    ? [...opsSeeds.field, ...(twinSeeds?.field ?? [])].map((team) => team.id)
                    : [...officialSeeds.stage3Seeds, ...officialSeeds.stage2Seeds, ...officialSeeds.stage1Seeds].map((team) => team.id);
        const skylinesTeams = officialSeeds && withSkylines
            ? sortedBaseTeams.filter((team) => !pulledTeamIds.includes(team.id)).slice(0, SKYLINES_TEAM_COUNT)
            : null;
        if (skylinesOnly) pulledTeamIds.length = 0;
        if (skylinesTeams) pulledTeamIds.push(...skylinesTeams.map((team) => team.id));

        const statsBeforeStart = normalizeTeamStats(allTeams, teamStatsRef.current);
        statsSnapshotRef.current = statsBeforeStart;
        saveStatsSnapshot(statsBeforeStart);
        progressTakeSnapshot();
        saveRestartExtras({ startedAt: Date.now(), placings: teamPlacings, placingsRaw: localStorage.getItem(TEAM_PLACINGS_LS_KEY), bans: tournamentBans, lastChanges: loadLastTournamentChanges(), hofIds: hallOfFame.map((record) => record.id), numbers: { official: tournamentNumber, types: tournamentNumbers ?? {} } });

        const statsWithFreshExperience = resetBattleExperience(pullStatsTowardStart(teamStatsRef.current, pulledTeamIds));
        setTeamStats(statsWithFreshExperience);
        teamStatsRef.current = statsWithFreshExperience;
        saveTeamStats(statsWithFreshExperience);

        if (pemSeeds) {
            const edition = getTypeNumber(nextTournamentType) + 1;
            setTypeNumber(nextTournamentType, edition);

            const seeds = pemSeeds;
            const groups = splitQualifierGroups(seeds.qualifier);
            const builtQualifier = buildQualifier(groups);

            setPemSeries({ type: nextTournamentType, edition, seeds, groups, event: "qualifier", qualified: [], pulledTeamIds });
            setPbs(null);
            pbsRef.current = null;
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setQualifier(builtQualifier);
            qualifierRef.current = builtQualifier;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setPemGroupView("A");
            setQualifierGroupView("A");
            setActivePhase("qualifier");
            setViewPhase("qualifier");
            setNeededPickemPoints(perkNeeded(getRandomQualifierNeededPickemPoints()));
        } else if (pgxSeeds) {
            const edition = getTypeNumber(PGX_GM_TYPE_ID) + 1;
            setTypeNumber(PGX_GM_TYPE_ID, edition);
            setTypeNumber(PGX_CM_TYPE_ID, edition);

            const city = seasonCity ?? pickPgxCity();
            if (seasonCity) rememberPgxCity(seasonCity);
            const builtCm = buildPgxCandidate(pgxSeeds, { edition, city });

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setPbs(null);
            pbsRef.current = null;
            setQualifier(null);
            qualifierRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();

            setPgxSeries({ type: PGX_GM_TYPE_ID, edition, city, seeds: pgxSeeds, event: "cm", pulledTeamIds });
            setPgxCm(builtCm);
            pgxCmRef.current = builtCm;
            setPgxView("P");

            setActivePhase("pgxCm");
            setViewPhase("pgxCm");
            setNeededPickemPoints(perkNeeded(getRandomPgxNeededPickemPoints("cm")));
        } else if (essSeeds) {
            const edition = getTypeNumber(ESS_TYPE_ID) + 1;
            setTypeNumber(ESS_TYPE_ID, edition);
            setTypeNumber(ESS_LQ_TYPE_ID, edition);

            const builtLq = buildEssLadderQualifier(essSeeds.ladder, { edition });

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setPbs(null);
            pbsRef.current = null;
            setQualifier(null);
            qualifierRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            setEssCh(null);
            essChRef.current = null;
            setEssFin(null);
            essFinRef.current = null;
            resetSwcState();

            setEssSeries({ type: ESS_TYPE_ID, edition, seeds: essSeeds, event: "lq", pulledTeamIds });
            setEssLq(builtLq);
            essLqRef.current = builtLq;
            setEssView("L");

            setActivePhase("essLq");
            setViewPhase("essLq");
            setNeededPickemPoints(perkNeeded(getRandomEssNeededPickemPoints("lq")));
        } else if (pmsGroupsSeeds || pmsShowdownSeeds || pmsFinalsSeeds || opsSeeds) {
            const premierStartPhase = opsSeeds ? opsStart.event : pmsGroupsSeeds ? "pmsGroups" : pmsShowdownSeeds ? "pmsShowdown" : isPmsFinalStart ? "pmsFinal" : "pmWorld";
            const premierStartType = premierOpsOf(premierStartPhase).typeId;
            const premierStartEvent = premierOpsOf(premierStartPhase).event;
            const editionType = opsStart?.editionType ?? premierStartType;
            const edition = getTypeNumber(editionType) + 1;
            setTypeNumber(editionType, edition);
            if (editionType !== premierStartType) setTypeNumber(premierStartType, edition);

            const builtGroups = opsSeeds
                ? opsStart.build(opsSeeds.field, { edition, ...(opsStart.withRatings ? { ratings: teamRatingsRef.current } : {}) })
                : pmsGroupsSeeds
                ? buildPremierGroups(pmsGroupsSeeds.groups, { edition })
                : pmsShowdownSeeds
                ? buildPremierShowdown(pmsShowdownSeeds, { edition })
                : buildPremierFinals(premierStartPhase, pmsFinalsSeeds, { edition });

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setPbs(null);
            pbsRef.current = null;
            setQualifier(null);
            qualifierRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();

            setPremierSeries({ type: premierStartType, edition, seeds: pmsGroupsSeeds ?? pmsShowdownSeeds ?? pmsFinalsSeeds ?? opsSeeds, event: premierStartEvent, pulledTeamIds, ...(twinSeeds ? { parallel: "main" } : {}) });
            setPremierEvent(builtGroups);
            premierEventRef.current = builtGroups;
            setPremierView(pmsShowdownSeeds ? "S" : "A");
            setOpsTwinView(null);
            opsTwinSwapDueRef.current = false;
            if (twinSeeds) {
                const twinOps = premierOpsOf(twinStart.event);
                const twinEdition = getTypeNumber(twinType) + 1;
                setTypeNumber(twinType, twinEdition);
                if (twinOps.typeId !== twinType) setTypeNumber(twinOps.typeId, twinEdition);
                const twinBuilt = twinStart.build(twinSeeds.field, { edition: twinEdition, ...(twinStart.withRatings ? { ratings: teamRatingsRef.current } : {}) });
                const twin = {
                    series: { type: twinOps.typeId, edition: twinEdition, seeds: twinSeeds, event: twinOps.event, pulledTeamIds, parallel: "twin" },
                    event: twinBuilt,
                    phase: twinStart.event,
                    needed: perkNeeded(twinStart.needed(), "twin"),
                    view: "A",
                    started: false,
                };
                setOpsTwin(twin);
                opsTwinRef.current = twin;
            } else {
                setOpsTwin(null);
                opsTwinRef.current = null;
            }

            setActivePhase(premierStartPhase);
            setViewPhase(premierStartPhase);
            setNeededPickemPoints(perkNeeded(opsSeeds ? opsStart.needed() : getRandomPremierNeededPickemPoints(premierStartEvent)));
        } else if (ewcSeeds) {
            const edition = getTypeNumber(EWC_TYPE_ID) + 1;
            setTypeNumber(EWC_TYPE_ID, edition);
            setTypeNumber(EWC_OQ_TYPE_ID, edition);

            const builtOq = withSeededRandom(drawSeed, () => buildEwcOpenQualifier(ewcSeeds.oqGroups, ewcSeeds.playIn, { edition }));

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setPbs(null);
            pbsRef.current = null;
            setQualifier(null);
            qualifierRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();

            setEwcSeries({ type: EWC_TYPE_ID, edition, seeds: ewcSeeds, event: "oq", pulledTeamIds });
            setEwcOq(builtOq);
            ewcOqRef.current = builtOq;
            setEwcView("PI");

            setActivePhase("ewcOq");
            setViewPhase("ewcOq");
            setNeededPickemPoints(perkNeeded(getRandomEwcNeededPickemPoints("oq")));
        } else if (swcSeeds) {
            const edition = getTypeNumber(SWC_TYPE_ID) + 1;
            setTypeNumber(SWC_TYPE_ID, edition);
            setTypeNumber(SWC_SC_TYPE_ID, edition);

            const builtSc = buildSwcStormChase(swcSeeds.chase, { edition });

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setPbs(null);
            pbsRef.current = null;
            setQualifier(null);
            qualifierRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetEwcState();
            setSwcMain(null);
            swcMainRef.current = null;

            setSwcSeries({ type: SWC_TYPE_ID, edition, seeds: swcSeeds, event: "sc", pulledTeamIds });
            setSwcSc(builtSc);
            swcScRef.current = builtSc;
            setSwcView("A");

            setActivePhase("swcSc");
            setViewPhase("swcSc");
            setNeededPickemPoints(perkNeeded(getRandomSwcNeededPickemPoints("sc")));
        } else if (gplSeeds) {
            const number = getTypeNumber(GCC_TYPE_ID) + 1;
            setTypeNumber(GCC_TYPE_ID, number);

            const builtQualifier = buildOpenQualifier("gpl", sortedBaseTeams);

            setGplSeries({ type: GPL_TYPE_ID, seeds: gplSeeds, event: "openQualifier", gccNumber: number, pulledTeamIds });
            setPbs(null);
            pbsRef.current = null;
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setGcc(null);
            gccRef.current = null;
            setPlayoffs(null);

            setPemSeries(null);
            setQualifier(builtQualifier);
            qualifierRef.current = builtQualifier;
            setQualifierGroupView(PLAY_IN_GROUP);
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;

            setActivePhase("qualifier");
            setViewPhase("qualifier");
            setNeededPickemPoints(perkNeeded(getRandomOpenQualifierNeededPickemPoints("gpl")));
        } else if (pbsSeeds) {
            const edition = getTypeNumber(PBS_TYPE_ID) + 1;
            setTypeNumber(PBS_TYPE_ID, edition);

            const builtQualifier = buildOpenQualifier("pbs", sortedBaseTeams, { edition, directSeeds: pbsSeeds, pulledTeamIds });

            clearPbsDraftProgress();
            setPbs(null);
            pbsRef.current = null;
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setPlayoffs(null);
            setQualifier(builtQualifier);
            qualifierRef.current = builtQualifier;
            setQualifierGroupView(PLAY_IN_GROUP);

            setPemSeries(null);
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            setPemMain(null);
            pemMainRef.current = null;

            setActivePhase("qualifier");
            setViewPhase("qualifier");
            setNeededPickemPoints(perkNeeded(getRandomOpenQualifierNeededPickemPoints("pbs")));
        } else {
            tournamentSeedsRef.current = officialSeeds;
            setStage1(buildSwissStage("stage1", officialSeeds.stage1Seeds.map(toBaseTeam), OFFICIAL_SWISS_FORMAT));

            const skylinesNumberNext = skylinesTeams ? getTypeNumber(SKYLINES_TYPE_ID) + 1 : null;
            if (skylinesTeams) setTypeNumber(SKYLINES_TYPE_ID, skylinesNumberNext);
            const builtSkylines = skylinesTeams
                ? {
                    ...buildSkylines(skylinesTeams, {
                        number: skylinesNumberNext,
                        officialNumber: tournamentNumber + 1,
                        firstPlace: SKYLINES_FIRST_PLACE,
                        neededPickemPoints: perkNeeded(getRandomSkylinesNeededPickemPoints(), "skylines"),
                    }),
                    ...(skylinesOnly ? { only: true } : {}),
                }
                : null;
            setSkylinesRoundView(0);
            skylinesAutoAdvanceRef.current = null;
            setStage2(null);
            setStage3(null);
            setPlayoffs(null);
            setActivePhase("stage1");
            setViewPhase("stage1");
            setNeededPickemPoints(perkNeeded(getRandomNeededPickemPoints()));

            setPemSeries(null);
            setPbs(null);
            pbsRef.current = null;
            setPgxSeries(null);
            setPgxCm(null);
            pgxCmRef.current = null;
            setPgxIm(null);
            pgxImRef.current = null;
            resetEssState();
            resetSwcState();
            setSkylines(null);
            skylinesRef.current = null;
            skylinesScopeRef.current = false;
            setGplSeries(null);
            setGcc(null);
            gccRef.current = null;
            setQualifier(null);
            setCst(null);
            cstRef.current = null;
            setEcl(null);
            eclRef.current = null;
            setPemStage1(null);
            pemStage1Ref.current = null;
            qualifierRef.current = null;
            setPemMain(null);
            pemMainRef.current = null;
            setSkylines(builtSkylines);
            skylinesRef.current = builtSkylines;

            if (!skylinesOnly) {
                setTournamentNumber((prev) => {
                    const next = prev + 1;
                    saveTournamentNumber(next);
                    return next;
                });
            }
        }

        setShowIntro(false);
        setShowTournamentIntro(true);
    };

    useEffect(() => {
        lockOfficialHosts(tournamentNumber);
    }, [tournamentNumber]);

    const handleCloseTournamentIntro = () => {
        setShowTournamentIntro(false);
    };

    const buildStage2IfNeeded = (s1) => {
        if (stage2) return stage2;

        const frozen = tournamentSeedsRef.current || classifyTeamsForStages(allTeams, teamRatingsRef.current);

        const qualifiers = getSwissQualified(s1).map(toBaseTeam);
        const seeds = frozen.stage2Seeds.map(toBaseTeam);

        const combined = uniqById([...seeds, ...qualifiers]);

        return buildSwissStage("stage2", combined, s1.format ?? null);
    };

    const buildStage3IfNeeded = (s2) => {
        if (stage3) return stage3;

        const frozen = tournamentSeedsRef.current || classifyTeamsForStages(allTeams, teamRatingsRef.current);

        const qualifiers = getSwissQualified(s2).map(toBaseTeam);
        const seeds = frozen.stage3Seeds.map(toBaseTeam);

        const combined = uniqById([...seeds, ...qualifiers]);

        return buildSwissStage("stage3", combined, s2.format ?? null);
    };

    const buildPlayoffsIfNeeded = (s3) => {
        if (playoffs) return playoffs;
        if (s3.format === OFFICIAL_SWISS_FORMAT) return buildOfficialPlayoffs(getSwissQualified(s3));
        const qualifiers = getSwissQualified(s3).slice(0, 16);
        return buildPlayoffsBracket(qualifiers);
    };

    const calculateBuchholz = (stage) => {
        const teamMap = Object.fromEntries(
            stage.teams.map((t) => [t.id, t])
        );

        stage.teams.forEach((team) => {
            team.buchholz = team.opponents.reduce(
                (sum, oppId) => {
                    const opp = teamMap[oppId];
                    return sum + (opp?.wins ?? 0);
                },
                0
            );
        });
    };

    const swissMatchPoints = (match) => applyPickPerks(match, rawSwissMatchPoints(match), getBestOfForSwissNet(match.net, match.stageKey, match.format));

    const rawSwissMatchPoints = (match) => {
        if (!match.played || !match.pickTeamId) return 0;

        const bestOf = getBestOfForSwissNet(match.net, match.stageKey, match.format);

        const isCorrectPick = match.winnerTeamId === match.pickTeamId;

        if (bestOf === 1) {
            return isCorrectPick ? 1 : 0;
        }

        if (bestOf === 3) {
            if (isCorrectPick) return 3;

            const pickedIsLeft =
                match.slotA && match.pickTeamId === match.slotA.id;

            const pickedSets = pickedIsLeft
                ? (match.scoreLeft ?? 0)
                : (match.scoreRight ?? 0);

            return pickedSets >= 1 ? 2 : 0;
        }

        if (bestOf === 5) {
            if (isCorrectPick) return 5;

            const pickedIsLeft =
                match.slotA && match.pickTeamId === match.slotA.id;

            const pickedSets = pickedIsLeft
                ? (match.scoreLeft ?? 0)
                : (match.scoreRight ?? 0);

            if (pickedSets >= 2) return 4;
            if (pickedSets >= 1) return 2;

            return 0;
        }

        return 0;
    };

    const playoffsBestOfMap = (match) =>
        match.nightfall
            ? NIGHTFALL_PLAYOFFS_BEST_OF
            : match.cst
            ? CST_PLAYOFFS_BEST_OF
            : match.gcc
                ? GCC_KNOCKOUT_BEST_OF
                : match.pbs
                    ? PBS_BEST_OF
                    : match.pgx
                        ? PGX_PLAYOFFS_BEST_OF
                        : match.pemBig || match.gpl
                            ? PEM_BIG_PLAYOFFS_BEST_OF
                            : match.pem
                                ? PEM_PLAYOFFS_BEST_OF
                                : OFFICIAL_PLAYOFFS_POINTS_BEST_OF;

    const playoffsMatchPoints = (match) => applyPickPerks(match, rawPlayoffsMatchPoints(match), playoffsBestOf(match));

    const playoffsBestOf = (match) => {
        const baseMap = playoffsBestOfMap(match);
        return baseMap[match.stage] ?? 0;
    };

    const rawPlayoffsMatchPoints = (match) => {
        if (!match.played || !match.pickTeamId) return 0;
        const baseMap = playoffsBestOfMap(match);
        const base = baseMap[match.stage] ?? 0;

        if (match.winnerTeamId === match.pickTeamId) return base;

        const pickedIsLeft = match.slotA && match.pickTeamId === match.slotA.id;
        const pickedSets = pickedIsLeft ? (match.scoreLeft ?? 0) : (match.scoreRight ?? 0);
        return (pickedSets || 0) * 2;
    };

    const resolveSwissMatchResult = (stage, match, winnerTeamId, scoreLeft, scoreRight) => {
        if (!match?.slotA || !match?.slotB) return;

        const winner = winnerTeamId === match.slotA.id ? match.slotA : match.slotB;
        const loser = winnerTeamId === match.slotA.id ? match.slotB : match.slotA;

        winner.wins += 1;
        winner.netEntryOrder = netEntryCounterRef.current++;
        loser.losses += 1;
        loser.netEntryOrder = netEntryCounterRef.current++;

        match.played = true;
        match.scoreLeft = scoreLeft;
        match.scoreRight = scoreRight;
        match.winnerTeamId = winner.id;
        match.loserTeamId = loser.id;
        winner.opponents.push(loser.id);
        loser.opponents.push(winner.id);

        if (typeof stage.resultCounter !== "number") stage.resultCounter = 0;

        if (!winner.qualified && winner.wins >= 3) {
            winner.qualified = true;
            winner.qualifiedVia = `3:${winner.losses}`;
            winner.qualifiedAt = ++stage.resultCounter;
        }

        if (!loser.eliminated && loser.losses >= 3) {
            loser.eliminated = true;
            loser.eliminatedVia = `${loser.wins}:3`;
            loser.eliminatedAt = ++stage.resultCounter;
        }
    };

    const recomputePickemTotals = (
        qualifierOverride = undefined,
        cstOverride = undefined,
        pemMainOverride = undefined,
        playoffsOverride = undefined,
        { ecl: eclOverride = undefined, pemStage1: pemStage1Override = undefined, gcc: gccOverride = undefined, pgxCm: pgxCmOverride = undefined, pgxIm: pgxImOverride = undefined, essLq: essLqOverride = undefined, essCh: essChOverride = undefined, essFin: essFinOverride = undefined, swcSc: swcScOverride = undefined, swcMain: swcMainOverride = undefined, ewcOq: ewcOqOverride = undefined, ewcMain: ewcMainOverride = undefined, premierEvent: premierEventOverride = undefined, keepStored = false } = {}
    ) => {
        if (skylinesScopeRef.current && skylinesRef.current) {
            applySkylinesPickem(skylinesRef.current);
            return;
        }

        let total = 0;
        const perkTally = {};
        const nextCounts = {
            stage1: 0,
            stage2: 0,
            stage3: 0,
            gcc_league: 0,
            po: 0,
            ro32: 0,
            ro16: 0,
            qf: 0,
            sf: 0,
            tpd: 0,
            gf: 0,
            correct: 0,
        };
        QUALIFIER_PICKEM_ROUNDS.forEach(({ key }) => {
            nextCounts[key] = 0;
        });
        nextCounts[`q_${PLAY_IN_STAGE}`] = 0;
        CST_GROUPS.forEach((group) => {
            nextCounts[`cst_${group}`] = 0;
        });
        [...PEM_GROUP_PICKEM_ROUNDS, ...FM_PICKEM_ROUNDS].forEach(({ key }) => {
            nextCounts[key] = 0;
        });
        ECL_PICKEM_ROUNDS.forEach(({ key }) => {
            nextCounts[key] = 0;
        });
        PEM_STAGE1_PICKEM_ROUNDS.forEach(({ key }) => {
            nextCounts[key] = 0;
        });
        [...PGX_CM_PICKEM_ROUNDS, ...PGX_IM_PICKEM_ROUNDS, ...ESS_LQ_PICKEM_ROUNDS, ...ESS_CH_PICKEM_ROUNDS, ...ESS_FINAL_PICKEM_ROUNDS, ...SWC_SC_PICKEM_ROUNDS, ...SWC_MAIN_PICKEM_ROUNDS, ...EWC_OQ_PICKEM_ROUNDS, ...EWC_MAIN_PICKEM_ROUNDS, ...PMS_GROUPS_PICKEM_ROUNDS, ...PMS_SHOWDOWN_PICKEM_ROUNDS, ...PMS_FINAL_PICKEM_ROUNDS, ...PM_WORLD_PICKEM_ROUNDS].forEach(({ key }) => {
            nextCounts[key] = 0;
        });

        const applySwiss = (stg, countKey) => {
            if (!stg) return;
            Object.values(stg.matchesByNet || {}).forEach((arr) => {
                arr.forEach((m) => {
                    if (!m.played || !m.pickTeamId) return;
                    total += swissMatchPoints(m);
                    tallyPickPerks(m, perkTally);
                    if (m.winnerTeamId === m.pickTeamId) nextCounts[countKey] += 1;
                    if (m.winnerTeamId === m.pickTeamId) {
                        nextCounts.correct += swissMatchPoints(m);
                    }
                });
            });
        };

        const applyPlayoffs = (br) => {
            if (!br) return;
            const addStage = (stageKey, countKey) => {
                const arr = br[stageKey] || [];
                arr.forEach((m) => {
                    if (!m.played || !m.pickTeamId) return;
                    total += playoffsMatchPoints(m);
                    tallyPickPerks(m, perkTally);
                    if (m.winnerTeamId === m.pickTeamId) nextCounts[countKey] += 1;
                    if (m.winnerTeamId === m.pickTeamId) {
                        nextCounts.correct += playoffsMatchPoints(m);
                    }
                });
            };

            addStage("ro32", "ro32");
            addStage("po", "po");
            addStage("ro16", "ro16");
            addStage("qf", "qf");
            addStage("sf", "sf");
            addStage("thirdPlace", "tpd");
            addStage("gf", "gf");
        };

        const applyQualifier = (q) => {
            if (!q) return;
            getQualifierMatches(q).forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = qualifierMatchPoints(m, q.owner);
                total += points;
                tallyPickPerks(m, perkTally);
                if (m.winnerTeamId === m.pickTeamId) {
                    nextCounts[`q_${m.stage}`] += 1;
                    nextCounts.correct += points;
                }
            });
        };

        const applyCstGroups = (stage) => {
            getCstGroupMatches(stage).forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = cstGroupMatchPoints(m);
                total += points;
                tallyPickPerks(m, perkTally);
                if (points > 0) {
                    nextCounts[`cst_${m.group}`] += 1;
                    nextCounts.correct += points;
                }
            });
        };

        const applyPemGroups = (groupStage) => {
            getPemGroupMatches(groupStage).forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = pemGroupMatchPoints(m);
                total += points;
                tallyPickPerks(m, perkTally);
                if (m.winnerTeamId === m.pickTeamId) {
                    nextCounts[`${m.group === FM_GROUP ? "fm" : "pem"}_${m.stage}`] += 1;
                    nextCounts.correct += points;
                }
            });
        };

        const applyBracketMatches = (matches, pointsOf, countPrefix) => {
            matches.forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = pointsOf(m);
                total += points;
                tallyPickPerks(m, perkTally);
                if (m.winnerTeamId === m.pickTeamId) {
                    nextCounts[`${countPrefix}_${m.stage}`] = (nextCounts[`${countPrefix}_${m.stage}`] ?? 0) + 1;
                    nextCounts.correct += points;
                }
            });
        };

        const applyGccLeague = (league) => {
            getGccLeagueMatches(league).forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = gccLeagueMatchPoints(m);
                total += points;
                tallyPickPerks(m, perkTally);
                if (m.winnerTeamId === m.pickTeamId) {
                    nextCounts.gcc_league += 1;
                    nextCounts.correct += points;
                }
            });
        };

        const currentPlayoffs = playoffsOverride ?? playoffs;

        const isEssOverride = !!(essLqOverride || essChOverride || essFinOverride);
        const isSwcOverride = !!(swcScOverride || swcMainOverride);
        const isEwcOverride = !!(ewcOqOverride || ewcMainOverride);
        if (premierEventOverride || (!isEwcOverride && !isSwcOverride && !isEssOverride && isPremierPhase)) {
            const ops = premierOpsOf(premierType);
            applyBracketMatches(ops.matches(premierEventOverride ?? premierEvent), ops.matchPoints, ops.prefix);
        } else if (ewcOqOverride || (!isEwcOverride && !isSwcOverride && !isEssOverride && isEwcOqPhase)) {
            applyBracketMatches(getEwcOqMatches(ewcOqOverride ?? ewcOq), ewcOqMatchPoints, "ewcq");
        } else if (ewcMainOverride || (!isEwcOverride && !isSwcOverride && !isEssOverride && isEwcMainPhase)) {
            applyBracketMatches(getEwcMainMatches(ewcMainOverride ?? ewcMain), ewcMainMatchPoints, "ewcm");
        } else if (swcScOverride || (!isSwcOverride && !isEssOverride && isSwcScPhase)) {
            applyBracketMatches(getSwcScMatches(swcScOverride ?? swcSc), swcScMatchPoints, "swcs");
        } else if (swcMainOverride || (!isSwcOverride && !isEssOverride && isSwcMainPhase)) {
            applyBracketMatches(getSwcMainMatches(swcMainOverride ?? swcMain), swcMainMatchPoints, "swcm");
        } else if (essLqOverride || (!isEssOverride && isEssLqPhase)) {
            getEssLadderMatches(essLqOverride ?? essLq).forEach((m) => {
                if (!m.played || !m.pickTeamId) return;
                const points = essLadderMatchPoints(m);
                total += points;
                tallyPickPerks(m, perkTally);
                if (m.winnerTeamId === m.pickTeamId) {
                    nextCounts[`essl_${essLadderPickemBand(m.stage)}`] += 1;
                    nextCounts.correct += points;
                }
            });
        } else if (essChOverride || (!isEssOverride && isEssChPhase)) {
            applyBracketMatches(getEssChallengerMatches(essChOverride ?? essCh), essChallengerMatchPoints, "essc");
        } else if (essFinOverride || (!isEssOverride && isEssMainPhase)) {
            applyBracketMatches(getEssFinalMatches(essFinOverride ?? essFin), essFinalMatchPoints, "essf");
        } else if (pgxCmOverride || (!pgxImOverride && isPgxCmPhase)) {
            applyBracketMatches(getPgxCandidateMatches(pgxCmOverride ?? pgxCm), pgxCandidateMatchPoints, "pgxc");
        } else if (pgxImOverride || isPgxImPhase) {
            applyBracketMatches(getPgxInternationalMatches(pgxImOverride ?? pgxIm), pgxInternationalMatchPoints, "pgxi");
        } else if (isPbsPhase || currentPlayoffs?.kind === "pbs") {
            applyPlayoffs(currentPlayoffs);
        } else if (activePhase === "qualifier" || qualifierOverride) {
            applyQualifier(qualifierOverride ?? qualifier);
        } else if (pemMainOverride || pemStage1Override || isPemMainPhase) {
            applyBracketMatches(getPemStage1Matches(pemStage1Override ?? pemStage1), pemStage1MatchPoints, "ps1");
            applyPemGroups(pemMainOverride ?? pemMain);
            if (isPemMainPlayoffsKind(currentPlayoffs?.kind)) applyPlayoffs(currentPlayoffs);
        } else if (eclOverride || isEclPhase) {
            applyBracketMatches(getEclMatches(eclOverride ?? ecl), eclMatchPoints, "ecl");
        } else if (cstOverride || isCstPhase) {
            applyCstGroups(cstOverride ?? cst);
            if (playoffs?.kind === "cst") applyPlayoffs(playoffs);
        } else if (gccOverride || isGccPhase) {
            applyGccLeague(gccOverride ?? gcc);
            if (currentPlayoffs?.kind === "gcc") applyPlayoffs(currentPlayoffs);
        } else {
            applySwiss(stage1, "stage1");
            applySwiss(stage2, "stage2");
            applySwiss(stage3, "stage3");
            applyPlayoffs(playoffs);
        }

        if (keepStored && finalPickemPoints != null && total !== finalPickemPoints) {
            setGuessedCounts((prev) => ({ ...prev, perks: prev?.perks ?? perkTally }));
            return;
        }
        setFinalPickemPoints(total);
        setGuessedCounts({ ...nextCounts, perks: perkTally });
    };

    const openSwissMatchModal = (stageKey, net, matchId, readOnly = false) => {
        const stg = getStageObj(stageKey);
        if (!stg) return;

        const match = (stg.matchesByNet[net] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "swiss", stageKey, net, matchId, readOnly, format: stg.format ?? null });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openBuiltMatch = (match, { current = false, next = false, playable = false }, open) => {
        open();
        if (match.played) return;
        setModalContext((prev) => (prev && !prev.readOnly ? { ...prev, look: current ? "current" : next ? "next" : null, locked: !playable } : prev));
    };

    const openArchivedSwissMatchModal = (record, stageKey, net, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage: stageKey, index, match });
        setModalContext({
            type: "swiss",
            stageKey,
            net,
            matchId: match.id || `hall-${stageKey}-${net}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
            format: match.format ?? null,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openGccLeagueMatchModal = (matchId, readOnly = false) => {
        const found = findGccLeagueMatch(gcc, matchId);
        const match = found?.match;
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "gccLeague", matchday: found.day + 1, matchId, readOnly });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedGccLeagueMatchModal = (record, day, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, day, index, match });
        setModalContext({
            type: "gccLeague",
            matchday: day + 1,
            matchId: match.id || `hall-gcc-md${day + 1}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openPlayoffsMatchModal = (stage, matchId, readOnly = false) => {
        if (!playoffs) return;
        const match = (playoffs[stage] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "playoffs", stage, matchId, readOnly, kind: playoffs.kind ?? null });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openQualifierMatchModal = (group, stage, matchId, readOnly = false) => {
        const match = (qualifier?.[group]?.[stage] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "qualifier", group, stage, matchId, readOnly, owner: qualifier?.owner ?? null });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedQualifierMatchModal = (record, group, stage, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, group, stage, index, match });
        setModalContext({
            type: "qualifier",
            group,
            stage,
            matchId: match.id || `hall-q${group}-${stage}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
            owner: record?.owner ?? null,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedHallMatchModal = (record, stage, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage, index, match });
        setModalContext({
            type: "playoffs",
            stage,
            matchId: match.id || `hall-${stage}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
            kind: record?.playoffs?.kind ?? null,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openCstGroupMatchModal = (group, matchId, readOnly = false) => {
        const match = (cst?.[group]?.matches || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "cstGroup", group, matchId, readOnly });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedCstGroupMatchModal = (record, group, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, group, index, match });
        setModalContext({
            type: "cstGroup",
            group,
            matchId: match.id || `hall-cst-${group}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openPemGroupMatchModal = (group, stage, matchId, readOnly = false) => {
        const match = (pemMain?.[group]?.[stage] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "pemGroup", group, stage, matchId, readOnly });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedPemGroupMatchModal = (record, group, stage, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, group, stage, index, match });
        setModalContext({
            type: "pemGroup",
            group,
            stage,
            matchId: match.id || `hall-pem${group}-${stage}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
            pemType: record?.type ?? PEM_SMALL_TYPE_ID,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openEclMatchModal = (_group, stage, matchId, readOnly = false) => {
        const match = (ecl?.[stage] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "ecl", stage, matchId, readOnly });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const locatePgxMatch = (type, container, matchId) =>
        type === "pgxCm" ? locatePgxCandidateMatch(container, matchId) : locatePgxInternationalMatch(container, matchId);

    const openPgxMatchModal = (type, matchId) => {
        const spot = locatePgxMatch(type, type === "pgxCm" ? pgxCm : pgxIm, matchId);
        const match = spot?.match;
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type, matchId, stage: spot.stage, section: spot.section, group: spot.group ?? null, readOnly: false });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const essContainerOf = (type) =>
        isPremierType(type) ? premierEventRef.current : type === "ewcOq" ? ewcOqRef.current : type === "ewcMain" ? ewcMainRef.current : type === "swcSc" ? swcScRef.current : type === "swcMain" ? swcMainRef.current : type === "essLq" ? essLqRef.current : type === "essCh" ? essChRef.current : essFinRef.current;

    const essFamilyBestOf = (type, stage) =>
        isPremierType(type)
            ? premierOpsOf(type).bestOf(stage)
            : type === "ewcOq"
            ? getBestOfForEwcOq(stage)
            : type === "ewcMain"
            ? getBestOfForEwcMain(stage)
            : type === "swcSc"
            ? getBestOfForSwcStormChase(stage)
            : type === "swcMain"
                ? getBestOfForSwcMain(stage)
                : type === "essLq" ? getBestOfForEssLadder(stage) : type === "essCh" ? getBestOfForEssChallenger(stage) : getBestOfForEssFinal(stage);

    const isSwcType = (type) => type === "swcSc" || type === "swcMain";
    const isEwcType = (type) => type === "ewcOq" || type === "ewcMain";

    const locateEssMatch = (type, container, matchId) =>
        isPremierType(type)
            ? premierOpsOf(type).locate(container, matchId)
            : type === "ewcOq"
            ? locateEwcOqMatch(container, matchId)
            : type === "ewcMain"
            ? locateEwcMainMatch(container, matchId)
            : type === "swcSc"
            ? locateSwcScMatch(container, matchId)
            : type === "swcMain"
                ? locateSwcMainMatch(container, matchId)
                : type === "essLq" ? locateEssLadderMatch(container, matchId) : type === "essCh" ? locateEssChallengerMatch(container, matchId) : locateEssFinalMatch(container, matchId);

    const headStartSeriesOf = (match, leftTeam) => {
        const advantaged = match?.headStart ? match[match.headStart] : null;
        if (!advantaged || !leftTeam) return {};
        const leftUp = String(advantaged.id) === String(leftTeam.id);
        return {
            headStart: leftUp ? "left" : "right",
            playerWonSets: leftUp ? 1 : 0,
            playerLostSets: leftUp ? 0 : 1,
            setNumber: 2,
            finishedSets: [{ set: 1, leftScore: leftUp ? 1 : 0, rightScore: leftUp ? 0 : 1, headStart: true }],
        };
    };

    const headStartHistoryOf = (match, leftTeam) => {
        const seeded = headStartSeriesOf(match, leftTeam);
        if (!seeded.headStart) return [];
        const leftUp = seeded.headStart === "left";
        return [{
            set: 1,
            headStart: true,
            headStartLabel: "Upper Final advantage",
            wins: leftUp ? 1 : 0,
            losses: leftUp ? 0 : 1,
            won: leftUp,
            firstHalfLeft: 0,
            firstHalfRight: 0,
            extendedRounds: { firstHalf: null, secondHalf: null, overtimes: [] },
            roundLog: [],
        }];
    };

    const openEssMatchModal = (type, matchId) => {
        const spot = locateEssMatch(type, essContainerOf(type), matchId);
        const match = spot?.match;
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type, matchId, stage: spot.stage, section: spot.section, group: spot.group ?? null, readOnly: false });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedEssMatchModal = (type, record, match, section = null) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage: match.stage, index: 0, match });
        setModalContext({ type, matchId: match.id, stage: match.stage, section, group: match.group ?? null, readOnly: true, isArchivedHallOfFame: true });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedPgxMatchModal = (type, record, match, section = null) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage: match.stage, index: 0, match });
        setModalContext({ type, matchId: match.id, stage: match.stage, section, group: match.group ?? null, readOnly: true, isArchivedHallOfFame: true });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const skylinesModalContextOf = (match, extra = {}) => ({
        type: "skyline",
        stage: match.stage,
        matchId: match.id,
        floor: match.floor ?? null,
        round: match.round,
        ratingStage: match.round === SKYLINES_ROOF ? match.stage : `f${match.floor}`,
        ...extra,
    });

    const openSkylinesMatchModal = (matchId, readOnly = false) => {
        const match = locateSkylinesMatch(skylines, matchId)?.match;
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext(skylinesModalContextOf(match, { readOnly }));
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedSkylinesMatchModal = (record, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage: match.stage, index: 0, match });
        setModalContext(skylinesModalContextOf(match, { readOnly: true, isArchivedHallOfFame: true }));
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedEclMatchModal = (record, _group, stage, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, stage, index, match });
        setModalContext({
            type: "ecl",
            stage,
            matchId: match.id || `hall-ecl-${stage}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openPemStage1MatchModal = (group, stage, matchId, readOnly = false) => {
        const match = (pemStage1?.[group]?.[stage] || []).find((m) => m.id === matchId);
        if (!match || !match.slotA || !match.slotB) return;

        setModalContext({ type: "pemStage1", group, stage, matchId, readOnly });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const openArchivedPemStage1MatchModal = (record, group, stage, index, match) => {
        if (!match || !match.slotA || !match.slotB) return;

        setSelectedHallMatch({ record, group, stage, index, match });
        setModalContext({
            type: "pemStage1",
            group,
            stage,
            matchId: match.id || `hall-ps1${group}-${stage}-${index}`,
            readOnly: true,
            isArchivedHallOfFame: true,
        });
        setModalLeftTeam(match.slotA);
        setModalRightTeam(match.slotB);
        setHasChosen(false);
        setIsMatchModalOpen(true);
    };

    const historyStackRef = useRef([]);
    const [statsPanelTabs, setStatsPanelTabs] = useState({ left: 0, right: 0 });
    const setStatsPanelTab = (side, tab) => setStatsPanelTabs((prev) => ({ ...prev, [side]: tab }));
    const [teamProfile, setTeamProfile] = useState(null);
    const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);
    const [isWorldMapOnTop, setIsWorldMapOnTop] = useState(true);

    const hallHistoryIndex = useMemo(() => indexByTeam(buildHallEntries(hallOfFame)), [hallOfFame]);
    const liveHistoryEntries = useMemo(
        () =>
            buildLiveEntries(
                { stages: { stage1, stage2, stage3 }, playoffs, qualifier, qualifierOwner: qualifier?.owner ?? null, cst, gccMatchdays: gcc?.matchdays, pemMain, pemStage1, ecl, skylines, pgxCm, pgxIm, essLq, essCh, essFin, swcSc, swcMain, ewcOq, ewcMain, pmsGroups: premierSeries?.event === "groups" ? premierEvent : null, pmsShowdown: premierSeries?.event === "showdown" ? premierEvent : null, pmsFinal: premierSeries?.event === "final" ? premierEvent : null, pmWorld: premierSeries?.event === "world" ? premierEvent : null, ...(isOpsEvent(opsTwin?.series?.event) && opsTwin?.event ? { [opsTwin.series.event]: opsTwin.event } : {}), ...(isOpsEvent(premierSeries?.event) && premierEvent ? { [premierSeries.event]: premierEvent } : {}) },
                { isPemBig: isPemBigSeries, pemType },
            ),
        [stage1, stage2, stage3, playoffs, qualifier, cst, gcc, pemMain, pemStage1, ecl, skylines, pgxCm, pgxIm, essLq, essCh, essFin, swcSc, swcMain, ewcOq, ewcMain, premierEvent, premierSeries?.event, opsTwin, pemType, isPemBigSeries],
    );

    const teamViewsOf = useCallback(
        (teamId) => teamEntries(hallHistoryIndex, liveHistoryEntries, teamId).map((entry) => teamView(entry, teamId)),
        [hallHistoryIndex, liveHistoryEntries],
    );
    const livePlayedTimes = useMemo(() => liveHistoryEntries.map((entry) => entry.time), [liveHistoryEntries]);
    const seasonNow = getSeason();
    setPrematchSource({
        viewsOf: teamViewsOf,
        records: hallOfFame,
        liveTimes: livePlayedTimes,
        host: currentHost,
        offseason: seasonNow?.offseason?.number === seasonNow?.number ? seasonNow?.offseason ?? null : null,
    });

    const getMatchPlacings = (match, teamId) => {
        const current = teamPlacings?.[teamId] ?? EMPTY_TEAM_PLACINGS;
        if (!match?.played || teamId == null) return current;
        const saved = match.placingsMeta?.[teamId];
        if (saved) return { ...EMPTY_TEAM_PLACINGS, ...saved };
        const archivedTime = modalContext?.isArchivedHallOfFame && selectedHallMatch?.record ? hallRecordTime(selectedHallMatch.record) - 1 : null;
        const time = match.ratingMeta?.debug?.playedAtMs ?? archivedTime ?? Date.now();
        return placingsAtTime(teamPlacings, hallOfFame, teamId, time);
    };

    const getTeamForm = (teamId, beforeMatch = null, opponentId = null) => {
        if (teamId == null) return null;
        const all = teamEntries(hallHistoryIndex, liveHistoryEntries, teamId);
        let list = all;
        let latest = true;
        if (beforeMatch) {
            const at = all.findIndex((entry) => entry.signature === matchSignature(beforeMatch));
            const playedAt = beforeMatch.ratingMeta?.debug?.playedAtMs;
            list = at >= 0 ? all.slice(at + 1) : playedAt ? all.filter((entry) => entry.time < playedAt) : all;
            latest = at >= 0 ? at === 0 : !playedAt || !all.some((entry) => entry.time > playedAt);
        }
        const views = list.map((entry) => teamView(entry, teamId));
        const meetings = opponentId == null ? [] : views.filter((view) => String(view.opponent?.id) === String(opponentId));
        const h2h = meetings.length ? { views: meetings.slice(0, 5), stats: teamStatsOf(meetings), latest } : null;
        return { views: views.slice(0, 5), stats: teamStatsOf(views), latest, h2h };
    };

    const profileTeamId = teamProfile?.teamId ?? null;
    const profileHistory = useMemo(() => {
        if (profileTeamId == null) return null;
        const views = teamEntries(hallHistoryIndex, liveHistoryEntries, profileTeamId).map((entry) => teamView(entry, profileTeamId));
        return { views, stats: teamStatsOf(views) };
    }, [profileTeamId, hallHistoryIndex, liveHistoryEntries]);

    const selectHallTabsFor = (ctx) => {
        if (ctx.type === "qualifier" || ctx.type === "pemGroup") hall.setHallQualifierGroup(ctx.group);
        if (ctx.type === "pemStage1") hall.setHallStage1Group(ctx.group);
        if ((ctx.type === "essCh" || ctx.type === "pgxCm" || ctx.type === "swcMain") && ctx.section === "groups" && ctx.group) hall.setHallStage1Group(ctx.group);
        if (ctx.type === "swcSc" && ctx.group) hall.setHallStage1Group(ctx.group);
        if ((ctx.type === "ewcOq" || ctx.type === "ewcMain") && ctx.group) hall.setHallStage1Group(ctx.section === "playoffs" ? "PO" : ctx.section === "knockout" ? "KO" : ctx.section === "playin" ? "PI" : ctx.group);
    };

    const [hallSpotlight, setHallSpotlight] = useState(null);
    const clearHallSpotlight = useCallback(() => setHallSpotlight(null), []);
    useMatchSpotlight(hallSpotlight, isHallOfFameOpen && !isMatchModalOpen, clearHallSpotlight);

    useEffect(() => {
        if (!isHallOfFameOpen) setHallSpotlight(null);
    }, [isHallOfFameOpen]);

    const launchHistoryEntry = (entry) => {
        const { ctx, match, idx, record } = entry;
        setBreakdownSet(null);
        if (entry.source === "hall") {
            if (ctx.type === "swiss") openArchivedSwissMatchModal(record, ctx.stageKey, ctx.net, idx, match);
            else if (ctx.type === "playoffs") openArchivedHallMatchModal(record, ctx.stage, idx, match);
            else if (ctx.type === "cstGroup") openArchivedCstGroupMatchModal(record, ctx.group, idx, match);
            else if (ctx.type === "gccLeague") openArchivedGccLeagueMatchModal(record, ctx.dayIndex, idx, match);
            else if (ctx.type === "qualifier") openArchivedQualifierMatchModal(record, ctx.group, ctx.stage, idx, match);
            else if (ctx.type === "pemGroup") openArchivedPemGroupMatchModal(record, ctx.group, ctx.stage, idx, match);
            else if (ctx.type === "pemStage1") openArchivedPemStage1MatchModal(record, ctx.group, ctx.stage, idx, match);
            else if (ctx.type === "ecl") openArchivedEclMatchModal(record, null, ctx.stage, idx, match);
            else if (ctx.type === "skyline") openArchivedSkylinesMatchModal(record, match);
            else if (ctx.type === "pgxCm" || ctx.type === "pgxIm") openArchivedPgxMatchModal(ctx.type, record, match, ctx.section);
            else openArchivedEssMatchModal(ctx.type, record, match, ctx.section);
            return;
        }
        setSelectedHallMatch(null);
        if (ctx.type === "swiss") openSwissMatchModal(ctx.stageKey, ctx.net, match.id, true);
        else if (ctx.type === "playoffs") openPlayoffsMatchModal(ctx.stage, match.id, true);
        else if (ctx.type === "cstGroup") openCstGroupMatchModal(ctx.group, match.id, true);
        else if (ctx.type === "gccLeague") openGccLeagueMatchModal(match.id, true);
        else if (ctx.type === "qualifier") openQualifierMatchModal(ctx.group, ctx.stage, match.id, true);
        else if (ctx.type === "pemGroup") openPemGroupMatchModal(ctx.group, ctx.stage, match.id, true);
        else if (ctx.type === "pemStage1") openPemStage1MatchModal(ctx.group, ctx.stage, match.id, true);
        else if (ctx.type === "ecl") openEclMatchModal(null, ctx.stage, match.id, true);
        else if (ctx.type === "skyline") openSkylinesMatchModal(match.id, true);
        else if (ctx.type === "pgxCm" || ctx.type === "pgxIm") openPgxMatchModal(ctx.type, match.id);
        else openEssMatchModal(ctx.type, match.id);
    };

    const openHistoryEntry = (entry, profileView = null) => {
        holdModalStill();
        const { ui: progressUi } = getProgress();
        historyStackRef.current.push(
            profileView && teamProfile
                ? { kind: "profile", teamId: teamProfile.teamId, view: profileView, fromMatch: !!teamProfile.fromMatch }
                : {
                    kind: "modal",
                    modalContext,
                    modalLeftTeam,
                    modalRightTeam,
                    hasChosen,
                    selectedHallMatch,
                    isHallOfFameOpen,
                    selectedHallTournament,
                    hallQualifierGroup: hall.hallQualifierGroup,
                    hallStage1Group: hall.hallStage1Group,
                    scrollY: window.scrollY,
                    insuranceArmed: progressUi.insuranceArmed,
                    bonusArmed: progressUi.bonusArmed,
                },
        );
        launchHistoryEntry(entry);
    };

    const restoreHistory = (snap) => {
        holdModalStill();
        setBreakdownSet(null);
        if (snap.kind === "profile") {
            setIsMatchModalOpen(false);
            setModalContext(null);
            setModalLeftTeam(null);
            setModalRightTeam(null);
            setHasChosen(false);
            setSelectedHallMatch(null);
            if (isHallOfFameOpen) {
                setIsHallOfFameOpen(false);
                setSelectedHallTournament(null);
            }
            setIsLeaderboardOpen(true);
            setTeamProfile({ teamId: snap.teamId, origin: null, restored: true, savedView: snap.view, fromMatch: !!snap.fromMatch });
            return;
        }
        setIsHallOfFameOpen(snap.isHallOfFameOpen);
        setSelectedHallTournament(snap.selectedHallTournament);
        hall.setHallQualifierGroup(snap.hallQualifierGroup);
        hall.setHallStage1Group(snap.hallStage1Group);
        setSelectedHallMatch(snap.selectedHallMatch);
        setModalContext(snap.modalContext);
        setModalLeftTeam(snap.modalLeftTeam);
        setModalRightTeam(snap.modalRightTeam);
        setHasChosen(snap.hasChosen);
        setIsMatchModalOpen(true);
        if (snap.fromModal) {
            setIsLeaderboardOpen(snap.isLeaderboardOpen);
            setTeamProfile(snap.teamProfile ? { ...snap.teamProfile, origin: null, restored: true } : null);
        }
        progressSetInsuranceArmed(snap.insuranceArmed);
        progressSetBonusArmed(snap.bonusArmed);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                lenisRef.current?.scrollTo(snap.scrollY, { immediate: true });
                window.scrollTo(0, snap.scrollY);
            }),
        );
    };

    const openProfileTournament = (entry, profileView) => {
        if (!entry?.record) return;
        historyStackRef.current = historyStackRef.current.filter((snap) => snap.fromModal);
        setTeamProfile((prev) => (prev ? { ...prev, origin: null, restored: true, savedView: profileView } : prev));
        hall.setHallReturnOnLeave(true);
        setSelectedHallMatch(null);
        setIsHallOfFameOpen(true);
        hall.openLinkedHallRecord(entry.record);
        selectHallTabsFor(entry.ctx);
        setHallSpotlight(matchDomKey(entry.match));
    };

    const [trophyRoom, setTrophyRoom] = useState(null);
    const [hallScrollTarget, setHallScrollTarget] = useState(null);

    const openTrophyRoom = (teamId, focus = null) => setTrophyRoom({ teamId: String(teamId), focus, at: Date.now() });
    const closeTrophyRoom = () => setTrophyRoom(null);

    const openTrophyTournament = (record, teamId) => {
        if (!record) return;
        const entry = teamEntries(hallHistoryIndex, liveHistoryEntries, teamId).find((item) => item.record?.id === record.id) ?? null;
        historyStackRef.current = historyStackRef.current.filter((snap) => snap.fromModal);
        setTeamProfile((prev) => (prev ? { ...prev, origin: null, restored: true } : prev));
        hall.setHallReturnOnLeave(true);
        setSelectedHallMatch(null);
        setIsHallOfFameOpen(true);
        hall.openLinkedHallRecord(record);
        if (entry) {
            selectHallTabsFor(entry.ctx);
            setHallScrollTarget({ selector: `[data-match-key="${CSS.escape(matchDomKey(entry.match))}"]`, at: Date.now() });
            setHallSpotlight(matchDomKey(entry.match));
        } else {
            setHallScrollTarget({ selector: `[data-podium-team="${CSS.escape(String(teamId))}"]`, podium: true, at: Date.now() });
        }
    };

    useEffect(() => {
        if (!hallScrollTarget || !isHallOfFameOpen) return undefined;
        let cancelled = false;
        let frame = 0;
        let spot = 0;
        const started = performance.now();
        const find = () => {
            if (cancelled) return;
            const el = document.querySelector(hallScrollTarget.selector);
            const rect = el?.getBoundingClientRect();
            if (el && rect.height > 0) {
                const target = Math.max(0, rect.top + window.scrollY - window.innerHeight / 2 + rect.height / 2);
                if (lenisRef.current) lenisRef.current.scrollTo(target, { duration: 1.4 });
                else window.scrollTo({ top: target, behavior: "smooth" });
                if (hallScrollTarget.podium) spot = setTimeout(() => playSpotlight(el), 1500);
                return;
            }
            if (performance.now() - started < 6000) frame = requestAnimationFrame(find);
        };
        const timer = setTimeout(() => {
            frame = requestAnimationFrame(find);
        }, 650);
        return () => {
            cancelled = true;
            clearTimeout(timer);
            clearTimeout(spot);
            cancelAnimationFrame(frame);
        };
    }, [hallScrollTarget, isHallOfFameOpen]);

    useEffect(() => {
        if (!isLeaderboardOpen && !isHallOfFameOpen) setTrophyRoom(null);
    }, [isLeaderboardOpen, isHallOfFameOpen]);

    const leaderboardScrollRef = useRef(0);

    const openTeamProfile = (team, origin) => {
        leaderboardScrollRef.current = window.scrollY;
        historyStackRef.current = [];
        setIsWorldMapOnTop(false);
        setTeamProfile({ teamId: team.id, origin, restored: false, savedView: null });
    };

    const [profileFlood, setProfileFlood] = useState(null);
    const [modalPresenceKey, setModalPresenceKey] = useState(0);

    const modalCircleOf = (team) => {
        const overlay = document.querySelector(`.${css.match_modal_overlay}`);
        const name = `Team ${team.name}`;
        const circles = [...(overlay?.querySelectorAll(`.${css.team_circle_ro32}`) ?? [])].filter(
            (el) => (el.getAttribute("title") ?? el.dataset.tip) === name && el.getBoundingClientRect().width > 0,
        );
        const circle = circles.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
        if (!circle) return null;
        const rect = circle.getBoundingClientRect();
        const style = getComputedStyle(circle);
        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            size: rect.width,
            border: parseFloat(style.borderTopWidth) || 0,
            borderColor: style.borderTopColor,
        };
    };

    const openProfileFromModal = (team, origin) => {
        if (!team?.id || profileFlood) return;
        setProfileFlood({ team, origin: modalCircleOf(team) ?? origin });
    };

    const finishProfileFlood = () => {
        const flood = profileFlood;
        if (!flood) return;
        const { team, origin } = flood;
        const { ui: progressUi } = getProgress();
        historyStackRef.current.push({
            kind: "modal",
            fromModal: true,
            modalContext,
            modalLeftTeam,
            modalRightTeam,
            hasChosen,
            selectedHallMatch,
            isHallOfFameOpen,
            selectedHallTournament,
            hallQualifierGroup: hall.hallQualifierGroup,
            hallStage1Group: hall.hallStage1Group,
            scrollY: window.scrollY,
            insuranceArmed: progressUi.insuranceArmed,
            bonusArmed: progressUi.bonusArmed,
            isLeaderboardOpen,
            teamProfile,
        });
        setBreakdownSet(null);
        setIsMatchModalOpen(false);
        setModalContext(null);
        setModalLeftTeam(null);
        setModalRightTeam(null);
        setHasChosen(false);
        setSelectedHallMatch(null);
        if (isHallOfFameOpen) {
            setIsHallOfFameOpen(false);
            setSelectedHallTournament(null);
        }
        setIsLeaderboardOpen(true);
        setTeamProfile({ teamId: team.id, origin, restored: false, savedView: null, fromMatch: true, flooded: true });
        setProfileFlood(null);
        setModalPresenceKey((k) => k + 1);
    };

    const closeTeamProfile = () => {
        const stack = historyStackRef.current;
        if (stack[stack.length - 1]?.fromModal) {
            restoreHistory(stack.pop());
            return;
        }
        historyStackRef.current = [];
        setTeamProfile(null);
        const y = leaderboardScrollRef.current;
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                if (Math.abs(window.scrollY - y) < 2) return;
                lenisRef.current?.scrollTo(y, { immediate: true });
                window.scrollTo(0, y);
            }),
        );
    };

    useEffect(() => {
        if (isLeaderboardOpen) return;
        const stack = historyStackRef.current;
        if (stack[stack.length - 1]?.fromModal) restoreHistory(stack.pop());
        else setTeamProfile(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLeaderboardOpen]);

    const closeMatchModal = () => {
        if (historyStackRef.current.length) {
            restoreHistory(historyStackRef.current.pop());
            return;
        }
        const isArchivedHallModal = !!modalContext?.isArchivedHallOfFame;

        setIsMatchModalOpen(false);
        setModalContext(null);
        setModalLeftTeam(null);
        setModalRightTeam(null);
        setHasChosen(false);
        setBreakdownSet(null);

        if (isArchivedHallModal) {
            setSelectedHallMatch(null);
        }
    };

    useEffect(() => {
        if (!closeWithEscape) return undefined;
        const onKeyDown = (e) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            if (isRestartModalOpen) {
                setIsRestartModalOpen(false);
            } else if (isTerminateModalOpen) {
                setIsTerminateModalOpen(false);
            } else if (getBreakdownSet() !== null) {
                setBreakdownSet(-1);
                requestAnimationFrame(() => setBreakdownSet(null));
            } else if (isMatchModalOpen) {
                closeMatchModal();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [closeWithEscape, isRestartModalOpen, isTerminateModalOpen, isMatchModalOpen, modalContext]);

    const handleChooseLeft = () => {
        if (modalContext?.locked) return;
        setHasChosen(true);
    };

    const handleChooseRight = () => {
        if (!modalLeftTeam || !modalRightTeam || modalContext?.locked) return;
        setModalLeftTeam(modalRightTeam);
        setModalRightTeam(modalLeftTeam);
        setHasChosen(true);
    };

    const isPickOnRight =
        hasChosen &&
        !currentModalMatch?.played &&
        !!modalLeftTeam &&
        currentModalMatch?.slotB?.id === modalLeftTeam.id &&
        currentModalMatch?.slotA?.id === modalRightTeam?.id;

    const handleStartMatch = () => {
        startPickedMatch();
        if (isPickOnRight) setSeriesState((prev) => (prev.active ? { ...prev, pickIsRight: true } : prev));
    };

    const startPickedMatch = () => {
        if (!hasChosen || !modalContext || !modalLeftTeam || !modalRightTeam) return;
        if (modalContext.readOnly || modalContext.locked) return;

        toast("First Half begins", {
            icon: "🏁",
            duration: 3000,
            variant: "series",
        });

        const pickedTeamId = modalLeftTeam.id;
        const pickChance = (() => {
            try {
                return getMatchWinPrediction({
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    leftStats: teamStatsRef.current?.[modalLeftTeam.id],
                    rightStats: teamStatsRef.current?.[modalRightTeam.id],
                    ratings: teamRatingsRef.current,
                    teams: allTeams,
                    matchContext: modalContext,
                    bestOf: modalBestOf,
                }).leftWinProbability;
            } catch {
                return null;
            }
        })();
        const pickPerks = progressBuildPickPerks({
            chance: pickChance,
            stage: progressStageOf(modalContext),
            label: [modalStageSmallLabel, modalTitle].filter(Boolean).join(" · "),
            bestOf: modalBestOf,
            roundKey: `${modalContext.type}|${modalContext.group ?? ""}|${modalContext.section ?? ""}|${modalContext.stage ?? modalContext.net ?? ""}`,
            knockout: isKnockoutRoundContext(modalContext),
            elimination: isKnockoutContext(modalContext),
            needed: neededPickemPoints,
        });

        if (modalContext.type === "swiss") {
            const { stageKey, net, matchId, format = null } = modalContext;
            const bestOf = getBestOfForSwissNet(net, stageKey, format);

            const stageObj = stageKey === "stage1" ? stage1 : stageKey === "stage2" ? stage2 : stage3;
            const netArr = (stageObj && stageObj.matchesByNet && stageObj.matchesByNet[net]) ? stageObj.matchesByNet[net] : [];
            const swissMatchNumber = Math.max(1, (netArr || []).findIndex((m) => m.id === matchId) + 1);

            const applyPick = (setter, stageObj) => {
                const copy = {
                    ...stageObj,
                    teams: stageObj.teams.map((t) => ({ ...t })),
                    matchesByNet: { ...stageObj.matchesByNet },
                };
                const arr = [...(copy.matchesByNet[net] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return;
                const m = { ...arr[idx] };
                m.pickTeamId = pickedTeamId;
                m.perks = pickPerks;
                m.setHistory = [];
                arr[idx] = m;
                copy.matchesByNet[net] = arr;
                setter(copy);
            };

            if (stageKey === "stage1") applyPick(setStage1, stage1);
            if (stageKey === "stage2") applyPick(setStage2, stage2);
            if (stageKey === "stage3") applyPick(setStage3, stage3);

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: stageKey,
                    swissStageKey: stageKey,
                    swissNet: net,
                    swissMatchId: matchId,
                    swissFormat: format,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    swissMatchNumber: swissMatchNumber,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "swiss",
                        net,
                        swissStageKey: format === PGX_SWISS_FORMAT ? "gpl:stage2" : format === GPL_SWISS_FORMAT ? `gpl:${stageKey}` : stageKey,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "cstGroup") {
            const { group, matchId } = modalContext;
            const groupMatches = cst?.[group]?.matches || [];
            const cstMatchNumber = Math.max(1, groupMatches.findIndex((m) => m.id === matchId) + 1);

            setCst((prev) => {
                if (!prev?.[group]) return prev;
                const matches = (prev[group].matches || []).map((m) =>
                    m.id === matchId ? { ...m, pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] } : m
                );
                const next = { ...prev, [group]: { ...prev[group], matches } };
                cstRef.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);
                lastPlayedCstGroupRef.current = group;
                const hasLostInCstGroupStage = (teamId) =>
                    getCstGroupMatches(cstRef.current).some((m) => m.played && m.loserTeamId === teamId);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "cstGroup",
                    allowTie: true,
                    cstGroup: group,
                    cstMatchId: matchId,
                    cstMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: 1,
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "swiss",
                        swissStageKey: "cst",
                        bestOf: 1,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                        unbeatenEligibleBySide: {
                            left: !hasLostInCstGroupStage(modalLeftTeam?.id),
                            right: !hasLostInCstGroupStage(modalRightTeam?.id),
                        },
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "gccLeague") {
            const { matchday, matchId } = modalContext;
            const dayMatches = gcc?.matchdays?.[matchday - 1] || [];
            const gccMatchNumber = Math.max(1, dayMatches.findIndex((m) => m.id === matchId) + 1);

            setGcc((prev) => {
                if (!prev?.matchdays?.[matchday - 1]) return prev;
                const matchdays = prev.matchdays.map((day, i) =>
                    i === matchday - 1
                        ? day.map((m) => (m.id === matchId ? { ...m, pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] } : m))
                        : day
                );
                const next = { ...prev, matchdays };
                gccRef.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);
                const hasLostInGccLeague = (teamId) =>
                    getGccLeagueMatches(gccRef.current).some((m) => m.played && m.loserTeamId === teamId);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "gccLeague",
                    gccMatchday: matchday,
                    gccMatchId: matchId,
                    gccMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(GCC_LEAGUE_BEST_OF),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "swiss",
                        swissStageKey: "gcc",
                        bestOf: GCC_LEAGUE_BEST_OF,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                        unbeatenEligibleBySide: {
                            left: !hasLostInGccLeague(modalLeftTeam?.id),
                            right: !hasLostInGccLeague(modalRightTeam?.id),
                        },
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "qualifier") {
            const { group, stage, matchId } = modalContext;
            const bestOf = getBestOfForQualifier(stage, qualifier?.owner);

            const stageArr = qualifier?.[group]?.[stage] || [];
            const qualifierMatchNumber = Math.max(1, stageArr.filter((m) => !m.bye).findIndex((m) => m.id === matchId) + 1);

            setQualifier((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stage] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = { ...arr[idx], pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] };
                const next = { ...prev, [group]: { ...prev[group], [stage]: arr } };
                qualifierRef.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "qualifier",
                    qualifierGroup: group,
                    qualifierStage: stage,
                    qualifierMatchId: matchId,
                    qualifierMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "qualifier",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "pemGroup") {
            const { group, stage, matchId } = modalContext;
            const bestOf = getBestOfForPemGroup(stage, group);

            const stageArr = pemMain?.[group]?.[stage] || [];
            const pemGroupMatchNumber = Math.max(1, stageArr.findIndex((m) => m.id === matchId) + 1);

            setPemMain((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stage] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = { ...arr[idx], pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] };
                const next = { ...prev, [group]: { ...prev[group], [stage]: arr } };
                pemMainRef.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "pemGroup",
                    pemGroup: group,
                    pemGroupStage: stage,
                    pemGroupMatchId: matchId,
                    pemGroupMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: group === FM_GROUP ? "fivefoldMain" : "pemGroup",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "ecl") {
            const { stage, matchId } = modalContext;
            const bestOf = getBestOfForEcl(stage);

            const stageArr = ecl?.[stage] || [];
            const eclMatchNumber = Math.max(1, stageArr.findIndex((m) => m.id === matchId) + 1);

            setEcl((prev) => {
                if (!prev?.[stage]) return prev;
                const arr = [...prev[stage]];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = { ...arr[idx], pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] };
                const next = { ...prev, [stage]: arr };
                eclRef.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "ecl",
                    eclStage: stage,
                    eclMatchId: matchId,
                    eclMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "ecl",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "skyline") {
            const { stage, matchId, floor } = modalContext;
            const bestOf = getBestOfForSkylines(stage, floor);
            const spot = locateSkylinesMatch(skylinesRef.current, matchId);

            const next = updateSkylinesMatch(skylinesRef.current, matchId, (m) => ({ ...m, pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] }));
            setSkylines(next);
            skylinesRef.current = next;

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "skyline",
                    skylineStage: stage,
                    skylineMatchId: matchId,
                    skylineFloor: floor,
                    skylineRound: spot?.roundIndex ?? null,
                    skylineMatchNumber: (spot?.idx ?? 0) + 1,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "skyline",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "essLq" || modalContext.type === "essCh" || modalContext.type === "essFin" || isSwcType(modalContext.type) || isEwcType(modalContext.type) || isPremierType(modalContext.type)) {
            const type = modalContext.type;
            const { matchId } = modalContext;
            const container = essContainerOf(type);
            const spot = locateEssMatch(type, container, matchId);
            if (!spot) return;

            const bestOf = essFamilyBestOf(type, spot.stage);
            const pickUpdate = (m) => ({ ...m, pickTeamId: pickedTeamId, perks: pickPerks, setHistory: headStartHistoryOf(m, modalLeftTeam) });

            if (isPremierType(type)) {
                const next = premierOpsOf(type).update(container, matchId, pickUpdate);
                setPremierEvent(next);
                premierEventRef.current = next;
            } else if (type === "ewcOq") {
                const next = updateEwcOqMatch(container, matchId, pickUpdate);
                setEwcOq(next);
                ewcOqRef.current = next;
            } else if (type === "ewcMain") {
                const next = updateEwcMainMatch(container, matchId, pickUpdate);
                setEwcMain(next);
                ewcMainRef.current = next;
            } else if (type === "swcSc") {
                const next = updateSwcScMatch(container, matchId, pickUpdate);
                setSwcSc(next);
                swcScRef.current = next;
            } else if (type === "swcMain") {
                const next = updateSwcMainMatch(container, matchId, pickUpdate);
                setSwcMain(next);
                swcMainRef.current = next;
            } else if (type === "essLq") {
                const next = updateEssLadderMatch(container, matchId, pickUpdate);
                setEssLq(next);
                essLqRef.current = next;
            } else if (type === "essCh") {
                const next = updateEssChallengerMatch(container, matchId, pickUpdate);
                setEssCh(next);
                essChRef.current = next;
            } else {
                const next = updateEssFinalMatch(container, matchId, pickUpdate);
                setEssFin(next);
                essFinRef.current = next;
            }

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);
                const seriesExtras = isPremierType(type) ? premierOpsOf(type).seriesExtras?.(container, spot, modalLeftTeam, modalRightTeam) ?? {} : {};

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: type,
                    essMatchId: matchId,
                    essStage: spot.stage,
                    essSection: spot.section,
                    essGroup: spot.group ?? null,
                    essMatchNumber: isPremierType(type) ? premierMatchNumberOf(type, container, matchId) : Number(String(matchId).split("-").pop()) || 1,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    ...headStartSeriesOf(spot.match, modalLeftTeam),
                    ...seriesExtras,
                    ...(seriesExtras.setEdge ? setStartMinis(seriesExtras.setEdge) : {}),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: type,
                        playoffsStage: spot.stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "pgxCm" || modalContext.type === "pgxIm") {
            const isCm = modalContext.type === "pgxCm";
            const { matchId } = modalContext;
            const container = isCm ? pgxCmRef.current : pgxImRef.current;
            const spot = locatePgxMatch(modalContext.type, container, matchId);
            if (!spot) return;

            const bestOf = isCm ? getBestOfForPgxCandidate(spot.stage) : getBestOfForPgxInternational(spot.stage);
            const pickUpdate = (m) => ({ ...m, pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] });

            if (isCm) {
                const next = updatePgxCandidateMatch(container, matchId, pickUpdate);
                setPgxCm(next);
                pgxCmRef.current = next;
            } else {
                const next = updatePgxInternationalMatch(container, matchId, pickUpdate);
                setPgxIm(next);
                pgxImRef.current = next;
            }

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: modalContext.type,
                    pgxMatchId: matchId,
                    pgxStage: spot.stage,
                    pgxSection: spot.section,
                    pgxGroup: spot.group ?? null,
                    pgxMatchNumber: Number(String(matchId).split("-").pop()) || 1,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: modalContext.type,
                        playoffsStage: spot.stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "pemStage1") {
            const { group, stage, matchId } = modalContext;
            const bestOf = getBestOfForPemStage1(stage);

            const stageArr = pemStage1?.[group]?.[stage] || [];
            const pemStage1MatchNumber = Math.max(1, stageArr.findIndex((m) => m.id === matchId) + 1);

            setPemStage1((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stage] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = { ...arr[idx], pickTeamId: pickedTeamId, perks: pickPerks, setHistory: [] };
                const next = { ...prev, [group]: { ...prev[group], [stage]: arr } };
                pemStage1Ref.current = next;
                return next;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "pemStage1",
                    pemStage1Group: group,
                    pemStage1Stage: stage,
                    pemStage1MatchId: matchId,
                    pemStage1MatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "pemStage1",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
            return;
        }

        if (modalContext.type === "playoffs") {
            const { stage, matchId } = modalContext;
            const bestOf = getBestOfForPlayoffs(stage, playoffs?.kind);

            const stageArr = (playoffs && playoffs[stage]) ? playoffs[stage] : [];
            const playoffsMatchNumber = Math.max(
                1,
                stageArr.findIndex((m) => m.id === matchId) + 1
            );

            setPlayoffs((prev) => {
                if (!prev) return prev;
                const copy = { ...prev, [stage]: [...prev[stage]] };
                const idx = copy[stage].findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                const m = { ...copy[stage][idx] };
                m.pickTeamId = pickedTeamId;
                m.perks = pickPerks;
                m.setHistory = [];
                copy[stage][idx] = m;
                return copy;
            });

            clearRoundLog();

            {
                const seededStats = seedWithLimits(teamStatsRef.current, modalLeftTeam.id, modalRightTeam.id);

                setSeriesState({
                    ...defaultSeriesState,
                    active: true,
                    phase: "playoffs",
                    playoffsStage: stage,
                    playoffsMatchId: matchId,
                    playoffsMatchNumber,
                    leftTeam: modalLeftTeam,
                    rightTeam: modalRightTeam,
                    setsToWin: calcSetsToWin(bestOf),
                    initialStats: seededStats,
                    liveStats: seededStats,
                    matchCtx: buildMatchStatContext({
                        kind: "playoffs",
                        playoffsStage: stage,
                        bestOf,
                        leftTeam: modalLeftTeam,
                        rightTeam: modalRightTeam,
                        seededStats,
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                    }),
                });
            }

            closeMatchModal();
        }
    };

    const updateSeriesMatch = (update) => {
        if (seriesState.phase === "cstGroup" && seriesState.cstGroup && seriesState.cstMatchId) {
            const group = seriesState.cstGroup;
            const matchId = seriesState.cstMatchId;

            setCst((prev) => {
                if (!prev?.[group]) return prev;
                const matches = (prev[group].matches || []).map((m) =>
                    m.id === matchId ? update(m) : m
                );
                const next = { ...prev, [group]: { ...prev[group], matches } };
                cstRef.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "gccLeague" && seriesState.gccMatchday && seriesState.gccMatchId) {
            const dayIndex = seriesState.gccMatchday - 1;
            const matchId = seriesState.gccMatchId;

            setGcc((prev) => {
                if (!prev?.matchdays?.[dayIndex]) return prev;
                const matchdays = prev.matchdays.map((day, i) =>
                    i === dayIndex
                        ? day.map((m) => (m.id === matchId ? update(m) : m))
                        : day
                );
                const next = { ...prev, matchdays };
                gccRef.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "qualifier" && seriesState.qualifierGroup && seriesState.qualifierStage && seriesState.qualifierMatchId) {
            const group = seriesState.qualifierGroup;
            const stageKey = seriesState.qualifierStage;
            const matchId = seriesState.qualifierMatchId;

            setQualifier((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stageKey] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = update(arr[idx]);
                const next = { ...prev, [group]: { ...prev[group], [stageKey]: arr } };
                qualifierRef.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "pemGroup" && seriesState.pemGroup && seriesState.pemGroupStage && seriesState.pemGroupMatchId) {
            const group = seriesState.pemGroup;
            const stageKey = seriesState.pemGroupStage;
            const matchId = seriesState.pemGroupMatchId;

            setPemMain((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stageKey] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = update(arr[idx]);
                const next = { ...prev, [group]: { ...prev[group], [stageKey]: arr } };
                pemMainRef.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "ecl" && seriesState.eclStage && seriesState.eclMatchId) {
            const stageKey = seriesState.eclStage;
            const matchId = seriesState.eclMatchId;

            setEcl((prev) => {
                if (!prev?.[stageKey]) return prev;
                const arr = [...prev[stageKey]];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = update(arr[idx]);
                const next = { ...prev, [stageKey]: arr };
                eclRef.current = next;
                return next;
            });
            return;
        }
        if ((seriesState.phase === "essLq" || seriesState.phase === "essCh" || seriesState.phase === "essFin" || isSwcType(seriesState.phase) || isEwcType(seriesState.phase) || isPremierType(seriesState.phase)) && seriesState.essMatchId) {
            const matchId = seriesState.essMatchId;
            if (isPremierType(seriesState.phase)) {
                const premierHistoryOps = premierOpsOf(seriesState.phase);
                setPremierEvent((prev) => {
                    const next = premierHistoryOps.update(prev, matchId, update);
                    premierEventRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "ewcOq") {
                setEwcOq((prev) => {
                    const next = updateEwcOqMatch(prev, matchId, update);
                    ewcOqRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "ewcMain") {
                setEwcMain((prev) => {
                    const next = updateEwcMainMatch(prev, matchId, update);
                    ewcMainRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "swcSc") {
                setSwcSc((prev) => {
                    const next = updateSwcScMatch(prev, matchId, update);
                    swcScRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "swcMain") {
                setSwcMain((prev) => {
                    const next = updateSwcMainMatch(prev, matchId, update);
                    swcMainRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "essLq") {
                setEssLq((prev) => {
                    const next = updateEssLadderMatch(prev, matchId, update);
                    essLqRef.current = next;
                    return next;
                });
            } else if (seriesState.phase === "essCh") {
                setEssCh((prev) => {
                    const next = updateEssChallengerMatch(prev, matchId, update);
                    essChRef.current = next;
                    return next;
                });
            } else {
                setEssFin((prev) => {
                    const next = updateEssFinalMatch(prev, matchId, update);
                    essFinRef.current = next;
                    return next;
                });
            }
            return;
        }
        if ((seriesState.phase === "pgxCm" || seriesState.phase === "pgxIm") && seriesState.pgxMatchId) {
            const matchId = seriesState.pgxMatchId;
            if (seriesState.phase === "pgxCm") {
                setPgxCm((prev) => {
                    const next = updatePgxCandidateMatch(prev, matchId, update);
                    pgxCmRef.current = next;
                    return next;
                });
            } else {
                setPgxIm((prev) => {
                    const next = updatePgxInternationalMatch(prev, matchId, update);
                    pgxImRef.current = next;
                    return next;
                });
            }
            return;
        }
        if (seriesState.phase === "skyline" && seriesState.skylineMatchId) {
            const matchId = seriesState.skylineMatchId;
            setSkylines((prev) => {
                const next = updateSkylinesMatch(prev, matchId, update);
                skylinesRef.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "pemStage1" && seriesState.pemStage1Group && seriesState.pemStage1Stage && seriesState.pemStage1MatchId) {
            const group = seriesState.pemStage1Group;
            const stageKey = seriesState.pemStage1Stage;
            const matchId = seriesState.pemStage1MatchId;

            setPemStage1((prev) => {
                if (!prev?.[group]) return prev;
                const arr = [...(prev[group][stageKey] || [])];
                const idx = arr.findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                arr[idx] = update(arr[idx]);
                const next = { ...prev, [group]: { ...prev[group], [stageKey]: arr } };
                pemStage1Ref.current = next;
                return next;
            });
            return;
        }
        if (seriesState.phase === "playoffs" && playoffs && seriesState.playoffsStage && seriesState.playoffsMatchId) {
            const stageKey = seriesState.playoffsStage;
            const matchId = seriesState.playoffsMatchId;

            setPlayoffs((prev) => {
                if (!prev) return prev;
                const copy = { ...prev, [stageKey]: [...prev[stageKey]] };
                const idx = copy[stageKey].findIndex((m) => m.id === matchId);
                if (idx < 0) return prev;
                copy[stageKey][idx] = update(copy[stageKey][idx]);
                return copy;
            });
            return;
        }
        const stageKey = seriesState.swissStageKey;
        const net = seriesState.swissNet;
        const matchId = seriesState.swissMatchId;

        const apply = (setter, stg) => {
            const copy = {
                ...stg,
                teams: stg.teams.map((t) => ({ ...t })),
                matchesByNet: { ...stg.matchesByNet },
            };
            const arr = [...(copy.matchesByNet[net] || [])];
            const idx = arr.findIndex((m) => m.id === matchId);
            if (idx < 0) return;
            arr[idx] = update(arr[idx]);
            copy.matchesByNet[net] = arr;
            setter(copy);
        };

        if (stageKey === "stage1" && stage1) apply(setStage1, stage1);
        if (stageKey === "stage2" && stage2) apply(setStage2, stage2);
        if (stageKey === "stage3" && stage3) apply(setStage3, stage3);
    };

    const appendSetToCurrentMatchHistory = (
        wins,
        losses,
        won,
        firstHalfLeft,
        firstHalfRight,
        extendedRounds,
        extra = {}
    ) => {
        const setEntry = (history) => [
            ...(history || []),
            {
                set: (history?.length || 0) + 1,
                wins,
                losses,
                won,
                firstHalfLeft,
                firstHalfRight,
                extendedRounds,
                roundLog: roundLogRef.current.map((e) => ({ ...e })),
                ...extra,
            },
        ];
        updateSeriesMatch((m) => ({ ...m, setHistory: setEntry(m.setHistory) }));
    };

    const canRecallSeries =
        isFreshPemSeries(seriesState) &&
        seriesState.phase !== "phantom" &&
        (seriesState.tiebreakerPhase ?? "idle") === "idle" &&
        !simulation &&
        !quickSimActiveRef.current;

    const recallSeries = () => {
        if (!canRecallSeries || isButtonLocked) return;
        const s = seriesState;
        updateSeriesMatch((m) => {
            const next = { ...m, pickTeamId: null, setHistory: [] };
            delete next.perks;
            return next;
        });
        progressRecallPick();
        clearRoundLog();
        peekedRawRef.current = null;
        setPeekedRoll(null);
        setActiveCheat(null);
        setSeriesState(defaultSeriesState);

        if (s.phase === "cstGroup") openCstGroupMatchModal(s.cstGroup, s.cstMatchId);
        else if (s.phase === "gccLeague") openGccLeagueMatchModal(s.gccMatchId);
        else if (s.phase === "qualifier") openQualifierMatchModal(s.qualifierGroup, s.qualifierStage, s.qualifierMatchId);
        else if (s.phase === "pemGroup") openPemGroupMatchModal(s.pemGroup, s.pemGroupStage, s.pemGroupMatchId);
        else if (s.phase === "pemStage1") openPemStage1MatchModal(s.pemStage1Group, s.pemStage1Stage, s.pemStage1MatchId);
        else if (s.phase === "ecl") openEclMatchModal(null, s.eclStage, s.eclMatchId);
        else if (s.phase === "skyline") openSkylinesMatchModal(s.skylineMatchId);
        else if (s.phase === "playoffs") openPlayoffsMatchModal(s.playoffsStage, s.playoffsMatchId);
        else if (s.phase === "pgxCm" || s.phase === "pgxIm") openPgxMatchModal(s.phase, s.pgxMatchId);
        else if (s.swissMatchId) openSwissMatchModal(s.swissStageKey, s.swissNet, s.swissMatchId);
        else if (s.essMatchId) openEssMatchModal(s.phase, s.essMatchId);
        setModalContext((prev) => (prev ? { ...prev, look: "current", locked: false } : prev));
    };

    const mapSeriesScoresToSlots = (match, leftTeam, rightTeam, leftSets, rightSets) => {
        if (!match?.slotA || !match?.slotB || !leftTeam || !rightTeam) {
            return { scoreLeft: leftSets, scoreRight: rightSets };
        }

        const slotAId = match.slotA.id;
        const slotBId = match.slotB.id;

        const leftId = leftTeam.id;
        const rightId = rightTeam.id;

        const scoreLeft =
            slotAId === leftId ? leftSets :
                slotAId === rightId ? rightSets :
                    0;

        const scoreRight =
            slotBId === rightId ? rightSets :
                slotBId === leftId ? leftSets :
                    0;

        return { scoreLeft, scoreRight };
    };

    const getSwissNetHighlights = (stageObj, net) => {
        if (!stageObj) return { currentId: null, nextId: null };

        const matches = stageObj?.matchesByNet?.[net] || [];
        if (!matches.length) return { currentId: null, nextId: null };
        const currentIndex = matches.findIndex((m) => canOpenSwissMatch(stageObj, net, m));

        if (currentIndex < 0) return { currentId: null, nextId: null };

        const current = matches[currentIndex];

        const nextIndex = matches.findIndex((m, idx) => {
            if (idx <= currentIndex) return false;
            if (m.played) return false;
            return !!m.slotA && !!m.slotB;
        });

        return {
            currentId: current?.id ?? null,
            nextId: nextIndex >= 0 ? matches[nextIndex]?.id ?? null : null,
        };
    };

    const getCommittedSeriesScore = ({
        bestOf,
        seriesState,
        matchObj,
        seriesLeftSets,
        seriesRightSets,
    }) => {
        if (bestOf === 1) {
            const roundLeft = seriesState.roundWins;
            const roundRight = seriesState.roundLosses;

            return mapSeriesScoresToSlots(
                matchObj,
                seriesState.leftTeam,
                seriesState.rightTeam,
                roundLeft,
                roundRight
            );
        }

        return mapSeriesScoresToSlots(
            matchObj,
            seriesState.leftTeam,
            seriesState.rightTeam,
            seriesLeftSets,
            seriesRightSets
        );
    };

    const STAGE_ORDER = ["ro32", "po", "ro16", "qf", "sf", "thirdPlace", "gf"];

    const currentPlayablePlayoffsMatch = useMemo(() => {
        if (!playoffs) return null;

        for (const stage of STAGE_ORDER) {
            const stageMatches = playoffs[stage];
            if (!stageMatches) continue;

            for (let i = 0; i < stageMatches.length; i++) {
                if (canOpenPlayoffsMatch(playoffs, stage, i)) {
                    return { stage, index: i, id: stageMatches[i]?.id };
                }
            }
        }

        return null;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playoffs]);

    const nextPlayoffsMatch = useMemo(() => {
        if (!playoffs || !currentPlayablePlayoffsMatch) return null;

        const { stage, index } = currentPlayablePlayoffsMatch;

        for (const s of STAGE_ORDER.slice(STAGE_ORDER.indexOf(stage))) {
            const stageMatches = playoffs[s] || [];
            for (let i = s === stage ? index + 1 : 0; i < stageMatches.length; i++) {
                const m = stageMatches[i];
                if (m && !m.played) return { stage: s, index: i, id: m.id };
            }
        }

        return null;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playoffs, currentPlayablePlayoffsMatch]);

    const extendedRoundDetails = seriesState.tiebreakerPhase === "extended"
        ? buildExtendedRoundDetails(seriesState.extendedRounds, roundLogRef.current)
        : null;

    const getExtendedRoundsScore = (extendedRounds) => {
        let left = 0;
        let right = 0;

        const addWinner = (winner) => {
            if (!winner) return;
            if (winner === "left") left++;
            else right++;
        };

        addWinner(extendedRounds.firstHalf);
        addWinner(extendedRounds.secondHalf);

        for (const ot of extendedRounds.overtimes) {
            addWinner(ot.winner);
        }

        return { left, right };
    };

    const secretTeams = { left: seriesState.leftTeam, right: seriesState.rightTeam };

    const announceCheat = (cheat, text) => {
        const script = CHEAT_SCRIPTS.find((option) => option.value === cheat?.script);
        toast.always(text ?? (cheat ? `Cheat on: ${describeCheat(cheat, secretTeams)}` : "Cheat off"), {
            icon: cheat ? script?.icon ?? "🤫" : "🔓",
            duration: 2200,
            label: "Secret",
            accent: cheat?.side ? secretTeams[cheat.side]?.color : "#8a63ff",
            group: "secret",
            jump: true,
        });
    };

    const startCheat = (cheat) => {
        const next = cheat ? { ...cheat, anchor: buildCheatAnchor(seriesState) } : null;
        setActiveCheat(next);
        announceCheat(next);
    };

    const toggleTeamCheat = (side) => {
        if (!seriesState.active) return;
        const sameTeam = activeCheat && !activeCheat.script && activeCheat.side === side;
        startCheat(sameTeam ? null : { side, strength: cheatDraft.strength, scope: cheatDraft.scope });
    };

    const toggleCheatScript = (script, side = null) => {
        if (!seriesState.active) return;
        const isTie = script === "score" && side === TIE_SCORE;
        const same = activeCheat?.script === script && (script !== "score" || activeCheat.side === (isTie ? null : side));
        startCheat(same ? null : {
            script,
            side: script === "score" && !isTie ? side : null,
            winnerRounds: isTie ? TIE_SCORE : cheatDraft.winnerRounds,
            loserRounds: cheatDraft.loserRounds,
        });
    };

    const updateCheatDraft = (patch) => {
        const next = normalizeCheatDraft({ ...cheatDraft, ...patch });
        setCheatDraft(next);
        saveCheatDraft(next);
        setActiveCheat((cheat) => {
            if (!cheat) return cheat;
            if (!cheat.script && (patch.strength || patch.scope)) return { ...cheat, ...patch };
            if (cheat.script === "score" && cheat.winnerRounds !== TIE_SCORE && (patch.winnerRounds != null || patch.loserRounds != null)) {
                return { ...cheat, winnerRounds: next.winnerRounds, loserRounds: next.loserRounds };
            }
            return cheat;
        });
    };

    const toggleSecretPanel = () => {
        if (!secretUnlocked) return;
        setIsSecretPanelOpen((open) => !open);
    };

    const secretActionRef = useRef(null);
    secretActionRef.current = (action) => {
        if (!secretUnlocked || !seriesState.active) return;
        if (action === "panel") toggleSecretPanel();
        else toggleTeamCheat(seriesState.pickIsRight ? mirrorDeep(action) : action);
    };

    useEffect(() => {
        const onSecret = (e) => secretActionRef.current?.(e.detail);
        window.addEventListener(SECRET_EVENT, onSecret);
        return () => window.removeEventListener(SECRET_EVENT, onSecret);
    }, []);

    useEffect(() => {
        if (!seriesState.active && isSecretPanelOpen) setIsSecretPanelOpen(false);
        if (!activeCheat || !isCheatFinished(activeCheat, seriesState)) return;
        setActiveCheat(null);
        if (seriesState.active && !seriesState.banner) announceCheat(null, "Cheat finished");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seriesState, activeCheat]);

    const SERIES_COMMIT_DELAY = 3500;
    const SERIES_COMMIT_DELAY_SKIPPED = 350;
    const SERIES_COMMIT_DELAY_PGX_DECK = 2750;
    const SERIES_COMMIT_PENS_WAIT = 1300;

    const DECK_TRANSITIONS = [SERIES_ACTIONS.NEXT_SET, SERIES_ACTIONS.NEXT_SET_AFTER_PENALTIES, SERIES_ACTIONS.NEXT_OT, SERIES_ACTIONS.START_EXTENDED];

    const makePendingAction = (type, delay, payload = {}) => {
        const keepPace = pgxDeckHudRef.current && !quickSimActiveRef.current && DECK_TRANSITIONS.includes(type);
        const scaledDelay = Math.round(delay * (keepPace ? 1 : simulationPaceRef.current));
        return {
            type,
            delay: scaledDelay,
            executeAt: Date.now() + scaledDelay,
            payload,
        };
    };

    const executePendingAction = (action) => {
        switch (action.type) {
            case SERIES_ACTIONS.NEXT_SET: {
                setSeriesState(curr => {
                    if (!curr.active || curr.banner) return curr;

                    const { setNumber, leftScore, rightScore } = action.payload;

                    setIsLocked(false);

                    clearRoundLog();

                    toast.dismiss();
                    toast("First Half is beginning", {
                        icon: "\u{1F3C1}",
                        duration: 3000,
                    });

                    return {
                        ...curr,

                        firstHalfLeft: null,
                        firstHalfRight: null,

                        finishedSets: [
                            ...(curr.finishedSets || []),
                            {
                                set: setNumber,
                                leftScore,
                                rightScore,
                            },
                        ],

                        setNumber: curr.setNumber + 1,

                        extendedRounds: {
                            firstHalf: null,
                            secondHalf: null,
                            overtimes: [],
                        },

                        roundWins: 0,
                        roundLosses: 0,
                        roundNumber: 1,

                        ...setStartMinis(curr.setEdge),

                        isOvertime: false,
                        overtimeBlock: 0,
                        otWins: 0,
                        otLosses: 0,

                        pendingAction: null,
                    };
                });

                break;
            }

            case SERIES_ACTIONS.NEXT_OT: {
                setSeriesState(curr => {
                    if (!curr.active || curr.banner) return curr;

                    setIsLocked(false);

                    return {
                        ...curr,

                        isOvertime: true,
                        overtimeBlock: (curr.overtimeBlock || 0) + 1,
                        roundNumber: 1,
                        otWins: 0,
                        otLosses: 0,
                        miniWins: 0,
                        miniLosses: 0,

                        pendingAction: null,
                    };
                });

                break;
            }

            case SERIES_ACTIONS.START_EXTENDED: {
                setSeriesState(curr => {
                    if (!curr.active || curr.banner) return curr;

                    return {
                        ...curr,

                        tiebreakerPhase: "extended",
                        tiebreakerBigSymbol: "VS",
                        extRoundLeftScore: 0,
                        extRoundRightScore: 0,
                        extRoundRevealIndex: 0,
                        extRoundCommentaryShown: false,

                        pendingAction: null,
                    };
                });

                break;
            }

            case SERIES_ACTIONS.NEXT_SET_AFTER_PENALTIES: {
                setSeriesState(curr => {
                    if (!curr.active || curr.banner) return curr;

                    const {
                        playerWonSets,
                        playerLostSets,
                        nextLeftScore,
                        nextRightScore,
                    } = action.payload;

                    setIsLocked(false);

                    clearRoundLog();

                    toast.dismiss();
                    toast("First Half is beginning", {
                        icon: "🏁",
                        duration: 3000,
                    });

                    return {
                        ...curr,

                        playerWonSets,
                        playerLostSets,

                        finishedSets: [
                            ...(curr.finishedSets || []),
                            {
                                set: curr.setNumber,
                                leftScore: curr.penaltyPreScore?.left ?? 0,
                                rightScore: curr.penaltyPreScore?.right ?? 0,

                                extendedRoundsPlayed: true,
                                extendedRoundLeftScore: curr.extRoundLeftScore,
                                extendedRoundRightScore: curr.extRoundRightScore,

                                penaltiesPlayed: true,
                                penaltyLeftScore: nextLeftScore,
                                penaltyRightScore: nextRightScore,
                            },
                        ],

                        setNumber: curr.setNumber + 1,

                        firstHalfLeft: null,
                        firstHalfRight: null,

                        roundWins: 0,
                        roundLosses: 0,
                        roundNumber: 1,

                        ...setStartMinis(curr.setEdge),

                        isOvertime: false,
                        overtimeBlock: 0,
                        otWins: 0,
                        otLosses: 0,

                        extendedRounds: {
                            firstHalf: null,
                            secondHalf: null,
                            overtimes: [],
                        },

                        tiebreakerPhase: "idle",
                        tiebreakerBigSymbol: null,

                        extRoundLeftScore: 0,
                        extRoundRightScore: 0,
                        extRoundRevealIndex: 0,
                        extRoundCommentaryShown: false,

                        penaltyLeftResults: [],
                        penaltyRightResults: [],
                        penaltyLeftScore: 0,
                        penaltyRightScore: 0,
                        penaltyTurn: "left",
                        penaltyPreScore: null,
                        penaltyResolved: false,

                        pendingAction: null,
                    };
                });

                break;
            }

            default:
                break;
        }
    };

    const [pendingActionReady, setPendingActionReady] = useState(false);

    useEffect(() => {
        setSeriesState(curr => {
            if (!curr.pendingAction) return curr;

            return {
                ...curr,
                pendingAction: {
                    ...curr.pendingAction,
                    executeAt: Date.now() + (curr.pendingAction.delay ?? 0),
                },
            };
        });

        setPendingActionReady(true);
    }, []);

    useEffect(() => {
        if (!pendingActionReady) return;
        if (!seriesState.pendingAction) return;

        setIsLocked(true);

        const remaining = Math.max(
            0,
            seriesState.pendingAction.executeAt - Date.now()
        );

        const timer = setTimeout(() => {
            executePendingAction(seriesState.pendingAction);
        }, remaining);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seriesState.pendingAction, pendingActionReady]);

    const handleSecretButtonContextMenu = (e) => {
        e.preventDefault();
        toggleSecretPanel();
    };

    const getMultiplierClass = (mine, other) => {
        if (mine == null || other == null) return "";

        if (mine === other) {
            return "linear-gradient(180deg,#9c9c9c 0%,#757575 45%,#555555 100%)";
        }

        const successColor = "#54CC54";
        const failColor = "#983333";
        const color = mine > other ? successColor : failColor;

        return `linear-gradient(
        180deg,
        ${lightenHex(color, 0.36)} 0%,
        ${color} 45%,
        ${darkenHex(color, 0.35)} 100%
    )`;
    };

    const buildRollContext = (s = seriesState) => {
        const liveStats = s.liveStats ?? {
            left: { ...DEFAULT_TEAM_STAT_VALUES },
            right: { ...DEFAULT_TEAM_STAT_VALUES },
        };

        const inPens = s.tiebreakerPhase === "penalties";
        const otActive =
            !inPens &&
            s.tiebreakerPhase !== "extended" &&
            s.isOvertime &&
            s.overtimeBlock > 0;

        const otContext = inPens
            ? { active: true, depth: (s.penaltyLeftScore ?? 0) + (s.penaltyRightScore ?? 0) }
            : { active: otActive, depth: s.overtimeBlock };

        const sideAhead = (left, right) => (left > right ? "left" : right > left ? "right" : null);
        const leadSide = inPens || s.tiebreakerPhase === "extended"
            ? null
            : sideAhead(s.roundWins ?? 0, s.roundLosses ?? 0) ?? sideAhead(s.miniWins ?? 0, s.miniLosses ?? 0);

        return {
            liveStats,
            otContext,
            leadSide,
            bounceBackArmedSide: inPens ? null : s.bounceBackArmedSide,
            lastRoundLoserSide: inPens ? null : s.lastRoundLoserSide,
            matchCtx: s.matchCtx ?? null,
            finisherActive: (s.setsToWin ?? 2) > 1,
            condition: conditionContextOf(s),
        };
    };

    const rollFreshRaw = () => [
        round2(MULTIPLIER_MIN + Math.random() * (MULTIPLIER_MAX - MULTIPLIER_MIN)),
        round2(MULTIPLIER_MIN + Math.random() * (MULTIPLIER_MAX - MULTIPLIER_MIN)),
    ];

    const rollRaw = () => {
        const peeked = peekedRawRef.current;
        if (!peeked) return rollFreshRaw();
        peekedRawRef.current = null;
        setPeekedRoll(null);
        return peeked;
    };

    const naturalPair = (s, [a, b], ctx = buildRollContext(s)) => {
        const edge = resolveRollEdge(ctx, a, b);

        return {
            left: round2(Math.max(MULTIPLIER_MIN, Math.min(MULTIPLIER_MAX, a + edge.left))),
            right: round2(Math.max(MULTIPLIER_MIN, Math.min(MULTIPLIER_MAX, b + edge.right))),
            edgeLeft: edge.left,
            edgeRight: edge.right,
        };
    };

    const rollPair = (s = seriesState, raw = rollRaw()) => {
        const { left: a2, right: b2 } = naturalPair(s, raw);
        const forced = getCheatMiniWinner(activeCheat, s);

        if (!forced) return { left: a2, right: b2 };

        const hi = Math.max(a2, b2);
        let lo = Math.min(a2, b2);
        if (hi === lo) lo = round2(Math.max(MULTIPLIER_MIN, hi - 0.01));

        return forced === "left" ? { left: hi, right: lo } : { left: lo, right: hi };
    };

    const handlePeekRoll = () => {
        if (!seriesState.active) return;
        const raw = peekedRawRef.current ?? rollFreshRaw();
        peekedRawRef.current = raw;
        setPeekedRoll(naturalPair(seriesState, raw));
    };

    const secretInfo = useMemo(() => {
        if (!isSecretPanelOpen || !seriesState.active) return null;
        const ctx = buildRollContext(seriesState);
        const mini = getMiniRoundOdds(() => naturalPair(seriesState, rollFreshRaw(), ctx));
        return {
            extendedRounds: getExtendedRoundsScore(seriesState.extendedRounds ?? { overtimes: [] }),
            mini,
            round: getRoundOdds(mini.left, seriesState),
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSecretPanelOpen, seriesState]);

    const getPenaltyMessage = (isAttacker, attackerSucceeded) => {
        if (isAttacker) {
            return attackerSucceeded ? "gets a successful attempt!" : "has been prevented!";
        }
        return attackerSucceeded ? "lets a successful attempt happen!" : "prevents a successful attempt!";
    };

    const renderTeamLabel = (team, seriesWon = false) => {
        if (!team) return null;
        if (seriesWon) {
            return (
                <span style={{ color: team.color || "#2e2f42", fontWeight: 900 }}>
                    GG!
                </span>
            );
        } else {
            return (
                <span style={{ color: team.color || "#2e2f42", fontWeight: 900 }}>
                    Team {team.name}
                </span>
            );
        }
    };

    const roundToast = (content, options) => {
        const now = Date.now();

        if (now - lastToastTime.current < 300) return;

        lastToastTime.current = now;
        toast(content, options);
    };

    const getOvertimeLabel = (overtimeBlock) => {
        const names = {
            1: "Overtime",
            2: "Double Overtime",
            3: "Triple Overtime",
            4: "Quadruple Overtime",
            5: "Quintuple Overtime",
            6: "Sextuple Overtime",
            7: "Septuple Overtime",
            8: "Octuple Overtime",
            9: "Nonuple Overtime",
            10: "Decuple Overtime",
        };

        return names[overtimeBlock] ?? `${overtimeBlock}x Overtime`;
    };

    const getOvertimeShortLabel = (overtimeCount) => {
        return `${overtimeCount}x OT`;
    };

    const handlePenaltyShot = () => {
        if (!seriesState.active || seriesState.banner) return;
        if (seriesState.tiebreakerPhase !== "penalties") return;
        if (seriesState.penaltyResolved) return;

        const livePenaltyPair = rollPair();
        setIsCalculating(true);

        setSeriesState(withPhantomTape((prev) => {
            const { left: leftMult, right: rightMult } = phantomPair(prev, () => livePenaltyPair);
            const turn = prev.penaltyTurn;

            let pendingAction = null;

            const isNeutral = leftMult === rightMult;
            const turnMult = turn === "left" ? leftMult : rightMult;
            const oppMult = turn === "left" ? rightMult : leftMult;

            const success = isNeutral ? null : turnMult > oppMult;

            if (isNeutral) {
                setIsCalculating(false);

                return {
                    ...prev,
                    lastMultiplierLeft: leftMult,
                    lastMultiplierRight: rightMult,
                    lastPenaltyAttacker: turn,
                };
            }

            const nextLeftResults = [...prev.penaltyLeftResults];
            const nextRightResults = [...prev.penaltyRightResults];
            if (turn === "left") nextLeftResults.push(success ? "success" : "fail");
            else nextRightResults.push(success ? "success" : "fail");

            const liveStatsAfterAttempt = applyOtStaminaPenaltyAttempt(
                prev.liveStats,
                turn,
                success
            );

            const nextLeftScore = prev.penaltyLeftScore + (turn === "left" && success ? 1 : 0);
            const nextRightScore = prev.penaltyRightScore + (turn === "right" && success ? 1 : 0);

            const nextTurn = turn === "left" ? "right" : "left";

            const leftAttempts = nextLeftResults.length;
            const rightAttempts = nextRightResults.length;

            const leftRemaining = Math.max(0, 5 - leftAttempts);
            const rightRemaining = Math.max(0, 5 - rightAttempts);

            const regularFinished =
                leftAttempts === 5 &&
                rightAttempts === 5;

            const suddenDeath = leftAttempts > 5 || rightAttempts > 5;

            let resolved = false;
            let winnerTeam = null;

            const inRegularPenalties =
                leftAttempts <= 5 &&
                rightAttempts <= 5;

            if (inRegularPenalties) {

                if (nextLeftScore > nextRightScore + rightRemaining) {
                    resolved = true;
                    winnerTeam = prev.leftTeam;
                }
                else if (nextRightScore > nextLeftScore + leftRemaining) {
                    resolved = true;
                    winnerTeam = prev.rightTeam;
                }
            }

            if (!resolved && regularFinished && !suddenDeath) {

                if (nextLeftScore > nextRightScore) {
                    resolved = true;
                    winnerTeam = prev.leftTeam;
                }
                else if (nextRightScore > nextLeftScore) {
                    resolved = true;
                    winnerTeam = prev.rightTeam;
                }
            }

            if (
                !resolved &&
                suddenDeath &&
                leftAttempts === rightAttempts &&
                nextLeftScore !== nextRightScore
            ) {
                resolved = true;
                winnerTeam =
                    nextLeftScore > nextRightScore
                        ? prev.leftTeam
                        : prev.rightTeam;
            }

            let banner = prev.banner;
            let extraState = {};
            let liveStatsAfterPens = liveStatsAfterAttempt;

            if (resolved && winnerTeam) {
                const playerWonSet = winnerTeam === prev.leftTeam;

                appendSetToCurrentMatchHistory(
                    prev.penaltyPreScore?.left ?? 0,
                    prev.penaltyPreScore?.right ?? 0,
                    playerWonSet,
                    prev.firstHalfLeft,
                    prev.firstHalfRight,
                    {
                        ...prev.extendedRounds,
                        penalties: {
                            leftResults: nextLeftResults,
                            rightResults: nextRightResults,
                            leftScore: nextLeftScore,
                            rightScore: nextRightScore,
                            preScore: prev.penaltyPreScore,
                            penaltyResolved: resolved
                        },
                    }
                );

                const newWon = prev.playerWonSets + (playerWonSet ? 1 : 0);
                const newLost = prev.playerLostSets + (playerWonSet ? 0 : 1);
                const seriesOver = newWon >= prev.setsToWin || newLost >= prev.setsToWin;

                const pensSetConclusion = resolveSetConclusion({
                    setComebackTracker: prev.setComebackTracker,
                    liveStats: liveStatsAfterAttempt,
                    setWinnerSide: playerWonSet ? "left" : "right",
                    enteringLeftSets: prev.playerWonSets,
                    enteringRightSets: prev.playerLostSets,
                    setsToWin: prev.setsToWin,
                    upset: prev.matchCtx?.upset ?? null,
                });
                liveStatsAfterPens = pensSetConclusion.liveStats;
                const conditionAfterPens = conditionAfterSet(prev, conditionOf(prev), {
                    winnerSide: playerWonSet ? "left" : "right",
                    leftScore: prev.penaltyPreScore?.left ?? 0,
                    rightScore: prev.penaltyPreScore?.right ?? 0,
                    late: true,
                    seriesOver,
                    liveStats: liveStatsAfterPens,
                });

                if (seriesOver) {
                    toast.dismiss();
                    toast(<span>{renderTeamLabel(winnerTeam, true)} {renderTeamLabel(winnerTeam)} takes the match!</span>, {
                        icon: "🎉",
                        duration: 4000,
                        accent: winnerTeam.color,
                    });
                    banner = {
                        text: "GG",
                        shadow: `
                        0 0 3px ${winnerTeam.color},
                        0 0 7px ${winnerTeam.color}66,
                        0 1px 3px rgba(0,0,0,0.4)`,
                        color: winnerTeam.color,
                        gradient: winnerTeam.gradient,
                    };
                    extraState = {
                        playerWonSets: newWon,
                        playerLostSets: newLost,
                        banner,
                        penaltyResolved: true,
                        bounceBackArmedSide: pensSetConclusion.bounceBackArmedSide,
                        setComebackTracker: pensSetConclusion.setComebackTracker,
                        condition: conditionAfterPens,
                    };
                } else {
                    toast.dismiss();
                    toast(
                        <span>
                            Set {newWon + newLost} has been won on penalties by{" "}
                            {renderTeamLabel(winnerTeam)}!
                        </span>,
                        { icon: "🥅", duration: 4000, accent: winnerTeam.color }
                    );
                    setIsLocked(true);
                    pendingAction = makePendingAction(
                        SERIES_ACTIONS.NEXT_SET_AFTER_PENALTIES,
                        4000,
                        {
                            playerWonSets: newWon,
                            playerLostSets: newLost,
                            nextLeftScore,
                            nextRightScore,
                        }
                    );
                    extraState = {
                        playerWonSets: newWon,
                        playerLostSets: newLost,
                        penaltyResolved: true,
                        bounceBackArmedSide: pensSetConclusion.bounceBackArmedSide,
                        setComebackTracker: pensSetConclusion.setComebackTracker,
                        condition: conditionAfterPens,
                    };
                }
            }

            setIsCalculating(false);
            return {
                ...prev,
                lastMultiplierLeft: leftMult,
                lastMultiplierRight: rightMult,
                lastPenaltyAttacker: turn,
                penaltyLeftResults: nextLeftResults,
                penaltyRightResults: nextRightResults,
                penaltyLeftScore: nextLeftScore,
                penaltyRightScore: nextRightScore,
                penaltyTurn: resolved ? prev.penaltyTurn : nextTurn,
                roundWins: nextLeftScore,
                roundLosses: nextRightScore,
                liveStats: liveStatsAfterPens,
                ...extraState,
                pendingAction: pendingAction ?? prev.pendingAction ?? null,
            };
        }));
    };

    const handleSeriesGamble = ({ batch = false } = {}) => {
        if (!seriesState.active || seriesState.banner) return;

        const outerRoll = batch ? null : rollPair();
        const raw = rollRaw();

        setIsCalculating(true);

        const twistHoliday = getFestive().event?.id ?? null;
        let twistSeen = null;
        const tagTwist = (update) => (prev) => {
            twistSeen = null;
            const next = update(prev);
            if (!next || next === prev) return next;
            if (twistSeen) return { ...next, festiveTwist: { ...twistSeen, key: (prev.festiveTwists ?? 0) + 1 }, festiveTwists: (prev.festiveTwists ?? 0) + 1 };
            return next.festiveTwist ? { ...next, festiveTwist: null } : next;
        };

        setSeriesState(tagTwist(withPhantomTape((prev) => {
            if (!prev.active || prev.banner) return prev;
            if (batch && (prev.pendingAction || (prev.tiebreakerPhase && prev.tiebreakerPhase !== "idle"))) return prev;

            const basePair = phantomPair(prev, () => outerRoll ?? rollPair(prev, raw));
            const twisted = twistHoliday && !prev.phantom && !getCheatMiniWinner(activeCheat, prev) ? applyTwist(twistHoliday, basePair, raw, (fresh) => naturalPair(prev, fresh)) : null;
            twistSeen = twisted?.twist ?? null;
            const { left: leftMult, right: rightMult } = twisted ?? basePair;

            let pendingAction = null;

            const playerWonMini = leftMult > rightMult;
            const playerLostMini = rightMult > leftMult;

            let {
                playerWonSets,
                playerLostSets,
                setNumber,
                roundWins,
                roundLosses,
                roundNumber,
                miniWins,
                miniLosses,
                isOvertime,
                overtimeBlock,
                otWins,
                otLosses,
                setsToWin: toWin,
                extendedRounds,
            } = prev;

            extendedRounds = {
                firstHalf: extendedRounds?.firstHalf ?? null,
                secondHalf: extendedRounds?.secondHalf ?? null,
                overtimes: [...(extendedRounds?.overtimes ?? [])],
            };

            const miniRoundKey = buildSeriesRoundKey(prev);
            const nextMinis = (prev.miniLog?.key === miniRoundKey ? prev.miniLog.minis : "") + encodeMiniRound(leftMult, rightMult);

            const miniWinsToWinRound =
                roundNumber <= 1 ||
                    roundNumber === 13 ||
                    (isOvertime && roundNumber === 1)
                    ? 10
                    : 5;

            let banner = prev.banner;
            if (isOvertime) {
                let nextMiniWins = miniWins;
                let nextMiniLosses = miniLosses;

                if (playerWonMini) nextMiniWins += 1;
                else if (playerLostMini) nextMiniLosses += 1;

                const nextClutchRoundFlag = computeClutchRoundFlag(
                    prev.clutchRoundFlag,
                    nextMiniWins,
                    nextMiniLosses,
                    miniWinsToWinRound
                );

                if (
                    nextMiniWins < miniWinsToWinRound &&
                    nextMiniLosses < miniWinsToWinRound
                ) {
                    setIsCalculating(false);
                    return {
                        ...prev,
                        lastMultiplierLeft: leftMult,
                        lastMultiplierRight: rightMult,
                        miniWins: nextMiniWins,
                        miniLosses: nextMiniLosses,
                        miniLog: { key: miniRoundKey, minis: nextMinis },
                        clutchRoundFlag: nextClutchRoundFlag,
                    };
                }

                const wonOtRound = nextMiniWins >= miniWinsToWinRound;

                const otRoundWinnerSide = wonOtRound ? "left" : "right";
                const otRoundConclusion = resolveRoundConclusion({
                    miniTarget: miniWinsToWinRound,
                    roundComebackTracker: prev.roundComebackTracker,
                    setContest: {
                        left: otWins + (wonOtRound ? 1 : 0),
                        right: otLosses + (wonOtRound ? 0 : 1),
                        target: OT_ROUNDS_TO_WIN,
                        inOvertime: true,
                        overtimeBlock,
                    },
                    liveStats: prev.liveStats,
                    winnerSide: otRoundWinnerSide,
                    clutchRoundFlag: nextClutchRoundFlag,
                    lastRoundLoserSide: prev.lastRoundLoserSide,
                    bounceBackArmedSide: prev.bounceBackArmedSide,
                    isFirstRoundOfSet: roundWins === 0 && roundLosses === 0,
                });
                const liveStatsAfterRound = applyOtStaminaRoundResult(
                    otRoundConclusion.liveStats,
                    otRoundWinnerSide
                );
                const nextLastRoundLoserSide = otRoundConclusion.nextLastRoundLoserSide;
                const nextBounceBackArmedSide = otRoundConclusion.nextBounceBackArmedSide;
                const conditionAfterOtRound = conditionAfterRound(prev, {
                    winnerSide: otRoundWinnerSide,
                    leftScore: roundWins + (wonOtRound ? 1 : 0),
                    rightScore: roundLosses + (wonOtRound ? 0 : 1),
                });
                const roundMomentumSide = otRoundConclusion.momentumSide;
                const roundMomentumValue = otRoundConclusion.momentumValue;

                if (
                    miniWinsToWinRound === 10 &&
                    roundNumber === 1
                ) {
                    extendedRounds.overtimes.push({
                        overtime: overtimeBlock,
                        winner: wonOtRound
                            ? "left"
                            : "right",
                    });
                }

                const updatedOtWins = otWins + (wonOtRound ? 1 : 0);
                const updatedOtLosses = otLosses + (wonOtRound ? 0 : 1);

                const updatedRoundWins = roundWins + (wonOtRound ? 1 : 0);
                const updatedRoundLosses = roundLosses + (wonOtRound ? 0 : 1);

                const otTiedBlock = updatedOtWins === 3 && updatedOtLosses === 3;

                miniWins = 0;
                miniLosses = 0;

                roundNumber = roundNumber + 1;

                otWins = updatedOtWins;
                otLosses = updatedOtLosses;
                roundWins = updatedRoundWins;
                roundLosses = updatedRoundLosses;

                logRound({
                    key: `s${prev.setNumber}-ot${overtimeBlock}-r${prev.roundWins + prev.roundLosses + 1}`,
                    part: `ot${overtimeBlock}`,
                    overtimeBlock,
                    roundNumber: prev.roundWins + prev.roundLosses + 1,
                    squares: miniWinsToWinRound,
                    momentumSide: roundMomentumValue >= 5 ? roundMomentumSide : null,
                    momentumValue: roundMomentumValue >= 5 ? roundMomentumValue : null,
                    ...(conditionAfterOtRound ? { cond: encodeConditionBadges(prev) } : {}),
                    miniLeft: nextMiniWins,
                    miniRight: nextMiniLosses,
                    minis: nextMinis,
                    scoreLeft: updatedRoundWins,
                    scoreRight: updatedRoundLosses,
                    winner: wonOtRound ? "left" : "right",
                });

                const isKeyOtRound = otTiedBlock || updatedOtWins === OT_ROUNDS_TO_WIN || updatedOtLosses === OT_ROUNDS_TO_WIN;

                if (!isKeyOtRound) roundToast(
                    <span>
                        {renderTeamLabel(wonOtRound ? prev.leftTeam : prev.rightTeam)} has won this{miniWinsToWinRound === 10 ? ` ${trAs("Extended", "round")} ` : " "}OT round!
                    </span>,
                    { icon: miniWinsToWinRound === 10 ? "🔥" : "😜", duration: 2000, accent: (wonOtRound ? prev.leftTeam : prev.rightTeam)?.color, label: miniWinsToWinRound === 10 ? "Extended OT round" : "OT round won" }
                );

                const otDecided =
                    updatedOtWins === OT_ROUNDS_TO_WIN || updatedOtLosses === OT_ROUNDS_TO_WIN;

                if (otDecided) {
                    const playerWonSet = updatedOtWins > updatedOtLosses;

                    appendSetToCurrentMatchHistory(
                        updatedRoundWins,
                        updatedRoundLosses,
                        playerWonSet,
                        prev.firstHalfLeft,
                        prev.firstHalfRight,
                        extendedRounds
                    );

                    const enteringLeftSetsOt = playerWonSets;
                    const enteringRightSetsOt = playerLostSets;

                    playerWonSets += playerWonSet ? 1 : 0;
                    playerLostSets += playerWonSet ? 0 : 1;

                    const otSetConclusion = resolveSetConclusion({
                        setComebackTracker: prev.setComebackTracker,
                        liveStats: liveStatsAfterRound,
                        setWinnerSide: playerWonSet ? "left" : "right",
                        enteringLeftSets: enteringLeftSetsOt,
                        enteringRightSets: enteringRightSetsOt,
                        setsToWin: toWin,
                        upset: prev.matchCtx?.upset ?? null,
                    });
                    const liveStatsAfterOtSet = otSetConclusion.liveStats;
                    const bounceBackArmedAfterOtSet = otSetConclusion.bounceBackArmedSide;

                    const seriesOver = playerWonSets >= toWin || playerLostSets >= toWin;
                    const conditionAfterOtSet = conditionAfterSet({ ...prev, lastMultiplierLeft: leftMult, lastMultiplierRight: rightMult }, conditionAfterOtRound, {
                        winnerSide: playerWonSet ? "left" : "right",
                        leftScore: updatedRoundWins,
                        rightScore: updatedRoundLosses,
                        late: true,
                        seriesOver,
                        liveStats: liveStatsAfterOtSet,
                    });

                    if (seriesOver) {
                        const winner = playerWonSets > playerLostSets ? prev.leftTeam : prev.rightTeam;

                        toast.dismiss();
                        toast(
                            <span>
                                {renderTeamLabel(winner, true)} {renderTeamLabel(winner)} takes the match!
                            </span>,
                            { icon: "🎉", duration: 4000, accent: winner.color }
                        );

                        banner = {
                            text: "GG",
                            shadow:
                                `
                                0 0 3px ${winner.color},
                                0 0 7px ${winner.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            color: winner.color,
                            gradient: winner.gradient,
                        };
                    } else {
                        toast.dismiss();
                        toast(
                            <span>
                                Set {playerWonSets + playerLostSets} has been won in {getOvertimeLabel(overtimeBlock)} by{" "}
                                {renderTeamLabel(playerWonSet ? prev.leftTeam : prev.rightTeam)}!
                            </span>,
                            { icon: "🤯", duration: 4000, accent: (playerWonSet ? prev.leftTeam : prev.rightTeam)?.color }
                        );

                        setIsLocked(true);
                        pendingAction = makePendingAction(
                            SERIES_ACTIONS.NEXT_SET,
                            4000,
                            {
                                setNumber,
                                leftScore: updatedRoundWins,
                                rightScore: updatedRoundLosses,
                            }
                        );
                    }

                    setIsCalculating(false);

                    return {
                        ...prev,
                        lastMultiplierLeft: leftMult,
                        lastMultiplierRight: rightMult,
                        playerWonSets,
                        playerLostSets,
                        extendedRounds,
                        setNumber,
                        roundWins,
                        roundLosses,
                        roundNumber,
                        miniWins,
                        miniLosses,
                        isOvertime,
                        overtimeBlock,
                        otWins,
                        otLosses,
                        banner,
                        liveStats: liveStatsAfterOtSet,
                        condition: conditionAfterOtSet,
                        setComebackTracker: otSetConclusion.setComebackTracker,
                        clutchRoundFlag: null,
                        roundComebackTracker: otRoundConclusion.roundComebackTracker,
                        lastRoundLoserSide: nextLastRoundLoserSide,
                        bounceBackArmedSide: bounceBackArmedAfterOtSet,
                        pendingAction: pendingAction ?? prev.pendingAction ?? null,
                    };
                }

                if (otTiedBlock && prev.allowTie && overtimeBlock === 1) {
                    appendSetToCurrentMatchHistory(
                        updatedRoundWins,
                        updatedRoundLosses,
                        false,
                        prev.firstHalfLeft,
                        prev.firstHalfRight,
                        extendedRounds,
                        { tie: true }
                    );

                    toast.dismiss();
                    toast(
                        <span style={{ color: TIE_BANNER_COLOR, fontWeight: 900 }}>
                            {CST_TIE_SCORE}-{CST_TIE_SCORE}, it's a TIE!
                        </span>,
                        { icon: "🤝", duration: 4000 }
                    );

                    banner = {
                        text: "TIE",
                        tie: true,
                        shadow: `
                            0 0 3px ${TIE_BANNER_COLOR},
                            0 0 7px ${TIE_BANNER_COLOR}66,
                            0 1px 3px rgba(0,0,0,0.4)
                        `,
                        color: TIE_BANNER_COLOR,
                        gradient: TIE_BANNER_GRADIENT,
                    };

                    setIsCalculating(false);

                    return {
                        ...prev,
                        lastMultiplierLeft: leftMult,
                        lastMultiplierRight: rightMult,
                        playerWonSets,
                        playerLostSets,
                        extendedRounds,
                        setNumber,
                        roundWins,
                        roundLosses,
                        roundNumber,
                        miniWins,
                        miniLosses,
                        isOvertime: true,
                        overtimeBlock,
                        otWins,
                        otLosses,
                        banner,
                        liveStats: liveStatsAfterRound,
                        condition: conditionAfterOtRound,
                        clutchRoundFlag: null,
                        roundComebackTracker: otRoundConclusion.roundComebackTracker,
                        lastRoundLoserSide: nextLastRoundLoserSide,
                        bounceBackArmedSide: nextBounceBackArmedSide,
                        pendingAction: prev.pendingAction ?? null,
                    };
                }

                if (otTiedBlock) {
                    if (overtimeBlock >= OT_MAX_BLOCK) {
                        toast.dismiss();
                        toast(
                            "It's tied again, so another tiebreaker should be utilized...",
                            { icon: "🧮", duration: 4000 }
                        );
                        setIsLocked(true);
                        pendingAction = makePendingAction(
                            SERIES_ACTIONS.START_EXTENDED,
                            1500
                        );

                        setIsCalculating(false);
                        return {
                            ...prev,
                            lastMultiplierLeft: leftMult,
                            lastMultiplierRight: rightMult,
                            playerWonSets,
                            playerLostSets,
                            extendedRounds,
                            setNumber,
                            roundWins,
                            roundLosses,
                            roundNumber,
                            miniWins,
                            miniLosses,
                            isOvertime: true,
                            overtimeBlock,
                            otWins,
                            otLosses,
                            banner,
                            liveStats: liveStatsAfterRound,
                            condition: conditionAfterOtRound,
                            clutchRoundFlag: null,
                            roundComebackTracker: otRoundConclusion.roundComebackTracker,
                            lastRoundLoserSide: nextLastRoundLoserSide,
                            bounceBackArmedSide: nextBounceBackArmedSide,
                            pendingAction: pendingAction ?? prev.pendingAction ?? null,
                        };
                    }

                    const currentOT = getOvertimeLabel(overtimeBlock);
                    const nextOT = getOvertimeLabel(overtimeBlock + 1);
                    const msg =
                        overtimeBlock === 1
                            ? `Neither team is willing to back down! ${currentOT} is tied 3-3! Starting ${nextOT}...`
                            : overtimeBlock === 2
                                ? `Another overtime ends in a tie! ${currentOT} is tied 3-3 again! Starting ${nextOT}...`
                                : `That's a tough battle we got here! ${currentOT} is tied 3-3 again! Starting ${nextOT}...`;

                    setIsLocked(true);
                    pendingAction = makePendingAction(SERIES_ACTIONS.NEXT_OT, 4000);

                    toast(msg, { icon: "🔄", duration: 4000, label: "Next Overtime", accent: "#ff7a1a", holdUntil: pendingAction.executeAt });

                    setIsCalculating(false);

                    return {
                        ...prev,
                        lastMultiplierLeft: leftMult,
                        lastMultiplierRight: rightMult,
                        playerWonSets,
                        playerLostSets,
                        extendedRounds,
                        setNumber,
                        roundWins,
                        roundLosses,
                        roundNumber,
                        miniWins,
                        miniLosses,
                        isOvertime: true,
                        overtimeBlock,
                        otWins,
                        otLosses,
                        banner,
                        liveStats: liveStatsAfterRound,
                        condition: conditionAfterOtRound,
                        clutchRoundFlag: null,
                        roundComebackTracker: otRoundConclusion.roundComebackTracker,
                        lastRoundLoserSide: nextLastRoundLoserSide,
                        bounceBackArmedSide: nextBounceBackArmedSide,
                        pendingAction: pendingAction ?? prev.pendingAction ?? null,
                    };
                }

                setIsCalculating(false);

                return {
                    ...prev,
                    lastMultiplierLeft: leftMult,
                    lastMultiplierRight: rightMult,
                    playerWonSets,
                    playerLostSets,
                    extendedRounds,
                    setNumber,
                    roundWins,
                    roundLosses,
                    roundNumber,
                    miniWins,
                    miniLosses,
                    isOvertime,
                    overtimeBlock,
                    otWins,
                    otLosses,
                    banner,
                    liveStats: liveStatsAfterRound,
                    condition: conditionAfterOtRound,
                    clutchRoundFlag: null,
                    roundComebackTracker: otRoundConclusion.roundComebackTracker,
                    lastRoundLoserSide: nextLastRoundLoserSide,
                    bounceBackArmedSide: nextBounceBackArmedSide,
                    pendingAction: pendingAction ?? prev.pendingAction ?? null,
                };
            }

            let nextMiniWins = miniWins;
            let nextMiniLosses = miniLosses;

            if (playerWonMini) nextMiniWins += 1;
            else if (playerLostMini) nextMiniLosses += 1;

            const nextClutchRoundFlagReg = computeClutchRoundFlag(
                prev.clutchRoundFlag,
                nextMiniWins,
                nextMiniLosses,
                miniWinsToWinRound
            );

            if (
                nextMiniWins < miniWinsToWinRound &&
                nextMiniLosses < miniWinsToWinRound
            ) {
                setIsCalculating(false);
                return {
                    ...prev,
                    lastMultiplierLeft: leftMult,
                    lastMultiplierRight: rightMult,
                    miniWins: nextMiniWins,
                    miniLosses: nextMiniLosses,
                    miniLog: { key: miniRoundKey, minis: nextMinis },
                    clutchRoundFlag: nextClutchRoundFlagReg,
                };
            }

            const playerWonRound = nextMiniWins >= miniWinsToWinRound;
            const regRoundWinnerSide = playerWonRound ? "left" : "right";
            const regRoundConclusion = resolveRoundConclusion({
                miniTarget: miniWinsToWinRound,
                roundComebackTracker: prev.roundComebackTracker,
                setContest: {
                    left: roundWins + (playerWonRound ? 1 : 0),
                    right: roundLosses + (playerWonRound ? 0 : 1),
                    target: BASE_ROUNDS_TO_WIN,
                    inOvertime: false,
                    overtimeBlock: 0,
                },
                liveStats: prev.liveStats,
                winnerSide: regRoundWinnerSide,
                clutchRoundFlag: nextClutchRoundFlagReg,
                lastRoundLoserSide: prev.lastRoundLoserSide,
                bounceBackArmedSide: prev.bounceBackArmedSide,
                isFirstRoundOfSet: roundWins === 0 && roundLosses === 0,
            });
            const liveStatsAfterRegRound = regRoundConclusion.liveStats;
            const nextLastRoundLoserSideReg = regRoundConclusion.nextLastRoundLoserSide;
            const nextBounceBackArmedSideReg = regRoundConclusion.nextBounceBackArmedSide;
            const conditionAfterRegRound = conditionAfterRound(prev, {
                winnerSide: regRoundWinnerSide,
                leftScore: roundWins + (playerWonRound ? 1 : 0),
                rightScore: roundLosses + (playerWonRound ? 0 : 1),
            });
            const regRoundMomentumSide = regRoundConclusion.momentumSide;
            const regRoundMomentumValue = regRoundConclusion.momentumValue;

            if (miniWinsToWinRound === 10) {
                const winner = playerWonRound
                    ? "left"
                    : "right";

                if (isOvertime) {
                    extendedRounds.overtimes.push({
                        overtime: overtimeBlock,
                        winner,
                    });
                } else if (roundNumber === 1) {
                    extendedRounds.firstHalf = winner;
                } else if (roundNumber === 13) {
                    extendedRounds.secondHalf = winner;
                }
            }
            roundWins += playerWonRound ? 1 : 0;
            roundLosses += playerWonRound ? 0 : 1;
            roundNumber += 1;

            if (roundNumber === 1) {
                toast.dismiss();
                toast("First Half begins", {
                    icon: "🏁",
                    duration: 3000,
                });
            }

            if (roundNumber === 12) {
                toast.dismiss();
                toast("Last Round of the First Half", {
                    id: ROUND12_TOAST_ID,
                    icon: "❗",
                    duration: Infinity,
                });
            }

            if (roundNumber === 13) {
                toast.dismiss(ROUND12_TOAST_ID);
                toast("Second Half begins", {
                    icon: "🔄",
                    duration: 3000,
                });
            }

            let firstHalfLeft = prev.firstHalfLeft;
            let firstHalfRight = prev.firstHalfRight;

            const totalRoundsPlayed = roundWins + roundLosses;

            if (
                totalRoundsPlayed === 12 &&
                firstHalfLeft == null &&
                firstHalfRight == null
            ) {
                firstHalfLeft = roundWins;
                firstHalfRight = roundLosses;
            }

            miniWins = 0;
            miniLosses = 0;

            logRound({
                key: `s${prev.setNumber}-reg-r${prev.roundWins + prev.roundLosses + 1}`,
                part: prev.roundNumber <= 12 ? "firstHalf" : "secondHalf",
                roundNumber: prev.roundWins + prev.roundLosses + 1,
                squares: miniWinsToWinRound,
                momentumSide: regRoundMomentumValue >= 5 ? regRoundMomentumSide : null,
                momentumValue: regRoundMomentumValue >= 5 ? regRoundMomentumValue : null,
                ...(conditionAfterRegRound ? { cond: encodeConditionBadges(prev) } : {}),
                miniLeft: nextMiniWins,
                miniRight: nextMiniLosses,
                minis: nextMinis,
                scoreLeft: roundWins,
                scoreRight: roundLosses,
                winner: playerWonRound ? "left" : "right",
            });

            const isKeyRegularRound =
                roundNumber === 12 ||
                roundNumber === 13 ||
                (roundWins === 12 && roundLosses === 12) ||
                roundWins >= BASE_ROUNDS_TO_WIN ||
                roundLosses >= BASE_ROUNDS_TO_WIN;

            if (!isKeyRegularRound) roundToast(
                <span>
                    {renderTeamLabel(playerWonRound ? prev.leftTeam : prev.rightTeam)} has won this{miniWinsToWinRound === 10 ? ` ${trAs("Extended", "round")} ` : " "}round!
                </span>,
                { icon: miniWinsToWinRound === 10 ? "🔥" : "😜", duration: 2000, accent: (playerWonRound ? prev.leftTeam : prev.rightTeam)?.color }
            );

            if (roundWins === 12 && roundLosses === 12) {
                toast.dismiss();
                setIsLocked(true);
                pendingAction = makePendingAction(SERIES_ACTIONS.NEXT_OT, 4000);

                toast(`Overtime coming in for this ${toWin === 1 ? "match" : "set"}! 🔥`, {
                    icon: "⚔️",
                    duration: 4000,
                    holdUntil: pendingAction.executeAt,
                });

                setIsCalculating(false);

                return {
                    ...prev,
                    lastMultiplierLeft: leftMult,
                    lastMultiplierRight: rightMult,
                    playerWonSets,
                    playerLostSets,
                    extendedRounds,
                    roundWins,
                    roundLosses,
                    roundNumber,
                    miniWins,
                    miniLosses,
                    isOvertime: true,
                    overtimeBlock,
                    otWins,
                    otLosses,
                    banner,
                    liveStats: liveStatsAfterRegRound,
                    condition: conditionAfterRegRound,
                    clutchRoundFlag: null,
                    roundComebackTracker: regRoundConclusion.roundComebackTracker,
                    lastRoundLoserSide: nextLastRoundLoserSideReg,
                    bounceBackArmedSide: nextBounceBackArmedSideReg,
                    pendingAction: pendingAction ?? prev.pendingAction ?? null,
                };
            }

            const setShouldEnd =
                roundWins >= BASE_ROUNDS_TO_WIN ||
                roundLosses >= BASE_ROUNDS_TO_WIN ||
                roundWins + roundLosses >= BASE_MAX_ROUNDS;

            let liveStatsAfterRegSet = liveStatsAfterRegRound;
            let bounceBackArmedAfterRegSet = nextBounceBackArmedSideReg;
            let setTrackerAfterRegSet = prev.setComebackTracker ?? null;
            let conditionAfterRegSet = conditionAfterRegRound;

            if (setShouldEnd) {
                const playerWonSet = roundWins > roundLosses;

                appendSetToCurrentMatchHistory(
                    roundWins,
                    roundLosses,
                    playerWonSet,
                    firstHalfLeft,
                    firstHalfRight,
                    extendedRounds
                );

                const enteringLeftSetsReg = playerWonSets;
                const enteringRightSetsReg = playerLostSets;

                playerWonSets += playerWonSet ? 1 : 0;
                playerLostSets += playerWonSet ? 0 : 1;

                const regSetConclusion = resolveSetConclusion({
                    setComebackTracker: prev.setComebackTracker,
                    liveStats: liveStatsAfterRegRound,
                    setWinnerSide: playerWonSet ? "left" : "right",
                    enteringLeftSets: enteringLeftSetsReg,
                    enteringRightSets: enteringRightSetsReg,
                    setsToWin: toWin,
                    upset: prev.matchCtx?.upset ?? null,
                });
                liveStatsAfterRegSet = regSetConclusion.liveStats;
                bounceBackArmedAfterRegSet = regSetConclusion.bounceBackArmedSide;
                setTrackerAfterRegSet = regSetConclusion.setComebackTracker;

                const seriesOver = playerWonSets >= toWin || playerLostSets >= toWin;
                conditionAfterRegSet = conditionAfterSet({ ...prev, lastMultiplierLeft: leftMult, lastMultiplierRight: rightMult }, conditionAfterRegRound, {
                    winnerSide: playerWonSet ? "left" : "right",
                    leftScore: roundWins,
                    rightScore: roundLosses,
                    seriesOver,
                    liveStats: liveStatsAfterRegSet,
                });

                if (seriesOver) {
                    const winner = playerWonSets > playerLostSets ? prev.leftTeam : prev.rightTeam;

                    toast.dismiss();
                    toast(
                        <span>
                            {renderTeamLabel(winner, true)} {renderTeamLabel(winner)} takes the match!
                        </span>,
                        { icon: "🎉", duration: 4000, accent: winner.color }
                    );

                    banner = {
                        text: "GG",
                        shadow:
                            `
                            0 0 3px ${winner.color},
                            0 0 7px ${winner.color}66,
                            0 1px 3px rgba(0,0,0,0.4)
                        `,
                        color: winner.color,
                        gradient: winner.gradient,
                    };
                } else {
                    toast.dismiss();
                    toast(
                        <span>
                            Set {playerWonSets + playerLostSets} has been won by{" "}
                            {renderTeamLabel(playerWonSet ? prev.leftTeam : prev.rightTeam)}!
                        </span>,
                        { icon: "🤯", duration: 4000, accent: (playerWonSet ? prev.leftTeam : prev.rightTeam)?.color }
                    );

                    setIsLocked(true);
                    pendingAction = makePendingAction(
                        SERIES_ACTIONS.NEXT_SET,
                        4000,
                        {
                            setNumber,
                            leftScore: roundWins,
                            rightScore: roundLosses,
                        }
                    );
                }
            }

            setIsCalculating(false);

            return {
                ...prev,
                lastMultiplierLeft: leftMult,
                lastMultiplierRight: rightMult,
                playerWonSets,
                playerLostSets,
                extendedRounds,
                setNumber,
                roundWins,
                roundLosses,
                roundNumber,
                firstHalfLeft,
                firstHalfRight,
                miniWins,
                miniLosses,
                isOvertime,
                overtimeBlock,
                otWins,
                otLosses,
                banner,
                liveStats: liveStatsAfterRegSet,
                condition: conditionAfterRegSet,
                setComebackTracker: setTrackerAfterRegSet,
                clutchRoundFlag: null,
                roundComebackTracker: regRoundConclusion.roundComebackTracker,
                lastRoundLoserSide: nextLastRoundLoserSideReg,
                bounceBackArmedSide: bounceBackArmedAfterRegSet,
                pendingAction: pendingAction ?? prev.pendingAction ?? null,
            };
        })));
    };

    const startPhantomSeries = (request) => {
        const state = getProgress().progress;
        const attempt = request.replayId ? eggOf(state).attempts.find((item) => item.id === request.replayId) ?? null : null;
        if (request.replayId && !canRewatch(attempt)) return;
        const witnessId = attempt?.witnessId ?? request.witnessId;
        const witness = allTeams.find((team) => String(team.id) === String(witnessId));
        if (!witness) return;
        const phantomTeam = PHANTOM_SERIES_TEAM;
        const base = seedWithLimits(teamStatsRef.current, witness.id, null);
        const seededStats = attempt?.seed
            ? { caps: { left: base.caps.left, right: null }, left: { ...attempt.seed.left }, right: { ...attempt.seed.right } }
            : { caps: { left: base.caps.left, right: null }, left: base.left, right: { ...base.left } };
        const ratings = { ...teamRatingsRef.current, [phantomTeam.id]: (Number(teamRatingsRef.current?.[witness.id]) || 0) + PHANTOM_RATING_EDGE };
        clearRoundLog();
        setSimulation(null);
        setIsSecretPanelOpen(false);
        setSeriesState({
            ...defaultSeriesState,
            active: true,
            phase: "phantom",
            leftTeam: witness,
            rightTeam: phantomTeam,
            setsToWin: 2,
            initialStats: seededStats,
            liveStats: seededStats,
            matchCtx: {
                ...buildMatchStatContext({
                    kind: "playoffs",
                    playoffsStage: "gf",
                    bestOf: 3,
                    leftTeam: witness,
                    rightTeam: phantomTeam,
                    seededStats,
                    ratings,
                    teams: [...allTeams, phantomTeam],
                }),
                condition: null,
            },
            phantom: {
                replay: !!attempt,
                attemptId: attempt?.id ?? null,
                at: attempt?.at ?? null,
                tape: attempt?.tape ?? "",
                turns: attempt?.turns ?? "",
                cursor: 0,
                turnCursor: 0,
                seed: { left: seededStats.left, right: seededStats.right },
            },
        });
    };

    const finishPhantomSeries = (finished) => {
        const ph = finished.phantom ?? {};
        setSimulation(null);
        setSeriesState(defaultSeriesState);
        if (ph.replay) return;
        const won = finished.playerWonSets > finished.playerLostSets;
        const record = {
            id: `ph-${Date.now().toString(36)}`,
            at: new Date().toISOString(),
            engine: PHANTOM_ENGINE,
            witnessId: finished.leftTeam.id,
            witnessName: finished.leftTeam.name,
            setLeft: finished.playerWonSets,
            setRight: finished.playerLostSets,
            sets: [...(finished.finishedSets || []), getLiveSetResult(finished)]
                .filter(Boolean)
                .filter((item, i, list) => list.findIndex((x) => x.set === item.set) === i)
                .map((item) => ({ left: item.leftScore ?? 0, right: item.rightScore ?? 0, ot: Math.max(item.leftScore ?? 0, item.rightScore ?? 0) > 13, er: !!item.extendedRoundsPlayed, pens: !!item.penaltiesPlayed, winner: getSetResultWinner(item) })),
            won,
            minis: Math.floor((ph.tape ?? "").length / 4),
            tape: ph.tape ?? "",
            turns: ph.turns ?? "",
            seed: ph.seed ?? null,
        };
        const firstWin = won && !eggOf(getProgress().progress).won;
        progressPhantomResult(record);
        progressOpenArena({ mode: "result", attemptId: record.id, firstWin });
    };

    const leavePhantomSeries = () => {
        setIsTerminateModalOpen(false);
        setSimulation(null);
        setSeriesState(defaultSeriesState);
    };

    const phantomStartRef = useRef(startPhantomSeries);
    phantomStartRef.current = startPhantomSeries;
    const seriesBusyRef = useRef(false);
    seriesBusyRef.current = !!seriesState.active;

    useEffect(() => {
        progressSetPhantomHost(true);
        const take = () => {
            if (!getProgress().ui.phantomSeries) return;
            const request = progressTakePhantomSeries();
            if (!request) return;
            if (seriesBusyRef.current) {
                toast.error("Finish the current series first!");
                return;
            }
            phantomStartRef.current(request);
        };
        take();
        const unsubscribe = subscribeProgress(take);
        return () => {
            unsubscribe();
            progressSetPhantomHost(false);
        };
    }, []);

    const seriesGambleRef = useRef(handleSeriesGamble);
    seriesGambleRef.current = handleSeriesGamble;

    const [isSeriesIntroPlaying, setIsSeriesIntroPlayingState] = useState(false);
    const seriesIntroPlayingRef = useRef(false);
    const setIsSeriesIntroPlaying = useCallback((playing) => {
        seriesIntroPlayingRef.current = playing;
        setIsSeriesIntroPlayingState(playing);
    }, []);

    const stopSimulation = (message = null) => {
        simulationRequestRef.current = false;
        setSimulation(null);
        if (message) toast.always(message, { icon: "⏸️", duration: 4000 });
    };

    const buildSimulation = (setNumber) => (quickSimActiveRef.current
        ? { instant: true, mode: "series", speed: 1, slowDown: false, setNumber }
        : simulateInstant && simulateInstant !== "off"
        ? { instant: true, mode: simulateInstant, speed: 1, slowDown: false, setNumber }
        : { mode: simulateMode, speed: simulateSpeed, slowDown: simulateSlowDown, setNumber });

    const startSimulation = () => {
        if (!simulateEnabled || !seriesState.active) return;
        if (seriesState.phase !== "phantom") progressMarkSimulated();
        setSimulation(buildSimulation(seriesState.setNumber));
    };

    const handleSimulateMatch = () => {
        if (!hasChosen || !simulateEnabled || modalContext?.locked) return;
        simulationRequestRef.current = true;
        handleStartMatch();
        progressMarkSimulated();
    };

    useEffect(() => {
        if (!simulationRequestRef.current || !seriesState.active) return;
        simulationRequestRef.current = false;
        setSimulation(buildSimulation(seriesState.setNumber));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seriesState.active]);

    useEffect(() => {
        simulationPaceRef.current = simulation ? (simulation.instant ? 0 : 1 / simulation.speed) : 1;
        setCommentaryMuted(simulation ? true : !commentaryToasts);
    }, [simulation, commentaryToasts]);

    useEffect(() => {
        if (simulation && !simulateEnabled && !quickSimActiveRef.current) setSimulation(null);
    }, [simulation, simulateEnabled]);

    useEffect(() => {
        if (!simulation) return undefined;
        if (!seriesState.active) {
            setSimulation(null);
            return undefined;
        }
        if (seriesState.tiebreakerPhase && seriesState.tiebreakerPhase !== "idle") {
            if (quickSimActiveRef.current) return undefined;
            stopSimulation("Extended Rounds are coming! The simulation stops here, so you can watch the rest yourself!");
            return undefined;
        }
        if (simulation.mode === "set" && seriesState.setNumber !== simulation.setNumber) {
            setSimulation(null);
            return undefined;
        }
        if (seriesState.banner || seriesState.pendingAction || isButtonLocked || isSeriesIntroPlaying || isNewYearShowing) return undefined;

        const regulationPoint = !seriesState.isOvertime && (seriesState.roundWins >= BASE_ROUNDS_TO_WIN - 1 || seriesState.roundLosses >= BASE_ROUNDS_TO_WIN - 1);
        const overtimePoint = seriesState.isOvertime && (seriesState.otWins >= OT_ROUNDS_TO_WIN - 1 || seriesState.otLosses >= OT_ROUNDS_TO_WIN - 1);
        const important = simulation.slowDown && (regulationPoint || overtimePoint);
        const delay = simulation.instant ? 0 : (important ? SIMULATE_IMPORTANT_MINI_MS : SIMULATE_MINI_MS) / simulation.speed;

        const timer = setTimeout(() => {
            if (seriesIntroPlayingRef.current) return;
            if (!simulation.instant) {
                seriesGambleRef.current();
                return;
            }
            for (let i = 0; i < SIMULATE_INSTANT_BATCH; i++) seriesGambleRef.current({ batch: true });
        }, delay);
        return () => clearTimeout(timer);
    }, [simulation, seriesState, isButtonLocked, isSeriesIntroPlaying, isNewYearShowing]);

    const commitQualifierSeries = ({
        group,
        stage,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = qualifierRef.current;
        const groupBracket = current?.[group];
        if (!groupBracket?.[stage]) return;

        const bracket = copyQualifierBracket(groupBracket);

        const idx = bracket[stage].findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...bracket[stage][idx] };
        const bestOf = getBestOfForQualifier(stage, current?.owner);
        const { scoreLeft, scoreRight } = getCommittedSeriesScore({
            bestOf,
            seriesState,
            matchObj: m,
            seriesLeftSets,
            seriesRightSets,
        });

        m.played = true;
        m.scoreLeft = scoreLeft;
        m.scoreRight = scoreRight;
        m.winnerTeamId = winner.id;
        m.loserTeamId = loser.id;

        const applied = applyRatings({
            ratings: teamRatingsRef.current,
            teams: allTeams,
            winnerId: winner.id,
            loserId: loser.id,
            phase: current?.owner ? "openQualifier" : "qualifier",
            swissStageKey: null,
            swissNet: null,
            playoffsStage: stage,
            bestOf,
            loserSetsWon: Math.min(scoreLeft, scoreRight),
            playedAtMs,
        });

        m.ratingMeta = applied.meta;

        setTeamRatings(applied.nextRatings);
        teamRatingsRef.current = applied.nextRatings;
        saveTeamRatings(applied.nextRatings);

        const winnerSideKey = winner.id === leftTeam.id ? "left" : "right";
        const loserSideKey = otherSide(winnerSideKey);

        let liveStatsAfter =
            seriesState.liveStats ?? {
                left: { ...DEFAULT_TEAM_STAT_VALUES },
                right: { ...DEFAULT_TEAM_STAT_VALUES },
            };

        if (QUALIFIER_QUALIFYING_STAGES.includes(stage)) {
            liveStatsAfter = bumpStat(liveStatsAfter, winnerSideKey, "bigStage", 3);
        }
        if (QUALIFIER_ELIMINATION_STAGES.includes(stage)) {
            liveStatsAfter = bumpStat(liveStatsAfter, loserSideKey, "bigStage", -3);
        }

        liveStatsAfter = resolveSeriesEndStats({
            liveStats: liveStatsAfter,
            winnerSide: winnerSideKey,
            ctx: seriesState.matchCtx,
            winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
            loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
        });

        m.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
        m.statsMeta = {
            before: {
                [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
            },
            after: {
                [leftTeam.id]: liveStatsAfter.left,
                [rightTeam.id]: liveStatsAfter.right,
            },
            overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            statActivation: seriesState.matchCtx?.active
                ? {
                    version: STAT_ACTIVATION_VERSION,
                    byTeam: {
                        [leftTeam.id]: seriesState.matchCtx.active.left,
                        [rightTeam.id]: seriesState.matchCtx.active.right,
                    },
                }
                : null,
            upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(m, leftTeam, rightTeam, liveStatsAfter),
        };

        const nextTeamStats = {
            ...teamStatsRef.current,
            [leftTeam.id]: { ...liveStatsAfter.left, momentum: 0 },
            [rightTeam.id]: { ...liveStatsAfter.right, momentum: 0 },
        };
        setTeamStats(nextTeamStats);
        teamStatsRef.current = nextTeamStats;
        saveTeamStats(nextTeamStats);

        bracket[stage][idx] = m;

        let nextQualifier;
        if (group === PLAY_IN_GROUP) {
            nextQualifier = { ...current, [group]: bracket };
            if (m.dest) nextQualifier[m.dest.group] = placePlayInWinner(nextQualifier[m.dest.group], m.dest.seed, winner);
            if (isPlayInFinished(nextQualifier)) {
                QUALIFIER_GROUPS.forEach((key) => {
                    nextQualifier[key] = resolveQualifierByes({ ...nextQualifier[key], playInPending: false });
                });
                setQualifierGroupView("A");
            }
        } else {
            advanceQualifierBracket(bracket, stage, idx, winner, loser);
            nextQualifier = { ...current, [group]: resolveQualifierByes(bracket) };
        }
        setQualifier(nextQualifier);
        qualifierRef.current = nextQualifier;

        recomputePickemTotals(nextQualifier);

        if (isQualifierFinished(nextQualifier)) {
            finishQualifier(nextQualifier);
        }
    };

    const commitCstGroupSeries = ({
        group,
        matchId,
        leftTeam,
        rightTeam,
        isTie,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = cstRef.current;
        const groupObj = current?.[group];
        if (!groupObj) return;

        const matches = [...(groupObj.matches || [])];
        const idx = matches.findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...matches[idx] };
        const { scoreLeft, scoreRight } = getCommittedSeriesScore({
            bestOf: 1,
            seriesState,
            matchObj: m,
            seriesLeftSets,
            seriesRightSets,
        });

        m.played = true;
        m.isTie = isTie;
        m.scoreLeft = scoreLeft;
        m.scoreRight = scoreRight;
        m.winnerTeamId = isTie ? null : winner.id;
        m.loserTeamId = isTie ? null : loser.id;

        const applied = isTie
            ? applyTieRatings({
                ratings: teamRatingsRef.current,
                teams: allTeams,
                leftId: leftTeam.id,
                rightId: rightTeam.id,
                phase: "cstGroup",
                playoffsStage: null,
                bestOf: 1,
                playedAtMs,
            })
            : applyRatings({
                ratings: teamRatingsRef.current,
                teams: allTeams,
                winnerId: winner.id,
                loserId: loser.id,
                phase: "cstGroup",
                swissStageKey: null,
                swissNet: null,
                playoffsStage: null,
                bestOf: 1,
                loserSetsWon: 0,
                playedAtMs,
            });

        m.ratingMeta = applied.meta;

        setTeamRatings(applied.nextRatings);
        teamRatingsRef.current = applied.nextRatings;
        saveTeamRatings(applied.nextRatings);

        const liveStatsBefore =
            seriesState.liveStats ?? {
                left: { ...DEFAULT_TEAM_STAT_VALUES },
                right: { ...DEFAULT_TEAM_STAT_VALUES },
            };

        const winnerSideKey = !isTie && winner.id === leftTeam.id ? "left" : "right";
        const liveStatsAfter = isTie
            ? resolveSeriesTieStats({ liveStats: liveStatsBefore, ctx: seriesState.matchCtx })
            : resolveSeriesEndStats({
                liveStats: liveStatsBefore,
                winnerSide: winnerSideKey,
                ctx: seriesState.matchCtx,
                winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
                loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
            });

        m.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
        m.statsMeta = {
            before: {
                [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
            },
            after: {
                [leftTeam.id]: liveStatsAfter.left,
                [rightTeam.id]: liveStatsAfter.right,
            },
            overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            statActivation: seriesState.matchCtx?.active
                ? {
                    version: STAT_ACTIVATION_VERSION,
                    byTeam: {
                        [leftTeam.id]: seriesState.matchCtx.active.left,
                        [rightTeam.id]: seriesState.matchCtx.active.right,
                    },
                }
                : null,
            upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(m, leftTeam, rightTeam, liveStatsAfter),
        };

        const nextTeamStats = {
            ...teamStatsRef.current,
            [leftTeam.id]: { ...liveStatsAfter.left, momentum: 0 },
            [rightTeam.id]: { ...liveStatsAfter.right, momentum: 0 },
        };
        setTeamStats(nextTeamStats);
        teamStatsRef.current = nextTeamStats;
        saveTeamStats(nextTeamStats);

        matches[idx] = m;
        const next = { ...current, [group]: { ...groupObj, matches } };
        setCst(next);
        cstRef.current = next;

        recomputePickemTotals(undefined, next);

        if (isCstGroupStageFinished(next)) {
            setPlayoffs(buildCstPlayoffs(next));
            setActivePhase("playoffs");
            setViewPhase("playoffs");
        }
    };

    const commitGccLeagueSeries = ({
        matchday,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = gccRef.current;
        const dayIndex = matchday - 1;
        const dayMatches = current?.matchdays?.[dayIndex];
        if (!dayMatches) return;

        const idx = dayMatches.findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...dayMatches[idx] };
        commitBracketMatchResult({
            match: m,
            bestOf: GCC_LEAGUE_BEST_OF,
            phase: "gccLeague",
            stage: null,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
        });

        const matchdays = current.matchdays.map((day, i) => (i === dayIndex ? day.map((x, j) => (j === idx ? m : x)) : day));
        const next = { ...current, matchdays };
        setGcc(next);
        gccRef.current = next;

        if (isGccLeagueFinished(next)) {
            const knockout = buildGccKnockout(next);
            setPlayoffs(knockout);
            setActivePhase("playoffs");
            setViewPhase("playoffs");
            recomputePickemTotals(undefined, undefined, undefined, knockout, { gcc: next });
            return;
        }

        recomputePickemTotals(undefined, undefined, undefined, undefined, { gcc: next });
    };

    const commitPemGroupSeries = ({
        group,
        stage,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = pemMainRef.current;
        const groupBracket = current?.[group];
        if (!groupBracket?.[stage]) return;

        const bracket = { ...groupBracket };
        pemGroupStageOrderOf(group).forEach((key) => {
            bracket[key] = [...(groupBracket[key] || [])];
        });

        const idx = bracket[stage].findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...bracket[stage][idx] };
        const isFmMatch = group === FM_GROUP;
        const bestOf = getBestOfForPemGroup(stage, group);
        const { scoreLeft, scoreRight } = getCommittedSeriesScore({
            bestOf,
            seriesState,
            matchObj: m,
            seriesLeftSets,
            seriesRightSets,
        });

        m.played = true;
        m.scoreLeft = scoreLeft;
        m.scoreRight = scoreRight;
        m.winnerTeamId = winner.id;
        m.loserTeamId = loser.id;

        const applied = applyRatings({
            ratings: teamRatingsRef.current,
            teams: allTeams,
            winnerId: winner.id,
            loserId: loser.id,
            phase: isFmMatch ? "fivefoldMain" : isPemBigSeries ? "pemBigGroup" : "pemGroup",
            swissStageKey: null,
            swissNet: null,
            playoffsStage: stage,
            bestOf,
            loserSetsWon: Math.min(scoreLeft, scoreRight),
            playedAtMs,
        });

        m.ratingMeta = applied.meta;

        setTeamRatings(applied.nextRatings);
        teamRatingsRef.current = applied.nextRatings;
        saveTeamRatings(applied.nextRatings);

        const winnerSideKey = winner.id === leftTeam.id ? "left" : "right";

        let liveStatsAfter =
            seriesState.liveStats ?? {
                left: { ...DEFAULT_TEAM_STAT_VALUES },
                right: { ...DEFAULT_TEAM_STAT_VALUES },
            };

        if (isFmMatch) {
            const gains = FM_BIG_STAGE_GAINS[stage] ?? {};
            if (gains.winner) liveStatsAfter = bumpStat(liveStatsAfter, winnerSideKey, "bigStage", gains.winner);
            if (gains.loser) liveStatsAfter = bumpStat(liveStatsAfter, otherSide(winnerSideKey), "bigStage", gains.loser);
        } else if (PEM_GROUP_QUALIFYING_STAGES.includes(stage)) {
            liveStatsAfter = bumpStat(liveStatsAfter, winnerSideKey, "bigStage", 3);
        }

        liveStatsAfter = resolveSeriesEndStats({
            liveStats: liveStatsAfter,
            winnerSide: winnerSideKey,
            ctx: seriesState.matchCtx,
            winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
            loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
        });

        m.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
        m.statsMeta = {
            before: {
                [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
            },
            after: {
                [leftTeam.id]: liveStatsAfter.left,
                [rightTeam.id]: liveStatsAfter.right,
            },
            overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            statActivation: seriesState.matchCtx?.active
                ? {
                    version: STAT_ACTIVATION_VERSION,
                    byTeam: {
                        [leftTeam.id]: seriesState.matchCtx.active.left,
                        [rightTeam.id]: seriesState.matchCtx.active.right,
                    },
                }
                : null,
            upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(m, leftTeam, rightTeam, liveStatsAfter),
        };

        const nextTeamStats = {
            ...teamStatsRef.current,
            [leftTeam.id]: { ...liveStatsAfter.left, momentum: 0 },
            [rightTeam.id]: { ...liveStatsAfter.right, momentum: 0 },
        };
        setTeamStats(nextTeamStats);
        teamStatsRef.current = nextTeamStats;
        saveTeamStats(nextTeamStats);

        bracket[stage][idx] = m;
        advancePemGroupBracket(bracket, stage, idx, winner, loser);

        const nextPemMain = { ...current, [group]: bracket };
        setPemMain(nextPemMain);
        pemMainRef.current = nextPemMain;

        if (isFmMatch && isPemGroupStageFinished(nextPemMain)) {
            recomputePickemTotals(undefined, undefined, nextPemMain);
            finishFivefoldMain(nextPemMain);
            return;
        }

        if (isPemGroupStageFinished(nextPemMain)) {
            const builtPlayoffs = buildPemPlayoffs(nextPemMain, pemConfig.playoffsKind);
            setPlayoffs(builtPlayoffs);
            setActivePhase("playoffs");
            setViewPhase("playoffs");
            recomputePickemTotals(undefined, undefined, nextPemMain, builtPlayoffs);
            return;
        }

        recomputePickemTotals(undefined, undefined, nextPemMain);
    };

    const finishFivefoldMain = (finishedMain) => {
        const results = getFivefoldResults(finishedMain[FM_GROUP]);
        setTournamentResults({ kind: "pem", ...results, tournament: { type: pemType, number: pemEdition } });
        saveFinishedPemMainToHallOfFame(null, results, finishedMain);
        banFinishedTournament(pemEdition);
        awardPlacings({ winsKey: pemConfig.winsKey, secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }, results);
        setShowWinnersScreen(true);
        closeTournamentSnapshots();
    };

    const commitBracketMatchResult = ({
        match,
        bestOf,
        phase,
        stage,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
        bigStage = null,
        ratingStage = stage,
    }) => {
        const m = match;
        const { scoreLeft, scoreRight } = getCommittedSeriesScore({
            bestOf,
            seriesState,
            matchObj: m,
            seriesLeftSets,
            seriesRightSets,
        });

        m.played = true;
        m.scoreLeft = scoreLeft;
        m.scoreRight = scoreRight;
        m.winnerTeamId = winner.id;
        m.loserTeamId = loser.id;

        const applied = applyRatings({
            ratings: teamRatingsRef.current,
            teams: allTeams,
            winnerId: winner.id,
            loserId: loser.id,
            phase,
            swissStageKey: null,
            swissNet: null,
            playoffsStage: ratingStage,
            bestOf,
            loserSetsWon: bestOf === 1 ? 0 : Math.min(scoreLeft, scoreRight),
            playedAtMs,
        });

        m.ratingMeta = applied.meta;

        setTeamRatings(applied.nextRatings);
        teamRatingsRef.current = applied.nextRatings;
        saveTeamRatings(applied.nextRatings);

        const winnerSideKey = winner.id === leftTeam.id ? "left" : "right";
        const loserSideKey = otherSide(winnerSideKey);

        let liveStatsAfter =
            seriesState.liveStats ?? {
                left: { ...DEFAULT_TEAM_STAT_VALUES },
                right: { ...DEFAULT_TEAM_STAT_VALUES },
            };

        if (bigStage?.winner) liveStatsAfter = bumpStat(liveStatsAfter, winnerSideKey, "bigStage", bigStage.winner);
        if (bigStage?.loser) liveStatsAfter = bumpStat(liveStatsAfter, loserSideKey, "bigStage", bigStage.loser);

        liveStatsAfter = resolveSeriesEndStats({
            liveStats: liveStatsAfter,
            winnerSide: winnerSideKey,
            ctx: seriesState.matchCtx,
            winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
            loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
        });

        m.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
        m.statsMeta = {
            before: {
                [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
            },
            after: {
                [leftTeam.id]: liveStatsAfter.left,
                [rightTeam.id]: liveStatsAfter.right,
            },
            overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            statActivation: seriesState.matchCtx?.active
                ? {
                    version: STAT_ACTIVATION_VERSION,
                    byTeam: {
                        [leftTeam.id]: seriesState.matchCtx.active.left,
                        [rightTeam.id]: seriesState.matchCtx.active.right,
                    },
                }
                : null,
            upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(m, leftTeam, rightTeam, liveStatsAfter),
        };

        const nextTeamStats = {
            ...teamStatsRef.current,
            [leftTeam.id]: { ...liveStatsAfter.left, momentum: 0 },
            [rightTeam.id]: { ...liveStatsAfter.right, momentum: 0 },
        };
        setTeamStats(nextTeamStats);
        teamStatsRef.current = nextTeamStats;
        saveTeamStats(nextTeamStats);
    };

    const prematchShiftOf = (match, leftTeam, rightTeam, stats) =>
        buildPrematchShift({
            prematch: seriesState.matchCtx?.prematch,
            leftTeam,
            rightTeam,
            stats,
            viewOf: (teamId) => teamView({ match: { ...match }, source: "live", time: Date.now(), ctx: null }, teamId),
        });

    const placingsSnapshotOf = (...ids) => Object.fromEntries(ids.map((id) => [id, compactPlacings(teamPlacingsRef.current?.[id])]));

    const awardPlacings = ({ winsKey, secondsKey, thirdsKey }, { winner, runnerUp, thirdPlace }) => {
        setTeamPlacings((prev) => {
            const next = { ...prev };

            const inc = (id, key) => {
                if (!id) return;
                const cur = next[id] ?? { ...EMPTY_TEAM_PLACINGS };
                next[id] = { ...cur, [key]: (cur[key] ?? 0) + 1 };
            };

            inc(winner?.id, winsKey);
            inc(runnerUp?.id, secondsKey);
            inc(thirdPlace?.id, thirdsKey);

            saveTeamPlacings(next);
            return next;
        });
    };

    const commitEclSeries = ({
        stage,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = eclRef.current;
        if (!current?.[stage]) return;

        const bracket = copyBracketStages(ECL_STAGE_ORDER, current);
        const idx = bracket[stage].findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...bracket[stage][idx] };
        commitBracketMatchResult({
            match: m,
            bestOf: getBestOfForEcl(stage),
            phase: "ecl",
            stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: ECL_BIG_STAGE_GAINS[stage] ?? null,
        });

        bracket[stage][idx] = m;
        advanceBracket(ECL_ROUTES, bracket, stage, idx, winner, loser);

        setEcl(bracket);
        eclRef.current = bracket;

        recomputePickemTotals(undefined, undefined, undefined, undefined, { ecl: bracket });

        if (stage === "gf") finishEcl(bracket);
    };

    const finishEcl = (finishedEcl) => {
        const results = getEclResults(finishedEcl);

        setTournamentResults({
            kind: "ecl",
            ...results,
            tournament: { type: ECL_TYPE_ID, number: eclNumber },
        });
        saveFinishedEclToHallOfFame(finishedEcl, results);
        awardPlacings({ winsKey: "tier2Wins", secondsKey: "tier2Seconds", thirdsKey: "tier2Thirds" }, results);

        setShowWinnersScreen(true);
        closeTournamentSnapshots(pemSeries?.event === "ecl");
    };

    const commitEssSeries = (type, { matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = essContainerOf(type);
        const spot = locateEssMatch(type, current, matchId);
        if (!spot) return;

        const m = { ...spot.match };
        const bestOf = type === "essLq" ? getBestOfForEssLadder(spot.stage) : type === "essCh" ? getBestOfForEssChallenger(spot.stage) : getBestOfForEssFinal(spot.stage);
        const gains = type === "essLq" ? ESS_LQ_BIG_STAGE_GAINS : type === "essCh" ? ESS_CH_BIG_STAGE_GAINS : ESS_FINAL_BIG_STAGE_GAINS;
        commitBracketMatchResult({
            match: m,
            bestOf,
            phase: type,
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: gains[spot.stage] ?? null,
        });

        if (type === "essLq") {
            let next = updateEssLadderMatch(current, matchId, () => m);
            next = advanceEssLadder(next, spot, winner);
            if (isEssLadderQualifierFinished(next)) next = { ...next, phase: "done", qualified: getEssLadderQualifiers(next).map(toBaseTeam) };
            setEssLq(next);
            essLqRef.current = next;
            recomputePickemTotals(undefined, undefined, undefined, undefined, { essLq: next });
            if (next.phase === "done") finishEssLadderQualifier(next);
            return;
        }

        if (type === "essCh") {
            let next = updateEssChallengerMatch(current, matchId, () => m);
            next = advanceEssChallenger(next, locateEssChallengerMatch(next, matchId), winner, loser);
            if (next.phase === "groups" && isEssChGroupsFinished(next)) {
                next = { ...next, phase: "playoffs", playoffs: buildEssChPlayoffs(next.groups) };
                setEssView("PO");
                toast("The Group Stage is done. The Playoffs start now!", { icon: "⭐", duration: 4000 });
            } else if (next.phase === "playoffs" && isEssChPlayoffsFinished(next)) {
                next = { ...next, phase: "done", qualified: getEssChQualifiers(next).map(toBaseTeam) };
            }
            setEssCh(next);
            essChRef.current = next;
            recomputePickemTotals(undefined, undefined, undefined, undefined, { essCh: next });
            if (next.phase === "done") finishEssChallenger(next);
            return;
        }

        const bracket = { ...updateEssFinalMatch(current, matchId, () => m) };
        ESS_FINAL_STAGE_ORDER.forEach((stage) => { bracket[stage] = [...bracket[stage]]; });
        advanceEssFinal(bracket, spot.stage, spot.idx, winner, loser);
        setEssFin(bracket);
        essFinRef.current = bracket;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { essFin: bracket });
        if (isEssFinalFinished(bracket)) finishEssFinals(bracket);
    };

    const finishEssLadderQualifier = (finished) => {
        setTournamentResults({
            kind: "essLq",
            qualifiers: finished.qualified,
            tournament: { type: ESS_LQ_TYPE_ID, number: finished.edition ?? essEdition },
        });
        saveFinishedEssLadderToHallOfFame(finished);
        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const finishEssChallenger = (finished) => {
        const qualifiers = finished.qualified;
        const bronze = getEssChSemifinalLosers(finished).map(toBaseTeam);
        setTournamentResults({
            kind: "essCh",
            qualifiers,
            bronze,
            tournament: { type: ESS_CH_TYPE_ID, number: finished.edition ?? essEdition },
        });
        saveFinishedEssChallengerToHallOfFame(finished);
        qualifiers.forEach((team) => awardPlacings({ winsKey: "tier15Wins", secondsKey: "tier15Seconds", thirdsKey: "tier15Thirds" }, { winner: team }));
        bronze.forEach((team) => awardPlacings({ winsKey: "tier15Wins", secondsKey: "tier15Seconds", thirdsKey: "tier15Thirds" }, { thirdPlace: team }));
        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const finishEssFinals = (finished) => {
        const results = getEssFinalResults(finished);
        setTournamentResults({
            kind: "ess",
            ...results,
            tournament: { type: ESS_TYPE_ID, number: essEdition },
        });
        saveFinishedEssFinalsToHallOfFame(finished, results);
        awardPlacings({ winsKey: "essWins", secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }, results);
        banFinishedTournament(essEdition);
        setShowWinnersScreen(true);
        closeTournamentSnapshots();
    };

    const commitSwcSeries = (type, { matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = essContainerOf(type);
        const spot = locateEssMatch(type, current, matchId);
        if (!spot) return;

        const m = { ...spot.match };
        const gains = type === "swcSc" ? SWC_SC_BIG_STAGE_GAINS : SWC_MAIN_BIG_STAGE_GAINS;
        commitBracketMatchResult({
            match: m,
            bestOf: essFamilyBestOf(type, spot.stage),
            phase: type,
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: gains[spot.stage] ?? null,
        });

        if (type === "swcSc") {
            let next = updateSwcScMatch(current, matchId, () => m);
            next = advanceSwcStormChase(next, spot, winner, loser);
            if (isSwcStormChaseFinished(next)) next = { ...next, phase: "done", qualified: getSwcScQualifiers(next).map(toBaseTeam) };
            setSwcSc(next);
            swcScRef.current = next;
            recomputePickemTotals(undefined, undefined, undefined, undefined, { swcSc: next });
            if (next.phase === "done") finishSwcStormChase(next);
            return;
        }

        let next = updateSwcMainMatch(current, matchId, () => m);
        next = advanceSwcMain(next, locateSwcMainMatch(next, matchId), winner, loser);
        if (next.phase === "groups" && isSwcGroupsFinished(next)) {
            next = { ...next, phase: "playoffs", playoffs: buildSwcPlayoffs(next.groups) };
            setSwcView("PO");
            toast("The Group Stage is done. The Playoffs start now!", { icon: "⚡", duration: 4000 });
        } else if (next.phase === "playoffs" && isSwcMainFinished(next)) {
            next = { ...next, phase: "done" };
        }
        setSwcMain(next);
        swcMainRef.current = next;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { swcMain: next });
        if (next.phase === "done") finishSwcMain(next);
    };

    const finishSwcStormChase = (finished) => {
        setTournamentResults({
            kind: "swcSc",
            qualifiers: finished.qualified,
            tournament: { type: SWC_SC_TYPE_ID, number: finished.edition ?? swcEdition },
        });
        saveFinishedSwcStormChaseToHallOfFame(finished);
        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const finishSwcMain = (finished) => {
        const results = getSwcMainResults(finished);
        setTournamentResults({
            kind: "swc",
            ...results,
            tournament: { type: SWC_TYPE_ID, number: swcEdition },
        });
        saveFinishedSwcMainToHallOfFame(finished, results);
        awardPlacings({ winsKey: "swcWins", secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }, results);
        banFinishedTournament(swcEdition);
        setShowWinnersScreen(true);
        closeTournamentSnapshots();
    };

    const commitEwcSeries = (type, { matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = essContainerOf(type);
        const spot = locateEssMatch(type, current, matchId);
        if (!spot) return;

        const m = { ...spot.match };
        const gains = type === "ewcOq" ? EWC_OQ_BIG_STAGE_GAINS : EWC_MAIN_BIG_STAGE_GAINS;
        commitBracketMatchResult({
            match: m,
            bestOf: essFamilyBestOf(type, spot.stage),
            phase: type,
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: gains[spot.stage] ?? null,
        });

        if (type === "ewcOq") {
            let next = updateEwcOqMatch(current, matchId, () => m);
            next = advanceEwcOq(next, spot, winner, loser);
            const before = next.phase;
            next = progressEwcOpenQualifier(next);
            if (before !== next.phase && next.phase === "groups") {
                setEwcView("A");
                toast("The Play-in is done. The Group Stage starts now!", { icon: "🌍", duration: 4000 });
            } else if (before !== next.phase && next.phase === "knockout") {
                setEwcView("KO");
                toast("The Group Stage is done. The Knockout Stage starts now!", { icon: "🌍", duration: 4000 });
            }
            setEwcOq(next);
            ewcOqRef.current = next;
            recomputePickemTotals(undefined, undefined, undefined, undefined, { ewcOq: next });
            if (next.phase === "done") finishEwcOpenQualifier(next);
            return;
        }

        let next = updateEwcMainMatch(current, matchId, () => m);
        next = advanceEwcMain(next, locateEwcMainMatch(next, matchId), winner, loser);
        const eliminated = getEwcEliminatedTeam(m);
        const showPress = !!eliminated && ewcPressCeremony !== false && !quickSimActiveRef.current;
        if (eliminated && !showPress) next = { ...next, pressed: { ...(next.pressed || {}), [eliminated.id]: { by: winner?.id ?? null, matchId } } };
        if (next.phase === "groups" && isEwcGroupsFinished(next)) {
            next = { ...next, phase: "playoffs", playoffs: buildEwcPlayoffs(next.groups) };
            setEwcView("PO");
            toast("The Group Stage is done. The Playoffs start now!", { icon: "🏆", duration: 4000 });
        } else if (next.phase === "playoffs" && isEwcMainFinished(next)) {
            next = { ...next, phase: "done" };
        }
        setEwcMain(next);
        ewcMainRef.current = next;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { ewcMain: next });
        if (next.phase === "done") finishEwcMain(next, { deferWinners: showPress });
        return showPress ? { loser: toBaseTeam(eliminated), winner: toBaseTeam(winner), stage: m.stage, matchId } : null;
    };

    const commitPremierSeries = (type, { matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = essContainerOf(type);
        const spot = locateEssMatch(type, current, matchId);
        if (!spot) return null;

        const m = { ...spot.match };
        commitBracketMatchResult({
            match: m,
            bestOf: essFamilyBestOf(type, spot.stage),
            phase: type,
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: premierOpsOf(type).bigStageGains[spot.stage] ?? null,
        });

        const ops = premierOpsOf(type);
        let next = ops.update(current, matchId, () => m);
        next = ops.advance(next, spot, winner, loser);
        const before = next.phase;
        const beforeStep = next;
        next = ops.progress(next);
        const stepToast = ops.stepToast?.(current, next, beforeStep) ?? null;
        const twinSwapDue = parallelBreakReached(current, next) && !!premierSeries?.parallel && !!opsTwinRef.current && opsTwinRef.current.event?.phase !== "done";
        if (stepToast && !twinSwapDue) {
            if (stepToast.view) setPremierView(stepToast.view);
            toast(stepToast.text, { icon: stepToast.icon, duration: 4000 });
        }
        const phaseToast = before !== next.phase ? ops.phaseToasts?.[next.phase] : null;
        if (twinSwapDue) {
            if (next.phase === "playoffs") setPremierView("PO");
        } else if (phaseToast) {
            if (phaseToast.view) setPremierView(phaseToast.view);
            toast(phaseToast.text, { icon: phaseToast.icon, duration: 4000 });
        } else if (before !== next.phase && next.phase === "qualification") {
            setPremierView("Q");
            toast("The Groups are done. The Qualification Matches start now!", { icon: "🎟️", duration: 4000 });
        }
        if (!phaseToast && before !== next.phase && next.phase === "playoffs") {
            setPremierView("PO");
            toast("The Group Stage is done. The Playoffs start now!", { icon: "🏆", duration: 4000 });
        }
        setPremierEvent(next);
        premierEventRef.current = next;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { premierEvent: next });
        if (next.phase === "done") finishPremierEvent(type, next);
        else if (twinSwapDue) opsTwinSwapDueRef.current = true;
        return null;
    };

    const opsNameOf = (series) => `${tournamentLabelOf(parallelTypeOf(series.type), series.edition)} ${formatTournamentNumber(parallelTypeOf(series.type), series.edition)}`;

    const swapOpsTwin = () => {
        const parked = opsTwinRef.current;
        opsTwinSwapDueRef.current = false;
        if (!parked || !premierSeries || parked.event?.phase === "done") return;
        const active = { series: premierSeries, event: premierEventRef.current, phase: activePhase, needed: neededPickemPoints, view: premierView, started: true };
        setOpsTwin(active);
        opsTwinRef.current = active;
        setPremierSeries(parked.series);
        setPremierEvent(parked.event);
        premierEventRef.current = parked.event;
        setPremierView(parked.view ?? "A");
        setActivePhase(parked.phase);
        setViewPhase(parked.phase);
        setNeededPickemPoints(parked.needed);
        setCurrentTournamentType(parked.series.type);
        saveCurrentTournamentType(parked.series.type);
        progressUseEventSlot(parked.series.parallel === "twin" ? "twin" : "main");
        recomputePickemTotals(undefined, undefined, undefined, undefined, { premierEvent: parked.event });
        setOpsTwinView(null);
        setShowTournamentIntro(!parked.started);
        if (!parked.started) toast(`${opsNameOf(parked.series)} starts now, at the same time as ${opsNameOf(premierSeries)}.`, { icon: "✈️", duration: 5000 });
        else if (parked.event?.phase === "playoffs" && !parked.event.playoffs?.gf?.[0]?.played) toast(`Back to ${opsNameOf(parked.series)}: the Playoffs start now!`, { icon: "🏆", duration: 4000 });
        else toast(`Back to ${opsNameOf(parked.series)}.`, { icon: "✈️", duration: 4000 });
        window.scrollTo({ top: 0 });
    };

    useEffect(() => {
        if (!opsTwinSwapDueRef.current || modalContext || isSeriesActive || showWinnersScreen || !isParallelOps) return;
        swapOpsTwin();
    });

    const finishPremierEvent = (type, finished) => {
        const ops = premierOpsOf(type);
        const tournament = { type: ops.typeId, number: finished.edition ?? premierEdition };
        if (ops.main) {
            const results = ops.results(finished);
            setTournamentResults({ kind: type, ...results, tournament });
            saveFinishedPremierEventToHallOfFame(type, finished, results);
            awardPlacings({ winsKey: ops.winsKey, secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }, results);
            banFinishedTournament(tournament.number);
            setShowWinnersScreen(true);
            closeTournamentSnapshots(!!premierSeries?.parallel && !!opsTwinRef.current && opsTwinRef.current.event?.phase !== "done");
            return;
        }
        setTournamentResults({
            kind: type,
            qualifiers: finished.qualified,
            tournament,
        });
        if (type === "pmsShowdown" || type === "lotusCh") {
            (finished.qualified || []).forEach((team) => awardPlacings({ winsKey: "tier15Wins", secondsKey: "tier15Seconds", thirdsKey: "tier15Thirds" }, { winner: team }));
            (finished.bracket?.sf || []).map(getMatchLoserTeam).filter(Boolean).forEach((team) => awardPlacings({ winsKey: "tier15Wins", secondsKey: "tier15Seconds", thirdsKey: "tier15Thirds" }, { thirdPlace: team }));
        }
        saveFinishedPremierEventToHallOfFame(type, finished);
        setShowWinnersScreen(true);
        closeTournamentSnapshots(type === "lotusCh");
    };

    const finishPressCeremony = () => {
        const done = pressCeremony;
        setSeriesState(defaultSeriesState);
        if (!done) return;
        setEwcMain((prev) => {
            if (!prev) return prev;
            const next = { ...prev, pressed: { ...(prev.pressed || {}), [done.loser.id]: { by: done.winner?.id ?? null, matchId: done.matchId } } };
            ewcMainRef.current = next;
            return next;
        });
        if (ewcMainRef.current?.phase === "done") setShowWinnersScreen(true);
    };

    const finishEwcOpenQualifier = (finished) => {
        setTournamentResults({
            kind: "ewcOq",
            qualifiers: finished.qualified,
            tournament: { type: EWC_OQ_TYPE_ID, number: finished.edition ?? ewcEdition },
        });
        saveFinishedEwcOpenQualifierToHallOfFame(finished);
        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const finishEwcMain = (finished, { deferWinners = false } = {}) => {
        const results = getEwcMainResults(finished);
        const previous = latestEwcRecordBefore(hallOfFame, ewcEdition);
        const mottoLanguage = previous?.results?.winner ? ewcHomeOf(previous.results.winner)?.languageCode ?? "en" : "en";
        const motto = EWC_LANGUAGES[mottoLanguage]?.motto ?? EWC_MOTTO_EN;
        const record = saveFinishedEwcMainToHallOfFame(finished, results, { motto, mottoLanguage, defenderId: finished.defenderId ?? null });
        setTournamentResults({
            kind: "ewc",
            ...results,
            motto,
            mottoLanguage,
            recordId: record.id,
            tournament: { type: EWC_TYPE_ID, number: ewcEdition },
        });
        awardPlacings({ winsKey: "ewcWins", secondsKey: "ewcSeconds", thirdsKey: "ewcThirds" }, results);
        banFinishedTournament(ewcEdition);
        if (!deferWinners) setShowWinnersScreen(true);
        closeTournamentSnapshots();
    };

    const confirmEwcKeyPick = (picked) => {
        const pickedKeys = picked.map(toBaseTeam);
        setTournamentResults((prev) => (prev ? { ...prev, pickedKeys } : prev));
        setEwcMain((prev) => {
            const next = prev ? { ...prev, pickedKeys } : prev;
            ewcMainRef.current = next;
            return next;
        });
        const record = hallOfFame.find((item) => item.id === tournamentResults?.recordId);
        if (record) {
            const updated = { ...record, pickedKeys };
            writeHallTournament(updated)
                .then(() => setHallOfFame((prev) => prev.map((item) => (item.id === updated.id ? updated : item))))
                .catch((error) => console.error("Couldn't save the picked Keys to Hall of Fame:", error));
        }
        setShowEwcKeyPick(false);
        openPickemSummary();
    };

    const commitPgxCandidateSeries = ({ matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = pgxCmRef.current;
        const spot = locatePgxCandidateMatch(current, matchId);
        if (!spot) return;

        const m = { ...spot.match };
        commitBracketMatchResult({
            match: m,
            bestOf: getBestOfForPgxCandidate(spot.stage),
            phase: "pgxCm",
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: PGX_CM_BIG_STAGE_GAINS[spot.stage] ?? null,
        });

        let next = updatePgxCandidateMatch(current, matchId, () => m);
        next = advancePgxCandidate(next, locatePgxCandidateMatch(next, matchId), winner, loser);

        if (next.phase === "playIn" && isPgxPlayInFinished(next.playIn)) {
            next = { ...next, phase: "groups", groups: buildPgxGroups(next.directTeams, getPgxPlayInWinners(next.playIn), rankIndexOf()) };
            setPgxView("A");
            toast("The Play-ins are done. The Group Stage starts now!", { icon: "♟️", duration: 4000 });
        } else if (next.phase === "groups" && isPgxGroupsFinished(next.groups)) {
            next = { ...next, phase: "deciders", deciders: buildPgxDeciders(next.groups) };
            setPgxView("DQ");
            toast("The Group Stage is done. The Deciders start now!", { icon: "♟️", duration: 4000 });
        } else if (next.phase === "deciders" && isPgxDecidersFinished(next.deciders)) {
            next = { ...next, phase: "done", qualified: getPgxDeciderWinners(next.deciders).map(toBaseTeam) };
        }

        setPgxCm(next);
        pgxCmRef.current = next;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { pgxCm: next });

        if (next.phase === "done") finishPgxCandidate(next);
    };

    const finishPgxCandidate = (finished) => {
        setTournamentResults({
            kind: "pgxCm",
            qualifiers: finished.qualified,
            tournament: { type: PGX_CM_TYPE_ID, number: finished.edition ?? pgxEdition, city: finished.city ?? pgxCity },
        });
        saveFinishedPgxCandidateToHallOfFame(finished);
        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const commitPgxInternationalSeries = ({ matchId, leftTeam, rightTeam, winner, loser, seriesLeftSets, seriesRightSets, playedAtMs }) => {
        const current = pgxImRef.current;
        const spot = locatePgxInternationalMatch(current, matchId);
        if (!spot) return;

        const m = { ...spot.match };
        commitBracketMatchResult({
            match: m,
            bestOf: getBestOfForPgxInternational(spot.stage),
            phase: "pgxIm",
            stage: spot.stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: spot.section === "entry" ? { winner: 1 } : ECL_BIG_STAGE_GAINS[spot.stage] ?? null,
        });

        let next = updatePgxInternationalMatch(current, matchId, () => m);

        if (spot.section === "entry") {
            if (isPgxEntryFinished(next)) {
                next = { ...next, phase: "bracket", bracket: buildPgxImBracket(next) };
                setPgxView("M");
                toast("The Entry Round is done. The Main Bracket starts now!", { icon: "♟️", duration: 4000 });
            }
        } else {
            const bracket = copyBracketStages(ECL_STAGE_ORDER, next.bracket);
            advanceBracket(ECL_ROUTES, bracket, spot.stage, spot.idx, winner, loser);
            next = { ...next, bracket, ...(spot.stage === "gf" ? { phase: "done" } : {}) };
        }

        setPgxIm(next);
        pgxImRef.current = next;
        recomputePickemTotals(undefined, undefined, undefined, undefined, { pgxIm: next });

        if (next.phase === "done") finishPgxInternational(next);
    };

    const finishPgxInternational = (finished) => {
        const results = getPgxInternationalResults(finished);

        setTournamentResults({
            kind: "pgxIm",
            ...results,
            tournament: { type: PGX_IM_TYPE_ID, number: finished.edition ?? pgxEdition, city: finished.city ?? pgxCity },
        });
        saveFinishedPgxInternationalToHallOfFame(finished, results);
        awardPlacings({ winsKey: "tier15Wins", secondsKey: "tier15Seconds", thirdsKey: "tier15Thirds" }, results);

        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const applySkylinesPickem = (next) => {
        const { total, counts } = getSkylinesPickem(next);
        setFinalPickemPoints(total);
        setGuessedCounts(counts);
    };

    const enterSkylinesBlock = (block) => {
        const current = skylinesRef.current;
        if (!current) return;

        const next = { ...current, block, officialNeededPickemPoints: neededPickemPoints };
        setSkylines(next);
        skylinesRef.current = next;
        skylinesScopeRef.current = true;

        setNeededPickemPoints(next.neededPickemPoints);
        applySkylinesPickem(next);

        const firstRound = SKYLINES_BLOCKS[block][0];
        setSkylinesRoundView(firstRound === SKYLINES_ROOF && !next.rooftop ? SKYLINES_ROUND_COUNT - 1 : firstRound);
        skylinesAutoAdvanceRef.current = firstRound;
        setActivePhase("skylines");
        setViewPhase("skylines");

        if (block === 0) setShowTournamentIntro(true);
        window.scrollTo({ top: 0 });
    };

    const leaveSkylinesBlock = (nextPhase) => {
        skylinesScopeRef.current = false;
        setNeededPickemPoints(skylinesRef.current?.officialNeededPickemPoints ?? neededPickemPoints);
        recomputePickemTotals();
        setActivePhase(nextPhase);
        setViewPhase(nextPhase);
        window.scrollTo({ top: 0 });
    };

    const skylinesBigStageOf = (spot) => {
        if (spot.roundIndex === SKYLINES_ROOF) return SKYLINES_BIG_STAGE_GAINS[spot.stage] ?? null;
        const moveOf = (place) => spot.floor - getSkylinesTargetFloor(spot.floor, place);
        if (spot.stage === "w") return { winner: moveOf(0) > 0 ? SKYLINES_BIG_STAGE_GAINS.w.winner * moveOf(0) : 0, loser: moveOf(1) > 0 ? SKYLINES_BIG_STAGE_GAINS.w.winner : 0 };
        if (spot.stage === "l") return { loser: moveOf(3) < 0 ? moveOf(3) : 0 };
        return null;
    };

    const commitSkylinesSeries = ({
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = skylinesRef.current;
        const spot = locateSkylinesMatch(current, matchId);
        if (!spot) return;

        const isRoof = spot.roundIndex === SKYLINES_ROOF;
        const m = { ...spot.match };
        commitBracketMatchResult({
            match: m,
            bestOf: getBestOfForSkylines(spot.stage, spot.floor),
            phase: "skyline",
            stage: spot.stage,
            ratingStage: isRoof ? spot.stage : `f${spot.floor}`,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: skylinesBigStageOf(spot),
        });

        let next = updateSkylinesMatch(current, matchId, () => m);

        if (isRoof) {
            next = { ...next, rooftop: advanceSkylinesRooftop(next.rooftop, spot.stage, spot.idx, winner, loser) };
        } else {
            next = {
                ...next,
                rounds: next.rounds.map((round, r) => r !== spot.roundIndex ? round : {
                    ...round,
                    floors: round.floors.map((floorRound, i) =>
                        i === spot.floorIndex ? advanceSkylinesFloor(floorRound, spot.stage, spot.idx, winner, loser) : floorRound
                    ),
                }),
            };

            const round = next.rounds[spot.roundIndex];
            if (isSkylinesRoundFinished(round) && next.rounds.length === spot.roundIndex + 1) {
                next = spot.roundIndex < SKYLINES_ROUND_COUNT - 1
                    ? { ...next, rounds: [...next.rounds, buildSkylinesRound(spot.roundIndex + 1, getSkylinesNextFloors(round))] }
                    : { ...next, rooftop: buildSkylinesRooftop(getSkylinesNextFloors(round)[0]) };
            }
        }

        const blockDone = isSkylinesBlockFinished(next, next.block);
        if (blockDone && next.block === 2) next = { ...next, finished: true };

        setSkylines(next);
        skylinesRef.current = next;
        applySkylinesPickem(next);

        if (!blockDone) return;

        if (next.only && next.block < 2) {
            enterSkylinesBlock(next.block + 1);
        } else if (next.block === 0) {
            setStage2(buildStage2IfNeeded(stage1));
            leaveSkylinesBlock("stage2");
            toast("The first two Rounds of the Official Skylines are done. Stage II of the Official starts now!", { icon: "🏙️", duration: 5000 });
        } else if (next.block === 1) {
            setStage3(buildStage3IfNeeded(stage2));
            leaveSkylinesBlock("stage3");
            toast("Rounds 3 and 4 of the Official Skylines are done. Stage III of the Official starts now!", { icon: "🏙️", duration: 5000 });
        } else {
            finishSkylines(next);
        }
    };

    const finishSkylines = (finished) => {
        const places = getSkylinesPlaces(finished);
        const results = { winner: places[0], runnerUp: places[1], thirdPlace: places[2], fourthPlace: places[3] };

        setTournamentResults({
            kind: "skylines",
            ...results,
            tournament: { type: SKYLINES_TYPE_ID, number: finished.number },
        });
        saveFinishedSkylinesToHallOfFame(finished, results);
        awardPlacings({ winsKey: "tier2Wins", secondsKey: "tier2Seconds", thirdsKey: "tier2Thirds" }, results);

        setShowWinnersScreen(true);
        if (finished.only) closeTournamentSnapshots();
    };

    const proceedFromSkylines = () => {
        skylinesScopeRef.current = false;
        setNeededPickemPoints(skylinesRef.current?.officialNeededPickemPoints ?? neededPickemPoints);

        setSeriesState(defaultSeriesState);
        clearRoundLog();
        setShowPickemSummary(false);
        setShowPickemLine2(false);
        setShowPickemResult(false);
        setPickemSummarySeen(false);

        setShowWinnersScreen(false);
        setTournamentResults(null);
        setShowWinnerText(false);
        setShowPodium(false);
        setShowProceed(false);
        setHasPlayedWinnerAnimation(false);
        setWinnersText("And the Fourth Place is:");

        setActivePhase("playoffs");
        setViewPhase("playoffs");
        recomputePickemTotals();
        window.scrollTo({ top: 0 });
    };

    const commitPbsSeries = ({
        stage,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        if (!playoffs?.[stage]) return;

        const bracket = copyBracketStages(PBS_STAGE_ORDER, playoffs);
        const idx = bracket[stage].findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...bracket[stage][idx] };
        commitBracketMatchResult({
            match: m,
            bestOf: PBS_BEST_OF[stage],
            phase: "pbsPlayoffs",
            stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: PBS_BIG_STAGE[stage] ?? null,
        });

        const currentPbs = pbsRef.current;
        const resolved = resolvePbsResult(currentPbs?.status, winner.id, loser.id);
        m.pbsMeta = resolved.meta;

        if (stage === "gf" || stage === "thirdPlace") {
            const bonus = getPbsBountyBonus(resolved.status[winner.id]?.bounty);

            if (bonus > 0) {
                const nextRatings = { ...teamRatingsRef.current, [winner.id]: (teamRatingsRef.current[winner.id] ?? 0) + bonus };
                setTeamRatings(nextRatings);
                teamRatingsRef.current = nextRatings;
                saveTeamRatings(nextRatings);

                const { rankById: ranksAfterBonus } = buildLeaderboard(allTeams, nextRatings);
                m.ratingMeta = {
                    ...m.ratingMeta,
                    after: Object.fromEntries(
                        Object.entries(m.ratingMeta?.after || {}).map(([id, value]) => [id, { ...value, rank: ranksAfterBonus[id] ?? value.rank }])
                    ),
                };
                m.pbsMeta = { ...m.pbsMeta, bountyBonus: { teamId: winner.id, points: bonus } };
            }
        }

        bracket[stage][idx] = m;

        if (stage === "sf") {
            const slotKey = idx === 0 ? "slotA" : "slotB";
            bracket.gf = [{ ...bracket.gf[0], [slotKey]: toBaseTeam(winner) }];
            bracket.thirdPlace = [{ ...bracket.thirdPlace[0], [slotKey]: toBaseTeam(loser) }];
        }

        let nextPbs = { ...currentPbs, status: resolved.status };
        const nextRound = PBS_NEXT_DRAFT_ROUND[stage];

        if (nextRound && isPbsRoundFinished(bracket, stage)) {
            const entrants = getPbsRoundWinners(bracket, stage).map((team) => ({ id: team.id, ...resolved.status[team.id] }));
            nextPbs = { ...nextPbs, draft: createPbsDraft(nextRound, entrants) };
            clearPbsDraftProgress();

            const nextView = getPbsDraftRoundView(nextRound);
            if (nextView !== getPbsDraftRoundView(stage)) setShowTournamentIntro(true);
            setViewPhase(nextView);
        }

        setPlayoffs(bracket);
        setPbs(nextPbs);
        pbsRef.current = nextPbs;

        recomputePickemTotals(undefined, undefined, undefined, bracket);

        if (stage === "gf") finishPbs(bracket, winner, loser);
    };

    const finishPbs = (finishedBracket, winner, loser) => {
        const third = finishedBracket.thirdPlace?.[0];
        const results = {
            winner: toBaseTeam(winner),
            runnerUp: toBaseTeam(loser),
            thirdPlace: getMatchWinnerTeam(third),
            fourthPlace: getMatchLoserTeam(third),
        };

        setTournamentResults({
            kind: "pbs",
            ...results,
            tournament: { type: PBS_TYPE_ID, number: pbsEdition },
        });
        saveFinishedPbsToHallOfFame(finishedBracket, results);
        banFinishedTournament(pbsEdition);
        awardPlacings({ winsKey: "pbsWins", secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }, results);

        setShowWinnersScreen(true);
        closeTournamentSnapshots();
    };

    const completePbsDraft = (draftId) => {
        const current = pbsRef.current;
        const draft = current?.draft;
        if (!draft || draft.id !== draftId) return;

        const { round, plan } = draft;
        const teamOf = (id) => toBaseTeam(allTeams.find((team) => team.id === id));

        setPlayoffs((prev) => (prev?.[round]
            ? {
                ...prev,
                [round]: prev[round].map((m, i) => {
                    const pick = plan.picks[i];
                    return pick ? { ...m, slotA: teamOf(pick.pickerId), slotB: teamOf(pick.pickedId) } : m;
                }),
            }
            : prev));

        const next = {
            ...current,
            draft: null,
            draws: {
                ...(current.draws || {}),
                [round]: {
                    high: plan.high,
                    low: plan.low,
                    status: plan.status,
                    picks: plan.picks.map(({ pickerId, pickedId, reason }) => ({ pickerId, pickedId, reason })),
                },
            },
        };
        setPbs(next);
        pbsRef.current = next;
        clearPbsDraftProgress();
    };

    const commitPemStage1Series = ({
        group,
        stage,
        matchId,
        leftTeam,
        rightTeam,
        winner,
        loser,
        seriesLeftSets,
        seriesRightSets,
        playedAtMs,
    }) => {
        const current = pemStage1Ref.current;
        const groupBracket = current?.[group];
        if (!groupBracket?.[stage]) return;

        const bracket = copyBracketStages(PEM_STAGE1_STAGE_ORDER, groupBracket);
        const idx = bracket[stage].findIndex((m) => m.id === matchId);
        if (idx < 0) return;

        const m = { ...bracket[stage][idx] };
        commitBracketMatchResult({
            match: m,
            bestOf: getBestOfForPemStage1(stage),
            phase: "pemStage1",
            stage,
            leftTeam,
            rightTeam,
            winner,
            loser,
            seriesLeftSets,
            seriesRightSets,
            playedAtMs,
            bigStage: PEM_STAGE1_QUALIFYING_STAGES.includes(stage) ? { winner: 3 } : null,
        });

        bracket[stage][idx] = m;
        advancePemStage1Bracket(bracket, stage, idx, winner, loser);

        const nextStage1 = { ...current, [group]: bracket };
        setPemStage1(nextStage1);
        pemStage1Ref.current = nextStage1;

        if (isPemStage1Finished(nextStage1) && isNightfallSeries) {
            const builtPlayoffs = buildNightfallPlayoffs(nextStage1);
            setPlayoffs(builtPlayoffs);
            setActivePhase("playoffs");
            setViewPhase("playoffs");
            recomputePickemTotals(undefined, undefined, undefined, builtPlayoffs, { pemStage1: nextStage1 });
            return;
        }

        if (isPemStage1Finished(nextStage1)) {
            const builtPemMain = startPemBigStage2(nextStage1);
            recomputePickemTotals(undefined, undefined, builtPemMain, undefined, { pemStage1: nextStage1 });
            return;
        }

        recomputePickemTotals(undefined, undefined, undefined, undefined, { pemStage1: nextStage1 });
    };

    const startPemBigStage2 = (finishedStage1) => {
        const stage2Teams = buildPemBigStage2Teams(pemSeries, finishedStage1);
        const groups = isFivefoldSeries ? { [FM_GROUP]: stage2Teams } : splitQualifierGroups(stage2Teams);
        const builtPemMain = isFivefoldSeries ? { [FM_GROUP]: buildFivefoldMain(stage2Teams) } : buildPemMainGroupStage(groups);

        setPemMain(builtPemMain);
        pemMainRef.current = builtPemMain;
        setPemGroupView(isFivefoldSeries ? FM_GROUP : "A");
        setPemSeries((prev) => (prev ? { ...prev, mainGroups: groups } : prev));
        setActivePhase("pemGroups");
        setViewPhase("pemGroups");

        return builtPemMain;
    };


    const finishQualifier = (finishedQualifier) => {
        const qualifiers = Object.fromEntries(
            QUALIFIER_GROUPS.map((group) => [group, getQualifierGroupQualifiers(finishedQualifier[group])])
        );
        const qualified = QUALIFIER_GROUPS.flatMap((group) => qualifiers[group]).map(toBaseTeam);
        const owner = finishedQualifier?.owner ?? null;
        const ownerType = owner === "gpl" ? GCC_TYPE_ID : owner === "pbs" ? PBS_TYPE_ID : pemType;
        const edition = owner === "gpl"
            ? (gplSeries?.gccNumber ?? getTypeNumber(GCC_TYPE_ID))
            : owner === "pbs"
                ? (finishedQualifier.edition ?? getTypeNumber(PBS_TYPE_ID))
                : (pemSeries?.edition ?? getTypeNumber(pemType));

        setTournamentResults({
            kind: "pemQualifier",
            ...(owner ? { owner } : {}),
            qualifiers,
            tournament: { type: ownerType, number: edition },
        });

        if (owner) {
            const withQualified = { ...finishedQualifier, qualified };
            setQualifier(withQualified);
            qualifierRef.current = withQualified;
        } else {
            setPemSeries((prev) => (prev ? { ...prev, qualified } : prev));
        }

        saveFinishedQualifierToHallOfFame(finishedQualifier, qualifiers, edition);

        setShowWinnersScreen(true);
        closeTournamentSnapshots(true);
    };

    const seriesCommitExecuteAtRef = useRef(null);
    const pgxDeckHudRef = useRef(false);

    useEffect(() => {
        if (!pendingActionReady) {
            return;
        }

        if (!seriesState.banner) {
            seriesCommitExecuteAtRef.current = null;
            return;
        }

        if (seriesState.committed) return;

        const {
            phase,
            leftTeam,
            rightTeam,
            playerWonSets,
            playerLostSets,
            swissStageKey,
            swissNet,
            swissMatchId,
            playoffsStage,
            playoffsMatchId,
            qualifierGroup,
            qualifierStage,
            qualifierMatchId,
        } = seriesState;

        if (!leftTeam || !rightTeam) return;

        const winner = playerWonSets > playerLostSets ? leftTeam : rightTeam;
        const loser = winner.id === leftTeam.id ? rightTeam : leftTeam;

        const seriesLeftSets = playerWonSets;
        const seriesRightSets = playerLostSets;

        const playedAtMs = Date.now();

        const deckDelay = SERIES_COMMIT_DELAY_PGX_DECK + (seriesState.tiebreakerPhase === "penalties" ? SERIES_COMMIT_PENS_WAIT : 0);
        seriesCommitExecuteAtRef.current = Date.now() + (quickSimActiveRef.current ? 60 : skipSeriesEnd ? SERIES_COMMIT_DELAY_SKIPPED : pgxDeckHudRef.current && seriesState.tiebreakerPhase !== "extended" ? deckDelay : SERIES_COMMIT_DELAY);

        const remaining = Math.max(
            0,
            seriesCommitExecuteAtRef.current - Date.now()
        );

        const t = setTimeout(() => {
            seriesCommitExecuteAtRef.current = null;
            if (phase === "phantom") {
                finishPhantomSeries(seriesState);
                return;
            }
            const festiveNow = getFestive();
            progressSeriesFinished({
                festive: festiveNow.event ? { id: festiveNow.event.id, key: festiveNow.event.key, year: festiveNow.event.year, dayKey: festiveNow.dayKey, main: !!festiveNow.event.isMain } : null,
                festiveTwists: seriesState.festiveTwists ?? 0,
                pickedSets: seriesLeftSets,
                otherSets: seriesRightSets,
                tie: !!seriesState.banner?.tie,
                bestOf: (seriesState.setsToWin ?? 1) * 2 - 1,
                pickedName: leftTeam.name,
                otherName: rightTeam.name,
                sets: [...(seriesState.finishedSets || []), getLiveSetResult(seriesState)]
                    .filter(Boolean)
                    .filter((s, i, list) => list.findIndex((x) => x.set === s.set) === i)
                    .map((s) => ({ left: s.leftScore ?? 0, right: s.rightScore ?? 0, er: !!s.extendedRoundsPlayed, pens: !!s.penaltiesPlayed, winner: getSetResultWinner(s) })),
            });
            if (phase === "gccLeague") {
                commitGccLeagueSeries({
                    matchday: seriesState.gccMatchday,
                    matchId: seriesState.gccMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "cstGroup") {
                commitCstGroupSeries({
                    group: seriesState.cstGroup,
                    matchId: seriesState.cstMatchId,
                    leftTeam,
                    rightTeam,
                    isTie: !!seriesState.banner?.tie,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "qualifier") {
                commitQualifierSeries({
                    group: qualifierGroup,
                    stage: qualifierStage,
                    matchId: qualifierMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "pemGroup") {
                commitPemGroupSeries({
                    group: seriesState.pemGroup,
                    stage: seriesState.pemGroupStage,
                    matchId: seriesState.pemGroupMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "ecl") {
                commitEclSeries({
                    stage: seriesState.eclStage,
                    matchId: seriesState.eclMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "essLq" || phase === "essCh" || phase === "essFin" || isSwcType(phase) || isEwcType(phase) || isPremierType(phase)) {
                const ewcPress = (isPremierType(phase) ? commitPremierSeries : isEwcType(phase) ? commitEwcSeries : isSwcType(phase) ? commitSwcSeries : commitEssSeries)(phase, {
                    matchId: seriesState.essMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(ewcPress ? (prev) => ({ ...prev, committed: true, ewcPress }) : defaultSeriesState);
                return;
            }
            if (phase === "pgxCm" || phase === "pgxIm") {
                (phase === "pgxCm" ? commitPgxCandidateSeries : commitPgxInternationalSeries)({
                    matchId: seriesState.pgxMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "skyline") {
                commitSkylinesSeries({
                    matchId: seriesState.skylineMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "pemStage1") {
                commitPemStage1Series({
                    group: seriesState.pemStage1Group,
                    stage: seriesState.pemStage1Stage,
                    matchId: seriesState.pemStage1MatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "playoffs" && playoffs?.kind === "pbs") {
                commitPbsSeries({
                    stage: playoffsStage,
                    matchId: playoffsMatchId,
                    leftTeam,
                    rightTeam,
                    winner,
                    loser,
                    seriesLeftSets,
                    seriesRightSets,
                    playedAtMs,
                });

                setSeriesState(defaultSeriesState);
                return;
            }
            if (phase === "playoffs") {
                setPlayoffs((prev) => {
                    if (!prev) return prev;

                    const copy = {
                        ...prev,
                        ...(prev.po ? { po: [...prev.po] } : {}),
                        ro16: [...prev.ro16],
                        qf: [...prev.qf],
                        sf: [...prev.sf],
                        thirdPlace: [...prev.thirdPlace],
                        gf: [...prev.gf],
                    };

                    const arr = [...copy[playoffsStage]];
                    const idx = arr.findIndex((m) => m.id === playoffsMatchId);
                    if (idx < 0) return prev;

                    const m = { ...arr[idx] };
                    const isCstBracket = prev.kind === "cst";
                    const isGccBracket = prev.kind === "gcc";
                    const isGplBracket = prev.kind === "gpl";
                    const isPgxBracket = prev.kind === "pgx";
                    const isNightfallBracket = prev.kind === "nightfall";
                    const isPemBracket = isPemMainPlayoffsKind(prev.kind);
                    const isPemBigBracket = prev.kind === "pemBig";
                    const bigStageScale = isCstBracket || isGccBracket ? CST_BIG_STAGE_SCALE : 1;
                    const bigStageBump = (value) => Math.round(value * bigStageScale);
                    const bestOf = getBestOfForPlayoffs(playoffsStage, prev.kind);
                    const { scoreLeft, scoreRight } = getCommittedSeriesScore({
                        bestOf,
                        seriesState,
                        matchObj: m,
                        seriesLeftSets,
                        seriesRightSets,
                    });

                    m.played = true;
                    m.scoreLeft = scoreLeft;
                    m.scoreRight = scoreRight;
                    m.winnerTeamId = winner.id;
                    m.loserTeamId = loser.id;

                    const loserSetsWon = Math.min(scoreLeft, scoreRight);
                    const applied = applyRatings({
                        ratings: teamRatingsRef.current,
                        teams: allTeams,
                        winnerId: winner.id,
                        loserId: loser.id,
                        phase: isCstBracket
                            ? "cstPlayoffs"
                            : isGccBracket
                                ? "gccPlayoffs"
                                : isGplBracket
                                    ? "gplPlayoffs"
                                    : isPgxBracket
                                    ? "pgxPlayoffs"
                                    : isPemBigBracket
                                        ? "pemBigPlayoffs"
                                        : isPemBracket
                                            ? "pemPlayoffs"
                                            : "playoffs",
                        swissStageKey: null,
                        swissNet: null,
                        playoffsStage,
                        bestOf,
                        loserSetsWon,
                        playedAtMs,
                    });

                    m.ratingMeta = applied.meta;

                    setTeamRatings(applied.nextRatings);
                    teamRatingsRef.current = applied.nextRatings;
                    saveTeamRatings(applied.nextRatings);

                    const winnerSideKey = winner.id === leftTeam.id ? "left" : "right";
                    const loserSideKey = otherSide(winnerSideKey);

                    let liveStatsAfterBigStage =
                        seriesState.liveStats ?? {
                            left: { ...DEFAULT_TEAM_STAT_VALUES },
                            right: { ...DEFAULT_TEAM_STAT_VALUES },
                        };

                    if (isPemBracket || isGplBracket || isPgxBracket) {
                        const pemBigStage = (isPgxBracket ? PGX_GM_PLAYOFFS_BIG_STAGE : isGplBracket ? GPL_PLAYOFFS_BIG_STAGE : isPemBigBracket ? PEM_BIG_PLAYOFFS_BIG_STAGE : PEM_PLAYOFFS_BIG_STAGE)[playoffsStage] ?? {};

                        if (pemBigStage.winner) {
                            liveStatsAfterBigStage = bumpStat(liveStatsAfterBigStage, winnerSideKey, "bigStage", pemBigStage.winner);
                        }
                        if (pemBigStage.loser) {
                            liveStatsAfterBigStage = bumpStat(liveStatsAfterBigStage, loserSideKey, "bigStage", pemBigStage.loser);
                        }
                    } else if (
                        playoffsStage === "po" ||
                        playoffsStage === "ro16" ||
                        playoffsStage === "qf" ||
                        playoffsStage === "sf"
                    ) {
                        liveStatsAfterBigStage = bumpStat(
                            liveStatsAfterBigStage,
                            winnerSideKey,
                            "bigStage",
                            bigStageBump(5)
                        );
                    } else if (playoffsStage === "thirdPlace") {
                        liveStatsAfterBigStage = bumpStat(
                            liveStatsAfterBigStage,
                            winnerSideKey,
                            "bigStage",
                            bigStageBump(8)
                        );
                        liveStatsAfterBigStage = bumpStat(
                            liveStatsAfterBigStage,
                            loserSideKey,
                            "bigStage",
                            bigStageBump(7)
                        );
                    } else if (playoffsStage === "gf") {
                        liveStatsAfterBigStage = bumpStat(
                            liveStatsAfterBigStage,
                            winnerSideKey,
                            "bigStage",
                            bigStageBump(10)
                        );
                        liveStatsAfterBigStage = bumpStat(
                            liveStatsAfterBigStage,
                            loserSideKey,
                            "bigStage",
                            bigStageBump(8)
                        );
                    }

                    liveStatsAfterBigStage = resolveSeriesEndStats({
                        liveStats: liveStatsAfterBigStage,
                        winnerSide: winnerSideKey,
                        ctx: seriesState.matchCtx,
                        winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
                        loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
                    });

                    m.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
                    m.statsMeta = {
                        before: {
                            [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                            [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
                        },
                        after: {
                            [leftTeam.id]: liveStatsAfterBigStage.left,
                            [rightTeam.id]: liveStatsAfterBigStage.right,
                        },
                        overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
                        statActivation: seriesState.matchCtx?.active
                            ? {
                                version: STAT_ACTIVATION_VERSION,
                                byTeam: {
                                    [leftTeam.id]: seriesState.matchCtx.active.left,
                                    [rightTeam.id]: seriesState.matchCtx.active.right,
                                },
                            }
                            : null,
                        upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(m, leftTeam, rightTeam, liveStatsAfterBigStage),
                    };

                    const nextTeamStatsPlayoffs = {
                        ...teamStatsRef.current,
                        [leftTeam.id]: { ...liveStatsAfterBigStage.left, momentum: 0 },
                        [rightTeam.id]: { ...liveStatsAfterBigStage.right, momentum: 0 },
                    };
                    setTeamStats(nextTeamStatsPlayoffs);
                    teamStatsRef.current = nextTeamStatsPlayoffs;
                    saveTeamStats(nextTeamStatsPlayoffs);

                    arr[idx] = m;
                    copy[playoffsStage] = arr;

                    const assign = (targetStage, targetIdx, slotKey, team) => {
                        const tgt = [...copy[targetStage]];
                        const mm = { ...tgt[targetIdx] };
                        mm[slotKey] = team;
                        tgt[targetIdx] = mm;
                        copy[targetStage] = tgt;
                    };

                    if (playoffsStage === "po") {
                        assign("qf", idx, "slotB", winner);
                    } else if (playoffsStage === "ro16") {
                        const pairIndex = Math.floor(idx / 2);
                        const slotKey = idx % 2 === 0 ? "slotA" : "slotB";
                        assign("qf", pairIndex, slotKey, winner);
                    } else if (playoffsStage === "qf" && isPemBracket && !isNightfallBracket) {
                        assign("sf", idx, "slotB", winner);
                    } else if (playoffsStage === "qf") {
                        const pairIndex = Math.floor(idx / 2);
                        const slotKey = idx % 2 === 0 ? "slotA" : "slotB";
                        assign("sf", pairIndex, slotKey, winner);
                    } else if (playoffsStage === "sf") {
                        const slotKey = idx === 0 ? "slotA" : "slotB";
                        assign("gf", 0, slotKey, winner);

                        const third = copy.thirdPlace[0] ? { ...copy.thirdPlace[0] } : null;
                        if (third) {
                            if (idx === 0) third.slotA = loser;
                            else third.slotB = loser;
                            copy.thirdPlace = [third];
                        }
                    } else if (playoffsStage === "gf") {
                        let thirdPlaceWinner = null;
                        let fourthPlace = null;
                        const third = copy.thirdPlace[0];

                        if (third && third.played && third.slotA && third.slotB && third.winnerTeamId) {
                            const tpWinner = third.winnerTeamId === third.slotA.id ? third.slotA : third.slotB;
                            const tpLoser = tpWinner.id === third.slotA.id ? third.slotB : third.slotA;
                            thirdPlaceWinner = tpWinner;
                            fourthPlace = tpLoser;
                        }

                        const finishedResults = {
                            winner,
                            runnerUp: loser,
                            thirdPlace: thirdPlaceWinner,
                            fourthPlace,
                        };
                        if (isCstBracket) {
                            setTournamentResults({
                                kind: "cst",
                                ...finishedResults,
                                tournament: { type: CST_TYPE_ID, number: cstNumber },
                            });
                            saveFinishedCstToHallOfFame(copy, finishedResults);
                        } else if (isGccBracket) {
                            setTournamentResults({
                                kind: "gcc",
                                ...finishedResults,
                                tournament: { type: GCC_TYPE_ID, number: gccNumber },
                            });
                            saveFinishedGccToHallOfFame(copy, finishedResults);
                        } else if (isPgxBracket) {
                            setTournamentResults({
                                kind: "pgx",
                                ...finishedResults,
                                tournament: { type: PGX_GM_TYPE_ID, number: pgxEdition, city: pgxCity },
                            });
                            saveFinishedPgxGrandmastersToHallOfFame(copy, finishedResults);
                            banFinishedTournament(pgxEdition);
                        } else if (isGplBracket) {
                            setTournamentResults({
                                kind: "gpl",
                                ...finishedResults,
                                tournament: { type: GPL_TYPE_ID, number: gplEdition },
                            });
                            saveFinishedGplToHallOfFame(copy, finishedResults);
                            banFinishedTournament(gplEdition);
                        } else if (isPemBracket) {
                            setTournamentResults({
                                kind: "pem",
                                ...finishedResults,
                                tournament: { type: pemType, number: pemEdition },
                            });
                            saveFinishedPemMainToHallOfFame(copy, finishedResults);
                            banFinishedTournament(pemEdition);
                        } else {
                            setTournamentResults({
                                ...finishedResults,
                                tournament: { type: currentTournamentType, number: tournamentNumber },
                            });
                            saveFinishedTournamentToHallOfFame(copy, finishedResults);
                            banFinishedTournament(tournamentNumber);
                        }
                        awardPlacings(
                            isCstBracket || isGccBracket
                                ? { winsKey: "tier2Wins", secondsKey: "tier2Seconds", thirdsKey: "tier2Thirds" }
                                : isGplBracket
                                    ? { winsKey: "gplWins", secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }
                                    : isPgxBracket
                                    ? { winsKey: "pgxWins", secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }
                                    : isPemBracket
                                        ? { winsKey: pemConfig.winsKey, secondsKey: "tier1Seconds", thirdsKey: "tier1Thirds" }
                                        : { winsKey: "wins", secondsKey: "seconds", thirdsKey: "thirds" },
                            finishedResults
                        );
                        setShowWinnersScreen(true);
                        closeTournamentSnapshots(isGccBracket || (isCstBracket && pemSeries?.event === "cst"));
                    }

                    return copy;
                });

                setSeriesState(defaultSeriesState);
                recomputePickemTotals();
                return;
            }

            const commitSwiss = (setter, stg) => {
                const copy = {
                    ...stg,
                    teams: stg.teams.map((t) => ({ ...t })),
                    matchesByNet: { ...stg.matchesByNet },
                };

                const arr = [...(copy.matchesByNet[swissNet] || [])];
                const idx = arr.findIndex((m) => m.id === swissMatchId);
                if (idx < 0) return;

                const match = { ...arr[idx] };
                const isGplStage = stg.format === GPL_SWISS_FORMAT;
                const isPgxStage = stg.format === PGX_SWISS_FORMAT;
                const bestOf = getBestOfForSwissNet(swissNet, stg.stageKey, stg.format);

                const aId = match.slotA.id;
                const bId = match.slotB.id;

                match.slotA = copy.teams.find((t) => t.id === aId) || match.slotA;
                match.slotB = copy.teams.find((t) => t.id === bId) || match.slotB;

                const { scoreLeft, scoreRight } = getCommittedSeriesScore({
                    bestOf,
                    seriesState,
                    matchObj: match,
                    seriesLeftSets,
                    seriesRightSets,
                });

                match.played = true;
                match.scoreLeft = scoreLeft;
                match.scoreRight = scoreRight;
                match.winnerTeamId = winner.id;
                match.loserTeamId = loser.id;

                const winnerPoolBefore = copy.teams.find((t) => t.id === winner.id);
                const loserPoolBefore = copy.teams.find((t) => t.id === loser.id);
                const winnerWasAtDecider =
                    winnerPoolBefore?.wins === 2 && winnerPoolBefore?.losses === 2;
                const winnerWasQualified = !!winnerPoolBefore?.qualified;
                const loserWasEliminated = !!loserPoolBefore?.eliminated;

                resolveSwissMatchResult(copy, match, winner.id, scoreLeft, scoreRight);
                calculateBuchholz(copy);

                const winnerPoolAfter = copy.teams.find((t) => t.id === winner.id);
                const loserPoolAfter = copy.teams.find((t) => t.id === loser.id);
                const winnerNewlyQualified = !winnerWasQualified && !!winnerPoolAfter?.qualified;
                const loserNewlyEliminated = !loserWasEliminated && !!loserPoolAfter?.eliminated;

                const loserSetsWon = Math.min(scoreLeft, scoreRight);
                const applied = applyRatings({
                    ratings: teamRatingsRef.current,
                    teams: allTeams,
                    winnerId: winner.id,
                    loserId: loser.id,
                    phase: isPgxStage ? "pgxSwiss" : isGplStage ? "gplSwiss" : "swiss",
                    swissStageKey,
                    swissNet,
                    playoffsStage: null,
                    bestOf,
                    loserSetsWon,
                    playedAtMs,
                });

                match.ratingMeta = applied.meta;

                setTeamRatings(applied.nextRatings);
                teamRatingsRef.current = applied.nextRatings;
                saveTeamRatings(applied.nextRatings);

                const winnerSideKey = winner.id === leftTeam.id ? "left" : "right";
                const loserSideKey = otherSide(winnerSideKey);

                let liveStatsAfterBigStage =
                    seriesState.liveStats ?? {
                        left: { ...DEFAULT_TEAM_STAT_VALUES },
                        right: { ...DEFAULT_TEAM_STAT_VALUES },
                    };

                if (winnerWasAtDecider) {
                    liveStatsAfterBigStage = bumpStat(
                        liveStatsAfterBigStage,
                        winnerSideKey,
                        "bigStage",
                        1
                    );
                }

                if (winnerNewlyQualified) {
                    const clearGain = isPgxStage
                        ? 3
                        : isGplStage
                        ? GPL_SWISS_CLEAR_GAINS[copy.stageKey] ?? 3
                        : copy.stageKey === "stage1" ? 2 : copy.stageKey === "stage2" ? 3 : 4;
                    liveStatsAfterBigStage = bumpStat(
                        liveStatsAfterBigStage,
                        winnerSideKey,
                        "bigStage",
                        clearGain
                    );
                }

                if (loserNewlyEliminated) {
                    liveStatsAfterBigStage = bumpStat(
                        liveStatsAfterBigStage,
                        loserSideKey,
                        "bigStage",
                        -3
                    );
                }

                liveStatsAfterBigStage = resolveSeriesEndStats({
                    liveStats: liveStatsAfterBigStage,
                    winnerSide: winnerSideKey,
                    ctx: seriesState.matchCtx,
                    winnerSets: winnerSideKey === "left" ? seriesLeftSets : seriesRightSets,
                    loserSets: winnerSideKey === "left" ? seriesRightSets : seriesLeftSets,
                });

                match.placingsMeta = placingsSnapshotOf(leftTeam.id, rightTeam.id);
                match.statsMeta = {
                    before: {
                        [leftTeam.id]: seriesState.initialStats?.left ?? { ...DEFAULT_TEAM_STAT_VALUES },
                        [rightTeam.id]: seriesState.initialStats?.right ?? { ...DEFAULT_TEAM_STAT_VALUES },
                    },
                    after: {
                        [leftTeam.id]: liveStatsAfterBigStage.left,
                        [rightTeam.id]: liveStatsAfterBigStage.right,
                    },
                    overload: overloadMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
                    statActivation: seriesState.matchCtx?.active
                        ? {
                            version: STAT_ACTIVATION_VERSION,
                            byTeam: {
                                [leftTeam.id]: seriesState.matchCtx.active.left,
                                [rightTeam.id]: seriesState.matchCtx.active.right,
                            },
                        }
                        : null,
                    upset: buildStoredUpsetMeta(seriesState.matchCtx?.upset, leftTeam, rightTeam),
            fatigue: seriesState.matchCtx?.fatigue ? { [leftTeam.id]: seriesState.matchCtx.fatigue.left ?? 0, [rightTeam.id]: seriesState.matchCtx.fatigue.right ?? 0 } : null,
            prematch: prematchMetaOf(seriesState.matchCtx, leftTeam.id, rightTeam.id),
            prematchShift: prematchShiftOf(match, leftTeam, rightTeam, liveStatsAfterBigStage),
                };

                const nextTeamStatsSwiss = {
                    ...teamStatsRef.current,
                    [leftTeam.id]: { ...liveStatsAfterBigStage.left, momentum: 0 },
                    [rightTeam.id]: { ...liveStatsAfterBigStage.right, momentum: 0 },
                };
                setTeamStats(nextTeamStatsSwiss);
                teamStatsRef.current = nextTeamStatsSwiss;
                saveTeamStats(nextTeamStatsSwiss);

                arr[idx] = match;
                copy.matchesByNet[swissNet] = arr;

                tryBuildUnlockedNets(copy);

                setter(copy);

                const officialSkylines = !isGplStage && skylinesRef.current && !skylinesRef.current.finished ? skylinesRef.current : null;

                if (isSwissStageFinished(copy)) {
                    if (isPgxStage) {
                        const br = playoffs ?? buildPgxPlayoffs(getSwissQualified(copy));
                        setPlayoffs(br);
                        setActivePhase("playoffs");
                        setViewPhase("playoffs");
                    } else if (copy.stageKey === "stage1" && officialSkylines) {
                        enterSkylinesBlock(0);
                    } else if (copy.stageKey === "stage1") {
                        const s2 = buildStage2IfNeeded(copy);
                        setStage2(s2);
                        setActivePhase("stage2");
                        setViewPhase("stage2");
                    } else if (copy.stageKey === "stage2" && officialSkylines) {
                        enterSkylinesBlock(1);
                    } else if (copy.stageKey === "stage2" && isGplStage) {
                        const br = playoffs ?? buildGplPlayoffs(getSwissQualified(copy));
                        setPlayoffs(br);
                        setActivePhase("playoffs");
                        setViewPhase("playoffs");
                    } else if (copy.stageKey === "stage2") {
                        const s3 = buildStage3IfNeeded(copy);
                        setStage3(s3);
                        setActivePhase("stage3");
                        setViewPhase("stage3");
                    } else if (copy.stageKey === "stage3") {
                        const br = buildPlayoffsIfNeeded(copy);
                        setPlayoffs(br);
                        if (officialSkylines) {
                            enterSkylinesBlock(2);
                        } else {
                            setActivePhase("playoffs");
                            setViewPhase("playoffs");
                        }
                    }
                }
            };

            if (swissStageKey === "stage1" && stage1) commitSwiss(setStage1, stage1);
            if (swissStageKey === "stage2" && stage2) commitSwiss(setStage2, stage2);
            if (swissStageKey === "stage3" && stage3) commitSwiss(setStage3, stage3);

            setSeriesState(defaultSeriesState);
            recomputePickemTotals();
        }, remaining);

        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seriesState.banner, pendingActionReady]);

    useEffect(() => {
        if (!seriesState.active) return;
        if (seriesState.tiebreakerPhase !== "extended") return;
        if (seriesState.banner) return;

        const winners = buildExtendedRoundWinnerList(seriesState.extendedRounds);
        const total = winners.length;

        if (!seriesState.extRoundCommentaryShown) {
            const t = setTimeout(() => {
                setSeriesState((curr) => {
                    if (curr.tiebreakerPhase !== "extended") return curr;
                    return { ...curr, extRoundCommentaryShown: true };
                });
            }, EXT_ROUND_COMMENTARY_DELAY_MS * extRoundPace);
            return () => clearTimeout(t);
        }

        if (seriesState.extRoundRevealIndex < total) {
            const t = setTimeout(() => {
                setSeriesState((curr) => {
                    if (curr.tiebreakerPhase !== "extended") return curr;
                    const idx = curr.extRoundRevealIndex;
                    if (idx >= total) return curr;
                    const w = winners[idx];
                    const isLeft = w.winner === "left";

                    const nextLeft = curr.extRoundLeftScore + (isLeft ? 1 : 0);
                    const nextRight = curr.extRoundRightScore + (isLeft ? 0 : 1);

                    let finalLeft = nextLeft;
                    let finalRight = nextRight;
                    let finalRevealIndex = idx + 1;

                    if (finalLeft >= 4 || finalRight >= 4) {
                        for (let i = idx + 1; i < winners.length; i++) {
                            if (winners[i].winner === "left") {
                                finalLeft++;
                            } else {
                                finalRight++;
                            }
                        }

                        finalRevealIndex = winners.length;
                    }

                    return {
                        ...curr,
                        extRoundRevealIndex: finalRevealIndex,
                        extRoundLeftScore: finalLeft,
                        extRoundRightScore: finalRight,
                    };
                });
            }, EXT_ROUND_REVEAL_MS * extRoundPace);
            return () => clearTimeout(t);
        }

        const t = setTimeout(() => {
            setSeriesState((curr) => {
                if (curr.tiebreakerPhase !== "extended") return curr;

                const L = curr.extRoundLeftScore;
                const R = curr.extRoundRightScore;

                if (L !== R) {
                    const playerWonSet = L > R;
                    appendSetToCurrentMatchHistory(
                        curr.roundWins,
                        curr.roundLosses,
                        playerWonSet,
                        curr.firstHalfLeft,
                        curr.firstHalfRight,
                        curr.extendedRounds
                    );

                    const newWon = curr.playerWonSets + (playerWonSet ? 1 : 0);
                    const newLost = curr.playerLostSets + (playerWonSet ? 0 : 1);
                    const seriesOver = newWon >= curr.setsToWin || newLost >= curr.setsToWin;

                    const extSetConclusion = resolveSetConclusion({
                        setComebackTracker: curr.setComebackTracker,
                        liveStats: curr.liveStats,
                        setWinnerSide: playerWonSet ? "left" : "right",
                        enteringLeftSets: curr.playerWonSets,
                        enteringRightSets: curr.playerLostSets,
                        setsToWin: curr.setsToWin,
                        upset: curr.matchCtx?.upset ?? null,
                    });
                    const conditionAfterExtSet = conditionAfterSet(curr, conditionOf(curr), {
                        winnerSide: playerWonSet ? "left" : "right",
                        leftScore: curr.roundWins,
                        rightScore: curr.roundLosses,
                        late: true,
                        seriesOver,
                        liveStats: extSetConclusion.liveStats,
                    });

                    if (seriesOver) {
                        const winner = playerWonSet ? curr.leftTeam : curr.rightTeam;
                        toast.dismiss();
                        toast(<span>{renderTeamLabel(winner, true)} {renderTeamLabel(winner)} takes the match!</span>, {
                            icon: "🎉",
                            duration: 4000,
                            accent: winner.color,
                        });
                        setIsLocked(false);
                        return {
                            ...curr,
                            playerWonSets: newWon,
                            playerLostSets: newLost,
                            tiebreakerBigSymbol: "GG",
                            liveStats: extSetConclusion.liveStats,
                            setComebackTracker: extSetConclusion.setComebackTracker,
                            condition: conditionAfterExtSet,
                            bounceBackArmedSide: extSetConclusion.bounceBackArmedSide,
                            banner: {
                                text: "GG",
                                shadow: `
                                0 0 3px ${winner.color},
                                0 0 7px ${winner.color}66,
                                0 1px 3px rgba(0,0,0,0.4)`,
                                color: winner.color,
                                gradient: winner.gradient,
                            },
                        };
                    }

                    toast(
                        <span>
                            Set {newWon + newLost} has been won in Extended Rounds by{" "}
                            {renderTeamLabel(playerWonSet ? curr.leftTeam : curr.rightTeam)}!
                        </span>,
                        { icon: "🤯", duration: 4000, accent: (playerWonSet ? curr.leftTeam : curr.rightTeam)?.color }
                    );
                    setTimeout(() => {
                        setSeriesState((s) => {
                            if (!s.active || s.banner) return s;
                            clearRoundLog();
                            setIsLocked(false);
                            toast("First Half is beginning", { icon: "🏁", duration: 3000 });
                            return {
                                ...s,
                                playerWonSets: newWon,
                                playerLostSets: newLost,
                                finishedSets: [
                                    ...(s.finishedSets || []),
                                    {
                                        set: s.setNumber,
                                        leftScore: s.roundWins,
                                        rightScore: s.roundLosses,

                                        extendedRoundsPlayed: true,
                                        extendedRoundLeftScore: curr.extRoundLeftScore,
                                        extendedRoundRightScore: curr.extRoundRightScore,

                                        penaltiesPlayed: false,
                                    },
                                ],
                                setNumber: s.setNumber + 1,
                                firstHalfLeft: null,
                                firstHalfRight: null,
                                roundWins: 0,
                                roundLosses: 0,
                                roundNumber: 1,
                                ...setStartMinis(s.setEdge),
                                isOvertime: false,
                                overtimeBlock: 0,
                                otWins: 0,
                                otLosses: 0,
                                extendedRounds: { firstHalf: null, secondHalf: null, overtimes: [] },
                                tiebreakerPhase: "idle",
                                tiebreakerBigSymbol: null,
                                extRoundLeftScore: 0,
                                extRoundRightScore: 0,
                                extRoundRevealIndex: 0,
                                extRoundCommentaryShown: false,
                                pendingAction: null,
                            };
                        });
                    }, 4000);

                    return {
                        ...curr,
                        playerWonSets: newWon,
                        playerLostSets: newLost,
                        liveStats: extSetConclusion.liveStats,
                        setComebackTracker: extSetConclusion.setComebackTracker,
                        condition: conditionAfterExtSet,
                        bounceBackArmedSide: extSetConclusion.bounceBackArmedSide,
                    };
                }

                toast("It's tied again!? Then.............", { icon: "😱", duration: 3000 });
                setTimeout(() => {
                    toast("PENALTIES!!!", { icon: "🥅", duration: 4000 });
                }, 3000);

                return { ...curr, tiebreakerBigSymbol: "=" };
            });
        }, EXT_ROUND_FINAL_COMPARE_MS * extRoundPace);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        seriesState.active,
        seriesState.tiebreakerPhase,
        seriesState.banner,
        seriesState.extRoundRevealIndex,
        seriesState.extRoundCommentaryShown,
    ]);

    useEffect(() => {
        if (!seriesState.active) return;
        if (seriesState.tiebreakerPhase !== "extended") return;
        if (seriesState.tiebreakerBigSymbol !== "=") return;

        const t = setTimeout(() => {
            setSeriesState((curr) => {
                if (curr.tiebreakerBigSymbol !== "=") return curr;
                return {
                    ...curr,
                    lastMultiplierLeft: null,
                    lastMultiplierRight: null,
                    lastPenaltyAttacker: null,
                    tiebreakerPhase: "penalties",
                    penaltyPreScore: { left: curr.roundWins, right: curr.roundLosses },
                    roundWins: 0,
                    roundLosses: 0,
                    penaltyLeftResults: [],
                    penaltyRightResults: [],
                    penaltyLeftScore: 0,
                    penaltyRightScore: 0,
                    ...phantomTurn(curr, Math.random() < 0.5 ? "left" : "right"),
                    penaltyResolved: false,
                    tiebreakerBigSymbol: "VS",
                };
            });
            setIsLocked(false);
        }, 4200);
        return () => clearTimeout(t);
    }, [seriesState.active, seriesState.tiebreakerPhase, seriesState.tiebreakerBigSymbol]);
    
    useEffect(() => {
        if (!showWinnersScreen || !tournamentResults) return;

        if (tournamentResults.kind === "pmsGroups") {
            const number = tournamentResults.tournament?.number ?? premierEdition;
            const finalText = `The 6 qualifiers of Premier Season Groups #${number}:`;
            setShowProceed(false);
            setShowPodium(true);
            if (!hasPlayedWinnerAnimation && skipPodiumReveal) {
                setHasPlayedWinnerAnimation(true);
                return;
            }
            if (!hasPlayedWinnerAnimation) {
                setWinnersText("Qualified via the Group Finals:");
                const timers = [
                    setTimeout(() => setShowWinnerText(true), 500),
                    setTimeout(() => setWinnersText("Qualified via the Qualification Matches:"), 5000),
                    setTimeout(() => setWinnersText(finalText), 9500),
                    setTimeout(() => setShowProceed(true), 11500),
                    setTimeout(() => setHasPlayedWinnerAnimation(true), 13500),
                ];
                return () => timers.forEach(clearTimeout);
            }
            setShowWinnerText(true);
            setShowProceed(true);
            setWinnersText(finalText);
            return;
        }

        if (tournamentResults.kind === "essLq" || tournamentResults.kind === "essCh" || tournamentResults.kind === "swcSc" || tournamentResults.kind === "ewcOq" || tournamentResults.kind === "pmsShowdown" || tournamentResults.kind === "lotusCh") {
            const isChase = tournamentResults.kind === "swcSc";
            const isEwcOq = tournamentResults.kind === "ewcOq";
            const isLotusCh = tournamentResults.kind === "lotusCh";
            const isShowdown = tournamentResults.kind === "pmsShowdown" || isLotusCh;
            const number = tournamentResults.tournament?.number ?? (isShowdown ? premierEdition : isEwcOq ? ewcEdition : isChase ? swcEdition : essEdition);
            const isLadder = tournamentResults.kind === "essLq";
            const finalText = isLotusCh
                ? `The 2 qualifiers of Lotus Challenger #${number}:`
                : isShowdown
                ? `The 2 qualifiers of Premier Season Showdown #${number}:`
                : isEwcOq
                ? `The 4 qualifiers of Esports World Cup Open Qualifier #${number}:`
                : isChase
                ? `The 2 qualifiers of Stormdraft World Championship Storm Chase #${number}:`
                : isLadder
                ? `The 4 qualifiers of Elite Star Series Ladder Qualifier #${number}:`
                : `The 2 qualifiers of Elite Star Series Challenger #${number}:`;

            setShowProceed(false);
            setShowPodium(true);

            if (!hasPlayedWinnerAnimation && skipPodiumReveal) {
                setHasPlayedWinnerAnimation(true);
                return;
            }

            if (!hasPlayedWinnerAnimation) {
                setWinnersText(isEwcOq ? "Qualified via the first two Quarterfinals:" : isChase ? "Qualified via Bracket A:" : isLadder ? "Qualified via Ladders A and B:" : "Qualified via the first Semifinal:");

                const timers = [
                    setTimeout(() => setShowWinnerText(true), 500),
                    setTimeout(() => setWinnersText(isEwcOq ? "Qualified via the last two Quarterfinals:" : isChase ? "Qualified via Bracket B:" : isLadder ? "Qualified via Ladders C and D:" : "Qualified via the second Semifinal:"), 5000),
                    setTimeout(() => setWinnersText(finalText), 9500),
                    setTimeout(() => setShowProceed(true), 11500),
                    setTimeout(() => setHasPlayedWinnerAnimation(true), 13500),
                ];

                return () => timers.forEach(clearTimeout);
            }

            setShowWinnerText(true);
            setShowProceed(true);
            setWinnersText(finalText);
            return;
        }

        if (tournamentResults.kind === "pgxCm") {
            const finalText = `The 4 qualifiers of PGX Candidate Masters ${tournamentResults.tournament?.city ?? pgxCity} #${tournamentResults.tournament?.number ?? pgxEdition}:`;

            setShowProceed(false);
            setShowPodium(true);

            if (!hasPlayedWinnerAnimation && skipPodiumReveal) {
                setHasPlayedWinnerAnimation(true);
                return;
            }

            if (!hasPlayedWinnerAnimation) {
                setWinnersText("Qualified via Deciders #1 and #2:");

                const timers = [
                    setTimeout(() => setShowWinnerText(true), 500),
                    setTimeout(() => setWinnersText("Qualified via Deciders #3 and #4:"), 5000),
                    setTimeout(() => setWinnersText(finalText), 9500),
                    setTimeout(() => setShowProceed(true), 11500),
                    setTimeout(() => setHasPlayedWinnerAnimation(true), 13500),
                ];

                return () => timers.forEach(clearTimeout);
            }

            setShowWinnerText(true);
            setShowProceed(true);
            setWinnersText(finalText);
            return;
        }

        if (tournamentResults.kind === "pemQualifier") {
            const edition = tournamentResults.tournament?.number ?? pemEdition;
            const finalText = `The 4 qualifiers of ${tournamentLabelOf(pemType, edition)} #${edition}:`;

            setShowProceed(false);
            setShowPodium(true);

            if (!hasPlayedWinnerAnimation && skipPodiumReveal) {
                setHasPlayedWinnerAnimation(true);
                return;
            }

            if (!hasPlayedWinnerAnimation) {
                setWinnersText("Qualified from Group A:");

                const timers = [
                    setTimeout(() => setShowWinnerText(true), 500),
                    setTimeout(() => setWinnersText("Qualified from Group B:"), 5000),
                    setTimeout(() => setWinnersText(finalText), 9500),
                    setTimeout(() => setShowProceed(true), 11500),
                    setTimeout(() => setHasPlayedWinnerAnimation(true), 13500),
                ];

                return () => timers.forEach(clearTimeout);
            }

            setShowWinnerText(true);
            setShowProceed(true);
            setWinnersText(finalText);
            return;
        }

        const championText = tournamentResults.kind === "cst"
            ? `And the WINNER of Champions Series Tour #${tournamentResults.tournament?.number ?? cstNumber} is:`
            : tournamentResults.kind === "ecl"
                ? `And the WINNER of Elite Competition League #${tournamentResults.tournament?.number ?? eclNumber} is:`
                : tournamentResults.kind === "skylines"
                ? `And the WINNER of Official Skylines #${tournamentResults.tournament?.number ?? skylinesNumber} is:`
                : tournamentResults.kind === "pgxIm"
                ? `And the WINNER of PGX International Masters ${tournamentResults.tournament?.city ?? pgxCity} #${tournamentResults.tournament?.number ?? pgxEdition} is:`
                : tournamentResults.kind === "ess"
                ? `And the CHAMPION of Elite Star Series #${tournamentResults.tournament?.number ?? essEdition} is:`
                : tournamentResults.kind === "swc"
                ? `And the CHAMPION of Stormdraft World Championship #${tournamentResults.tournament?.number ?? swcEdition} is:`
                : tournamentResults.kind === "ewc"
                ? `And the CHAMPION of Esports World Cup #${tournamentResults.tournament?.number ?? ewcEdition} is:`
                : tournamentResults.kind === "pmsFinal" || tournamentResults.kind === "pmWorld" || (isOpsEvent(tournamentResults.kind) && opsEventOf(tournamentResults.kind)?.main)
                ? `And the CHAMPION of ${tournamentLabelOf(premierOpsOf(tournamentResults.kind).typeId, tournamentResults.tournament?.number ?? premierEdition)} #${tournamentResults.tournament?.number ?? premierEdition} is:`
                : tournamentResults.kind === "pgx"
                ? `And the CHAMPION of PGX Grandmasters ${tournamentResults.tournament?.city ?? pgxCity} #${tournamentResults.tournament?.number ?? pgxEdition} is:`
                : tournamentResults.kind === "pem"
                    ? `And the CHAMPION of ${tournamentLabelOf(pemType, tournamentResults.tournament?.number ?? pemEdition)} #${tournamentResults.tournament?.number ?? pemEdition} is:`
                    : tournamentResults.kind === "gcc"
                        ? `And the WINNER of Global Challenger Cup #${tournamentResults.tournament?.number ?? gccNumber} is:`
                        : tournamentResults.kind === "gpl"
                            ? `And the CHAMPION of Global Pro League ${formatTournamentNumber(GPL_TYPE_ID, tournamentResults.tournament?.number ?? gplEdition)} is:`
                            : tournamentResults.kind === "pbs"
                                ? `And the CHAMPION of Premier Bounty Series ${formatTournamentNumber(PBS_TYPE_ID, tournamentResults.tournament?.number ?? pbsEdition)} is:`
                                : `And the CHAMPION of ${officialNameOf(tournamentNumber)} #${tournamentNumber} is:`;

        setShowProceed(false);
        setShowPodium(true);

        if (!hasPlayedWinnerAnimation && skipPodiumReveal) {
            setHasPlayedWinnerAnimation(true);
            return;
        }

        if (!hasPlayedWinnerAnimation) {
            setWinnersText("And the Fourth Place is:");

            const timers = [
                setTimeout(() => setShowWinnerText(true), WINNERS_TIMELINE.headline),
                setTimeout(() => setWinnersText("The Third Place is:"), WINNERS_TIMELINE.thirdPlace.text),
                setTimeout(() => setWinnersText("The Runner-Up is:"), WINNERS_TIMELINE.runnerUp.text),
                setTimeout(() => setWinnersText(championText), WINNERS_TIMELINE.winner.text),
                setTimeout(() => setShowProceed(true), WINNERS_TIMELINE.proceed),
                setTimeout(() => setHasPlayedWinnerAnimation(true), WINNERS_TIMELINE.done),
            ];

            return () => timers.forEach(clearTimeout);
        }

        setShowWinnerText(true);
        setShowProceed(true);
        setWinnersText(championText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        showWinnersScreen,
        tournamentResults,
        hasPlayedWinnerAnimation
    ]);

    useEffect(() => {
        if (!showPickemSummary || pickemSummarySeen) return;

        const timers = [];
        const later = (fn, ms) => timers.push(setTimeout(fn, ms));

        setShowPickemLine2(false);
        setShowPickemResult(false);
        setShowPickemAchieved(false);
        setPickemCountSettled(false);
        setShowPickemButtons(false);
        setPickemSentenceStep(0);

        const stepsCount = buildPickemSummaryItems().length;

        for (let step = 1; step <= stepsCount; step++) {
            later(() => setPickemSentenceStep(step), 200 + (step - 1) * PICKEM_STEP_MS);
        }
        const sentenceDoneAt = 200 + (stepsCount - 1) * PICKEM_STEP_MS;

        later(() => setShowPickemLine2(true), sentenceDoneAt + 1200);
        later(() => setShowPickemAchieved(true), sentenceDoneAt + 1200 + 2400);

        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showPickemSummary]);

    useEffect(() => {
        if (!showPickemSummary || !pickemCountSettled || pickemSummarySeen) return;

        const t1 = setTimeout(() => setShowPickemResult(true), 2000);
        const t2 = setTimeout(() => {
            setShowPickemButtons(true);
            setPickemSummarySeen(true);
        }, 2000 + 5000);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showPickemSummary, pickemCountSettled]);

    const isPickemWin = finalPickemPoints + (isSixSevenPoints(finalPickemPoints) ? SIX_SEVEN_POINTS : 0) >= neededPickemPoints;

    const handleBackToHome = () => {
        if (progressOpenSummaryThen(handleBackToHome)) return;
        if (seasonOpenSummaryThen(handleBackToHome)) return;
        resetSpecialModeState();
        navigate("/");
    };

    const handleBackToSpecialStart = () => {
        if (progressOpenSummaryThen(handleBackToSpecialStart)) return;
        if (seasonOpenSummaryThen(handleBackToSpecialStart)) return;
        resetSpecialModeState();
    };

    const handleBackToGambling = () => {
        if (progressOpenSummaryThen(handleBackToGambling)) return;
        if (seasonOpenSummaryThen(handleBackToGambling)) return;
        resetSpecialModeState();
        navigate("/gambling");
    };

    const handleOpenGambling = () => {
        if (progressOpenSummaryThen(handleOpenGambling)) return;
        if (seasonOpenSummaryThen(handleOpenGambling)) return;
        navigate("/gambling");
    };
    const gamblingLink = { label: "Gambling Page", onClick: handleOpenGambling, locked: isCalculating || isLocked || isRestartModalOpen || isTerminateModalOpen };

    const buildPickemSummaryItems = () => {
        const counted = ({ key, label, total }) => ({ key, label, value: guessedCounts?.[key] ?? 0, total });
        const single = ({ key, label }) => ({ key, label: label.replace(/^the /, ""), value: 1, total: 1, single: true });
        const roundItems = (rounds) => rounds
            .filter(({ key, total }) => total > 1 || (guessedCounts?.[key] ?? 0) > 0)
            .map((round) => (round.total > 1 ? counted(round) : single(round)));
        const playoffItems = (defs, keys) => keys
            .filter((key) => (guessedCounts?.[key] ?? 0) > 0)
            .map((key) => (key === "tpd"
                ? single({ key, label: "Third Place Decider" })
                : key === "gf"
                ? single({ key, label: "Grand Final" })
                : counted({ key, ...defs[key] })));

        if (activePhase === "qualifier") {
            const roundTotals = getQualifierRoundTotals(qualifier);
            return [
                ...(roundTotals[PLAY_IN_STAGE] ? [{ key: `q_${PLAY_IN_STAGE}`, label: "Play-ins", stage: PLAY_IN_STAGE }] : []),
                ...QUALIFIER_PICKEM_ROUNDS,
            ]
                .map((round) => ({ ...round, total: roundTotals[round.stage] ?? 0 }))
                .filter((round) => round.total > 0)
                .map(counted);
        }

        if (isEssLqPhase || isEssChPhase || isEssMainPhase || isSwcScPhase || isSwcMainPhase || isEwcOqPhase || isEwcMainPhase || isPremierPhase) {
            const ladderTotals = isEssLqPhase ? getEssLadderPickemTotals(essLq) : null;
            const rounds = isPremierPhase
                ? premierOpsOf(premierType).pickemRoundsOf?.(premierEvent) ?? premierOpsOf(premierType).pickemRounds
                : isEwcOqPhase
                ? EWC_OQ_PICKEM_ROUNDS
                : isEwcMainPhase
                ? EWC_MAIN_PICKEM_ROUNDS
                : isSwcScPhase
                ? SWC_SC_PICKEM_ROUNDS
                : isSwcMainPhase
                ? SWC_MAIN_PICKEM_ROUNDS
                : isEssLqPhase
                ? ESS_LQ_PICKEM_ROUNDS.map((round) => ({ ...round, total: ladderTotals[round.band] ?? 0 })).filter((round) => round.total > 0)
                : isEssChPhase ? ESS_CH_PICKEM_ROUNDS : ESS_FINAL_PICKEM_ROUNDS;
            return roundItems(rounds);
        }

        if (isPgxCmPhase || isPgxImPhase) return roundItems(isPgxCmPhase ? PGX_CM_PICKEM_ROUNDS : PGX_IM_PICKEM_ROUNDS);
        if (activePhase === "skylines") return SKYLINES_PICKEM_ROUNDS.map(counted);
        if (isEclPhase) return roundItems(ECL_PICKEM_ROUNDS);

        if (isPemMainPhase) {
            const groupItems = isFivefoldSeries
                ? [...PEM_STAGE1_PICKEM_ROUNDS.map(counted), ...roundItems(FM_PICKEM_ROUNDS)]
                : isNightfallSeries
                ? NIGHTFALL_GROUP_PICKEM_ROUNDS.map(counted)
                : [
                    ...(isPemBigSeries ? PEM_STAGE1_PICKEM_ROUNDS.map(counted) : []),
                    ...PEM_GROUP_PICKEM_ROUNDS.map((round) => counted(isPemBigSeries ? { ...round, label: `${round.label} of Stage II` } : round)),
                ];
            return [
                ...groupItems,
                ...playoffItems({ qf: { total: isNightfallSeries ? 4 : 2, label: "Quarterfinals" }, sf: { total: 2, label: "Semifinals" } }, ["qf", "sf", "tpd", "gf"]),
            ];
        }

        if (isCstPhase) {
            return [
                ...CST_GROUPS.map((group) => counted({ key: `cst_${group}`, label: `Group ${group}`, total: cst?.[group]?.matches?.length ?? 10 })),
                ...playoffItems({ qf: { total: 4, label: "Quarterfinals" }, sf: { total: 2, label: "Semifinals" } }, ["qf", "sf", "tpd", "gf"]),
            ];
        }

        if (isPbsPhase) {
            return [
                counted({ key: "ro32", label: "Rounds of 32", total: 16 }),
                counted({ key: "ro16", label: "Rounds of 16", total: 8 }),
                counted({ key: "qf", label: "Quarterfinals", total: 4 }),
                counted({ key: "sf", label: "Semifinals", total: 2 }),
                ...playoffItems({}, ["tpd", "gf"]),
            ];
        }

        if (isGccPhase) {
            return [
                counted({ key: "gcc_league", label: "League Phase", total: GCC_LEAGUE_MATCH_COUNT }),
                ...playoffItems(
                    { po: { total: 4, label: "Knockout Play-offs" }, qf: { total: 4, label: "Quarterfinals" }, sf: { total: 2, label: "Semifinals" } },
                    ["po", "qf", "sf", "tpd", "gf"]
                ),
            ];
        }

        const bracketDefs = { qf: { total: 4, label: "Quarterfinals" }, sf: { total: 2, label: "Semifinals" } };

        if (isPgxMainPhase) {
            return [counted({ key: "stage1", label: "Swiss Stage", total: GPL_SWISS_MATCH_COUNT }), ...playoffItems(bracketDefs, ["qf", "sf", "tpd", "gf"])];
        }

        if (isGplMainPhase) {
            return [
                counted({ key: "stage1", label: "Stage I", total: GPL_SWISS_MATCH_COUNT }),
                counted({ key: "stage2", label: "Stage II", total: GPL_SWISS_MATCH_COUNT }),
                ...playoffItems(bracketDefs, ["qf", "sf", "tpd", "gf"]),
            ];
        }

        const stageMatchCount = stage1?.format === OFFICIAL_SWISS_FORMAT ? OFFICIAL_SWISS_MATCH_COUNT : 66;
        return [
            counted({ key: "stage1", label: "Stage I", total: stageMatchCount }),
            counted({ key: "stage2", label: "Stage II", total: stageMatchCount }),
            counted({ key: "stage3", label: "Stage III", total: stageMatchCount }),
            ...playoffItems({ ro16: { total: 8, label: "Rounds of 16" }, ...bracketDefs }, PICKEM_PLAYOFF_KEYS),
        ];
    };

    const resetBattleExperienceForNextEvent = () => {
        const statsWithFreshExperience = resetBattleExperience(teamStatsRef.current);
        setTeamStats(statsWithFreshExperience);
        teamStatsRef.current = statsWithFreshExperience;
        saveTeamStats(statsWithFreshExperience);
    };

    const pullPemEventTeams = (teams) => pullSeriesEventTeams(pemSeries?.pulledTeamIds, teams);

    const pullSeriesEventTeams = (pulled, teams) => {
        ensureRatingsSnapshot();
        if (!Array.isArray(pulled)) return pulled;
        const done = new Set(pulled.map(String));
        const ids = (teams || []).map((team) => team.id).filter((id) => !done.has(String(id)));
        if (ids.length) {
            const pulledStats = pullStatsTowardStart(teamStatsRef.current, ids);
            setTeamStats(pulledStats);
            teamStatsRef.current = pulledStats;
            saveTeamStats(pulledStats);
        }
        return [...pulled, ...ids];
    };

    const openNextPemEvent = (neededPoints) => {
        setSeriesState(defaultSeriesState);
        clearRoundLog();

        setNeededPickemPoints(neededPoints);
        setFinalPickemPoints(0);
        setGuessedCounts({ stage1: 0, stage2: 0, stage3: 0, ro16: 0, qf: 0, sf: 0, tpd: 0, gf: 0, correct: 0 });
        setShowPickemSummary(false);
        setShowPickemLine2(false);
        setShowPickemResult(false);
        setPickemSummarySeen(false);

        setShowWinnersScreen(false);
        setTournamentResults(null);
        setShowWinnerText(false);
        setShowPodium(false);
        setShowProceed(false);
        setHasPlayedWinnerAnimation(false);
        setWinnersText("And the Fourth Place is:");

        ensureRatingsSnapshot();
        setShowTournamentIntro(true);
        window.scrollTo({ top: 0 });
    };

    const startChampionsSeriesTour = () => {
        const number = getTypeNumber(CST_TYPE_ID) + 1;
        setTypeNumber(CST_TYPE_ID, number);

        const groups = splitCstGroups(pemSeries?.seeds?.cst || []);
        const builtCst = buildCstGroupStage(groups);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullPemEventTeams(pemSeries?.seeds?.cst);

        setCst(builtCst);
        cstRef.current = builtCst;
        setPlayoffs(null);
        setPemSeries((prev) => (prev ? { ...prev, event: "cst", cstNumber: number, cstGroups: groups, pulledTeamIds } : prev));
        setActivePhase("cstGroups");
        setViewPhase("cstGroups");

        openNextPemEvent(perkNeeded(getRandomCstNeededPickemPoints()));
    };

    const startEliteCompetitionLeague = () => {
        const number = getTypeNumber(ECL_TYPE_ID) + 1;
        setTypeNumber(ECL_TYPE_ID, number);

        const builtEcl = buildEclBracket(pemSeries?.seeds?.ecl || []);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullPemEventTeams(pemSeries?.seeds?.ecl);

        setEcl(builtEcl);
        eclRef.current = builtEcl;
        setPlayoffs(null);
        setPemSeries((prev) => (prev ? { ...prev, event: "ecl", eclNumber: number, pulledTeamIds } : prev));
        setActivePhase("ecl");
        setViewPhase("ecl");

        openNextPemEvent(perkNeeded(getRandomEclNeededPickemPoints()));
    };

    const startPemMainEvent = () => {
        resetBattleExperienceForNextEvent();
        const qualified = exhibitionFill(pemSeries?.qualified, QUALIFIER_GROUPS.length * 2, pemSeries?.seeds?.mainEvent);
        const series = { ...pemSeries, qualified };
        const pulledTeamIds = pullPemEventTeams([...(pemSeries?.seeds?.mainEvent || []), ...qualified]);
        setPemGroupView("A");
        setPlayoffs(null);

        if (isPemBigSeries || isNightfallSeries) {
            const groups = isNightfallSeries ? splitNightfallGroups(buildPemMainEventTeams(series)) : splitQualifierGroups(buildPemStage1Teams(series));
            const builtStage1 = buildPemStage1(groups);

            setPemStage1(builtStage1);
            pemStage1Ref.current = builtStage1;
            setPemMain(null);
            pemMainRef.current = null;
            setPemSeries((prev) => (prev ? { ...prev, qualified, event: "main", stage1Groups: groups, pulledTeamIds } : prev));
            setActivePhase("pemStage1");
            setViewPhase("pemStage1");
        } else {
            const groups = splitQualifierGroups(buildPemMainEventTeams(series));
            const builtPemMain = buildPemMainGroupStage(groups);

            setPemMain(builtPemMain);
            pemMainRef.current = builtPemMain;
            setPemSeries((prev) => (prev ? { ...prev, qualified, event: "main", mainGroups: groups, pulledTeamIds } : prev));
            setActivePhase("pemGroups");
            setViewPhase("pemGroups");
        }

        openNextPemEvent(perkNeeded(getRandomPemNeededPickemPoints(pemType)));
    };

    const startGplMainEvent = () => {
        const edition = getTypeNumber(GPL_TYPE_ID) + 1;
        setTypeNumber(GPL_TYPE_ID, edition);

        const seeds = gplSeries?.seeds;
        const stage1Seeds = (seeds?.stage1 || []).map(toBaseTeam);
        const stage2Seeds = (seeds?.stage2Auto || []).map(toBaseTeam);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(gplSeries?.pulledTeamIds, [...stage2Seeds, ...stage1Seeds]);

        tournamentSeedsRef.current = { stage1Seeds, stage2Seeds, stage3Seeds: [] };
        setQualifier(null);
        qualifierRef.current = null;
        const s1 = buildSwissStage("stage1", stage1Seeds, GPL_SWISS_FORMAT);
        setStage1(s1);
        setStage2(null);
        setStage3(null);
        setPlayoffs(null);
        setGplSeries((prev) => (prev ? { ...prev, event: "gpl", edition, pulledTeamIds } : prev));
        setActivePhase("stage1");
        setViewPhase("stage1");

        openNextPemEvent(perkNeeded(getRandomGplNeededPickemPoints()));
    };

    const sortByCurrentRank = (teams) => {
        const rank = new Map(buildLeaderboard(allTeams, teamRatingsRef.current).sorted.map((team, i) => [String(team.id), i]));
        return [...(teams || [])].sort((a, b) => (rank.get(String(a.id)) ?? 99) - (rank.get(String(b.id)) ?? 99)).map(toBaseTeam);
    };

    const exhibitionFill = (have, count, field = []) => {
        const list = have || [];
        if (!exhibitionPlanRef.current || list.length >= count) return list;
        const sorted = buildLeaderboard(allTeams, teamRatingsRef.current).sorted;
        const taken = new Set([...(field || []), ...list].map((team) => String(team.id)));
        const ranks = (field || []).map((team) => sorted.findIndex((item) => String(item.id) === String(team.id))).filter((index) => index >= 0);
        const from = ranks.length > 0 ? Math.max(...ranks) + 1 : 0;
        const pool = [...sorted.slice(from), ...sorted.slice(0, from)].filter((team) => !taken.has(String(team.id)));
        return [...list, ...pool.slice(0, count - list.length).map(toBaseTeam)];
    };

    const rankIndexOf = () => {
        const rank = new Map(buildLeaderboard(allTeams, teamRatingsRef.current).sorted.map((team, i) => [String(team.id), i]));
        return (team) => rank.get(String(team?.id)) ?? 99;
    };

    const startEssChallenger = () => {
        const edition = essSeries?.edition ?? getTypeNumber(ESS_TYPE_ID);
        setTypeNumber(ESS_CH_TYPE_ID, edition);

        const qualified = exhibitionFill(sortByCurrentRank(essLqRef.current?.qualified), ESS_LQ_QUALIFIER_COUNT, essSeries?.seeds?.challenger);
        const direct = (essSeries?.seeds?.challenger || []).map(toBaseTeam);
        const builtCh = buildEssChallenger(direct, qualified, { edition });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(essSeries?.pulledTeamIds, [...direct, ...qualified]);

        setEssCh(builtCh);
        essChRef.current = builtCh;
        setEssLq(null);
        essLqRef.current = null;
        setEssView("A");
        setEssSeries((prev) => (prev ? { ...prev, event: "ch", lqQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("essCh");
        setViewPhase("essCh");

        openNextPemEvent(perkNeeded(getRandomEssNeededPickemPoints("ch")));
    };

    const startEssFinals = () => {
        const qualified = exhibitionFill(sortByCurrentRank(essChRef.current?.qualified), ESS_CH_QUALIFIER_COUNT, essSeries?.seeds?.finals);
        const finalsTeams = [...(essSeries?.seeds?.finals || []).map(toBaseTeam), ...qualified];
        const builtFin = buildEssFinals(finalsTeams, { edition: essSeries?.edition ?? essEdition });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(essSeries?.pulledTeamIds, finalsTeams);

        setEssFin(builtFin);
        essFinRef.current = builtFin;
        setEssCh(null);
        essChRef.current = null;
        setEssLq(null);
        essLqRef.current = null;
        setEssView("F");
        setEssSeries((prev) => (prev ? { ...prev, event: "main", chQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("essFin");
        setViewPhase("essFin");

        openNextPemEvent(perkNeeded(getRandomEssNeededPickemPoints("main")));
    };

    const startLotusMain = () => {
        const qualified = exhibitionFill(sortByCurrentRank(premierEventRef.current?.qualified), LOTUS_GROUPS.length * LOTUS_GROUP_SIZE - LOTUS_DIRECT, premierSeries?.seeds?.main);
        const direct = (premierSeries?.seeds?.main || []).map(toBaseTeam);
        const built = buildLotusMain(direct, qualified, { edition: premierSeries?.edition ?? premierEdition });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(premierSeries?.pulledTeamIds, [...direct, ...qualified]);

        setPremierEvent(built);
        premierEventRef.current = built;
        setPremierView("G");
        setPremierSeries((prev) => (prev ? { ...prev, type: LOTUS_TYPE_ID, event: "lotusMain", chQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("lotusMain");
        setViewPhase("lotusMain");

        openNextPemEvent(perkNeeded(getRandomLotusNeededPickemPoints()));
    };

    const startSwcMain = () => {
        if (!swcScRef.current || swcMainRef.current) return;
        const qualified = exhibitionFill(sortByCurrentRank(swcScRef.current?.qualified), SWC_SC_QUALIFIER_COUNT, swcSeries?.seeds?.direct);
        const direct = sortByCurrentRank(swcSeries?.seeds?.direct);
        const builtMain = buildSwcMain(direct, qualified, { edition: swcSeries?.edition ?? swcEdition });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(swcSeries?.pulledTeamIds, [...direct, ...qualified]);

        setSwcMain(builtMain);
        swcMainRef.current = builtMain;
        setSwcSc(null);
        swcScRef.current = null;
        setSwcView("A");
        setSwcSeries((prev) => (prev ? { ...prev, event: "main", scQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("swcMain");
        setViewPhase("swcMain");

        openNextPemEvent(perkNeeded(getRandomSwcNeededPickemPoints("main")));
    };

    const startEwcMain = () => {
        if (!ewcOqRef.current || ewcMainRef.current) return;
        const qualified = exhibitionFill(sortByCurrentRank(ewcOqRef.current?.qualified), EWC_GROUPS.length, ewcSeries?.seeds?.direct);
        const direct = sortByCurrentRank(ewcSeries?.seeds?.direct);
        const edition = ewcSeries?.edition ?? ewcEdition;
        const defender = latestEwcRecordBefore(hallOfFame, edition)?.results?.winner ?? null;
        const defenderId = defender && [...direct, ...qualified].some((team) => String(team.id) === String(defender.id)) ? defender.id : null;
        const builtMain = buildEwcMain(direct, qualified, { edition, defenderId });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(ewcSeries?.pulledTeamIds, [...direct, ...qualified]);

        setEwcMain(builtMain);
        ewcMainRef.current = builtMain;
        setEwcOq(null);
        ewcOqRef.current = null;
        setEwcView("A");
        setEwcSeries((prev) => (prev ? { ...prev, event: "main", oqQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("ewcMain");
        setViewPhase("ewcMain");

        openNextPemEvent(perkNeeded(getRandomEwcNeededPickemPoints("main")));
    };

    const startPgxInternational = () => {
        const edition = pgxSeries?.edition ?? getTypeNumber(PGX_GM_TYPE_ID);
        setTypeNumber(PGX_IM_TYPE_ID, edition);

        const qualified = exhibitionFill(sortByCurrentRank(pgxCmRef.current?.qualified), PGX_CM_QUALIFIER_COUNT, pgxSeries?.seeds?.im);
        const imTeams = [...(pgxSeries?.seeds?.im || []).map(toBaseTeam), ...qualified];
        const builtIm = buildPgxInternational(imTeams, { edition, city: pgxSeries?.city });

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(pgxSeries?.pulledTeamIds, imTeams);

        setPgxIm(builtIm);
        pgxImRef.current = builtIm;
        setPgxCm(null);
        pgxCmRef.current = null;
        setPgxView("E");
        setPgxSeries((prev) => (prev ? { ...prev, event: "im", cmQualified: qualified, pulledTeamIds } : prev));
        setActivePhase("pgxIm");
        setViewPhase("pgxIm");

        openNextPemEvent(perkNeeded(getRandomPgxNeededPickemPoints("im")));
    };

    const startPgxGrandmasters = () => {
        const champion = pgxImRef.current ? getPgxInternationalResults(pgxImRef.current).winner : null;
        const gmTeams = sortByCurrentRank([...(pgxSeries?.seeds?.gm || []), ...(champion ? [champion] : exhibitionFill([], 1, pgxSeries?.seeds?.gm))]);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(pgxSeries?.pulledTeamIds, gmTeams);

        tournamentSeedsRef.current = { stage1Seeds: gmTeams, stage2Seeds: [], stage3Seeds: [] };
        setStage1(buildSwissStage("stage1", gmTeams, PGX_SWISS_FORMAT));
        setStage2(null);
        setStage3(null);
        setPlayoffs(null);
        setPgxIm(null);
        pgxImRef.current = null;
        setPgxCm(null);
        pgxCmRef.current = null;
        resetEssState();
        resetSwcState();
        setPgxSeries((prev) => (prev ? { ...prev, event: "gm", imChampion: champion ? toBaseTeam(champion) : null, pulledTeamIds } : prev));
        setActivePhase("stage1");
        setViewPhase("stage1");

        openNextPemEvent(perkNeeded(getRandomPgxNeededPickemPoints("gm")));
    };

    const startGccAfterOpenQualifier = () => {
        const qualified = exhibitionFill(sortByCurrentRank(qualifierRef.current?.qualified), OPEN_QUALIFIER_SPOTS, gplSeries?.seeds?.gcc);
        const gccTeams = [...(gplSeries?.seeds?.gcc || []).map(toBaseTeam), ...qualified];
        const builtGcc = buildGccLeague(gccTeams);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(gplSeries?.pulledTeamIds, gccTeams);

        setGcc(builtGcc);
        gccRef.current = builtGcc;
        setQualifier(null);
        qualifierRef.current = null;
        setPlayoffs(null);
        setGplSeries((prev) => (prev ? { ...prev, event: "gcc", seeds: { ...prev.seeds, gcc: gccTeams, gccQualified: qualified }, pulledTeamIds } : prev));
        setActivePhase("gccLeague");
        setViewPhase("gccLeague");

        openNextPemEvent(perkNeeded(getRandomGccNeededPickemPoints()));
    };

    const startPbsAfterOpenQualifier = () => {
        const current = qualifierRef.current;
        const qualified = exhibitionFill(sortByCurrentRank(current?.qualified), OPEN_QUALIFIER_SPOTS, current?.directSeeds);
        const seeds = buildPbsSeedsFromTeams([...(current?.directSeeds || []), ...qualified]);
        const edition = current?.edition ?? getTypeNumber(PBS_TYPE_ID);

        resetBattleExperienceForNextEvent();
        const pulledTeamIds = pullSeriesEventTeams(current?.pulledTeamIds, seeds);

        const builtPbs = {
            type: PBS_TYPE_ID,
            edition,
            seeds,
            qualifiedIds: qualified.map((team) => team.id),
            status: buildPbsStatus(seeds),
            draft: createPbsDraft("ro32", seeds),
            draws: {},
            pulledTeamIds,
        };

        clearPbsDraftProgress();
        setPbs(builtPbs);
        pbsRef.current = builtPbs;
        setPlayoffs(buildPbsBracket());
        setQualifier(null);
        qualifierRef.current = null;
        setActivePhase("playoffs");
        setViewPhase("pbsStage1");

        openNextPemEvent(perkNeeded(getRandomPbsNeededPickemPoints()));
    };

    const continueExhibitionWith = (step) => {
        const plan = exhibitionPlanRef.current;
        if (!plan) return;
        pendingExhibitionRef.current = { chain: plan.chain, steps: plan.steps.slice(plan.steps.indexOf(step)) };
        handleBackToSpecialStart();
    };

    const startExhibitionStep = (chain, step) => {
        if (chain.kind === "premier") {
            continueExhibitionWith(step);
            return;
        }
        const starters = {
            official: { official: proceedFromSkylines, skylines: () => enterSkylinesBlock(0) },
            pem: { cst: startChampionsSeriesTour, ecl: startEliteCompetitionLeague, main: startPemMainEvent },
            gpl: { gcc: startGccAfterOpenQualifier, gpl: startGplMainEvent },
            pbs: { pbs: startPbsAfterOpenQualifier },
            pgx: { im: startPgxInternational, gm: startPgxGrandmasters },
            ess: { ch: startEssChallenger, main: startEssFinals },
            swc: { main: startSwcMain },
            ewc: { main: startEwcMain },
            lotus: { lotusMain: startLotusMain },
        };
        starters[chain.kind]?.[step]?.();
    };

    const handlePemProceedToNextEvent = () => {
        if (progressOpenSummaryThen(handlePemProceedToNextEvent)) return;
        setShowPickemSummary(false);
        setShowWinnersScreen(false);

        if (opsTwinPending && opsTwinRef.current && opsTwinRef.current.event?.phase !== "done" && premierSeries?.event !== "lotusCh") {
            const parked = opsTwinRef.current;
            openNextPemEvent(parked.needed);
            swapOpsTwin({ afterFinish: true });
            return;
        }

        if (exhibitionChain) {
            const next = planNextStep(exhibitionPlanRef.current, currentExhibitionStep(exhibitionChain));
            if (next) startExhibitionStep(exhibitionChain, next);
            return;
        }

        if (ewcSeries?.event === "oq") {
            startEwcMain();
            return;
        }

        if (swcSeries?.event === "sc") {
            startSwcMain();
            return;
        }

        if (essSeries?.event === "lq") {
            startEssChallenger();
            return;
        }

        if (premierSeries?.event === "lotusCh") {
            startLotusMain();
            return;
        }

        if (essSeries?.event === "ch") {
            startEssFinals();
            return;
        }

        if (pgxSeries?.event === "cm") {
            startPgxInternational();
            return;
        }

        if (pgxSeries?.event === "im") {
            startPgxGrandmasters();
            return;
        }

        if (activePhase === "skylines") {
            proceedFromSkylines();
            return;
        }

        if (qualifierOwner === "gpl") {
            startGccAfterOpenQualifier();
            return;
        }

        if (qualifierOwner === "pbs") {
            startPbsAfterOpenQualifier();
            return;
        }

        if (gplSeries?.event === "gcc") {
            startGplMainEvent();
            return;
        }

        if (pemSeries?.event === "qualifier" || (activePhase === "qualifier" && !cst && !ecl)) {
            if (getPemSeriesConfig(pemType).secondEvent === "ecl") startEliteCompetitionLeague();
            else startChampionsSeriesTour();
            return;
        }

        if (pemSeries?.event === "cst" || pemSeries?.event === "ecl") startPemMainEvent();
    };

    const handleProceed = () => {
        if (tournamentResults?.kind === "ewc" && !tournamentResults.pickedKeys) {
            setShowEwcKeyPick(true);
            return;
        }
        openPickemSummary();
    };

    const openPickemSummary = (keepStored = false) => {
        recomputePickemTotals(undefined, undefined, undefined, undefined, { keepStored: keepStored === true });
        if (!pickemSummarySeen) {
            setPickemSentenceStep(0);
            setShowPickemAchieved(false);
            setPickemCountSettled(false);
            setShowPickemButtons(false);
        }
        setShowPickemSummary(true);
    };

    const saveFinishedTournamentToHallOfFame = (finishedPlayoffs, finishedResults) => {
        const loserOf = (match) =>
            match?.played
                ? [match.slotA, match.slotB].find((team) => team?.id === match.loserTeamId) || null
                : null;

        const firstLosers = (finishedPlayoffs.ro16 || []).map(loserOf).filter(Boolean);
        const quarterLosers = (finishedPlayoffs.qf || []).map(loserOf).filter(Boolean);
        const orderedPlaces = [
            finishedResults.winner,
            finishedResults.runnerUp,
            finishedResults.thirdPlace,
            finishedResults.fourthPlace,
            ...quarterLosers,
            ...firstLosers,
        ].filter(Boolean);
        const hallAchievedPickemPoints = [
            stage1,
            stage2,
            stage3,
        ].reduce((total, stage) => total + Object.values(stage?.matchesByNet || {})
            .flat()
            .reduce((sum, match) => sum + swissMatchPoints(match), 0), 0)
            + Object.values(finishedPlayoffs || {})
                .flat()
                .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(hallAchievedPickemPoints);

        const isThirtyTwoTeamOfficial = stage1?.format === OFFICIAL_SWISS_FORMAT;
        const record = {
            id: `official-${tournamentNumber}-${Date.now()}`,
            number: tournamentNumber,
            type: currentTournamentType,
            ...(isThirtyTwoTeamOfficial ? { format: OFFICIAL_SWISS_FORMAT } : {}),
            ...(skylinesRef.current?.finished ? { skylinesNumber: skylinesRef.current.number } : {}),
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints: hallAchievedPickemPoints,
            pickemWon: hallAchievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: orderedPlaces.map((team, index) => ({
                place: index + 1,
                team,
            })),
            qualifiers: {
                stage1: tournamentSeedsRef.current?.stage1Seeds || [],
                stage2: tournamentSeedsRef.current?.stage2Seeds || [],
                stage3: tournamentSeedsRef.current?.stage3Seeds || [],
                playoffs: ((finishedPlayoffs.ro16?.length ? finishedPlayoffs.ro16 : finishedPlayoffs.qf) || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean),
            },
            stages: { stage1, stage2, stage3 },
            playoffs: finishedPlayoffs,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save tournament to Hall of Fame:", error));
    };

    const saveFinishedCstToHallOfFame = (finishedPlayoffs, finishedResults) => {
        const groupStage = cstRef.current;
        const achievedPickemPoints =
            getCstGroupMatches(groupStage).reduce((sum, match) => sum + cstGroupMatchPoints(match), 0) +
            Object.values(finishedPlayoffs || {})
                .filter(Array.isArray)
                .flat()
                .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const loserOf = (match) =>
            match?.played
                ? [match.slotA, match.slotB].find((team) => team?.id === match.loserTeamId) || null
                : null;
        const quarterLosers = (finishedPlayoffs.qf || []).map(loserOf).filter(Boolean);
        const orderedPlaces = [
            finishedResults.winner,
            finishedResults.runnerUp,
            finishedResults.thirdPlace,
            finishedResults.fourthPlace,
            ...quarterLosers,
        ].filter(Boolean);

        const record = {
            id: `cst-${cstNumber}-${Date.now()}`,
            type: CST_TYPE_ID,
            seriesType: pemType,
            event: "cst",
            number: cstNumber,
            pemSmallEdition: pemEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: orderedPlaces.map((team, index) => ({ place: index + 1, team })),
            groups: Object.fromEntries(
                CST_GROUPS.map((group) => [group, (groupStage?.[group]?.teams || []).map(toBaseTeam)])
            ),
            groupStage,
            playoffs: finishedPlayoffs,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Champions Series Tour to Hall of Fame:", error));
    };

    const saveFinishedQualifierToHallOfFame = (finishedQualifier, qualifiers, edition) => {
        const achievedPickemPoints = getQualifierMatches(finishedQualifier)
            .reduce((sum, match) => sum + qualifierMatchPoints(match, finishedQualifier?.owner), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const owner = finishedQualifier?.owner ?? null;
        const record = {
            id: owner ? `${owner}-open-qualifier-${edition}-${Date.now()}` : `${pemConfig.hallIdPrefix}-qualifier-${edition}-${Date.now()}`,
            type: owner === "gpl" ? GCC_TYPE_ID : owner === "pbs" ? PBS_TYPE_ID : pemType,
            event: "qualifier",
            ...(owner ? { owner } : {}),
            number: edition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: { qualifiers },
            groups: Object.fromEntries(
                QUALIFIER_GROUPS.map((group) => [group, (finishedQualifier[group]?.teams || []).map(toBaseTeam)])
            ),
            qualifier: finishedQualifier,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Qualifier to Hall of Fame:", error));
    };

    const pgxRecordBase = (event, type, finished, matches, pointsOf) => {
        const achievedPickemPoints = matches.reduce((sum, match) => sum + pointsOf(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        return {
            id: `${event}-${finished.edition ?? pgxEdition}-${Date.now()}`,
            type,
            event,
            number: finished.edition ?? pgxEdition,
            city: finished.city ?? pgxCity,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
        };
    };

    const saveHallRecord = (record, name) => {
        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error(`Couldn't save the ${name} to Hall of Fame:`, error));
    };

    const essRecordBase = (event, type, finished, matches, pointsOf) => {
        const achievedPickemPoints = matches.reduce((sum, match) => sum + pointsOf(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        return {
            id: `${event}-${finished.edition ?? essEdition}-${Date.now()}`,
            type,
            event,
            number: finished.edition ?? essEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
        };
    };

    const saveFinishedEssLadderToHallOfFame = (finished) => {
        const record = {
            ...essRecordBase("essLq", ESS_LQ_TYPE_ID, finished, getEssLadderMatches(finished), essLadderMatchPoints),
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            places: getEssLadderPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            ladder: finished,
        };
        saveHallRecord(record, "Elite Star Series Ladder Qualifier");
    };

    const saveFinishedEssChallengerToHallOfFame = (finished) => {
        const record = {
            ...essRecordBase("essCh", ESS_CH_TYPE_ID, finished, getEssChallengerMatches(finished), essChallengerMatchPoints),
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            bronze: getEssChSemifinalLosers(finished).map(toBaseTeam),
            places: getEssChallengerPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            ladderQualified: (finished.ladderQualified || []).map(toBaseTeam),
            challenger: finished,
        };
        saveHallRecord(record, "Elite Star Series Challenger");
    };

    const saveFinishedEssFinalsToHallOfFame = (finished, finishedResults) => {
        const record = {
            ...essRecordBase("ess", ESS_TYPE_ID, finished, getEssFinalMatches(finished), essFinalMatchPoints),
            results: finishedResults,
            places: getEssFinalPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            chQualified: (essSeries?.chQualified || []).map(toBaseTeam),
            finals: finished,
        };
        saveHallRecord(record, "Elite Star Series");
    };

    const swcRecordBase = (event, type, finished, matches, pointsOf) => {
        const achievedPickemPoints = matches.reduce((sum, match) => sum + pointsOf(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        return {
            id: `${event}-${finished.edition ?? swcEdition}-${Date.now()}`,
            type,
            event,
            number: finished.edition ?? swcEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
        };
    };

    const saveFinishedSwcStormChaseToHallOfFame = (finished) => {
        const record = {
            ...swcRecordBase("swcSc", SWC_SC_TYPE_ID, finished, getSwcScMatches(finished), swcScMatchPoints),
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            places: getSwcScPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            chase: finished,
        };
        saveHallRecord(record, "Stormdraft World Championship Storm Chase");
    };

    const saveFinishedSwcMainToHallOfFame = (finished, finishedResults) => {
        const record = {
            ...swcRecordBase("swc", SWC_TYPE_ID, finished, getSwcMainMatches(finished), swcMainMatchPoints),
            results: finishedResults,
            places: getSwcMainPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            scQualified: (finished.chaseQualified || []).map(toBaseTeam),
            resting: (swcSeries?.seeds?.resting || []).map(toBaseTeam),
            main: finished,
        };
        saveHallRecord(record, "Stormdraft World Championship");
    };

    const ewcRecordBase = (event, type, finished, matches, pointsOf) => {
        const achievedPickemPoints = matches.reduce((sum, match) => sum + pointsOf(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        return {
            id: `${event}-${finished.edition ?? ewcEdition}-${Date.now()}`,
            type,
            event,
            number: finished.edition ?? ewcEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
        };
    };

    const saveFinishedPremierEventToHallOfFame = (type, finished, finishedResults = null) => {
        const ops = premierOpsOf(type);
        const matches = ops.matches(finished);
        const achievedPickemPoints = matches.reduce((sum, match) => sum + ops.matchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        const number = finished.edition ?? premierEdition;
        const record = {
            id: `${type}-${number}-${Date.now()}`,
            type: ops.typeId,
            event: type,
            number,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            eliminated: (finished.eliminated || []).map(toBaseTeam),
            places: ops.places(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            ...(premierSeries?.parallel && opsTwinRef.current ? { parallel: { role: premierSeries.parallel, with: parallelTypeOf(opsTwinRef.current.series.type), withNumber: opsTwinRef.current.series.edition } } : {}),
            ...(isOpsEvent(type)
                ? { ...(finishedResults ? { results: finishedResults } : {}), eventState: finished }
                : finishedResults
                ? {
                    results: finishedResults,
                    finalsEvent: finished,
                    ...(type === "pmWorld"
                        ? { spots: finished.spots || [], qualified: (finished.qualified || []).map(toBaseTeam), fill: (finished.fill || []).map(toBaseTeam) }
                        : { fromGroups: (finished.fromGroups || []).map(toBaseTeam), fromShowdown: (finished.fromShowdown || []).map(toBaseTeam) }),
                }
                : type === "pmsShowdown"
                ? {
                    showdownEvent: finished,
                    fromGroups: (finished.fromGroups || []).map(toBaseTeam),
                    direct: (finished.direct || []).map(toBaseTeam),
                    bronze: (finished.bracket?.sf || []).map(getMatchLoserTeam).filter(Boolean).map(toBaseTeam),
                }
                : { groupsEvent: finished }),
        };
        saveHallRecord(record, ops.typeId);
    };

    const saveFinishedEwcOpenQualifierToHallOfFame = (finished) => {
        const record = {
            ...ewcRecordBase("ewcOq", EWC_OQ_TYPE_ID, finished, getEwcOqMatches(finished), ewcOqMatchPoints),
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            places: getEwcOqPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            openQualifier: finished,
        };
        saveHallRecord(record, "Esports World Cup Open Qualifier");
    };

    const saveFinishedEwcMainToHallOfFame = (finished, finishedResults, extra = {}) => {
        const record = {
            ...ewcRecordBase("ewc", EWC_TYPE_ID, finished, getEwcMainMatches(finished), ewcMainMatchPoints),
            ...extra,
            results: finishedResults,
            places: getEwcMainPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            oqQualified: (finished.oqQualified || []).map(toBaseTeam),
            main: finished,
        };
        saveHallRecord(record, "Esports World Cup");
        return record;
    };

    const saveFinishedPgxCandidateToHallOfFame = (finished) => {
        const record = {
            ...pgxRecordBase("pgxCm", PGX_CM_TYPE_ID, finished, getPgxCandidateMatches(finished), pgxCandidateMatchPoints),
            qualifiers: (finished.qualified || []).map(toBaseTeam),
            places: getPgxCandidatePlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: [...(finished.directTeams || []), ...(finished.playIn?.teams || [])].map(toBaseTeam),
            candidate: finished,
        };
        saveHallRecord(record, "PGX Candidate Masters");
    };

    const saveFinishedPgxInternationalToHallOfFame = (finished, finishedResults) => {
        const record = {
            ...pgxRecordBase("pgxIm", PGX_IM_TYPE_ID, finished, getPgxInternationalMatches(finished), pgxInternationalMatchPoints),
            results: finishedResults,
            places: getPgxInternationalPlaces(finished).map((team, index) => ({ place: index + 1, team: toBaseTeam(team) })),
            teams: (finished.teams || []).map(toBaseTeam),
            international: finished,
        };
        saveHallRecord(record, "PGX International Masters");
    };

    const saveFinishedPgxGrandmastersToHallOfFame = (finishedPlayoffs, finishedResults) => {
        const swissMatches = Object.values(stage1?.matchesByNet || {}).flat();
        const playoffMatches = Object.values(finishedPlayoffs || {}).filter(Array.isArray).flat();
        const loserOf = (match) => (match?.played ? [match.slotA, match.slotB].find((team) => team?.id === match.loserTeamId) || null : null);
        const quarterLosers = (finishedPlayoffs.qf || []).map(loserOf).filter(Boolean);
        const orderedPlaces = [finishedResults.winner, finishedResults.runnerUp, finishedResults.thirdPlace, finishedResults.fourthPlace, ...quarterLosers].filter(Boolean);
        const base = pgxRecordBase("pgxGm", PGX_GM_TYPE_ID, { edition: pgxEdition, city: pgxCity }, [], () => 0);
        const achievedPickemPoints =
            swissMatches.reduce((sum, match) => sum + swissMatchPoints(match), 0) +
            playoffMatches.reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);
        const record = {
            ...base,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            format: PGX_SWISS_FORMAT,
            results: finishedResults,
            places: orderedPlaces.map((team, index) => ({ place: index + 1, team })),
            teams: (stage1?.teams || []).map(toBaseTeam),
            imChampion: pgxSeries?.imChampion ?? null,
            qualifiers: {
                stage1: (stage1?.teams || []).map(toBaseTeam),
                playoffs: (finishedPlayoffs.qf || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean),
            },
            stages: { stage1 },
            playoffs: finishedPlayoffs,
        };
        saveHallRecord(record, "PGX Grandmasters");
    };

    const saveFinishedSkylinesToHallOfFame = (finished, finishedResults) => {
        const achievedPickemPoints = getSkylinesPickem(finished).total;
        setFinalPickemPoints(achievedPickemPoints);

        const record = {
            id: `skylines-${finished.number}-${Date.now()}`,
            type: SKYLINES_TYPE_ID,
            event: "skylines",
            number: finished.number,
            officialNumber: finished.officialNumber ?? tournamentNumber,
            finishedAt: new Date().toISOString(),
            neededPickemPoints: finished.neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= finished.neededPickemPoints,
            results: finishedResults,
            places: getSkylinesPlaces(finished).map((team, index) => ({ place: index + 1, team })),
            teams: (finished.teams || []).map(toBaseTeam),
            skylines: finished,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Official Skylines to Hall of Fame:", error));
    };

    const saveFinishedEclToHallOfFame = (finishedEcl, finishedResults) => {
        const achievedPickemPoints = getEclMatches(finishedEcl).reduce((sum, match) => sum + eclMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const record = {
            id: `ecl-${eclNumber}-${Date.now()}`,
            type: ECL_TYPE_ID,
            seriesType: pemType,
            event: "ecl",
            number: eclNumber,
            pemBigEdition: pemEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: getEclPlaces(finishedEcl).map((team, index) => ({ place: index + 1, team })),
            teams: (finishedEcl?.teams || []).map(toBaseTeam),
            bracket: finishedEcl,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Elite Competition League to Hall of Fame:", error));
    };

    const saveFinishedPemMainToHallOfFame = (finishedPlayoffs, finishedResults, groupStageOverride = null) => {
        const groupStage = groupStageOverride ?? pemMainRef.current;
        const stage1 = isPemBigSeries || isNightfallSeries ? pemStage1Ref.current : null;
        const achievedPickemPoints =
            getPemStage1Matches(stage1).reduce((sum, match) => sum + pemStage1MatchPoints(match), 0) +
            getPemGroupMatches(groupStage).reduce((sum, match) => sum + pemGroupMatchPoints(match), 0) +
            Object.values(finishedPlayoffs || {})
                .filter(Array.isArray)
                .flat()
                .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const quarterLosers = (finishedPlayoffs?.qf || []).map(getMatchLoserTeam).filter(Boolean);
        const orderedPlaces = isFivefoldSeries
            ? getFivefoldPlaces(groupStage?.[FM_GROUP])
            : [
                finishedResults.winner,
                finishedResults.runnerUp,
                finishedResults.thirdPlace,
                finishedResults.fourthPlace,
                ...quarterLosers,
            ].filter(Boolean);

        const record = {
            id: `${pemConfig.hallIdPrefix}-${pemEdition}-${Date.now()}`,
            type: pemType,
            event: "main",
            number: pemEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: orderedPlaces.map((team, index) => ({ place: index + 1, team })),
            teams: buildPemMainEventTeams(pemSeries),
            qualifiedTeamIds: (pemSeries?.qualified || []).map((team) => team.id),
            groups: groupStage
                ? Object.fromEntries(pemMainGroupsOf(groupStage).map((group) => [group, (groupStage?.[group]?.teams || []).map(toBaseTeam)]))
                : {},
            groupStage,
            ...(stage1
                ? {
                    stage1Teams: isNightfallSeries ? buildPemMainEventTeams(pemSeries) : buildPemStage1Teams(pemSeries),
                    stage1Groups: Object.fromEntries(
                        pemStage1GroupsOf(stage1).map((group) => [group, (stage1?.[group]?.teams || []).map(toBaseTeam)])
                    ),
                    stage1,
                }
                : {}),
            playoffs: finishedPlayoffs,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error(`Couldn't save the ${pemConfig.label} to Hall of Fame:`, error));
    };

    const saveFinishedGccToHallOfFame = (finishedKnockout, finishedResults) => {
        const league = gccRef.current;
        const achievedPickemPoints =
            getGccLeagueMatches(league).reduce((sum, match) => sum + gccLeagueMatchPoints(match), 0) +
            Object.values(finishedKnockout || {})
                .filter(Array.isArray)
                .flat()
                .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const record = {
            id: `gcc-${gccNumber}-${Date.now()}`,
            type: GCC_TYPE_ID,
            event: "gcc",
            number: gccNumber,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: getGccPlaces(league, finishedKnockout, finishedResults).map((team, index) => ({ place: index + 1, team })),
            teams: (league?.teams || []).map(toBaseTeam),
            league,
            playoffs: finishedKnockout,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Global Challenger Cup to Hall of Fame:", error));
    };

    const saveFinishedGplToHallOfFame = (finishedPlayoffs, finishedResults) => {
        const achievedPickemPoints =
            [stage1, stage2].reduce((total, stage) => total + Object.values(stage?.matchesByNet || {})
                .flat()
                .reduce((sum, match) => sum + swissMatchPoints(match), 0), 0) +
            Object.values(finishedPlayoffs || {})
                .filter(Array.isArray)
                .flat()
                .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const quarterLosers = (finishedPlayoffs.qf || []).map(getMatchLoserTeam).filter(Boolean);
        const orderedPlaces = [
            finishedResults.winner,
            finishedResults.runnerUp,
            finishedResults.thirdPlace,
            finishedResults.fourthPlace,
            ...quarterLosers,
        ].filter(Boolean);

        const record = {
            id: `gpl-${gplEdition}-${Date.now()}`,
            type: GPL_TYPE_ID,
            event: "gpl",
            number: gplEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: orderedPlaces.map((team, index) => ({ place: index + 1, team })),
            qualifiers: {
                stage2: (gplSeries?.seeds?.stage2Auto || []).map(toBaseTeam),
                stage1: (gplSeries?.seeds?.stage1 || []).map(toBaseTeam),
                playoffs: (finishedPlayoffs.qf || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean),
            },
            stages: { stage1, stage2 },
            playoffs: finishedPlayoffs,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Global Pro League to Hall of Fame:", error));
    };

    const saveFinishedPbsToHallOfFame = (finishedBracket, finishedResults) => {
        const achievedPickemPoints = Object.values(finishedBracket || {})
            .filter(Array.isArray)
            .flat()
            .reduce((sum, match) => sum + playoffsMatchPoints(match), 0);
        setFinalPickemPoints(achievedPickemPoints);

        const currentPbs = pbsRef.current;
        const record = {
            id: `pbs-${pbsEdition}-${Date.now()}`,
            type: PBS_TYPE_ID,
            event: "pbs",
            number: pbsEdition,
            finishedAt: new Date().toISOString(),
            neededPickemPoints,
            achievedPickemPoints,
            pickemWon: achievedPickemPoints >= neededPickemPoints,
            results: finishedResults,
            places: getPbsPlaces(finishedBracket, finishedResults).map((team, index) => ({ place: index + 1, team })),
            teams: currentPbs?.seeds || [],
            qualifiedTeamIds: currentPbs?.qualifiedIds || [],
            draws: currentPbs?.draws || {},
            playoffs: finishedBracket,
        };

        saveHallTournament(attachHost(record))
            .then(() => setHallOfFame((prev) => sortHallOfFame([record, ...prev.filter((item) => item.id !== record.id)])))
            .catch((error) => console.error("Couldn't save the Premier Bounty Series to Hall of Fame:", error));
    };

    const renderPgxQualifierWinnersBlock = (qualifiers, options = {}) => renderQualifierWinnersBlock(qualifiers, {
        ...options,
        columns: [0, 1].map((half) => ({
            key: `dq${half}`,
            title: half === 0 ? "Deciders #1 and #2" : "Deciders #3 and #4",
            teams: (qualifiers || []).slice(half * 2, half * 2 + 2),
            via: [`via Decider #${half * 2 + 1}`, `via Decider #${half * 2 + 2}`],
        })),
    });

    const renderEssQualifierWinnersBlock = (results, options = {}) => {
        const isLadder = options.kind === "essLq";
        const qualifiers = results?.qualifiers ?? results ?? [];
        return renderQualifierWinnersBlock(qualifiers, {
            ...options,
            columns: options.kind === "pmsGroups"
                ? [
                    { key: "pmsgAB", title: "Groups A and B", teams: qualifiers.slice(0, 2), via: ["via the Group A Final", "via the Group B Final"] },
                    { key: "pmsgCD", title: "Groups C and D", teams: qualifiers.slice(2, 4), via: ["via the Group C Final", "via the Group D Final"], late: false },
                    { key: "pmsgQ", title: "Qualification Matches", teams: qualifiers.slice(4, 6), via: ["via Qualification Match #1", "via Qualification Match #2"] },
                ]
                : options.kind === "ewcOq"
                ? [0, 1].map((half) => ({
                    key: `ewcq${half}`,
                    title: half === 0 ? "Quarterfinals 1 and 2" : "Quarterfinals 3 and 4",
                    teams: qualifiers.slice(half * 2, half * 2 + 2),
                    via: [`via Quarterfinal ${half * 2 + 1}`, `via Quarterfinal ${half * 2 + 2}`],
                    medal: (team) => <EwcKey size={44} color={team.color} title={`Team ${team.name} receives its Esports World Cup Key`} />,
                }))
                : options.kind === "swcSc"
                ? ["A", "B"].map((bracket, i) => ({
                    key: `scb${bracket}`,
                    title: `Bracket ${bracket}`,
                    teams: qualifiers.slice(i, i + 1),
                    via: [`via the Bracket ${bracket} Final`],
                }))
                : isLadder
                ? [0, 1].map((half) => ({
                    key: `ladder${half}`,
                    title: half === 0 ? "Ladders A and B" : "Ladders C and D",
                    teams: qualifiers.slice(half * 2, half * 2 + 2),
                    via: [`via Ladder ${ESS_LADDERS[half * 2]}`, `via Ladder ${ESS_LADDERS[half * 2 + 1]}`],
                }))
                : [0, 1].map((i) => ({
                    key: `sf${i}`,
                    title: `Semifinal #${i + 1}`,
                    teams: qualifiers.slice(i, i + 1),
                    via: [`via Semifinal #${i + 1}`],
                    quotes: qualifiers.slice(i, i + 1).map((team) => pickChallengerQuote(team, options.number ?? essEdition)),
                    medal: <Tier15Medal size={54} />,
                })),
        });
    };

    const pickChallengerQuote = (team, number) => {
        const list = PODIUM_QUOTES.qualifier;
        const seed = Number(team?.id) || String(team?.name ?? "").length;
        return list[((seed * 7 + number * 3) % list.length + list.length) % list.length];
    };

    const renderQualifierWinnersBlock = (qualifiers, { animated = false, columns = null } = {}) => (
        <div className={css.qualifier_winners}>
            {(columns ?? QUALIFIER_GROUPS.map((group) => ({
                key: group,
                title: `Group ${group}`,
                teams: qualifiers?.[group] || [],
                via: ["via the Upper Final", "via the Consolidation Final"],
            }))).map((column, groupIndex) => (
                <div key={column.key} className={css.qualifier_winners_group}>
                    <motion.h3
                        initial={animated ? { opacity: 0, y: -20 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={animated ? { duration: 0.6, delay: (column.late ?? groupIndex !== 0) ? 5.3 : 0.8 } : { duration: 0 }}
                        className={css.game_title}
                        style={{ fontSize: 34, textTransform: "none" }}
                    >
                        {column.title}
                    </motion.h3>
                    <div className={css.qualifier_winners_teams}>
                        {column.teams.map((team, i) => (
                            <motion.div
                                key={team.id}
                                initial={animated ? { opacity: 0, y: 80 } : false}
                                animate={{ opacity: 1, y: 0 }}
                                transition={animated ? { duration: 1.2, delay: ((column.late ?? groupIndex !== 0) ? 5.7 : 1.2) + i * 1.2 } : { duration: 0 }}
                                className={css.qualifier_winner_card}
                            >
                                {column.medal ? (
                                    <span className={css.qualifier_winner_logo}>
                                        <div
                                            className={css.winnerLogo}
                                            style={{ backgroundColor: team.color, boxShadow: team.shadow }}
                                        />
                                        <motion.span
                                            className={css.qualifier_winner_medal}
                                            initial={animated ? { scale: 0, rotate: -160, opacity: 0 } : false}
                                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                            transition={animated ? { type: "spring", stiffness: 260, damping: 15, delay: ((column.late ?? groupIndex !== 0) ? 5.7 : 1.2) + i * 1.2 + 1 } : { duration: 0 }}
                                        >
                                            {typeof column.medal === "function" ? column.medal(team) : column.medal}
                                        </motion.span>
                                    </span>
                                ) : (
                                    <div
                                        className={css.winnerLogo}
                                        style={{ backgroundColor: team.color, boxShadow: team.shadow }}
                                    />
                                )}
                                <span
                                    className={css.qualifier_winner_name}
                                    style={{
                                        textShadow: `
                                            0 0 6px ${team.color},
                                            0 0 14px ${team.color}66,
                                            0 1px 3px rgba(0,0,0,0.4)
                                        `,
                                    }}
                                >
                                    Team <b>{team.name}</b>
                                </span>
                                <span className={css.qualifier_winner_via}>
                                    {column.via[i]}
                                </span>
                                {column.quotes?.[i] ? (
                                    <span className={css.qualifier_winner_quote}>&quot;{column.quotes[i]}&quot;</span>
                                ) : null}
                            </motion.div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );

    useHallPendingScroll({ hallPendingScroll, selectedHallTournament, lenisRef, setHallPendingScroll });

    const skylinesBlockRounds = isSkylinesPhase ? SKYLINES_BLOCKS[skylines.block] : [];
    const currentSkylinesMatchId = isSkylinesPhase && !skylines.finished
        ? findCurrentSkylinesMatch(skylines, skylinesBlockRounds)?.id ?? null
        : null;
    const nextSkylinesMatchId = (() => {
        if (!currentSkylinesMatchId) return null;
        const order = skylinesBlockRounds.flatMap((roundIndex) => roundIndex === SKYLINES_ROOF
            ? ["sf", "thirdPlace", "gf"].flatMap((stage) => skylines.rooftop?.[stage] ?? [])
            : [...(skylines.rounds[roundIndex]?.floors ?? [])].reverse().flatMap((floorRound) => [...floorRound.o, ...floorRound.w, ...floorRound.l]));
        const at = order.findIndex((m) => m.id === currentSkylinesMatchId);
        return order.slice(at + 1).find((m) => !m.played)?.id ?? null;
    })();
    const currentSkylinesRound = currentSkylinesMatchId
        ? locateSkylinesMatch(skylines, currentSkylinesMatchId)?.roundIndex ?? null
        : null;

    useEffect(() => {
        if (currentSkylinesRound === null || isSeriesActive || viewPhase !== "skylines") return;
        if (skylinesAutoAdvanceRef.current === currentSkylinesRound) return;
        if (skylinesRoundView === currentSkylinesRound) {
            skylinesAutoAdvanceRef.current = currentSkylinesRound;
            return;
        }

        const t = setTimeout(() => {
            skylinesAutoAdvanceRef.current = currentSkylinesRound;
            setSkylinesRoundView(currentSkylinesRound);
        }, 1600);
        return () => clearTimeout(t);
    }, [currentSkylinesRound, isSeriesActive, viewPhase, skylinesRoundView]);

    const swissToRender = (() => {
        if (viewPhase === "stage1" || viewPhase === "results_stage1") return stage1;
        if (viewPhase === "stage2" || viewPhase === "results_stage2") return stage2;
        if (viewPhase === "stage3" || viewPhase === "results_stage3") return stage3;
        return null;
    })();

    const isPlayedModal = !!currentModalMatch?.played;

    const modalStatsKey = buildModalStatsKey({
        modalContext,
        currentModalMatch,
        hallRecordId: selectedHallMatch?.record?.id,
        tournamentNumber: modalContext?.type === "qualifier"
            ? qualifierStatsKey
            : modalContext?.type === "pemGroup" || modalContext?.type === "pemStage1" || isPemMainPlayoffsKind(modalContext?.kind)
                ? `${pemConfig.statsKeyPrefix}Main${pemEdition}`
                : modalContext?.type === "cstGroup" || modalContext?.kind === "cst"
                    ? `cst${cstNumber}`
                    : modalContext?.type === "ecl"
                        ? `ecl${eclNumber}`
                        : modalContext?.type === "skyline"
                        ? `skyline${skylinesNumber}`
                        : modalContext?.type === "essLq" || modalContext?.type === "essCh" || modalContext?.type === "essFin"
                        ? `${modalContext.type}${essEdition}`
                        : isSwcType(modalContext?.type)
                        ? `${modalContext.type}${swcEdition}`
                        : isEwcType(modalContext?.type)
                        ? `${modalContext.type}${ewcEdition}`
                        : isPremierType(modalContext?.type)
                        ? `${modalContext.type}${premierEdition}`
                        : modalContext?.type === "pgxCm"
                        ? `pgxCm${pgxEdition}`
                        : modalContext?.type === "pgxIm"
                        ? `pgxIm${pgxEdition}`
                        : modalContext?.kind === "pgx" || modalContext?.format === PGX_SWISS_FORMAT
                        ? `pgx${pgxEdition}`
                        : modalContext?.type === "gccLeague" || modalContext?.kind === "gcc"
                            ? `gcc${gccNumber}`
                            : modalContext?.kind === "pbs"
                                ? `pbs${pbsEdition}`
                            : modalContext?.kind === "gpl" || modalContext?.format === GPL_SWISS_FORMAT
                                ? `gpl${gplEdition}`
                                : tournamentNumber,
        isPlayed: isPlayedModal,
    });

    const modalPemType = modalContext?.isArchivedHallOfFame
        ? (modalContext.pemType ?? selectedHallMatch?.record?.type ?? PEM_SMALL_TYPE_ID)
        : pemType;
    const isPemBigModal = !!getPemSeriesConfig(modalPemType).stage1;

    const modalPbs = modalContext?.kind === "pbs"
        ? {
            status: modalContext.isArchivedHallOfFame ? null : pbs?.status ?? null,
            meta: currentModalMatch?.pbsMeta ?? null,
        }
        : null;

    const modalGccPots = modalContext?.type === "gccLeague"
        ? (modalContext.isArchivedHallOfFame ? selectedHallMatch?.record?.league?.pots : gcc?.pots) ?? null
        : null;
    const modalPotById = modalGccPots
        ? Object.fromEntries(modalGccPots.flatMap((pot, i) => pot.map((team) => [team.id, i + 1])))
        : null;

    const isEliminationModal =
        modalContext?.type === "playoffs" ||
        modalContext?.type === "qualifier" ||
        modalContext?.type === "pemGroup" ||
        modalContext?.type === "ecl" ||
        modalContext?.type === "skyline" ||
        modalContext?.type === "pgxCm" ||
        modalContext?.type === "pgxIm" ||
        modalContext?.type === "essLq" ||
        modalContext?.type === "essCh" ||
        modalContext?.type === "essFin" ||
        isSwcType(modalContext?.type) ||
        isEwcType(modalContext?.type) ||
        isPremierType(modalContext?.type) ||
        modalContext?.type === "pemStage1";

    const modalOpsNumber = useMemo(() => {
        if (!modalContext || !isPremierType(modalContext.type)) return undefined;
        const ev = modalContext.isArchivedHallOfFame
            ? selectedHallMatch?.record?.eventState ?? selectedHallMatch?.record?.finalsEvent ?? selectedHallMatch?.record?.groupsEvent ?? selectedHallMatch?.record?.showdownEvent
            : premierEvent;
        return premierMatchNumberOf(modalContext.type, ev, modalContext.matchId);
    }, [modalContext, selectedHallMatch, premierEvent]);

    const showModalMatchNumber = modalContext?.type === "qualifier"
        ? !isSingleQualifierStage(modalContext.stage)
        : modalContext?.type === "pemGroup"
            ? !isSinglePemGroupStage(modalContext.stage, modalContext.group)
            : modalContext?.type === "ecl"
                ? !isSingleEclStage(modalContext.stage)
                : modalContext?.type === "skyline"
                ? modalContext.stage === "o" || modalContext.stage === "sf"
                : modalContext?.type === "essLq"
                ? false
                : isSwcType(modalContext?.type)
                ? !isSingleSwcStage(modalContext.type, modalContext.stage)
                : isEwcType(modalContext?.type)
                ? !isSingleEwcStage(modalContext.type, modalContext.stage)
                : isPremierType(modalContext?.type)
                ? modalOpsNumber != null
                : modalContext?.type === "essCh"
                ? ["uo", "qf", "sf"].includes(modalContext.stage)
                : modalContext?.type === "essFin"
                ? !isSingleEssFinalStage(modalContext.stage)
                : modalContext?.type === "pgxCm"
                ? ["pr1", "pr2", "uo", "dq"].includes(modalContext.stage)
                : modalContext?.type === "pgxIm"
                ? modalContext.stage === "er" || !isSingleEclStage(modalContext.stage)
                : modalContext?.type === "pemStage1"
                    ? !isSinglePemStage1Stage(modalContext.stage)
                    : modalContext?.stage !== "gf" && modalContext?.stage !== "thirdPlace";

    const modalStatsPanels = (modalStatsKey && statsPanelMemory[modalStatsKey]) || DEFAULT_STATS_PANELS_STATE;

    const toggleModalStatsPanel = (side) => {
        if (!modalStatsKey) return;

        setStatsPanelMemory((prev) => toggleStatsPanelEntry(prev, modalStatsKey, side));
    };

    const {
        setsToWin,
        overtimeBlock,
        roundWins,
        roundLosses,
        playerWonSets,
        playerLostSets,
        banner,
    } = seriesState;

    const overtimeTarget = BASE_ROUNDS_TO_WIN + overtimeBlock * 3;
    const overtimeToWin = overtimeBlock === 0 ? 16 : BASE_ROUNDS_TO_WIN + overtimeBlock * 3;

    const threshold = overtimeTarget - 1;

    const isSetPointWins = roundWins === threshold && roundLosses < threshold;
    const isSetPointLosses = roundLosses === threshold && roundWins < threshold;

    const isSeriesPointWins =
        isSetPointWins && playerWonSets === setsToWin - 1;
    const isSeriesPointLosses =
        isSetPointLosses && playerLostSets === setsToWin - 1;

    let loserOpacity = null;
    if (banner) {
        if (playerWonSets > playerLostSets) {
            loserOpacity = "loss";
        } else if (playerLostSets > playerWonSets) {
            loserOpacity = "win";
        }
    }

    let wonPickemPoints = null;

    if (isPlayedModal && currentModalMatch?.played) {
        if (modalContext?.type === "swiss") {
            wonPickemPoints = swissMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "playoffs") {
            wonPickemPoints = playoffsMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "qualifier") {
            wonPickemPoints = qualifierMatchPoints(currentModalMatch, modalContext.owner);
        } else if (modalContext?.type === "pemGroup") {
            wonPickemPoints = pemGroupMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "ecl") {
            wonPickemPoints = eclMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "skyline") {
            wonPickemPoints = skylinesMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "essLq") {
            wonPickemPoints = essLadderMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "essCh") {
            wonPickemPoints = essChallengerMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "essFin") {
            wonPickemPoints = essFinalMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "swcSc") {
            wonPickemPoints = swcScMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "swcMain") {
            wonPickemPoints = swcMainMatchPoints(currentModalMatch);
        } else if (isPremierType(modalContext?.type)) {
            wonPickemPoints = premierOpsOf(modalContext.type).matchPoints(currentModalMatch);
        } else if (modalContext?.type === "ewcOq") {
            wonPickemPoints = ewcOqMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "ewcMain") {
            wonPickemPoints = ewcMainMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "pgxCm") {
            wonPickemPoints = pgxCandidateMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "pgxIm") {
            wonPickemPoints = pgxInternationalMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "pemStage1") {
            wonPickemPoints = pemStage1MatchPoints(currentModalMatch);
        } else if (modalContext?.type === "cstGroup") {
            wonPickemPoints = cstGroupMatchPoints(currentModalMatch);
        } else if (modalContext?.type === "gccLeague") {
            wonPickemPoints = gccLeagueMatchPoints(currentModalMatch);
        }
    }

    let pickemLabelText = "";
    const pickemBreakdown = wonPickemPoints !== null ? pickPerkBreakdown(currentModalMatch) : null;
    const basePickemPoints = pickemBreakdown ? pickemBreakdown.base : wonPickemPoints;
    const pickemBonuses = pickBonusesOf(pickemBreakdown);
    const pickemStreak = pickemBreakdown?.streak ?? null;

    if (basePickemPoints !== null) {
        pickemLabelText = basePickemPoints === 1 ? "+1 Pick'em point" : `+${basePickemPoints} Pick'em points`;
    }

    const didUserWin =
        !!currentModalMatch?.played &&
        !!currentModalMatch?.pickTeamId &&
        !!currentModalMatch?.winnerTeamId &&
        currentModalMatch.pickTeamId === currentModalMatch.winnerTeamId;

    const pbsDraftShowNode = isPbsDraftLive && pbsDraftClock ? (
        <PbsDraftShow
            clock={pbsDraftClock}
            plan={pbsDraft.plan}
            timeline={pbsDraftTimeline}
            teamsById={pbsTeamsById}
            ratings={teamRatings}
            speed={pbsDraft?.speed ?? 1}
            onSpeedChange={setPbsDraftSpeed}
            paused={!!pbsDraft?.paused}
            onTogglePause={togglePbsDraftPause}
            onSkip={skipPbsDraftShow}
        />
    ) : null;

    const pbsDraftView = pbsDraft && pbsDraftClock
        ? { clock: pbsDraftClock, plan: pbsDraftPlan, timeline: pbsDraftTimeline, show: pbsDraftShowNode }
        : null;

    const {
        renderEndRow,
        renderPbsPage,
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
        renderGccPage,
        renderGccLeague,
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
        renderSwcStormChase,
        renderSwcMainSection,
        renderEwcPage,
        renderEwcOqSection,
        renderEwcMainSection,
        renderPremierGroupsPage,
        renderPremierGroupsSection,
        renderPremierShowdownPage,
        renderOpsEventPage,
        renderOpsEventSection,
        renderPremierShowdownSection,
        renderPremierFinalsPage,
        renderPremierFinalsSection,
    } = createTournamentRenderers({
        exhibitionHasNext,
        pemLabel,
        qualifierLabel: qualifierOwner ? qualifierLabel : null,
        navRef: attachNav,
        viewPhase,
        indicator,
        activePhase,
        setViewPhase,
        tournamentLabel,
        isReadOnlyView,
        getSwissNetHighlights,
        isMatchRectLocked,
        openBuiltMatch,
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
        setShowPickemSummary,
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
        teamsById: pbsTeamsById,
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
        scrollPageTo: (top) => {
            if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
            else window.scrollTo({ top, behavior: "smooth" });
        },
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
        parallelOps: isParallelOps ? { twin: opsTwin, role: premierSeries.parallel, labelOf: opsLabelOf, activeLabel: opsLabelOf(premierSeries), view: opsTwinView, setView: setOpsTwinView, pending: opsTwinPending } : null,
    });


    const getMatchStakeText = ({
        modalContext,
        winnerIsLeft,
        winnerIsRight,
    }) => {
        const playoffsStage = modalContext?.stage;
        const stage = modalContext?.stageKey;
        const type = modalContext?.type;
        const net = modalContext?.net;
        const index = modalContext?.isArchivedHallOfFame
            ? (selectedHallMatch?.index ?? -1)
            : (playoffs?.[modalContext.stage] || []).findIndex((m) => m.id === modalContext.matchId);
        const num = index >= 0 ? index + 1 : 1;

        let leftText = null;
        let rightText = null;

        if (type === "swiss") {
            const isGplSwiss = modalContext?.format === GPL_SWISS_FORMAT;
            const isProgression =
                net === "2:0" ||
                net === "2:1" ||
                net === "2:2";

            const isElimination =
                net === "0:2" ||
                net === "1:2" ||
                net === "2:2";

            if (isProgression) {
                let progressionText = "";

                if (stage === "stage1") {
                    progressionText = modalContext?.format === PGX_SWISS_FORMAT ? "qualifies to Playoffs: Quarterfinals" : "qualifies to Stage II";
                }

                if (stage === "stage2") {
                    progressionText = isGplSwiss ? "qualifies to Playoffs: Quarterfinals" : "qualifies to Stage III";
                }

                if (stage === "stage3") {
                    progressionText = modalContext?.format === OFFICIAL_SWISS_FORMAT ? "qualifies to Playoffs: Quarterfinals" : "qualifies to Playoffs: Round of 16";
                }

                if (winnerIsLeft) leftText = progressionText;
                if (winnerIsRight) rightText = progressionText;
            }

            if (isElimination) {
                const eliminationText =
                    stage === "stage3" || (isGplSwiss && stage === "stage2") || modalContext?.format === PGX_SWISS_FORMAT
                        ? "doesn't make it to Playoffs"
                        : "flies out of this tournament";

                if (winnerIsLeft) {
                    rightText = eliminationText;
                }

                if (winnerIsRight) {
                    leftText = eliminationText;
                }
            }
        }

        if (type === "qualifier" || type === "pemGroup" || type === "ecl" || type === "pemStage1") {
            const stage1TypeId = modalContext?.isArchivedHallOfFame ? selectedHallMatch?.record?.type : pemType;
            const texts = type === "pemGroup"
                ? getPemGroupStakeTexts(playoffsStage, modalContext?.group)
                : type === "ecl"
                    ? getEclStakeTexts(playoffsStage)
                    : type === "pemStage1"
                        ? (stage1TypeId === NIGHTFALL_MASTERS_TYPE_ID ? getNightfallStage1StakeTexts(playoffsStage) : getPemStage1StakeTexts(playoffsStage))
                        : getQualifierStakeTexts(playoffsStage, qualifierEventName, {
                            skipLowerRound1: isByeOpeningBracket(modalContext?.isArchivedHallOfFame
                                ? selectedHallMatch?.record?.qualifier?.[modalContext.group]
                                : qualifier?.[modalContext?.group]),
                        });

            if (winnerIsLeft) {
                leftText = texts.winner;
                rightText = texts.loser;
            } else if (winnerIsRight) {
                rightText = texts.winner;
                leftText = texts.loser;
            }
        }

        if (isPremierType(type)) {
            const texts = premierOpsOf(type).stakeTexts(playoffsStage, currentModalMatch);
            if (winnerIsLeft) {
                leftText = texts.winner;
                rightText = texts.loser;
            } else if (winnerIsRight) {
                rightText = texts.winner;
                leftText = texts.loser;
            }
        }

        if (type === "essLq" || type === "essCh" || type === "essFin" || isSwcType(type) || isEwcType(type)) {
            const archivedNumber = modalContext.isArchivedHallOfFame ? selectedHallMatch?.record?.number : isEwcType(type) ? ewcEdition : isSwcType(type) ? swcEdition : essEdition;
            const texts = type === "ewcOq"
                ? getEwcOqStakeTexts(playoffsStage, <>Esports World Cup #{archivedNumber}</>)
                : type === "ewcMain"
                ? getEwcMainStakeTexts(playoffsStage)
                : type === "swcSc"
                ? getSwcScStakeTexts(playoffsStage, <>Stormdraft World Championship #{archivedNumber}</>)
                : type === "swcMain"
                ? getSwcMainStakeTexts(playoffsStage)
                : type === "essLq"
                ? getEssLadderStakeTexts(playoffsStage, <>Elite Star Series Challenger #{archivedNumber}</>)
                : type === "essCh"
                    ? getEssChallengerStakeTexts(playoffsStage, <>Elite Star Series #{archivedNumber}</>)
                    : getEssFinalStakeTexts(playoffsStage);
            if (winnerIsLeft) {
                leftText = texts.winner;
                rightText = texts.loser;
            } else if (winnerIsRight) {
                rightText = texts.winner;
                leftText = texts.loser;
            }
            return { leftText, rightText };
        }

        if (type === "pgxCm" || type === "pgxIm") {
            const texts = type === "pgxCm"
                ? getPgxCandidateStakeTexts(playoffsStage, <>PGX International Masters {modalContext.isArchivedHallOfFame ? selectedHallMatch?.record?.city : pgxCity}</>)
                : getPgxInternationalStakeTexts(playoffsStage, <>PGX Grandmasters {modalContext.isArchivedHallOfFame ? selectedHallMatch?.record?.city : pgxCity}</>);
            if (winnerIsLeft) {
                leftText = texts.winner;
                rightText = texts.loser;
            } else if (winnerIsRight) {
                rightText = texts.winner;
                leftText = texts.loser;
            }
            return { leftText, rightText };
        }

        if (type === "skyline") {
            const texts = getSkylinesStakeTexts(playoffsStage, modalContext.floor);
            if (winnerIsLeft) {
                leftText = texts.winner;
                rightText = texts.loser;
            } else if (winnerIsRight) {
                rightText = texts.winner;
                leftText = texts.loser;
            }
            return { leftText, rightText };
        }

        if (type === "playoffs" && modalContext?.kind === "pbs") {
            const texts = getPbsStakeTexts(playoffsStage, !!currentModalMatch?.pbsMeta?.favouriteWon);

            if (texts) {
                if (winnerIsLeft) {
                    leftText = texts.winner;
                    rightText = texts.loser;
                } else if (winnerIsRight) {
                    rightText = texts.winner;
                    leftText = texts.loser;
                }

                return { leftText, rightText };
            }
        }

        if (type === "playoffs") {
            switch (playoffsStage) {
                case "po":
                    if (winnerIsLeft) {
                        leftText = <>goes to <b>Quarterfinals</b></>;
                        rightText = "path ends here, for now!";
                    } else {
                        rightText = <>goes to <b>Quarterfinals</b></>;
                        leftText = "path ends here, for now!";
                    }
                    break;

                case "ro16":
                    if (winnerIsLeft) {
                        leftText = <>goes to <b>Quarterfinals</b></>;
                        rightText = "path ends here, for now!";
                    } else {
                        rightText = <>goes to <b>Quarterfinals</b></>;
                        leftText = "path ends here, for now!";
                    }
                    break;

                case "qf":
                    if (winnerIsLeft) {
                        leftText = <>goes to <b>Semifinals</b></>;
                        rightText = "path ends here, for now!";
                    } else {
                        rightText = <>goes to <b>Semifinals</b></>;
                        leftText = "path ends here, for now!";
                    }
                    break;

                case "sf": {
                    if (num === 1) {
                        if (winnerIsLeft) {
                            leftText = <>is the first <b>Grand Finalist</b>!</>;
                            rightText = "has still a chance of earning Third Place";
                        } else {
                            rightText = <>is the first <b>Grand Finalist</b>!</>;
                            leftText = "has still a chance of earning Third Place";
                        }
                    }
                    if (num === 2) {
                        if (winnerIsLeft) {
                            leftText = <>is the second <b>Grand Finalist</b>!</>;
                            rightText = "has still a chance of earning Third Place";
                        } else {
                            rightText = <>is the second <b>Grand Finalist</b>!</>;
                            leftText = "has still a chance of earning Third Place";
                        }
                    }

                    break;
                }

                case "thirdPlace":
                    if (winnerIsLeft) {
                        leftText = <>earns <b>Third Place Medal</b>!</>;
                        rightText = "still had a good run!";
                    } else {
                        rightText = <>earns <b>Third Place Medal</b>!</>;
                        leftText = "still had a good run!";
                    }
                    break;

                case "gf":
                    if (winnerIsLeft) {
                        leftText = <><b>WINS</b> the tournament!</>;
                        rightText = "second place is still wonderful!";
                    } else {
                        rightText = <><b>WINS</b> the tournament!</>;
                        leftText = "second place is still wonderful!";
                    }
                    break;
            }
        }

        if (type === "playoffs" && modalContext?.kind === "pbs" && (playoffsStage === "sf" || playoffsStage === "gf")) {
            const bountyLine = getPbsBountyLine(playoffsStage, !!currentModalMatch?.pbsMeta?.favouriteWon);
            if (winnerIsLeft && leftText) leftText = <>{leftText}<br />{bountyLine}</>;
            if (winnerIsRight && rightText) rightText = <>{rightText}<br />{bountyLine}</>;
        }

        return {
            leftText,
            rightText,
        };
    };

    useLayoutEffect(() => {
        const id = requestAnimationFrame(() => {
            window.dispatchEvent(new Event("resize"));
        });

        return () => cancelAnimationFrame(id);
    }, [tournamentResults]);

    const modalTitle = useMemo(() => matchTitleOf(modalContext), [modalContext]);

    const modalMatchNumber = useMemo(() => {
        if (!modalContext) return 1;
        if (modalOpsNumber !== undefined) return modalOpsNumber ?? 1;

        if (modalContext.type === "swiss") {
            return currentModalMatch?.matchNoInNet ?? 1;
        }

        const matches = modalContext.isArchivedHallOfFame
            ? []
            : modalContext.type === "qualifier"
                ? (qualifier?.[modalContext.group]?.[modalContext.stage] ?? []).filter((m) => !m.bye)
                : modalContext.type === "pemGroup"
                    ? (pemMain?.[modalContext.group]?.[modalContext.stage] ?? [])
                    : modalContext.type === "ecl"
                        ? (ecl?.[modalContext.stage] ?? [])
                        : modalContext.type === "skyline"
                        ? [locateSkylinesMatch(skylines, modalContext.matchId)?.match].filter(Boolean)
                        : modalContext.type === "pemStage1"
                            ? (pemStage1?.[modalContext.group]?.[modalContext.stage] ?? [])
                            : modalContext.type === "cstGroup"
                                ? (cst?.[modalContext.group]?.matches ?? [])
                                : modalContext.type === "gccLeague"
                                    ? (gcc?.matchdays?.[modalContext.matchday - 1] ?? [])
                                    : (playoffs?.[modalContext.stage] ?? []);
        if (modalContext.type === "skyline" || modalContext.type === "pgxCm" || modalContext.type === "pgxIm" || modalContext.type === "essLq" || modalContext.type === "essCh" || modalContext.type === "essFin" || isSwcType(modalContext.type) || isEwcType(modalContext.type)) return Number(String(modalContext.matchId).split("-").pop()) || 1;

        const index = modalContext.isArchivedHallOfFame
            ? selectedHallMatch?.index ?? -1
            : matches.findIndex((m) => m.id === modalContext.matchId);

        return index >= 0 ? index + 1 : 1;
    }, [modalContext, modalOpsNumber, currentModalMatch, playoffs, qualifier, cst, ecl, pemStage1, pemMain, gcc, skylines, selectedHallMatch]);

    const breakdownPointLabel = useMemo(() => {
        if (!modalContext) return "MATCH POINT!!!";
        if (modalContext.type === "playoffs") return playoffsPointLabelOf(modalContext.stage, modalContext.kind);
        if (modalContext.type === "cstGroup" || modalContext.type === "gccLeague") return "MATCH POINT!!!";
        if (modalContext.type === "qualifier") {
            if (!QUALIFIER_QUALIFYING_STAGES.includes(modalContext.stage)) return "MATCH POINT!!!";
            return qualifierOwner ? "QUALIFICATION POINT!!!" : "MAIN EVENT POINT!!!";
        }
        if (modalContext.type === "pemGroup") {
            return PEM_GROUP_QUALIFYING_STAGES.includes(modalContext.stage) ? "PLAYOFFS POINT!!!" : "MATCH POINT!!!";
        }
        if (modalContext.type === "ecl") {
            if (modalContext.stage === "gf") return "CHAMPIONSHIP POINT!!!";
            return modalContext.stage === "uf" || modalContext.stage === "cf" ? "GRAND FINAL POINT!!!" : "MATCH POINT!!!";
        }
        if (modalContext.type === "pmsShowdown") return knockoutPointLabelOf(modalContext.stage, { sf: "SEASON FINAL POINT!!!" });
        if (modalContext.type === "lotusCh") return knockoutPointLabelOf(modalContext.stage, { sf: "QUALIFICATION POINT!!!" });
        const opsPoint = opsPointLabelOf(modalContext.type, modalContext.stage);
        if (opsPoint) return opsPoint;
        if (modalContext.type === "nlMain" || modalContext.type === "lotusMain") return knockoutPointLabelOf(modalContext.stage);
        if (modalContext.type === "sdClash") {
            if (modalContext.stage === "gf") return "CHAMPIONSHIP POINT!!!";
            if (modalContext.stage === "uf" || modalContext.stage === "cf" || modalContext.stage === "sf") return "GRAND FINAL POINT!!!";
            return "MATCH POINT!!!";
        }
        if (modalContext.type === "pmsFinal" || modalContext.type === "pmWorld") return knockoutPointLabelOf(modalContext.stage, { uf: "SEMIFINAL POINT!!!" });
        if (modalContext.type === "pmsGroups") {
            if (modalContext.stage === "gf" || modalContext.stage === "qm") return "SEASON FINAL POINT!!!";
            return modalContext.stage === "uf" || modalContext.stage === "cf" ? "GROUP FINAL POINT!!!" : "MATCH POINT!!!";
        }
        if (modalContext.type === "ewcOq") {
            if (modalContext.stage === "uf" || modalContext.stage === "lr2") return "KNOCKOUT STAGE POINT!!!";
            return knockoutPointLabelOf(modalContext.stage, { qf: "QUALIFICATION POINT!!!" });
        }
        if (modalContext.type === "ewcMain") {
            if (modalContext.stage === "us" || modalContext.stage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(modalContext.stage);
        }
        if (modalContext.type === "swcSc") return knockoutPointLabelOf(modalContext.stage, { sf: "FINAL POINT!!!", f: "QUALIFICATION POINT!!!" });
        if (modalContext.type === "swcMain") {
            if (modalContext.stage === "uf" || modalContext.stage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(modalContext.stage);
        }
        if (modalContext.type === "essLq") return modalContext.stage === "top" ? "QUALIFICATION POINT!!!" : "NEXT RUNG POINT!!!";
        if (modalContext.type === "essCh") {
            if (modalContext.stage === "uf" || modalContext.stage === "lr2") return "PLAYOFFS POINT!!!";
            return knockoutPointLabelOf(modalContext.stage, { sf: "QUALIFICATION POINT!!!" });
        }
        if (modalContext.type === "essFin") {
            if (modalContext.stage === "uf" || modalContext.stage === "cf") return "GRAND FINAL POINT!!!";
            if (modalContext.stage === "gf") return "CHAMPIONSHIP POINT!!!";
            return "MATCH POINT!!!";
        }
        if (modalContext.type === "pgxCm") {
            if (modalContext.stage === "pr2") return "GROUP STAGE POINT!!!";
            if (modalContext.stage === "uf" || modalContext.stage === "lr2") return "DECIDERS POINT!!!";
            if (modalContext.stage === "dq") return "QUALIFICATION POINT!!!";
            return "MATCH POINT!!!";
        }
        if (modalContext.type === "pgxIm") {
            if (modalContext.stage === "er") return "MAIN BRACKET POINT!!!";
            if (modalContext.stage === "uf" || modalContext.stage === "cf") return "GRAND FINAL POINT!!!";
            if (modalContext.stage === "gf") return "GRANDMASTERS POINT!!!";
            return "MATCH POINT!!!";
        }
        if (modalContext.type === "skyline") {
            if (modalContext.stage === "w" && modalContext.floor > 1) return "ELEVATOR POINT!!!";
            return knockoutPointLabelOf(modalContext.stage);
        }
        if (modalContext.type === "pemStage1") {
            return PEM_STAGE1_QUALIFYING_STAGES.includes(modalContext.stage) ? "STAGE II POINT!!!" : "MATCH POINT!!!";
        }

        const pointNet = ["2:0", "2:1", "2:2"];
        if (!pointNet.includes(modalContext.net)) return "MATCH POINT!!!";

        if (modalContext.stageKey === "stage1") return modalContext.format === PGX_SWISS_FORMAT ? "PLAYOFFS POINT!!!" : "STAGE II POINT!!!";
        if (modalContext.stageKey === "stage2") return modalContext.format === GPL_SWISS_FORMAT ? "PLAYOFFS POINT!!!" : "STAGE III POINT!!!";
        if (modalContext.stageKey === "stage3") return "PLAYOFFS POINT!!!";

        return "MATCH POINT!!!";
    }, [modalContext, qualifierOwner]);

    const modalStageSmallLabel = useMemo(() => matchSmallLabelOf(modalContext, isPemBigModal, modalPemType), [modalContext, isPemBigModal, modalPemType]);

    const displayedMiniSquares =
        seriesState.roundNumber === 1 ||
            seriesState.roundNumber === 13 ||
            (seriesState.isOvertime && seriesState.roundNumber === 1)
            ? 10
            : 5;
    const lastLoggedRound = roundLogRef.current[roundLogRef.current.length - 1];
    const finalRoundMinis = seriesState.banner && lastLoggedRound?.squares
        ? {
            squares: lastLoggedRound.squares,
            left: (seriesState.pickIsRight ? lastLoggedRound.miniRight : lastLoggedRound.miniLeft) ?? 0,
            right: (seriesState.pickIsRight ? lastLoggedRound.miniLeft : lastLoggedRound.miniRight) ?? 0,
        }
        : null;
    const isSeriesMirrored = !!seriesState.pickIsRight;
    const shownSeriesState = isSeriesMirrored ? mirrorSeriesState(seriesState) : seriesState;
    const shownRoundLog = isSeriesMirrored ? mirrorRoundLog(roundLogRef.current) : roundLogRef.current;
    const isTwinShown = isParallelOps && opsTwinView != null;
    const titleEvent = isCstPhase
        ? [CST_TYPE_ID, cstNumber]
        : isEclPhase
            ? [ECL_TYPE_ID, eclNumber]
            : isGccPhase || (isQualifierPhase && qualifierOwner === "gpl")
                ? [GCC_TYPE_ID, gccNumber]
                : isTwinShown
                    ? [parallelTypeOf(opsTwin.series.type), opsTwin.series.edition]
                    : isPremierPhase
                        ? [premierEventType, premierEdition]
                        : isPgxCmPhase || isPgxImPhase
                            ? [isPgxCmPhase ? PGX_CM_TYPE_ID : PGX_IM_TYPE_ID, pgxEdition]
                            : isEssLqPhase || isEssChPhase
                                ? [isEssLqPhase ? ESS_LQ_TYPE_ID : ESS_CH_TYPE_ID, essEdition]
                                : isSwcScPhase
                                    ? [SWC_SC_TYPE_ID, swcEdition]
                                    : isEwcOqPhase
                                        ? [EWC_OQ_TYPE_ID, ewcEdition]
                                        : isSkylinesView
                                            ? [SKYLINES_TYPE_ID, skylinesNumber]
                                            : hostedEvent
                                                ? [hostedEvent.typeId, hostedEvent.number]
                                                : ["Official", tournamentNumber];
    useSkinMarks();
    usePageTitle({
        series: seriesState.active ? shownSeriesState : null,
        modal: isMatchModalOpen && modalLeftTeam && modalRightTeam ? [modalLeftTeam, modalRightTeam] : null,
        trophies: !!trophyRoom,
        map: isWorldMapOpen && (isWorldMapOnTop || !teamProfile),
        profile: teamProfile ? allTeams.find((team) => String(team.id) === String(teamProfile.teamId)) : null,
        leaderboard: isLeaderboardOpen,
        hall: isHallOfFameOpen ? { record: selectedHallTournament } : null,
        intro: showIntro,
        winners: showWinnersScreen,
        summary: showPickemSummary,
        event: titleEvent,
        qualifier: isQualifierPhase,
    });
    const isPemHudSeries = !!pemSeries && (
        (seriesState.phase === "qualifier" && !qualifierOwner) ||
        (isPemMainPhase && ["pemGroup", "pemStage1", "playoffs"].includes(seriesState.phase))
    );
    const breakdownHudFor = (context, record) => {
        if (!context) return "official";
        if (context.type === "skyline") return "skylines";
        const archivedEvent = context.isArchivedHallOfFame ? record?.event ?? null : null;
        if (context.type === "swcSc" || context.type === "swcMain") return "swc";
        if (context.type === "ewcOq" || context.type === "ewcMain") return "ewc";
        if (isPremierType(context.type)) return premierOpsOf(context.type).hud ?? "pbs";
        const isPgxMatch =
            context.type === "pgxCm" ||
            context.type === "pgxIm" ||
            (context.type === "swiss" && (context.format === PGX_SWISS_FORMAT || archivedEvent === "pgxGm")) ||
            (context.type === "playoffs" && (context.kind === "pgx" || archivedEvent === "pgxGm"));
        if (isPgxMatch) return "pgx";
        const isCstMatch =
            context.type === "cstGroup" ||
            (context.type === "playoffs" && (context.kind === "cst" || archivedEvent === "cst"));
        if (isCstMatch) return "cst";
        if (context.type === "ecl" || context.type === "essLq" || context.type === "essCh" || context.type === "essFin") return "ess";
        const isGccMatch =
            context.type === "gccLeague" ||
            (context.type === "qualifier" && context.owner === "gpl") ||
            (context.type === "playoffs" && (context.kind === "gcc" || archivedEvent === "gcc"));
        if (isGccMatch) return "gcc";
        const isGplMatch =
            (context.type === "swiss" && (context.format === GPL_SWISS_FORMAT || archivedEvent === "gpl" || (!context.isArchivedHallOfFame && isGplMainPhase && context.format !== PGX_SWISS_FORMAT))) ||
            (context.type === "playoffs" && (context.kind === "gpl" || archivedEvent === "gpl"));
        if (isGplMatch) return "gpl";
        const isPbsMatch =
            (context.type === "qualifier" && context.owner === "pbs") ||
            (context.type === "playoffs" && (context.kind === "pbs" || archivedEvent === "pbs"));
        if (isPbsMatch) return "pbs";
        const isPemMatch =
            (context.type === "qualifier" && !context.owner) ||
            context.type === "pemGroup" ||
            context.type === "pemStage1" ||
            (context.type === "playoffs" && (isPemMainPlayoffsKind(context.kind) || archivedEvent === "main"));
        if (isPemMatch) return pemHudOf(context.isArchivedHallOfFame ? record?.type : pemType);
        const officialNumber = context.isArchivedHallOfFame ? (record && !record.event ? record.number : null) : isOfficialPhase ? tournamentNumber : null;
        if (officialNumber == null || (context.type !== "swiss" && context.type !== "playoffs")) return "official";
        const edition = officialHostOf(officialNumber);
        return edition.creator ? "official" : edition.host.hud;
    };
    const pageContext = isPemMainPhase
        ? { type: "pemGroup" }
        : isGplMainPhase
            ? { type: "playoffs", kind: "gpl" }
            : isCstPhase
            ? { type: "cstGroup" }
            : isGccPhase
                ? { type: "gccLeague" }
                : isPbsPhase
                    ? { type: "playoffs", kind: "pbs" }
                    : isPgxCmPhase || isPgxImPhase || isPgxMainPhase
                        ? { type: "playoffs", kind: "pgx" }
                        : isEssLqPhase || isEssChPhase || isEssMainPhase || isEclPhase
                        ? { type: "essFin" }
                        : isSwcScPhase || isSwcMainPhase
                        ? { type: "swcMain" }
                        : isEwcOqPhase || isEwcMainPhase
                        ? { type: "ewcMain" }
                        : isPremierPhase
                            ? { type: isParallelOps && opsTwinView != null ? opsTwin.series.event : premierType }
                            : isQualifierPhase
                                ? { type: "qualifier", owner: qualifierOwner }
                                : isOfficialPhase && viewPhase !== "skylines"
                                    ? { type: "playoffs" }
                                    : null;
    const breakdownOfficialFor = (context, record) => {
        if (!context || (context.type !== "swiss" && context.type !== "playoffs")) return null;
        const officialNumber = context.isArchivedHallOfFame ? (record && !record.event ? record.number : null) : isOfficialPhase ? tournamentNumber : null;
        if (officialNumber == null) return null;
        const edition = officialHostOf(officialNumber);
        return edition.creator || breakdownHudFor(context, record) !== edition.host.hud ? null : edition.host.id;
    };

    const isBountyMatch = (context, record) =>
        (context?.type === "qualifier" && context.owner === "pbs") ||
        (context?.type === "playoffs" && (context.kind === "pbs" || (context.isArchivedHallOfFame && record?.event === "pbs")));
    const skinFor = (context, record) => skinOf(isBountyMatch(context, record) ? "bounty" : breakdownHudFor(context, record), breakdownOfficialFor(context, record));
    const pageSkin = pageContext ? skinFor(pageContext) : undefined;
    const introSkin = pageSkin ? undefined : isSkylinesPhase ? "skylines" : isFivefoldSeries && (isPemMainPhase || isQualifierPhase) ? "fivefoldMasters" : "fivefold";
    const skinOfRecord = (record) =>
        skinFor(record?.event === "qualifier"
            ? { type: "qualifier", owner: record.owner, isArchivedHallOfFame: true }
            : { type: isPremierType(record?.event) || ["pgxCm", "pgxIm", "essLq", "essCh", "ecl"].includes(record?.event) ? record.event : record?.event === "ess" ? "essFin" : record?.event === "swc" || record?.event === "swcSc" ? "swcMain" : record?.event === "ewc" || record?.event === "ewcOq" ? "ewcMain" : "playoffs", isArchivedHallOfFame: true }, record);

    const isGplHudSeries = isGplMainPhase && ["stage1", "stage2", "playoffs"].includes(seriesState.phase);
    const isPbsHudSeries = (isPbsPhase && seriesState.phase === "playoffs") || (seriesState.phase === "qualifier" && qualifierOwner === "pbs");
    const isPgxHudSeries = seriesState.phase === "pgxCm" || seriesState.phase === "pgxIm" || (isPgxMainPhase && ["stage1", "playoffs"].includes(seriesState.phase));
    const isCstHudSeries = isCstPhase && (seriesState.phase === "cstGroup" || seriesState.phase === "playoffs");
    const isEclHudSeries = (isEclPhase && seriesState.phase === "ecl") || ["essLq", "essCh", "essFin"].includes(seriesState.phase);
    const isGccHudSeries = (isGccPhase && (seriesState.phase === "gccLeague" || seriesState.phase === "playoffs")) || (seriesState.phase === "qualifier" && qualifierOwner === "gpl");
    const isSwcHudSeries = seriesState.phase === "swcSc" || seriesState.phase === "swcMain";
    const isEwcHudSeries = seriesState.phase === "ewcOq" || seriesState.phase === "ewcMain";
    const isPremierHudSeries = isPremierType(seriesState.phase);
    const officialSeriesEdition = isOfficialPhase && ["stage1", "stage2", "stage3", "playoffs"].includes(seriesState.phase) ? officialHostOf(tournamentNumber) : null;
    const officialHudHost = officialSeriesEdition && !officialSeriesEdition.creator ? officialSeriesEdition.host : null;
    pgxDeckHudRef.current = officialHudHost?.id === "pgx";
    const seriesHud = officialHudHost ? officialHudHost.hud : isPremierHudSeries ? premierOpsOf(seriesState.phase).hud ?? "pbs" : isEwcHudSeries ? "ewc" : isSwcHudSeries ? "swc" : isEclHudSeries ? "ess" : isGccHudSeries ? "gcc" : isCstHudSeries ? "cst" : isPgxHudSeries ? "pgx" : isPemHudSeries ? pemHudOf(pemType) : isGplHudSeries ? "gpl" : isPbsHudSeries ? "pbs" : "official";
    const pgxHudName = seriesState.phase === "pgxCm" ? "PGX Candidate Masters" : seriesState.phase === "pgxIm" ? "PGX International Masters" : "PGX Grandmasters";
    quickSimApiRef.current = {
        stageSig: [
            activePhase,
            isSkylinesPhase ? `sky${skylines?.block ?? ""}` : "",
            ...[ewcOq, ewcMain, swcSc, swcMain, essLq, essCh, essFin, pgxCm, pgxIm, premierEvent].map((container) => container?.phase ?? ""),
            essCh?.playoffs ? "essChPo" : "",
            isParallelOps && parallelBreakPassed(premierEvent) ? "parallelBreak" : "",
            swcMain?.playoffs ? "swcPo" : "",
            ewcMain?.playoffs ? "ewcPo" : "",
        ].join("|"),
        paused: isHallOfFameOpen || isLeaderboardOpen || isRestartModalOpen || isTerminateModalOpen,
        get progressSummaryOpen() {
            return !!getProgress().ui?.summary;
        },
        closeProgressSummary: progressCloseSummary,
        series: seriesState,
        introPlaying: isSeriesIntroPlaying,
        buttonLocked: isButtonLocked,
        simulationRunning: !!simulation,
        penaltyShot: handlePenaltyShot,
        gamble: () => seriesGambleRef.current(),
        startSimulation: () => {
            progressMarkSimulated();
            setSimulation({ instant: true, mode: "series", speed: 1, slowDown: false, setNumber: seriesState.setNumber });
        },
        matchModalOpen: isMatchModalOpen && !modalContext?.readOnly && !modalContext?.locked,
        hasChosen,
        chooseLeft: handleChooseLeft,
        chooseRight: handleChooseRight,
        startMatch: () => {
            progressMarkSimulated();
            simulationRequestRef.current = true;
            handleStartMatch();
        },
        hostReveal: !!hostReveal,
        finishHostReveal,
        tournamentIntro: showTournamentIntro,
        closeTournamentIntro: handleCloseTournamentIntro,
        winnersScreen: showWinnersScreen && !showPickemSummary,
        pickemSummary: showPickemSummary,
        hasNextEvent: exhibitionHasNext ?? (activePhase === "qualifier" || isCstPhase || isEclPhase || isGccPhase || isSkylinesPhase || isPgxCmPhase || isPgxImPhase || isEssLqPhase || isEssChPhase || isSwcScPhase || isEwcOqPhase || isLotusChPhase || opsTwinPending),
        proceedFromWinners: handleProceed,
        proceedToNextEvent: handlePemProceedToNextEvent,
        bracketVisible: isBracketPageVisible,
        pbsDraftId: pbsDraft ? pbsDraft.id : null,
        pbsDraftLive: isPbsDraftLive,
        skipPbsDraft: () => {
            skipPbsDraftShow();
            setPbsDraftSpeed(4);
        },
        alignView: () => {
            if (pbs) {
                const draftView = pbsDraft ? getPbsDraftRoundView(pbsDraft.round) : null;
                if (draftView && viewPhase !== draftView) {
                    setViewPhase(draftView);
                    return true;
                }
                return false;
            }
            if (isSkylinesPhase && viewPhase !== "skylines") {
                setViewPhase("skylines");
                return true;
            }
            if (!isSkylinesPhase && activePhase && viewPhase !== activePhase) {
                setViewPhase(activePhase);
                return true;
            }
            return false;
        },
        currentMatchSelector: `.${css.match_current}`,
        onStart: () => {
            quickSimActiveRef.current = true;
            setCommentaryMuted(true);
        },
        onStop: () => {
            quickSimActiveRef.current = false;
            setSimulation(null);
            setCommentaryMuted(!commentaryToasts);
        },
    };

    const quickSimNode = quickSimEnabled !== false || quickSim.running ? (
        <QuickSimControl
            running={!!quickSim.running}
            runningLabel={quickSim.runningLabel}
            canStart={quickSimEnabled !== false && isBracketPageVisible && !tournamentResults && !!activePhase}
            onStart={quickSim.start}
            onStop={() => quickSim.stop("The quick simulation is stopped.")}
        />
    ) : null;

    const pressCeremonyPortal = createPortal(
        <AnimatePresence>
            {pressCeremony ? (
                <EwcPressCeremony
                    key={pressCeremony.matchId}
                    loser={pressCeremony.loser}
                    winner={pressCeremony.winner}
                    title={`Esports World Cup #${ewcEdition}`}
                    stageLabel={ewcStageLabel("ewcMain", pressCeremony.stage)}
                    onDone={finishPressCeremony}
                />
            ) : null}
        </AnimatePresence>,
        document.body,
    );

    const renderSeriesScreen = () => (
            <>
            {pressCeremonyPortal}
            {quickSimNode}
            <SeriesScreen
                header={{
                    isLeaderboardButtonShown,
                    isLeaderboardOpen,
                    isButtonLocked,
                    isScoreBoardButtonLocked,
                    isScoreBoardResetButtonLocked,
                    handleAddPlacingsClick,
                    handleRemovePlacingsClick,
                    hasAnyPlacings,
                    handleSecretButtonContextMenu,
                    secret: {
                        unlocked: secretUnlocked,
                        allowTie: !!seriesState.allowTie,
                        panelOpen: isSecretPanelOpen,
                        togglePanel: toggleSecretPanel,
                        closePanel: () => setIsSecretPanelOpen(false),
                        activeCheat,
                        draft: cheatDraft,
                        updateDraft: updateCheatDraft,
                        toggleTeamCheat,
                        toggleScript: toggleCheatScript,
                        stopCheat: () => startCheat(null),
                        info: secretInfo,
                        peekedRoll,
                        peekRoll: handlePeekRoll,
                    },
                    isRestartModalOpen,
                    confirmRestart,
                    isTerminateModalOpen,
                    confirmTerminate: seriesState.phase === "phantom" ? leavePhantomSeries : confirmTerminate,
                    setIsRestartModalOpen,
                    setIsTerminateModalOpen,
                    setIsLeaderboardOpen,
                    setIsScoreBoardResetModalOpen,
                    navigate,
                    pageLink: seriesState.phase === "phantom" ? undefined : gamblingLink,
                }}
                series={{
                    seriesState: shownSeriesState,
                    activePhase: seriesState.phase === "phantom" ? "phantom" : activePhase,
                    setsToWin,
                    loserOpacity: isSeriesMirrored && loserOpacity ? (loserOpacity === "loss" ? "win" : "loss") : loserOpacity,
                    extendedRoundDetails: isSeriesMirrored && extendedRoundDetails ? buildExtendedRoundDetails(shownSeriesState.extendedRounds, shownRoundLog) : extendedRoundDetails,
                    roundLog: shownRoundLog,
                    isSeriesPointWins: isSeriesMirrored ? isSeriesPointLosses : isSeriesPointWins,
                    isSetPointWins: isSeriesMirrored ? isSetPointLosses : isSetPointWins,
                    overtimeTarget,
                    displayedMiniSquares: finalRoundMinis?.squares ?? displayedMiniSquares,
                    finalRoundMinis,
                    isSeriesPointLosses: isSeriesMirrored ? isSeriesPointWins : isSeriesPointLosses,
                    isSetPointLosses: isSeriesMirrored ? isSetPointWins : isSetPointLosses,
                    overtimeToWin,
                }}
                labels={{
                    tournamentLabel,
                    pemLabel,
                    qualifierLabel: qualifierOwner ? qualifierLabel : null,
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
        isFivefoldSeries,
        isNightfallSeries,
                    pemType,
                    gccLabel,
                    isGccPhase,
                    isGplMainPhase,
                    isPbsPhase,
                    pbsLabel,
                    getOvertimeLabel,
                    getPenaltyMessage,
                    getMultiplierClass,
                    renderTeamLabel,
                    seriesHud,
                    seriesSkin: seriesState.phase === "phantom" ? undefined : skinOf(isBountyMatch(seriesState.phase === "qualifier" ? { type: "qualifier", owner: qualifierOwner } : seriesState.phase === "playoffs" ? { type: "playoffs", kind: playoffs?.kind } : null) ? "bounty" : seriesHud, officialHudHost?.id),
                    officialHost: officialHudHost,
                    host: seriesState.phase === "phantom" ? null : currentHost,
                    hostTitle: seriesState.phase === "phantom" ? null : hostTitle,
                    tensionTier,
                    hudEventName: officialHudHost ? officialNameOf(tournamentNumber) : isPremierHudSeries ? tournamentLabelOf(premierEventType, premierEdition) : seriesHud === "ess" ? (seriesState.phase === "essLq" ? "Elite Star Series Ladder Qualifier" : seriesState.phase === "essCh" ? "Elite Star Series Challenger" : seriesState.phase === "essFin" ? "Elite Star Series" : "Elite Competition League") : seriesHud === "gcc" ? "Global Challenger Cup" : seriesHud === "cst" ? "Champions Series Tour" : seriesHud === "pgx" ? `${pgxHudName} ${pgxCity}`.trim() : seriesHud === "gpl" ? "Global Pro League" : seriesHud === "pbs" ? "Premier Bounty Series" : seriesHud === "swc" ? (seriesState.phase === "swcSc" ? "Stormdraft World Championship Storm Chase" : "Stormdraft World Championship") : seriesHud === "ewc" ? (seriesState.phase === "ewcOq" ? "Esports World Cup Open Qualifier" : "Esports World Cup") : tournamentLabelOf(pemType, pemEdition),
                    hudEventNumber: officialHudHost ? (
                        <TournamentNumber theme={getTournamentTheme(tournamentNumber)}>#{tournamentNumber}</TournamentNumber>
                    ) : (
                        <TournamentNumber theme={getTournamentTheme(isPremierHudSeries ? premierEdition : seriesHud === "ess" ? (seriesState.phase.startsWith("ess") ? essEdition : eclNumber) : seriesHud === "gcc" ? gccNumber : seriesHud === "cst" ? cstNumber : seriesHud === "pgx" ? pgxEdition : seriesHud === "gpl" ? gplEdition : seriesHud === "pbs" ? pbsEdition : seriesHud === "swc" ? swcEdition : seriesHud === "ewc" ? ewcEdition : pemEdition)}>
                            {isPremierHudSeries ? `#${premierEdition}` : seriesHud === "pbs" ? formatTournamentNumber(PBS_TYPE_ID, pbsEdition) : seriesHud === "gpl" ? formatTournamentNumber(GPL_TYPE_ID, gplEdition) : `#${seriesHud === "ess" ? (seriesState.phase.startsWith("ess") ? essEdition : eclNumber) : seriesHud === "gcc" ? gccNumber : seriesHud === "cst" ? cstNumber : seriesHud === "pgx" ? pgxEdition : seriesHud === "gpl" ? gplEdition : seriesHud === "swc" ? swcEdition : seriesHud === "ewc" ? ewcEdition : pemEdition}`}
                        </TournamentNumber>
                    ),
                }}
                actions={{ handlePenaltyShot, handleSeriesGamble, recall: canRecallSeries ? recallSeries : null, setIntroPlaying: setIsSeriesIntroPlaying, quick: quickSimActiveRef.current, simulation: { enabled: simulateEnabled, inSeries: simulateInSeries, running: !!simulation, start: startSimulation, stop: () => stopSimulation() } }}
            />
            </>
    );

    if (isSeriesActive && seriesState.phase === "phantom") return renderSeriesScreen();

    if (showPickemSummary) {
        return (
            <>
            {quickSimNode}
            <PickemSummary
                pickem={{
                    finalPickemPoints,
                    guessedCounts,
                    pickemSummarySeen,
                    showPickemLine2,
                    showPickemAchieved,
                    pickemCountSettled,
                    showPickemResult,
                    showPickemButtons,
                    pickemSentenceStep,
                    buildPickemSummaryItems,
                    neededPickemPoints,
                    isPickemWin,
                    setPickemCountSettled,
                }}
                phase={{ activePhase, isCstPhase, isEclPhase, isGccPhase, isSkylinesPhase, isPgxEventPhase: isPgxCmPhase || isPgxImPhase || isEssLqPhase || isEssChPhase || isSwcScPhase || isEwcOqPhase || isLotusChPhase || opsTwinPending, exhibitionHasNext }}
                actions={{
                    handlePemProceedToNextEvent,
                    resetSpecialModeState,
                    handleBackToHome,
                    handleBackToSpecialStart,
                    handleBackToGambling,
                    setShowPickemSummary,
                    setShowWinnersScreen,
                    navigate,
                }}
            />
            </>
        );
    }

    if (showWinnersScreen && (tournamentResults?.kind === "essLq" || tournamentResults?.kind === "essCh" || tournamentResults?.kind === "swcSc" || tournamentResults?.kind === "ewcOq" || (isPremierType(tournamentResults?.kind) && !premierOpsOf(tournamentResults.kind).main))) {
        const isLadder = tournamentResults.kind === "essLq" || tournamentResults.kind === "ewcOq" || tournamentResults.kind === "pmsGroups";
        const isChase = tournamentResults.kind === "swcSc";
        const isEwcOq = tournamentResults.kind === "ewcOq";
        return (
            <>
            {quickSimNode}
            <QualifierWinnersScreen
                winners={{ showWinnerText, hasPlayedWinnerAnimation, winnersText, tournamentResults, showProceed }}
                labels={{
                    pemLabel: isPremierType(tournamentResults.kind) ? premierLabel : isEwcOq ? ewcOqLabel : isChase ? swcScLabel : isLadder ? essLqLabel : essChLabel,
                    count: isPremierType(tournamentResults.kind) ? premierOpsOf(tournamentResults.kind).qualifiedCount : isLadder ? 4 : 2,
                    badge: isLadder || isChase ? undefined : null,
                    renderQualifierWinnersBlock: (qualifiers, options) => renderEssQualifierWinnersBlock(qualifiers, { ...options, kind: tournamentResults.kind, number: tournamentResults.tournament?.number }),
                }}
                actions={{ handleProceed }}
            />
            </>
        );
    }

    if (showWinnersScreen && tournamentResults?.kind === "pgxCm") {
        return (
            <>
            {quickSimNode}
            <QualifierWinnersScreen
                winners={{ showWinnerText, hasPlayedWinnerAnimation, winnersText, tournamentResults, showProceed }}
                labels={{ pemLabel: pgxCmLabel, renderQualifierWinnersBlock: renderPgxQualifierWinnersBlock }}
                actions={{ handleProceed }}
            />
            </>
        );
    }

    if (showEwcKeyPick && tournamentResults?.kind === "ewc") {
        const champion = tournamentResults.winner;
        return (
            <>
            {quickSimNode}
            <EwcKeyPickScreen
                champion={champion}
                candidates={getEwcDefeatedBy(ewcMainRef.current ?? ewcMain, champion?.id)}
                title={`Esports World Cup #${tournamentResults.tournament?.number ?? ewcEdition}`}
                motto={tournamentResults.motto}
                onConfirm={confirmEwcKeyPick}
            />
            </>
        );
    }

    if (showWinnersScreen && tournamentResults?.kind === "pemQualifier") {
        return (
            <>
            {quickSimNode}
            <QualifierWinnersScreen
                winners={{ showWinnerText, hasPlayedWinnerAnimation, winnersText, tournamentResults, showProceed }}
                labels={{ pemLabel: qualifierLabel, renderQualifierWinnersBlock }}
                actions={{ handleProceed }}
            />
            </>
        );
    }

    if (showWinnersScreen && tournamentResults) {
        return (
            <>
            {quickSimNode}
            <WinnersScreen
                winners={{
                    tournamentNumber,
                    tournamentResults,
                    showWinnerText,
                    hasPlayedWinnerAnimation,
                    winnersText,
                    showPodium,
                    showProceed,
                }}
                labels={{ cstLabel, eclLabel, pemLabel, gccLabel, pbsLabel, skylinesLabel, pgxImLabel, pgxGmLabel, essLabel, swcLabel, ewcLabel, premierLabel, tournamentLabel, pemType }}
                actions={{ handleProceed }}
            />
            </>
        );
    }

    if (isSeriesActive) return renderSeriesScreen();

    const placementColors = PLACEMENT_COLORS;

    const profileFloodNode = profileFlood ? createPortal(<ProfileFloodOverlay team={profileFlood.team} origin={profileFlood.origin} onDone={finishProfileFlood} />, document.body) : null;

    const matchModalNode = (isMatchModalOpen && modalContext && currentModalMatch) ? (
        <MatchModal
            key="match-modal"
            modal={{
                modalLeftTeam: isPickOnRight ? modalRightTeam : modalLeftTeam,
                modalRightTeam: isPickOnRight ? modalLeftTeam : modalRightTeam,
                isPickOnRight,
                modalRef,
                modalScale,
                isPlayedModal,
                didUserWin,
                isBo1Modal,
                modalContext,
                modalStageSmallLabel,
                modalTitle,
                showModalMatchNumber,
                modalMatchNumber,
                modalBestOf,
                matchSkin: skinFor(modalContext, modalContext?.isArchivedHallOfFame ? selectedHallMatch?.record : null),
                breakdownHud: breakdownHudFor(modalContext, modalContext?.isArchivedHallOfFame ? selectedHallMatch?.record : null),
                officialNumber: modalContext?.isArchivedHallOfFame ? (selectedHallMatch?.record && !selectedHallMatch.record.event ? selectedHallMatch.record.number : null) : isOfficialPhase ? tournamentNumber : null,
                breakdownOfficial: breakdownOfficialFor(modalContext, modalContext?.isArchivedHallOfFame ? selectedHallMatch?.record : null),
                pickemLabelText,
                pickemPointsWon: basePickemPoints,
                pickemBonuses,
                pickemStreak,
                isEliminationModal,
                isPemBigModal,
                modalPotById,
                modalPbs,
                hasChosen,
                getModalSidesView,
                currentModalMatch,
                getMatchStakeText,
                modalStatsPanels,
                toggleModalStatsPanel,
                breakdownPointLabel,
                statsPanelTabs,
                setStatsPanelTab,
                getTeamForm,
                openHistoryEntry,
                openProfileFromModal,
                getMatchPlacings,
            }}
            teams={{ placementColors, rankById, teamRatings, teamStats, allTeams, teamPlacings }}
            actions={{ closeMatchModal, handleChooseLeft: isPickOnRight ? handleChooseRight : handleChooseLeft, handleChooseRight: isPickOnRight ? handleChooseLeft : handleChooseRight, handleStartMatch, handleSimulateMatch, simulateEnabled }}
            labels={{ getOvertimeShortLabel, ewcDefenderId: modalContext?.isArchivedHallOfFame ? selectedHallMatch?.record?.main?.defenderId ?? null : ewcMain?.defenderId ?? null }}
        />
    ) : null;

    if (isHallOfFameOpen) {
        return (
            <>
                <ScreenFitContext.Provider value={false}>
                <HallOfFameView hall={hall} hallManager={hallManager} leaderboardState={leaderboardState} hallDrag={hallDrag} page={{
                        skinOfRecord,
                        getTournamentTheme,
                        renderTournamentLabelFor,
                        openArchivedHallMatchModal,
                        isButtonLocked,
                        setIsRestartModalOpen,
                        setIsTerminateModalOpen,
                        navigate,
                        pageLink: gamblingLink,
                        renderCstGroupStage,
                        renderEclBracket,
                        renderPemStage1Bracket,
                        renderPemGroupBracket,
                        renderQualifierTitle,
                        renderQualifierBracket,
                        renderQualifierWinnersBlock,
                        renderGccLeague,
                        renderSwissBracket,
                        renderSkylinesBuilding,
                        renderPgxCandidateSection,
                        renderPgxInternationalSection,
                        renderPgxQualifierWinnersBlock,
                        renderEssLadders,
                        renderEssChallengerSection,
                        renderSwcStormChase,
                        renderSwcMainSection,
                        renderEwcOqSection,
                        renderEwcMainSection,
                        renderPremierGroupsSection,
                        renderPremierShowdownSection,
                        renderOpsEventSection,
                        renderPremierFinalsSection,
                        renderEssFinalsBracket,
                        renderEssQualifierWinnersBlock,
                        hallManagerScrollRef,
                        getTypeNumber,
                        allTeams,
                    }} />
                </ScreenFitContext.Provider>
                <AnimatePresence key={modalPresenceKey}>{matchModalNode}</AnimatePresence>
            {profileFloodNode}
            </>
        );
    }

    if (isLeaderboardOpen) {
        return (
            <>
                <Header
                    setIsRestartModalOpen={() => setIsRestartModalOpen(true)}
                    setIsTerminateModalOpen={() => setIsTerminateModalOpen(true)}
                    setIsScoreBoardOpen={() => {
                        setIsLeaderboardOpen(false);
                        setIsWorldMapOpen(false);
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
                    showSecretButtons={secretUnlocked}
                    hasAnyPlacings={hasAnyPlacings}
                    onInfoPage={() => navigate("/special-mode-info")}
                    onHallOfFame={() => setIsHallOfFameOpen(true)}
                    pageLink={gamblingLink}
                    onWorldMap={() => {
                        setIsWorldMapOnTop(true);
                        setIsWorldMapOpen(true);
                    }}
                    isWorldMapOpen={isWorldMapOpen}
                />
                <LeaderboardView tournamentNumberAdmin={tournamentNumberAdmin} leaderboardState={leaderboardState} page={{
                        isTournamentNumberButtonLocked,
                        renderTournamentLabelFor,
                        teamStats,
                        teamRatings,
                        placementColors,
                        teamPlacings,
                        rankById,
                        tournamentChangesById,
                        teamProfile: teamProfile
                            ? { ...teamProfile, team: allTeams.find((t) => String(t.id) === String(teamProfile.teamId)) ?? null, history: profileHistory }
                            : null,
                        openTeamProfile,
                        closeTeamProfile,
                        openProfileEntry: openHistoryEntry,
                        openProfileTournament,
                        allTeams,
                        ewcTrophiesByTeam,
                        trophyCases,
                        trophyRoom,
                        openTrophyRoom,
                        closeTrophyRoom,
                        openTrophyTournament,
                        worldMapOpen: isWorldMapOpen,
                        worldMapOnTop: isWorldMapOnTop || !teamProfile,
                        closeWorldMap: () => setIsWorldMapOpen(false),
                    }} />
                <AnimatePresence key={modalPresenceKey}>{matchModalNode}</AnimatePresence>
                {profileFloodNode}
                <GameControlModals
                    controls={{ isRestartModalOpen, confirmRestart, isTerminateModalOpen, confirmTerminate, setIsRestartModalOpen, setIsTerminateModalOpen }}
                />
                <LeaderboardAdminModals full tournamentNumberAdmin={tournamentNumberAdmin} statsAdmin={statsAdmin} placingsAdmin={placingsAdmin} page={{
                        renderTournamentLabelFor,
                        getTypeNumber,
                        allTeams,
                        toggleSelectAllTeams,
                        rankById,
                        teamRatings,
                    }} />
            </>
        );
    };

    return (
        <>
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
                showSecretButtons={secretUnlocked}
                hasAnyPlacings={hasAnyPlacings}
                onInfoPage={() => navigate("/special-mode-info")}
                onHallOfFame={() => setIsHallOfFameOpen(true)}
                pageLink={showIntro ? undefined : gamblingLink}
            />

            <div className={css.page_container} data-skin={pageSkin} data-intro-skin={introSkin} data-elite={isEclPhase ? "ecl" : isEssLqPhase || isEssChPhase || isEssMainPhase ? "ess" : undefined} style={{ transition: "none" }}>
                {showIntro ? (
                    <>
                        <StartPage
                            intro={{ colorSeq }}
                            picker={{
                                isTournamentPickerOpen,
                                tournamentPicker,
                                tournamentBans,
                                handlePickRandomTournament,
                                setIsTournamentPickerOpen,
                                handleToggleChain,
                                handleToggleStep,
                                adminPick: secretUnlocked,
                                officialNext: tournamentNumber + 1,
                            }}
                            actions={{ handleTournamentStart, navigate, setIsHallOfFameOpen }}
                        />
                    </>
                ) : isPemMainPhase ? (
                    renderPemMainPage()
                ) : isQualifierPhase ? (
                    renderQualifierPage()
                ) : isCstPhase ? (
                    renderCstPage()
                ) : isEclPhase ? (
                    renderEclPage()
                ) : isGccPhase ? (
                    renderGccPage()
                ) : isPbsPhase ? (
                    renderPbsPage()
                ) : isOpsEventPhase ? (
                    renderOpsEventPage(premierType)
                ) : isPmsGroupsPhase ? (
                    renderPremierGroupsPage()
                ) : isPmsShowdownPhase ? (
                    renderPremierShowdownPage()
                ) : isPmsFinalPhase || isPmWorldPhase ? (
                    renderPremierFinalsPage()
                ) : isEwcOqPhase || isEwcMainPhase ? (
                    renderEwcPage(isEwcOqPhase ? "ewcOq" : "ewcMain")
                ) : isSwcScPhase || isSwcMainPhase ? (
                    renderSwcPage(isSwcScPhase ? "swcSc" : "swcMain")
                ) : isEssLqPhase || isEssChPhase || isEssMainPhase ? (
                    renderEssPage(isEssLqPhase ? "essLq" : isEssChPhase ? "essCh" : "essFin")
                ) : isPgxCmPhase ? (
                    renderPgxPage("pgxCm")
                ) : isPgxImPhase ? (
                    renderPgxPage("pgxIm")
                ) : isSkylinesView ? (
                    renderSkylinesPage()
                ) : (
                    <>
                        {renderSkylinesSwitch()}
                        <SwissTournamentView
                            view={{
                                showPickemLine2: showPickemLine2 && tournamentResults?.kind !== "skylines",
                                tournamentResults,
                                activePhase,
                                neededPickemPoints: isSkylinesPhase ? skylines.officialNeededPickemPoints ?? neededPickemPoints : neededPickemPoints,
                                viewPhase,
                                swissToRender,
                                hasSkylinesSwitch: !!skylines && !isGplMainPhase,
                            }}
                            renderers={{ renderResultsNav, getStageTitleForView, renderPlayoffsBracket, renderSwissBracket, renderEndRow }}
                        />
                    </>
                )}

                <GameControlModals
                    controls={{
                        isRestartModalOpen,
                        confirmRestart,
                        isTerminateModalOpen,
                        confirmTerminate,
                        setIsRestartModalOpen,
                        setIsTerminateModalOpen,
                    }}
                />
                <LeaderboardAdminModals full={false} tournamentNumberAdmin={tournamentNumberAdmin} statsAdmin={statsAdmin} placingsAdmin={placingsAdmin} page={{
                        renderTournamentLabelFor,
                        getTypeNumber,
                        allTeams,
                        toggleSelectAllTeams,
                        rankById,
                        teamRatings,
                    }} />
                {pressCeremonyPortal}
                {hostReveal ? <HostReveal key={hostReveal.key} reveal={hostReveal} onDone={finishHostReveal} /> : null}
                {quickSimNode}
                {currentHost && !showIntro && !showTournamentIntro && !hostReveal && !showWinnersScreen && !showPickemSummary && !isLeaderboardOpen && !isHallOfFameOpen ? (
                    <HostBadge host={currentHost} title={hostTitle} className={css.host_corner} />
                ) : null}
                <TournamentIntros
                    intro={{ showTournamentIntro, handleCloseTournamentIntro }}
                    phase={{ isQualifierPhase, isCstPhase, isEclPhase, isPemMainPhase, isPemBigSeries, isGccPhase, isGplMainPhase, isPbsPhase, isSkylinesPhase, isPgxCmPhase, isPgxImPhase, isPgxMainPhase, isEssLqPhase, isEssChPhase, isEssMainPhase, isSwcScPhase, isSwcMainPhase, isEwcOqPhase, isEwcMainPhase, isPmsGroupsPhase, isPmsShowdownPhase, isPmsFinalPhase, isPmWorldPhase, isOpsEventPhase }}
                    labels={{ renderQualifierTitle, renderCstTitle, eclLabel, pemLabel, gccLabel, pbsLabel, skylinesLabel, pgxCmLabel, pgxImLabel, pgxGmLabel, essLqLabel, essChLabel, essLabel, swcScLabel, swcLabel, ewcOqLabel, ewcLabel, premierLabel, tournamentLabel }}
                    tournament={{ ecl, pemSeries, leaderboard, qualifier, teamRatings, cst, pemStage1, pemMain, gcc, gplSeries, pbs, pbsTeamsById, skylines, pgxSeries, pgxCm, pgxIm, essSeries, essLq, essCh, essFin, swcSc, swcMain, ewcOq, ewcMain, premierEvent }}
                />
            </div>
            <AnimatePresence key={modalPresenceKey}>{matchModalNode}</AnimatePresence>
                {profileFloodNode}
        </>
    );
}

export default SpecialModePage;