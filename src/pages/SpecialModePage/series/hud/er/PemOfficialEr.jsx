import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./PemOfficialEr.module.css";

const WIDTH = 560;
const HEIGHT = 470;
const RIM = 26;
const FOOT = 336;
const TOP_HALF = 236;
const LOW_HALF = 166;
const GAP = 4;

const halfAt = (y) => TOP_HALF - ((TOP_HALF - LOW_HALF) * (y - RIM)) / (FOOT - RIM);
const xAt = (part, y) => WIDTH / 2 + halfAt(y) * part;
const clipOf = (points) => `polygon(${points.map(([x, y]) => `${((x / WIDTH) * 100).toFixed(2)}% ${((y / HEIGHT) * 100).toFixed(2)}%`).join(", ")})`;

const MIDDLE = (RIM + FOOT) / 2 - 8;
const COLUMNS = [
    [-1, -0.36, -1],
    [-0.36, 0.36, 0],
    [0.36, 1, 1],
];

const PANES = Array.from({ length: 6 }, (_, index) => {
    const [from, to, lean] = COLUMNS[index % 3];
    const high = index > 2;
    const dip = (part) => (Math.abs(part) > 0.9 ? -20 : 14);
    const cut = (part) => MIDDLE + dip(part);
    const y0 = (part) => (high ? RIM : cut(part) + GAP);
    const y1 = (part) => (high ? cut(part) - GAP : FOOT);
    const inset = (part, sign, y) => xAt(part, y) + sign * GAP;
    const corners = [
        [inset(from, 1, y0(from)), y0(from)],
        [inset(to, -1, y0(to)), y0(to)],
        [inset(to, -1, y1(to)), y1(to)],
        [inset(from, 1, y1(from)), y1(from)],
    ];
    const centre = corners.reduce(([x, y], [cx, cy]) => [x + cx / 4, y + cy / 4], [0, 0]);
    const facet = [corners[0], corners[1], [centre[0] + 18, centre[1] - 22]];
    const shade = [corners[2], corners[3], [centre[0] - 14, centre[1] + 26]];
    return {
        clip: clipOf(corners),
        facet: clipOf(facet),
        shade: clipOf(shade),
        spot: { left: `${((centre[0] - lean * (high ? 5 : 7)) / WIDTH) * 100}%`, top: `${(centre[1] / HEIGHT) * 100}%` },
        origin: `${(centre[0] / WIDTH) * 100}% ${(centre[1] / HEIGHT) * 100}%`,
    };
});

const BODY = clipOf([
    [xAt(-1, RIM) - 9, RIM - 6],
    [xAt(1, RIM) + 9, RIM - 6],
    [xAt(1, FOOT) + 8, FOOT + 8],
    [xAt(-1, FOOT) - 8, FOOT + 8],
]);

const Banner = ({ side }) => (
    <div className={css.banner} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.banner_glass} aria-hidden="true" />
        <span className={css.banner_win} aria-hidden="true" />
        <span className={css.banner_rail} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.banner_circle} />
        <ErName team={side.team} className={css.banner_name} />
        <ErScore value={side.score} className={css.banner_score} />
        <ErPips lit={side.lit} className={css.banner_pips} />
    </div>
);

const Cup = ({ view, jump = null }) => (
    <div className={css.cup} style={view.decided ? view[view.decided].vars : undefined} data-decided={view.decided ? "true" : "false"}>
        <span className={css.halo} aria-hidden="true" />
        <span className={css.handle} data-side-of="left" aria-hidden="true" />
        <span className={css.handle} data-side-of="right" aria-hidden="true" />
        <span className={css.body} style={{ clipPath: BODY }} aria-hidden="true" />
        {view.rounds.map((round) => {
            const pane = PANES[round.index];
            return (
                <div key={round.label} className={css.pane} {...jump?.(round)} style={round.vars} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"}>
                    <span className={css.pane_glass} style={{ clipPath: pane.clip }} aria-hidden="true" />
                    <span className={css.pane_wait} style={{ clipPath: pane.clip }} aria-hidden="true" />
                    <span className={css.pane_fill} style={{ transformOrigin: pane.origin }} aria-hidden="true">
                        <span className={css.pane_colour} style={{ clipPath: pane.clip }} />
                        <span className={css.pane_facet} style={{ clipPath: pane.facet }} />
                        <span className={css.pane_shade} style={{ clipPath: pane.shade }} />
                    </span>
                    <span className={css.pane_flash} style={{ clipPath: pane.clip }} aria-hidden="true" />
                    <span className={css.pane_words} style={pane.spot} data-row={round.index > 2 ? "high" : "low"}>
                        <span className={css.pane_label}><FitText>{round.label}</FitText></span>
                        {round.revealed ? (
                            <span className={css.pane_result}>
                                <ErCircle team={round.team} className={css.pane_circle} />
                                {round.minis}
                            </span>
                        ) : null}
                    </span>
                </div>
            );
        })}
        <span className={css.rim} aria-hidden="true" />
        <span className={css.stem} aria-hidden="true" />
        <span className={css.base}>
            <span className={css.base_top}>{view.decided ? "Clinched" : "Compared"}</span>
            <span className={css.base_big}>{view.revealed} / {view.total}</span>
        </span>
    </div>
);

export const PemOfficialErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.backdrop} aria-hidden="true" />
        <div className={css.stage}>
            <Banner side={view.left} />
            <Cup view={view} jump={jump} />
            <Banner side={view.right} />
        </div>
    </ErFrame>
);

export const PemOfficialExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.backdrop} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={40} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds | First to {ER_TO_WIN}</span>
                </div>
                <Banner side={view.left} />
                <Cup view={view} />
                <Banner side={view.right} />
                <div className={css.foot}>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
            </div>
        </ErScene>
    );
};
