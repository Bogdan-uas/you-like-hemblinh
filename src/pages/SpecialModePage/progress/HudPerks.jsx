import { FaDiceFive, FaFire, FaShieldHalved, FaStar, FaXmark } from "react-icons/fa6";
import { LostStreakFire, SavedStreakFire, UnbeatenStreakFire } from "../components/StreakBadges.jsx";
import css from "./Progress.module.css";
import page from "../SpecialModePage.module.css";
import { BONUS_OPTIONS, DOMINATION_MARGIN, insurancePayout, pickedBonusesOf } from "./progressConfig.js";
import { basePickemPoints } from "./progressEngine.js";
import { bonusMaxShares, bonusPayout } from "./pickPerks.js";
import { comebackValueLabel } from "../logic/comebacks.js";
import { useProgress } from "./progressStore.js";
import { getLiveSetResult, getSetResultWinner } from "../logic/series.js";
import { FlameLook } from "./Cosmetics.jsx";
import { streakClassOf, useWorn } from "./cosmeticLooks.js";

const BONUS_LABELS = Object.fromEntries(BONUS_OPTIONS.map((option) => [option.type, option.label]));
const BONUS_WHEN = Object.fromEntries(BONUS_OPTIONS.map((option) => [option.type, option.when]));

const seriesWon = (seriesState) => !seriesState.banner.tie && (seriesState.playerWonSets ?? 0) > (seriesState.playerLostSets ?? 0);

const insuranceOutcome = (pick, seriesState) => {
    if (!seriesState?.banner) return null;
    if (seriesWon(seriesState)) return { kind: "used", label: "Insurance", value: "Not needed" };
    const base = basePickemPoints(pick.bestOf, false, seriesState.playerWonSets ?? 0);
    const payout = insurancePayout(pick.bestOf, base, pick.insurePct);
    return payout > 0 ? { kind: "paid", label: "Insured", value: `+${payout}` } : { kind: "returned", label: "Insurance", value: "Returned" };
};

const playedSets = (seriesState) =>
    [...(seriesState.finishedSets || []), getLiveSetResult(seriesState)]
        .filter(Boolean)
        .filter((set, i, list) => list.findIndex((x) => x.set === set.set) === i)
        .map((set) => ({ won: getSetResultWinner(set) === "left", left: set.leftScore ?? 0, right: set.rightScore ?? 0 }));

const bonusOutcomes = (pick, seriesState) => {
    const chosen = pickedBonusesOf(pick);
    if (!seriesState?.banner) return chosen.map(() => null);
    if (!seriesWon(seriesState)) return chosen.map(() => ({ kind: "lost", value: "No points" }));
    const sets = playedSets(seriesState);
    let left = pick.bonusLeft ?? 0;
    return chosen.map((bonus) => {
        const payout = bonusPayout(bonus.type, bonus.value, {
            bestOf: pick.bestOf,
            setsWon: sets.map((set) => set.won),
            setScores: sets.map((set) => ({ left: set.left, right: set.right })),
            ready: bonus.ready,
        });
        const amount = Math.min(payout, left);
        left -= amount;
        return amount > 0 ? { kind: "paid", value: `+${amount}` } : { kind: "lost", value: payout > 0 ? "Cap reached" : "No points", capped: payout > 0 };
    });
};

