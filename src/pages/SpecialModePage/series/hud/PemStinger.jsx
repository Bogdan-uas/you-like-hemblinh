// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import css from "./PemStinger.module.css";
import { PemTrophy } from "./PemParts.jsx";
import { getPemExtendedCue, getPemStingerCue } from "./pemHud.js";
import { useCueFlow, useRoundWon } from "./hudFlow.js";
import { tr } from "../../../../i18n/translate.js";

const LAND_MS = 750;
const BLADES = 8;
const SLAM = [0.76, 0, 0.18, 1];
const BURST = [0.7, 0, 0.84, 0.3];
const RISE = [0.16, 1, 0.3, 1];

const order = (i, from) => (from === "right" ? BLADES - 1 - i : from === "left" ? i : Math.abs(i - (BLADES - 1) / 2));

const blade = (lead) => ({
    off: ({ i }) => ({ transform: i % 2 ? "translateY(104%)" : "translateY(-104%)" }),
    on: ({ i, from }) => ({ transform: "translateY(0%)", transition: { duration: 0.44, ease: SLAM, delay: lead + order(i, from) * 0.034 } }),
    out: ({ i, from }) => ({ transform: i % 2 ? "translateY(-104%)" : "translateY(104%)", transition: { duration: 0.42, ease: BURST, delay: 0.16 - lead * 0.8 + order(i, from) * 0.026 } }),
});

const BACK = blade(0);
const FRONT = blade(0.13);

const rise = {
    off: { transform: "translateY(112%)" },
    on: (delay) => ({ transform: "translateY(0%)", transition: { duration: 0.6, ease: RISE, delay } }),
    out: { transform: "translateY(-112%)", transition: { duration: 0.2, ease: "easeIn" } },
};

const line = {
    off: { transform: "scaleX(0)" },
    on: { transform: "scaleX(1)", transition: { duration: 0.7, ease: RISE, delay: 0.62 } },
    out: { transform: "scaleX(0)", transition: { duration: 0.18, ease: "easeIn" } },
};

const trophy = {
    off: { transform: "scale(0.2) rotate(-24deg)", opacity: 0 },
    on: { transform: "scale(1) rotate(0deg)", opacity: 1, transition: { type: "spring", stiffness: 320, damping: 17, delay: 0.5, opacity: { duration: 0.12, delay: 0.5 } } },
    out: { transform: "scale(0.5) rotate(0deg)", opacity: 0, transition: { duration: 0.18, ease: "easeIn" } },
};

const ring = {
    off: { transform: "scale(0.4)", opacity: 0 },
    on: { transform: "scale(2.4)", opacity: [0, 0.85, 0], transition: { duration: 0.75, ease: "easeOut", delay: 0.56 } },
    out: { opacity: 0 },
};

const glint = {
    off: { transform: "translateX(-160%)" },
    on: { transform: "translateX(760%)", transition: { duration: 0.95, ease: [0.4, 0, 0.3, 1], delay: 0.72 } },
    out: { opacity: 0, transition: { duration: 0.1 } },
};

const Blades = ({ from, wide = false }) =>
    [BACK, FRONT].map((variants, layer) => (
        <span key={layer} className={`${css.blades} ${layer ? css.blades_front : css.blades_back} ${wide ? css.blades_wide : ""}`}>
            {Array.from({ length: BLADES }, (_, i) => (
                <span key={i} className={css.slot} style={{ "--i": i }}>
                    <motion.span className={css.blade} data-shade={(i * 5) % 4} custom={{ i, from }} variants={variants} />
                </span>
            ))}
        </span>
    ));

const bandPanel = {
    off: { opacity: 0 },
    on: { opacity: 1, transition: { duration: 0.35, ease: "easeOut", delay: 0.6 } },
    out: { opacity: 0, transition: { duration: 0.1 } },
};

export const PemIntroBand = ({ panelClass }) => (
    <>
    <motion.span className={css.band_shadow} initial="off" animate="on" exit="out" variants={bandPanel} aria-hidden="true" />
    <motion.span className={css.band} initial="off" animate="on" exit="out" aria-hidden="true">
        <Blades from="centre" wide />
        <motion.span className={`${panelClass} ${css.band_panel}`} variants={bandPanel} />
        <motion.span className={css.glint} variants={glint} />
    </motion.span>
    </>
);

export const PemStinger = ({ seriesState: s, setsToWin, pemType }) => {
    const { cue } = useCueFlow(s, setsToWin, { delay: LAND_MS });
    const words = cue ? getPemExtendedCue(s) ?? getPemStingerCue(s, setsToWin) : null;
    const team = cue?.kind === "set" ? cue.team : null;
    const from = cue?.side ?? "centre";

    return (
        <AnimatePresence>
            {cue && words ? (
                <motion.div
                    key={cue.key}
                    className={css.stinger}
                    style={{ "--blade": team?.gradient ?? "linear-gradient(180deg, #ffffff 0%, #a9baff 100%)" }}
                    initial="off"
                    animate="on"
                    exit="out"
                    aria-hidden="true"
                >
                    <Blades from={from} />
                    <motion.span className={css.glint} variants={glint} />
                    <span className={css.content}>
                        <motion.span className={`${css.line} ${css.line_left}`} variants={line} />
                        <span className={css.mark}>
                            <motion.span className={css.ring} variants={ring} />
                            <motion.span className={css.trophy} variants={trophy}>
                                <PemTrophy type={pemType} size={42} />
                            </motion.span>
                        </span>
                        <span className={css.words}>
                            <span className={css.mask}>
                                <motion.span className={css.sub} variants={rise} custom={0.74}>
                                    {words.sub}
                                </motion.span>
                            </span>
                            <span className={`${css.mask} ${css.headline}`}>
                                {[...tr(words.text)].map((letter, i) => (
                                    <motion.span key={i} className={css.letter} variants={rise} custom={0.56 + i * 0.024}>
                                        {letter === " " ? "\u00a0" : letter}
                                    </motion.span>
                                ))}
                            </span>
                        </span>
                        <motion.span className={`${css.line} ${css.line_right}`} variants={line} />
                    </span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

export const PemRoundSweep = ({ seriesState: s, paper = false }) => {
    const won = useRoundWon(s, 900);
    if (!won) return null;
    const team = won.side === "left" ? s.leftTeam : s.rightTeam;
    return (
        <span key={won.key} className={`${css.sweep} ${paper ? css.sweep_paper : ""}`} data-side={won.side} style={{ "--blade": team?.gradient ?? team?.color, "--team-color": team?.color }} aria-hidden="true">
            <span className={css.sweep_wash} />
            <span className={css.sweep_blade} />
            <span className={css.sweep_edge} />
        </span>
    );
};
