import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import BoosterLoadout from "../components/BoosterLoadout.jsx";
import css from "../GamblingPage.module.css";
import ui from "../GamblingUi.module.css";
import { DIFFICULTIES, difficultyName } from "../logic/config.js";
import {
    DIFFICULTY_KEYS,
    bestOfLabel,
    fmtRange,
    lookStyle,
    streakCapText,
    titleClassOf,
    dailyLabel,
    fmt,
    fmtX,
} from "../logic/look.js";
import { MODIFIERS, betLimitOf, dailySetup, dailyWinStreak, dayKeyOf, skillStrengthOf, unlockOf } from "../logic/mechanics.js";

const MODES = [
    {
        key: "normal",
        title: "Standard",
        text: "Bet any part of your points on a random multiplier and reach the goal before your points or bets run out.",
    },
    {
        key: "extended",
        title: "Extended",
        text: "Everything from Standard, plus Best-of series against the house for a share of your stake.",
    },
    {
        key: "daily",
        title: "Daily Challenge",
        text: "One seeded Standard run a day with a set difficulty, goal and twist. One try only.",
    },
];

const DAILY_STATUS = {
    won: "Won",
    lost: "Lost",
    abandoned: "Given up",
    playing: "In progress",
};

const chanceText = (j) => (j ? `${+(j.chance * 100).toFixed(2)}% · ${j.range[0]}x – ${j.range[1]}x` : "None");

const recordOf = (hall, key) => {
    const runs = hall.filter((r) => r.difficulty === key);
    return { won: runs.filter((r) => r.won).length, lost: runs.filter((r) => !r.won).length };
};

const DailyPanel = ({ setup, entry, streak, cta }) => {
    const twist = MODIFIERS[setup.modifier];
    const rows = [
        ["Difficulty", difficultyName(setup.difficulty)],
        ["Tries", entry ? "Used" : "1 left"],
        ["Starting points", fmt(setup.start)],
        ["Goal", fmt(setup.goal)],
        ["Bets", `${betLimitOf(setup.goal, setup.start)} at most`],
        ["Today", entry ? DAILY_STATUS[entry.status] ?? "Played" : "Not played yet"],
        ["Daily wins in a row", String(streak)],
        ["Rolls", "Seeded all day"],
        ["Twist", `${twist.icon} ${twist.label}`, true],
    ];
    return (
        <aside className={ui.diff_detail} style={lookStyle(setup.difficulty)} data-daily="">
            <div className={ui.diff_detail_head}>
                <span className={ui.kicker}>Daily Challenge</span>
                <span className={ui.diff_detail_name}>{dailyLabel(setup.dayKey)}</span>
            </div>
            <div className={ui.diff_detail_rows}>
                {rows.map(([label, value, wide]) => (
                    <div key={label} className={ui.diff_row} data-wide={wide || undefined}>
                        <span>{label}</span>
                        <b>{value}</b>
                    </div>
                ))}
            </div>
            <p className={ui.diff_detail_foot}>{twist.text}</p>
            {cta}
        </aside>
    );
};

