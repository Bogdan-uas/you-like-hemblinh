import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./GplEr.module.css";

const TILTS = [-1.1, 0.8, -0.6, 1.2, -0.9, 0.7];

const Poster = ({ side }) => (
    <div className={css.poster} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.poster_paper} aria-hidden="true" />
        <span className={css.poster_paint} aria-hidden="true" />
        <span className={css.poster_rim} aria-hidden="true" />
        <span className={css.tape} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.poster_circle} />
        <ErName team={side.team} className={css.poster_name} />
        <ErScore value={side.score} className={css.poster_score} />
        <svg className={css.tally} viewBox="0 0 176 44" aria-hidden="true">
            {["M14 5 L11 39", "M42 4 L40 40", "M71 6 L67 39", "M100 4 L96 40", "M129 5 L126 39", "M158 4 L154 40"].map((d, i) => (
                <g key={d}>
                    <path d={d} className={css.tally_ghost} />
                    <path d={d} className={css.tally_mark} pathLength="1" data-lit={i < side.lit ? "true" : "false"} />
                </g>
            ))}
        </svg>
    </div>
);

const Strips = ({ view, jump = null }) => (
    <div className={css.strips}>
        <span className={css.axis} data-decided={view.decided ? "true" : "false"} aria-hidden="true" />
        {view.rounds.map((round) => (
            <div
                key={round.label}
                className={css.strip}
                {...jump?.(round)}
                data-side-of={round.side ?? "none"}
                data-next={round.next ? "true" : "false"}
                data-faded={round.faded ? "true" : "false"}
                style={{ ...round.vars, "--tilt": `${TILTS[round.index]}deg` }}
            >
                <span className={css.strip_black} aria-hidden="true" />
                <span className={css.strip_white} aria-hidden="true" />
                <span className={css.strip_paint} aria-hidden="true" />
                <span className={css.strip_circle}>{round.revealed ? <ErCircle team={round.team} className={css.strip_dot} /> : null}</span>
                <span className={css.strip_label}><FitText>{round.label}</FitText></span>
                <span className={css.strip_minis}>{round.revealed ? round.minis : ""}</span>
                {round.clinch ? <span className={css.clinch}>Clinched</span> : null}
            </div>
        ))}
    </div>
);

export const GplErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.wall} aria-hidden="true" />
        <div className={css.stage}>
            <Poster side={view.left} />
            <Strips view={view} jump={jump} />
            <Poster side={view.right} />
        </div>
    </ErFrame>
);

export const GplExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.wall} aria-hidden="true" />
            <div className={css.stage}>
                <Poster side={view.left} />
                <div className={css.middle}>
                    <div className={css.head}>
                        <span className={css.head_paper} aria-hidden="true" />
                        <ErTrophy type={pemType} size={42} className={css.head_trophy} />
                        <span className={css.head_words}>
                            <span className={css.event}>{eventName} {eventNumber}</span>
                            <span className={css.rule}>Extended Rounds | First to {ER_TO_WIN}</span>
                        </span>
                    </div>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <Strips view={view} />
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
                <Poster side={view.right} />
            </div>
        </ErScene>
    );
};
