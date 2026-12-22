import { useLayoutEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { FaBolt, FaFaceAngry, FaFaceDizzy, FaFaceGrinBeamSweat, FaFaceTired, FaMugHot } from "react-icons/fa6";
import { conditionBadgesOf, decodeConditionBadges } from "../logic/condition.js";
import css from "./ConditionBadges.module.css";

const BADGES = {
    tilted: { Icon: FaFaceAngry, label: "Tilted", title: "Tilted: the last set hurt, so this team starts the set weaker. Every won round calms it down" },
    fired: { Icon: FaBolt, label: "Fired up", title: "Fired up: the lost set woke this team up, so it starts the set stronger" },
    relaxed: { Icon: FaMugHot, label: "Relaxed", title: "Too relaxed: the last set was too easy, so this team starts the set a bit weaker" },
    nervy: { Icon: FaFaceGrinBeamSweat, label: "Nervy", title: "Nervy: this team is one round away, and its low Composure makes it shaky" },
    tired: { Icon: FaFaceTired, label: "Tired", title: "Tired: the long series starts to slow this team down" },
    exhausted: { Icon: FaFaceDizzy, label: "Exhausted", title: "Exhausted: the long series slows this team down a lot" },
};

const SLIDE = { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

const Badge = ({ kind }) => {
    const { Icon, label } = BADGES[kind];
    return (
        <>
            <Icon className={css.icon} aria-hidden="true" />
            <span className={css.label}>{label}</span>
        </>
    );
};

const NEAR = 5;
const SETTLED_MS = 1100;

const hitsNeighbour = (anchor, ghost) => {
    const box = ghost.getBoundingClientRect();
    if (!box.width) return false;
    const widest = anchor.getBoundingClientRect().width * 0.92;
    for (let sibling = anchor.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        for (const node of [sibling, ...sibling.querySelectorAll("*")]) {
            const rect = node.getBoundingClientRect();
            if (!rect.width || rect.width >= widest) continue;
            if (rect.right < box.left - NEAR || rect.left > box.right + NEAR || rect.bottom <= box.top || rect.top >= box.bottom) continue;
            if (getComputedStyle(node).visibility !== "hidden") return true;
        }
    }
    return false;
};

const useCompact = (watch) => {
    const anchorRef = useRef(null);
    const [compact, setCompact] = useState({ left: false, right: false });
    useLayoutEffect(() => {
        const measure = () => {
            const anchor = anchorRef.current;
            if (!anchor) return;
            const next = { left: false, right: false };
            anchor.querySelectorAll("[data-ghost]").forEach((ghost) => {
                next[ghost.dataset.ghost] = hitsNeighbour(anchor, ghost);
            });
            setCompact((prev) => (prev.left === next.left && prev.right === next.right ? prev : next));
        };
        measure();
        const timer = setTimeout(measure, SETTLED_MS);
        return () => clearTimeout(timer);
    }, [watch]);
    return [anchorRef, compact];
};

const Slot = ({ side, kinds, animated = false, compact = false, raised = false }) => (
    <span className={css.slot} data-side={side} data-compact={compact || undefined} data-raised={raised || undefined}>
        {animated && kinds.length ? (
            <span className={css.ghost} data-ghost={side} aria-hidden="true">
                {kinds.map((kind) => (
                    <span key={kind} className={css.badge}>
                        <Badge kind={kind} />
                    </span>
                ))}
            </span>
        ) : null}
        {animated ? (
            <AnimatePresence initial={false} mode="popLayout">
                {kinds.map((kind) => (
                    <motion.span
                        key={kind}
                        layout="position"
                        className={css.badge}
                        data-kind={kind}
                        title={BADGES[kind].title}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={SLIDE}
                    >
                        <Badge kind={kind} />
                    </motion.span>
                ))}
            </AnimatePresence>
        ) : (
            kinds.map((kind) => (
                <span key={kind} className={css.badge} data-kind={kind} title={BADGES[kind].title}>
                    <Badge kind={kind} />
                </span>
            ))
        )}
    </span>
);

const liveKindsOf = (s, side) => (s?.matchCtx?.condition && !s.banner && (s.tiebreakerPhase ?? "idle") === "idle" ? conditionBadgesOf(s, side) : []);

export function LiveCondition({ hud, seriesState, raised = null }) {
    const left = liveKindsOf(seriesState, "left");
    const right = liveKindsOf(seriesState, "right");
    const [anchorRef, compact] = useCompact(`${left.join()}|${right.join()}|${seriesState?.setNumber}|${seriesState?.finishedSets?.length}`);
    if (!seriesState?.matchCtx?.condition) return null;
    return (
        <div ref={anchorRef} className={css.anchor} data-hud={hud}>
            <Slot side="left" kinds={left} animated compact={compact.left} raised={!!raised?.left} />
            <Slot side="right" kinds={right} animated compact={compact.right} raised={!!raised?.right} />
        </div>
    );
}

export function InlineCondition({ hud, side, seriesState = null, code = null }) {
    const kinds = seriesState ? liveKindsOf(seriesState, side) : decodeConditionBadges(code, side);
    return (
        <span className={css.inline} data-hud={hud} data-side={side} data-count={kinds.length}>
            <Slot side={side} kinds={kinds} animated={!!seriesState} />
        </span>
    );
}

export function ClassicCondition({ hud = "official", side, layout, seriesState = null, code = null }) {
    const kinds = seriesState ? liveKindsOf(seriesState, side) : decodeConditionBadges(code, side);
    if (!seriesState && !kinds.length) return null;
    return (
        <span className={css.classic} data-hud={hud} data-side={side} data-layout={layout}>
            <Slot side={side} kinds={kinds} animated={!!seriesState} />
        </span>
    );
}

export function ConditionSample({ kind }) {
    return (
        <span className={css.sample} data-hud="official">
            <span className={css.badge} data-kind={kind}>
                <Badge kind={kind} />
            </span>
        </span>
    );
}

export function RoundCondition({ hud, code, raised = null }) {
    const left = decodeConditionBadges(code, "left");
    const right = decodeConditionBadges(code, "right");
    if (!left.length && !right.length) return null;
    return (
        <div className={css.anchor} data-hud={hud} data-row="">
            <Slot side="left" kinds={left} raised={!!raised?.left} />
            <Slot side="right" kinds={right} raised={!!raised?.right} />
        </div>
    );
}
