import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { randomUniform } from "d3-random";
import css from "../GamblingPage.module.css";
import { progressGamblingEvent, progressEndGamblingRun, progressRollbackGamblingRun, progressSeedGambling, progressStartGamblingRun } from "../../SpecialModePage/progress/progressStore.js";
import { NO_GAMBLING_PERKS, gamblingPerksOf } from "../../SpecialModePage/progress/gamblingTree.js";
import { STORAGE_KEY, DIFFICULTIES, STREAK_BONUS_CAPS, SERIES_REWARDS_BO1, SERIES_REWARDS_BO1_CHALLENGING_ADVANCED, SERIES_REWARDS_BO3, SERIES_REWARDS_BO5, SERIES_REWARDS_BO7, SERIES_REWARDS_BO9, SERIES_APPLY_DELAY, RULES_VERSION, SERIES_EDGE_WEIGHT, difficultyName } from "./config.js";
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
    seriesPercentOf,
    boosterCooldownOf,
    perkedBoosterPrice,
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
    seriesTableOf,
    seriesWinOf,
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
    const [consecutiveLosses, setConsecutiveLosses] = useState(0);
    const [consecutiveWins, setConsecutiveWins] = useState(0);
    const [winStreakBonus, setWinStreakBonus] = useState(0);
    const [sumOfStreakBonuses, setSumOfStreakBonuses] = useState(0);
    const [maxPointsReached, setMaxPointsReached] = useState(0);

    const [seriesMode, setSeriesMode] = useState(null);
    const [hoveredMode, setHoveredMode] = useState(null);
    const [seriesModeDraft, setSeriesModeDraft] = useState(null);

    const [isSeriesActive, setIsSeriesActive] = useState(false);
    const [setsToWin, setSetsToWin] = useState(0);
    const [playerWonSets, setPlayerWonSets] = useState(0);
    const [playerLostSets, setPlayerLostSets] = useState(0);
    const [loserOpacity, setLoserOpacity] = useState(null);

    const [roundWins, setRoundWins] = useState(0);
    const [roundLosses, setRoundLosses] = useState(0);
    const [roundNumber, setRoundNumber] = useState(1);
    const [isOvertime, setIsOvertime] = useState(false);
    const [overtimeBlock, setOvertimeBlock] = useState(0);
    const [otWins, setOtWins] = useState(0);
    const [otLosses, setOtLosses] = useState(0);
    const [miniWins, setMiniWins] = useState(0);
    const [miniLosses, setMiniLosses] = useState(0);

    const [seriesBanner, setSeriesBanner] = useState(null);
    const [seriesResult, setSeriesResult] = useState(null);
    const [seriesInitialPoints, setSeriesInitialPoints] = useState(0);

    const [setHistory, setSetHistory] = useState([]);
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
    const [riskBets, setRiskBets] = useState({});
    const [dailyKey, setDailyKey] = useState(null);
    const [lastEffects, setLastEffects] = useState([]);
    const [rawRoll, setRawRoll] = useState(null);
    const [lastSaves, setLastSaves] = useState([]);
    const [daily, setDaily] = useState(loadDaily);
    const [streakShields, setStreakShields] = useState(0);
    const [lifelineUsed, setLifelineUsed] = useState(false);
    const [directorUsed, setDirectorUsed] = useState(false);
    const [rules, setRules] = useState(RULES_VERSION);
    const { progress } = useProgress();
    const playerLevel = levelInfo(progress.xp).level;
    const gPerks = gamblingPerksOf(progress);
    const runPerks = difficultyPerks(dailyKey ? NO_GAMBLING_PERKS : gPerks, difficulty, rules);
    const todayWins = difficulty ? todayWinsOf(progress.gstats ?? {}, difficulty, dayKey(Date.now())) : 0;
    const winXpShare = dailyKey ? 1 : repeatWinShare(todayWins);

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
    const previousStreakBonusRef = useRef(0);
    const lastLoadingMessageRef = useRef("");
    const [open, setOpen] = useState(false);
    const buttonRef = useRef(null);
    const dropdownRef = useRef(null);
    const dropdownCoords = useRef({});
    const tooltipRef = useRef(null);
    const seriesApplyTimeoutRef = useRef(null);
    const seriesResetTimeoutRef = useRef(null);
    const seriesResultTimeoutRef = useRef(null);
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
                setWinStreakBonus(parsed.winStreakBonus || 0);
                setMaxPointsReached(parsed.maxPointsReached || 0);
                setSeriesMode(parsed.seriesMode || null);
                setIsSeriesActive(parsed.isSeriesActive || false);
                setSetsToWin(parsed.setsToWin || 2);
                setPlayerWonSets(parsed.playerWonSets || 0);
                setPlayerLostSets(parsed.playerLostSets || 0);
                setRoundWins(parsed.roundWins || 0);
                setRoundLosses(parsed.roundLosses || 0);
                setRoundNumber(parsed.roundNumber || 1);
                setIsOvertime(parsed.isOvertime || false);
                setOvertimeBlock(parsed.overtimeBlock || 0);
                setOtWins(parsed.otWins || 0);
                setOtLosses(parsed.otLosses || 0);
                setSeriesBanner(parsed.seriesBanner || null);
                setSeriesResult(parsed.seriesResult || null);
                setSetHistory(parsed.setHistory || []);
                setMiniLosses(parsed.miniLosses || 0);
                setMiniWins(parsed.miniWins || 0);
                setSeriesInitialPoints(parsed.seriesInitialPoints || 0);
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
                setRiskBets(parsed.riskBets ?? {});
                setDailyKey(parsed.dailyKey ?? null);
                setStreakShields(parsed.streakShields || 0);
                setLifelineUsed(!!parsed.lifelineUsed);
                setDirectorUsed(!!parsed.directorUsed);
                setRules(parsed.rules ?? 1);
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
                const sets = parsed.setsToWin || 0;
                const seriesOver = sets > 0 && ((parsed.playerWonSets || 0) >= sets || (parsed.playerLostSets || 0) >= sets);
                if (parsed.isSeriesActive && seriesOver) setIsSeriesActive(false);
                if (parsed.isSeriesActive && !seriesOver) {
                    const rw = parsed.roundWins || 0;
                    const rl = parsed.roundLosses || 0;
                    const block = parsed.overtimeBlock || 0;
                    const target = baseRoundsToWin + block * 3;
                    const clearRound = () => {
                        setRoundNumber(1);
                        setMiniWins(0);
                        setMiniLosses(0);
                        setOtWins(0);
                        setOtLosses(0);
                    };
                    if (!parsed.isOvertime && rw === baseRoundsToWin - 1 && rl === baseRoundsToWin - 1) {
                        clearRound();
                        setIsOvertime(true);
                        setOvertimeBlock(block ? block + 1 : 1);
                    } else if (parsed.isOvertime && (parsed.otWins || 0) === 3 && (parsed.otLosses || 0) === 3) {
                        clearRound();
                        setOvertimeBlock(block + 1);
                    } else if (rw >= target || rl >= target || (!parsed.isOvertime && rw + rl >= baseMaxRounds)) {
                        const won = rw > rl;
                        const history = Array.isArray(parsed.setHistory) ? parsed.setHistory : [];
                        clearRound();
                        setPlayerWonSets((parsed.playerWonSets || 0) + (won ? 1 : 0));
                        setPlayerLostSets((parsed.playerLostSets || 0) + (won ? 0 : 1));
                        setSetHistory([...history, { set: history.length + 1, wins: rw, losses: rl, won }]);
                        setRoundWins(0);
                        setRoundLosses(0);
                        setIsOvertime(false);
                        setOvertimeBlock(0);
                    }
                }
                const points = pending && Number.isFinite(pending.newPoints) ? pending.newPoints : parsed.currentPoints;
                const finished = parsed.goalPoints > 0 && (!parsed.isSeriesActive || seriesOver) && (points >= parsed.goalPoints || points <= 0);
                if (finished) {
                    if (pending) {
                        localStorage.removeItem("pendingSeriesApply");
                        setCurrentPoints(points);
                        setPointsHistory((h) => [...h, points]);
                        setMaxPointsReached((m) => Math.max(m, points));
                    }
                    setIsSeriesActive(false);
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
        winStreakBonus,
        playerWonSets,
        playerLostSets,
        roundWins,
        roundLosses,
        roundNumber,
        overtimeBlock,
        otWins,
        otLosses,
        miniWins,
        miniLosses,
        setHistory,
        pointsHistory,
        runId,
        seriesPlayed,
        seriesWon,
        risk,
        armedBooster,
        armedPrice,
        boosterBuys,
        boosterSpent,
        boosterCooldown,
        modifiers,
        modifierOffer,
        runBets,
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
        isSeriesActive,
        setsToWin,
        seriesMode,
        isOvertime,
        seriesBanner,
        seriesResult,
        seriesInitialPoints,
        maxPointsReached,
        startPoints,
        rules,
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
            winStreakBonus,
            maxPointsReached,
            seriesMode,
            isSeriesActive,
            setsToWin,
            playerWonSets,
            playerLostSets,
            roundWins,
            roundLosses,
            roundNumber,
            isOvertime,
            overtimeBlock,
            otWins,
            otLosses,
            seriesBanner,
            seriesResult,
            setHistory,
            miniWins,
            miniLosses,
            seriesInitialPoints,
            pointsHistory,
            startPoints,
            runId,
            seriesPlayed,
            seriesWon,
            risk,
            armedBooster,
            armedPrice,
            boosterBuys,
            boosterSpent,
            boosterCooldown,
            modifiers,
            modifierOffer,
            runBets,
            riskBets,
            dailyKey,
            streakShields,
            lifelineUsed,
            directorUsed,
            rules,
            lastResult:
                multiplier !== null && !isCalculating
                    ? { multiplier, raw: rawRoll, effects: lastEffects, saves: lastSaves, bet: gambledAmount, message: resultMessage, jackpot: jackpotType, change: pointsChange }
                    : null,
            ...newState,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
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
            lostBets: longestLossStreak,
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
        if (goalPoints <= 0 || isSeriesActive) return;
        if (currentPoints < goalPoints && currentPoints > 0) return;
        const timeout = setTimeout(() => {
            if (localStorage.getItem("pendingSeriesApply")) return;
            setIsWin(currentPoints >= goalPoints);
            setSeriesResult(null);
            setShowGameOverScreen(true);
        }, RUN_END_DELAY + 500);
        return () => clearTimeout(timeout);
    }, [currentPoints, goalPoints, isSeriesActive, showGameOverScreen, showIntro, showDifficultyOverlay, closeOnLoad, difficulty]);

    useEffect(() => {
        if (!isSeriesActive && !showGameOverScreen && seriesResult) {
            const timeout = setTimeout(() => {
                if (currentPoints >= goalPoints) {
                    setIsWin(true);
                    setShowGameOverScreen(true);
                } else if (currentPoints <= 0) {
                    setIsWin(false);
                    setShowGameOverScreen(true);
                }
            }, SERIES_APPLY_DELAY + 500);
            return () => clearTimeout(timeout);
        }
    }, [isSeriesActive, showGameOverScreen, seriesResult, currentPoints, goalPoints]);

    useEffect(() => {
        if (seriesResult) {
            const timer = setTimeout(() => {
                setSeriesResult(null);
            }, 15000);

            return () => clearTimeout(timer);
        }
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

    const currentRewardsTable = () => {
        if (rules >= 2) return seriesTableOf(difficulty);
        if (difficulty === "LUCK GOD") return SERIES_REWARDS_BO7;
        if (difficulty === "Eternal Madness") return SERIES_REWARDS_BO9;
        if (["Impossible", "Tuff Luck"].includes(difficulty)) return SERIES_REWARDS_BO5;
        if (["Challenging", "Advanced"].includes(difficulty)) return SERIES_REWARDS_BO1_CHALLENGING_ADVANCED;
        if (["Easy", "Normal"].includes(difficulty)) return SERIES_REWARDS_BO1;
        return SERIES_REWARDS_BO3;
    };

    const baseMaxRounds = 24;
    const baseRoundsToWin = 13;
    const otMaxRounds = 6;
    const otRoundsToWin = 4;

    const resetSet = () => {
        setRoundWins(0);
        setRoundLosses(0);
        setRoundNumber(1);
        setMiniWins(0);
        setMiniLosses(0);
        setIsOvertime(false);
        setOvertimeBlock(0);
    };

    const endSet = (playerWon, finalWins, finalLosses, isFinal = false) => {
        if (playerWon) setPlayerWonSets(v => v + 1);
        else setPlayerLostSets(v => v + 1);

        if (isFinal) {
            setTimeout(() => resetSet(), 6000);
        } else {
            resetSet();
        }

        setSetHistory(prev => {
            const updated = [
                ...prev,
                {
                    set: prev.length + 1,
                    wins: finalWins,
                    losses: finalLosses,
                    won: playerWon,
                },
            ];
            saveGameState({ setHistory: updated });
            return updated;
        });
    };

    const seriesKey = (p, o) => `${p}-${o}`;

    const maybeEndSeries = (pSets, oSets) => {
        const need = setsToWin;
        if (pSets >= need || oSets >= need) return true;
        return false;
    };

    const rollStartAndGoal = (diff) => {
        const { start, goal } = DIFFICULTIES[diff];
        const startGen = randomUniform(start[0], start[1]);
        const goalGen = randomUniform(goal[0], goal[1]);
        const starter = start[0] === start[1] ? start[0] : Math.round(startGen());
        const goalPts = Math.round(goalGen());
        const p = difficultyPerks(gPerks, diff, RULES_VERSION);
        return {
            starter: Math.round(starter * (1 + p.gStart / 100) * (1 + (p.gOldMoney ?? 0))),
            goalPts: Math.round(goalPts * (1 - p.gGoal / 100) * (1 - 0.2 * (p.gShortcut ?? 0))),
        };
    };

    const beginRun = ({ diff, starter, goalPts, daily: dailyRun = null, mods = [] }) => {
        prevPointsRef.current = 0;
        prevGoalRef.current = 0;
        firstGambleRef.current = false;

        setCurrentPoints(starter);
        setGoalPoints(goalPts);
        setMaxPointsReached(starter);
        setPointsHistory([starter]);
        setStartPoints(starter);
        if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
        localStorage.removeItem("pendingSeriesApply");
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
        setConsecutiveWins(0);
        setConsecutiveLosses(0);
        setWinStreakBonus(0);
        setSumOfStreakBonuses(0);
        previousStreakBonusRef.current = 0;
        setIsSeriesActive(false);
        setPlayerWonSets(0);
        setPlayerLostSets(0);
        resetSet();
        setSeriesBanner(null);
        setSeriesResult(null);
        setLoserOpacity(null);
        setSetHistory([]);
        setMiniWins(0);
        setMiniLosses(0);
        setSeriesInitialPoints(currentPoints);

        setRisk("normal");
        setArmedBooster(null);
        setBoosterBuys({});
        setBoosterSpent(0);
        setBoosterCooldown(0);
        setModifiers(mods);
        setModifierOffer(null);
        setRunBets(0);
        setRiskBets({});
        setDailyKey(dailyRun);
        setLastEffects([]);
        setLastSaves([]);
        setStreakShields(0);
        setLifelineUsed(false);
        setDirectorUsed(false);
        setRules(RULES_VERSION);

        saveGameState({
            difficulty: diff,
            currentPoints: starter,
            goalPoints: goalPts,
            pointsHistory: [starter],
            startPoints: starter,
            runId: freshRunId,
            seriesPlayed: 0,
            seriesWon: 0,
            risk: "normal",
            armedBooster: null,
            boosterBuys: {},
            boosterSpent: 0,
            boosterCooldown: 0,
            modifiers: mods,
            modifierOffer: null,
            runBets: 0,
            riskBets: {},
            dailyKey: dailyRun,
            streakShields: 0,
            lifelineUsed: false,
            directorUsed: false,
        });
    };

    const startDaily = () => {
        const setup = dailySetup(dayKeyOf());
        if (loadDaily()[setup.dayKey]) return;
        setDifficulty(setup.difficulty);
        setSeriesMode("normal");
        setDaily(saveDailyEntry(setup.dayKey, { status: "playing", difficulty: setup.difficulty, goal: setup.goal }));
        beginRun({ diff: setup.difficulty, starter: setup.start, goalPts: setup.goal, daily: setup.dayKey, mods: [setup.modifier] });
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

    const startSeries = () => {
        if (!difficulty) return toast.error("Select difficulty first!");
        const modeToUse = seriesMode;
        if (modeToUse !== "extended") {
            toast("Normal mode selected — series not started.", { duration: 2500 });
            return;
        }
        if (isSeriesActive) return;

        if (difficulty === "Eternal Madness") {
            setSetsToWin(5);
            setSeriesMode("extended");
        } else if (difficulty === "LUCK GOD") {
            setSetsToWin(4);
            setSeriesMode("extended");
        } else if (["Impossible", "Tuff Luck"].includes(difficulty)) {
            setSetsToWin(3);
            setSeriesMode("extended");
        } else if (["Hard", "Brutal", "Insane"].includes(difficulty)) {
            setSetsToWin(2);
            setSeriesMode("extended");
        } else if (["Easy", "Normal", "Challenging", "Advanced"].includes(difficulty)) {
            setSetsToWin(1);
            setSeriesMode("extended");
        } else {
            setSetsToWin(0);
            setSeriesMode("standard");
        }

        setIsSeriesActive(true);
        setPlayerWonSets(0);
        setPlayerLostSets(0);
        resetSet();
        setSeriesBanner(null);
        setSeriesResult(null);
        setLoserOpacity(null);
        setSetHistory([]);
        setSeriesInitialPoints(currentPoints);
        setResultMessage("");
        setMultiplier(null);

        toast("🏆 Series started! Win sets by taking rounds!", { icon: "🎯", duration: 4000 });
    };

    const inSeries = isSeriesActive && seriesMode === "extended";

    const handleGamble = () => {
        if (!inSeries && !bet) return toast.error("Please enter a bet amount!");

        if (seriesResult && !isSeriesActive) {
            applyPendingSeriesChange();
            setSeriesResult(null);
            setSeriesBanner(null);
            setLoserOpacity(null);
            return;
        }

        if (!inSeries && modifierOffer) return toast("Pick a twist for your run first!", { icon: "🃏" });

        const betAmount = inSeries ? 1 : parseInt(bet, 10);
        if (!inSeries) {
            if (betAmount === 0) return toast.error("You can't gamble with 0 points!");
            if (betAmount > currentPoints) return toast.error("You don't have enough points!");
        }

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

        if (!inSeries) setGambledAmount(betAmount);
        if (!inSeries) setBet("");

        setResultMessage(randomLoadingMsg);
        setMultiplier(null);
        setPointsChange(null);
        setIsCalculating(true);

        const config = DIFFICULTIES[difficulty];
        const [min] = config.multiplier;
        const rng = dailyKey && !inSeries ? seededRng(`${dailyKey}:${runBets}`) : Math.random;
        const jackpotMul = riskJackpotOf(risk, runPerks) * (modifiers.includes("fever") ? twistValuesOf(rules).fever : 1) * (inSeries ? 1 : 1 + runPerks.gJackpot / 100);
        const superMul = inSeries ? 1 : 1 + runPerks.gSuperLuck / 100;
        const effects = [];
        const deciding = setsToWin > 1 && playerWonSets === setsToWin - 1 && playerLostSets === setsToWin - 1;
        const edge = inSeries ? runPerks.gHomeEdge + (isOvertime ? runPerks.gOvertimeEdge : 0) + (deciding ? runPerks.gDecider : 0) : 0;
        const rollOptions = { inSeries, rng, jackpotMul, superMul, rules, curve: curveOf(difficulty), seriesWin: seriesWinOf(difficulty) + edge * SERIES_EDGE_WEIGHT };
        let roll = rollMultiplier(config, rollOptions);
        let rerollSaved = false;
        let rerollOverpaid = false;
        if (!inSeries && armedBooster === "reroll") {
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
        let rawMultiplier = rolledRaw;
        const jackpotTypeLocal = roll.jackpotType;
        if (inSeries && edge && rules < 2) {
            rawMultiplier += edge;
            effects.push(`Series edge +${edge.toFixed(2)}x`);
        }
        if (!inSeries && jackpotTypeLocal && runPerks.gBigSpender) {
            const boost = 1 + 0.5 * runPerks.gBigSpender;
            rawMultiplier *= boost;
            effects.push(`Big Spender ×${boost.toFixed(2)}`);
        }
        if (!inSeries && !jackpotTypeLocal) {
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
        }

        if (jackpotTypeLocal === "jackpot") setTotalJackpots((p) => p + 1);
        if (jackpotTypeLocal === "superjackpot") setTotalSuperJackpots((p) => p + 1);

        const roundedMultiplier = Math.round(rawMultiplier * 100) / 100;
        const saves = [];
        if (!inSeries && !jackpotTypeLocal) {
            const helpers = SAVE_SKILLS.filter(([label]) => effects.some((e) => e.startsWith(label))).map(([, id]) => id);
            if (helpers.length) {
                const bare = Math.round(shapeMultiplier(rolledRaw, { risk, modifiers, min, betShare: betAmount / Math.max(currentPoints, 1), betIndex: runBets + 1, perks: {}, rules }, []) * 100) / 100;
                if (bare < 1 && roundedMultiplier > 1) saves.push({ ids: helpers, text: `turned a ${fmtX(bare)} roll into a win` });
                else if (bare <= 0 && roundedMultiplier > 0) saves.push({ ids: helpers, wipe: true, text: `saved you from a ${fmtX(bare)} wipe-out` });
            }
        }

        let newConsecutiveWins = consecutiveWins;
        let newConsecutiveLosses = consecutiveLosses;
        let streakBonusToApply = 0;

        if (roundedMultiplier > 1.0) {
            newConsecutiveWins += 1;
            newConsecutiveLosses = 0;
            if (!inSeries) {
                const difficultyCap = (STREAK_BONUS_CAPS[difficulty] ?? 1) + runPerks.gStreakCap;
                const streakStart = Math.max(1, streakStartOf(modifiers, rules) - runPerks.gStreakStart);
                let streakBonus = newConsecutiveWins >= streakStart ? (0.2 + runPerks.gStreakStep) * (newConsecutiveWins - streakStart + 1) : 0;
                streakBonus = Math.min(streakBonus, difficultyCap);
                previousStreakBonusRef.current = streakBonus;
                streakBonusToApply = streakBonus;
            }
        } else if (roundedMultiplier < 1.0) {
            newConsecutiveLosses += 1;
            if (!inSeries && consecutiveWins >= 3 && streakShields < runPerks.gStreakShield) {
                streakBonusToApply = previousStreakBonusRef.current;
                setStreakShields((n) => n + 1);
                effects.push("Streak Shield");
                saves.push({ ids: ["gStreakShield"], text: `kept your ${consecutiveWins}-win streak and its bonus alive` });
            } else {
                if (!inSeries && previousStreakBonusRef.current > 0) {
                    if (rules < 2) streakBonusToApply = previousStreakBonusRef.current;
                    previousStreakBonusRef.current = 0;
                }
                newConsecutiveWins = 0;
            }
        }

        setWinStreakBonus(!inSeries ? streakBonusToApply : 0);

        const effectiveMultiplierRaw = roundedMultiplier + streakBonusToApply;
        const effectiveMultiplier = Math.round(effectiveMultiplierRaw * 100) / 100;

        setTimeout(() => {
            setMultiplier(effectiveMultiplier);
            let winnings;
            if (inSeries) {
                winnings = Math.round(betAmount * effectiveMultiplier);
            } else {
                winnings = Math.round(betAmount * effectiveMultiplier);
            }
            let netChange = winnings - betAmount;
            const shieldSaved = !inSeries && armedBooster === "shield" && netChange < 0;
            if (!inSeries) {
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
                const lifelineMiss = rules >= 3 && effectiveMultiplier < 0 && Math.random() >= skillStrengthOf(difficulty, rules);
                if (runPerks.gLifeline && !lifelineUsed && previousPoints + netChange <= 0 && lifelineMiss) effects.push("Lifeline: no luck against a negative roll");
                if (runPerks.gLifeline && !lifelineUsed && previousPoints + netChange <= 0 && !lifelineMiss) {
                    const keep = Math.max(1, Math.round((betAmount * runPerks.gLifeline) / 100));
                    netChange = keep - previousPoints;
                    setLifelineUsed(true);
                    effects.push(`Lifeline: kept ${keep}`);
                    saves.unshift({ ids: ["gLifeline"], text: `kept ${fmt(keep)} ${keep === 1 ? "point" : "points"} instead of none` });
                }
            }
            const newPoints = Math.max(previousPoints + netChange, 0);

            if (!inSeries) {
                setCurrentPoints(newPoints);
                setPointsChange(netChange);
                setMaxPointsReached((prev) => Math.max(prev, newPoints));
            }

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

            if (inSeries) {
                if (effectiveMultiplier < 0) message = "💀 That's a complete disaster, but at least it's only in the series!";
                else if (effectiveMultiplier === 0) message = "☠️ Total wipeout — but lucky it's only in the series!";
                else if (effectiveMultiplier <= 0.1) message = "Imagine, you get it on your whole score 😭!";
                else if (effectiveMultiplier < 1.0) message = "That's a loss 😢!";
                else if (effectiveMultiplier === 1.0) message = "Neither win nor loss 😐!";
                else message = "That's a win👏!";
            }

            setResultMessage(message);
            setJackpotType(jackpotTypeLocal);
            setLastEffects(effects);
            setRawRoll(rolledRaw);
            setLastSaves(saves.filter((save) => !save.wipe || winnings > 0));

            setTotalBets((prev) => prev + 1);
            if (inSeries) progressGamblingEvent({ kind: "seriesBet" });
            setSumOfMultipliers((prev) => prev + roundedMultiplier);
            setBestMultiplier((prev) => (prev === null ? roundedMultiplier : Math.max(prev, roundedMultiplier)));
            setWorstMultiplier((prev) => (prev === null ? roundedMultiplier : Math.min(prev, roundedMultiplier)));

            try {
                if (inSeries) {
                    const playerWonGamble = effectiveMultiplier > 1.0;
                    const playerLostGamble = effectiveMultiplier < 1.0;

                    if (playerWonGamble) setTotalWins((w) => w + 1);

                    if (isOvertime) {
                        let nextMiniWins = miniWins;
                        let nextMiniLosses = miniLosses;

                        if (playerWonGamble) nextMiniWins++;
                        else if (playerLostGamble) nextMiniLosses++;

                        if (nextMiniWins < 5 && nextMiniLosses < 5) {
                            setMiniWins(nextMiniWins);
                            setMiniLosses(nextMiniLosses);
                            return;
                        }

                        const wonOtRound = nextMiniWins >= 5;

                        const updatedOtWins = wonOtRound ? otWins + 1 : otWins;
                        const updatedOtLosses = wonOtRound ? otLosses : otLosses + 1;

                        const updatedRoundWins = wonOtRound ? roundWins + 1 : roundWins;
                        const updatedRoundLosses = wonOtRound ? roundLosses : roundLosses + 1;

                        const otTiedBlock = updatedOtWins === 3 && updatedOtLosses === 3;

                        setOtWins(updatedOtWins);
                        setOtLosses(updatedOtLosses);
                        setRoundWins(updatedRoundWins);
                        setRoundLosses(updatedRoundLosses);
                        setRoundNumber((n) => n + 1);
                        setMiniWins(0);
                        setMiniLosses(0);

                        const otDecided =
                            updatedOtWins === otRoundsToWin ||
                            updatedOtLosses === otRoundsToWin;

                        if (otDecided) {
                            const playerWonSet = updatedOtWins > updatedOtLosses;
                            const nextPlayerWonSets = playerWonSet ? playerWonSets + 1 : playerWonSets;
                            const nextPlayerLostSets = playerWonSet ? playerLostSets : playerLostSets + 1;
                            const isSeriesOver =
                                maybeEndSeries(nextPlayerWonSets, nextPlayerLostSets) ||
                                (setsToWin === 1 && (nextPlayerWonSets === 1 || nextPlayerLostSets === 1));

                            setIsLocked(true);
                            if (isSeriesOver) {
                                toast(
                                    `${setsToWin === 1 ? 'This match has' : 'These series have'} been ${playerWonSet ? 'WON' : 'LOST'} in Overtime ${overtimeBlock <= 1 ? '!' : ` #${overtimeBlock}!`} 🏆🔥`,
                                    { icon: playerWonSet ? "🎉" : "😢", duration: SERIES_APPLY_DELAY }
                                );
                            } else {
                                toast(
                                    `The set ${playerWonSets + playerLostSets + 1} has been ${playerWonSet ? 'won' : 'lost'} in overtime ${overtimeBlock <= 1 ? '!' : ` #${overtimeBlock}!`}`,
                                    { icon: playerWonSet ? "🤯" : "😞", duration: 4000 }
                                );
                            }

                            if (!isSeriesOver) {
                                setTimeout(() => {
                                    endSet(playerWonSet, updatedRoundWins, updatedRoundLosses, false);
                                    setIsOvertime(false);
                                    setOvertimeBlock(0);
                                    setOtWins(0);
                                    setOtLosses(0);
                                    setIsLocked(false);
                                    setResultMessage("");
                                    setMultiplier(null);
                                }, 4000);
                            } else {
                                endSet(playerWonSet, updatedRoundWins, updatedRoundLosses, true);
                                setIsOvertime(false);
                                setOvertimeBlock(0);
                                setOtWins(0);
                                setOtLosses(0);
                                setIsLocked(false);
                                setResultMessage("");
                                setMultiplier(null);

                                const k = seriesKey(nextPlayerWonSets, nextPlayerLostSets);
                                const table = currentRewardsTable();
                                const basePercent = table[k] ?? 0;
                                const percent = seriesPercentOf(basePercent, { modifiers, perks: runPerks, sweep: setsToWin >= 2 && nextPlayerLostSets === 0 });
                                const base = seriesInitialPoints || currentPoints;
                                const change = Math.round((base * percent) / 100);
                                const newPoints = base + change;

                                setSeriesResult({ isWin: nextPlayerWonSets > nextPlayerLostSets, percent, change });
                                setSeriesBanner(nextPlayerWonSets > nextPlayerLostSets ? "YOU WON!" : "YOU LOST!");
                                setLoserOpacity(nextPlayerWonSets > nextPlayerLostSets ? "loss" : "win");
                                setTimeout(() => setIsSeriesActive(false), 3000);

                                seriesResultTimeoutRef.current = setTimeout(() => {
                                    setSeriesResult({ isWin: nextPlayerWonSets > nextPlayerLostSets, percent, change });
                                }, 4000);

                                const timestamp = Date.now();
                                localStorage.setItem(
                                    "pendingSeriesApply",
                                    JSON.stringify({
                                        newPoints,
                                        change,
                                        percent,
                                        isWin: nextPlayerWonSets > nextPlayerLostSets,
                                        timestamp,
                                        delayEndsAt: timestamp + SERIES_APPLY_DELAY,
                                    })
                                );

                                if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
                                seriesApplyTimeoutRef.current = setTimeout(() => {
                                    const pending = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
                                    if (!pending) return;

                                    setCurrentPoints(pending.newPoints);
                recordPoints(pending.newPoints);
                                    setPointsChange(pending.change);
                                    setMaxPointsReached((m) => Math.max(m, pending.newPoints));
                                    if (pending.change >= 0) {
                                        setTotalEarned((e) => e + pending.change);
                                        setBiggestWin((b) => Math.max(b, pending.change));
                                        setConsecutiveWins((cw) => {
                                            const nw = cw + 1;
                                            setLongestWinStreak((lw) => Math.max(lw, nw));
                                            return nw;
                                        });
                                        setConsecutiveLosses(0);
                                    } else {
                                        setTotalLost((l) => l + Math.abs(pending.change));
                                        setConsecutiveLosses((cl) => {
                                            const nl = cl + 1;
                                            setLongestLossStreak((ll) => Math.max(ll, nl));
                                            return nl;
                                        });
                                        setConsecutiveWins(0);
                                    }

                                    setSumOfMultipliers((s) => s + 1);

                                    saveGameState({
                                        currentPoints: pending.newPoints,
                                        maxPointsReached,
                                        pointsChange: pending.change,
                                        totalEarned: pending.change >= 0 ? totalEarned + pending.change : totalEarned,
                                        totalLost: pending.change < 0 ? totalLost + Math.abs(pending.change) : totalLost,
                                        biggestWin: pending.change >= 0 ? Math.max(biggestWin, pending.change) : biggestWin,
                                        bestMultiplier,
                                        worstMultiplier,
                                        sumOfMultipliers,
                                        sumOfStreakBonuses,
                                        totalJackpots,
                                        totalSuperJackpots,
                                        consecutiveWins,
                                        consecutiveLosses,
                                        longestWinStreak,
                                        longestLossStreak,
                                    });

                                    if (pending.newPoints >= goalPoints) {
                                        setIsWin(true);
                                        setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                                    } else if (pending.newPoints <= 0) {
                                        setIsWin(false);
                                        setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                                    }

                                    localStorage.removeItem("pendingSeriesApply");
                                    seriesApplyTimeoutRef.current = null;
                                }, SERIES_APPLY_DELAY);

                                localStorage.setItem("seriesEndTime", String(Date.now()));
                                seriesEvent(updatedRoundWins, updatedRoundLosses, playerWonSet, nextPlayerWonSets, nextPlayerLostSets);
                                setSeriesPlayed((n) => n + 1);
                                if (nextPlayerWonSets > nextPlayerLostSets) setSeriesWon((n) => n + 1);
                            }
                            return;
                            
                        }

                        const playerWonOtRound = nextMiniWins >= 5;

                        toast(`The OT round has been ${playerWonOtRound ? "won" : "lost"}!`, {
                            icon: playerWonOtRound ? "😜" : "🥺",
                            duration: 2000
                        });

                        if (otTiedBlock) {
                            setIsLocked(true);
                            const msg =
                                overtimeBlock === 1 ? "Overtime is tied 3-3! Starting new overtime block..." :
                                    overtimeBlock === 2 ? "Another overtime block tied 3-3! Starting new overtime block..." :
                                        overtimeBlock === 3 ? "That's a tough battle we got here! Yet another overtime block tied 3-3! Starting new overtime block..." :
                                            "A tie again! Impressing! Starting new overtime block...";
                            toast(msg, { icon: "🔄", duration: 4000 });
                            setTimeout(() => {
                                setOvertimeBlock((b) => b + 1);
                                setRoundNumber(1);
                                setOtWins(0);
                                setOtLosses(0);
                                setIsOvertime(true);
                                setIsLocked(false);
                                setResultMessage("");
                                setMultiplier(null);
                                setMiniWins(0);
                                setMiniLosses(0);
                            }, 4000);
                            return;
                        }

                        return;
                    }

                    let nextMiniWins = miniWins;
                    let nextMiniLosses = miniLosses;

                    if (playerWonGamble) nextMiniWins++;
                    else if (playerLostGamble) nextMiniLosses++;

                    const awardRound = nextMiniWins >= 5 || nextMiniLosses >= 5;
                    if (awardRound) {
                        const playerWonRound = nextMiniWins >= 5;
                        const updatedRoundWins = playerWonRound ? roundWins + 1 : roundWins;
                        const updatedRoundLosses = playerWonRound ? roundLosses : roundLosses + 1;

                        setRoundWins(updatedRoundWins);
                        setRoundLosses(updatedRoundLosses);
                        setRoundNumber((n) => n + 1);
                        setMiniWins(0);
                        setMiniLosses(0);

                        if (updatedRoundWins === 12 && updatedRoundLosses === 12) {
                            setIsLocked(true);
                            toast(`Overtime coming in for this ${setsToWin === 1 ? 'match' : 'set'}! 🔥`, { icon: "⚔️", duration: 4000 });
                            setTimeout(() => {
                                setIsOvertime(true);
                                setOvertimeBlock((b) => (b ? b + 1 : 1));
                                setOtWins(0);
                                setOtLosses(0);
                                setRoundNumber(1);
                                setIsLocked(false);
                                setResultMessage("");
                                setMultiplier(null);
                                setMiniWins(0);
                                setMiniLosses(0);
                            }, 4000);
                            return;
                        }

                        const setShouldEnd =
                            updatedRoundWins >= baseRoundsToWin ||
                            updatedRoundLosses >= baseRoundsToWin ||
                            (updatedRoundWins + updatedRoundLosses) >= baseMaxRounds;

                        if (setShouldEnd) {
                            const playerWonSet = updatedRoundWins > updatedRoundLosses;
                            const nextPlayerWonSets = playerWonSet ? playerWonSets + 1 : playerWonSets;
                            const nextPlayerLostSets = playerWonSet ? playerLostSets : playerLostSets + 1;
                            const isSeriesOver =
                                maybeEndSeries(nextPlayerWonSets, nextPlayerLostSets) ||
                                (setsToWin === 1 && (nextPlayerWonSets === 1 || nextPlayerLostSets === 1));

                            setIsLocked(true);
                            if (isSeriesOver) {
                                toast(
                                    `${setsToWin === 1 ? 'This match has' : 'These series have'} been ${playerWonSet ? 'WON! 🏆🔥' : 'LOST!'}`,
                                    { icon: playerWonSet ? "🎉" : "😢", duration: SERIES_APPLY_DELAY }
                                );
                            } else {
                                toast(
                                    `The set ${playerWonSets + playerLostSets + 1} has been ${playerWonSet ? 'won' : 'lost'}!`,
                                    { icon: playerWonSet ? "🤯" : "😞", duration: 4000 }
                                );
                            }

                            if (!isSeriesOver) {
                                setTimeout(() => {
                                    endSet(playerWonSet, updatedRoundWins, updatedRoundLosses, false);
                                    setIsLocked(false);
                                    setResultMessage("");
                                    setMultiplier(null);
                                }, 4000);
                            } else {
                                endSet(playerWonSet, updatedRoundWins, updatedRoundLosses, true);
                                setIsLocked(false);
                                setResultMessage("");
                                setMultiplier(null);

                                const k = seriesKey(nextPlayerWonSets, nextPlayerLostSets);
                                const table = currentRewardsTable();
                                const basePercent = table[k] ?? 0;
                                const percent = seriesPercentOf(basePercent, { modifiers, perks: runPerks, sweep: setsToWin >= 2 && nextPlayerLostSets === 0 });
                                const base = seriesInitialPoints || currentPoints;
                                const change = Math.round((base * percent) / 100);
                                const newPoints = base + change;

                                setSeriesResult({ isWin: nextPlayerWonSets > nextPlayerLostSets, percent, change });
                                setSeriesBanner(nextPlayerWonSets > nextPlayerLostSets ? "YOU WON!" : "YOU LOST!");
                                setLoserOpacity(nextPlayerWonSets > nextPlayerLostSets ? "loss" : "win");
                                setTimeout(() => setIsSeriesActive(false), 4000);

                                seriesResultTimeoutRef.current = setTimeout(() => {
                                    setSeriesResult({ isWin: nextPlayerWonSets > nextPlayerLostSets, percent, change });
                                }, 4000);

                                const timestamp = Date.now();
                                localStorage.setItem(
                                    "pendingSeriesApply",
                                    JSON.stringify({
                                        newPoints,
                                        change,
                                        percent,
                                        isWin: nextPlayerWonSets > nextPlayerLostSets,
                                        timestamp,
                                        delayEndsAt: timestamp + SERIES_APPLY_DELAY,
                                    })
                                );

                                if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
                                seriesApplyTimeoutRef.current = setTimeout(() => {
                                    const pending = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
                                    if (!pending) return;

                                    setCurrentPoints(pending.newPoints);
                recordPoints(pending.newPoints);
                                    setPointsChange(pending.change);
                                    setMaxPointsReached((m) => Math.max(m, pending.newPoints));
                                    if (pending.change >= 0) {
                                        setTotalEarned((e) => e + pending.change);
                                        setBiggestWin((b) => Math.max(b, pending.change));
                                        setConsecutiveWins((cw) => {
                                            const nw = cw + 1;
                                            setLongestWinStreak((lw) => Math.max(lw, nw));
                                            return nw;
                                        });
                                        setConsecutiveLosses(0);
                                    } else {
                                        setTotalLost((l) => l + Math.abs(pending.change));
                                        setConsecutiveLosses((cl) => {
                                            const nl = cl + 1;
                                            setLongestLossStreak((ll) => Math.max(ll, nl));
                                            return nl;
                                        });
                                        setConsecutiveWins(0);
                                    }

                                    setSumOfMultipliers((s) => s + 1);

                                    saveGameState({
                                        currentPoints: pending.newPoints,
                                        maxPointsReached,
                                        pointsChange: pending.change,
                                        totalEarned: pending.change >= 0 ? totalEarned + pending.change : totalEarned,
                                        totalLost: pending.change < 0 ? totalLost + Math.abs(pending.change) : totalLost,
                                        biggestWin: pending.change >= 0 ? Math.max(biggestWin, pending.change) : biggestWin,
                                        bestMultiplier,
                                        worstMultiplier,
                                        sumOfMultipliers,
                                        sumOfStreakBonuses,
                                        totalJackpots,
                                        totalSuperJackpots,
                                        consecutiveWins,
                                        consecutiveLosses,
                                        longestWinStreak,
                                        longestLossStreak,
                                    });

                                    if (pending.newPoints >= goalPoints) {
                                        setIsWin(true);
                                        setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                                    } else if (pending.newPoints <= 0) {
                                        setIsWin(false);
                                        setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                                    }

                                    localStorage.removeItem("pendingSeriesApply");
                                    seriesApplyTimeoutRef.current = null;
                                }, SERIES_APPLY_DELAY);

                                localStorage.setItem("seriesEndTime", String(Date.now()));
                                seriesEvent(updatedRoundWins, updatedRoundLosses, playerWonSet, nextPlayerWonSets, nextPlayerLostSets);
                                setSeriesPlayed((n) => n + 1);
                                if (nextPlayerWonSets > nextPlayerLostSets) setSeriesWon((n) => n + 1);
                            }
                            return;
                        }

                        toast(`The round has been ${playerWonRound ? "won" : "lost"}!`, {
                            icon: playerWonRound ? "😜" : "🥺",
                            duration: 2000
                        });
                    } else {
                        setMiniWins(nextMiniWins);
                        setMiniLosses(nextMiniLosses);
                    }

                    return;
                }

                setMaxPointsReached((prev) => Math.max(prev, newPoints));
                setPointsChange(netChange);
                setCurrentPoints(newPoints);
                recordPoints(newPoints);

                setConsecutiveWins(newConsecutiveWins);
                setConsecutiveLosses(newConsecutiveLosses);
                setLongestWinStreak((prev) => Math.max(prev, newConsecutiveWins));
                setLongestLossStreak((prev) => Math.max(prev, newConsecutiveLosses));

                if (roundedMultiplier > 1.0) setTotalWins((prev) => prev + 1);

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
                    allIn: betAmount === previousPoints,
                    jackpot: jackpotTypeLocal,
                    risk,
                    booster: armedBooster,
                    shieldSaved,
                    rerollSaved,
                    rerollOverpaid,
                    streak: newConsecutiveWins,
                });

                const nextRunBets = runBets + 1;
                setRunBets(nextRunBets);
                setRiskBets((r) => ({ ...r, [risk]: (r[risk] ?? 0) + 1 }));
                if (armedBooster) {
                    setArmedBooster(null);
                    setBoosterCooldown(boosterCooldownOf(runPerks));
                } else {
                    setBoosterCooldown((c) => Math.max(0, c - 1));
                }
                if (newPoints > 0 && newPoints < goalPoints && modifiers.length < twistMaxOf(runPerks) && nextRunBets % twistEveryOf(runPerks) === 0) {
                    setModifierOffer(
                        offerModifiers(`${dailyKey ?? runId}:${modifiers.length}`, modifiers, difficulty, seriesMode === "extended" ? "extended" : "standard", twistChoicesOf(runPerks))
                    );
                }

                if (newPoints >= goalPoints) {
                    setIsWin(true);
                    setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                } else if (newPoints <= 0) {
                    setIsWin(false);
                    setTimeout(() => setShowGameOverScreen(true), RUN_END_DELAY);
                }
            } catch (err) {
                console.error("Error in handleGamble:", err);
            } finally {
                setIsCalculating(false);
                betInputRef.current?.focus();
            }
        }, isSeriesActive ? 50 : 2000);
    };

    const buyBooster = (key) => {
        if (inSeries || isCalculating || isLocked || armedBooster || boosterCooldown > 0 || modifierOffer) return;
        const price = perkedBoosterPrice(key, currentPoints, boosterBuys[key] ?? 0, runPerks);
        if (price >= currentPoints) return toast.error("You don't have enough points for this booster!");
        const next = currentPoints - price;
        firstGambleRef.current = true;
        setCurrentPoints(next);
        recordPoints(next);
        setPointsChange(-price);
        setBoosterBuys((b) => ({ ...b, [key]: (b[key] ?? 0) + 1 }));
        setBoosterSpent((v) => v + price);
        setArmedBooster(key);
        setArmedPrice(price);
        progressGamblingEvent({ kind: "booster", key, price });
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

    const seriesEvent = (finalWins, finalLosses, playerWonSet, wonSets, lostSets) => {
        const sets = [...setHistory, { wins: finalWins, losses: finalLosses, won: playerWonSet }];
        progressGamblingEvent({
            kind: "series",
            won: wonSets > lostSets,
            bestOf: Math.max(1, setsToWin * 2 - 1),
            setsWon: wonSets,
            setsLost: lostSets,
            overtimes: sets.filter((set) => set.wins + set.losses > 24).length,
            bagel: sets.some((set) => set.won && set.losses === 0),
            reverse: wonSets > lostSets && setsToWin >= 3 && sets.length >= 4 && !sets[0].won && !sets[1].won,
        });
    };

    const confirmRestartRun = () => {
        if (dailyKey && !showGameOverScreen) setDaily(saveDailyEntry(dailyKey, { status: "abandoned", final: currentPoints, bets: runBets }));
        confirmRestart();
    };

    const confirmRestart = () => {
        const decided = goalPoints > 0 && (currentPoints >= goalPoints || currentPoints <= 0);
        if (decided) progressEndGamblingRun();
        const undone = decided ? null : progressRollbackGamblingRun();
        if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
        localStorage.removeItem("pendingSeriesApply");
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
        setMaxPointsReached(0);

        setSeriesMode(null);
        setIsSeriesActive(false);
        setPlayerWonSets(0);
        setPlayerLostSets(0);
        setRoundWins(0);
        setRoundLosses(0);
        setRoundNumber(1);
        setIsOvertime(false);
        setOvertimeBlock(0);
        setSeriesBanner(null);
        setSeriesResult(null);
    };

    confirmRestartRef.current = confirmRestart;

    const confirmTerminate = () => {
        setIsTerminateModalOpen(false);
        navigate("/");
    };

    const resetSeriesState = () => {
        setPlayerWonSets(0);
        setPlayerLostSets(0);
        setRoundWins(0);
        setRoundLosses(0);
        setOtWins(0);
        setOtLosses(0);
        setRoundNumber(1);
        setIsOvertime(false);
        setOvertimeBlock(0);
        setSeriesResult(null);
        setSeriesBanner(null);
        setLoserOpacity(null);
        setSeriesBanner("");
        setLoserOpacity("");
        setMiniWins(0);
        setMiniLosses(0);
    };

    const settleSeriesPayout = (pending) => {
        setCurrentPoints(pending.newPoints);
        recordPoints(pending.newPoints);
        setPointsChange(pending.change);
        setMaxPointsReached((prev) => Math.max(prev, pending.newPoints));
        if (pending.change >= 0) {
            setTotalEarned((e) => e + pending.change);
            setBiggestWin((b) => Math.max(b, pending.change));
            setConsecutiveWins((cw) => {
                const nw = cw + 1;
                setLongestWinStreak((lw) => Math.max(lw, nw));
                return nw;
            });
            setConsecutiveLosses(0);
        } else {
            setTotalLost((l) => l + Math.abs(pending.change));
            setConsecutiveLosses((cl) => {
                const nl = cl + 1;
                setLongestLossStreak((ll) => Math.max(ll, nl));
                return nl;
            });
            setConsecutiveWins(0);
        }
        setSumOfMultipliers((v) => v + 1);
        localStorage.removeItem("pendingSeriesApply");
    };

    const applyPendingSeriesChange = () => {
        const pending = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
        if (!pending) return;
        if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
        seriesApplyTimeoutRef.current = null;
        settleSeriesPayout(pending);
    };

    const isButtonLocked = isCalculating || isRestartModalOpen || isTerminateModalOpen || isLocked;
    const isGambleButtonLocked = isCalculating || isRestartModalOpen || isTerminateModalOpen || isLocked || (!!modifierOffer && !inSeries);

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

    useEffect(() => {
        const handleClick = () => {
            if (!seriesResult && (seriesBanner === "YOU WON!" || seriesBanner === "YOU LOST!")) {
                applyPendingSeriesChange();
                clearTimeout(seriesResultTimeoutRef.current);
                clearTimeout(seriesResetTimeoutRef.current);
                resetSeriesState();
                setIsSeriesActive(false);
                setIsLocked(false);
                setHistory([]);
                return;
            }

            if (seriesResult) {
                setSeriesResult(null);
                clearTimeout(seriesResetTimeoutRef.current);
                resetSeriesState();
                setIsSeriesActive(false);
                setIsLocked(false);
                setHistory([]);
            }
        };

        window.addEventListener("click", handleClick);
        return () => window.removeEventListener("click", handleClick);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seriesResult, seriesBanner]);

    useEffect(() => {
        const pending = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
        if (pending) {
            const now = Date.now();
            const remaining = Math.max(0, (pending.delayEndsAt ?? (pending.timestamp + SERIES_APPLY_DELAY)) - now);
            if (remaining === 0) {
                settleSeriesPayout(pending);
            } else {
                if (seriesApplyTimeoutRef.current) clearTimeout(seriesApplyTimeoutRef.current);
                seriesApplyTimeoutRef.current = setTimeout(() => {
                    const still = JSON.parse(localStorage.getItem("pendingSeriesApply") || "null");
                    seriesApplyTimeoutRef.current = null;
                    if (still) settleSeriesPayout(still);
                }, remaining);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const overtimeTarget = baseRoundsToWin + overtimeBlock * 3;
    const threshold = overtimeTarget - 1;

    const isSetPointWins = roundWins === threshold && roundLosses < threshold;
    const isSetPointLosses = roundLosses === threshold && roundWins < threshold;

    const isSeriesPointWins =
        isSetPointWins && playerWonSets === setsToWin - 1;
    const isSeriesPointLosses =
        isSetPointLosses && playerLostSets === setsToWin - 1;

    const extendedLabel = (() => {
        switch (hoveredDifficulty) {
            case "Easy":
            case "Normal":
            case "Challenging":
            case "Advanced":
                return "Best-of-1";
            case "Hard":
            case "Brutal":
            case "Insane":
                return "Best-of-3";
            case "Impossible":
            case "Tuff Luck":
                return "Best-of-5";
            case "LUCK GOD":
                return "Best-of-7";
            case "Eternal Madness":
                return "Best-of-9";
            default:
                return "Best-of-3";
        }
    })();

    const seriesLabel = (() => {
        switch (difficulty) {
            case "Easy":
            case "Normal":
            case "Challenging":
            case "Advanced":
                return "Best-of-1";
            case "Hard":
            case "Brutal":
            case "Insane":
                return "Best-of-3";
            case "Impossible":
            case "Tuff Luck":
                return "Best-of-5";
            case "LUCK GOD":
                return "Best-of-7";
            case "Eternal Madness":
                return "Best-of-9";
            default:
                return "Best-of-3";
        }
    })();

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
        setIsSeriesActive,
        setsToWin,
        setSetsToWin,
        playerWonSets,
        setPlayerWonSets,
        playerLostSets,
        setPlayerLostSets,
        loserOpacity,
        setLoserOpacity,
        roundWins,
        setRoundWins,
        roundLosses,
        setRoundLosses,
        roundNumber,
        setRoundNumber,
        isOvertime,
        setIsOvertime,
        overtimeBlock,
        setOvertimeBlock,
        otWins,
        setOtWins,
        otLosses,
        setOtLosses,
        miniWins,
        setMiniWins,
        miniLosses,
        setMiniLosses,
        seriesBanner,
        setSeriesBanner,
        seriesResult,
        setSeriesResult,
        seriesInitialPoints,
        setSeriesInitialPoints,
        setHistory,
        setSetHistory,
        navigate,
        prevPointsRef,
        prevGoalRef,
        firstGambleRef,
        betInputRef,
        previousStreakBonusRef,
        lastLoadingMessageRef,
        open,
        setOpen,
        buttonRef,
        dropdownRef,
        dropdownCoords,
        tooltipRef,
        seriesApplyTimeoutRef,
        seriesResetTimeoutRef,
        seriesResultTimeoutRef,
        selectedLabel,
        saveGameState,
        toggleDropdown,
        handleSelectDifficulty,
        currentRewardsTable,
        baseMaxRounds,
        baseRoundsToWin,
        otMaxRounds,
        otRoundsToWin,
        resetSet,
        endSet,
        seriesKey,
        maybeEndSeries,
        startGame,
        restartSameDifficulty,
        handleBetChange,
        handleKeyDown,
        startSeries,
        inSeries,
        handleGamble,
        confirmRestart: confirmRestartRun,
        confirmTerminate,
        resetSeriesState,
        applyPendingSeriesChange,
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
        threshold,
        isSetPointWins,
        isSetPointLosses,
        isSeriesPointWins,
        isSeriesPointLosses,
        extendedLabel,
        seriesLabel,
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
        dailyKey,
        lastEffects,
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
