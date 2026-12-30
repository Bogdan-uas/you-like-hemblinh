import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./FaceoffEr.module.css";

const STEP = 30;
const HALF = 176;
const COLUMN = 172;

const heightOf = (lead) => {
    const size = Math.abs(lead);
    return Math.sign(lead) * (Math.min(size, 4) * STEP + Math.max(0, size - 4) * 3);
};

const Card = ({ side }) => (
    <div className={css.card} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.card_edge} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.card_circle} />
        <span className={css.card_words}>
            <ErName team={side.team} className={css.card_name} />
            <ErPips lit={side.lit} className={css.card_pips} />
        </span>
        <ErScore value={side.score} className={css.card_score} />
    </div>
);

const leadAt = (round) => round.tallyLeft - round.tallyRight;

const Chart = ({ view, jump = null }) => (
    <div className={css.chart}>
        <span className={css.zone} data-side-of="left" style={view.left.vars}>
            <ErName team={view.left.team} className={css.zone_name} />
        </span>
        <span className={css.zone} data-side-of="right" style={view.right.vars}>
            <ErName team={view.right.team} className={css.zone_name} />
        </span>
        <span className={css.lines} aria-hidden="true" />
        <span className={css.zero} aria-hidden="true" />
        <span className={css.start}>{view.tiedAt[0]}-{view.tiedAt[1]}</span>
        {view.rounds.map((round, i) => {
            const from = i ? leadAt(view.rounds[i - 1]) : 0;
            const to = leadAt(round);
            const [y0, y1] = [HALF - heightOf(from), HALF - heightOf(to)];
            const area = from + to > 0 ? view.left : view.right;
            return (
                <div key={round.label} className={css.column} {...jump?.(round)} style={{ ...round.vars, "--n": i }} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"} data-clinch={round.clinch ? "true" : "false"}>
                    <span className={css.column_wait} aria-hidden="true" />
                    <span className={css.reveal} aria-hidden="true">
                        <span className={css.reveal_back}>
                            {round.revealed ? (
                                <svg className={css.segment} viewBox={`0 0 ${COLUMN} ${HALF * 2}`} preserveAspectRatio="none">
                                    <path d={`M0 ${HALF} L0 ${y0} L${COLUMN} ${y1} L${COLUMN} ${HALF} Z`} fill={area.vars["--team"]} fillOpacity="0.3" />
                                    <path d={`M0 ${y0} L${COLUMN} ${y1}`} className={css.segment_line} />
                                </svg>
                            ) : null}
                        </span>
                    </span>
                    {round.revealed ? (
                        <span className={css.point} style={{ top: `${(y1 / (HALF * 2)) * 100}%` }} data-up={round.side === "left" ? "true" : "false"}>
                            <ErCircle team={round.team} className={css.point_circle} />
                            <span className={css.point_minis}>{round.minis}</span>
                        </span>
                    ) : null}
                    <span className={css.tick}>
                        <span className={css.tick_word}><FitText>{round.label}</FitText></span>
                    </span>
                </div>
            );
        })}
    </div>
);

export const FaceoffErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.backdrop} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <div className={css.top}>
                <Card side={view.left} />
                <div className={css.head}>
                    <span className={css.rule}>Extended Rounds</span>
                </div>
                <Card side={view.right} />
            </div>
            <Chart view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const FaceoffExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.backdrop} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.top}>
                    <Card side={view.left} />
                    <div className={css.head}>
                        <ErTrophy type={pemType} size={34} />
                        <span className={css.event}>{eventName} {eventNumber}</span>
                        <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                    </div>
                    <Card side={view.right} />
                </div>
                <Chart view={view} />
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