function HudChip({ variant, hud, ghost, label, value, icon, tone, title, kind = "bonus" }) {
    const toneClass = `${tone ? css[`hud_insured_${tone}`] ?? "" : ""} ${ghost ? css.hud_ghost : ""} ${variant === "pgx" ? css.hud_insured_pgx : ""}`;
    const Icon = icon;

    if (variant === "official") {
        return (
            <span className={`${css.hud_token} ${ghost ? css.hud_ghost : ""}`} data-tone={tone ?? "live"} data-kind={kind} title={ghost ? undefined : title} aria-hidden={ghost || undefined}>
                <span className={css.hud_token_disc}>
                    <Icon aria-hidden="true" />
                </span>
                <span className={css.hud_token_text}>
                    <span className={css.hud_token_label}>{label}</span>
                    <span key={value} className={css.hud_token_value}>
                        {value}
                    </span>
                </span>
            </span>
        );
    }

    if (variant === "pem" || variant === "ess") {
        const base = variant === "pem" ? `${hud.chip} ${hud.chip_bo}` : `${hud.set} ${hud.set_bo}`;
        return (
            <span data-chip={ghost ? undefined : ""} className={`${base} ${css.hud_insured} ${toneClass}`} title={ghost ? undefined : title} aria-hidden={ghost || undefined}>
                <Icon aria-hidden="true" className={css.hud_insured_icon} />
                <span key={value} className={css.hud_insured_value}>{value}</span>
            </span>
        );
    }

    const inner = (
        <>
            <span className={hud.set_label}>{label}</span>
            <span key={value} className={`${hud.set_value} ${css.hud_insured_value}`}>
                <Icon aria-hidden="true" className={css.hud_insured_icon} />
                {value}
            </span>
        </>
    );

    return (
        <span data-chip={ghost ? undefined : ""} className={`${hud.set} ${hud.set_bo} ${css.hud_insured} ${toneClass}`} data-long={String(value).length > 6 || undefined} title={ghost ? undefined : title} aria-hidden={ghost || undefined}>
            {variant === "cst" ? <span className={hud.set_inner}>{inner}</span> : inner}
        </span>
    );
}

export function HudInsurance({ variant, hud, seriesState: shownState, ghost = false }) {
    const seriesState = shownState?.engineState ?? shownState;
    const { progress } = useProgress();
    const pick = progress.activePick;
    const chosen = pickedBonusesOf(pick);
    if (!pick?.insured && !pick?.allIn && !chosen.length) return null;
    const chips = [];

    if (pick.allIn) {
        const done = !!seriesState?.banner;
        const won = done && seriesWon(seriesState);
        const swing = Math.max(1, pick.bestOf || 1);
        chips.push(
            <HudChip
                key="allIn"
                kind="insurance"
                variant={variant}
                hud={hud}
                ghost={ghost}
                label="All-in"
                value={done ? (won ? `+${swing}` : `−${swing}`) : "×2"}
                icon={FaDiceFive}
                tone={done ? (won ? "paid" : "returned") : null}
                title={done ? (won ? `All-in: your pick won, so it gives ${swing} more Pick'em points` : `All-in: your pick lost, so it costs ${swing} Pick'em points`) : `All-in: double Pick'em points if this pick wins, ${swing} points lost if it loses`}
            />,
        );
    }

    if (pick.insured) {
        const outcome = insuranceOutcome(pick, seriesState);
        const value = outcome?.value ?? `${pick.insurePct}%`;
        chips.push(
            <HudChip
                key="insurance"
                kind="insurance"
                variant={variant}
                hud={hud}
                ghost={ghost}
                label={outcome?.label ?? "Insured"}
                value={value}
                icon={FaShieldHalved}
                tone={outcome?.kind}
                title={
                    outcome?.kind === "paid"
                        ? `Your Pick'em Insurance wins back ${value.slice(1)} Pick'em point${value === "+1" ? "" : "s"}`
                        : outcome?.kind === "returned"
                            ? "Your won sets already gave all the points the insurance could give, so it comes back to you"
                            : outcome?.kind === "used"
                                ? "Your pick won, so the Pick'em Insurance wasn't needed and is used up"
                                : `Pick'em Insurance: if this pick loses, it wins back ${pick.insurePct}% of the Pick'em points it missed`
                }
            />,
        );
    }

    const outcomes = bonusOutcomes(pick, seriesState);
    const shares = bonusMaxShares(chosen, pick.bonusLeft ?? 0);
    chosen.forEach((bonus, i) => {
        const outcome = outcomes[i];
        const name = BONUS_LABELS[bonus.type] ?? "Bonus";
        const amount = shares[i];
        const capped = outcome?.capped || (!outcome && amount <= 0);
        chips.push(
            <HudChip
                key={`bonus-${bonus.type}`}
                variant={variant}
                hud={hud}
                ghost={ghost}
                label={name}
                value={outcome?.value ?? (capped ? "Cap reached" : bonus.type === "comebackBonus" ? comebackValueLabel(amount, pick.bestOf) : `+${amount}`)}
                icon={outcome?.kind === "lost" ? FaXmark : FaStar}
                tone={outcome?.kind === "paid" ? "paid" : outcome?.kind === "lost" ? "returned" : null}
                title={
                    outcome?.kind === "paid"
                        ? `Your ${name} bonus is activated: ${outcome.value} Pick'em point${outcome.value === "+1" ? "" : "s"}`
                        : capped
                            ? `The bonus Pick'em points of this tournament are already covered by your other bonus, so your ${name} bonus gives no points this time (it isn't used up)`
                            : outcome?.kind === "lost"
                            ? `Your ${name} bonus wasn't activated in this match, so it gives no points this time (it isn't used up)`
                            : `${name} bonus: ${bonus.type === "comebackBonus" ? comebackValueLabel(amount, pick.bestOf) : `+${amount}`}, if ${BONUS_WHEN[bonus.type] ?? "it is activated"}`
                }
            />,
        );
    });

    return variant === "ess" || variant === "cst" || variant === "faceoff" ? <span data-chip={ghost ? undefined : ""} className={`${css.hud_insured_stack} ${ghost ? css.hud_ghost : ""}`}>{chips}</span> : chips;
}

