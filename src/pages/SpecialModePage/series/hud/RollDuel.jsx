import css from "./RollDuel.module.css";
import { DuelSign } from "./DuelSign.jsx";
import { FitText } from "./FitText.jsx";

const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export function RollDuel({ hud, official = null, sides, winner }) {
    return (
        <div className={css.duel} data-hud={hud} data-official={official || undefined}>
            {sides.map((side) => (
                <div
                    key={side.side}
                    className={css.side}
                    data-side={side.side}
                    data-result={side.good === true ? "win" : side.good === false ? "loss" : "tie"}
                    style={{ "--team": side.team?.color ?? "#8b909e" }}
                >
                    <span className={css.name}>
                        <span className={css.name_text}>{side.team?.name}</span>
                    </span>
                    <span className={css.value}>{side.value.toFixed(2)}</span>
                    <span className={css.caption}><FitText>{lowerFirst(side.caption)}</FitText></span>
                </div>
            ))}
            <span className={css.mid} data-winner={winner} aria-hidden="true">
                <span className={css.mid_mark}>
                    <DuelSign winner={winner} />
                </span>
            </span>
        </div>
    );
}
