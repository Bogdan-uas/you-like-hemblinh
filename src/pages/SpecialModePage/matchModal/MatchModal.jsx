import React, { useLayoutEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { MdOutlineKeyboardDoubleArrowUp, MdOutlineKeyboardDoubleArrowDown } from "react-icons/md";
import { FaCircle, FaCheck, FaXmark, FaCircleInfo, FaCircleCheck, FaCircleHalfStroke } from "react-icons/fa6";
import { ReactFitty } from "react-fitty";
import { PenaltyCircles } from "../components/PenaltyCircles.jsx";
import { SetBreakdownOverlay } from "../components/SetBreakdownOverlay.jsx";
import { MatchStatsOverlay } from "../components/StatsPanels.jsx";
import { fatigueOf } from "../logic/fatigue.js";
import { MatchMultiplierStrip } from "../components/TeamHistory.jsx";
import { BestOfBadge } from "../components/BestOfBadge.jsx";
import { centerOverflowX, rubberUnit } from "../../../rubber.js";
import { useCompact, usePhone, useSceneRoom } from "../../../components/FitBox/compact.js";
import { UnbeatenStreakFire, LostStreakFire } from "../components/StreakBadges.jsx";
import { TeamCircle } from "../components/SwissMatch.jsx";
import CountryFlag from "../worldMap/CountryFlag.jsx";
import { EwcKeyBadge } from "../components/EwcCeremonies.jsx";
import ecss from "../components/EwcCeremonies.module.css";
import { EWC_ELIMINATING_STAGES } from "../logic/ewc.jsx";
import { isOpsEvent, opsEventOf } from "../logic/eventKinds.js";
import { medalVariantOf } from "../logic/placeMedals.js";
import { FM_GROUP } from "../logic/masters.jsx";
import { FivefoldTrophy, OpsEventTrophy, PemSeriesTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, Tier15Medal, BountyGem, OfficialTrophy, OfficialEditionTrophy, PlaceMedal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { PGX_SWISS_FORMAT } from "../logic/swiss.js";
import { SimulateAttachment } from "../components/SimulateAttachment.jsx";
import { PickPerksStrip } from "../progress/PickPerksStrip.jsx";
import { isKnockoutContext, progressStageOf } from "../progress/progressConfig.js";
import { PickBonusBadges, PickStreakTag } from "../progress/HudPerks.jsx";
import pcss from "../progress/Progress.module.css";
import { GPL_SWISS_FORMAT } from "../logic/swiss.js";
import { PENALTY_DISPLAY_CIRCLES } from "../logic/gameConstants.js";
import { isPemMainPlayoffsKind } from "../logic/pemSeries.jsx";
import { EMPTY_TEAM_PLACINGS, buildPlacingItems } from "../logic/placings.jsx";
import { pickPredictionText } from "../logic/predictions.js";
import { getRsPrediction } from "../logic/ratings.js";
import { getMatchWinPrediction, getFinishedMatchStatActivation, getPreMatchStatActivation, buildStatRowNotes } from "../logic/statActivation.js";
import { toDisplayedPercent } from "../logic/statEffects.js";
import { readUnbeatenStreak, STREAK_FIRE_MODAL_SIZE } from "../logic/statsUi.js";
import { usesPlayoffsHud } from "../logic/playoffsHud.js";
import { formatOrdinal } from "../logic/teamData.js";
import { overloadInfoOf, useOverload } from "../progress/overload.js";
import { PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID } from "../logic/tournamentTypes.jsx";

const PLACINGS_MAX_ROWS = 5;
const PLACINGS_INNER_EDGE = 46;
const PLACINGS_OUTER_EDGE = 22;

const placingsLayoutOf = (left, right) => {
    const count = Math.max(left.length, right.length);
    const digits = Math.max(1, ...[...left, ...right].map((item) => String(item.value).length));
    const fontSize = count > 5 ? 11 : 12;
    const column = fontSize + 12 + Math.ceil(digits * fontSize * 0.6);
    const columns = Math.ceil(count / PLACINGS_MAX_ROWS);
    return { fontSize, column, row: count > 5 ? 16 : 17, extra: Math.max(0, columns * column + PLACINGS_OUTER_EDGE - PLACINGS_INNER_EDGE) };
};

const PlacingsColumns = ({ items, side, layout }) => {
    if (!items.length) return null;
    const rows = Math.ceil(items.length / Math.ceil(items.length / PLACINGS_MAX_ROWS));

    return (
        <div
            className={css.placings_columns}
            data-side={side}
            style={{
                gridTemplateRows: `repeat(${rows}, ${layout.row}px)`,
                gridAutoColumns: layout.column,
                fontSize: layout.fontSize,
                [side === "left" ? "right" : "left"]: `calc(100% - ${PLACINGS_INNER_EDGE}px)`,
            }}
        >
            {items.map((item) => (
                <span key={item.key} className={css.placings_item} title={item.title ?? undefined}>
                    <span className={css.placings_icon}>{item.icon}</span>
                    <span>: {item.value}</span>
                </span>
            ))}
        </div>
    );
};

const LABEL_START = -76;
const LABEL_END = 102;
const LABEL_FLAG = 20;

const FinishedTeamLabel = ({ children }) => {
    const ref = useRef(null);
    const [fit, setFit] = useState({ scale: 1, shift: 0 });

    useLayoutEffect(() => {
        const parts = [...ref.current.children];
        const unit = rubberUnit();
        const start = Math.min(...parts.map((part) => part.offsetLeft ?? 0)) - LABEL_FLAG * unit;
        const end = Math.max(...parts.map((part) => (part.offsetLeft ?? 0) + (part.offsetWidth ?? 0)));
        const scale = Math.min(1, ((LABEL_END - LABEL_START) * unit) / (end - start));
        const shift = Math.min(Math.max(0, end * scale - LABEL_END * unit), Math.max(0, start * scale - LABEL_START * unit));
        setFit((prev) => (Math.abs(prev.scale - scale) < 0.005 && Math.abs(prev.shift - shift) < 0.5 ? prev : { scale, shift }));
    });

    return (
        <span
            ref={ref}
            style={{ width: "max-content", top: "62%", zIndex: 3, transform: fit.scale < 1 || fit.shift > 0 ? `translateX(${-fit.shift}px) scale(${fit.scale})` : undefined, transformOrigin: "left center", transition: "none" }}
            className={css.finished_modal_team_label}
        >
            {children}
        </span>
    );
};

export function MatchModal({ modal, teams, actions, labels }) {
    const compact = useCompact();
    const phone = usePhone();
    const room = useSceneRoom();
    const overloadState = useOverload();
    const {
        modalLeftTeam,
        modalRightTeam,
        modalRef,
        modalScale,
        isPlayedModal,
        didUserWin,
        playedSets,
        isBo1Modal,
        modalContext,
        modalStageSmallLabel,
        modalTitle,
        showModalMatchNumber,
        modalMatchNumber,
        modalBestOf,
        pickemLabelText,
        pickemPointsWon,
        pickemBonuses = [],
        pickemStreak = null,
        breakdownSetIndex,
        isEliminationModal,
        isPemBigModal,
        modalPotById,
        modalPbs,
        hasChosen,
        hoveredTeamId,
        setHoveredTeamId,
        getPickOrientedModalView,
        currentModalMatch,
        getMatchStakeText,
        setBreakdownSetIndex,
        modalStatsPanels,
        toggleModalStatsPanel,
        breakdownPointLabel,
        breakdownHud,
        statsPanelTabs,
        setStatsPanelTab,
        getTeamForm,
        openHistoryEntry,
        openProfileFromModal,
        getMatchPlacings,
        officialNumber = null,
        breakdownOfficial = null,
    } = modal;
    const { placementColors, rankById, teamRatings, teamStats, allTeams, teamPlacings } = teams;
    const { closeMatchModal, handleChooseLeft, handleChooseRight, handleStartMatch, handleSimulateMatch, simulateEnabled } = actions;
    const { getOvertimeShortLabel, ewcDefenderId = null } = labels;
    const ewcKeyOf = (team) => {
        if (modalContext?.type !== "ewcMain" || !team) return null;
        const m = currentModalMatch;
        const crushedHere = !!m?.played && EWC_ELIMINATING_STAGES.includes(m.stage) && String(m.loserTeamId) === String(team.id);
        const champion = !!m?.played && m.stage === "gf" && String(m.winnerTeamId) === String(team.id);
        const crushedBefore = m?.stage === "tp";
        const defender = ewcDefenderId != null && String(ewcDefenderId) === String(team.id);
        const caption = crushedBefore ? "Crushed in the Semifinals" : crushedHere ? "Key crushed" : champion ? "The champion's Key" : defender ? "Title defender's Key" : "Esports World Cup Key";
        return <EwcKeyBadge key={`${m?.id}-${team.id}-${crushedHere}`} team={team} defender={defender} crushAnim={crushedHere} crushed={crushedBefore} caption={caption} size={44} />;
    };

    const placementColorLeft = placementColors[rankById[modalLeftTeam?.id]] || "#ffffff";
    const placementColorRight = placementColors[rankById[modalRightTeam?.id]] || "#ffffff";

    const withPotBadge = (team, circle) => {
        const pot = modalPotById?.[team?.id];
        if (!pot) return circle;
        return (
            <span style={{ position: "relative", display: "inline-block", transition: "none" }}>
                {circle}
                <span className={css.modal_team_pot} title={`Pot ${pot} of the League Phase`}>
                    Pot {pot}
                </span>
            </span>
        );
    };

    const pbsBonusOf = (teamId) =>
        modalPbs?.meta?.bountyBonus?.teamId === teamId ? modalPbs.meta.bountyBonus.points : 0;

    const withPbsTags = (team, circle, finished = false) => {
        if (!modalPbs || !team) return circle;
        const before = finished ? modalPbs.meta?.before?.[team.id] : modalPbs.status?.[team.id];
        if (!before) return circle;
        const after = finished ? modalPbs.meta?.after?.[team.id] ?? before : before;
        const seedChanged = after.seed !== before.seed;
        const bountyDiff = (after.bounty ?? 0) - (before.bounty ?? 0);

        return (
            <span style={{ position: "relative", display: "inline-block", transition: "none" }}>
                {circle}
                <span className={`${css.pbs_team_tags} ${css.pbs_modal_tags} ${finished ? "" : `${css.pbs_team_tags_small} ${css.pbs_modal_tags_pre}`}`}>
                    <span className={css.pbs_seed_tag} title={seedChanged ? `Seed #${before.seed} → #${after.seed}` : `Seed #${before.seed}`}>
                        {seedChanged ? (
                            <span className={css.pbs_tag_change}>
                                #{before.seed} → <span className={after.seed < before.seed ? css.pbs_tag_gain : css.pbs_tag_loss}>#{after.seed}</span>
                            </span>
                        ) : <>#{before.seed}</>}
                    </span>
                    <span className={css.pbs_bounty_tag} title={`${after.bounty ?? 0} Bounty Gems`}>
                        <BountyGem size={finished ? 12 : 10} />
                        {bountyDiff !== 0 ? (
                            <span className={css.pbs_tag_change}>
                                {before.bounty ?? 0} → <span className={bountyDiff > 0 ? css.pbs_tag_gain : css.pbs_tag_loss}>{after.bounty ?? 0}</span>
                            </span>
                        ) : <>{before.bounty ?? 0}</>}
                    </span>
                </span>
            </span>
        );
    };

    const rankLeftSticker = () => {
        return (
            <span style={{ color: placementColorLeft }}>
                {formatOrdinal(rankById[modalLeftTeam?.id] || 64)}
            </span>
        );
    };

    const rankRightSticker = () => {
        return (
            <span style={{ color: placementColorRight }}>
                {formatOrdinal(rankById[modalRightTeam?.id] || 64)}
            </span>
        );
    };

    const shownTeams = isPlayedModal ? getPickOrientedModalView(currentModalMatch, isBo1Modal) : { leftTeam: modalLeftTeam, rightTeam: modalRightTeam };
    const placingItemsOf = (team) =>
        buildPlacingItems(
            isPlayedModal && getMatchPlacings ? getMatchPlacings(currentModalMatch, team?.id) : teamPlacings?.[team?.id] ?? EMPTY_TEAM_PLACINGS,
            <OfficialTrophy />,
        );
    const placingItems = { left: placingItemsOf(shownTeams.leftTeam), right: placingItemsOf(shownTeams.rightTeam) };
    const placingsLayout = placingsLayoutOf(placingItems.left, placingItems.right);
    const compactSide = phone ? 0 : Math.min(placingsLayout.extra, 70);
    const modalSide = compact ? `${compactSide / 16}rem` : `min(${placingsLayout.extra / 16}rem, max(0px, (95vw - 30rem) / 2))`;
    const compactZoom = compact ? Math.min(1, room.width / (phone ? 496 : 1008 + 2 * compactSide)) : 1;
    const modalWidth = { width: `calc(480px + 2 * ${modalSide})`, paddingLeft: modalSide, paddingRight: modalSide };

    const modalIndicatorTop = {
        1: "-5%",
        2: "-3.6%",
        3: "-3.3%",
        4: "-2.6%",
        5: "-2.4%",
        6: "-2.1%",
        7: "-1.8%",
        8: "-1.7%",
        9: "-1.45%",
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            ref={centerOverflowX}
            className={css.match_modal_overlay}
            data-match-modal-open
            data-key-blocker
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    closeMatchModal();
                }
            }}
        >
            {compact && breakdownSetIndex === null ? (
                <button type="button" className={css.match_modal_close} aria-label="Close the match" onClick={() => closeMatchModal()}>
                    <FaXmark size={20} />
                </button>
            ) : null}
            <div
                ref={modalRef}
                style={{
                    position: "relative",
                    transform: compact ? "none" : `scale(${modalScale})`,
                    zoom: compact ? compactZoom : undefined,
                    transformOrigin: "center center",
                    transition: "none"
                }}
            >
                {isPlayedModal && (
                    didUserWin ? (
                        <div
                            className={css.modalSuccessPickemIndicator}
                            style={{
                                top: modalIndicatorTop[playedSets] ?? "-2.5%",
                                left: "-15px",
                            }}
                        >
                            <FaCircle size={32} color="#37b737" />
                            <FaCheck size={20} color="#ffffff" />
                        </div>
                    ) : (
                        <div
                            className={css.modalSuccessPickemIndicator}
                            style={{
                                top: modalIndicatorTop[playedSets] ?? "-2.5%",
                                left: "-15px",
                            }}
                        >
                            <FaCircle size={32} color="#be3939" />
                            <FaXmark size={20} color="#fff" />
                        </div>
                    )
                )}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`
                                        ${css.match_modal}
                                        ${isPlayedModal
                            ? didUserWin
                                ? (isBo1Modal ? css.match_win_bo1 : css.match_win_modal)
                                : (isBo1Modal ? css.match_loss_bo1 : css.match_loss_modal)
                            : ""
                        }
                            `}
                    onClick={(e) => e.stopPropagation()}
                    style={
                        isPlayedModal
                            ? didUserWin
                                ? {
                                    ...modalWidth,
                                    border: "2px solid #006a32",
                                    overflow: "hidden",
                                }
                                : {
                                    ...modalWidth,
                                    border: "2px solid rgb(188, 108, 108)",
                                    overflow: "hidden",
                                }
                            : {
                                ...modalWidth,
                                border: "2px solid #999",
                            }
                    }
                >
                    <div
                        style={{ paddingTop: '12px', paddingLeft: '20px', paddingRight: '20px', borderTopRightRadius: '12px', borderTopLeftRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <div className={css.match_modal_header}>
                            {modalContext.type !== "playoffs" && modalStageSmallLabel ? (
                                <span className={css.match_modal_caption} style={{ color: isPlayedModal ? "rgba(255, 255, 255, 0.88)" : undefined }}>
                                    {modalStageSmallLabel}
                                </span>
                            ) : null}
                            <h3
                                style={{
                                    color: isPlayedModal
                                        ? didUserWin
                                            ? '#fff'
                                            : '#fff'
                                        : "",
                                    margin: '0'
                                }}
                                className={css.match_modal_title}>
                                {modalTitle}
                                {showModalMatchNumber ? (
                                    <div
                                        style={{
                                            marginLeft: "2px",
                                            marginTop: "-2px",
                                            padding: "4px 8px",
                                            color: isPlayedModal ? "#fff" : "",
                                            backgroundColor: isPlayedModal
                                                ? didUserWin
                                                    ? "#2e7d32"
                                                    : "#7d2e2e"
                                                : "",
                                        }}
                                        className={css.points}
                                    >
                                        #{modalMatchNumber}
                                    </div>
                                ) : null}
                            </h3>
                            <BestOfBadge bestOf={modalBestOf} size={16} onColor={isPlayedModal} style={{ marginTop: -2, marginBottom: 2, zIndex: 5 }} />

                            {isPlayedModal && pickemStreak ? (
                                <span className={pcss.streak_corner}>
                                    <PickStreakTag streak={pickemStreak} />
                                </span>
                            ) : null}
                            {isPlayedModal && pickemLabelText && (
                                <span className={`${css.match_modal_pickem} ${pcss.pickem_stack} ${pcss.pickem_stack_modal}`} style={{ top: "auto", bottom: 3 }}>
                                    {pickemBonuses.length ? (
                                        <span className={pcss.bonus_row}>
                                            <PickBonusBadges bonuses={pickemBonuses} />
                                        </span>
                                    ) : null}
                                    <span
                                        className={`${css.breakdown_pickem_pill} ${didUserWin ? css.breakdown_pickem_pill_win : pickemPointsWon > 0 ? css.breakdown_pickem_pill_partial : css.breakdown_pickem_pill_loss}`}
                                        title={!didUserWin && pickemPointsWon > 0 ? "Your pick took some sets, but not the series" : undefined}
                                    >
                                        {didUserWin ? <FaCheck /> : pickemPointsWon > 0 ? <FaCircleHalfStroke /> : <FaXmark />}
                                        {pickemLabelText}
                                    </span>
                                </span>
                            )}
                        </div>
                    </div>

                    {!isPlayedModal && !modalContext.readOnly && (() => {
                        const leftRating = teamRatings?.[modalLeftTeam?.id] ?? 0;
                        const rightRating = teamRatings?.[modalRightTeam?.id] ?? 0;

                        const prediction = getMatchWinPrediction({
                            leftTeam: modalLeftTeam,
                            rightTeam: modalRightTeam,
                            leftStats: teamStats?.[modalLeftTeam?.id],
                            rightStats: teamStats?.[modalRightTeam?.id],
                            ratings: teamRatings,
                            teams: allTeams,
                            matchContext: modalContext,
                            bestOf: modalBestOf,
                            leftForm: getTeamForm?.(modalLeftTeam?.id, isPlayedModal ? currentModalMatch : null)?.stats ?? null,
                            rightForm: getTeamForm?.(modalRightTeam?.id, isPlayedModal ? currentModalMatch : null)?.stats ?? null,
                        });

                        const leftPct = toDisplayedPercent(prediction.leftWinProbability);
                        const rightPct = Math.round((100 - leftPct) * 10) / 10;

                        const favoriteIsLeft = leftPct > rightPct;
                        const favoritePct = Math.max(leftPct, rightPct);
                        const diff = Math.abs(leftPct - rightPct);

                        const favoriteTeam = favoriteIsLeft ? modalLeftTeam?.name : modalRightTeam?.name;
                        const underdogTeam = favoriteIsLeft ? modalRightTeam?.name : modalLeftTeam?.name;

                        const predictionLabel = pickPredictionText({
                            diff,
                            favorite: favoriteTeam,
                            underdog: underdogTeam,
                            seed: `${modalContext?.matchId ?? ""}|${modalLeftTeam?.id}|${modalRightTeam?.id}`,
                        });

                        const offsetStrength = Math.min(
                            35,
                            ((favoritePct - 50) / 50) * 35
                        );

                        let predictionPositionPct = favoriteIsLeft
                            ? 50 - offsetStrength
                            : 50 + offsetStrength;

                        const padding = predictionLabel.length > 25 ? 29 : 26;

                        predictionPositionPct = Math.max(padding, Math.min(100 - padding, predictionPositionPct));

                        const predictionPosition = `${predictionPositionPct}%`;

                        const blend = 10;

                        const start = Math.max(0, leftPct - blend);
                        const end = Math.min(100, leftPct + blend);

                        const barStyle = {
                            background: `linear-gradient(
                                        90deg,
                                        ${modalLeftTeam?.color} 0%,
                                        ${modalLeftTeam?.color} ${start}%,
                                        ${modalRightTeam?.color} ${end}%,
                                        ${modalRightTeam?.color} 100%
                                    )`
                        };

                        const leftStreak = readUnbeatenStreak(teamStats?.[modalLeftTeam?.id]);
                        const rightStreak = readUnbeatenStreak(teamStats?.[modalRightTeam?.id]);

                        const renderStreakFire = (side) => {
                            const value = side === "left" ? leftStreak : rightStreak;
                            if (!(value > 0)) return null;

                            return (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        zIndex: 2,
                                        pointerEvents: "none",
                                        ...(side === "left" ? { right: "75%" } : { left: "75%" }),
                                    }}
                                >
                                    <UnbeatenStreakFire value={value} size={STREAK_FIRE_MODAL_SIZE} />
                                </div>
                            );
                        };

                        const boLabel = `BO${modalBestOf}`;

                        let stageLabel = "Start Match";

                        if (isEliminationModal) {
                            stageLabel = `Start this ${boLabel} ${modalTitle}`;
                        } else if (modalContext?.type === "cstGroup" || modalContext?.type === "gccLeague") {
                            stageLabel = `Start this ${boLabel} ${modalTitle} Match`;
                        } else if (modalContext?.type === "swiss") {
                            const net = modalContext?.net;

                            const regularMatches = ["0:0", "1:0", "0:1", "1:1"];

                            const progressionMatches = ["2:0", "2:1"];
                            const eliminationMatches = ["0:2", "1:2"];
                            const deciderMatches = ["2:2"];

                            if (regularMatches.includes(net)) {
                                stageLabel = `Start this ${net} Match`;
                            } else if (progressionMatches.includes(net)) {
                                stageLabel = `Start this ${net} Progression Match`;
                            } else if (eliminationMatches.includes(net)) {
                                stageLabel = `Start this ${net} Elimination Match`;
                            } else if (deciderMatches.includes(net)) {
                                stageLabel = `Start this ${net} Deciding Match`;
                            }
                        }

                        const rsPrediction = getRsPrediction({
                            ratings: teamRatings,
                            teams: allTeams,

                            leftTeam: modalLeftTeam,
                            rightTeam: modalRightTeam,

                            phase: modalContext?.type === "swiss"
                                ? (modalContext?.format === PGX_SWISS_FORMAT ? "pgxSwiss" : modalContext?.format === GPL_SWISS_FORMAT ? "gplSwiss" : "swiss")
                                : modalContext?.type === "qualifier"
                                    ? (modalContext?.owner ? "openQualifier" : "qualifier")
                                    : modalContext?.type === "pemGroup"
                                        ? (isPemBigModal ? "pemBigGroup" : "pemGroup")
                                        : modalContext?.type === "ecl"
                                            ? "ecl"
                                            : modalContext?.type === "skyline"
                                            ? "skyline"
                                            : modalContext?.type === "pemStage1"
                                                ? "pemStage1"
                                                : modalContext?.type === "cstGroup"
                                                    ? "cstGroup"
                                                    : modalContext?.type === "gccLeague"
                                                        ? "gccLeague"
                                                        : modalContext?.kind === "cst"
                                                            ? "cstPlayoffs"
                                                            : modalContext?.kind === "gcc"
                                                                ? "gccPlayoffs"
                                                                : modalContext?.kind === "gpl"
                                                                    ? "gplPlayoffs"
                                                                    : modalContext?.kind === "pgx"
                                                                    ? "pgxPlayoffs"
                                                                    : modalContext?.type === "pgxCm"
                                                                    ? "pgxCm"
                                                                    : modalContext?.type === "pgxIm"
                                                                    ? "pgxIm"
                                                                    : modalContext?.type === "essLq" || modalContext?.type === "essCh" || modalContext?.type === "essFin" || modalContext?.type === "swcSc" || modalContext?.type === "swcMain" || modalContext?.type === "ewcOq" || modalContext?.type === "ewcMain" || modalContext?.type === "pmsGroups" || modalContext?.type === "pmsShowdown" || modalContext?.type === "pmsFinal" || modalContext?.type === "pmWorld"
                                                                    ? modalContext.type
                                                                    : modalContext?.kind === "pbs"
                                                                        ? "pbsPlayoffs"
                                                                        : modalContext?.kind === "pemBig"
                                                                            ? "pemBigPlayoffs"
                                                                            : modalContext?.kind === "pem"
                                                                                ? "pemPlayoffs"
                                                                                : "playoffs",

                            swissStageKey:
                                modalContext?.type === "swiss"
                                    ? modalContext?.stageKey ?? modalContext?.swissStageKey
                                    : null,

                            swissNet:
                                modalContext?.type === "swiss"
                                    ? modalContext?.net
                                    : null,

                            playoffsStage: modalContext?.type === "skyline" ? modalContext.ratingStage : isEliminationModal || modalContext?.kind === "pgx" ? modalContext?.stage : null,

                            bestOf: modalBestOf,
                            loserSetsWon: 0,

                            playedAtMs: Date.now(),
                        });

                        const renderRsPrediction = (prediction, isWin, side = "left") => {
                            if (!prediction) return null;

                            const {
                                points,
                                beforeRank,
                                afterRank,
                            } = prediction;

                            const deltaPlaces =
                                beforeRank !== null && afterRank !== null
                                    ? beforeRank - afterRank
                                    : 0;

                            const placementColor =
                                placementColors[afterRank] || "#ffffff";

                            return (
                                <span
                                    className={css.finished_modal_team_placing}
                                    style={{
                                        position: "absolute",
                                        top:
                                            side === "left"
                                                ? (isWin ? "0%" : "86%")
                                                : (isWin ? "86%" : "0%"),
                                        right: side === "left" ? "0%" : "auto",
                                        left: side === "right" ? "24%" : "auto",
                                        zIndex: 3,
                                        fontSize: "10px",
                                        width: "70px",
                                        minWidth: "max-content",
                                        color: "#2e2f42"
                                    }}
                                >
                                    <span style={{ position: "relative" }}>
                                        <span
                                            style={{
                                                color: isWin
                                                    ? "#2e7d32"
                                                    : "#be3939",
                                                fontWeight: 900,
                                                marginRight: "5px",
                                                position: "absolute",
                                                right: isWin ? "110%" : !isWin ? "117%" : "auto",
                                            }}
                                        >
                                            {isWin ? "W" : "L"}
                                        </span>

                                        {deltaPlaces !== 0 ? (
                                            <span
                                                style={{
                                                    color:
                                                        deltaPlaces > 0
                                                            ? "#2e7d32"
                                                            : "red",
                                                    fontWeight: 900,
                                                    marginRight: "0px",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "2px",
                                                    width: 21,
                                                }}
                                            >
                                                {deltaPlaces > 0 ? (
                                                    <>
                                                        <span style={{ marginRight: "-3px" }}>
                                                            {deltaPlaces}
                                                        </span>
                                                        <MdOutlineKeyboardDoubleArrowUp />
                                                    </>
                                                ) : (
                                                    <>
                                                        <span style={{ marginRight: "-3px" }}>
                                                            {Math.abs(deltaPlaces)}
                                                        </span>
                                                        <MdOutlineKeyboardDoubleArrowDown />
                                                    </>
                                                )}
                                            </span>
                                        ) : (
                                            <span
                                                style={{
                                                    color:
                                                        deltaPlaces > 0
                                                            ? "#2e7d32"
                                                            : "red",
                                                    fontWeight: 900,
                                                    marginRight: "-2px",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: "2px",
                                                    userSelect: "none",
                                                    width: 21
                                                }}
                                            >
                                                {deltaPlaces > 0 ? (
                                                    <>
                                                        <span style={{ marginRight: "-4px" }}>
                                                            &nbsp;
                                                        </span>
                                                        &nbsp;
                                                    </>
                                                ) : (
                                                    <>
                                                        <span style={{ marginRight: "-4px" }}>
                                                            &nbsp;
                                                        </span>
                                                        &nbsp;
                                                    </>
                                                )}
                                            </span>
                                        )}

                                        <span
                                            style={{
                                                color: placementColor,
                                                textShadow: "0 0 4px #000"
                                            }}
                                        >
                                            {formatOrdinal(afterRank)}
                                        </span>

                                        <span
                                            style={{
                                                color:
                                                    points > 0
                                                        ? "#2e7d32"
                                                        : points < 0
                                                            ? "red"
                                                            : "#fff",
                                                fontWeight: 900,
                                                marginLeft: "4px"
                                            }}
                                        >
                                            {points > 0
                                                ? `+${points}p`
                                                : `${points}p`}
                                        </span>
                                    </span>
                                </span>
                            );
                        };

                        return (
                            <>
                                <div className={css.match_modal_row}>
                                    <PlacingsColumns items={placingItems.left} side="left" layout={placingsLayout} />
                                    {renderStreakFire("left")}
                                    <div
                                        onMouseEnter={() => setHoveredTeamId(modalLeftTeam?.id)}
                                        onMouseLeave={() => setHoveredTeamId(null)}
                                        style={{ cursor: hasChosen ? "default" : "pointer", marginLeft: '12px' }}
                                        onClick={handleChooseLeft}
                                        className={css.modal_team_btn}
                                    >
                                        {rsPrediction && (
                                            <>
                                                {renderRsPrediction(rsPrediction.left.win, true, "left")}
                                            </>
                                        )}
                                        <button
                                            type="button"
                                            style={{
                                                all: "unset",
                                                borderRadius: "50%"
                                            }}
                                        >
                                            {withPbsTags(modalLeftTeam, withPotBadge(modalLeftTeam, (
                                                <TeamCircle
                                                    team={modalLeftTeam}
                                                    showRating
                                                    ratingValue={leftRating}
                                                    specialStyle={{
                                                        width: "64px",
                                                        height: "64px",
                                                        border:
                                                            hasChosen
                                                                ? "3px solid #0d6aff"
                                                                : "3px solid #999",

                                                        boxShadow:
                                                            hasChosen
                                                                ? "0 0 8px 2px #0d6aff"
                                                                : hoveredTeamId === modalLeftTeam?.id
                                                                    ? "0 0 4px 1px #0d6aff"
                                                                    : "none",
                                                        zIndex: 0
                                                    }}
                                                />
                                            )))}
                                            <span
                                                style={{
                                                    color: "#fff",
                                                    textShadow:
                                                        hasChosen
                                                            ? "0 0 8px #0d6aff"
                                                            : hoveredTeamId === modalLeftTeam?.id
                                                                ? "0 0 4px #0d6aff"
                                                                : "0 0 4px #000",
                                                    top: '12%'
                                                }}
                                                className={css.finished_modal_team_placing}
                                            >
                                                {rankLeftSticker()}
                                            </span>

                                            <span
                                                style={{
                                                    color: "#fff",
                                                    textShadow:
                                                        hasChosen
                                                            ? "0 0 8px #0d6aff"
                                                            : hoveredTeamId === modalLeftTeam?.id
                                                                ? "0 0 4px #0d6aff"
                                                                : "0 0 4px #000",
                                                }}
                                                className={css.modal_team_label}
                                            >
                                                {modalLeftTeam?.name}
                                            </span>
                                            <CountryFlag team={modalLeftTeam} size={14} className={css.modal_team_flag} />
                                        </button>
                                        {rsPrediction && (
                                            <>
                                                {renderRsPrediction(rsPrediction.left.loss, false, "left")}
                                            </>
                                        )}
                                    </div>

                                    <p
                                        className={css.vs_text}
                                        style={{
                                            position: "relative",
                                            top: "auto",
                                            left: "auto",
                                            backgroundColor: "#fff",
                                            fontSize: "24px",
                                                                                    }}
                                    >
                                        VS
                                    </p>

                                    <div
                                        onMouseEnter={() => setHoveredTeamId(modalRightTeam?.id)}
                                        onMouseLeave={() => setHoveredTeamId(null)}
                                        onClick={handleChooseRight}
                                        className={css.modal_team_btn}
                                        style={{ marginRight: '12px' }}
                                    >
                                        {rsPrediction && (
                                            <>
                                                {renderRsPrediction(rsPrediction.right.win, true, "right")}
                                            </>
                                        )}
                                        <button
                                            type="button"
                                            style={{
                                                all: "unset",
                                                borderRadius: "50%"
                                            }}
                                        >
                                            {withPbsTags(modalRightTeam, withPotBadge(modalRightTeam, (
                                                <TeamCircle
                                                    team={modalRightTeam}
                                                    showRating
                                                    ratingValue={rightRating}
                                                    specialStyle={{
                                                        width: "64px",
                                                        height: "64px",
                                                        border: "3px solid #999",

                                                        boxShadow:
                                                            hoveredTeamId === modalRightTeam?.id
                                                                ? "0 0 4px 1px #0d6aff"
                                                                : "none",
                                                        zIndex: 0
                                                    }}
                                                />
                                            )))}

                                            <span
                                                className={css.finished_modal_team_placing}
                                                style={{
                                                    color: "#ffffff",
                                                    textShadow:
                                                        hoveredTeamId === modalRightTeam?.id
                                                            ? "0 0 4px #0d6aff"
                                                            : "0 0 4px #000",
                                                    top: '12%',
                                                }}
                                            >
                                                {rankRightSticker()}
                                            </span>

                                            <span
                                                className={css.modal_team_label}
                                                style={{
                                                    color: "#ffffff",
                                                    textShadow:
                                                        hoveredTeamId === modalRightTeam?.id
                                                            ? "0 0 4px #0d6aff"
                                                            : "0 0 4px #000",
                                                }}
                                            >
                                                {modalRightTeam?.name}
                                            </span>
                                            <CountryFlag team={modalRightTeam} size={14} className={css.modal_team_flag} />
                                        </button>
                                        {rsPrediction && (
                                            <>
                                                {renderRsPrediction(rsPrediction.right.loss, false, "right")}
                                            </>
                                        )}
                                    </div>
                                    <PlacingsColumns items={placingItems.right} side="right" layout={placingsLayout} />
                                    {renderStreakFire("right")}
                                </div>

                                <div className={css.match_prediction_wrapper}>
                                    <span className={css.match_prediction_pct}>
                                        <CountUp
                                            key={leftPct}
                                            start={0}
                                            end={leftPct}
                                            decimals={Number.isInteger(leftPct) ? 0 : 1}
                                            duration={1.2}
                                        />
                                        %
                                    </span>

                                    <div
                                        className={css.match_prediction_bar}
                                        style={barStyle}
                                    />

                                    <span className={css.match_prediction_pct}>
                                        <CountUp
                                            key={rightPct}
                                            start={0}
                                            end={rightPct}
                                            decimals={Number.isInteger(rightPct) ? 0 : 1}
                                            duration={1.2}
                                        />
                                        %
                                    </span>
                                </div>
                                <ReactFitty
                                    maxSize={16}
                                    minSize={12}
                                    className={css.prediction_label}
                                    style={{
                                        left: predictionPosition,
                                        transform: "translateX(-50%)",
                                    }}
                                >
                                    {predictionLabel}
                                </ReactFitty>
                                <div style={{ textAlign: "center" }}>
                                    <button
                                        className={`${css.gamble_button} ${!hasChosen ? css.locked : ""}`}
                                        disabled={!hasChosen}
                                        onClick={handleStartMatch}
                                    >
                                        {stageLabel}
                                    </button>
                                    <PickPerksStrip
                                        stage={progressStageOf(modalContext)}
                                        bestOf={modalBestOf}
                                        knockout={isKnockoutContext(modalContext)}
                                        pickChance={hasChosen ? prediction.leftWinProbability : null}
                                    />
                                </div>
                            </>
                        );
                    })()}

                    {isPlayedModal &&
                        (() => {
                            const {
                                leftTeam: modalPlayedLeft,
                                rightTeam: modalPlayedRight,
                                displayLeft: modalDisplayScoreLeft,
                                displayRight: modalDisplayScoreRight,
                                winnerIsLeft,
                                winnerIsRight,
                                leftIsLoser,
                                rightIsLoser,
                                leftIsPick,
                                rightIsPick,
                            } = getPickOrientedModalView(
                                currentModalMatch,
                                isBo1Modal
                            );

                            const {
                                leftText: leftStakeText,
                                rightText: rightStakeText,
                            } = getMatchStakeText({
                                modalContext,
                                winnerIsLeft,
                                winnerIsRight
                            });

                            const isTieResult = !!currentModalMatch?.isTie;
                            const leftPickFailed = leftIsLoser || isTieResult;
                            const rightPickFailed = rightIsLoser || isTieResult;

                            const stage = modalContext?.stage;
                            const isGrandFinal = progressStageOf(modalContext) === "gf";
                            const opsMain = isOpsEvent(modalContext?.type) && opsEventOf(modalContext.type).main ? opsEventOf(modalContext.type) : null;
                            const isFivefoldMain = modalContext?.type === "pemGroup" && modalContext?.group === FM_GROUP;
                            const isThirdPlace = stage === "thirdPlace" || ((modalContext?.type === "swcMain" || modalContext?.type === "ewcMain" || modalContext?.type === "pmsFinal" || modalContext?.type === "pmWorld" || opsMain) && stage === "tp");

                            const isTier15Qualifier = ["essCh", "lotusCh", "pmsShowdown"].includes(modalContext?.type);

                            const stakeKind = modalContext?.kind;
                            const stakeType = modalContext?.type;
                            const stakeMedal =
                                stakeKind === "cst" || stakeKind === "gcc" || stakeType === "ecl" || stakeType === "skyline" || stakeType === "pgxIm" || isTier15Qualifier
                                    ? null
                                    : medalVariantOf(
                                          stakeKind === "gpl" ? { event: "gpl" }
                                          : stakeKind === "pbs" ? { event: "pbs" }
                                          : stakeType === "ewcMain" ? { event: "ewc" }
                                          : stakeType === "pmsFinal" || stakeType === "pmWorld" ? { event: stakeType }
                                          : stakeType === "swcMain" ? { event: "swc" }
                                          : stakeType === "essFin" ? { event: "ess" }
                                          : stakeKind === "pgx" ? { event: "pgxGm" }
                                          : opsMain ? { event: stakeType }
                                          : isFivefoldMain ? { event: "main", type: FIVEFOLD_MASTERS_TYPE_ID }
                                          : isPemMainPlayoffsKind(stakeKind) ? { event: "main", type: stakeKind === "nightfall" ? NIGHTFALL_MASTERS_TYPE_ID : stakeKind === "pemBig" ? PEM_BIG_TYPE_ID : PEM_SMALL_TYPE_ID }
                                          : { event: null, number: officialNumber }
                                      );

                            const labelFlag = (team, badge) => {
                                const flag = <CountryFlag team={team} size={14} style={{ position: "absolute", right: "100%", top: "50%", translate: "-3px -50%", transition: "none" }} />;
                                return badge ? React.cloneElement(badge, { style: { ...badge.props.style, position: "relative" } }, flag, badge.props.children) : flag;
                            };

                            const getPlacementBadge = (isWinner, isLoser) => {
                                if (isWinner && ((isTier15Qualifier && stage === "sf") || (modalContext?.type === "pgxIm" && isGrandFinal))) {
                                    return (
                                        <span style={{ marginLeft: '-24px', marginRight: '4px', color: '#2e2f42' }}>
                                            <Tier15Medal />+
                                        </span>
                                    );
                                }

                                if (isGrandFinal) {
                                    if (isWinner && (modalContext?.kind === "cst" || modalContext?.kind === "gcc" || modalContext?.type === "ecl" || modalContext?.type === "skyline")) {
                                        return (
                                            <span style={{ marginLeft: '-36px', marginRight: '4px', color: '#2e2f42' }}>
                                                <PlaceMedal place={1} />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.kind === "gpl") {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                <GplTrophy />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.kind === "pbs") {
                                        return (
                                            <span style={{ marginLeft: '-24px', marginRight: '4px', color: '#2e2f42' }}>
                                                <PbsTrophy />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.type === "ewcMain") {
                                        return (
                                            <span style={{ marginLeft: '-24px', marginRight: '4px', color: '#2e2f42' }}>
                                                <EwcTrophy keyColor={currentModalMatch?.slotA?.id === currentModalMatch?.winnerTeamId ? currentModalMatch?.slotA?.color : currentModalMatch?.slotB?.color} />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && (modalContext?.type === "pmsFinal" || modalContext?.type === "pmWorld")) {
                                        return (
                                            <span style={{ marginLeft: '-24px', marginRight: '4px', color: '#2e2f42' }}>
                                                {modalContext.type === "pmWorld" ? <PremierWorldTrophy /> : <PremierSeasonTrophy />}+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.type === "swcMain") {
                                        return (
                                            <span style={{ marginLeft: '-24px', marginRight: '4px', color: '#2e2f42' }}>
                                                <SwcTrophy />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.type === "essFin") {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                <EssTrophy />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && modalContext?.kind === "pgx") {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                <PgxTrophy />+
                                            </span>
                                        );
                                    }
                                    if (isWinner && (opsMain || isFivefoldMain)) {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                {opsMain ? <OpsEventTrophy type={opsMain.typeId} /> : <FivefoldTrophy />}+
                                            </span>
                                        );
                                    }
                                    if (isWinner && isPemMainPlayoffsKind(modalContext?.kind)) {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                <PemSeriesTrophy type={modalContext.kind === "nightfall" ? NIGHTFALL_MASTERS_TYPE_ID : modalContext.kind === "pemBig" ? PEM_BIG_TYPE_ID : PEM_SMALL_TYPE_ID} />+
                                            </span>
                                        );
                                    }
                                    if (isWinner) {
                                        return (
                                            <span style={{ marginLeft: '-28px', marginRight: '4px', color: '#2e2f42' }}>
                                                <OfficialEditionTrophy number={officialNumber} style={{ color: '#2e2f42' }} />+
                                            </span>
                                        );
                                    }
                                    if (isLoser) {
                                        return (
                                            <span style={{ marginLeft: '-36px', marginRight: '4px', color: '#2e2f42' }}>
                                                <PlaceMedal place={2} variant={stakeMedal} />+
                                            </span>
                                        );
                                    }
                                }

                                if ((isThirdPlace && isWinner) || ((modalContext?.type === "ecl" || modalContext?.type === "essFin" || modalContext?.type === "sdClash" || modalContext?.type === "pgxIm" || isFivefoldMain) && stage === "cf" && isLoser) || (isTier15Qualifier && stage === "sf" && isLoser)) {
                                    return (
                                        <span style={{ marginLeft: '-36px', marginRight: '4px', color: '#2e2f42' }}>
                                            <PlaceMedal place={3} variant={stakeMedal} />+
                                        </span>
                                    );
                                }

                                return null;
                            };

                            const leftStreakAfter = readUnbeatenStreak(
                                currentModalMatch?.statsMeta?.after?.[modalPlayedLeft?.id]
                            );
                            const rightStreakAfter = readUnbeatenStreak(
                                currentModalMatch?.statsMeta?.after?.[modalPlayedRight?.id]
                            );
                            const leftStreakBefore = readUnbeatenStreak(
                                currentModalMatch?.statsMeta?.before?.[modalPlayedLeft?.id]
                            );
                            const rightStreakBefore = readUnbeatenStreak(
                                currentModalMatch?.statsMeta?.before?.[modalPlayedRight?.id]
                            );

                            const renderStreakFire = (side) => {
                                const value = side === "left" ? leftStreakAfter : rightStreakAfter;
                                const before = side === "left" ? leftStreakBefore : rightStreakBefore;
                                const lost = !(value > 0) && before > 0;
                                if (!(value > 0) && !lost) return null;

                                return (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            zIndex: 2,
                                            pointerEvents: "none",
                                            ...(side === "left" ? { right: "77%" } : { left: "77%" }),
                                        }}
                                    >
                                        {lost ? (
                                            <LostStreakFire value={before} size={STREAK_FIRE_MODAL_SIZE} />
                                        ) : (
                                            <UnbeatenStreakFire value={value} size={STREAK_FIRE_MODAL_SIZE} />
                                        )}
                                    </div>
                                );
                            };

                            return (
                                <>
                                    <div className={css.finishedMatchReview}>
                                        <div
                                            style={{ marginBottom: isBo1Modal ? 0 : "10px" }}
                                            className={css.match_modal_row}
                                        >
                                            <PlacingsColumns items={placingItems.left} side="left" layout={placingsLayout} />
                                            {renderStreakFire("left")}
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    top: "50%",
                                                    right: "84.5%",
                                                    width: 260,
                                                    height: 120,
                                                    borderRadius: "50%",
                                                    transform: "translate(50%, -50%)",
                                                    background: winnerIsLeft ? "#91ffc1" : "#ff9191",
                                                    boxShadow: winnerIsLeft ? "0 0 32px 8px #91ffc1" : "0 0 32px 8px #ff9191",
                                                    filter: "blur(42px)",
                                                    opacity: isTieResult ? 0 : 0.75,
                                                    zIndex: 1,
                                                    pointerEvents: "none",
                                                }}
                                            />
                                            <div
                                                className={css.modal_team_btn}
                                                style={{
                                                    flex: 1,
                                                    pointerEvents: "none",
                                                }}
                                            >
                                                {withPbsTags(modalPlayedLeft, withPotBadge(modalPlayedLeft, (
                                                    <TeamCircle team={modalPlayedLeft} showRating beforeRatingValue={currentModalMatch?.ratingMeta?.before?.[modalPlayedLeft?.id]?.points} ratingValue={(currentModalMatch?.ratingMeta?.after?.[modalPlayedLeft?.id]?.points ?? (teamRatings[modalPlayedLeft?.id] ?? 0)) + pbsBonusOf(modalPlayedLeft?.id)} specialStyle={{ width: '64px', height: '64px', border: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '3px solid #7d2e2e' : '3px solid #2e7d32' : '3px solid #999', boxShadow: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '0 0 8px 2px #7d2e2e' : '0 0 8px 2px #2e7d32' : 'none', zIndex: 2 }} />
                                                )), true)}
                                                <span className={css.modal_team_label}>
                                                    {(() => {
                                                        const meta = currentModalMatch?.ratingMeta;
                                                        const id = modalPlayedLeft?.id;
                                                        const afterRank = meta?.after?.[id]?.rank ?? (rankById[id] ?? 64);
                                                        const beforeRank = meta?.before?.[id]?.rank ?? afterRank;
                                                        const deltaPlaces = beforeRank - afterRank;
                                                        const afterPoints = meta?.after?.[id]?.points ?? (teamRatings[id] ?? 0);
                                                        const beforePoints = meta?.before?.[id]?.points ?? afterPoints;
                                                        const deltaPoints = afterPoints - beforePoints;

                                                        const placementColor = placementColors[afterRank] || "#ffffff";

                                                        const rankSticker = () => {
                                                            return (
                                                                <span style={{ color: placementColor }}>
                                                                    {formatOrdinal(afterRank)}
                                                                </span>
                                                            );
                                                        };

                                                        return (
                                                            <>
                                                                <span style={{ top: '-60px', right: "-6px", zIndex: 3, width: 'max-content' }} className={css.finished_modal_team_placing}>
                                                                    {deltaPlaces !== 0 && (
                                                                        <span
                                                                            style={{
                                                                                color: deltaPlaces > 0 ? "#2e7d32" : "red",
                                                                                fontWeight: 900,
                                                                                marginRight: "-2px",
                                                                                display: "inline-flex",
                                                                                alignItems: "center",
                                                                                gap: "2px",
                                                                            }}
                                                                        >
                                                                            {deltaPlaces > 0 ? (
                                                                                <>
                                                                                    <span style={{ marginRight: "-4px" }}>{deltaPlaces}</span>
                                                                                    <MdOutlineKeyboardDoubleArrowUp />
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <span style={{ marginRight: "-4px" }}>{Math.abs(deltaPlaces)}</span>
                                                                                    <MdOutlineKeyboardDoubleArrowDown />
                                                                                </>
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '0 0 8px red' : '0 0 8px #2e7d32' : '0 0 4px #000' }}>
                                                                        {rankSticker()}
                                                                    </span>
                                                                </span>
                                                                <FinishedTeamLabel>
                                                                    {labelFlag(modalPlayedLeft, getPlacementBadge(winnerIsLeft, leftIsLoser))}
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '0 0 8px red' : '0 0 8px #2e7d32' : '0 0 4px #000' }}>
                                                                        {modalPlayedLeft?.name}
                                                                        {leftStakeText === "path ends here, for now!" || leftStakeText === "second place is still wonderful!" ? "'s" : ""}
                                                                    </span>
                                                                    {deltaPoints !== 0 && (
                                                                        <span style={{ color: deltaPoints > 0 ? "#2e7d32" : "red", fontWeight: 900, marginLeft: '4px' }}>
                                                                            {deltaPoints > 0 ? `+${deltaPoints}p` : `${deltaPoints}p`}
                                                                        </span>
                                                                    )}
                                                                    {pbsBonusOf(id) > 0 && (
                                                                        <span className={css.pbs_bonus_points} title={`Bounty bonus: the final bounty divided by 4 (${pbsBonusOf(id)} points on top)`}>
                                                                            <BountyGem size={11} />+{pbsBonusOf(id)}p
                                                                        </span>
                                                                    )}
                                                                </FinishedTeamLabel>
                                                            </>
                                                        );
                                                    })()}
                                                </span>
                                            </div>

                                            <div className={css.modal_vs}>
                                                <span data-score={modalDisplayScoreLeft}
                                                    style={{
                                                        color: isTieResult || modalDisplayScoreLeft === modalDisplayScoreRight
                                                            ? "#5a5a5a"
                                                            : winnerIsLeft
                                                                ? "#2e7d32"
                                                                : "red",
                                                        fontWeight: 800,
                                                        fontStyle: "italic",
                                                        position: "absolute",
                                                        display: "inline-block",
                                                        paddingRight: "8px",
                                                        right: "25px",
                                                        top: "-18px",
                                                        zIndex: 1,
                                                        fontSize: 36,

                                                        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 65%, black 100%)",
                                                        maskImage: "linear-gradient(to right, transparent 0%, black 65%, black 100%)",
                                                    }}
                                                    className={
                                                        isTieResult || modalDisplayScoreLeft === modalDisplayScoreRight
                                                            ? css.swissTieScoreShadow
                                                            : winnerIsLeft
                                                                ? css.swissWinnerScoreShadow
                                                                : css.swissLoserScoreShadow
                                                    }
                                                >
                                                    {modalDisplayScoreLeft}
                                                </span>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        justifyContent: "center",
                                                        alignItems: "center",
                                                        gap: 4,
                                                        marginTop: -1.5,
                                                        marginLeft: 2
                                                    }}
                                                >
                                                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#2e2f42" }}></div>
                                                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#2e2f42" }}></div>
                                                </div>
                                                <span data-score={modalDisplayScoreRight}
                                                    style={{
                                                        color: isTieResult || modalDisplayScoreLeft === modalDisplayScoreRight
                                                            ? "#5a5a5a"
                                                            : winnerIsRight
                                                                ? "#2e7d32"
                                                                : "red",
                                                        fontWeight: 800,
                                                        fontStyle: "italic",
                                                        position: "absolute",
                                                        display: "inline-block",
                                                        paddingLeft: "4px",
                                                        left: "28px",
                                                        top: "-18px",
                                                        zIndex: 1,
                                                        fontSize: 36,

                                                        WebkitMaskImage: "linear-gradient(to left, transparent 0%, black 65%, black 100%)",
                                                        maskImage: "linear-gradient(to left, transparent 0%, black 65%, black 100%)",
                                                    }}
                                                    className={
                                                        isTieResult || modalDisplayScoreLeft === modalDisplayScoreRight
                                                            ? css.swissTieScoreShadow
                                                            : winnerIsRight
                                                                ? css.swissWinnerScoreShadow
                                                                : css.swissLoserScoreShadow
                                                    }
                                                >
                                                    {modalDisplayScoreRight}
                                                </span>
                                            </div>

                                            <div
                                                className={css.modal_team_btn}
                                                style={{
                                                    flex: 1,
                                                    pointerEvents: "none",
                                                }}
                                            >
                                                {withPbsTags(modalPlayedRight, withPotBadge(modalPlayedRight, (
                                                    <TeamCircle team={modalPlayedRight} showRating beforeRatingValue={currentModalMatch?.ratingMeta?.before?.[modalPlayedRight?.id]?.points} ratingValue={(currentModalMatch?.ratingMeta?.after?.[modalPlayedRight?.id]?.points ?? (teamRatings[modalPlayedRight?.id] ?? 0)) + pbsBonusOf(modalPlayedRight?.id)} specialStyle={{ width: '64px', height: '64px', border: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '3px solid #7d2e2e' : '3px solid #2e7d32' : '3px solid #999', boxShadow: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '0 0 8px 2px #7d2e2e' : '0 0 8px 2px #2e7d32' : 'none', zIndex: 2 }} />
                                                )), true)}
                                                <span>
                                                    {(() => {
                                                        const meta = currentModalMatch?.ratingMeta;
                                                        const id = modalPlayedRight?.id;
                                                        const afterRank = meta?.after?.[id]?.rank ?? (rankById[id] ?? 64);
                                                        const beforeRank = meta?.before?.[id]?.rank ?? afterRank;
                                                        const deltaPlaces = beforeRank - afterRank;
                                                        const afterPoints = meta?.after?.[id]?.points ?? (teamRatings[id] ?? 0);
                                                        const beforePoints = meta?.before?.[id]?.points ?? afterPoints;
                                                        const deltaPoints = afterPoints - beforePoints;

                                                        const placementColor = placementColors[afterRank] || "#ffffff";

                                                        const rankSticker = () => {
                                                            return (
                                                                <span style={{ color: placementColor }}>
                                                                    {formatOrdinal(afterRank)}
                                                                </span>
                                                            );
                                                        };

                                                        return (
                                                            <>
                                                                <span style={{ top: '12%', zIndex: 3, width: 'max-content' }} className={css.finished_modal_team_placing}>
                                                                    {deltaPlaces !== 0 && (
                                                                        <span
                                                                            style={{
                                                                                color: deltaPlaces > 0 ? "#2e7d32" : "red",
                                                                                fontWeight: 900,
                                                                                marginRight: "-2px",
                                                                                display: "inline-flex",
                                                                                alignItems: "center",
                                                                                gap: "2px",
                                                                            }}
                                                                        >
                                                                            {deltaPlaces > 0 ? (
                                                                                <>
                                                                                    <span style={{ marginRight: "-4px" }}>{deltaPlaces}</span>
                                                                                    <MdOutlineKeyboardDoubleArrowUp />
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <span style={{ marginRight: "-4px" }}>{Math.abs(deltaPlaces)}</span>
                                                                                    <MdOutlineKeyboardDoubleArrowDown />
                                                                                </>
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '0 0 8px 2px red' : '0 0 8px 2px #2e7d32' : '0 0 4px #000' }}>
                                                                        {rankSticker()}
                                                                    </span>
                                                                </span>
                                                                <FinishedTeamLabel>
                                                                    {labelFlag(modalPlayedRight, getPlacementBadge(winnerIsRight, rightIsLoser))}
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '0 0 8px 2px red' : '0 0 8px 2px #2e7d32' : '0 0 4px #000' }}>
                                                                        {modalPlayedRight?.name}
                                                                        {rightStakeText === "path ends here, for now!" || rightStakeText === "second place is still wonderful!" ? "'s" : ""}
                                                                    </span>
                                                                    {deltaPoints !== 0 && (
                                                                        <span style={{ color: deltaPoints > 0 ? "#2e7d32" : "red", fontWeight: 900, marginLeft: '4px' }}>
                                                                            {deltaPoints > 0 ? `+${deltaPoints}p` : `${deltaPoints}p`}
                                                                        </span>
                                                                    )}
                                                                    {pbsBonusOf(id) > 0 && (
                                                                        <span className={css.pbs_bonus_points} title={`Bounty bonus: the final bounty divided by 4 (${pbsBonusOf(id)} points on top)`}>
                                                                            <BountyGem size={11} />+{pbsBonusOf(id)}p
                                                                        </span>
                                                                    )}
                                                                </FinishedTeamLabel>
                                                            </>
                                                        );
                                                    })()}
                                                </span>
                                            </div>
                                            <PlacingsColumns items={placingItems.right} side="right" layout={placingsLayout} />
                                            {renderStreakFire("right")}
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    top: "50%",
                                                    left: "32.5%",
                                                    width: 260,
                                                    height: 120,
                                                    borderRadius: "50%",
                                                    transform: "translate(50%, -50%)",
                                                    background: winnerIsRight ? "#91ffc1" : "#ff9191",
                                                    boxShadow: winnerIsRight ? "0 0 32px 8px #91ffc1" : "0 0 32px 8px #ff9191",
                                                    filter: "blur(42px)",
                                                    opacity: isTieResult ? 0 : 0.75,
                                                    zIndex: 1,
                                                    pointerEvents: "none",
                                                }}
                                            />
                                        </div>
                                        {leftStakeText && (
                                            <div
                                                style={{
                                                    position: "relative",
                                                    zIndex: 2,
                                                    marginTop: modalPbs?.meta?.bountyBonus ? "-8px" : "-24px",
                                                    marginBottom: "8px",
                                                    marginLeft: "48px",
                                                    fontSize: "13px",
                                                    fontWeight: 700,
                                                    textShadow: `
                                                                    0 0 3px ${modalPlayedLeft?.color},
                                                                    0 0 7px ${modalPlayedLeft?.color}66,
                                                                    0 1px 3px rgba(0,0,0,0.4)
                                                                `,
                                                    color: "#ffffff",
                                                    width: '216.8px',
                                                    height: 'auto',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {leftStakeText}
                                            </div>
                                        )}
                                        {rightStakeText && (
                                            <div
                                                style={{
                                                    position: "relative",
                                                    zIndex: 2,
                                                    marginTop: "-28px",
                                                    marginBottom: "8px",
                                                    marginLeft: "260px",
                                                    fontSize: "13px",
                                                    fontWeight: 700,
                                                    textShadow: `
                                                                    0 0 3px ${modalPlayedRight?.color},
                                                                    0 0 7px ${modalPlayedRight?.color}66,
                                                                    0 1px 3px rgba(0,0,0,0.4)
                                                                `,
                                                    color: "#ffffff",
                                                    width: '216.8px',
                                                    height: 'auto',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {rightStakeText}
                                            </div>
                                        )}
                                        <MatchMultiplierStrip match={currentModalMatch} leftTeam={modalPlayedLeft} rightTeam={modalPlayedRight} />
                                    </div>

                                    <>
                                        {(() => {
                                            const historyMatch = currentModalMatch;
                                            const history = historyMatch?.setHistory ?? [];
                                            if (!history.length) {
                                                return <p className={css.info_text}>No set history stored for this match.</p>;
                                            }

                                            const leftColor = modalPlayedLeft?.color || "#2e7d32";
                                            const rightColor = modalPlayedRight?.color || "red";

                                            const InfoIcon = ({
                                                title,
                                                children,
                                                trigger = "hover",
                                                customLeft = "50%"
                                            }) => {
                                                const [open, setOpen] = useState(false);

                                                return (
                                                    <div
                                                        style={{
                                                            position: "relative",
                                                            display: "flex",
                                                        }}
                                                        onMouseEnter={
                                                            trigger === "hover"
                                                                ? () => setOpen(true)
                                                                : undefined
                                                        }
                                                        onMouseLeave={
                                                            trigger === "hover"
                                                                ? () => setOpen(false)
                                                                : undefined
                                                        }
                                                        onClick={
                                                            trigger === "click"
                                                                ? (e) => {
                                                                    e.stopPropagation();
                                                                    setOpen((prev) => !prev);
                                                                }
                                                                : undefined
                                                        }
                                                    >
                                                        <FaCircleInfo
                                                            size={11}
                                                            style={{
                                                                color: "Highlight",
                                                                cursor: trigger === "click" ? "pointer" : "default",
                                                            }}
                                                        />

                                                        {open && (
                                                            <motion.div
                                                                initial={{ opacity: 0 }}
                                                                animate={{ opacity: 1 }}
                                                                exit={{ opacity: 0 }}
                                                                transition={{ duration: 0.15 }}
                                                                onClick={(e) => e.stopPropagation()}
                                                                style={{
                                                                    position: "absolute",
                                                                    bottom: "calc(100% + 8px)",
                                                                    left: customLeft,
                                                                    transform: "translateX(-50%)",
                                                                    background: "#fff",
                                                                    color: "#2e2f42",
                                                                    boxShadow: "0 2px 10px rgba(0,0,0,.2)",
                                                                    padding: "6px 10px",
                                                                    borderRadius: 6,
                                                                    whiteSpace: "nowrap",
                                                                    zIndex: 9999,
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                {title && (
                                                                    <>
                                                                        <span>{title}</span>
                                                                        <br />
                                                                    </>
                                                                )}

                                                                {children}
                                                            </motion.div>
                                                        )}
                                                    </div>
                                                );
                                            };

                                            return (
                                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className={css.seriesSummary} style={{ fontSize: 13, display: "flex", alignItems: "center", width: 'max-content', margin: '0 auto' }} >
                                                    <ul
                                                        className={css.seriesSummaryList}
                                                        style={{
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            gap: "6px",
                                                        }}
                                                    >
                                                        {history.map(
                                                            ({
                                                                set,
                                                                wins,
                                                                losses,
                                                                won,
                                                                headStart = false,
                                                                headStartLabel = "Advantage",
                                                                tie = false,
                                                                firstHalfLeft,
                                                                firstHalfRight,
                                                                extendedRounds = {
                                                                    firstHalf: null,
                                                                    secondHalf: null,
                                                                    overtimes: [],
                                                                },
                                                            }) => {
                                                                const isDecider = set === modalBestOf;
                                                                const label = isDecider ? "Decider" : `Set ${set}`;

                                                                if (headStart) {
                                                                    const scoreFor = (value, color, glow, opacity) => (
                                                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "60px" }}>
                                                                            <span className={css.round_text} style={{ opacity, height: "42px", marginTop: "1px" }}>
                                                                                <span style={{ color, fontSize: "36px", textShadow: glow ? `0 0 6px ${color}, 0 0 14px ${color}66, 0 2px 6px rgba(0,0,0,0.4)` : "none" }}>{value}</span>
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                    return (
                                                                        <li key={set} className={css.seriesSummaryItem} style={{ display: "flex", flexDirection: "row", justifyContent: "center", alignItems: "flex-start", gap: "36px" }}>
                                                                            {scoreFor(wins, leftColor, won, won ? 1 : 0.4)}
                                                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "160px" }}>
                                                                                <button
                                                                                    type="button"
                                                                                    className={css.gamble_button}
                                                                                    style={{ fontSize: "inherit", lineHeight: 1.1, padding: "1px 1px" }}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSetIndex(set - 1);
                                                                                    }}
                                                                                >
                                                                                    <span className={css.info_text} style={{ fontWeight: 600, color: "#ffffff" }}>
                                                                                        {label}
                                                                                    </span>
                                                                                </button>
                                                                                <span style={{ fontSize: "15px", textAlign: "center", marginTop: "2px", whiteSpace: "nowrap" }} className={css.vs}>
                                                                                    {headStartLabel}
                                                                                </span>
                                                                            </div>
                                                                            {scoreFor(losses, rightColor, !won, won ? 0.4 : 1)}
                                                                        </li>
                                                                    );
                                                                }

                                                                const leftGlow = won && !tie;
                                                                const rightGlow = !won && !tie;

                                                                const leftOpacity = won || tie ? 1 : 0.4;
                                                                const rightOpacity = won && !tie ? 0.4 : 1;

                                                                const isATie = wins === losses;

                                                                const winnerCount = won ? wins : losses;

                                                                const finalCount = isATie ? winnerCount + 1 : winnerCount;

                                                                const overtimeCount = Math.max(
                                                                    0,
                                                                    Math.floor((finalCount - 13) / 3)
                                                                );

                                                                const hasOvertime = overtimeCount > 0;

                                                                const leftAttempts = extendedRounds?.penalties?.leftResults.length ?? 0;
                                                                const rightAttempts = extendedRounds?.penalties?.rightResults.length ?? 0;

                                                                const leftOtExtendedRounds =
                                                                    extendedRounds.overtimes.filter(
                                                                        (x) => x.winner === "left"
                                                                    );

                                                                const rightOtExtendedRounds =
                                                                    extendedRounds.overtimes.filter(
                                                                        (x) => x.winner === "right"
                                                                    );

                                                                const leftOtLabels =
                                                                    leftOtExtendedRounds.map((x) =>
                                                                        getOvertimeShortLabel(x.overtime)
                                                                    );

                                                                const rightOtLabels =
                                                                    rightOtExtendedRounds.map((x) =>
                                                                        getOvertimeShortLabel(x.overtime)
                                                                    );

                                                                const showLeftCheck =
                                                                    leftOtExtendedRounds.length === 1 &&
                                                                    rightOtExtendedRounds.length === 0;

                                                                const showLeftInfo =
                                                                    !showLeftCheck &&
                                                                    leftOtExtendedRounds.length > 0;

                                                                const showRightCheck =
                                                                    rightOtExtendedRounds.length === 1 &&
                                                                    leftOtExtendedRounds.length === 0;

                                                                const showRightInfo =
                                                                    !showRightCheck &&
                                                                    rightOtExtendedRounds.length > 0;

                                                                const formatRoundsCount = () => {
                                                                    const lastDigit = totalRounds % 10;

                                                                    return lastDigit === 1 ? "Round" : "Rounds";
                                                                };

                                                                const otLeft = hasOvertime
                                                                    ? Math.max(0, wins - 12)
                                                                    : null;

                                                                const otRight = hasOvertime
                                                                    ? Math.max(0, losses - 12)
                                                                    : null;

                                                                const secondHalfLeft =
                                                                    (hasOvertime ? wins - otLeft : wins) -
                                                                    firstHalfLeft;

                                                                const secondHalfRight =
                                                                    (hasOvertime ? losses - otRight : losses) -
                                                                    firstHalfRight;

                                                                const extendedRoundLeftScore =
                                                                    (extendedRounds.firstHalf === "left" ? 1 : 0) +
                                                                    (extendedRounds.secondHalf === "left" ? 1 : 0) +
                                                                    leftOtExtendedRounds.length;

                                                                const extendedRoundRightScore =
                                                                    (extendedRounds.firstHalf === "right" ? 1 : 0) +
                                                                    (extendedRounds.secondHalf === "right" ? 1 : 0) +
                                                                    rightOtExtendedRounds.length;

                                                                const hasExtendedRounds = isATie && !tie &&
                                                                    extendedRoundLeftScore + extendedRoundRightScore > 0;

                                                                const totalRounds = wins + losses;

                                                                const getHalfStyleLeft = (leftScore, rightScore) => {
                                                                    if (leftScore === rightScore) {
                                                                        return {
                                                                            opacity: 1
                                                                        };
                                                                    }

                                                                    return {
                                                                        opacity: leftScore > rightScore ? 1 : 0.6,
                                                                        textShadow:
                                                                            leftScore > rightScore
                                                                                ? `
                                                                                                0 0 3px ${leftColor},
                                                                                                0 0 6px ${leftColor}55
                                                                                            `
                                                                                : "none",
                                                                    };
                                                                };

                                                                const getHalfStyleRight = (rightScore, leftScore) => {
                                                                    if (rightScore === leftScore) {
                                                                        return {
                                                                            opacity: 1
                                                                        };
                                                                    }

                                                                    return {
                                                                        opacity: rightScore > leftScore ? 1 : 0.6,
                                                                        textShadow:
                                                                            rightScore > leftScore
                                                                                ? `
                                                                                                0 0 3px ${rightColor},
                                                                                                0 0 6px ${rightColor}55
                                                                                            `
                                                                                : "none",
                                                                    };
                                                                };

                                                                const erLeftStyle = hasExtendedRounds
                                                                    ? getHalfStyleLeft(
                                                                        extendedRoundLeftScore,
                                                                        extendedRoundRightScore
                                                                    )
                                                                    : null;

                                                                const erRightStyle = hasExtendedRounds
                                                                    ? getHalfStyleRight(
                                                                        extendedRoundRightScore,
                                                                        extendedRoundLeftScore
                                                                    )
                                                                    : null;

                                                                const firstHalfLeftStyle = getHalfStyleLeft(
                                                                    firstHalfLeft,
                                                                    firstHalfRight
                                                                );

                                                                const firstHalfRightStyle = getHalfStyleRight(
                                                                    firstHalfRight,
                                                                    firstHalfLeft
                                                                );

                                                                const secondHalfLeftStyle = getHalfStyleLeft(
                                                                    secondHalfLeft,
                                                                    secondHalfRight
                                                                );

                                                                const secondHalfRightStyle = getHalfStyleRight(
                                                                    secondHalfRight,
                                                                    secondHalfLeft
                                                                );

                                                                const otLeftStyle = hasOvertime
                                                                    ? getHalfStyleLeft(otLeft, otRight)
                                                                    : null;

                                                                const otRightStyle = hasOvertime
                                                                    ? getHalfStyleRight(otRight, otLeft)
                                                                    : null;

                                                                const completedSuddenDeathPairs = Math.min(
                                                                    Math.max(0, leftAttempts - 5),
                                                                    Math.max(0, rightAttempts - 5)
                                                                );

                                                                const totalAttempts = Math.min(leftAttempts, rightAttempts);

                                                                const hasUnequalAttempts = leftAttempts !== rightAttempts;

                                                                const leaderTeam =
                                                                    leftAttempts > rightAttempts
                                                                        ? modalPlayedLeft
                                                                        : modalPlayedRight;

                                                                const leaderAttempts = Math.max(leftAttempts, rightAttempts);

                                                                const modalAttemptsToDisplay =
                                                                    PENALTY_DISPLAY_CIRCLES + completedSuddenDeathPairs;

                                                                const pensLeftStyle = extendedRounds?.penalties
                                                                    ? getHalfStyleLeft(extendedRounds?.penalties.leftScore, extendedRounds?.penalties.rightScore)
                                                                    : null;

                                                                const pensRightStyle = extendedRounds?.penalties
                                                                    ? getHalfStyleRight(extendedRounds?.penalties.rightScore, extendedRounds?.penalties.leftScore)
                                                                    : null;

                                                                const pensLeftWon =
                                                                    extendedRounds?.penalties &&
                                                                    extendedRounds.penalties.leftScore >
                                                                    extendedRounds.penalties.rightScore;

                                                                const pensRightWon =
                                                                    extendedRounds?.penalties &&
                                                                    extendedRounds.penalties.rightScore >
                                                                    extendedRounds.penalties.leftScore;

                                                                return (
                                                                    <li
                                                                        key={set}
                                                                        className={css.seriesSummaryItem}
                                                                        style={{
                                                                            display: "flex",
                                                                            flexDirection: "row",
                                                                            justifyContent: "center",
                                                                            alignItems: "flex-start",
                                                                            gap: "36px"
                                                                        }}
                                                                    >
                                                                        <div
                                                                            style={{
                                                                                display: "flex",
                                                                                flexDirection: "column",
                                                                                alignItems: "center",
                                                                                minWidth: "60px",
                                                                            }}
                                                                        >
                                                                            {!isBo1Modal && (
                                                                                <span
                                                                                    className={css.round_text}
                                                                                    style={{ opacity: leftOpacity, height: "42px", marginTop: "1px" }}
                                                                                >
                                                                                    <CountUp
                                                                                        start={Math.max(wins - 1, 0)}
                                                                                        end={wins}
                                                                                        duration={1}
                                                                                        style={{
                                                                                            color: leftColor,
                                                                                            fontSize: "36px",
                                                                                            textShadow: leftGlow
                                                                                                ? `
                                                                                                            0 0 6px ${leftColor},
                                                                                                            0 0 14px ${leftColor}66,
                                                                                                            0 2px 6px rgba(0,0,0,0.4)
                                                                                                        `
                                                                                                : "none",
                                                                                        }}
                                                                                    />
                                                                                </span>
                                                                            )}

                                                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: isBo1Modal ? "26px" : "0px" }}>
                                                                                <span
                                                                                    className={css.info_text}
                                                                                    style={{
                                                                                        fontSize: isBo1Modal ? "14px" : "12px",
                                                                                        color: leftColor,
                                                                                        opacity: firstHalfLeftStyle.opacity,
                                                                                        textShadow: firstHalfLeftStyle.textShadow,
                                                                                        height: isBo1Modal ? "17px" : "16px"
                                                                                    }}
                                                                                >
                                                                                    {firstHalfLeft}
                                                                                </span>

                                                                                <span
                                                                                    className={css.info_text}
                                                                                    style={{
                                                                                        fontSize: isBo1Modal ? "14px" : "12px",
                                                                                        color: leftColor,
                                                                                        opacity: secondHalfLeftStyle.opacity,
                                                                                        textShadow: secondHalfLeftStyle.textShadow,
                                                                                        height: isBo1Modal ? "17px" : "16px"
                                                                                    }}
                                                                                >
                                                                                    {secondHalfLeft}
                                                                                </span>

                                                                                {hasOvertime && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: leftColor,
                                                                                            opacity: otLeftStyle.opacity,
                                                                                            textShadow: otLeftStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px"
                                                                                        }}
                                                                                    >
                                                                                        {otLeft}
                                                                                    </span>
                                                                                )}

                                                                                {hasExtendedRounds && (
                                                                                    <div className={css.dashed_divider} style={{ zIndex: 3, width: "200%", marginTop: "2px", marginBottom: "2px", opacity: 0 }} />
                                                                                )}

                                                                                {hasExtendedRounds && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: leftColor,
                                                                                            opacity: erLeftStyle.opacity,
                                                                                            textShadow: erLeftStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px",
                                                                                        }}
                                                                                    >
                                                                                        {extendedRoundLeftScore}
                                                                                    </span>
                                                                                )}

                                                                                {extendedRounds?.penalties && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: leftColor,
                                                                                            opacity: pensLeftStyle.opacity,
                                                                                            textShadow: pensLeftStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px"
                                                                                        }}
                                                                                    >
                                                                                        {extendedRounds.penalties.leftScore}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        <div
                                                                            style={{
                                                                                display: "flex",
                                                                                flexDirection: "column",
                                                                                alignItems: "center",
                                                                                minWidth: "160px",
                                                                            }}
                                                                        >
                                                                            {!isBo1Modal && (
                                                                                <button
                                                                                    type="button"
                                                                                    className={css.gamble_button}
                                                                                    style={{ fontSize: "inherit", lineHeight: 1.1, padding: "1px 1px" }}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSetIndex(set - 1);
                                                                                    }}
                                                                                >
                                                                                    <span className={css.info_text} style={{ fontWeight: 600, color: "#ffffff" }}>
                                                                                        {label}
                                                                                    </span>
                                                                                </button>
                                                                            )}

                                                                            {isBo1Modal ? (
                                                                                <button
                                                                                    type="button"
                                                                                    className={css.gamble_button}
                                                                                    style={{ fontSize: "inherit", lineHeight: 1.1, padding: "6px 12px", paddingBottom: "4.2px", marginTop: "-4px" }}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSetIndex(set - 1);
                                                                                    }}
                                                                                >
                                                                                    <span style={{ fontSize: "18px", textAlign: "center", color: "#ffffff" }} className={css.vs}>
                                                                                        {totalRounds} {formatRoundsCount()}
                                                                                    </span>
                                                                                </button>
                                                                            ) : (
                                                                                <span style={{ fontSize: "18px", textAlign: "center", marginTop: "-4px" }} className={css.vs}>
                                                                                    {totalRounds} {formatRoundsCount()}
                                                                                </span>
                                                                            )}

                                                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "0px", fontSize: isBo1Modal ? "12px" : "11px" }}>
                                                                                <div
                                                                                    style={{
                                                                                        display: "flex",
                                                                                        alignItems: "center",
                                                                                        gap: 4,
                                                                                        position: "relative"
                                                                                    }}
                                                                                >
                                                                                    <span style={{ position: 'absolute', right: "104%", top: "1px" }}>
                                                                                        {extendedRounds?.firstHalf === "left" && (
                                                                                            <FaCircleCheck
                                                                                                size={10}
                                                                                                color="#50ff50"
                                                                                            />
                                                                                        )}
                                                                                    </span>

                                                                                    <span className={css.info_text}>
                                                                                        1st Half
                                                                                    </span>

                                                                                    <span style={{ position: 'absolute', left: "109%", top: "1px" }}>
                                                                                        {extendedRounds?.firstHalf === "right" && (
                                                                                            <FaCircleCheck
                                                                                                size={10}
                                                                                                color="#50ff50"
                                                                                            />
                                                                                        )}
                                                                                    </span>
                                                                                </div>

                                                                                <div
                                                                                    style={{
                                                                                        display: "flex",
                                                                                        alignItems: "center",
                                                                                        gap: 4,
                                                                                        position: "relative"
                                                                                    }}
                                                                                >
                                                                                    <span style={{ position: 'absolute', right: "104%", top: "1px" }}>
                                                                                        {extendedRounds?.secondHalf === "left" && (
                                                                                            <FaCircleCheck
                                                                                                size={10}
                                                                                                color="#50ff50"
                                                                                            />
                                                                                        )}
                                                                                    </span>

                                                                                    <span className={css.info_text}>
                                                                                        2nd Half
                                                                                    </span>

                                                                                    <span style={{ position: 'absolute', left: "107%", top: "1px" }}>
                                                                                        {extendedRounds?.secondHalf === "right" && (
                                                                                            <FaCircleCheck
                                                                                                size={10}
                                                                                                color="#50ff50"
                                                                                            />
                                                                                        )}
                                                                                    </span>
                                                                                </div>

                                                                                {hasOvertime && (
                                                                                    <div
                                                                                        style={{
                                                                                            display: "flex",
                                                                                            alignItems: "center",
                                                                                            gap: 4,
                                                                                            position: "relative",
                                                                                        }}
                                                                                    >
                                                                                        <span
                                                                                            style={{
                                                                                                position: "absolute",
                                                                                                right: "107%",
                                                                                                top: showLeftCheck ? "1px" : "2.5px",
                                                                                            }}
                                                                                        >
                                                                                            {showLeftCheck ? (
                                                                                                <FaCircleCheck
                                                                                                    size={10}
                                                                                                    color="#50ff50"
                                                                                                />
                                                                                            ) : showLeftInfo ? (
                                                                                                <InfoIcon
                                                                                                    title={`Extended OT Round${leftOtLabels.length === 1 ? "" : "s"} taken in`}
                                                                                                >
                                                                                                    {(() => {
                                                                                                        const rows = [];

                                                                                                        for (let i = 0; i < leftOtLabels.length; i += 5) {
                                                                                                            rows.push(leftOtLabels.slice(i, i + 5));
                                                                                                        }

                                                                                                        return rows.map((row, rowIndex) => (
                                                                                                            <React.Fragment key={rowIndex}>
                                                                                                                {rowIndex > 0 && <br />}
                                                                                                                {row.map((label, index) => {
                                                                                                                    const lastRow = rowIndex === rows.length - 1;
                                                                                                                    const last = lastRow && index === row.length - 1;
                                                                                                                    const secondLast = lastRow && index === row.length - 2;

                                                                                                                    return (
                                                                                                                        <React.Fragment key={index}>
                                                                                                                            {index > 0 && !last && ", "}
                                                                                                                            <span style={{ fontWeight: 600 }}>
                                                                                                                                {label}
                                                                                                                            </span>
                                                                                                                            {secondLast && (
                                                                                                                                <span style={{ fontWeight: 500 }}>
                                                                                                                                    {" "}
                                                                                                                                    and{" "}
                                                                                                                                </span>
                                                                                                                            )}
                                                                                                                        </React.Fragment>
                                                                                                                    );
                                                                                                                })}
                                                                                                            </React.Fragment>
                                                                                                        ));
                                                                                                    })()}
                                                                                                </InfoIcon>
                                                                                            ) : null}
                                                                                        </span>

                                                                                        <span className={css.info_text}>
                                                                                            {getOvertimeShortLabel(overtimeCount)}
                                                                                        </span>

                                                                                        <span
                                                                                            style={{
                                                                                                position: "absolute",
                                                                                                left: "107%",
                                                                                                top: showRightCheck ? "1px" : "2.5px",
                                                                                            }}
                                                                                        >
                                                                                            {showRightCheck ? (
                                                                                                <FaCircleCheck
                                                                                                    size={10}
                                                                                                    color="#50ff50"
                                                                                                />
                                                                                            ) : showRightInfo ? (
                                                                                                <InfoIcon
                                                                                                    title={`Extended OT Round${rightOtLabels.length === 1 ? "" : "s"} taken in`}
                                                                                                >
                                                                                                    {(() => {
                                                                                                        const rows = [];

                                                                                                        for (let i = 0; i < rightOtLabels.length; i += 5) {
                                                                                                            rows.push(rightOtLabels.slice(i, i + 5));
                                                                                                        }

                                                                                                        return rows.map((row, rowIndex) => (
                                                                                                            <React.Fragment key={rowIndex}>
                                                                                                                {rowIndex > 0 && <br />}
                                                                                                                {row.map((label, index) => {
                                                                                                                    const lastRow = rowIndex === rows.length - 1;
                                                                                                                    const last = lastRow && index === row.length - 1;
                                                                                                                    const secondLast = lastRow && index === row.length - 2;

                                                                                                                    return (
                                                                                                                        <React.Fragment key={index}>
                                                                                                                            {index > 0 && !last && ", "}
                                                                                                                            <span style={{ fontWeight: 600 }}>
                                                                                                                                {label}
                                                                                                                            </span>
                                                                                                                            {secondLast && (
                                                                                                                                <span style={{ fontWeight: 500 }}>
                                                                                                                                    {" "}
                                                                                                                                    and{" "}
                                                                                                                                </span>
                                                                                                                            )}
                                                                                                                        </React.Fragment>
                                                                                                                    );
                                                                                                                })}
                                                                                                            </React.Fragment>
                                                                                                        ));
                                                                                                    })()}
                                                                                                </InfoIcon>
                                                                                            ) : null}
                                                                                        </span>
                                                                                    </div>
                                                                                )}
                                                                                {hasExtendedRounds && (
                                                                                    <div className={css.dashed_divider} style={{ zIndex: 3, width: "380%", marginTop: "2px", marginBottom: "2px", borderTop: "2px dashed #999" }} />
                                                                                )}
                                                                                {hasExtendedRounds && (
                                                                                    <div
                                                                                        style={{
                                                                                            display: "flex",
                                                                                            alignItems: "center",
                                                                                            gap: 4,
                                                                                            position: "relative",
                                                                                        }}
                                                                                    >
                                                                                        <span className={css.info_text}>
                                                                                            Extended Rounds
                                                                                        </span>
                                                                                    </div>
                                                                                )}
                                                                                {extendedRounds?.penalties && (
                                                                                    <div style={{ position: "relative" }}>
                                                                                        {pensLeftWon && (
                                                                                            <span
                                                                                                style={{
                                                                                                    position: "absolute",
                                                                                                    right: "107%",
                                                                                                    top: "2.5px",
                                                                                                }}
                                                                                            >
                                                                                                <InfoIcon
                                                                                                    title={
                                                                                                        hasUnequalAttempts ? (
                                                                                                            <>
                                                                                                                <strong>{totalAttempts} full attempts</strong> taken by both teams,
                                                                                                                <br />
                                                                                                                <strong>{leaderAttempts}</strong> taken by{" "}
                                                                                                                <span
                                                                                                                    style={{
                                                                                                                        color: leaderTeam.color,
                                                                                                                        fontWeight: 700,
                                                                                                                    }}
                                                                                                                >
                                                                                                                    Team {leaderTeam.name}
                                                                                                                </span>
                                                                                                            </>
                                                                                                        ) : (
                                                                                                            <>
                                                                                                                <strong>{totalAttempts} full attempts</strong> taken by both teams
                                                                                                            </>
                                                                                                        )
                                                                                                    }
                                                                                                    trigger="hover"
                                                                                                >
                                                                                                    <div
                                                                                                        style={{
                                                                                                            display: "flex",
                                                                                                            flexDirection: "column",
                                                                                                            alignItems: "start",
                                                                                                            gap: 6,
                                                                                                        }}
                                                                                                    >
                                                                                                        <div>
                                                                                                            <span
                                                                                                                style={{
                                                                                                                    color: modalPlayedLeft.color,
                                                                                                                    fontWeight: 800,
                                                                                                                    marginBottom: 4,
                                                                                                                }}
                                                                                                            >
                                                                                                                {modalPlayedLeft.name}
                                                                                                            </span>
                                                                                                            <PenaltyCircles
                                                                                                                compact
                                                                                                                resolved
                                                                                                                team="right"
                                                                                                                attemptsToDisplay={modalAttemptsToDisplay}
                                                                                                                results={extendedRounds.penalties.leftResults}
                                                                                                            />
                                                                                                        </div>

                                                                                                        <div>
                                                                                                            <span
                                                                                                                style={{
                                                                                                                    color: modalPlayedRight.color,
                                                                                                                    fontWeight: 800
                                                                                                                }}
                                                                                                            >
                                                                                                                {modalPlayedRight.name}
                                                                                                            </span>
                                                                                                            <PenaltyCircles
                                                                                                                compact
                                                                                                                resolved
                                                                                                                team="right"
                                                                                                                attemptsToDisplay={modalAttemptsToDisplay}
                                                                                                                results={extendedRounds.penalties.rightResults}
                                                                                                            />
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </InfoIcon>
                                                                                            </span>
                                                                                        )}

                                                                                        <span style={{ marginTop: !isBo1Modal ? "1px" : "0px", display: "inline-block" }} className={css.info_text}>
                                                                                            Penalties
                                                                                        </span>

                                                                                        {pensRightWon && (
                                                                                            <span
                                                                                                style={{
                                                                                                    position: "absolute",
                                                                                                    left: "107%",
                                                                                                    top: "2.5px",
                                                                                                }}
                                                                                            >
                                                                                                <InfoIcon
                                                                                                    title={
                                                                                                        hasUnequalAttempts ? (
                                                                                                            <>
                                                                                                                <strong>{totalAttempts} full attempts</strong> taken by both teams,
                                                                                                                <br />
                                                                                                                <strong>{leaderAttempts}</strong> taken by{" "}
                                                                                                                <span
                                                                                                                    style={{
                                                                                                                        color: leaderTeam.color,
                                                                                                                        fontWeight: 700,
                                                                                                                    }}
                                                                                                                >
                                                                                                                    Team {leaderTeam.name}
                                                                                                                </span>
                                                                                                            </>
                                                                                                        ) : (
                                                                                                            <>
                                                                                                                <strong>{totalAttempts} full attempts</strong> taken by both teams
                                                                                                            </>
                                                                                                        )
                                                                                                    }
                                                                                                    trigger="hover"
                                                                                                >
                                                                                                    <div
                                                                                                        style={{
                                                                                                            display: "flex",
                                                                                                            flexDirection: "column",
                                                                                                            alignItems: "start",
                                                                                                            gap: 6,
                                                                                                        }}
                                                                                                    >
                                                                                                        <div>
                                                                                                            <span
                                                                                                                style={{
                                                                                                                    color: modalPlayedLeft.color,
                                                                                                                    fontWeight: 800
                                                                                                                }}
                                                                                                            >
                                                                                                                {modalPlayedLeft.name}
                                                                                                            </span>
                                                                                                            <PenaltyCircles
                                                                                                                compact
                                                                                                                resolved
                                                                                                                team="right"
                                                                                                                attemptsToDisplay={modalAttemptsToDisplay}
                                                                                                                results={extendedRounds.penalties.leftResults}
                                                                                                            />
                                                                                                        </div>

                                                                                                        <div>
                                                                                                            <span
                                                                                                                style={{
                                                                                                                    color: modalPlayedRight.color,
                                                                                                                    fontWeight: 800,
                                                                                                                    marginBottom: 4,
                                                                                                                }}
                                                                                                            >
                                                                                                                {modalPlayedRight.name}
                                                                                                            </span>
                                                                                                            <PenaltyCircles
                                                                                                                compact
                                                                                                                resolved
                                                                                                                team="right"
                                                                                                                attemptsToDisplay={modalAttemptsToDisplay}
                                                                                                                results={extendedRounds.penalties.rightResults}
                                                                                                            />
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </InfoIcon>
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        <div
                                                                            style={{
                                                                                display: "flex",
                                                                                flexDirection: "column",
                                                                                alignItems: "center",
                                                                                minWidth: "60px",
                                                                            }}
                                                                        >
                                                                            {!isBo1Modal && (
                                                                                <span
                                                                                    className={css.round_text}
                                                                                    style={{ opacity: rightOpacity, height: "42px", marginTop: "1px" }}
                                                                                >
                                                                                    <CountUp
                                                                                        start={Math.max(losses - 1, 0)}
                                                                                        end={losses}
                                                                                        duration={1}
                                                                                        style={{
                                                                                            color: rightColor,
                                                                                            fontSize: "36px",
                                                                                            textShadow: rightGlow
                                                                                                ? `
                                                                                                            0 0 6px ${rightColor},
                                                                                                            0 0 14px ${rightColor}66,
                                                                                                            0 2px 6px rgba(0,0,0,0.4)
                                                                                                        `
                                                                                                : "none",
                                                                                        }}
                                                                                    />
                                                                                </span>
                                                                            )}

                                                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: isBo1Modal ? "26px" : "0px" }}>
                                                                                <span
                                                                                    className={css.info_text}
                                                                                    style={{
                                                                                        fontSize: isBo1Modal ? "14px" : "12px",
                                                                                        color: rightColor,
                                                                                        opacity: firstHalfRightStyle.opacity,
                                                                                        textShadow: firstHalfRightStyle.textShadow,
                                                                                        height: isBo1Modal ? "17px" : "16px"
                                                                                    }}
                                                                                >
                                                                                    {firstHalfRight}
                                                                                </span>

                                                                                <span
                                                                                    className={css.info_text}
                                                                                    style={{
                                                                                        fontSize: isBo1Modal ? "14px" : "12px",
                                                                                        color: rightColor,
                                                                                        opacity: secondHalfRightStyle.opacity,
                                                                                        textShadow: secondHalfRightStyle.textShadow,
                                                                                        height: isBo1Modal ? "17px" : "16px"
                                                                                    }}
                                                                                >
                                                                                    {secondHalfRight}
                                                                                </span>

                                                                                {hasOvertime && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: rightColor,
                                                                                            opacity: otRightStyle.opacity,
                                                                                            textShadow: otRightStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px"
                                                                                        }}
                                                                                    >
                                                                                        {otRight}
                                                                                    </span>
                                                                                )}

                                                                                {hasExtendedRounds && (
                                                                                    <div className={css.dashed_divider} style={{ zIndex: 3, width: "200%", marginTop: "2px", marginBottom: "2px", opacity: 0 }} />
                                                                                )}

                                                                                {hasExtendedRounds && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: rightColor,
                                                                                            opacity: erRightStyle.opacity,
                                                                                            textShadow: erRightStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px",
                                                                                        }}
                                                                                    >
                                                                                        {extendedRoundRightScore}
                                                                                    </span>
                                                                                )}

                                                                                {extendedRounds?.penalties && (
                                                                                    <span
                                                                                        className={css.info_text}
                                                                                        style={{
                                                                                            fontSize: isBo1Modal ? "14px" : "12px",
                                                                                            color: rightColor,
                                                                                            opacity: pensRightStyle.opacity,
                                                                                            textShadow: pensRightStyle.textShadow,
                                                                                            height: isBo1Modal ? "17px" : "16px"
                                                                                        }}
                                                                                    >
                                                                                        {extendedRounds.penalties.rightScore}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </li>
                                                                );
                                                            }
                                                        )}
                                                    </ul>
                                                </motion.div>
                                            );
                                        })()}
                                    </>
                                </>
                            );
                        })()}
                </motion.div>

                {!isPlayedModal && !modalContext.readOnly && simulateEnabled ? (
                    <SimulateAttachment canSimulate={hasChosen} lockedHint="Choose a team first" onSimulate={handleSimulateMatch} />
                ) : null}

                {(() => {
                    const orientedView = isPlayedModal
                        ? getPickOrientedModalView(currentModalMatch, isBo1Modal)
                        : null;
                    const statsLeftTeam = orientedView?.leftTeam ?? modalLeftTeam;
                    const statsRightTeam = orientedView?.rightTeam ?? modalRightTeam;

                    const statActivation = isPlayedModal
                        ? getFinishedMatchStatActivation({
                            match: currentModalMatch,
                            modalContext,
                            bestOf: modalBestOf,
                            leftTeam: statsLeftTeam,
                            rightTeam: statsRightTeam,
                        })
                        : getPreMatchStatActivation({
                            modalContext,
                            bestOf: modalBestOf,
                            leftTeam: statsLeftTeam,
                            rightTeam: statsRightTeam,
                            leftStats: teamStats?.[statsLeftTeam?.id],
                            rightStats: teamStats?.[statsRightTeam?.id],
                            ratings: teamRatings,
                            teams: allTeams,
                        });

                    const leftKey = ewcKeyOf(statsLeftTeam);
                    const rightKey = ewcKeyOf(statsRightTeam);

                    return (
                        <>
                        {leftKey ? <div className={`${ecss.modal_key} ${ecss.modal_key_left}`}>{leftKey}</div> : null}
                        {rightKey ? <div className={`${ecss.modal_key} ${ecss.modal_key_right}`}>{rightKey}</div> : null}
                        <MatchStatsOverlay
                            outset={modalSide}
                            leftTeam={statsLeftTeam}
                            rightTeam={statsRightTeam}
                            showDiff={isPlayedModal}
                            leftNow={
                                isPlayedModal
                                    ? currentModalMatch?.statsMeta?.after?.[statsLeftTeam?.id]
                                    : teamStats?.[statsLeftTeam?.id]
                            }
                            rightNow={
                                isPlayedModal
                                    ? currentModalMatch?.statsMeta?.after?.[statsRightTeam?.id]
                                    : teamStats?.[statsRightTeam?.id]
                            }
                            leftBefore={currentModalMatch?.statsMeta?.before?.[statsLeftTeam?.id]}
                            rightBefore={currentModalMatch?.statsMeta?.before?.[statsRightTeam?.id]}
                            leftOpen={modalStatsPanels.left}
                            rightOpen={modalStatsPanels.right}
                            onToggleLeft={() => toggleModalStatsPanel("left")}
                            onToggleRight={() => toggleModalStatsPanel("right")}
                            leftOverload={
                                isPlayedModal
                                    ? currentModalMatch?.statsMeta?.overload?.[statsLeftTeam?.id] ?? null
                                    : overloadInfoOf(overloadState, statsLeftTeam?.id)
                            }
                            rightOverload={
                                isPlayedModal
                                    ? currentModalMatch?.statsMeta?.overload?.[statsRightTeam?.id] ?? null
                                    : overloadInfoOf(overloadState, statsRightTeam?.id)
                            }
                            leftFatigue={isPlayedModal ? currentModalMatch?.statsMeta?.fatigue?.[statsLeftTeam?.id] ?? null : fatigueOf(statsLeftTeam?.id)}
                            rightFatigue={isPlayedModal ? currentModalMatch?.statsMeta?.fatigue?.[statsRightTeam?.id] ?? null : fatigueOf(statsRightTeam?.id)}
                            leftRowNotes={buildStatRowNotes(statActivation?.left)}
                            rightRowNotes={buildStatRowNotes(statActivation?.right)}
                            panelTabs={statsPanelTabs}
                            onPanelTabChange={setStatsPanelTab}
                            leftForm={getTeamForm?.(statsLeftTeam?.id, isPlayedModal ? currentModalMatch : null, statsRightTeam?.id)}
                            rightForm={getTeamForm?.(statsRightTeam?.id, isPlayedModal ? currentModalMatch : null, statsLeftTeam?.id)}
                            formBefore={isPlayedModal}
                            onOpenEntry={openHistoryEntry}
                            onOpenProfile={openProfileFromModal}
                        />
                        </>
                    );
                })()}
            </div>

            <AnimatePresence>
                {breakdownSetIndex !== null &&
                    (() => {
                        const {
                            leftTeam: modalPlayedLeft,
                            rightTeam: modalPlayedRight,
                        } = getPickOrientedModalView(
                            currentModalMatch,
                            isBo1Modal
                        );

                        return (
                            <SetBreakdownOverlay
                                sets={currentModalMatch?.setHistory ?? []}
                                index={breakdownSetIndex}
                                onIndexChange={setBreakdownSetIndex}
                                onClose={() => setBreakdownSetIndex(null)}
                                leftTeam={modalPlayedLeft}
                                rightTeam={modalPlayedRight}
                                bestOf={modalBestOf}
                                stageLabel={
                                    modalContext.type !== "playoffs"
                                        ? modalStageSmallLabel
                                        : null
                                }
                                matchTitle={modalTitle}
                                matchNumber={showModalMatchNumber ? modalMatchNumber : null}
                                isPlayoffs={usesPlayoffsHud(modalContext.type, { skylineRound: modalContext.round, pemGroup: modalContext.group })}
                                pointLabelText={breakdownPointLabel}
                                hud={breakdownHud}
                                official={breakdownOfficial}
                                skyline={modalContext.type === "skyline" ? { skylineRound: modalContext.round, skylineFloor: modalContext.floor, skylineStage: modalContext.stage } : null}
                                pickemBonuses={pickemBonuses}
                                pickemStreak={pickemStreak}
                            />
                        );
                    })()}
            </AnimatePresence>
        </motion.div>
    );
}
