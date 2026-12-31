import css from "./Players.module.css";
import cos from "../SpecialModePage/progress/Cosmetics.module.css";
import { FrameDecor, PantheonCrown } from "../SpecialModePage/progress/Cosmetics.jsx";
import { LookNumber } from "../SpecialModePage/progress/LookNumber.jsx";
import { EmblemDecor } from "../SpecialModePage/progress/Showcase.jsx";
import { LevelNumber } from "../SpecialModePage/progress/ProgressParts.jsx";
import { HungBanners, annivTint, emblemTint } from "../SpecialModePage/progress/cosmeticLooks.js";
import { levelFx } from "../SpecialModePage/progress/progressUi.js";
import { Picture } from "./pictures.jsx";

export function LevelText({ level, look = null, still = false }) {
    const fx = levelFx(level);
    if (look) return <LookNumber level={level} look={look} tint={annivTint(fx)} />;
    return still ? <span style={fx.text ?? undefined}>{level}</span> : <LevelNumber level={level} sparkles={false} />;
}

export function Avatar({ picture, level, worn, pantheon = false, size = "lg", still = false }) {
    const fx = levelFx(level);
    const isLevel = picture === "level";
    const emblem = isLevel && size === "lg" ? worn.emblem : null;
    return (
        <span className={`${css.avatar} ${css[`avatar_${size}`]} ${still ? cos.still : ""}`} data-wide={emblem ? "" : undefined}>
            {emblem ? <HungBanners.Provider value={worn.banners ?? null}><EmblemDecor kind={emblem} tint={emblemTint(fx)} /></HungBanners.Provider> : null}
            <span className={css.avatar_face}>
                {isLevel ? (
                    <span className={css.avatar_level} data-digits={Math.min(5, String(level).length)}>
                        <LevelText level={level} look={worn.number} still={still} />
                    </span>
                ) : (
                    <Picture picture={picture} still={still} />
                )}
            </span>
            <span className={css.avatar_decor}>
                {emblem ? null : <FrameDecor kind={worn.frame} tint={annivTint(fx)} />}
                {pantheon ? <PantheonCrown /> : null}
            </span>
        </span>
    );
}
