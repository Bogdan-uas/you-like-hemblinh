import { useState } from "react";
import css from "../SpecialModePage.module.css";
import { TOURNAMENT_TIERS, TOURNAMENT_TIER_EXPLANATIONS, CARET_LEFT_PATH } from "../logic/tournamentTiers.jsx";

export const TournamentTierBadge = ({ tier, size = 20 }) => {
    const config = TOURNAMENT_TIERS[tier];
    if (!config) return null;
    const isLong = config.badge.length > 2;

    return (
        <span
            title={config.label}
            aria-label={config.label}
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                width: size,
                height: size,
                borderRadius: 4,
                background: config.color,
                color: config.textColor ?? "#fff",
                fontSize: Math.round(size * 0.5),
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: 0,
                userSelect: "none",
                transition: "none",
            }}
        >
            {isLong ? <span style={{ flexShrink: 0, fontSize: "0.92em", transform: "scaleX(0.76)", whiteSpace: "nowrap" }}>{config.badge}</span> : config.badge}
        </span>
    );
};

export const TournamentTierInfo = () => {
    const [open, setOpen] = useState(false);

    return (
        <span
            className={css.tier_info}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            tabIndex={0}
            aria-label="What the tournament icons mean"
        >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="10" cy="6" r="1.2" fill="currentColor" />
                <rect x="9" y="8.5" width="2" height="6.5" rx="1" fill="currentColor" />
            </svg>
            {open && (
                <span className={css.tier_info_popup} role="tooltip">
                    {TOURNAMENT_TIER_EXPLANATIONS.map(({ tier, text }) => (
                        <span key={tier} className={css.tier_info_row}>
                            <TournamentTierBadge tier={tier} size={18} />
                            <span>
                                <b>{TOURNAMENT_TIERS[tier].label}</b> — {text}
                            </span>
                        </span>
                    ))}
                </span>
            )}
        </span>
    );
};

export const WhiteCaretIcon =({ size = 14, rotation = 0 }) => (
    <svg
        width={size}
        height={size}
        viewBox="185 155 205 330"
        aria-hidden="true"
        style={{ display: "block", transform: `rotate(${rotation}deg)`, transition: "transform 300ms ease-in-out" }}
    >
        <path d={CARET_LEFT_PATH} fill="#fff" />
    </svg>
);
