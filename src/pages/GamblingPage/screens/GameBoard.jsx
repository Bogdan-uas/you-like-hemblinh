import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import { AnimatePresence } from "framer-motion";
import { FaClover, FaSackDollar, FaSkull, FaSkullCrossbones, FaTrophy } from "react-icons/fa6";
import { KitBar, TwistOffer } from "../components/RunKit.jsx";
import { RefundKit } from "../components/RefundKit.jsx";
import { SeriesDock, SeriesLive, SeriesResult } from "../components/SeriesHud.jsx";
import { GamblingTwistTag } from "../../../festive/GamblingTwistTag.jsx";
import css from "../GamblingPage.module.css";
import ui from "../GamblingUi.module.css";
import PointsGraph from "../components/PointsGraph.jsx";
import { JackpotFx } from "../components/JackpotFx.jsx";
import { DIFFICULTIES, difficultyName } from "../logic/config.js";
import { GAMBLING_BRANCHES, gSkillById } from "../../SpecialModePage/progress/gamblingTree.js";
import { shortKeyCode, useSpecialModeSettings } from "../../SpecialModePage/logic/settings.js";
import {
    dailyLabel,
    bestOfLabel,
    fmt,
    fmtShort,
    fmtX,
    goalRatio,
    lookStyle,
    multTone,
    sizeOf,
    streakCapText,
    titleClassOf,
} from "../logic/look.js";

const RunBar = ({ g }) => {
    const { difficulty, seriesMode, totalBets, hitRate, isButtonLocked, setShowHallOfFame, dailyKey, betLimit, betsUsed } = g;
    const extended = seriesMode === "extended";
    return (
        <div className={ui.run_bar}>
            <div className={ui.run_bar_side}>
                <span className={ui.mode_pill} data-mode={dailyKey ? "daily" : extended ? "extended" : "standard"}>
                    {dailyKey ? `Daily · ${dailyLabel(dailyKey)}` : extended ? `Extended · ${bestOfLabel(difficulty)}` : "Standard"}
                </span>
                <h2 className={`${ui.run_title} ${titleClassOf(difficulty, css)}`} data-long={difficulty.length > 10 || undefined}>
                    {difficultyName(difficulty)} Mode
                </h2>
            </div>
            <div className={`${ui.run_bar_side} ${ui.run_bar_right}`}>
                <span className={ui.run_chip} data-chip="bets" data-low={betLimit && betLimit - betsUsed <= 10 ? "" : undefined}>
                    <small>Bets</small>
                    {betLimit ? (
                        <span className={ui.run_chip_value} style={{ minWidth: `${String(betLimit).length * 2 + 1}ch` }}>
                            {betsUsed}
                            <i>/{betLimit}</i>
                        </span>
                    ) : (
                        fmt(totalBets)
                    )}
                </span>
                <span className={ui.run_chip}>
                    <small>Hit rate</small>
                    {hitRate}%
                </span>
                <span className={ui.run_chip}>
                    <small>Streak cap</small>
                    {streakCapText(difficulty)}
                </span>
                <button
                    type="button"
                    className={ui.hall_button}
                    onClick={() => setShowHallOfFame(true)}
                    disabled={isButtonLocked}
                >
                    Hall of Fame
                </button>
            </div>
        </div>
    );
};

const StreakBadge = ({ kind, value }) => {
    const [shown, setShown] = useState(Math.max(value, 2));
    if (value >= 2 && value !== shown) setShown(value);
    return (
        <span className={ui.streak_badge} data-on={value >= 2 || undefined} data-kind={kind}>
            {kind === "win" ? "🔥" : "💀"} <b>{shown}</b>
        </span>
    );
};

const PointsCard = ({ g }) => {
    const { currentPoints, pointsChange, pointsHistory, consecutiveWins, consecutiveLosses, prevPointsRef } = g;
    return (
        <div className={ui.score_card} data-kind="points">
            <span className={ui.score_label}>Your points</span>
            <span className={ui.score_value} data-size={sizeOf(currentPoints)} style={{ "--chars": fmt(currentPoints).length }}>
                <CountUp
                    start={prevPointsRef.current}
                    end={currentPoints}
                    duration={1.2}
                    onEnd={() => (prevPointsRef.current = currentPoints)}
                    key={currentPoints}
                />
            </span>
            <span className={ui.change_slot}>
                {pointsChange !== null ? (
                    <span key={pointsHistory.length} className={ui.change_chip} data-tone={pointsChange >= 0 ? "good" : "bad"}>
                        {pointsChange >= 0 ? `+${fmt(pointsChange)}` : fmt(pointsChange)}
                    </span>
                ) : null}
            </span>
            <StreakBadge kind="win" value={consecutiveWins} />
            <StreakBadge kind="loss" value={consecutiveLosses} />
        </div>
    );
};

