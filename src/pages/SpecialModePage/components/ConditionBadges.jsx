import { useLayoutEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { FaBolt, FaFaceAngry, FaFaceGrinBeamSweat, FaFaceTired, FaGaugeHigh, FaMugHot } from "react-icons/fa6";
import { conditionBadgesOf, decodeConditionBadges } from "../logic/condition.js";
import css from "./ConditionBadges.module.css";

const BADGES = {
    t1: { kind: "tilted", Icon: FaFaceAngry, label: "Annoyed", title: "Annoyed: the last set stung, so this team is a bit weaker. Every won round calms it down" },
    t2: { kind: "tilted", Icon: FaFaceAngry, label: "Tilted", title: "Tilted: the last set hurt, so this team plays weaker. Every won round calms it down" },
    t3: { kind: "tilted", Icon: FaFaceAngry, label: "Fuming", title: "Fuming: the last set was a disaster, so this team plays much weaker. Every won round calms it down" },
    f1: { kind: "fired", Icon: FaBolt, label: "Awake", title: "Awake: the last set woke this team up, so it's a bit stronger" },
    f2: { kind: "fired", Icon: FaBolt, label: "Fired up", title: "Fired up: the last set gave this team a boost, so it plays stronger" },
    f3: { kind: "fired", Icon: FaBolt, label: "On fire", title: "On fire: the last set gave this team wings, so it plays much stronger" },
    r1: { kind: "relaxed", Icon: FaMugHot, label: "Relaxed", title: "Relaxed: the last set was easy, so this team is a bit weaker. Lost rounds wake it up" },
    r2: { kind: "relaxed", Icon: FaMugHot, label: "Too relaxed", title: "Too relaxed: the last set was too easy, so this team plays weaker. Lost rounds wake it up" },
    r3: { kind: "relaxed", Icon: FaMugHot, label: "Asleep", title: "Asleep: the last set was a walk in the park, so this team plays much weaker. Lost rounds wake it up" },
    n1: { kind: "nervy", Icon: FaFaceGrinBeamSweat, label: "Nervy", title: "Nervy: this team is one round away, and it starts to feel the pressure" },
    n2: { kind: "nervy", Icon: FaFaceGrinBeamSweat, label: "Shaky", title: "Shaky: this team is one round away, and its hands are shaking" },
    n3: { kind: "nervy", Icon: FaFaceGrinBeamSweat, label: "Choking", title: "Choking: this team is one round away, but the pressure is crushing it" },
    h1: { kind: "tired", Icon: FaFaceTired, label: "Winded", title: "Winded: this team starts to feel the long series" },
    h2: { kind: "tired", Icon: FaFaceTired, label: "Tired", title: "Tired: the long series slows this team down" },
    h3: { kind: "exhausted", Icon: FaFaceTired, label: "Exhausted", title: "Exhausted: the long series slows this team down a lot" },
    c1: { kind: "rusty", Icon: FaGaugeHigh, label: "Rusty", title: "Rusty: this team has hardly played in this tournament yet, so it's weaker until it plays itself in" },
};

const STAGES = [3, 2, 1];
const stageOf = (code) => Number(code[1]);

const SLIDE = { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

const Badge = ({ kind }) => {
    const { Icon, label } = BADGES[kind];
    return (
        <>
            <Icon className={css.icon} aria-hidden="true" />
            {BADGES[kind].kind === "rusty" ? null : (
                <span className={css.steps} aria-hidden="true">
                    {STAGES.map((stage) => (
                        <span key={stage} className={css.step} data-lit={stage <= stageOf(kind) || undefined} />
                    ))}
                </span>
            )}
            <span className={css.label}>{label}</span>
        </>
    );
};

const NEAR = 5;
const SETTLED_MS = 1100;

const HUD_DEPTH = { swc: 3, swc_off: 3 };

const hitsNeighbour = (anchor, ghost) => {
    const box = ghost.getBoundingClientRect();
    if (!box.width) return false;
    const widest = anchor.getBoundingClientRect().width * 0.92;
    let level = anchor;
    for (let depth = HUD_DEPTH[anchor.dataset.hud] ?? 1; depth > 0 && level; depth--, level = level.parentElement) {
        for (let sibling = level.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
            for (const node of [sibling, ...sibling.querySelectorAll("*")]) {
                const rect = node.getBoundingClientRect();
                if (!rect.width || rect.width >= widest) continue;
                if (rect.right < box.left - NEAR || rect.left > box.right + NEAR || rect.bottom <= box.top || rect.top >= box.bottom) continue;
                if (getComputedStyle(node).visibility !== "hidden") return true;
            }
        }
    }
    return false;
};

const FITS = { left: null, right: null };

const useCompact = (watch) => {
    const anchorRef = useRef(null);
    const [compact, setCompact] = useState(FITS);
    useLayoutEffect(() => {
        const measure = () => {
            const anchor = anchorRef.current;
            if (!anchor) return;
            const next = { ...FITS };
            anchor.querySelectorAll("[data-ghost]").forEach((ghost) => {
                if (!hitsNeighbour(anchor, ghost)) return;
                const small = ghost.parentElement.querySelector("[data-small-ghost]");
                next[ghost.dataset.ghost] = small && hitsNeighbour(anchor, small) ? "lifted" : "icons";
            });
            const [left, right] = ["left", "right"].map((side) => (next[side] ? null : anchor.querySelector(`[data-ghost="${side}"]`)?.getBoundingClientRect()));
            if (left?.width && right?.width && left.right > right.left - NEAR) next.left = next.right = "icons";
            setCompact((prev) => (prev.left === next.left && prev.right === next.right ? prev : next));
        };
        measure();
        const timer = setTimeout(measure, SETTLED_MS);
        return () => clearTimeout(timer);
    }, [watch]);
    return [anchorRef, compact];
};

const Ghost = ({ side, kinds, small = false }) => (
    <span className={css.ghost} data-ghost={small ? undefined : side} data-small-ghost={small || undefined} aria-hidden="true">
        {kinds.map((kind) => (
            <span key={kind} className={css.badge}>
                <Badge kind={kind} />
            </span>
        ))}
    </span>
);

const Slot = ({ side, kinds, animated = false, compact = null, raised = false }) => (
    <span className={css.slot} data-side={side} data-compact={compact ?? undefined} data-raised={raised || undefined}>
        {animated && kinds.length ? (
            <>
                <Ghost side={side} kinds={kinds} />
                <Ghost side={side} kinds={kinds} small />
            </>
        ) : null}
        {animated ? (
            <AnimatePresence initial={false} mode="popLayout">
                {kinds.map((kind) => (
                    <motion.span
                        key={kind}
                        layout="position"
                        className={css.badge}
                        data-kind={BADGES[kind].kind}
                        data-stage={stageOf(kind)}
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
                <span key={kind} className={css.badge} data-kind={BADGES[kind].kind} data-stage={stageOf(kind)} title={BADGES[kind].title}>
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
        <span className={css.classic} data-hud={hud} data-side={side} data-layout={layout} data-live={seriesState ? "" : undefined} data-phase={seriesState?.phase}>
            <Slot side={side} kinds={kinds} animated={!!seriesState} />
        </span>
    );
}

export function ConditionSample({ kind }) {
    return (
        <span className={css.sample} data-hud="official">
            <span className={css.badge} data-kind={BADGES[kind].kind} data-stage={stageOf(kind)}>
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