const DetailPanel = ({ shownKey, hall, level, kicker, cta }) => {
    const d = shownKey ? DIFFICULTIES[shownKey] : null;
    const record = shownKey ? recordOf(hall, shownKey) : null;
    const lock = shownKey ? unlockOf(shownKey, level, hall) : null;
    const rows = d
        ? [
              ["Starting points", fmtRange(d.start)],
              ["Goal", fmtRange(d.goal)],
              ["Multiplier", `${d.multiplier[0]}x – ${d.multiplier[1]}x`],
              ["Bet limit", `${betLimitOf(d.goal[0], d.start[1])} – ${betLimitOf(d.goal[1], d.start[0])} bets`],
              ["Your skills", `${Math.round(skillStrengthOf(shownKey) * 100)}% strength`],
              ["Streak bonus cap", streakCapText(shownKey, 1)],
              ["Extended series", bestOfLabel(shownKey)],
              ["Jackpot", chanceText(d.jackpot), true],
              ["Super Jackpot", chanceText(d.superjackpot), true],
              lock.open
                  ? ["Your record", `${record.won} won · ${record.lost} lost`, true]
                  : ["Unlock", `Level ${lock.need} or win ${difficultyName(lock.prev)}`, true],
          ]
        : [];
    return (
        <aside className={ui.diff_detail} style={lookStyle(shownKey)} data-empty={!d || undefined}>
            <div className={ui.diff_detail_head}>
                <span className={ui.kicker}>{d ? kicker : "Difficulty"}</span>
                <span className={ui.diff_detail_name}>{shownKey ? difficultyName(shownKey) : "Pick one"}</span>
            </div>
            <div className={ui.diff_detail_rows}>
                {d ? (
                    rows.map(([label, value, wide]) => (
                        <div key={label} className={ui.diff_row} data-wide={wide || undefined}>
                            <span>{label}</span>
                            <b data-none={value === "None" || undefined}>{value}</b>
                        </div>
                    ))
                ) : (
                    <p className={ui.diff_detail_empty}>Hover over or pick a difficulty to see all of its numbers here.</p>
                )}
            </div>
            {cta}
        </aside>
    );
};

