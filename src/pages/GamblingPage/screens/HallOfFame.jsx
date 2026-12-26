import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import css from "../GamblingPage.module.css";
import ui from "../GamblingUi.module.css";
import PointsGraph from "../components/PointsGraph.jsx";
import RunStats from "../components/RunStats.jsx";
import { QualifierGroupNav } from "../../SpecialModePage/components/QualifierGroupNav.jsx";
import { FestiveShelf } from "../../../festive/FestiveShelf.jsx";
import { useScreenLenis } from "../../SpecialModePage/progress/progressUi.js";
import { useSpecialModeSettings } from "../../SpecialModePage/logic/settings.js";
import { difficultyName } from "../logic/config.js";
import { DIFFICULTY_KEYS, dailyLabel, bestOfLabel, fmt, fmtShort, fmtX, lookStyle, multTone, titleClassOf } from "../logic/look.js";

const RESULT_FILTERS = ["all", "won", "lost"];
const RESULT_LABELS = { all: "All runs", won: "Won", lost: "Lost" };
const MODE_FILTERS = ["all", "standard", "extended", "daily"];
const MODE_LABELS = { all: "All modes", standard: "Standard", extended: "Extended", daily: "Daily" };
const modeOf = (run) => (run.daily ? "daily" : run.mode);
const modeText = (run) =>
    run.daily ? `Daily · ${dailyLabel(run.daily)}` : run.mode === "extended" ? `Extended · ${bestOfLabel(run.difficulty)}` : "Standard";

const dateOf = (at) =>
    new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const RunCard = ({ run, onOpen }) => (
    <button type="button" className={ui.run_card} style={lookStyle(run.difficulty)} data-won={run.won || undefined} onClick={onOpen}>
        <span className={ui.run_card_head}>
            <span className={ui.run_card_top}>
                <span className={ui.run_card_mode}>{modeText(run)}</span>
                <span className={ui.run_card_result}>{run.won ? "Won" : "Lost"}</span>
            </span>
            <span className={ui.run_card_name}>{difficultyName(run.difficulty)}</span>
            <span className={ui.run_card_date}>{dateOf(run.at)}</span>
        </span>
        <span className={ui.run_card_graph}>
            <PointsGraph history={run.history} goal={run.goal} compact />
        </span>
        <span className={ui.run_card_rows}>
            <span>
                <small>Final</small>
                <b>{fmtShort(run.final)}</b>
            </span>
            <span>
                <small>Goal</small>
                <b>{fmtShort(run.goal)}</b>
            </span>
            <span>
                <small>Bets</small>
                <b>{fmt(run.bets)}</b>
            </span>
            <span>
                <small>Best</small>
                <b data-tone={multTone(run.bestX)}>{fmtX(run.bestX)}</b>
            </span>
        </span>
    </button>
);

