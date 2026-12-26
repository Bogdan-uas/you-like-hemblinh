import { useState, useRef, useEffect, useMemo, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { randomUniform } from "d3-random";
import css from "../GamblingPage.module.css";
import { progressGamblingEvent, progressEndGamblingRun, progressRollbackGamblingRun, progressSeedGambling, progressStartGamblingRun } from "../../SpecialModePage/progress/progressStore.js";
import { NO_GAMBLING_PERKS, gamblingPerksOf } from "../../SpecialModePage/progress/gamblingTree.js";
import { gBoostOf } from "../../SpecialModePage/progress/gamblingBoosters.js";
import { boosterBlockOf, boosterCostOf, streakBonusAt } from "./boosters.js";
import { STORAGE_KEY, DIFFICULTIES, STREAK_BONUS_CAPS, RULES_VERSION, difficultyName } from "./config.js";
import {
    MAX_ROUNDS,
    MIN_STAKE,
    OT_MAX_ROUNDS,
    SERIES_APPLY_DELAY,
    SERIES_COOLDOWN,
    SERIES_END_PAUSE,
    SERIES_PAUSE,
    SERIES_RESULT_LINGER,
    SERIES_ROLL_DELAY,
    newSeries,
    rollChanceOf,
    seriesOutcomeOf,
    seriesRollMessage,
    seriesRollX,
    seriesView,
    setsToWinOf,
    stepSeries,
} from "./series.js";
import { getFestive } from "../../../festive/festiveState.js";
import { gamblingTwistOf, twistBet, twistSeriesRoll } from "../../../festive/gamblingTwists.js";
import { DIFFICULTY_LOADING_MESSAGES } from "./messages.js";
import { fmt, fmtX } from "./look.js";
import { downsample, hallOfFameReady, newRunId, peekHallOfFame, preloadHallOfFame, saveRunToHall, subscribeHallOfFame } from "./hallOfFame.js";
import { useProgress } from "../../SpecialModePage/progress/progressStore.js";
import { levelInfo } from "../../SpecialModePage/progress/progressConfig.js";
import { repeatWinShare, todayWinsOf } from "../../SpecialModePage/progress/gamblingEngine.js";
import { dayKey } from "../../SpecialModePage/progress/progressEngine.js";
import {
    RISKS,
    riskJackpotOf,
    boosterCooldownOf,
    BOOSTERS,
    EXTRA_TIME_BETS,
    MAGNET_POWER,
    PARACHUTE_FLOOR,
    twistChoicesOf,
    twistEveryOf,
    twistMaxOf,
    dailyWinStreak,
    offerModifiers,
    rollMultiplier,
    shapeMultiplier,
    seededRng,
    streakStartOf,
    twistValuesOf,
    dayKeyOf,
    dailySetup,
    loadDaily,
    saveDailyEntry,
    curveOf,
    difficultyPerks,
    skillStrengthOf,
    betLimitOf,
    bigBetEdgesOn,
    LOST_BETS_KEPT,
    lastStreakBonus,
    refundCostOf,
    refundOf,
    refundsOf,
} from "./mechanics.js";

const RUN_END_DELAY = 5000;

const SAVE_SKILLS = [
    ["Heavy Hitter", "gBigBet"],
    ["All or Nothing", "gAllInEdge"],
    ["Lucky Seven", "gLuckySeven"],
    ["Soft Landing", "gSoftLanding"],
];

const useGamblingGame = () => {
    const [difficulty, setDifficulty] = useState("");
    const [showDifficultyOverlay, setShowDifficultyOverlay] = useState(true);
    const [showIntro, setShowIntro] = useState(false);

    const [currentPoints, setCurrentPoints] = useState(0);
    const [goalPoints, setGoalPoints] = useState(0);
    const [bet, setBet] = useState("");
    const [isCalculating, setIsCalculating] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [resultMessage, setResultMessage] = useState("");
    const [multiplier, setMultiplier] = useState(null);
    const [isWin, setIsWin] = useState(false);
    const [pointsChange, setPointsChange] = useState(null);
    const [gambledAmount, setGambledAmount] = useState(0);

    const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);
    const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);
    const [hoveredDifficulty, setHoveredDifficulty] = useState(null);
    const [tooltipCoords, setTooltipCoords] = useState({ top: 0, left: 0 });

    const [bestMultiplier, setBestMultiplier] = useState(null);
    const [worstMultiplier, setWorstMultiplier] = useState(null);
    const [totalBets, setTotalBets] = useState(0);
    const [totalEarned, setTotalEarned] = useState(0);
    const [totalLost, setTotalLost] = useState(0);
    const [jackpotType, setJackpotType] = useState(null);
    const [showGameOverScreen, setShowGameOverScreen] = useState(false);
    const [totalJackpots, setTotalJackpots] = useState(0);
    const [totalSuperJackpots, setTotalSuperJackpots] = useState(0);
    const [totalWins, setTotalWins] = useState(0);
    const [sumOfMultipliers, setSumOfMultipliers] = useState(0);
    const [biggestWin, setBiggestWin] = useState(0);
    const [longestWinStreak, setLongestWinStreak] = useState(0);
    const [longestLossStreak, setLongestLossStreak] = useState(0);
    const [lostBets, setLostBets] = useState(0);
    const [consecutiveLosses, setConsecutiveLosses] = useState(0);
    const [consecutiveWins, setConsecutiveWins] = useState(0);
    const [winStreakBonus, setWinStreakBonus] = useState(0);
    const [sumOfStreakBonuses, setSumOfStreakBonuses] = useState(0);
    const [maxPointsReached, setMaxPointsReached] = useState(0);

    const [seriesMode, setSeriesMode] = useState(null);
    const [hoveredMode, setHoveredMode] = useState(null);
    const [seriesModeDraft, setSeriesModeDraft] = useState(null);

    const [series, setSeries] = useState(null);
    const [seriesResult, setSeriesResult] = useState(null);
    const [seriesPayout, setSeriesPayout] = useState(null);
    const [betsSinceSeries, setBetsSinceSeries] = useState(0);
    const {
        isSeriesActive,
        setsToWin,
        playerWonSets,
        playerLostSets,
        roundWins,
        roundLosses,
        miniWins,
        miniLosses,
        isOvertime,
        overtimeBlock,
        roundNumber,
        overtimeTarget,
        setHistory,
        seriesStake,
        seriesRolls,
        seriesBanner,
        loserOpacity,
        isSetPointWins,
        isSetPointLosses,
        isSeriesPointWins,
        isSeriesPointLosses,
        seriesBusy,
    } = seriesView(series);

    const [pointsHistory, setPointsHistory] = useState([]);
    const [startPoints, setStartPoints] = useState(null);
    const [runId, setRunId] = useState(null);
    const [seriesPlayed, setSeriesPlayed] = useState(0);
    const [seriesWon, setSeriesWon] = useState(0);
    const hallOfFame = useSyncExternalStore(subscribeHallOfFame, peekHallOfFame);
    const hallReady = useSyncExternalStore(subscribeHallOfFame, hallOfFameReady);
    const [showHallOfFame, setShowHallOfFame] = useState(false);
    const [closeOnLoad, setCloseOnLoad] = useState(false);
    const [risk, setRisk] = useState("normal");
    const [armedBooster, setArmedBooster] = useState(null);
    const [armedPrice, setArmedPrice] = useState(0);
    const [boosterBuys, setBoosterBuys] = useState({});
    const [boosterSpent, setBoosterSpent] = useState(0);
    const [boosterCooldown, setBoosterCooldown] = useState(0);
    const [modifiers, setModifiers] = useState([]);
    const [modifierOffer, setModifierOffer] = useState(null);
    const [runBets, setRunBets] = useState(0);
    const [seriesBets, setSeriesBets] = useState(0);
    const [refundBets, setRefundBets] = useState(0);
    const [refundsUsed, setRefundsUsed] = useState(0);
    const [lostPile, setLostPile] = useState([]);
    const [riskBets, setRiskBets] = useState({});
    const [dailyKey, setDailyKey] = useState(null);
    const [lastEffects, setLastEffects] = useState([]);
    const [betTwist, setBetTwist] = useState(null);
    const [seriesTwist, setSeriesTwist] = useState(null);
    const [rawRoll, setRawRoll] = useState(null);
    const [lastSaves, setLastSaves] = useState([]);
    const [daily, setDaily] = useState(loadDaily);
    const [streakShields, setStreakShields] = useState(0);
    const [lifelineUsed, setLifelineUsed] = useState(false);
    const [directorUsed, setDirectorUsed] = useState(false);
    const [rules, setRules] = useState(RULES_VERSION);
    const [betLimit, setBetLimit] = useState(null);
    const { progress } = useProgress();
    const gboost = progress.gboost;
    const boosterSlots = useMemo(() => gBoostOf({ gboost }).slots, [gboost]);
    const playerLevel = levelInfo(progress.xp).level;
    const gPerks = gamblingPerksOf(progress);
    const runPerks = difficultyPerks(dailyKey ? NO_GAMBLING_PERKS : gPerks, difficulty, rules);
    const todayWins = difficulty ? todayWinsOf(progress.gstats ?? {}, difficulty, dayKey(Date.now())) : 0;
    const winXpShare = dailyKey ? 1 : repeatWinShare(todayWins);
    const betsUsed = runBets + seriesBets + refundBets;
    const betsLeft = betLimit ? Math.max(0, betLimit - betsUsed) : null;
    const outOfBets = betsLeft === 0;
    const boosterCtx = difficulty
        ? {
              difficulty,
              risk,
              jackpotMul: riskJackpotOf(risk, runPerks) * (modifiers.includes("fever") ? twistValuesOf(rules).fever : 1) * (1 + (runPerks.gJackpot ?? 0) / 100),
              superMul: 1 + (runPerks.gSuperLuck ?? 0) / 100,
              wins: consecutiveWins,
              start: Math.max(1, streakStartOf(modifiers, rules) - (runPerks.gStreakStart ?? 0)),
              step: 0.2 + (runPerks.gStreakStep ?? 0),
              cap: (STREAK_BONUS_CAPS[difficulty] ?? 1) + (runPerks.gStreakCap ?? 0),
              betLimit,
          }
        : null;
    const boosterPriceOf = (key) => boosterCostOf(key, currentPoints, boosterBuys[key] ?? 0, runPerks, boosterCtx);
    const boosterBlock = (key) => boosterBlockOf(key, boosterCtx);

    useEffect(() => {
        let live = true;
        preloadHallOfFame().then((list) => {
            if (live) progressSeedGambling(list);
        });
        return () => {
            live = false;
        };
    }, []);
    const saveRun = (run) => {
        saveRunToHall(run).then((saved) => {
            if (!saved) toast.error("This run couldn't be saved to your Hall of Fame: the browser's storage is full or blocked.", { duration: 7000 });
        });
    };
    const recordPoints = (p) => setPointsHistory((h) => [...h, p]);

    const navigate = useNavigate();
    const prevPointsRef = useRef(0);
    const prevGoalRef = useRef(0);
    const firstGambleRef = useRef(false);
    const betInputRef = useRef(null);
    const lastLoadingMessageRef = useRef("");
    const [open, setOpen] = useState(false);
    const buttonRef = useRef(null);
    const dropdownRef = useRef(null);
    const dropdownCoords = useRef({});
    const tooltipRef = useRef(null);
    const settleSeriesRef = useRef(null);
    const selectedLabel = difficulty || "Select difficulty";

    useEffect(() => {
        const savedState = localStorage.getItem(STORAGE_KEY);
        if (savedState) {
            try {
                const parsed = JSON.parse(savedState);
                if (!parsed?.difficulty || !(parsed.goalPoints > 0)) {
                    localStorage.removeItem(STORAGE_KEY);
                    return;
                }
                setDifficulty(parsed.difficulty);
                setCurrentPoints(parsed.currentPoints);
                setGoalPoints(parsed.goalPoints);
                setConsecutiveLosses(parsed.consecutiveLosses || 0);
                setConsecutiveWins(parsed.consecutiveWins || 0);
                setBestMultiplier(parsed.bestMultiplier || null);
                setWorstMultiplier(parsed.worstMultiplier || null);
                setTotalBets(parsed.totalBets || 0);
                setTotalEarned(parsed.totalEarned || 0);
                setTotalLost(parsed.totalLost || 0);
                setTotalJackpots(parsed.totalJackpots || 0);
                setTotalSuperJackpots(parsed.totalSuperJackpots || 0);
                setTotalWins(parsed.totalWins || 0);
                setSumOfMultipliers(parsed.sumOfMultipliers || 0);
                setSumOfStreakBonuses(parsed.sumOfStreakBonuses || 0);
                setBiggestWin(parsed.biggestWin || 0);
                setLongestWinStreak(parsed.longestWinStreak || 0);
                setLongestLossStreak(parsed.longestLossStreak || 0);
                setLostBets(parsed.lostBets ?? (parsed.longestLossStreak || 0));
                setWinStreakBonus(parsed.winStreakBonus || 0);
                setMaxPointsReached(parsed.maxPointsReached || 0);
                setSeriesMode(parsed.seriesMode || null);
                const savedSeries = parsed.series && typeof parsed.series === "object" ? parsed.series : null;
                const restoredSeries = savedSeries?.phase === "pause" && savedSeries.resume ? savedSeries.resume : savedSeries?.phase === "over" ? { ...savedSeries, phase: "done" } : savedSeries;
                setSeries(restoredSeries);
                setSeriesResult(parsed.seriesResult && restoredSeries ? parsed.seriesResult : null);
                setSeriesPayout(parsed.seriesPayout ?? null);
                setBetsSinceSeries(Number.isFinite(parsed.betsSinceSeries) ? parsed.betsSinceSeries : SERIES_COOLDOWN);
                setPointsHistory(Array.isArray(parsed.pointsHistory) && parsed.pointsHistory.length ? parsed.pointsHistory : [parsed.currentPoints]);
                setStartPoints(parsed.startPoints ?? null);
                setRunId(parsed.runId ?? newRunId());
                setSeriesPlayed(parsed.seriesPlayed || 0);
                setSeriesWon(parsed.seriesWon || 0);
                setRisk(RISKS[parsed.risk] ? parsed.risk : "normal");
                setArmedBooster(parsed.armedBooster ?? null);
                setArmedPrice(parsed.armedPrice || 0);
                setBoosterBuys(parsed.boosterBuys ?? {});
                setBoosterSpent(parsed.boosterSpent || 0);
                setBoosterCooldown(parsed.boosterCooldown || 0);
                setModifiers(Array.isArray(parsed.modifiers) ? parsed.modifiers : []);
                setModifierOffer(Array.isArray(parsed.modifierOffer) ? parsed.modifierOffer : null);
                setRunBets(parsed.runBets || 0);
                setSeriesBets(parsed.seriesBets || 0);
                setRefundBets(parsed.refundBets || 0);
                setRefundsUsed(parsed.refundsUsed || 0);
                setLostPile(Array.isArray(parsed.lostPile) ? parsed.lostPile : []);
                setRiskBets(parsed.riskBets ?? {});
                setDailyKey(parsed.dailyKey ?? null);
                setStreakShields(parsed.streakShields || 0);
                setLifelineUsed(!!parsed.lifelineUsed);
                setDirectorUsed(!!parsed.directorUsed);
                setRules(parsed.rules ?? 1);
                setBetLimit(Number.isFinite(parsed.betLimit) ? parsed.betLimit : null);
                const last = parsed.lastResult;
                if (last && Number.isFinite(last.multiplier)) {
                    setMultiplier(last.multiplier);
                    setRawRoll(Number.isFinite(last.raw) ? last.raw : null);
                    setLastEffects(Array.isArray(last.effects) ? last.effects : []);
                    setLastSaves(Array.isArray(last.saves) ? last.saves : []);
                    setGambledAmount(last.bet || 0);
                    setResultMessage(last.message || "");
                    setJackpotType(last.jackpot ?? null);
                    setPointsChange(Number.isFinite(last.change) ? last.change : null);
                }
                prevPointsRef.current = parsed.currentPoints;
                prevGoalRef.current = parsed.goalPoints;
                firstGambleRef.current = true;
                let pending = null;
                try {
                    pending = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
                } catch {
                    pending = null;
                }
                localStorage.removeItem("pendingSeriesApply");
                localStorage.removeItem("seriesEndTime");
                if (pending && Number.isFinite(pending.newPoints)) {
                    setCurrentPoints(pending.newPoints);
                    setPointsHistory((h) => [...h, pending.newPoints]);
                    setMaxPointsReached((m) => Math.max(m, pending.newPoints));
                }
                if (parsed.isSeriesActive && !savedSeries && !pending) toast("Series work differently now, so your unfinished series was called off. You didn't lose any points.", { icon: "🔄", duration: 6000 });
                const points = pending && Number.isFinite(pending.newPoints) ? pending.newPoints : parsed.currentPoints;
                const finished = parsed.goalPoints > 0 && (!restoredSeries || restoredSeries.phase === "done") && !parsed.seriesPayout && (points >= parsed.goalPoints || points <= 0);
                if (finished) {
                    setSeries(null);
                    setSeriesResult(null);
                    setIsWin(points >= parsed.goalPoints);
                    setCloseOnLoad(true);
                    return;
                }
                setShowDifficultyOverlay(false);
                setShowIntro(false);
            } catch (err) {
                console.error("Failed to parse saved game state:", err);
            }
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                buttonRef.current &&
                !buttonRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!difficulty || !(goalPoints > 0)) return;
        saveGameState();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        difficulty,
        currentPoints,
        goalPoints,
        consecutiveWins,
        consecutiveLosses,
        bestMultiplier,
        worstMultiplier,
        totalBets,
        totalEarned,
        totalLost,
        totalJackpots,
        totalSuperJackpots,
        totalWins,
        sumOfMultipliers,
        sumOfStreakBonuses,
        biggestWin,
        longestWinStreak,
        longestLossStreak,
        lostBets,
        winStreakBonus,
        series,
        seriesPayout,
        betsSinceSeries,
        pointsHistory,
        runId,
        seriesPlayed,
        seriesWon,
        risk,
        armedBooster,
        armedPrice,
        boosterBuys,
        boosterSlots,
        boosterSpent,
        boosterCooldown,
        modifiers,
        modifierOffer,
        runBets,
        seriesBets,
        refundBets,
        refundsUsed,
        lostPile,
        riskBets,
        dailyKey,
        streakShields,
        lifelineUsed,
        directorUsed,
        multiplier,
        rawRoll,
        lastEffects,
        lastSaves,
        isCalculating,
        seriesMode,
        seriesResult,
        maxPointsReached,
        startPoints,
        rules,
        betLimit,
    ]);

    const saveGameState = (newState = {}) => {
        const stateToSave = {
            difficulty,
            currentPoints,
            goalPoints,
            consecutiveWins,
            consecutiveLosses,
            bestMultiplier,
            worstMultiplier,
            totalBets,
            totalEarned,
            totalLost,
            totalJackpots,
            totalSuperJackpots,
            totalWins,
            sumOfMultipliers,
            sumOfStreakBonuses,
            biggestWin,
            longestWinStreak,
            longestLossStreak,
            lostBets,
            winStreakBonus,
            maxPointsReached,
            seriesMode,
            series,
            seriesResult,
            seriesPayout,
            betsSinceSeries,
            pointsHistory,
            startPoints,
            runId,
            seriesPlayed,
            seriesWon,
            risk,
            armedBooster,
            armedPrice,
            boosterBuys,
            boosterSlots,
            boosterSpent,
            boosterCooldown,
            modifiers,
            modifierOffer,
            runBets,
            seriesBets,
            refundBets,
            refundsUsed,
            lostPile,
            riskBets,
            dailyKey,
            streakShields,
            lifelineUsed,
            directorUsed,
            rules,
            betLimit,
            lastResult:
                multiplier !== null && !isCalculating
                    ? { multiplier, raw: rawRoll, effects: lastEffects, saves: lastSaves, bet: gambledAmount, message: resultMessage, jackpot: jackpotType, change: pointsChange }
                    : null,
            ...newState,
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
        } catch (error) {
            console.error("Couldn't save the Gambling game:", error);
        }
    };

    useEffect(() => {
        if (showGameOverScreen) {
            const autoRestartTimeout = setTimeout(() => {
                setShowGameOverScreen(false);
                restartSameDifficulty();
                toast("Restarted automatically due to inactivity", {
                    icon: "🔁",
                    duration: 5000,
                });
            }, 100000);

            return () => clearTimeout(autoRestartTimeout);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showGameOverScreen]);

    const buildRun = () => ({
        id: runId ?? "current",
        at: Date.now(),
        difficulty,
        mode: seriesMode === "extended" ? "extended" : "standard",
        won: isWin,
        start: startPoints,
        goal: goalPoints,
        final: currentPoints,
        best: maxPointsReached,
        bets: totalBets,
        wins: totalWins,
        bestX: bestMultiplier,
        worstX: worstMultiplier,
        sumX: sumOfMultipliers,
        sumBonus: sumOfStreakBonuses,
        earned: totalEarned,
        lost: totalLost,
        biggestWin,
        longestWin: longestWinStreak,
        longestLoss: longestLossStreak,
        jackpots: totalJackpots,
        superJackpots: totalSuperJackpots,
        seriesPlayed,
        seriesWon,
        history: downsample(pointsHistory, 160),
        daily: dailyKey,
        modifiers,
        boosters: boosterBuys,
        boosterSpent,
        riskBets,
        runBets,
        seriesBets,
        refundBets,
        refunds: refundsUsed,
        betLimit,
    });

    const runEvent = () => {
        const finishedDaily = dailyKey ? { ...daily, [dailyKey]: { ...(daily[dailyKey] || {}), status: isWin ? "won" : "lost" } } : null;
        const week = (() => {
            if (!dailyKey || !isWin) return false;
            const [y, m, d] = dailyKey.split("-").map(Number);
            const day = new Date(y, m - 1, d);
            const monday = new Date(y, m - 1, d - ((day.getDay() + 6) % 7));
            return Array.from({ length: 7 }, (_, i) => dayKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))).every((key) => finishedDaily[key]?.status === "won");
        })();
        progressGamblingEvent({
            kind: "run",
            won: isWin,
            difficulty,
            mode: seriesMode === "extended" ? "extended" : "standard",
            start: startPoints ?? 0,
            goal: goalPoints,
            final: currentPoints,
            best: maxPointsReached,
            minPoints: pointsHistory.length ? Math.min(...pointsHistory) : currentPoints,
            bets: runBets,
            lostBets,
            twists: modifiers.length,
            daily: dailyKey,
            dailyStreak: finishedDaily ? dailyWinStreak(finishedDaily, (() => { const [y, m, d] = dailyKey.split("-").map(Number); return new Date(y, m - 1, d); })()) : 0,
            perfectWeek: week,
        });
    };

    useEffect(() => {
        if (!showGameOverScreen) return;
        runEvent();
        saveRun({ ...buildRun(), id: runId ?? newRunId() });
        if (dailyKey) setDaily(saveDailyEntry(dailyKey, { status: isWin ? "won" : "lost", final: currentPoints, bets: runBets }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showGameOverScreen]);

    useEffect(() => {
        if (!closeOnLoad || !hallReady) return;
        setCloseOnLoad(false);
        if (!hallOfFame.some((r) => r.id === runId)) {
            runEvent();
            saveRun({ ...buildRun(), id: runId ?? newRunId() });
        }
        if (dailyKey && !["won", "lost"].includes(daily[dailyKey]?.status)) {
            setDaily(saveDailyEntry(dailyKey, { status: isWin ? "won" : "lost", final: currentPoints, bets: runBets }));
        }
        confirmRestart();
        toast(`Your finished ${difficultyName(difficulty)} run was closed. You can find it in your Hall of Fame.`, { icon: "🏁", duration: 5000 });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [closeOnLoad, hallReady]);

    const confirmRestartRef = useRef(null);

    useEffect(() => {
        const handleBeforeUnload = () => {
            if (showGameOverScreen) {
                confirmRestartRef.current?.();
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [showGameOverScreen]);

    useEffect(() => {
        if (showGameOverScreen || showIntro || showDifficultyOverlay || closeOnLoad || !difficulty) return;
        if (goalPoints <= 0 || isSeriesActive || seriesPayout) return;
        if (currentPoints < goalPoints && currentPoints > 0 && !outOfBets) return;
        const timeout = setTimeout(() => {
            setIsWin(currentPoints >= goalPoints);
            setSeriesResult(null);
            setShowGameOverScreen(true);
        }, RUN_END_DELAY + 500);
        return () => clearTimeout(timeout);
    }, [currentPoints, goalPoints, outOfBets, isSeriesActive, seriesPayout, showGameOverScreen, showIntro, showDifficultyOverlay, closeOnLoad, difficulty]);

    useEffect(() => {
        if (!seriesResult) return;
        const timer = setTimeout(() => setSeriesResult(null), SERIES_RESULT_LINGER);
        return () => clearTimeout(timer);
    }, [seriesResult]);

    useEffect(() => {
        if (series?.phase !== "pause") return;
        const timer = setTimeout(() => {
            setSeries((cur) => (cur?.phase === "pause" && cur.resume ? cur.resume : cur));
            setResultMessage("");
            setMultiplier(null);
        }, SERIES_PAUSE);
        return () => clearTimeout(timer);
    }, [series?.phase, series?.rolls]);

    useEffect(() => {
        if (series?.phase !== "over") return;
        const timer = setTimeout(() => setSeries((cur) => (cur?.phase === "over" ? { ...cur, phase: "done" } : cur)), SERIES_END_PAUSE);
        return () => clearTimeout(timer);
    }, [series?.phase]);

    useEffect(() => {
        if (!seriesPayout) return;
        const timer = setTimeout(() => settleSeriesRef.current?.(), Math.max(0, seriesPayout.settleAt - Date.now()));
        return () => clearTimeout(timer);
    }, [seriesPayout]);

    useEffect(() => {
        if (!seriesResult) return;
        const handleClick = () => {
            settleSeriesRef.current?.();
            setSeriesResult(null);
            setSeries((cur) => (cur?.phase === "over" ? { ...cur, phase: "done" } : cur));
        };
        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
    }, [seriesResult]);

    useEffect(() => {
        if (hoveredDifficulty && dropdownRef.current && tooltipRef.current) {
            const dropdownRect = dropdownRef.current.getBoundingClientRect();
            const tooltipRect = tooltipRef.current.getBoundingClientRect();

            let tooltipTop = tooltipCoords.top;

            if (tooltipRect.bottom > dropdownRect.bottom) {
                tooltipTop -= tooltipRect.bottom - dropdownRect.bottom;
            } else if (tooltipRect.top < dropdownRect.top) {
                tooltipTop += dropdownRect.top - tooltipRect.top;
            }

            setTooltipCoords((prev) => ({ ...prev, top: tooltipTop }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hoveredDifficulty]);

    const toggleDropdown = () => {
        if (open) setOpen(false);
        else {
            const rect = buttonRef.current.getBoundingClientRect();
            dropdownCoords.current = { top: rect.bottom + 4, left: rect.left };
            setOpen(true);
        }
    };

    const handleSelectDifficulty = (diff) => {
        setDifficulty(diff);
        setOpen(false);
        setSeriesMode(null);
    };

    const rollStartAndGoal = (diff) => {
        const { start, goal } = DIFFICULTIES[diff];
        const startGen = randomUniform(start[0], start[1]);
        const goalGen = randomUniform(goal[0], goal[1]);
        const starter = start[0] === start[1] ? start[0] : Math.round(startGen());
        const goalPts = Math.round(goalGen());
        const p = difficultyPerks(gPerks, diff, RULES_VERSION);
        return {
            limit: betLimitOf(goalPts, starter),
            starter: Math.round(starter * (1 + p.gStart / 100) * (1 + (p.gOldMoney ?? 0))),
            goalPts: Math.round(goalPts * (1 - p.gGoal / 100) * (1 - 0.2 * (p.gShortcut ?? 0))),
        };
    };

    const beginRun = ({ diff, starter, goalPts, limit, daily: dailyRun = null, mods = [] }) => {
        prevPointsRef.current = 0;
        prevGoalRef.current = 0;
        firstGambleRef.current = false;

        setCurrentPoints(starter);
        setGoalPoints(goalPts);
        setMaxPointsReached(starter);
        setPointsHistory([starter]);
        setStartPoints(starter);
        setIsLocked(false);
        const freshRunId = newRunId();
        progressStartGamblingRun(freshRunId);
        setRunId(freshRunId);
        setSeriesPlayed(0);
        setSeriesWon(0);
        setBet("");
        setIsCalculating(false);
        setResultMessage("");
        setMultiplier(null);
        setShowGameOverScreen(false);
        setIsWin(false);
        setPointsChange(null);
        setShowIntro(true);
        setShowDifficultyOverlay(false);
        setTotalBets(0);
        setSumOfMultipliers(0);
        setBestMultiplier(null);
        setWorstMultiplier(null);
        setTotalEarned(0);
        setTotalLost(0);
        setTotalJackpots(0);
        setTotalSuperJackpots(0);
        setTotalWins(0);
        setBiggestWin(0);
        setLongestWinStreak(0);
        setLongestLossStreak(0);
        setLostBets(0);
        setConsecutiveWins(0);
        setConsecutiveLosses(0);
        setWinStreakBonus(0);
        setSumOfStreakBonuses(0);
        setSeries(null);
        setSeriesResult(null);
        setSeriesPayout(null);
        setBetsSinceSeries(0);

        setRisk("normal");
        setArmedBooster(null);
        setBoosterBuys({});
        setBoosterSpent(0);
        setBoosterCooldown(0);
        const slots = gBoostOf(progress).slots;
        setModifiers(mods);
        setModifierOffer(null);
        setRunBets(0);
        setSeriesBets(0);
        setRefundBets(0);
        setRefundsUsed(0);
        setLostPile([]);
        setRiskBets({});
        setDailyKey(dailyRun);
        setLastEffects([]);
        setBetTwist(null);
        setSeriesTwist(null);
        setLastSaves([]);
        setStreakShields(0);
        setLifelineUsed(false);
        setDirectorUsed(false);
        setRules(RULES_VERSION);
        setBetLimit(limit);

        saveGameState({
            difficulty: diff,
            currentPoints: starter,
            goalPoints: goalPts,
            pointsHistory: [starter],
            startPoints: starter,
            runId: freshRunId,
            seriesPlayed: 0,
            seriesWon: 0,
            series: null,
            seriesResult: null,
            seriesPayout: null,
            betsSinceSeries: 0,
            risk: "normal",
            armedBooster: null,
            boosterBuys: {},
            boosterSpent: 0,
            boosterCooldown: 0,
            modifiers: mods,
            modifierOffer: null,
            runBets: 0,
            seriesBets: 0,
            refundBets: 0,
            refundsUsed: 0,
            lostPile: [],
            riskBets: {},
            dailyKey: dailyRun,
            streakShields: 0,
            lifelineUsed: false,
            directorUsed: false,
            boosterSlots: slots,
            rules: RULES_VERSION,
            betLimit: limit,
        });
    };

    const startDaily = () => {
        const setup = dailySetup(dayKeyOf());
        if (loadDaily()[setup.dayKey]) return;
        setDifficulty(setup.difficulty);
        setSeriesMode("normal");
        setDaily(saveDailyEntry(setup.dayKey, { status: "playing", difficulty: setup.difficulty, goal: setup.goal }));
        beginRun({ diff: setup.difficulty, starter: setup.start, goalPts: setup.goal, limit: betLimitOf(setup.goal, setup.start), daily: setup.dayKey, mods: [setup.modifier] });
        saveGameState({ seriesMode: "normal", difficulty: setup.difficulty });
    };

    const startGame = () => {
        if (seriesModeDraft === "daily") return startDaily();
        if (!difficulty) return;
        const mode = seriesModeDraft || null;
        setSeriesMode(mode);
        saveGameState({ seriesMode: mode });
        beginRun({ diff: difficulty, ...rollStartAndGoal(difficulty) });
    };

    const restartSameDifficulty = () => {
        if (dailyKey) return confirmRestart();
        if (!difficulty) return;
        beginRun({ diff: difficulty, ...rollStartAndGoal(difficulty) });
    };

    const handleBetChange = (e) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) setBet(value);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !isButtonLocked && bet.trim() !== "") {
            e.preventDefault();
            handleGamble();
        }
    };

    const seriesLock = (() => {
        if (seriesMode !== "extended" || !difficulty) return "off";
        if (outOfBets) return "bets";
        if (currentPoints < MIN_STAKE) return "points";
        if (betsSinceSeries < SERIES_COOLDOWN) return "cooldown";
        const stake = parseInt(bet, 10);
        if (!Number.isFinite(stake) || stake < MIN_STAKE || stake > currentPoints) return "stake";
        return null;
    })();

    const startSeries = () => {
        if (isSeriesActive || seriesResult || seriesPayout || isCalculating || modifierOffer) return;
        if (seriesLock === "off" || seriesLock === "bets") return;
        if (seriesLock === "points") return toast.error(`You need at least ${MIN_STAKE} points for a series!`);
        if (seriesLock === "cooldown") return toast(`Place ${SERIES_COOLDOWN - betsSinceSeries} more ${SERIES_COOLDOWN - betsSinceSeries === 1 ? "bet" : "bets"} before your next series.`, { icon: "⏳" });
        if (seriesLock === "stake") return toast.error(`Type a stake between ${MIN_STAKE} and ${fmt(currentPoints)} points first!`);
        const stake = parseInt(bet, 10);
        setSeries(newSeries(setsToWinOf(difficulty), stake));
        setBetTwist(null);
        setSeriesTwist(null);
        setSeriesResult(null);
        setBetsSinceSeries(0);
        if (rules >= 5) setSeriesBets((n) => n + 1);
        setBet("");
        setResultMessage("");
        setMultiplier(null);
        toast(`🏆 Series started with ${fmt(stake)} points at stake! Win sets by taking rounds!`, { icon: "🎯", duration: 4000 });
    };

    const seriesOverToast = (won, ot) =>
        toast(`${series.setsToWin === 1 ? "This match has" : "These series have"} been ${won ? "WON" : "LOST"}${ot ? ` in Overtime${ot > 1 ? ` #${ot}` : ""}` : ""}! ${won ? "🏆🔥" : ""}`, { icon: won ? "🎉" : "😢", duration: SERIES_APPLY_DELAY });

    const finishSeries = (done) => {
        const outcome = seriesOutcomeOf(done, difficulty, { modifiers, perks: runPerks });
        setSeriesResult(outcome);
        setSeriesPayout({ change: outcome.change, settleAt: Date.now() + SERIES_APPLY_DELAY });
        setSeriesPlayed((n) => n + 1);
        if (outcome.isWin) setSeriesWon((n) => n + 1);
        const wins = outcome.isWin ? consecutiveWins + 1 : 0;
        const losses = outcome.isWin ? 0 : consecutiveLosses + 1;
        setConsecutiveWins(wins);
        setConsecutiveLosses(losses);
        setLongestWinStreak((prev) => Math.max(prev, wins));
        setLongestLossStreak((prev) => Math.max(prev, losses));
        const last = done.history[done.history.length - 1];
        progressGamblingEvent({
            kind: "series",
            won: outcome.isWin,
            bestOf: done.setsToWin * 2 - 1,
            setsWon: done.won,
            setsLost: done.lost,
            overtimes: done.history.filter((set) => set.wins + set.losses > MAX_ROUNDS).length,
            bagel: done.history.some((set) => set.won && set.losses === 0),
            reverse: outcome.isWin && done.setsToWin >= 3 && done.history.length >= 4 && !done.history[0].won && !done.history[1].won,
            stake: done.stake,
            change: outcome.change,
            lastSet: last,
            streak: wins,
            festiveTwists: done.twists ?? 0,
        });
    };

    const rollSeries = () => {
        if (!series || series.phase !== "live" || isCalculating) return;
        const range = DIFFICULTIES[difficulty].multiplier;
        const chance = rollChanceOf(series, runPerks);
        const natural = () => {
            const good = Math.random() < chance;
            return { won: good, x: seriesRollX(good, range) };
        };
        const rolled = natural();
        const turned = twistSeriesRoll(getFestive().event?.id, rolled.x, { min: range[0], max: range[1], reroll: () => natural().x });
        const { won, x } = turned ?? rolled;
        setIsCalculating(true);
        setTimeout(() => {
            const { state, event, took, wonSet } = stepSeries(turned ? { ...series, twists: (series.twists ?? 0) + 1 } : series, won);
            setMultiplier(x);
            setResultMessage(seriesRollMessage(x));
            if (turned) setSeriesTwist({ ...turned.twist, key: state.rolls });
            setSeries(state);
            const ot = series.ot;
            if (event === "round") toast(`The ${ot ? "OT " : ""}round has been ${took ? "won" : "lost"}!`, { icon: took ? "😜" : "🥺", duration: 2000 });
            if (event === "overtime") toast(`Overtime coming in for this ${series.setsToWin === 1 ? "match" : "set"}! 🔥`, { icon: "⚔️", duration: 4000 });
            if (event === "otTie") {
                const msg =
                    ot === 1
                        ? "Overtime is tied 3-3! Starting new overtime block..."
                        : ot === 2
                          ? "Another overtime block tied 3-3! Starting new overtime block..."
                          : ot === 3
                            ? "That's a tough battle we got here! Yet another overtime block tied 3-3! Starting new overtime block..."
                            : "A tie again! Impressing! Starting new overtime block...";
                toast(msg, { icon: "🔄", duration: 4000 });
            }
            if (event === "set") {
                toast(`The set ${series.won + series.lost + 1} has been ${wonSet ? "won" : "lost"}${ot ? ` in overtime${ot > 1 ? ` #${ot}` : ""}` : ""}!`, { icon: wonSet ? "🤯" : "😞", duration: 4000 });
            }
            if (event === "series") {
                seriesOverToast(wonSet, ot);
                finishSeries(state);
            }
            setIsCalculating(false);
        }, SERIES_ROLL_DELAY);
    };

    const settleSeries = () => {
        if (!seriesPayout) return;
        const { change } = seriesPayout;
        const next = Math.max(0, currentPoints + change);
        setSeriesPayout(null);
        setCurrentPoints(next);
        recordPoints(next);
        setPointsChange(change);
        setMaxPointsReached((m) => Math.max(m, next));
        if (change >= 0) {
            setTotalEarned((e) => e + change);
            setBiggestWin((b) => Math.max(b, change));
        } else setTotalLost((l) => l - change);
        saveGameState({ currentPoints: next, seriesPayout: null });
    };
    settleSeriesRef.current = settleSeries;

    const inSeries = isSeriesActive && seriesMode === "extended";

    const handleGamble = () => {
        if (seriesResult && !isSeriesActive) {
            settleSeriesRef.current?.();
            setSeriesResult(null);
            return;
        }
        if (inSeries) return rollSeries();
        if (!bet) return toast.error("Please enter a bet amount!");
        if (modifierOffer) return toast("Pick a twist for your run first!", { icon: "🃏" });
        if (outOfBets) return;

        const betAmount = parseInt(bet, 10);
        if (betAmount === 0) return toast.error("You can't gamble with 0 points!");
        if (betAmount > currentPoints) return toast.error("You don't have enough points!");

        firstGambleRef.current = true;
        setJackpotType(null);
        const previousPoints = currentPoints;

        const availableMessages =
            DIFFICULTY_LOADING_MESSAGES[difficulty] ?? DIFFICULTY_LOADING_MESSAGES.Normal;
        let randomLoadingMsg;
        do {
            randomLoadingMsg = availableMessages[Math.floor(Math.random() * availableMessages.length)];
        } while (randomLoadingMsg === lastLoadingMessageRef.current && availableMessages.length > 1);
        lastLoadingMessageRef.current = randomLoadingMsg;

        setGambledAmount(betAmount);
        setBet("");

        setResultMessage(randomLoadingMsg);
        setMultiplier(null);
        setPointsChange(null);
        setBetTwist(null);
        setIsCalculating(true);

        const config = DIFFICULTIES[difficulty];
        const [min] = config.multiplier;
        const rng = dailyKey ? seededRng(`${dailyKey}:${runBets}`) : Math.random;
        const jackpotMul = riskJackpotOf(risk, runPerks) * (modifiers.includes("fever") ? twistValuesOf(rules).fever : 1) * (1 + runPerks.gJackpot / 100);
        const superMul = 1 + runPerks.gSuperLuck / 100;
        const effects = [];
        const magnet = armedBooster === "magnet";
        if (magnet) effects.push(`Magnet ${MAGNET_POWER}× jackpot chance`);
        const rollOptions = { rng, jackpotMul: jackpotMul * (magnet ? MAGNET_POWER : 1), superMul, rules, curve: curveOf(difficulty) };
        let roll = rollMultiplier(config, rollOptions);
        if (armedBooster === "steady") {
            const rolls = [roll, rollMultiplier(config, rollOptions), rollMultiplier(config, rollOptions)];
            effects.push(`Steady Aim ${rolls.map((r) => `${r.raw.toFixed(2)}x`).join(" / ")}`);
            roll = [...rolls].sort((a, b) => a.raw - b.raw)[1];
        }
        let rerollSaved = false;
        let rerollOverpaid = false;
        if (armedBooster === "reroll") {
            const second = rollMultiplier(config, rollOptions);
            effects.push(`Re-roll ${roll.raw.toFixed(2)}x / ${second.raw.toFixed(2)}x`);
            if (second.raw > roll.raw) {
                rerollSaved = roll.raw < 1 && second.raw > 1;
                const shapeOpts = { risk, modifiers, min, betShare: betAmount / Math.max(currentPoints, 1), betIndex: runBets + 1, perks: {}, rules };
                const shaped = (r) => Math.round((r.jackpotType ? r.raw : shapeMultiplier(Math.round(r.raw * 100) / 100, shapeOpts, [])) * 100) / 100;
                const extra = Math.round(betAmount * shaped(second)) - Math.round(betAmount * shaped(roll));
                rerollOverpaid = armedPrice > 0 && extra > 0 && extra < armedPrice;
                roll = second;
            }
        }
        const rolledRaw = Math.round(roll.raw * 100) / 100;
        const jackpotTypeLocal = roll.jackpotType;
        const holiday = getFestive().event?.id ?? null;
        const twistRng = dailyKey ? seededRng(`${dailyKey}:${runBets}:${holiday}`) : Math.random;
        const turned =
            holiday && !jackpotTypeLocal && !armedBooster
                ? twistBet(holiday, rolledRaw, {
                      min,
                      max: config.multiplier[1],
                      center: (rules >= 2 && curveOf(difficulty)?.center) || (min + config.multiplier[1]) / 1.7,
                      reroll: () => rollMultiplier({ ...config, jackpot: null, superjackpot: null }, { rng: twistRng, rules, curve: curveOf(difficulty) }).raw,
                      rng: twistRng,
                  })
                : null;
        if (turned) effects.push(`${gamblingTwistOf(holiday).name} ${turned.twist.text}`);
        const twistedRaw = turned?.x ?? rolledRaw;
        let rawMultiplier = twistedRaw;
        if (jackpotTypeLocal && runPerks.gBigSpender) {
            const boost = 1 + 0.5 * runPerks.gBigSpender;
            rawMultiplier *= boost;
            effects.push(`Big Spender ×${boost.toFixed(2)}`);
        }
        if (!jackpotTypeLocal) {
            rawMultiplier = shapeMultiplier(
                rawMultiplier,
                { risk, modifiers, min, betShare: betAmount / Math.max(currentPoints, 1), betIndex: runBets + 1, perks: runPerks, rules },
                effects
            );
            if (runPerks.gLuckySeven && (runBets + 1) % 7 === 0) {
                const lucky = 0.77 * runPerks.gLuckySeven;
                rawMultiplier += lucky;
                effects.push(`Lucky Seven +${lucky.toFixed(2)}x`);
            }
            const beforeLanding = Math.round(rawMultiplier * 100) / 100;
            if (runPerks.gSoftLanding && beforeLanding < 0.99) {
                const landed = Math.min(0.99, Math.round((beforeLanding + runPerks.gSoftLanding) * 100) / 100);
                if (landed > beforeLanding) effects.push(`Soft Landing +${(landed - beforeLanding).toFixed(2)}x`);
                rawMultiplier = landed;
            }
            const beforeChute = Math.round(rawMultiplier * 100) / 100;
            if (armedBooster === "parachute" && beforeChute < PARACHUTE_FLOOR) {
                effects.push(`Parachute +${(PARACHUTE_FLOOR - beforeChute).toFixed(2)}x`);
                rawMultiplier = PARACHUTE_FLOOR;
            }
        }

        if (jackpotTypeLocal === "jackpot") setTotalJackpots((p) => p + 1);
        if (jackpotTypeLocal === "superjackpot") setTotalSuperJackpots((p) => p + 1);

        const roundedMultiplier = Math.round(rawMultiplier * 100) / 100;
        const saves = [];
        if (!jackpotTypeLocal) {
            const helpers = SAVE_SKILLS.filter(([label]) => effects.some((e) => e.startsWith(label))).map(([, id]) => id);
            if (helpers.length) {
                const bare = Math.round(shapeMultiplier(twistedRaw, { risk, modifiers, min, betShare: betAmount / Math.max(currentPoints, 1), betIndex: runBets + 1, perks: {}, rules }, []) * 100) / 100;
                if (bare < 1 && roundedMultiplier > 1) saves.push({ ids: helpers, text: `turned a ${fmtX(bare)} roll into a win` });
                else if (bare <= 0 && roundedMultiplier > 0) saves.push({ ids: helpers, wipe: true, text: `saved you from a ${fmtX(bare)} wipe-out` });
            }
        }

        let newConsecutiveWins = consecutiveWins;
        let newConsecutiveLosses = consecutiveLosses;
        let streakBonusToApply = 0;

        if (roundedMultiplier > 1.0) {
            newConsecutiveWins += armedBooster === "kindling" ? 3 : 1;
            if (armedBooster === "kindling") effects.push("Kindling +2 wins");
            newConsecutiveLosses = 0;
            streakBonusToApply = streakBonusAt(newConsecutiveWins, boosterCtx);
        } else if (roundedMultiplier < 1.0) {
            newConsecutiveLosses += 1;
            const keptBonus = streakBonusAt(consecutiveWins, boosterCtx);
            if (armedBooster === "guard" && consecutiveWins >= 1) {
                streakBonusToApply = keptBonus;
                effects.push(`Streak Guard: ${consecutiveWins}-win streak kept`);
            } else if (consecutiveWins >= 3 && streakShields < runPerks.gStreakShield) {
                streakBonusToApply = keptBonus;
                setStreakShields((n) => n + 1);
                effects.push("Streak Shield");
                saves.push({ ids: ["gStreakShield"], text: `kept your ${consecutiveWins}-win streak and its bonus alive` });
            } else {
                streakBonusToApply = rules < 2 ? keptBonus : lastStreakBonus(roundedMultiplier, keptBonus);
                newConsecutiveWins = 0;
            }
        }

        setWinStreakBonus(streakBonusToApply);

        const effectiveMultiplierRaw = roundedMultiplier + streakBonusToApply;
        const effectiveMultiplier = Math.round(effectiveMultiplierRaw * 100) / 100;

        setTimeout(() => {
            setMultiplier(effectiveMultiplier);
            const winnings = Math.round(betAmount * effectiveMultiplier);
            let netChange = winnings - betAmount;
            const shieldSaved = armedBooster === "shield" && netChange < 0;
            if (armedBooster === "shield" && netChange < 0) {
                const block = runPerks.gShieldPower || 50;
                netChange = Math.ceil(netChange * (1 - block / 100));
                effects.push(block === 50 ? "Shield: half the loss" : `Shield: ${block}% blocked`);
            }
            if (armedBooster === "double") {
                const times = netChange > 0 && runPerks.gDoublePower ? runPerks.gDoublePower : 2;
                netChange = Math.round(netChange * times);
                effects.push(times === 2 ? "Double Down" : `Double Down ×${times.toFixed(2)}`);
            }
            if (runPerks.gInterest && netChange > 0) {
                const more = Math.round((netChange * runPerks.gInterest) / 100);
                netChange += more;
                if (more > 0) effects.push(`Interest +${more}`);
            }
            if (modifiers.includes("cashback") && netChange < 0) {
                const back = Math.min(Math.round(betAmount * twistValuesOf(rules).cashback), -netChange);
                netChange += back;
                effects.push(`Cashback +${back}`);
            }
            if (runPerks.gHouseMoney && netChange < 0) {
                const back = Math.min(Math.round((betAmount * runPerks.gHouseMoney) / 100), -netChange);
                netChange += back;
                if (back > 0) effects.push(`House Money +${back}`);
            }
            if (armedBooster === "mulligan" && netChange < 0) {
                effects.push(`Mulligan +${fmt(-netChange)}`);
                netChange = 0;
            }
            const lifelineMiss = rules >= 3 && effectiveMultiplier < 0 && Math.random() >= skillStrengthOf(difficulty, rules);
            if (runPerks.gLifeline && !lifelineUsed && previousPoints + netChange <= 0 && lifelineMiss) effects.push("Lifeline: no luck against a negative roll");
            if (runPerks.gLifeline && !lifelineUsed && previousPoints + netChange <= 0 && !lifelineMiss) {
                const keep = Math.max(1, Math.round((betAmount * runPerks.gLifeline) / 100));
                netChange = keep - previousPoints;
                setLifelineUsed(true);
                effects.push(`Lifeline: kept ${keep}`);
                saves.unshift({ ids: ["gLifeline"], text: `kept ${fmt(keep)} ${keep === 1 ? "point" : "points"} instead of none` });
            }
            const newPoints = Math.max(previousPoints + netChange, 0);

            setCurrentPoints(newPoints);
            setPointsChange(netChange);
            setMaxPointsReached((prev) => Math.max(prev, newPoints));

            let message;
            if (jackpotTypeLocal === "superjackpot") {
                message = "🌈💥 SUPER JACKPOT!!! 🚀";
                toast.success("🌈💥 SUPER JACKPOT!!! You broke the odds!", { duration: 5000 });
            } else if (jackpotTypeLocal === "jackpot") {
                message = "🎰 JACKPOT!🤯";
                toast.success("🎰 JACKPOT!🤯 Multiplier boosted!", { duration: 3000 });
            } else if (effectiveMultiplier < 0) {
                message = '💀 Catastrophic failure!';
            } else if (effectiveMultiplier === 0) {
                message = "☠️ Total wipeout! You gained absolutely nothing!";
            } else if (effectiveMultiplier <= 0.1) {
                message = "Total loss 😭!";
            } else if (effectiveMultiplier < 1.0) {
                message = "What a failure 😢!";
            } else if (effectiveMultiplier === 1.0) {
                message = "Neither good nor bad 😐!";
            } else if (effectiveMultiplier <= 1.2) {
                message = "Mid😕!";
            } else {
                message = "Congratulations👏!";
            }


            setResultMessage(message);
            setJackpotType(jackpotTypeLocal);
            setLastEffects(effects);
            setBetTwist(turned ? { ...turned.twist, key: `${runId}-${runBets + 1}` } : null);
            setRawRoll(rolledRaw);
            setLastSaves(saves.filter((save) => !save.wipe || winnings > 0));

            setTotalBets((prev) => prev + 1);
            setSumOfMultipliers((prev) => prev + roundedMultiplier);
            setBestMultiplier((prev) => (prev === null ? roundedMultiplier : Math.max(prev, roundedMultiplier)));
            setWorstMultiplier((prev) => (prev === null ? roundedMultiplier : Math.min(prev, roundedMultiplier)));

            try {

                setMaxPointsReached((prev) => Math.max(prev, newPoints));
                setPointsChange(netChange);
                setCurrentPoints(newPoints);
                recordPoints(newPoints);

                setConsecutiveWins(newConsecutiveWins);
                setConsecutiveLosses(newConsecutiveLosses);
                setLongestWinStreak((prev) => Math.max(prev, newConsecutiveWins));
                setLongestLossStreak((prev) => Math.max(prev, newConsecutiveLosses));

                if (roundedMultiplier > 1.0) setTotalWins((prev) => prev + 1);
                if (roundedMultiplier < 1.0) setLostBets((prev) => prev + 1);

                setSumOfStreakBonuses((prev) => prev + streakBonusToApply);

                setBestMultiplier((prev) => (prev === null ? roundedMultiplier : Math.max(prev, roundedMultiplier)));
                setWorstMultiplier((prev) => (prev === null ? roundedMultiplier : Math.min(prev, roundedMultiplier)));

                if (netChange >= 0) setTotalEarned((prev) => prev + netChange);
                else setTotalLost((prev) => prev + Math.abs(netChange));
                if (netChange > 0) setBiggestWin((prev) => Math.max(prev, netChange));

                saveGameState({
                    currentPoints: newPoints,
                    consecutiveWins: newConsecutiveWins,
                    consecutiveLosses: newConsecutiveLosses,
                });

                progressGamblingEvent({
                    kind: "bet",
                    runId,
                    won: roundedMultiplier > 1,
                    x: roundedMultiplier,
                    net: netChange,
                    share: betAmount / Math.max(previousPoints, 1),
                    allIn: betAmount === previousPoints && bigBetEdgesOn(risk, rules),
                    jackpot: jackpotTypeLocal,
                    risk,
                    booster: armedBooster,
                    shieldSaved,
                    rerollSaved,
                    rerollOverpaid,
                    streak: newConsecutiveWins,
                    festiveTwists: turned ? 1 : 0,
                });

                const nextRunBets = runBets + 1;
                setRunBets(nextRunBets);
                if (netChange < 0) setLostPile((pile) => [...pile, { n: nextRunBets, loss: previousPoints - newPoints, x: effectiveMultiplier }].slice(-LOST_BETS_KEPT));
                setRiskBets((r) => ({ ...r, [risk]: (r[risk] ?? 0) + 1 }));
                setBetsSinceSeries((n) => n + 1);
                if (armedBooster) {
                    setArmedBooster(null);
                    setBoosterCooldown(boosterCooldownOf(runPerks));
                } else {
                    setBoosterCooldown((c) => Math.max(0, c - 1));
                }
                const lastBet = !!betLimit && nextRunBets + seriesBets + refundBets >= betLimit;
                if (!lastBet && newPoints > 0 && newPoints < goalPoints && modifiers.length < twistMaxOf(runPerks) && nextRunBets % twistEveryOf(runPerks) === 0) {
                    setModifierOffer(
                        offerModifiers(`${dailyKey ?? runId}:${modifiers.length}`, modifiers, difficulty, seriesMode === "extended" ? "extended" : "standard", twistChoicesOf(runPerks))
                    );
                }

                if (newPoints >= goalPoints) {
                    setIsWin(true);
                    setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                } else if (newPoints <= 0 || lastBet) {
                    setIsWin(false);
                    setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                }
            } catch (err) {
                console.error("Error in handleGamble:", err);
            } finally {
                setIsCalculating(false);
                betInputRef.current?.focus();
            }
        }, 2000);
    };

    const buyBooster = (key) => {
        if (!boosterSlots.includes(key)) return;
        if (inSeries || isCalculating || isLocked || armedBooster || boosterCooldown > 0 || modifierOffer || outOfBets) return;
        const block = boosterBlock(key);
        if (block) return toast.error(`${block}!`);
        const price = boosterPriceOf(key);
        if (price >= currentPoints) return toast.error("You don't have enough points for this booster!");
        const next = currentPoints - price;
        firstGambleRef.current = true;
        setCurrentPoints(next);
        recordPoints(next);
        setPointsChange(-price);
        setBoosterBuys((b) => ({ ...b, [key]: (b[key] ?? 0) + 1 }));
        setBoosterSpent((v) => v + price);
        if (BOOSTERS[key].instant) {
            setBetLimit((limit) => limit + EXTRA_TIME_BETS);
            setBoosterCooldown(boosterCooldownOf(runPerks));
            toast(`+${EXTRA_TIME_BETS} bets for this run!`, { icon: BOOSTERS[key].icon, duration: 3000 });
        } else {
            setArmedBooster(key);
            setArmedPrice(price);
        }
        progressGamblingEvent({ kind: "booster", key, price });
    };

    const bulkRefund = !!runPerks.gRefundAll;
    const refundMax = refundsOf(runPerks);
    const refundsLeft = Math.max(0, refundMax - refundsUsed);
    const refundable = refundMax ? lostPile.filter((lost) => bulkRefund || lost.n === runBets).map((lost) => ({ ...lost, back: refundOf(lost.loss, runPerks) })) : [];
    const refundCost = (count) => (bulkRefund && betLimit ? refundCostOf(refundsUsed, count) : 0);
    let refundPickMax = Math.min(refundsLeft, refundable.length);
    while (refundPickMax > 0 && betLimit && refundCost(refundPickMax) >= betsLeft) refundPickMax -= 1;
    const refundLocked = isCalculating || isLocked || isSeriesActive || !!seriesResult || !!seriesPayout || !!modifierOffer || outOfBets || currentPoints <= 0 || currentPoints >= goalPoints;

    const refundLostBets = (picked) => {
        const chosen = refundable.filter((lost) => picked.includes(lost.n));
        if (refundLocked || !chosen.length || chosen.length > refundPickMax) return;
        const back = chosen.reduce((sum, lost) => sum + lost.back, 0);
        const next = currentPoints + back;
        setCurrentPoints(next);
        recordPoints(next);
        setPointsChange(back);
        setMaxPointsReached((m) => Math.max(m, next));
        setTotalLost((l) => Math.max(0, l - back));
        setRefundsUsed((n) => n + chosen.length);
        setRefundBets((n) => n + refundCost(chosen.length));
        setLostPile((pile) => pile.filter((lost) => !picked.includes(lost.n)));
        setLastEffects((effects) => [...effects, `Refund${chosen.length > 1 ? ` ×${chosen.length}` : ""} +${fmt(back)}`]);
        progressGamblingEvent({ kind: "refund", bets: chosen.length, points: back });
        betInputRef.current?.focus();
    };

    const chooseModifier = (key) => {
        if (!modifierOffer?.includes(key)) return;
        setModifiers((m) => [...m, key]);
        setModifierOffer(null);
        progressGamblingEvent({ kind: "twist", key });
    };

    const swapModifierOffer = () => {
        if (!modifierOffer || !runPerks.gDirector || directorUsed) return;
        setModifierOffer(
            offerModifiers(`${dailyKey ?? runId}:${modifiers.length}:swap`, modifiers, difficulty, seriesMode === "extended" ? "extended" : "standard", twistChoicesOf(runPerks), modifierOffer)
        );
        setDirectorUsed(true);
    };

    const confirmRestartRun = () => {
        if (dailyKey && !showGameOverScreen) setDaily(saveDailyEntry(dailyKey, { status: "abandoned", final: currentPoints, bets: runBets }));
        confirmRestart();
    };

    const confirmRestart = () => {
        const decided = goalPoints > 0 && (currentPoints >= goalPoints || currentPoints <= 0 || outOfBets);
        if (decided) progressEndGamblingRun();
        const undone = decided ? null : progressRollbackGamblingRun();
        setIsLocked(false);

        if (undone) toast(undone.xp > 0 ? `The run was reset, so its ${undone.xp.toLocaleString("en-US")} XP, achievements and task progress were taken back.` : "The run was reset, so everything it earned was taken back.", { icon: "↩️", duration: 5000 });
        setDailyKey(null);
        localStorage.removeItem(STORAGE_KEY);
        setDifficulty("");
        setShowDifficultyOverlay(true);
        setShowIntro(false);
        setIsRestartModalOpen(false);
        setShowGameOverScreen(false);
        setIsWin(false);
        setBestMultiplier(null);
        setWorstMultiplier(null);
        setTotalBets(0);
        setTotalEarned(0);
        setTotalLost(0);
        setTotalJackpots(0);
        setTotalSuperJackpots(0);
        setLongestWinStreak(0);
        setLongestLossStreak(0);
        setLostBets(0);
        setMaxPointsReached(0);

        setSeriesMode(null);
        setSeries(null);
        setSeriesResult(null);
        setSeriesPayout(null);
        setBetsSinceSeries(0);
    };

    confirmRestartRef.current = confirmRestart;

    const confirmTerminate = () => {
        setIsTerminateModalOpen(false);
        navigate("/");
    };

    const isButtonLocked = isCalculating || isRestartModalOpen || isTerminateModalOpen || isLocked;
    const isGambleButtonLocked = isCalculating || isRestartModalOpen || isTerminateModalOpen || isLocked || (!!modifierOffer && !inSeries) || (inSeries && seriesBusy) || (outOfBets && !inSeries);

    const getMultiplierClass = (rawMultiplier) => {
        if (inSeries) {
            if (rawMultiplier === null) return "";
            if (rawMultiplier <= 0) return css.multiplier_totalWipeout;
            if (rawMultiplier <= 0.1) return css.multiplier_superFail;
            if (rawMultiplier < 1.0) return css.multiplier_fail;
            if (rawMultiplier === 1.0) return css.multiplier_mid;
            return css.multiplier_win;
        } else {
            if (rawMultiplier === null) return "";
            if (rawMultiplier <= 0) return css.multiplier_totalWipeout;
            if (rawMultiplier <= 0.1) return css.multiplier_superFail;
            if (rawMultiplier < 1.0) return css.multiplier_fail;
            if (rawMultiplier <= 1.2) return css.multiplier_mid;
            if (rawMultiplier > 3.0) return css.multiplier_gold;
            return css.multiplier_win;
        }
    };

    const getBestMultiplierClass = (value) => {
        if (value === null) return "";
        if (value <= 0) return css.multiplier_totalWipeout;
        if (value <= 0.1) return css.multiplier_superFail;
        if (value < 1.0) return css.multiplier_fail;
        if (value <= 1.2) return css.multiplier_mid;
        if (value > 3.0) return css.multiplier_gold;
        return css.multiplier_win;
    };

    const getAvgMultiplierClass = (value) => {
        if (value === null) return "";
        if (value <= 0) return css.multiplier_totalWipeout;
        if (value <= 0.1) return css.multiplier_superFail;
        if (value < 1.0) return css.multiplier_fail;
        if (value <= 1.2) return css.multiplier_mid;
        if (value > 3.0) return css.multiplier_gold;
        return css.multiplier_win;
    };

    const getHitRateClass = (value) => {
        if (value <= 1) return css.multiplier_totalWipeout;
        if (value <= 10) return css.multiplier_superFail;
        if (value <= 40) return css.multiplier_fail;
        if (value <= 50) return css.multiplier_mid;
        return css.multiplier_win;
    };

    const getSeriesResultClass = (value) => {
        if (value <= 40) return css.multiplier_fail;
        return css.multiplier_win;
    };

    const getCurrentPointsStyle = () => {
        if (!firstGambleRef.current) {
            return { backgroundColor: "#ccc", color: "#2e2f42" };
        }

        if (currentPoints <= 0) {
            return {
                backgroundColor: "#000000",
                color: "#fff",
                boxShadow: "none",
                transition: "background-color 400ms ease, color 400ms ease",
            };
        }

        if (currentPoints <= 10) {
            return {
                backgroundColor: "#2a0000",
                color: "#fff",
                boxShadow: "0 0 12px rgba(255,0,0,0.4)",
                transition: "background-color 400ms ease, color 400ms ease, box-shadow 400ms ease",
            };
        }
        const rawRatio = currentPoints / goalPoints || 0;
        const ratio = Math.max(0, Math.min(rawRatio, 1));

        if (ratio >= 1) {
            return {
                backgroundImage:
                    "linear-gradient(90deg, #ff0040, #ffbf00, #00ff6a, #00c8ff, #7a00ff, #ff00c8, #ff0040)",
                backgroundSize: "400% 400%",
                animation: "rainbowFlash 1.5s linear infinite",
                color: "#fff",
                boxShadow:
                    "0 0 25px #ff0040, 0 0 20px #ffbf00, 0 0 20px #00ff6a, 0 0 20px #00c8ff, 0 0 20px #7a00ff, 0 0 20px #ff00c8, 0 0 20px #ff0040",
                transition: "box-shadow 0.4s ease, background-color 0.4s ease, background-image 0.4s ease",
            };
        }

        const red = { r: 255, g: 0, b: 0 };
        const gray = { r: 128, g: 128, b: 128 };
        const green = { r: 34, g: 139, b: 34 };

        let c1, c2, t;

        if (ratio <= 0.5) {
            c1 = red;
            c2 = gray;
            t = ratio / 0.5;
        } else {
            c1 = gray;
            c2 = green;
            t = (ratio - 0.5) / 0.5;
        }

        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);

        const glowFactor = Math.max(0, Math.min((ratio - 0.8) / 0.2, 1));
        const baseBlur = 6;
        const extraBlur = 16 * glowFactor;

        const blur1 = baseBlur + extraBlur;
        const blur2 = baseBlur * 2 + extraBlur * 1.3;
        const blur3 = baseBlur * 3 + extraBlur * 1.6;

        const glowAlpha = 0.3 + 0.4 * glowFactor;

        const glow =
            glowFactor > 0
                ? {
                    boxShadow: `
                        0 0 ${blur1}px rgba(${r},${g},${b},${glowAlpha}),
                        0 0 ${blur2}px rgba(${r},${g},${b},${glowAlpha * 0.7}),
                        0 0 ${blur3}px rgba(${r},${g},${b},${glowAlpha * 0.5})
                `,
                }
                : {};

        return {
            backgroundColor: `rgb(${r}, ${g}, ${b})`,
            color: "#fff",
            transition: "box-shadow 0.4s ease, background-color 0.4s ease",
            ...glow,
        };
    };

    const getHighestPointsStyle = () => {
        if (!firstGambleRef.current) {
            return { backgroundColor: "#ccc", color: "#2e2f42" };
        }

        const rawRatio = maxPointsReached / goalPoints || 0;
        const ratio = Math.max(0, Math.min(rawRatio, 1));

        if (ratio >= 1) {
            return {
                backgroundImage:
                    "linear-gradient(90deg, #ff0040, #ffbf00, #00ff6a, #00c8ff, #7a00ff, #ff00c8, #ff0040)",
                backgroundSize: "400% 400%",
                animation: "rainbowFlash 1.5s linear infinite",
                color: "#fff",
                boxShadow:
                    "0 0 25px #ff0040, 0 0 20px #ffbf00, 0 0 20px #00ff6a, 0 0 20px #00c8ff, 0 0 20px #7a00ff, 0 0 20px #ff00c8, 0 0 20px #ff0040",
                transition: "box-shadow 0.4s ease, background-color 0.4s ease, background-image 0.4s ease",
            };
        }

        const red = { r: 255, g: 0, b: 0 };
        const gray = { r: 128, g: 128, b: 128 };
        const green = { r: 34, g: 139, b: 34 };

        let c1, c2, t;

        if (ratio <= 0.5) {
            c1 = red;
            c2 = gray;
            t = ratio / 0.5;
        } else {
            c1 = gray;
            c2 = green;
            t = (ratio - 0.5) / 0.5;
        }

        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);

        const glowFactor = Math.max(0, Math.min((ratio - 0.8) / 0.2, 1));

        const baseBlur = 6;
        const extraBlur = 16 * glowFactor;
        const blur1 = baseBlur + extraBlur;
        const blur2 = baseBlur * 2 + extraBlur * 1.3;
        const blur3 = baseBlur * 3 + extraBlur * 1.6;

        const glowAlpha = 0.3 + 0.4 * glowFactor;

        const glow =
            glowFactor > 0
                ? {
                    boxShadow: `
                    0 0 ${blur1}px rgba(${r},${g},${b},${glowAlpha}),
                    0 0 ${blur2}px rgba(${r},${g},${b},${glowAlpha * 0.7}),
                    0 0 ${blur3}px rgba(${r},${g},${b},${glowAlpha * 0.5})
                `,
                }
                : {};

        return {
            backgroundColor: `rgb(${r}, ${g}, ${b})`,
            color: "#fff",
            transition: "box-shadow 0.4s ease, background-color 0.4s ease",
            ...glow,
        };
    };

    const hitRate = totalBets > 0 ? Number(((totalWins / totalBets) * 100).toFixed(2)) : 0;
    const avgMultiplier = totalBets > 0 ? (sumOfMultipliers / totalBets).toFixed(2) : 0;
    const avgMultiplierWithBonus = totalBets > 0
        ? Number(((sumOfMultipliers + sumOfStreakBonuses) / totalBets).toFixed(2))
        : 0;

    const isGameWon = isWin || (goalPoints > 0 && currentPoints >= goalPoints);

    useEffect(() => {
        if (isGameWon && betInputRef.current) {
            betInputRef.current.blur();
        }
    }, [isGameWon]);

    return {
        difficulty,
        setDifficulty,
        showDifficultyOverlay,
        setShowDifficultyOverlay,
        showIntro,
        setShowIntro,
        currentPoints,
        setCurrentPoints,
        goalPoints,
        setGoalPoints,
        bet,
        setBet,
        isCalculating,
        setIsCalculating,
        isLocked,
        setIsLocked,
        resultMessage,
        setResultMessage,
        multiplier,
        setMultiplier,
        isWin,
        setIsWin,
        pointsChange,
        setPointsChange,
        gambledAmount,
        setGambledAmount,
        isRestartModalOpen,
        setIsRestartModalOpen,
        isTerminateModalOpen,
        setIsTerminateModalOpen,
        hoveredDifficulty,
        setHoveredDifficulty,
        tooltipCoords,
        setTooltipCoords,
        bestMultiplier,
        setBestMultiplier,
        worstMultiplier,
        setWorstMultiplier,
        totalBets,
        setTotalBets,
        totalEarned,
        setTotalEarned,
        totalLost,
        setTotalLost,
        jackpotType,
        setJackpotType,
        showGameOverScreen,
        setShowGameOverScreen,
        totalJackpots,
        setTotalJackpots,
        totalSuperJackpots,
        setTotalSuperJackpots,
        totalWins,
        setTotalWins,
        sumOfMultipliers,
        setSumOfMultipliers,
        biggestWin,
        setBiggestWin,
        longestWinStreak,
        setLongestWinStreak,
        longestLossStreak,
        setLongestLossStreak,
        consecutiveLosses,
        setConsecutiveLosses,
        consecutiveWins,
        setConsecutiveWins,
        winStreakBonus,
        setWinStreakBonus,
        sumOfStreakBonuses,
        setSumOfStreakBonuses,
        maxPointsReached,
        setMaxPointsReached,
        seriesMode,
        setSeriesMode,
        hoveredMode,
        setHoveredMode,
        seriesModeDraft,
        setSeriesModeDraft,
        isSeriesActive,
        setsToWin,
        playerWonSets,
        playerLostSets,
        loserOpacity,
        roundWins,
        roundLosses,
        roundNumber,
        isOvertime,
        overtimeBlock,
        miniWins,
        miniLosses,
        seriesBanner,
        seriesResult,
        setSeriesResult,
        seriesStake,
        seriesRolls,
        seriesBusy,
        seriesLock,
        betsSinceSeries,
        seriesCooldown: SERIES_COOLDOWN,
        minStake: MIN_STAKE,
        setHistory,
        navigate,
        prevPointsRef,
        prevGoalRef,
        firstGambleRef,
        betInputRef,
        lastLoadingMessageRef,
        open,
        setOpen,
        buttonRef,
        dropdownRef,
        dropdownCoords,
        tooltipRef,
        selectedLabel,
        saveGameState,
        toggleDropdown,
        handleSelectDifficulty,
        baseMaxRounds: MAX_ROUNDS,
        otMaxRounds: OT_MAX_ROUNDS,
        startGame,
        restartSameDifficulty,
        handleBetChange,
        handleKeyDown,
        startSeries,
        inSeries,
        handleGamble,
        confirmRestart: confirmRestartRun,
        confirmTerminate,
        isButtonLocked,
        isGambleButtonLocked,
        getMultiplierClass,
        getBestMultiplierClass,
        getAvgMultiplierClass,
        getHitRateClass,
        getSeriesResultClass,
        getCurrentPointsStyle,
        getHighestPointsStyle,
        hitRate,
        avgMultiplier,
        avgMultiplierWithBonus,
        isGameWon,
        overtimeTarget,
        isSetPointWins,
        isSetPointLosses,
        isSeriesPointWins,
        isSeriesPointLosses,
        pointsHistory,
        startPoints,
        runId,
        seriesPlayed,
        seriesWon,
        hallOfFame,
        hallReady,
        buildRun,
        showHallOfFame,
        risk,
        setRisk,
        armedBooster,
        boosterBuys,
        boosterSpent,
        boosterCooldown,
        buyBooster,
        modifiers,
        modifierOffer,
        chooseModifier,
        runBets,
        seriesBets,
        betsUsed,
        bulkRefund,
        refundMax,
        refundsLeft,
        refundable,
        refundPickMax,
        refundLocked,
        refundLostBets,
        refundCost,
        boosterSlots,
        boosterPriceOf,
        boosterBlock,
        betLimit,
        betsLeft,
        outOfBets,
        dailyKey,
        lastEffects,
        betTwist,
        seriesTwist,
        rawRoll,
        lastSaves,
        daily,
        playerLevel,
        runPerks,
        rules,
        todayWins,
        winXpShare,
        directorUsed,
        swapModifierOffer,
        setShowHallOfFame,
    };
};

export default useGamblingGame;
