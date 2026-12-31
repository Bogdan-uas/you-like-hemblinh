import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, useMotionValue } from "framer-motion";
import css from "./Progress.module.css";

const SIX_SEVEN_LEVEL = 67;
import { DailyStreakBadge } from "./DailyStreak.jsx";
import { FestiveGreeter } from "../../../festive/FestiveGreeter.jsx";
import { PROGRESS_VERSION, levelInfo } from "./progressConfig.js";
import { getOverload, openOverloadScreen, setOverloadPerks, useOverload } from "./overload.js";
import { hasShowmanToBuy, hasSkillToBuy, perksOf, titleNameOf, wornOf } from "./skillTree.js";
import { hasGSkillToBuy } from "./gamblingTree.js";
import { PantheonCeremony } from "./PantheonAward.jsx";
import { PhantomArena } from "../phantom/PhantomArena.jsx";
import { RainbowGlint } from "../phantom/RainbowClue.jsx";
import { annivTint, badgeClassOf, useHats } from "./cosmeticLooks.js";
import { OverloadScreen } from "./OverloadScreen.jsx";
import { useActiveGame } from "../../../components/GameShell/activeGame.js";
import {
    closeProgressScreen,
    openProgressScreen,
    progressCompleteQueueItem,
    progressMarkPantheonSeen,
    progressRecheck,
    progressRunBackfill,
    progressRefreshTasks,
    progressRunCatchUp,
    unseenAchievementIds,
    unseenTaskIds,
    useProgress,
} from "./progressStore.js";
import { formatXp, levelFx, taskPopHoldMs, useDailyStreakTitle, useLevelOf } from "./progressUi.js";
import { LevelUpOverlay } from "./LevelUpOverlay.jsx";
import { AchievementPop } from "./AchievementPop.jsx";
import { LevelButtonFace } from "./LevelButtonFace.jsx";
import { SoulLayer } from "./SoulLayer.jsx";
import { XpCard } from "./XpCard.jsx";
import { TaskPop } from "./TaskPop.jsx";
import { ProgressScreen } from "./ProgressScreen.jsx";
import { XpSummaryScreen } from "./XpSummaryScreen.jsx";
import { ChestNotice } from "./ChestNotice.jsx";
import { readHallOfFame } from "../logic/hallOfFameDb.js";
import { useSpecialModeSettings } from "../logic/settings.js";
import { barTargetOf, bridge, centerOf, flyToken, tweenXp, wait } from "./progressMotion.js";

const SOURCE_LABELS = {
    sixSeven: "Six seven",
    luckyCoin: "Lucky Coin",
    lastChance: "Last-chance roll",
    series: "Series played",
    pickem: "Pick'em points",
    upset: "Upset pick",
    longShot: "Long shot",
    comeback: "Comeback",
    sweep: "Sweep",
    decider: "Down to the wire",
    grandFinal: "Grand Final",
    overtime: "Overtime",
    extendedRounds: "Extended Rounds",
    penalties: "Penalties",
    bagel: "Bagel",
    streak: "Pick streak",
    daily: "Daily warm-up",
    bounceBack: "Bounce back",
    busyDay: "Busy day",
    momentum: "Momentum",
    fresh: "Fresh Legs",
    boost: "Experience",
    finish: "Tournament finished",
    pickemWon: "Pick'em challenge won",
    margin: "Pick'em margin",
    pickemStreak: "Pick'em win streak",
    champion: "Champion guessed",
    perfectRound: "Perfect round",
    flawless: "Flawless Pick'em",
    sharpEye: "Sharp eye",
    firstTime: "First time",
    anniversary: "Anniversary tournament",
    achievementBoost: "Collector's Eye",
    warmHands: "Warm Hands",
    giantSlayer: "Giant Slayer",
    marathon: "Marathon",
    podium: "Podium",
    logoPrize: "Logo collection",
    festiveQuest: "Holiday quest",
    festiveStamp: "Holiday stamp",
    festiveMain: "Holiday main day",
    festiveMainQuest: "Main day quest",
};

const LEVEL_UP_DELAY_MS = 1100;
const CHIPS_AT_ONCE = 6;
const CHIPS_LEAVE_MS = 340;
const OVERLOAD_OPEN_DELAY_MS = 700;


