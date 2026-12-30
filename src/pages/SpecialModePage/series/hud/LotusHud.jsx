import { useScene } from "../../../../components/FitBox/compact.js";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import { useEffect, useRef, useState } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Lotus.module.css";
import { FitText } from "./FitText.jsx";
import pcss from "../../progress/Progress.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import base from "../../SpecialModePage.module.css";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { PemCircle } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
import { HudTrophy } from "./HudTrophies.jsx";
import { buildPemSetChips, getPemPenaltyWindow, isFreshPemSeries, isPemExtendedRoundNow, otPreviewRound, otPreviewState, pemTextOn, useOtMorphPreview } from "./pemHud.js";
import { DuelSign } from "./DuelSign.jsx";
import { ER_TO_WIN, erStateOf, liveTagOf, nextSetView, roundTotalOf, rowTagOf, seededDots, useCueFlow, useRoundWon, winnerSideOf } from "./hudFlow.js";
import { trShort } from "../../../../i18n/translate.js";

const STREAK_MIN = 5;
const GOLDEN_STREAK = 10;
const MAX_PETALS = 12;
const KOI = [
    { from: 5, top: 72, swim: 9, at: -3.9, sway: 1.5 },
    { from: 7, top: 3, swim: 11.5, at: -7.6, sway: 1.8 },
    { from: 9, top: 76, swim: 8, at: -6.4, sway: 1.35 },
];
const MORPH_MS = 480;
const INTRO_MS = 4400;
const EASE = [0.22, 1, 0.36, 1];
const STAMP = [0.3, 1.5, 0.5, 1];