const findCut = (progress, value) =>
    [progress.event?.neededCut, ...Object.values(progress.eventStash || {}).map((event) => event?.neededCut), progress.lastSummary?.perks?.neededCut].find((cut) => cut && cut.after === value && cut.before > cut.after) ?? null;

export function NeededPerkTag({ value, cut = null, fallback = true }) {
    const { progress } = useProgress();
    const found = cut ?? (fallback ? findCut(progress, value) : null);
    if (!found || found.after !== value || found.before <= found.after) return null;
    return (
        <span className={css.needed_tag} title={found.min == null ? `Your skill: ${found.pct}% fewer needed Pick'em points (${found.before} → ${found.after})` : `Trimmed Target: the needed points above ${found.min}, the lowest possible target, are cut by ${found.pct}% (${found.before} → ${found.after})`}>
            −{found.before - found.after}
        </span>
    );
}

const BONUS_INFO = {
    insurance: ["Insurance", "Pick'em Insurance: your insured pick lost, so it won back a share of the points it missed"],
    insuranceReturned: ["Insurance returned", "Pick'em Insurance: your won sets already gave every point it could win back, so it came back to you"],
    insuranceUnused: ["Not needed", "Pick'em Insurance: your insured pick won, so the insurance wasn't needed and is used up"],
    gfBonus: ["Grand Final", "Skill: Grand Final bonus for a correct Grand Final pick"],
    upsetBonus: ["Upset", "Skill: upset bonus for a correct pick with more than 15% and up to 35% predicted"],
    longShotBonus: ["Long shot", "Skill: long shot bonus for a correct pick with 15% or less predicted"],
    streakBonus: ["Streak", "Skill: streak bonus for every 5th correct pick in a row"],
    comebackBonus: ["Comeback", "Skill: comeback bonus, your pick came back from 2 sets behind (1 in a Best of 3) and won. A bigger comeback gives more"],
    sweepBonus: ["Sweep", "Skill: sweep bonus, your pick won without losing a set"],
    overtimeBonus: ["Overtime", "Skill: overtime bonus, your pick won a series with an Overtime"],
    deciderBonus: ["Decider", "Skill: decider bonus, your pick won a series that went to its last possible set"],
    knockoutBonus: ["Knockout", "Skill: knockout bonus for a correct pick in a knockout match"],
    longSeriesBonus: ["Long series", "Skill: long series bonus for a correct pick in a Best of 5 or longer"],
    closeSetBonus: ["Close set", "Skill: close set bonus, your pick won and took a set 13-11"],
    bagelBonus: ["Bagel", "Skill: bagel bonus, your pick won and took a set 13-0"],
    dominationBonus: ["Domination", `Skill: domination bonus, your pick won every set by ${DOMINATION_MARGIN} or more rounds`],
    hotHand: ["Hot hand", "Skill: Hot hand, a correct pick from 10 in a row on"],
    allIn: ["All-in", "Skill: All-in doubles the Pick'em points of a correct pick and costs as many for a wrong one"],
};

