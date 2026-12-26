import { useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { animate, motion, useMotionValue } from "framer-motion";
import css from "./Progress.module.css";
import { HOLD_MS } from "./holdTime.js";

export function HoldButton({ text, doneText, onDone }) {
    const fill = useMotionValue(0);
    const controlsRef = useRef(null);
    const [label, setLabel] = useState(text);

    const start = () => {
        controlsRef.current?.stop();
        setLabel("Keep holding...");
        controlsRef.current = animate(fill, 1, {
            duration: ((1 - fill.get()) * HOLD_MS) / 1000,
            ease: "linear",
            onComplete: () => {
                setLabel(doneText);
                onDone();
            },
        });
    };

    const cancel = () => {
        if (fill.get() >= 1) return;
        controlsRef.current?.stop();
        setLabel(text);
        controlsRef.current = animate(fill, 0, { duration: 0.25 });
    };

    return (
        <button
            type="button"
            className={css.hold}
            onPointerDown={start}
            onPointerUp={cancel}
            onPointerLeave={cancel}
            onPointerCancel={cancel}
            onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) start();
            }}
            onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") cancel();
            }}
        >
            <motion.span className={css.hold_fill} style={{ scaleX: fill }} />
            <span className={css.hold_label}>{label}</span>
        </button>
    );
}