const PETAL = "M0 0 C-7 -6 -14 -22 -11 -35 C-8 -43 -3 -47 1 -51 C5 -46 9 -42 11 -35 C14 -22 7 -6 0 0 Z";
const BLOOM_PETALS = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);
const DRIFT_MS = 400;
const RIPPLES = [0, -1.4, -2.8];
const RING_STEPS = 24;
const ringPoint = (deg, r) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(2)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(2)}`;
const RING = Array.from({ length: RING_STEPS }, (_, i) => {
    const deg = ((i + 0.5) * 360) / RING_STEPS;
    return `M${ringPoint(deg, 36.5)} Q${ringPoint(deg - 6.4, 41)} ${ringPoint(deg, 47.5)} Q${ringPoint(deg + 6.4, 41)} ${ringPoint(deg, 36.5)} Z`;
});
const RING_TRACK = RING.join(" ");
const INTRO_PETALS = seededDots(26, 21.17, 47.91);

const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": pemTextOn(team?.color),
});

export const LotusMark = ({ className = "" }) => (
    <svg className={`${css.mark} ${className}`} viewBox="-26 -30 52 34" aria-hidden="true">
        {[-48, 48, 0].map((angle) => (
            <path key={angle} d="M0 0 C-6 -8 -6 -19 0 -28 C6 -19 6 -8 0 0 Z" transform={`rotate(${angle})`} />
        ))}
    </svg>
);

const End = ({ side, small = false }) => <span className={`${css.end} ${side === "right" ? css.end_right : ""} ${small ? css.end_small : ""}`} aria-hidden="true" />;

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        <AnimatePresence initial={false}>
            {result ? (
                <motion.span key={result} className={css.pen_mark} initial={{ scale: 1.6, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: -4 }} transition={{ duration: 0.35, delay: 0.1, ease: STAMP }}>
                    {result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </motion.span>
            ) : null}
        </AnimatePresence>
    </span>
);

const Pearls = ({ kind, side, team, total, lit = 0, results = [], nextIndex = null, opacity = 1 }) => (
    <span className={`${css.pearls} ${side === "right" ? css.pearls_right : ""}`} style={{ opacity, ...teamVars(team) }}>
        {kind === "pens"
            ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
            : Array.from({ length: total }, (_, i) => (
                <span key={i} className={css.pearl}>
                    <span className={`${css.pearl_fill} ${i < lit ? css.pearl_on : ""}`} />
                </span>
            ))}
    </span>
);

const BudShape = ({ className }) => (
    <svg className={className} viewBox="-11 -23 22 25">
        <path d="M0 0 C-9 -1 -12 -9 -9 -16 C-5 -14 -2 -9 0 0 Z M0 0 C9 -1 12 -9 9 -16 C5 -14 2 -9 0 0 Z" />
        <path d="M0 1 C-7 -4 -7 -15 0 -22 C7 -15 7 -4 0 1 Z" />
    </svg>
);

const Buds = ({ total, lit, side }) => (
    <span className={`${css.buds} ${side === "right" ? css.buds_right : ""}`} data-many={total > 3 || undefined} aria-hidden="true">
        {Array.from({ length: Math.max(1, total) }, (_, i) => (
            <span key={i} className={css.bud}>
                <BudShape className={css.bud_shape} />
                <BudShape className={`${css.bud_shape} ${css.bud_fill} ${i < lit ? css.bud_on : ""}`} />
            </span>
        ))}
    </span>
);

const Koi = ({ top, swim, at, sway }) => (
    <motion.span className={css.koi_fade} style={{ top }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.9 }}>
        <span className={css.koi} style={{ animationDuration: `${swim}s`, animationDelay: `${at}s` }}>
            <svg className={css.koi_svg} viewBox="0 0 64 26" style={{ animationDuration: `${sway}s` }}>
                <path className={css.koi_shade} d="M61 19 C57 11 41 9.5 29 13.5 C21 16 14 17 2 14 C5 19 5 22 3 28 C10 24 19 21.6 29 24.5 C41 28.5 57 27 61 19 Z" />
                <path className={css.koi_fin} d="M44 7 C40 1 34 -1 30 0 C33 4 36 7 40 8.5 Z M44 19 C40 25 34 27 30 26 C33 22 36 19 40 17.5 Z" />
                <path className={css.koi_tail} style={{ animationDuration: `${sway / 2}s` }} d="M14 13 C8 10 3 4 -1 3 C1.5 8 2.5 11 2.5 13 C2.5 15 1.5 18 -1 23 C3 22 8 16 14 13 Z" />
                <path className={css.koi_body} d="M61 13 C57 5 41 3.5 29 7.5 C21 10 15 12 10 13 C15 14 21 16 29 18.5 C41 22.5 57 21 61 13 Z" />
                <path className={css.koi_patch} d="M54 8.6 C49 5.8 43.5 7 44 11.6 C46 15.6 52 15 55.5 12 Z M38 6.2 C31.5 7 28.5 10.6 31 14.2 C35.5 17.4 40 14 39.6 9.4 Z M23 10.2 C19 11.6 19 14.8 22.6 15.4 C26 15.2 26.6 11.6 23 10.2 Z" />
                <circle className={css.koi_eye} cx="56" cy="9.6" r="1.1" />
                <circle className={css.koi_eye} cx="56" cy="16.4" r="1.1" />
            </svg>
        </span>
    </motion.span>
);

const StreakPond = ({ streak, animated }) => (
    <motion.span className={css.pond} data-still={!animated || undefined} aria-hidden="true" initial={animated ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }} transition={{ duration: 0.8 }}>
        <span className={css.pond_wash} />
        <span className={css.pond_rings}>
            {RIPPLES.map((delay) => (
                <span key={delay} className={css.pond_ring} style={{ animationDelay: `${delay}s` }} />
            ))}
        </span>
        <AnimatePresence initial={false}>
            {KOI.filter(({ from }) => streak >= from).map((koi) => (
                <Koi key={koi.from} {...koi} />
            ))}
        </AnimatePresence>
    </motion.span>
);

const StreakLotus = ({ streak, animated }) => {
    const petals = Math.min(streak, MAX_PETALS);
    return (
        <motion.span className={css.bloom_ring} data-still={!animated || undefined} aria-hidden="true" initial="closed" animate="open" exit="gone">
            <span className={css.bloom_ring_breath}>
                {Array.from({ length: petals }, (_, i) => {
                    const angle = (i * 360) / petals;
                    return (
                        <motion.span
                            key={i}
                            className={css.ring_petal}
                            variants={{
                                closed: animated ? { rotate: angle - 50, scale: 0, opacity: 0 } : { rotate: angle, scale: 1, opacity: 1 },
                                open: { rotate: angle, scale: 1, opacity: 1, transition: { duration: animated ? 0.7 : 0, ease: STAMP, delay: animated ? (i % STREAK_MIN) * 0.05 : 0 } },
                                gone: { rotate: angle + 40, scale: 0.2, opacity: 0, transition: { duration: 0.4, ease: "easeIn" } },
                            }}
                        >
                            <svg className={css.ring_petal_svg} viewBox="-18 -52 36 52">
                                <path d="M0 0 C-10 -5 -18 -20 -15 -34 C-11 -43 -4 -47 0 -52 C4 -47 11 -43 15 -34 C18 -20 10 -5 0 0 Z" />
                                <path className={css.ring_petal_heart} d="M0 -2 C-8 -8 -12 -22 -8 -33 C-5 -39 -2 -42 0 -45 C2 -42 5 -39 8 -33 C12 -22 8 -8 0 -2 Z" />
                                <path className={css.ring_petal_vein} d="M0 -10 V-38 M-3 -12 Q-6 -24 -4 -33 M3 -12 Q6 -24 4 -33" />
                            </svg>
                        </motion.span>
                    );
                })}
            </span>
        </motion.span>
    );
};

const Side = ({ side, team, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, cheat = false, pearls = null, animated = true }) => {
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, setsTotal);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.side} ${side === "right" ? css.side_right : ""} ${finale ? css[`side_${finale}`] : ""}`} data-streak={onStreak || undefined} data-golden={(onStreak && streak >= GOLDEN_STREAK) || undefined} style={teamVars(team)}>
            {finale === "won" ? <motion.span className={css.side_wash} aria-hidden="true" initial={celebrate ? { opacity: 0, scaleX: 0.3 } : false} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 0.9, ease: EASE }} /> : null}
            <AnimatePresence>{onStreak ? <StreakPond key="pond" streak={streak} animated={animated} /> : null}</AnimatePresence>
            <span className={css.avatar}>
                <AnimatePresence>{onStreak ? <StreakLotus key="lotus" streak={streak} animated={animated} /> : null}</AnimatePresence>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="lotus" />
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.side_text}>
                <span className={css.name_row}>
                    {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                    <span className={css.name}>
                        <Fit>{team?.name}</Fit>
                    </span>
                    <Buds total={setsTotal} lit={lit} side={side} />
                </span>
                <span className={css.pearl_row}>
                    {pearls}
                    <AnimatePresence>
                        {onStreak ? (
                            <motion.span key="streak" className={css.streak} title={`${streak} rounds in a row`} initial={animated ? { opacity: 0, scale: 1.5, rotate: -10 } : false} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }} transition={{ duration: 0.4, ease: STAMP }}>
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.span key={streak} className={css.streak_count} initial={{ y: 9, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -9, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
                                        {streak}
                                    </motion.span>
                                </AnimatePresence>
                                <span className={css.streak_label}>in a row</span>
                            </motion.span>
                        ) : null}
                    </AnimatePresence>
                </span>
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const LeafScore = ({ side, score, lead, animated = true, finale = null, stamped = null, team }) => {
    const className = `${css.leaf} ${lead ? css.leaf_lead : ""} ${finale ? css[`leaf_${finale}`] : ""}`;
    if (!animated) {
        return (
            <span className={`${css.leaf_slot} ${side === "right" ? css.leaf_slot_right : ""}`} style={teamVars(team)}>
                <span className={className}>
                    <span className={css.leaf_pad} aria-hidden="true" />
                    <span className={css.leaf_value}>{score}</span>
                </span>
            </span>
        );
    }
    return (
        <span className={`${css.leaf_slot} ${side === "right" ? css.leaf_slot_right : ""}`} style={teamVars(team)}>
            {stamped ? <span key={`ripple-${stamped}`} className={css.ripple} aria-hidden="true" /> : null}
            <motion.span
                key={stamped ?? "leaf"}
                className={className}
                initial={stamped ? { scale: 0.82, rotate: side === "right" ? 14 : -14 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, ease: STAMP }}
            >
                <span className={css.leaf_pad} aria-hidden="true" />
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={score} className={css.leaf_value} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.3, transition: { duration: 0.14 } }} transition={{ duration: 0.26, ease: EASE }}>
                        {score}
                    </motion.span>
                </AnimatePresence>
            </motion.span>
        </span>
    );
};

