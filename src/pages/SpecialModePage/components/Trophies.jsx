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

export const Tier15Medal = ({ size = "1em", style, title }) => <TrophyMedal variant="tier15" place={1} size={size} style={style} title={title} />;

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

export const PlaceMedal = ({ variant = null, place = 1, ...props }) => <TrophyMedal variant={place <= 3 && hasTrophyMedal(variant) ? variant : "place"} place={place} {...props} />;