const goalPercentText = (points, goal) => {
    const pct = goal > 0 ? Math.max(0, (points / goal) * 100) : 0;
    return `${pct >= 1000 ? Math.round(pct).toLocaleString("en-US") : pct.toFixed(1)}%`;
};

const GoalCard = ({ g }) => {
    const { currentPoints, goalPoints, maxPointsReached, prevGoalRef, firstGambleRef } = g;
    const ratio = goalRatio(currentPoints, goalPoints);
    const bestRatio = goalRatio(maxPointsReached, goalPoints);
    return (
        <div className={ui.goal_card}>
            <div className={ui.goal_card_head}>
                <span className={ui.score_label}>Goal</span>
                <span className={ui.goal_percent}>{firstGambleRef.current ? goalPercentText(currentPoints, goalPoints) : "0.0%"}</span>
            </div>
            <span className={ui.score_value} data-size={sizeOf(goalPoints)} style={{ "--chars": fmt(goalPoints).length }}>
                <CountUp
                    start={prevGoalRef.current}
                    end={goalPoints}
                    duration={1.2}
                    onEnd={() => (prevGoalRef.current = goalPoints)}
                    key={goalPoints}
                />
            </span>
            <div className={ui.goal_track}>
                <span className={ui.goal_fill} style={{ transform: `scaleX(${ratio})` }} />
                <span className={ui.goal_best} style={{ transform: `translateX(${(bestRatio - 1) * 100}%)` }}>
                    <i />
                </span>
            </div>
            <div className={ui.goal_track_foot}>
                <span>{fmt(Math.max(goalPoints - currentPoints, 0))} to go</span>
                <span>Best {fmtShort(maxPointsReached)}</span>
            </div>
        </div>
    );
};

const GraphCard = ({ g }) => {
    const { pointsHistory, goalPoints, startPoints, maxPointsReached, totalJackpots, totalSuperJackpots, difficulty } = g;
    const jackpots = DIFFICULTIES[difficulty].jackpot || DIFFICULTIES[difficulty].superjackpot;
    return (
        <div className={ui.graph_card}>
            <div className={ui.graph_head}>
                <span className={ui.section_label}>Points this run</span>
                <span className={ui.graph_chips}>
                    <span>
                        Start <b>{fmtShort(startPoints ?? pointsHistory[0])}</b>
                    </span>
                    <span>
                        Best <b>{fmtShort(maxPointsReached)}</b>
                    </span>
                    {jackpots ? (
                        <span>
                            Jackpots <b>{totalJackpots + totalSuperJackpots}</b>
                        </span>
                    ) : null}
                </span>
            </div>
            <PointsGraph history={pointsHistory} goal={goalPoints} />
        </div>
    );
};

const Bank = ({ g }) => (
    <div className={ui.bank} data-dim={g.inSeries || undefined}>
        <PointsCard g={g} />
        <GoalCard g={g} />
        <GraphCard g={g} />
    </div>
);

const SAVE_ICONS = { bankroll: FaSackDollar, fortune: FaClover, daredevil: FaSkullCrossbones };

const SkillSaves = ({ saves, id }) => {
    const branch = GAMBLING_BRANCHES.find((entry) => entry.key === gSkillById[saves[0].ids[0]]?.branch) ?? GAMBLING_BRANCHES[0];
    const Icon = SAVE_ICONS[branch.key] ?? FaClover;
    return (
        <div className={ui.save_stack} key={id}>
            <div className={ui.save_card} style={{ "--branch": branch.color, "--glow": branch.glow }}>
                <span className={ui.save_icon}>
                    <Icon aria-hidden="true" />
                </span>
                <span className={ui.save_text}>
                    <span className={ui.kicker}>{saves.length > 1 ? `Skill save ×${saves.length}` : "Skill save"}</span>
                    <b>{saves.map((save) => save.ids.map((skillId) => gSkillById[skillId]?.name ?? skillId).join(" + ")).join(" & ")}</b>
                    <small>{saves.map((save) => save.text).join(" · ")}</small>
                </span>
            </div>
        </div>
    );
};