const Ring = ({ share, animated }) => {
    const lit = Math.round(Math.max(0, Math.min(1, share)) * RING_STEPS);
    return (
        <svg className={css.ring} viewBox="-50 -50 100 100" aria-hidden="true">
            <path d={RING_TRACK} className={css.ring_track} />
            {animated ? RING.map((d, i) => <path key={d} d={d} className={`${css.ring_lit} ${i < lit ? css.ring_on : ""}`} />) : lit ? <path d={RING.slice(0, lit).join(" ")} className={`${css.ring_lit} ${css.ring_on}`} /> : null}
        </svg>
    );
};

const Bloom = ({ team }) => (
    <span className={css.bloom} style={teamVars(team)} aria-hidden="true">
        <motion.span className={css.bloom_flash} initial={{ opacity: 0.95, scale: 0.5 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }} />
        <svg className={css.bloom_svg} viewBox="-150 -150 300 300">
            {BLOOM_PETALS.map((angle, i) => (
                <motion.g key={angle} initial={{ rotate: angle - 30, scale: 0.4, opacity: 1 }} animate={{ rotate: angle + 12, scale: 2.4, opacity: 0 }} transition={{ duration: 1.15, delay: 0.16 + (i % 2) * 0.08, ease: [0.15, 0.8, 0.3, 1] }}>
                    <path d={PETAL} className={css.bloom_petal} />
                </motion.g>
            ))}
        </svg>
    </span>
);

