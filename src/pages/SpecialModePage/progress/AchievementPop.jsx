import { useMemo } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import css from "./Progress.module.css";
import { tr } from "../../../i18n/translate.js";
import { TIERS, achievementById, isTiered } from "./progressConfig.js";
import { achPopClassOf, useWorn } from "./cosmeticLooks.js";
import { AchievementMedal, DifficultyChip, WaapiParticles } from "./ProgressParts.jsx";
import { achievementLook, formatXp } from "./progressUi.js";

const BURST = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2;
    const distance = 110 + ((i * 37) % 70);
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, size: 6 + ((i * 13) % 7), delay: 0.32 + ((i * 7) % 10) / 100 };
});

export function AchievementPop({ gain }) {
    const worn = useWorn();
    const unlock = gain.unlock;
    const a = achievementById[unlock.id];
    const tierIndex = unlock.tier;
    const tier = tierIndex >= 0 ? TIERS[tierIndex] : null;
    const look = achievementLook(unlock.id, tierIndex);
    const upgraded = tierIndex > 0;
    const previous = upgraded ? TIERS[tierIndex - 1] : null;
    const word = a.secret ? "SECRET" : tier ? tier.label.toUpperCase() : "UNLOCKED";
    const text = isTiered(a) ? a.text(a.tiers[tierIndex]) : a.text();
    const landAt = upgraded ? 0.95 : 0.4;
    const burst = useMemo(
        () => [
            ...[0, 0.14, 0.28].map((d, i) => ({
                className: css.ach_wave,
                frames: [
                    { transform: "scale(0.7)", opacity: 0 },
                    { transform: "scale(0.78)", opacity: 0.9, offset: 0.06 },
                    { transform: `scale(${2.6 + i * 0.5})`, opacity: 0 },
                ],
                timing: { duration: 900, delay: (landAt + d) * 1000, easing: "cubic-bezier(.2,.7,.3,1)" },
            })),
            ...BURST.map((p, i) => ({
                className: css.ach_particle,
                css: { width: p.size, height: p.size, background: i % 3 ? look.color : look.light },
                frames: [
                    { transform: "translate(0px, 0px) scale(0.4)", opacity: 0 },
                    { transform: `translate(${p.x * 0.55}px, ${p.y * 0.55}px) scale(1)`, opacity: 1, offset: 0.3 },
                    { transform: `translate(${p.x}px, ${p.y}px) scale(0.3)`, opacity: 0 },
                ],
                timing: { duration: 950, delay: (landAt + p.delay - 0.3) * 1000, easing: "cubic-bezier(.2,.7,.3,1)" },
            })),
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    return (
        <motion.div className={css.ach_stage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <span className={css.ach_backdrop} />
            <motion.div
                className={css.ach_pop}
                style={{ "--tier": look.color, "--tier-dark": look.dark, "--tier-light": look.light }}
                initial={{ opacity: 0, y: 46, scale: 0.86 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -26, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <motion.span
                    className={`${css.ach_shake} ${achPopClassOf(worn.achPop)}`}
                    initial={{ x: 0, y: 0 }}
                    animate={{ x: [0, -7, 6, -4, 2, 0], y: [0, 3, -2, 1, 0, 0] }}
                    transition={{ duration: 0.42, delay: landAt, ease: "easeOut" }}
                >
                    <span className={css.ach_rays} data-ap="rays" aria-hidden="true" />
                    <motion.span
                        className={css.ach_flash}
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.85, 0] }}
                        transition={{ duration: 0.5, delay: landAt, times: [0, 0.2, 1] }}
                    />
                    <span className={css.ach_kicker} data-ap="kicker">{upgraded ? "Achievement upgraded" : "Achievement unlocked"}</span>
                    <span className={css.ach_medal_wrap} data-ap="medal">
                        <WaapiParticles items={burst} />
                        {upgraded ? (
                            <motion.span
                                className={css.ach_medal_slot}
                                initial={{ scale: 0.6, opacity: 0, rotateY: 0 }}
                                animate={{ scale: [0.6, 1, 1], opacity: [0, 1, 0], rotateY: [0, 0, 90] }}
                                transition={{ duration: 0.75, delay: 0.1, times: [0, 0.4, 1] }}
                            >
                                <AchievementMedal id={unlock.id} tierIndex={tierIndex - 1} size={104} />
                            </motion.span>
                        ) : null}
                        <motion.span
                            className={css.ach_medal_slot}
                            data-ach-medal
                            initial={upgraded ? { rotateY: -90, opacity: 0, scale: 1 } : { scale: 3, rotate: -32, opacity: 0 }}
                            animate={upgraded ? { rotateY: 0, opacity: 1, scale: [1, 1.18, 1] } : { scale: 1, rotate: 0, opacity: 1 }}
                            transition={upgraded ? { duration: 0.5, delay: 0.85, ease: [0.22, 1, 0.36, 1] } : { type: "spring", stiffness: 380, damping: 14, delay: 0.12 }}
                        >
                            <AchievementMedal id={unlock.id} tierIndex={tierIndex} size={104} />
                            <span className={css.ach_medal_shine} aria-hidden="true">
                                <span />
                            </span>
                        </motion.span>
                    </span>
                    <span className={css.ach_name} data-ap="name">{a.name}</span>
                    <span className={css.ach_tier} data-ap="tier" style={{ color: look.dark }}>
                        {tr(word).split("").map((ch, i) => (
                            <motion.span
                                key={i}
                                initial={{ opacity: 0, y: 22, scale: 2 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: landAt + 0.22 + i * 0.05, type: "spring", stiffness: 420, damping: 16 }}
                            >
                                {ch}
                            </motion.span>
                        ))}
                    </span>
                    {upgraded ? <span className={css.ach_from} data-ap="from">from {previous.label}</span> : null}
                    {isTiered(a) ? (
                        <span className={css.ach_pips}>
                            {TIERS.slice(0, a.tiers.length).map((t, i) => (
                                <motion.span
                                    key={t.key}
                                    className={css.pip}
                                    style={i <= tierIndex ? { background: t.color, borderColor: t.dark } : undefined}
                                    initial={i === tierIndex ? { scale: 0 } : false}
                                    animate={i === tierIndex ? { scale: [0, 1.7, 1] } : undefined}
                                    transition={i === tierIndex ? { delay: landAt + 0.55, duration: 0.45 } : undefined}
                                />
                            ))}
                        </span>
                    ) : null}
                    <span className={css.ach_text} data-ap="text">{text}</span>
                    <span className={css.ach_row}>
                        <DifficultyChip difficulty={a.difficulty} />
                        <span className={css.chip_xp} data-ach-xp>+{formatXp(gain.xp)} XP</span>
                    </span>
                </motion.span>
            </motion.div>
        </motion.div>
    );
}
