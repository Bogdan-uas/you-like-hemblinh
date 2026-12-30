import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa6";
import lv from "./LevelUp.module.css";
import cos from "./Cosmetics.module.css";
import { anniversaryRank } from "./progressConfig.js";
import { COSMETIC_CATEGORIES, levelUpPoints, openedAtLevel } from "./skillTree.js";
import { levelFx } from "./progressUi.js";
import { LevelNumber } from "./ProgressParts.jsx";
import { CosmeticPreview, LookNumber } from "./Cosmetics.jsx";
import { annivTint, useHats, useLightLevels, usePantheon, useWorn } from "./cosmeticLooks.js";
import { LevelMedal } from "./LevelMedal.jsx";
import { levelLook, medalMetal } from "./levelLooks.js";
import { SKILL_ICONS } from "./skillIcons.js";
import { ShowCanvas } from "./shows/ShowCanvas.jsx";
import { SixSevenDigits } from "../components/SixSeven.jsx";
import { keep, tr } from "../../../i18n/translate.js";

const MIN_SHOWN_MS = 1200;
const IMPACT = 1.1;
const REEL = 9;
const MOST_CARDS = 4;

const GRAND_TITLES = { 1000: "Legendary Anniversary", 2500: "Mythic Anniversary", 5000: "Celestial Anniversary", 10000: "Eternal Anniversary" };

const subtitleFor = (level, rank) => {
    if (rank >= 2) return GRAND_TITLES[level] ?? `Big Anniversary · Level ${level}`;
    if (rank === 1) return `Anniversary · Level ${level}`;
    return "New level reached";
};

const cardsFor = (level) => {
    const opened = openedAtLevel(level);
    return [
        ...opened.skills.map(({ skill, index, value }) => ({
            key: `${skill.id}${index}`,
            Icon: SKILL_ICONS[skill.id] ?? FaStar,
            name: skill.name,
            tag: skill.ranks.length > 1 ? `Rank ${index + 1}` : null,
            text: skill.describe(value),
        })),
        ...opened.cosmetics.map((item) => ({
            key: `${item.category}:${item.key}`,
            cosmetic: item,
            name: item.name,
            tag: COSMETIC_CATEGORIES.find((c) => c.key === item.category)?.label ?? "Cosmetic",
            text: item.describe,
        })),
    ];
};