const Centre = ({ centre, animated }) => (
    <div className={`${css.centre} ${css[`centre_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
        <Ring share={centre.share ?? 0} animated={animated} />
        {centre.tone === "gg" ? <motion.span className={css.centre_disc} aria-hidden="true" initial={centre.celebrate ? { scale: 0, rotate: -30 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.55, ease: STAMP }} /> : null}
        <span className={css.centre_text}>
            <span className={css.centre_small}>{centre.small}</span>
            {animated ? (
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={`${centre.tone === "gg"}-${centre.big}`} className={css.centre_big} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.15, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: EASE }}>
                        <Fit>{centre.big}</Fit>
                    </motion.span>
                </AnimatePresence>
            ) : (
                <span className={css.centre_big}>
                    <Fit>{centre.big}</Fit>
                </span>
            )}
        </span>
    </div>
);

const noteLine = (tag) => (tag.tone === "shoot" ? `${tag.side === "left" ? "◂ " : ""}${tag.text}${tag.side === "right" ? " ▸" : ""}` : tag.text);

const Note = ({ tag, link = null }) => (
    <span className={css.note_slot}>
        <span className={`${css.note} ${css[`note_${tag.tone}`] ?? ""}`} style={tag.team ? teamVars(tag.team) : undefined}>
            <span className={css.note_text}>
                <Fit>{noteLine(tag)}</Fit>
            </span>
        </span>
        {link}
    </span>
);

const StatusStrip = ({ status }) => {
    const [shown, setShown] = useState(status);
    const [open, setOpen] = useState(true);
    const latestRef = useRef(status);

    useEffect(() => {
        latestRef.current = status;
    });

    useEffect(() => {
        if (status.roll === shown.roll) {
            setOpen(true);
            return undefined;
        }
        setOpen(false);
        const timer = setTimeout(() => {
            setShown(latestRef.current);
            setOpen(true);
        }, DRIFT_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status.roll]);

    const tag = status.roll === shown.roll ? status.tag : shown.tag;
    const roll = status.roll === shown.roll ? status.roll : shown.roll;
    return (
        <div className={css.sub} data-open={open} data-kind={roll.split("-")[0]} style={tag.team ? teamVars(tag.team) : undefined}>
            <span className={css.sub_water} />
            <span className={`${css.sub_end} ${css.sub_end_left}`}>
                <End side="left" small />
            </span>
            <span className={`${css.sub_end} ${css.sub_end_right}`}>
                <End side="right" small />
            </span>
            <span className={css.sub_text}>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={tag.key} className={`${css.sub_line} ${css[`sub_line_${tag.tone}`] ?? ""}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5, transition: { duration: 0.13, ease: "easeIn" } }} transition={{ duration: 0.22, ease: EASE }}>
                        {noteLine(tag)}
                    </motion.span>
                </AnimatePresence>
            </span>
        </div>
    );
};

export const LotusBar = ({ left, right, centre, alert = false, ot = false, extended = false, stamped = null, tag = null, link = null, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const animated = left.animated !== false;
    return (
        <div className={css.bar_wrap}>
            <div className={`${css.bar} ${alert ? css.bar_alert : ""} ${ot ? css.bar_ot : ""} ${extended ? css.bar_extended : ""}`}>
                <End side="left" />
                <div className={`${css.water} ${tag ? css.water_noted : ""}`}>
                    <span className={css.water_alert} aria-hidden="true" />
                    <Side side="left" {...left} />
                    <LeafScore side="left" {...left} lead={leftScore >= rightScore} stamped={stamped?.side === "left" ? stamped.key : null} />
                    <Centre centre={centre} animated={animated} />
                    <LeafScore side="right" {...right} lead={rightScore >= leftScore} stamped={stamped?.side === "right" ? stamped.key : null} />
                    <Side side="right" {...right} />
                    {tag ? <Note tag={tag} link={link} /> : null}
                    {children}
                </div>
                <End side="right" />
                {centre.tone === "gg" && centre.celebrate !== false ? <Bloom team={centre.team} /> : null}
            </div>
        </div>
    );
};

const Panel = ({ cue: shown }) => (
    <AnimatePresence>
        {shown ? (
            <motion.div key={shown.key} className={`${css.panel} ${css[`panel_${shown.kind}`] ?? ""}`} style={shown.team ? teamVars(shown.team) : undefined} aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.3 } }}>
                <motion.span className={css.panel_water} initial={{ scaleX: 0.03 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0.03, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }} />
                <motion.span className={css.panel_end} initial={{ x: 0 }} animate={{ x: -428 }} exit={{ x: 0, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }}>
                    <End side="left" small />
                </motion.span>
                <motion.span className={css.panel_end} initial={{ x: 0 }} animate={{ x: 428 }} exit={{ x: 0, transition: { duration: 0.42, ease: EASE } }} transition={{ duration: 0.5, ease: EASE }}>
                    <End side="right" small />
                </motion.span>
                <motion.span className={css.panel_body} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.3, delay: 0.36 }}>
                    <span className={css.panel_head}>
                        {shown.team ? <PemCircle team={shown.team} className={css.panel_circle} /> : <LotusMark className={css.panel_mark} />}
                        <span className={css.panel_head_text}>
                            <Fit>{shown.head}</Fit>
                        </span>
                    </span>
                    {shown.blocks.map((block, i) => (
                        <motion.span key={i} className={css.panel_block} initial={{ opacity: 0, scale: 0.8, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.46 + i * 0.1, ease: STAMP }}>
                            <span className={css.panel_label}>{block.label}</span>
                            <span className={css.panel_value}>
                                <Fit>{block.value}</Fit>
                            </span>
                        </motion.span>
                    ))}
                </motion.span>
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate }) => {
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final", share: 1 };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate, share: 1 };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: penaltyAttempt, small: suddenDeath ? "Sudden" : "Attempt", share: 0 };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "ER", small: "Tiebreak", share: 0 };
    const total = roundTotalOf(s);
    return { tone: point ? "alert" : isPemExtendedRoundNow(s) ? "extended" : "normal", big: displayedRound, small: "Round", share: (Number(displayedRound) || 0) / Math.max(1, total) };
};

const statusRollOf = (s) => {
    if (s.banner) return "gg";
    if (s.tiebreakerPhase === "extended") return "er";
    if (s.tiebreakerPhase === "penalties") return "pens";
    return s.isOvertime ? `ot-${Math.max(1, s.overtimeBlock ?? 1)}` : "regular";
};

export const LotusSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live });
    return (
        <div ref={rowRef} className={`${css.hud} ${css.sets_wrap} ${live && chips.length ? css.sets_live : ""}`}>
            <div className={`${css.sets} ${extra ? pcss.hud_anchor : ""}`}>
                {extra}
                <span data-chip className={`${css.set} ${css.set_bo}`}>
                    <span className={css.set_label}>Best of</span>
                    <span className={css.set_value}>{bestOf}</span>
                </span>
                {chips.map((chip, i) => {
                    const Tag = onSelect ? "button" : "span";
                    const selected = selectedIndex === i;
                    return (
                        <Tag
                            key={chip.set}
                            data-chip
                            data-fresh={freshOf(i)}
                            type={onSelect ? "button" : undefined}
                            disabled={onSelect ? selected : undefined}
                            onClick={onSelect ? () => onSelect(i) : undefined}
                            className={`${css.set} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
                            style={chip.winnerTeam ? { "--set-color": chip.winnerTeam.color } : undefined}
                        >
                            <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
                            {chip.result ? (
                                <span className={css.set_value}>
                                    {chip.result.headStart ? "Adv." : `${chip.result.leftScore}-${chip.result.rightScore}`}
                                    {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                                </span>
                            ) : chip.status === "current" ? (
                                <span className={`${css.set_value} ${css.set_live}`}>Live</span>
                            ) : (
                                <span className={css.set_value}>-</span>
                            )}
                            {chip.status === "done" ? <span className={css.set_drop} aria-hidden="true" /> : null}
                            {freshOf(i) ? <span className={css.set_fx} aria-hidden="true" /> : null}
                        </Tag>
                    );
                })}
            </div>
        </div>
    );
};

