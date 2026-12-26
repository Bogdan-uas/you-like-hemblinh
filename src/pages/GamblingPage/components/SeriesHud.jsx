import { useState } from "react";
import { GamblingTwistTag } from "../../../festive/GamblingTwistTag.jsx";
import css from "../GamblingPage.module.css";
import hud from "./SeriesHud.module.css";
import { seriesPercentOf } from "../logic/series.js";
import { bestOfLabel, fmt, fmtX, multTone, rewardsTableOf, sizeOf } from "../logic/look.js";
import { shortKeyCode, useSpecialModeSettings } from "../../SpecialModePage/logic/settings.js";

const pctText = (p) => `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)}%`;

const setNameOf = (set, setsToWin) => {
    const total = Math.max(setsToWin, 1) * 2 - 1;
    return setsToWin === 1 ? "Match" : set >= total ? "Decider" : `Set ${set}`;
};

export const SeriesDock = ({ g }) => {
    const {
        difficulty,
        isSeriesActive,
        seriesResult,
        setsToWin,
        playerWonSets,
        playerLostSets,
        currentPoints,
        startSeries,
        isButtonLocked,
        modifiers,
        runPerks,
        seriesStake,
        seriesLock,
        betsSinceSeries,
        seriesCooldown,
        minStake,
        bet,
        rules,
        betLimit,
    } = g;
    const state = isSeriesActive ? "live" : seriesResult ? "result" : "idle";
    const decided = playerWonSets >= setsToWin || playerLostSets >= setsToWin;
    const entries = Object.entries(rewardsTableOf(difficulty)).map(([k, v]) => {
        const [a, b] = k.split("-").map(Number);
        return { k, a, b, good: v >= 0, pct: seriesPercentOf(v, { modifiers, perks: runPerks, sweep: a >= 2 && b === 0 }) };
    });
    const rows = [
        ["Win", "good", entries.filter((e) => e.good)],
        ["Lose", "bad", entries.filter((e) => !e.good)],
    ];
    const typed = parseInt(bet, 10);
    const goLabel =
        seriesLock === "bets"
            ? "No bets left"
            : seriesLock === "points"
              ? `You need ${minStake} points`
              : seriesLock === "cooldown"
                ? `Next series in ${seriesCooldown - betsSinceSeries} ${seriesCooldown - betsSinceSeries === 1 ? "bet" : "bets"}`
                : seriesLock === "stake"
                  ? "Type your stake first"
                  : "Wanna more at once?";
    const goNote =
        seriesLock === "cooldown"
            ? `${betsSinceSeries} of ${seriesCooldown} bets placed`
            : seriesLock === null
              ? `Stake · ${fmt(typed)}${betLimit && rules >= 5 ? " · 1 bet" : ""}`
              : `Stake ${fmt(minStake)} to ${fmt(Math.max(currentPoints, minStake))}`;
    const locked = !!seriesLock;
    return (
        <div className={hud.dock} data-state={state}>
            <div className={hud.dock_title}>
                <span className={hud.kicker}>Extended</span>
                <span className={hud.dock_name}>{bestOfLabel(difficulty)} series</span>
                <span className={hud.dock_note}>Rounds are first to 5 winning rolls, sets are first to 13 rounds.</span>
            </div>
            <div className={hud.ladder}>
                {rows.map(([label, kind, row]) => (
                    <div key={label} className={hud.ladder_row} data-kind={kind} data-many={row.length > 3 || undefined}>
                        <span className={hud.ladder_label}>{label}</span>
                        {row.map((e) => {
                            const reachable = e.a >= playerWonSets && e.b >= playerLostSets;
                            const hit = state !== "idle" && decided && e.a === playerWonSets && e.b === playerLostSets;
                            return (
                                <span key={e.k} className={hud.plaque} data-dim={(state !== "idle" && !reachable) || undefined} data-hit={hit || undefined}>
                                    <b>
                                        {e.a}–{e.b}
                                    </b>
                                    <span>{pctText(e.pct)}</span>
                                </span>
                            );
                        })}
                    </div>
                ))}
            </div>
            <div className={hud.dock_side}>
                <div className={hud.dock_layer} data-on={state === "idle" || undefined}>
                    <span className={hud.kicker}>{goNote}</span>
                    <button
                        type="button"
                        className={`${css.gamble_button} ${hud.dock_go} ${locked ? css.locked : ""}`}
                        onClick={startSeries}
                        disabled={isButtonLocked || locked || state !== "idle"}
                    >
                        {goLabel}
                    </button>
                </div>
                <div className={hud.dock_layer} data-on={state !== "idle" || undefined}>
                    <span className={hud.kicker}>Series stake</span>
                    <b className={hud.dock_stake}>{fmt(seriesStake)}</b>
                </div>
            </div>
        </div>
    );
};

const SPARKS = { set: 8, series: 14 };

