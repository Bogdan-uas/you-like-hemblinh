import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CountUp from "react-countup";
import { FaCheck, FaHeart, FaShieldHalved, FaStar } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";
import s from "./PickemSummary.module.css";
import { useProgress } from "../progress/progressStore.js";
import { useWorn } from "../progress/cosmeticLooks.js";
import { WinConfetti } from "../progress/WinConfetti.jsx";
import { NeededPerkTag } from "../progress/HudPerks.jsx";
import { BONUS_OPTIONS, isSixSevenPoints, SIX_SEVEN_POINTS } from "../progress/progressConfig.js";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { SixSevenDigits, SixSevenStamp } from "../components/SixSeven.jsx";
import { PickemAchievedCounter } from "../components/PickemAchievedCounter.jsx";

const BONUS_ORDER = [...BONUS_OPTIONS.map((option) => option.type), "hotHand"];
const BONUS_LABELS = { ...Object.fromEntries(BONUS_OPTIONS.map((option) => [option.type, option.label])), hotHand: "Hot hand" };

const tidyLabel = (label) => {
    const text = String(label ?? "").replace(/^(the |matches (in|from) (the )?)/i, "");
    return text.charAt(0).toUpperCase() + text.slice(1);
};

const toneOf = ({ value, total, single }) => {
    if (single) return "single";
    if (total > 0 && value === total) return "perfect";
    if (total >= 4 ? value <= Math.floor(total / 4) : value === 0) return "awful";
    return null;
};

const SIX_STEPS = [1150, 2350, 3250];

const rise = (seen, visible, delay = 0) => ({
    initial: seen ? false : { opacity: 0, y: 14 },
    animate: { opacity: visible ? 1 : 0, y: visible ? 0 : 14 },
    transition: { duration: 0.6, ease: "easeOut", delay },
});

