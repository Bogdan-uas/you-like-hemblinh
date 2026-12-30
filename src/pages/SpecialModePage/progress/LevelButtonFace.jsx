import css from "./Progress.module.css";
import { FrameDecor, PantheonCrown } from "./Cosmetics.jsx";
import { LookNumber } from "./LookNumber.jsx";
import { annivTint, useHats, useLightLevels, usePantheon, useWorn } from "./cosmeticLooks.js";
import { HolidayHat } from "./HolidayHat.jsx";
import { LevelButtonMedal } from "./LevelButtonMedal.jsx";
import { LevelNumber } from "./ProgressParts.jsx";
import { levelFx, useLevelOf } from "./progressUi.js";

export function LevelButtonFace({ xpMV, quiet = false }) {
    const level = useLevelOf(xpMV);
    const fx = levelFx(level);
    const levelTint = annivTint(fx);
    const worn = useWorn();
    const hats = useHats();
    const pantheon = usePantheon();
    const light = useLightLevels();
    const digits = level >= 10000 ? css.button_level_d5 : level >= 1000 ? css.button_level_d4 : level >= 100 ? css.button_level_d3 : "";
    return (
        <>
            <LevelButtonMedal xpMV={xpMV} theme={worn.levelUp} frame={worn.frame} pantheon={pantheon} quiet={quiet} light={light}>
                <span className={css.button_lv}>LVL</span>
                {worn.number ? (
                    <LookNumber level={level} look={worn.number} tint={levelTint} className={`${css.button_level} ${digits}`} />
                ) : (
                    <LevelNumber level={level} className={`${css.button_level} ${digits}`} sparkles={false} deep={light} />
                )}
            </LevelButtonMedal>
            <FrameDecor kind={worn.frame} tint={levelTint} top={pantheon || fx.rank >= 2} sides={worn.frame === "laurel" ? fx.rank >= 3 : fx.rank >= 1} />
            {pantheon ? <PantheonCrown /> : null}
            {hats.hatButton ? <HolidayHat place="button" look={pantheon ? "crown" : null} tint={levelTint} /> : null}
        </>
    );
}
