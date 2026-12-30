import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./SwcEr.module.css";

const SLOTS = [0, 1, 2, 3, 4, 5];
const BOLT = "M62 0 L30 46 L50 50 L14 104 L38 108 L20 160";

const Draft = ({ side, rounds, jump = null }) => {
    const picks = rounds.filter((round) => round.side === side.side);
    return (
        <div className={css.draft} data-side-of={side.side} data-state={side.state} style={side.vars}>
            <div className={css.banner}>
                <span className={css.banner_win} aria-hidden="true" />
                <span className={css.banner_edge} aria-hidden="true" />
                <ErTeamCircle side={side} className={css.banner_circle} />
                <ErName team={side.team} className={css.banner_name} />
                <ErScore value={side.score} className={css.banner_score} />
            </div>
            {SLOTS.map((slot) => {
                const round = picks[slot];
                return (
                    <div key={slot} className={css.slot} style={{ "--late": round?.vars["--late"] ?? "0ms" }}>
                        <span className={css.slot_empty}>{slot + 1}</span>
                        {round ? (
                            <span className={css.pick} {...jump?.(round)}>
                                <span className={css.pick_flash} aria-hidden="true" />
                                <span className={css.pick_label}><FitText>{round.label}</FitText></span>
                                <span className={css.pick_minis}>{round.minis}</span>
                            </span>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
};

const Cards = ({ view, jump = null }) => (
    <div className={css.cards}>
        {view.rounds.map((round) => (
            <div key={round.label} className={css.card} {...jump?.(round)} style={{ ...round.vars, "--n": round.index }} data-on={round.side ?? "none"} data-next={round.next ? "true" : "false"}>
                <span className={css.card_wait} aria-hidden="true" />
                <span className={css.card_label}><FitText>{round.label}</FitText></span>
                <span className={css.card_middle}>
                    <span className={css.card_number}>{round.index + 1}</span>
                    {round.revealed ? (
                        <span className={css.card_owner}>
                            <ErCircle team={round.team} className={css.card_circle} />
                        </span>
                    ) : null}
                </span>
                {round.revealed ? (
                    <svg className={css.bolt} viewBox="0 0 80 160" aria-hidden="true">
                        <path d={BOLT} className={css.bolt_glow} />
                        <path d={BOLT} className={css.bolt_core} />
                    </svg>
                ) : null}
            </div>
        ))}
    </div>
);

export const SwcErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.sky} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Draft side={view.left} rounds={view.rounds} jump={jump} />
            <div className={css.pool}>
                <Cards view={view} jump={jump} />
            </div>
            <Draft side={view.right} rounds={view.rounds} jump={jump} />
        </div>
    </ErFrame>
);

export const SwcExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.sky} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={38} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Draft side={view.left} rounds={view.rounds} />
                <div className={css.pool}>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <Cards view={view} />
                    <span className={css.count}>
                        <span className={css.count_label}>Compared</span> <span className={css.count_big}>{view.revealed} / {view.total}</span>
                    </span>
                </div>
                <Draft side={view.right} rounds={view.rounds} />
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
