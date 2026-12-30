import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FaCaretLeft, FaCaretRight } from "react-icons/fa";
import { EwcWordmark } from "../EwcHud.jsx";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./EwcEr.module.css";

const PUSH = 44;
const PUSH_WON = 170;

const Half = ({ side }) => (
    <div className={css.half} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <ErTeamCircle side={side} className={css.half_circle} />
        <ErName team={side.team} className={css.half_name} />
        <ErScore value={side.score} className={css.half_score} />
        <ErPips lit={side.lit} className={css.half_pips} />
    </div>
);

const pushOf = (view) => {
    const lead = view.left.score - view.right.score;
    return view.decided ? Math.sign(lead) * PUSH_WON : lead * PUSH;
};

const Front = ({ view }) => (
    <>
        <span className={css.black} aria-hidden="true" />
        <div className={css.front} style={{ transform: `translateX(${pushOf(view) / 16}rem)` }} aria-hidden="true">
            <span className={css.white} />
            <span className={css.edge} data-side-of="left" style={view.left.vars} />
            <span className={css.edge} data-side-of="right" style={view.right.vars} />
        </div>
    </>
);

const Board = ({ view, jump = null }) => (
    <>
        <div className={css.halves}>
            <Half side={view.left} />
            <div className={css.badge} style={{ transform: `translateX(${pushOf(view) / 16}rem)` }}>
                <span className={css.badge_top}>Compared</span>
                <span className={css.badge_big}>{view.revealed}/{view.total}</span>
                <span className={css.badge_arrow} data-side-of={view.last?.side ?? "none"}>
                    <FaCaretLeft aria-hidden="true" />
                    <FaCaretRight aria-hidden="true" />
                </span>
            </div>
            <Half side={view.right} />
        </div>
        <div className={css.keys}>
            {view.rounds.map((round) => (
                <div key={round.label} className={css.key} {...jump?.(round)} style={{ ...round.vars, "--n": round.index }} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"}>
                    <span className={css.key_wait} aria-hidden="true" />
                    <span className={css.key_fill} aria-hidden="true" />
                    <span className={css.key_label}><FitText>{round.label}</FitText></span>
                    <span className={css.key_result}>
                        {round.revealed ? <ErCircle team={round.team} className={css.key_circle} /> : null}
                        {round.revealed ? round.minis : ""}
                    </span>
                </div>
            ))}
        </div>
    </>
);

export const EwcErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <div className={css.small}>
            <Front view={view} />
            <div className={css.stage}>
                <Board view={view} jump={jump} />
            </div>
        </div>
    </ErFrame>
);

export const EwcExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <Front view={view} />
            <div className={css.stage}>
                <div className={css.head}>
                    <span className={css.mark}><EwcWordmark className={css.wordmark} /></span>
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds - First to {ER_TO_WIN}</span>
                </div>
                <Board view={view} />
                <div className={css.foot}>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                </div>
            </div>
        </ErScene>
    );
};
