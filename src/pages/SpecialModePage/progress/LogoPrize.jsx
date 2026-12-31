import css from "./Logos.module.css";
import { BannerPicker } from "./BannerPicker.jsx";
import { CosmeticPreview, TitleRibbon } from "./Cosmetics.jsx";
import { useWorn } from "./cosmeticLooks.js";
import { LOGO_PRIZE } from "./progressConfig.js";
import { formatXp } from "./progressUi.js";
import { progressWearCosmetic } from "./progressStore.js";
import { COLLECTOR_KEY, COLLECTOR_SET, COSMETIC_CATEGORIES } from "./skillTree.js";
import { FitText } from "../series/hud/FitText.jsx";

const labelOf = (key) => COSMETIC_CATEGORIES.find((category) => category.key === key)?.label ?? key;

export function LogoPrize({ count, earned }) {
    const worn = useWorn();
    const left = LOGO_PRIZE.count - count;
    return (
        <section className={css.prize} data-earned={earned || undefined}>
            <div className={css.prize_text}>
                <span className={css.prize_kicker}>{earned ? "The prize is yours!" : "Prize for all 64 logos"}</span>
                <span className={css.prize_xp}>+{formatXp(LOGO_PRIZE.xp)} XP</span>
                <span className={css.prize_note}>
                    {earned ? "Click on a look to wear it or to take it off." : "and the Collector set, which no points can buy."}
                </span>
                {earned ? <BannerPicker className={css.prize_button} /> : null}
                {!earned && left > 0 ? <span className={css.prize_left}>{left === 1 ? "1 logo to go!" : `${left} logos to go!`}</span> : null}
            </div>
            <div className={css.prize_items}>
                {COLLECTOR_SET.map(({ category, name, describe }) => {
                    const on = worn[category] === COLLECTOR_KEY;
                    return (
                        <button
                            key={category}
                            type="button"
                            className={css.prize_item}
                            data-on={on || undefined}
                            aria-pressed={on}
                            aria-disabled={!earned}
                            title={describe}
                            onClick={() => (earned ? progressWearCosmetic(category, on ? null : COLLECTOR_KEY) : undefined)}
                        >
                            <span className={css.prize_look}>{category === "title" ? <span className={css.prize_ribbon}><FitText watch={name}><TitleRibbon name={name} className={css.prize_title} /></FitText></span> : <CosmeticPreview category={category} kind={COLLECTOR_KEY} />}</span>
                            <span className={css.prize_label}>{labelOf(category)}</span>
                            <span className={css.prize_name}><FitText watch={name}>{name}</FitText></span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
