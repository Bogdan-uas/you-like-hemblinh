import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import page from "../SpecialModePage.module.css";
import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";
import { PHANTOM_TEAM } from "./phantomQuest.js";

const SCORES = [
    [2, 0],
    [2, 1],
    [2, 0],
    [2, 0],
    [2, 1],
];

const hashOf = (text) => [...String(text)].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 100003, 7);

export function GhostMarker({ onOpen }) {
    return (
        <button type="button" className={ph.ghost_city} onClick={onOpen} aria-label="A faint light in the ocean">
            <span className={ph.ghost_city_ring} aria-hidden="true" />
            <span className={ph.ghost_city_dot} aria-hidden="true" />
        </button>
    );
}

export function GhostHistory({ teams, witness, onClose }) {
    const victims = useMemo(() => {
        const pool = teams.filter((team) => !witness || String(team.id) !== String(witness.id));
        const seed = hashOf(witness?.id ?? "none");
        const picked = [];
        for (let i = 0; picked.length < SCORES.length && i < pool.length * 3; i++) {
            const team = pool[(seed + i * 17) % pool.length];
            if (team && !picked.includes(team)) picked.push(team);
        }
        return picked;
    }, [teams, witness]);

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
        <motion.div className={ph.history_overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onClose} data-lenis-prevent>
            <motion.div
                className={ph.history}
                role="dialog"
                aria-label="Season 0"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
            >
                <span className={ph.history_head}>
                    <span className={ph.attempt_circle} style={{ background: PHANTOM_TEAM.gradient, boxShadow: PHANTOM_TEAM.shadow, width: 64, height: 64 }}>
                        <PhantomCrest size={52} glow={false} />
                    </span>
                    <span className={ph.history_titles}>
                        <span className={ph.reveal_kicker}>Match history · Season 0</span>
                        <b className={ph.history_title}>Team Phantom</b>
                        <span className={ph.history_sub}>No country · no city · no rating</span>
                    </span>
                </span>
                <span className={ph.history_list}>
                    {victims.map((team, i) => (
                        <span key={team.id} className={ph.history_row} style={{ "--delay": `${i * 90}ms` }}>
                            <span className={ph.history_when}>Day {i + 1}</span>
                            <span className={ph.history_dot} style={{ background: PHANTOM_TEAM.gradient }} />
                            <span className={ph.history_name}>Team Phantom</span>
                            <b className={ph.history_score}>
                                {SCORES[i][0]} : {SCORES[i][1]}
                            </b>
                            <span className={ph.history_name}>Team {team.name}</span>
                            <span className={ph.history_dot} style={{ background: team.gradient || team.color }} />
                        </span>
                    ))}
                    <span className={ph.history_row} data-torn="" style={{ "--delay": `${victims.length * 90}ms` }}>
                        <span className={ph.history_when}>Day {victims.length + 1}</span>
                        <span className={ph.history_dot} style={{ background: PHANTOM_TEAM.gradient }} />
                        <span className={ph.history_name}>Team Phantom</span>
                        <b className={ph.history_score}>? : ?</b>
                        <span className={ph.history_name}>{witness ? `Team ${witness.name}` : "???"}</span>
                        <span className={ph.history_dot} style={{ background: witness ? witness.gradient || witness.color : "#2a2c3e" }} />
                    </span>
                </span>
                <p className={ph.history_note}>
                    {witness
                        ? `The record is torn after the last match. Team ${witness.name} was the last to see them, and its trophy room still keeps a mark of that night.`
                        : "The record is torn after the last match, and the name of the last witness is gone. It returns, once a team has a trophy room of its own."}
                </p>
                <button type="button" className={`${page.cancel_button} ${ph.ghost_button}`} onClick={onClose}>
                    Close
                </button>
            </motion.div>
        </motion.div>,
        document.body,
    );
}
