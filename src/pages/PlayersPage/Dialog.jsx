import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { lockPageScroll } from "../../components/PageScrollbar/scrollLock.js";

const STILL = { transition: "none" };

function Window({ title, wide, className, onClose, children }) {
    const windowRef = useRef(null);
    const closeRef = useRef(onClose);

    useEffect(() => {
        closeRef.current = onClose;
    });

    useEffect(() => {
        const before = document.activeElement;
        const unlock = lockPageScroll();
        windowRef.current?.focus({ preventScroll: true });
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            closeRef.current();
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            unlock();
            before?.focus?.({ preventScroll: true });
        };
    }, []);

    return (
        <motion.div
            className={page.settings_overlay}
            data-key-blocker
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={STILL}
            onPointerDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <motion.div
                ref={windowRef}
                className={`${css.dialog} ${wide ? css.dialog_wide : ""} ${className}`}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                data-lenis-prevent
                initial={{ opacity: 0, y: 32, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 280, damping: 26 }}
                style={STILL}
            >
                <h2 className={css.dialog_title}>{title}</h2>
                {children}
            </motion.div>
        </motion.div>
    );
}

export function Dialog({ open, title, wide = false, className = "", onClose, children }) {
    return createPortal(
        <AnimatePresence>
            {open ? (
                <Window key="dialog" title={title} wide={wide} className={className} onClose={onClose}>
                    {children}
                </Window>
            ) : null}
        </AnimatePresence>,
        document.body,
    );
}
