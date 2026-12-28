import { useEffect } from "react";
import { FaDiceFive, FaFire, FaHeart, FaShieldHalved, FaStar } from "react-icons/fa6";
import { UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import { FlameLook } from "./Cosmetics.jsx";
import css from "./Progress.module.css";
import { bonusConflictOf, bonusOptionsFor, bonusPicksFor } from "./progressConfig.js";
import { perksOf, wornOf } from "./skillTree.js";
import { comebackValueLabel } from "../logic/comebacks.js";
import { bonusMaxShares } from "./pickPerks.js";
import { HOT_HAND_MAX, HOT_HAND_STREAK, allInLeft, hotHandUsed, insuranceMinBestOf, progressBonusCap, progressSetAllInArmed, progressSetBonusArmed, progressSetInsuranceArmed, streakReadyNext, useProgress } from "./progressStore.js";

export function PickPerksStrip({ stage, bestOf = 1, knockout = false, pickChance = null }) {
    const { progress, ui } = useProgress();
    const perks = perksOf(progress);
    const bonus = progressBonusCap(progress, ui.needed);
    const left = Math.max(0, perks.insurance - (progress.event?.insuranceUsed ?? 0));
    const minBestOf = insuranceMinBestOf(perks);
    const insurable = bestOf >= minBestOf;
    const allInCount = allInLeft(progress);
    const hotLeft = perks.hotHand ? Math.max(0, HOT_HAND_MAX - hotHandUsed(progress)) : 0;
    const streak = progress.stats.streak ?? 0;
    const shieldsLeft = Math.max(0, perks.streakShield - (progress.event?.shieldsUsed ?? 0));
    const shieldText = !perks.streakShield
        ? null
        : !shieldsLeft
            ? "Streak Shield used up in this tournament"
            : streak > 0
                ? `Streak Shield ready · ${shieldsLeft} left · protects your streak of ${streak}`
                : `Streak Shield ready · ${shieldsLeft} left · it protects your next pick streak`;
    const options = bonusOptionsFor({ perks, stage, bestOf, knockout, streakReady: streakReadyNext(progress), chance: pickChance });
    const maxPicks = bonusPicksFor(perks);
    const armedList = Array.isArray(ui.bonusArmed) ? ui.bonusArmed : [];
    const sharesFor = (types) => {
        const list = options.filter((option) => types.includes(option.type));
        const amounts = bonusMaxShares(list.map((option) => ({ type: option.type, value: option.value, ready: true })), bonus.cap ? bonus.left : Infinity);
        return Object.fromEntries(list.map((option, i) => [option.type, amounts[i]]));
    };
    const chosenList = armedList
        .filter((type) => options.some((option) => option.type === type))
        .reduce((kept, type) => (maxPicks > 1 && bonusConflictOf(type, kept) ? kept : [...kept, type]), [])
        .slice(0, maxPicks);
    const chosenShares = sharesFor(chosenList);
    const armed = bonus.cap ? chosenList.filter((type) => chosenShares[type] > 0) : chosenList;
    const armedKey = armed.join(",");
    const capped = bonus.cap > 0 && bonus.left <= 0;
    const full = armed.length >= maxPicks;
    const toggle = (type) => {
        if (armed.includes(type)) progressSetBonusArmed(armed.filter((t) => t !== type));
        else if (!bonusConflictOf(type, armed)) progressSetBonusArmed(full ? [...armed.slice(0, -1), type] : [...armed, type]);
    };

    useEffect(
        () => () => {
            progressSetInsuranceArmed(false);
            progressSetAllInArmed(false);
            progressSetBonusArmed([]);
        },
        [],
    );

    useEffect(() => {
        if (!insurable && ui.insuranceArmed) progressSetInsuranceArmed(false);
    }, [insurable, ui.insuranceArmed]);

    useEffect(() => {
        if (!armedList.length) return;
        if (capped) progressSetBonusArmed([]);
        else if (armedKey !== armedList.join(",")) progressSetBonusArmed(armed);
    });

    const streakText = streak > 0
        ? `Your pick streak: ${streak} correct ${streak === 1 ? "pick" : "picks"} in a row${streakReadyNext(progress) ? ` · a correct pick makes it ${streak + 1}` : ""}`
        : "No pick streak yet · a correct pick starts one";

    return (
        <div className={css.perk_strip}>
            <span className={`${css.perk_hint} ${css.streak_line}`} title="Your correct picks in a row, over all tournaments. A wrong pick or a tie ends the streak (unless a Streak Shield saves it).">
                <FlameLook kind={wornOf(progress).flame} streak={streak}>
                    <UnbeatenStreakFire value={streak} size={20} showZero />
                </FlameLook>
                {streakText}
            </span>
            {perks.insurance ? (
                <button
                    type="button"
                    className={`${css.insurance} ${ui.insuranceArmed ? css.insurance_on : ""}`}
                    disabled={!left || !insurable}
                    onClick={() => progressSetInsuranceArmed(!ui.insuranceArmed)}
                    title={`If this pick loses, it wins back ${perks.insurePct}% of the Pick'em points it missed (rounded ${perks.safeHands ? "up" : "down"}). If that is 0, the insurance comes back to you. If this pick wins, the insurance isn't needed and is used up.`}
                >
                    <FaShieldHalved aria-hidden="true" />
                    {!left
                        ? "No Pick'em Insurance left in this tournament"
                        : !insurable
                            ? `Pick'em Insurance works from Best of ${minBestOf} · ${left} left`
                            : ui.insuranceArmed ? `Pick'em Insurance on · ${left} left` : `Pick'em Insurance off · ${left} left`}
                </button>
            ) : null}
            {perks.allIn ? (
                <button
                    type="button"
                    className={`${css.insurance} ${css.all_in} ${ui.allInArmed ? css.insurance_on : ""}`}
                    disabled={!allInCount}
                    onClick={() => progressSetAllInArmed(!ui.allInArmed)}
                    title={`All-in: if this pick wins, its Pick'em points are doubled (+${bestOf}). If it loses, it costs ${bestOf} Pick'em ${bestOf === 1 ? "point" : "points"}. Once per tournament.`}
                >
                    <FaDiceFive aria-hidden="true" />
                    {!allInCount ? "All-in already used in this tournament" : `All-in ${ui.allInArmed ? "on" : "off"} · double or lose ${bestOf}`}
                </button>
            ) : null}
            {perks.hotHand ? (
                <span className={css.perk_hint} title={`From ${HOT_HAND_STREAK} correct picks in a row on, every further correct pick gives +1 Pick'em point, ${HOT_HAND_MAX} times per tournament, within your bonus budget.`}>
                    <FaFire aria-hidden="true" style={{ marginRight: 5, verticalAlign: "-0.1em", color: streak >= HOT_HAND_STREAK && hotLeft ? "#f97316" : "#a9acba" }} />
                    {!hotLeft ? "Hot hand used up in this tournament" : streak >= HOT_HAND_STREAK ? `Hot hand ready · a correct pick gives +1 · ${hotLeft} left` : `Hot hand: ${HOT_HAND_STREAK - streak} more correct ${HOT_HAND_STREAK - streak === 1 ? "pick" : "picks"} in a row to light it`}
                </span>
            ) : null}
            {shieldText ? (
                <span
                    className={css.perk_hint}
                    title="If your pick is wrong while you have a pick streak, the Streak Shield keeps the streak alive instead of resetting it. It is only used when it saves a streak."
                >
                    <FaHeart aria-hidden="true" style={{ marginRight: 5, verticalAlign: "-0.1em", color: shieldsLeft ? "#e5484d" : "#a9acba" }} />
                    {shieldText}
                </span>
            ) : null}
            {options.length ? (
                <div className={css.bonus_picker}>
                    <span
                        className={css.perk_hint}
                        title={`Choose ${maxPicks === 1 ? "one bonus skill" : `up to ${maxPicks} bonus skills`} for this pick. A bonus, which isn't activated in this match, gives no points this time, but it isn't used up. All bonus Pick'em points of a tournament can't be more than ${bonus.pct}% of the needed ones (${bonus.cap}).`}
                    >
                        <FaStar aria-hidden="true" style={{ marginRight: 5, verticalAlign: "-0.1em", color: capped ? "#a9acba" : "#e0a800" }} />
                        {capped
                            ? `Bonus skills used up in this tournament (${bonus.cap} of ${bonus.cap} bonus points)`
                            : `${maxPicks === 1 ? "Bonus skill: choose one" : `Bonus skills: choose up to ${maxPicks} (${armed.length} chosen)`}${bonus.cap ? ` · ${bonus.left} of ${bonus.cap} bonus points left` : ""}`}
                    </span>
                    {!capped ? (
                        <span className={css.bonus_options}>
                            {options.map((option) => {
                                const on = armed.includes(option.type);
                                const conflict = !on && maxPicks > 1 ? bonusConflictOf(option.type, armed) : null;
                                const conflictLabel = conflict ? options.find((item) => item.type === conflict)?.label : null;
                                const others = on ? armed : maxPicks === 1 ? [] : full ? armed.slice(0, -1) : armed;
                                const value = sharesFor(on ? others : [...others, option.type])[option.type] ?? 0;
                                const coveredBy = !on && !conflict && bonus.cap > 0 && value <= 0
                                    ? options.filter((item) => others.includes(item.type)).map((item) => item.label)
                                    : null;
                                const blocked = !!conflict || !!coveredBy;
                                const shown = option.type === "comebackBonus" ? comebackValueLabel(value, bestOf) : `+${value}`;
                                return (
                                    <button
                                        key={option.type}
                                        type="button"
                                        aria-pressed={on}
                                        aria-disabled={blocked || undefined}
                                        className={`${css.filter} ${css.bonus_option} ${on ? css.filter_active : ""} ${blocked ? css.bonus_option_blocked : ""}`}
                                        title={coveredBy ? `The ${bonus.left} bonus Pick'em point${bonus.left === 1 ? " that is" : "s that are"} left in this tournament ${bonus.left === 1 ? "is" : "are"} already covered by your ${coveredBy.join(" and ")} bonus, so this bonus couldn't give any points` : conflict ? `Can't be combined with ${conflictLabel}: both can't happen in the same series` : `${shown} Pick'em point${value === 1 ? "" : "s"}, if ${option.when}.${option.type === "comebackBonus" && value > 1 && bestOf >= 7 ? " A big comeback gives +2" + (value > 2 && bestOf >= 7 ? ", a huge one +3." : ".") : ""} Otherwise, it gives no points this time (it isn't used up).`}
                                        onClick={() => coveredBy ? null : (maxPicks === 1 ? progressSetBonusArmed(on ? [] : [option.type]) : toggle(option.type))}
                                    >
                                        {shown} {option.label}
                                    </button>
                                );
                            })}
                        </span>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
