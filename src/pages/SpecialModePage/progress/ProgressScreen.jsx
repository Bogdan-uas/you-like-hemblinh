import { useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue } from "framer-motion";
import { useCoveredPageRest } from "../logic/coveredPage.js";
import css from "./Progress.module.css";
import page from "../SpecialModePage.module.css";
import {
    ACHIEVEMENTS,
    ACHIEVEMENT_CATEGORIES,
    BIG_ANNIVERSARY_LEVELS,
    DIFFICULTIES,
    PUBLIC_DIFFICULTIES,
    SECRET_ACHIEVEMENTS,
    INSURANCE_MIN_BEST_OF,
    OVERLOAD_ALL_STATS,
    TIERS,
    FLAT_CURVE_FROM,
    GAMBLING_DAY_BETS,
    GXP,
    gameOfAchievement,
    XP_SOURCE_GROUPS,
    achievementXp,
    isTiered,
    levelInfo,
    xpToNext,
} from "./progressConfig.js";
import { achievementEarnedXp, achievementValue } from "./progressEngine.js";
import { openProgressScreen, progressMarkSeen, progressOpenLastSummary, unseenAchievementIds, unseenTaskIds, useProgress } from "./progressStore.js";
import { AchievementMedal, DifficultyChip, LevelBar, LevelCircle, LevelNumber, XpNumbers } from "./ProgressParts.jsx";
import { formatXp, levelFx, useLevelOf, useScreenLenis } from "./progressUi.js";
import { bridge } from "./progressMotion.js";
import { GamblingTreeSection, ShowmanSection, SkillTreeSection } from "./SkillTree.jsx";
import { GAMES, GAME_KEYS, useActiveGame } from "../../../components/GameShell/activeGame.js";
import { hasShowmanToBuy, hasSkillToBuy, skillById, titleNameOf, wornOf } from "./skillTree.js";
import { hasGSkillToBuy } from "./gamblingTree.js";
import { GamblingStatsTab } from "./GamblingStatsTab.jsx";
import { FlameLook, TitleRibbon } from "./Cosmetics.jsx";
import { SceneDecor } from "./Showcase.jsx";
import { FestiveShelf } from "../../../festive/FestiveShelf.jsx";
import { backdropClassOf, badgeClassOf, ribbonTint, streakClassOf, tabsClassOf } from "./cosmeticLooks.js";
import sk from "./SkillTree.module.css";
import { FitText } from "../series/hud/FitText.jsx";
import { QualifierGroupNav } from "../components/QualifierGroupNav.jsx";
import { isSecretUnlocked, useSpecialModeSettings } from "../logic/settings.js";
import { FaAnglesDown, FaBolt, FaRotateLeft } from "react-icons/fa6";
import { openOverloadScreen, useOverload } from "./overload.js";
import { STAT_DEFINITIONS } from "../logic/teamStats.js";
import { getAllTeams64 } from "../logic/teams.js";
import { buildLeaderboard, loadTeamRatings } from "../logic/teamData.js";
import { AchievementReset } from "./AchievementReset.jsx";
import { TasksTab } from "./TasksTab.jsx";
import { StatsTab } from "./StatsTab.jsx";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { DailyStreakSection } from "./DailyStreak.jsx";
import { PantheonSeal, PantheonSection } from "./PantheonAward.jsx";
import { PhantomShrine } from "../phantom/PhantomShrine.jsx";
import { trAs } from "../../../i18n/translate.js";

const SEEN_AFTER_MS = 1100;
const DIFFICULTY_ORDER = Object.keys(DIFFICULTIES);
const secretFound = (progress) => SECRET_ACHIEVEMENTS.some((a) => (progress.achievements[a.id]?.tier ?? 0) > 0);
const difficultyKeysOf = (progress) => (secretFound(progress) ? DIFFICULTY_ORDER : PUBLIC_DIFFICULTIES);
const CATEGORY_LABELS = Object.fromEntries(ACHIEVEMENT_CATEGORIES.map((category) => [category.key, category.label]));

const LevelTitle = ({ xpMV, name }) => <TitleRibbon name={name} tint={ribbonTint(levelFx(useLevelOf(xpMV)))} shine />;