export function PickemSummary({ pickem, phase, actions }) {
    const {
        finalPickemPoints,
        guessedCounts,
        pickemSummarySeen,
        showPickemLine2,
        showPickemAchieved,
        pickemCountSettled,
        showPickemResult,
        showPickemButtons,
        pickemSentenceStep,
        buildPickemSummaryItems,
        neededPickemPoints,
        isPickemWin,
        setPickemCountSettled,
    } = pickem;
    const { activePhase, isCstPhase, isEclPhase, isGccPhase, isSkylinesPhase, isPgxEventPhase, exhibitionHasNext = null } = phase;
    const { handlePemProceedToNextEvent, handleBackToHome, handleBackToSpecialStart, handleBackToGambling, setShowPickemSummary, setShowWinnersScreen } = actions;
    const { progress } = useProgress();
    const cut = progress.lastSummary?.perks?.neededCut ?? null;
    const neededCut = cut && cut.after === neededPickemPoints && cut.before > cut.after ? cut : null;

    const items = buildPickemSummaryItems();
    const guessedTotal = items.reduce((sum, item) => sum + item.value, 0);

    const base = finalPickemPoints ?? 0;
    const sixSeven = isSixSevenPoints(base);
    const final = sixSeven ? base + SIX_SEVEN_POINTS : base;
    const [sixStep, setSixStep] = useState(0);
    const [sixStarted, setSixStarted] = useState(false);
    const correctPoints = guessedCounts?.correct ?? 0;
    const perks = guessedCounts?.perks ?? {};
    const bonusPoints = perks.bonus ?? 0;
    const insurancePoints = perks.insurance ?? 0;
    const allInWon = perks.allInWon ?? 0;
    const allInLost = perks.allInLost ?? 0;
    const ledger = [
        { key: "correct", value: Math.max(0, correctPoints - bonusPoints - allInWon), text: "correct picks" },
        { key: "sets", value: Math.max(0, base - correctPoints - insurancePoints - allInLost), text: "won sets in lost picks" },
        { key: "sixSeven", value: sixSeven ? SIX_SEVEN_POINTS : 0, text: "six seven", bonus: true },
        { key: "insurance", value: insurancePoints, text: "Pick'em Insurance", bonus: true },
        { key: "bonus", value: bonusPoints, text: "bonus skills", bonus: true },
        { key: "allIn", value: allInWon + allInLost, text: "All-in", bonus: true },
    ].filter((entry) => entry.key === "correct" || entry.value !== 0);
    const perkChips = [
        neededCut ? { key: "needed", icon: FaStar, label: neededCut.min == null ? `${neededCut.pct}% fewer needed` : "Trimmed Target", value: `${neededCut.before} → ${neededCut.after}` } : null,
        ...BONUS_ORDER.filter((type) => perks.bonusByType?.[type] > 0).map((type) => ({ key: type, icon: FaStar, label: BONUS_LABELS[type] ?? type, value: `+${perks.bonusByType[type]}` })),
        perks.insuranceReturned ? { key: "returned", icon: FaShieldHalved, label: "Insurance returned", value: `×${perks.insuranceReturned}` } : null,
        perks.shields ? { key: "shields", icon: FaHeart, label: "Streak Shield", value: `×${perks.shields}` } : null,
    ].filter(Boolean);

    const seen = pickemSummarySeen;
    const showNeeded = seen || showPickemLine2;
    const showAchieved = seen || showPickemAchieved;
    const settled = seen || pickemCountSettled;
    const showResult = seen || showPickemResult;
    const showButtons = seen || showPickemButtons;
    const { confetti } = useWorn();
    const [party, setParty] = useState(false);
    if (settled && !seen && isPickemWin && confetti && !party) setParty(true);
    const sixLanded = sixSeven && (seen || sixStep >= 3);

    useEffect(() => {
        if (!sixStarted) return undefined;
        const timers = SIX_STEPS.map((ms, i) => setTimeout(() => {
            setSixStep(i + 2);
            if (i === SIX_STEPS.length - 1) setPickemCountSettled(true);
        }, ms));
        setSixStep(1);
        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sixStarted]);

    const scaleMax = Math.max(neededPickemPoints, final, 1);
    const fillRef = useRef(null);
    const setFill = (value, animate) => {
        const el = fillRef.current;
        if (!el) return;
        el.style.transition = animate ? "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), background-color 600ms ease" : "background-color 600ms ease";
        el.style.transform = `translateX(${(Math.max(0, Math.min(1, value / scaleMax)) - 1) * 100}%)`;
    };

    useLayoutEffect(() => {
        if (settled) setFill(final, !seen);
        else if (!showAchieved) setFill(0, false);
    });
    const margin = final - neededPickemPoints;

    return (
        <div className={css.page_wrapper}>
            {party ? createPortal(<WinConfetti kind={confetti} />, document.body) : null}
            <div className={css.game_container}>
                <div className={s.summary}>
                    <motion.header className={s.head} {...rise(seen, seen || pickemSentenceStep > 0)}>
                        <span className={s.kicker}>Pick&apos;em summary</span>
                        <h2 className={s.title}>
                            YOU guessed <b>{guessedTotal}</b> {guessedTotal === 1 ? "match" : "matches"}
                        </h2>
                    </motion.header>

                    <div className={`${s.rounds} ${items.length > 8 ? s.rounds_compact : ""}`}>
                        {items.map((item, idx) => {
                            const visible = seen || pickemSentenceStep > idx;
                            const tone = toneOf(item);
                            const ratio = item.total > 0 ? Math.min(1, item.value / item.total) : 0;
                            return (
                                <motion.div key={item.key} className={`${s.card} ${tone ? s[tone] : ""}`} {...rise(seen, visible)}>
                                    <span className={s.card_label}>{tidyLabel(item.label)}</span>
                                    {item.single ? (
                                        <span className={s.card_single}>
                                            <FaCheck aria-hidden="true" />
                                            Guessed
                                        </span>
                                    ) : (
                                        <span className={s.card_value}>
                                            {item.value}
                                            <span className={s.card_total}>/{item.total}</span>
                                        </span>
                                    )}
                                    <span className={s.track}>
                                        <span className={s.fill} style={{ transform: `translateX(${((visible ? ratio : 0) - 1) * 100}%)` }} />
                                    </span>
                                </motion.div>
                            );
                        })}
                    </div>

                    <motion.div className={s.ledger} {...rise(seen, settled)}>
                        <div className={s.ledger_row}>
                            {ledger.map((entry) => (
                                <span key={entry.key} className={`${s.ledger_item} ${entry.bonus ? s.ledger_bonus : ""}`}>
                                    <b>{entry.value < 0 ? "−" : "+"}{Math.abs(entry.value)}</b> {entry.text}
                                </span>
                            ))}
                        </div>
                        {perkChips.length ? (
                            <div className={s.perk_chips}>
                                {perkChips.map((chip) => (
                                    <span key={chip.key} className={s.perk_chip}>
                                        <chip.icon aria-hidden="true" />
                                        {chip.label} <b>{chip.value}</b>
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </motion.div>

                    <motion.div className={s.score} {...rise(seen, showNeeded)}>
                        <div className={s.score_row}>
                            <div className={s.score_side}>
                                <span className={s.score_label}>Needed Pick&apos;em points</span>
                                <span className={css.points}>
                                    {showNeeded && !seen
                                        ? <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                                        : neededPickemPoints}
                                    <NeededPerkTag value={neededPickemPoints} cut={neededCut} />
                                </span>
                            </div>
                            <span className={s.score_vs}>vs</span>
                            <div className={s.score_side}>
                                <motion.span
                                    initial={false}
                                    animate={{ opacity: showAchieved ? 1 : 0 }}
                                    transition={{ duration: 0.8 }}
                                    className={s.score_label}
                                >
                                    Achieved Pick&apos;em points
                                </motion.span>
                                <PickemAchievedCounter
                                    run={showAchieved}
                                    instant={seen}
                                    finalPoints={base}
                                    neededPoints={neededPickemPoints}
                                    extra={sixSeven ? SIX_SEVEN_POINTS : 0}
                                    extraRun={sixStep >= 2}
                                    onSettled={() => (sixSeven && !seen ? setSixStarted(true) : setPickemCountSettled(true))}
                                    onProgress={(value) => setFill(value, false)}
                                    className={css.points}
                                    style={{
                                        fontWeight: 700,
                                        backgroundColor: settled ? (isPickemWin ? "#2e7d32" : "red") : undefined,
                                        color: settled ? "#fff" : undefined,
                                        transition: "background-color 0.6s ease, color 0.6s ease",
                                    }}
                                >
                                    <AnimatePresence>
                                        {sixStep >= 1 && sixStep < 3 && !seen ? (
                                            <motion.span
                                                key="plus"
                                                className={s.six_plus}
                                                initial={{ opacity: 0, x: -12, scale: 0.6 }}
                                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: 0.45 }}
                                            >
                                                +67
                                            </motion.span>
                                        ) : null}
                                    </AnimatePresence>
                                    {sixLanded ? (
                                        <motion.span
                                            className={s.six_stamp}
                                            initial={seen ? false : { opacity: 0, scale: 2.4 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.32, ease: [0.5, 0, 0.75, 0] }}
                                        >
                                            <SixSevenStamp />
                                        </motion.span>
                                    ) : null}
                                </PickemAchievedCounter>
                            </div>
                        </div>
                        <div className={`${s.meter} ${settled ? (isPickemWin ? s.meter_won : s.meter_lost) : ""}`}>
                            <span className={s.meter_clip}>
                                <span ref={fillRef} className={s.meter_fill} />
                            </span>
                            <span className={s.meter_mark} style={{ left: `${(neededPickemPoints / scaleMax) * 100}%` }} title={`Needed: ${neededPickemPoints}`} />
                        </div>
                        <motion.span className={s.meter_note} initial={false} animate={{ opacity: settled ? 1 : 0 }} transition={{ duration: 0.6 }}>
                            {margin > 0 ? (
                                <><b>+{margin}</b> over the needed points</>
                            ) : margin === 0 ? (
                                <>Exactly the needed points</>
                            ) : (
                                <><b>{-margin}</b> {margin === -1 ? "point" : "points"} short of the needed ones</>
                            )}
                        </motion.span>
                    </motion.div>

                    {sixSeven && !seen
                        ? createPortal(
                              <AnimatePresence>
                                  {sixStep >= 1 && sixStep < 3 ? (
                                      <motion.span
                                          key="six-stage"
                                          className={s.six_stage}
                                          initial={{ opacity: 0, scale: 0.5 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          exit={{ opacity: 0, scale: 0.8 }}
                                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                                          aria-hidden="true"
                                      >
                                          <SixSevenDigits bob className={s.six_digits} />
                                      </motion.span>
                                  ) : null}
                              </AnimatePresence>,
                              document.body
                          )
                        : null}

                    <motion.div className={s.result} initial={false} animate={{ opacity: showResult ? 1 : 0 }} transition={{ duration: 0.8 }}>
                        <h1
                            className={css.game_title}
                            style={{
                                color: isPickemWin ? "#00ff7f" : "#ff4c4c",
                                textShadow: isPickemWin ? "0 0 5px rgba(0,255,127,0.8)" : "0 0 5px rgba(255,76,76,0.8)",
                                fontSize: "52px",
                            }}
                        >
                            {isPickemWin ? "You Won! 🎉" : "You Lost! 😢"}
                        </h1>
                    </motion.div>

                    <motion.div
                        className={s.buttons}
                        initial={false}
                        animate={{ opacity: showButtons ? 1 : 0 }}
                        transition={{ duration: 0.8 }}
                        aria-hidden={!showButtons}
                        style={{ pointerEvents: showButtons ? "auto" : "none" }}
                    >
                        <button className={`${css.gamble_button} ${css.back_button}`} onClick={() => {
                            setShowPickemSummary(false);
                            setShowWinnersScreen(false);
                        }}>
                            To the bracket
                        </button>
                        {(exhibitionHasNext ?? (activePhase === "qualifier" || isCstPhase || isEclPhase || isGccPhase || isSkylinesPhase || isPgxEventPhase)) ? (
                            <button className={css.gamble_button} onClick={handlePemProceedToNextEvent} data-proceed-button>
                                Proceed
                            </button>
                        ) : (
                            <>
                                <button className={css.gamble_button} onClick={handleBackToSpecialStart}>
                                    Back to the start of Special Mode
                                </button>
                                <button className={css.gamble_button} onClick={handleBackToGambling}>
                                    To Gambling Page
                                </button>
                                <button className={css.gamble_button} onClick={handleBackToHome}>
                                    To Home Page
                                </button>
                            </>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
