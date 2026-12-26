import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { FaForwardFast, FaStop } from "react-icons/fa6";
import css from "./QuickSim.module.css";
import { QUICK_SIM_SCOPES } from "./useQuickSim.js";

export function QuickSimControl({ running, runningLabel, canStart, onStart, onStop }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => {
            if (!rootRef.current?.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("pointerdown", onDown);
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("pointerdown", onDown);
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    if (!running && !canStart) return null;

    return (
        <div ref={rootRef} className={css.root}>
            <AnimatePresence>
                {open && !running ? (
                    <motion.div
                        className={css.menu}
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className={css.menu_title}>Quick simulation</span>
                        <span className={css.menu_note}>Every match gets a random pick and is played instantly.</span>
                        {QUICK_SIM_SCOPES.map((scope) => (
                            <button
                                key={scope.id}
                                type="button"
                                className={css.option}
                                onClick={() => {
                                    setOpen(false);
                                    onStart(scope.id);
                                }}
                            >
                                <span className={css.option_label}>{scope.label}</span>
                                <span className={css.option_hint}>{scope.hint}</span>
                            </button>
                        ))}
                    </motion.div>
                ) : null}
            </AnimatePresence>
            {running ? (
                <button data-festive-ledge="" type="button" className={`${css.pill} ${css.pill_running}`} onClick={onStop} title="Stop the quick simulation">
                    <span className={css.spinner} aria-hidden="true" />
                    <span className={css.pill_text}>Simulating · {runningLabel}</span>
                    <FaStop className={css.pill_icon} aria-hidden="true" />
                </button>
            ) : (
                <button data-festive-ledge="" type="button" className={`${css.pill} ${open ? css.pill_open : ""}`} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                    <FaForwardFast className={css.pill_icon} aria-hidden="true" />
                    <span className={css.pill_text}>Quick simulate</span>
                </button>
            )}
        </div>
    );
}