const ModePicker = ({ g }) => {
    const { difficulty, handleSelectDifficulty, seriesModeDraft, setSeriesModeDraft, startGame, navigate, hallOfFame, setShowHallOfFame, playerLevel, daily } = g;
    const [hovered, setHovered] = useState(null);
    const [showLoadout, setShowLoadout] = useState(false);
    const isDaily = seriesModeDraft === "daily";
    const setup = dailySetup(dayKeyOf());
    const dailyEntry = daily[setup.dayKey] ?? null;
    const pickedOpen = difficulty ? unlockOf(difficulty, playerLevel, hallOfFame).open : false;
    const ready = isDaily ? !dailyEntry : Boolean(difficulty && seriesModeDraft && pickedOpen);
    const modeLabel = isDaily ? "Daily Challenge" : seriesModeDraft === "extended" ? "Extended" : "Standard";
    const shownKey = hovered ?? (difficulty || null);
    const kicker = hovered && hovered !== difficulty ? "Preview" : seriesModeDraft === "extended" && shownKey ? `Extended · ${bestOfLabel(shownKey)}` : modeLabel;
    const cta = (
        <div className={ui.ticket_foot}>
            <button
                type="button"
                className={`${css.proceed_button} ${ui.picker_go} ${!ready ? css.locked : ""}`}
                onClick={startGame}
                disabled={!ready}
            >
                {isDaily ? (dailyEntry ? "Come back tomorrow" : "Play today's run") : "Let's go!"}
            </button>
        </div>
    );
    return (
        <div className={ui.picker_overlay} data-festive-clear="">
            <div className={ui.picker}>
                <aside className={ui.picker_rail}>
                    <div className={ui.picker_head}>
                        <span className={ui.kicker}>Gambling Page</span>
                        <h2 className={ui.picker_title}>Pick your run</h2>
                    </div>
                    <span className={ui.section_label}>Mode</span>
                    <div className={ui.mode_cards}>
                        {MODES.map((m) => (
                            <button
                                key={m.key}
                                type="button"
                                className={ui.mode_card}
                                data-on={seriesModeDraft === m.key || undefined}
                                onClick={() => setSeriesModeDraft(m.key)}
                            >
                                <span className={ui.mode_card_title}>{m.title}</span>
                                <span className={ui.mode_card_text}>{m.text}</span>
                                {m.key === "daily" ? (
                                    <span className={ui.mode_card_tag} data-done={dailyEntry ? "" : undefined}>
                                        {dailyEntry ? `Today: ${DAILY_STATUS[dailyEntry.status] ?? "Played"}` : `Today: ${difficultyName(setup.difficulty)}`}
                                    </span>
                                ) : null}
                                <span className={ui.mode_card_check} />
                            </button>
                        ))}
                    </div>
                    <div className={ui.picker_actions}>
                        <button type="button" className={ui.hall_button} onClick={() => setShowHallOfFame(true)}>
                            Hall of Fame
                        </button>
                        <button type="button" className={ui.hall_button} data-kind="boosters" onClick={() => setShowLoadout(true)}>
                            Boosters
                        </button>
                        <button type="button" className={`${css.special_link} ${ui.picker_back}`} onClick={() => navigate("/special-mode")}>
                            Back to Special Mode
                        </button>
                    </div>
                </aside>
                <section className={ui.picker_main}>
                    <span className={ui.section_label}>Difficulty</span>
                    <div className={ui.diff_grid} onMouseLeave={() => setHovered(null)}>
                        {DIFFICULTY_KEYS.map((key, i) => {
                            const record = recordOf(hallOfFame, key);
                            const lock = unlockOf(key, playerLevel, hallOfFame);
                            const picked = isDaily ? setup.difficulty === key : difficulty === key;
                            const [lo, hi] = DIFFICULTIES[key].multiplier;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    data-difficulty={key}
                                    className={ui.diff_tile}
                                    style={lookStyle(key)}
                                    data-on={picked || undefined}
                                    data-muted={(isDaily && !picked) || undefined}
                                    data-locked={!lock.open || undefined}
                                    aria-disabled={!lock.open || undefined}
                                    onMouseEnter={() => setHovered(key)}
                                    onFocus={() => setHovered(key)}
                                    onClick={() => {
                                        if (!lock.open) return;
                                        if (isDaily) setSeriesModeDraft("normal");
                                        handleSelectDifficulty(key);
                                    }}
                                >
                                    <span className={ui.diff_tile_top}>
                                        <span className={ui.diff_tile_index}>{String(i + 1).padStart(2, "0")}</span>
                                        <span className={ui.diff_tile_bo} data-on={seriesModeDraft === "extended" || undefined}>
                                            {bestOfLabel(key)}
                                        </span>
                                    </span>
                                    <span className={`${ui.diff_tile_name} ${lock.open ? titleClassOf(key, css) : ""}`} data-long={difficultyName(key).length > 12 || undefined}>
                                        {difficultyName(key)}
                                    </span>
                                    <span className={ui.diff_tile_stats}>
                                        <span>
                                            <small>Goal</small>
                                            <b>{fmtRange(DIFFICULTIES[key].goal)}</b>
                                        </span>
                                        <span>
                                            <small>Multiplier</small>
                                            <b>
                                                {fmtX(lo)} – {fmtX(hi)}
                                            </b>
                                        </span>
                                    </span>
                                    <span className={ui.diff_tile_record} data-cleared={record.won > 0 || undefined} data-locked={!lock.open || undefined}>
                                        {!lock.open
                                            ? `🔒 Level ${lock.need} or win ${difficultyName(lock.prev)}`
                                            : record.won > 0
                                              ? `Cleared ×${record.won}`
                                              : record.lost > 0
                                                ? `${record.lost} tried`
                                                : "New"}
                                    </span>
                                </button>
                            );
                        })}
                        <div className={ui.diff_note}>
                            <span className={ui.diff_note_title}>🔥 Win streaks</span>
                            <span className={ui.diff_note_text}>
                                From a 5 win streak on, every bet gets +0.20x more on top of its multiplier (+1.00x at a 9 win streak), up to
                                the cap of the difficulty. A won series adds 1 win, a lost one ends the streak.
                            </span>
                        </div>
                    </div>
                </section>
                {isDaily && !hovered ? (
                    <DailyPanel setup={setup} entry={dailyEntry} streak={dailyWinStreak(daily)} cta={cta} />
                ) : (
                    <DetailPanel shownKey={shownKey} hall={hallOfFame} level={playerLevel} kicker={kicker} cta={cta} />
                )}
            </div>
            <AnimatePresence>{showLoadout ? <BoosterLoadout key="loadout" onClose={() => setShowLoadout(false)} /> : null}</AnimatePresence>
        </div>
    );
};

export default ModePicker;
