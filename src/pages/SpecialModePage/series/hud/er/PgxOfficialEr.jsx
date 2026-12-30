import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./PgxOfficialEr.module.css";

const BANDS = [0, 1, 2, 3, 4, 5];

const Wing = ({ side }) => (
    <div className={css.wing} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.wing_slab} aria-hidden="true" />
        <span className={css.wing_win} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.wing_circle} />
        <ErName team={side.team} className={css.wing_name} />
        <ErScore value={side.score} className={css.wing_score} />
    </div>
);

const Half = ({ side, rounds, jump }) => {
    const won = rounds.filter((round) => round.side === side.side);
    return (
        <div className={css.half} data-side-of={side.side} data-state={side.state} style={side.vars}>
            {BANDS.map((band) => {
                const round = won[band];
                return (
                    <span key={band} className={css.band} {...(round ? jump?.(round) : null)} data-on={round ? "true" : "false"} style={{ "--band": band, "--late": round?.vars["--late"] ?? "0ms" }}>
                        <span className={css.band_back}>{band + 1}</span>
                        <span className={css.band_face}>
                            {round ? (
                                <span className={css.band_words}>
                                    <span className={css.band_label}><FitText>{round.label}</FitText></span>
                                    <span className={css.band_minis}>{round.minis}</span>
                                </span>
                            ) : null}
                        </span>
                        <span className={css.band_glint} aria-hidden="true" />
                    </span>
                );
            })}
        </div>
    );
};

const Shield = ({ view, jump = null }) => {
    const champion = view.decided ? view[view.decided] : null;
    return (
        <div className={css.shield} style={champion?.vars} data-decided={champion ? "true" : "false"}>
            <span className={css.aura} aria-hidden="true" />
            <span className={css.rim} aria-hidden="true" />
            <div className={css.plate}>
                <Half side={view.left} rounds={view.rounds} jump={jump} />
                <Half side={view.right} rounds={view.rounds} jump={jump} />
                <span className={css.spine} aria-hidden="true" />
                <span className={css.sweep} aria-hidden="true" />
            </div>
            <span className={css.boss}>
                <span className={css.boss_count}>
                    <span className={css.boss_big}>{view.revealed}/{view.total}</span>
                </span>
                {champion ? <ErCircle team={champion.team} className={css.boss_circle} /> : null}
            </span>
        </div>
    );
};

export const PgxOfficialErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.hall} aria-hidden="true" />
        <div className={css.stage}>
            <Wing side={view.left} />
            <Shield view={view} jump={jump} />
            <Wing side={view.right} />
        </div>
    </ErFrame>
);

export const PgxOfficialExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.hall} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={40} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Wing side={view.left} />
                <Shield view={view} />
                <Wing side={view.right} />
                <div className={css.foot}>
                    <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                    <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
                </div>
            </div>
        </ErScene>
    );
};
