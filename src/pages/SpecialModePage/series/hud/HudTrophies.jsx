import { PEM_BIG_TYPE_ID } from "../../logic/tournamentTypes.jsx";
import EwcTrophyIcon from "../../../../components/EwcTrophyIcon/EwcTrophyIcon.jsx";
import EpicMiniTrophy from "../../../../components/EpicTrophyIcon/EpicMiniTrophy.jsx";
import { FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID, LOTUS_CH_TYPE_ID, FACEOFF_ELO_TYPE_ID, FORTUNE_TYPE_ID, COMPASS_TYPE_ID, CLUTCH_ISLAND_TYPE_ID } from "../../logic/tournamentTypes.jsx";

const EPIC_HUD_VARIANTS = { [FIVEFOLD_MASTERS_TYPE_ID]: "fivefold", [NIGHTFALL_MASTERS_TYPE_ID]: "nightfall", [STORMDRAFT_CLASH_TYPE_ID]: "clash", [NORTHLIGHT_TYPE_ID]: "northlight", [LOTUS_TYPE_ID]: "lotusac", [LOTUS_CH_TYPE_ID]: "lotusac", [FACEOFF_ELO_TYPE_ID]: "eloclash", [FORTUNE_TYPE_ID]: "fortune", [COMPASS_TYPE_ID]: "compass", [CLUTCH_ISLAND_TYPE_ID]: "island", swc: "swc", pbs: "bounty", pmsFinal: "season", pmWorld: "premierworld", pgx: "pgx", gpl: "gpl", ess: "ess", [PEM_BIG_TYPE_ID]: "pembig", "official-pem": "official-pem", "official-elite": "official-elite", "official-pgx": "official-pgx", "official-premier": "official-premier", "official-stormdraft": "official-stormdraft", "official-lotus": "official-lotus", "official-faceoff": "official-faceoff" };

const WHITE = "#ffffff";
const LINE = "rgba(120, 126, 140, 0.55)";

const svgStyle = (size, ratio) => ({
    display: "block",
    width: typeof size === "number" ? size * ratio : `calc(${size} * ${ratio})`,
    height: size,
    filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45))",
});

const MEDAL_RIBBON = "M22 0 H44 L60 52 H38 Z M78 0 H56 L40 52 H62 Z";

const MEDAL_LINES = "M50 88 m-27 0 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0 M44 80 L52 74 V104 M44 104 H60";

const MedalMiniTrophy = ({ size }) => {
    const view = { x: 10, y: -4, w: 80, h: 136 };

    return (
        <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={svgStyle(size, view.w / view.h)} aria-hidden="true">
            <path d={MEDAL_RIBBON} fill={WHITE} />
            <path d="M38 52 L50 34 L62 52" fill="none" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
            <circle cx="50" cy="88" r="38" fill={WHITE} />
            <path d={MEDAL_LINES} fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
};

const GCC_CREST_TOP = "M4 6 H22 L32 17 L42 6 H60 L32 36 Z";

const GCC_CREST_BOTTOM = "M10 30 H21 L32 42 L43 30 H54 L32 58 Z";

const GccMiniEmblem = ({ size }) => (
    <svg viewBox="2 4 60 56" style={svgStyle(size, 60 / 56)} aria-hidden="true">
        <path d={GCC_CREST_TOP} fill="#43f04a" />
        <path d="M22 6 H42 L32 17 Z" fill="#43f04a" fillOpacity="0.45" />
        <path d={GCC_CREST_BOTTOM} fill="#43f04a" fillOpacity="0.7" />
    </svg>
);

export const HudTrophy = ({ type, size = 38 }) =>
    EPIC_HUD_VARIANTS[type] ? <EpicMiniTrophy variant={EPIC_HUD_VARIANTS[type]} size={size} /> : type === "ewc" ? <EwcTrophyIcon size={size} style={{ filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))" }} /> : type === "essCh" ? <MedalMiniTrophy size={size} /> : type === "gcc" ? <GccMiniEmblem size={size} /> : type === "pgxCm" || type === "cst" || type === "ecl" || type === "none" ? null : type === "pgxIm" ? <MedalMiniTrophy size={size} /> : <EpicMiniTrophy variant="pemsmall" size={size} />;
