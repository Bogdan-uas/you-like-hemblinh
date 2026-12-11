import React from "react";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { ManageStatRow } from "../components/StatsPanels.jsx";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { readUnbeatenStreak } from "../logic/statsUi.js";
import { STAT_DEFINITIONS, DEFAULT_TEAM_STAT_VALUES, UNBEATEN_STREAK_DEFINITION, statToInputString } from "../logic/teamStats.js";
import { NUMBERED_TOURNAMENT_TYPES } from "../logic/tournamentTypes.jsx";
import { FadeOut } from "../components/FadeOut.jsx";
import { PLACING_CATEGORIES } from "./usePlacingsAdmin.js";

const SMALL_ACTION_STYLE = {
    padding: "2px 8px",
    fontSize: "11px",
    fontWeight: 600,
    lineHeight: "16px",
    whiteSpace: "nowrap",
    color: "#fff",
    background: "#747bff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
};

const EDITED_DOT_STYLE = {
    position: "absolute",
    zIndex: 2,
    top: -3,
    right: -3,
    width: 14,
    height: 14,
    borderRadius: "50%",
    background: "#ff8a00",
    border: "2px solid #fff",
    boxShadow: "0 0 4px rgba(0,0,0,.45)",
    pointerEvents: "none",
};

function TeamCircle({ team, rating, selected, edited, onClick }) {
    return (
        <span style={{ position: "relative", display: "inline-flex" }}>
            <button
                type="button"
                onClick={onClick}
                className={css.team_circle_ro32}
                style={{
                    width: 37.2,
                    height: 37.2,
                    boxShadow: selected ? `0 0 12px ${team.unlitColor}` : "none",
                    border: selected ? `2px solid ${team.unlitColor}` : "2px solid #999",
                    background: team.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    overflow: "hidden",
                    cursor: "pointer",
                }}
                title={edited ? `Team ${team.name} (stats edited)` : `Team ${team.name}`}
            >
                <span
                    style={{
                        color: "#ffffff",
                        fontSize: "12px",
                        textShadow: "0 0 4px #000",
                    }}
                    className={css.modal_team_rating}
                >
                    {`${rating ?? 0}p`}
                </span>
            </button>
            {edited && <span aria-hidden="true" style={EDITED_DOT_STYLE} />}
        </span>
    );
}

const OUTLINE_ACTION_STYLE = { ...SMALL_ACTION_STYLE, color: "#747bff", background: "transparent", boxShadow: "inset 0 0 0 1px #747bff" };

