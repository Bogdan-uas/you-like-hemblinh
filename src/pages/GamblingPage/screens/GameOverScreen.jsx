// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import css from "../GamblingPage.module.css";
import ui from "../GamblingUi.module.css";
import PointsGraph from "../components/PointsGraph.jsx";
import RunStats from "../components/RunStats.jsx";
import { endLinesOf } from "../logic/messages.js";
import { bestOfLabel, dailyLabel, lookStyle, titleClassOf } from "../logic/look.js";
import { difficultyName } from "../logic/config.js";

const GameOverScreen = ({ g }) => {
    const { difficulty, isWin, showGameOverScreen, restartSameDifficulty, confirmRestart, navigate, buildRun, setShowHallOfFame } = g;
    const run = buildRun();
    const lines = endLinesOf(run, difficulty);
    const [shownFor, setShownFor] = useState(showGameOverScreen);
    const [morph, setMorph] = useState(false);
    if (shownFor !== showGameOverScreen) {
        setShownFor(showGameOverScreen);
        setMorph(showGameOverScreen && !!document.querySelector("[data-run-end-ready]"));
    }

    return (
        <AnimatePresence>
            {showGameOverScreen && (
                <motion.div
                    className={ui.over_overlay}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <motion.div
                        className={`${ui.over} ${ui.over_split}`}
                        style={lookStyle(difficulty)}
                        data-won={isWin || undefined}
                        data-over-card=""
                        initial={morph ? { scale: 0.985, opacity: 0 } : { scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={morph ? { delay: 0.36, duration: 0.22, ease: "easeOut" } : { type: "spring", stiffness: 140, damping: 18 }}
                    >
                        <div className={ui.over_side}>
                            <span className={ui.mode_pill} data-mode={run.daily ? "daily" : run.mode}>
                                {run.daily ? `Daily Challenge · ${dailyLabel(run.daily)}` : run.mode === "extended" ? `Extended · ${bestOfLabel(difficulty)}` : "Standard"}
                            </span>
                            <span className={`${ui.over_difficulty} ${titleClassOf(difficulty, css)}`}>{difficultyName(difficulty)} Mode</span>
                            <h1 className={ui.over_title}>{isWin ? "You Won! 🎉" : "You Lost! 😢"}</h1>
                            <p className={ui.over_message}>{lines.message}</p>
                            <p className={ui.over_suggestion}>{lines.suggestion}</p>
                            <span className={ui.over_saved}>Saved to your Hall of Fame</span>
                            <div className={ui.over_actions}>
                                {run.daily ? null : (
                                    <button className={css.gamble_button} onClick={restartSameDifficulty}>
                                        Retry Same Difficulty
                                    </button>
                                )}
                                <button className={css.gamble_button} onClick={confirmRestart}>
                                    {run.daily ? "Pick a new run" : "Try New Difficulty"}
                                </button>
                                <button type="button" className={ui.hall_button} onClick={() => setShowHallOfFame(true)}>
                                    Hall of Fame
                                </button>
                                <button
                                    className={css.gamble_button}
                                    onClick={() => {
                                        navigate("/");
                                        confirmRestart();
                                    }}
                                >
                                    Go to Home
                                </button>
                            </div>
                        </div>
                        <div className={ui.over_main}>
                            <span className={ui.section_label}>This run</span>
                            <RunStats run={run} />
                            <span className={ui.section_label}>Points this run</span>
                            <div className={ui.over_graph}>
                                <PointsGraph history={run.history} goal={run.goal} />
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default GameOverScreen;