function LevelHead({ progress, displayXp, game }) {
    const xpMV = useMotionValue(displayXp);
    const barRef = useRef(null);
    const flashRef = useRef(null);
    const draining = useRef(0);
    const latest = useRef(displayXp);
    useEffect(() => {
        latest.current = displayXp;
        if (!draining.current) xpMV.set(displayXp);
    }, [displayXp, xpMV]);
    useEffect(() => {
        bridge.levelBar = () => barRef.current;
        bridge.drain = ({ from, to, delay = 0 }) =>
            new Promise((resolve) => {
                draining.current += 1;
                xpMV.set(from);
                setTimeout(() => {
                    flashRef.current?.animate(
                        [
                            { opacity: 0, transform: "scaleY(0.9)" },
                            { opacity: 1, transform: "scaleY(1.08)", offset: 0.18 },
                            { opacity: 0.8, transform: "scaleY(1)", offset: 0.6 },
                            { opacity: 0, transform: "scaleY(1)" },
                        ],
                        { duration: 1150, easing: "ease-out" },
                    );
                    flashRef.current?.parentElement?.animate(
                        [
                            { transform: "translateX(0px)" },
                            { transform: "translateX(-4px)", offset: 0.1 },
                            { transform: "translateX(4px)", offset: 0.22 },
                            { transform: "translateX(-2px)", offset: 0.34 },
                            { transform: "translateX(0px)", offset: 0.46 },
                        ],
                        { duration: 700, easing: "ease-out" },
                    );
                    animate(xpMV, to, {
                        duration: 1,
                        ease: [0.3, 0, 0.2, 1],
                        onComplete: () => {
                            draining.current = Math.max(0, draining.current - 1);
                            if (!draining.current) xpMV.set(latest.current);
                            resolve();
                        },
                    });
                }, delay * 1000);
            });
        return () => {
            bridge.drain = null;
            bridge.levelBar = null;
        };
    }, [xpMV]);

    return (
        <div className={css.level_head}>
            <span className={sk.circle_wrap}>
                <LevelCircle xpMV={xpMV} size="lg" />
                <LevelTitle xpMV={xpMV} name={titleNameOf(progress)} />
            </span>
            <div className={css.level_side}>
                <span className={sk.drain_wrap}>
                    <LevelBar xpMV={xpMV} barRef={barRef} />
                    <span ref={flashRef} className={sk.drain_flash} aria-hidden="true" />
                </span>
                <XpNumbers xpMV={xpMV} />
                {game === "gambling" ? (
                <div className={css.level_extras}>
                    <span />
                    <span
                        className={`${css.level_streak} ${streakClassOf(wornOf(progress).flame)}`}
                        title="Your won bets and series in a row on the Gambling Page. A lost bet or series ends the streak (a Streak Shield from the Gambling tree can save it from a lost bet)."
                    >
                        <FlameLook kind={wornOf(progress).flame} streak={progress.gstats?.streak ?? 0}>
                            <UnbeatenStreakFire value={progress.gstats?.streak ?? 0} size={22} showZero />
                        </FlameLook>
                        <span>
                            {(progress.gstats?.streak ?? 0) > 0 ? `Win streak: ${progress.gstats.streak} in a row` : "No win streak right now"}
                            <span className={css.level_streak_best}>Best: {progress.gstats?.bestStreak ?? 0}</span>
                        </span>
                    </span>
                </div>
                ) : null}
                {game === "special" ? (
                <div className={css.level_extras}>
                    {progress.lastSummary ? (
                        <button type="button" className={`${page.cancel_button} ${css.level_replay}`} onClick={progressOpenLastSummary}>
                            <FitText watch={progress.lastSummary.name}>Show the XP of {progress.lastSummary.name}</FitText>
                        </button>
                    ) : <span />}
                    <span
                        className={`${css.level_streak} ${streakClassOf(wornOf(progress).flame)}`}
                        title="Your correct picks in a row, over all tournaments. A wrong pick or a tie ends the streak (unless a Streak Shield saves it)."
                    >
                        <FlameLook kind={wornOf(progress).flame} streak={progress.stats.streak ?? 0}>
                            <UnbeatenStreakFire value={progress.stats.streak ?? 0} size={22} showZero />
                        </FlameLook>
                        <span>
                            {(progress.stats.streak ?? 0) > 0
                                ? `Pick streak: ${progress.stats.streak} in a row`
                                : "No pick streak right now"}
                            <span className={css.level_streak_best}>Best: {progress.stats.bestStreak ?? 0}</span>
                        </span>
                    </span>
                </div>
                ) : null}
            </div>
        </div>
    );
}

