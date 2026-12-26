import { useEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import ui from "../GamblingUi.module.css";
import css from "../GamblingPage.module.css";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import { BOOSTERS, BOOSTER_KEYS, STARTER_BOOSTERS } from "../logic/mechanics.js";
import { useProgress, progressSetBoosterSlots } from "../../SpecialModePage/progress/progressStore.js";
import { gBoostOf } from "../../SpecialModePage/progress/gamblingBoosters.js";
import { levelInfo } from "../../SpecialModePage/progress/progressConfig.js";

const SLOT_NAMES = ["Left", "Middle", "Right"];

const slotAt = (x, y) => {
    const hit = document.elementsFromPoint(x, y).find((el) => el.closest?.("[data-loadout-slot]"));
    const slot = hit?.closest("[data-loadout-slot]");
    return slot ? Number(slot.dataset.loadoutSlot) : null;
};

const placed = (slots, key, index) => {
    const next = [...slots];
    const from = next.indexOf(key);
    if (from === index) return slots;
    if (from >= 0) next[from] = next[index];
    next[index] = key;
    return next;
};

const DragCard = ({ bkey, held, onHover, onDrop, onPick, children, className, disabled }) => {
    const dragged = useRef(false);
    return (
        <motion.button
            data-own-motion=""
            type="button"
            className={className}
            data-held={held || undefined}
            drag={!disabled}
            dragSnapToOrigin
            dragTransition={{ bounceStiffness: 600, bounceDamping: 40 }}
            dragElastic={1}
            dragMomentum={false}
            whileDrag={{ scale: 1.06, zIndex: 20 }}
            onTapStart={() => {
                dragged.current = false;
            }}
            onDragStart={() => {
                dragged.current = true;
            }}
            onDrag={(e) => onHover(slotAt(e.clientX, e.clientY))}
            onDragEnd={(e) => {
                onHover(null);
                onDrop(bkey, slotAt(e.clientX, e.clientY));
            }}
            onTap={() => {
                if (!disabled && !dragged.current) onPick(bkey);
            }}
            disabled={disabled}
        >
            {children}
        </motion.button>
    );
};

const BoosterLoadout = ({ onClose }) => {
    const { progress } = useProgress();
    const boost = gBoostOf(progress);
    const level = levelInfo(progress.xp).level;
    const [held, setHeld] = useState(null);
    const [hoverSlot, setHoverSlot] = useState(null);
    const droppedAt = useRef(0);
    useEffect(() => lockPageScroll(), []);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);
    const owned = (key) => STARTER_BOOSTERS.includes(key) || boost.owned.includes(key);
    const drop = (key, index) => {
        droppedAt.current = Date.now();
        setHeld(null);
        if (index !== null) progressSetBoosterSlots(placed(boost.slots, key, index));
    };
    const justDropped = () => Date.now() - droppedAt.current < 400;
    const pick = (key) => {
        if (!justDropped()) setHeld((h) => (h === key ? null : key));
    };
    const tapSlot = (index) => {
        if (justDropped()) return;
        if (held) {
            drop(held, index);
            droppedAt.current = 0;
            return;
        }
        setHeld(boost.slots[index]);
    };
    return (
        <motion.div className={ui.detail_overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose}>
            <motion.div
                className={`${ui.over} ${ui.loadout}`}
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ type: "spring", stiffness: 160, damping: 20 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={ui.loadout_head}>
                    <span className={ui.kicker}>Gambling Page</span>
                    <h2 className={ui.loadout_title}>Your boosters</h2>
                    <p className={ui.loadout_note}>
                        Drag a booster onto a slot, or click a booster and then a slot. Every run, the Daily Challenge too, shows these three in this order.
                    </p>
                </div>
                <div className={ui.loadout_slots}>
                    {boost.slots.map((key, index) => (
                        <div key={index} className={ui.loadout_slot} data-loadout-slot={index} data-over={hoverSlot === index || undefined} data-ready={held && held !== key ? "" : undefined}>
                            <span className={ui.loadout_slot_name}>{SLOT_NAMES[index]} slot</span>
                            <AnimatePresence mode="popLayout" initial={false}>
                                <motion.div
                                    key={key}
                                    className={ui.loadout_slot_body}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <DragCard bkey={key} held={held === key} onHover={setHoverSlot} onDrop={drop} onPick={() => tapSlot(index)} className={ui.loadout_card} disabled={false}>
                                        <span className={ui.loadout_icon}>{BOOSTERS[key].icon}</span>
                                        <span className={ui.loadout_text}>
                                            <b>{BOOSTERS[key].label}</b>
                                            <small>{BOOSTERS[key].text}</small>
                                        </span>
                                    </DragCard>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
                <span className={`${ui.section_label} ${ui.loadout_label}`}>All boosters</span>
                <div className={ui.loadout_grid}>
                    {BOOSTER_KEYS.map((key) => {
                        const b = BOOSTERS[key];
                        const have = owned(key);
                        const slot = boost.slots.indexOf(key);
                        const line = have
                            ? slot >= 0
                                ? `In the ${SLOT_NAMES[slot].toLowerCase()} slot`
                                : "Ready to equip"
                            : level < b.unlock.level
                              ? `🔒 Level ${b.unlock.level}`
                              : `🔒 ${b.unlock.cost} Gambling skill points`;
                        return (
                            <DragCard key={key} bkey={key} held={held === key} onHover={setHoverSlot} onDrop={drop} onPick={pick} className={ui.loadout_card} disabled={!have}>
                                <span className={ui.loadout_icon}>{b.icon}</span>
                                <span className={ui.loadout_text}>
                                    <b>{b.label}</b>
                                    <small>{b.text}</small>
                                    <em data-on={slot >= 0 || undefined} data-locked={!have || undefined}>
                                        {line}
                                    </em>
                                </span>
                            </DragCard>
                        );
                    })}
                </div>
                <p className={ui.loadout_foot}>New boosters are unlocked with Gambling skill points in Wendel&apos;s Wonders.</p>
                <div className={ui.loadout_actions}>
                    <button type="button" className={css.gamble_button} onClick={onClose}>
                        Done
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default BoosterLoadout;
