import css from "./StatTile.module.css";
import hall from "../../pages/SpecialModePage/hallOfFame/HallCard.module.css";
import cos from "../../pages/SpecialModePage/progress/Cosmetics.module.css";
import gambling from "../../pages/GamblingPage/GamblingPage.module.css";
import { FaFire } from "react-icons/fa6";
import { trCounted } from "../../i18n/translate.js";
import { FlameLook } from "../../pages/SpecialModePage/progress/Cosmetics.jsx";
import { FlameArt } from "../../pages/SpecialModePage/progress/flameArt.jsx";
import { SunDial } from "../../pages/SpecialModePage/progress/DailyStreak.jsx";
import { dailyTierOf } from "../../pages/SpecialModePage/progress/dailyTiers.js";
import { levelFx } from "../../pages/SpecialModePage/progress/progressUi.js";
import { difficultyName } from "../../pages/GamblingPage/logic/config.js";
import { DIFFICULTY_LOOK, titleClassOf } from "../../pages/GamblingPage/logic/look.js";
import { difficultyLookOf, isNothing, lookOf } from "./statLooks.jsx";

const LONG = 11;

export function Tile({ label, value, sub = null, tone, bar = null, dot = null, look = null, vars = null, icon = null, valueClass = "", valueStyle }) {
    const { className, icon: ownIcon, ...looks } = lookOf(look, value, vars);
    const isOn = !!looks["data-look"];
    return (
        <span className={`${hall.stat} ${className}`} data-tone={isOn || (isNothing(value) && tone === "good") ? undefined : tone} {...looks}>
            <span className={hall.stat_label}>{label}</span>
            <span className={hall.stat_value}>
                {isOn ? (icon ?? ownIcon) : null}
                {dot ? <span className={hall.stat_dot} style={{ background: dot }} /> : null}
                <span className={`${css.tile_value} ${valueClass}`} style={valueStyle} data-long={look === "difficulty" && value.length > LONG ? "" : undefined}>{value}</span>
                {sub != null && sub !== "" ? <small>{sub}</small> : null}
            </span>
            {bar != null ? (
                <span className={hall.stat_bar}>
                    <span className={isOn ? css.tile_bar : undefined} style={{ width: `${bar}%` }} />
                </span>
            ) : null}
        </span>
    );
}

export function StreakTile({ flame = null, ...props }) {
    return (
        <Tile
            {...props}
            look="streak"
            icon={
                <span className={`${css.tile_flame} ${cos.still}`} aria-hidden="true">
                    <FlameLook kind={flame} sparks={false}>
                        <span data-lit-fire="">{flame ? <FlameArt kind={flame} /> : <FaFire />}</span>
                    </FlameLook>
                </span>
            }
        />
    );
}

export function DaysTile({ days, ...props }) {
    const { a, b, c } = dailyTierOf(days);
    return <Tile sub={trCounted(days === 1 ? "day" : "days", days)} {...props} look="days" vars={{ "--dt-a": a, "--dt-b": b, "--dt-c": c, "--tint": b, "--tint-2": c }} icon={<SunDial streak={days} size={22} />} />;
}

export function DifficultyTile({ label, difficulty }) {
    return <Tile label={label} {...difficultyLookOf(difficulty)} />;
}

export function LevelTile({ level, ...props }) {
    const { text, palette } = levelFx(level);
    if (!text) return <Tile label="Level" value={level} {...props} />;
    const colors = palette.colors;
    return <Tile label="Level" value={level} {...props} look="level" vars={{ "--tint": colors[Math.floor(colors.length / 2)], "--tint-2": colors.at(-1) }} valueStyle={text} />;
}

export function DifficultyText({ difficulty }) {
    return <b className={titleClassOf(difficulty, gambling)} style={{ color: DIFFICULTY_LOOK[difficulty]?.accent2 }}>{difficultyName(difficulty)}</b>;
}