const ScoreFx = ({ took, rounds }) => (
    <span className={hud.score_fx} data-fx={took || undefined} aria-hidden="true">
        <b className={hud.score_lit}>{rounds}</b>
        {took ? (
            <span key={`${took}-${rounds}`} className={hud.score_burst}>
                <i className={hud.score_ring} />
                <i className={hud.score_ring} />
                {took === "series" ? <i className={hud.score_ring} /> : null}
                {Array.from({ length: SPARKS[took] }, (_, i) => (
                    <i key={i} className={hud.score_spark} style={{ "--a": `${(360 / SPARKS[took]) * i + (took === "series" ? 0 : 22)}deg`, "--d": `${(i % 3) * 40}ms` }} />
                ))}
            </span>
        ) : null}
    </span>
);

const Side = ({ side, g, target }) => {
    const {
        roundWins,
        roundLosses,
        miniWins,
        miniLosses,
        setsToWin,
        playerWonSets,
        playerLostSets,
        seriesBanner,
        loserOpacity,
        isSeriesPointWins,
        isSeriesPointLosses,
        isSetPointWins,
        isSetPointLosses,
    } = g;
    const you = side === "you";
    const rounds = you ? roundWins : roundLosses;
    const mini = you ? miniWins : miniLosses;
    const sets = you ? playerWonSets : playerLostSets;
    const seriesPoint = you ? isSeriesPointWins : isSeriesPointLosses;
    const setPoint = you ? isSetPointWins : isSetPointLosses;
    const dim = you ? loserOpacity === "win" : loserOpacity === "loss";
    const took = rounds > 0 && rounds >= target ? (sets >= Math.max(setsToWin, 1) ? "series" : "set") : null;
    return (
        <div className={hud.side} data-side={side} data-dim={dim || undefined}>
            <div className={hud.side_head}>
                <span className={hud.side_name}>{you ? "You" : "The House"}</span>
                <span className={hud.side_tag} data-on={(seriesPoint || setPoint) && !seriesBanner ? true : undefined}>
                    {seriesPoint ? `${setsToWin === 1 ? "Match" : "Series"} point` : "Set point"}
                </span>
            </div>
            <div className={hud.side_body}>
                <span className={hud.score}>
                    <span key={rounds} className={hud.side_rounds}>
                        {rounds}
                    </span>
                    <ScoreFx took={took} rounds={rounds} />
                </span>
                <div className={hud.side_meta}>
                    <div className={hud.meta_row}>
                        <span className={hud.meta_label}>Rolls</span>
                        <span className={hud.pips} data-hidden={seriesBanner ? true : undefined}>
                            {[0, 1, 2, 3, 4].map((i) => (
                                <i key={i} data-on={i < mini || undefined} />
                            ))}
                        </span>
                    </div>
                    <div className={hud.meta_row}>
                        <span className={hud.meta_label}>Sets</span>
                        <span className={hud.chips}>
                            {Array.from({ length: Math.max(setsToWin, 1) }, (_, i) => (
                                <i key={i} data-on={sets >= i + 1 || undefined} />
                            ))}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const SeriesLive = ({ g }) => {
    const {
        difficulty,
        isSeriesActive,
        seriesBanner,
        setsToWin,
        playerWonSets,
        playerLostSets,
        isOvertime,
        overtimeBlock,
        roundNumber,
        roundWins,
        roundLosses,
        overtimeTarget,
        baseMaxRounds,
        otMaxRounds,
        multiplier,
        isCalculating,
        resultMessage,
        seriesRolls,
        setHistory,
    } = g;
    const [seen, setSeen] = useState({ active: isSeriesActive, from: seriesRolls });
    if (isSeriesActive !== seen.active) setSeen({ active: isSeriesActive, from: isSeriesActive ? 0 : seriesRolls });
    const fresh =
        isSeriesActive && !isCalculating && multiplier !== null && seriesRolls > seen.from
            ? { key: seriesRolls, x: multiplier, message: resultMessage }
            : null;
    const [last, setLast] = useState(null);
    if (fresh && (fresh.key !== last?.key || fresh.message !== last?.message)) setLast(fresh);
    const shown = last && (last.key > seen.from || !isSeriesActive) ? last : null;
    const target = Math.max(overtimeTarget, 1);
    const decided = roundWins >= target || roundLosses >= target;
    const setLabel = setNameOf(decided ? Math.max(setHistory.length, 1) : playerWonSets + playerLostSets + 1, setsToWin);
    return (
        <div className={hud.live}>
            <span className={hud.ot} data-on={isOvertime || undefined}>
                Overtime{overtimeBlock > 1 ? ` #${overtimeBlock}` : ""}
            </span>
            {isSeriesActive && g.seriesTwist ? <GamblingTwistTag twist={g.seriesTwist} low /> : null}
            <Side side="you" g={g} target={target} />
            <div className={hud.center}>
                <div className={hud.center_layer} data-on={!seriesBanner || undefined}>
                    <span className={hud.kicker}>
                        {bestOfLabel(difficulty)} · {setLabel}
                    </span>
                    <span className={hud.center_round}>
                        {isOvertime ? "OT round" : "Round"}
                        <span className={hud.round_num}>{isOvertime ? Math.min(roundNumber, otMaxRounds) : Math.min(roundWins + roundLosses + 1, baseMaxRounds)}</span>/
                        {isOvertime ? otMaxRounds : baseMaxRounds}
                    </span>
                    <div className={hud.roll}>
                        <div className={hud.roll_layer} data-on={!shown || undefined}>
                            <span className={hud.roll_wait}>Gamble to roll</span>
                        </div>
                        <div className={hud.roll_layer} data-on={shown ? true : undefined}>
                            {shown ? (
                                <b
                                    key={shown.key}
                                    className={hud.roll_value}
                                    data-roll={multTone(shown.x, true)}
                                    data-rolling={isCalculating || undefined}
                                >
                                    {fmtX(shown.x)}
                                </b>
                            ) : null}
                        </div>
                    </div>
                    <span className={hud.roll_message}>{shown ? shown.message : "Above 1.00x wins the roll, below 1.00x loses it."}</span>
                </div>
                <div className={hud.center_layer} data-on={seriesBanner ? true : undefined}>
                    <span className={hud.banner} data-tone={seriesBanner === "YOU WON!" ? "good" : "bad"}>
                        {seriesBanner || " "}
                    </span>
                    <span className={hud.banner_score}>
                        {playerWonSets}–{playerLostSets}
                    </span>
                </div>
            </div>
            <Side side="house" g={g} target={target} />
            <div className={hud.race} style={{ "--ticks": target }}>
                <span className={hud.race_half} data-side="you">
                    <i style={{ transform: `scaleX(${Math.min(roundWins / target, 1)})` }} />
                </span>
                <span key={decided ? `took-${playerWonSets + playerLostSets}` : "race"} className={hud.race_goal} data-took={decided || undefined}>
                    {target}
                </span>
                <span className={hud.race_half} data-side="house">
                    <i style={{ transform: `scaleX(${Math.min(roundLosses / target, 1)})` }} />
                </span>
            </div>
        </div>
    );
};

export const SeriesResult = ({ g }) => {
    const { difficulty, isSeriesActive, seriesResult, setsToWin, playerWonSets, playerLostSets, setHistory } = g;
    const { gpGambleKey, gpGambleKeyProceeds } = useSpecialModeSettings();
    const keyProceeds = gpGambleKey && gpGambleKeyProceeds;
    const on = !isSeriesActive && !!seriesResult;
    const snap = on ? { r: seriesResult, won: playerWonSets, lost: playerLostSets, history: setHistory } : null;
    const [kept, setKept] = useState(snap);
    if (snap && (snap.r !== kept?.r || snap.won !== kept?.won || snap.lost !== kept?.lost || snap.history !== kept?.history)) setKept(snap);
    if (!kept) return <div className={hud.result} />;
    const { r, won, lost, history } = kept;
    const tone = r.isWin ? "good" : "bad";
    return (
        <div className={hud.result}>
            <div className={hud.result_inner} key={`${history.length}-${r.change}`}>
                <div className={hud.result_top}>
                    <div className={hud.medal}>
                        <small>{bestOfLabel(difficulty)}</small>
                        <b>
                            {won}–{lost}
                        </b>
                    </div>
                    <div className={hud.result_title}>
                        <span className={hud.kicker}>Series over</span>
                        <span className={hud.result_head} data-tone={tone}>
                            {r.isWin ? "Series won" : "Series lost"}
                        </span>
                        <span className={hud.result_line}>
                            You {r.isWin ? "gain" : "lose"} {Math.abs(r.percent)}% of your {fmt(r.stake ?? 0)}-point stake.
                        </span>
                    </div>
                    <div className={hud.payout} data-tone={tone}>
                        <span className={hud.kicker}>{r.isWin ? "You gain" : "You lose"}</span>
                        <b data-size={sizeOf(r.change)}>
                            {r.change >= 0 ? "+" : "−"}
                            {fmt(Math.abs(r.change))}
                        </b>
                        <span>points</span>
                    </div>
                </div>
                <div className={hud.result_sets}>
                    {history.map(({ set, wins, losses, won: w }) => (
                        <span key={set} className={hud.set_card} data-won={w ? true : undefined}>
                            <small>{setNameOf(set, setsToWin)}</small>
                            <b>
                                {wins}–{losses}
                            </b>
                        </span>
                    ))}
                </div>
                <span className={hud.result_hint} data-proceed-button={on ? "" : undefined}>
                    {keyProceeds ? `Click anywhere or press ${shortKeyCode(gpGambleKey)} to continue` : "Click anywhere to continue"}
                </span>
            </div>
        </div>
    );
};
