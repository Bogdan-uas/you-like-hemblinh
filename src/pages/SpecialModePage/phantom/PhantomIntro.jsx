import { useEffect, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import IntroHome from "../worldMap/IntroHome.jsx";
import base from "../SpecialModePage.module.css";
import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";
import { BestOfBadge } from "../components/BestOfBadge.jsx";
import { tr, trTeam } from "../../../i18n/translate.js";

const INTRO_MS = 3900;
const EASE = [0.22, 1, 0.36, 1];
const FLICKER = { opacity: [0, 0.55, 0.12, 0.8, 0.35, 1], times: [0, 0.18, 0.34, 0.55, 0.72, 1] };

const gradientText = (team) => ({
    backgroundImage: team?.gradient ?? `linear-gradient(${team?.color ?? "#2e2f42"}, ${team?.color ?? "#2e2f42"})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: "100% 100%",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    color: "transparent",
});

export function PhantomIntro({ seriesState, kicker, title = "Exhibition", setsToWin, onDone }) {
    const [open, setOpen] = useState(true);

    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => setOpen(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [open]);

    const witness = seriesState.leftTeam;
    const phantom = seriesState.rightTeam;
    const letters = [...tr(title).toUpperCase()];

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div
                    key="phantom-intro"
                    className={ph.intro}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.35, ease: "easeIn" } }}
                >
                    <span className={ph.intro_moon} aria-hidden="true" />
                    <span className={ph.backdrop_fog} aria-hidden="true" />
                    <span className={ph.backdrop_fog} data-slow="" aria-hidden="true" />
                    <span className={ph.backdrop_fog} data-low="" aria-hidden="true" />
                    <span className={ph.backdrop_veil} aria-hidden="true" />
                    <motion.div
                        className={ph.intro_stage}
                        initial={{ scale: 0.96 }}
                        animate={{ scale: 1.015 }}
                        transition={{ duration: INTRO_MS / 1000 + 0.6, ease: "linear" }}
                        exit={{ opacity: 0, y: -60, transition: { duration: 0.6, ease: [0.55, 0, 0.75, 0.2] } }}
                    >
                        <div className={ph.intro_crest}>
                            <motion.span
                                className={ph.intro_halo}
                                aria-hidden="true"
                                initial={{ opacity: 0, scale: 0.4 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
                            />
                            <motion.span
                                className={ph.intro_crest_face}
                                initial={{ opacity: 0, y: 34 }}
                                animate={{ ...FLICKER, y: 0 }}
                                transition={{ opacity: { duration: 0.9, delay: 0.35, ease: "linear" }, y: { duration: 1.1, delay: 0.35, ease: EASE } }}
                            >
                                <PhantomCrest size={128} />
                            </motion.span>
                        </div>
                        <motion.span
                            className={ph.reveal_kicker}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.95, ease: EASE }}
                        >
                            {kicker}
                        </motion.span>
                        <h2 className={ph.intro_title} aria-label={title}>
                            {letters.map((letter, i) => (
                                <motion.span
                                    key={i}
                                    aria-hidden="true"
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.55, delay: 1.05 + i * 0.05, ease: EASE }}
                                >
                                    {letter}
                                </motion.span>
                            ))}
                        </h2>
                        <motion.span
                            className={ph.intro_thread}
                            aria-hidden="true"
                            initial={{ scaleX: 0, opacity: 0 }}
                            animate={{ scaleX: 1, opacity: 1 }}
                            transition={{ duration: 0.8, delay: 1.45, ease: EASE }}
                        />
                        <div className={ph.intro_teams}>
                            <motion.div
                                className={ph.intro_team}
                                initial={{ opacity: 0, x: -120 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.7, delay: 1.75, ease: EASE }}
                            >
                                <span className={ph.intro_disc} style={{ background: witness?.gradient ?? witness?.color, "--team-color": witness?.color ?? "#8b909e" }} />
                                <span className={`${base.team_name_fancy} ${ph.intro_name}`} style={gradientText(witness)}>
                                    <span className={base.team_name_prefix}>Team</span> {trTeam(witness?.name)}
                                </span>
                                <IntroHome team={witness} className={ph.intro_home} />
                            </motion.div>
                            <motion.div
                                className={ph.intro_middle}
                                initial={{ opacity: 0, scale: 0.6 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, delay: 2.15, ease: EASE }}
                            >
                                <span className={ph.intro_vs}>vs</span>
                                <BestOfBadge bestOf={setsToWin * 2 - 1} size={22} />
                            </motion.div>
                            <motion.div
                                className={ph.intro_team}
                                initial={{ opacity: 0, y: 26 }}
                                animate={{ ...FLICKER, y: 0 }}
                                transition={{ opacity: { duration: 1, delay: 1.85, ease: "linear" }, y: { duration: 1, delay: 1.85, ease: EASE } }}
                            >
                                <span className={`${ph.intro_disc} ${ph.intro_disc_phantom}`} style={{ background: phantom?.gradient ?? phantom?.color, "--team-color": phantom?.color ?? "#5a6192" }}>
                                    <PhantomCrest size={92} glow={false} />
                                </span>
                                <span className={`${base.team_name_fancy} ${ph.intro_name}`} style={gradientText(phantom)}>
                                    <span className={base.team_name_prefix}>Team</span> {phantom?.name}
                                </span>
                                <span className={ph.intro_nemo}>Point Nemo</span>
                            </motion.div>
                        </div>
                    </motion.div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
