import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { MdOutlineKeyboardDoubleArrowUp, MdOutlineKeyboardDoubleArrowDown } from "react-icons/md";
import { FaCircle, FaCheck, FaXmark, FaCircleInfo, FaCircleCheck, FaCircleHalfStroke } from "react-icons/fa6";
import { ReactFitty } from "react-fitty";
import { PenaltyCircles } from "../components/PenaltyCircles.jsx";
import PrematchBadges from "../components/PrematchBadges.jsx";
import { SetBreakdownOverlay } from "../components/SetBreakdownOverlay.jsx";
import { setBreakdownSet, useBreakdownSet, useIsBreakdownOpen } from "../logic/breakdownSet.js";
import { MatchStatsOverlay } from "../components/StatsPanels.jsx";
import { fatigueOf } from "../logic/fatigue.js";
import { MatchMultiplierStrip } from "../components/TeamHistory.jsx";
import { FitText } from "../series/hud/FitText.jsx";
import { BestOfBadge } from "../components/BestOfBadge.jsx";
import { centerOverflowX, rubberUnit } from "../../../rubber.js";
import { useCompact, usePhone, useSceneRoom } from "../../../components/FitBox/compact.js";
import { UnbeatenStreakFire, LostStreakFire } from "../components/StreakBadges.jsx";
import { TeamCircle } from "../components/SwissMatch.jsx";
import { MatchSurface, MatchTitle } from "../components/MatchHead.jsx";
import { cardVarsOf } from "../logic/tournamentSkins.js";
import { setLivePick } from "../logic/livePick.js";
import { matchDomKey } from "../logic/matchDomKey.js";
import { useCardFlight } from "./useCardFlight.js";
import { LivePick } from "../components/LivePick.jsx";
import { PickBadge } from "../components/PickBadge.jsx";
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
import { hasPrematchFactors } from "../logic/prematchEdge.js";
import { getMatchWinPrediction, getFinishedMatchStatActivation, getPreMatchStatActivation, buildStatRowNotes } from "../logic/statActivation.js";
import { toDisplayedPercent } from "../logic/statEffects.js";
import { readUnbeatenStreak, STREAK_FIRE_MODAL_SIZE } from "../logic/statsUi.js";
import { usesPlayoffsHud } from "../logic/playoffsHud.js";
import { formatOrdinal } from "../logic/teamData.js";
import { overloadInfoOf, useOverload } from "../progress/overload.js";
import { PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { trAs } from "../../../i18n/translate.js";

const PLACINGS_MAX_ROWS = 5;
const PLACINGS_INNER_EDGE = 46;
const PLACINGS_OUTER_EDGE = 22;
const PLACINGS_NAME_LINE = 18;
const PLACINGS_OFFSET = 5;

const placingsLayoutOf = (left, right) => {
    const count = Math.max(left.length, right.length);
    const digits = Math.max(1, ...[...left, ...right].map((item) => String(item.value).length));
    const fontSize = count > 5 ? 11 : 12;
    const column = fontSize + 12 + Math.ceil(digits * fontSize * 0.6);
    const columns = Math.ceil(count / PLACINGS_MAX_ROWS);
    return { fontSize, column, row: count > 5 ? 16 : 17, extra: Math.max(0, columns * column + PLACINGS_OUTER_EDGE - PLACINGS_INNER_EDGE) };
};

const PlacingsColumns = ({ items, side, layout, aboveName = false }) => {
    if (!items.length) return null;
    const rows = Math.ceil(items.length / Math.ceil(items.length / PLACINGS_MAX_ROWS));
    const row = aboveName && rows === PLACINGS_MAX_ROWS ? Math.min(layout.row, 15) : layout.row;
    const lift = aboveName ? Math.max(PLACINGS_OFFSET, (rows * row) / 2 - PLACINGS_NAME_LINE) : PLACINGS_OFFSET;

    return (
        <div
            className={css.placings_columns}
            data-side={side}
            style={{
                gridTemplateRows: `repeat(${rows}, ${row}px)`,
                transform: lift > PLACINGS_OFFSET ? `translateY(calc(-50% - ${lift}px))` : undefined,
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

const LABEL_ROOM = 152;
const LABEL_FLAG = 20;
const LABEL_GAP = 6;
const LABEL_EDGE = 10;
const LABEL_HALF_HEIGHT = 8;
const PLACING_HALF_HEIGHT = 5;

const labelLead = (label, unit) => {
    const name = label.querySelector("[data-label-name]");
    const badge = label.querySelector("[data-label-badge]");
    return LABEL_FLAG * unit + (name && badge ? Math.max(0, name.offsetLeft - badge.offsetLeft) : 0);
};

const labelRoom = (label, unit) => {
    const row = label.closest(`.${css.match_modal_row}`);
    const rowBox = row?.getBoundingClientRect();
    const zoom = row ? rowBox.width / row.offsetWidth : 0;
    if (!(zoom > 0)) return LABEL_ROOM * unit;
    const holder = label.offsetParent.getBoundingClientRect();
    const start = holder.left + label.offsetLeft * zoom;
    const middle = holder.top + (label.offsetTop + label.offsetHeight / 2) * zoom;
    const reach = (LABEL_HALF_HEIGHT + PLACING_HALF_HEIGHT) * unit * zoom;
    let room = Math.min(LABEL_ROOM * unit, (rowBox.right - start) / zoom - LABEL_EDGE * unit);
    row.querySelectorAll(`.${css.placings_item}`).forEach((item) => {
        const box = item.getBoundingClientRect();
        if (box.left <= start || Math.abs((box.top + box.bottom) / 2 - middle) >= reach) return;
        room = Math.min(room, (box.left - start) / zoom - LABEL_GAP * unit);
    });
    row.querySelectorAll(`.${css.finished_modal_team_label}`).forEach((other) => {
        if (other === label) return;
        const otherStart = other.offsetParent.getBoundingClientRect().left + other.offsetLeft * zoom;
        if (otherStart <= start) return;
        room = Math.min(room, (otherStart - start) / zoom - labelLead(other, unit) - LABEL_GAP * unit);
    });
    return room;
};

const FinishedTeamLabel = ({ children }) => {
    const ref = useRef(null);
    const [fit, setFit] = useState({ scale: 1, shift: 0 });

    useLayoutEffect(() => {
        const label = ref.current;
        const unit = rubberUnit();
        const nameStart = label.querySelector("[data-label-name]")?.offsetLeft ?? 0;
        const end = Math.max(...[...label.children].map((part) => (part.offsetLeft ?? 0) + (part.offsetWidth ?? 0)));
        const scale = Math.min(1, labelRoom(label, unit) / (end - nameStart));
        const shift = nameStart * scale;
        setFit((prev) => (Math.abs(prev.scale - scale) < 0.005 && Math.abs(prev.shift - shift) < 0.5 ? prev : { scale, shift }));
    });

    return (
        <span
            ref={ref}
            data-no-fit
            style={{ width: "max-content", top: "62%", zIndex: 3, transform: fit.scale < 1 || fit.shift !== 0 ? `translateX(${-fit.shift}px) scale(${fit.scale})` : undefined, transformOrigin: "left center", transition: "none" }}
            className={css.finished_modal_team_label}
        >
            {children}
        </span>
    );
};

const NAME_GAP = 6;

const TeamNameLabel = ({ name, style }) => {
    const ref = useRef(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const label = ref.current;
        const row = label.closest(`.${css.match_modal_row}`);
        const zoom = row ? row.getBoundingClientRect().width / row.offsetWidth : 0;
        if (!(zoom > 0)) return;
        const first = row.querySelector("[data-team-label]");
        const middle = row.querySelector(`.${css.modal_versus}`);
        const versus = middle.getBoundingClientRect();
        const gap = Number(getComputedStyle(middle).getPropertyValue("--name-gap")) || NAME_GAP;
        const start = first.offsetParent.getBoundingClientRect().left + first.offsetLeft * zoom;
        const room = ((versus.left + versus.right) / 2 - start) / zoom - gap * rubberUnit();
        const next = Math.min(1, room / label.offsetWidth);
        setScale((prev) => (Math.abs(prev - next) < 0.005 ? prev : next));
    });

    return (
        <span ref={ref} className={css.modal_team_label} data-no-fit data-team-label="" style={{ ...style, transform: scale < 1 ? `scale(${scale})` : undefined }}>
            {name}
        </span>
    );
};

const PICK_COLOR = "#646cff";

const circleStyle = (ring) => ({
    width: "64px",
    height: "64px",
    border: "3px solid #ffffff",
    boxShadow: ring ? `0 0 0 3px ${ring}, 0 0 12px 4px ${ring}` : "0 0 0 1.5px rgba(46, 47, 66, 0.4), 0 2px 8px rgba(46, 47, 66, 0.3)",
    transition: "box-shadow 180ms ease",
});

const closeBreakdown = () => setBreakdownSet(null);

const OpenBreakdown = ({ children }) => {
    const index = useBreakdownSet();
    return <AnimatePresence>{index !== null ? children(index) : null}</AnimatePresence>;
};

const CloseMatchButton = ({ onClose }) =>
    useIsBreakdownOpen() ? null : (
        <button type="button" className={css.match_modal_close} aria-label="Close the match" onClick={onClose}>
            <FaXmark size={20} />
        </button>
    );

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
        isEliminationModal,
        isPemBigModal,
        modalPotById,
        modalPbs,
        hasChosen,
        isPickOnRight,
        getModalSidesView,
        currentModalMatch,
        getMatchStakeText,
        modalStatsPanels,
        toggleModalStatsPanel,
        breakdownPointLabel,
        matchSkin,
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
    const [hoveredTeamId, setHoveredTeamId] = useState(null);
    const rowRef = useRef(null);
    useCardFlight({ boxRef: modalRef, bandRef: rowRef, match: currentModalMatch, scale: modalScale });

    const liveKey = matchDomKey(currentModalMatch);
    const livePickId = hasChosen && !isPlayedModal ? (isPickOnRight ? modalRightTeam?.id : modalLeftTeam?.id) : null;

    useEffect(() => {
        setLivePick(livePickId == null ? null : liveKey, livePickId);
        return () => setLivePick();
    }, [liveKey, livePickId]);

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

    const isLocked = !isPlayedModal && !!modalContext?.locked;
    const matchLook = isPlayedModal || modalContext?.readOnly ? undefined : modalContext?.look ?? undefined;
    const isLeftChosen = hasChosen && !isPickOnRight;
    const isRightChosen = hasChosen && isPickOnRight;
    const shownTeams = isPlayedModal ? getModalSidesView(currentModalMatch, isBo1Modal) : { leftTeam: modalLeftTeam, rightTeam: modalRightTeam };
    const placingItemsOf = (team) =>
        buildPlacingItems(
            isPlayedModal && getMatchPlacings ? getMatchPlacings(currentModalMatch, team?.id) : teamPlacings?.[team?.id] ?? EMPTY_TEAM_PLACINGS,
            <OfficialTrophy />,
        );
    const placingItems = { left: placingItemsOf(shownTeams.leftTeam), right: placingItemsOf(shownTeams.rightTeam) };
    const placingsLayout = placingsLayoutOf(placingItems.left, placingItems.right);
    const compactSide = Math.min(placingsLayout.extra, phone ? 44 : 70);
    const modalSide = compact ? `${compactSide / 16}rem` : `min(${placingsLayout.extra / 16}rem, max(0px, (95vw - 30rem) / 2))`;
    const compactZoom = compact ? Math.min(1, room.width / ((phone ? 496 : 1008) + 2 * compactSide)) : 1;
    const modalWidth = { "--side": modalSide, width: `calc(480px + 2 * ${modalSide})`, paddingLeft: modalSide, paddingRight: modalSide };

    const result = isPlayedModal ? (didUserWin ? "win" : "loss") : null;
    const winSide = !isPlayedModal ? null : currentModalMatch?.isTie ? "tie" : shownTeams.winnerIsLeft ? "left" : "right";

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.22, ease: [0.6, 0, 0.9, 0.6] } }}
            transition={{ duration: 0.15 }}
            ref={centerOverflowX}
            className={css.match_modal_overlay}
            data-match-skin={matchSkin}
            style={cardVarsOf(shownTeams.leftTeam, shownTeams.rightTeam)}
            data-match-modal-open
            data-key-blocker
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    closeMatchModal();
                }
            }}
        >
            {compact ? <CloseMatchButton onClose={() => closeMatchModal()} /> : null}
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
                {isPlayedModal && !currentModalMatch?.pickTeamId ? (
                    <div className={css.modalSuccessPickemIndicator} style={{ top: "-15px", left: "-15px" }}>
                        <FaCircle size={32} color={didUserWin ? "#37b737" : "#be3939"} />
                        {didUserWin ? <FaCheck size={20} color="#ffffff" /> : <FaXmark size={20} color="#ffffff" />}
                    </div>
                ) : null}
                <div
                    className={css.match_modal}
                    data-result={result ?? undefined}
                    data-look={matchLook}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        ...modalWidth,
                        border: `2px solid ${result ? (didUserWin ? "#2e7d32" : "#7d2e2e") : "#c6cad9"}`,
                        overflow: isPlayedModal ? "hidden" : undefined,
                    }}
                >
                    <MatchSurface win={winSide} staged />
                    <div
                        className={css.match_modal_top}
                        style={{ paddingTop: '12px', paddingLeft: '20px', paddingRight: '20px', borderTopRightRadius: '12px', borderTopLeftRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <div className={css.match_modal_header}>
                            <MatchTitle
                                heading
                                caption={modalContext.type !== "playoffs" ? modalStageSmallLabel : null}
                                title={modalTitle}
                                number={showModalMatchNumber ? modalMatchNumber : null}
                                result={result}
                            />
                            <BestOfBadge bestOf={modalBestOf} size={16} style={{ marginTop: -2, marginBottom: 2, zIndex: 5 }} />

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
                        const prematchFactors = prediction.prematch?.factors;
                        const flanked = hasPrematchFactors(prematchFactors);
                        const lean = ((predictionPositionPct - padding) / (100 - 2 * padding)) * 100;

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
                                        ...(side === "left" ? { right: "77%" } : { left: "77%" }),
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
                                                    marginRight: "1px",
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
                                                textShadow: "0 0 2px #000, 0 1px 4px #000"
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
                                <div ref={rowRef} data-staged="" className={css.match_modal_row}>
                                    <span className={css.match_stage} aria-hidden="true" />
                                    <PlacingsColumns items={placingItems.left} side="left" layout={placingsLayout} />
                                    {renderStreakFire("left")}
                                    <div
                                        onMouseEnter={isLocked ? undefined : () => setHoveredTeamId(modalLeftTeam?.id)}
                                        onMouseLeave={() => setHoveredTeamId(null)}
                                        style={{ cursor: isLocked || isLeftChosen ? "default" : "pointer", marginLeft: '12px' }}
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
                                            disabled={isLocked}
                                        >
                                            <LivePick match={currentModalMatch} team={modalLeftTeam} className={css.modal_pick} />
                                            {withPbsTags(modalLeftTeam, withPotBadge(modalLeftTeam, (
                                                <TeamCircle
                                                    team={modalLeftTeam}
                                                    showRating
                                                    ratingValue={leftRating}
                                                    specialStyle={{ ...circleStyle(isLeftChosen ? PICK_COLOR : hoveredTeamId === modalLeftTeam?.id ? "rgba(100, 108, 255, 0.45)" : null), zIndex: 0 }}
                                                />
                                            )))}
                                            <span
                                                style={{
                                                    color: "#fff",
                                                    textShadow:
                                                        isLeftChosen
                                                            ? "0 0 2px #000, 0 1px 4px #000, 0 0 8px #646cff"
                                                            : hoveredTeamId === modalLeftTeam?.id
                                                                ? "0 0 2px #000, 0 1px 4px #000, 0 0 4px #646cff"
                                                                : "0 0 2px #000, 0 1px 4px #000",
                                                    top: '12%'
                                                }}
                                                className={css.finished_modal_team_placing}
                                            >
                                                {rankLeftSticker()}
                                            </span>

                                            <TeamNameLabel
                                                name={modalLeftTeam?.name}
                                                style={{
                                                    color: "#fff",
                                                    textShadow:
                                                        isLeftChosen
                                                            ? "0 0 2px #000, 0 1px 4px #000, 0 0 8px #646cff"
                                                            : hoveredTeamId === modalLeftTeam?.id
                                                                ? "0 0 2px #000, 0 1px 4px #000, 0 0 4px #646cff"
                                                                : "0 0 2px #000, 0 1px 4px #000",
                                                }}
                                            />
                                            <CountryFlag team={modalLeftTeam} size={14} className={css.modal_team_flag} />
                                        </button>
                                        {rsPrediction && (
                                            <>
                                                {renderRsPrediction(rsPrediction.left.loss, false, "left")}
                                            </>
                                        )}
                                    </div>

                                    <span className={css.modal_versus}>
                                        <span>VS</span>
                                    </span>

                                    <div
                                        onMouseEnter={isLocked ? undefined : () => setHoveredTeamId(modalRightTeam?.id)}
                                        onMouseLeave={() => setHoveredTeamId(null)}
                                        onClick={handleChooseRight}
                                        className={css.modal_team_btn}
                                        style={{ cursor: isLocked || isRightChosen ? "default" : "pointer", marginRight: '12px' }}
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
                                            disabled={isLocked}
                                        >
                                            <LivePick match={currentModalMatch} team={modalRightTeam} className={css.modal_pick} />
                                            {withPbsTags(modalRightTeam, withPotBadge(modalRightTeam, (
                                                <TeamCircle
                                                    team={modalRightTeam}
                                                    showRating
                                                    ratingValue={rightRating}
                                                    specialStyle={{ ...circleStyle(isRightChosen ? PICK_COLOR : hoveredTeamId === modalRightTeam?.id ? "rgba(100, 108, 255, 0.45)" : null), zIndex: 0 }}
                                                />
                                            )))}

                                            <span
                                                className={css.finished_modal_team_placing}
                                                style={{
                                                    color: "#ffffff",
                                                    textShadow:
                                                        isRightChosen
                                                            ? "0 0 2px #000, 0 1px 4px #000, 0 0 8px #646cff"
                                                            : hoveredTeamId === modalRightTeam?.id
                                                                ? "0 0 2px #000, 0 1px 4px #000, 0 0 4px #646cff"
                                                                : "0 0 2px #000, 0 1px 4px #000",
                                                    top: '12%',
                                                }}
                                            >
                                                {rankRightSticker()}
                                            </span>

                                            <TeamNameLabel
                                                name={modalRightTeam?.name}
                                                style={{
                                                    color: "#ffffff",
                                                    textShadow:
                                                        isRightChosen
                                                            ? "0 0 2px #000, 0 1px 4px #000, 0 0 8px #646cff"
                                                            : hoveredTeamId === modalRightTeam?.id
                                                                ? "0 0 2px #000, 0 1px 4px #000, 0 0 4px #646cff"
                                                                : "0 0 2px #000, 0 1px 4px #000",
                                                }}
                                            />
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
                                {flanked ? (
                                    <PrematchBadges left={prematchFactors.left} right={prematchFactors.right}>
                                        <ReactFitty wrapText maxSize={16} minSize={11} className={css.prediction_label} style={{ left: `${lean}%`, transform: `translateX(-${lean}%)`, margin: 0 }}>
                                            {predictionLabel}
                                        </ReactFitty>
                                    </PrematchBadges>
                                ) : (
                                    <div className={css.prediction_slot}>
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
                                    </div>
                                )}
                                <div style={{ textAlign: "center" }}>
                                    <button
                                        className={`${css.gamble_button} ${!hasChosen ? css.locked : ""}`}
                                        style={{ maxWidth: "100%" }}
                                        disabled={!hasChosen}
                                        onClick={handleStartMatch}
                                    >
                                        <FitText>{isLocked ? "Play the current match first" : stageLabel}</FitText>
                                    </button>
                                    {isLocked ? null : (
                                        <PickPerksStrip
                                            stage={progressStageOf(modalContext)}
                                            bestOf={modalBestOf}
                                            knockout={isKnockoutContext(modalContext)}
                                            pickChance={hasChosen ? (isPickOnRight ? 1 - prediction.leftWinProbability : prediction.leftWinProbability) : null}
                                        />
                                    )}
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
                                sets: modalPlayedSets,
                            } = getModalSidesView(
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
                                return badge ? React.cloneElement(badge, { "data-label-badge": "", style: { ...badge.props.style, position: "relative" } }, flag, badge.props.children) : flag;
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
                                            ref={rowRef}
                                            style={{ marginBottom: isBo1Modal ? 0 : "10px" }}
                                            className={css.match_modal_row}
                                        >
                                            <PlacingsColumns items={placingItems.left} side="left" layout={placingsLayout} aboveName />
                                            {renderStreakFire("left")}
                                            <div
                                                className={css.modal_team_btn}
                                                style={{
                                                    flex: 1,
                                                    pointerEvents: "none",
                                                }}
                                            >
                                                {leftIsPick && <PickBadge className={css.modal_pick} result={!!didUserWin} />}
                                                {withPbsTags(modalPlayedLeft, withPotBadge(modalPlayedLeft, (
                                                    <TeamCircle team={modalPlayedLeft} showRating beforeRatingValue={currentModalMatch?.ratingMeta?.before?.[modalPlayedLeft?.id]?.points} ratingValue={(currentModalMatch?.ratingMeta?.after?.[modalPlayedLeft?.id]?.points ?? (teamRatings[modalPlayedLeft?.id] ?? 0)) + pbsBonusOf(modalPlayedLeft?.id)} specialStyle={{ ...circleStyle(currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? (leftPickFailed ? "#b03434" : "#2e7d32") : null), zIndex: 2 }} />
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
                                                                <span style={{ color: placementColor, whiteSpace: "nowrap" }}>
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
                                                                                marginRight: "1px",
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
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '0 0 2px #000, 0 1px 4px #000, 0 0 8px red' : '0 0 2px #000, 0 1px 4px #000, 0 0 8px #2e7d32' : '0 0 2px #000, 0 1px 4px #000' }}>
                                                                        {rankSticker()}
                                                                    </span>
                                                                </span>
                                                                <FinishedTeamLabel>
                                                                    {labelFlag(modalPlayedLeft, getPlacementBadge(winnerIsLeft, leftIsLoser))}
                                                                    <span data-label-name="" style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedLeft?.id && leftIsPick ? leftPickFailed ? '0 0 2px #000, 0 1px 4px #000, 0 0 8px red' : '0 0 2px #000, 0 1px 4px #000, 0 0 8px #2e7d32' : '0 0 2px #000, 0 1px 4px #000' }}>
                                                                        {modalPlayedLeft?.name}
                                                                        {leftStakeText === "path ends here, for now!" || leftStakeText === "second place is still wonderful!" ? trAs("'s", "name") : ""}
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
                                                        padding: "0 8px 0 10px",
                                                        right: "25px",
                                                        top: "-18px",
                                                        zIndex: 1,
                                                        fontSize: 36,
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
                                                        padding: "0 10px",
                                                        left: "22px",
                                                        top: "-18px",
                                                        zIndex: 1,
                                                        fontSize: 36,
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
                                                {rightIsPick && <PickBadge className={css.modal_pick} result={!!didUserWin} />}
                                                {withPbsTags(modalPlayedRight, withPotBadge(modalPlayedRight, (
                                                    <TeamCircle team={modalPlayedRight} showRating beforeRatingValue={currentModalMatch?.ratingMeta?.before?.[modalPlayedRight?.id]?.points} ratingValue={(currentModalMatch?.ratingMeta?.after?.[modalPlayedRight?.id]?.points ?? (teamRatings[modalPlayedRight?.id] ?? 0)) + pbsBonusOf(modalPlayedRight?.id)} specialStyle={{ ...circleStyle(currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? (rightPickFailed ? "#b03434" : "#2e7d32") : null), zIndex: 2 }} />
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
                                                                <span style={{ color: placementColor, whiteSpace: "nowrap" }}>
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
                                                                                marginRight: "1px",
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
                                                                    <span style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '0 0 2px #000, 0 1px 4px #000, 0 0 8px red' : '0 0 2px #000, 0 1px 4px #000, 0 0 8px #2e7d32' : '0 0 2px #000, 0 1px 4px #000' }}>
                                                                        {rankSticker()}
                                                                    </span>
                                                                </span>
                                                                <FinishedTeamLabel>
                                                                    {labelFlag(modalPlayedRight, getPlacementBadge(winnerIsRight, rightIsLoser))}
                                                                    <span data-label-name="" style={{ color: '#ffffff', textShadow: currentModalMatch.pickTeamId === modalPlayedRight?.id && rightIsPick ? rightPickFailed ? '0 0 2px #000, 0 1px 4px #000, 0 0 8px red' : '0 0 2px #000, 0 1px 4px #000, 0 0 8px #2e7d32' : '0 0 2px #000, 0 1px 4px #000' }}>
                                                                        {modalPlayedRight?.name}
                                                                        {rightStakeText === "path ends here, for now!" || rightStakeText === "second place is still wonderful!" ? trAs("'s", "name") : ""}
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
                                            <PlacingsColumns items={placingItems.right} side="right" layout={placingsLayout} aboveName />
                                            {renderStreakFire("right")}
                                        </div>
                                        {leftStakeText || rightStakeText ? (
                                            <div className={css.stake_texts} data-low={modalPbs?.meta?.bountyBonus ? "" : undefined}>
                                                {[[leftStakeText, modalPlayedLeft], [rightStakeText, modalPlayedRight]].map(([text, team], side) => (
                                                    <div
                                                        key={side}
                                                        style={{
                                                            textShadow: `
                                                                0 0 2px rgba(0,0,0,0.8),
                                                                0 1px 3px rgba(0,0,0,0.6),
                                                                0 0 3px ${team?.color},
                                                                0 0 7px ${team?.color}66,
                                                                0 1px 3px rgba(0,0,0,0.4)
                                                            `,
                                                        }}
                                                    >
                                                        {text}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : null}
                                        <span className={css.match_stage} data-win={winSide} aria-hidden="true" />
                                        <PrematchBadges
                                            played
                                            left={currentModalMatch?.statsMeta?.prematch?.[modalPlayedLeft?.id]}
                                            right={currentModalMatch?.statsMeta?.prematch?.[modalPlayedRight?.id]}
                                            leftShift={currentModalMatch?.statsMeta?.prematchShift?.[modalPlayedLeft?.id]}
                                            rightShift={currentModalMatch?.statsMeta?.prematchShift?.[modalPlayedRight?.id]}
                                        >
                                            <MatchMultiplierStrip match={currentModalMatch} leftTeam={modalPlayedLeft} rightTeam={modalPlayedRight} />
                                        </PrematchBadges>
                                    </div>

                                    <>
                                        {(() => {
                                            const history = modalPlayedSets;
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
                                                                            {scoreFor(wins, leftColor, won, won ? 1 : 0.6)}
                                                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "160px" }}>
                                                                                <button
                                                                                    type="button"
                                                                                    className={`${css.gamble_button} ${css.set_pill}`}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSet(set - 1);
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
                                                                            {scoreFor(losses, rightColor, !won, won ? 0.6 : 1)}
                                                                        </li>
                                                                    );
                                                                }

                                                                const leftGlow = won && !tie;
                                                                const rightGlow = !won && !tie;

                                                                const leftOpacity = won || tie ? 1 : 0.6;
                                                                const rightOpacity = won && !tie ? 0.6 : 1;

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
                                                                    return totalRounds === 1 ? "Round" : "Rounds";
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
                                                                        return { opacity: 1, textShadow: "0 0 1px rgba(46,47,66,0.8)" };
                                                                    }

                                                                    return {
                                                                        opacity: leftScore > rightScore ? 1 : 0.6,
                                                                        textShadow:
                                                                            leftScore > rightScore
                                                                                ? `
                                                                                                 0 0 1px rgba(46,47,66,0.8),
                                                                                                 0 0 3px ${leftColor},
                                                                                                0 0 6px ${leftColor}55
                                                                                            `
                                                                                : "0 0 1px rgba(46,47,66,0.8)",
                                                                    };
                                                                };

                                                                const getHalfStyleRight = (rightScore, leftScore) => {
                                                                    if (rightScore === leftScore) {
                                                                        return { opacity: 1, textShadow: "0 0 1px rgba(46,47,66,0.8)" };
                                                                    }

                                                                    return {
                                                                        opacity: rightScore > leftScore ? 1 : 0.6,
                                                                        textShadow:
                                                                            rightScore > leftScore
                                                                                ? `
                                                                                                 0 0 1px rgba(46,47,66,0.8),
                                                                                                 0 0 3px ${rightColor},
                                                                                                0 0 6px ${rightColor}55
                                                                                            `
                                                                                : "0 0 1px rgba(46,47,66,0.8)",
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
                                                                                                             0 0 1px rgba(46,47,66,0.9),
                                                                                                             0 0 6px ${leftColor},
                                                                                                            0 0 14px ${leftColor}66,
                                                                                                            0 2px 6px rgba(0,0,0,0.4)
                                                                                                        `
                                                                                                : "0 0 1px rgba(46,47,66,0.9)",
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
                                                                                    className={`${css.gamble_button} ${css.set_pill}`}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSet(set - 1);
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
                                                                                    style={{ fontSize: "inherit", lineHeight: 1.1, padding: "6px 16px 4.2px", marginTop: "-4px", borderRadius: "999px" }}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setBreakdownSet(set - 1);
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
                                                                                                color="#37b737"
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
                                                                                                color="#37b737"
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
                                                                                                color="#37b737"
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
                                                                                                color="#37b737"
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
                                                                                                    color="#37b737"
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
                                                                                                    color="#37b737"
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
                                                                                                             0 0 1px rgba(46,47,66,0.9),
                                                                                                             0 0 6px ${rightColor},
                                                                                                            0 0 14px ${rightColor}66,
                                                                                                            0 2px 6px rgba(0,0,0,0.4)
                                                                                                        `
                                                                                                : "0 0 1px rgba(46,47,66,0.9)",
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
                </div>

                {!isPlayedModal && !modalContext.readOnly && !isLocked && simulateEnabled ? (
                    <SimulateAttachment canSimulate={hasChosen} lockedHint="Choose a team first" onSimulate={handleSimulateMatch} />
                ) : null}

                {(() => {
                    const orientedView = isPlayedModal
                        ? getModalSidesView(currentModalMatch, isBo1Modal)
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

            <OpenBreakdown>
                {(breakdownSetIndex) => {
                        const {
                            leftTeam: modalPlayedLeft,
                            rightTeam: modalPlayedRight,
                            sets: modalPlayedSets,
                            pickIsRight,
                        } = getModalSidesView(
                            currentModalMatch,
                            isBo1Modal
                        );

                        return (
                            <SetBreakdownOverlay
                                sets={modalPlayedSets}
                                pickIsRight={pickIsRight}
                                index={breakdownSetIndex}
                                onIndexChange={setBreakdownSet}
                                onClose={closeBreakdown}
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
                    }}
            </OpenBreakdown>
        </motion.div>
    );
}
