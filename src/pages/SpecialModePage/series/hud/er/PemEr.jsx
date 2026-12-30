import { ErCircle, ErFrame, ErName, ErPips, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./PemEr.module.css";

const APOTHEM = 204;
const INNER = 72;
const HALF_TAN = Math.tan(Math.PI / 6);

const at = (radius, turn) => {
    const angle = (turn * Math.PI) / 3;
    return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
};

const wedgePoint = (apothem, edge, turn) => {
    const [x, y] = at(apothem, turn);
    const angle = (turn * Math.PI) / 3;
    const along = apothem * HALF_TAN * edge;
    return [x + Math.cos(angle) * along, y + Math.sin(angle) * along];
};

const GAP = 5;

const wedgeOf = (turn, grow = 0) =>
    [
        wedgePoint(INNER + GAP, -1, turn),
        wedgePoint(APOTHEM + grow, -1, turn),
        wedgePoint(APOTHEM + grow, 1, turn),
        wedgePoint(INNER + GAP, 1, turn),
    ].map(([x, y]) => {
        const [nx, ny] = at(GAP, turn);
        return [x + nx, y + ny];
    });

const BOX = 520;
const polygon = (points) => `polygon(${points.map(([x, y]) => `${(((x + BOX / 2) / BOX) * 100).toFixed(2)}% ${(((y + BOX / 2) / BOX) * 100).toFixed(2)}%`).join(", ")})`;

const WEDGES = Array.from({ length: 6 }, (_, turn) => {
    const points = wedgeOf(turn);
    const [cx, cy] = at((APOTHEM + INNER) / 2 + 16, turn);
    const [lx, ly] = at(APOTHEM + (turn % 3 ? 34 : 19), turn);
    const [ox, oy] = at(INNER, turn);
    const mid = wedgePoint(APOTHEM, 0.18, turn);
    return {
        clip: polygon(points),
        shine: polygon([points[0], points[1], [mid[0], mid[1]]]),
        low: polygon([points[3], points[2], [mid[0], mid[1]]]),
        spot: { left: `${50 + (cx / BOX) * 100}%`, top: `${50 + (cy / BOX) * 100}%` },
        label: { left: `${50 + (lx / BOX) * 100}%`, top: `${50 + (ly / BOX) * 100}%` },
        origin: `${50 + (ox / BOX) * 100}% ${50 + (oy / BOX) * 100}%`,
        align: turn === 0 || turn === 3 ? "middle" : turn < 3 ? "right" : "left",
    };
});

const CORE = polygon(Array.from({ length: 6 }, (_, turn) => wedgePoint(INNER - 6, -1, turn)));

const Side = ({ side }) => (
    <div className={css.side} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.side_glow} aria-hidden="true" />
        <span className={css.side_panel} aria-hidden="true" />
        <span className={css.side_win} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.side_circle} />
        <ErName team={side.team} className={css.side_name} />
        <ErScore value={side.score} className={css.side_score} />
        <ErPips lit={side.lit} className={css.side_pips} />
    </div>
);

const Gem = ({ view, jump = null }) => (
    <>
        <Side side={view.left} />
        <div className={css.gem} style={view.decided ? view[view.decided].vars : undefined} data-decided={view.decided ? "true" : "false"}>
            <span className={css.gem_glow} aria-hidden="true" />
            {view.rounds.map((round) => {
                const wedge = WEDGES[round.index];
                return (
                    <div key={round.label} className={css.wedge} style={round.vars} {...jump?.(round)} data-on={round.revealed ? "true" : "false"} data-next={round.next ? "true" : "false"} data-faded={round.faded ? "true" : "false"} data-clinch={round.clinch ? "true" : "false"}>
                        <span className={css.wedge_base} style={{ clipPath: wedge.clip }} aria-hidden="true" />
                        <span className={css.wedge_next} style={{ clipPath: wedge.clip }} aria-hidden="true" />
                        <span className={css.wedge_fill} style={{ transformOrigin: wedge.origin }} aria-hidden="true">
                            <span className={css.wedge_colour} style={{ clipPath: wedge.clip }} />
                            <span className={css.wedge_shine} style={{ clipPath: wedge.shine }} />
                            <span className={css.wedge_low} style={{ clipPath: wedge.low }} />
                        </span>
                        <span className={css.wedge_flash} style={{ clipPath: wedge.clip }} aria-hidden="true" />
                        <span className={css.wedge_body} style={wedge.spot}>
                            {round.revealed ? <ErCircle team={round.team} className={css.wedge_circle} /> : null}
                            {round.revealed ? <span className={css.wedge_minis}>{round.minis}</span> : null}
                        </span>
                        <span className={css.wedge_label} style={wedge.label} data-align={wedge.align}>
                            <span className={css.wedge_word}><FitText>{round.label}</FitText></span>
                        </span>
                    </div>
                );
            })}
            <span className={css.core} style={{ clipPath: CORE }}>
                <span className={css.core_top}>{view.decided ? "Clinched" : "Compared"}</span>
                <span className={css.core_big}>{view.revealed} / {view.total}</span>
            </span>
        </div>
        <Side side={view.right} />
    </>
);

export const PemErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.backdrop} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Gem view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const PemExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.backdrop} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <div className={css.head_line}>
                        <ErTrophy type={pemType} size={34} />
                        <span className={css.event}>{eventName} {eventNumber}</span>
                        <span className={css.rule}>Extended Rounds | First to {ER_TO_WIN}</span>
                    </div>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                </div>
                <Gem view={view} />
                <div className={css.foot}>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
            </div>
        </ErScene>
    );
};
