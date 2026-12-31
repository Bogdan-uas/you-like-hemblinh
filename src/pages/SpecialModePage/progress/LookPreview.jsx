import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import css from "./Progress.module.css";
import sk from "./SkillTree.module.css";
import lp from "./LookPreview.module.css";
import { AchievementPop } from "./AchievementPop.jsx";
import { FlameLook, TitleRibbon } from "./Cosmetics.jsx";
import { DailyStreakBadge, DailyStreakSection } from "./DailyStreak.jsx";
import { LevelButtonFace } from "./LevelButtonFace.jsx";
import { LevelBar, LevelCircle, XpNumbers } from "./ProgressParts.jsx";
import { ProgressNav } from "./ProgressNav.jsx";
import { SceneDecor } from "./sceneArt.jsx";
import { SoulLayer } from "./SoulLayer.jsx";
import { TaskPop } from "./TaskPop.jsx";
import { XpCard } from "./XpCard.jsx";
import { XpSummaryScreen } from "./XpSummaryScreen.jsx";
import { TryOn, annivTint, backdropClassOf, badgeClassOf, ribbonTint, streakClassOf, useWorn } from "./cosmeticLooks.js";
import { achievementById, achievementXp, levelInfo, totalXpForLevel } from "./progressConfig.js";
import { dayKey } from "./progressEngine.js";
import { barTargetOf, centerOf, flyToken, tweenXp, wait } from "./progressMotion.js";
import { useProgress } from "./progressStore.js";
import { formatXp, levelFx, progressTabsOf, taskPopHoldMs } from "./progressUi.js";
import { useActiveGame } from "../../../components/GameShell/activeGame.js";
import { TASK_POOLS, taskInfo } from "./tasks.js";
import { useAnyKey } from "./useAnyKey.js";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { useCoveredPageRest } from "../logic/coveredPage.js";
import { useSpecialModeSettings } from "../logic/settings.js";

const MIN_SHOWN_MS = 300;
const CAPTION_ROOM = 150;
const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.22 } };

const xpAt = (level, part) => {
    const start = totalXpForLevel(level);
    return start + levelInfo(start).need * part;
};

const roundXp = (level, part) => Math.max(10, Math.round((levelInfo(totalXpForLevel(level)).need * part) / 10) * 10);

