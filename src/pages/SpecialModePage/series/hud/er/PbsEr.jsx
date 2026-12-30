import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { BlastCoins, BlastFluid } from "../BlastFluid.jsx";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./PbsEr.module.css";

const Side = ({ side }) => (
    <div className={css.side} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.side_win} aria-hidden="true" />
        <span className={css.side_edge} aria-hidden="true" />
        <ErName team={side.team} className={css.side_name} />
        <ErTeamCircle side={side} className={css.side_circle} />
        <span className={css.side_points}>
            <ErPips lit={side.lit} className={css.side_pips} />
            <ErScore value={side.score} className={css.side_score} />
        </span>
    </div>
);

const Blinds = ({ view, jump = null }) => (
    <div className={css.blinds}>
        {view.rounds.map((round) => (
            <div key={round.label} className={css.blind} {...jump?.(round)} style={{ ...round.vars, "--n": round.index }} data-from={round.side ?? "none"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"}>
                <span className={css.blind_wait} aria-hidden="true" />
                <span className={css.blind_fill} aria-hidden="true" />
                <span className={css.blind_top}>
                    <span className={css.blind_label}><FitText>{round.label}</FitText></span>
                    <span className={css.blind_minis}>{round.revealed ? round.minis : ""}</span>
                </span>
                <span className={css.blind_low}>
                    {round.revealed ? (
                        <>
                            <ErCircle team={round.team} className={css.blind_circle} />
                            <ErName team={round.team} className={css.blind_name} />
                        </>
                    ) : (
                        <span className={css.blind_number}>{round.index + 1}</span>
                    )}
                </span>
            </div>
        ))}
    </div>
);

const Bar = ({ view }) => (
    <div className={css.bar}>
        <Side side={view.left} />
        <div className={css.centre}>
            <span className={css.centre_top}>Compared</span>
            <span className={css.centre_big}>{view.revealed} / {view.total}</span>
        </div>
        <Side side={view.right} />
    </div>
);

export const PbsErTrack = ({ view, jump }) => (
    <ErFrame className={`${css.scene} ${css.small}`}>
        <Blinds view={view} jump={jump} />
        <div className={css.stage}>
            <Bar view={view} />
        </div>
    </ErFrame>
);

export const PbsExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <BlastFluid calm />
            {pemType === "pbs" ? <BlastCoins /> : null}
            <Blinds view={view} />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={30} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds - First to {ER_TO_WIN}</span>
                </div>
                <Bar view={view} />
                <div className={css.under}>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
                <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
            </div>
        </ErScene>
    );
};
