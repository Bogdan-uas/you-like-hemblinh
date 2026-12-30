import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./CstEr.module.css";

const SLOTS = [0, 1, 2, 3, 4, 5];
const WIRE = "M50 50 L126 134 L202 50 L278 134 L354 50 L430 134 L500 92 L560 92";

const Lane = ({ side, rounds, jump }) => {
    const won = rounds.filter((round) => round.side === side.side);
    return (
        <div className={css.lane} data-side-of={side.side} data-state={side.state} style={side.vars}>
            <div className={css.who}>
                <ErTeamCircle side={side} className={css.who_circle} />
                <ErName team={side.team} className={css.who_name} />
                <ErScore value={side.score} className={css.who_score} />
            </div>
            <div className={css.slots}>
                <svg className={css.wire} viewBox="0 0 480 184" aria-hidden="true">
                    <path d={WIRE} />
                </svg>
                {SLOTS.map((slot) => {
                    const round = won[slot];
                    return (
                        <span key={slot} className={css.slot} {...(round ? jump?.(round) : null)} data-on={round ? "true" : "false"} data-low={slot % 2 ? "true" : "false"} style={{ "--n": slot, "--late": round?.vars["--late"] ?? "0ms" }}>
                            <span className={css.octagon}>
                                <span className={css.octagon_core}>{slot + 1}</span>
                                <span className={css.octagon_fill}>
                                    <span className={css.octagon_minis}>{round?.minis}</span>
                                </span>
                            </span>
                            <span className={css.slot_label}>{round ? <span className={css.slot_word}><FitText>{round.label}</FitText></span> : null}</span>
                        </span>
                    );
                })}
            </div>
        </div>
    );
};

const Race = ({ view, jump = null }) => {
    const champion = view.decided ? view[view.decided] : null;
    return (
        <div className={css.race}>
            <Lane side={view.left} rounds={view.rounds} jump={jump} />
            <div className={css.goal} style={champion?.vars} data-won={champion ? "true" : "false"}>
                <span className={css.goal_glow} aria-hidden="true" />
                <span className={css.goal_ring}>
                    <span className={css.goal_core}>
                        <span className={css.goal_top}>Compared</span>
                        <span className={css.goal_big}>{view.revealed} / {view.total}</span>
                        <span className={css.goal_next}>{view.next?.label ?? ""}</span>
                    </span>
                    <span className={css.goal_fill}>
                        {champion ? <ErCircle team={champion.team} className={css.goal_circle} /> : null}
                        {champion ? <span className={css.goal_word}>Clinched</span> : null}
                    </span>
                </span>
            </div>
            <Lane side={view.right} rounds={view.rounds} jump={jump} />
        </div>
    );
};

export const CstErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.grid} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Race view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const CstExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.grid} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={34} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                <Race view={view} />
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