const Plaque = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.plaque_wrap}>
        <div className={css.plaque}>
            <span className={css.plaque_live}>Live</span>
            {pemType && pemType !== "none" ? (
                <span className={css.plaque_trophy}>
                    <HudTrophy type={pemType} size={22} />
                </span>
            ) : (
                <LotusMark className={css.plaque_mark} />
            )}
            <span className={css.plaque_event}>
                {eventName}
                <span className={css.plaque_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.plaque_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </div>
    </div>
);

export function LotusScorebug({
    seriesState,
    setsToWin,
    displayedRound,
    eventName,
    eventNumber,
    stageText,
    point,
    activeCheat,
    finalRoundMinis,
    displayedMiniSquares,
    penaltyAttempt,
    suddenDeath,
    penaltyAttempts,
    overtimeToWin,
    entrance = false,
    pemType = null,
}) {
    const perksShown = useHudPerksShown();
    const s = seriesState;
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const squaresShown = preview ? 10 : displayedMiniSquares;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current;
    const roundWon = useRoundWon(s);
    const flow = useCueFlow(s, setsToWin);
    const toNextSet = flow.swapped === "NEXT_SET" || flow.swapped === "NEXT_SET_AFTER_PENALTIES";
    const toNextOt = flow.swapped === "NEXT_OT";
    const board = toNextSet ? nextSetView(s) : toNextOt ? otPreviewState(s) : s;
    const boardRound = toNextSet ? 1 : toNextOt ? otPreviewRound(s) : displayedRound;
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = winnerSideOf(s);
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const finaleFor = (side) => (winnerSide ? (winnerSide === side ? "won" : "lost") : null);
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const pearlsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return <Pearls kind="pens" side={side} team={team} total={attempts} results={results} nextIndex={!s.penaltyResolved && s.penaltyTurn === side ? results.length : null} />;
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return <Pearls side={side} team={team} total={squaresShown} lit={lit} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? board.roundWins ?? 0 : board.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner && !preview ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        finale: finaleFor(side),
        celebrate,
        cheat: isCheatTargeting(activeCheat, side),
        pearls: pearlsFor(side),
    });

    const status = {
        roll: statusRollOf(view),
        tag: liveTagOf({ s: preview ? { ...view, pendingAction: null } : s, view, point: preview ? null : point, overtimeToWin: preview ? 16 + (view.overtimeBlock - 1) * 3 : overtimeToWin, winnerTeam, celebrate }),
    };

    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Plaque eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="lotus" seriesState={s} />
            <LotusBar
                left={sideProps("left")}
                right={sideProps("right")}
                centre={liveCentre({ s: board, setsToWin, displayedRound: boardRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate })}
                alert={!!point && !s.banner && !flow.swapped}
                ot={!!board.isOvertime && !s.banner}
                extended={isPemExtendedRoundNow(board) && !s.banner}
                stamped={roundWon && !flow.cue && !s.banner ? roundWon : null}
            >
                <Panel cue={flow.cue} />
            </LotusBar>
            <StatusStrip status={status} />
            {setsToWin > 1 || perksShown ? <LotusSets live chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="faceoff" hud={css} seriesState={s} />} /> : null}
        </div>
    );
}