export function PickStreakTag({ streak }) {
    const skin = useWorn().flame;
    if (!streak) return null;
    const { before, after, shielded } = streak;
    const tag = `${css.streak_tag} ${streakClassOf(skin)}`;
    if (shielded) {
        return (
            <span className={tag} title={`Your pick was wrong, but the Streak Shield kept your pick streak of ${before} alive`}>
                <FlameLook kind={skin} streak={after}>
                    <SavedStreakFire value={after} size={18} />
                </FlameLook>
                Streak kept
            </span>
        );
    }
    if (after === 0) {
        return before > 0 ? (
            <span className={`${tag} ${css.streak_tag_lost}`} title={`Your pick was wrong, so your pick streak of ${before} is over`}>
                <FlameLook kind={skin} sparks={false}>
                    <LostStreakFire value={before} size={18} />
                </FlameLook>
                Streak lost
            </span>
        ) : (
            <span className={`${tag} ${css.streak_tag_lost}`} title="Your pick was wrong, so there is still no pick streak">
                <FlameLook kind={skin} sparks={false}>
                    <UnbeatenStreakFire value={0} size={18} showZero />
                </FlameLook>
                No streak
            </span>
        );
    }
    return (
        <span className={tag} title={`Your pick was correct: ${after} correct ${after === 1 ? "pick" : "picks"} in a row`}>
            <FlameLook kind={skin} streak={after}>
                <UnbeatenStreakFire value={after} size={18} />
            </FlameLook>
            {after === 1 ? "Correct pick" : "In a row"}
        </span>
    );
}

const MISSED_REASONS = {
    lost: "your pick lost",
    condition: "it wasn't activated in this match",
    cap: "the bonus cap of this tournament was already reached",
};

export function PickBonusBadges({ bonuses }) {
    if (!bonuses?.length) return null;
    return bonuses.map((bonus, i) => {
        if (bonus.type === "bonusMissed") {
            const name = BONUS_INFO[bonus.bonus]?.[0] ?? "Bonus";
            return (
                <span
                    key={`${bonus.type}-${i}`}
                    className={`${page.breakdown_pickem_pill} ${css.bonus_pill} ${css.bonus_pill_muted} ${css.bonus_pill_missed}`}
                    title={`Your chosen ${name} bonus gave no points (it isn't used up): ${MISSED_REASONS[bonus.reason] ?? MISSED_REASONS.condition}`}
                >
                    <FaXmark aria-hidden="true" />
                    {name}
                </span>
            );
        }
        const [label, title] = BONUS_INFO[bonus.type] ?? [bonus.type, ""];
        const muted = bonus.type === "insuranceReturned" || bonus.type === "insuranceUnused";
        return (
            <span
                key={`${bonus.type}-${i}`}
                className={`${page.breakdown_pickem_pill} ${css.bonus_pill} ${muted ? css.bonus_pill_muted : ""}`}
                title={title}
            >
                {bonus.type.startsWith("insurance") ? <FaShieldHalved aria-hidden="true" /> : bonus.type === "allIn" ? <FaDiceFive aria-hidden="true" /> : bonus.type === "hotHand" ? <FaFire aria-hidden="true" /> : null}
                {bonus.points ? `${bonus.points > 0 ? "+" : "−"}${Math.abs(bonus.points)} ${label}` : label}
            </span>
        );
    });
}
