// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { HudPickSpot } from "../../../components/HudPick.jsx";
import { useCompact } from "../../../../../components/FitBox/compact.js";
import { FitText } from "../FitText.jsx";
import { HudTrophy } from "../HudTrophies.jsx";
import { PemRoll } from "../PemParts.jsx";
import { ER_ROUNDS } from "../hudFlow.js";
import css from "./erKit.module.css";

const EASE = [0.22, 1, 0.36, 1];

export const ErScene = ({ className = "", children, ...rest }) => {
    const compact = useCompact();
    return (
        <motion.div className={`${css.scene} ${className}`} data-roomy={compact ? "false" : "true"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} {...rest}>
            {children}
        </motion.div>
    );
};

export const ErFrame = ({ className = "", children, ...rest }) => (
    <div className={`${css.scene} ${css.frame} ${className}`} {...rest}>
        {children}
    </div>
);

export const ErCircle = ({ team, className = "" }) => (
    <span className={`${css.circle} ${className}`} style={{ background: team?.gradient ?? team?.color }} aria-hidden="true" />
);

export const ErTeamCircle = ({ side, className = "" }) => (
    <span className={css.pick_spot}>
        <HudPickSpot side={side.side}>
            <ErCircle team={side.team} className={className} />
        </HudPickSpot>
    </span>
);

export const ErName = ({ team, className = "" }) => (
    <span className={`${css.line} ${className}`}>
        <FitText>{team?.name}</FitText>
    </span>
);

export const ErScore = ({ value, className = "" }) => (
    <span className={`${css.score} ${className}`}>
        <PemRoll value={value} duration={0.6} reach={130} />
    </span>
);

export const ErPips = ({ lit, className = "", total = ER_ROUNDS }) => (
    <span className={className}>
        {Array.from({ length: total }, (_, i) => (
            <span key={i} data-lit={i < lit ? "true" : "false"} style={{ "--i": i }} />
        ))}
    </span>
);

export const ErTrophy = ({ type, size, className = "" }) =>
    type && type !== "none" && type !== "cst" ? (
        <span className={`${css.trophy} ${className}`}>
            <HudTrophy type={type} size={size} />
        </span>
    ) : null;

export const ErStatus = ({ status, className = "", labelClass = "", textClass = "" }) => (
    <div className={`${css.status} ${className}`} aria-live="polite">
        <AnimatePresence initial={false}>
            <motion.div
                key={status.key}
                className={css.status_item}
                data-team={status.team ? "true" : "false"}
                style={status.vars ?? undefined}
                initial={{ opacity: 0, transform: "translateY(60%)" }}
                animate={{ opacity: 1, transform: "translateY(0%)" }}
                exit={{ opacity: 0, transform: "translateY(-60%)" }}
                transition={{ duration: 0.42, ease: EASE }}
            >
                <span className={`${css.line} ${labelClass}`}>
                    <FitText>{status.label}</FitText>
                </span>
                <span className={`${css.line} ${textClass}`}>
                    <FitText>{status.text}</FitText>
                </span>
            </motion.div>
        </AnimatePresence>
    </div>
);