function OverloadSection() {
    const { allowance, teams, stats } = useOverload();
    const ranked = useMemo(() => {
        const all = getAllTeams64();
        return { byId: Object.fromEntries(all.map((t) => [t.id, t])), ...buildLeaderboard(all, loadTeamRatings(all)) };
    }, []);
    const labelOf = Object.fromEntries(STAT_DEFINITIONS.map((d) => [d.key, d.label]));
    const shownTeams = [...teams].sort((a, b) => (ranked.rankById[a] ?? 99) - (ranked.rankById[b] ?? 99));

    return (
        <>
            <h3 className={css.section_title}>
                <span className={css.overload_title}>
                    <FaBolt aria-hidden="true" className={css.overload_bolt} />
                    Stats&apos; Overload
                </span>
            </h3>
            {allowance.teams ? (
                <>
                    <p className={css.note} style={{ marginBottom: 12 }}>
                        With your Engineer skills, {allowance.allStats ? `all ${OVERLOAD_ALL_STATS} stats` : `up to ${allowance.stats} ${allowance.stats === 1 ? "stat" : "stats"}`} of up to {allowance.teams} teams you choose can grow past 100, up to {100 + allowance.pct}.
                        {teams.length && stats.length ? "" : " Nothing is overloaded yet: choose the teams and the stats."}
                    </p>
                    {teams.length ? (
                        <div className={css.overload_set}>
                            <span className={css.overload_set_head}>
                                Teams
                                <b className={css.overload_set_count}>
                                    {teams.length} / {allowance.teams}
                                </b>
                            </span>
                            <div className={css.perk_now}>
                                {shownTeams.map((id) => (
                                    <span key={id} className={`${css.perk_chip} ${css.overload_chip}`}>
                                        <span className={css.overload_dot} style={{ background: ranked.byId[id]?.color, width: 10, height: 10 }} />
                                        Team {ranked.byId[id]?.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ) : null}
                    {stats.length ? (
                        <div className={`${css.overload_set} ${css.overload_set_stats}`}>
                            <span className={css.overload_set_head}>
                                Stats
                                <b className={css.overload_set_count}>{allowance.allStats ? `all ${OVERLOAD_ALL_STATS}` : `${stats.length} / ${allowance.stats}`}</b>
                            </span>
                            <div className={css.perk_now}>
                                {allowance.allStats ? (
                                    <span className={`${css.perk_chip} ${css.overload_stat_chip}`}>
                                        <FaBolt aria-hidden="true" />
                                        All {OVERLOAD_ALL_STATS} stats
                                    </span>
                                ) : (
                                    stats.map((key) => (
                                        <span key={key} className={`${css.perk_chip} ${css.overload_stat_chip}`}>
                                            <FaBolt aria-hidden="true" />
                                            {labelOf[key]}
                                        </span>
                                    ))
                                )}
                            </div>
                        </div>
                    ) : null}
                    <button type="button" className={`${page.gamble_button} ${css.overload_launch}`} onClick={() => openOverloadScreen("manual")}>
                        <FaBolt aria-hidden="true" />
                        Choose the overload
                    </button>
                </>
            ) : (
                <p className={css.note}>
                    From Level {skillById.overloadTeams.ranks[0][0]}, the Engineer skills let you overload a few teams: their chosen stats can grow past the usual limit of 100. Wider Overload adds teams, Deeper Overload adds stats and Higher Limit raises the limit.
                </p>
            )}
        </>
    );
}

const GAMBLING_XP_ROWS = [
    { source: "Bets", criteria: `Every ${GXP.betBatch} Standard bets worth ${Math.round(GXP.betShare * 100)}% of your points or more`, xp: `${formatXp(GXP.betBatchXp)} XP` },
    { source: "Win streak", criteria: "Every 5 bets or series won in a row (5, 10, 15 …)", xp: `${GXP.streakPerWin} XP per win in the streak, at most ${formatXp(GXP.streakMax)} XP` },
    { source: "Jackpots", criteria: "Jackpot or Super Jackpot", xp: `${formatXp(GXP.jackpot)} / ${formatXp(GXP.superJackpot)} XP` },
    { source: "All in", criteria: "Bet all your points on Normal or Wild risk and win, once per run", xp: `${formatXp(GXP.allIn)} XP` },
    { source: "Series", criteria: "Win an Extended series against the House", xp: `${formatXp(GXP.seriesWon)} XP per set needed to win it` },
    { source: "Run won", criteria: "Reach the goal, Extended runs give 25% more", xp: `${formatXp(GXP.run.Easy)} XP (Easy) up to ${formatXp(GXP.run["Eternal Madness"])} XP (Eternal Madness)` },
    { source: "Run lost", criteria: `Lose all your points or run out of bets. Runs shorter than ${GXP.runLostBets} bets give a part of it`, xp: `${Math.round(GXP.runLostShare * 100)}% of the won-run XP, at least ${formatXp(GXP.runLostMin)} XP` },
    { source: "First win", criteria: "Your first won run on a difficulty", xp: `${formatXp(GXP.firstClear.Easy)} XP (Easy) up to ${formatXp(GXP.firstClear["Eternal Madness"])} XP (Eternal Madness)` },
    { source: "Comeback", criteria: "Win a run after dropping below 25% of your starting points", xp: `${Math.round(GXP.comebackShare * 100)}% of the won-run XP` },
    { source: "Daily Challenge", criteria: "Finish it / win it / win it on several days in a row", xp: `${formatXp(GXP.daily)} / +${formatXp(GXP.dailyWon)} / +${GXP.dailyStreak} XP per day in a row (at most ${GXP.dailyStreakMax})` },
];

function LevelTab({ progress, game }) {
    const level = levelInfo(progress.xp).level;
    const [treeGame, setTreeGame] = useState(game);
    const special = game === "special";
    return (
        <>
            <PantheonSection progress={progress} />
            {special ? <PhantomShrine progress={progress} /> : null}

            <h3 className={css.section_title}>Daily streak</h3>
            <DailyStreakSection progress={progress} />

            <h3 className={css.section_title}>
                <span>
                    Skill tree at Level <LevelNumber level={level} className={css.title_level} sparkles={false} />
                </span>
            </h3>
            <div className={css.tree_switch}>
                <QualifierGroupNav value={treeGame} onChange={setTreeGame} groups={GAME_KEYS} anchorId="tree-switch" labelOf={(key) => GAMES[key].label} />
            </div>
            {treeGame === "special" ? (
            <>
            <SkillTreeSection progress={progress} />
            <p className={css.note} style={{ marginTop: 14 }}>
                Every skill only changes your Pick&apos;em and your XP: the matches themselves are never touched, except for the Stats&apos; Overload below. The Pick&apos;em Insurance is switched on in the match modal, right before you start a
                Best of {INSURANCE_MIN_BEST_OF} or longer. If your insured pick loses, it wins back a share of the Pick&apos;em points it missed (rounded down). If that share is 0, for example after 1:2 in a
                Best of 3 (the won set already gave 2 out of 3 points), the insurance comes back to you. If your insured pick wins, the insurance is used up. For every pick, you can also choose one of your bonus skills in the match modal:
                if it isn&apos;t activated in that match (or your pick loses), it gives no points this time, but it isn&apos;t used up, so you can choose it again in the next match. All bonus Pick&apos;em points of a tournament together can&apos;t be more than your bonus cap (a share of the needed Pick&apos;em points, set by Bonus Budget).
            </p>

            <OverloadSection />
            </>
            ) : (
                <GamblingTreeSection progress={progress} />
            )}

            <h3 className={css.section_title}>How to earn XP</h3>
            {special ? (
            <>
            <p className={css.note} style={{ marginBottom: 14 }}>
                Up to Level {FLAT_CURVE_FROM}, every level needs more XP than the one before: Level 1 → 2 needs {formatXp(xpToNext(1))} XP and Level 10 → 11 {formatXp(xpToNext(10))} XP. From Level {FLAT_CURVE_FROM} on, every level needs the same {formatXp(xpToNext(FLAT_CURVE_FROM))} XP.
                The XP counts for your level the moment you earn it, and at the end of every tournament, you see all of it once more.
                Levels {BIG_ANNIVERSARY_LEVELS.join(", ")} are big anniversaries with level-ups of their own.
            </p>
            {XP_SOURCE_GROUPS.map((group) => (
                <table key={group.title} className={`${css.table} ${css.table_sources}`}>
                    <thead>
                        <tr>
                            <th style={{ width: "20%" }}>{group.title}</th>
                            <th>Criteria</th>
                            <th style={{ width: "32%" }}>XP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {group.rows.map((row) => (
                            <tr key={row.source}>
                                <td><b>{row.source}</b></td>
                                <td>{row.criteria}</td>
                                <td>{row.xp}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ))}
            <p className={css.note}>
                Achievements give XP as well, depending on their difficulty ({difficultyKeysOf(progress).map((key) => DIFFICULTIES[key]).map((d) => `${trAs(d.label, "task")} ${formatXp(d.xp)}`).join(", ")} XP)
                and, for the ones with tiers, on the tier ({TIERS.map((t) => `${t.label} ×${t.mult}${t.key === "master" ? " (only Completionist)" : ""}`).join(", ")}). See the{" "}
                <a style={{ color: "Highlight", fontStyle: "italic", cursor: "pointer" }} onClick={() => openProgressScreen("achievements")}>Achievements</a> tab.
            </p>
            </>
            ) : (
                <>
                <p className={css.note} style={{ marginBottom: 14 }}>
                    Your level is the same on the Gambling Page and in the Special Mode, and so is your daily streak: the first game of a day on either of them keeps it going and gives the Daily warm-up XP.
                    A day on the Gambling Page counts once you finish a run, finish an Extended series or place {GAMBLING_DAY_BETS} bets.
                </p>
                <table className={`${css.table} ${css.table_sources}`}>
                    <thead>
                        <tr>
                            <th style={{ width: "20%" }}>Gambling Page</th>
                            <th>Criteria</th>
                            <th style={{ width: "32%" }}>XP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {GAMBLING_XP_ROWS.map((row) => (
                            <tr key={row.source}>
                                <td><b>{row.source}</b></td>
                                <td>{row.criteria}</td>
                                <td>{row.xp}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className={css.note}>
                    The Gambling achievements and tasks give XP as well, just like in the Special Mode. See the{" "}
                    <a style={{ color: "Highlight", fontStyle: "italic", cursor: "pointer" }} onClick={() => openProgressScreen("achievements")}>Achievements</a> and{" "}
                    <a style={{ color: "Highlight", fontStyle: "italic", cursor: "pointer" }} onClick={() => openProgressScreen("tasks")}>Tasks</a> tabs.
                </p>
                </>
            )}

        </>
    );
}

function AchievementCard({ a, record, progress, admin, showCategory = false, onReset, onLower }) {
    const tier = record?.tier ?? 0;
    const tiered = isTiered(a);
    const unlocked = tier > 0;
    const fresh = record?.seen === false;
    const maxed = tiered ? tier >= a.tiers.length : unlocked;
    const value = tiered ? achievementValue(progress, a.stat) : null;
    const nextThreshold = tiered && !maxed ? a.tiers[tier] : null;
    const hidden = a.secret && !unlocked;
    const text = hidden ? "This one keeps its secret, until it is found." : tiered ? null : a.text();
    const ratio = tiered && !maxed ? Math.min(1, value / nextThreshold) : maxed ? 1 : 0;

    return (
        <div className={`${css.card} ${unlocked ? "" : css.card_locked} ${fresh ? css.card_new : ""}`} data-new-id={fresh ? a.id : undefined}>
            <AnimatePresence>
                {fresh ? (
                    <motion.span
                        key="new"
                        className={css.card_ribbon}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.3 }}
                    >
                        NEW
                    </motion.span>
                ) : null}
            </AnimatePresence>
            {admin && unlocked && !a.secret ? (
                <span className={css.card_admin}>
                    {tiered && tier >= 2 ? (
                        <button type="button" className={css.card_reset} onClick={() => onLower(a, tier)} title={`Reset "${a.name}" to a lower tier (needs the identification code)`} aria-label={`Reset ${a.name} to a lower tier`}>
                            <FaAnglesDown aria-hidden="true" />
                        </button>
                    ) : null}
                    <button type="button" className={css.card_reset} onClick={() => onReset(a)} title={`Reset "${a.name}" (needs the identification code)`} aria-label={`Reset ${a.name}`}>
                        <FaRotateLeft aria-hidden="true" />
                    </button>
                </span>
            ) : null}
            <div className={css.card_head}>
                <AchievementMedal id={hidden ? "hiddenSecret" : a.id} tierIndex={tiered ? Math.max(0, tier - 1) : -1} locked={!unlocked} size={56} />
                <div className={css.card_title}>
                    <span className={css.card_name}>{hidden ? "???" : a.name}</span>
                    <span className={css.card_tags}>
                        <DifficultyChip difficulty={a.difficulty} hidden={hidden} />
                        {showCategory ? <span className={css.card_category}>{CATEGORY_LABELS[a.category]}</span> : null}
                    </span>
                </div>
            </div>
            {tiered ? (
                <span className={css.card_tiers}>
                    {tier > 0 ? (
                        <span className={css.card_text}>
                            <b className={css.card_tier_done} style={{ color: TIERS[tier - 1].dark }}>✓ {TIERS[tier - 1].label}:</b> {a.text(a.tiers[tier - 1])}
                        </span>
                    ) : null}
                    {!maxed ? (
                        <span className={`${css.card_text} ${tier > 0 ? css.card_tier_next : ""}`}>
                            <b>{tier > 0 ? `Next, ${TIERS[tier].label}:` : `${TIERS[0].label}:`}</b> {a.text(a.tiers[tier])}
                        </span>
                    ) : null}
                </span>
            ) : (
                <span className={css.card_text}>{text}</span>
            )}
            {tiered ? (
                <>
                    <span className={css.pips}>
                        {TIERS.slice(0, a.tiers.length).map((t, i) => (
                            <span
                                key={t.key}
                                className={css.pip}
                                title={`${t.label}: ${a.tiers[i].toLocaleString("en-US")}`}
                                style={i < tier ? { background: t.color, borderColor: t.dark } : undefined}
                            />
                        ))}
                    </span>
                    <span className={css.progress_line}>
                        <span style={{ transform: `scaleX(${ratio})` }} />
                    </span>
                </>
            ) : null}
            <span className={css.card_foot}>
                <span>
                    {tiered
                        ? maxed
                            ? `${TIERS[a.tiers.length - 1].label} reached`
                            : `${formatXp(value)} / ${formatXp(nextThreshold)} to ${TIERS[tier].label}`
                        : unlocked
                            ? `Unlocked ${new Date(record.at).toLocaleDateString()}`
                            : hidden ? "Not found yet" : "Not unlocked yet"}
                </span>
                <b>{maxed ? "" : hidden ? "+??? XP" : `+${formatXp(achievementXp(a, tiered ? tier : 0))} XP`}</b>
            </span>
        </div>
    );
}

function AchievementsTab({ progress, rootRef, game = "special" }) {
    const LIST = useMemo(() => ACHIEVEMENTS.filter((a) => gameOfAchievement(a) === game), [game]);
    const special = game === "special";
    const unseen = unseenAchievementIds(progress, game);
    const [filter, setFilter] = useState(unseen.length ? "new" : "all");
    const [sort, setSort] = useState("default");
    const [difficulties, setDifficulties] = useState([]);
    const toggleDifficulty = (key) => setDifficulties((list) => (list.includes(key) ? list.filter((d) => d !== key) : [...list, key]));
    const bySort = (x, y) => (sort === "default" ? 0 : (DIFFICULTY_ORDER.indexOf(x.difficulty) - DIFFICULTY_ORDER.indexOf(y.difficulty)) * (sort === "hardest" ? -1 : 1));
    const renderCard = (a, showCategory = false) => (
        <AchievementCard
            key={a.id}
            a={a}
            record={progress.achievements[a.id]}
            progress={progress}
            admin={admin}
            showCategory={showCategory}
            onReset={(item) => setResetTarget({ all: false, ids: [item.id], title: item.name })}
            onLower={(item, current) => setResetTarget({ all: false, ids: [item.id], title: item.name, lower: { current } })}
        />
    );
    const [newIds] = useState(() => new Set(unseen));
    const [resetTarget, setResetTarget] = useState(null);
    const admin = isSecretUnlocked(useSpecialModeSettings());
    const anyUnlocked = LIST.some((a) => (progress.achievements[a.id]?.tier ?? 0) > 0);
    const gridRef = useRef(null);
    const total = LIST.reduce((sum, a) => sum + (isTiered(a) ? a.tiers.length : 1), 0);
    const reached = LIST.reduce((sum, a) => sum + (progress.achievements[a.id]?.tier ?? 0), 0);
    const xpFrom = useMemo(
        () => LIST.reduce((sum, a) => sum + achievementEarnedXp(a, progress.achievements[a.id]), 0),
        [progress.achievements, LIST],
    );
    const unseenKey = unseen.join(",");

    useEffect(() => {
        const root = rootRef.current;
        const grid = gridRef.current;
        if (!root || !grid || !unseenKey) return undefined;
        const timers = new Map();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const id = entry.target.getAttribute("data-new-id");
                    if (!id) return;
                    if (entry.isIntersecting) {
                        if (!timers.has(id)) timers.set(id, setTimeout(() => progressMarkSeen([id]), SEEN_AFTER_MS));
                    } else if (timers.has(id)) {
                        clearTimeout(timers.get(id));
                        timers.delete(id);
                    }
                });
            },
            { root, threshold: 0.6 },
        );
        grid.querySelectorAll("[data-new-id]").forEach((el) => observer.observe(el));
        return () => {
            observer.disconnect();
            timers.forEach((timer) => clearTimeout(timer));
        };
    }, [rootRef, unseenKey, filter]);

    const visible = (a) => {
        const tier = progress.achievements[a.id]?.tier ?? 0;
        if (a.hidden && tier <= 0) return false;
        const maxed = isTiered(a) ? tier >= a.tiers.length : tier > 0;
        if (filter === "new") return newIds.has(a.id);
        if (filter === "obtained") return tier > 0;
        if (filter === "progress") return !maxed;
        return true;
    };

    const filters = [["all", "All"], ...(newIds.size ? [["new", `New (${unseen.length})`]] : []), ["obtained", "Obtained"], ["progress", "In progress"]];

    return (
        <div ref={gridRef}>
            <div className={css.ach_summary}>
                <span>{reached} / {total} achievement steps</span>
                <span>{formatXp(xpFrom)} XP from achievements</span>
                <PantheonSeal progress={progress} />
            </div>
            <div className={css.filters}>
                {filters.map(([key, label]) => (
                    <button key={key} type="button" className={`${css.filter} ${filter === key ? css.filter_active : ""}`} onClick={() => setFilter(key)}>
                        {label}
                    </button>
                ))}
                {admin && anyUnlocked ? (
                    <button
                        type="button"
                        className={`${css.filter} ${css.filter_reset}`}
                        onClick={() => setResetTarget({ all: true, ids: LIST.map((a) => a.id), title: "All achievements" })}
                        title="Reset all achievements (needs the identification code)"
                    >
                        <FaRotateLeft aria-hidden="true" />
                        Reset achievements
                    </button>
                ) : null}
            </div>
            <div className={css.filters}>
                <span className={css.sort_label}>Sort by difficulty:</span>
                {[["default", "Default"], ["easiest", "Easiest first"], ["hardest", "Hardest first"]].map(([key, label]) => (
                    <button key={key} type="button" className={`${css.filter} ${sort === key ? css.filter_active : ""}`} onClick={() => setSort(key)}>
                        {label}
                    </button>
                ))}
            </div>
            <div className={css.filters}>
                <span className={css.sort_label}>Show difficulties:</span>
                {difficultyKeysOf(progress).map((key) => {
                    const on = difficulties.includes(key);
                    return (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={on}
                            className={`${css.filter} ${css.diff_filter} ${on ? css.diff_filter_on : ""}`}
                            style={{ "--diff-color": DIFFICULTIES[key].color }}
                            onClick={() => toggleDifficulty(key)}
                        >
                            {trAs(DIFFICULTIES[key].label, "task")}
                        </button>
                    );
                })}
                {difficulties.length ? (
                    <button type="button" className={css.filter} onClick={() => setDifficulties([])}>
                        Show all
                    </button>
                ) : null}
            </div>
            <AchievementReset target={resetTarget} onClose={() => setResetTarget(null)} />
            {difficulties.length ? (
                (() => {
                    const list = [...LIST, ...(special && secretFound(progress) ? SECRET_ACHIEVEMENTS : [])].filter((a) => difficulties.includes(a.difficulty) && visible(a)).sort(bySort);
                    return (
                        <section>
                            <h3 className={css.section_title}>
                                {difficulties.map((key) => trAs(DIFFICULTIES[key].label, "task")).join(", ")} · {list.length} {list.length === 1 ? "achievement" : "achievements"}
                            </h3>
                            {list.length ? <div className={css.cards}>{list.map((a) => renderCard(a, true))}</div> : <p className={css.note}>No achievements match these filters.</p>}
                        </section>
                    );
                })()
            ) : (
                <>
                    {ACHIEVEMENT_CATEGORIES.map((category) => {
                        const list = LIST.filter((a) => a.category === category.key && visible(a)).sort(bySort);
                        if (!list.length) return null;
                        return (
                            <section key={category.key}>
                                <h3 className={css.section_title}>{category.label}</h3>
                                <div className={css.cards}>{list.map((a) => renderCard(a))}</div>
                            </section>
                        );
                    })}
                    {special && SECRET_ACHIEVEMENTS.filter(visible).length ? (
                        <section>
                            <h3 className={css.section_title}>{secretFound(progress) ? "Secrets" : "???"}</h3>
                            <div className={`${css.cards} ${css.cards_full}`}>{SECRET_ACHIEVEMENTS.filter(visible).map((a) => renderCard(a))}</div>
                        </section>
                    ) : null}
                </>
            )}
        </div>
    );
}

function ShowmanTab({ progress }) {
    return (
        <div>
            <h3 className={css.section_title}>Showman</h3>
            <ShowmanSection progress={progress} />
        </div>
    );
}

export function ProgressScreen({ tab, onTab }) {
    const { progress, ui } = useProgress();
    const { smoothScroll } = useSpecialModeSettings();
    const { wrapperRef, contentRef, lenisRef } = useScreenLenis(smoothScroll);
    useCoveredPageRest(wrapperRef, useIsPresent(), true, true);
    const game = useActiveGame();
    const special = game === "special";
    const unseen = unseenAchievementIds(progress, game).length;
    const unseenTasks = unseenTaskIds(progress, game).length;
    const pointsReady = special ? hasSkillToBuy(progress) : hasGSkillToBuy(progress);
    const showmanReady = hasShowmanToBuy(progress);
    const worn = wornOf(progress);

    useEffect(() => {
        lenisRef.current?.scrollTo(0, { immediate: true });
        lenisRef.current?.resize();
    }, [tab, lenisRef]);

    return (
        <motion.div ref={wrapperRef} className={`${css.screen} ${backdropClassOf(worn.backdrop)}`} data-festive-clear="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <SceneDecor category="backdrop" kind={worn.backdrop} fixed />
            <FestiveShelf />
            <div ref={contentRef} className={css.screen_inner}>
                <div className={css.screen_sticky}>
                <div className={`${css.screen_sticky_nav} ${tabsClassOf(worn.tabs)}`} data-no-fit="">
                <span className={`${page.second_header} ${css.screen_sticky_nav_bg}`} aria-hidden="true" />
                <QualifierGroupNav
                    value={tab}
                    onChange={onTab}
                    groups={["level", "showman", "achievements", "tasks", "stats"]}
                    anchorId="progress-tabs"
                    labelOf={(key) => {
                        if (key === "level")
                            return (
                                <span className={css.tab_label} title={pointsReady ? "Skill points to spend" : undefined}>
                                    Level
                                    {pointsReady ? <span className={css.tab_points} aria-hidden="true" /> : null}
                                </span>
                            );
                        if (key === "stats") return "Stats";
                        if (key === "showman")
                            return (
                                <span className={css.tab_label} title={showmanReady ? "Showman points to spend" : undefined}>
                                    Showman
                                    {showmanReady ? <span className={css.tab_points} aria-hidden="true" /> : null}
                                </span>
                            );
                        const count = key === "tasks" ? unseenTasks : unseen;
                        return (
                            <span className={css.tab_label}>
                                {key === "tasks" ? "Tasks" : "Achievements"}
                                {count ? <span className={`${css.tab_new} ${badgeClassOf(worn.badge)}`}>{count > 99 ? "99+" : count}</span> : null}
                            </span>
                        );
                    }}
                />
                </div>
                {tab === "level" ? (
                    <div className={css.screen_sticky_slot}>
                        <span className={`${page.second_header} ${css.screen_sticky_bg}`} aria-hidden="true" />
                        <div className={css.screen_sticky_head}>
                            <LevelHead progress={progress} displayXp={ui.displayXp} game={game} />
                        </div>
                    </div>
                ) : null}
                </div>
                {tab === "level" ? (
                    <LevelTab progress={progress} game={game} />
                ) : tab === "showman" ? (
                    <ShowmanTab key="showman" progress={progress} />
                ) : tab === "tasks" ? (
                    <TasksTab key={`tasks-${game}`} progress={progress} rootRef={wrapperRef} game={game} />
                ) : tab === "stats" ? (
                    special ? <StatsTab key="stats" progress={progress} /> : <GamblingStatsTab key="gstats" progress={progress} />
                ) : (
                    <AchievementsTab key={`achievements-${game}`} progress={progress} rootRef={wrapperRef} game={game} />
                )}
            </div>
        </motion.div>
    );
}
