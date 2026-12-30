// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./PgxEr.module.css";

const CELLS = [5, 4, 3, 2, 1, 0];
const FLIP = [0.3, 0.9, 0.3, 1];

const Battery = ({ side }) => (
    <div className={css.battery} data-state={side.state} style={side.vars}>
        <span className={css.battery_who}>
            <ErTeamCircle side={side} className={css.battery_circle} />
            <ErName team={side.team} className={css.battery_name} />
        </span>
        <span className={css.cells}>
            <span className={css.cells_glow} style={{ opacity: side.lit * 0.134 }} aria-hidden="true" />
            {CELLS.map((cell) => (
                <span key={cell} className={css.cell} data-lit={cell < side.lit ? "true" : "false"}>
                    <span className={css.cell_fill} />
                    <span className={css.cell_flash} />
                </span>
            ))}
            <ErScore value={side.score} className={css.battery_score} />
        </span>
    </div>
);

const faceOf = (view) => {
    const { status, last } = view;
    if (status.key === "won") return { key: "won", kind: "won", label: status.label, text: status.text, team: view.winner, vars: status.vars, big: `${view.left.score} : ${view.right.score}` };
    if (status.key === "tied") return { key: "tied", kind: "note", label: status.label, text: status.text, big: `${view.left.score} : ${view.right.score}` };
    if (status.team && last) return { key: status.key, kind: "round", label: status.label, text: status.text, team: last.team, vars: last.vars, big: last.minis ? last.minis.replace(":", " : ") : "" };
    return { key: status.key, kind: "note", label: status.label, text: status.text, big: "ER" };
};

const Screen = ({ view, jump = null }) => {
    const face = faceOf(view);
    return (
        <>
            <div className={css.deck} aria-live="polite">
                <span className={css.deck_back} aria-hidden="true" />
                <AnimatePresence initial={false}>
                    <motion.div
                        key={face.key}
                        className={css.card}
                        data-kind={face.kind}
                        style={face.vars}
                        initial={{ transform: "perspective(1100px) rotateX(-92deg)" }}
                        animate={{ transform: "perspective(1100px) rotateX(0deg)", transition: { duration: 0.42, delay: 0.24, ease: FLIP } }}
                        exit={{ transform: "perspective(1100px) rotateX(92deg)", transition: { duration: 0.24, ease: [0.6, 0, 0.9, 0.5] } }}
                    >
                        <span className={css.card_tint} aria-hidden="true" />
                        <span className={css.card_label}><FitText>{face.label}</FitText></span>
                        <span className={css.card_middle}>
                            {face.team ? <ErCircle team={face.team} className={css.card_circle} /> : null}
                            <span className={css.card_big}>{face.big}</span>
                        </span>
                        <span className={css.card_text}><FitText>{face.text}</FitText></span>
                    </motion.div>
                </AnimatePresence>
            </div>
            <div className={css.rail}>
                <span className={css.rail_line} aria-hidden="true">
                    <span className={css.rail_run} style={{ transform: `scaleX(${Math.max(0, view.revealed - 1) / (view.total - 1)})` }} />
                </span>
                {view.rounds.map((round) => (
                    <span key={round.label} className={css.stop} {...jump?.(round)} style={round.vars} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"}>
                        <span className={css.stop_dot}>
                            <span className={css.stop_fill} />
                        </span>
                        <span className={css.stop_label}><FitText>{round.label}</FitText></span>
                        <span className={css.stop_minis}>{round.revealed ? round.minis : ""}</span>
                    </span>
                ))}
            </div>
        </>
    );
};

export const PgxErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.glow} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Battery side={view.left} />
            <div className={css.screen}>
                <Screen view={view} jump={jump} />
            </div>
            <Battery side={view.right} />
        </div>
    </ErFrame>
);

export const PgxExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.glow} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={36} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Battery side={view.left} />
                <div className={css.screen}>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <Screen view={view} />
                </div>
                <Battery side={view.right} />
            </div>
        </ErScene>
    );
};