const aggregateGains = (gains) => {
    const order = [];
    const bySource = new Map();
    gains.forEach((gain) => {
        const entry = bySource.get(gain.source);
        if (entry) {
            entry.xp += gain.xp;
            entry.count += 1;
        } else {
            const fresh = { key: gain.source, label: gain.label, xp: gain.xp, count: 1 };
            bySource.set(gain.source, fresh);
            order.push(fresh);
        }
    });
    return order.map((entry) => ({
        ...entry,
        label: entry.count > 1 ? `${SOURCE_LABELS[entry.key] ?? entry.label} ×${entry.count}` : entry.label,
    }));
};

function useQueueRunner({ xpMV, barRef, setWidget, setChips, setAchievement, setTask, chipRefs, allAtOnce }) {
    const { progress, ui } = useProgress();
    const runningRef = useRef(null);
    const closeTimerRef = useRef(null);
    const widgetOpenRef = useRef(false);
    const blocked = !!(ui.summary || ui.catchUp || ui.arena || ui.holds);

    const openWidget = async () => {
        clearTimeout(closeTimerRef.current);
        if (widgetOpenRef.current) return;
        widgetOpenRef.current = true;
        setWidget(true);
        await wait(420);
    };

    useEffect(() => {
        if (runningRef.current || blocked) return;
        if (!ui.queue.length) {
            if (!runningRef.current) xpMV.set(ui.displayXp);
            if (widgetOpenRef.current) {
                clearTimeout(closeTimerRef.current);
                closeTimerRef.current = setTimeout(() => {
                    widgetOpenRef.current = false;
                    setWidget(false);
                }, 900);
            }
            return;
        }
        const item = ui.queue[0];
        runningRef.current = item.key;
        const speed = ui.queue.length > 3 ? 2.2 : ui.queue.length > 1 ? 1.4 : 1;
        const run = async () => {
            xpMV.set(item.fromXp);
            if (item.type === "xp") {
                await openWidget();
                const all = aggregateGains(item.gains);
                let cursor = item.fromXp;
                for (let start = 0; start < all.length; start += CHIPS_AT_ONCE) {
                    const chips = all.slice(start, start + CHIPS_AT_ONCE);
                    const isLastPage = start + CHIPS_AT_ONCE >= all.length;
                    const pageXp = isLastPage ? item.toXp : cursor + chips.reduce((sum, chip) => sum + chip.xp, 0);
                    setChips(chips.map((chip) => ({ ...chip, state: "wait" })));
                    await wait(260 / speed);
                    if (allAtOnce && chips.length > 1) {
                        setChips((list) => list.map((c) => ({ ...c, state: "fly" })));
                        const to = barTargetOf(barRef.current, cursor);
                        await Promise.all(chips.map((chip, i) => flyToken({ from: centerOf(chipRefs.current[i]), to, text: `+${formatXp(chip.xp)} XP`, duration: 0.55 / speed })));
                        await tweenXp(xpMV, cursor, pageXp, { speed });
                        cursor = pageXp;
                        setChips((list) => list.map((c) => ({ ...c, state: "done" })));
                    } else {
                        for (let i = 0; i < chips.length; i++) {
                            setChips((list) => list.map((c, j) => (j === i ? { ...c, state: "fly" } : c)));
                            const from = centerOf(chipRefs.current[i]);
                            await flyToken({ from, to: barTargetOf(barRef.current, cursor), text: `+${formatXp(chips[i].xp)} XP`, duration: 0.55 / speed });
                            const next = i === chips.length - 1 ? pageXp : cursor + chips[i].xp;
                            await tweenXp(xpMV, cursor, next, { speed });
                            cursor = next;
                            setChips((list) => list.map((c, j) => (j === i ? { ...c, state: "done" } : c)));
                        }
                    }
                    await wait(380 / speed);
                    setChips([]);
                    if (!isLastPage) await wait(CHIPS_LEAVE_MS);
                }
            } else if (item.type === "task") {
                setTask(item.gain);
                await wait(taskPopHoldMs(item.gain.task) / speed);
                await openWidget();
                const from = centerOf(document.querySelector("[data-task-xp]"));
                const to = barTargetOf(barRef.current, item.fromXp);
                await flyToken({ from, to, text: `+${formatXp(item.gain.xp)} XP`, duration: 1.3, count: 5 });
                await tweenXp(xpMV, item.fromXp, item.toXp, { speed });
                await wait(520 / speed);
                setTask(null);
                await wait(380);
            } else {
                setAchievement(item.gain);
                await wait((item.gain.unlock?.tier > 0 ? 2250 : 1850) / speed);
                await openWidget();
                const from = centerOf(document.querySelector("[data-ach-medal]"));
                const to = barTargetOf(barRef.current, item.fromXp);
                await flyToken({ from, to, text: `+${formatXp(item.gain.xp)} XP`, duration: 0.7 / speed, count: 7 });
                await tweenXp(xpMV, item.fromXp, item.toXp, { speed });
                await wait(700 / speed);
                setAchievement(null);
                await wait(320);
            }
        };
        run().finally(() => {
            runningRef.current = null;
            progressCompleteQueueItem(item.key);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ui.queue, blocked, ui.displayXp, progress.xp]);
}

const LOCAL_VIAS = new Set(["home", "getOut"]);

export function ProgressLayer({ autoHide = false } = {}) {
    const { progress, ui } = useProgress();
    const dailyTitle = useDailyStreakTitle();
    const { closeWithEscape, xpAllAtOnce, dailyBadgePlace } = useSpecialModeSettings();
    const xpMV = useMotionValue(ui.displayXp);
    const level = useLevelOf(xpMV);
    const levelTint = annivTint(levelFx(level));
    const [sixBob, setSixBob] = useState(false);
    const lastLevelRef = useRef(level);
    useEffect(() => {
        const prev = lastLevelRef.current;
        lastLevelRef.current = level;
        if (prev < SIX_SEVEN_LEVEL && level >= SIX_SEVEN_LEVEL) setSixBob(true);
    }, [level]);
    const worn = useMemo(() => wornOf(progress), [progress]);
    const hats = useHats();
    const wornTitle = useMemo(() => titleNameOf(progress), [progress]);
    const game = useActiveGame();
    const pointsReady = useMemo(() => (game === "gambling" ? hasGSkillToBuy(progress) : hasSkillToBuy(progress)) || hasShowmanToBuy(progress), [progress, game]);
    const [widget, setWidget] = useState(false);
    const [chips, setChips] = useState([]);
    const [achievement, setAchievement] = useState(null);
    const [taskPop, setTaskPop] = useState(null);
    const [levelUp, setLevelUp] = useState(null);
    const barRef = useRef(null);
    const chipRefs = useRef([]);
    const unseenAch = unseenAchievementIds(progress, game).length;
    const unseenTasks = unseenTaskIds(progress, game).length;
    const unseen = unseenAch + unseenTasks;
    const overload = useOverload();
    const realLevel = levelInfo(progress.xp).level;
    const treePerks = perksOf(progress);
    const overloadKey = `${treePerks.overloadTeams}|${treePerks.overloadStats}|${treePerks.overloadPct}`;
    const pantheonCanOpen = !!progress.pantheon && !progress.pantheon.seen && !ui.arena && !levelUp && !ui.queue.length && !ui.summary && !ui.catchUp && !overload.ui.open && progress.catchUpDone;
    const overloadCanOpen = game === "special" && overload.needsChoice && !pantheonCanOpen && !ui.arena && !overload.ui.open && !levelUp && !ui.queue.length && !ui.summary && !ui.catchUp && !ui.screen && progress.catchUpDone;

    useEffect(() => {
        setOverloadPerks(perksOf(progress), realLevel);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [overloadKey, realLevel]);

    useEffect(() => {
        if (!overloadCanOpen) return undefined;
        const timer = setTimeout(() => openOverloadScreen("unlock"), OVERLOAD_OPEN_DELAY_MS);
        return () => clearTimeout(timer);
    }, [overloadCanOpen]);

    useEffect(() => {
        bridge.levelUp = (next) =>
            new Promise((resolve) => {
                setTimeout(() => setLevelUp({ level: next, resolve, id: Date.now() }), LEVEL_UP_DELAY_MS);
            });
        return () => {
            bridge.levelUp = null;
        };
    }, []);

    useEffect(() => {
        if (progress.catchUpDone && (progress.v ?? 1) >= PROGRESS_VERSION) {
            progressRecheck();
            return;
        }
        const run = progress.catchUpDone ? progressRunBackfill : progressRunCatchUp;
        readHallOfFame()
            .then((records) => run(records))
            .catch(() => run([]))
            .finally(() => progressRecheck());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!ui.screen || !closeWithEscape) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape" && !getOverload().ui.open) closeProgressScreen();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [ui.screen, closeWithEscape]);

    useQueueRunner({ xpMV, barRef, setWidget, setChips, setAchievement, setTask: setTaskPop, chipRefs, allAtOnce: xpAllAtOnce });

    const localUnseen = autoHide && unseenAchievementIds(progress).some((id) => LOCAL_VIAS.has(progress.achievements[id]?.via));
    const levelHidden = autoHide && !(widget || chips.length || achievement || taskPop || levelUp || ui.queue.length || ui.screen || ui.summary || ui.catchUp || localUnseen);

    useEffect(() => {
        const timer = setInterval(progressRefreshTasks, 30000);
        return () => clearInterval(timer);
    }, []);

    return (
        <>
            <FestiveGreeter />
            <ChestNotice />
            <button
                type="button"
                data-header-dock
                className={`${css.level_button} ${ui.screen ? css.level_button_open : ""} ${sixBob ? css.level_button_six : ""} ${autoHide ? css.level_button_auto : ""} ${levelHidden ? css.level_button_hidden : ""}`}
                aria-hidden={levelHidden || undefined}
                tabIndex={levelHidden ? -1 : undefined}
                onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) setSixBob(false);
                }}
                aria-label={`Level ${level}${unseen ? `, ${unseen} new` : ""}. Open the Level, Achievements, Tasks and Stats`}
                title={`${wornTitle ? `${wornTitle} · ` : ""}${
                    unseen
                        ? `Level ${level}${unseenAch ? ` · ${unseenAch} new achievement${unseenAch === 1 ? "" : "s"}` : ""}${unseenTasks ? ` · ${unseenTasks} completed task${unseenTasks === 1 ? "" : "s"}` : ""}`
                        : `Level ${level}`
                }${pointsReady ? " · skill points to spend" : ""}${dailyTitle ? `
${dailyTitle}` : ""}`}
                onClick={() => (ui.screen ? closeProgressScreen() : openProgressScreen(unseenAch ? "achievements" : unseenTasks ? "tasks" : "level"))}
            >
                <LevelButtonFace xpMV={xpMV} quiet={!!widget} />
                {ui.eggGlint ? <RainbowGlint key={ui.eggGlint.key} glint={ui.eggGlint} /> : null}
                {dailyBadgePlace === "hidden" ? null : <DailyStreakBadge place={dailyBadgePlace} tint={levelTint} />}
                {pointsReady ? <span className={`${css.button_points} ${hats.hatButton ? css.button_points_hat : ""}`} aria-hidden="true" /> : null}
                {unseen ? <span className={`${css.button_new} ${badgeClassOf(worn.badge)}`}>{unseen > 9 ? "9+" : unseen}</span> : null}
            </button>

            <XpCard xpMV={xpMV} barRef={barRef} chipRefs={chipRefs} open={widget} chips={chips} />

            <AnimatePresence>{taskPop ? <TaskPop key={taskPop.id} gain={taskPop} /> : null}</AnimatePresence>
            <AnimatePresence>{achievement ? <AchievementPop key={achievement.id} gain={achievement} /> : null}</AnimatePresence>

            {ui.screen ? <ProgressScreen tab={ui.screen} onTab={openProgressScreen} /> : null}
            {ui.summary ? <XpSummaryScreen key={ui.summary.data.id} mode="event" data={ui.summary.data} replay={!!ui.summary.replay} /> : null}
            {ui.catchUp ? <XpSummaryScreen key="catch-up" mode="catchUp" data={ui.catchUp} /> : null}
            {overload.ui.open ? <OverloadScreen key={`overload-${overload.level}`} /> : null}

            <SoulLayer />

            <AnimatePresence>{ui.arena ? <PhantomArena key={ui.arena.key} arena={ui.arena} /> : null}</AnimatePresence>

            <AnimatePresence>{pantheonCanOpen ? <PantheonCeremony key="pantheon" award={progress.pantheon} onDone={progressMarkPantheonSeen} /> : null}</AnimatePresence>

            <AnimatePresence>
                {levelUp ? (
                    <LevelUpOverlay
                        key={levelUp.id}
                        level={levelUp.level}
                        onDone={() => {
                            const resolve = levelUp.resolve;
                            setLevelUp(null);
                            resolve();
                        }}
                    />
                ) : null}
            </AnimatePresence>
        </>
    );
}
