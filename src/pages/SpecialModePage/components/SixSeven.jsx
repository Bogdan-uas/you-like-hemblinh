import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import s from "./SixSeven.module.css";
import { SIX_SEVEN_ROUNDS, seriesRoundsOf } from "../logic/sixSeven.js";

export function SixSevenDigits({ bob = false, className = "", style }) {
    return (
        <span className={`${s.digits} ${className}`} data-bob={bob === "once" ? "once" : bob ? "" : undefined} style={style}>
            <span className={s.six}>6</span>
            <span className={s.seven}>7</span>
        </span>
    );
}

export function SixSevenStamp({ className = "", style }) {
    return (
        <span className={`${s.stamp} ${className}`} style={style} aria-label="67">
            <SixSevenDigits />
        </span>
    );
}

const CUE_MS = 2800;

export function SixSevenCue({ seriesState, disabled = false }) {
    const [shown, setShown] = useState(null);
    const doneRef = useRef(null);
    const banner = seriesState?.banner ?? null;
    const hit = !!banner && !disabled && seriesRoundsOf(seriesState) === SIX_SEVEN_ROUNDS;

    useEffect(() => {
        if (!hit || doneRef.current === banner) return;
        doneRef.current = banner;
        setShown(Date.now());
    }, [hit, banner]);

    useEffect(() => {
        if (!shown) return undefined;
        const timer = setTimeout(() => setShown(null), CUE_MS);
        return () => clearTimeout(timer);
    }, [shown]);

    return (
        <AnimatePresence>
            {shown ? (
                <motion.div
                    key={shown}
                    className={s.cue}
                    initial={{ opacity: 0, scale: 0.6, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: -16 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    aria-hidden="true"
                >
                    <SixSevenDigits bob className={s.cue_digits} />
                    <span className={s.cue_label}>67 rounds</span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