export function LevelUpOverlay({ level, onDone, preview = null }) {
    const worn = useWorn();
    const hats = useHats();
    const pantheon = usePantheon();
    const light = useLightLevels();
    const theme = preview ?? worn.levelUp;
    const rank = anniversaryRank(level);
    const fx = levelFx(level);
    const look = levelLook(theme, fx, light);
    const metal = useMemo(() => medalMetal(levelFx(level), levelLook(theme, levelFx(level)).metal, light), [level, theme, light]);
    const [startedAt] = useState(() => Date.now());
    const [ready, setReady] = useState(false);
    const doneRef = useRef(false);
    const medalRef = useRef(null);

    const finish = () => {
        if (doneRef.current || Date.now() - startedAt <= MIN_SHOWN_MS) return;
        doneRef.current = true;
        onDone?.();
    };

    useEffect(() => {
        const swallow = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
        };
        const onKeyDown = (e) => {
            swallow(e);
            if (!e.repeat) finish();
        };
        window.addEventListener("keydown", onKeyDown, true);
        window.addEventListener("keyup", swallow, true);
        window.addEventListener("keypress", swallow, true);
        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            window.removeEventListener("keyup", swallow, true);
            window.removeEventListener("keypress", swallow, true);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const envOf = useCallback(() => {
        const box = medalRef.current.getBoundingClientRect();
        const { palette } = levelFx(level);
        return {
            cx: box.left + box.width / 2,
            cy: box.top + box.height / 2,
            r: box.width / 2,
            impact: IMPACT,
            rank,
            seed: level,
            light,
            palette: { colors: palette.colors, glow: metal.glow, spark: /^#[0-9a-f]{6}$/i.test(palette.spark) ? palette.spark : "#ffffff" },
        };
    }, [level, rank, metal, light]);

    const cards = useMemo(() => (preview ? [] : cardsFor(level)), [level, preview]);
    const shown = cards.length > MOST_CARDS ? cards.slice(0, MOST_CARDS - 1) : cards;
    const more = cards.length - shown.length;
    const points = levelUpPoints(level);
    const first = Math.max(1, level - REEL);
    const reel = Array.from({ length: level - first + 1 }, (_, i) => first + i);
    const title = tr(level >= 100 && rank >= 5 ? `LEVEL ${level}` : "LEVEL UP");
    const letters = title.split("");
    const subtitle = tr(subtitleFor(level, rank));
    const sameWords = subtitle.toLowerCase() === title.toLowerCase();

    return (
        <motion.div
            className={`${lv.overlay} ${light ? cos.light_plate : cos.dark_plate}`}
            data-light={light || undefined}
            data-plate={look.plate}
            data-tone={look.tone}
            style={{
                "--t1": look.title[0],
                "--t2": look.title[1],
                "--t3": look.title[2],
                "--edge": look.edge,
                "--tglow": look.glow,
                "--glow": metal.glow,
                "--metal": metal.mid,
                "--back": look.back,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            onClick={(e) => {
                e.stopPropagation();
                finish();
            }}
            aria-live="polite"
        >
            <ShowCanvas type="level" kind={theme ?? "classic"} envOf={envOf} startedAt={startedAt} seed={level} className={`${lv.scene} ${ready ? lv.scene_ready : ""}`} onReady={() => setReady(true)} />
            <span className={lv.shade} aria-hidden="true" />
            <div className={lv.stage}>
                <div className={lv.title} style={{ "--letters": letters.length }} aria-label={title}>
                    {letters.map((ch, i) => (
                        <span key={i} className={lv.letter} data-ch={ch === " " ? "\u00a0" : ch} style={{ animationDelay: `${0.2 + i * 0.05}s`, "--shine": `${IMPACT + 0.25 + i * 0.055}s` }} aria-hidden="true">
                            {ch === " " ? "\u00a0" : ch}
                            <i>{ch === " " ? "\u00a0" : ch}</i>
                        </span>
                    ))}
                </div>
                <LevelMedal medalRef={medalRef} fx={fx} metal={metal} rank={rank} emblem={worn.emblem} hat={!!hats.hatEmblem} pantheon={pantheon} impact={IMPACT}>
                    <span className={lv.reel} data-digits={String(level).length} aria-hidden="true">
                        <span className={lv.reel_strip} style={{ "--steps": reel.length - 1 }}>
                            {reel.map((n) => (
                                <span key={n} className={cos.still}>{worn.number ? <LookNumber level={n} look={worn.number} tint={annivTint(fx)} /> : <span style={(light ? fx.deepText : fx.text) ?? undefined}>{n}</span>}</span>
                            ))}
                        </span>
                    </span>
                    <span className={lv.number} data-digits={String(level).length}>
                        {worn.number ? <LookNumber level={level} look={worn.number} tint={annivTint(fx)} /> : <LevelNumber level={level} deep={light} />}
                    </span>
                </LevelMedal>
                <div className={lv.sub}>
                    <span className={lv.sub_line} aria-hidden="true" />
                    <span>{sameWords ? `Level ${level}` : keep(subtitle)}</span>
                    <span className={lv.sub_line} aria-hidden="true" />
                </div>
                {preview ? null : (
                    <div className={lv.cards}>
                        {level === 67 ? (
                            <span className={`${lv.card} ${lv.card_points}`} style={{ "--i": 0 }}>
                                <SixSevenDigits bob className={lv.six} />
                                <b>Six seven!</b>
                            </span>
                        ) : null}
                        <span className={`${lv.card} ${lv.card_points}`} style={{ "--i": 0 }}>
                            <span className={lv.card_icon}>
                                <FaStar aria-hidden="true" />
                            </span>
                            <b>+{points} skill {points === 1 ? "point" : "points"}</b>
                        </span>
                        {shown.map((card, i) => (
                            <span key={card.key} className={lv.card} style={{ "--i": i + 1 }}>
                                <span className={`${lv.card_icon} ${card.cosmetic ? lv.card_look : ""}`}>
                                    {card.cosmetic ? <CosmeticPreview category={card.cosmetic.category} kind={card.cosmetic.key} still /> : <card.Icon aria-hidden="true" />}
                                </span>
                                <span className={lv.card_text}>
                                    {card.tag ? <span className={lv.card_tag}>{card.tag}</span> : null}
                                    <b>{card.name}</b>
                                    <span>{card.text}</span>
                                </span>
                            </span>
                        ))}
                        {more ? (
                            <span className={`${lv.card} ${lv.card_more}`} style={{ "--i": shown.length + 1 }}>
                                {`Now open: ${more} more in the skill tree`}
                            </span>
                        ) : null}
                    </div>
                )}
            </div>
            <span className={lv.skip}>Click or press any key to continue</span>
        </motion.div>
    );
}