const useZoom = (width, height, most) => {
    const zoomOf = () => Math.min(most, (window.innerWidth - 24) / width, (window.innerHeight - CAPTION_ROOM) / height);
    const [zoom, setZoom] = useState(zoomOf);
    useEffect(() => {
        const onResize = () => setZoom(zoomOf());
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return zoom;
};

const useFitted = (most) => {
    const ref = useRef(null);
    useLayoutEffect(() => {
        const el = ref.current;
        const fit = () => {
            el.style.zoom = 1;
            el.style.zoom = Math.min(most, (window.innerWidth - 40) / el.offsetWidth, (window.innerHeight - CAPTION_ROOM + 20) / el.offsetHeight);
        };
        fit();
        window.addEventListener("resize", fit);
        return () => window.removeEventListener("resize", fit);
    }, [most]);
    return ref;
};

const useSteps = (count, holdOf) => {
    const [step, setStep] = useState(0);
    useEffect(() => {
        const timer = setTimeout(() => setStep((now) => (now + 1) % count), typeof holdOf === "function" ? holdOf(step) : holdOf);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step, count]);
    return step;
};

const levelsFrom = (level) => [level, ...[25, 50, 100, 500, 1000].filter((other) => other !== level)];

const useFilling = (level, from = 0.12, to = 0.8) => {
    const xpMV = useMotionValue(xpAt(level, from));
    useEffect(() => {
        const run = animate(xpMV, xpAt(level, to), { duration: 1.7, delay: 0.45, ease: [0.3, 0.1, 0.3, 1] });
        return () => run.stop();
    }, [xpMV, level, to]);
    return xpMV;
};

function ButtonDemo({ level }) {
    const xpMV = useFilling(level);
    return (
        <span className={lp.button}>
            <LevelButtonFace xpMV={xpMV} />
        </span>
    );
}

function CircleDemo({ level, title }) {
    const xpMV = useFilling(level);
    return (
        <span className={`${sk.circle_wrap} ${title ? lp.titled : ""}`}>
            <LevelCircle xpMV={xpMV} size="lg" />
            {title ? <TitleRibbon name={title} tint={ribbonTint(levelFx(level))} shine /> : null}
        </span>
    );
}

function LevelsScene({ level, category, item }) {
    const levels = useMemo(() => levelsFrom(level), [level]);
    const shown = levels[useSteps(levels.length, 3000)];
    const small = category === "frame";
    const zoom = useZoom(small ? 76 : 290, small ? 76 : 300, small ? 6 : 1.9);
    return (
        <AnimatePresence mode="wait">
            <motion.span key={shown} className={lp.spot} style={{ zoom }} {...FADE}>
                {small ? <ButtonDemo level={shown} /> : <CircleDemo level={shown} title={category === "title" ? item.name : null} />}
            </motion.span>
        </AnimatePresence>
    );
}

function StillButton({ level }) {
    const xpMV = useMotionValue(xpAt(level, 0.6));
    return useMemo(
        () => (
            <span className={lp.still}>
                <LevelButtonFace xpMV={xpMV} />
            </span>
        ),
        [xpMV],
    );
}

const STREAKS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 30, 100, 365];

function SunScene({ level }) {
    const { dailyBadgePlace } = useSpecialModeSettings();
    const streak = STREAKS[useSteps(STREAKS.length, 1100)];
    const zoom = useZoom(76, 90, 6.5);
    return (
        <span className={lp.spot} style={{ zoom }}>
            <span className={lp.button}>
                <StillButton level={level} />
                <DailyStreakBadge place={dailyBadgePlace === "hidden" ? "ring" : dailyBadgePlace} tint={annivTint(levelFx(level))} streak={streak} />
            </span>
        </span>
    );
}

const COUNTS = [1, 2, 3, 5, 9, 10];

function BadgeScene({ level }) {
    const { badge } = useWorn();
    const count = COUNTS[useSteps(COUNTS.length, 1300)];
    const zoom = useZoom(76, 76, 6.5);
    return (
        <span className={lp.spot} style={{ zoom }}>
            <span className={lp.button}>
                <StillButton level={level} />
                <span className={`${css.button_new} ${badgeClassOf(badge)}`}>{count > 9 ? "9+" : count}</span>
            </span>
        </span>
    );
}

function BarRun({ level, onEnd }) {
    const xpMV = useMotionValue(xpAt(level, 0.06));
    useEffect(() => {
        let alive = true;
        const run = async () => {
            await wait(700);
            if (alive) await tweenXp(xpMV, xpAt(level, 0.06), xpAt(level, 0.62), { speed: 0.55, onLevelUp: () => {} });
            if (alive) await wait(900);
            if (alive) await tweenXp(xpMV, xpAt(level, 0.62), xpAt(level + 1, 0.4), { speed: 0.55, onLevelUp: () => {} });
            if (alive) await wait(1800);
            if (alive) onEnd();
        };
        run();
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <BarHead xpMV={xpMV} />;
}

const BarHead = ({ xpMV }) => (
    <div className={css.level_head}>
        <LevelCircle xpMV={xpMV} size="lg" />
        <div className={css.level_side}>
            <LevelBar xpMV={xpMV} />
            <XpNumbers xpMV={xpMV} />
        </div>
    </div>
);

function BarScene({ level }) {
    const [round, setRound] = useState(0);
    return (
        <AnimatePresence mode="wait">
            <motion.div key={round} className={lp.bar} {...FADE}>
                <BarRun level={level} onEnd={() => setRound((now) => now + 1)} />
            </motion.div>
        </AnimatePresence>
    );
}

const CHIPS = [
    { key: "series", label: "Series played", part: 0.12 },
    { key: "pickem", label: "Pick'em points", part: 0.2 },
    { key: "upset", label: "Upset pick", part: 0.16 },
    { key: "overtime", label: "Overtime", part: 0.1 },
    { key: "sweep", label: "Sweep", part: 0.24 },
];

function CardScene({ level, category }) {
    const xpMV = useMotionValue(xpAt(level, 0.35));
    const barRef = useRef(null);
    const chipRefs = useRef([]);
    const [open, setOpen] = useState(false);
    const [chips, setChips] = useState([]);
    const zoom = useZoom(430, 372, category === "trail" ? 1.4 : 1.7);

    useEffect(() => {
        let alive = true;
        const list = CHIPS.map((chip) => ({ ...chip, xp: roundXp(level, chip.part) }));
        const mark = (at, state) => setChips((now) => now.map((chip, i) => (i === at ? { ...chip, state } : chip)));
        const run = async () => {
            while (alive) {
                let cursor = Math.round(xpAt(level, 0.35));
                xpMV.set(cursor);
                await wait(350);
                if (!alive) return;
                setOpen(true);
                await wait(700);
                if (!alive) return;
                setChips(list.map((chip) => ({ ...chip, state: "wait" })));
                await wait(800);
                for (let i = 0; i < list.length; i++) {
                    if (!alive) return;
                    mark(i, "fly");
                    await flyToken({ from: centerOf(chipRefs.current[i]), to: barTargetOf(barRef.current, cursor), text: `+${formatXp(list[i].xp)} XP`, duration: category === "trail" ? 0.8 : 0.6 });
                    if (!alive) return;
                    await tweenXp(xpMV, cursor, cursor + list[i].xp, { onLevelUp: () => wait(500) });
                    cursor += list[i].xp;
                    if (!alive) return;
                    mark(i, "done");
                }
                await wait(900);
                if (!alive) return;
                setChips([]);
                await wait(420);
                if (!alive) return;
                setOpen(false);
                await wait(900);
            }
        };
        run();
        return () => {
            alive = false;
        };
    }, [xpMV, level, category]);

    return (
        <>
            <div className={lp.box} style={{ zoom }}>
                <XpCard xpMV={xpMV} barRef={barRef} chipRefs={chipRefs} open={open} chips={chips} />
            </div>
            <SoulLayer zoom={zoom} />
        </>
    );
}

const UNLOCKS = [
    { id: "sharpshooter", tier: 0 },
    { id: "oracle", tier: 2 },
    { id: "kingmaker", tier: 3 },
    { id: "clairvoyant", tier: -1 },
];

function AchievementScene() {
    const step = useSteps(UNLOCKS.length, 4300);
    const unlock = UNLOCKS[step];
    return (
        <AnimatePresence mode="wait">
            <AchievementPop key={step} gain={{ unlock, xp: achievementXp(achievementById[unlock.id], Math.max(0, unlock.tier)) }} />
        </AnimatePresence>
    );
}

const demoTask = (cat) => {
    const pool = TASK_POOLS[cat].filter((entry) => entry.difficulty === 1);
    const info = taskInfo({ cat, ...pool[Math.floor(Math.random() * pool.length)] });
    return { cat, text: info.text, difficulty: info.difficulty.label, difficultyKey: info.difficulty.key, baseXp: info.xp, boost: 0, boostXp: 0 };
};

function TaskScene({ category }) {
    const tasks = useMemo(() => (category === "seal" ? ["monthly", "crazy"] : ["daily", "weekly", "monthly", "crazy"]).map(demoTask), [category]);
    const step = useSteps(tasks.length, (at) => taskPopHoldMs(tasks[at]) + 1500);
    return (
        <AnimatePresence mode="wait">
            <TaskPop key={step} gain={{ task: tasks[step], xp: tasks[step].baseXp }} />
        </AnimatePresence>
    );
}

const PICK_STREAKS = [1, 2, 3, 5, 8, 10, 15, 20, 30];

function FlameScene() {
    const { flame } = useWorn();
    const streak = PICK_STREAKS[useSteps(PICK_STREAKS.length, 1300)];
    const ref = useFitted(3.6);
    return (
        <span ref={ref} className={`${css.level_streak} ${lp.streak} ${streakClassOf(flame)}`}>
            <FlameLook kind={flame} streak={streak}>
                <UnbeatenStreakFire value={streak} size={22} />
            </FlameLook>
            <span>{`Pick streak: ${streak} in a row`}</span>
        </span>
    );
}

const SERIES_A_DAY = [3, 8, 1, 17, 6, 32, 12, 4, 21, 2, 9];
const DEMO_DAY = 24;
const DEMO_REST = 9;

const demoDays = (stats) => {
    const now = new Date();
    const at = new Date(now.getFullYear(), now.getMonth(), DEMO_DAY, 12).getTime();
    const dayLog = {};
    for (let i = 0; i < DEMO_DAY; i++) {
        const day = i + 1;
        const series = SERIES_A_DAY[i % SERIES_A_DAY.length];
        dayLog[dayKey(new Date(now.getFullYear(), now.getMonth(), day, 12).getTime())] = day === DEMO_REST ? { r: 1 } : { s: series, c: Math.ceil(series * 0.6), p: series * 4, x: series * 160 };
    }
    const streak = DEMO_DAY - 1;
    return { at, stats: { ...stats, dayLog, lastDay: dayKey(at), dailyStreak: streak, bestDailyStreak: Math.max(streak, stats.bestDailyStreak ?? 0), daysPlayed: Math.max(streak, stats.daysPlayed ?? 0) } };
};

function CalendarScene() {
    const { progress } = useProgress();
    const demo = useMemo(() => demoDays(progress.stats), [progress.stats]);
    const ref = useFitted(1.2);

    useLayoutEffect(() => {
        const drops = [...ref.current.querySelectorAll(`.${css.cal_played}`)].map((day, i) =>
            day.animate(
                [
                    { opacity: 0, transform: "scale(0.4)" },
                    { opacity: 1, transform: "scale(1)" },
                ],
                { duration: 340, delay: 350 + i * 70, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" },
            ),
        );
        return () => drops.forEach((drop) => drop.cancel());
    }, [ref]);

    return (
        <div ref={ref} className={lp.calendar}>
            <DailyStreakSection progress={{ ...progress, stats: demo.stats }} at={demo.at} />
        </div>
    );
}

const demoSummary = (level) => {
    const gain = (source, label, part, detail, more = {}) => ({ id: `${source}-${detail}-${part}`, source, label, xp: roundXp(level, part), detail, ...more });
    const first = "Semifinal 1 — Team Indigo 2:0 Team Jade";
    const final = "Grand Final — Team Indigo 3:2 Team Crimson";
    const task = demoTask("weekly");
    const gains = [
        gain("series", "Series played", 0.05, first),
        gain("pickem", "Pick'em points", 0.07, first),
        gain("sweep", "Sweep", 0.04, first),
        gain("series", "Series played", 0.06, final),
        gain("grandFinal", "Grand Final", 0.08, final),
        gain("overtime", "Overtime", 0.03, final),
        gain("task", task.text, 0.09, "Task", { task }),
        gain("finish", "Tournament finished", 0.1, "Tournament"),
        gain("pickemWon", "Pick'em challenge won", 0.12, "Tournament"),
        gain("achievement", `${achievementById.oracle.name} · Bronze`, 0.11, "Achievement", { unlock: { id: "oracle", tier: 0 } }),
    ];
    const startXp = Math.round(xpAt(level, 0.1));
    return { id: "preview", startXp, endXp: startXp + gains.reduce((sum, entry) => sum + entry.xp, 0), gains };
};

function SummaryScene({ level, onDone }) {
    const { progress } = useProgress();
    const [data] = useState(() => ({ ...demoSummary(level), name: progress.lastSummary?.name ?? "Official #1" }));
    return (
        <>
            <XpSummaryScreen mode="event" data={data} replay onClose={onDone} />
            <SoulLayer />
        </>
    );
}

function TabsScene() {
    const tabs = progressTabsOf(useActiveGame());
    const step = useSteps(tabs.length, 1300);
    const ref = useFitted(2.2);
    return (
        <span ref={ref} className={`${lp.spot} ${lp.nav}`}>
            <ProgressNav tab={tabs[step]} onTab={() => {}} unseen={3} unseenTasks={1} anchorId="progress-tabs-preview" />
        </span>
    );
}

function BackdropScene({ level }) {
    const { backdrop } = useWorn();
    const xpMV = useFilling(level, 0.1, 0.7);
    return (
        <div className={`${css.screen} ${backdropClassOf(backdrop)}`}>
            <SceneDecor category="backdrop" kind={backdrop} fixed />
            <div className={css.screen_inner}>
                <div className={`${css.screen_sticky} ${lp.nav}`}>
                    <ProgressNav tab="level" onTab={() => {}} unseen={3} unseenTasks={1} anchorId="progress-tabs-preview" />
                </div>
                <div className={lp.head}>
                    <BarHead xpMV={xpMV} />
                </div>
            </div>
        </div>
    );
}

const SCENES = {
    frame: LevelsScene,
    number: LevelsScene,
    emblem: LevelsScene,
    title: LevelsScene,
    sun: SunScene,
    badge: BadgeScene,
    bar: BarScene,
    widget: CardScene,
    chip: CardScene,
    trail: CardScene,
    achPop: AchievementScene,
    taskPop: TaskScene,
    seal: TaskScene,
    flame: FlameScene,
    calendar: CalendarScene,
    summary: SummaryScene,
    backdrop: BackdropScene,
    tabs: TabsScene,
};

const CLEAR = new Set(["achPop", "taskPop", "seal"]);

export function LookPreview({ category, item, onDone }) {
    const { progress } = useProgress();
    const [level] = useState(() => levelInfo(progress.xp).level);
    const [startedAt] = useState(() => Date.now());
    const stageRef = useRef(null);
    const tried = useMemo(() => ({ [category]: item.key }), [category, item.key]);
    const full = category === "summary";
    const Scene = SCENES[category];
    useCoveredPageRest(stageRef, !CLEAR.has(category), true, true);

    const finish = () => {
        if (Date.now() - startedAt > MIN_SHOWN_MS) onDone();
    };
    useAnyKey(finish);

    return (
        <motion.div ref={stageRef} className={lp.stage} data-clear={CLEAR.has(category) || undefined} data-full={full || undefined} data-key-blocker onClick={full ? undefined : finish} {...FADE}>
            <TryOn.Provider value={tried}>
                <Scene level={level} category={category} item={item} onDone={onDone} />
            </TryOn.Provider>
            {full ? null : (
                <span className={lp.caption}>
                    <b>{item.name}</b>
                    <span>Click or press any key to continue</span>
                </span>
            )}
        </motion.div>
    );
}
