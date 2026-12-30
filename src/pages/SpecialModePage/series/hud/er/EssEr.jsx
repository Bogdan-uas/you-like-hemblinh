import { FaStar } from "react-icons/fa";
import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./EssEr.module.css";

const LAMP_GAP = 192;
const TARGET_X = 372;
const DROP = 330;

const aimOf = (index, side) => {
    const x = (index - 2.5) * LAMP_GAP;
    const target = side === "left" ? -TARGET_X : side === "right" ? TARGET_X : x;
    return { turn: (-Math.atan2(target - x, DROP) * 180) / Math.PI, reach: Math.hypot(target - x, DROP) + 40 };
};

const Podium = ({ side }) => (
    <div className={css.podium} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.pool} style={{ opacity: 0.12 + side.lit * 0.146 }} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.podium_circle} />
        <div className={css.block}>
            <span className={css.block_win} aria-hidden="true" />
            <ErName team={side.team} className={css.block_name} />
            <ErScore value={side.score} className={css.block_score} />
            <span className={css.stars}>
                {[0, 1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={css.star} data-lit={star < side.lit ? "true" : "false"}>
                        <FaStar aria-hidden="true" />
                        <FaStar aria-hidden="true" className={css.star_on} />
                    </span>
                ))}
            </span>
        </div>
    </div>
);

const Truss = ({ view, jump = null }) => (
    <div className={css.truss}>
        <span className={css.truss_bars} aria-hidden="true" />
        {view.rounds.map((round) => {
            const aim = aimOf(round.index, round.side);
            return (
                <div key={round.label} className={css.lamp} {...jump?.(round)} style={{ ...round.vars, "--n": round.index }} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"} data-clinch={round.clinch ? "true" : "false"}>
                    <span className={css.plate}>
                        <span className={css.plate_label}><FitText>{round.label}</FitText></span>
                        <span className={css.plate_result}>
                            {round.revealed ? <ErCircle team={round.team} className={css.plate_circle} /> : null}
                            {round.revealed ? <span className={css.plate_minis}>{round.minis}</span> : null}
                        </span>
                    </span>
                    <span className={css.head_turn} style={{ transform: `rotate(${aim.turn}deg)` }} aria-hidden="true">
                        <span className={css.beam} style={{ height: aim.reach }} />
                        <span className={css.fixture}>
                            <span className={css.lens} />
                        </span>
                    </span>
                </div>
            );
        })}
    </div>
);

const Count = ({ view }) => (
    <>
        <span className={css.count}>{view.revealed} / {view.total}</span>
        <span className={css.count_label}>Compared</span>
    </>
);

export const EssErTrack = ({ view, jump, official = false }) => (
    <ErFrame className={css.scene} data-official={official ? "true" : "false"}>
        <span className={css.hall} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Truss view={view} jump={jump} />
            <div className={css.floor}>
                <Podium side={view.left} />
                <div className={css.middle}>
                    <Count view={view} />
                </div>
                <Podium side={view.right} />
            </div>
        </div>
    </ErFrame>
);

export const EssExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType, mark = "ECL", official = false }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene} data-official={official ? "true" : "false"}>
            <span className={css.hall} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    {official ? <ErTrophy type={pemType} size={34} /> : <span className={css.mark}>{mark}</span>}
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Truss view={view} />
                <div className={css.floor}>
                    <Podium side={view.left} />
                    <div className={css.middle}>
                        <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                        <Count view={view} />
                    </div>
                    <Podium side={view.right} />
                </div>
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
