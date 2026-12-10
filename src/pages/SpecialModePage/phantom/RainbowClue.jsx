import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import page from "../SpecialModePage.module.css";
import ph from "./Phantom.module.css";
import { RAINBOW, eggOf, stageAtLeast } from "./phantomQuest.js";
import { progressPatchEgg, useProgress } from "../progress/progressStore.js";

const RIDDLE = [
    "After the rain, seven lights climb the sky,",
    "the warmest first and the deepest last.",
    "Back each of them on its own day and let each one win,",
    "in the very order the sky keeps.",
    "Stumble on the one that is due, and the climb begins again.",
    "Finish it, and something nameless is left in the Hall.",
];

function RiddleModal({ lit, done, onClose }) {
    useEffect(() => lockPageScroll(), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            e.stopImmediatePropagation();
            onClose();
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [onClose]);

    return createPortal(
        <motion.div className={ph.riddle_overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={onClose} data-lenis-prevent>
            <motion.div
                className={ph.riddle}
                role="dialog"
                aria-label="Seven lights"
                initial={{ opacity: 0, y: 26, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
            >
                <span className={ph.riddle_arc} aria-hidden="true">
                    {RAINBOW.map((light, i) => (
                        <span key={light.name} className={ph.riddle_band} data-lit={i < lit || undefined} style={{ "--light": light.color, "--band": i }} />
                    ))}
                </span>
                <span className={ph.riddle_kicker}>Seven lights</span>
                <p className={ph.riddle_text}>
                    {RIDDLE.map((line) => (
                        <span key={line}>{line}</span>
                    ))}
                </p>
                <span className={ph.riddle_lights}>
                    {RAINBOW.map((light, i) => (
                        <span key={light.name} className={ph.riddle_light} data-lit={i < lit || undefined} style={{ "--light": light.color }} title={i < lit ? light.name : undefined} />
                    ))}
                </span>
                <span className={ph.riddle_note}>{done ? "All seven are lit. The Hall of Fame keeps something for you." : lit ? `${lit} of 7 lit` : "Not a single light is lit yet."}</span>
                <button type="button" className={`${page.cancel_button} ${ph.ghost_button}`} onClick={onClose}>
                    Close
                </button>
            </motion.div>
        </motion.div>,
        document.body,
    );
}

export function RainbowClue() {
    const { progress } = useProgress();
    const egg = eggOf(progress);
    const [open, setOpen] = useState(false);
    const done = stageAtLeast(egg, "cracked");
    const lit = done ? RAINBOW.length : egg.stage === "riddle" ? egg.rainbow : 0;

    const openRiddle = () => {
        if (egg.stage === "none") progressPatchEgg({ stage: "riddle", rainbow: 0, riddleAt: new Date().toISOString() });
        setOpen(true);
    };

    return (
        <>
            <button type="button" className={ph.clue} onClick={openRiddle} aria-label="Seven faint lights">
                {RAINBOW.map((light, i) => (
                    <span key={light.name} className={ph.clue_dot} data-lit={i < lit || undefined} style={{ "--light": light.color }} />
                ))}
            </button>
            <AnimatePresence>{open ? <RiddleModal key="riddle" lit={lit} done={done} onClose={() => setOpen(false)} /> : null}</AnimatePresence>
        </>
    );
}

export function RainbowGlint({ glint }) {
    return (
        <span className={ph.glint} data-broken={glint.broken || undefined} data-done={glint.done || undefined} style={{ "--glint": glint.color }} aria-hidden="true">
            <span className={ph.glint_ring} />
            <span className={ph.glint_ring} data-late="" />
        </span>
    );
}
