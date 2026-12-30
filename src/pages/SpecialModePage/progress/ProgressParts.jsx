import { useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { FaTrophy } from "react-icons/fa6";
import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import lv from "./LevelUp.module.css";
import { DIFFICULTIES, levelInfo } from "./progressConfig.js";
import IconImage from "../../../components/EpicTrophyIcon/IconImage.jsx";
import { MEDAL_SHADOW, medalIconOf } from "./medalIcon.js";
import { tr, trAs, trNumbers } from "../../../i18n/translate.js";
import { BarHead } from "./BarArt.jsx";
import { BarDecor } from "./Cosmetics.jsx";
import { LookNumber } from "./LookNumber.jsx";
import { annivTint, barClassOf, useHats, useLightLevels, usePantheon, useWorn } from "./cosmeticLooks.js";
import { MEDAL_TICKS, MedalArt } from "./LevelMedal.jsx";
import { levelLook, medalMetal } from "./levelLooks.js";
import { ACHIEVEMENT_ICONS, achievementLook, formatXp, levelFx, useLevelOf, useLevelUpPulse } from "./progressUi.js";

const clamp01 = (p) => Math.max(0, Math.min(1, p || 0));

const SPARK_SPOTS = [[-12, 16], [108, 22], [16, 100], [94, 92], [54, -18], [-20, 66], [116, 60], [64, 114]];

export const Sparkles = ({ count, color, size = 0.34, spread = 1 }) => (
    <span className={css.sparkles} aria-hidden="true">
        {SPARK_SPOTS.slice(0, count).map(([x, y], i) => (
            <span
                key={i}
                className={css.sparkle}
                style={{
                    left: `${50 + (x - 50) * spread}%`,
                    top: `${50 + (y - 50) * spread}%`,
                    width: `${size}em`,
                    height: `${size}em`,
                    color,
                    animationDelay: `${((i * 0.43) % 1.7).toFixed(2)}s`,
                    animationDuration: `${(1.45 + (i % 3) * 0.4).toFixed(2)}s`,
                }}
            />
        ))}
    </span>
);

export const WaapiParticles = ({ items }) => {
    const refs = useRef([]);
    useEffect(() => {
        const animations = items.map((item, i) => refs.current[i]?.animate?.(item.frames, { fill: "both", ...item.timing }));
        return () => animations.forEach((animation) => animation?.cancel());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return items.map((item, i) => (
        <span
            key={i}
            className={item.className}
            style={item.css}
            ref={(el) => {
                refs.current[i] = el;
            }}
        />
    ));
};

export const LevelNumber = ({ level, className = "", sparkles = true, deep = false }) => {
    const fx = levelFx(level);
    if (!fx.strength) return <span className={`${css.lvnum} ${className}`}>{level}</span>;
    return (
        <span className={`${css.lvnum} ${css[`lvnum_s${fx.strength}`]} ${className}`} style={{ "--fx-glow": fx.glow }}>
            <span className={css.lvnum_glow} aria-hidden="true">{level}</span>
            <span className={css.lvnum_text} style={deep ? fx.deepText : fx.text}>{level}</span>
            <span className={css.lvnum_shine} aria-hidden="true">
                <span className={css.lvnum_band}>
                    <span className={css.lvnum_band_text}>{level}</span>
                </span>
            </span>
            {sparkles && fx.strength >= 2 ? <Sparkles count={fx.strength === 3 ? 6 : 4} color={fx.spark} /> : null}
        </span>
    );
};

export const AchievementMedal = ({ id, tierIndex = -1, locked = false, size = 56, flat = false }) => {
    const Icon = ACHIEVEMENT_ICONS[id] ?? FaTrophy;
    const look = achievementLook(id, tierIndex);
    return (
        <span
            className={`${css.medal} ${locked ? css.medal_locked : ""}`}
            style={{
                width: size,
                height: size,
                background: `radial-gradient(circle at 35% 28%, ${look.light} 0%, ${look.color} 52%, ${look.dark} 100%)`,
                border: `${Math.max(2, Math.round(size / 18))}px solid ${look.dark}`,
                boxShadow: locked ? "none" : `0 0 ${Math.round(size / 4)}px ${look.color}88`,
            }}
        >
            {flat ? <IconImage icon={medalIconOf(id, Icon)} ratio={1} size={Math.round(size * 0.46)} style={{ filter: MEDAL_SHADOW }} aria-hidden="true" /> : <Icon size={Math.round(size * 0.46)} aria-hidden="true" />}
        </span>
    );
};

export const DifficultyChip = ({ difficulty, hidden = false }) => {
    const d = DIFFICULTIES[difficulty];
    return (
        <span className={css.difficulty} style={{ background: d.color }}>
            {hidden ? "???" : trAs(d.label, "task")}
        </span>
    );
};

const LevelUpBurst = ({ pulse, variant }) =>
    pulse ? (
        <>
            <span key={`w${pulse}`} className={`${css.lvup_wave} ${css[`lvup_wave_${variant}`] ?? ""}`} aria-hidden="true" />
            {variant === "lg" ? (
                <span key={`t${pulse}`} className={css.lvup_text} aria-hidden="true">
                    LEVEL UP!
                </span>
            ) : null}
        </>
    ) : null;

const litTicks = (xp) => Math.floor(clamp01(levelInfo(xp).progress) * MEDAL_TICKS + 1e-6);

const CircleMedal = ({ xpMV, level, theme, emblem, hat, pantheon, light }) => {
    const [lit, setLit] = useState(() => litTicks(xpMV.get()));
    useMotionValueEvent(xpMV, "change", (x) => setLit(litTicks(x)));
    const fx = useMemo(() => levelFx(level), [level]);
    const metal = useMemo(() => medalMetal(fx, levelLook(theme, fx).metal, light), [fx, theme, light]);
    return (
        <span className={lv.badge} style={{ "--glow": metal.glow }} aria-hidden="true">
            <MedalArt fx={fx} metal={metal} rank={fx.rank} emblem={emblem} hat={hat} pantheon={pantheon} tickOf={(i) => ({ "data-on": i < lit ? "" : undefined })} />
        </span>
    );
};

export const LevelCircle = ({ xpMV, size = "lg" }) => {
    const level = useLevelOf(xpMV);
    const worn = useWorn();
    const hats = useHats();
    const pantheon = usePantheon();
    const light = useLightLevels();
    const fx = levelFx(level);
    const pulse = useLevelUpPulse(level);
    const remaining = useTransform(xpMV, (x) => {
        const info = levelInfo(x);
        return trNumbers(`${formatXp(info.need - info.into)} XP`);
    });
    return (
        <span
            className={`${css.circle} ${light ? `${css.circle_light} ${cos.light_plate}` : cos.dark_plate} ${size === "lg" ? css.circle_lg : css.circle_md} ${fx.strength ? css[`circle_s${fx.strength}`] ?? "" : ""}`}
            style={{ "--fx-glow": fx.glow }}
            data-digits={String(level).length}
            data-crowned={pantheon || fx.rank >= 5 ? "" : undefined}
        >
            {fx.strength ? <span className={css.circle_aura} style={{ background: fx.ring }} aria-hidden="true" /> : null}
            <CircleMedal xpMV={xpMV} level={level} theme={worn.levelUp} emblem={worn.emblem} hat={!!hats.hatEmblem} pantheon={pantheon} light={light} />
            {fx.strength >= 2 ? <Sparkles count={fx.strength === 3 ? 8 : 5} color={light ? fx.glow : fx.spark} spread={1.02} size={0.5} /> : null}
            <LevelUpBurst pulse={pulse} variant={size} />
            <span className={css.circle_label}>LEVEL</span>
            <span key={`n${pulse}`} className={`${css.circle_number_slot} ${pulse ? css.lvup_pop : ""}`}>
                {worn.number ? <LookNumber level={level} look={worn.number} tint={annivTint(fx)} className={css.circle_number} /> : <LevelNumber level={level} className={css.circle_number} sparkles={false} deep={light} />}
            </span>
            {size === "lg" ? (
                <span className={css.circle_need}>
                    <motion.span>{remaining}</motion.span>
                    <br />
                    to Level {level + 1}
                </span>
            ) : null}
        </span>
    );
};

export const LevelUpWords = ({ xpMV }) => {
    const pulse = useLevelUpPulse(useLevelOf(xpMV));
    return pulse ? (
        <span key={pulse} className={`${css.lvup_text} ${css.lvup_text_card}`} aria-hidden="true">
            LEVEL UP!
        </span>
    ) : null;
};

export const XpLeft = ({ xpMV }) => {
    const text = useTransform(xpMV, (x) => {
        const info = levelInfo(x);
        return tr(`${formatXp(info.need - info.into)} XP to Level ${info.level + 1}`);
    });
    return <motion.span className={css.widget_xp} data-xp-left="">{text}</motion.span>;
};

const TICKS = [10, 20, 30, 40, 50, 60, 70, 80, 90];
const BAR_SPARKS = [6, 17, 29, 38, 51, 63, 72, 84, 93];

export const LevelBar = ({ xpMV, small = false, barRef = null }) => {
    const worn = useWorn();
    const dressed = !!barClassOf(worn.bar);
    const progress = useTransform(xpMV, (x) => clamp01(levelInfo(x).progress));
    const shift = useTransform(progress, (p) => `${-(1 - p) * 100}%`);
    const back = useTransform(progress, (p) => `${(1 - p) * 100}%`);
    const labelShift = useTransform(progress, (p) => `${-(1 - Math.max(0.05, Math.min(0.95, p))) * 100}%`);
    const pct = useTransform(progress, (p) => `${p < 1 ? Math.min(99, Math.round(p * 100)) : 100}%`);
    return (
        <span className={`${css.bar_block} ${small ? css.bar_sm : ""} ${barClassOf(worn.bar)}`}>
            <span className={css.bar_pct_row}>
                <motion.span className={css.bar_pct_mover} style={{ x: labelShift }}>
                    <motion.span className={css.bar_pct}>{pct}</motion.span>
                </motion.span>
            </span>
            <span className={css.bar_frame}>
                <span className={css.bar_aura_clip} aria-hidden="true">
                    <motion.span className={css.bar_aura_move} style={{ x: shift }}>
                        <span className={css.bar_aura} />
                    </motion.span>
                </span>
                <span className={css.bar} ref={barRef}>
                    <span className={css.bar_ghost} />
                    <motion.span className={css.bar_reveal} style={{ x: shift }}>
                        <motion.span className={css.bar_fill} style={{ x: back }}>
                            {dressed ? null : <span className={css.bar_shine} />}
                            {worn.bar ? <BarDecor kind={worn.bar} /> : null}
                            {dressed ? null : BAR_SPARKS.map((left, i) => (
                                <span
                                    key={left}
                                    className={css.bar_spark}
                                    style={{ left: `${left}%`, top: `${i % 2 ? 30 : 64}%`, animationDelay: `${((i * 0.31) % 1.4).toFixed(2)}s` }}
                                />
                            ))}
                        </motion.span>
                        {worn.bar === "comet" ? <BarHead kind="comet" /> : <span className={css.bar_head} />}
                    </motion.span>
                    {TICKS.map((tick) => (
                        <span key={tick} className={css.bar_tick} style={{ left: `${tick}%` }} />
                    ))}
                </span>
            </span>
        </span>
    );
};

export const XpNumbers = ({ xpMV }) => {
    const text = useTransform(xpMV, (x) => {
        const info = levelInfo(x);
        return trNumbers(`${formatXp(info.into)} / ${formatXp(info.need)} XP`);
    });
    const total = useTransform(xpMV, (x) => tr(`Total: ${formatXp(x)} XP`));
    return (
        <span className={css.level_numbers} data-xp-numbers="">
            <motion.span>{text}</motion.span>
            <motion.span>{total}</motion.span>
        </span>
    );
};