export const LotusRow = ({
    leftTeam,
    rightTeam,
    leftScore,
    rightScore,
    squaresTotal = 0,
    leftSquares = 0,
    rightSquares = 0,
    setLinesTotal = 0,
    leftSets = 0,
    rightSets = 0,
    leftGlow = false,
    rightGlow = false,
    leftOpacity = 1,
    rightOpacity = 1,
    penalties = null,
    leftLabel = "",
    rightLabel = "",
    roundNumber = null,
    winnerSide = null,
    extended = null,
    ggBanner = null,
    leftMomentumStreak = null,
    rightMomentumStreak = null,
}) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const ggTeam = ggBanner?.team ?? null;
    const finaleSide = ggBanner && !ggBanner.tie ? (leftGlow ? "left" : rightGlow ? "right" : null) : null;
    const finaleFor = (side) => (finaleSide ? (finaleSide === side ? "won" : "lost") : null);
    const label = String(leftLabel || rightLabel || "").replace(/!+$/, "");
    const winner = winnerSide === "left" ? leftTeam : winnerSide === "right" ? rightTeam : null;
    const attempts = penalties ? Math.max(penalties.leftResults?.length ?? 0, penalties.rightResults?.length ?? 0) : 0;
    const round = Number(roundNumber) || 0;

    const centre = ggBanner
        ? ggBanner.tie
            ? { tone: "final", big: "Draw", small: "Final", share: 1 }
            : { tone: "gg", big: "GG", small: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView, share: 1 }
        : penalties
            ? { tone: "tiebreak", big: attempts, small: attempts === 1 ? "Attempt" : "Attempts", share: 0 }
            : { tone: label ? "alert" : extended ? "extended" : "normal", big: roundNumber, small: "Round", share: round / Math.max(24, round) };

    const tag = rowTagOf({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber });

    const pearlsFor = (side) => {
        const opacity = side === "left" ? leftOpacity : rightOpacity;
        const team = side === "left" ? leftTeam : rightTeam;
        if (penalties) {
            return <Pearls kind="pens" side={side} team={team} total={Math.max(penalties.attemptsToDisplay ?? 0, attempts)} results={(side === "left" ? penalties.leftResults : penalties.rightResults) ?? []} opacity={opacity} />;
        }
        return <Pearls side={side} team={team} total={squaresTotal} lit={side === "left" ? leftSquares : rightSquares} opacity={opacity} />;
    };

    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        streak: (side === "left" ? leftMomentumStreak : rightMomentumStreak) ?? 0,
        finale: finaleFor(side),
        celebrate: inView,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        animated: false,
        pearls: pearlsFor(side),
    });

    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <LotusBar
                    left={sideProps("left")}
                    right={sideProps("right")}
                    centre={centre}
                    alert={!!label && !ggBanner}
                    extended={!!extended && !ggBanner}
                    tag={tag}
                    link={
                        extended?.onClick ? (
                            <button type="button" className={css.er_link} onClick={extended.onClick} title="Show this round in the Extended Rounds">
                                Extended Round
                            </button>
                        ) : null
                    }
                />
            </div>
        </div>
    );
};