const ResultPanel = ({ g }) => {
    const { difficulty, isCalculating, inSeries, gambledAmount, resultMessage, multiplier, winStreakBonus, jackpotType, totalBets, lastEffects, rawRoll, lastSaves, runId, consecutiveWins } =
        g;
    const panelRef = useRef(null);
    const rolling = isCalculating && !inSeries;
    const shown =
        !rolling && !inSeries && multiplier !== null
            ? {
                  key: totalBets,
                  bet: gambledAmount,
                  base: rawRoll ?? Math.round((multiplier - winStreakBonus) * 100) / 100,
                  final: multiplier,
                  bonus: winStreakBonus > 0 ? winStreakBonus : 0,
                  lastBonus: consecutiveWins === 0,
                  message: resultMessage,
                  jackpot: jackpotType,
                  effects: lastEffects,
                  saves: lastSaves ?? [],
              }
            : null;
    const state = rolling ? "rolling" : shown ? "result" : "idle";
    const fxId = shown?.jackpot ? `${runId}-${shown.key}` : null;
    const [mountFxId] = useState(fxId);
    const fresh = fxId && fxId !== mountFxId ? fxId : null;
    const fxKind = fresh ? shown.jackpot : undefined;
    const [min, max] = DIFFICULTIES[difficulty].multiplier;
    return (
        <div ref={panelRef} className={ui.result_panel} data-state={state} data-jackpot={shown?.jackpot || undefined}>
            <span className={ui.result_glow} />
            {fresh ? <JackpotFx key={`back-${fresh}`} kind={fxKind} id={fresh} /> : null}
            <div className={ui.result_layer} data-on={state === "idle" || undefined}>
                <span className={ui.result_idle}>
                    {resultMessage && multiplier === null && !inSeries ? resultMessage : "Place a bet to roll your multiplier."}
                </span>
                <span className={ui.result_range}>
                    Multiplier from <b data-tone={multTone(min)}>{fmtX(min)}</b> to <b data-tone="win">{fmtX(max)}</b>
                </span>
            </div>
            <div className={ui.result_layer} data-on={state === "rolling" || undefined}>
                <span className={ui.roll_spinner} />
                <span className={ui.result_message}>{rolling ? resultMessage : " "}</span>
                <span className={ui.result_range}>
                    Gambling <b>{fmt(gambledAmount)}</b> points
                </span>
            </div>
            <div className={ui.result_layer} data-on={state === "result" || undefined}>
                {shown?.saves.length ? <SkillSaves saves={shown.saves} id={shown.key} /> : null}
                {shown ? (
                    <div className={ui.result_show} key={shown.key}>
                        <span className={ui.score_label}>Multiplier</span>
                        <div className={ui.result_values} data-fx={fxKind}>
                            <span className={ui.result_side}>
                                <small>Bet</small>
                                <b>{fmtShort(shown.bet)}</b>
                            </span>
                            <b className={ui.result_big} data-tone={multTone(shown.final)} data-jackpot={shown.jackpot || undefined} data-fx={fxKind}>
                                {fmtX(shown.final)}
                            </b>
                            <span className={ui.result_side} data-final="" data-on={shown.final !== shown.base || undefined}>
                                <small>Raw</small>
                                <b data-tone={multTone(shown.base)}>{fmtX(shown.base)}</b>
                            </span>
                        </div>
                        <span className={ui.result_message} data-jackpot={shown.jackpot || undefined} data-fx={fxKind}>
                            {shown.jackpot === "superjackpot" ? "🌈💥 SUPER JACKPOT!!! 🚀" : shown.message}
                        </span>
                        <span className={ui.result_bonus} data-on={shown.bonus > 0 || shown.effects.length > 0 || undefined}>
                            {[shown.bonus > 0 ? `+${shown.bonus.toFixed(2)}x ${shown.lastBonus ? "last " : ""}streak bonus!` : null, ...shown.effects].filter(Boolean).join(" · ") || " "}
                        </span>
                    </div>
                ) : null}
            </div>
            {shown && g.betTwist ? <GamblingTwistTag twist={g.betTwist} /> : null}
            <RefundKit g={g} />
            {fresh ? <JackpotFx key={`front-${fresh}`} kind={fxKind} id={fresh} panelRef={panelRef} front /> : null}
        </div>
    );
};

const Stage = ({ g, extended }) => {
    const { isSeriesActive, seriesResult } = g;
    const view = extended && isSeriesActive ? "live" : extended && seriesResult ? "result" : "bet";
    return (
        <div className={ui.stage} data-view={view}>
            <div className={ui.stage_layer} data-on={view === "bet" || undefined}>
                <ResultPanel g={g} />
            </div>
            {extended ? (
                <>
                    <div className={ui.stage_layer} data-on={view === "live" || undefined}>
                        <SeriesLive g={g} />
                    </div>
                    <div className={ui.stage_layer} data-on={view === "result" || undefined}>
                        <SeriesResult g={g} />
                    </div>
                </>
            ) : null}
        </div>
    );
};

