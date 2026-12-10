import { useState, useMemo, useEffect } from "react";
import toast from "../logic/renderSafeToast.js";
import { EMPTY_TEAM_PLACINGS, saveTeamPlacings } from "../logic/placings.jsx";
import { checkResetCode, isResetCodeConfigured } from "../logic/codeHash.js";
import { saveTeamRatings } from "../logic/teamData.js";
import { buildRebalancePlan, loadRatingRebalance, rebalancedRatingOf, saveRatingRebalance } from "../logic/ratingRebalance.js";

export const PLACING_CATEGORIES = [
    { value: "wins", label: "🏆" },
    { value: "seconds", label: "🥈" },
    { value: "thirds", label: "🥉" },
    { value: "ewcWins", label: "🏆 (EWC)" },
    { value: "pemBigWins", label: "🏆 (PEM Big)" },
    { value: "fivefoldWins", label: "🏆 (Fivefold Masters)" },
    { value: "nightfallWins", label: "🏆 (Nightfall Masters)" },
    { value: "clashWins", label: "🏆 (Stormdraft Clash)" },
    { value: "northlightWins", label: "🏆 (Northlight Masters)" },
    { value: "lotusWins", label: "🏆 (Lotus Asia Championship)" },
    { value: "eloClashWins", label: "🏆 (Faceoff Elo Clash)" },
    { value: "compassWins", label: "🏆 (Compass Crown)" },
    { value: "fortuneWins", label: "🏆 (Fortune Cup)" },
    { value: "islandWins", label: "🏆 (Clutch Island)" },
    { value: "gplWins", label: "🏆 (GPL)" },
    { value: "pbsWins", label: "🏆 (PBS)" },
    { value: "pgxWins", label: "🏆 (PGX)" },
    { value: "tier1Wins", label: "🏆 (PEM Small)" },
    { value: "essWins", label: "🏆 (ESS)" },
    { value: "swcWins", label: "🏆 (SWC)" },
    { value: "pmsFinalWins", label: "🏆 (Premier Season Final)" },
    { value: "pmWorldWins", label: "🏆 (Premier World Final)" },
    { value: "tier1Seconds", label: "🥈 (Tier 1)" },
    { value: "tier1Thirds", label: "🥉 (Tier 1)" },
    { value: "ewcSeconds", label: "🥈 (EWC)" },
    { value: "ewcThirds", label: "🥉 (EWC)" },
    { value: "tier15Wins", label: "🏅 (Tier 1.5)" },
    { value: "tier15Seconds", label: "🥈 (Tier 1.5)" },
    { value: "tier15Thirds", label: "🥉 (Tier 1.5)" },
    { value: "tier2Wins", label: "🥇 (Tier 2)" },
    { value: "tier2Seconds", label: "🥈 (Tier 2)" },
    { value: "tier2Thirds", label: "🥉 (Tier 2)" },
    { value: "points", label: "points" },
];

const labelOfCategory = (key) => (key === "points" ? "Points" : PLACING_CATEGORIES.find((c) => c.value === key)?.label ?? key);

const isPlacingKey = (key) => Object.hasOwn(EMPTY_TEAM_PLACINGS, key);