export const LotusBoard = ({ leftTeam, rightTeam, leftScore, rightScore, setLinesTotal = 0, leftSets = 0, rightSets = 0, leftGlow = false, rightGlow = false, roundsPlayed = null, roundsLabel = "Rounds", ggBanner = null }) => {
    const ggTeam = ggBanner?.team ?? null;
    const centre = ggBanner
        ? { tone: "gg", big: "GG", small: "Series", team: ggTeam, celebrate: false, share: 1 }
        : roundsPlayed != null
            ? { tone: "normal", big: roundsPlayed, small: roundsLabel, share: 1 }
            : { tone: "tiebreak", big: "ER", small: "Extended", share: 0 };
    const sideProps = (side) => ({
        team: side === "left" ? leftTeam : rightTeam,
        score: side === "left" ? leftScore : rightScore,
        setsTotal: setLinesTotal,
        setsLit: side === "left" ? leftSets : rightSets,
        result: (side === "left" ? leftGlow : rightGlow) ? "won" : (side === "left" ? rightGlow : leftGlow) ? "lost" : null,
        finale: ggBanner && !ggBanner.tie ? ((side === "left" ? leftGlow : rightGlow) ? "won" : "lost") : null,
        animated: false,
    });

    return (
        <div className={`${css.hud} ${css.board}`}>
            <LotusBar left={sideProps("left")} right={sideProps("right")} centre={centre} />
        </div>
    );
};

const LeafRow = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={`${css.hud} ${css.pads}`}>
        {rounds.map((round, i) => {
            const revealed = i < revealedCount && !!round.winner;
            const isNext = !revealed && i === revealedCount;
            const team = round.winner === "left" ? leftTeam : rightTeam;
            const isClinch = revealed && clinchIndex === i;
            const faded = revealed && !!decidedWinner && round.winner !== decidedWinner;
            const clickable = revealed && !!onTileClick && !!round.roundKey;
            const Slot = clickable ? "button" : "span";
            return (
                <Slot
                    key={round.label}
                    type={clickable ? "button" : undefined}
                    data-ext-round-key={round.roundKey ?? undefined}
                    onClick={clickable ? () => onTileClick(round) : undefined}
                    title={revealed ? (clickable ? `Go to Round ${round.roundNumber}` : `${round.title}: Team ${team?.name}`) : round.title}
                    className={`${css.pad_slot} ${isNext ? css.pad_next : ""} ${clickable ? css.pad_link : ""} ${isClinch ? css.pad_clinch : ""}`}
                    style={revealed ? teamVars(team) : undefined}
                >
                    <span className={css.pad_label}>{round.label}</span>
                    <span className={css.pad_box}>
                        <AnimatePresence initial={false}>
                            {revealed ? (
                                <motion.span key="pad" className={css.pad} initial={animate ? { scale: 0.5, rotate: -40, opacity: 0 } : false} animate={{ scale: 1, rotate: 0, opacity: faded ? 0.4 : 1 }} transition={{ duration: 0.5, ease: STAMP }}>
                                    <PemCircle team={team} className={css.pad_circle} />
                                </motion.span>
                            ) : (
                                <motion.span key="blank" className={css.pad_blank} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                                    ?
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </span>
                    <span className={css.pad_name}>{revealed ? <Fit>{team?.name}</Fit> : " "}</span>
                    {revealed && round.miniLeft != null && round.miniRight != null ? (
                        <span className={css.pad_minis}>
                            {round.miniLeft}:{round.miniRight}
                        </span>
                    ) : null}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.pad_minis}>Round {round.roundNumber}</span> : null}
                    {isClinch ? <span className={css.pad_clinch_tag}>Clinched</span> : null}
                </Slot>
            );
        })}
    </div>
);

export const LotusErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <End side="left" />
        <div className={css.er_track_water}>
            <LeafRow {...props} />
        </div>
        <End side="right" />
    </div>
);

export const LotusExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const end = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <div className={`${css.er_end} ${er.decided ? (er.decided === side ? css.er_end_won : css.er_end_lost) : ""}`} style={teamVars(team)}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.er_end_circle} />
                </HudPickSpot>
                <span className={css.er_end_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.er_end_leaf}>
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={score} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: STAMP }}>
                            {score}
                        </motion.span>
                    </AnimatePresence>
                </span>
            </div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <motion.div className={css.er_panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <Plaque eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <div className={css.er_bar}>
                    <End side="left" />
                    <motion.div className={css.er_water} initial={{ scaleX: 0.05 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, ease: EASE }}>
                        <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                        <div className={css.er_body}>
                            {end("left")}
                            <LeafRow rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                            {end("right")}
                        </div>
                        <span className={css.er_compared}>
                            Compared {er.revealedCount} / {er.total}
                        </span>
                    </motion.div>
                    <End side="right" />
                </div>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div>
    );
};