const BetBar = ({ g }) => {
    const {
        bet,
        setBet,
        handleBetChange,
        handleKeyDown,
        betInputRef,
        handleGamble,
        isButtonLocked,
        isGambleButtonLocked,
        isGameWon,
        isSeriesActive,
        seriesResult,
        currentPoints,
        showGameOverScreen,
        showHallOfFame,
        outOfBets,
    } = g;
    const { gpGambleKey, gpShowGambleKey } = useSpecialModeSettings();
    const keyReady = !seriesResult && !isGameWon && !outOfBets && !showGameOverScreen && !showHallOfFame;
    const hide = isSeriesActive;
    const chipLocked = isGameWon || outOfBets || isButtonLocked || isSeriesActive;
    return (
        <div className={ui.bet_bar}>
            <div className={ui.bet_inputs} data-hidden={hide || undefined}>
                <input
                    type="number"
                    value={bet}
                    onChange={handleBetChange}
                    onKeyDown={handleKeyDown}
                    className={`${css.input} ${ui.bet_input}`}
                    placeholder="Gamble?"
                    ref={betInputRef}
                    data-gamble-key-pass=""
                    disabled={isGameWon || outOfBets || isSeriesActive}
                />
                <button type="button" className={`${css.clear_button} ${isButtonLocked ? css.locked : ""}`} onClick={() => setBet("")} disabled={chipLocked}>
                    Clear
                </button>
                <button
                    type="button"
                    className={`${css.max_button} ${isButtonLocked ? css.locked : ""}`}
                    onClick={() => setBet(String(Math.max(Math.floor(currentPoints / 2), 1)))}
                    disabled={chipLocked}
                >
                    Half
                </button>
                <button
                    type="button"
                    className={`${css.max_button} ${isButtonLocked ? css.locked : ""}`}
                    onClick={() => setBet(currentPoints.toString())}
                    disabled={chipLocked}
                >
                    Max
                </button>
            </div>
            <button
                name="gamble"
                onClick={handleGamble}
                className={`${css.gamble_button} ${ui.gamble_main} ${isGambleButtonLocked ? css.locked : ""}`}
                disabled={isGambleButtonLocked || !!seriesResult}
                style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                data-gamble-button={keyReady ? "" : undefined}
                data-gamble-once={keyReady && !isSeriesActive ? "" : undefined}
            >
                Gamble
                {gpGambleKey && gpShowGambleKey ? <kbd className={css.gamble_key_hint}>{shortKeyCode(gpGambleKey)}</kbd> : null}
            </button>
        </div>
    );
};

const TWIST_OFFER_DELAY = 1500;
const END_SPARKS = 14;

const MORPH_MS = 780;
const MORPH_GROW = 0.76;
const MORPH_EASE = "cubic-bezier(0.65, 0, 0.25, 1)";

