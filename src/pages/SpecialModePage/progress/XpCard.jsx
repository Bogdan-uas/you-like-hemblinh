// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import css from "./Progress.module.css";
import { chipClassOf, chipXpClass, useWorn, widgetClassOf } from "./cosmeticLooks.js";
import { WidgetArt } from "./WidgetArt.jsx";
import { LevelBar, LevelCircle, LevelUpWords, XpLeft } from "./ProgressParts.jsx";
import { formatXp } from "./progressUi.js";

export function XpCard({ xpMV, barRef, chipRefs, open, chips }) {
    const worn = useWorn();
    return (
        <>
            <AnimatePresence>
                {open ? (
                    <motion.div
                        key="widget"
                        className={`${css.widget} ${widgetClassOf(worn.widget)}`}
                        initial={{ opacity: 0, scale: 0.35, y: -16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.35, y: -16 }}
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <WidgetArt kind={worn.widget} />
                        <LevelCircle xpMV={xpMV} size="md" />
                        <span className={css.widget_side}>
                            <LevelBar xpMV={xpMV} small barRef={barRef} />
                            <XpLeft xpMV={xpMV} />
                            <LevelUpWords xpMV={xpMV} />
                        </span>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            <div className={css.chips}>
                <AnimatePresence>
                    {chips.map((chip, i) => (
                        <motion.span
                            key={`${chip.key}-${i}`}
                            className={`${css.chip} ${chipClassOf(worn.chip)} ${chip.state === "fly" ? css.chip_flying : ""}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: chip.state === "done" ? 0.35 : 1, x: 0 }}
                            exit={{ opacity: 0, x: 30 }}
                            transition={{ duration: 0.28, delay: chip.state === "wait" ? i * 0.06 : 0 }}
                        >
                            {chip.label}
                            <span
                                className={`${css.chip_xp} ${chipXpClass}`}
                                ref={(el) => {
                                    chipRefs.current[i] = el;
                                }}
                            >
                                +{formatXp(chip.xp)} XP
                            </span>
                        </motion.span>
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}