export function usePlacingsAdmin({
    teamPlacings,
    isLeaderboardOpen,
    setLeaderboardStatsTab,
    allTeams,
    setTeamPlacings,
    setTeamRatings,
    teamRatingsRef,
    leaderboard,
    teamRatings,
}) {
    const [isAddPlacingsCodeModalOpen, setIsAddPlacingsCodeModalOpen] = useState(false);
    const [isAddPlacingsModalOpen, setIsAddPlacingsModalOpen] = useState(false);
    const [isAddPlacingsFinalModalOpen, setIsAddPlacingsFinalModalOpen] = useState(false);

    const [isRemovePlacingsCodeModalOpen, setIsRemovePlacingsCodeModalOpen] = useState(false);
    const [isRemovePlacingsModalOpen, setIsRemovePlacingsModalOpen] = useState(false);
    const [isRemovePlacingsFinalModalOpen, setIsRemovePlacingsFinalModalOpen] = useState(false);

    const [placingsAdminCode, setPlacingsAdminCode] = useState("");

    const [selectedPlacingTeamIds, setSelectedPlacingTeamIds] = useState([]);

    const [placingCategory, setPlacingCategory] = useState("");
    const [placingAmount, setPlacingAmount] = useState("");
    const [placingDraft, setPlacingDraft] = useState({});
    const [rebalance, setRebalance] = useState(loadRatingRebalance);

    const hasAnyPlacings = useMemo(() => {
        const vals = Object.values(teamPlacings ?? {});
        return vals.some((p) => Object.keys(EMPTY_TEAM_PLACINGS).some((key) => (p?.[key] ?? 0) > 0));
    }, [teamPlacings]);

    useEffect(() => {
        if (!isLeaderboardOpen) setLeaderboardStatsTab(0);
    }, [isLeaderboardOpen, setLeaderboardStatsTab]);

    const rankById = leaderboard?.rankById ?? {};

    const isPlacingsAdminOpen = isAddPlacingsModalOpen || isRemovePlacingsModalOpen || isAddPlacingsFinalModalOpen || isRemovePlacingsFinalModalOpen;

    const rebalancePlan = useMemo(
        () => (isPlacingsAdminOpen ? rebalance.plan ?? buildRebalancePlan(allTeams, teamRatings) : null),
        [isPlacingsAdminOpen, rebalance.plan, allTeams, teamRatings]
    );

    const handleAddPlacingsClick = () => {
        setRebalance(loadRatingRebalance());
        setIsAddPlacingsCodeModalOpen(true);
    };

    const handleRemovePlacingsClick = () => {
        if (!hasAnyPlacings) return;
        setRebalance(loadRatingRebalance());
        setIsRemovePlacingsCodeModalOpen(true);
    };

    const allTeamIds = allTeams.map(t => t.id);

    const allSelected =
        selectedPlacingTeamIds.length === allTeamIds.length && allTeamIds.length > 0;

    const hasAnySelected = selectedPlacingTeamIds.length > 0;

    const clearPlacingsAdminState = () => {
        setPlacingsAdminCode("");
        setSelectedPlacingTeamIds([]);
        setPlacingCategory("");
        setPlacingAmount("");
        setPlacingDraft({});
    };

    const closePlacingsAdminModals = () => {
        setIsAddPlacingsModalOpen(false);
        setIsAddPlacingsFinalModalOpen(false);
        setIsRemovePlacingsModalOpen(false);
        setIsRemovePlacingsFinalModalOpen(false);
        clearPlacingsAdminState();
    };

    const verifyAdminCodeOrToast = async () => {
        if (!isResetCodeConfigured()) {
            toast.error("Reset code is not configured.");
            return false;
        }
        if (!(await checkResetCode(placingsAdminCode))) {
            toast.error("WRONG PASSWORD!");
            return false;
        }
        toast.success("Password correct!!!");
        return true;
    };

    const handleVerifyAddPlacingsPassword = async () => {
        if (!(await verifyAdminCodeOrToast())) return;
        setIsAddPlacingsCodeModalOpen(false);
        setPlacingsAdminCode("");
        setIsAddPlacingsModalOpen(true);
    };

    const currentValueOf = (teamId, key) =>
        key === "points" ? Number(teamRatings?.[teamId] ?? 0) || 0 : Number(teamPlacings?.[teamId]?.[key] ?? 0) || 0;

    const valueOf = (teamId, key, draft = placingDraft) => {
        const entry = draft[teamId];
        if (key === "points" && Number.isFinite(entry?.points)) return entry.points;
        if (key !== "points" && Number.isFinite(entry?.placings?.[key])) return entry.placings[key];
        return currentValueOf(teamId, key);
    };

    const pendingIsValid = () => {
        const n = Number(placingAmount);
        return (
            !!selectedPlacingTeamIds.length &&
            (isPlacingKey(placingCategory) || placingCategory === "points") &&
            Number.isFinite(n) &&
            n > 0
        );
    };

    const withPending = (draft, mode) => {
        if (!pendingIsValid()) return draft;
        const n = Math.max(0, Math.floor(Number(placingAmount)));
        const next = { ...draft };
        selectedPlacingTeamIds.forEach((id) => {
            const from = valueOf(id, placingCategory, draft);
            const to = mode === "add" ? from + n : Math.max(0, from - n);
            const entry = { ...(next[id] ?? {}) };
            if (placingCategory === "points") entry.points = to;
            else entry.placings = { ...(entry.placings ?? {}), [placingCategory]: to };
            next[id] = entry;
        });
        return next;
    };

    const buildEdits = (draft) =>
        Object.entries(draft)
            .map(([teamId, entry]) => {
                const team = allTeams.find((t) => String(t.id) === String(teamId)) ?? null;
                const changes = [];
                if (Number.isFinite(entry.points) && entry.points !== currentValueOf(teamId, "points")) {
                    changes.push({ key: "points", label: entry.rebalanced ? "Points (rebalanced)" : "Points", from: currentValueOf(teamId, "points"), to: entry.points });
                }
                Object.entries(entry.placings ?? {}).forEach(([key, to]) => {
                    const from = currentValueOf(teamId, key);
                    if (to !== from) changes.push({ key, label: labelOfCategory(key), from, to });
                });
                return { team, changes, rebalanced: !!entry.rebalanced };
            })
            .filter((edit) => edit.team && edit.changes.length > 0)
            .sort((a, b) => (rankById[a.team.id] ?? 64) - (rankById[b.team.id] ?? 64));

    const formMode = isAddPlacingsModalOpen ? "add" : "remove";

    const toggleTeamSelection = (id, additive = false) => {
        if (additive) {
            setSelectedPlacingTeamIds((prev) => (prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]));
            return;
        }
        if (pendingIsValid()) {
            setPlacingDraft((prev) => withPending(prev, formMode));
            setPlacingAmount("");
        }
        setSelectedPlacingTeamIds((prev) => (prev.length === 1 && prev[0] === id ? [] : [id]));
    };

    const liveDraft = withPending(placingDraft, formMode);
    const placingEdits = buildEdits(liveDraft);
    const placingEditedTeamIds = new Set(placingEdits.map((edit) => edit.team.id));
    const placingChangeCount = placingEdits.reduce((sum, edit) => sum + edit.changes.length, 0);

    const canConfirmPlacings = () => pendingIsValid() || placingChangeCount > 0;

    const canDraftPending = pendingIsValid();

    const handleDraftPending = (mode) => {
        if (!pendingIsValid()) return;
        setPlacingDraft((prev) => withPending(prev, mode));
        setSelectedPlacingTeamIds([]);
        setPlacingAmount("");
    };

    const isRebalanceDone = (teamId) => Object.hasOwn(rebalance.done ?? {}, String(teamId));

    const rebalanceTargetOf = (teamId) => (rebalancePlan ? rebalancedRatingOf(rebalancePlan, currentValueOf(teamId, "points")) : null);

    const canRebalanceTeam = (teamId) => {
        if (!rebalancePlan || isRebalanceDone(teamId) || placingDraft[teamId]?.rebalanced) return false;
        return rebalanceTargetOf(teamId) !== currentValueOf(teamId, "points");
    };

    const rebalanceableSelected = selectedPlacingTeamIds.filter(canRebalanceTeam);

    const handleRebalanceSelected = () => {
        if (!rebalanceableSelected.length) return;
        setPlacingDraft((prev) => {
            const next = { ...prev };
            rebalanceableSelected.forEach((id) => {
                next[id] = { ...(next[id] ?? {}), points: rebalanceTargetOf(id), rebalanced: true };
            });
            return next;
        });
        setSelectedPlacingTeamIds([]);
    };

    const openFinal = (mode, closeForm, openFinalModal) => {
        const merged = withPending(placingDraft, mode);
        if (!buildEdits(merged).length) {
            toast.error("Nothing has changed.");
            return;
        }
        setPlacingDraft(merged);
        setSelectedPlacingTeamIds([]);
        setPlacingAmount("");
        closeForm(false);
        openFinalModal(true);
    };

    const handleOpenAddPlacingsFinal = () => {
        if (!canConfirmPlacings()) return;
        openFinal("add", setIsAddPlacingsModalOpen, setIsAddPlacingsFinalModalOpen);
    };

    const handleOpenRemovePlacingsFinal = () => {
        if (!canConfirmPlacings()) return;
        openFinal("remove", setIsRemovePlacingsModalOpen, setIsRemovePlacingsFinalModalOpen);
    };

    const handleApplyPlacingDraft = () => {
        const edits = placingEdits;
        if (!edits.length) {
            closePlacingsAdminModals();
            return;
        }

        const ratingEdits = edits.flatMap(({ team, changes }) => changes.filter((c) => c.key === "points").map((c) => [team.id, c.to]));
        const placingChanges = edits.flatMap(({ team, changes }) => changes.filter((c) => c.key !== "points").map((c) => [team.id, c.key, c.to]));

        if (ratingEdits.length) {
            const next = { ...(teamRatingsRef.current ?? teamRatings) };
            ratingEdits.forEach(([id, to]) => {
                next[id] = Math.max(0, Math.round(to));
            });
            setTeamRatings(next);
            teamRatingsRef.current = next;
            saveTeamRatings(next);
        }

        if (placingChanges.length) {
            setTeamPlacings((prev) => {
                const next = { ...prev };
                placingChanges.forEach(([id, key, to]) => {
                    next[id] = { ...(next[id] ?? { ...EMPTY_TEAM_PLACINGS }), [key]: Math.max(0, to) };
                });
                saveTeamPlacings(next);
                return next;
            });
        }

        const rebalancedIds = edits.filter((edit) => edit.rebalanced && edit.changes.some((c) => c.key === "points")).map((edit) => edit.team.id);
        if (rebalancedIds.length && rebalancePlan) {
            const done = { ...(rebalance.done ?? {}) };
            rebalancedIds.forEach((id) => {
                done[String(id)] = placingDraft[id]?.points ?? rebalanceTargetOf(id);
            });
            const nextRebalance = { plan: rebalancePlan, done };
            setRebalance(nextRebalance);
            saveRatingRebalance(nextRebalance);
        }

        toast.success(
            ratingEdits.length && placingChanges.length ? "Points and placings updated." : ratingEdits.length ? "Points updated." : "Placings updated."
        );
        closePlacingsAdminModals();
    };

    const handleVerifyRemovePlacingsPassword = async () => {
        if (!(await verifyAdminCodeOrToast())) return;
        setIsRemovePlacingsCodeModalOpen(false);
        setPlacingsAdminCode("");
        setIsRemovePlacingsModalOpen(true);
    };

    const getTeamsForRemovePicker = () => {
        if (!placingCategory) return [];

        return leaderboard.sorted.filter((t) => {
            if (isPlacingKey(placingCategory) || placingCategory === "points") return valueOf(t.id, placingCategory) > 0;
            return false;
        });
    };

    const displayedPlacingValueOf = (t) => valueOf(t.id, placingCategory || "points", liveDraft);

    const sortPlacingValueOf = (t) => valueOf(t.id, placingCategory || "points");

    return {
        isAddPlacingsCodeModalOpen,
        isAddPlacingsModalOpen,
        isAddPlacingsFinalModalOpen,
        isRemovePlacingsCodeModalOpen,
        isRemovePlacingsModalOpen,
        isRemovePlacingsFinalModalOpen,
        handleAddPlacingsClick,
        handleRemovePlacingsClick,
        hasAnyPlacings,
        placingCategory,
        setSelectedPlacingTeamIds,
        allTeamIds,
        placingsAdminCode,
        handleVerifyAddPlacingsPassword,
        allSelected,
        hasAnySelected,
        placingAmount,
        canConfirmPlacings,
        canDraftPending,
        handleDraftPending,
        handleOpenAddPlacingsFinal,
        handleVerifyRemovePlacingsPassword,
        getTeamsForRemovePicker,
        handleOpenRemovePlacingsFinal,
        handleApplyPlacingDraft,
        closePlacingsAdminModals,
        placingEdits,
        placingEditedTeamIds,
        placingChangeCount,
        rebalanceableSelected,
        handleRebalanceSelected,
        isRebalanceDone,
        displayedPlacingValueOf,
        sortPlacingValueOf,
        setPlacingsAdminCode,
        setIsAddPlacingsCodeModalOpen,
        clearPlacingsAdminState,
        selectedPlacingTeamIds,
        toggleTeamSelection,
        setPlacingCategory,
        setPlacingAmount,
        setIsAddPlacingsModalOpen,
        setIsAddPlacingsFinalModalOpen,
        setIsRemovePlacingsCodeModalOpen,
        setIsRemovePlacingsModalOpen,
        setIsRemovePlacingsFinalModalOpen,
    };
}