const RunEnd = ({ g }) => {
    const { difficulty, currentPoints, goalPoints, isSeriesActive, showGameOverScreen, betsUsed, outOfBets } = g;
    const [ready, setReady] = useState(false);
    const [done, setDone] = useState(false);
    const veilRef = useRef(null);
    const cardRef = useRef(null);
    const plateRef = useRef(null);
    const bodyRef = useRef(null);
    const won = goalPoints > 0 && currentPoints >= goalPoints;
    const lost = goalPoints > 0 && (currentPoints <= 0 || outOfBets);
    const busted = currentPoints <= 0;
    const morphing = showGameOverScreen && ready && !done;
    useLayoutEffect(() => {
        if (!morphing) return undefined;
        const target = document.querySelector("[data-over-card]");
        const card = cardRef.current;
        if (!target || !card) {
            setDone(true);
            return undefined;
        }
        const from = card.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        const toW = target.offsetWidth;
        const toH = target.offsetHeight;
        const dx = box.left + box.width / 2 - (from.left + from.width / 2);
        const dy = box.top + box.height / 2 - (from.top + from.height / 2);
        const sx = toW / from.width;
        const sy = toH / from.height;
        const timing = { duration: MORPH_MS, easing: MORPH_EASE, fill: "forwards" };
        const runs = [
            plateRef.current.animate(
                [
                    { transform: "none", opacity: 1, easing: MORPH_EASE },
                    { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 1, offset: MORPH_GROW, easing: "ease-out" },
                    { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0 },
                ],
                { duration: MORPH_MS, fill: "forwards" }
            ),
            bodyRef.current.animate(
                [
                    { transform: "none", opacity: 1 },
                    { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(0.9)`, opacity: 0 },
                ],
                { ...timing, duration: MORPH_MS * 0.45 }
            ),
            veilRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, duration: MORPH_MS * 0.6 }),
        ];
        const finish = setTimeout(() => setDone(true), MORPH_MS + 60);
        return () => {
            clearTimeout(finish);
            runs.forEach((a) => a.cancel());
        };
    }, [morphing]);
    if ((!won && !lost) || isSeriesActive || done || (showGameOverScreen && !ready)) return null;
    return (
        <div className={ui.run_end} data-result={won ? "won" : "lost"} data-morph={morphing || undefined} data-run-end-ready={ready || undefined} style={lookStyle(difficulty)}>
            <span ref={veilRef} className={ui.run_end_veil} />
            <div
                ref={cardRef}
                className={ui.run_end_card}
                onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) setReady(true);
                }}
            >
                <span ref={plateRef} className={ui.run_end_plate} />
                <div ref={bodyRef} className={ui.run_end_body}>
                {won
                    ? Array.from({ length: END_SPARKS }, (_, i) => <span key={i} className={ui.run_end_spark} style={{ "--a": `${(360 / END_SPARKS) * i}deg` }} />)
                    : null}
                <span className={ui.run_end_icon}>{won ? <FaTrophy aria-hidden="true" /> : <FaSkull aria-hidden="true" />}</span>
                <span className={ui.kicker}>{won ? `${difficultyName(difficulty)} run won` : `${difficultyName(difficulty)} run lost`}</span>
                <b className={ui.run_end_title}>{won ? "Goal reached!" : busted ? "Busted!" : "Out of bets!"}</b>
                <span className={ui.run_end_sub}>
                    {won
                        ? `${fmt(currentPoints)} points, the goal was ${fmt(goalPoints)}`
                        : busted
                          ? `Your points ran out after ${betsUsed} ${betsUsed === 1 ? "bet" : "bets"}`
                          : `All ${betsUsed} bets used, ${fmt(goalPoints - currentPoints)} points short`}
                </span>
                </div>
            </div>
        </div>
    );
};

const GameBoard = ({ g }) => {
    const {
        difficulty,
        seriesMode,
        isRestartModalOpen,
        setIsRestartModalOpen,
        confirmRestart,
        isTerminateModalOpen,
        setIsTerminateModalOpen,
        confirmTerminate,
        modifierOffer,
        inSeries,
        currentPoints,
        goalPoints,
        outOfBets,
        isSeriesActive,
    } = g;
    const extended = seriesMode === "extended";
    const endCause = goalPoints <= 0 || isSeriesActive ? null : currentPoints >= goalPoints ? "goal" : currentPoints <= 0 ? "points" : outOfBets ? "bets" : null;
    const offerKey = modifierOffer && !inSeries ? modifierOffer.join(",") : null;
    const [readyOffer, setReadyOffer] = useState(null);
    useEffect(() => {
        if (!offerKey) return undefined;
        const timer = setTimeout(() => setReadyOffer(offerKey), TWIST_OFFER_DELAY);
        return () => clearTimeout(timer);
    }, [offerKey]);
    return (
        <>
            <div className={ui.board} style={lookStyle(difficulty)} data-mode={extended ? "extended" : "standard"} data-end={endCause || undefined}>
                <RunBar g={g} />
                <div className={ui.board_grid}>
                    <Bank g={g} />
                    <div className={ui.table_col}>
                        {extended ? <SeriesDock g={g} /> : null}
                        <Stage g={g} extended={extended} />
                        <BetBar g={g} />
                        <KitBar g={g} />
                    </div>
                </div>
            </div>
            <AnimatePresence>{offerKey && readyOffer === offerKey ? <TwistOffer key="twist" g={g} /> : null}</AnimatePresence>
            <RunEnd key={g.runId} g={g} />

            {isRestartModalOpen && (
                <div className={css.restart_modal}>
                    <p className={css.restart_text}>Are you sure you want to restart the game?</p>
                    <div className={css.restart_buttons}>
                        <button className={css.cancel_button} onClick={() => setIsRestartModalOpen(false)}>
                            Cancel
                        </button>
                        <button className={css.confirm_button} onClick={confirmRestart}>
                            Restart
                        </button>
                    </div>
                </div>
            )}

            {isTerminateModalOpen && (
                <div className={css.restart_modal}>
                    <p className={css.restart_text}>Are you sure you want to terminate the game?</p>
                    <div className={css.restart_buttons}>
                        <button className={css.cancel_button} onClick={() => setIsTerminateModalOpen(false)}>
                            Cancel
                        </button>
                        <button className={css.confirm_button} onClick={confirmTerminate}>
                            Terminate
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default GameBoard;