function ChangesConfirmModal({ question, kindHeading, edits, format, onCancel, onConfirm }) {
    return (
        <motion.div
            className={css.restart_modal}
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0, ease: "easeInOut" }}
            style={{
                width: "620px",
                top: 0,
                x: "-50%",
                opacity: 1,
                animation: "none",
                borderRadius: "0 0 12px 12px",
            }}
        >
            <p className={css.restart_text}>{question}</p>

            <div
                style={{
                    width: "100%",
                    maxHeight: "320px",
                    overflowY: "auto",
                    border: "1px solid #ddd",
                    borderRadius: 8,
                    margin: "4px 0 12px",
                }}
            >
                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "13px",
                        color: "#2e2f42",
                    }}
                >
                    <thead>
                        <tr>
                            {["Team", kindHeading, "Original", "New"].map((heading, i) => (
                                <th
                                    key={heading}
                                    style={{
                                        position: "sticky",
                                        top: 0,
                                        background: "#f4f4f6",
                                        padding: "8px 10px",
                                        textAlign: i >= 2 ? "right" : "left",
                                        fontWeight: 800,
                                        borderBottom: "1px solid #ddd",
                                    }}
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {edits.map(({ team, changes }) =>
                            changes.map((change, i) => {
                                const isLastOfTeam = i === changes.length - 1;
                                const cellStyle = {
                                    padding: "6px 10px",
                                    borderBottom: isLastOfTeam ? "1px solid #ddd" : "1px solid #f0f0f0",
                                };

                                return (
                                    <tr key={`${team.id}-${change.key}`}>
                                        {i === 0 && (
                                            <td
                                                rowSpan={changes.length}
                                                style={{
                                                    padding: "6px 10px",
                                                    borderBottom: "1px solid #ddd",
                                                    borderRight: "1px solid #ddd",
                                                    verticalAlign: "top",
                                                    fontWeight: 800,
                                                    whiteSpace: "nowrap",
                                                    color: team.color ?? "#2e2f42",
                                                }}
                                            >
                                                Team {team.name}
                                            </td>
                                        )}
                                        <td style={cellStyle}>{change.label}</td>
                                        <td style={{ ...cellStyle, textAlign: "right", opacity: 0.6 }}>{format(change.from)}</td>
                                        <td
                                            style={{
                                                ...cellStyle,
                                                textAlign: "right",
                                                fontWeight: 800,
                                                color: change.to > change.from ? "#1a9a4a" : "#d33a3a",
                                            }}
                                        >
                                            {format(change.to)}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className={css.restart_buttons}>
                <button className={css.cancel_button} onClick={onCancel}>
                    Cancel
                </button>
                <button className={css.confirm_button} onClick={onConfirm}>
                    Confirm
                </button>
            </div>
        </motion.div>
    );
}

function PlacingsFormModal({ mode, placingsAdmin, page }) {
    const {
        allSelected,
        hasAnySelected,
        placingCategory,
        placingAmount,
        canConfirmPlacings,
        canDraftPending,
        handleDraftPending,
        handleOpenAddPlacingsFinal,
        handleOpenRemovePlacingsFinal,
        getTeamsForRemovePicker,
        closePlacingsAdminModals,
        placingEditedTeamIds,
        placingChangeCount,
        placingEdits,
        rebalanceableSelected,
        handleRebalanceSelected,
        isRebalanceDone,
        displayedPlacingValueOf,
        sortPlacingValueOf,
        setSelectedPlacingTeamIds,
        selectedPlacingTeamIds,
        toggleTeamSelection,
        setPlacingCategory,
        setPlacingAmount,
    } = placingsAdmin;
    const { allTeams, toggleSelectAllTeams, teamRatings } = page;
    const isAdd = mode === "add";
    const pickerTeams = isAdd ? allTeams : getTeamsForRemovePicker();
    const showPicker = isAdd || !!placingCategory;

    return (
        <div className={css.restart_modal} style={{ width: "520px" }}>
            <p className={css.restart_text} style={{ marginBottom: 12 }}>
                {isAdd ? "Add tournament placings" : "Remove tournament placings"}
            </p>

            <div style={{ display: "flex", gap: 10, marginBottom: 10, width: "100%", alignItems: "center" }}>
                <button type="button" className={css.gamble_button} onClick={toggleSelectAllTeams} disabled={allTeams.length === 0}>
                    {allSelected ? "Unselect all" : "Select all"}
                </button>

                {hasAnySelected && (
                    <button type="button" className={css.cancel_button} onClick={() => setSelectedPlacingTeamIds([])}>
                        Clear
                    </button>
                )}

                {rebalanceableSelected.length > 0 && (
                    <button
                        type="button"
                        onClick={handleRebalanceSelected}
                        title="Set the points of the selected teams to their rebalanced rating (only once per team)"
                        style={{ ...SMALL_ACTION_STYLE, marginLeft: "auto" }}
                    >
                        {rebalanceableSelected.length === 1 ? "Rebalanced rating" : `Rebalanced rating (${rebalanceableSelected.length} teams)`}
                    </button>
                )}
            </div>
            <div
                style={{
                    overflowY: "auto",
                    overflowX: "hidden",
                    height: "180px",
                    width: "100%",
                    border: "1px solid #999",
                    borderRadius: 8,
                    padding: 12,
                }}
            >
                {!showPicker ? (
                    <div style={{ width: "100%", height: "100%" }} />
                ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", userSelect: "none" }}>
                        {[...pickerTeams]
                            .sort((a, b) => sortPlacingValueOf(b) - sortPlacingValueOf(a))
                            .map((t) => {
                                const isSelected = selectedPlacingTeamIds.includes(t.id);
                                const isEdited = placingEditedTeamIds.has(t.id);
                                const value = displayedPlacingValueOf(t);
                                return (
                                    <span key={t.id} style={{ position: "relative", display: "inline-flex" }}>
                                        <button
                                            type="button"
                                            onClick={(e) => toggleTeamSelection(t.id, e.ctrlKey || e.metaKey || e.shiftKey)}
                                            style={{
                                                width: 37.2,
                                                height: 37.2,
                                                boxShadow: isSelected ? `0 0 12px ${t.unlitColor}` : isEdited ? "0 0 6px rgba(255, 138, 0, 0.7)" : "none",
                                                border: isSelected ? `2px solid ${t.unlitColor}` : isEdited ? "2px dashed #ff8a00" : "2px solid #999",
                                                background: t.color,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                position: "relative",
                                                overflow: "hidden",
                                            }}
                                            className={css.team_circle_ro32}
                                            title={`Team ${t.name} • ${teamRatings?.[t.id] ?? 0}p${isRebalanceDone(t.id) ? " • rating rebalanced" : ""}${isEdited ? " • in the draft" : ""}`}
                                        >
                                            <span style={{ color: "#ffffff", fontSize: "12px", textShadow: "0 0 4px #000" }} className={css.modal_team_rating}>
                                                {value}
                                                {value !== null && (placingCategory === "points" || !placingCategory) ? "p" : ""}
                                            </span>
                                        </button>
                                        {isEdited && <span aria-hidden="true" style={EDITED_DOT_STYLE} />}
                                    </span>
                                );
                            })}
                    </div>
                )}
            </div>

            <div style={{ display: "flex", gap: 12, width: "100%", marginTop: 14, alignItems: "center" }}>
                <select
                    className={css.reset_input}
                    style={{ marginBottom: 0, width: "34%" }}
                    value={placingCategory}
                    onChange={(e) => setPlacingCategory(e.target.value)}
                >
                    <option value=""></option>
                    {PLACING_CATEGORIES.map((category) => (
                        <option key={category.value} value={category.value}>
                            {category.label}
                        </option>
                    ))}
                </select>

                <input
                    className={css.reset_input}
                    style={{ marginBottom: 0, width: "34%" }}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    type="text"
                    placeholder="Amount"
                    value={placingAmount}
                    onChange={(e) => setPlacingAmount(e.target.value.replace(/[^\d]/g, ""))}
                />

                <button
                    type="button"
                    className={`${css.gamble_button} ${!canDraftPending ? css.locked : ""}`}
                    disabled={!canDraftPending}
                    onClick={() => handleDraftPending(mode)}
                    title="Keep this change in the draft and make another one"
                    style={{ whiteSpace: "nowrap" }}
                >
                    Put in draft
                </button>
            </div>

            <div className={css.reset_label} style={{ width: "100%", marginTop: 8, marginBottom: 0, minHeight: 18, opacity: 0.8 }}>
                {placingChangeCount > 0
                    ? `In the draft: ${placingChangeCount} ${placingChangeCount === 1 ? "change" : "changes"} for ${placingEdits.length} ${placingEdits.length === 1 ? "team" : "teams"}`
                    : "Click a team to edit it, Ctrl+click to choose more teams at once"}
            </div>

            <div className={css.restart_buttons} style={{ marginTop: 10 }}>
                <button className={css.cancel_button} onClick={closePlacingsAdminModals}>
                    Cancel
                </button>
                <button
                    className={`${css.confirm_button} ${!canConfirmPlacings() ? css.locked : ""}`}
                    disabled={!canConfirmPlacings()}
                    onClick={isAdd ? handleOpenAddPlacingsFinal : handleOpenRemovePlacingsFinal}
                >
                    Confirm
                </button>
            </div>
        </div>
    );
}

export function LeaderboardAdminModals({ full, tournamentNumberAdmin, statsAdmin, placingsAdmin, page }) {
    const {
        isTournamentNumberCodeModalOpen,
        tournamentNumberCode,
        handleCloseTournamentNumberModals,
        handleVerifyTournamentNumberPassword,
        isTournamentNumberTypeModalOpen,
        tournamentNumberType,
        isTournamentNumberModalOpen,
        activeNumberType,
        tournamentNumberMode,
        tournamentNumberAmount,
        handleSubmitTournamentNumber,
        isTournamentNumberFinalModalOpen,
        handleConfirmTournamentNumber,
        setTournamentNumberCode,
        setTournamentNumberType,
        setIsTournamentNumberTypeModalOpen,
        setIsTournamentNumberModalOpen,
        setTournamentNumberMode,
        setTournamentNumberAmount,
    } = tournamentNumberAdmin;
    const {
        isScoreBoardResetModalOpen,
        scoreboardResetCode,
        handleCloseScoreboardResetModal,
        handleVerifyScoreboardResetPassword,
        isScoreBoardResetConfirmModalOpen,
        handleCancelFinalScoreboardReset,
        handleFinalScoreboardReset,
        isScoreBoardResetModeModalOpen,
        scoreboardResetMode,
        closeStatsAdminModals,
        handleScoreboardResetModeConfirm,
        isManageStatsModalOpen,
        manageStatsTeam,
        isManageStatsPickerOpen,
        canUseRatingBasedStats,
        handleManageStatsRatingBased,
        ratingBasedPick,
        ratingBasedPickCount,
        isPickingRatingStats,
        setIsPickingRatingStats,
        toggleRatingBasedPick,
        setAllRatingBasedPick,
        canConfirmManageStats,
        handleManageStatsFormConfirm,
        manageStatsAverage,
        isManageStatsFinalModalOpen,
        manageStatsChangeCount,
        manageStatsEdits,
        handleManageStatsFinalConfirm,
        setScoreboardResetCode,
        setScoreboardResetMode,
        setIsManageStatsPickerOpen,
        manageStatsTeamId,
        manageStatsEditedTeamIds,
        handleManageStatsPickTeam,
        manageStatsCurrent,
        manageStatsValues,
        manageStatsEditingKey,
        setManageStatsEditingKey,
        handleManageStatsInputChange,
        handleManageStatsInputBlur,
        handleManageStatsSlide,
        manageStatLimitOf,
        isScalingStats,
        toggleScaling,
        scalePercent,
        scaleFactor,
        handleScalePercentChange,
        scaleTeamIds,
        toggleScaleTeam,
        setAllScaleTeams,
        canApplyScale,
        handleApplyScale,
    } = statsAdmin;
    const {
        isAddPlacingsCodeModalOpen,
        isRemovePlacingsCodeModalOpen,
        placingsAdminCode,
        setPlacingsAdminCode,
        setIsAddPlacingsCodeModalOpen,
        setIsRemovePlacingsCodeModalOpen,
        clearPlacingsAdminState,
        handleVerifyAddPlacingsPassword,
        handleVerifyRemovePlacingsPassword,
        isAddPlacingsModalOpen,
        isRemovePlacingsModalOpen,
        isAddPlacingsFinalModalOpen,
        isRemovePlacingsFinalModalOpen,
        placingChangeCount,
        placingEdits,
        closePlacingsAdminModals,
        handleApplyPlacingDraft,
    } = placingsAdmin;
    const {
        renderTournamentLabelFor,
        getTypeNumber,
        allTeams,
        rankById,
        teamRatings,
    } = page;

    return (
        <>
        <FadeOut>{full && isTournamentNumberCodeModalOpen && (
            <div className={css.restart_modal}>
                <div style={{ width: "100%" }}>
                    <label className={css.reset_label} htmlFor="tournament-number-code">
                        Identification code
                    </label>
                    <input
                        id="tournament-number-code"
                        className={css.reset_input}
                        type="password"
                        value={tournamentNumberCode}
                        onChange={(e) => setTournamentNumberCode(e.target.value)}
                        autoComplete="off"
                    />
                </div>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCloseTournamentNumberModals}>
                        Cancel
                    </button>
                    <button className={css.confirm_button} onClick={handleVerifyTournamentNumberPassword}>
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{full && isTournamentNumberTypeModalOpen && (
            <div className={css.restart_modal} style={{ width: "520px" }}>
                <p className={css.restart_text} style={{ marginBottom: 12 }}>
                    Which tournament type?
                </p>

                <select
                    className={css.reset_input}
                    style={{ width: "80%" }}
                    value={tournamentNumberType}
                    onChange={(e) => setTournamentNumberType(e.target.value)}
                >
                    <option value=""></option>
                    {NUMBERED_TOURNAMENT_TYPES.map((type) => (
                        <option key={type.id} value={type.id}>{type.label}</option>
                    ))}
                </select>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCloseTournamentNumberModals}>
                        Cancel
                    </button>
                    <button
                        className={`${css.confirm_button} ${!tournamentNumberType ? css.locked : ""}`}
                        disabled={!tournamentNumberType}
                        onClick={() => {
                            setIsTournamentNumberTypeModalOpen(false);
                            setIsTournamentNumberModalOpen(true);
                        }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{full && isTournamentNumberModalOpen && (
            <div className={css.restart_modal} style={{ width: "520px" }}>
                <p className={css.restart_text} style={{ marginBottom: 12 }}>
                    Tournament number management
                </p>

                <p className={css.restart_text} style={{ marginBottom: 12 }}>
                    Right now, it's {renderTournamentLabelFor(activeNumberType, getTypeNumber(activeNumberType))}
                </p>

                <div style={{ display: "flex", gap: 12, width: "80%", marginBottom: 4 }}>
                    <select
                        className={css.reset_input}
                        style={{ marginBottom: 0 }}
                        value={tournamentNumberMode}
                        onChange={(e) => setTournamentNumberMode(e.target.value)}
                    >
                        <option value="add">Add</option>
                        <option value="subtract">Substract</option>
                        <option value="set">Set</option>
                    </select>

                    <input
                        className={css.reset_input}
                        style={{ marginBottom: 0 }}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        type="text"
                        placeholder="Number"
                        value={tournamentNumberAmount}
                        onChange={(e) => {
                            const raw = e.target.value;
                            const digitsOnly = raw.replace(/[^0-9]/g, "");
                            setTournamentNumberAmount(digitsOnly);
                        }}
                        autoComplete="off"
                    />
                </div>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCloseTournamentNumberModals}>
                        Cancel
                    </button>
                    <button className={css.confirm_button} onClick={handleSubmitTournamentNumber}>
                        Submit
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{full && isTournamentNumberFinalModalOpen && (
            <div className={css.restart_modal}>
                <p className={css.restart_text}>
                    Are sure you want to change the tournament number?
                </p>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCloseTournamentNumberModals}>
                        Cancel
                    </button>
                    <button className={css.confirm_button} onClick={handleConfirmTournamentNumber}>
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{isScoreBoardResetModalOpen && (
            <div className={css.restart_modal}>
                <div style={{ width: "100%" }}>
                    <label className={css.reset_label} htmlFor="scoreboard-reset-code">
                        Identification code
                    </label>

                    <input
                        id="scoreboard-reset-code"
                        className={css.reset_input}
                        type="password"
                        value={scoreboardResetCode}
                        onChange={(e) => setScoreboardResetCode(e.target.value)}
                        autoComplete="off"
                    />
                </div>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCloseScoreboardResetModal}>
                        Cancel
                    </button>
                    <button className={css.confirm_button} onClick={handleVerifyScoreboardResetPassword}>
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{isScoreBoardResetConfirmModalOpen && (
            <div className={css.restart_modal}>
                <p className={css.restart_text}>
                    <b>Are you sure?!</b> <br />
                    By pressing the button "Confirm", you'll reset the WHOLE scoreboard!
                </p>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={handleCancelFinalScoreboardReset}>
                        Cancel
                    </button>
                    <button className={css.confirm_button} onClick={handleFinalScoreboardReset}>
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{full && isScoreBoardResetModeModalOpen && (
            <div className={css.restart_modal} style={{ width: "520px" }}>
                <p className={css.restart_text} style={{ marginBottom: 12 }}>
                    Leaderboard management
                </p>

                <select
                    className={css.reset_input}
                    style={{ width: "80%" }}
                    value={scoreboardResetMode}
                    onChange={(e) => setScoreboardResetMode(e.target.value)}
                >
                    <option value=""></option>
                    <option value="reset">Reset the leaderboard?</option>
                    <option value="stats">Manage team stats</option>
                </select>

                <div className={css.restart_buttons}>
                    <button className={css.cancel_button} onClick={closeStatsAdminModals}>
                        Cancel
                    </button>
                    <button
                        className={`${css.confirm_button} ${!scoreboardResetMode ? css.locked : ""}`}
                        disabled={!scoreboardResetMode}
                        onClick={handleScoreboardResetModeConfirm}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        )}</FadeOut>

        <FadeOut>{full && isManageStatsModalOpen && (
            <div
                className={css.restart_modal}
                style={{
                    width: "620px",
                    height: "360px",
                    padding: 0,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        flex: 1,
                        overflowY: "auto",
                        overflowX: "hidden",
                        padding: "20px 24px 16px",
                        width: "620px",
                    }}
                >
                    <p className={css.restart_text} style={{ marginBottom: 12 }}>
                        Manage team stats
                    </p>

                    {isScalingStats ? (
                        <div style={{ width: "100%" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                <label className={css.reset_label} style={{ margin: 0, whiteSpace: "nowrap" }}>
                                    Scale every stat by
                                </label>
                                <input
                                    className={css.reset_input}
                                    style={{ marginBottom: 0, width: 90 }}
                                    type="text"
                                    inputMode="decimal"
                                    autoComplete="off"
                                    placeholder="20"
                                    value={scalePercent}
                                    onChange={(e) => handleScalePercentChange(e.target.value)}
                                />
                                <span style={{ fontWeight: 700, color: "#2e2f42" }}>%</span>
                                <span style={{ fontSize: "13px", fontWeight: 600, color: "#2e2f42", opacity: 0.75, whiteSpace: "nowrap" }}>
                                    {scaleFactor !== null ? `= every stat ×${scaleFactor.toFixed(2).replace(/\.?0+$/, "")}` : "from -100 to 1000"}
                                </span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                <label className={css.reset_label} style={{ margin: 0 }}>
                                    {`Teams (${scaleTeamIds.length} chosen)`}
                                </label>
                                <button type="button" onClick={() => setAllScaleTeams(true)} style={OUTLINE_ACTION_STYLE}>
                                    All
                                </button>
                                <button type="button" onClick={() => setAllScaleTeams(false)} style={OUTLINE_ACTION_STYLE}>
                                    None
                                </button>
                                <button
                                    type="button"
                                    disabled={!canApplyScale}
                                    onClick={handleApplyScale}
                                    style={{ ...SMALL_ACTION_STYLE, marginLeft: "auto", padding: "4px 14px", fontSize: "12px", opacity: canApplyScale ? 1 : 0.45, cursor: canApplyScale ? "pointer" : "default" }}
                                >
                                    Apply
                                </button>
                            </div>

                            <div
                                style={{
                                    overflowY: "auto",
                                    overflowX: "hidden",
                                    height: "108px",
                                    width: "100%",
                                    border: "1px solid #999",
                                    borderRadius: 8,
                                    padding: 12,
                                    marginBottom: 8,
                                }}
                            >
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", userSelect: "none" }}>
                                    {[...allTeams]
                                        .sort((a, b) => (rankById?.[a.id] ?? 64) - (rankById?.[b.id] ?? 64))
                                        .map((team) => (
                                            <TeamCircle
                                                key={team.id}
                                                team={team}
                                                rating={teamRatings?.[team.id]}
                                                selected={scaleTeamIds.includes(team.id)}
                                                edited={manageStatsEditedTeamIds.has(team.id)}
                                                onClick={() => toggleScaleTeam(team.id)}
                                            />
                                        ))}
                                </div>
                            </div>

                            <p style={{ margin: 0, fontSize: "12px", lineHeight: "16px", color: "#2e2f42", opacity: 0.75 }}>
                                Stats stop at each team's limit. Unbeaten Streak stays. Nothing is saved until you press Confirm.
                            </p>
                        </div>
                    ) : (
                    <>
                    <div style={{ marginBottom: 12, width: "100%" }}>
                        <label className={css.reset_label}>Team</label>

                        <button
                            type="button"
                            className={css.reset_input}
                            style={{
                                marginBottom: 0,
                                textAlign: "left",
                                cursor: "pointer",
                                minHeight: 38,
                            }}
                            onClick={() => setIsManageStatsPickerOpen((open) => !open)}
                        >
                            {manageStatsTeam ? `Team ${manageStatsTeam.name}` : "Choose a team…"}
                        </button>

                        {isManageStatsPickerOpen && (
                            <div
                                style={{
                                    overflowY: "auto",
                                    overflowX: "hidden",
                                    height: "180px",
                                    width: "100%",
                                    border: "1px solid #999",
                                    borderRadius: 8,
                                    padding: 12,
                                    marginTop: 8,
                                }}
                            >
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", userSelect: "none" }}>
                                    {[...allTeams]
                                        .sort((a, b) => (rankById?.[a.id] ?? 64) - (rankById?.[b.id] ?? 64))
                                        .map((team) => {
                                            const isSelected = manageStatsTeamId === team.id;
                                            const isEdited = manageStatsEditedTeamIds.has(team.id);
                                            return (
                                                <TeamCircle
                                                    key={team.id}
                                                    team={team}
                                                    rating={teamRatings?.[team.id]}
                                                    selected={isSelected}
                                                    edited={isEdited}
                                                    onClick={() => handleManageStatsPickTeam(team.id)}
                                                />
                                            );
                                        })}
                                </div>
                            </div>
                        )}
                    </div>

                    <div
                        style={{
                            visibility: manageStatsTeam ? "visible" : "hidden",
                            pointerEvents: manageStatsTeam ? "auto" : "none",
                        }}
                    >
                        <div
                            style={{
                                width: "100%",
                                margin: "4px 0 16px",
                                borderTop: "1px solid #ddd",
                            }}
                        />

                        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
                            {STAT_DEFINITIONS.map((def) => {
                                const currentValue =
                                    Number(manageStatsCurrent[def.key] ?? DEFAULT_TEAM_STAT_VALUES[def.key]) || 0;

                                return (
                                    <React.Fragment key={def.key}>
                                        <ManageStatRow
                                            def={def}
                                            max={manageStatLimitOf(def)}
                                            currentValue={currentValue}
                                            inputValue={manageStatsValues[def.key]}
                                            isEditing={manageStatsEditingKey === def.key}
                                            onStartEdit={setManageStatsEditingKey}
                                            onInputChange={handleManageStatsInputChange}
                                            onInputCommit={handleManageStatsInputBlur}
                                            onSlide={handleManageStatsSlide}
                                            picked={isPickingRatingStats ? ratingBasedPick.includes(def.key) : undefined}
                                            onTogglePick={toggleRatingBasedPick}
                                        />

                                        {def.key === "unbeatenNerve" && (
                                            <div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 8,
                                                        minHeight: 28,
                                                    }}
                                                >
                                                    <label
                                                        className={css.reset_label}
                                                        style={{ margin: 0, color: "#ff8a00", fontWeight: 700 }}
                                                    >
                                                        {UNBEATEN_STREAK_DEFINITION.label}:
                                                    </label>
                                                    <UnbeatenStreakFire
                                                        value={readUnbeatenStreak(manageStatsCurrent)}
                                                        size={26}
                                                        showZero
                                                    />
                                                </div>
                                                <input
                                                    className={css.reset_input}
                                                    style={{ marginBottom: 0 }}
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="off"
                                                    disabled={!manageStatsTeam}
                                                    value={manageStatsValues.unbeatenStreak ?? ""}
                                                    onChange={(e) =>
                                                        handleManageStatsInputChange("unbeatenStreak", e.target.value)
                                                    }
                                                    onBlur={() => handleManageStatsInputBlur("unbeatenStreak")}
                                                />
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                    </>
                    )}
                </div>

                <div
                    style={{
                        position: "sticky",
                        bottom: 0,
                        background: "#fff",
                        borderTop: "1px solid #ddd",
                        padding: "12px 24px",
                        display: "grid",
                        gridTemplateColumns: "1fr auto 1fr",
                        alignItems: "center",
                        columnGap: 12,
                    }}
                >
                    <div
                        style={{
                            justifySelf: "start",
                            minWidth: 0,
                            maxWidth: "100%",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                            gap: 2,
                        }}
                    >
                        <div
                            style={{
                                maxWidth: "100%",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                fontWeight: 800,
                                fontSize: "14px",
                                lineHeight: "18px",
                                color: manageStatsTeam?.color ?? "#2e2f42",
                            }}
                        >
                            {isScalingStats ? "Scale stats" : manageStatsTeam ? `Team ${manageStatsTeam.name}` : ""}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <button
                                type="button"
                                onClick={toggleScaling}
                                title="Multiply every stat of the chosen teams by a percentage"
                                style={isScalingStats ? OUTLINE_ACTION_STYLE : SMALL_ACTION_STYLE}
                            >
                                {isScalingStats ? "Back" : "Scale by %"}
                            </button>
                        {manageStatsTeam && !isScalingStats && (
                            <>
                                {canUseRatingBasedStats && (
                                    <button
                                        type="button"
                                        onClick={handleManageStatsRatingBased}
                                        title={ratingBasedPickCount === STAT_DEFINITIONS.length
                                            ? "Set this team's stats to match its rating and leaderboard placement"
                                            : "Set only the picked stats of this team to match its rating and leaderboard placement"}
                                        style={SMALL_ACTION_STYLE}
                                    >
                                        {ratingBasedPickCount === STAT_DEFINITIONS.length
                                            ? "Based on rating"
                                            : `Based on rating (${ratingBasedPickCount}/${STAT_DEFINITIONS.length})`}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setIsPickingRatingStats((open) => !open)}
                                    title={`Choose which stats the "Based on rating" button sets`}
                                    style={{ ...SMALL_ACTION_STYLE, color: "#747bff", background: "transparent", boxShadow: "inset 0 0 0 1px #747bff" }}
                                >
                                    {isPickingRatingStats ? "Done" : "Pick stats"}
                                </button>
                                {isPickingRatingStats && (
                                    <button
                                        type="button"
                                        onClick={() => setAllRatingBasedPick(ratingBasedPickCount < STAT_DEFINITIONS.length)}
                                        style={{ ...SMALL_ACTION_STYLE, color: "#747bff", background: "transparent", boxShadow: "inset 0 0 0 1px #747bff" }}
                                    >
                                        {ratingBasedPickCount < STAT_DEFINITIONS.length ? "All" : "None"}
                                    </button>
                                )}
                            </>
                        )}
                        </div>
                    </div>

                    <div className={css.restart_buttons} style={{ margin: 0 }}>
                        <button className={css.cancel_button} onClick={closeStatsAdminModals}>
                            Cancel
                        </button>
                        <button
                            className={`${css.confirm_button} ${!canConfirmManageStats ? css.locked : ""}`}
                            disabled={!canConfirmManageStats}
                            onClick={handleManageStatsFormConfirm}
                        >
                            Confirm
                        </button>
                    </div>

                    <div
                        style={{
                            justifySelf: "end",
                            whiteSpace: "nowrap",
                            fontWeight: 700,
                            fontSize: "13px",
                            color: "#2e2f42",
                            opacity: 0.8,
                        }}
                    >
                        {manageStatsTeam && !isScalingStats ? `Average: ${manageStatsAverage}` : ""}
                    </div>
                </div>
            </div>
        )}</FadeOut>

        {full && isManageStatsFinalModalOpen && (
            <ChangesConfirmModal
                question={<>Are you sure you want to edit <b>{manageStatsChangeCount === 1 ? "this stat" : "these stats"}</b>?</>}
                kindHeading="Stat"
                edits={manageStatsEdits}
                format={statToInputString}
                onCancel={closeStatsAdminModals}
                onConfirm={handleManageStatsFinalConfirm}
            />
        )}

        {["add", "remove"].map((mode) => {
            const codeOpen = mode === "add" ? isAddPlacingsCodeModalOpen : isRemovePlacingsCodeModalOpen;
            const setCodeOpen = mode === "add" ? setIsAddPlacingsCodeModalOpen : setIsRemovePlacingsCodeModalOpen;
            return (
                <FadeOut key={`code-${mode}`}>{codeOpen && (
                    <div className={css.restart_modal}>
                        <div style={{ width: "100%" }}>
                            <label className={css.reset_label} htmlFor={`placings-admin-code-${mode}`}>
                                Identification code
                            </label>
                            <input
                                id={`placings-admin-code-${mode}`}
                                className={css.reset_input}
                                type="password"
                                value={placingsAdminCode}
                                onChange={(e) => setPlacingsAdminCode(e.target.value)}
                                autoComplete="off"
                            />
                        </div>

                        <div className={css.restart_buttons}>
                            <button className={css.cancel_button} onClick={() => { setCodeOpen(false); clearPlacingsAdminState(); }}>
                                Cancel
                            </button>
                            <button className={css.confirm_button} onClick={mode === "add" ? handleVerifyAddPlacingsPassword : handleVerifyRemovePlacingsPassword}>
                                Confirm
                            </button>
                        </div>
                    </div>
                )}</FadeOut>
            );
        })}

        <FadeOut>{isAddPlacingsModalOpen && <PlacingsFormModal mode="add" placingsAdmin={placingsAdmin} page={page} />}</FadeOut>
        <FadeOut>{isRemovePlacingsModalOpen && <PlacingsFormModal mode="remove" placingsAdmin={placingsAdmin} page={page} />}</FadeOut>

        {(isAddPlacingsFinalModalOpen || isRemovePlacingsFinalModalOpen) && (
            <ChangesConfirmModal
                question={<>Are you sure you want to make <b>{placingChangeCount === 1 ? "this change" : "these changes"}</b>?</>}
                kindHeading="Change"
                edits={placingEdits}
                format={(value) => Number(value).toLocaleString("en-US")}
                onCancel={closePlacingsAdminModals}
                onConfirm={handleApplyPlacingDraft}
            />
        )}
        </>
    );
}
