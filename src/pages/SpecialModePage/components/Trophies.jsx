import { useId, useState } from "react";
import css from "../SpecialModePage.module.css";
import EwcTrophyIcon from "../../../components/EwcTrophyIcon/EwcTrophyIcon.jsx";
import OfficialHostTrophyIcon from "../../../components/OfficialHostTrophyIcon/OfficialHostTrophyIcon.jsx";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import OriginalTrophyIcon from "../../../components/EpicTrophyIcon/OriginalTrophyIcon.jsx";
import TrophyMedal from "../../../components/EpicTrophyIcon/TrophyMedal.jsx";
import { hasTrophyMedal } from "../../../components/EpicTrophyIcon/medalLooks.js";
import { PEM_BIG_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { officialHostOf } from "../logic/officialHosts.js";

export const PemSilverTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="pemsmall" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const PemGoldTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="pembig" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const GplTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="gpl" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const PbsTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="bounty" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const PremierSeasonTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="season" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const PremierWorldTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="premierworld" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const PgxTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="pgx" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const EssTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="ess" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const SwcTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="swc" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const EwcTrophy = ({ style, ...props }) => (
    <EwcTrophyIcon style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const OfficialHostTrophy = ({ style, ...props }) => (
    <OfficialHostTrophyIcon style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const OfficialEditionTrophy = ({ number, color, gold, ...props }) => {
    const { host, creator } = officialHostOf(number);
    return creator || number == null ? <OfficialTrophy color={color} gold={gold} {...props} /> : <OfficialHostTrophy host={host.id} {...props} />;
};

export const Tier15Medal = ({ size = "1em", style, title }) => <PlaceMedal place={1} ribbon={TIER15_RIBBON} emblem="star" size={size} style={style} title={title} />;

const BOUNTY_GEM_FACETS = [
    ["M222.4 149.2 L188.8 182.8 L222.4 182.8 Z", "#fff", 0.3],
    ["M222.4 149.2 L222.4 182.8 L256 149.2 Z", "#fff", 0.42],
    ["M256 149.2 L289.6 182.8 L289.6 149.2 Z", "#fff", 0.1],
    ["M289.6 149.2 L289.6 182.8 L323.2 182.8 Z", "#000", 0.2],
    ["M188.8 182.8 L256 182.8 L256 266 Z", "#fff", 0.12],
    ["M256 182.8 L323.2 182.8 L256 266 Z", "#000", 0.24],
];

export const BountyGem = ({ size = "1em", style, title }) => {
    const gradientId = `pbs-bounty-gem-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

    return (
        <svg
            viewBox="186 146 140 124"
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
            style={{
                display: "inline-block",
                verticalAlign: "middle",
                width: size,
                height: size,
                flexShrink: 0,
                transition: "none",
                filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.45))",
                ...style,
            }}
        >
            {title && <title>{title}</title>}
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#9dffcf" />
                    <stop offset="0.5" stopColor="#12b36a" />
                    <stop offset="1" stopColor="#06582f" />
                </linearGradient>
            </defs>
            <path d="M222.4 149.2 L289.6 149.2 L323.2 182.8 L256 266 L188.8 182.8 Z" fill={`url(#${gradientId})`} />
            {BOUNTY_GEM_FACETS.map(([d, fill, opacity]) => (
                <path key={d} d={d} fill={fill} fillOpacity={opacity} />
            ))}
        </svg>
    );
};

export const FivefoldTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="fivefold" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const NightfallTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="nightfall" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const ClashTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="clash" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const NorthlightTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="northlight" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const LotusAcTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="lotusac" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const EloClashTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="eloclash" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const FortuneTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="fortune" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const CompassTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="compass" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

export const IslandTrophy = ({ style, ...props }) => (
    <EpicTrophyIcon variant="island" style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", ...style }} {...props} />
);

const OPS_EVENT_TROPHIES = {
    "Stormdraft Clash": ClashTrophy,
    "Northlight Masters": NorthlightTrophy,
    "Lotus Asia Championship": LotusAcTrophy,
    "Faceoff Elo Clash": EloClashTrophy,
    "Fortune Cup": FortuneTrophy,
    "Compass Crown": CompassTrophy,
    "Clutch Island": IslandTrophy,
};

export const OpsEventTrophy = ({ type, ...props }) => {
    const Icon = OPS_EVENT_TROPHIES[type] ?? ClashTrophy;
    return <Icon {...props} />;
};

export const PemSeriesTrophy = ({ type, ...props }) =>
    type === FIVEFOLD_MASTERS_TYPE_ID ? <FivefoldTrophy {...props} /> : type === NIGHTFALL_MASTERS_TYPE_ID ? <NightfallTrophy {...props} /> : type === PEM_BIG_TYPE_ID ? <PemGoldTrophy {...props} /> : <PemSilverTrophy {...props} />;

export const MedalWithBreakdown = ({ icon, value, title, onHoverChange, style }) => {
    const [open, setOpen] = useState(false);

    return (
        <span
            style={{ position: "relative", transition: "none", cursor: title ? "help" : undefined, ...style }}
            onMouseEnter={() => {
                if (!title) return;
                setOpen(true);
                onHoverChange?.(true);
            }}
            onMouseLeave={() => {
                if (!title) return;
                setOpen(false);
                onHoverChange?.(false);
            }}
        >
            {icon}:{value}
            {open && title && (
                <span className={css.medal_tip}>{title}</span>
            )}
        </span>
    );
};

export const OfficialTrophy = (props) => <OriginalTrophyIcon {...props} />;

const PLACE_MEDAL_METALS = {
    1: ["#fff6c2", "#ffd23c", "#b8860b", "#7a5600"],
    2: ["#ffffff", "#d4d7de", "#9097a3", "#555b66"],
    3: ["#f6c9a0", "#d48a4c", "#9a5a26", "#5e3310"],
    4: ["#d6ecff", "#6aa8dc", "#2f6496", "#1d4366"],
};

const MEDAL_RIBBON = ["#4f8ff7", "#1d4ed8", "#ffffff"];
const TIER15_RIBBON = ["#f2283a", "#8e0a1c", "#ffd23c"];

const MEDAL_STAR = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 6.4 : 15;
    return `${(32 + r * Math.cos(a)).toFixed(2)} ${(65 + r * Math.sin(a)).toFixed(2)}`;
}).join(" L");

export const PlaceMedal = ({ variant = null, place = 1, ...props }) =>
    place >= 1 && place <= 3 && hasTrophyMedal(variant) ? <TrophyMedal variant={variant} place={place} size={props.size} title={props.title} style={props.style} /> : <RoundMedal place={place} {...props} />;

function RoundMedal({ place = 1, size = "1em", ribbon = MEDAL_RIBBON, emblem = null, title, style }) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const id = (n) => `pm-${n}-${uid}`;
    const [hi, mid, low, edge] = PLACE_MEDAL_METALS[place] ?? PLACE_MEDAL_METALS[1];
    const [r1, r2, stripe] = ribbon;
    return (
        <svg
            viewBox="0 0 64 96"
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
            style={{ display: "inline-block", verticalAlign: "middle", height: size, width: typeof size === "number" ? size * (64 / 96) : `calc(${size} * 0.6667)`, flexShrink: 0, overflow: "visible", filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))", transition: "none", ...style }}
        >
            {title && <title>{title}</title>}
            <defs>
                <linearGradient id={id("metal")} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={hi} />
                    <stop offset="0.45" stopColor={mid} />
                    <stop offset="1" stopColor={low} />
                </linearGradient>
                <linearGradient id={id("inner")} x1="1" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor={hi} />
                    <stop offset="0.5" stopColor={mid} />
                    <stop offset="1" stopColor={low} />
                </linearGradient>
                <linearGradient id={id("ribbon")} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={r1} />
                    <stop offset="1" stopColor={r2} />
                </linearGradient>
                <radialGradient id={id("shine")} cx="0.3" cy="0.25" r="0.75">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
                    <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
            </defs>
            <path d="M14 0 H30 L38 38 H22 Z" fill={`url(#${id("ribbon")})`} />
            <path d="M50 0 H34 L26 38 H42 Z" fill={`url(#${id("ribbon")})`} />
            <path d="M20.5 0 H23.5 L31 34 L28 34 Z" fill={stripe} fillOpacity="0.7" />
            <path d="M43.5 0 H40.5 L33 34 L36 34 Z" fill={stripe} fillOpacity="0.55" />
            <path d="M42 0 H50 L42 38 H38 Z" fill="#000" fillOpacity="0.14" />
            <rect x="23" y="33" width="18" height="7.5" rx="2.2" fill={`url(#${id("metal")})`} stroke={edge} strokeOpacity="0.6" strokeWidth="0.8" />
            <circle cx="32" cy="65" r="29.5" fill={`url(#${id("metal")})`} stroke={edge} strokeOpacity="0.6" strokeWidth="1.2" />
            {Array.from({ length: 36 }, (_, i) => {
                const a = (i / 36) * Math.PI * 2;
                return <circle key={i} cx={32 + 26.6 * Math.cos(a)} cy={65 + 26.6 * Math.sin(a)} r="0.9" fill={edge} fillOpacity="0.35" />;
            })}
            <circle cx="32" cy="65" r="23" fill={`url(#${id("inner")})`} stroke={edge} strokeOpacity="0.5" strokeWidth="1.4" />
            <circle cx="32" cy="65" r="19.5" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" />
            {emblem === "star" ? (
                <path d={`M${MEDAL_STAR} Z`} fill={r1} stroke={edge} strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
            ) : (
                <text x="32" y="74.5" textAnchor="middle" fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif" fill={edge} fillOpacity="0.9">
                    {place}
                </text>
            )}
            <circle cx="32" cy="65" r="29.5" fill={`url(#${id("shine")})`} />
        </svg>
    );
}