const RunDetail = ({ run, onClose }) => (
    <motion.div
        className={ui.detail_overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
    >
        <motion.div
            className={ui.over}
            style={lookStyle(run.difficulty)}
            data-won={run.won || undefined}
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
        >
            <div className={ui.over_head}>
                <span className={ui.mode_pill} data-mode={modeOf(run)}>
                    {modeText(run)}
                </span>
                <span className={`${ui.over_difficulty} ${titleClassOf(run.difficulty, css)}`}>{difficultyName(run.difficulty)} Mode</span>
                <h1 className={ui.over_title}>{run.won ? "Won" : "Lost"}</h1>
                <p className={ui.over_message}>{dateOf(run.at)}</p>
            </div>
            <div className={ui.over_body}>
                <span className={ui.section_label}>The run</span>
                <RunStats run={run} />
                <span className={ui.section_label}>Points</span>
                <div className={ui.over_graph}>
                    <PointsGraph history={run.history} goal={run.goal} />
                </div>
                <div className={ui.over_actions}>
                    <button type="button" className={css.gamble_button} onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </motion.div>
    </motion.div>
);

const HallOfFame = ({ g }) => {
    const { hallOfFame, setShowHallOfFame } = g;
    const { smoothScroll, closeWithEscape } = useSpecialModeSettings();
    const { wrapperRef, contentRef } = useScreenLenis(smoothScroll);
    const [result, setResult] = useState("all");
    const [mode, setMode] = useState("all");
    const [difficulty, setDifficulty] = useState(null);
    const [openId, setOpenId] = useState(null);
    const openRun = hallOfFame.find((r) => r.id === openId) ?? null;

    useEffect(() => {
        if (!closeWithEscape) return undefined;
        const onKey = (e) => {
            if (e.key !== "Escape") return;
            if (openId) setOpenId(null);
            else setShowHallOfFame(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [closeWithEscape, openId, setShowHallOfFame]);

    const summary = useMemo(() => {
        const won = hallOfFame.filter((r) => r.won);
        const hardest = [...DIFFICULTY_KEYS].reverse().find((k) => won.some((r) => r.difficulty === k));
        return {
            runs: hallOfFame.length,
            won: won.length,
            lost: hallOfFame.length - won.length,
            rate: hallOfFame.length ? (won.length / hallOfFame.length) * 100 : 0,
            hardest,
            best: hallOfFame.reduce((m, r) => Math.max(m, r.best ?? 0), 0),
            bets: hallOfFame.reduce((m, r) => m + (r.bets ?? 0), 0),
            jackpots: hallOfFame.reduce((m, r) => m + (r.jackpots ?? 0) + (r.superJackpots ?? 0), 0),
            per: Object.fromEntries(
                DIFFICULTY_KEYS.map((k) => {
                    const runs = hallOfFame.filter((r) => r.difficulty === k);
                    return [k, { won: runs.filter((r) => r.won).length, lost: runs.filter((r) => !r.won).length }];
                })
            ),
        };
    }, [hallOfFame]);

    const shown = hallOfFame.filter(
        (r) =>
            (result === "all" || (result === "won") === !!r.won) &&
            (mode === "all" || modeOf(r) === mode) &&
            (!difficulty || r.difficulty === difficulty)
    );

    return (
        <motion.div
            ref={wrapperRef}
            className={ui.hall_overlay}
            data-festive-clear=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
        >
            <FestiveShelf />
            <div ref={contentRef} className={ui.hall}>
                <div className={ui.hall_top}>
                    <div className={ui.picker_head}>
                        <span className={ui.kicker}>Gambling Page</span>
                        <h2 className={ui.picker_title}>Hall of Fame</h2>
                    </div>
                    <button type="button" className={css.gamble_button} onClick={() => setShowHallOfFame(false)}>
                        Go back
                    </button>
                </div>

                <div className={`${ui.stats} ${ui.hall_stats}`}>
                    <div className={ui.stat}>
                        <span className={ui.stat_label}>Finished runs</span>
                        <span className={ui.stat_value}>{fmt(summary.runs)}</span>
                    </div>
                    <div className={ui.stat} data-tone-edge="good">
                        <span className={ui.stat_label}>Won</span>
                        <span className={ui.stat_value}>
                            {fmt(summary.won)}
                            <small>{summary.rate.toFixed(0)}%</small>
                        </span>
                    </div>
                    <div className={ui.stat} data-tone-edge="bad">
                        <span className={ui.stat_label}>Lost</span>
                        <span className={ui.stat_value}>{fmt(summary.lost)}</span>
                    </div>
                    <div className={ui.stat}>
                        <span className={ui.stat_label}>Hardest cleared</span>
                        <span className={`${ui.stat_value} ${summary.hardest ? titleClassOf(summary.hardest, css) : ""}`}>
                            {summary.hardest ?? "—"}
                        </span>
                    </div>
                    <div className={ui.stat}>
                        <span className={ui.stat_label}>Highest points</span>
                        <span className={ui.stat_value}>{fmtShort(summary.best)}</span>
                    </div>
                    <div className={ui.stat}>
                        <span className={ui.stat_label}>Bets placed</span>
                        <span className={ui.stat_value}>{fmt(summary.bets)}</span>
                    </div>
                    <div className={ui.stat}>
                        <span className={ui.stat_label}>Jackpots</span>
                        <span className={ui.stat_value}>{fmt(summary.jackpots)}</span>
                    </div>
                </div>

                <span className={ui.section_label}>Difficulties</span>
                <div className={ui.hall_diffs}>
                    {DIFFICULTY_KEYS.map((k) => (
                        <button
                            key={k}
                            type="button"
                            className={ui.hall_diff}
                            style={lookStyle(k)}
                            data-on={difficulty === k || undefined}
                            data-cleared={summary.per[k].won > 0 || undefined}
                            onClick={() => setDifficulty((d) => (d === k ? null : k))}
                        >
                            <span className={`${ui.hall_diff_name} ${titleClassOf(k, css)}`}>{difficultyName(k)}</span>
                            <span className={ui.hall_diff_record}>
                                <b data-tone="win">{summary.per[k].won}</b> won · <b data-tone="fail">{summary.per[k].lost}</b> lost
                            </span>
                        </button>
                    ))}
                </div>

                <div className={ui.hall_filters}>
                    <QualifierGroupNav value={result} onChange={setResult} groups={RESULT_FILTERS} labelOf={(k) => RESULT_LABELS[k]} anchorId="gambling-hall-result" />
                    <span className={ui.hall_divider} aria-hidden="true" />
                    <QualifierGroupNav value={mode} onChange={setMode} groups={MODE_FILTERS} labelOf={(k) => MODE_LABELS[k]} anchorId="gambling-hall-mode" />
                </div>

                <span className={ui.section_label}>
                    {shown.length === 1 ? "1 run" : `${shown.length} runs`}
                    {difficulty ? ` · ${difficultyName(difficulty)}` : ""}
                </span>
                {shown.length ? (
                    <div className={ui.hall_grid}>
                        {shown.map((run) => (
                            <RunCard key={run.id} run={run} onOpen={() => setOpenId(run.id)} />
                        ))}
                    </div>
                ) : (
                    <p className={ui.hall_empty}>
                        {hallOfFame.length
                            ? "No finished run matches these filters."
                            : "No finished runs yet. Every run you win or lose lands here, with its stats and its points graph."}
                    </p>
                )}
            </div>
            {createPortal(
                <AnimatePresence>{openRun ? <RunDetail key={openRun.id} run={openRun} onClose={() => setOpenId(null)} /> : null}</AnimatePresence>,
                document.body
            )}
        </motion.div>
    );
};

export default HallOfFame;
