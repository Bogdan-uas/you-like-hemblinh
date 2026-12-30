import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./SwcOfficialEr.module.css";

const WIDTH = 1240;
const HEIGHT = 452;
const TOP = 62;
const ROW = 62;
const REACH = 54;
const ROOM = 200;
const TIP = "M12 0 L2 15 L9 15 L6 28 L18 11 L11 11 L15 0 Z";

const xOf = (round) => {
    const lead = round ? round.tallyLeft - round.tallyRight : 0;
    const size = Math.abs(lead);
    return WIDTH / 2 - Math.sign(lead) * (Math.min(size, 4) * REACH + Math.max(0, size - 4) * 10);
};

const boltOf = (x0, y0, x1, y1) => {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const s = Math.sign(dx) || 1;
    return `M${x0} ${y0} L${x0 + dx * 0.62 + s * 12} ${y0 + dy * 0.4} L${x0 + dx * 0.3} ${y0 + dy * 0.52} L${x1} ${y1}`;
};

const strikeOf = (x0, y0, x1, y1) => {
    const dx = x1 - x0;
    return `M${x0} ${y0} L${x0 + dx * 0.36} ${y0 - 34} L${x0 + dx * 0.32} ${y0 - 10} L${x0 + dx * 0.7} ${y0 - 46} L${x0 + dx * 0.66} ${y0 - 22} L${x1} ${y1}`;
};

const LAYERS = ["glow", "colour", "core"];

const Rock = ({ side }) => (
    <div className={css.rock} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.rock_slab} aria-hidden="true" />
        <span className={css.rock_win} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.rock_circle} />
        <ErName team={side.team} className={css.rock_name} />
        <ErScore value={side.score} className={css.rock_score} />
        <span className={css.rock_charge}>
            {Array.from({ length: 6 }, (_, i) => (
                <svg key={i} viewBox="0 0 20 28" data-lit={i < side.score ? "true" : "false"} aria-hidden="true">
                    <path d={TIP} />
                </svg>
            ))}
        </span>
    </div>
);

const Storm = ({ view, jump = null }) => {
    const { rounds, last } = view;
    const end = xOf(rounds[rounds.length - 1]);
    const tip = xOf(last);
    const bottom = TOP + ROW * rounds.length;
    const target = view.decided === "left" ? 322 : WIDTH - 322;
    return (
        <div className={css.storm}>
            <span className={css.source}>
                <span className={css.source_flash} data-n={view.revealed % 2} aria-hidden="true" />
                <span className={css.source_word}>Compared</span>
                <span className={css.source_count}>{view.revealed} / {view.total}</span>
            </span>
            <Rock side={view.left} />
            <Rock side={view.right} />
            <svg className={css.sky_map} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
                {LAYERS.map((layer) => (
                    <g key={layer} className={css[layer]}>
                        {rounds.map((round, i) => round.revealed ? (
                            <path
                                key={round.label}
                                d={boltOf(xOf(rounds[i - 1]), TOP + ROW * i, xOf(round), TOP + ROW * (i + 1))}
                                className={css.segment}
                                style={round.vars}
                                data-faded={round.faded ? "true" : "false"}
                            />
                        ) : null)}
                        {view.decided ? (
                            <path d={strikeOf(end, bottom, target, bottom - 58)} className={css.strike} style={view[view.decided].vars} />
                        ) : null}
                    </g>
                ))}
            </svg>
            {rounds.map((round, i) => {
                const from = xOf(rounds[i - 1]);
                const to = xOf(round);
                const away = round.side === "left" ? 1 : -1;
                const middle = (from + to) / 2;
                const flip = Math.abs(middle + away * 124 - WIDTH / 2) > ROOM ? -1 : 1;
                const x = round.revealed ? middle + away * flip * 124 : tip;
                return (
                    <div key={round.label} className={css.sign} {...jump?.(round)} style={{ ...round.vars, top: `${(TOP + ROW * (i + 0.5)) / 16}rem`, transform: `translateX(${(x - WIDTH / 2) / 16}rem)` }} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"}>
                        <span className={css.sign_plate}>
                            {round.revealed ? <ErCircle team={round.team} className={css.sign_circle} /> : null}
                            <span className={css.sign_label}><FitText>{round.label}</FitText></span>
                            {round.revealed ? <span className={css.sign_minis}>{round.minis}</span> : null}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

export const SwcOfficialErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.night} aria-hidden="true" />
        <div className={css.stage}>
            <Storm view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const SwcOfficialExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.night} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={42} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Storm view={view} />
                <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
