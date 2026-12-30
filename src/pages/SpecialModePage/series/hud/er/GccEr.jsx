import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./GccEr.module.css";

const Flank = ({ side }) => (
    <div className={css.flank} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.flank_who}>
            <ErTeamCircle side={side} className={css.flank_circle} />
            <ErName team={side.team} className={css.flank_name} />
        </span>
        <ErScore value={side.score} className={css.flank_score} />
        <ErPips lit={side.lit} className={css.flank_pips} />
    </div>
);

const Arm = ({ side, round }) => {
    const won = round.side === side;
    return (
        <span className={css.arm} data-arm={side} data-won={won ? "true" : "false"}>
            <span className={css.arm_base} />
            <span className={css.arm_wait} />
            <span className={css.arm_fill} />
        </span>
    );
};

const Ladder = ({ view, jump = null }) => (
    <>
        <Flank side={view.left} />
        <div className={css.ladder}>
            {view.rounds.map((round) => (
                <div key={round.label} className={css.step} {...jump?.(round)} style={{ ...round.vars, "--n": round.index }} data-next={round.next ? "true" : "false"} data-on={round.side ?? "none"} data-faded={round.faded ? "true" : "false"}>
                    <Arm side="left" round={round} />
                    <Arm side="right" round={round} />
                    <span className={css.mark} data-at={round.side ?? "none"}>
                        {round.revealed ? <ErCircle team={round.team} className={css.mark_circle} /> : null}
                        <span className={css.mark_minis}>{round.revealed ? round.minis : ""}</span>
                    </span>
                    <span className={css.tag}><FitText>{round.label}</FitText></span>
                </div>
            ))}
        </div>
        <Flank side={view.right} />
    </>
);

export const GccErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.floor} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Ladder view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const GccExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.floor} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={34} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Ladder view={view} />
                <div className={css.foot}>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
            </div>
        </ErScene>
    );
};
