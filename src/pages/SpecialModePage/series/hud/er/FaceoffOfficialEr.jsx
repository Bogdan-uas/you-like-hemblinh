import { ErCircle, ErFrame, ErName, ErScene, ErScore, ErStatus, ErTeamCircle, ErTrophy } from "./erKit.jsx";
import { erViewOf } from "./erView.js";
import { FitText } from "../FitText.jsx";
import { ER_TO_WIN } from "../hudFlow.js";
import css from "./FaceoffOfficialEr.module.css";

const FEATHERS = [
    { top: 258, turn: 3, length: 384 },
    { top: 208, turn: 0, length: 408 },
    { top: 158, turn: -3, length: 430 },
    { top: 108, turn: -6, length: 450 },
    { top: 58, turn: -8.5, length: 468 },
    { top: 8, turn: -11, length: 484 },
];

const Wing = ({ side, rounds, jump }) => {
    const won = rounds.filter((round) => round.side === side.side);
    const mirror = side.side === "left" ? -1 : 1;
    return (
        <div className={css.wing} data-side-of={side.side} data-state={side.state} style={side.vars}>
            {FEATHERS.map((feather, i) => {
                const round = won[i];
                return (
                    <span
                        key={feather.top}
                        className={css.feather}
                        {...(round ? jump?.(round) : null)}
                        data-on={round ? "true" : "false"}
                        style={{ top: feather.top, width: feather.length, rotate: `${feather.turn * mirror}deg`, "--n": i, "--late": round?.vars["--late"] ?? "0ms" }}
                    >
                        <span className={css.feather_back} aria-hidden="true" />
                        <span className={css.feather_clip} aria-hidden="true">
                            <span className={css.feather_fill} />
                            <span className={css.feather_shine} />
                        </span>
                        {round ? (
                            <span className={css.feather_words}>
                                <span className={css.feather_minis}>{round.minis}</span>
                                <span className={css.feather_label}><FitText>{round.label}</FitText></span>
                            </span>
                        ) : null}
                    </span>
                );
            })}
        </div>
    );
};

const Plate = ({ side }) => (
    <div className={css.plate} data-side-of={side.side} data-state={side.state} style={side.vars}>
        <span className={css.plate_carbon} aria-hidden="true" />
        <span className={css.plate_win} aria-hidden="true" />
        <span className={css.plate_blade} aria-hidden="true" />
        <ErTeamCircle side={side} className={css.plate_circle} />
        <ErName team={side.team} className={css.plate_name} />
        <ErScore value={side.score} className={css.plate_score} />
    </div>
);

const Emblem = ({ view, jump = null }) => {
    const champion = view.decided ? view[view.decided] : null;
    return (
        <div className={css.emblem}>
            <Wing side={view.left} rounds={view.rounds} jump={jump} />
            <Wing side={view.right} rounds={view.rounds} jump={jump} />
            <div className={css.core} style={champion?.vars} data-won={champion ? "true" : "false"}>
                <span className={css.core_glow} aria-hidden="true" />
                <span className={css.core_rim} aria-hidden="true" />
                <span className={css.core_face}>
                    <span className={css.core_top}>Compared</span>
                    <span className={css.core_big}>{view.revealed}/{view.total}</span>
                    <span className={css.core_next}>{view.next ? <FitText>{view.next.label}</FitText> : null}</span>
                </span>
                <span className={css.core_win}>
                    {champion ? <ErCircle team={champion.team} className={css.core_circle} /> : null}
                    {champion ? <span className={css.core_word}>Clinched</span> : null}
                </span>
            </div>
            <Plate side={view.left} />
            <Plate side={view.right} />
        </div>
    );
};

export const FaceoffOfficialErTrack = ({ view, jump }) => (
    <ErFrame className={css.scene}>
        <span className={css.arena} aria-hidden="true" />
        <div className={`${css.stage} ${css.small}`}>
            <Emblem view={view} jump={jump} />
        </div>
    </ErFrame>
);

export const FaceoffOfficialExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const view = erViewOf({ seriesState, details, setsToWin });
    return (
        <ErScene className={css.scene}>
            <span className={css.arena} aria-hidden="true" />
            <div className={css.stage}>
                <div className={css.head}>
                    <ErTrophy type={pemType} size={40} />
                    <span className={css.event}>{eventName} {eventNumber}</span>
                    <span className={css.rule}>Extended Rounds · First to {ER_TO_WIN}</span>
                </div>
                <Emblem view={view} />
                <span className={css.still}>Still {view.tiedAt[0]}-{view.tiedAt[1]} after Quadruple Overtime</span>
                <ErStatus status={view.status} className={css.status} labelClass={css.status_label} textClass={css.status_text} />
            </div>
        </ErScene>
    );
};