const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export const LotusDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => {
            const right = side.side === "right";
            return (
                <motion.div key={side.side} className={`${css.card} ${right ? css.card_right : ""} ${side.good === true ? css.card_win : side.good === false ? css.card_loss : ""}`} style={teamVars(side.team)} initial={{ opacity: 0, x: right ? 26 : -26 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                    <span className={css.card_leaf} aria-hidden="true" />
                    <span className={css.card_text}>
                        <span className={css.card_team}>
                            <Fit>{side.team?.name}</Fit>
                        </span>
                        <span className={css.card_caption}>
                            <Fit>{lowerFirst(side.caption)}</Fit>
                        </span>
                    </span>
                    <motion.span className={css.card_value} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.12, ease: STAMP }}>
                        {side.value.toFixed(2)}
                    </motion.span>
                </motion.div>
            );
        })}
        <span className={css.duel_knot} data-winner={winner} aria-hidden="true">
            <DuelSign winner={winner} size={17} />
        </span>
    </div>
);

export function LotusIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone, official = false }) {
    const { vw } = useScene();
    const [open, setOpen] = useState(() => isFreshPemSeries(seriesState));

    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => setOpen(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) onDone?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const left = seriesState.leftTeam;
    const right = seriesState.rightTeam;
    const out = { duration: 0.22, ease: "easeIn" };
    const drift = { duration: 0.5, ease: EASE };

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="lotus-intro" className={`${css.hud} ${css.intro}`} onClick={() => setOpen(false)} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.5 } }}>
                    <span className={css.intro_petals} aria-hidden="true">
                        {INTRO_PETALS.map((petal, i) => (
                            <motion.svg key={i} className={css.intro_petal} viewBox="-16 -54 32 56" style={{ left: `${petal.x}%`, top: `${petal.y * 0.4 - 10}%` }} initial={{ opacity: 0, y: 0, rotate: petal.x * 3 }} animate={{ opacity: [0, 0.8, 0.8, 0], y: 340 + petal.y * 2, rotate: petal.x * 3 + 160 }} transition={{ duration: INTRO_MS / 1000, delay: petal.d * 2, ease: "linear" }}>
                                <path d={PETAL} />
                            </motion.svg>
                        ))}
                    </span>
                    <div className={css.intro_bar}>
                        <motion.span className={css.intro_water} initial={{ scaleX: 0.04 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0.04, transition: drift }} transition={{ duration: 1, delay: 0.25, ease: EASE }} />
                        <motion.span className={css.intro_end} initial={{ x: 0 }} animate={{ x: vw(-46) }} exit={{ x: 0, transition: drift }} transition={{ duration: 1, delay: 0.25, ease: EASE }}>
                            <End side="left" />
                        </motion.span>
                        <motion.span className={css.intro_end} initial={{ x: 0 }} animate={{ x: vw(46) }} exit={{ x: 0, transition: drift }} transition={{ duration: 1, delay: 0.25, ease: EASE }}>
                            <End side="right" />
                        </motion.span>
                        <motion.div className={css.intro_body} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: out }} transition={{ duration: 0.4, delay: 0.95 }}>
                            <span className={css.intro_kicker}>
                                <LotusMark className={css.intro_mark} />
                                {official ? "Official match" : "Lotus match"}
                            </span>
                            <span className={css.intro_event}>
                                {pemType && pemType !== "none" ? (
                                    <span className={css.intro_trophy}>
                                        <HudTrophy type={pemType} size={42} />
                                    </span>
                                ) : null}
                                {eventName}
                                <span className={css.plaque_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_sub}>
                                {stageText} · Best of {setsToWin * 2 - 1}
                            </span>
                            <div className={css.intro_teams}>
                                {[
                                    ["left", left],
                                    ["right", right],
                                ].map(([side, team], i) => (
                                    <motion.div key={side} className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 1.2 + i * 0.12, ease: EASE }}>
                                        <motion.span className={css.intro_leaf} initial={{ scale: 0.6, rotate: side === "left" ? -50 : 50, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 1.4 + i * 0.12, ease: STAMP }}>
                                            <HudPickSpot side={side} hud="intro">
                                                <PemCircle team={team} className={css.intro_circle} />
                                            </HudPickSpot>
                                        </motion.span>
                                        <span className={css.intro_name}>
                                            <Fit>{team?.name}</Fit>
                                        </span>
                                        <IntroHome team={team} className={css.intro_home} />
                                    </motion.div>
                                ))}
                                <motion.span className={css.intro_vs} initial={{ opacity: 0, scale: 0.4, rotate: -60 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.6, delay: 1.75, ease: STAMP }}>
                                    <span className={css.intro_vs_text}>VS</span>
                                </motion.span>
                            </div>
                            <span className={css.intro_stem}>
                                <motion.span className={css.intro_stem_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 2000) / 1000, delay: 1.9, ease: "linear" }} />
                            </span>
                        </motion.div>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
