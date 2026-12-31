import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import css from './SpecialModeInfoPage.module.css'
import { Link, useSearchParams } from "react-router-dom";
import { useHallDragScroll } from "../SpecialModePage/hallOfFame/useHallDragScroll.js";
import ImageLightbox from "./ImageLightbox.jsx";
import { PAGE_SCROLL_LOCK_EVENT, isPageScrollLocked, registerPageScroller } from "../../components/PageScrollbar/scrollLock.js";
import introImg from "../../../assets/images/image.webp";
import scoreBoardImg from "../../../assets/images/image-2.webp";
import dashedDividerImg from "../../../assets/images/image-3.webp";
import dashedDividerTwoImg from "../../../assets/images/image-4.webp";
import dashedDividerThreeImg from "../../../assets/images/image-4.01.webp";
import hoveredTeamRedsStatsTabOne from "../../../assets/images/image-4.1.webp";
import hoveredTeamRedsStatsTabTwo from "../../../assets/images/image-4.2.webp";
import emptyHallOfFame from "../../../assets/images/image-4.3.webp";
import openedTournamentSelectionModal from "../../../assets/images/image-4.4.webp";
import openedTournamentSelectionModalHoveredOn from "../../../assets/images/image-4.5.webp";
import settingsPanelImg from "../../../assets/images/image-4.6.webp";
import tournamentIntroScreenImg from "../../../assets/images/image-5.webp";
import tournamentIntroScreenHoverImg from "../../../assets/images/image-5.5.webp";
import simulateModalImg from "../../../assets/images/image-8.6.webp";
import simulateRunningImg from "../../../assets/images/image-11.6.webp";
import swissStageImg from "../../../assets/images/image-6.webp";
import locatedMatchRect from "../../../assets/images/image-6.5.webp";
import matchModal from "../../../assets/images/image-7.webp";
import chosenLeftTeamModal from "../../../assets/images/image-8.webp";
import chosenRightTeamModal from "../../../assets/images/image-8.5.webp";
import seriesScreen from "../../../assets/images/image-9.webp";
import miniRoundWonChocolate from "../../../assets/images/image-10.webp";
import miniRoundWonIvory from "../../../assets/images/image-11.webp";
import wholeRoundWonChocolate from "../../../assets/images/image-11.5.webp";
import matchPointImg from "../../../assets/images/image-12.webp";
import teamChocolateGoesTo10Net from "../../../assets/images/image-13.webp";
import finishedMatchModalImg from "../../../assets/images/image-14.webp";
import finishedMatchModalTwoImg from "../../../assets/images/image-14.1.webp";
import hoveredTotalRoundsCountButton from "../../../assets/images/image-14.2.webp";
import detailedMatchResults from "../../../assets/images/image-14.3.webp";
import miniRoundStrips from "../../../assets/images/image-14.31.webp";
import significantPartDivider from "../../../assets/images/image-14.4.webp";
import setEnding from "../../../assets/images/image-14.5.webp";
import boThreeFinishedMatchModal from "../../../assets/images/image-14.6.webp";
import detailedMatchResultsBoThreeFirstSet from "../../../assets/images/image-14.7.webp";
import detailedMatchResultsBoThreeSecondSet from "../../../assets/images/image-14.8.webp";
import detailedMatchResultsBoThreeDecider from "../../../assets/images/image-14.9.webp";
import finishedMatchModalThreeImg from "../../../assets/images/image-15.webp";
import extRoundsScreenOne from "../../../assets/images/image-15.1.webp";
import extRoundsScreenTwo from "../../../assets/images/image-15.2.webp";
import extRoundsScreenThree from "../../../assets/images/image-15.3.webp";
import pensScreen from "../../../assets/images/image-15.4.webp";
import successfulAttemptForLeft from "../../../assets/images/image-15.5.webp";
import unSuccessfulAttemptForRight from "../../../assets/images/image-15.6.webp";
import neutralAttemptForLeft from "../../../assets/images/image-15.7.webp";
import rightWinsPens from "../../../assets/images/image-15.8.webp";
import matchRectPens from "../../../assets/images/image-15.9.webp";
import matchModalExtRoundsAndPens from "../../../assets/images/image-15.91.webp";
import matchModalExtRoundsAndPensHovered from "../../../assets/images/image-15.92.webp";
import extendedRoundsAndPensInDetailedMatchResults from "../../../assets/images/image-15.93.webp";
import stageTwoQualifiersImg from "../../../assets/images/image-16.webp";
import stageTwoImg from "../../../assets/images/image-17.webp";
import playoffsImg from "../../../assets/images/image-18.webp";
import playoffsQualifiersImg from "../../../assets/images/image-19.webp";
import grandFinalistsImg from "../../../assets/images/image-19.5.webp";
import winnersScreenImg from "../../../assets/images/image-20.webp";
import pickemSummaryImg from "../../../assets/images/image-21.webp";
import playoffsResultsAndTournamentFinished from "../../../assets/images/image-22.webp";
import updatedLeaderboard from "../../../assets/images/image-23.webp";
import introImgTwo from "../../../assets/images/image-24.webp";
import hallOfFameWithOfficialOne from "../../../assets/images/image-24.1.webp";
import hallOfFameOfficialOnePartOne from "../../../assets/images/image-24.2.webp";
import hallOfFameOfficialOnePartTwo from "../../../assets/images/image-24.3.webp";
import hallOfFameOfficialOnePartThree from "../../../assets/images/image-24.4.webp";
import hallOfFameOfficialOnePartFour from "../../../assets/images/image-24.5.webp";
import hallOfFameOfficialOnePartFive from "../../../assets/images/image-24.6.webp";
import hallOfFameOfficialOnePartSix from "../../../assets/images/image-24.7.webp";
import hallOfFameOfficialOnePartSeven from "../../../assets/images/image-24.8.webp";
import hallOfFameOfficialOnePartEight from "../../../assets/images/image-24.9.webp";
import tournamentIntroScreenImgTwo from "../../../assets/images/image-25.webp";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import Lenis from "lenis";
import { FaFire } from "react-icons/fa";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import { PlaceMedal } from "../SpecialModePage/components/Trophies.jsx";
import { MomentumStreakBadge } from "../SpecialModePage/components/StreakBadges.jsx";
import { ConditionSample } from "../SpecialModePage/components/ConditionBadges.jsx";
import { PrematchSample } from "../SpecialModePage/components/PrematchBadges.jsx";
import { RainbowClue } from "../SpecialModePage/phantom/RainbowClue.jsx";

const hexToRgb = (hex) => {
    const clean = hex.replace("#", "");
    const noAlpha = clean.length === 8 ? clean.slice(0, 6) : clean;
    const full =
        noAlpha.length === 3
            ? noAlpha
                .split("")
                .map((c) => c + c)
                .join("")
            : noAlpha;

    const num = parseInt(full, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

const clamp = (n) => Math.max(0, Math.min(255, n));

const darkenHex = (hex, amount = 0.68) => {
    const { r, g, b } = hexToRgb(hex);
    const dr = clamp(Math.round(r * (1 - amount)));
    const dg = clamp(Math.round(g * (1 - amount)));
    const db = clamp(Math.round(b * (1 - amount)));
    return `#${[dr, dg, db]
        .map((x) => x.toString(16).padStart(2, "0"))
        .join("")}`;
};

const makeColor = (
    hex,
    name,
    { shadowAlpha = 0.55, unlitAmount = 0.7, hoverAmount = 0.5 } = {}
) => {
    const normalized = hex.toUpperCase();

    if (normalized === "#000000") {
        return {
            shadow: `0 0 10px rgba(0, 0, 0, ${shadowAlpha})`,
            color: "#000000",
            hoverOn: "#2A2A2A",
            unlitColor: "#5D5D5D",
            name,
        };
    }

    const { r, g, b } = hexToRgb(hex);
    return {
        shadow: `0 0 10px rgba(${r}, ${g}, ${b}, ${shadowAlpha})`,
        color: hex,
        hoverOn: darkenHex(hex, hoverAmount),
        unlitColor: darkenHex(hex, unlitAmount),
        name,
    };
};

const COLORS = {
    red: makeColor("#FF0000", "Red"),
    lime: makeColor("#32CD32", "Lime"),
    yellow: makeColor("#FFFF00", "Yellow"),
    blue: makeColor("#0000FF", "Blue"),
    green: makeColor("#008000", "Green"),
    beige: makeColor("#FFC0CB", "Beige"),
    orange: makeColor("#FF7F00", "Orange"),
    brown: makeColor("#7F3900", "Brown"),
    cyan: makeColor("#00FFFF", "Cyan"),
    indigo: makeColor("#4A007F", "Indigo"),
    violet: makeColor("#8A2BE2", "Violet"),
    pink: makeColor("#FF1493", "Pink"),
    black: makeColor("#000000", "Black", { unlitAmount: 0.35 }),
    white: makeColor("#e6e6e6ff", "White", { unlitAmount: 0.85, shadowAlpha: 0.25 }),
    gray: makeColor("#808080", "Gray"),
    teal: makeColor("#006D6F", "Teal"),


    gold: makeColor("#D4AF37", "Gold"),
    silver: makeColor("#C0C0C0", "Silver", { shadowAlpha: 0.35 }),

    navy: makeColor("#00005aff", "Navy", { unlitAmount: 0.9 }),
    olive: makeColor("#808000", "Olive"),
    coral: makeColor("#FF6F61", "Coral"),
    magenta: makeColor("#D81BFF", "Magenta"),

    lavender: makeColor("#B388FF", "Lavender"),
    sky: makeColor("#4FC3F7", "Sky"),
    mint: makeColor("#69F0AE", "Mint"),
    salmon: makeColor("#FF8A80", "Salmon"),

    plum: makeColor("#6A1B9A", "Plum"),
    khaki: makeColor("#C2B280", "Khaki"),
    crimson: makeColor("#DC143C", "Crimson"),
    turquoise: makeColor("#00E5FF", "Turquoise"),

    chartreuse: makeColor("#76FF03", "Chartreuse"),
    steel: makeColor("#607D8B", "Steel"),


    emerald: makeColor("#00C853", "Emerald"),
    ruby: makeColor("#C2185B", "Ruby"),

    sapphire: makeColor("#0D47A1", "Sapphire"),
    amber: makeColor("#FFB300", "Amber"),
    bronze: makeColor("#B87333", "Bronze"),
    copper: makeColor("#C46A1A", "Copper"),

    sand: makeColor("#E6A15A", "Sand"),
    seafoam: makeColor("#4DD0E1", "Seafoam"),
    forest: makeColor("#1B5E20", "Forest"),
    midnight: makeColor("#1A237E", "Midnight"),

    peach: makeColor("#FFCCBC", "Peach", { shadowAlpha: 0.35 }),
    apricot: makeColor("#FFB48F", "Apricot"),
    periwinkle: makeColor("#7E8CE0", "Periwinkle"),
    sunflower: makeColor("#FFD000", "Sunflower"),

    raspberry: makeColor("#D81B60", "Raspberry"),
    chocolate: makeColor("#4E2A14", "Chocolate"),
    ivory: makeColor("#FFF6D6", "Ivory", { shadowAlpha: 0.25, unlitAmount: 0.8 }),
    charcoal: makeColor("#37474F", "Charcoal"),

    denim: makeColor("#1565C0", "Denim"),
    spring: makeColor("#00E676", "Spring"),
    ocean: makeColor("#006064", "Ocean"),
    lilac: makeColor("#CE93D8", "Lilac"),

    rose: makeColor("#FF5CA8", "Rose"),
    frost: makeColor("#E3F2FD", "Frost", { shadowAlpha: 0.25, unlitAmount: 0.8 }),
    slate: makeColor("#546E7A", "Slate"),
    moss: makeColor("#8A9A5B", "Moss"),

    wine: makeColor("#6D1B2D", "Wine"),
    honey: makeColor("#F4C430", "Honey"),
    azure: makeColor("#00A3FF", "Azure"),
    blush: makeColor("#FF8FB1", "Blush", { shadowAlpha: 0.35 }),

    jade: makeColor("#00A86B", "Jade"),
    royal: makeColor("#5B5BE6", "Royal"),
};

const OFFICIAL_SECTIONS = [
    {
        id: "starting-off",
        label: "Starting off",
    },
    {
        id: "swiss-stage",
        label: "What is this Swiss Stage even about!?",
    },
    {
        id: "distribution-explained",
        label: "Distribution system in Swiss Stages",
    },
    {
        id: "start-match",
        label: "How to start a match?",
    },
    {
        id: "during-match",
        label: "What do I do during the match?",
    },
    {
        id: "results-match",
        label: "— Can I watch the results of this first match? — Of course!",
    },
    {
        id: "stats-explained",
        label: "Team stats and how do they work",
    },
    {
        id: "match-history",
        label: "Match history and team form",
    },
    {
        id: "breakdown-explained",
        label: "Detailed Match Results",
    },
    {
        id: "tiebreaker-system",
        label: "Tiebreaker system after Quadruple Overtime",
    },
    {
        id: "pickem-system",
        label: "Pick'em system",
    },
    {
        id: "leaderboard-explained",
        label: "Leaderboard format and points system",
    },
    {
        id: "world-map",
        label: "Team countries and the World Map",
    },
    {
        id: "host-cities",
        label: "Host cities",
    },
    {
        id: "official-hosts",
        label: "Official hosts",
    },
    {
        id: "trophy-room",
        label: "The Trophy room",
    },
    {
        id: "levels-explained",
        label: "Levels, XP, Tasks and Achievements",
    },
    {
        id: "player-profiles",
        label: "Profiles and other players",
    },
    {
        id: "holidays-explained",
        label: "Holidays and seasons",
    },
    {
        id: "official-skylines",
        label: "Official Skylines",
    },
    {
        id: "what-happens",
        label: "What happens next?",
    },
    {
        id: "finale",
        label: "Finale? Or not?"
    }
];

const SEASONS_SECTIONS = [
    {
        id: "seasons-overview",
        label: "What is a Season?",
    },
    {
        id: "seasons-screen",
        label: "The Season screen",
    },
    {
        id: "seasons-invites",
        label: "Invited one tournament ahead",
    },
    {
        id: "seasons-hall",
        label: "Seasons in the Hall of Fame",
    },
    {
        id: "seasons-summary",
        label: "Season summary and the Season Champion",
    },
    {
        id: "seasons-balance",
        label: "Nobody rules forever",
    },
    {
        id: "seasons-parallel",
        label: "Two tournaments at the same time",
    },
];

const MASTERS_SECTIONS = [
    { id: "masters-overview", label: "The twins of the PEM tournaments" },
    { id: "masters-fivefold", label: "Fivefold Masters" },
    { id: "masters-nightfall", label: "Nightfall Masters" },
    { id: "masters-rewards", label: "The trophies and Hall of Fame" },
];

const HIGHS_SECTIONS = [
    { id: "highs-overview", label: "The third big slot" },
    { id: "highs-clash", label: "Stormdraft Clash" },
    { id: "highs-northlight", label: "Northlight Masters" },
    { id: "highs-lotus", label: "Lotus Asia Championship" },
    { id: "highs-rewards", label: "The trophies and Hall of Fame" },
];

const LOWS_SECTIONS = [
    { id: "lows-overview", label: "The three smaller slots" },
    { id: "lows-elo", label: "Faceoff Elo Clash" },
    { id: "lows-compass", label: "Compass Crown" },
    { id: "lows-fortune", label: "Fortune Cup" },
    { id: "lows-island", label: "Clutch Island" },
    { id: "lows-rewards", label: "The trophies and Hall of Fame" },
];

const PEM_BIG_SECTIONS = [
    {
        id: "big-overview",
        label: "The bigger brother",
    },
    {
        id: "big-qualifier",
        label: "PEM Big Tournament Qualifier",
    },
    {
        id: "big-ecl",
        label: "Elite Competition League",
    },
    {
        id: "big-main-event",
        label: "PEM Big Tournament",
    },
    {
        id: "big-rewards",
        label: "The golden trophy and Hall of Fame",
    },
];

const PEM_SMALL_SECTIONS = [
    {
        id: "pem-overview",
        label: "Three tournaments in one",
    },
    {
        id: "pem-qualifier",
        label: "PEM Small Tournament Qualifier",
    },
    {
        id: "pem-cst",
        label: "Champions Series Tour",
    },
    {
        id: "pem-main-event",
        label: "PEM Small Tournament",
    },
    {
        id: "pem-rewards",
        label: "Trophies, medals and Hall of Fame",
    },
];

const GPL_SECTIONS = [
    {
        id: "gpl-overview",
        label: "Around the globe",
    },
    {
        id: "gcc-open-qualifier",
        label: "Global Challenger Cup Open Qualifier",
    },
    {
        id: "gcc",
        label: "Global Challenger Cup",
    },
    {
        id: "gpl",
        label: "Global Pro League",
    },
    {
        id: "gpl-rewards",
        label: "The globe trophy and Hall of Fame",
    },
];

const PBS_SECTIONS = [
    {
        id: "pbs-overview",
        label: "Hunting for bounties",
    },
    {
        id: "pbs-open-qualifier",
        label: "Premier Bounty Series Open Qualifier",
    },
    {
        id: "pbs-draft",
        label: "Premier Bounty Series",
    },
    {
        id: "pbs-rewards",
        label: "The emerald trophy and Hall of Fame",
    },
];

const PGX_SECTIONS = [
    {
        id: "pgx-overview",
        label: "A city of its own",
    },
    {
        id: "pgx-cm",
        label: "PGX Candidate Masters",
    },
    {
        id: "pgx-im",
        label: "PGX International Masters",
    },
    {
        id: "pgx-gm",
        label: "PGX Grandmasters",
    },
    {
        id: "pgx-rewards",
        label: "The PGX trophy and Hall of Fame",
    },
];

const ESS_SECTIONS = [
    {
        id: "ess-overview",
        label: "Climbing to the stars",
    },
    {
        id: "ess-lq",
        label: "Elite Star Series Ladder Qualifier",
    },
    {
        id: "ess-ch",
        label: "Elite Star Series Challenger",
    },
    {
        id: "ess-main",
        label: "Elite Star Series",
    },
    {
        id: "ess-rewards",
        label: "The star trophy, the Tier 1.5 medals and Hall of Fame",
    },
];

const SWC_SECTIONS = [
    {
        id: "swc-overview",
        label: "Into the storm",
    },
    {
        id: "swc-sc",
        label: "Stormdraft World Championship Storm Chase",
    },
    {
        id: "swc-hud",
        label: "The Stormdraft HUD",
    },
    {
        id: "swc-main",
        label: "Stormdraft World Championship",
    },
    {
        id: "swc-rewards",
        label: "The tornado trophy and Hall of Fame",
    },
];

const EWC_SECTIONS = [
    {
        id: "ewc-overview",
        label: "The road to the World Cup",
    },
    {
        id: "ewc-oq",
        label: "Esports World Cup Open Qualifier",
    },
    {
        id: "ewc-hud",
        label: "The EWC HUD",
    },
    {
        id: "ewc-main",
        label: "Esports World Cup",
    },
    {
        id: "ewc-keys",
        label: "The Keys and the hydraulic press",
    },
    {
        id: "ewc-rewards",
        label: "The trophy, the Totem and Hall of Fame",
    },
];

const PREMIER_SECTIONS = [
    { id: "premier-overview", label: "A circuit through the Season" },
    { id: "premier-groups", label: "Premier Season Groups" },
    { id: "premier-showdown", label: "Premier Season Showdown" },
    { id: "premier-final", label: "Premier Season Final" },
    { id: "premier-world", label: "Premier World Final" },
    { id: "premier-rewards", label: "The triangle trophies and Hall of Fame" },
];

const TeamCircle = ({ team }) => {
    return (
        <div
            className={css.team_circle_ro32}
            style={{
                background: team.color,
            }}
            title={`Team ${team.name}`}
        />
    );
};

const UnbeatenFireBadge = ({ value = 5, size = 15 }) => {
    return (
        <span
            style={{
                pointerEvents: "none",
                display: "inline-block",
                verticalAlign: "middle",
                lineHeight: 0,
                margin: "-2px 2px",
            }}
        >
            <motion.span
                style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <FaFire
                    style={{
                        fontSize: `${size + 6}px`,
                        color: "#ff8a00",
                        filter: "drop-shadow(0 0 3px rgba(255,138,0,0.85))",
                    }}
                />
                <span
                    style={{
                        position: "absolute",
                        fontSize: `${size - 3}px`,
                        lineHeight: 1,
                        fontWeight: 800,
                        color: "#fff",
                        textShadow: "0 1px 2px rgba(0,0,0,0.85)",
                        marginTop: "2px",
                    }}
                >
                    {value}
                </span>
            </motion.span>
        </span>
    );
};

const KEPT = "Kept between tournaments";

const statExplanations = () => [
    {
        group: "Tab 1",
        stats: [
            {
                name: "Clutch Factor",
                meta: ["Starts at 50", KEPT],
                when: <>Your team is behind: losing on mini-rounds inside a round, trailing by several rounds in a set (from a 5-round gap, like 7-12, or from 3 rounds behind when the opponent already has a Set or Match Point), or trailing on sets in a Bo3 or longer.</>,
                up: <>Your team completes the comeback. The bigger the comeback, the bigger the gain: turning a round around gives a little, turning a set around gives more (even more in deeper Overtimes) and turning a whole series around gives the most, especially in a Bo5, Bo7 or Bo9.</>,
                down: <>Your team doesn't manage to turn it around. The loss grows the same way as the gain.</>,
                effect: <>Always on. Above 50, all of the team's multipliers get a small push up; below 50, a small push down (up to ±0.08 at the extremes).</>,
            },
            {
                name: "Composure",
                meta: ["Starts at 50", KEPT],
                when: <>The mirror image of Clutch Factor: your team is ahead in a round, a set or a series.</>,
                up: <>Your team closes out its lead. The cleaner, the better: winning a round 5-0 from 4-0 gives the most, while letting the opponent come close first and only then closing it out gives less.</>,
                down: <>Your team lets the lead slip away. Throwing a big lead costs as much as the biggest possible gain; throwing a small one costs less.</>,
                effect: <>Only while the team is ahead: it leads the set, or, with equal rounds, the current round. Then, above 50 it helps the team protect its lead, below 50 it hurts (up to ±0.06). It also keeps the nerves away at a set, match or series point and stops the team from relaxing after an easy set (see Closing nerves and Relaxing below).</>,
            },
            {
                name: "Big-Stage Pedigree",
                meta: ["Starts at 0", KEPT],
                when: <>The team goes far in tournaments.</>,
                up: (
                    <>
                        After each of these achievements <b>(be careful, these work only for Official, other tournaments have their own gains)</b>:
                        <span className={css.stat_table}>
                            <span>Winning a Deciding Match (2:2 net)</span><b>+1</b>
                            <span>Getting through Stage I</span><b>+2</b>
                            <span>Getting through Stage II</span><b>+3</b>
                            <span>Getting through Stage III (into the Playoffs)</span><b>+4</b>
                            <span>Reaching the next Playoffs round</span><b>+5</b>
                            <span>Finishing in the Top 4</span><b>+7</b>
                            <span>Finishing in the Top 3 or Top 2</span><b>+8</b>
                            <span>Winning the tournament</span><b>+10</b>
                        </span>
                    </>
                ),
                down: <><strong className={css.stat_loss}>-3</strong> when the team is eliminated in the same Stage, where they started the tournament.</>,
                effect: <>Only in big matches: every Playoffs match, the matches of a Group Stage bracket that can send a team further, and in the Swiss Stages the matches with 2 wins or 2 losses (2:0, 2:1, 2:2, 1:2 and 0:2). It only helps: the higher the stat, the bigger the push up (up to +0.08 at 100).</>,
            },
            {
                name: "Overtime Stamina",
                meta: ["Starts at 50", KEPT],
                when: <>Only in Overtimes and in the Penalty Series.</>,
                up: <>+1 for every Overtime round won and for every successful penalty attempt.</>,
                down: <>-1 for every Overtime round lost and for every unsuccessful penalty attempt.</>,
                effect: <>Above 50 it helps, below 50 it hurts, and it matters more the deeper the Overtime goes (Double, Triple, Quadruple...). In the Penalty Series, it matters more the longer the series lasts. Never more than ±0.06.</>,
            },
            {
                name: "Upset Pedigree",
                meta: ["Starts at 0", KEPT],
                when: <>One team is a clear favourite before the match: if the predicted winning chances differ by at least 12% (e.g. 56% vs 44%). Otherwise, the stat shows <span style={{ color: "#8a8d99", fontStyle: "italic", fontWeight: 600, lineHeight: "9px", whiteSpace: "nowrap" }}>Not activated</span> for both teams (it can be shown also only for one team: if a team is a favorite and has 0 points in Upset Pedigree).</>,
                up: <>The underdog gets +1 to +5 for every set it wins against the favourite. The bigger the difference in chances, the bigger the gain.</>,
                down: <>The favourite gets -1 to -3 for every set it loses to the underdog, scaled the same way.</>,
                effect: <>Helps only the underdog, only in that match. It can at most bring the underdog level with the favourite, but never ahead of it. The percentage bar in the match modal already includes this bonus (up to +0.05 at 100).</>,
            },
            {
                name: "Bounce-Back",
                meta: ["Starts at 50", KEPT],
                when: <>The first round right after the team loses a whole set.</>,
                up: <>+1.5 for winning that round.</>,
                down: <>-1.5 for losing that round too.</>,
                effect: <>Only during that one round: above 50 it helps, below 50 it hurts (up to ±0.05). A high Bounce-Back also makes it more likely that a lost set fires the team up (see Reaction to a lost set below).</>,
            },
            {
                name: "Anti-Tilt",
                meta: ["Starts at 50", KEPT],
                when: <>Any round right after the team loses a round, no matter the score. It happens a lot, unlike Bounce-Back, which only cares about lost sets.</>,
                up: <>+0.25 for winning that round.</>,
                down: <>-0.25 for losing that round too.</>,
                effect: <>Only during those rounds and kept small on purpose, because it comes up so often (up to ±0.03). Its bigger job comes between the sets: a high Anti-Tilt makes the tilt after a lost set weaker and shorter (see Reaction to a lost set below).</>,
            },
        ],
    },
    {
        group: "Tab 2",
        stats: [
            {
                name: "Finisher",
                meta: ["Starts at 50", KEPT],
                when: <>Only in Bo3 matches or longer. In a Bo1, it shows "Not activated".</>,
                up: <>The team wins the series without ever being behind on sets (e.g. 2:0). The bigger the series, the bigger the gain. If the team dropped two or more sets on the way, nothing changes.</>,
                down: <>The team loses the series without winning a single set (e.g. 0:2). The bigger the series, the bigger the loss. If the team won two or more sets, nothing changes.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.04).</>,
            },
            {
                name: "Elimination Nerve",
                meta: ["Starts at 50", KEPT],
                when: <>Matches where losing means going home: the 0:2, 1:2 and 2:2 nets of the Swiss Stages and every Playoffs match, except the Third Place Decider (both teams there are already out of the title race).</>,
                up: <>Around +3 for surviving. A cleaner win (e.g. 2:0 instead of 2:1) gives more.</>,
                down: <>Around -3 for being eliminated. Getting swept gives a bigger loss than a close defeat.</>,
                effect: <>Only in those matches: above 50 it helps, below 50 it hurts (up to ±0.07).</>,
            },
            {
                name: "Unbeaten Nerve",
                meta: ["Starts at 50", KEPT],
                when: (
                    <>
                        The team is on an <b style={{ color: "#f28c28" }}>Unbeaten Streak</b> <UnbeatenFireBadge value={2} />: it has won at least one match and hasn&apos;t lost any yet. The streak carries over to the next Stage, into the Playoffs and even into the next tournament.
                        The streak is shown with a fire icon with the number inside: next to the trophies in the Leaderboard and next to the team circles in the match modals (in a finished match, it shows the streak right after that match).
                    </>
                ),
                up: <>+1 for every Swiss Stage win. In the Playoffs, every win gives more: +3, then +4, +5 and so on.</>,
                down: <>-3 for the first loss in a Swiss Stage (the stat then stays off until the team&apos;s next Stage). -5 for a loss in the Playoffs (the stat then stays off for the rest of the tournament).</>,
                effect: <>Only while the team is still unbeaten: above 50 it helps, below 50 it hurts (up to ±0.05).</>,
            },
            {
                name: "Battle-Tested",
                meta: ["Starts at 0", KEPT],
                when: <>The team gathers experience in the current tournament: the more matches it plays and the tougher the opponents are, the more experience it has. The experience starts from zero in every tournament (the stat itself is kept).</>,
                up: <>+1 to +6 for good results, especially against tough opponents.</>,
                down: <>-1 to -5, mostly for losing to weaker opponents.</>,
                effect: <>Only helps, and only once the team has some experience in the current tournament: it is off in the team&apos;s first match of a tournament and reaches its full strength after a few matches (up to +0.05 at 100).</>,
            },
            {
                name: "Top-Seed Pressure",
                meta: ["Starts at 50", KEPT],
                when: <>The team is in the Top 10 of the Leaderboard.</>,
                up: <>+1 for a win as #1, +0.5 for a win as #2-#10.</>,
                down: <>-3 for a loss as #1, -1.5 for a loss as #2-#10.</>,
                effect: <>While in the Top 10: above 50 it helps, below 50 it hurts (up to ±0.04).</>,
            },
            {
                name: "Streak Breaker",
                meta: ["Starts at 50", KEPT],
                when: <>The opponent is on a Momentum streak of 5 or more rounds in a row (see Momentum below).</>,
                up: <>+1.5 for winning the round that ends the opponent&apos;s streak.</>,
                down: <>-1.5 for every round lost while the opponent&apos;s streak keeps going.</>,
                effect: <>Only while facing such a streak: above 50 it helps, below 50 it hurts (up to ±0.05).</>,
            },
            {
                name: "Unbeaten Streak Breaker",
                meta: ["Starts at 50", KEPT],
                when: <>The opponent is on an Unbeaten Streak (see Unbeaten Nerve).</>,
                up: <>+1.5 to +7.5 for beating that opponent. The longer its streak was, the bigger the gain.</>,
                down: <>-1 to -5 for losing to that opponent, scaled the same way (a win counts 1.5 times as much, because the team facing an unbeaten one is usually the underdog).</>,
                effect: <>Only in that match: above 50 it helps, below 50 it hurts (up to ±0.05).</>,
            },
        ],
    },
    {
        group: "Tab 3",
        stats: [
            {
                name: "Best-of-One Nerve",
                meta: ["Starts at 50", KEPT],
                when: <>Only in a Best of 1. In longer series, it shows "Not activated".</>,
                up: <>+1 for winning a Best of 1.</>,
                down: <>-1 for losing a Best of 1.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.04).</>,
            },
            {
                name: "Marathon Grit",
                meta: ["Starts at 50", KEPT],
                when: <>Only in a Best of 5 or longer.</>,
                up: <>+2 for winning such a series (+3 from a Best of 7 on).</>,
                down: <>-2 for losing such a series (-3 from a Best of 7 on).</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.05). In every series, it also decides, together with Endurance, how fast the team gets tired (see Tiredness during a series below).</>,
            },
            {
                name: "Grand-Final Pedigree",
                meta: ["Starts at 0", KEPT],
                when: <>Only in a Grand Final (or a final of a bracket), but not in the finals of qualifiers.</>,
                up: <>+6 for winning the final.</>,
                down: <>-2 for losing the final.</>,
                effect: <>Only helps: up to +0.06 at 100.</>,
            },
            {
                name: "Favourite Nerve",
                meta: ["Starts at 50", KEPT],
                when: <>The team is the clear favourite of the match: the other team has the Upset Pedigree activated as the underdog.</>,
                up: <>+1 for winning as the favourite.</>,
                down: <>-3 for losing as the favourite.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.05).</>,
            },
            {
                name: "Giant Hunter",
                meta: ["Starts at 50", KEPT],
                when: <>The opponent is in the top 10 of the Leaderboard and above the team.</>,
                up: <>+2 for beating such an opponent.</>,
                down: <>-1 for losing to it.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.05).</>,
            },
            {
                name: "Early Form",
                meta: ["Starts at 50", KEPT],
                when: <>The calm matches: neither the Elimination Nerve nor the Big-Stage Pedigree of the team is activated.</>,
                up: <>+0.5 for winning such a match.</>,
                down: <>-0.5 for losing it.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.04).</>,
            },
            {
                name: "Endurance",
                meta: ["Starts at 50", KEPT],
                when: <>The team is tired: its fatigue is at 40 or higher.</>,
                up: <>+1 for winning while tired.</>,
                down: <>-1.5 for losing while tired.</>,
                effect: <>Above 50 it helps, below 50 it hurts (up to ±0.04), and it comes on top of the fatigue itself. In every series, it also decides, together with Marathon Grit, how fast the team gets tired (see Tiredness during a series below).</>,
            },
        ],
    },
    {
        group: "Not in the tabs",
        stats: [
            {
                name: "Momentum",
                meta: ["Starts at 0 in every set", "Not kept"],
                when: <>The team wins rounds in a row within the same set. Any lost round, as well as the start of a new set, sets it back to 0.</>,
                up: <>+1 for every round won in a row.</>,
                down: <>Back to 0 after any lost round.</>,
                effect: (
                    <>
                        Nothing until the team has won 5 rounds in a row. From there, the push up grows with every further round won: +0.0125 at 5 in a row, +0.05 at 8 and at most +0.10 (12 in a row).
                        From 5 in a row on, a small "Streak" badge with a flame and the number of rounds in a row <span className={css.inline_momentum}><MomentumStreakBadge value={5} size={11} /></span> shows up below the team&apos;s round score, with the number in the team&apos;s colors (from 10 in a row on, the flame flickers), and it&apos;s also shown in the Detailed Match Results for every round where Momentum was active.
                    </>
                ),
            },
        ],
    },
    {
        group: "Before a match",
        stats: [
            {
                name: "Rhythm",
                meta: ["Every tournament", "Fades in the first two sets"],
                when: <>Every set that a team plays in a tournament gets it deeper into its rhythm: <PrematchSample factor={["rhythm", 0]} />, <PrematchSample factor={["rhythm", 1]} />, <PrematchSample factor={["rhythm", 2]} /> and finally <PrematchSample factor={["rhythm", 3]} />. The sets of a Qualifier or a Challenger count for the main event as well, just a bit less, and a team that sits out a few rounds loses some of its rhythm again.</>,
                effect: (
                    <>
                        Only the difference between both teams counts. A team in full flow starts against a rusty one with an edge of up to 0.06, which is gone after about a set and a half. So it matters a lot in a Bo1 and hardly at all in a Bo5.
                        <br />A high Battle-Tested gets a team into its rhythm sooner, and a high Early Form makes a rusty team catch up faster.
                    </>
                ),
            },
            {
                name: "Tired legs",
                meta: ["Every tournament", "Fades between the matches"],
                when: <>The rounds of the last matches in this tournament are still in the team&apos;s legs, above all right after a long match: <PrematchSample factor={["legs", 1]} />, <PrematchSample factor={["legs", 2]} /> or <PrematchSample factor={["legs", 3]} />. With every other match that is played in the meantime, the team recovers a bit.</>,
                effect: <>The team starts the series already a bit tired (see &quot;Tiredness during a series&quot; below). That&apos;s hardly a problem in a short series, but in a long one, it gets tired much sooner. A high Endurance and Marathon Grit help.</>,
            },
            {
                name: "Home crowd",
                meta: ["Tournaments with a host city"],
                when: <>The tournament takes place in the team&apos;s country (<PrematchSample factor={["home", 1]} />) or even in its own city (<PrematchSample factor={["home", 2]} />).</>,
                effect: <>The crowd makes the team stronger for the whole series: by about 0.01 in its country and by about 0.02 in its city. A high Big-Stage Pedigree makes more of it, while a high Composure of the opponent takes some of it away.</>,
            },
            {
                name: "Form",
                meta: ["From 4 played matches on"],
                when: <>The last 10 matches count, the latest ones the most, and mainly compared to what was expected. A favourite that just does its job stays neutral, while a team with a few surprise wins gets <PrematchSample factor={["hot", 1]} />, <PrematchSample factor={["hot", 2]} /> or even <PrematchSample factor={["hot", 3]} />. A team that disappoints is <PrematchSample factor={["cold", 1]} />, <PrematchSample factor={["cold", 2]} /> or <PrematchSample factor={["cold", 3]} />.</>,
                effect: <>It makes the team stronger or weaker for the whole series (up to ±0.03). A high Unbeaten Nerve makes more of a good form, and a high Anti-Tilt softens a bad one.</>,
            },
            {
                name: "Revenge and fear",
                meta: ["Teams that have met before"],
                when: <>A team that lost its last match against this opponent is <PrematchSample factor={["revenge", 1]} />. After two or three losses in a row, or if it lost in the same tournament or late in the Playoffs, it is <PrematchSample factor={["revenge", 2]} />. But after four losses in a row, it turns into fear: <PrematchSample factor={["fear", 1]} />, <PrematchSample factor={["fear", 2]} /> and finally <PrematchSample factor={["fear", 3]} />.</>,
                effect: <>Revenge makes the team a bit stronger (up to 0.02), and a high Bounce-Back makes more of it. Fear makes it a bit weaker (up to -0.02), and a high Clutch Factor softens it.</>,
            },
            {
                name: "New roster",
                meta: ["After the off-season", "Fades with every played set"],
                when: <>The team changed players in the off-season (<PrematchSample factor={["roster", 1]} />) or was rebuilt completely (<PrematchSample factor={["roster", 2]} />).</>,
                effect: <>The team is weaker (by up to 0.03) and gets better with every set, until the new roster clicks after about 14 sets. A high Composure makes it click sooner.</>,
            },
            {
                name: "Where to see it",
                meta: ["Match modal", "Series screen"],
                when: <>The little icons are right below the winning chances in the match modal, on the side of their team, and a finished match keeps them next to the average multipliers. Hover over an icon or tap it to see what it means. In a finished match, a small arrow shows what the match itself changed: green if the team is better off for its next one, red if it&apos;s worse off, and a check mark if its revenge is over. A rusty team also has the badge <ConditionSample kind="c1" /> during the series, until it has played itself in.</>,
                effect: <>All of them together can add up to 0.06 at most, so they can tip a close match, but never decide a one-sided one. They&apos;re already included in the winning chances. Older matches don&apos;t have these badges and arrows.</>,
            },
        ],
    },
    {
        group: "During a series",
        stats: [
            {
                name: "Reaction to a lost set",
                meta: ["Bo3 or longer", "Fades with every won round"],
                when: <>Right after a set ends, the team which lost it reacts to it. The more painful the loss, the worse it gets: <ConditionSample kind="t1" />, <ConditionSample kind="t2" /> or <ConditionSample kind="t3" />.</>,
                effect: (
                    <>
                        A close loss like 13-9 rarely matters, while a 13-0 makes most teams furious. Throwing a big lead, wasting set points and losing in Overtime hurt as well. An annoyed team plays a bit weaker (by about 0.04), a tilted one clearly weaker (by about 0.08) and a fuming one a lot weaker (up to 0.13).
                        <br />Every won round calms the team down, and several in a row do it even faster. But if an upset team loses 4 or more rounds in a row, it gets worse again, and a part of the tilt carries over to the next set.
                        <br />A high Anti-Tilt makes the tilt weaker and shorter.
                    </>
                ),
            },
            {
                name: "Getting fired up",
                meta: ["Bo3 or longer", "Fades out in the next set"],
                when: <>The team wins a set after a comeback, after saving set points or in Overtime. Sometimes, a painful loss wakes a team up as well, instead of tilting it. Then it&apos;s <ConditionSample kind="f1" />, <ConditionSample kind="f2" /> or <ConditionSample kind="f3" />.</>,
                effect: <>It starts the next set stronger (up to 0.09), and that fades out round by round. The bigger the comeback, the bigger the boost, and a high Bounce-Back makes it even stronger.</>,
            },
            {
                name: "Relaxing after an easy set",
                meta: ["Bo3 or longer", "Only for the next set"],
                when: <>The team wins a set by 7 or more rounds, so it can get <ConditionSample kind="r1" />, <ConditionSample kind="r2" /> or even fall <ConditionSample kind="r3" />.</>,
                effect: <>It starts the next set weaker (up to 0.07), until a few lost rounds wake it up. The easier the set was and the bigger the lead in sets, the more it relaxes, while a high Composure keeps it focused.</>,
            },
            {
                name: "Tiredness during a series",
                meta: ["Every series", "Gone after the series"],
                when: <>Every played round tires both teams out, and Overtime rounds even more. The break between two sets gives a little bit of energy back. The teams prepare for a long series, though: in a Bo5, a Bo7 or a Bo9, they save their energy and get tired much later. It mostly shows in the last sets, especially when a team has already played a lot in the tournament.</>,
                effect: (
                    <>
                        First, the team gets <ConditionSample kind="h1" />, then <ConditionSample kind="h2" /> and finally <ConditionSample kind="h3" />. The more tired it is, the weaker it plays (up to -0.04). If both teams are tired, their usual difference gets smaller, so a surprise is more likely.
                        <br />A high Marathon Grit and Endurance slow it down, while a team that comes to the match with a lot of fatigue from its tournaments starts it already a bit tired and gets tired faster.
                    </>
                ),
            },
            {
                name: "Closing nerves",
                meta: ["Every series", "Only at a point"],
                when: <>The team is one round away from winning the set, the match or the series, and it has a low Composure or has already wasted such points. Then it gets <ConditionSample kind="n1" />, <ConditionSample kind="n2" /> or even starts <ConditionSample kind="n3" />.</>,
                effect: <>The lower the Composure, the harder it is to win that last round (up to -0.07, and up to -0.09, if it would win the whole match). Every wasted set or match point makes it even harder (up to -0.13 in total). From a Composure of 60 on, only wasted points make a team nervous.</>,
            },
            {
                name: "Where to see it",
                meta: ["Series screen", "Detailed Match Results"],
                when: <>The little badges show up next to the team&apos;s name or above its scoreboard, as long as they matter, with at most two of them per team. The three little steps in a badge show its stage. In the Detailed Match Results, every round shows the badges it was played with.</>,
                effect: <>All of this comes on top of the difference of the stats and it&apos;s already included in the winning chances of both teams, before the match as well as between the sets. Older matches may not have any badges.</>,
            },
        ],
    },
];

const STAT_ROWS = [
    ["when", "When it matters"],
    ["up", "Goes up"],
    ["down", "Goes down"],
    ["effect", "What it does"],
];

const StatExplanationCard = ({ stat }) => (
    <div className={css.stat_card}>
        <div className={css.stat_card_name}>{stat.name}</div>
        <div className={css.stat_card_meta}>
            {stat.meta.map((m) => <span key={m}>{m}</span>)}
        </div>
        {STAT_ROWS.map(([key, label]) => stat[key] && (
            <div key={key} className={css.stat_card_row}>
                <span className={`${css.stat_card_label} ${css[`stat_card_label_${key}`]}`}>{label}</span>
                <span>{stat[key]}</span>
            </div>
        ))}
    </div>
);

const StatExplanations = () => (
    <>
        <p className={css.info_text}>
            Before going through them, a few simple rules:
            <br />• For stats starting at <b>50</b>, 50 is neutral: above 50 the stat helps the team, below 50 it hurts it. Stats starting at <b>0</b> can only help.
            <br />• A stat only works in the situations it's made for. When it doesn't apply to the current match, the stats panel shows it as <span style={{ color: "#8a8d99", fontStyle: "italic", fontWeight: 600, lineHeight: "9px", whiteSpace: "nowrap" }}>Not activated</span>.
            <br />• The numbers in &quot;What it does&quot; are added to the team&apos;s multiplier on every roll. They look tiny, but a match is decided by dozens of mini-rounds in a row, so even a small difference makes a team a clear favourite. What counts is only the <b>difference</b> between both teams: all pushes of each team are added up, and the bigger that difference gets, the less every extra push adds: it can never go past <b>0.11</b> (only the things from &quot;Before a match&quot; and &quot;During a series&quot; at the very end come on top of it). So two strong teams still keep their real difference, and even the most one-sided match is never a sure thing.
            <br />• The Leaderboard points count as well: 100 points ahead is worth about +0.04 against the opponent, roughly a 59/41 Bo1.
            <br />• The stats that are mostly earned by winning (Big-Stage Pedigree, Battle-Tested, Elimination Nerve, Finisher, Unbeaten Nerve and Grand-Final Pedigree) move <b>15% of the way back</b> to their starting value every time a new tournament is started, so a team can&apos;t stay on top forever just because it once collected a lot. All the other stats only change through matches.
            <br />• All the changes a team collects during a match are added to its stats once the match is over. The finished match modal shows them as green and red numbers:
        </p>
        <div className={css.image_container}>
            <img src={finishedMatchModalThreeImg} alt="Finished match modal of Match of 0:0 net #2: Team Coral lost 23:25 to Team Khaki after four Overtimes, with the tooltip on the Overtime info" className={css.image} style={{ width: '35vw', height: 'auto' }} />
        </div>
        {statExplanations().map(({ group, stats }) => (
            <React.Fragment key={group}>
                <h4 className={css.stat_group_title}>{group}</h4>
                {stats.map((stat) => <StatExplanationCard key={stat.name} stat={stat} />)}
            </React.Fragment>
        ))}
    </>
);

const LEADERBOARD_TIERS = [
    { from: 1, to: 8, points: 1150, label: "Start in Stage III", color: "#2e7d32" },
    { from: 9, to: 16, points: 1150, label: "Start in Stage II", color: "#f9a825" },
    { from: 17, to: 32, points: 1100, label: "Start in Stage I", color: "#c62828" },
    { from: 33, to: 64, points: 1050, label: "Play in Official Skylines", color: "#8a8d99" },
];

const STAGE_WEIGHTS = [
    ["Stage I", 1.0],
    ["Stage II", 1.25],
    ["Stage III", 1.5],
    ["Quarterfinals", 2.5],
    ["Semifinals", 3.0],
    ["Third Place Decider", 3.25],
    ["Grand Final", 5.0],
];

const BEST_OF_WEIGHTS = [
    ["BO1", 1.0],
    ["BO3", 1.25],
    ["BO5", 1.5],
    ["BO7", 2.0],
    ["BO9", 3.0],
];

const POINTS_EXAMPLES = [
    { match: "Two equal teams (1,100 vs 1,100)", where: "Stage I, BO1", win: 15, loss: 15 },
    { match: "Favourite beats underdog (1,150 vs 1,050)", where: "Stage I, BO1", win: 11, loss: 11 },
    { match: "Underdog beats favourite (1,050 vs 1,150)", where: "Stage I, BO1", win: 18, loss: 18 },
    { match: "The best team beats the 8th (1,550 vs 1,200)", where: "Stage I, BO1", win: 4, loss: 4 },
    { match: "The 8th beats the best team (1,200 vs 1,550)", where: "Stage I, BO1", win: 22, loss: 22 },
    { match: "Two equal teams, close win 2:1", where: "Stage III, BO3", win: 29, loss: 29 },
    { match: "Two equal teams, clean win 2:0", where: "Stage III, BO3", win: 30, loss: 30 },
    { match: "Two equal teams, 3:1", where: "Quarterfinals, BO5", win: 61, loss: 61 },
    { match: "Two equal teams, 4:2", where: "Semifinals, BO7", win: 97, loss: 97 },
    { match: "Two equal teams, 5:3", where: "Grand Final, BO9", win: 165, loss: 165 },
];

const WeightBars = ({ title, rows }) => {
    const max = Math.max(...rows.map(([, w]) => w));
    return (
        <div className={css.lb_weights}>
            <div className={css.lb_weights_title}>{title}</div>
            {rows.map(([label, w]) => (
                <div key={label} className={css.lb_weight_row}>
                    <span>{label}</span>
                    <span className={css.lb_weight_track}>
                        <span className={css.lb_weight_bar} style={{ width: `${(w / max) * 100}%` }} />
                    </span>
                    <b>×{w.toFixed(2)}</b>
                </div>
            ))}
        </div>
    );
};

const LeaderboardExplained = ({ scrollToAnchor }) => {
    const teams = Object.values(COLORS);

    return (
        <>
            <p className={css.info_text} style={{ marginTop: "12px" }}>
                Every team has <b>points</b>, which we have already seen before many times. But, now, it's time to explain how the Leaderboard is actually formed and how points calculation works:
            </p>

            <h4 className={css.stat_group_title}>Where everyone starts</h4>
            <p className={css.info_text}>
                Before the very first tournament, nobody has played yet, so the teams get their starting points from their spot in the internal list of teams, located in the code of the website:
            </p>
            <div className={css.lb_mini}>
                <div className={css.lb_mini_title}>Leaderboard before Official #1</div>
                {LEADERBOARD_TIERS.map((tier) => (
                    <div key={tier.from} className={css.lb_tier}>
                        <div className={css.lb_tier_header} style={{ borderColor: tier.color }}>
                            <span className={css.lb_tier_places}>#{tier.from}-{tier.to}</span>
                            <span className={css.lb_tier_label} style={{ color: tier.color }}>{tier.label}</span>
                            <span className={css.lb_tier_points}>{tier.points.toLocaleString("en-US")} pts</span>
                        </div>
                        <div
                            className={css.lb_grid}
                            style={{ gridTemplateRows: `repeat(${Math.ceil((tier.to - tier.from + 1) / 2)}, auto)` }}
                        >
                            {teams.slice(tier.from - 1, tier.to).map((team, i) => (
                                <div key={team.name} className={css.lb_chip}>
                                    <span className={css.lb_rank}>#{tier.from + i}</span>
                                    <span className={css.lb_circle} style={{ background: team.color }} />
                                    <span className={css.lb_name}>Team {team.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <p className={css.info_text}>
                Teams with the same points are ordered by that same list, which is why the first tournament always has the same teams in each Stage.
            </p>

            <h4 className={css.stat_group_title}>How many points does a match give?</h4>
            <p className={css.info_text}>
                There are no fixed "+10 / -5" points, as you would think at first. Every match is calculated on its own, following these rules:
            </p>
            <div className={css.lb_rules}>
                <div className={css.lb_rule}>
                    <b>1. The winner takes its points from the loser.</b>
                    Every match is a fair trade: the loser loses exactly as many points as the winner gains, and points can never go below 0. No new points come out of nowhere, so the average of all teams stays the same, and the Leaderboard doesn&apos;t climb higher and higher with every tournament.
                </div>
                <div className={css.lb_rule}>
                    <b>2. Beating a stronger team is worth more.</b>
                    Before the match, the game works out who the favorite is from the points of both teams and from stats of each team (that's the percentage bar in the match modal).
                    Beating the favorite gives a lot, beating a much weaker team gives only a little. An upset also gets an extra bonus of up to +30%.
                </div>
                <div className={css.lb_rule}>
                    <b>3. Losing hurts the favorite more.</b>
                    A favorite that loses hands over the big reward of an upset. An underdog that loses only gives away the small win of the favorite.
                </div>
                <div className={css.lb_rule}>
                    <b>4. Bigger matches are worth more.</b>
                    The later the stage and the longer the series, the more points are at stake. Both multiply each other:
                    <div className={css.lb_weights_wrap}>
                        <WeightBars title="Stage" rows={STAGE_WEIGHTS} />
                        <WeightBars title="Best of" rows={BEST_OF_WEIGHTS} />
                    </div>
                </div>
                <div className={css.lb_rule}>
                    <b>5. A clean win gives a little extra.</b>
                    In BO3 and longer, winning without dropping sets (e.g. 3:0 instead of 3:2) adds up to +10%.
                </div>
                <div className={css.lb_rule}>
                    <b>6. Big upsets are softened.</b>
                    When a team beats another one with far more points, the upset counts a bit less, so one match can&apos;t turn the Leaderboard upside down. A win of the favorite is never softened, so even the best team still earns real points for its wins.
                </div>
                <div className={css.lb_rule}>
                    <b>7. Old successes fade.</b>
                    When a new Season starts, the points of every team move <b>20%</b> of the way to the average of all teams. A team, which stops winning, slowly sinks back, and a team has to keep winning to stay on top.
                    A single win can never give more than <b>165</b> points.
                </div>
            </div>

            <h4 className={css.stat_group_title}>Some real examples</h4>
            <div className={css.lb_examples}>
                <div className={`${css.lb_example_row} ${css.lb_example_head}`}>
                    <span>Match</span>
                    <span>Where</span>
                    <span>Winner</span>
                    <span>Loser</span>
                </div>
                {POINTS_EXAMPLES.map((ex) => (
                    <div key={ex.match + ex.where} className={css.lb_example_row}>
                        <span>{ex.match}</span>
                        <span className={css.lb_example_where}>{ex.where}</span>
                        <span className={css.lb_gain}>+{ex.win}</span>
                        <span className={css.lb_loss}>-{ex.loss}</span>
                    </div>
                ))}
            </div>
            <p className={css.info_text}>
                The first example is the very first match above: today, it gives <b>+15p</b> to the winner and <b>-15p</b> to the loser.
            </p>

            <details className={css.lb_details}>
                <summary>For the curious: the exact formula</summary>
                <ol>
                    <li>The favourite&apos;s chance to win is calculated from the points difference: <i>1 / (1 + 10<sup>(loser − winner) / 400</sup>)</i>. Equal points = 50%, 100 points more ≈ 64%.</li>
                    <li>The match value is <i>30 × Stage × Best of × clean-win bonus × upset bonus × upset softening</i>. The upset softening is <i>1 / (1 + points difference / 600)</i>, but only when the team with fewer points wins (otherwise it is 1).</li>
                    <li>The winner gets <i>match value × (1 − winner&apos;s chance to win)</i>, rounded, at least 1 and at most 165.</li>
                    <li>The loser loses exactly as much (but never goes below 0).</li>
                    <li>When a new Season starts: <i>new points = average + (points − average) × 0.8</i>, with the average of all teams.</li>
                </ol>
            </details>

            <h4 className={css.stat_group_title}>Sorting by trophies and places</h4>
            <p className={css.info_text}>
                The "Placement sorting" can also sort the teams by "Trophies and first places", "Second Places" and "Third Places". But a trophy isn&apos;t just a trophy: every kind of it has its own worth, and the teams are sorted by the worth of everything they have won together.
                That&apos;s why a team with three trophies of different Tier 1 tournaments is higher than a team with only one Official trophy:
            </p>
            <div className={css.lb_rules}>
                <div className={css.lb_rule}>
                    <b>1st places:</b> Official <b>100</b> · Esports World Cup <b>90</b> · Premier World Final <b>85</b> · PEM Big, Fivefold Masters and Global Pro League <b>70</b> · Premier Bounty Series <b>60</b> · PEM Small, Nightfall Masters, PGX Grandmasters, Stormdraft Clash, Northlight Masters, Lotus Asia Championship and Premier Season Final <b>50</b> · Elite Star Series, Faceoff Elo Clash and Compass Crown <b>45</b> · Stormdraft World Championship, Fortune Cup and Clutch Island <b>40</b> · Tier 1.5 <b>30</b> · Tier 2 <b>15</b>
                </div>
                <div className={css.lb_rule}>
                    <b>2nd places:</b> Official <b>50</b> · Tier 1 <b>30</b> · Tier 1.5 <b>15</b> · Tier 2 <b>8</b>
                </div>
                <div className={css.lb_rule}>
                    <b>3rd places:</b> Official <b>30</b> · Tier 1 <b>18</b> · Tier 1.5 <b>9</b> · Tier 2 <b>5</b>
                </div>
            </div>
            <p className={css.info_text}>
                If two teams are worth exactly the same, the more important trophies decide first (an Official one before all the others and so on), and only then the points.
            </p>
            <p className={css.info_text}>
                The trophies of the same kind are ordered by their tournaments: the oldest one is always the rightmost. Every trophy and medal has a hint with the tournament, where it was won, and a click on it opens the <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("trophy-room")} href='#trophy-room'>Trophy room</a> of that team.
            </p>

            <h4 className={css.stat_group_title}>Team profiles</h4>
            <p className={css.info_text}>
                Hovering over a team in the Leaderboard still shows its stats in a quick look, and a click on its row still switches between the stats tabs. But a click right on the <b>team circle</b> (or on its name plate with the place and the team name) opens the <b>profile</b> of that team:
                everything around the circle turns white, starting from the circle itself, and then the circle flies up into the head of the profile. The pictures here are from right after Official #1, which Team Indigo has won:
            </p>
            <ProfileShot n={1} alt="Everything around the clicked circle of Team Indigo turns white" />
            <p className={css.info_text}>
                The head of the profile shows the points inside the circle, the place in the Leaderboard, the home country, the unbeaten streak, the record, the win rate, the average multiplier and every trophy and medal of the team (or the button of its <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("trophy-room")} href='#trophy-room'>Trophy room</a>, once it has enough of them). While scrolling, it stays at the top and gets smaller, just like the second header of every tournament.
                Below it, "Home" shows the country of the team with its headquarters on the map, and "Match statistics" tells everything about the matches of the team: the win rate, the won sets, the round difference, the average multiplier (compared to the one of its opponents) and its best one, the won mini-rounds, the series and Best of 1 records, the Overtime sets, the deciders, the current run, the comebacks (of a whole series and inside a single set), the sweeps and upsets, the points, which it got from its matches,
                in how many tournaments it has played, and the team, which it beat the most often, and the one, which beat it the most often. All of those numbers are colored: a share is red, if it&apos;s 25% or less, gray at 50% and green from 60% on, wins are green and losses are red:
            </p>
            <ProfileShot n={2} alt="Profile of Team Indigo with its head and the Match statistics" />
            <p className={css.info_text}>
                Every one of the 64 teams has its own logo. The wide banner at the top of the profile shows it in the look of the team. While scrolling down, the banner slides away and smoothly appears again behind the head of the profile, which stays at the top.
            </p>
            <p className={css.info_text}>
                "Points after each match" draws the Leaderboard points of the team after every one of its matches, and every match has its own dot on the line: green for a win, red for a loss and a gray ring for a tie. The dot follows the cursor along the line, the dot of the match below the cursor grows, and the hint tells, which match it was. The switch on the right shows only the matches of the last year, month or week, and if the team hasn&apos;t played any match in that time, the option is locked.
                Below it, "Team stats" shows all 21 stats of the team at once:
            </p>
            <ProfileShot n={3} alt="The points chart of Team Indigo with the dot on its loss against Team Cyan, and the team stats" />
            <p className={css.info_text}>
                At the bottom, "Match history" lists the last 20 matches of the team, starting with the newest one, and "Show 20 more matches" adds the next 20, until all of them are there.
                Every card has the date, the tournament (as a link) and its stage, the opponent with its place in the Leaderboard before the match, the score with every set (OT for an Overtime, ER for the Extended Rounds and P for the penalties), the average multiplier of the team in that match and the Leaderboard points with the places, which this match has won or lost:
            </p>
            <ProfileShot n={4} alt="Match history of Team Indigo in Official #1" />
            <p className={css.info_text}>
                And every card can be opened. If the match is from a tournament, which is already in the Hall of Fame, the Hall of Fame opens with the summary of that tournament, and the match modal of that match shows up on top of it (a match of the tournament, which is still going on, just opens its match modal).
                Closing the match modal brings me right back to the profile, where I&apos;ve been. Escape or "← Leaderboard" closes the profile. The panels next to this match modal are explained in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("match-history")} href='#match-history'>Match history and team form</a>:
            </p>
            <ProfileShot n={5} alt="The Semifinal of Official #1 opened from the profile, on top of its Hall of Fame summary" />
            <p className={css.info_text}>
                The name of the tournament on a card is a link of its own (a tournament, which is still going on, isn&apos;t in the Hall of Fame yet, so its name is no link). It opens the summary of that whole tournament in the Hall of Fame, with the right group already chosen, if the match was in a group.
                The match, which I came from, isn&apos;t marked right away: it lights up with a golden ring the first time it comes into view, while I scroll through the summary. Here, I came from the loss of Team Indigo against Team Cyan in the 0:1 net of Stage III:
            </p>
            <ProfileShot n={6} alt="The Stage III match of Team Indigo against Team Cyan lit up with a golden ring in the Hall of Fame" />
            <p className={css.info_text}>
                "Back to Hall of Fame" and "Close Hall of Fame" both bring me straight back to the profile, where I&apos;ve been, and when I close the profile, the Leaderboard is still scrolled to the same place as before.
            </p>
        </>
    );
};

const SKYLINES_IMAGES = import.meta.glob("../../../assets/images/skylines-*.webp", { eager: true, import: "default" });

const SkyShot = ({ n, alt, width = "34vw" }) => (
    <div className={css.image_container}>
        <img src={SKYLINES_IMAGES[`../../../assets/images/skylines-${String(n).padStart(2, "0")}.webp`]} alt={alt} className={css.image} style={{ width, height: "auto" }} />
    </div>
);

const LEVELS_IMAGES = import.meta.glob("../../../assets/images/levels-*.webp", { eager: true, import: "default" });

const LevelShot = ({ n, alt, width = "34vw" }) => (
    <div className={css.image_container}>
        <img src={LEVELS_IMAGES[`../../../assets/images/levels-${String(n).padStart(2, "0")}.webp`]} alt={alt} className={css.image} style={{ width, height: "auto" }} />
    </div>
);

const HISTORY_IMAGES = import.meta.glob("../../../assets/images/history-*.webp", { eager: true, import: "default" });

const HistoryShot = ({ n, alt, width = "34vw" }) => (
    <div className={css.image_container}>
        <img src={HISTORY_IMAGES[`../../../assets/images/history-${String(n).padStart(2, "0")}.webp`]} alt={alt} className={css.image} style={{ width, height: "auto" }} />
    </div>
);

const PROFILE_IMAGES = import.meta.glob("../../../assets/images/profile-*.webp", { eager: true, import: "default" });

const ProfileShot = ({ n, alt, width = "34vw" }) => (
    <div className={css.image_container}>
        <img src={PROFILE_IMAGES[`../../../assets/images/profile-${String(n).padStart(2, "0")}.webp`]} alt={alt} className={css.image} style={{ width, height: "auto" }} />
    </div>
);

const shotsOf = (glob, prefix) => {
    const Shot = ({ n, alt, width = "34vw" }) => (
        <div className={css.image_container}>
            <img src={glob[`../../../assets/images/${prefix}-${String(n).padStart(2, "0")}.webp`]} alt={alt} className={css.image} style={{ width, height: "auto" }} />
        </div>
    );
    return Shot;
};

const WorldShot = shotsOf(import.meta.glob("../../../assets/images/world-*.webp", { eager: true, import: "default" }), "world");
const RoomShot = shotsOf(import.meta.glob("../../../assets/images/room-*.webp", { eager: true, import: "default" }), "room");
const HostShot = shotsOf(import.meta.glob("../../../assets/images/hosts-*.webp", { eager: true, import: "default" }), "hosts");
const HallShot = shotsOf(import.meta.glob("../../../assets/images/hall-*.webp", { eager: true, import: "default" }), "hall");
const SettingsShot = shotsOf(import.meta.glob("../../../assets/images/settings-*.webp", { eager: true, import: "default" }), "settings");
const PlayerShot = shotsOf(import.meta.glob("../../../assets/images/players-*.webp", { eager: true, import: "default" }), "players");
const SeasonShot = shotsOf(import.meta.glob("../../../assets/images/seasons-*.webp", { eager: true, import: "default" }), "seasons");

const WorldMapExplained = ({ scrollToAnchor }) => (
    <>
        <p className={css.info_text}>
            Every team has a <b>home country</b> and a headquarters in one of its cities. The small flag shows up next to the team name in the Leaderboard, in the match window, in every series opening and in the team profile, where the "Home" section flies to the country and lights up its headquarters.
            The teams come from 36 countries, mostly from Europe and the Americas, with a few from Asia and Australia.
        </p>
        <p className={css.info_text}>
            The countries also give the Leaderboard one more sorting option: <b>"Regions"</b>. It groups the teams into the five esports regions (Europe, CIS, North America, South America and Asia-Pacific), each with its own heading and the number of its teams.
            Inside a region, the teams of the same country stay together, and the country of the best team comes first. The places of this sorting don&apos;t mean anything, so they aren&apos;t shown at all: every team only keeps its "Original ranking":
        </p>
        <WorldShot n={2} alt="The Leaderboard sorted by Regions, starting with Europe" />
        <WorldShot n={3} alt="North America ending and South America starting, with the Brazilian teams together" />
        <p className={css.info_text}>
            The <b>"World map"</b> button in the header of the Leaderboard opens the whole map. On the left, there is a list of all 64 teams with their place, headquarters and flag; a click on a team flies the camera to its country, which lights up in its flag colors, and shows the golden point of its headquarters.
            The card at the bottom-right tells everything about that team: its place, country, city and language, every other team from the same country (each one a link) and a "Full profile" button. The chosen team can&apos;t be clicked again, until another one is chosen:
        </p>
        <WorldShot n={4} alt="The World Map with the whole world and the list of all teams" />
        <WorldShot n={5} alt="Team Green chosen on the World Map: Brazil in its flag colors with the golden points of every Brazilian team" />
        <p className={css.info_text}>
            Every country with a team can be clicked right on the map as well: it shows all the headquarters there, and a click on a golden point tells whose headquarters it is.
            The map can be dragged around and zoomed with the mouse wheel, or moved with the keys from the "Controls" box (W, A, S, D, E, Q and R for the whole world by default, changeable in the Settings):
        </p>
        <WorldShot n={6} alt="Germany clicked on the World Map with the headquarters of Team Gray in Cologne" />
        <p className={css.info_text}>
            And since the teams have their countries now, every series opening shows them under the team names as well:
        </p>
        <WorldShot n={11} alt="Series opening of Team Pink from Brazil against Team White from the United Kingdom in PEM Cologne Official #2" />
        <p className={css.info_text}>
            The map is also the stage of the{" "}
            <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("host-cities")} href='#host-cities'>Host cities</a>.
        </p>
    </>
);

const HostCitiesExplained = ({ scrollToAnchor }) => (
    <>
        <p className={css.info_text}>
            Every big tournament is played in its own <b>host city</b>. Official #1 and its Official Skylines were played in Budapest, every Official after it is played in one of the cities of its own host (more on it in{" "}
            <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-hosts")} href='#official-hosts'>Official hosts</a>) and the Official Skylines always follows the city of its Official. The PEM Small Tournament in one of 12 cities (Rio de Janeiro, Berlin, Kraków, Stockholm, Sydney, Montreal, Oslo, Singapore, Bangkok, Porto, Hong Kong or Warsaw), the PEM Big Tournament in one of 8 (Cologne, Katowice, Dallas, Melbourne, Chengdu, Los Angeles, Hamburg or Seoul), and none of these three goes to the same city twice in a row,
            the Global Pro League in one of 8 (Stockholm, Katowice, Aarhus, Odense, Antwerp, Rotterdam, Utrecht or Milan), the Premier Bounty Series and the Stormdraft World Championship on Malta, the Elite Star Series in Madrid or Budapest and the Esports World Cup in one of the biggest cities, which could host such a tournament (Riyadh, Jeddah, Paris, Berlin, London, Abu Dhabi, Tokyo or Seoul).
            The Premier Season Groups are played in Copenhagen, the Premier Season Final in Copenhagen, London or Lisbon and the Premier World Final in Abu Dhabi or Singapore, while the Premier Season Showdown is played online, without a host city.
            The newer Tier 1 tournaments have their own cities as well, and you can find them in the tabs of those tournaments.
            The PGX tournaments keep their city in the name, and so do the PEM tournaments, the Masters and the Elo Clash: <b>PEM Berlin Small #1</b>, <b>PEM Cologne Big #2</b>, <b>Fivefold Masters Seoul #1</b>, <b>Nightfall Masters Jönköping #1</b> and <b>Faceoff Dublin Elo Clash #1</b>, with Rio de Janeiro shortened to just Rio in the name (<b>PEM Rio Small #2</b>), while the Global Pro League counts its editions as Seasons, like <b>Global Pro League Season IV</b>. If a tournament has more than one possible city, it is drawn when the tournament starts, and every already played tournament got a city of its own as well.
        </p>
        <p className={css.info_text}>
            When a tournament starts, the screen turns into the world map, the camera flies to the host country, which lights up golden and gets its flag, and then the host city shows up. A click skips it, and it only plays once for every tournament:
        </p>
        <WorldShot n={7} alt="The world map flying to Germany, which lights up golden, for PEM Cologne Official #2" />
        <WorldShot n={8} alt="Germany in its flag colors with Cologne as the host city of PEM Cologne Official #2" />
        <p className={css.info_text}>
            During the tournament, the host city stays as a small pill in the top-left corner, both in the tournament view and on the series screen.
            A Qualifier already knows the city of its main event, so its pill says "Main event" first. The Elite Star Series Challenger and the PGX International Masters are played in the city of their main event, and the Global Challenger Cup and its Open Qualifier don&apos;t have any host city:
        </p>
        <WorldShot n={9} alt="The Cologne pill in the top-left corner of PEM Cologne Official #2" />
        <WorldShot n={13} alt="The Cologne pill on the series screen of PEM Cologne Official #2" />
        <WorldShot n={12} alt="The Main event pill with Tokyo in the Esports World Cup Open Qualifier" />
        <p className={css.info_text}>
            A click on the pill slides a window from above, where the map flies to the host city once more. The same pill (and the same window) is on every Hall of Fame card, in every Hall of Fame summary and in the Trophy room:
        </p>
        <WorldShot n={10} alt="The host city window of PEM Cologne Official #2 with Cologne" />
    </>
);

const OfficialHostsExplained = ({ scrollToAnchor }) => (
    <>
        <p className={css.info_text}>
            The Official #1 was hosted by <b>Fivefold Games</b>, the company which made this simulator, in Budapest, and it stays theirs forever: it is called <b>Fivefold Budapest Official #1</b>, its trophy is <b>The Original</b> and its HUD is the one explained in this tab.
            Every Official after it gets a host of its own, which brings its own name, city, trophy and HUD. There are seven of them: <b>PEM</b>, <b>PGX</b>, <b>Premier</b>, <b>Elite</b>, <b>Stormdraft</b>, <b>Lotus</b> and <b>Faceoff</b>.
            The host and the city are in the name of every Official, everywhere: in the tournament itself, on the HUD, in the Hall of Fame, in the hints of the Leaderboard trophies, on the Season screen and in the Trophy room, for example <b>PEM Cologne Official #2</b> or <b>PGX Copenhagen Official #3</b>. Where there is enough room, like on the Season screen, it is written out as <b>Pro Extreme Masters Cologne Official</b>.
        </p>
        <p className={css.info_text}>
            The host of an Official is drawn from all the hosts, which aren&apos;t banned: a host, which has just hosted an Official, can&apos;t host one again for the next <b>4 Seasons</b>. Then the host picks one of its cities, but never the city of the Official before:
            <br />• <b>PEM</b>: any city of the PEM Small Tournament, the PEM Big Tournament or the Global Pro League (26 cities)
            <br />• <b>PGX</b>: Antwerp, Bucharest, Kraków, Copenhagen or Singapore
            <br />• <b>Premier</b>: Copenhagen, Paris, Lisbon, Austin or Abu Dhabi
            <br />• <b>Elite</b>: Budapest, Madrid, Kyiv, Warsaw or Prague
            <br />• <b>Stormdraft</b>: Malta, Athens, Istanbul, Dubai or Belgrade
            <br />• <b>Lotus</b>: Shanghai, Shenzhen, Hangzhou, Tokyo or Seoul
            <br />• <b>Faceoff</b>: London, Birmingham, Dublin, Amsterdam or Los Angeles
            <br />The Season screen already shows the host and the city of the upcoming Official, and once an Official has started, both stay with it forever. The Officials, which were already played (or started) before the hosts came, stay with Fivefold: they are <b>Fivefold Officials</b> in Budapest with The Original as their trophy and the HUD of Fivefold, just like Official #1, and the hosts take over from the next Official on. In the pictures of this guide, Official #2 was played with the hosts and went to PEM and Cologne.
            The Official Skylines doesn&apos;t get a host: Fivefold runs every one of them, but they are played in the host city of their Official.
        </p>
        <p className={css.info_text}>
            In the <b>Tournaments and Seasons</b> modal, right next to the Seasons card, all the hosts stand with their trophies: Fivefold with The Original of Official #1, and every other host with &quot;Available&quot; or &quot;Banned&quot; and the Seasons, which are left of its ban.
            Here, PEM has just hosted Official #2:
        </p>
        <HostShot n={1} alt="The Official hosts in the Tournaments and Seasons modal: Fivefold with Official #1, PEM banned for 4 more Seasons and the other six hosts available" />
        <p className={css.info_text}>
            Every host has its own trophy: <b>The Paragon</b> of PEM, <b>The Dominion</b> of PGX, <b>The Apex</b> of Premier, <b>The Bastion</b> of Elite, <b>The Tempest</b> of Stormdraft, <b>The Bloom</b> of Lotus and <b>The Sovereign</b> of Faceoff.
            The winner of an Official gets the trophy of its host, and that exact trophy shows up everywhere: on the Winners&apos; Screen, in the Leaderboard, in the Detailed Match Results, in the Hall of Fame, on the Season screen and in the Trophy room.
            The Original stays the most precious one: a team, which owns it, always has it on the pedestal of its Trophy room, above any other trophy (see{" "}
            <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("trophy-room")} href='#trophy-room'>The Trophy room</a>).
        </p>
        <HostShot n={7} alt="The Winners' Screen of PEM Cologne Official #2 with The Paragon held behind Team Blue" width="34vw" />
        <p className={css.info_text}>
            And every host brings its own HUD to its Official, a special version of the HUD of its own tournaments. The breakdowns and the Detailed Match Results of an Official use the same HUD, while the matches of Official #1 keep the HUD of Fivefold. The pictures here are only examples of what the Official #3 would look like with different hosts (even with PEM, which would still be banned after Official #2). In my story, PGX is the host of Official #3:
            <br />• <b>PEM</b> plays its Official in its blue HUD with a background of big blue crystal shards and a simplified Paragon:
        </p>
        <HostShot n={2} alt="The HUD of PEM Stockholm Official #3 with its crystal shard background" />
        <p className={css.info_text}>
            • <b>PGX</b> turns its HUD into a slab of black glass with a chrome frame and a red glow, and puts a red crest with The Dominion between the name and the stage on top:
        </p>
        <HostShot n={3} alt="The HUD of PGX Copenhagen Official #3 with the crest and the black glass scorebug" />
        <p className={css.info_text}>
            After every round, the whole bar flips over into cards, which tell who has won it, the number of the round and the new score, and then flips back. Two chess pieces pop up on them, and on the first card, the winner gets the king. Finished sets, Overtimes, the Tiebreaker and the end of the series have cards of their own. As soon as I gamble again, the bar flips back, and while I hold the gamble key or simulate, the cards after the rounds are skipped:
        </p>
        <HostShot n={11} alt="The card after Round 11 in the HUD of PGX Copenhagen Official #3: Wine wins, with a white king and a black queen" />
        <p className={css.info_text}>
            • <b>Premier</b> and <b>Elite</b> play their Officials in their usual HUDs, only with the name and the trophy of the Official. Everything around the series is made just for the Official here too: the Tournament Intro Screen, the background, the match cards and the match modal.
            <br />• <b>Stormdraft</b> keeps its layout, but the panels turn into a dark storm sky with golden edges, where the clouds move and lightning flashes now and then, the name plate turns golden and The Tempest gets a glow of its own:
        </p>
        <HostShot n={4} alt="The HUD of Stormdraft Malta Official #3 with the storm sky and the golden name plate" />
        <p className={css.info_text}>
            • <b>Lotus</b> brings a HUD of its own: a lake at night with a big lotus in the middle. Every won round opens one petal in the color of its winner, so the flower shows the whole set round by round, and the round number is in its center. The teams sit on two wings in the shape of a petal, where the little lotuses above the name are the sets and the seeds below it are the mini-rounds. The multipliers are two petals under the lake, and the higher one gets a golden edge:
        </p>
        <HostShot n={8} alt="The lotus HUD of Lotus Shanghai Official #3 in the first half, with ten open petals and both multipliers below" />
        <p className={css.info_text}>
            The first half fills the outer petals and the second half the inner ones. An Overtime, the Extended Rounds and the Penalties start with a new flower. When a team wins 5 rounds in a row, fireflies gather around its circle, one more with every further round, and a small tag counts the streak:
        </p>
        <HostShot n={10} alt="The lotus HUD in the second half, with the inner petals open and fireflies around Team Apricot after 5 rounds in a row" />
        <p className={css.info_text}>
            When a series ends there, the petals get a golden edge, the center takes on the color of the winner and shows the &quot;GG&quot; with the score, a crown drops onto the circle of the winner, the wing of the loser goes dark, and the tag at the bottom tells who has won the series:
        </p>
        <HostShot n={9} alt="The end of a series in the lotus HUD, Team Amber wins the series" />
        <p className={css.info_text}>
            • <b>Faceoff</b> has a HUD of its own, the <b>Sovereign</b>: slanted carbon wings with a blade in the team color, the scores at the end of each wing, a big hexagon in the middle with the round and its progress, and diamonds for the mini-rounds, the sets and the penalties:
        </p>
        <HostShot n={5} alt="The Sovereign HUD of Faceoff London Official #3 in the middle of a set" />
        <p className={css.info_text}>
            When a series ends there, the hexagon fills with the color of the winner, a light runs over its wing, a flash and two shockwaves burst out of the hexagon together with glowing shards, and the tag below turns into the colors of the winner:
        </p>
        <HostShot n={6} alt="The end of a series in the Sovereign HUD of Faceoff London Official #3, Team Wine wins the series" />
        <p className={css.info_text}>
            PEM, PGX, Stormdraft and Faceoff also have a special comparison screen for the Extended Rounds, which only their Officials use. In the Official of PEM, they fill the six panes of a golden cup:
        </p>
        <HostShot n={12} alt="The Extended Rounds comparison in PEM Stockholm Official #3" />
        <p className={css.info_text}>
            PGX compares them on a shield, where the bands of both teams flip over from the bottom to the top:
        </p>
        <HostShot n={13} alt="The Extended Rounds comparison in PGX Copenhagen Official #3" />
        <p className={css.info_text}>
            In the Official of Stormdraft, a lightning bolt grows down with every Extended Round and strikes the winner at the end:
        </p>
        <HostShot n={14} alt="The Extended Rounds comparison in Stormdraft Malta Official #3" />
        <p className={css.info_text}>
            And in the Official of Faceoff, every won Extended Round lights up one more feather on the wing of the team:
        </p>
        <HostShot n={15} alt="The Extended Rounds comparison in Faceoff London Official #3" />
    </>
);

const TrophyRoomExplained = ({ scrollToAnchor }) => (
    <>
        <p className={css.info_text}>
            Once a team has won at least <b>3 trophies or 5 medals</b>, its profile shows a "Trophy room" button in place of the list of its trophies and medals.
            A click on a trophy or a medal of that team right in the Leaderboard opens the Trophy room as well, without the profile, its cabinet opens by itself and the clicked one glows there (a team without a Trophy room opens its profile instead). Every trophy and medal in the Leaderboard has a hint with the tournament, where it was won:
        </p>
        <RoomShot n={1} alt="The profile of Team Blue with the Trophy room button" />
        <p className={css.info_text}>
            It is a real hall in the color of the team, and you walk through it with the mouse wheel, by dragging, with the arrow keys or with the buttons at the bottom. The most valuable trophy stands on a pedestal under a spotlight with its nameplate (The Original of Official #1 always takes it, if the team owns it), all the other trophies stand in glass cabinets from the oldest to the newest, and the medals hang on velvet boards and swing, when the cursor passes them. The cabinets are closed: a click on the glass doors opens them, and only then the trophies can be taken out or dusted (another click on an open door closes the cabinet):
        </p>
        <RoomShot n={2} alt="The Trophy room of Team Blue with the Esports World Cup trophy on the pedestal" />
        <p className={css.info_text}>
            The two banners next to the pedestal carry the logo of the team.
        </p>
        <p className={css.info_text}>
            The light switch at the top turns the lights off, and only the cabinets, the pedestal and the picture lamps keep glowing:
        </p>
        <RoomShot n={8} alt="The Trophy room of Team Blue at night with only the lamps glowing" />
        <p className={css.info_text}>
            Trophies and medals need some care. If nobody touches one for days, it gets covered in dust, later a cobweb grows over it, and in the end a spider may move in. A click takes it out of the open cabinet and tears the cobweb, and the dust has to be rubbed off by hand (or with "Polish it for me"), until it shines again. The feather duster at the top cleans everything it sweeps over, as long as the cabinet is open. The room tells how many of them need some dusting:
        </p>
        <RoomShot n={7} alt="The Trophy room with cobwebs and spiders on the forgotten trophies and the feather duster in the hand" />
        <p className={css.info_text}>
            A click on a trophy or a medal shows it big, and it turns after the cursor: it can be zoomed in and out with the mouse wheel or the buttons, dragged around and reset with a double click.
            The panel tells the place, the tournament with its host city, the day, when it was won, and the team, which it beat or lost to in the final. The trophy of the Esports World Cup also lists the three Keys sealed into its base, and choosing one of them lights up its shard (more on the Keys in the Esports World Cup tab):
        </p>
        <RoomShot n={3} alt="The Esports World Cup trophy up close with the Key of Team Blush lit up in its base" />
        <RoomShot n={4} alt="The base of the Esports World Cup trophy zoomed in, with the Key shards of the defeated teams and the info card next to it" />
        <p className={css.info_text}>
            "Go to the tournament" opens its summary in the Hall of Fame and scrolls right to the match, where the team won it (or, if the tournament has no saved matches, to the podium), which lights up with a golden ring. "Back to Hall of Fame" leads right back into the Trophy room:
        </p>
        <RoomShot n={5} alt="The Grand Final of Esports World Cup #1 lit up in its summary" />
        <RoomShot n={6} alt="The Trophy room opened from the Leaderboard with the Global Pro League trophy glowing" />
        <p className={css.info_text}>
            The trophies and medals themselves got a new look too: the trophy of Official #1, <b>The Original</b>, is a dark cup with golden handles, a golden star, five golden leaves and an "OFFICIAL" plate (every Official after it has the trophy of its host, see{" "}
            <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-hosts")} href='#official-hosts'>Official hosts</a>), and all the medals ({" "}
            <PlaceMedal place={1} size="1.2em" /> <PlaceMedal place={2} size="1.2em" /> <PlaceMedal place={3} size="1.2em" /> ) are drawn medals with a ribbon instead of the small pictures from before. See also{" "}
            <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("leaderboard-explained")} href='#leaderboard-explained'>Leaderboard format and points system</a>.
        </p>
        <p className={css.info_text}>
            Later, every tournament with a trophy of its own (every Official, every Tier 1 tournament and the Esports World Cup) got its own medals as well, just like the medals at real esports events: a cast metal emblem, which tells what the tournament is about, with real cut-outs, enamel and a ribbon in the colors of that tournament. Nightfall Masters has a crescent moon with a night star, Fortune Cup a horseshoe with a four-leaf clover, Clutch Island a big wave with a palm tree in front of the sun, Lotus Asia Championship two koi around a lotus, the Stormdraft World Championship a whirling storm, and every Official has the emblem of its host, like the storm cloud of Stormdraft or the two helmets of Faceoff, that face each other. The winner gets the gold one on the podium, 2nd and 3rd place get the silver and the bronze one. Here are some of them:
            <br />
            {["nightfall", "fortune", "island", "lotusac", "swc", "compass", "ewc", "official-stormdraft", "official-faceoff", "original"].map((variant) => (
                <span key={variant} style={{ display: "inline-block", margin: "6px 0.6em", whiteSpace: "nowrap" }}>
                    <PlaceMedal place={1} variant={variant} size="3.6em" /> <PlaceMedal place={2} variant={variant} size="3.6em" /> <PlaceMedal place={3} variant={variant} size="3.6em" />
                </span>
            ))}
            <br />
            The silver and bronze ones hang on the podium, in the cards and summaries of the Hall of Fame, in the match modal and on the velvet boards of the Trophy room. Tier 1.5 and Tier 2 tournaments have the round medals with the place on them (a crown on the gold one, a laurel wreath around the silver and the bronze one), the winner of a Tier 1.5 tournament gets a golden one with a red star, and the Leaderboard still counts all of them together under <PlaceMedal place={2} size="1.2em" /> and <PlaceMedal place={3} size="1.2em" />.
        </p>
    </>
);

const OfficialSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 id="starting-off" style={{ marginTop: '12px' }} className={css.title}>Starting off</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Special Mode is a tournament simulator, which includes multiple tournaments with different formats.
                Here, I will explain how the general mechanics of this simulator function and I will make it with examples from the very first tournament created in this simulator and the biggest one, which is the <b>Official</b> (all the other tournaments are in another tabs). <br />
                There are 64 teams in this simulator, each being a specific color, and the top 32 of them play in an Official, while the other 32 play the <b>Official Skylines</b> right next to it.
                Throughout the tournament, they will have opportunities to play against other teams and gain placement points to become higher in the <b>Leaderboard</b>.
            </p>
            <p className={css.info_text}>
                All the tournaments are played in <b>Seasons</b>: a Season is a row of events, where no tournament is played twice and the Official always comes last (more on it in the <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("seasons-overview", "seasons")} href='?page=seasons#seasons-overview'>Seasons</a> tab).
                My examples in this guide come from my very first tournaments, which I played before the Seasons came to the Special Mode. That&apos;s why my story starts right away with the Official #1, which now always closes a Season, and why it makes my whole Season 1 on its own.
            </p>
            <p className={css.info_text}>
                Special Mode is the main game of this site: answer "Yep!" on the Home Page and you land right on its Intro Page (depicted below this text). <br />
                Above, you see already a familiar <b>header</b> with two buttons: "Restart the game?" and "Terminate the game?".
                First restarts the tournament and redirects you to this page again & second redirects you to Home Page but doesn't restart the tournament.
                Near those two, you will see an orange button, named as "Leaderboard" and right next to it, the button, called as "Hall of Fame". We will come to those in a minute, ok? <br />
                And in the top-right corner of the header, there is a small round button with a person on it (or with the first letter of your name, once you are logged in), which opens a small menu with your profile, all players and the <b>Account & Settings</b>, and right before it, a round button with "LVL 1" in it, which is my <b>level</b>. Even further left, there is the <b>Season</b> pill with the number of the current Season and the event of it, which is next ("1/10" here, since Season 1 has 10 events). All three of them stay there on every screen of the Special Mode, but more on them a little bit later too (the level has its own section,{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("levels-explained")} href='#levels-explained'>Levels, XP, Tasks and Achievements</a>
                ). <br />
                Below the header, there is the title "Special Mode" with the question "Are you intuitive enough to guess which team could win?" right under it, and the button leading to this Info Page nearby. <br />
                In the center there is an endless loop of different team circles, which tries to show, what colors are featured in the tournament. <br />
                At the bottom, you see two buttons: "Start Game" and the golden "Gambling Page", which leads to the second game of this site, where you gamble your own points (as soon as you leave the Intro Page, the same golden button shows up in the header, too). Right above them, there is a small card with the tournament, which is <b>next up</b>: the Season, the number of the event in it, the tournament with its number and its host city. Clicking on it opens the whole Season.<br />
                But here, the "Start Game" button might catch your eye, as there is an addition to it with an arrow.
                This addition is clickable separately from the "Start Game" button itself, but what does it open? I will tell you this in a minute as well.
            </p>
            <div className={css.image_container}>
                <img src={introImg} alt="The start page of the Special Mode: the title with the question, all the team circles, the Start Game and Gambling Page buttons" className={css.image} style={{ width: '34vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                The whole site also works on <b>phones, tablets and laptops</b>, held upright or sideways: every page, bracket and HUD adapts to the screen. My pictures in this guide are from a big screen, so on a smaller one, some things look different or sit in another place. <br />
                When the buttons of the header don&apos;t fit next to each other anymore, the ones without space move into a <b>burger menu</b> on the left, while the level, the Season pill and the account button stay where they are. <br />
                And everything that shows a small hint on hover shows it on a touch screen as well: a tap is enough, and on buttons and other clickable things, it&apos;s a longer press, so nothing gets clicked by accident. <br />
                And if the website is open in a background tab, the name of the browser tab still tells you where you are: the page, the phase of the tournament or the score of the series, which is being played.
            </p>
            <p className={css.info_text}>
                Now, we open <b>the Leaderboard</b> by clicking on the "Leaderboard" button:
            </p>
            <div className={css.image_container}>
                <img src={scoreBoardImg} alt="The Leaderboard before the first tournament, Team Red, Team Lime and Team Yellow on the top with 1150 points each" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Higher points = higher placement)
                </span>
            </div>
            <p className={css.info_text}>
                You can scroll down and see other teams, with such kind of dividers, like here:
            </p>
            <div className={css.image_container}>
                <img src={dashedDividerImg} alt="Divider, which shows the edge between qualifiers for Stage III and Stage II" className={css.image} style={{ width: '40vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={dashedDividerTwoImg} alt="Divider, which shows the edge between qualifiers for Stage II and Stage I" className={css.image} style={{ width: '40vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                And even further below, after the 32nd place, there is one more divider, but this one is dark:
            </p>
            <div className={css.image_container}>
                <img src={dashedDividerThreeImg} alt="Divider, which shows the edge between qualifiers for Stage I and the teams, which don't play" className={css.image} style={{ width: '40vw', height: 'auto' }} />
            </div>
            <p style={{ marginBottom: '24px' }} className={css.info_text}>
                As you can read it, these should be dividers to show which Stages of Official, which teams autoqualify to, and the dark one shows the teams, which don&apos;t play in the Official itself, but in its side event, the Official Skylines.
                The upper pill (with ▲) is the group above the divider and the lower one (with ▼) is the group below it, and both of them show which places they cover. <br /> <i>— But wait, what are "Stages" meant here?</i> <br />
                There are three stages throughout the whole Official, which are being played in Swiss Format: <b>Stage I</b>, <b>Stage II</b> and <b>Stage III</b>. <br />
                After Stage III, there will stay only 8 teams remaining, which will play in Playoffs (or another name for it, Knockout Stage), starting from the Quarterfinals.
            </p>
            <p className={css.info_text}>
                Qualification rules:
                <br />• Top 8 → Autoqualify to <b>Stage III</b>
                <br />• Top 9–16 → Autoqualify to <b>Stage II</b>
                <br />• Top 17–32 → Start in <b>Stage I</b>
                <br />• Top 33–64 → Play in the <b>Official Skylines</b> (see{" "}
                <a
                    style={{ color: 'Highlight', fontStyle: 'italic' }}
                    onClick={scrollToAnchor("official-skylines")}
                    href='#official-skylines'
                >
                    Official Skylines
                </a>
                )
            </p>
            <p style={{ marginBottom: '12px' }} className={css.info_text}>
                Based on these rules, teams start the tournament depending on their placements before the tournament. How do these Stages look? <br />
                You will see it here later by yourself.
            </p>
            <p style={{ marginBottom: '12px' }} className={css.info_text}>
                If you want to know now, why these teams are in such order, go to{" "}
                <a
                    style={{ color: 'Highlight', fontStyle: 'italic' }}
                    onClick={scrollToAnchor("leaderboard-explained")}
                    href='#leaderboard-explained'
                >
                    Leaderboard format and points system
                </a>{" "}
                section.
            </p>
            <p className={css.info_text}>
                As you may have noticed already, the Leaderboard has a button, called as "Placement sorting".
                This is a "select" button, which can be opened and you'll see some options: "Points (default)", "Trophies and first places", "Second Places", "Third Places", "Stats" and "Regions" (more on the last one in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("world-map")} href='#world-map'>Team countries and the World Map</a>).
                These are the sorting options, which you can sort the teams by.
                Since we have gotten into this Tournament Simulator only recently, none of the teams have any trophies, stats and medals for high placements in the tournaments because no tournament have been played yet. <br />
                But, yet there is still one sorting option or rather two sorting options, which are available to be seen: Stats and Points.
                Points are seen inside of each team circle and stats are seen when hovering onto a team, but for now, every team has exact same default stats:
            </p>
            <div className={css.image_container}>
                <img src={hoveredTeamRedsStatsTabOne} alt="Team Red's Stats, which are now default as all the other teams, tab 1" className={css.image} style={{ width: '35vw', height: 'auto' }} />
                <img src={hoveredTeamRedsStatsTabTwo} alt="Team Red's Stats, which are now default as all the other teams, tab 2" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                There are in total 21 stats, 7 stats for each of the three tabs (the pictures show the first two of them).
                All 21 stats influence how a team performs in matches but they all do it differently.
                We will see these more often later throughout this tab but if you are curious, then{" "}
                <a
                    style={{ color: 'Highlight', fontStyle: 'italic' }}
                    onClick={scrollToAnchor("stats-explained")}
                    href='#stats-explained'
                >
                    Team stats and how do they work
                </a>{" "}
                section will explain it to you.
            </p>
            <p className={css.info_text}>
                Then, if we close the Leaderboard and go onto the "Hall of Fame", you'll see this:
            </p>
            <div className={css.image_container}>
                <img src={emptyHallOfFame} alt="The Hall of Fame before the first tournament: the Season 1 pillar and the cards of its upcoming events" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                Hall of Fame will store all the played tournaments and their results. Since we haven&apos;t played any tournament yet, there are no results in it, but it already shows the Season ahead: the dark pillar of Season 1 and, right after it, a card for every one of its events with the host city and the predicted top seeds (more on these cards in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("seasons-hall", "seasons")} href='?page=seasons#seasons-hall'>Seasons in the Hall of Fame</a>).
                All the numbers about these tournaments, like the "Pick'em score", the won and lost challenges or the win rate, are on my own page: the "Stats" tab next to my level (more on it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("levels-explained")} href='#levels-explained'>Levels, XP, Tasks and Achievements</a>).
                They are gathered from all of the registered and played tournaments. "Pick'em points" will meet us again soon...
            </p>
            <p className={css.info_text}>
                Before we start anything, let&apos;s also click on that round button with a person in the top-right corner and choose <b>Account & Settings</b>. They smoothly open on top of the screen you are on, so you can use them at any moment, even in the middle of a series. There are four tabs: <b>Account</b> (more on it below), <b>General</b> for the whole website, <b>Special Mode</b> and <b>Gambling</b> for each of the two games:
            </p>
            <div className={css.image_container}>
                <img src={settingsPanelImg} alt="The top of the Special Mode tab: the Gambling and Simulate sections" className={css.image} style={{ width: '24vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                These are the options, which make playing the Special Mode more comfortable: <br />
                <br /><b>General</b>:
                <br />• <b>Language</b>: the whole website in English, German, Spanish, French, Portuguese, Polish, Ukrainian or Russian. On your first visit, it starts in the language of your browser. A language marked as <b>Beta</b> has to be chosen here: it can have mistakes here and there, and this guide may still be in English. Tournaments and trophies keep their English names, and so do the pictures in this guide
                <br />• <b>Close windows with Esc</b>: Esc closes the match window, the Detailed Match Breakdown and the "Restart" / "Terminate" pop-ups
                <br />• <b>Smooth scrolling</b>: turn it off, if you prefer the instant, normal mouse wheel scrolling
                <br />• <b>All XP sources at once</b>: after a series, the XP sources on the XP card fly into the level bar together (up to six of them at once), instead of one after another (more on the XP card in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("levels-explained")} href='#levels-explained'>Levels, XP, Tasks and Achievements</a>)
                <br />• <b>Daily streak badge</b>: where the daily streak badge of the level button sits: on the level ring, hanging below the button on a little string (so the ring and its progress stay fully visible), or hidden
                <br />• <b>Level look</b>: light or dark colors for the level button, the big level emblem and the Level Up screen (light at the beginning; I changed mine to dark, so that&apos;s how my pictures show them)
                <br />• <b>Seasonal and holiday look</b> and <b>Holiday events</b>: the colors and decorations of the current season or holiday, and the twists and quests of the holiday events. <b>Keep the piles</b> decides whether the piles at the bottom of the screen and everyone built from them are still there after a reload (more on them in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("holidays-explained")} href='#holidays-explained'>Holidays and seasons</a>)
                <br /><br /><b>Special Mode</b>:
                <br />• <b>Gambling Key</b>: choose a key (Space, Enter, G, F, J, an arrow or any other key with "Custom key...") and pressing it will click the "Gamble" button during a series for you, with the same press effect as the mouse click
                <br />• <b>The key also presses Proceed and Continue</b>: the same key will also move you through the Tournament Intro Screens, the results and the Winners&apos; Screens
                <br />• <b>Hold to keep gambling</b>: while you hold the key, it keeps gambling every time the "Gamble" button is ready again
                <br />• <b>Show the key on the Gamble button</b>: puts a small badge with your key on the "Gamble" button, so you don&apos;t forget it
                <br />• <b>Show the Simulate button</b>: the "Simulate" tab below the match window and below the "Gamble" button, which can play a match by itself (more on it in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("during-match")} href='#during-match'>What do I do during the match?</a>)
                <br />• <b>Instant simulate</b>: "Don&apos;t allow" plays the simulated rounds one by one, "Per set" and "Whole series" skip the playback and decide the set or the whole series at once
                <br />• <b>Keep it open in the match window</b> and <b>Show it on the series screen</b>: whether the Simulate tab is already opened in every match window and whether it is there on the series screen at all
                <br />• <b>What it simulates</b> and <b>Speed</b>: one set at a time or the whole series, at 1x, 2x, 4x or 8x
                <br />• <b>Show the Quick simulate button</b>: the button in the bottom-left corner of every tournament, which plays the current stage, the current event or the whole tournament by itself (more on it in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("during-match")} href='#during-match'>What do I do during the match?</a>)
                <br />• <b>Simulate Key</b>: a key, which presses "Simulate" (or "Stop"), while the Simulate tab is shown and opened
                <br />• <b>Slow down on important moments</b>: plays the rounds slower, when a team is one round away from taking the set
                <br />• <b>Faster Extended Rounds</b>: halves the pauses between the comparisons in the Extended Rounds
                <br />• <b>Commentary notifications</b>: turn them off to hide the play-by-play notifications, like "Second Half begins" (the warnings will still be shown)
                <br />• <b>Series opening</b>: plays a short intro with both teams, every time a series starts. When it&apos;s off, the scoreboard just makes a quick entrance instead
                <br />• <b>Key press ceremony</b>: whether you crush the Key of a team knocked out of the Esports World Cup yourself in the hydraulic press (the Key is crushed either way)
                <br />• <b>Skip the series end</b>: once a series is over, you are back in the tournament view almost right away, instead of watching the end of the series for about 3.5 seconds
                <br />• <b>Classic Hall of Fame cards</b> and <b>Classic Hall of Fame summaries</b>: show the Hall of Fame with its old look (more on the new one in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("finale")} href='#finale'>Finale? Or not?</a>)
                <br />• <b>World Map</b>: the keys, which move and zoom the World Map (more on it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("world-map")} href='#world-map'>Team countries and the World Map</a>)
                <br />• <b>Skip the podium reveal</b>: the Winners&apos; Screen shows the whole Top 4 at once instead of revealing them one by one
                <br />• <b>Winners&apos; Screen effects</b>: the rays, sparkles and confetti around the podium
            </p>
            <SettingsShot n={2} alt="The Broadcast HUD part of the Special Mode tab" width="24vw" />
            <SettingsShot n={3} alt="The World Map and Winners' Screen parts of the Special Mode tab with the reset buttons at the bottom" width="24vw" />
            <SettingsShot n={4} alt="The General tab: the Language, Windows and Level & XP sections" width="24vw" />
            <p className={css.info_text}>
                The greyed out options only become available once you choose a Gambling Key (or turn off "Skip the podium reveal" for the effects, or allow the playback of the simulated rounds for "What it simulates", "Speed" and "Slow down on important moments"). All the settings are saved, so they stay the same after reloading the page, and the button at the bottom of each tab ("Reset the General settings", for example) brings only that tab back to its defaults (with a chance to undo it, of course).
                Gambling Key is "Off" by default, so nothing changes until you pick one. <br />
                Once you have played something (or changed anything), a black <b>"Reset everything!"</b> button shows up at the bottom of the Special Mode tab. It resets really everything: the settings, the Hall of Fame, the Leaderboard, your level, your achievements and every tournament, so the Special Mode is as new as on the very first visit.
                That&apos;s why it can&apos;t be clicked by accident: first you have to type a random password, then solve a small sum and at the end hold a button for 3 seconds. And it can&apos;t be undone!
            </p>
            <p className={css.info_text}>
                And the <b>Account</b> tab keeps your progress safe: <br />
                <br />• <b>Logging in</b>: with Google, with Discord, with a passkey (your fingerprint, your face or the PIN of your device) or with a username and a password, so your progress can be kept in the cloud. The website works without it too
                <br />• <b>Create account</b>: makes an account with just a username and a password, without any email. While you type the password, the bar below it shows how strong it is, how long it would take to crack it and what would make it better. Afterwards you get a <b>recovery code</b>, which is shown only once: if you forget your password, it opens a one-time link, where you choose a new one. If you like, add your email too, then you can get a code there instead
                <br />• <b>Save to cloud</b>: puts everything (both games, both Halls of Fame, your level and your settings) into the cloud. If the save in the cloud comes from another device or is further than this one, you see both next to each other first and decide, which one stays
                <br />• <b>Save automatically</b>: while you are logged in, your progress goes into the cloud by itself after every finished tournament and run, and every 5 minutes while you play. It never loads anything by itself, and you can turn it off
                <br />• <b>Load from cloud</b>: brings that save to the device you are on. The last three saves before it stay there too, as <b>Older saves in the cloud</b>
                <br />• <b>Download my save</b> and <b>Load a save file</b>: the same, but with a file on your device and without any account
                <br />• <b>Bring it back</b>: every time you load a save, the one you had before is kept as a backup, so you can always change your mind
                <br />• <b>Ways to log in</b>: connect more of them to the same account, change your password, add an email for a forgotten password, get a new recovery code or remove a way you don't need anymore. The last one always stays. You can also log out all your other devices there, for example if you lost your phone
                <br />• <b>Delete my account</b>: deletes your account, your profile with its picture and all your saves in the cloud for good, while the progress in your browser stays. If your last login is a while ago, you log in again first
            </p>
            <SettingsShot n={6} alt="Creating an account with a username and a password: the bar below the password shows how strong it is" width="20vw" />
            <SettingsShot n={5} alt="The Account tab after logging in: the save in the cloud, the Save and Load buttons and Save automatically" width="30vw" />
            <p className={css.info_text}>
                An account also comes with a profile of your own, which other players can see if you want them to (more on it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("player-profiles")} href='#player-profiles'>Profiles and other players</a>).
            </p>
            <p className={css.info_text}>
                Have you found a bug? The same round button also has <b>Report a bug</b>: choose what's wrong, describe it in a few words, add a screenshot if you like and send it. It works without an account too. The page you are on, your browser and the last error messages of the website are sent with it, so the bug is easier to find.
            </p>
            <p className={css.info_text}>
                If you are logged in when you send it, you can also get an answer. A red number on the round button tells you that there is news, and <b>My bug reports</b> in its menu shows whether your report was reviewed, fixed or closed. Every report has its own chat there, so you can read the answers and write back as long as it is open.
            </p>
            <p className={css.info_text}>
                Now, let's go back to the Intro Page and click on that addition on the "Start Game" button with an arrow. It opens the <b>Tournaments and Seasons</b> modal:
            </p>
            <div className={css.image_container}>
                <img src={openedTournamentSelectionModal} alt="The Tournaments and Seasons modal with the Seasons card and the Official hosts on top and the tournament chains below" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                On top, there is a row of chips, which jump right to each part of the modal. The Seasons card tells in short, how the Seasons work and in which order the events of a Season come, and its "Open the Season" button opens the Season screen. Right next to it, the <b>Official hosts</b> show who hosted Official #1 and which hosts can host the next Official (more on them in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-hosts")} href='#official-hosts'>Official hosts</a>). Below them, every tournament of the Special Mode is listed in its <b>chain</b>, sorted by the slot of the Season it is played in: the finale, the events of every Season, the big and the small PEM slot, the open Tier 1 slot, the smaller Tier 1 slots and the events of every even and every odd Season. A chain is a tournament with everything that belongs to it, like the PGX Candidate Masters, the PGX International Masters and the PGX Grandmasters, or the Lotus Challenger and the Lotus Asia Championship. Every chain shows its trophy, its host cities and all of its tournaments in the order they are played: which places of the Leaderboard play there, how it is built, between which numbers its needed Pick&apos;em points will be and where its best teams go next. The Official and the Official Skylines are played at the same time, so they stand side by side. The <b>Premier Circuit</b> is marked with a dashed frame, because it isn&apos;t a tournament of its own, just the name for the Premier stops of the odd Seasons. <br />
                You can also see this icon in top-right corner, which can be hovered onto and it will show you the explanations for all the icons, which stand near the names of the tournaments in the modal:
            </p>
            <div className={css.image_container}>
                <img src={openedTournamentSelectionModalHoveredOn} alt="The Tournaments and Seasons modal, hovered on the info icon with the explanation of every tournament icon" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                "Start Game" itself always starts the event, which is next up in the Season. But as I said, my first tournaments were played before the Seasons existed, and the very first one of them was the <b>Official</b>, so this tab explains the Official with it.
            </p>
            <p className={css.info_text}>
                But first, the screen flies over the world map to Budapest, the host city of Official #1 (every Official after it has a host and a city of its own, see{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-hosts")} href='#official-hosts'>Official hosts</a>; more on the map in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("host-cities")} href='#host-cities'>Host cities</a>), and then I will be redirected to the "Tournament Intro Screen", where we can see the overview of the qualifiers with their points for each stage one more time, in case you haven't seen the Leaderboard:
            </p>
            <div className={css.image_container}>
                <img src={tournamentIntroScreenImg} alt="Tournament Intro Screen of Official #1 with the teams of every Stage" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                By hovering onto a team circle, you will be able to see that team's name, in case you cannot decipher the team's color with your eyes.
            </p>
            <div className={css.image_container}>
                <img src={tournamentIntroScreenHoverImg} alt="Hovering onto a team circle to see the team's name in Tournament Intro Screen" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text} style={{ marginBottom: '12px' }}>
                Each new tournament has its order number and since I start the very first Official, I have "Official #1". Its full name is <b>Fivefold Budapest Official #1</b> after its host and its city, but in this guide, I mostly just call it "Official #1". And every tournament has its own scene behind its Tournament Intro Screen: here, it&apos;s Fivefold&apos;s folded paper star with paper cranes, somewhere else, it&apos;s a coral reef, an ice cave or a night in the desert.
            </p>
            <p className={css.info_text}>
                When you click "Continue", the <b>Official #1</b> starts. You'll start from this: <br />
            </p>
            <div className={css.image_container}>
                <img src={swissStageImg} alt="First look of Stage I of Official #1, the first match glowing yellow" className={css.image} style={{ width: '37vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Teams' distribution in Officials depends on their placement in the top, but very first tournament has always the same qualifiers for every Stage, as well as Stage I. Exactly how the distribution system works, it all will be explained in the <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("distribution-explained")} href='#distribution-explained'>Distribution system in Swiss Stages</a> section)
                </span>
            </div>
            <p className={css.info_text}>
                This is the Swiss Stage, I have told you about. This here is <br /> Stage I (Stage 1) with the lowest ranked teams, which play (top 17–32).
            </p>
        </section>
        <section>
            <div id="swiss-stage" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>What is this Swiss Stage even about!?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Each team has their own <b>"win:loss" record</b>, which they are being sorted into corresponding nets by. <br />
                At the start of every Stage, all teams start with <b>"0:0" record</b>, that's why they are all in <b>one "0:0" net</b>. <br />
                For the team to progress to the next stage, it needs to <b>win 3 matches</b> in the current stage.
                But if the team <b>loses 3 matches</b>, it flies out of the tournament. You can see the boxes in top left and bottom left corners, where teams go when they reach 3 on the left or 3 on the right (3:n or n:3)<br />
            </p>
            <p style={{ marginTop: '24px' }} className={css.info_text}>
                0:0, 1:0, 0:1 and 1:1 matches are being played in <b>Best of 1 format</b>, 2:0, 2:1, 1:2 and 2:2 matches are either Progression or Elimination matches that's why they are being played in <b>Best of 3 format</b>. <br />
            </p>
            <p style={{ marginTop: '24px', marginBottom: "12px" }} className={css.info_text}>
                - <b>BUT</b>, Stage III is a different from Stage II and Stage I. 0:0, 1:0, 0:1 and 1:1 matches are being played in <b>Best of 3 format</b>, 2:0, 2:1, 1:2 and 2:2 matches are either Progression or Elimination matches that's why they are being played in <b>Best of 5 format</b>. <br />
            </p>
            <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                ("Best of n" formats are explained in <a style={{ color: 'Highlight' }} onClick={scrollToAnchor("during-match")} href='#during-match'>What do I do during the match?</a> section)
            </span>
        </section>
        <section>
            <div id="distribution-explained" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Distribution system in Swiss Stages</h3>
                <div className={css.divider} />
            </div>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                We have 16 teams in one "pool". We have to put them all into 1v1 match-ups but in what order? Previously, it was pure shuffling and the match-ups were always randomly generated. <br />
                But now, it depends on the placements. All the 16 teams in the pool are being sorted by their placements in descending order. Then, highest ranked team in the pool is being put with the lowest ranked team in the pool. Second match-up is then second highest ranked team vs second lowest ranked team and so on... The match-ups are being shuffled then, so their order is random.
                This works in 0:0 net, 1:0 net and in 0:1 net.
                But then in Round 3 (in 2:0, 1:1, 0:2) and afterwards in Round 4 (2:1 and 1:2) and Round 5 (2:2), there are possible rematches between some teams. To avoid these, there is a so called Buchholz method. <br />
                In Buchholz method, each team has its Buchholz score, which is that or that big, based on all the team's opponents' total wins (by the time their Buchholz score is needed).
                So for example, a team had an opponent, which finished 3:0 and then an opponent, which is in Round 4 with the record 2:1, then the Buchholz score is 3 + 2 = 5.
                In the nets, the teams are sorted by two factors in two lists: by the placements and Buchholz scores.
                Then, in later rounds (3,4,5), the teams are distributed into match-ups even more complicatedly. The teams are getting distributed by two factors, which means that both of the factors influence, which team will play against which team.
                This is also a system to avoid possible rematches during the same Stage, <strong>BUT</strong>: <br />
                <i>Still, there is no guaranteeing that a rematch between two teams can't happen in different Stages or Playoffs!!!</i>
            </p>
            <p style={{ marginTop: '8px', fontStyle: "italic", fontWeight: 800 }} className={css.info_text}>
                This is a bit complicated, so you don't have to understand it in order to play freely. I just had to explain it for those who need this.
            </p>
        </section>
        <section>
            <div id="start-match" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px' }} className={css.title}>How to start a match?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>To start a match, you need to find a rectangle with yellow glow:</p>
            <div
                className={`${css.ro32_rect} ${css.swiss_rect} ${css.match_current}`}
                style={{
                    pointerEvents: "none",
                    margin: "24px 0"
                }}
            >
                <div className={`${css.bo_label} ${css.match_current}`}>
                    BO1
                </div>
                <div className={`${css.no_label} ${css.match_current}`}>
                    #1
                </div>
                <div className={css.team_cell_ro32}>
                    <TeamCircle team={COLORS.lavender} shouldPlaceholderCirclesBeRendered={false} />
                </div>

                <div className={css.vs_cell_ro32} style={{ textAlign: "center" }}>
                    <span className={css.vs_text}>
                        VS
                    </span>
                </div>

                <div className={css.team_cell_ro32}>
                    <TeamCircle team={COLORS.salmon} shouldPlaceholderCirclesBeRendered={false} />
                </div>
            </div>
            <span style={{ fontStyle: 'italic', color: 'black' }} className={css.info_text}>(This yellow glow shows that this match is current)</span>
            <p className={css.info_text}>
                Only the matches with this glow can be played.
                Once such a match is finished, the next dashed match gets the yellow glow, which means, it becomes playable.
                All the other matches can be opened as well, as soon as both of their teams are known, but only to take a look at them. <br />
                To know the order of the matches, look at the right darker part of a match rectangle, where each of the rectangles has its own order number.
            </p>
            <div
                className={`${css.ro32_rect} ${css.swiss_rect} ${css.match_next}`}
                style={{
                    pointerEvents: "none",
                    margin: "24px 0"
                }}
            >
                <div className={`${css.bo_label} ${css.match_next}`}>
                    BO1
                </div>
                <div className={`${css.no_label} ${css.match_next}`}>
                    #1
                </div>
                <div className={css.team_cell_ro32}>
                    <TeamCircle team={COLORS.coral} shouldPlaceholderCirclesBeRendered={false} />
                </div>

                <div className={css.vs_cell_ro32} style={{ textAlign: "center" }}>
                    <span className={css.vs_text}>
                        VS
                    </span>
                </div>

                <div className={css.team_cell_ro32}>
                    <TeamCircle team={COLORS.khaki} shouldPlaceholderCirclesBeRendered={false} />
                </div>
            </div>
            <span style={{ fontStyle: 'italic', color: 'black', marginBottom: '24px' }} className={css.info_text}>(Dashed border shows that it is the next match)</span>
            <p className={css.info_text}>In our case, we look at the 0:0 net and at the very first match in this net, where we also can see "#1" from the side of our needed match:</p>
            <div className={css.image_container}>
                <img src={locatedMatchRect} alt="The current match #1, Team Lavender against Team Salmon, zoomed in with its yellow glow" className={css.image} style={{ width: '25vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>We have to start it somehow and in order to do that, we should click on it first and it will open a match modal:</p>
            <div className={css.image_container}>
                <img src={matchModal} alt="Match modal of Match of 0:0 net #1: Team Lavender against Team Salmon, a pure toss-up" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                There is a lot of information on this modal, so let me explain it to you: <br />
                At the top, there is a small stage name, name of the match with its order number and the "BEST OF" badge of this match, in this case it's a BO1. Every "Best of" has its own color: grey for a Bo1, indigo for a Bo3, blue for a Bo5, purple for a Bo7 and gold for a Bo9. <br />
                In the center, there are two teams, that will be playing in this match. Inside of their circles there are shown their current points. On top of the circle, there is the team's placement and on the bottom, there is the team's name. Then, above and below of these circles, we see an approximate prediction on points change of both teams (W means Win; L means Loss). This is approximate because some factors of points change are developed throughout the match itself that's why, they are only approximate. <br /> You have to choose one of these teams by clicking on your chosen team's circle. <br />
                Below those, there is a percentage bar, which shows the estimated winning chances of each team and the text stating, which team has an advantage (or none of the teams).
                The percentages are being calculated based on teams'{' '}
                <a
                    style={{ color: 'Highlight', fontStyle: 'italic' }}
                    onClick={scrollToAnchor("stats-explained")}
                    href='#stats-explained'
                >
                    stats
                </a> and already one little stat difference may put one team into total outsiders (in most cases, this may indeed be true). But still, huge upsets can happen, even if the prediction may say that upset is purely impossible. <br />
                On top of that comes everything the teams bring into the match: their rhythm in this tournament, their form, tired legs, the home crowd, an old score to settle or a new roster (see &quot;Before a match&quot; at the end of the stats). The little icons below the percentages show it. It can tip a close match, but it never turns a big favourite into an outsider. <br />
                And of course, on both sides of the modal, there are three full tabs with all the stats of each team and their average value.
                You can close them, open them and their closed/opened state will be persisted for each modal, so e.g. one modal has both opened and another modal could have only one opened: you can do with that information, whatever you want. <br />
                <i>P.s.: Some stats have the <span style={{ color: "#8a8d99", fontStyle: "italic", fontWeight: 600, lineHeight: "9px", whiteSpace: "nowrap" }}>Not activated</span> badge near them: this means, they don't influence the performance of a team in this match and they will not increment or decrement after this match, no matter the performance of the team. </i> <br />
                At the bottom, there is a blue button with "Start this 0:0 Match" text on it. <br />
                <b style={{ display: "block", marginTop: '8px', marginBottom: '-16px' }}>(In this case, it's 0:0 Match. Different matches will have another text depicted on this button)</b> <br />
                You will be able to click it, once you choose one of the teams. And right below the modal, there is a small "SIMULATE" tab, which I will explain in the next section: <br />
            </p>
            <div className={css.image_container}>
                <img src={chosenLeftTeamModal} alt="Team Lavender chosen in the match modal: its circle gets the blue ring and stays on the left" className={css.image} style={{ width: '35vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Your chosen team is being highlighted with blue glow. Both teams keep their sides: in this modal, during the series and in the bracket. A small badge with a hand marks your pick in the bracket until the match is over, and during the series every HUD has its own version of it)
                </span>
            </div>
            <p className={css.info_text}>
                You can also open every other match, as soon as both of its teams are known, to look at the prediction, the points and the stats of both teams in advance. You can only choose a team and start the series in the current match, though: in all the others, the button says "Play the current match first". <br />
                The match modal always looks like its match in the bracket: the modal of the current match glows (in yellow, or in the colors of the tournament) and the modal of the next match has its dashed or colored border.
            </p>
            <div className={css.image_container}>
                <img src={chosenRightTeamModal} alt="Team Salmon chosen in the match modal: its circle gets the blue ring" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
        </section>
        <section>
            <div id="during-match" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px' }} className={css.title}>What do I do during the match?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>After starting the match, you're being redirected to the "series screen":</p>
            <div className={css.image_container}>
                <img src={seriesScreen} alt="Series screen of Match of 0:0 net #1 at 0:0: Team Lavender against Team Salmon with the Gamble button" className={css.image} style={{ width: '32vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Matches in Playoffs have a bit different scoreboard)
                </span>
            </div>
            <p className={css.info_text}>
                At the very top, there is the upper label: on the left, the name of the tournament with its number and, below it in small grey letters, the stage (here it&apos;s "STAGE I"); in the middle, the trophy, which all teams are fighting for, in a round medallion (tournaments without a trophy of their own show "<PlaceMedal place={1} size="1.15em" />" there instead); and on the right, the match name with its order number. <br />
                Lower from it, there is the same "BEST OF" badge of the match as in the match modal. In non-Bo1 matches, there is also a "SET" badge below it, which shows the set that is being played right now (the last possible set of a series is the "DECIDER" and it gets its own red badge), and below them, there is the set history. It shows every possible set of the series right from the start (S1, S2, ... and the orange "DEC" for the Decider). The set, which is being played right now, is dark with a pulsing red dot and a glowing ring. Once a set ends, its chip smoothly extends with the color of the set winner on its left edge and the set score, where the winner&apos;s rounds are green and the loser&apos;s are red ("ER" or "P" next to it show the result of Extended Rounds or Penalties). Sets, which are not 100% to happen yet, are faded. <br />
                In the center, there is the scoreboard. In the middle, there is a leading indicator, which is a grey diamond while the score is tied. As soon as a team leads, it turns into chevrons in the color of that team, pointing at it: one chevron for a lead of 1-2 rounds, two for 3-5 and three pulsing ones for 6 rounds or more. Right under it, the "ROUND" badge counts the rounds of the set (it doesn&apos;t move on when a set has just ended or before the next Overtime has really started). On the left and on the right, there are these big numbers, which tell who how much rounds has a team already taken (every new round slides in from below), and below them, there are set lines, which stand for sets and they light themselves, when a set is taken. Near those big round counts, there are team names and squares standing for won and yet not won mini-rounds. Both teams stay on the sides, which they have in the bracket or in the Swiss Stage, and a small badge next to the circle marks the team you have picked. <br />
                Below the scoreboard, there is the Overtime badge, like "OVERTIME | First to 16". It smoothly shows up, once it's Overtime: the left part tells which Overtime it is and the "Double" or "Triple" in it mean that Overtime was pushed to multiple ones, like "Triple Overtime" means word-to-word: "Third Overtime" (every Overtime has its own color: orange for the first one, then a darker orange, red and pink for the Quadruple Overtime), and the right part tells how many rounds a team needs to win the set. <br />
                Below it, after every roll, both multipliers show up: the higher one is green, the lower one is red, and under each of them it says whether that team gets the mini-round or not (if both teams rolled the same, both are grey and no one gets it). The Official and the Official Skylines look like that, while every other tournament with a HUD of its own shows both multipliers and their message in the style of that HUD. <br />
                At the bottom, there&apos;s gamble button and the "SIMULATE" tab below it (in the other tournaments, both of them are in the style of the HUD). Until the very first mini-round is gambled, there is also a <b>Recall</b> button next to the gamble button: it takes the series back and opens the match modal again, so you can choose the other team or another match, and the insurance and the bonuses you have used on it come back too. <br />
                In general, the rules are the same as in the series of the Extended mode on the Gambling Page. In order to win a set here, 13 rounds are required to be won. Maximum of a normal regulation is 24 rounds, so if it is a tie 12-12 after 24 rounds, it's Overtime, where 6 rounds are played and the one who takes 4 first, wins. Once again, if in Overtime, it's 15-15, so each team won 3 OT rounds, we go onto Double Overtime and it can go up to 4 Overtimes. If after 4 Overtimes, there's still a tie, then there will be taken another tiebreaker system. This "another" tiebreaker system is explained <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("tiebreaker-system")} href='#tiebreaker-system'>here</a>. 1 round is won when 5 mini-rounds are won. <i>But there are <b>exceptions</b>: 1st Round, 13th Round and each first round of every Overtime require 10 mini-wins to win a round, that's why, they are called <strong>Extended Rounds</strong> or <strong>Extended OT rounds</strong>.</i> <br /> In order for a team to win a mini-round, they need a specific number. Why do they specifically need this number, it is because: <br />
            </p>
            <p className={css.info_text}>
                <b>
                    The range for the rolled number is between <b style={{ color: 'red' }}>0.0x</b> and <b style={{ color: 'green' }}>5.0x</b>.
                    Both teams make separate rolls and whoever has more, that one gets a mini-round (except if both teams roll the same multiplier: in that case, nobody gets a mini-round and we just proceed).
                    These rolls are initially random for each team but{" "}
                    <a
                        style={{ color: 'Highlight', fontStyle: 'italic' }}
                        onClick={scrollToAnchor("stats-explained")}
                        href='#stats-explained'
                    >
                        the stats
                    </a>, which the teams increment/decrement throughout different matches, influence the teams' rolls. The higher the stats a team has, the higher multiplier they will get on average. But in our case, all teams have the same stats on their very first matches, that's why here, it's pure RNG:
                </b>
            </p>
            <div className={css.image_container}>
                <img src={miniRoundWonChocolate} alt="Won mini-round for Team Salmon" className={css.image} style={{ width: '32vw', height: 'auto' }} />
                <img src={miniRoundWonIvory} alt="Won mini-round for Team Lavender" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>And by taking a round, a team gets a lead and leading indicator will show to the team, which has a lead:</p>
            <div className={css.image_container}>
                <img src={wholeRoundWonChocolate} alt="Won round for Team Salmon" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>And as it is a Best of 1 in 0:0 net of Stage I, a team needs one set to win:</p>
            <div className={css.image_container}>
                <img src={matchPointImg} alt="MATCH POINT!!! for Team Salmon at 15-14 in the Overtime (first to 16)" className={css.image} style={{ width: '32vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Once a team is one round away from taking a set, they have a "SET POINT!" pill in their color above their names. But if a team is one set away from winning and one round away from winning, then it says "MATCH POINT!!!". This label differs itself in some specific matches, but I'll leave it already to you to find "some other specific cases" out)
                </span>
            </div>
            <p className={css.info_text}>
                In the big matches (Semifinals, Third Place Deciders, Upper and Lower Finals and above all the Grand Finals), a very close set brings the <b>tension</b>: the screen narrows between two dark bands, and the colors of both teams push in from the sides and meet in the middle, pressing against each other. The team ahead in the set pushes the line toward the other one, so I can see who is closer to winning it, and the closer the set gets, the harder both sides push. A late 11-11 or 12-12 is only a light push, an Overtime makes it stronger, deeper Overtimes and the Extended Rounds push it further, and the Penalties bring the most, with every shot moving the line. The Decider of a series and a Grand Final make it even stronger, and so does a bigger tournament: it is the strongest in the Official and only light in a Qualifier.
                Once such a set is decided, the tension breaks in a <b>relief</b>: the side of the loser fades away, and the color of the winner sweeps across the screen. The closer the set was and the bigger the match, the stronger the relief, and the one after the last set of a series is the biggest of all.
            </p>
            <p className={css.info_text}>
                After one of the both teams wins, this team goes then into 1:0 net as explained above and the loser team goes to 0:1 net.
                They go into such placeholder rectangles, which show who has already won 0:0 match or lost it.
                Once all matches of 0:0 finish, only then rectangles go and matches in two next nets are built by the distribution system as explained <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("distribution-explained")} href='#distribution-explained'>here</a>.
                The winner side is light-green and the loser side is light-red on the rectangle. On the circle of the team you picked, a check shows up if it won, or a cross if it lost (every tournament gives these two its own look). The "VS" is replaced by the final score of the match: <br />
            </p>
            <div className={css.image_container}>
                <img src={teamChocolateGoesTo10Net} alt="Team Salmon goes to 1:0 net and Team Lavender goes to 0:1 net" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                And what if you don&apos;t feel like pressing "Gamble" for every single mini-round of a long series? That&apos;s what the <b>Simulate</b> tab is for.
                It sits below the match modal and below the "Gamble" button and by clicking on "SIMULATE", it opens itself and tells you what it&apos;s going to do.
                In the match modal, the "Simulate" button only becomes clickable, once you have chosen your team, and then it starts the match and plays it by itself right away:
            </p>
            <div className={css.image_container}>
                <img src={simulateModalImg} alt="Opened Simulate tab below the match modal of the second match of the 0:0 net" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                On the series screen, it&apos;s the same tab below the "Gamble" button. While the simulation is running, the rolls are made by themselves at the chosen speed, a red dot tells that it&apos;s simulating, and the "Stop" button gives you the control back at any moment:
            </p>
            <div className={css.image_container}>
                <img src={simulateRunningImg} alt="Running simulation of a set on the series screen with the Stop button" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                By default, it plays one set at a time at 1x and plays slower when a team is one round away from taking the set, but all of that (and whether it should play the whole series or even decide it <b>instantly</b>, without any playback) can be changed in the{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("starting-off")} href='#starting-off'>Settings</a>.
                The simulation always stops by itself before Extended Rounds and Penalties, so the most dramatic moments are still yours to gamble. The results, the Leaderboard points, the stats and the Pick&apos;em points of a simulated match are counted exactly the same way as the ones of a gambled match.
            </p>
            <p className={css.info_text}>
                And if you want to get through a lot of matches at once, there is the <b>Quick simulate</b> button in the bottom-left corner of every tournament. It asks, how much it should play:
                <br />• <b>Current stage</b>: every match until the stage on the screen is over (like Stage I or a Group Stage)
                <br />• <b>Current event</b>: the rest of the event, up to its Winners&apos; Screen
                <br />• <b>Whole tournament</b>: this event and every event after it (for example the Qualifier, the Champions Series Tour and the PEM Small Tournament), up to the Winners&apos; Screen of the main event
                <br />Every match gets a <b>random pick</b> and is played instantly, Extended Rounds and Penalties included, so the Pick&apos;em challenge is up to luck. The results, the Leaderboard points and the stats count the same way as in a played match, and the button turns into "Simulating", which stops it at any moment.
            </p>
            <p className={css.info_text}>
                One more thing about the series screen: everything above is the HUD of Fivefold, the host of Official #1, and it stays the same in all of its Stages and in its Playoffs. Every Official after it uses the HUD of its own host (see{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-hosts")} href='#official-hosts'>Official hosts</a>), and the other tournaments don&apos;t use it either: every one of them has its own <b>broadcast HUD</b>, made after the scoreboard of a real tournament broadcast,
                with its own colors and its own animations for the round ends, Overtimes, set ends and the match end. You&apos;ll find each of them explained in the tab of its tournament.
                And if the "Series opening" setting is on (see{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("starting-off")} href='#starting-off'>Settings</a>
                ), every series starts with a short intro, which shows the tournament, the match and both teams, before the series screen shows up.
        </p>
        <p className={css.info_text}>
          And the look of a tournament doesn&apos;t end with its HUD. The background of the page, the match cards of its brackets and Swiss Stages, the Tournament Intro Screen, the match modal and the Detailed Match Results all follow the style of the same tournament: torn paper in the Global Pro League,
          blocks of ice in the Northlight Masters, raffle tickets in the Fortune Cup or a koi pond in the Lotus Asia Championship. Every Official has the look of its host as well. The layout is always the same, so you&apos;ll find everything at the same place, no matter which tournament you play. The Officials of Fivefold and the Fivefold Masters keep the original look, which you see in this tab.
          In the Hall of Fame, the brackets and the match modals of a finished tournament keep its look too.
            </p>
        </section>
        <section>
            <div id="results-match" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content", textAlign: "start" }} className={css.title}>
                    — Can I watch the results of this first match? <br />
                    — Of course!
                </h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>Already finished match is finished, but you can click on it and see results of the match in that same modal:</p>
            <div className={css.image_container}>
                <img src={finishedMatchModalImg} alt="Finished match modal of Match of 0:0 net #1: Team Salmon won 16:14 against Team Lavender after the Overtime, +1 Pick'em point" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                On the header of the modal, we can see it in light-green or light-red dependent on whether your chosen team won. The circle of my picked team wears the same check or cross as in the bracket. <br />
                And there is also a pill on the right of the "BEST OF" badge, which tells how many <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("pickem-system")} href='#pickem-system'>Pick&apos;em points</a> you got: it&apos;s green with a ✓, if your team won the match, red with a ✗, if it got nothing, and orange with a half-filled circle, if your team lost the match, but still took some sets (and therefore some Pick&apos;em points). <br />
                In the middle, there is final score of the match, where there are some changes from pre-match modal. The winner team gets 15 points from this win here and changes its placement from 26th place to 17th place. Loser team loses 15 points and moves from 23rd place to 32nd place.<br />
                Also, the winner team got an <strong>Unbeaten Streak</strong>: consecutive wins without a loss in between will increment it. <br />
                Right below the score, there is the <b>average multiplier</b> of both teams in this match (more about it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("match-history")} href='#match-history'>Match history and team form</a>). <br />
                In the footer, there is a precise series summary. Here, you can see total played rounds, which is also a clickable button (we will come back to it soon in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("breakdown-explained")} href='#breakdown-explained'>Detailed Match Results</a> section), the score after 1st Half, the score after 2nd Half and in some cases, like here as well, the score after all OTs (here, it was only 1x OT).
            </p>
            <p className={css.info_text}>
                These check marks near the names of Halfs and OT show which team won the Extended Round (10 mini-wins round) in that half. <br />
                If OT goes onto multiple OTs and a team won in those multiple OTs at least 2 Extended Rounds, the check mark is being replaced by a "i" mark like here:
            </p>
            <div className={css.image_container}>
                <img src={finishedMatchModalTwoImg} alt="Finished match modal of Match of 0:0 net #2: Team Coral lost 23:25 to Team Khaki after four Overtimes, +0 Pick'em points" className={css.image} style={{ width: '35vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (This 4x OT was like the full match regulation, LOL)
                </span>
            </div>
            <p className={css.info_text}>
                By hovering onto this "i" mark, you can see in which Overtimes a team won the Extended Rounds:
            </p>
            <div className={css.image_container}>
                <img src={finishedMatchModalThreeImg} alt="The same match modal of Team Coral against Team Khaki with the tooltip on the Overtime info" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
        </section>
        <section>
            <div id="stats-explained" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content", textAlign: "start" }} className={css.title}>
                    Team stats and how do they work
                </h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Throughout this whole tab, you've been noticing team stats in match modals and Leaderboard. I have already explained as well beforehand that these stats influence the number generation based on how they are. But all these stats have different names, different premises, different effects and different values. That's why, I will explain each here:
            </p>
            <StatExplanations />
        </section>
        <section>
            <div id="match-history" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content", textAlign: "start" }} className={css.title}>
                    Match history and team form
                </h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The panels with the team stats on both sides of the match modal have a fourth page as well: <b>Recent form</b> (and a fifth one, <b>Head-to-head</b>, if both teams have already met before). The arrow in the top corner of a panel switches between its pages, and the panel stays on the page, which I chose last, in the next match modals as well.
                Here, in the Grand Final of Official #1 (a lot later than the first match above), Team Indigo and Team Blue already have many matches behind them (but never against each other, so there is no Head-to-head page here):
            </p>
            <HistoryShot n={1} alt="Recent form of Team Indigo and Team Blue next to the match modal of the Grand Final" />
            <p className={css.info_text}>
                The six tiles on the top are about all the matches of the team so far: the win rate with the wins and losses, the average multiplier of every mini-round, which the team has played (and its best one), the current streak of wins or losses (and its best winning run), the share of the won sets, the round difference, and the Overtime sets and the deciders, which it has won.
                They are colored as well: green is good, red is bad and gray is somewhere in between. Below them, there are the last 5 matches of the team: the result, the opponent with its place in the Leaderboard before the match, the score, the stage and the tournament ("LIVE" for a match of the current tournament), the average multiplier of the team in that match, the Leaderboard points with the places, which it has won or lost, and the score of every set.
            </p>
            <p className={css.info_text}>
                A click on such a card opens that match right in the match modal, no matter whether it belongs to the current tournament or to an older one, and the modal takes over the look of that tournament. The page behind it stays as it was.
                The match modal of the Grand Final doesn&apos;t get lost, though: closing the opened match brings me back to it, with my chosen team, the Pick&apos;em Insurance and the chosen bonus still there. Matches can also be opened inside of opened matches, and the way back goes step by step. And at the bottom of the Recent form, <b>Full profile</b> opens the whole profile of that team right from the match: the team&apos;s circle in the match modal floods the screen and flies up into the profile, and its &quot;Back to the match&quot; button (or Escape) brings me back to the match modal, with everything I chose still there.
                In a finished match, the "Recent form" shows only the matches before it, and if that match isn&apos;t the newest one of the team anymore, the panel says "Form before this match" instead. Every finished match modal also shows the <b>average multiplier</b> of both teams in that match, right above the sets.
                Here, I opened the Semifinal of Team Indigo: it was still its newest match before the Grand Final, but not the one of Team Navy, which played the Third Place Decider after it:
            </p>
            <HistoryShot n={2} alt="The Semifinal of Team Indigo and Team Navy opened from the Recent form, with the average multipliers of both teams" />
            <p className={css.info_text}>
                And when both teams of a match have already played against each other, the fifth page, <b>Head-to-head</b>, shows only those earlier meetings: the record of the matches against this opponent, the share of the won sets and the round difference, and below them, the cards of those matches (up to 5, the newest one first), which open the same way as above. If both teams have never met, this page isn&apos;t there at all.
                In the Third Place Decider of Official #1, Team Navy and Team Lime had already met once, in Stage III, where Team Lime won 2:0:
            </p>
            <HistoryShot n={3} alt="Head-to-head pages of Team Navy and Team Lime next to the match modal of the Third Place Decider" />
            <p className={css.info_text}>
                The same match cards, only bigger, are also in the team profiles in the Leaderboard (see{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("leaderboard-explained")} href='#leaderboard-explained'>Leaderboard format and points system</a>
                ).
            </p>
        </section>
        <section>
            <div id="breakdown-explained" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content", textAlign: "start" }} className={css.title}>
                    Detailed Match Results
                </h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>As I have already spoiled it to you in the pre-previous section, there is even more detailed series summary. To open it, we should click onto that blue button with total rounds count:</p>
            <div className={css.image_container}>
                <img src={hoveredTotalRoundsCountButton} alt="Finished match modal with the hovered blue &quot;30 Rounds&quot; button" className={css.image} style={{ width: '35vw', height: 'auto', margin: "0 auto" }} />
                <img src={detailedMatchResults} alt="Detailed Match Results of Match of 0:0 net #1 (Team Salmon 16:14 Team Lavender): the start of the First Half" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
            </div>
            <p className={css.info_text}>
                At the top, there are a modal and the navigation. The modal looks like a small version of the series screen: it contains the match Stage, name and order number, "Best of" of this match, the gained Pick&apos;em points specifically in this set (this is a Bo1 here, so in this Bo1) as a pill on the right, the final set score with both team names above it and the "n | ROUNDS" badge, which tells how many rounds were played, the "Back?" button and the "Hide full modal" text. Clicking it shrinks the modal down to the team names, the score and the gained Pick&apos;em points for a better view of the breakdown, while the breakdown itself stays exactly where it is (and the modal remembers this choice for the next time). The modal also shows whether your pickem team won this specific set (again, it&apos;s a Bo1 here, so this Bo1) with its light-green or light-red top and the ✓ or ✗ in its top-left corner. <br />
                The navigation contains all significant parts of the set and allows you to go directly to that or that part. These two (modal and navigation) are always with you on the screen (until you click on the "Back?" button, of course).
            </p>
            <p className={css.info_text}>
                And as you already understood, this is a detailed breakdown of each round. Every round has the same scoreboard as in the series screen: the team names, the score after this round, the won amount of mini-rounds of both teams and the leading indicator with the "ROUND" badge below it.
                The small glowing dot next to a team&apos;s name shows, which team won this round. "SET POINT!" and "MATCH POINT!!!" pills show up above the names exactly like in the series screen, and every Extended Round gets a purple "EXTENDED ROUND" pill above its indicator.
            </p>
            <p className={css.info_text}>
                Below every round, there is also a small strip with all the mini-rounds of that round, in the same order they were played. Each column is one mini-round:
                the upper number is the multiplier of the left team, the lower one is the multiplier of the right team (the small colored marks at the start of the strip tell which row belongs to which team).
                The multiplier of the team, which got that mini-round, is filled with the team color, so you can follow the whole round mini-round by mini-round, and the tiny numbers at the bottom show the score of the round after each of them. <br />
                The mini-round, which decided the round, glows in the color of its winner. If both teams rolled the same multiplier, nobody got that mini-round, so both numbers only get a grey outline.
                Hovering onto a column also tells you, which mini-round it was and who got it. Extended Rounds simply have longer strips, since they need 10 mini-wins. These strips are in the style of the HUD as well, so they look different from tournament to tournament.
            </p>
            <div className={css.image_container}>
                <img src={miniRoundStrips} alt="Close-up of Round 1 (an Extended Round) and Round 2 with their mini-round strips" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (In Round 1, Team Salmon took the first four mini-rounds, Team Lavender answered with two in a row, and then Team Salmon won the next six to take the Extended Round 10:2)
                </span>
            </div>
            <p className={css.info_text}>
                The parts are also visually separated, like here for example.
                Each divider is a pill, where the grey part shows which part has just ended and the coloured part shows which one begins (Overtimes, Extended Rounds and Penalties get the same colours as on the series screen):
            </p>
            <div className={css.image_container}>
                <img src={significantPartDivider} alt="Divider between First Half and Second Half" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
            </div>
            <p className={css.info_text}>
                The ending of the set looks like this, for example (in this case, it has happened in first Overtime). Only the last round of a set shows the set lines below the scores, just like the series screen does right after the set:
            </p>
            <div className={css.image_container}>
                <img src={setEnding} alt="The Overtime in the Detailed Match Results: MATCH POINT at 15-14 and then the GG at 16-14 for Team Salmon" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
            </div>
            <p className={css.info_text}>
                For non-Bo1 matches, like e.g. Bo3s, there are different looks of match modals and detailed match results:
            </p>
            <div className={css.image_container}>
                <img src={boThreeFinishedMatchModal} alt="Finished match modal of a Bo3: Team Gray beat Team Cyan 2:1 (11:13, 16:14, 13:11), +3 Pick'em points" className={css.image} style={{ width: '31vw', height: 'auto', margin: "0 auto" }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Decider is the last playable set of a series; In this case, it's meant a Set 3)
                </span>
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black', marginLeft: "5vw" }}>
                    (Lost streak in this match is also visible)
                </span>
            </div>
            <p className={css.info_text}>
                And the UI for the Detailed Match Results modal for non-Bo1 matches is also different: below the "BEST OF" badge, there are the same set chips with the final scores as in the set history of the series screen (S1, S2, ... and the orange "DEC" for the Decider). The chip of the set, which you&apos;re looking at, is dark with a small eye icon and a blue ring around it. By clicking onto another chip, the ring glides over to it and the whole breakdown smoothly switches to that set, while the scores in the modal roll to the new ones. I open at first the "Set 1":
            </p>
            <div className={css.image_container}>
                <img src={detailedMatchResultsBoThreeFirstSet} alt="Detailed Match Results of Set 1 of the Bo3: Team Gray 11:13 Team Cyan" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
            </div>
            <p className={css.info_text}>
                Here, it's visible that the modal indicates whether your picked team won the set you're currently reviewing. Gained Pick&apos;em points are here as well only for a set you've taken.
            </p>
            <div className={css.image_container}>
                <img src={detailedMatchResultsBoThreeSecondSet} alt="Detailed Match Results of Set 2 of the Bo3: Team Gray 16:14 Team Cyan after the Overtime" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
                <img src={detailedMatchResultsBoThreeDecider} alt="Detailed Match Results of the Decider of the Bo3: Team Gray 13:11 Team Cyan, with the Total +3 pill" className={css.image} style={{ width: '34vw', height: 'auto', margin: "0 auto" }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (The golden "TOTAL" pill on the left is only shown at the last played set of a series and shows how much Pick&apos;em points you have gained from the whole series. If your picked team lost the series, but still took some sets, it&apos;s orange instead)
                </span>
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (If your picked team wins last needed set to win, you get from that set only 1 Pick&apos;em point)
                </span>
            </div>
        </section>
        <section>
            <div id="tiebreaker-system" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content", textAlign: "start" }} className={css.title}>
                    Tiebreaker system after Quadruple Overtime
                </h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>There has been a simple tiebreaker system for a long time: Overtimes could go up to infinity, until a team gets 4 OT Rounds in a single Overtime. Now, the system has changed and the previous system only works up to Quadruple(4x) Overtime. If it's tied again in 4x Overtime, another way to separate teams is being implemented.</p>
            <p className={css.info_text}>After 24-24 tie, this screen will show up. At the top, it tells that the set is still tied after Quadruple Overtime and there is the "EXTENDED ROUNDS | First to 4" badge. Below, there is a small scoreboard like in the series screen with the Extended Rounds score of both teams, their squares and the leading indicator with the "COMPARED n/6" badge.
                Below that, there are the cards of all 6 possible Extended Rounds in a chronological order (1st Half, 2nd Half, OT, Double OT, Triple OT and Quadruple OT). One by one, the cards flip over and show the winner of that Extended Round with a small arrow pointing to the side of the winner, the mini-rounds score of that round and the total Extended Rounds score below the card. The card, which is about to flip, has a blue ring around it, and the pill at the bottom always tells what has just happened.
                That team, which won more Extended Rounds throughout the whole set, that team also wins the set (4 Extended Rounds are already enough and the card, which decided it, gets a "CLINCHED!" pill):</p>
            <div className={css.image_container}>
                <img src={extRoundsScreenOne} alt="Extended Rounds after 24:24: the First Half compared, Team Chartreuse leads 1:0" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={extRoundsScreenTwo} alt="Extended Rounds: 4 of 6 compared, Team Silver leads 3:1 and takes the Double Overtime" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                This is the comparison screen of Fivefold. Every other HUD has its own one, and you&apos;ll find their pictures in the tabs of the tournaments. The rules are the same everywhere: all 6 Extended Rounds get compared, even if a team already has 4 of them, so a team can also win 6:0.
            </p>
            <p className={css.info_text}>
                And when the comparison decides not only the set, but the whole series, a short animation follows, which shows the winner and the final score. Every HUD has its own one, like here in the Global Pro League and in the Stormdraft World Championship:
            </p>
            <GplShot n={62} alt="The end of a series after the Extended Rounds in Global Pro League" width="30vw" />
            <SwcShot n={45} alt="The end of a series after the Extended Rounds in Stormdraft World Championship" width="30vw" />
            <p className={css.info_text}>If the Extended Rounds score is tied 3-3, penalty series will start, which will decide everything:</p>
            <div className={css.image_container}>
                <img src={extRoundsScreenThree} alt="Extended Rounds: all 6 compared and tied 3:3, so the penalties are coming" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={pensScreen} alt="The penalty series of Team Silver against Team Chartreuse at 0:0" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                It looks similar to what we've used to see normally in normal series screen. But here, instead of mini-wins indicators, there are penalties indicators: dashed and hollow circles mean that the attempt hasn&apos;t been taken yet, green circles mean successful attempt and red circles mean unsuccessful attempt. Instead of the "ROUND" badge, the "PENALTY SERIES | Attempt n" badge below the score tells which attempt it is, and if nobody is ahead after the 5th attempt, it turns into a pulsing "SUDDEN DEATH" badge. The rules are now different as from normal series.
                The point and the idea here were taken from football analogue, explained <a style={{ color: 'Highlight', fontStyle: 'italic' }} target="_blank" href='https://en.wikipedia.org/wiki/Penalty_shoot-out_(association_football)'>here</a>. Unlike football, we utilize here some different rules from football. Teams take turns one by one. The team that will take the Pen first, is always random, and the pill in the color of the team above the scoreboard, like "TEAM CHARTREUSE&apos;S TURN", always tells whose turn it is. But, here are also simultaneous pair rolls of each team. During an attempt of e.g. left team, left team should roll a bigger number than their opponent to gain a successful attempt, like here:
            </p>
            <div className={css.image_container}>
                <img src={successfulAttemptForLeft} alt="Team Silver on the left scores its penalty: 1:0" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                If the rolled number of left team on left team's turn is smaller than right team's one, then it's unsuccessful attempt for the left team. For right team to get a successful attempt, they need also a higher number than their opponent's and for unsuccessful, a smaller one:
            </p>
            <div className={css.image_container}>
                <img src={unSuccessfulAttemptForRight} alt="Team Chartreuse on the right misses its penalty" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                If both rolled numbers are the same, the same attempt should be retaken:
            </p>
            <div className={css.image_container}>
                <img src={neutralAttemptForLeft} alt="Neutral attempt for the left team (must retake the attempt)" className={css.image} style={{ width: '32vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                The rules on how many successful attempts are needed to win, are explained in that same Wikipedia page. But, whoever wins the penalty series, that one also wins the whole set:
            </p>
            <div className={css.image_container}>
                <img src={rightWinsPens} alt="Team Chartreuse on the right wins the penalty series 3:1: GG!" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                And whenever a match is over, no matter how it ended, a big "GG!" in the colors of the winner shows up below the scoreboard with a small celebration, and the whole side of the loser fades out.
                The round, which decided the match, gets the same "GG!" in the Detailed Match Results as well, playing its celebration once, when you scroll to it.
            </p>
            <p className={css.info_text}>
                Match rectangle of such a match looks like this then:
            </p>
            <div className={css.image_container}>
                <img src={matchRectPens} alt="The match rectangle with the score 24:24 and the penalties 1:3" className={css.image} style={{ width: '30vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (Instead of "Pens", it could be also "ERs", which stands for "Extended Rounds". "ERs" is there if this match was finished already by Extended Rounds score. Also, this label underneath is only in BO1s.)
                </span>
            </div>
            <p className={css.info_text}>
                And the match modal looks like this:
            </p>
            <div className={css.image_container}>
                <img src={matchModalExtRoundsAndPens} alt="Match modal with Extended Rounds score and penalty score" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={matchModalExtRoundsAndPensHovered} alt="Hovered onto the info icon near 'Penalties' text, where we see a pop-up with full penalties breakdown" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                And this is how it looks in Detailed Match Results:
            </p>
            <div className={css.image_container}>
                <img src={extendedRoundsAndPensInDetailedMatchResults} alt="Look of 'Extended Rounds' and 'Penalties' parts in Detailed Match Results" className={css.image} style={{ width: '28vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                In the tournaments with another HUD, the comparison looks there just like on its own screen, and a click on one of the Extended Rounds jumps right to it. Here is an example from the Global Pro League:
            </p>
            <GplShot n={63} alt="The Extended Rounds of a Global Pro League match in Detailed Match Results" width="28vw" />
        </section>
        <section>
            <div id="pickem-system" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px' }} className={css.title}>Pick&apos;em system</h3>
                <div className={css.divider} />
            </div>
            <p style={{ marginTop: '12px' }} className={css.info_text}>Now, lemme explain about Pick'em points system: <br />
                Since we are able to pick for every match, we need to get a reward, if chosen a winner team. <br />
                • If your chosen team wins any BO1 match, you get <b>+1 Pick&apos;em point</b> per match <br />
                • If your chosen team wins any BO3 match, you get <b>+3 Pick&apos;em points</b> per match <br />
                • if any BO5, you get <b>+5 Pick&apos;em points</b> per match <br />
                • if any BO7, you get <b>+7 Pick&apos;em points</b> per match <br />
                • and if any BO9, you get <b>+9 Pick&apos;em points</b>. <br />
                <strong>In a nutshell: you get 2 Pick&apos;em points for each won set of your chosen team, except the last needed set for the victory, which will only bring 1 Pick&apos;em point.</strong>
            </p>
            <p className={css.info_text}>
                Also, in the right top corner of the Swiss Stage or Playoffs, there are shown needed Pick&apos;em points in order to win.
                They are rolled anew for every tournament: somewhere between about 61% of all the Pick&apos;em points I could get in it (without any bonuses) and all of them, so a tournament with more and longer matches also needs more points.
                Some tournaments later in this guide needed fewer points than that, because I played them before this rule came. <br />
            </p>
            <p className={css.info_text}>That's why also I get here only <b>+1 Pick&apos;em point</b>:</p>
            <div className={css.image_container}>
                <img src={finishedMatchModalImg} alt="Finished match modal of Match of 0:0 net #1: Team Salmon won 16:14 against Team Lavender after the Overtime, +1 Pick'em point" className={css.image} style={{ width: '37vw', height: 'auto' }} />
            </div>
        </section>
        <section>
            <div id='leaderboard-explained' style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Leaderboard format and points system</h3>
                <div className={css.divider} />
            </div>
            <LeaderboardExplained scrollToAnchor={scrollToAnchor} />
        </section>
        <section>
            <div id="world-map" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Team countries and the World Map</h3>
                <div className={css.divider} />
            </div>
            <WorldMapExplained scrollToAnchor={scrollToAnchor} />
        </section>
        <section>
            <div id="host-cities" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Host cities</h3>
                <div className={css.divider} />
            </div>
            <HostCitiesExplained scrollToAnchor={scrollToAnchor} />
        </section>
        <section>
            <div id="official-hosts" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Official hosts</h3>
                <div className={css.divider} />
            </div>
            <OfficialHostsExplained scrollToAnchor={scrollToAnchor} />
        </section>
        <section>
            <div id="trophy-room" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The Trophy room</h3>
                <div className={css.divider} />
            </div>
            <TrophyRoomExplained scrollToAnchor={scrollToAnchor} />
        </section>
        <section>
            <div id="levels-explained" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Levels, XP, Tasks and Achievements</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Pick&apos;em points and the Leaderboard are about one tournament and about the teams. But there is also something, which is only about me, the player, and which stays with me through every tournament: my <b>level</b>.
                Remember the small round button with "LVL 1" right next to the account button in the top-right corner? That&apos;s it. Everything I do in the Special Mode gives me <b>XP</b> (experience points), and with enough XP, my level goes up, all the way up to Level 10000. The level is the same on the Gambling Page: the level button sits in its top-right corner as well, and the XP from both games goes into this one level. On the Gambling Page, the level also unlocks the harder difficulties, from Tricky at Level 3 up to Eternal Madness at Level 60. A difficulty opens earlier if I win a run on the one right below it. There, the XP comes from my bets, win streaks, Jackpots, won series, finished runs (every further win on the same difficulty on the same day gives less) and the Daily Challenge, and the Gambling Page has achievements, tasks and a skill tree of its own. If I restart a run before it ends, everything that run earned (its XP, achievements, task progress and stats) is taken back, but anything else I did in the meantime stays.
                Up to Level 20, every level needs more XP than the one before: Level 1 → 2 needs 520 XP and Level 10 → 11 already 7,350 XP. From Level 20 on, every level needs the same 16,300 XP, all the way up. That still makes Level 10000 more than 160 million XP away: with the XP sources of the series and the tournaments alone (and the Experience skill), Level 100 takes about 4 Seasons and Level 10000 about 200 Seasons. <br />
                <i>(The pictures of this section are from a later save, where I had already played a lot more, so don&apos;t be surprised to see Level 19 during the Official #1. I also changed the "Level look" setting to dark, so the level button, the level emblem and the Level Up screen are dark in my pictures, while yours are light at the beginning. And if you already had tournaments in your Hall of Fame before the levels came, the Special Mode counts all of them once and gives you their XP and achievements right away.)</i>
            </p>
            <p className={css.info_text}>
                The level isn&apos;t only a number, though. Every level up gives me a <b>skill point</b>, and with those points, I equip <b>skills</b> in my <b>skill tree</b> (more on it below). Almost all skills are about the Pick&apos;em (and the XP itself), so the matches themselves are never touched. The only exception is the <b>Stats&apos; Overload</b> (see below).
                The most important skill is the <b>Pick&apos;em Insurance</b>, which opens at Level 5. Once it&apos;s equipped, in every match window of a Best of 3 or longer, there is a button "Pick&apos;em Insurance off · 1 left" below the "Start" button, and a click switches it on.
                If my insured pick loses, the insurance wins back a share of the Pick&apos;em points, which I&apos;ve missed (50% at first, rounded down, and more with the ranks of the <b>Safety Margin</b> skill). If that share is 0, because my team already took enough sets, the insurance comes back to me. And if my insured pick wins, the insurance wasn&apos;t needed, but it&apos;s used up anyway.
                Below it, there are the <b>bonus skills</b>, which I&apos;ve equipped and which this match can give (for example +1 for a comeback, a sweep, an Overtime, a knockout match, a set won 13-11 for the Close set bonus, a set won 13-0 for the Bagel bonus or every set won by 5 or more rounds for the Domination bonus). Just like the insurance, they are toggles: for every pick, I can choose one of them (or none), and the <b>Bonus Slots</b> skill raises that to 2 of them (its first rank opens at Level 50), then 3 (Level 100), 4 (Level 250), 5 (Level 500), 6 (Level 1500) and 7 (Level 6000).
                When I can choose more than one, bonuses, which contradict each other, can&apos;t be chosen together: the Sweep is blocked next to the Decider or the Comeback bonus and the other way around (the Comeback and the Decider can still go together), and the Domination can&apos;t go together with the Decider, the Comeback, the Overtime or the Close set. A blocked bonus opens up again, as soon as the one it contradicts is unchosen. And when I have already chosen as many bonuses as I can, a click on another one replaces the one I chose last.
                Only the bonuses, which can really happen in this match, are there: the Knockout bonus only in a match, whose loser is out, either the Upset bonus (when my chosen team has more than 15% and up to 35% predicted) or the Long shot bonus (15% or less), but never both, the Sweep, Comeback and Decider bonuses only from a Best of 3 on, and so on.
                If my pick wins and the chosen bonus gets activated in the match (a comeback, for example, needs my team to be 2 sets behind, or 1 set behind in a Best of 3, and still win), it gives me its extra Pick&apos;em points. If it doesn&apos;t get activated, or my pick loses, the bonus gives no points this time, but it isn&apos;t used up, so I can choose it again in the next match. The Comeback bonus is the only one, whose points depend on the match itself: +1 for a comeback, +2 for a big one (3 sets behind, or 2 sets behind with the opponent one set away from the win) and +3 for a huge one (from 0-3 in a Best of 7 or from 0-4 in a Best of 9), as far as my Comeback Bonus skill allows it: up to +1 with its first rank (Level 12), up to +2 with the second (Level 55) and up to +3 with the third (Level 100). The bigger the comeback, the more XP it gives as well.
                All the bonus points of a tournament together can&apos;t be more than a share of the needed Pick&apos;em points (the <b>Bonus Budget</b> skill: 3% with its first rank at Level 6, up to 20% with its last one at Level 10000), and the line above the toggles tells how many of them are still left. The Official and the Official Skylines count as two tournaments here: each of them has its own bonus points and its own Pick&apos;em Insurances. It doesn&apos;t matter which bonuses they come from, so I could even spend all of them on the same kind of bonus.
                That way, the bonuses are a small choice of their own, but the Pick&apos;em challenge stays a challenge. Right below the "Start" button, the flame shows my <b>pick streak</b>, so how many of my picks in a row were correct (over all tournaments), and it tells, when the next correct pick would make it a 5th, 10th and so on. Here, in the Grand Final, I insured my pick on Team Indigo and chose the Comeback bonus:
            </p>
            <LevelShot n={1} alt="Match modal of the Grand Final with the Pick'em Insurance switched on and the Comeback bonus chosen" width="35vw" />
            <p className={css.info_text}>
                Every HUD shows the insurance and the chosen bonus as their own chips (even in a Best of 1, if a bonus is chosen). In the Official and the Official Skylines, they are round tokens in their own row right below the "BEST OF" badge, here "INSURED 50%" and "COMEBACK +1". The other tournaments with their own HUDs show them in their own style next to their "BEST OF" tile, while the Esports World Cup and the Premier tournaments have them in their own row right below their strip of sets:
            </p>
            <LevelShot n={2} alt="Series screen of the Grand Final with the INSURED 50% and COMEBACK +1 tokens below the BEST OF badge" />
            <p className={css.info_text}>
                When the series is over, the chips tell what happened. The insurance shows "+2" for the points it has won back, "Returned" or, if my pick has won, a grey "Not needed". The bonus shows its points, if it got activated, or a grey "No points".
                Team Indigo won the Grand Final 5:2, but it was never 2 sets behind, so there was no comeback and the Comeback bonus gave no points this time (it isn&apos;t used up, though):
            </p>
            <LevelShot n={11} alt="The end of the Grand Final: Insurance Not needed and Comeback No points" />
            <p className={css.info_text}>
                And it stays visible later as well: the match modal and the last set in the Detailed Match Results show the grey "Not needed" insurance and the crossed-out bonus, which wasn&apos;t activated, right above the Pick&apos;em points.
                On the left, the flame shows what this pick has done to my pick streak: "Correct pick" or the new streak with "In a row", "Streak lost" (or "No streak") for a wrong pick, or "Streak kept", if a Streak Shield has saved it:
            </p>
            <LevelShot n={12} alt="Match modal of the finished Grand Final with the Not needed insurance, the crossed-out Comeback bonus and the average multipliers" width="26vw" />
            <p className={css.info_text}>
                The trophies and medals next to the teams in a finished match modal are always the ones, which the teams had back then, so Team Indigo doesn&apos;t have the trophy of this Grand Final in its own match modal yet. Below them, there is the average multiplier of both teams in this match (more about it in{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("match-history")} href='#match-history'>Match history and team form</a>
                ).
            </p>
            <p className={css.info_text}>
                Right after every series, a small card slides in below the level button: the level circle, the XP bar and every source of the XP as its own chip, one after another (or all of them at once with the "All XP sources at once" setting), like "Series played", "Pick&apos;em points", "Grand Final", "Overtime" or the "Daily warm-up" for the first series of the day (more on it and on the daily streak below). If a series gives XP from more than six sources, the card shows the first six and then the next ones.
                And when the bar is full, the circle pops with a golden wave and a rising "LEVEL UP!":
            </p>
            <LevelShot n={3} alt="The XP card after the Grand Final with its XP chips and the LEVEL UP! effect on the level circle" />
            <p className={css.info_text}>
                Right after that, the big <b>Level Up</b> screen stops everything else and stays until I click or press any key. It shows the new level, the new skill points and every skill rank, which this level has opened in the skill tree (if there are more than four, the last card tells how many more are waiting there).
                Some levels are <b>anniversaries</b>: up to Level 100, every 5th level gets its own colors, glows and sparkles (later on, they come rarer), and Levels 10, 25, 50, 100, 250, 500, 1000, 2500, 5000 and 10000 are big anniversaries with an even bigger celebration (from Level 2500 on, with new colors of their own). All the other levels above 100 shine a bit as well. The level itself is a metal medallion: an anniversary puts a laurel wreath on it, and the big ones even more, with a crown from Level 10 on, wings from Level 25 on and a halo from Level 100 on. The same medallion is my level circle everywhere, a small one is the level button, and its lights show how much XP I already have for the next level. Level 20 was one of the anniversaries:
            </p>
            <LevelShot n={4} alt="Level Up screen of Level 20 with its new skill points and the skill ranks it has opened" />
            <p className={css.info_text}>
                After the Pick&apos;em summary, the first button I click, which leaves the tournament (any of them, except "To the bracket", which only shows the bracket and keeps the XP summary waiting), opens the <b>XP summary</b> of the whole tournament first. Every series, every completed task, the results of the tournament and every new achievement get their own row, one after another, while the bar fills up,
                and at the end, there is the total. If I reached a new level during the tournament, its Level Up screen shows up once more at the right moment of the summary. "Continue" takes me to where I wanted to go, and the summary of the last tournament can be opened again later in the Level tab:
            </p>
            <LevelShot n={5} alt="XP summary of Official #1: the Grand Final, the tournament results and the first new achievements" />
            <LevelShot n={6} alt="The end of the XP summary of Official #1 with the total XP earned and the new logo of Team Indigo" />
            <p className={css.info_text}>
                A click on the level button opens the <b>Level</b>, <b>Showman</b>, <b>Achievements</b>, <b>Tasks</b>, <b>Stats</b> and <b>Logos</b> screen. The Level tab shows my level, the XP bar with the total XP, my current pick streak with my best one so far (on the Gambling Page, my win streak of bets and series), the Pantheon with my progress to it, my daily streak with its calendar and my skill tree (more on all of them below). Below them, there are my overloaded teams and stats (more on the Stats&apos; Overload below), and the tables of "How to earn XP" tell every way to get XP and how much it gives. The Showman tab holds all my cosmetics and the door to the Showman shop (more on them below as well).
                The Achievements, Tasks and Stats tabs always show the ones of the page I&apos;m on, so in the Special Mode, I see the Special Mode ones, and on the Gambling Page, the Gambling ones.
            </p>
            <p className={css.info_text}>
                Right next to the level, there is my <b>daily streak</b>: the days in a row, on which I played at least one series. The Gambling Page counts for it too: a day there counts once I finish a game, finish an Extended series or place 10 bets. A small badge hangs below the level button with a little sun and the number of days (with the "Daily streak badge" setting, it can also hang a bit lower, so it doesn&apos;t cover the level ring, or be hidden).
                The 7 rays of the sun light up day by day through every week of the streak, and its colors change with the streak: Dawn at first, Sunrise from 7 days, Zenith from 30, Eclipse from 100 and Eternal from 365. The name of the current stage stands next to the streak in the Level tab, and hovering over it (or tapping it on a touch screen) tells how many days it covers and how many are left until the next one.
                As long as I haven&apos;t played a series today, the badge is only outlined, so I can see that today is still open.
                Whatever counts the day first, the first series here or the Gambling Page, gives the <b>Daily warm-up</b>: 50 XP on the first day of a streak and +5 XP for every further day (55 XP on day 2, 295 XP on day 50), and from day 51 on, it still grows by 1 XP per day.
                A day without a series ends the streak, unless my <b>Rest Days</b> skill (it opens at Level 7) covers it: a few missed days per month don&apos;t break the streak, they just don&apos;t count as days in a row. If I missed more days than I had Rest days left, the card of the streak tells me so.
                In the Level tab, the daily streak has its own card with the big sun, the best streak, the days played and the Rest days left this month, and below them, a <b>calendar</b>: every day with a series is colored by how many series I played, the days of a streak are linked to each other, a striped day with an umbrella is a Rest day, and a click on a day tells everything about it (the day of the streak, the series, the correct picks, the Pick&apos;em points, the XP, the warm-up and the finished tournaments).
                The days before the calendar came are taken from the Hall of Fame, so there, all the series of a tournament count on the day it was finished.
            </p>
            <LevelShot n={18} alt="Level tab with the Pantheon, the daily streak, its calendar and the details of today" />
            <p className={css.info_text}>
                Many XP sources give more, the better they happen. An <b>Upset pick</b> gives the more XP, the smaller the chance of my pick was (110 XP at 35%, 262 XP at 16%), and a <b>Long shot</b> (15% or less) replaces it with 280 XP at 15% and +28 XP for every % less, up to 700 XP.
                A <b>Sweep</b> and a series, which goes <b>Down to the wire</b>, give more in longer series, and a sweep always more than going to the last set (55, 125, 220 and 345 XP for a sweep in a Best of 3, 5, 7 and 9, against 40, 85, 150 and 250 XP), and the <b>Grand Final</b> grows with its Best of as well.
                A <b>Bagel</b> (a set, which ends 13-0) gives 700 XP, as it&apos;s even rarer than the Penalties, and the <b>Pick streak</b> gives 16 XP for every pick of the streak at every 5th one (80 XP at 5 in a row, up to 800 XP from 50 in a row on).
                There are new sources as well: <b>Bounce back</b> (a correct pick after 3 or more wrong ones in a row, 28 XP for each of them, at most 280 XP), <b>Busy day</b> (my 10th, 25th, 50th and 100th series of the same day) and <b>Sharp eye</b> (at least 70% correct picks in a tournament with 6 or more series, 140 XP at 70% and +28 XP for every % more).
                A <b>Champion guessed</b> gives more, the smaller the chance of the champion in its last match was, a <b>Perfect round</b> gives 40 XP for every match of the round, and a <b>Flawless Pick&apos;em</b> grows with the number of series. All the numbers are in the tables of "How to earn XP".
            </p>
            <p className={css.info_text}>
                All my skills are in the <b>skill tree</b>, right below the daily streak. Above it, a switcher shows either the Special Mode tree or the Gambling tree: every level up gives its skill points to both of them, so one never takes anything from the other. The Gambling tree has six branches of its own: Bankroll (more starting points, lower goals, bigger wins, refunds of lost bets), Fortune (more luck and longer win streaks), Daredevil (better Wild and Safe bets, big bets and all-ins), Showdown (better Extended series against the House), Tactician (stronger and cheaper boosters, more twists) and Bookkeeper (more Gambling XP and tasks). Like the Special Mode tree, it keeps growing all the way up to Level 10000. Its skills work in every run except the Daily Challenge, which stays the same for everybody, and harder difficulties weaken them, from 60% of their value on Easy to 15% on Eternal Madness (only the XP and twist skills and the number of refunds always work in full). That strength is also the chance that Lifeline saves me from a negative multiplier, since such a roll is meant to end the run, while a roll of 0x or more that would leave me with nothing is always saved. Unequipping them costs XP just like here. Everything below is about the Special Mode tree. Every level up gives me 1 <b>skill point</b>, and up to Level 200, every 2nd level up gives me 1 more (so at Level 20, I have 29 of them), and the dark box on the left tells how many of them are still free and how many I&apos;ve already spent.
                The tree has four <b>branches</b>, each with a tab of its own: <br />
                • <b>Strategist</b> (Pick&apos;em): the Pick&apos;em Insurance and Safety Margin, <b>Trimmed Target</b> (cuts a share of the needed Pick&apos;em points above the lowest target a tournament can have, so it helps the most with the hardest targets, from Level 10), the Bonus Budget, the Bonus Slots and all thirteen bonus skills, from the Overtime bonus at Level 6 to the Upset bonus at Level 45. <br />
                • <b>Endurance</b> (streaks): the <b>Streak Shield</b> (a wrong pick, which doesn&apos;t break my pick streak), the Rest Days, <b>Momentum</b> (more XP from the Pick streak, Bounce back, Daily warm-up and Pick&apos;em win streak), <b>Warm Hands</b> (more XP from the Daily warm-up), <b>Fresh Legs</b> (more XP for the first series of every day) and <b>Long Morning</b> (Fresh Legs for more than one series), and the two XP sources Bounce back and Busy day, which only count once their skills are equipped. <br />
                • <b>Scholar</b> (XP): <b>Experience</b> (more XP from every series and tournament), <b>Giant Slayer</b> (upset and long shot picks), <b>Marathon</b> (sweeps, deciders, Grand Finals, Overtimes, Extended Rounds and Penalties), <b>Collector&apos;s Eye</b> (achievements), <b>Podium</b> (the results of every tournament), the XP source Sharp eye and the task skills: <b>Diligence</b> (more XP from tasks), <b>Second Draw</b> (extra re-rolls) and <b>Extra Shift</b> (a 4th daily task every day). <br />
                • <b>Engineer</b> (Stats&apos; Overload): Wider Overload, Deeper Overload and Higher Limit (more on them below). <br />
                Most skills have <b>ranks</b>: every rank opens at its own level (the Pick&apos;em Insurance, for example, has 14 ranks from Level 5 up to Level 10000), and the later ranks cost more points: 1 point up to Level 60, 2 points at Level 120, 10 at Level 500, 24 at Level 1000 and up to 115 at Level 10000 (Experience costs only a quarter of that).
                Some skills need another one first, and the lines between the nodes show which: Safety Margin hangs below the Pick&apos;em Insurance, and every bonus skill hangs below the Bonus Budget, one after another. A small yellow plus on a node means that I can equip its next rank right now:
            </p>
            <LevelShot n={7} alt="The skill tree at Level 20 with the switcher of the two trees, the skill points, the free reset, the four branches and the Strategist tree" />
            <p className={css.info_text}>
                A click on a node opens its card: what the next rank does and the button "Equip", which tells how many points it costs ("Show all ranks" lists every rank with its level). If I can&apos;t equip it yet, the card tells why: the level of the rank, the missing points or the skill, which has to be equipped first.
                An equipped skill can be unequipped as well. "Unequip" takes its last rank away and gives me its points back, but it costs <b>400 XP per point</b> (at most 12,000 XP for one rank), and that XP is taken only from the XP inside my current level, so unequipping never costs me a level. If I don&apos;t have that much XP in my current level yet, it has to wait. A skill, which another equipped skill needs, can only be unequipped after that one:
            </p>
            <LevelShot n={8} alt="The card of the Pick'em Insurance with its first two ranks, the Equip button and the Unequip button, which waits for Safety Margin" />
            <p className={css.info_text}>
                Equipping and unequipping have their own animations. When I equip a skill, the line to it charges up in the color of its branch, and the node pops with a burst of light and sparks.
                When I unequip one, the node cracks, its line drains, a red "−400 XP" floats up, and the shards of the node fly up into the XP bar, which flashes red while the XP drains out of it:
            </p>
            <LevelShot n={19} alt="Unequipping Trimmed Target: the cracked node, its shards and the red −400 XP" />
            <p className={css.info_text}>
                Every branch also has two <b>keystones</b>: big skills, which open at Level 150 (the ones of the Engineer at Level 200) and cost 40 points each. Only one of the two keystones of a branch can be equipped, so I have to choose: <br />
                • <b>Strategist</b>: <b>All-in</b> (once per tournament, one pick gives double Pick&apos;em points, if it wins, but costs as many points, if it loses) or <b>Safe Hands</b> (the Pick&apos;em Insurance works in a Best of 1 as well, and its share is rounded up). <br />
                • <b>Endurance</b>: <b>Iron Streak</b> (my Rest days come back every week instead of every month) or <b>Hot Hand</b> (from 10 correct picks in a row on, every further correct pick gives +1 Pick&apos;em point, 3 times per tournament and within my bonus budget). <br />
                • <b>Scholar</b>: <b>Focus</b> (I choose one kind of tasks, and its tasks give double XP) or <b>Collector</b> (every Platinum tier and every Legendary achievement gives me +1 skill point). <br />
                • <b>Engineer</b>: <b>Specialist</b> (+50% more limit for the overloaded stats, but at most 5 overloaded teams) or <b>Wide Net</b> (+15% more limit for every overloaded team). <br />
                Every keystone also gives me a title of its own, like "The Gambler" for All-in or "On Fire" for Hot Hand.
            </p>
            <p className={css.info_text}>
                The <b>Showman</b> isn&apos;t a branch of the skill tree: it has a tab of its own on the progress screen, right next to the Level tab, and it&apos;s the same on both pages, so everything I wear there shows up in the Special Mode and on the Gambling Page alike.
                It doesn&apos;t change anything in the Pick&apos;em, the bets or the XP: it&apos;s all about the looks. It has 203 <b>cosmetics</b> in 20 rows: the frame around the level button, the style of the level number, an emblem around the big level ring, the sun of the daily badge, the fill of every XP bar, the XP card after every series, the XP chips after every series, the trail of the XP flying into the bar, the Level Up screen, the card of a new achievement, the seal on a completed task, the card of a completed task, the flame of my pick streak, the calendar of the daily streak, the confetti of a won Pick&apos;em challenge, the summary after a tournament, the backdrop of the progress screen, its tabs, the counters of new things and a title below my level. On an anniversary level, the frame, the level number, the emblem, the sun of the daily streak and the ribbon of the title take the colors of that anniversary, but keep their own shapes and effects.
                Every cosmetic opens at its own level (from the Rookie title at Level 2 up to Ten Thousand at Level 10000) and costs 1 <b>Showman point</b>. Once it&apos;s equipped, "Wear" puts it on (one per row), and "Take off" brings back the usual look. Unequipping one gives its Showman point back, but costs 400 XP, taken only from the XP inside my current level, just like in the skill trees. Every node shows a small preview of its cosmetic, and the cosmetics never change anything in the tournament HUDs.
                Every cosmetic in these rows also has a &quot;Preview&quot; button, which shows it in action right away, even if I don&apos;t own it yet. At the top of the tab, the first box shows my Showman points, and the second one all my skill points, which I could trade for them, with a small line below, which tells how many of them are Gambling Page skill points and how many are Special Mode skill points:
            </p>
            <LevelShot n={17} alt="The Showman tab with the Showman points, the skill points of both pages, the storefront of Wendel's Wonders, the Pantheon set, the locked chest and the rows of the level frames, level numbers and level emblems" />
            <p className={css.info_text}>
                The preview of a frame, a number, an emblem or a title also runs through the big anniversary levels, so I can see, which colors it takes there. Whatever emblem I wear, it goes right around my medallion, together with its laurel wreath, wings or crown. Here is the preview of the Constellation emblem, which opens at Level 9600, around the medallion of my Level 20:
            </p>
            <LevelShot n={22} alt="The preview of the Constellation emblem: a ring of linked stars between the medallion of Level 20 and its laurel wreath" width="26vw" />
            <p className={css.info_text}>
                Showman points never come from a level up. The only place to get them is the shop <b>Wendel&apos;s Wonders</b>, which opens with "Enter the shop" right above the cosmetics. It&apos;s an old medieval shop with shelves full of potions, books and trinkets, a hanging lantern, candles, a scale on the counter, a sleeping cat called Biscuit and a leaded window between red curtains, whose sky (and the light falling through it) follows the time of the day, while the valley outside it follows the season: snowy roofs and falling snow in winter, a blooming cherry tree and drifting petals in spring, green hills (and fireflies on summer nights) in summer, and falling leaves in autumn. With the seasonal and holiday look turned on, Old Wendel also decorates the shop for the current holiday or season: a fir garland with baubles, stockings and a little tree at Christmas, a pumpkin and bats at Halloween, red lanterns at Lunar New Year, painted eggs at Easter and so on, and he has a word about every decoration. Behind the counter stands its animated shopkeeper, <b>Old Wendel</b>: an old wizard in a starry robe and a pointed hat, with a long beard, a glowing staff and a soft magic aura around him.
                He has more than 200 different lines and says one of them every time I come in, and every new visit gets another one: the very first visit introduces him, the first visit of every day starts with a greeting for the time of the day (or for a holiday, or after a long time away), and after that come all kinds of things: small talk, comments on my level, my title or my points, lines for coming back right away, for coming in again and again on the same day (he gets more and more surprised at 6, 10 and 20 visits a day) and for the visits, which are a milestone. And if I have no Showman points and no skill points on either page, he has something to say about that as well.
                Almost everything in the shop can be clicked: the window, the lantern, the sign, the books, the hourglass, the potions, the orb, the trophy, the mirror, the staff, the scale, the star coins, the ledger, the candles, the barrel, the chest, Biscuit and even Old Wendel himself (his hat and his beard included). Every one of them moves a little, and Old Wendel has lines of his own about each of them, so he can talk as often as I like during one visit (if I click too fast, he asks me to slow down).
                If I just stand there, he speaks up on his own: first a quiet word now and then, after a few minutes he wonders whether I live here now, and if I stay long enough, he dozes off behind the counter until I wake him up.
                And in the corner stands an old <b>chest</b>, which stays locked however hard I rattle it. Old Wendel doesn&apos;t like to talk about it, but those who keep asking might hear a story, and the Showman tab already keeps a row of question marks for whatever lies inside.
                The shop also hides 12 little <b>secrets</b>, and the tag in its corner tells how many of them I&apos;ve found. Each one gives a small prize the first time I find it, some XP or a Showman point, but which they are and how to find them, Old Wendel never tells straight away:
            </p>
            <LevelShot n={20} alt="Old Wendel waves at a new customer in Wendel's Wonders at night, with the secrets tag, the Showman points, the skill points of both pages and the Buy, Sell and Booster shelf buttons on the counter" />
            <p className={css.info_text}>
                Old Wendel <b>sells</b> Showman points for skill points and <b>buys</b> them back for skill points too, always <b>one for one</b>: 1 skill point of either page is worth 1 Showman point. "Buy Showman points" and "Sell Showman points" open a small window, which asks which skill points I want to give or to get, the Special Mode ones or the Gambling Page ones (a page without free skill points can&apos;t pay), and how many of them, and the line below tells exactly what I give and what I get. "Buy" or "Sell" closes the deal, Old Wendel nods and says a word about it, and the points jump over the counter.
                The skill points I trade away are taken out of that page&apos;s skill tree, and the skill points I get back go into it, so its box tells how many of them went to the shop or came from it. When the Showman got its own points, every cosmetic I had already bought was taken off and turned into Showman points by its whole value, so nothing was lost there either:
            </p>
            <LevelShot n={21} alt="The window to buy Showman points: the Gambling Page is chosen, 3 skill points are given for 3 Showman points" />
            <p className={css.info_text}>
                The third button on the counter, "Booster shelf", opens Old Wendel&apos;s shelf of <b>boosters for the Gambling Page</b>. Shield, Re-roll and Double Down are there from the start, and seven more wait on the shelf, each one opening at its level and bought once with Gambling Page skill points: Parachute (Level 10, 5 points), Streak Guard (Level 20, 10 points), Kindling (Level 35, 20 points), Magnet (Level 50, 40 points), Steady Aim (Level 100, 80 points), Extra Time (Level 250, 150 points) and Mulligan (Level 1000, 400 points). A bought booster stays mine for good, and in the Gambling Page I choose which three of them go into my three booster slots.
            </p>
            <p className={css.info_text}>
                When the skill tree came, my old level benefits were turned into skills for me right away, so nothing was lost. And to build the tree my own way, I can reset the whole tree <b>once for free</b> with the "Free reset" button: every skill point comes back and no XP is taken. After that, unequipping always costs XP.
            </p>
            <p className={css.info_text}>
                The one branch, which really reaches into the matches, is the <b>Engineer</b> with the <b>Stats&apos; Overload</b>. With its skills, I can choose a few teams and a few stats, and the limit of those stats of those teams goes up: <b>Wider Overload</b> opens at Level 5 with 3 teams, <b>Deeper Overload</b> with 1 stat and <b>Higher Limit</b> with +10%, so the stat can grow up to 110 instead of 100.
                The teams grow up to all 64 at Level 100, the stats up to 15 at Level 100 and all 21 at Level 500, and the raised limit goes up in steps of +10% to 150 at Level 100 and up to 200 at Level 750 (and even more with one of the Engineer keystones).
                Nothing jumps up right away, though: an overloaded stat still has to be earned in the matches, it simply doesn&apos;t stop at 100 anymore (and the higher it already is, the slower it grows), and it still only works in the situations it&apos;s made for. Below 100, it works exactly as before. If a team or a stat leaves the overload (or I unequip one of these skills), everything above 100 counts as 100 again and is cut to 100 in its next match.
                Every time I equip a rank, which gives me more teams or more stats, a screen of its own opens right away: the teams, sorted by their place in the Leaderboard, and the stats, sorted by their tabs. My earlier choice is already filled in, so I only have to add the new ones (or swap some of the old ones), and "Save" takes it, while "Not now" keeps the old choice.
                The same screen opens any time from the &quot;Choose the overload&quot; button in the Level tab, which also shows the overloaded teams and stats right now.
                In the stats panels, an overloaded stat shows its raised limit (for example 87/150) with a small grey lightning bolt. Once it reaches 100, the bolt and the value turn blue, the bar is full and glows, and a blue charge fills it once more, from its right end to the left: the further it gets, the more the stat is over 100, and at 200 the whole bar is blue. A thin blue line on the bar shows the team&apos;s limit (for example at 150). A finished match keeps the overload, which it was played with, even if I change it later.
            </p>
            <p className={css.info_text}>
                The third tab is <b>Tasks</b>. Tasks are goals, which change over time and give XP once they are done. There are four kinds of them, one below the other on a timeline: <br />
                • <b>Daily tasks</b>: 3 new ones every day, 165–410 XP each, and one of them can be re-rolled every day. <br />
                • <b>Weekly tasks</b>: 6 to 9 new ones every week, 690–1,650 XP each, with 3 re-rolls every week. <br />
                • <b>Monthly tasks</b>: 6 to 12 new ones every month, 2,200–4,950 XP each, with 3 re-rolls every week. <br />
                • <b>Crazy tasks</b>: 1 to 3 new ones every month, 8,250–17,900 XP each, without any re-rolls, and with a neon look of their own. <br />
                A re-roll replaces a task by a random new one, and every weekly and monthly task can be re-rolled only once. Every kind has more than 100 different tasks, and the difficulty of a task (Easy, Medium or Hard, and Wild, Insane or Unhinged for the crazy ones) decides how much XP it gives.
                The timers tell, when the tasks of a kind are replaced by new ones and when the re-rolls come back. Every series and every finished tournament counts for all the tasks at once, and the task skills of the Scholar make them even better: <b>Diligence</b> adds +5% to the XP of every task (from Level 8, up to +150% at Level 10000), <b>Second Draw</b> gives me extra re-rolls for the daily, weekly and monthly tasks (+1 from Level 19, up to +6 at Level 8800), <b>Extra Shift</b> adds a 4th daily task every day (from Level 40) and the <b>Focus</b> keystone gives double XP for the one kind of tasks, which I choose for it:
            </p>
            <LevelShot n={13} alt="Tasks tab with the Daily and Weekly tasks, one of them done in each" />
            <p className={css.info_text}>
                When a task is done, it gets its own animation right after the XP chips of the series and before any new achievement: the task card slides in, its bar fills up, the check pops in and a seal stamps onto its corner with shockwaves and sparks. Then its XP flies into the level bar.
                The bigger the kind and the harder the task, the more epic it gets: daily and weekly tasks show up at the side, and a monthly one in the middle of the screen, with light rays behind the seal and a stronger shake:
            </p>
            <LevelShot n={14} alt="A weekly task completed at the side of the Stage III bracket" />
            <p className={css.info_text}>
                And a crazy task takes over the whole screen: everything goes dark, the screen flashes, rainbow sparks and confetti fly all around and "CRAZY TASK CRUSHED!" glitches in:
            </p>
            <LevelShot n={15} alt="A crazy task completed in the middle of the screen with rainbow confetti" />
            <p className={css.info_text}>
                In the Tasks tab, done tasks look exactly like at the end of their animation: with the seal on the corner, the date, when they were completed, and the XP, which they gave. Just like the achievements, a newly done task has a red "NEW" mark, until I&apos;ve seen it. And when new tasks replace the old ones, the done tasks aren&apos;t lost: every completed task is saved in the Stats tab (more on it below):
            </p>
            <LevelShot n={16} alt="The Crazy tasks with one of them done" />
            <p className={css.info_text}>
                The Achievements tab has <b>147 achievements</b> in 8 categories (Tournaments, Pick&apos;em, Matches, Stories, Circuits, Milestones, Seasons and Skill Tree). Every achievement has a difficulty, which tells how much XP it gives: Easy 140, Medium 330, Hard 690, Extreme 1,380 and Legendary 2,750 XP.
                Most of them also have tiers, from Bronze over Silver, Gold and Diamond to Platinum, and every higher tier gives more XP (only "Completionist" has one more tier after Platinum, the Master, for getting every step of every other achievement).
                New achievements get a red "NEW" mark, which only goes away once I have seen the card in this tab, and until then, the level button and the tab count them in a red dot:
            </p>
            <LevelShot n={9} alt="Achievements tab with the filters and the Tournaments category" />
            <p className={css.info_text}>
                The filters on the top show all, only the new, only the obtained or only the achievements in progress, and they can be sorted from the easiest to the hardest or the other way round.
                "Show difficulties" picks one or more difficulties, and then all achievements of those are in one list, with their category on every card:
            </p>
            <LevelShot n={10} alt="Achievements tab with only the Legendary difficulty shown" />
            <p className={css.info_text}>
                Once every tier of every achievement is maxed (the Gambling Page ones too, Completionist doesn&apos;t count), I earn <b>The Pantheon</b>, the biggest award of all. It opens with its own ceremony: the 8 categories and the Gambling Page lock into a ring and The Pantheon trophy rises in the middle.
                It gives 163,000 XP (10 levels), the title "The Immortal", the <b>Pantheon set</b> in the Showman tab (a level frame, an emblem, a Prism XP bar and an achievement card, which no skill points can buy) and a small crown on my level button.
                The trophy stands on its own pedestal in the Level tab with the date, when I earned it, and before that, the pedestal shows a dark trophy and how many steps are still missing. When new achievements come, The Pantheon waits until they are maxed as well, and earning it once more gives everything back except its XP, which I already got the first time.            </p>
            <p className={css.info_text}>
                The <b>Stats</b> tab is everything I have played, in numbers. On top, there are my Pick&apos;em score, the won and lost challenges, the win rate, the win streak, the share of my right picks and the number of tournaments and Seasons.
                Below, the <b>Pick&apos;em challenges</b> show my best and worst one, the closest win and the closest miss, all the Pick&apos;em points I earned compared to the needed ones, my longest dry spell and the last 24 challenges as a row of green Ws and red Ls.
                Then the same challenges are split <b>by tier</b> (with the share of my right picks in each tier), <b>by tournament</b> (when I last played each one) and <b>by Season</b>.
                <b>Your picks</b> counts every single pick: how many were right and wrong, my best pick streak and worst cold run, the underdogs, which won for me, the sweeps, comebacks, deciders and Overtime sets of my picks, and how good I am in every format from Best of 1 to Best of 9.
                <b>Teams you picked</b> shows my most reliable team, the one, which let me down most, my nemesis (the team, which beat my picks most often) and my favourite victim, with a list of the teams I picked most.
                <b>Champions &amp; medals</b> counts the different champions, the ones I called right, the titles and medals of every team (and how many of them were Official and Tier 1 titles) and all the host cities.
                At the end, <b>Match moments</b> and <b>Calls, bonuses &amp; perks</b> collect the series, sets, Overtimes and other moments, my bonus points, streak shields and insurances and the XP from boosts.
                <b>Tasks</b> keeps every task I&apos;ve completed: how many of each kind and how much XP they gave, and a list of them, the newest first, with the date, the kind, the task, its difficulty and its XP (it can be filtered by kind and shows more on a click).
                And <b>Your journey</b> shows my days played, Seasons and my first and latest tournament.
            </p>
            <p className={css.info_text}>
                The last tab, <b>Logos</b>, is only there in the Special Mode, and it&apos;s my <b>logo collection</b>. All 64 teams have their own logo, and I can collect every one of them: whenever I pick the right winner of a Grand Final, the logo of the champion is mine, no matter which tournament it was.
                Until then, its banner is grey.
                The number below a banner tells how many times I&apos;ve guessed this champion, and hovering over it shows, in which tournament I did it for the first time.
                The champions in my Hall of Fame count too, even the ones from the time before the collection.
                All 64 logos together have a prize: 64,000 XP and the <b>Collector set</b> with a level frame, a level emblem, an XP bar and the title "The Curator", which no points can buy.
                And I choose myself, which eight teams hang their banners in its level emblem, the Hall of Banners.
                A new logo also gets its own card at the end of the XP summary, like the one of Team Indigo above:
            </p>
            <LevelShot n={23} alt="The Logos tab with 23 of 64 logos collected: the colorful banners of the guessed champions between the grey ones" width="40vw" />
        </section>
        <section>
            <div id="player-profiles" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Profiles and other players</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Once you are logged in to your account, you also have a <b>profile</b>. The round button in the top-right corner (the one with the <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("starting-off")} href='#starting-off'>Settings</a>) takes you there: "My profile" shows it the way everyone else would see it, "Edit my profile" changes it and "All players" opens the Players page.
                It shows your level with the look you wear from the Showman tab, your numbers from the Special Mode and the Gambling Page, your achievements, your logo collection and the trophies of your favourite team:
            </p>
            <PlayerShot n={2} alt="A player's profile: the banner, the picture, the favourite team with its logo, the level, the showcase and the Special Mode numbers" width="30vw" />
            <p className={css.info_text}>
                Further down, everyone can see your <b>logo collection</b>, so the logos of all the champions you picked right (more on it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("levels-explained")} href='#levels-explained'>Levels, XP, Tasks and Achievements</a>), the ones you guessed most often first:
            </p>
            <PlayerShot n={4} alt="The logo collection on a player's profile: the banners of nine champions with the number of right picks" width="30vw" />
            <p className={css.info_text}>
                This is what you can change about it: <br />
                <br />• <b>Name</b>: 3 to 20 letters and numbers, which nobody else has. It&apos;s also the end of the link to your profile
                <br />• <b>Picture</b>: one of the ready ones (all of them are free) or <b>your own picture</b> with up to 8 MB, best 384 x 384 px or bigger. GIFs and animated WebPs with up to 4 MB and 15 seconds work too, and they move on your profile. You choose the part of it you want to show, and it&apos;s there right away
                <br />• <b>Banner</b>: the big scene behind your picture. Here, too, you can take one of the ready ones or upload <b>your own banner</b> with up to 8 MB, best 1536 x 320 px or bigger. It can be animated too, just like the picture. The Players page shows both as a still picture
                <br />• <b>Favourite team</b>: its color goes through the whole profile, the banner with its logo hangs next to your name (you can turn it off), and its trophies get a section of their own
                <br />• <b>Showcase</b>: your proudest trophies, medals and achievements, right under your name
                <br />• <b>Public profile</b>: off at the beginning, so only you can see your profile until you turn it on. Your username for the login, your email, and your name and picture from Google or Discord are never shown to anyone
            </p>
            <PlayerShot n={3} alt="Editing the profile: the name, the Public profile switch, the own picture and the ready pictures" width="30vw" />
            <p className={css.info_text}>
                Everyone with a public profile is on the <b>Players</b> page. It can be sorted by the level, the Seasons, the tournaments, the right picks and the won runs, and a click on a player opens their profile. There are no prizes for the first place, it&apos;s just for fun:
            </p>
            <PlayerShot n={1} alt="The Players page: six players sorted by their level" width="30vw" />
            <p className={css.info_text}>
                The numbers come from everyone&apos;s own save. If a player has impossible numbers, a bad name or a picture or banner which doesn&apos;t belong here, press the <b>Report</b> button on their profile, choose the reason and, if you want, add a few words. You have to be logged in for that, and the player won&apos;t find out who reported them.
            </p>
        </section>
        <section>
            <div id="holidays-explained" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Holidays and seasons</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The website follows the real calendar. Every season (winter, spring, summer and autumn) gives the whole website its own colors, a strip under the header, small decorations in the corners and something falling or floating over the page, like snow, petals, sun sparkles or leaves.
                Everything that falls slowly piles up at the bottom of the screen, and you can play with it: drag through the snow to roll a snowball, stack three of them and you get a snowman. In autumn and during Halloween, the same works with the leaves, and any other pile can be brushed away. Hit something hard with a ball, and it falls apart into everything it was made of. Click a finished snowman and he waves, hops, dances or lifts his hat. To clean up, grab the shovel (or the rake, or the broom), which stands in the pile on the right, and push everything off the screen. Your pile and your snowman stay, even if you close the website, unless <b>Keep the piles</b> is turned off in the Settings. The button <b>Sweep it all away</b> right next to it clears everything at once. <br />
                The Season screen gets a bigger scene of its own, with drifting colors, faint pictures of the season and hills at the bottom. <br />
                During a <b>holiday</b>, its look takes over: Christmas, New Year, Valentine&apos;s Day, Lunar New Year, St. Patrick&apos;s Day, April Fools&apos; Day, Easter, the Sakura Festival, Midsummer and Halloween. Each one runs for a few days or weeks around its date, and Easter and Lunar New Year move with the calendar of the year.
            </p>
            <p className={css.info_text}>
                Every holiday is also a small <b>event</b>. A chip with its name and the days left shows up next to the Season button, and a click on it opens the event: its twist, its quests and my Holiday album. The chip is on the Gambling Page as well, where bets and Extended series have their own version of the twist. The quests for twists and for playing on different days count on both pages, the other ones need the series of the Special Mode.
                The <b>twist</b> sometimes changes a roll during a series, like a gift for one team at Christmas, swapped numbers at New Year, a re-rolled egg at Easter or a breeze during the Sakura Festival, which carries a part of one roll over to the other team. A small tag tells, when it happened. The twists help both sides the same over time, and the results count as always.
                Each event has 3 <b>quests</b> (like playing series, correct picks or upsets during the holiday), which give 350, 500 and 650 XP, and finishing all of them gives 1,200 XP more and the stamp of that holiday in the album. <br />
                The <b>Sakura Festival</b> (April 29 to May 10) also gives me a <b>tree of my own</b>: it stands bare in the event at first and blooms more with every bit of quest progress, until all three quests bring it into full bloom. The one-day quest of the main day, the Full Bloom Day on May 4, hangs lanterns on it. Every year grows a different kind of sakura, and the album keeps each tree next to the stamp of its year, even an unfinished one. From 18:00 to 5:00, the lanterns of the festival light up. <br />
                During Christmas and New Year (December 1 to January 10), the Showman tab has a <b>free gift</b>: a red <b>New Year Hat</b> with white fur for the level button and another one for the big level ring. They need no level and no Showman points, and they go on top of whatever frame or emblem I wear. After the holidays they come off on their own, and the next December they&apos;re back. And in Wendel&apos;s Wonders, Biscuit wears a hat of her own in those weeks. <br />
                The daily streak calendar marks the seasons and the holidays too, also for the months ahead. Both the look and the events can be turned off in the Settings.
            </p>
            <p className={css.info_text}>
                The <b>main day</b> of every holiday (like Christmas Day, New Year&apos;s Day or Halloween) is special: the decorations get much denser, and a greeting welcomes me the first time I open the game that day.
                For the whole day, every XP I earn gets a bonus, whatever it comes from, on the Gambling Page too (from +14% on Valentine&apos;s Day up to +31% on Halloween), which the event chip and the calendar show.
                There is also a fourth, <b>one-day quest</b> (like 5 correct picks or 8 series on that day), which gives 900 XP and its own day stamp. It doesn&apos;t count for the holiday&apos;s own stamp. If I miss a main day, the game tells me the next time I come back. <br />
                Every year&apos;s edition of a holiday can be earned again: the <b>Holiday album</b> keeps a row for every holiday with one stamp per year, each with its year on it and its own mix of pattern and frame (11 patterns and 3 frames, so the same look only comes back after 33 years), and the day stamp of that year sits on its corner like a postmark. The years I played in but didn&apos;t finish stay there too, with an empty, dashed stamp.
            </p>
        </section>
        <section>
            <div id="official-skylines" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Official Skylines</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Remember the dark divider after the 32nd place? The 32 teams below it (places 33-64) don&apos;t just watch the Official: they play the <b>Official Skylines</b>, a Tier 2 tournament with its own number, which starts together with every Official.
                So, together with Official #1, there was also <b>Official Skylines #1</b>. It doesn&apos;t have Swiss Stages or a bracket, but a whole building: <b>8 Floors with 4 teams each</b>, from the golden <b>Penthouse</b> at the top, over Floors 2-7, down to the <b>Ground Floor</b>.
                The teams move into the building by their placements: places 33-36 into the Penthouse, 37-40 into Floor 2 and so on, until places 61-64 on the Ground Floor.
            </p>
            <p className={css.info_text}>
                The Official Skylines is always run by Fivefold, with the look of Official #1, but it is played in the host city of its Official (Budapest for Official #1), the only Tier 2 tournament with a host city.
            </p>
            <p className={css.info_text}>
                The Official Skylines isn&apos;t played all at once, but in three blocks in between the Official: <b>Rounds 1 and 2</b> right after Stage I, <b>Rounds 3 and 4</b> right after Stage II and the <b>Rooftop Final</b> right after Stage III, before the Playoffs of the Official begin.
                So, after the last match of Stage I, the Official takes a short break and the Tournament Intro Screen of the Official Skylines shows up with every Floor and its 4 teams:
            </p>
            <SkyShot n={1} alt="Tournament Intro Screen of Official Skylines #1 with all 8 Floors" />
            <p className={css.info_text}>
                After "Continue", there is the building itself. At the top, the navigation "Official | Official Skylines" lets you switch between both tournaments at any moment (it&apos;s there during the whole Official, also in the Stages), and the vertical navigations on both sides take you to every Round (on the left) and to every Floor (on the right, where the Penthouse is golden).
                Every Floor is a small Double Elimination bracket of its own: two <b>Opening</b> matches (numbered #1 and #2 in the corner of their rectangles, so the order on every Floor is clear), the <b>Winners&apos; Match</b> of both winners and the <b>Losers&apos; Match</b> of both losers, which decide the places 1-4 on that Floor.
                The Penthouse and Floor 2 play <b>Best of 3</b>, all the other Floors play <b>Best of 1</b>. Above the Penthouse, the roof already waits for the Rooftop Final:
            </p>
            <SkyShot n={2} alt="Round 1 of Official Skylines #1 at the top of the building: the roof and the Penthouse" />
            <p className={css.info_text}>
                Each Round starts on the Ground Floor and ends in the Penthouse, so the current match with the yellow glow climbs up the building, floor by floor.
                The match modal tells the Round and the Floor, and since none of these teams had played a single match before, the very first one, Team Azure against Team Royal, was an absolute 50/50:
            </p>
            <SkyShot n={3} alt="Match modal of the first Opening Match on the Ground Floor" width="35vw" />
            <p className={css.info_text}>
                And here comes the most important rule of the Official Skylines, the <b>elevator</b>. Once a Floor is done, its 1st place goes <b>up 2 Floors</b>, the 2nd place <b>up 1 Floor</b>, the 3rd place <b>down 1 Floor</b> and the 4th place <b>down 2 Floors</b>.
                Nobody can go higher than the Penthouse or lower than the Ground Floor, so at the top and at the bottom of the building, the moves are a bit shorter, but every Floor always has its 4 teams for the next Round.
                On the Ground Floor, Team Blush beat Team Jade 13-4 and Team Royal 13-10 in the Winners&apos; Match, so it was the first one to take the elevator 2 Floors up:
            </p>
            <SkyShot n={4} alt="The finished Ground Floor in Round 1" />
            <p className={css.info_text}>
                Since the Official Skylines is a part of the Official, its series screen is the one of the Official, with the same scoreboard, the same badges and the same "GG!". But it has a twist: the series is played <b>on its Floor</b>.
                With the "Series opening" setting on, the series starts with an elevator ride: the floors of the building rush past, until the elevator stops on the Floor of the match, which lights up yellow, and the match and both teams show up on it.
                In the middle, instead of the trophy, there is the plate of the Floor ("G" for the Ground Floor, the number of a Floor or the golden "PH" for the Penthouse). These are from the very first match, on the Ground Floor:
            </p>
            <SkyShot n={17} alt="The elevator ride of the series opening, on the way to the Ground Floor" />
            <SkyShot n={18} alt="The series opening has arrived on the Ground Floor: Team Azure against Team Royal" />
            <p className={css.info_text}>
                On the series screen, the scoreboard stands inside a slice of the building: the Floor with its ledges above and below, the walls on both sides and the same yellow glow, which the current Floor has in the building.
                In the Penthouse, the ledges are golden, and the plate in the middle tells the Floor all the time:
            </p>
            <SkyShot n={19} alt="The series screen of an Opening Match on the Ground Floor" />
            <p className={css.info_text}>
                And the Momentum Streak is an elevator floor display here: from 5 rounds in a row on, a small display below the score shows the count with an arrow riding up, and every new round rolls the number up, like a floor.
                From 7 on, the digits turn red, and from 10 on, they turn green, the display gets a golden frame and two arrows ride up. (The Official itself keeps its "Streak" badge with the flame.)
            </p>
            <p className={css.info_text}>
                The Detailed Match Results of a Skylines match look the same way: the plate of the Floor stands next to the name of the match, the scoreboard of the set stands in its slice of the building, and every round below it is a Floor of its own, with the elevator display for the Momentum Streak.
                Only the round, which decided the set, glows yellow, like the current Floor in the building. Here is the first set of the Opening Match #1 in the Penthouse in Round 1, which Team Amber won 13:10 against Team Emerald (Team Emerald then turned the match around and won it 2:1):
            </p>
            <SkyShot n={24} alt="Detailed Match Results of a Penthouse match of Official Skylines #1, with the plate of the Floor and every round as a Floor" />
            <p className={css.info_text}>
                And when the match is over, both teams show right away where they go next, with a small elevator car next to it. After an Opening Match, it&apos;s the Winners&apos; Match and the Losers&apos; Match, after the Winners&apos; Match and the Losers&apos; Match, it&apos;s the elevator:
                green arrows go up (two of them for two Floors), red ones go down, and after Round 4, the best teams of the Penthouse go "Up to the Rooftop":
            </p>
            <SkyShot n={20} alt="After the Opening Match: Team Royal goes to the Winners' Match, Team Azure to the Losers' Match" />
            <SkyShot n={21} alt="After the Winners' Match on the Ground Floor: Team Royal goes up to Floor 7, Team Blush up to Floor 6" />
            <p className={css.info_text}>
                Once the whole Round is played, every team shows its move next to its circle (one arrow for a Floor, two arrows for two Floors) and the elevator shaft on the right side of the building shows who leaves each Floor and where to.
                Team Seafoam, which started on Floor 2 (the 40th place of the Leaderboard), won both of its matches 2:0 and went straight up into the Penthouse, while the Penthouse&apos;s Team Sapphire and Team Amber went down:
            </p>
            <SkyShot n={5} alt="The finished Round 1 with the moves of every team" />
            <SkyShot n={6} alt="Round 2: Team Seafoam and Team Apricot in the Penthouse" />
            <p className={css.info_text}>
                Right after Round 2, a notification tells that Stage II of the Official starts now, and the Official goes on, as if nothing has happened. After Stage II, Rounds 3 and 4 follow the same way.
            </p>
            <p className={css.info_text}>
                And the story of my Official Skylines #1 is the one of Team Sand. It started on Floor 2 and lost both of its matches in Round 1, so it went 2 Floors down to Floor 4.
                In Round 2, it lost only the Winners&apos; Match there and went 1 Floor up, in Round 3, it won the whole Floor 3 and went 2 Floors up, right into the Penthouse.
                Team Seafoam, on the other hand, stayed in the Penthouse until Round 4, where it lost both of its matches and fell down to Floor 3.
                After Round 4, the 4 teams of the Penthouse climb up to the roof and play the <b>Rooftop Final</b>: the Semifinals (#1 against #4 and #2 against #3 of the Penthouse) and the Third Place Decider are <b>Best of 3</b>, the Grand Final is <b>Best of 5</b>:
            </p>
            <SkyShot n={7} alt="The Rooftop Final of Official Skylines #1 before the Semifinals" />
            <p className={css.info_text}>
                Team Apricot, which started on Floor 3 as the 44th team of the Leaderboard, beat Team Ivory 2:0 in the Semifinal, and Team Sand beat Team Forest 2:0. So, the Grand Final was Team Apricot against Team Sand, and the prediction was clearly on the side of Team Apricot:
            </p>
            <SkyShot n={8} alt="Match modal of the Rooftop Grand Final: Team Apricot against Team Sand, a Bo5" width="35vw" />
            <p className={css.info_text}>
                On the roof, the elevator ride of the series opening goes all the way up, to the open sky, and the scoreboard stands on the roof itself: with the railing on top, the golden glow of the roof and the golden "RF" plate in the middle:
            </p>
            <SkyShot n={22} alt="The series opening of the Rooftop Grand Final under the open sky" />
            <SkyShot n={23} alt="The series screen of the Rooftop Grand Final with the railing on top" />
            <p className={css.info_text}>
                But Team Sand won it 3:2, from Floor 4 to the top of the building in two Rounds. Team Ivory took the Third Place 2:0 against Team Forest.
                The Official Skylines is a Tier 2 tournament, so the Winners&apos; Screen has neither quotes nor a trophy and the winner gets a <PlaceMedal place={1} size="1.15em" />:
            </p>
            <SkyShot n={9} alt="Winners' screen of Official Skylines #1" width="28vw" />
            <p className={css.info_text}>
                The Official Skylines has its own Pick&apos;em challenge as well. While it is played, the needed Pick&apos;em points in the top-right corner are the ones of the Official Skylines, and its Pick&apos;em summary counts every Round on its own and then the Rooftop Final.
                The skills work here as well, but on their own: the fewer needed Pick&apos;em points are cut from the needed points of the Official Skylines, and it has its own Pick&apos;em Insurances and its own bonus points, so whatever I use in the Official Skylines doesn&apos;t take anything away from the Official, and the other way around.
                This one, I won: 133 out of 119 needed Pick&apos;em points.
            </p>
            <SkyShot n={10} alt="Pick'em summary of Official Skylines #1" width="30vw" />
            <p className={css.info_text}>
                "To the bracket" shows the finished building one more time, and "Proceed" there takes me back to the Official, right into its Playoffs:
            </p>
            <SkyShot n={11} alt="The finished Official Skylines #1 with the Proceed button" />
            <p className={css.info_text}>
                The Leaderboard points of the Official Skylines are counted the same way as everywhere else: the higher the Floor, the more a match is worth, and the Rooftop Final is worth the most. That&apos;s why, in the Leaderboard after Official #1, Team Apricot went 27 places up to the 17th place with 86 more points.
            </p>
        </section>
        <section>
            <div id="what-happens" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>What happens next?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>After that, you can proceed with further matches. When all the match-ups in Stage I are finished, only 8 teams are left. After the first two Rounds of the{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("official-skylines")} href='#official-skylines'>Official Skylines</a>, they qualify into Stage II and build with auto-qualifiers match-ups for 0:0 net but already in Stage II:</p>
            <div className={css.image_container}>
                <img src={stageTwoQualifiersImg} alt="The green corner of Stage I zoomed in: the teams with 3:0, 3:1 and 3:2 qualify for Stage II" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={stageTwoImg} alt="First look of Stage II of Official #1, the first match glowing yellow" className={css.image} style={{ width: '33vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (There is a navigation menu in top left corner, where you can also see Stage III and Playoffs, once you finish Stage II)
                </span>
            </div>
            <p className={css.info_text}>And so you can proceed from Stage II to Stage III and from Stage III to Playoffs (with Rounds 3 and 4 and the Rooftop Final of the Official Skylines in between):</p>
            <div className={css.image_container}>
                <img src={playoffsQualifiersImg} alt="The green corner of Stage III zoomed in: the teams with 3 wins qualify for the Playoffs" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
            <div className={css.image_container}>
                <img src={playoffsImg} alt="First look of the Playoffs of Official #1 before the Quarterfinals" className={css.image} style={{ width: '39vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>As I mentioned above, the Quarterfinals are <b>BO5</b>, Semifinals and Third Place Decider are <b>BO7</b>, and the Grand Final is <b>BO9</b>.</p>
            <p className={css.info_text}>
                Playoffs are single-elimination stage, which means that once a team loses a series, it flies out of the tournament directly. By the time we reach Grand Final, there should be only two teams left:
            </p>
            <div className={css.image_container}>
                <img src={grandFinalistsImg} alt="The Playoffs before the Grand Final: Team Indigo against Team Blue, and Team Navy against Team Lime in the Third Place Decider" className={css.image} style={{ width: '39vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                In a BO9 will be decided the winner of the tournament. And once the winner of the Grand Final is determined, we are directly redirected to winner&apos;s screen, where the first 4 places of the tournament show up one by one: at first the Fourth Place, then the Third Place, the Runner-Up and at the very end, the Winner. Every place rises with its own little celebration: blue embers for the Fourth Place, bronze sparkles for the Third Place, silver rays for the Runner-Up and golden rays, fireworks and confetti all over the screen for the Winner:
            </p>
            <div className={css.image_container}>
                <img src={winnersScreenImg} alt="Team Indigo as Winner, Team Blue as Runner-up, Team Lime as Third Place, Team Navy as Fourth Place" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                Every team stands on its own metal column (gold, silver, bronze and steel blue) with its medal hanging right below its circle, and its quote is written on a small plaque under its place. The winner holds its trophy right behind itself.
            </p>
            <p className={css.info_text}>
                While the Winner rises, two big banners with the logo of the champion roll down on both sides of the podium (on small screens, there is one small banner next to it instead).
            </p>
            <p className={css.info_text}>
                After clicking "Proceed", we are redirected to the Pick&apos;em summary. On top, it shows how many matches I guessed in the whole tournament, and below that, every Stage and round gets its own card with the guessed matches and a bar (green, if I guessed all of them, red, if I guessed only a quarter or less). A single match, like the Grand Final, gets a card only if I guessed it.
                <br />Below the cards, it shows where my Pick&apos;em points came from: correct picks, won sets in lost picks and, if I have any, Pick&apos;em Insurance and bonus skills (every used skill gets its own small tag right below).
                <br />At the end, the needed and the achieved Pick&apos;em points stand next to each other. The achieved ones count up, and the bar below them fills up at the same time, up to the mark of the needed points. It turns green or red, and it says how far I was over or short of them, before the final "You Won!" or "You Lost!":
            </p>
            <div className={css.image_container}>
                <img src={pickemSummaryImg} alt="Pick'em summary of Official #1: 207 out of 247 needed Pick'em points, You Lost!" className={css.image} style={{ width: '30vw', height: 'auto' }} />
            </div>
        </section>
        <section>
            <div id="finale" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Finale? Or not?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>Afterwards you can click on "To the bracket" button to see the full results of the tournament or just go to somewhere (yellow button redirects, all three buttons clear the tournament results, except the points and placing and redirect to somewhere else in the website). I click "To the bracket" button and I'm getting indeed redirected to the playoffs results (the XP summary of the Official #1 waits for the next button, which leaves the tournament, see{" "}
                <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("levels-explained")} href='#levels-explained'>Levels, XP, Tasks and Achievements</a>
                ):</p>
            <div className={css.image_container}>
                <img src={playoffsResultsAndTournamentFinished} alt="Playoffs Results and Finished Tournament Results" className={css.image} style={{ width: '39vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                The Needed Pick&apos;em points are gone now, and right below the title, there are five buttons instead, which explain by themselves, what they do. Also, in the Header, we can open the updated Leaderboard:
            </p>
            <div className={css.image_container}>
                <img src={updatedLeaderboard} alt="Updated Leaderboard with the changes of Official #1" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                    (The trophy icon resembles each Official win for the teams, the medals are understandable, what they resemble)
                </span>
            </div>
            <p className={css.info_text}>
                Right after a tournament, the Leaderboard also shows what this tournament has changed. The green or red number with the double arrow tells how many places a team went up or down,
                and the green or red points right after the team name tell how many points it gained or lost in this tournament.
                For the Top 10, the places are shown right before the placement, and for all the other teams, right before the team circle. <br />
                For example, Team Indigo went from the 10th place right up to the 1st one (9 places up), gaining 331 points along the way, and Team Salmon, which started all the way down in Stage I and made it to the Quarterfinals, went from the 26th place to the 6th one (20 places up, +82 points).
                If a team&apos;s points or place didn&apos;t change, nothing is shown for that part. <br />
                These changes are always only from the last finished tournament: they stay in the Leaderboard until the next tournament starts, and once that one is finished, its own changes replace them.
                If you sort the Leaderboard by something else than points, the change of places moves next to the "Original ranking", because it always belongs to the ranking by points.
            </p>
            <p className={css.info_text}>
                Then, I clicked "Back to the start of Special Mode" and got redirected to Intro Page again. Official #1 has closed my Season 1, so the "Next up" card already shows the first event of Season 2, the PEM Berlin Small #1:
            </p>
            <div className={css.image_container}>
                <img src={introImgTwo} alt="The start page after Official #1 with the Next up card of Season 2" className={css.image} style={{ width: '34vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                Here, I can finally go to Hall of Fame and see something:
            </p>
            <div className={css.image_container}>
                <img src={hallOfFameWithOfficialOne} alt="Hall of Fame after Official #1: the upcoming events of Season 2, the Season 1 pillar, Official #1 and Official Skylines #1" className={css.image} style={{ width: '34vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                Hall of Fame has stored the very first played Tournaments: the Official #1 card and the Official Skylines #1 card right next to it (a newer card always stands further left, and the Official Skylines was finished before the Playoffs of the Official).
                Right before them, there is the pillar of Season 1, which is over now, with its Season Champion and the "Season summary" button, and further left, the cards of every event of Season 2, which is still ahead: the PEM Berlin Small #1 with its invited teams and all the other ones with their predicted teams (more on it in <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={scrollToAnchor("seasons-hall", "seasons")} href='?page=seasons#seasons-hall'>Seasons in the Hall of Fame</a>).
                Every card has the tier of the tournament, the day, when it ended, its name with the trophy (or the medal) and its host city, then the result of its Pick&apos;em challenge and the champion with the rest of the top 4.
                The border glows green for a won Pick&apos;em challenge and red for a lost one, but the Official always glows golden, has a dark card and the "OFFICIAL" ribbon in its corner. The stats below the title changed too: 1 Pick&apos;em challenge won, 1 lost, and the Pick&apos;em score of -26 (-40 from the Official and +14 from the Official Skylines). This way, any played tournament will be stored here.
            </p>
            <p className={css.info_text}>
                Here is how it looks after many more tournaments. The cards can be scrolled with the mouse wheel or dragged sideways:
            </p>
            <HallShot n={1} alt="The Hall of Fame with the Season 2 pillar, the upcoming Official #2 and many played cards" />
            <HallShot n={2} alt="The oldest cards at the end of the Hall of Fame, with the Season 1 pillar and the golden Official #1 card" />
            <p className={css.info_text}>
                When I click a card, everything around it fades away, and the card turns into the head of the summary: its name, trophy, host city and Pick&apos;em result fly right into their new places:
            </p>
            <HallShot n={3} alt="Everything around the clicked Esports World Cup card fading away" />
            <HallShot n={4} alt="The card turning into the head of the summary" />
            <HallShot n={5} alt="The head of the Esports World Cup summary" />
            <p className={css.info_text}>
                While scrolling down, the head gets smaller and spreads over the whole width, so it stays at the top as the second header of the summary. The tabs of the Groups join it right below:
            </p>
            <HallShot n={6} alt="The head of the summary spreading over the whole width" />
            <HallShot n={7} alt="The second header with the Group tabs right below it" />
            <p className={css.info_text}>
                "Back to Hall of Fame" plays it all backwards: the head turns back into its card, and the other cards show up around it again.
                (If you prefer the old look, the "Classic Hall of Fame cards" and "Classic Hall of Fame summaries" settings bring it back.)
            </p>
            <HallShot n={8} alt="The head of the summary turning back into its card" />
            <p className={css.info_text}>
                Here is the full look of the Official #1 summary: first the teams of every Stage, then the whole Stage I, all teams to Stage II, the whole Stage II, all teams to Stage III, the whole Stage III, all teams to Playoffs and the Playoffs, and at the end the Podium, the 5th-8th places and a link to the summary of the Official Skylines (every match in there can be clicked and opened, just like during the tournament):
            </p>
            <div className={css.image_container} style={{ gap: 24 }}>
                <img src={hallOfFameOfficialOnePartOne} alt="Hall of Fame, Official #1: the challenge result and the teams of every Stage" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartTwo} alt="Hall of Fame, Official #1: the whole Stage I" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartThree} alt="Hall of Fame, Official #1: all teams to Stage II and Stage II" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartFour} alt="Hall of Fame, Official #1: all teams to Stage III and Stage III" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartFive} alt="Hall of Fame, Official #1: all teams to Playoffs and the start of the Playoffs bracket" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartSix} alt="Hall of Fame, Official #1: the whole Playoffs bracket with the Third Place Decider" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartSeven} alt="Hall of Fame, Official #1: the podium" className={css.image} style={{ width: '34vw', height: 'auto' }} />
                <img src={hallOfFameOfficialOnePartEight} alt="Hall of Fame, Official #1: the end of the podium, 5th-8th places and the link to the Official Skylines" className={css.image} style={{ width: '34vw', height: 'auto' }} />
            </div>
            <p className={css.info_text}>
                The Official Skylines has its own card as you have seen. Its summary starts with all 32 teams, then comes the whole building, where the navigation lets me look at every Round and the Rooftop Final (and it stays below the title, while scrolling down).
                At the end, there are the podium and the places 5-12, which are the Floors 2 and 3 after Round 4, and a link to the summary of the Official, which was played at the same time:
            </p>
            <SkyShot n={12} alt="Hall of Fame, Official Skylines #1: all teams and the Rooftop Final" />
            <SkyShot n={13} alt="Hall of Fame, Official Skylines #1: Round 1 of the building" />
            <SkyShot n={16} alt="Hall of Fame, Official Skylines #1: the places 5-12 and the link to Official #1" />
            <p className={css.info_text}>
                Afterwards, I could go try out new tournaments, which I'm explaining in the further tabs. But here, I decided to go onto the second tournament:
            </p>
            <div className={css.image_container}>
                <img src={tournamentIntroScreenImgTwo} alt="Tournament Intro Screen of PEM Cologne Official #2" className={css.image} style={{ width: '35vw', height: 'auto' }} />
            </div>
        </section>
    </>
);

const PEM_SMALL_IMAGES = import.meta.glob("../../../assets/images/pem-small-*.webp", { eager: true, import: "default" });
const pemImg = (n) => PEM_SMALL_IMAGES[`../../../assets/images/pem-small-${String(n).padStart(2, "0")}.webp`];

const PEM_BIG_IMAGES = import.meta.glob("../../../assets/images/pem-big-*.webp", { eager: true, import: "default" });
const pemBigImg = (n) => PEM_BIG_IMAGES[`../../../assets/images/pem-big-${String(n).padStart(2, "0")}.webp`];

const PemShot = ({ n, src, alt, width = "34vw", caption }) => (
    <div className={css.image_container}>
        <img src={src ?? pemImg(n)} alt={alt} data-caption={typeof caption === "string" ? caption : undefined} className={css.image} style={{ width, height: "auto" }} />
        {caption && (
            <span className={css.info_text} style={{ fontStyle: 'italic', color: 'black' }}>
                {caption}
            </span>
        )}
    </div>
);

const InfoLink = ({ onClick, href, children }) => (
    <a style={{ color: 'Highlight', fontStyle: 'italic' }} onClick={onClick} href={href}>
        {children}
    </a>
);

const PemSmallSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="pem-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Three tournaments in one</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                <b>Pro Extreme Masters Small Tournament</b> (PEM Small Tournament) is played in every second Season: it takes turns with its twin, the{" "}
                <InfoLink onClick={scrollToAnchor("masters-nightfall", "masters")} href="?page=masters#masters-nightfall">Nightfall Masters</InfoLink>.
                Unlike Official, it is not one tournament but three, played one after another: <br />
                • <b>PEM Small Tournament Qualifier</b> (Qualifier) <br />
                • <b>Champions Series Tour</b> (Tier 2) <br />
                • <b>PEM Small Tournament</b> itself, the main event (Tier 1)
            </p>
            <p className={css.info_text}>
                Every PEM Small Tournament is played in one of its 12 cities (from Rio de Janeiro and Berlin to Sydney, Bangkok and Hong Kong), and its Qualifier already shows the city of its main event (see "Host cities" in the Official tab).
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                All the teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>): <br />
                • Top 1-12 → Autoqualify to the <b>main event</b> <br />
                • Top 13-44 → Play in the <b>Qualifier</b> for the 4 remaining places of the main event <br />
                • Top 45-64 → Play in the <b>Champions Series Tour</b>
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                Once the last match of the Qualifier or the Champions Series Tour is played, the "Proceed" button above the bracket starts the next tournament right away.
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                Everything about how a match itself is played (the match modal, the series screen, Overtimes, the tiebreaker, Pick&apos;em points and so on) works exactly like in Official, so I won&apos;t repeat it here.
                If you haven&apos;t read it yet, start with{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                in the Official tab. Here, I will rather tell you about my very first <b>PEM Berlin Small #1</b>, the first event of my Season 2, which I played right after{" "}
                <InfoLink onClick={scrollToAnchor("finale", "official")} href="?page=official#finale">Official #1</InfoLink>.
            </p>
        </section>
        <section>
            <div id="pem-qualifier" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PEM Small Tournament Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After clicking "Start Game", I don&apos;t land in the main event, but in its Qualifier first. The Tournament Intro Screen already shows the difference:
                instead of Stages, there are <b>Group A</b> and <b>Group B</b> with 16 teams each, and a dark "Qualifier" badge above the title.
                The 32 teams (places 13-44) were dealt into the Groups one by one by their placements: 13th to Group A, 14th to Group B, 15th to Group A and so on, so both Groups are equally strong.
            </p>
            <PemShot n={2} alt="Tournament Intro Screen of the Qualifier with Group A and Group B" />
            <p className={css.info_text}>
                After "Continue", every Group is its own <b>Double Elimination</b> bracket. Above, there is the <b>Upper Bracket</b>: Opening Round, Upper Quarterfinals, Upper Semifinals and the Upper Final.
                Below, there is the <b>Lower Bracket</b>, where every team lands after its first loss: Lower Rounds 1, 2 and 3, Lower Semifinals, Lower Final and, at the very end, the <b>Consolidation Final</b>.
                A second loss and a team flies out of the Qualifier.
            </p>
            <PemShot n={3} alt="Group A of the Qualifier: the Upper Bracket" />
            <PemShot
                n={4}
                alt="Group A of the Qualifier: the Lower Bracket down to the Consolidation Final"
                caption="(The small team circles in the TBD slots show which two teams the winner or the loser will come from)"
            />
            <p className={css.info_text}>
                Only the <b>2 best teams of every Group</b> qualify: the winner of the Upper Final and the winner of the Consolidation Final (the Lower Bracket&apos;s winner against the loser of the Upper Final).
                That&apos;s why the Upper Final and the Consolidation Final are <b>Best of 5</b>, all the other matches are <b>Best of 3</b>. There are no Bo1s here at all.
            </p>
            <p className={css.info_text}>
                With the "Group A" / "Group B" tabs at the top, I can switch between both brackets. Every Group has its own current match with the yellow glow,
                so I can decide by myself, which Group I continue with.
                The match modal looks as usual, it only tells the Group and the round now:
            </p>
            <PemShot n={5} alt="Match modal of an Opening Round in Group A" width="35vw" height="27vh" />
            <p className={css.info_text}>
                And here comes the first big difference to Official: the series screen. The PEM Tournaments have their own <b>broadcast HUD</b>, a blue one, made after the scoreboards of big LAN tournaments.
                If the "Series opening" setting is on, every series starts with a short intro: a blue band with the PEM trophy, the tournament, the match and both teams:
            </p>
            <PemShot n={37} alt="Series opening of the first Qualifier match: Team White against Team Peach" />
            <p className={css.info_text}>
                Then the HUD slides in. At the top, there is the set history of the series (the current set has a pulsing red dot), and below it, a strip with the tournament and its number on the left, the trophy in the middle and the stage and the match on the right.
                The bar itself has the team circles at both ends, a small grey square for every set a team needs (it lights up white, once that set is taken), the mini-round squares, the big round scores with a bar in the team&apos;s color below them and, in the middle, the current round and the half.
                The team names are below the bar. And as soon as a team wins 5 rounds in a row, its Momentum Streak shows up: the bar under its score turns into a meter, which fills up in orange with a light running along it, and a small "5 IN A ROW" tab hangs below it. From 7 rounds in a row on, the tab starts to glow, and from 10 on, it takes the color of the team and the light runs faster. A small badge marks my picked team, here, it&apos;s Team White:
            </p>
            <PemShot n={38} alt="The PEM HUD at 0-5: the strip, the set history, the bar and the Momentum Streak of Team Peach" />
            <p className={css.info_text}>
                The play-by-play notifications don&apos;t come from the top anymore. In every broadcast HUD, they slide in as a lower third in the style of the HUD, at the same place as on its real broadcast: here, in the PEM HUD, at the bottom in the middle:
            </p>
            <PemShot n={6} alt="Series screen of a Qualifier match with the PEM HUD and a lower third notification" width="34vw" caption='(The Qualifier, the Group and the match are written in the strip on the right now)' />
            <p className={css.info_text}>
                One round away from the set, the middle of the bar turns red with "SET POINT" (or "MATCH POINT", if it&apos;s the last set a team needs) and the whole bar pulses in red:
            </p>
            <PemShot n={39} alt="SET POINT for Team Peach at 11-12" />
            <p className={css.info_text}>
                At 12-12, slanted blue blades slam over the bar from above and below, close into a band and announce the Overtime. Once the Overtime runs, the box below the middle tells, which Overtime it is and how many rounds a team needs. The same band comes back between the sets with the result of the set:
            </p>
            <PemShot n={40} alt="The Overtime band at 12-12" />
            <PemShot n={41} alt="The PEM HUD in the Overtime with the OVERTIME | First to 16 box" />
            <PemShot n={42} alt="The band between the sets: Set 1 to Team Peach 13-16, Set 2 next" />
            <p className={css.info_text}>
                And when the series is over, the middle turns into a "GG" in the color of the winner, the winner&apos;s half lights up with rays and confetti and its name gets a crown, while the loser&apos;s half fades:
            </p>
            <PemShot n={43} alt="GG: Team Peach wins the series 2-0" />
            <p className={css.info_text}>
                Penalties and the Extended Rounds have the same look: during the Penalties, the mini-round squares turn into the shots of both teams, which light up one by one as they are taken, and the Extended Rounds comparison opens in the colors of the HUD.
                The main event and the PEM Big Tournament use this HUD as well, only with their own trophies in the middle of the strip. And the Detailed Match Breakdown of a PEM match shows every round in this HUD too.
            </p>
            <p className={css.info_text}>
                The Extended Rounds are compared on a crystal with six sides, and every one of them takes on the color of the team, which won that Extended Round:
            </p>
            <PemShot n={50} alt="The Extended Rounds comparison in PEM Berlin Small" />
            <p className={css.info_text}>
                In my Qualifier, Team Green and Team Lavender won their Upper Finals (Team Green only 3:2 against Team Beige, Team Lavender 3:0 against Team Pink), while Team Khaki and Team Red went the long way and won the Consolidation Finals. Team Khaki lost its Upper Quarterfinal against Team Beige and then won five Lower Bracket matches in a row, the last one 3:1 against that same Team Beige.
                And Team Seafoam, which was too low in the Leaderboard to even play in Official #1, didn&apos;t make it through the Qualifier either: 0:2 against Team Ruby and 0:2 against Team Black.
                Once the last match is played, instead of a podium, there&apos;s a screen with the 4 qualifiers and the round they qualified through:
            </p>
            <PemShot n={7} alt="The 4 qualifiers of PEM Berlin Small #1" />
            <p className={css.info_text}>
                "Proceed" leads to the Pick&apos;em summary as always, but this one counts the guessed matches of every round of the Qualifier. This time, I lost it with 128 out of 181 needed Pick&apos;em points:
            </p>
            <PemShot n={8} alt="Pick'em summary of the Qualifier" />
            <p className={css.info_text}>
                There are no "Back to the start of Special Mode" buttons here, because it&apos;s not over yet. With "To the bracket" I can look at the finished brackets one more time,
                and "Proceed" (here or next to the bracket) takes me to the next tournament:
            </p>
            <PemShot n={9} alt="Finished Qualifier bracket with the Proceed button" />
        </section>
        <section>
            <div id="pem-cst" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Champions Series Tour</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second tournament is the <b>Champions Series Tour</b>, a Tier 2 tournament of its own with its own number (Champions Series Tour #1).
                It&apos;s for the 20 lowest placed teams (places 45-64), which had no chance to get into the main event, but they still play for their own title and medals.
                They are dealt into <b>Groups A–D</b> (5 teams each) the same way as in the Qualifier:
            </p>
            <PemShot n={10} alt="Tournament Intro Screen of the Champions Series Tour with Groups A to D" />
            <p className={css.info_text}>
                This time, there are no brackets but <b>Round-Robin Groups</b>: every team plays every other team of its Group exactly once, so 4 matches per team and 10 matches per Group, all of them <b>Best of 1</b>.
                All four Groups are on one screen, each with its table and its matches below. And again, every Group has its own current match.
            </p>
            <PemShot n={11} alt="Group Stage of the Champions Series Tour before the first match" />
            <PemShot n={12} alt="Match modal of a Champions Series Tour Group Stage match" width="35vw" height="27vh" />
            <p className={css.info_text}>
                The Champions Series Tour doesn&apos;t use the blue PEM HUD, but a HUD of its own: a dark, angular one with a red "LIVE" tag, made after the broadcasts of a big Tier 2 series.
                Its series opening shows the tournament, the match and both teams in slanted tiles:
            </p>
            <PemShot n={44} alt="Series opening of the first Champions Series Tour match: Team Ivory against Team Azure" />
            <p className={css.info_text}>
                The team names are at both outer ends of the bar, the circles sit right next to the scores, and in the middle, there is the round "of 24" (or "of 30" in the Overtime and so on).
                Below the bar, there are three slanted tabs: the mini-round pips of each team and the half in the middle. Every time a team wins a round, "TEAM WON THE ROUND" slides out of its logo tile over its name and slides back in a moment later:
            </p>
            <PemShot n={45} alt="IVORY WON THE ROUND slides out of the logo tile of Team Ivory" />
            <p className={css.info_text}>
                A Momentum Streak of 5 or more shows up as a slanted speed tag with the count right next to the team name, on the side of its logo, with speed lines running through it. It&apos;s orange from 5 rounds in a row on, red from 7 on and white-hot, with even faster lines, from 10 on. One round before the end, the middle tab turns red with "MATCH POINT" (or "SET POINT") and a red frame pulses around the bar:
            </p>
            <PemShot n={46} alt="Team Ivory on a Momentum Streak of 5" />
            <PemShot n={47} alt="MATCH POINT for Team Azure at 11-12" />
            <p className={css.info_text}>
                At 12-12, the bar turns into an orange Overtime card, which then shrinks into the middle tab below the bar: "OVERTIME · FIRST TO 16":
            </p>
            <PemShot n={48} alt="The Overtime card at 12-12" />
            <PemShot n={49} alt="The Champions Series Tour HUD in the Overtime with the OVERTIME · FIRST TO 16 tab" />
            <p className={css.info_text}>
                In the Playoffs, somebody has to win, so a set can go all the way to the Extended Rounds there. Every won one fills an octagon on the way of the team to the big one in the middle:
            </p>
            <PemShot n={51} alt="The Extended Rounds comparison in Champions Series Tour" />
            <p className={css.info_text}>
                And here is the one thing that only exists in the Champions Series Tour: a match <b>can end in a tie</b>.
                If the score is 12-12 after the regulation and the first Overtime ends 3-3 as well, so 15-15, nobody wins and the match is over.
                In my very first match of the Champions Series Tour, Team Ivory and Team Azure did exactly that, so instead of a winner, the HUD says "DRAW" and "SERIES DRAWN" and none of the sides fades out:
            </p>
            <PemShot n={13} alt="DRAW at 15-15 in the Champions Series Tour HUD" />
            <p className={css.info_text}>
                A tie gives no Pick&apos;em points, no matter which team I picked. The Leaderboard points can still move a bit: the favourite loses a few points to the underdog, because a draw against a weaker team is not a good result
                (see{" "}
                <InfoLink onClick={scrollToAnchor("leaderboard-explained", "official")} href="?page=official#leaderboard-explained">Leaderboard format and points system</InfoLink>
                ).
            </p>
            <PemShot n={14} alt="Match modal of the 15-15 tie" width="35vw" height="27vh" caption="(Team Ivory and Team Azure both had exactly 1,050 points, so the tie didn't move any points)" />
            <p className={css.info_text}>
                The tables are sorted by points: <b>a win gives 3 points, a tie 1 point</b>. If teams have the same points, the round difference (RD, won minus lost rounds) decides, then the rounds won and then the match between those two teams.
                Columns: M = matches played, W = wins, T = ties, L = losses, P = points. Once all 40 matches are played, the <b>top 2 of every Group</b> (with a green check mark) go to the Playoffs:
            </p>
            <PemShot
                n={15}
                alt="Finished Group Stage of the Champions Series Tour"
                caption="(Team Moss and Team Blush both had 6 points in Group B, but Team Moss had the better round difference: +5 against -8)"
            />
            <p className={css.info_text}>
                The Playoffs are a classic 8-team bracket: every Group winner meets a second-placed team of another Group in the Quarterfinals.
                Quarterfinals, Semifinals and the Third Place Decider are <b>Best of 3</b>, the Grand Final is <b>Best of 5</b>. With the navigation in the top left corner I can still look at the Group Stage.
            </p>
            <PemShot n={16} alt="Champions Series Tour Playoffs before the Quarterfinals" />
            <p className={css.info_text}>
                Team Jade, the only team besides Team Frost which didn&apos;t lose a single Group Stage match, beat Team Moss 2:1 and Team Raspberry 2:0 and won the Grand Final 3:1 against Team Charcoal. Team Frost, the only team with four wins out of four, flew out in the Quarterfinals against Team Ivory, which then took the Third Place:
            </p>
            <PemShot n={17} alt="Winners' screen of Champions Series Tour #1" width="28vw" />
            <p className={css.info_text}>
                After the Pick&apos;em summary, the finished bracket has a "Proceed" button again, which starts the last and biggest tournament:
            </p>
            <PemShot n={18} alt="Finished Champions Series Tour Playoffs with the Proceed button" />
        </section>
        <section>
            <div id="pem-main-event" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PEM Small Tournament</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Finally, the <b>main event</b>. Its Tournament Intro Screen shows all 16 teams: the 12 autoqualified ones (places 1-12) and the 4 teams from the Qualifier, which <b>glow golden</b>,
                so I always know who came from below. Then, the 16 teams are dealt into <b>Group A</b> and <b>Group B</b> (8 teams each):
            </p>
            <PemShot n={19} alt="Tournament Intro Screen of the main event, the Qualifier teams glowing" />
            <p className={css.info_text}>
                Every Group is a <b>Double Elimination</b> bracket again, but a smaller one than in the Qualifier: Opening Round, Upper Semifinals and Upper Final above, Lower Round 1, Lower Semifinals and Lower Final below.
                The Upper Final and the Lower Final are <b>Best of 5</b>, everything else <b>Best of 3</b>.
            </p>
            <PemShot n={20} alt="Group A of the main event before the first match" />
            <p className={css.info_text}>
                This time, a Group doesn&apos;t end with a Consolidation Final. <b>Three teams of every Group</b> go to the Playoffs instead: both Upper Finalists and the winner of the Lower Final.
                This time, none of the four teams from the Qualifier made it: Team Red and Team Lavender lost both of their matches, Team Green beat Team Cyan in the Lower Bracket and then lost to Team Lime,
                and Team Khaki beat Team Brown in the Opening Round, but lost to Team Salmon and in the Lower Semifinal to that same Team Brown. Team Indigo, the champion of Official #1, won Group A 3:2 in the Upper Final against Team Orange, and in Group B, Team Blue beat Team Salmon 3:2:
            </p>
            <PemShot n={21} alt="Finished Group B of the main event" caption="(Team Silver lost its Upper Semifinal against Team Blue and then won the Lower Bracket, the Lower Final 3:0 against Team Brown)" />
            <p className={css.info_text}>
                The Playoffs have 6 teams. The <b>winners of the Upper Finals</b> are rewarded and start right in the Semifinals. The losers of the Upper Finals and the winners of the Lower Finals play the Quarterfinals crosswise against the other Group.
                Quarterfinals, Semifinals and the Third Place Decider are <b>Best of 5</b>, the Grand Final is <b>Best of 7</b>.
            </p>
            <PemShot n={22} alt="Main event Playoffs before the Quarterfinals" caption="(Team Indigo and Team Blue won their Upper Finals, so they already wait in the Semifinals)" />
            <p className={css.info_text}>
                Team Lime beat Team Salmon 3:0 and Team Silver beat Team Orange 3:1 in the Quarterfinals, but both Semifinals were 3:0s for the Group winners. So the Grand Final was Team Indigo, the champion of Official #1, against Team Blue, the runner-up of Official #1, and this time, Team Blue won it 4:3, in the seventh set.
                Team Silver beat Team Lime 3:0 in the Third Place Decider and took the bronze medal.
                Instead of the black Official trophy, the champion gets the silver <b>PEM Small Tournament trophy</b>:
            </p>
            <PemShot n={23} alt="Winners' screen of PEM Berlin Small #1 with the PEM trophy" width="28vw" />
            <PemShot n={24} alt="Pick'em summary of the main event" width="30vw" />
            <p className={css.info_text}>
                After that, the whole PEM Small Tournament is over, and the buttons are the same as at the end of Official:
            </p>
            <PemShot n={25} alt="Finished main event Playoffs with the end buttons" />
        </section>
        <section>
            <div id="pem-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Trophies, medals and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Now, let&apos;s open the Leaderboard. The winner of the PEM Small Tournament gets the silver PEM trophy, which shows up next to the Official trophies.
                Team Blue has it now, and its fire icon tells that it is on an Unbeaten Streak of 5: it won every single match of the main event (see{" "}
                <InfoLink onClick={scrollToAnchor("stats-explained", "official")} href="?page=official#stats-explained">Team stats and how do they work</InfoLink>
                ):
            </p>
            <PemShot n={26} alt="Leaderboard after PEM Berlin Small #1" />
            <p className={css.info_text}>
                The green and red numbers are the changes of the last finished tournament again (see{" "}
                <InfoLink onClick={scrollToAnchor("finale", "official")} href="?page=official#finale">Finale? Or not?</InfoLink>
                ). This time, it&apos;s the PEM Small Tournament itself, because the Qualifier and the Champions Series Tour are tournaments of their own, so their changes have already been replaced.
                Team Blue gained 242 points and went 1 place up to the 1st one, and Team Silver went 8 places up to the 3rd one.
            </p>
            <p className={css.info_text}>
                Second and third places of Tier 1 and Tier 2 tournaments don&apos;t get their own icons, they are counted together with the Official ones.
                By hovering onto a medal, I can see where it comes from. Team Indigo won Official #1, but lost the Grand Final of PEM Berlin Small #1, so next to its Official trophy, it has a silver medal from a Tier 1 tournament:
            </p>
            <PemShot n={27} alt="Hovered medal of Team Indigo: 1 from Tier 1 tournament" width="28vw" />
            <p className={css.info_text}>
                The winner of the Champions Series Tour gets a <PlaceMedal place={1} size="1.15em" /> medal instead of a trophy, so Team Jade, the 24th team in the Leaderboard, can show off its title as well:
            </p>
            <PemShot n={28} alt="Hovered gold medal of Team Jade: 1 from Tier 2 tournament" width="28vw" />
            <p className={css.info_text}>
                And in the Hall of Fame, there are three new cards now, one for every tournament of PEM Berlin Small #1. The newest one is always on the left, right after the cards of the events, which are still ahead in the Season.
                Each card shows the result of its Pick&apos;em challenge as well: I lost all three, so the Pick&apos;em score below the title went down and there are three more lost challenges (the cards of Official #1 and Official Skylines #1 are still there, on the right, behind the Season 1 pillar):
            </p>
            <PemShot n={29} alt="Hall of Fame with the cards of the main event, the Champions Series Tour, the Qualifier, Official #1 and Official Skylines #1" />
            <p className={css.info_text}>
                By clicking on a card, I see the whole summary of that tournament, built the same way as{" "}
                <InfoLink onClick={scrollToAnchor("finale", "official")} href="?page=official#finale">the one of Official</InfoLink>.
                The Qualifier&apos;s summary has both Group brackets and, at the end, the 4 qualified teams with a link, which opens the summary of the main event:
            </p>
            <PemShot n={30} alt="Hall of Fame, the Qualifier: all teams and the Group brackets" />
            <PemShot n={31} alt="Hall of Fame, the Qualifier: the qualified teams and the link to the main event" />
            <p className={css.info_text}>
                The Champions Series Tour&apos;s summary has the Group tables with all their matches, the Playoffs, the podium and the places 5-8:
            </p>
            <PemShot n={32} alt="Hall of Fame, Champions Series Tour #1: all teams and the Group Stage" />
            <PemShot n={33} alt="Hall of Fame, Champions Series Tour #1: the Playoffs" />
            <p className={css.info_text}>
                And the main event&apos;s summary marks the teams from the Qualifier with the same golden glow as its Tournament Intro Screen did. The link below them leads back to the Qualifier&apos;s bracket:
            </p>
            <PemShot n={34} alt="Hall of Fame, PEM Berlin Small #1: all teams with the glowing qualifiers and the link to the Qualifier" />
            <PemShot n={35} alt="Hall of Fame, PEM Berlin Small #1: the Playoffs" />
            <PemShot n={36} alt="Hall of Fame, PEM Berlin Small #1: the podium and the 5th and 6th places" />
            <p className={css.info_text}>
                Afterwards, the PEM Berlin Small #1 is marked as played in the Season screen, with its winner and my Pick&apos;em result, and the "Next up" card shows the next event of my Season 2: the{" "}
                <InfoLink onClick={scrollToAnchor("big-overview", "pem-big")} href="?page=pem-big#big-overview">PEM Cologne Big #1</InfoLink>, whose teams were already invited, when the PEM Small Tournament started.
            </p>
        </section>
    </>
);

const BigShot = ({ n, ...props }) => <PemShot src={pemBigImg(n)} {...props} />;

const PemBigSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="big-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The bigger brother</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                If there is a "Small" one, there has to be a "Big" one as well. <b>Pro Extreme Masters Big Tournament</b> (PEM Big Tournament) is the second Tier 1 tournament and it takes turns with its twin, the{" "}
                <InfoLink onClick={scrollToAnchor("masters-fivefold", "masters")} href="?page=masters#masters-fivefold">Fivefold Masters</InfoLink>, from Season to Season. And same as the PEM Small Tournament, it is three tournaments, played one after another: <br />
                • <b>PEM Big Tournament Qualifier</b> (Qualifier) <br />
                • <b>Elite Competition League</b> (Tier 2) <br />
                • <b>PEM Big Tournament</b> itself, the main event (Tier 1)
            </p>
            <p className={css.info_text}>
                The PEM Big Tournament is played in one of 8 cities (Cologne, Katowice, Dallas, Melbourne, Chengdu, Los Angeles, Hamburg or Seoul).
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                All the teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>): <br />
                • Top 1-12 → Autoqualify to <b>Stage II</b> of the main event <br />
                • Top 13-16 → Autoqualify to <b>Stage I</b> of the main event <br />
                • Top 17-48 → Play in the <b>Qualifier</b> for the 4 remaining places of Stage I <br />
                • Top 49-64 → Play in the <b>Elite Competition League</b>
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                Again, "Proceed" starts the next tournament right after the last match of the previous one, and how a match itself is played is explained in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. Here, I will tell you about the <b>PEM Cologne Big #1</b>, which I played right after{" "}
                <InfoLink onClick={scrollToAnchor("pem-rewards", "pem-small")} href="?page=pem-small#pem-rewards">PEM Berlin Small #1</InfoLink>.
            </p>
        </section>
        <section>
            <div id="big-qualifier" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PEM Big Tournament Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Qualifier is the exact same as the{" "}
                <InfoLink onClick={scrollToAnchor("pem-qualifier", "pem-small")} href="?page=pem-small#pem-qualifier">PEM Small Tournament Qualifier</InfoLink>:
                Group A and Group B with 16 teams each, two Double Elimination brackets and the winners of the Upper Finals and the Consolidation Finals qualify.
                The only difference is who plays in it: places 17-48 instead of 13-44, so it&apos;s a bit weaker.
            </p>
            <BigShot n={2} alt="Tournament Intro Screen of the PEM Big Tournament Qualifier" />
            <BigShot n={3} alt="Group A of the PEM Big Tournament Qualifier before the first match" />
            <p className={css.info_text}>
                And it was a bad Qualifier for the champions of the smaller tournaments. Team Jade, the champion of{" "}
                <InfoLink onClick={scrollToAnchor("pem-cst", "pem-small")} href="?page=pem-small#pem-cst">Champions Series Tour #1</InfoLink>, lost both of its matches (0:2 against Team Raspberry and 1:2 against Team Amber) and flew out right away.
                In Group A, Team Mint won all of its matches, but it was close: the Upper Final against Team Charcoal went to the Decider and ended 3:2.
                Team Charcoal then fought back through the Consolidation Final with a 3:1 against Team Crimson, which had won four Lower Bracket matches in a row before.
                In Group B, Team Yellow beat Team Magenta 3:1 in the Upper Final and Team Black then beat that same Team Magenta 3:0 in the Consolidation Final:
            </p>
            <BigShot n={4} alt="The 4 qualifiers of PEM Cologne Big #1" />
            <p className={css.info_text}>
                The Pick&apos;em summary looks the same as in the PEM Small Tournament Qualifier. I guessed 11/16 Opening Rounds, but it still wasn&apos;t enough: 143 out of 155 needed Pick&apos;em points:
            </p>
            <BigShot n={5} alt="Pick'em summary of the PEM Big Tournament Qualifier" />
            <BigShot n={6} alt="Finished Group B of the Qualifier with the Proceed button" />
        </section>
        <section>
            <div id="big-ecl" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Elite Competition League</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second tournament is the <b>Elite Competition League</b>, a Tier 2 tournament with its own number (Elite Competition League #1), same as the Champions Series Tour.
                It&apos;s for the 16 lowest placed teams (places 49-64). This time, there are no Groups: the Tournament Intro Screen only shows all 16 teams, because all of them play in one bracket:
            </p>
            <BigShot n={7} alt="Tournament Intro Screen of the Elite Competition League" />
            <p className={css.info_text}>
                That bracket is a <b>Double Elimination</b> bracket again, built like a Group of the Qualifier: Opening Round, Upper Quarterfinals, Upper Semifinals and Upper Final above,
                Lower Rounds 1-3, Lower Semifinals, Lower Final and Consolidation Final below. But here, nobody qualifies anywhere, so there is one more match at the very end:
                the <b>Grand Final</b>, between the winner of the Upper Final and the winner of the Consolidation Final.
            </p>
            <BigShot n={8} alt="Elite Competition League bracket before the first match" />
            <p className={css.info_text}>
                The formats are different from all the other brackets: the whole Upper Bracket is <b>Best of 1</b>, except the Upper Final, which is <b>Best of 3</b>.
                The whole Lower Bracket is <b>Best of 3</b> and the Grand Final is <b>Best of 5</b>. So, a team can lose its only Bo1 in the Upper Bracket and still get a full Bo3 in the Lower Bracket.
                The very first match was the top seed Team Apricot against the last seed Team Rose:
            </p>
            <BigShot n={9} alt="Match modal of the first Opening Round of the Elite Competition League" width="35vw" />
            <p className={css.info_text}>
                The Elite Competition League has a HUD of its own too, a dark grey one, where the team colors do most of the work, made after the broadcasts of a big online league.
                Its series opening is the most cinematic one: the tournament name spreads out over the whole screen, and both teams slide in from the sides, with the glow of their colors behind them:
            </p>
            <BigShot n={41} alt="Series opening of the first Elite Competition League match: Team Apricot against Team Rose" />
            <BigShot n={10} alt="Series screen of a Bo1 Opening Round with the Elite Competition League HUD" width="34vw" />
            <p className={css.info_text}>
                The bar has a big tile for every team, filled with its color, with its circle at the outer end and its name next to it. The scores sit in the dark middle part, with the round "of 24" between them and a star for every set a team needs next to each score.
                The mini-round ticks are below the bar. And every round has its own little show: a "ROUND ● WINNER" banner floods over the bar in the color of the round winner, its circle grows in the middle and flashes, and then the banner shrinks and fades away:
            </p>
            <BigShot n={42} alt="ROUND WINNER banner in the color of Team Rose" />
            <p className={css.info_text}>
                The Momentum Streak lives in the team&apos;s tile: from 5 won rounds in a row on, the tile starts to glow and to throw embers, and the count with "STREAK" below it replaces the circle.
                One round before the end, the round in the middle says "MATCH POINT" (or "SET POINT") in red and the whole bar glows red:
            </p>
            <BigShot n={43} alt="Team Rose on a Momentum Streak of 5" />
            <BigShot n={44} alt="MATCH POINT for Team Apricot at 12-11" />
            <p className={css.info_text}>
                At 12-12, the bar turns into an orange "OVERTIME · FIRST TO 16" banner, which then morphs into a small orange tag below the bar for as long as the Overtime lasts.
                And the end of the series is the biggest banner of them all: "MATCH ● WINNER", with the circle of the winner, rings and sparks, and the name of the winner with a crown below:
            </p>
            <BigShot n={45} alt="The OVERTIME · FIRST TO 16 banner at 12-12" />
            <BigShot n={46} alt="The Elite Competition League HUD in the Overtime with the orange tag below the bar" />
            <BigShot n={47} alt="MATCH WINNER: Team Rose wins 16-14" />
            <p className={css.info_text}>
                The Extended Rounds are compared on a stage with six spotlights. Every Extended Round points one of them at its winner, who also gets a star for it:
            </p>
            <BigShot n={48} alt="The Extended Rounds comparison in Elite Competition League" />
            <p className={css.info_text}>
                The Detailed Match Breakdown of an Elite Competition League match shows every round in this HUD too.
            </p>
            <p className={css.info_text}>
                Since a Bo1 has only one set, its match rect shows the rounds of that set, e.g. 13-10, instead of 1-0. If a Bo1 is decided via Extended Rounds or Penalties,
                both scores turn gray (it was a tie after all) and the result of the tiebreaker shows up on the divider between both teams (see{" "}
                <InfoLink onClick={scrollToAnchor("tiebreaker-system", "official")} href="?page=official#tiebreaker-system">Tiebreaker system after Quadruple Overtime</InfoLink>
                ).
            </p>
            <p className={css.info_text}>
                Team Rose, the last seed, won it 16-14 in Overtime, but then lost 10-13 against Team Azure and, in Lower Round 3, against Team Moss.
                The real story of this Elite Competition League is Team Honey: it won its first match 19-16 in Double Overtime against Team Sunflower, lost its Upper Quarterfinal 9-13 against Team Sand
                and then won four Lower Bracket matches in a row (against Team Bronze, Team Sapphire, Team Sand and, in the Lower Final, Team Azure), until Team Chocolate stopped it 2:0 in the Consolidation Final.
                And Team Seafoam was down there as well and lost both of its matches.
            </p>
            <BigShot n={13} alt="Finished Upper Bracket of the Elite Competition League with the Grand Final" />
            <BigShot n={14} alt="Finished Lower Bracket of the Elite Competition League" />
            <p className={css.info_text}>
                And in the Grand Final, Team Royal met Team Chocolate again, which it had already beaten 2:0 in the Upper Final. This time, Team Chocolate won the first set 19-17 in Double Overtime and the third one 13-5,
                but Team Royal won the fourth and the fifth set (13-5 and 13-6). So, Team Royal won the Grand Final 3:2, without losing a single match.
                The placements are different from the other Playoffs as well: the loser of the Grand Final is 2nd, the loser of the Consolidation Final 3rd and the loser of the Lower Final 4th.
                The Winners&apos; screen is the same as in the Champions Series Tour, without quotes and without a trophy:
            </p>
            <BigShot n={11} alt="Winners' screen of Elite Competition League #1" width="28vw" />
            <p className={css.info_text}>
                The Pick&apos;em summary counts every round of the bracket. The single matches (Lower Final, Upper Final, Consolidation Final and Grand Final) get a card only if I guessed them:
            </p>
            <BigShot n={12} alt="Pick'em summary of the Elite Competition League" />
        </section>
        <section>
            <div id="big-main-event" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PEM Big Tournament</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The main event has three Stages: <b>Stage I</b>, <b>Stage II</b> and the <b>Playoffs</b>. Its Tournament Intro Screen shows the 12 auto-qualifiers to Stage II,
                then the 8 teams of Stage I (the places 13-16 and the 4 teams from the Qualifier, which glow golden again) and how those 8 are dealt into Group A and Group B:
            </p>
            <BigShot n={15} alt="Tournament Intro Screen of PEM Cologne Big #1" />
            <p className={css.info_text}>
                Every Group of Stage I is the smallest Double Elimination bracket there is: two Opening Rounds, the Winners&apos; Match for the winners of the Opening Rounds, the Elimination Match for their losers
                and the Decider Match for the winner of the Elimination Match and the loser of the Winners&apos; Match. All of them are <b>Best of 3</b>.
                The winner of the Winners&apos; Match and the winner of the Decider Match go to Stage II, so a team needs two wins to get through and two losses to fly out:
            </p>
            <BigShot n={16} alt="Group A of Stage I before the first match" />
            <BigShot n={17} alt="Match modal of the first Opening Round of Stage I" width="35vw" />
            <p className={css.info_text}>
                In Group A, Team Yellow from the Qualifier won both of its matches, while Team Mint, the other qualifier, beat Team Cyan in the Opening Round, lost the Winners&apos; Match against Team Yellow and then lost the Decider Match against that same Team Cyan.
                In Group B, Team Teal won the Winners&apos; Match against Team Black, and Team Black, the third qualifier, came back through the Decider Match with a 2:0 against Team Violet.
                Only Team Charcoal, the fourth qualifier, lost both of its matches and flew out:
            </p>
            <BigShot n={18} alt="Finished Group A of Stage I" />
            <BigShot n={19} alt="Finished Group B of Stage I" />
            <p className={css.info_text}>
                Once the last match of the last Group is played, <b>Stage II</b> starts right away, without any extra screen. Its 16 teams (the 12 auto-qualifiers and the 4 teams from Stage I) are dealt into Group A and Group B,
                and from here on, everything is exactly like the Group Stage of the{" "}
                <InfoLink onClick={scrollToAnchor("pem-main-event", "pem-small")} href="?page=pem-small#pem-main-event">PEM Small Tournament</InfoLink>.
                With the navigation in the top left corner, I can look back at Stage I:
            </p>
            <BigShot n={20} alt="Group A of Stage II before the first match, with the Stage navigation" />
            <p className={css.info_text}>
                Team Blue, the champion of PEM Berlin Small #1, won Group A and beat Team Navy 3:0 in the Upper Final.
                In Group B, Team Black, which started the whole PEM Big Tournament in the Qualifier, even beat Team Indigo, the champion of Official #1, in the Opening Round, but then lost against Team Gray and in the Lower Semifinal against that same Team Indigo.
                Team Red won the Upper Final 3:2 against Team Gray:
            </p>
            <BigShot n={21} alt="Finished Group A of Stage II" />
            <BigShot n={22} alt="Finished Group B of Stage II" caption="(Team Indigo won the Lower Final 3:2 against Team Lime)" />
            <p className={css.info_text}>
                The Playoffs are the same 6-team bracket as in the PEM Small Tournament, but bigger: the Quarterfinals are <b>Best of 5</b>, the Semifinals and the Third Place Decider are <b>Best of 7</b>{" "}
                and the Grand Final is <b>Best of 9</b>, exactly the same formats as in the Playoffs of Official.
            </p>
            <BigShot n={23} alt="Playoffs of PEM Cologne Big #1 before the Quarterfinals" />
            <p className={css.info_text}>
                Team Gray beat Team Silver 3:1 and Team Indigo beat Team Navy 3:2 in the Quarterfinals, with two sets in Double Overtime (19-17 for Team Navy and 19-16 for Team Indigo).
                Then both Semifinals ended 4:0: Team Blue against Team Gray and Team Indigo against Team Red. And so, the Grand Final was the same as in PEM Berlin Small #1: Team Blue against Team Indigo, a Best of 9:
            </p>
            <BigShot n={24} alt="Match modal of the Grand Final of PEM Cologne Big #1" width="35vw" />
            <BigShot n={25} alt="Series screen of the Bo9 Grand Final with the PEM Big trophy in the HUD" width="34vw" caption="(It's the same blue PEM HUD as in the PEM Small Tournament, but its strip shows the white icon of the PEM Big trophy now)" />
            <p className={css.info_text}>
                Team Blue won the first two sets, Team Indigo took the third one 13-1, but then Team Blue won three sets in a row, the first of them 16-13 in Overtime: 5:1. Team Gray beat Team Red 4:2 in the Third Place Decider.
                Every Tier 1 tournament has its own trophy: the PEM Small Tournament has the silver one, the PEM Big Tournament has the <b>golden PEM trophy</b>:
            </p>
            <BigShot n={26} alt="Winners' screen of PEM Cologne Big #1 with the golden PEM trophy" width="28vw" />
            <p className={css.info_text}>
                And the Pick&apos;em challenge was lost again: 120 out of 145 needed Pick&apos;em points.
            </p>
            <BigShot n={27} alt="Pick'em summary of PEM Cologne Big #1" width="30vw" />
            <BigShot n={28} alt="Finished Playoffs of PEM Cologne Big #1 with the end buttons" />
        </section>
        <section>
            <div id="big-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The golden trophy and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                In the Leaderboard, the golden trophy gets its own icon, the same way the silver one does, and it&apos;s placed before it.
                Team Blue has both PEM trophies now: the golden one and the silver one. Its Unbeaten Streak went up to 10 as well, and Team Indigo has two <PlaceMedal place={2} size="1.15em" /> medals from both PEM Grand Finals.
                The 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with the PEM Small Tournament (see{" "}
                <InfoLink onClick={scrollToAnchor("pem-rewards", "pem-small")} href="?page=pem-small#pem-rewards">Trophies, medals and Hall of Fame</InfoLink>
                ):
            </p>
            <BigShot n={29} alt="Leaderboard after PEM Cologne Big #1" />
            <p className={css.info_text}>
                The changes in the Leaderboard are from the PEM Big Tournament itself again: Team Gray went 7 places up to the 3rd one, and Team Blue gained 149 more points.
            </p>
            <p className={css.info_text}>
                In the Hall of Fame, there are three new cards again: the PEM Big Tournament card with the golden trophy, the Elite Competition League card and the Qualifier card.
                I lost all three Pick&apos;em challenges again, so the Pick&apos;em points score went down even further:
            </p>
            <BigShot n={30} alt="Hall of Fame with the cards of PEM Cologne Big #1, its Qualifier and Elite Competition League #1 in front" />
            <p className={css.info_text}>
                The Qualifier&apos;s summary is the same as the one of the PEM Small Tournament Qualifier. The Elite Competition League&apos;s summary has all teams,
                the whole bracket with all the results, the podium and the whole top from the 5th to the 16th place. The order of the places comes from the round, in which a team lost its second match:
                the losers of the Lower Semifinals are 5th and 6th, the losers of Lower Round 3 are 7th and 8th and so on:
            </p>
            <BigShot n={31} alt="Hall of Fame, Elite Competition League #1: all teams and the start of the bracket" />
            <BigShot n={32} alt="Hall of Fame, Elite Competition League #1: the bracket" />
            <BigShot n={33} alt="Hall of Fame, Elite Competition League #1: the podium" />
            <BigShot n={34} alt="Hall of Fame, Elite Competition League #1: the places 5-16" />
            <p className={css.info_text}>
                The PEM Big Tournament&apos;s summary starts with the Tournament start: the auto-qualifiers to Stage II, the teams of Stage I with the glowing qualifiers, the link to the Qualifier and the Groups of Stage I.
                Then comes the whole Stage I, all teams of Stage II, the whole Stage II, the Playoffs and the podium with the 5th and 6th places:
            </p>
            <BigShot n={35} alt="Hall of Fame, PEM Cologne Big #1: Tournament start" />
            <BigShot n={36} alt="Hall of Fame, PEM Cologne Big #1: Stage I" />
            <BigShot n={37} alt="Hall of Fame, PEM Cologne Big #1: all teams to Stage II" />
            <BigShot n={38} alt="Hall of Fame, PEM Cologne Big #1: Stage II" />
            <BigShot n={39} alt="Hall of Fame, PEM Cologne Big #1: the Playoffs" />
            <BigShot n={40} alt="Hall of Fame, PEM Cologne Big #1: the podium" />
            <p className={css.info_text}>
                Afterwards, my Season 2 went on with its third event, the{" "}
                <InfoLink onClick={scrollToAnchor("gpl-overview", "gpl")} href="?page=gpl#gpl-overview">Global Pro League Season I</InfoLink>.
            </p>
        </section>
    </>
);

const GPL_IMAGES = import.meta.glob("../../../assets/images/gpl-*.webp", { eager: true, import: "default" });
const gplImg = (n) => GPL_IMAGES[`../../../assets/images/gpl-${String(n).padStart(2, "0")}.webp`];

const GplShot = ({ n, ...props }) => <PemShot src={gplImg(n)} {...props} />;

const GplSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="gpl-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Around the globe</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The third event of my Season 2 was the <b>Global Pro League</b> (GPL), another Tier 1 tournament, which is played once in every Season as well.
                And same as the PEM Tournaments, it is three tournaments, played one after another: <br />
                • <b>Global Challenger Cup Open Qualifier</b> (Qualifier) comes first <br />
                • <b>Global Challenger Cup</b> (GCC), a Tier 2 tournament, comes second <br />
                • <b>Global Pro League</b> itself (Tier 1) comes right after it
            </p>
            <p className={css.info_text}>
                The Global Pro League is played in one of 8 cities (Stockholm, Katowice, Aarhus, Odense, Antwerp, Rotterdam, Utrecht or Milan), while the Global Challenger Cup and its Open Qualifier don&apos;t have a host city.
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                As always, the teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>): <br />
                • Top 1-8 → Autoqualify to <b>Stage II</b> of the Global Pro League <br />
                • Top 9-24 → Start in <b>Stage I</b> of the Global Pro League <br />
                • Top 25-36 → Autoqualify to the <b>Global Challenger Cup</b> <br />
                • Top 37-56 → Play in the <b>Open Qualifier</b> for the 4 remaining places of the Global Challenger Cup <br />
                • Top 57-64 → Start the Open Qualifier in its <b>Play-in</b>
            </p>
            <p className={css.info_text}>
                That&apos;s why the "Stage dividers" select of the Leaderboard has its own "Global Pro League" option now. When you pick it, you see where every team starts:
                between Stage I and the Global Challenger Cup, between the Global Challenger Cup and the Open Qualifier and, at the very end, between the Open Qualifier and its Play-in:
            </p>
            <GplShot n={2} alt="Leaderboard with the Global Pro League dividers between Stage I and the Global Challenger Cup" />
            <GplShot n={3} alt="Leaderboard with the divider between the Global Challenger Cup and the Open Qualifier" />
            <GplShot n={37} alt="Leaderboard with the divider between the Open Qualifier and its Play-in" />
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                (The Global Pro League hasn&apos;t started yet here, so the green and red numbers in the Leaderboard are still the changes from the PEM Big Tournament.)
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                The Open Qualifier carries the number of the Global Challenger Cup it qualifies for, the Global Challenger Cup has its own number, the Global Pro League counts its Seasons with Roman numerals instead (Global Challenger Cup #1 and Global Pro League Season I), and "Proceed" leads from one tournament into the next one, same as in the PEM Tournaments.
                How a match is played itself, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played the Global Pro League Season I right after{" "}
                <InfoLink onClick={scrollToAnchor("big-rewards", "pem-big")} href="?page=pem-big#big-rewards">PEM Cologne Big #1</InfoLink>.
            </p>
        </section>
        <section>
            <div id="gcc-open-qualifier" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Global Challenger Cup Open Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The first tournament is the <b>Global Challenger Cup Open Qualifier</b>. "Open", because it is open for nearly the whole bottom of the Leaderboard: 28 teams play for the 4 last places of the Global Challenger Cup.
                Its Tournament Intro Screen shows the <b>Play-in</b> with the 8 lowest teams (places 57-64) and <b>Group A</b> and <b>Group B</b> with 10 teams each (places 37-56, dealt one by one, same as in the PEM Qualifiers), where the 2 empty circles wait for the winners of the Play-in:
            </p>
            <GplShot n={38} alt="Tournament Intro Screen of the Global Challenger Cup Open Qualifier with the Play-in and both Groups" />
            <p className={css.info_text}>
                After "Continue", the navigation at the top has a third tab next to both Groups: the <b>Play-in</b>. It&apos;s played first and it&apos;s just 4 Best of 3 matches (the best team of the Play-in against the worst one and so on). Below every match, it already says, which Group the winner goes to:
            </p>
            <GplShot n={39} alt="The Play-in of the Global Challenger Cup Open Qualifier before the first match" />
            <GplShot n={40} alt="Match modal of Play-in #1 of the Open Qualifier" width="35vw" />
            <p className={css.info_text}>
                All four Play-ins were clear: Team Spring beat Team Copper 2:0, Team Sunflower beat Team Rose 2:0, Team Lilac beat Team Bronze 2:1 and Team Seafoam beat Team Forest 2:0.
                Then both Groups can be played. Each of them is a <b>Double Elimination</b> bracket, like a Group of the{" "}
                <InfoLink onClick={scrollToAnchor("pem-qualifier", "pem-small")} href="?page=pem-small#pem-qualifier">PEM Small Tournament Qualifier</InfoLink>, but with 12 teams instead of 16.
                That&apos;s why the 4 best seeds of every Group get a bye: they skip the Opening Round and wait in the Upper Quarterfinals for its winners.
                And since there are only 4 Opening Rounds, there is no Lower Round 1 either: the losers of the Opening Round go straight into Lower Round 2, where they meet the losers of the Upper Quarterfinals (the bent lines show, where they go).
                The Opening Round, the Upper Quarterfinals and the Upper Semifinals are <b>Best of 1</b>, everything else is <b>Best of 3</b>:
            </p>
            <GplShot n={41} alt="Group A of the Open Qualifier before the first match: the 4 best seeds wait in the Upper Quarterfinals" />
            <p className={css.info_text}>
                Same as in the PEM Qualifiers, the <b>2 best teams of every Group</b> qualify: the winner of the Upper Final and the winner of the Consolidation Final.
                In Group A, Team Ruby, the best seed of the whole Open Qualifier, won all three of its matches (the Upper Final 2:0 against Team Chocolate).
                But the story of Group A is Team Spring: it came from the Play-in as the 57th team, beat Team Raspberry 13-11 and Team Peach 13-4, lost the Upper Semifinal against Team Chocolate
                and then fought back through the Lower Bracket (2:0 against Team Raspberry and 2:0 against Team Lilac, another team from the Play-in), until Team Chocolate stopped it once more, 2:0 in the Consolidation Final.
                In Group B, Team Ivory beat Team Periwinkle 2:0 in the Upper Final, and Team Periwinkle then beat Team Denim 2:0 in the Consolidation Final:
            </p>
            <GplShot n={42} alt="The finished Lower Bracket of Group A, from Lower Round 2 to the Consolidation Final" />
            <GplShot n={43} alt="The 4 qualifiers of Global Challenger Cup #1" />
            <p className={css.info_text}>
                The Pick&apos;em summary counts the Play-ins and every round of both Groups, and this one, I won: 61 out of 57 needed Pick&apos;em points.
                (The Open Qualifier has fewer and shorter matches than the main event, so there are fewer Pick&apos;em points to win and to need here.)
            </p>
            <GplShot n={44} alt="Pick'em summary of the Global Challenger Cup Open Qualifier" width="30vw" />
            <p className={css.info_text}>
                In the Hall of Fame, its summary starts with all teams of both Groups, then come the Play-in, both Group brackets (with the "Group A | Group B" navigation, which stays below the title while scrolling), the qualified teams and a link to the summary of the Global Challenger Cup:
            </p>
            <GplShot n={45} alt="Hall of Fame, Global Challenger Cup Open Qualifier #1: all teams and the Play-in" />
            <GplShot n={46} alt="Hall of Fame, Global Challenger Cup Open Qualifier #1: the qualified teams and the link to the Global Challenger Cup" />
        </section>
        <section>
            <div id="gcc" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Global Challenger Cup</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After "Proceed", the Global Challenger Cup starts with places 25-36 and the 4 teams from the Open Qualifier, and it has a format, which doesn&apos;t exist anywhere else in this simulator: a <b>League Phase</b>. Its 16 teams are dealt into <b>4 Pots</b> of 4 teams,
                Pot 1 with the best 4 of them and Pot 4 with the worst 4, and that&apos;s what the Tournament Intro Screen shows:
            </p>
            <GplShot n={4} alt="Tournament Intro Screen of Global Challenger Cup #1 with all teams and the 4 Pots" />
            <p className={css.info_text}>
                Every team plays <b>4 matches</b>, one on each of the 4 Matchdays, and on the first three Matchdays it meets a team of another Pot. On Matchday 4, it&apos;s the other way around: there, the teams of the same Pot play against each other.
                <i> — So, it&apos;s like a Group Stage?</i> Not really. There are no Groups: all 16 teams share one big <b>League Table</b>, even though no team plays against everybody.
                And the whole draw is known from the very beginning, so you can already see on the first Matchday, who will play whom on the last one. All League Phase matches are <b>Best of 3</b>:
            </p>
            <GplShot n={5} alt="League Phase of Global Challenger Cup #1 before the first match" />
            <p className={css.info_text}>
                The table is sorted by wins first. If two teams have the same amount of wins, the Sets Difference decides, then the Rounds Difference, then the wins of all the opponents a team had
                (the same idea as the Buchholz score in{" "}
                <InfoLink onClick={scrollToAnchor("distribution-explained", "official")} href="?page=official#distribution-explained">Distribution system in Swiss Stages</InfoLink>
                ), then the match between both teams and only at the very end, the seed. The colors of the rows show where every team is at the moment:
                green rows go straight to the Quarterfinals, yellow ones to the Knockout Play-offs and the rest flies out. <br />
                Since the Pots matter here, the match modal of a Global Challenger Cup match shows the Pot of each team near its circle:
            </p>
            <GplShot n={6} alt="Match modal of the first League Phase match with the Pots of both teams" width="35vw" />
            <p className={css.info_text}>
                The Global Challenger Cup (and its Open Qualifier before it) has its own HUD as well: a black one with neon green, made after the broadcasts of a big Tier 2 league with an open circuit.
                Its series opening draws a thin neon green frame over the whole screen, while dark panels slide in from both sides and the green double chevron, the tournament and both teams show up:
            </p>
            <GplShot n={47} alt="Series opening of the first League Phase match: Team Charcoal against Team Royal" />
            <p className={css.info_text}>
                The bar is black with a big grey chevron in the middle, the team circles sit in tiles of their own color at both ends, the round scores are neon green and in the middle, there are the round and the half.
                The strip above has the tournament on the left, the green double chevron in the middle and the stage on the right. And whenever a team wins a round, its half of the bar lights up in its color from the outside, a chevron grows behind its score and a green line runs along the bottom of its half, towards the middle:
            </p>
            <GplShot n={48} alt="Team Charcoal wins a round: its half lights up, with the chevron behind its score" />
            <p className={css.info_text}>
                The Momentum Streak is made of neon green rank chevrons below the score, with the count and "STREAK" next to them: one chevron from 5 rounds in a row on and one more for every 2 rounds after that.
                And from 10 rounds in a row on, the chevrons pulse and the big chevron behind the team&apos;s half starts to glow in neon green.
            </p>
            <p className={css.info_text}>
                After the 12th round of a set, a small "HALFTIME | SIDES SWITCH" tag drops down below the middle. The red "SET POINT" and "MATCH POINT" middle with the pulsing red frame is here as well:
            </p>
            <GplShot n={49} alt="HALFTIME | SIDES SWITCH below the bar at 6-6" />
            <GplShot n={50} alt="SET POINT for Team Royal at 11-12" />
            <p className={css.info_text}>
                The Overtimes and the set ends are announced by a black panel with a neon green frame, which opens from the middle of the bar, while green light runs across it:
            </p>
            <GplShot n={51} alt="The OVERTIME panel at 12-12" />
            <GplShot n={52} alt="The panel between the sets: Set 1 to Team Charcoal 16-13, Set 2 next" />
            <p className={css.info_text}>
                And at the end, the middle shows a big white "GG" with the winner in green, the winner&apos;s half lights up in its color and its name gets a crown and a green frame:
            </p>
            <GplShot n={53} alt="GG: Team Royal wins the series 2-1" />
            <p className={css.info_text}>
                The Extended Rounds are compared on a ladder of arrows. Every step lights up on the side of its winner, in the color of the team:
            </p>
            <GplShot n={60} alt="The Extended Rounds comparison in Global Challenger Cup" />
            <p className={css.info_text}>
                And the table was really tight in my Global Challenger Cup #1: five teams won 3 of their 4 matches. Team Magenta from Pot 1 finished first thanks to the best Sets and Rounds Difference,
                and Team Amber from Pot 3 made it into the top 4 as well, while Team Coral, also with 3 wins, had the worst Rounds Difference of them and had to go through the Knockout Play-offs.
                Team Charcoal, the best seeded team of the whole Cup, only finished 12th, and Team Periwinkle lost all four of its matches.
                Team Jade, the champion of{" "}
                <InfoLink onClick={scrollToAnchor("pem-cst", "pem-small")} href="?page=pem-small#pem-cst">Champions Series Tour #1</InfoLink>, finished 7th:
            </p>
            <GplShot n={7} alt="Finished League Phase of Global Challenger Cup #1" />
            <p className={css.info_text}>
                After the last match of Matchday 4, the <b>Knockout Stage</b> starts right away. Places 1-4 of the table wait in the Quarterfinals, places 5-12 play the <b>Knockout Play-offs</b> for the other 4 places
                (5th vs 12th, 6th vs 11th, 7th vs 10th and 8th vs 9th) and places 13-16 are out. The winner of each Play-off meets one of the top 4, so the 1st place plays against the winner of 8th vs 9th.
                Then come the Semifinals, the Third Place Decider and the Grand Final. Everything is <b>Best of 3</b> again, only the Grand Final is <b>Best of 5</b>.
                With the navigation in the top left corner, you can always go back to the League Phase:
            </p>
            <GplShot n={8} alt="Knockout Stage of Global Challenger Cup #1 before the first Knockout Play-off" />
            <p className={css.info_text}>
                All four Knockout Play-offs went to the Decider, and Team Plum, the 10th one, went the furthest of those teams: it beat Team Jade, then Team Royal (2nd) in the Quarterfinals, and only lost its Semifinal against Team Chartreuse.
                Team Amber beat Team Coral and then Team Magenta, the 1st one, 2:1 in the Semifinal.
                And so, the Grand Final was Team Chartreuse against Team Amber: Team Chartreuse won the first two sets (the first one 16-13 in Overtime), Team Amber the next two (the fourth one 19-16 in Double Overtime), and Team Chartreuse took the fifth set 13-9. Team Plum beat Team Magenta 2:1 for the Third Place.
                Same as all the other Tier 2 tournaments, the Winners&apos; screen has neither quotes nor a trophy:
            </p>
            <GplShot n={9} alt="Winners' screen of Global Challenger Cup #1" width="28vw" />
            <p className={css.info_text}>
                The Pick&apos;em summary counts the League Phase matches together and then every round of the Knockout Stage. The Third Place Decider and the Grand Final get a card only if I guessed them.
                And this one, I lost: 88 out of 121 needed Pick&apos;em points.
            </p>
            <GplShot n={10} alt="Pick'em summary of Global Challenger Cup #1" width="30vw" />
        </section>
        <section>
            <div id="gpl" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Global Pro League</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After "Proceed", the <b>Global Pro League Season I</b> starts with its Tournament Intro Screen: the 8 auto-qualifiers to Stage II and the 16 teams, which start in Stage I:
            </p>
            <GplShot n={11} alt="Tournament Intro Screen of Global Pro League Season I" />
            <p className={css.info_text}>
                If you have played Official already, then you know these Stages: they are <b>Swiss Stages</b> (see{" "}
                <InfoLink onClick={scrollToAnchor("swiss-stage", "official")} href="?page=official#swiss-stage">What is this Swiss Stage even about!?</InfoLink>
                ). They are exactly as big as the Stages of Official: 16 teams in each Stage, 3 wins to go through, 3 losses to fly out, and 8 teams go through.
                <b>BUT</b>, there are only two of them, and there is no Best of 1 here at all: in Stage I, every single match is <b>Best of 3</b>:
            </p>
            <GplShot n={12} alt="Stage I of Global Pro League Season I before the first match" />
            <GplShot n={13} alt="Match modal of the first Stage I match" width="35vw" />
            <p className={css.info_text}>
                The Global Pro League has a HUD of its own, made after the broadcasts of a big Pro League: crumpled black paper, white torn edges and neon green.
                Its series opening is a paper collage. Torn cut-outs fly in from the corners, the tournament strip slams onto them, and then both teams get a torn poster in their own color, with the stage and the length of the series below. At the end, the whole collage is ripped in two, and the scoreboard is already behind it:
            </p>
            <GplShot n={54} alt="Series opening of the first Stage I match: Team Teal against Team Olive" />
            <p className={css.info_text}>
                The parts are the same as in the PEM HUD: the set history above, the strip with the tournament, the Global Pro League trophy and the stage, the bar with the circles, the set squares, the mini-round squares, the scores and the round in the middle, and the team names below.
                The Momentum Streak is a small torn paper sticker below the score with the count and "straight". From 7 rounds in a row on, a second "hot" sticker sticks next to it, and from 10 on, a green "ON FIRE" stamp lands on top.
                One round before the end, the middle turns red and the bar glows red along its torn edge:
            </p>
            <GplShot n={55} alt="The Global Pro League HUD at 5-0 with the Momentum Streak of Team Teal" />
            <GplShot n={56} alt="SET POINT for Team Olive at 11-12" />
            <p className={css.info_text}>
                The Overtimes and the set ends are announced by a torn poster, which covers the bar from both sides and is then ripped in two: neon green with black and white cut-outs for an Overtime, and in the color of the winner after a set. And at the end, the winner&apos;s half and the middle turn into the color of the winner, with the "GG", the crown and "WINS THE SERIES" below:
            </p>
            <GplShot n={57} alt="The Overtime band at 12-12" />
            <GplShot n={58} alt="The band between the sets: Set 1 to Team Teal 16-13, Set 2 next" />
            <GplShot n={59} alt="GG: Team Teal wins the series 2-0" />
            <p className={css.info_text}>
                The Extended Rounds are strips of torn paper between the posters of both teams. Every strip slides to the side of its winner, and a pen stroke on the poster counts it:
            </p>
            <GplShot n={61} alt="The Extended Rounds comparison in Global Pro League" />
            <p className={css.info_text}>
                Team Khaki and Team Mint, which came through the{" "}
                <InfoLink onClick={scrollToAnchor("pem-qualifier", "pem-small")} href="?page=pem-small#pem-qualifier">PEM Small Tournament Qualifier</InfoLink>{" "}
                and the{" "}
                <InfoLink onClick={scrollToAnchor("big-qualifier", "pem-big")} href="?page=pem-big#big-qualifier">PEM Big Tournament Qualifier</InfoLink>{" "}
                before, won Stage I with 3:0. The highest seeded team in Stage I, Team Red, went through with 3:1, and Team Olive and Team White flew out without a single win:
            </p>
            <GplShot n={14} alt="Finished Stage I of Global Pro League Season I" />
            <p className={css.info_text}>
                Then <b>Stage II</b> starts right away with the 8 auto-qualifiers and the 8 teams from Stage I. Here, it&apos;s the same as in Stage III of Official:
                the 0:0, 1:0, 0:1 and 1:1 matches are <b>Best of 3</b>, all Progression and Elimination matches (2:0, 2:1, 1:2, 0:2 and 2:2) are <b>Best of 5</b>.
                In the top left corner, the navigation lets you look back at Stage I:
            </p>
            <GplShot n={15} alt="Stage II of Global Pro League Season I before the first match, with the navigation" />
            <p className={css.info_text}>
                Team Blue and Team Indigo went through with 3:0, Team Blue with a 3:0 against Team Red in the 2:0 net. But this time, three auto-qualifiers didn&apos;t make it: Team Navy lost all three of its matches,
                Team Gray finished 1:3 and Team Silver lost its Deciding Match 1:3 against Team Lime. Three teams from Stage I took their places: Team Mint (3:1), Team Salmon (3:2)
                and Team Cyan, which lost its first two matches and then won three Best of 5s in a row (3:2 against Team Crimson, 3:1 against Team Gray and 3:2 against Team Khaki):
            </p>
            <GplShot n={16} alt="Finished Stage II of Global Pro League Season I" />
            <p className={css.info_text}>
                The Playoffs are the standard 8-team ones: Quarterfinals, Semifinals, Third Place Decider and Grand Final. The teams are seeded by their records in Stage II,
                so the 3:0 teams are on top and the best two of them could only meet in the Grand Final. The formats are exactly the same as in the Playoffs of Official:
                the Quarterfinals are <b>Best of 5</b>, the Semifinals and the Third Place Decider are <b>Best of 7</b> and the Grand Final is <b>Best of 9</b>:
            </p>
            <GplShot n={17} alt="Playoffs of Global Pro League Season I before the Quarterfinals" />
            <p className={css.info_text}>
                Team Blue didn&apos;t lose a single set: 3:0 against Team Cyan and 4:0 against Team Black, which had beaten Team Mint 3:2.
                On the other side, Team Indigo beat Team Lime 3:1 and then Team Yellow 4:3, in the seventh set.
                So, the Grand Final was Team Blue against Team Indigo, for the third tournament in a row. The prediction gave Team Indigo only <b>31.6%</b>:
            </p>
            <GplShot n={18} alt="Match modal of the Grand Final of Global Pro League Season I" width="35vw" />
            <GplShot n={19} alt="Series screen of the Bo9 Grand Final with the Global Pro League HUD" width="34vw" caption="(The Global Pro League trophy sits in the middle of the strip)" />
            <p className={css.info_text}>
                Team Indigo won the second and the fourth set (both 13-11), but Team Blue won the Grand Final 5:2. Team Yellow won the Third Place 4:2 against Team Black.
                The Global Pro League has its own trophy: a black twisted one with golden veins and a <b>golden globe</b> on top, which Team Blue holds on the Winners&apos; screen the same way as all the other trophies:
            </p>
            <GplShot n={20} alt="Winners' screen of Global Pro League Season I with the Global Pro League trophy" width="28vw" />
            <p className={css.info_text}>
                The Pick&apos;em summary looks like the one of Official, with 33 matches per Stage, only with two Stages instead of three. And finally, I won a Pick&apos;em challenge again: 223 out of 182 needed Pick&apos;em points:
            </p>
            <GplShot n={21} alt="Pick'em summary of Global Pro League Season I" width="30vw" />
            <GplShot n={22} alt="Finished Playoffs of Global Pro League Season I with the end buttons" />
        </section>
        <section>
            <div id="gpl-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The globe trophy and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                In the Leaderboard, the Global Pro League trophy gets its own icon and it is placed before all the other trophies. It is worth the same as the golden PEM trophy, so when you sort by "Trophies and first places",
                both of them count as much. Team Blue has three different trophies now and its Unbeaten Streak went up to 16. Team Chartreuse got a <PlaceMedal place={1} size="1.15em" /> for the Global Challenger Cup, Team Indigo has its third <PlaceMedal place={2} size="1.15em" /> and,
                same as with every other Tier 1 or Tier 2 tournament, the 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals:
            </p>
            <GplShot n={23} alt="Leaderboard after Global Pro League Season I" />
            <p className={css.info_text}>
                The changes in the Leaderboard are only from the Global Pro League, not from the Global Challenger Cup, since both of them are tournaments of their own.
                Team Yellow gained the most points among the top teams (137) and went 3 places up to the 3rd place, and Team Mint, which started in Stage I, went 8 places up to the 9th one with 100 more points.
            </p>
            <p className={css.info_text}>
                In the Hall of Fame, there are three new cards: the Global Pro League card with its trophy next to the name and the top four, the Global Challenger Cup card, the same as the other Tier 2 cards, and the card of the Open Qualifier with the Qualifier badge:
            </p>
            <GplShot n={24} alt="Hall of Fame with the cards of Global Pro League Season I, Global Challenger Cup #1 and its Open Qualifier" />
            <p className={css.info_text}>
                The Global Challenger Cup&apos;s summary starts with all teams and the 4 Pots, where the 4 teams from the Open Qualifier glow golden (hovering onto them says "via the Open Qualifier") and a link leads to the Open Qualifier&apos;s bracket. Then come the whole League Phase with its final table, the whole Knockout Stage and the podium.
                At the end, there are the places 5-12: the losers of the Quarterfinals are 5th to 8th and the losers of the Knockout Play-offs are 9th to 12th, each of them in the order of the matches,
                so the loser of Quarterfinal #1 is 5th:
            </p>
            <GplShot n={25} alt="Hall of Fame, Global Challenger Cup #1: all teams and the Pots with the glowing teams from the Open Qualifier" />
            <GplShot n={26} alt="Hall of Fame, Global Challenger Cup #1: the League Phase" />
            <GplShot n={27} alt="Hall of Fame, Global Challenger Cup #1: the Knockout Stage" />
            <GplShot n={28} alt="Hall of Fame, Global Challenger Cup #1: the podium" />
            <GplShot n={29} alt="Hall of Fame, Global Challenger Cup #1: the places 5-12" />
            <p className={css.info_text}>
                The Global Pro League&apos;s summary starts with all teams and how they were dealt into the Stages. Then comes the whole Stage I with every match, all teams to Stage II, the whole Stage II,
                all teams to the Playoffs and the Playoffs themselves, the podium with the trophy and the 5th-8th places:
            </p>
            <GplShot n={30} alt="Hall of Fame, Global Pro League Season I: all teams and their Stages" />
            <GplShot n={31} alt="Hall of Fame, Global Pro League Season I: Stage I" />
            <GplShot n={32} alt="Hall of Fame, Global Pro League Season I: all teams to Stage II" />
            <GplShot n={34} alt="Hall of Fame, Global Pro League Season I: all teams to the Playoffs and the Playoffs" />
            <GplShot n={35} alt="Hall of Fame, Global Pro League Season I: the podium with the Global Pro League trophy" />
            <GplShot n={36} alt="Hall of Fame, Global Pro League Season I: the places 5-8" />
            <p className={css.info_text}>
                Every Season has only one Global Pro League, so the next one comes in Season 3. But Season 2 went on with the{" "}
                <InfoLink onClick={scrollToAnchor("pbs-overview", "pbs")} href="?page=pbs#pbs-overview">Premier Bounty Series</InfoLink>.
            </p>
        </section>
    </>
);

const PBS_IMAGES = import.meta.glob("../../../assets/images/pbs-*.webp", { eager: true, import: "default" });
const pbsImg = (n) => PBS_IMAGES[`../../../assets/images/pbs-${String(n).padStart(2, "0")}.webp`];

const PbsShot = ({ n, ...props }) => <PemShot src={pbsImg(n)} {...props} />;

const PbsSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="pbs-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Hunting for bounties</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The fourth event of my Season 2 was the <b>Premier Bounty Series</b> (PBS), a Tier 1 tournament like no other one.
                It is only two tournaments: the <b>Premier Bounty Series Open Qualifier</b> and the Premier Bounty Series itself, with no Tier 2 tournament in between. And it doesn&apos;t even count with a "#": every edition is a <b>Season</b>,
                so the very first one is the <b>Premier Bounty Series Season I</b> (not to be mixed up with the Seasons of the Special Mode: my Premier Bounty Series Season I was played in my Season 2). It shares the{" "}
                <InfoLink onClick={scrollToAnchor("lows-overview", "lows")} href="?page=lows#lows-overview">three smaller slots</InfoLink> of every Season with six other tournaments, so it isn&apos;t played in every Season.
            </p>
            <p className={css.info_text}>
                Every season of the Premier Bounty Series is played on Malta.
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                The <b>top 28</b> of the Leaderboard and the 4 teams from the Open Qualifier play, and they are split into two Pots right at the start: <br />
                • Top 1-16 → <b>High-Seed Pot</b>. Every team of it carries a <b>bounty</b> of Bounty Gems: Seed #1 carries 60 of them, every next seed 3 less, down to 15 for Seed #16 <br />
                • Top 17-28 and the 4 qualifiers → <b>Low-Seed Pot</b>, with no bounty at all. Nothing to lose, everything to win <br />
                • Top 29-56 → Play in the <b>Open Qualifier</b> <br />
                • Top 57-64 → Start the Open Qualifier in its <b>Play-in</b>
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Premier Bounty Series" option for it: one divider between both Pots, one before the Open Qualifier and one before its Play-in:
            </p>
            <PbsShot n={2} alt="Leaderboard with the divider between the High-Seed Pot and the Low-Seed Pot" />
            <PbsShot n={3} alt="Leaderboard with the divider between the Low-Seed Pot and the Open Qualifier" />
            <PbsShot n={40} alt="Leaderboard with the divider between the Open Qualifier and its Play-in" />
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                (The green and red numbers in the Leaderboard are still the changes from the Global Pro League here, since the Premier Bounty Series hasn&apos;t started yet.)
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                Every single match is a team of the High-Seed Pot against a team of the Low-Seed Pot, and it&apos;s all single elimination: a loss and a team flies out.
                A High-Seed Pot team has a bounty on their heads: the higher the seed, the more is the bounty (up to 60). The winner takes <b>half of the loser&apos;s bounty</b> (rounded), and the loser&apos;s bounty is gone, whatever is left of it.
                If the team with the worse seed wins, it also <b>takes over the seed</b> of the beaten team. So the bounties don&apos;t stay where they started: they travel from team to team, round after round.
            </p>
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played it right after{" "}
                <InfoLink onClick={scrollToAnchor("gpl-rewards", "gpl")} href="?page=gpl#gpl-rewards">Global Pro League Season I</InfoLink>.
                The Open Qualifier comes first (see the next section), and once it is over, the Tournament Intro Screen of the Premier Bounty Series shows all 32 teams first and then both Pots, every team with its seed and its bounty below the circle:
            </p>
            <PbsShot n={4} alt="Tournament Intro Screen of Premier Bounty Series Season I with all teams and both Pots" />
        </section>
        <section>
            <div id="pbs-open-qualifier" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Premier Bounty Series Open Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Before the bounty hunt begins, the last 4 places of the Low-Seed Pot are played for in the <b>Premier Bounty Series Open Qualifier</b>.
                It is built the same way as the{" "}
                <InfoLink onClick={scrollToAnchor("gcc-open-qualifier", "gpl")} href="?page=gpl#gcc-open-qualifier">Global Challenger Cup Open Qualifier</InfoLink>:
                the 8 lowest teams (places 57-64) play the <b>Play-in</b> (4 Best of 3 matches) and its 4 winners join places 29-56 in <b>Group A</b> and <b>Group B</b>.
                But here, both Groups have <b>16 teams</b> (14 direct ones and 2 from the Play-in), so there are no byes: every team starts in the Opening Round and there is a Lower Round 1 again.
                It carries the "Season" of the Premier Bounty Series it qualifies for:
            </p>
            <PbsShot n={41} alt="Tournament Intro Screen of the Premier Bounty Series Open Qualifier" />
            <PbsShot n={42} alt="The Play-in of the Premier Bounty Series Open Qualifier before the first match" />
            <p className={css.info_text}>
                The Play-in winners go into the Opening Round against the two best seeds of each Group, which wait for them with a "TBD" below. Same as before, the Opening Round, the Upper Quarterfinals and the Upper Semifinals are <b>Best of 1</b>, the rest is <b>Best of 3</b>,
                and the winners of the Upper Finals and the Consolidation Finals qualify:
            </p>
            <PbsShot n={43} alt="Group B of the Premier Bounty Series Open Qualifier before the first match" />
            <p className={css.info_text}>
                In Group A, Team Royal beat Team Olive 2:0 in the Upper Final. And Team Jade, the champion of{" "}
                <InfoLink onClick={scrollToAnchor("pem-cst", "pem-small")} href="?page=pem-small#pem-cst">Champions Series Tour #1</InfoLink>, did something special:
                it lost its very first match 8-13 against Team Midnight and then won five Best of 3s in a row in the Lower Bracket (against Team Chocolate, Team Midnight, Team Frost, Team Sapphire and Team Blush),
                until Team Olive stopped it 2:0 in the Consolidation Final. In Group B, Team Beige beat Team White 2:0 in the Upper Final and Team White then beat Team Azure 2:0 in the Consolidation Final:
            </p>
            <PbsShot n={44} alt="The finished Lower Bracket of Group A of the Premier Bounty Series Open Qualifier" />
            <PbsShot n={45} alt="The 4 qualifiers of Premier Bounty Series Season I" />
            <p className={css.info_text}>
                I won this Pick&apos;em challenge as well, 109 out of 99 needed Pick&apos;em points. After "Proceed", the 4 qualifiers take the seeds 29-32 of the Premier Bounty Series, at the very end of the Low-Seed Pot:
            </p>
            <PbsShot n={46} alt="Pick'em summary of the Premier Bounty Series Open Qualifier" width="30vw" />
        </section>
        <section>
            <div id="pbs-draft" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Live draft and the Stages</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After "Continue", I land in <b>Stage I</b>, the <b>Round of 32</b>. But all 16 matches are still empty, because nobody has drawn them yet.
                Nobody draws them at all, actually: the teams pick their opponents themselves, in a <b>live draft</b>. It runs in a footer, which is reversed header of Hall of Fame's second header, at the bottom of the screen,
                with the Low-Seed Pot above and the High-Seed Pot below, both sorted by their seeds:
            </p>
            <PbsShot n={5} alt="The live draft of the Round of 32 is about to begin" />
            <p className={css.info_text}>
                First, the Low-Seed Pot takes its places. One by one, the teams fly out of the header into the left slots of the matches, Seed #17 into match #1, Seed #18 into match #2 and so on,
                and the page scrolls along with them:
            </p>
            <PbsShot n={6} alt="The Low-Seed Pot flies into the left slots of the matches" />
            <p className={css.info_text}>
                Then, the High-Seed Pot moves into the middle of the header and the picks begin. The best seed of the Low-Seed Pot picks first, so Team Orange (Seed #17) is highlighted
                and, like a real coach, it goes through the teams it is considering: the yellow ring jumps from circle to circle, until the decision is made and the chosen team flies into the right slot.
            </p>
            <PbsShot n={7} alt="Team Orange (Seed #17) is making the pick, the yellow ring jumps over the High-Seed Pot" />
            <p className={css.info_text}>
                Every coach weighs two things: the chance to win the match and the reward, which is half of the opponent&apos;s bounty (and its better seed).
                And every coach has its own character: most of them play it safe, some are ambitious and a few of them are real bounty hunters.
                That&apos;s why the header always says, what kind of pick it was: one "picks the most beatable opponent", another one "takes a calculated risk" and a third one "goes for the biggest bounty".
                Team Orange took a calculated risk with Team Gray (Seed #8, 39 Bounty Gems), while Team Teal, right after it, went for the most beatable opponent, Team Pink (Seed #14, 21 Bounty Gems):
            </p>
            <PbsShot n={8} alt="Team Orange takes a calculated risk: Team Gray flies into match #1" />
            <p className={css.info_text}>
                On the right side, there is the <b>Speed</b> select (1x, 2x, 4x or 8x), a pause button and an emerald button with the time left, which finishes the show right away.
                The speed starts at 1x again in every Stage. During the show, the page can&apos;t be scrolled by hand: the show itself scrolls to every team, which is picking, so nothing is ever hidden.
                And if the page is reloaded in the middle of it, the show goes on from the exact same moment, even in the middle of a flight.
            </p>
            <PbsShot n={9} alt="Team Charcoal (Seed #28) is making the pick, only five teams are left in the High-Seed Pot" />
            <p className={css.info_text}>
                The last team of the Low-Seed Pot doesn&apos;t have a choice anymore: Team White (Seed #32) got the only team left, Team Indigo (Seed #2, 57 Bounty Gems).
                Then the header slides down, the page scrolls back up and match #1 glows yellow as the current one:
            </p>
            <PbsShot n={10} alt="The Round of 32 after the draft, match #1 is the current one" />
            <p className={css.info_text}>
                All the matches of the Round of 32 are <b>Best of 3</b>. Since the seeds and the bounties are everything here, the match modal shows them above both circles.
                In the very first match, Team Gray had 100 points more than Team Orange (1,273 against 1,173) and was a slight favourite with 54.5%:
            </p>
            <PbsShot n={11} alt="Match modal of Round of 32 #1 with the seeds and bounties of Team Orange and Team Gray" width="35vw" />
            <p className={css.info_text}>
                The series screen has a HUD of its own here as well, made after the broadcasts of a big tournament series with bounties: a slim, dark slate scoreboard with thin lines between its cells.
                Its series opening is a flowing liquid of navy and royal blue with cyan blocks and big floating Bounty coins, the name of the match in huge letters and both teams in big tiles next to the "VS".
                When it is over, the screen splits into rows, which flash cyan and slide away:
            </p>
            <PbsShot n={49} alt="Series opening of Round of 32 #1: Team Orange against Team Gray" />
            <PbsShot n={12} alt="Series screen of a Round of 32 match with the Premier Bounty Series HUD" width="34vw" caption="(The name of the tournament and its trophy always stay in the right corner)" />
            <p className={css.info_text}>
                In the bar, there are the circles of both teams, their round scores with small set squares above them and, in the middle, the round with the mini-round score of the current round below it. The mini-round segments are below the bar.
                In the left corner, the strip of sets shows "BEST OF 3" and a tile for every set with "LIVE", the circle of its winner with its score or a dash, and every now and then, it rolls over to the name of the match.
                The team names slide out from behind the bar only at the start of a set, of an Overtime and of the Penalties. After every round, "ROUND WIN" slides out on the side of its winner, and as soon as the next mini-round is played, it quickly slides back in:
            </p>
            <PbsShot n={56} alt="ROUND WIN of Team Gray at 0-5 with its Momentum Streak below the score" width="46vw" />
            <p className={css.info_text}>
                The Momentum Streak is a small tile, which drops down below the score with "STREAK" and the count. Its top line tells how hot it is: teal from 5 rounds in a row on, orange from 7 on and red from 10 on:
            </p>
            <PbsShot n={50} alt="The Premier Bounty Series HUD at 0-5 with the Momentum Streak of Team Gray" width="46vw" />
            <p className={css.info_text}>
                When a set ends, "SET 1 WIN" slides out on the side of its winner, a block in its color sweeps over the tile of that set and leaves its circle and score there, and a "Next up" card with the score of the series and a countdown shows up in the right corner.
                Below the bar, the winner panel slides in as three cyan rows, settles into the same liquid as the series opening and flips the circle of the winner like a coin. The Bounty coins are there only in the Premier Bounty Series and its Open Qualifier:
            </p>
            <PbsShot n={51} alt="The set end: SET 1 WIN, the winner panel of Team Gray and the Next up card for Set 2" width="46vw" />
            <p className={css.info_text}>
                One round before the end, "SET POINT" with a checkered flag or "MATCH POINT" with a trophy slides out on the side of that team (in the Penalties, the same panel says "SHOOTS" with a crosshair). Before an Overtime, the "Next up" card shows the tied score, and during it, a small tab below the bar tells which Overtime it is and how many rounds are needed:
            </p>
            <PbsShot n={52} alt="STAGE II POINT for Team Gray at 11-12 in the Decider" width="46vw" />
            <PbsShot n={53} alt="Next up Overtime at 12-12, after the ROUND WIN of Team Orange" width="46vw" />
            <PbsShot n={54} alt="The Premier Bounty Series HUD at the start of the Overtime of the Decider, with the team names rolled out" width="46vw" />
            <p className={css.info_text}>
                If a set goes all the way to the Extended Rounds, they are compared on six blinds, which close one by one in the color of the winner. The big coins behind them are only there in the Premier Bounty Series:
            </p>
            <PbsShot n={57} alt="The Extended Rounds comparison in Premier Bounty Series" width="46vw" />
            <p className={css.info_text}>
                And at the end, the middle turns into the "GG" in the color of the winner with the series score above it, the winner&apos;s side fills up with its color, the loser&apos;s side goes dark and the bigger "Series winner" panel slides in below the bar:
            </p>
            <PbsShot n={55} alt="GG: Team Gray wins the Decider 14-16 and the series 1-2" width="46vw" />
            <p className={css.info_text}>
                The stakes in the match modal have a second line now. The winner "qualifies to Round of 16" and, if it was the High-Seed Pot team, "keeps its bounty". If it was the Low-Seed Pot team, it "takes the bounty away".
                The loser "flies out of the tournament". Once the match is finished, the modal shows what changed: Team Gray won the Decider 16-14 in Overtime, so it kept its Seed #8 and all of its 39 Bounty Gems,
                while Team Orange flew out with nothing:
            </p>
            <PbsShot n={13} alt="Finished match modal of Round of 32 #1: Team Gray keeps Seed #8 and its 39 Bounty Gems" width="35vw" />
            <p className={css.info_text}>
                There were three upsets in the Round of 32: Team Teal (Seed #18) beat Team Pink (Seed #14), Team Brown (Seed #21) beat Team Red (Seed #12), and the biggest one of them:
                Team White, the very last seed, beat Team Indigo (Seed #2) 2:0, the first set 16-14 in Overtime. So Team White jumped from Seed #32 to <b>Seed #2</b> and took 29 of Team Indigo&apos;s 57 Bounty Gems.
                Everywhere else, the High-Seed Pot kept its bounties. The navigation in the top left corner leads back to Stage I at any moment:
            </p>
            <PbsShot n={14} alt="Finished Stage I of Premier Bounty Series Season I" />
            <p className={css.info_text}>
                Right after the last match of the Round of 32, <b>Stage II</b> starts with its own Tournament Intro Screen. The 16 teams left are split into two Pots again, this time by their current seeds and bounties:
            </p>
            <PbsShot n={15} alt="Tournament Intro Screen of Stage II with the new Pots" />
            <p className={css.info_text}>
                And there is a new draft. The <b>Round of 16</b> is <b>Best of 3</b> as well, but every team here carries a bounty already, so there is nothing left to keep:
                whoever wins, "takes the bounty away". Its 8 matches are in two columns, so all of them fit on the screen:
            </p>
            <PbsShot n={16} alt="The live draft of the Round of 16" />
            <PbsShot n={17} alt="The Round of 16 after the draft" />
            <p className={css.info_text}>
                This time, the Low-Seed Pot hit back: four of the eight matches went to the underdogs. Team Mint (Seed #9) beat Team White 2:0, Team Salmon beat Team Gray 2:0
                and Team Green beat Team Cyan 2:0. But the biggest one was Team Chartreuse (Seed #16), the champion of
                <InfoLink onClick={scrollToAnchor("gcc", "gpl")} href="?page=gpl#gcc"> Global Challenger Cup #1</InfoLink>: it beat Team Blue, Seed #1 and the champion of three Tier 1 tournaments in a row, 2:0 (13-11 and 13-10).
                That was the end of Team Blue&apos;s Unbeaten Streak, and Team Chartreuse jumped from Seed #16 to <b>Seed #1</b> and from 15 to 45 Bounty Gems:
            </p>
            <PbsShot n={18} alt="Finished Stage II of Premier Bounty Series Season I" />
            <p className={css.info_text}>
                The last 8 teams go to the <b>Finals</b>, again with a Tournament Intro Screen and again with a new draft.
                The Finals have the <b>Quarterfinals</b> (<b>Best of 5</b>) on the left, but they are not connected to the Semifinals: after the Quarterfinals, the 4 teams left are drafted one more time.
                And look at the Pots: Team Chartreuse is in the High-Seed Pot with Seed #1, while Team Black has more Bounty Gems (55) than Team Chartreuse (45), but only Seed #5:
            </p>
            <PbsShot n={19} alt="Tournament Intro Screen of the Finals with the Pots of the last 8 teams" />
            <PbsShot n={20} alt="The live draft of the Quarterfinals" />
            <p className={css.info_text}>
                Team Black went for exactly that Team Chartreuse. Team Green took Team Lime (Seed #4), Team Silver took Team Mint (Seed #2) and Team Salmon was left with Team Yellow (Seed #3):
            </p>
            <PbsShot n={21} alt="The Quarterfinals after the draft" />
            <p className={css.info_text}>
                In the Quarterfinals, the loser&apos;s stake text is "path ends here, for now!" and the winner&apos;s second line is the bounty again.
                And Team Black didn&apos;t give Team Chartreuse a single set: 3:0, the first one 16-13 in Overtime. So Team Black took over Seed #1, and 23 of Team Chartreuse&apos;s 45 Bounty Gems went to it:
            </p>
            <PbsShot n={22} alt="Finished match modal of Quarterfinal #1: Team Black beats Team Chartreuse 3:0" width="35vw" />
            <p className={css.info_text}>
                And the other three Quarterfinals went to the Low-Seed Pot as well: Team Green beat Team Lime 3:1, Team Mint beat Team Silver 3:2 and Team Salmon beat Team Yellow 3:2.
                Then, the draft of the <b>Semifinals</b> took place. As soon as a Semifinal is built, the circles in the Grand Final and in the Third Place Decider already show, which two teams can get there:
            </p>
            <PbsShot n={23} alt="The live draft of the Semifinals, the Grand Final and the Third Place Decider already show their contenders" />
            <p className={css.info_text}>
                The Semifinals and the Third Place Decider are <b>Best of 7</b>, the Grand Final is <b>Best of 9</b>. Both Semifinals went the full seven sets: Team Salmon beat Team Black 4:3 and took over its Seed #1,
                and Team Green lost the first three sets against Team Mint and then won four in a row. In the Third Place Decider, there is no bounty to win anymore (both losers of the Semifinals lost theirs),
                so it has no second stake line. Team Mint won it 4:3, the seventh set 13-11:
            </p>
            <PbsShot n={24} alt="The Finals after the Semifinals, the Grand Final is next" />
            <p className={css.info_text}>
                The Grand Final was Team Salmon (Seed #1, 124 Bounty Gems) against Team Green (Seed #2, 118 Bounty Gems), two teams, which started the whole Premier Bounty Series in the Low-Seed Pot. The prediction gave Team Green <b>48.7%</b>:
            </p>
            <PbsShot n={25} alt="Match modal of the Grand Final of Premier Bounty Series Season I" width="35vw" />
            <PbsShot n={26} alt="Series screen of the Bo9 Grand Final with the Premier Bounty Series HUD" width="34vw" />
            <p className={css.info_text}>
                And it went all the way to the ninth set. Team Salmon won the third set 22-20 in Triple Overtime and led 4:3 after seven sets, but Team Green won the last two (13-10 and 13-9). 5:4, Team Green is the champion,
                and the Premier Bounty Series has its own trophy, a purple triangle with a big emerald Bounty Gem and curved blades:
            </p>
            <PbsShot n={27} alt="Winners' screen of Premier Bounty Series Season I with the Premier Bounty Series trophy" width="28vw" />
            <p className={css.info_text}>
                The Pick&apos;em summary counts every round: the Rounds of 32 and 16, the Quarterfinals and the Semifinals, and the Third Place Decider and the Grand Final, if they were guessed.
                This time, I won it: 103 out of 76 needed Pick&apos;em points.
            </p>
            <PbsShot n={28} alt="Pick'em summary of Premier Bounty Series Season I" width="30vw" />
            <p className={css.info_text}>
                One last thing about the bounties: a team which ends the tournament still holding a bounty, gets a <b>bonus</b> on top of its last match. The final bounty is divided by 4 and rounded up,
                and the result is added to the team&apos;s points as a free addition, outside of all the usual limits. It has its own green label below the usual points in the match modal.
                Team Green finished with <b>180 Bounty Gems</b> (118 of its own and 62 from Team Salmon), so it got +45 points on top of its +146:
            </p>
            <PbsShot n={29} alt="Finished match modal of the Grand Final with the +45 bounty bonus of Team Green" width="35vw" />
            <PbsShot n={30} alt="Finished Finals of Premier Bounty Series Season I with the end buttons" />
        </section>
        <section>
            <div id="pbs-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The emerald trophy and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                In the Leaderboard, the Premier Bounty Series trophy gets its own icon. It is worth more than the silver PEM trophy and less than the golden one, so it is placed between them.
                Team Green has it now, while Team Blue is still the 1st one with 1,742 points, even without its Unbeaten Streak. The 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with every other Tier 1 tournament (see{" "}
                <InfoLink onClick={scrollToAnchor("pem-rewards", "pem-small")} href="?page=pem-small#pem-rewards">Trophies, medals and Hall of Fame</InfoLink>
                ):
            </p>
            <PbsShot n={31} alt="Leaderboard after Premier Bounty Series Season I" />
            <p className={css.info_text}>
                Team Green gained 332 points in this tournament (the 45 points of the Bounty bonus are included in them) and went 11 places up to the 2nd place, and Team Salmon went 5 places up to the 5th one.
            </p>
            <p className={css.info_text}>
                In the Hall of Fame, there are two new cards: the card of the Premier Bounty Series Season I with its trophy and the top four, and the card of its Open Qualifier:
            </p>
            <PbsShot n={32} alt="Hall of Fame with the card of Premier Bounty Series Season I" />
            <p className={css.info_text}>
                Its summary starts with all teams and both Pots with their seeds and bounties, where the 4 teams from the Open Qualifier glow golden, and a link to the Open Qualifier&apos;s bracket. Then come the whole Stage I, all teams to Stage II with their new seeds and bounties, the whole Stage II,
                all teams to the Finals, the Finals themselves, the podium with the trophy and the 5th-8th places. The losers of the Quarterfinals are 5th to 8th, in the order of the matches:
            </p>
            <PbsShot n={33} alt="Hall of Fame, Premier Bounty Series Season I: all teams and both Pots" />
            <PbsShot n={34} alt="Hall of Fame, Premier Bounty Series Season I: Stage I" />
            <PbsShot n={35} alt="Hall of Fame, Premier Bounty Series Season I: the end of Stage I and all teams to Stage II" />
            <PbsShot n={36} alt="Hall of Fame, Premier Bounty Series Season I: Stage II and all teams to the Finals" />
            <PbsShot n={37} alt="Hall of Fame, Premier Bounty Series Season I: the Finals" />
            <PbsShot n={38} alt="Hall of Fame, Premier Bounty Series Season I: the podium with the trophy" />
            <PbsShot n={39} alt="Hall of Fame, Premier Bounty Series Season I: the places 5-8" />
            <p className={css.info_text}>
                And the Open Qualifier&apos;s summary looks the same as the one of the Global Challenger Cup Open Qualifier: all teams, the Play-in, both Group brackets and the qualified teams with a link to the summary of the Premier Bounty Series:
            </p>
            <PbsShot n={47} alt="Hall of Fame, Premier Bounty Series Open Qualifier Season I: all teams and the Play-in" />
            <PbsShot n={48} alt="Hall of Fame, Premier Bounty Series Open Qualifier Season I: the qualified teams and the link to the Premier Bounty Series" />
            <p className={css.info_text}>
                Who is going to hunt the bounties next time? That&apos;s up to Season 3. The next event of my Season 2 was played in a city of its own, see the{" "}
                <InfoLink onClick={scrollToAnchor("pgx-overview", "pgx")} href="?page=pgx#pgx-overview">PGX</InfoLink> tab.
            </p>
        </section>
    </>
);

const PGX_IMAGES = import.meta.glob("../../../assets/images/pgx-*.webp", { eager: true, import: "default" });
const pgxImg = (n) => PGX_IMAGES[`../../../assets/images/pgx-${String(n).padStart(2, "0")}.webp`];

const PgxShot = ({ n, ...props }) => <PemShot src={pgxImg(n)} {...props} />;

const PgxSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="pgx-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>A city of its own</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The fifth event of my Season 2 was the <b>PGX Grandmasters</b>, a Tier 1 tournament, which, for the first time, includes nearly every team of the Leaderboard.
                Same as the PEM Tournaments, it is three tournaments, played one after another, but here, every one of them is a step on the same ladder: <br />
                • <b>PGX Candidate Masters</b> (Qualifier): its 4 best teams go up to the International Masters <br />
                • <b>PGX International Masters</b> (Tier 1.5): only its winner goes up to the Grandmasters <br />
                • <b>PGX Grandmasters</b> itself (Tier 1)
            </p>
            <p className={css.info_text}>
                The city of the PGX tournaments shows up as a host city pill as well, and the PGX International Masters is played in the city of its Grandmasters.
            </p>
            <p className={css.info_text}>
                And every edition is played in its own <b>host city</b>. When a Season is drawn, one of 12 cities is drawn for its PGX Grandmasters: Bucharest, Cluj-Napoca, Antwerp, Kraków, Belgrade, Vienna, Singapore, Kuala Lumpur, Copenhagen, Fort Worth, Vancouver or Astana
                (never the same city twice in a row), and all three tournaments carry its name. My very first one took place in <b>Jönköping</b>, so it was the <b>PGX Grandmasters Jönköping #1</b>.
                The city stays with the tournament everywhere: in the titles, in the series screen, in the Hall of Fame and even in the title of the Leaderboard after it.
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                The teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>): <br />
                • Top 1-15 → Invited straight to the <b>PGX Grandmasters</b> <br />
                • Top 16-26 → Start in the <b>Main Bracket</b> of the International Masters <br />
                • Top 27-32 → Start in the <b>Entry Round</b> of the International Masters <br />
                • Top 33-40 → Start in the <b>Group Stage</b> of the Candidate Masters <br />
                • Top 41-64 → Start in the <b>Play-ins</b> of the Candidate Masters
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "PGX Grandmasters" option as well, with a divider before every one of these places:
            </p>
            <PgxShot n={2} alt="Leaderboard with the divider between the PGX Grandmasters and the PGX International Masters" />
            <PgxShot n={3} alt="Leaderboard with the divider between the Main Bracket and the Entry Round" />
            <PgxShot n={4} alt="Leaderboard with the divider between the International Masters and the Group Stage of the Candidate Masters" />
            <PgxShot n={5} alt="Leaderboard with the divider between the Group Stage and the Play-ins of the Candidate Masters" />
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played it right after{" "}
                <InfoLink onClick={scrollToAnchor("pbs-rewards", "pbs")} href="?page=pbs#pbs-rewards">Premier Bounty Series Season I</InfoLink>.
            </p>
        </section>
        <section>
            <div id="pgx-cm" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PGX Candidate Masters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The first step is the <b>PGX Candidate Masters</b>, a Qualifier for the 32 lowest teams. Its Tournament Intro Screen shows them split by where they start: the 8 teams of the Group Stage (places 33-40) and the 24 teams of the Play-ins (places 41-64):
            </p>
            <PgxShot n={6} alt="Tournament Intro Screen of PGX Candidate Masters Jönköping #1" />
            <p className={css.info_text}>
                The <b>Play-ins</b> are two knockout rounds, all <b>Best of 3</b>. In <b>Play-in Round 1</b>, places 49-64 play each other (the best of them against the worst one and so on),
                and in <b>Play-in Round 2</b>, places 41-48 wait for them: the best of them meets the winner of the closest match of Round 1 (56th against 57th), the worst of them meets the winner of 49th against 64th. The 8 winners of Round 2 go to the Group Stage:
            </p>
            <PgxShot n={7} alt="The Play-ins of the Candidate Masters before the first match" />
            <PgxShot n={8} alt="Match modal of Play-in Round 1 #1" width="35vw" />
            <p className={css.info_text}>
                All three PGX tournaments share their own HUD: a dark navy, rounded one, made after the broadcasts of a big Major organizer, where the city of the tournament is always written next to its name.
                Its series opening shows the tournament with its city, the match and both teams:
            </p>
            <PgxShot n={38} alt="Series opening of Play-in Round 1 #1: Team Sapphire against Team Copper" />
            <p className={css.info_text}>
                Here, the team names are inside the bar, right next to the circles, with a small circle below the name for every set a team needs and the mini-round pills above it. In the middle, there are the round "/24" and the half.
                The Momentum Streak is the most colorful one of all the HUDs: from 5 won rounds in a row on, a heat map of small glowing dots burns below the team&apos;s name, it gets more and more colors and moves faster the longer the streak lasts, and "IN A ROW" tells its length:
            </p>
            <PgxShot n={39} alt="Team Copper on a Momentum Streak of 5 with the heat map below its name" />
            <p className={css.info_text}>
                One round before the end, "SET POINT" or "MATCH POINT" lights up red below the round and the bar gets a red frame. The Overtimes and the set ends are a panel with three cells and an orange (Overtime) or blue (set end) header,
                which slides over the bar, and during the Overtime, an orange tag hangs below the middle of the bar:
            </p>
            <PgxShot n={40} alt="SET POINT for Team Sapphire at 12-11" />
            <PgxShot n={41} alt="The Overtime panel: tied 12-12, next up Overtime, first to 16" />
            <PgxShot n={42} alt="The set end panel: Set 1 complete with the set score, the set winner and Set 2 next up" />
            <p className={css.info_text}>
                When the series is over, the whole bar turns into the color of the winner for a moment and tells who has won it:
            </p>
            <PgxShot n={44} alt="The bar in the color of Team Copper, which wins the series" />
            <p className={css.info_text}>
                Then the bar comes back with the "GG" and the series score in the middle. The half of the winner keeps its color and its name gets a crown, while the half of the loser turns gray:
            </p>
            <PgxShot n={43} alt="GG: Team Copper wins the series 2-1" />
            <p className={css.info_text}>
                The Extended Rounds come up one by one on a big screen, which flips over for the next one. Every won one charges the battery of the team by one more cell:
            </p>
            <PgxShot n={45} alt="The Extended Rounds comparison in PGX Grandmasters Jönköping" />
            <p className={css.info_text}>
                The trophy in the tab above the bar tells which step of the ladder it is: the Candidate Masters, a Qualifier, has none at all, the International Masters has a medal and only the Grandmasters has the PGX trophy.
            </p>
            <p className={css.info_text}>
                Team Spring, the 57th team, won both of its Play-ins 2:0, the second one against Team Emerald, the best team of Round 2. Team Copper, the very last one, beat Team Sapphire and Team Wine, and Team Midnight and Team Apricot went through both rounds as well:
            </p>
            <PgxShot n={9} alt="The finished Play-ins of the Candidate Masters" />
            <p className={css.info_text}>
                Once the Play-ins are over, the <b>Group Stage</b> starts right away and a new navigation shows up on the left: <b>Play-ins</b>, <b>Group Stage</b> and <b>Deciders</b>, every phase as soon as it exists, so you can always look back.
                The Group Stage has <b>Groups A-D</b> with 4 teams each: the places 33-40 and the 8 Play-in winners are drawn from 4 Pots, so every Group gets two teams of each kind,
                and only while you are on the Group Stage, the "Group A | Group B | Group C | Group D" navigation at the top lets you switch between them (it stays below the title, while scrolling, same as in the{" "}
                <InfoLink onClick={scrollToAnchor("big-main-event", "pem-big")} href="?page=pem-big#big-main-event">PEM Big Tournament</InfoLink>).
                Every Group is the same small Double Elimination bracket as in Stage I of the PEM Big Tournament, but the <b>Opening Round is Best of 1</b>, while the Winners&apos; Match, the Elimination Match and the Decider Match are <b>Best of 3</b>.
                The winner of the Winners&apos; Match is 1st of the Group, the winner of the Decider Match is 2nd:
            </p>
            <PgxShot n={10} alt="The finished Group C of the Candidate Masters with the vertical navigation on the left and the Group navigation at the top" />
            <p className={css.info_text}>
                Remember Team Honey from{" "}
                <InfoLink onClick={scrollToAnchor("big-ecl", "pem-big")} href="?page=pem-big#big-ecl">Elite Competition League #1</InfoLink>? Here, it started in the Group Stage as the 35th team, beat Team Midnight 13-2,
                lost the Winners&apos; Match 1:2 against Team Frost and then beat that same Team Midnight 2:0 in the Decider Match. Keep an eye on it.
            </p>
            <p className={css.info_text}>
                The 1st and the 2nd team of every Group then play the <b>Deciders</b>, 4 matches crosswise: 1st of Group A against 2nd of Group B, 1st of Group B against 2nd of Group A, and the same with Groups C and D. All of them are <b>Best of 3</b>{" "}
                and the 4 winners qualify for the International Masters. Team Blush beat Team Azure 2:1, Team Jade beat Team Ivory 2:0, Team Frost beat Team Apricot 2:1 and Team Honey beat Team Ruby 2:1:
            </p>
            <PgxShot n={11} alt="The finished Deciders of the Candidate Masters with the end buttons" />
            <PgxShot n={12} alt="The 4 qualifiers of PGX Candidate Masters Jönköping #1" />
            <p className={css.info_text}>
                And the Pick&apos;em challenge? Lost by a single point: 79 out of 80 needed Pick&apos;em points. Painful.
            </p>
            <PgxShot n={13} alt="Pick'em summary of the Candidate Masters" width="30vw" />
        </section>
        <section>
            <div id="pgx-im" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PGX International Masters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second step is the <b>PGX International Masters</b>, a Tier 1.5 tournament with 21 teams: places 16-26 start right in the Main Bracket, while places 27-32 and the 4 teams from the Candidate Masters (which glow golden) have to go through the Entry Round first:
            </p>
            <PgxShot n={14} alt="Tournament Intro Screen of PGX International Masters Jönköping #1" />
            <p className={css.info_text}>
                The <b>Entry Round</b> has 5 <b>Best of 3</b> matches, and the qualifiers get it the hard way: they play against the best teams of the Entry Round. The 5 winners join the 11 teams of the Main Bracket.
                The navigation on the left has the <b>Entry Round</b> and, once it is over, the <b>Main Bracket</b>:
            </p>
            <PgxShot n={15} alt="The Entry Round of the International Masters before the first match" />
            <PgxShot n={16} alt="Match modal of the first Entry Round match" width="35vw" />
            <p className={css.info_text}>
                All 4 qualifiers made it: Team Frost beat Team Magenta, Team Blush beat Team Gold, Team Honey beat Team Charcoal and Team Jade beat Team Royal, and Team Olive beat Team Beige for the fifth spot.
                The <b>Main Bracket</b> is a Double Elimination bracket with a Grand Final, exactly like the one of the{" "}
                <InfoLink onClick={scrollToAnchor("big-ecl", "pem-big")} href="?page=pem-big#big-ecl">Elite Competition League</InfoLink>: the Opening Round, the Upper Quarterfinals and the Upper Semifinals are <b>Best of 1</b>,
                the Grand Final is <b>Best of 5</b> and all the other matches are <b>Best of 3</b>. But here, there are no medals to share: <b>only the winner</b> goes up to the Grandmasters.
            </p>
            <p className={css.info_text}>
                And that winner was Team Honey again. It lost its Opening Round 10-13 against Team Brown and then won every single Best of 3 in the Lower Bracket: against Team Violet, Team White, Team Pink, Team Brown (2:0, revenge!),
                Team Crimson in the Lower Final and Team Teal in the Consolidation Final. And in the Grand Final, it beat Team Amber, which had won the Upper Bracket, 3:1:
            </p>
            <PgxShot n={17} alt="The finished Upper Bracket of the International Masters with the Grand Final" />
            <PgxShot n={18} alt="The finished Lower Bracket of the International Masters" />
            <p className={css.info_text}>
                The Winners&apos; Screen has no quotes, and as a Tier 1.5 tournament, its winner gets the Tier 1.5 medal in the Leaderboard, while 2nd and 3rd place count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals. But the winner also gets a golden <b>"Qualified to PGX Grandmasters"</b> badge with the PGX trophy on its podium:
            </p>
            <PgxShot n={19} alt="Winners' screen of PGX International Masters Jönköping #1 with the Qualified to PGX Grandmasters badge" />
            <p className={css.info_text}>
                This Pick&apos;em challenge, I won: 68 out of 54 needed Pick&apos;em points.
            </p>
            <PgxShot n={20} alt="Pick'em summary of the International Masters" width="30vw" />
        </section>
        <section>
            <div id="pgx-gm" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>PGX Grandmasters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The last step is the <b>PGX Grandmasters</b>: the 15 teams invited via the Leaderboard and the winner of the International Masters, Team Honey, which started the whole PGX Grandmasters as the 35th team:
            </p>
            <PgxShot n={21} alt="Tournament Intro Screen of PGX Grandmasters Jönköping #1" />
            <p className={css.info_text}>
                It starts with one <b>Swiss Stage</b> of 16 teams, the same as the Stages of{" "}
                <InfoLink onClick={scrollToAnchor("swiss-stage", "official")} href="?page=official#swiss-stage">Official</InfoLink>: 3 wins to go through, 3 losses to fly out and 8 teams go through. But here, <b>every single match is Best of 3</b>, from the 0:0 net to the 2:2 net:
            </p>
            <PgxShot n={22} alt="The Swiss Stage of PGX Grandmasters Jönköping #1 before the first match" />
            <PgxShot n={23} alt="Match modal of the first Swiss Stage match" width="35vw" />
            <p className={css.info_text}>
                The PGX Grandmasters has its own trophy, a blue crystal in a cage of silver blades with golden details, and the HUD shows it in the tab above the bar:
            </p>
            <PgxShot n={24} alt="Series screen of a Swiss Stage match with the PGX trophy in the HUD" width="34vw" />
            <p className={css.info_text}>
                Team Blue and Team Silver went through with 3:0. And Team Honey? It lost its first two matches against Team Yellow and Team Khaki, so it stood at 0:2, one loss away from the exit.
                And then it won three Best of 3s in a row: against Team Black, Team Cyan and, in the 2:2 net, against that same Team Khaki, 2:0:
            </p>
            <PgxShot n={25} alt="The finished Swiss Stage of PGX Grandmasters Jönköping #1" />
            <p className={css.info_text}>
                The Playoffs are the standard 8-team ones, but with their own formats: the Quarterfinals are <b>Best of 3</b>, the Semifinals and the Third Place Decider are <b>Best of 5</b> and the Grand Final is <b>Best of 7</b>.
                Team Honey&apos;s journey ended there, 1:2 against Team Silver. Team Green beat Team Silver 3:2 in the Semifinal, Team Blue didn&apos;t lose a single set against Team Salmon and Team Indigo,
                and in the Grand Final, Team Blue beat Team Green 4:1. Team Indigo took the Third Place 3:2 against Team Silver:
            </p>
            <PgxShot n={26} alt="The finished Playoffs of PGX Grandmasters Jönköping #1 with the end buttons" />
            <PgxShot n={27} alt="Winners' screen of PGX Grandmasters Jönköping #1 with the PGX trophy" width="28vw" />
            <p className={css.info_text}>
                And the last Pick&apos;em challenge of Jönköping was won as well: 130 out of 109 needed Pick&apos;em points.
            </p>
            <PgxShot n={28} alt="Pick'em summary of PGX Grandmasters Jönköping #1 while its cards are still appearing: 16/33 Swiss Stage matches, 2/4 Quarterfinals and 2/2 Semifinals" width="30vw" />
        </section>
        <section>
            <div id="pgx-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The PGX trophy and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The PGX trophy gets its own icon in the Leaderboard, worth the same as the silver PEM trophy, and the title of the Leaderboard tells the city as well: "Leaderboard after PGX Grandmasters Jönköping #1".
                Team Blue is still the 1st one, now with one more trophy and a new Unbeaten Streak of 6:
            </p>
            <PgxShot n={29} alt="Leaderboard after PGX Grandmasters Jönköping #1" />
            <p className={css.info_text}>
                In the Hall of Fame, there are three new cards, all with the city in their names: the PGX Grandmasters card with its trophy, the International Masters card with the "Qualified to PGX Grandmasters" badge below its winner, and the Candidate Masters card with the Qualifier badge and its 4 qualifiers:
            </p>
            <PgxShot n={30} alt="Hall of Fame with the cards of PGX Grandmasters Jönköping #1" />
            <p className={css.info_text}>
                The Candidate Masters&apos; summary starts with all teams, split into the Group Stage and the Play-ins. Then come the Play-ins, all teams to the Group Stage, the Group Stage (one Group at a time, with the Group navigation, which stays below the title),
                all teams to the Deciders, the Deciders and the qualified teams with a link to the International Masters:
            </p>
            <PgxShot n={31} alt="Hall of Fame, PGX Candidate Masters Jönköping #1: all teams and the Play-ins" />
            <PgxShot n={32} alt="Hall of Fame, PGX Candidate Masters Jönköping #1: the Group Stage with its navigation" />
            <PgxShot n={33} alt="Hall of Fame, PGX Candidate Masters Jönköping #1: the qualified teams and the link to the International Masters" />
            <p className={css.info_text}>
                The International Masters&apos; summary has all teams, split into the Main Bracket and the Entry Round, where the 4 qualifiers glow golden (hovering onto them says "via the Candidate Masters") and a link leads back to the Candidate Masters.
                Then come the Entry Round, all teams to the Main Bracket, the Main Bracket and the podium with the badge, and a link to the Grandmasters:
            </p>
            <PgxShot n={34} alt="Hall of Fame, PGX International Masters Jönköping #1: all teams with the glowing qualifiers and the Entry Round" />
            <PgxShot n={35} alt="Hall of Fame, PGX International Masters Jönköping #1: the podium with the Qualified to PGX Grandmasters badge" />
            <p className={css.info_text}>
                And the Grandmasters&apos; summary has all teams, where Team Honey glows golden ("via the International Masters") with a link to the International Masters, then the Swiss Stage, all teams to the Playoffs, the Playoffs, the podium with the trophy and the 5th-8th places:
            </p>
            <PgxShot n={36} alt="Hall of Fame, PGX Grandmasters Jönköping #1: all teams, the link to the International Masters and the Swiss Stage" />
            <PgxShot n={37} alt="Hall of Fame, PGX Grandmasters Jönköping #1: the podium with the PGX trophy" />
            <p className={css.info_text}>
                Which city is going to be next? The one, which Season 3 draws for it. My Season 2 went on with a tournament, which starts at the very bottom of a ladder, see the{" "}
                <InfoLink onClick={scrollToAnchor("ess-overview", "ess")} href="?page=ess#ess-overview">Elite Star Series</InfoLink> tab.
            </p>
        </section>
    </>
);

const ESS_IMAGES = import.meta.glob("../../../assets/images/ess-*.webp", { eager: true, import: "default" });
const essImg = (n) => ESS_IMAGES[`../../../assets/images/ess-${String(n).padStart(2, "0")}.webp`];

const EssShot = ({ n, ...props }) => <PemShot src={essImg(n)} {...props} />;

const EssSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="ess-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Climbing to the stars</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The sixth event of my Season 2 was the <b>Elite Star Series</b>, a Tier 1 tournament, which, same as the PGX Grandmasters, includes every single team of the Leaderboard.
                It is three tournaments, played one after another, and the third one is the main event: <br />
                • <b>Elite Star Series Ladder Qualifier</b> (Qualifier): its 4 Ladder winners go up to the Challenger <br />
                • <b>Elite Star Series Challenger</b> (Tier 1.5): its 2 Semifinal winners go up to the main event <br />
                • <b>Elite Star Series</b> itself (Tier 1)
            </p>
            <p className={css.info_text}>
                The Elite Star Series is played in Madrid or Budapest, and its Challenger in the same city as the main event.
            </p>
            <p className={css.info_text}>
                <b>Tier 1.5</b> is the same tier as the one of the PGX International Masters: its badge is orange, and it is worth less than a Tier 1 tournament and more than a Tier 2 one. All three tournaments share the same number, so my first one was the <b>Elite Star Series #1</b>,
                with the <b>Elite Star Series Ladder Qualifier #1</b> and the <b>Elite Star Series Challenger #1</b> before it.
            </p>
            <p style={{ marginTop: '12px' }} className={css.info_text}>
                The teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>): <br />
                • Top 1-6 → Invited straight to the <b>Elite Star Series</b> <br />
                • Top 7-18 → Start in the <b>Challenger</b> <br />
                • Top 19-64 → Start in the <b>Ladder Qualifier</b>
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has an "Elite Star Series" option as well, with a divider before both of these places:
            </p>
            <EssShot n={2} alt="Leaderboard with the divider between the Elite Star Series and the Challenger" />
            <EssShot n={3} alt="Leaderboard with the divider between the Challenger and the Ladder Qualifier" />
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played it right after{" "}
                <InfoLink onClick={scrollToAnchor("pgx-rewards", "pgx")} href="?page=pgx#pgx-rewards">PGX Grandmasters Jönköping #1</InfoLink>.
            </p>
        </section>
        <section>
            <div id="ess-lq" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Elite Star Series Ladder Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The first step is the <b>Ladder Qualifier</b> for the 46 lowest teams. They are spread over <b>4 Ladders</b> with a snake seeding (the 1st of them goes to Ladder A, the 2nd to Ladder B and so on, and then back from Ladder D to Ladder A),
                so all four Ladders are equally strong: Ladders A and B got 11 teams, Ladders C and D 12. The Tournament Intro Screen shows every Ladder, from its top seed to its lowest one:
            </p>
            <EssShot n={4} alt="Tournament Intro Screen of Elite Star Series Ladder Qualifier #1 with its 4 Ladders" />
            <p className={css.info_text}>
                A Ladder starts at the very bottom: on <b>Rung 1</b>, its two lowest seeds play each other. The winner climbs one rung up and meets the next higher seed, who has been waiting there, and so on, until the <b>Top Rung</b>, where the top seed of the Ladder waits.
                Every rung is <b>Best of 1</b>, only the Top Rung is <b>Best of 3</b>, and a single loss sends a team out. The winner of the Top Rung takes the golden <b>"Challenger spot"</b> at the top of its Ladder:
            </p>
            <EssShot n={5} alt="The 4 Ladders of the Ladder Qualifier with the Challenger spots and the Top Rungs" />
            <p className={css.info_text}>
                All four Ladders climb together, one rung at a time, and the Top Rungs are played last. The longer Ladders C and D start one rung earlier, so the first match was Rung 1 of Ladder C, and the page scrolls right down to it:
            </p>
            <EssShot n={6} alt="The bottom of the Ladders with the current match on Rung 1 of Ladder C" />
            <EssShot n={7} alt="Match modal of Rung 1 of Ladder C: Team Ocean against Team Sunflower" width="35vw" />
            <p className={css.info_text}>
                All three tournaments of the Elite Star Series use the HUD of the{" "}
                <InfoLink onClick={scrollToAnchor("big-ecl", "pem-big")} href="?page=pem-big#big-ecl">Elite Competition League</InfoLink>, but with "ESS" in its tab, and its series opening spreads the name of the tournament over the whole screen as well:
            </p>
            <EssShot n={8} alt="Series opening of Rung 1 of Ladder C: Team Ocean against Team Sunflower" />
            <p className={css.info_text}>
                In the Ladder Qualifier, it is a simplified version of it: no "ROUND ● WINNER" banners after the rounds and no "MATCH ● WINNER" banner at the end. Instead, right after the "GG", a tag in the color of the winner tells who wins the series.
                Team Sunflower, the very last team of the Leaderboard, won its Rung 1 13-3 against Team Ocean (and then lost its Rung 2 9-13 against Team Slate):
            </p>
            <EssShot n={9} alt="The simplified HUD of the Ladder Qualifier during Rung 1 of Ladder C" />
            <EssShot n={10} alt="GG: Team Sunflower wins the series 13-3 with the tag below the bar" />
            <p className={css.info_text}>
                The climbers of this Ladder Qualifier were Team Rose and Team Turquoise. Team Rose, the lowest seed of Ladder B, won 6 rungs in a row (Team Seafoam, Team Sky, Team Chocolate, Team Spring, Team Raspberry and Team Royal) and fell off on Rung 7, 10-13 against Team Charcoal.
                Team Turquoise won 5 rungs in Ladder D and lost on Rung 9 14-16 in the Overtime against Team Gold, which then beat Team Coral, but lost the Top Rung 1:2 against Team Orange.
                Team Ivory beat Team Frost, Team Violet and Team Lavender in Ladder A and won the first set of the Top Rung against Team Amber, but Team Amber won the next two.
                Team Plum beat Team White 16-13 and then Team Navy 2:1, and Team Jade beat Team Magenta and then Team Brown 2:1:
            </p>
            <EssShot n={11} alt="The finished Ladders with the 4 Challenger spots and the end buttons" />
            <EssShot n={12} alt="The 4 qualifiers of Elite Star Series Ladder Qualifier #1" />
            <p className={css.info_text}>
                And the Pick&apos;em challenge? Won by a single point this time: 31 out of 30 needed Pick&apos;em points. The Pick&apos;em summary counts the matches of all four Ladders together, split by the rungs:
            </p>
            <EssShot n={13} alt="Pick'em summary of the Ladder Qualifier" width="30vw" />
        </section>
        <section>
            <div id="ess-ch" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Elite Star Series Challenger</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second step is the <b>Challenger</b>, a Tier 1.5 tournament just like the PGX International Masters, with 16 teams: the places 7-18 of the Leaderboard and the 4 Ladder winners, which glow golden:
            </p>
            <EssShot n={14} alt="Tournament Intro Screen of Elite Star Series Challenger #1" />
            <p className={css.info_text}>
                It starts with a <b>Group Stage</b> of <b>Groups A-D</b> with 4 teams each, drawn from 4 Pots (places 7-10, 11-14, 15-18 and the Ladder winners), so every Group gets one Ladder winner.
                Every Group is the same small Double Elimination bracket as in Stage I of the{" "}
                <InfoLink onClick={scrollToAnchor("big-main-event", "pem-big")} href="?page=pem-big#big-main-event">PEM Big Tournament</InfoLink>, and here, <b>all of its matches are Best of 3</b>.
                The winner of the Winners&apos; Match is 1st of the Group, the winner of the Decider Match is 2nd, and the "Group A | Group B | Group C | Group D" navigation at the top lets you switch between them:
            </p>
            <EssShot n={15} alt="Group A of the Challenger before the first match" />
            <EssShot n={16} alt="Match modal of the first Opening Round match of Group A: Team Red against Team Plum" width="35vw" />
            <p className={css.info_text}>
                The Challenger and the main event have the full HUD again, and the tab above the bar shows the Tier 1.5 medal of the Challenger:
            </p>
            <EssShot n={17} alt="Series opening of the Challenger: Team Red against Team Plum" />
            <EssShot n={18} alt="ROUND WINNER banner in the color of Team Red, with the Tier 1.5 medal in the tab" />
            <EssShot n={19} alt="The Set 1 Winner banner: Team Red wins Set 1 13-8" />
            <p className={css.info_text}>
                The very first match of the Challenger had it all. Team Red won Set 1 13-8, and Set 2 went into the Double Overtime, where the round banners came one after another, with the red frame of the MATCH POINT around the bar and the orange tag below it.
                Team Red won it 19-17, and the "MATCH ● WINNER" banner ended the series:
            </p>
            <EssShot n={20} alt="A round of Team Plum in the Double Overtime, with the orange FIRST TO 19 tag" />
            <EssShot n={21} alt="MATCH WINNER: Team Red wins 2-0" />
            <p className={css.info_text}>
                The Extended Rounds are compared on a stage with six spotlights. Every Extended Round points one of them at its winner, who also gets a star for it:
            </p>
            <EssShot n={46} alt="The Extended Rounds comparison in Elite Star Series" />
            <p className={css.info_text}>
                Team Red then beat Team Chartreuse 2:0 in the Winners&apos; Match. Team Crimson lost its Opening Round 0:2 against that same Team Chartreuse, but beat Team Plum in the Elimination Match and took its revenge 2:1 in the Decider Match.
                In the other Groups, Team Honey and Team Pink went through Group B, Team Black and Team Lime Group C, and Team Jade, the winner of Ladder C, beat Team Silver, the best seed of the whole Challenger, 2:1 (16-14 in the last set) and Team Gray 2:0 in Group D:
            </p>
            <EssShot n={22} alt="The finished Group A of the Challenger with the vertical navigation on the left" />
            <p className={css.info_text}>
                After the Group Stage, the <b>Playoffs</b> start right away and the navigation on the left gets a <b>Playoffs</b> entry. The 1st and the 2nd team of every Group meet crosswise in the <b>Quarterfinals</b> (1st of Group A against 2nd of Group B and so on),
                then come the <b>Semifinals</b>, both <b>Best of 3</b>, and there is no Grand Final: <b>both Semifinal winners</b> qualify for the main event and take a "Finals spot" in the "Qualified" column.
            </p>
            <p className={css.info_text}>
                Team Red beat Team Pink 2:1, Team Gray beat Team Black 2:0, Team Crimson beat Team Honey 2:0, and Team Jade beat Team Lime 2:1 after two sets in the Overtime (20-22 and 19-16).
                In the Semifinals, Team Red beat Team Gray 2:0 and Team Jade beat Team Crimson 2:0. Team Jade won 6 series in a row: 2 rungs, 2 Group matches and 2 Playoff matches:
            </p>
            <EssShot n={23} alt="The finished Playoffs of the Challenger with the Qualified column and the end buttons" />
            <p className={css.info_text}>
                The Winners&apos; Screen has no podium, because there is no 1st or 2nd place here: it shows the two qualifiers, each with the golden Tier 1.5 medal on its circle and a quote. The losers of the Semifinals, Team Gray and Team Crimson, get a Tier 1.5 bronze medal:
            </p>
            <EssShot n={24} alt="The 2 qualifiers of Elite Star Series Challenger #1 with their Tier 1.5 medals" />
            <p className={css.info_text}>
                This Pick&apos;em challenge, I lost: 53 out of 60 needed Pick&apos;em points.
            </p>
            <EssShot n={25} alt="Pick'em summary of the Challenger" width="30vw" />
        </section>
        <section>
            <div id="ess-main" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Elite Star Series</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The last step is the <b>Elite Star Series</b> itself: the 6 teams invited via the Leaderboard and the 2 teams from the Challenger, Team Red and Team Jade, which glow golden:
            </p>
            <EssShot n={26} alt="Tournament Intro Screen of Elite Star Series #1" />
            <p className={css.info_text}>
                It is one Double Elimination bracket of 8 teams, and the 2 qualifiers are seeded 7th and 8th: the 1st seed plays the 8th one, the 4th the 5th, the 2nd the 7th and the 3rd the 6th.
                The <b>Opening Round</b>, the <b>Upper Semifinals</b>, <b>Lower Round 1</b> and the <b>Lower Semifinals</b> are <b>Best of 3</b>, the <b>Lower Final</b>, the <b>Upper Final</b> and the <b>Consolidation Final</b> are <b>Best of 5</b> and the <b>Grand Final</b> is <b>Best of 7</b>.
                The winner of the Lower Final meets the loser of the Upper Final in the Consolidation Final, and its winner meets the winner of the Upper Final in the Grand Final:
            </p>
            <EssShot n={27} alt="The bracket of Elite Star Series #1 before the first match" />
            <EssShot n={28} alt="Match modal of Opening Round #1: Team Blue against Team Jade" width="35vw" />
            <p className={css.info_text}>
                The Elite Star Series has its own trophy, a silver cup with a crown of silver spikes and rubies, a star with a ruby on its front and ladders as its handles, and the HUD shows it in the tab above the bar:
            </p>
            <EssShot n={29} alt="Series screen of Opening Round #1 with the Elite Star Series trophy in the HUD" width="34vw" />
            <p className={css.info_text}>
                Team Jade&apos;s run ended there: 1:2 against Team Blue in the Opening Round and 0:2 against Team Salmon in Lower Round 1. But Team Red beat Team Indigo, the 2nd seed, 2:0 in the Opening Round, lost 0:2 against Team Green in the Upper Semifinal,
                and then beat Team Indigo once again, 2:0 in the Lower Semifinal. Team Blue beat Team Green 3:1 in the Upper Final, and Team Yellow beat Team Salmon 2:1 and Team Red 3:0 in the Lower Final, so Team Red finished 4th.
                In the Consolidation Final, Team Yellow came back from 1:2 against Team Green and won 3:2. And in the Grand Final, Team Blue beat Team Yellow 4:0:
            </p>
            <EssShot n={30} alt="The finished bracket of Elite Star Series #1 with the end buttons" />
            <EssShot n={31} alt="Winners' screen of Elite Star Series #1 with the Elite Star Series trophy" width="28vw" />
            <p className={css.info_text}>
                And the last Pick&apos;em challenge was won: 45 out of 38 needed Pick&apos;em points.
            </p>
            <EssShot n={32} alt="Pick'em summary of Elite Star Series #1 while the achieved Pick'em points are still counting up and the bar is filling up" width="30vw" />
        </section>
        <section>
            <div id="ess-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The star trophy, the Tier 1.5 medals and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Elite Star Series trophy gets its own icon in the Leaderboard. It is valued as the lowest Tier 1 trophy, so it comes right after the silver PEM trophy and the PGX trophy, and its 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with every other Tier 1 tournament.
                The golden Tier 1.5 medal of the Challenger gets its own icon as well, while the Tier 1.5 bronze medals count into the <PlaceMedal place={3} size="1.15em" /> totals.
                Team Blue is still the 1st one, now with its fifth trophy and an Unbeaten Streak of 10, Team Green went up to the 2nd place, Team Yellow gained 119 points and Team Red, with its Tier 1.5 medal, is now 5th:
            </p>
            <EssShot n={33} alt="Leaderboard after Elite Star Series #1" />
            <p className={css.info_text}>
                In the Hall of Fame, there are three new cards: the Elite Star Series card with its trophy and the top four, the Challenger card with the Tier 1.5 medal, its two qualifiers and its two bronze medalists, and the Ladder Qualifier card with the Qualifier badge and its 4 qualifiers:
            </p>
            <EssShot n={34} alt="Hall of Fame with the cards of Elite Star Series #1" />
            <p className={css.info_text}>
                The Ladder Qualifier&apos;s summary starts with all teams, where the 4 qualifiers glow golden (hovering onto them says "qualified to the Challenger"), and every Ladder with its teams. Then come the 4 Ladders and the qualified teams with a link to the Challenger:
            </p>
            <EssShot n={35} alt="Hall of Fame, Elite Star Series Ladder Qualifier #1: all teams and the 4 Ladders" />
            <EssShot n={36} alt="Hall of Fame, Elite Star Series Ladder Qualifier #1: the Ladders" />
            <EssShot n={37} alt="Hall of Fame, Elite Star Series Ladder Qualifier #1: the qualified teams and the link to the Challenger" />
            <p className={css.info_text}>
                The Challenger&apos;s summary has all teams, split into the teams invited via the Leaderboard and the Ladder winners, which glow golden ("via the Ladder Qualifier"), with a link back to the Ladder Qualifier.
                Then come the Group Stage (one Group at a time, with the Group navigation), all teams to the Playoffs, the Playoffs, the qualified teams with their medals and a link to the main event, and the bronze medalists:
            </p>
            <EssShot n={38} alt="Hall of Fame, Elite Star Series Challenger #1: all teams with the glowing Ladder winners" />
            <EssShot n={39} alt="Hall of Fame, Elite Star Series Challenger #1: the Group Stage" />
            <EssShot n={40} alt="Hall of Fame, Elite Star Series Challenger #1: the Playoffs" />
            <EssShot n={41} alt="Hall of Fame, Elite Star Series Challenger #1: the qualified teams, the link to the main event and the bronze medalists" />
            <p className={css.info_text}>
                And the main event&apos;s summary has all teams, where Team Red and Team Jade glow golden ("via the Challenger") with a link to the Challenger, then the bracket, the podium with the trophy and the 5th-8th places.
                The losers of the Lower Semifinals are 5th and 6th, the losers of Lower Round 1 are 7th and 8th:
            </p>
            <EssShot n={42} alt="Hall of Fame, Elite Star Series #1: all teams and the link to the Challenger" />
            <EssShot n={43} alt="Hall of Fame, Elite Star Series #1: the bracket" />
            <EssShot n={44} alt="Hall of Fame, Elite Star Series #1: the podium with the Elite Star Series trophy" />
            <EssShot n={45} alt="Hall of Fame, Elite Star Series #1: the places 5-8" />
            <p className={css.info_text}>
                Who is going to climb all the way up next time? We&apos;ll see in Season 3. The seventh event of my Season 2 was a tournament, where the best teams take a break, see the{" "}
                <InfoLink onClick={scrollToAnchor("swc-overview", "swc")} href="?page=swc#swc-overview">Stormdraft World Championship</InfoLink> tab.
            </p>
        </section>
    </>
);

const SWC_IMAGES = import.meta.glob("../../../assets/images/swc-*.webp", { eager: true, import: "default" });
const swcImg = (n) => SWC_IMAGES[`../../../assets/images/swc-${String(n).padStart(2, "0")}.webp`];

const SwcShot = ({ n, ...props }) => <PemShot src={swcImg(n)} {...props} />;

const SwcSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="swc-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Into the storm</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The seventh event of my Season 2 was the <b>Stormdraft World Championship</b>, a Tier 1 tournament.
                It is two tournaments, played one after another, and the second one is the main event: <br />
                • <b>Stormdraft World Championship Storm Chase</b> (Qualifier): its 2 Bracket winners go up to the main event <br />
                • <b>Stormdraft World Championship</b> itself (Tier 1)
            </p>
            <p className={css.info_text}>
                The Stormdraft World Championship is played on Malta.
            </p>
            <p className={css.info_text}>
                Both tournaments share the same number, so my first one was the <b>Stormdraft World Championship #1</b> with the <b>Stormdraft World Championship Storm Chase #1</b> before it.
                The teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>), and this time, the very best teams don&apos;t play at all: <br />
                • Top 1-4 → <b>Take a break</b> <br />
                • Top 5-10 → Invited straight to the <b>Stormdraft World Championship</b> <br />
                • Top 11-42 → Start in the <b>Storm Chase</b> <br />
                • Top 43-64 → Don&apos;t play
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Stormdraft World Championship" option as well, with a divider before every one of those groups:
            </p>
            <SwcShot n={2} alt="Leaderboard with the divider between the teams taking a break and the invited teams" />
            <SwcShot n={3} alt="Leaderboard with the divider between the invited teams and the Storm Chase" />
            <SwcShot n={4} alt="Leaderboard with the divider between the Storm Chase and the teams not playing" />
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played it right after{" "}
                <InfoLink onClick={scrollToAnchor("ess-rewards", "ess")} href="?page=ess#ess-rewards">Elite Star Series #1</InfoLink>,
                so Team Blue, Team Green, Team Indigo and Team Yellow took a break.
            </p>
        </section>
        <section>
            <div id="swc-sc" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Stormdraft World Championship Storm Chase</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The first step is the <b>Storm Chase</b> for the 32 teams from the places 11-42. They are spread over <b>Bracket A</b> and <b>Bracket B</b> with a snake seeding (the 1st of them goes to Bracket A, the 2nd and the 3rd to Bracket B and so on), so both Brackets are equally strong.
                The Tournament Intro Screen shows both Brackets with their 16 teams:
            </p>
            <SwcShot n={5} alt="Tournament Intro Screen of Stormdraft World Championship Storm Chase #1 with its 2 Brackets" />
            <p className={css.info_text}>
                Every Bracket is one <b>Single Elimination</b> bracket, drawn from both sides towards the middle: the <b>Round of 16</b>, the <b>Quarterfinals</b> and the <b>Semifinals</b> are <b>Best of 3</b>, the <b>Final</b> is <b>Best of 5</b>,
                and its winner takes the <b>"Main event spot"</b> below it. A single loss sends a team out. The "Bracket A | Bracket B" navigation at the top switches between them, and the whole Bracket fits on the screen, so there is no scrolling at all:
            </p>
            <SwcShot n={6} alt="Bracket A of the Storm Chase before the first match" />
            <SwcShot n={7} alt="Match modal of Round of 16 #1 of Bracket A: Team Lime against Team Rose" width="35vw" />
            <p className={css.info_text}>
                Both tournaments of the Stormdraft World Championship have their own HUD, more about it in{" "}
                <InfoLink onClick={scrollToAnchor("swc-hud", "swc")} href="?page=swc#swc-hud">The Stormdraft HUD</InfoLink>.
                The first match was Team Lime, the 11th team of the Leaderboard, against Team Rose, the 42nd one. Team Lime won Set 1 13-3, Team Rose took Set 2 13-9, and Team Lime won the Decider 13-5.
            </p>
            <p className={css.info_text}>
                Team Lime then beat Team White 2:1 and Team Teal 2:1 and came back in the Final of Bracket A from 0:2 to 2:2, but Team Khaki, which had beaten Team Azure, Team Navy and Team Turquoise, all 2:1, won the last set 13-5 and took the Main event spot.
                In Bracket B, Team Plum beat Team Ruby 2:1 in the Quarterfinals after a 25-23 set (Quadruple Overtime!), and Team Royal, the 36th team of the Leaderboard, beat Team Crimson 2:1, Team Amber 2:0, Team Black 2:1 and, in the Final, Team Chartreuse 3:1:
            </p>
            <SwcShot n={19} alt="The finished Bracket A of the Storm Chase with Team Khaki in the Main event spot" />
            <SwcShot n={20} alt="The finished Bracket B of the Storm Chase with Team Royal in the Main event spot" />
            <p className={css.info_text}>
                The Winners&apos; Screen has no podium, because there is no 1st or 2nd place here: it shows the two qualifiers and the Final, in which they qualified:
            </p>
            <SwcShot n={21} alt="The 2 qualifiers of Stormdraft World Championship Storm Chase #1" />
            <p className={css.info_text}>
                And the Pick&apos;em challenge was won: 70 out of 43 needed Pick&apos;em points (46 without my Trimmed Target skill). The Pick&apos;em summary counts the matches of both Brackets together, split by the rounds:
            </p>
            <SwcShot n={22} alt="Pick'em summary of the Storm Chase" width="30vw" />
        </section>
        <section>
            <div id="swc-hud" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The Stormdraft HUD</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The series opening starts with a lightning flash: a bolt strikes the middle of the screen, the name of the tournament with its trophy and the stage show up, and both team panels slam in with a "VS" between them:
            </p>
            <SwcShot n={8} alt="Series opening of Round of 16 #1: Team Lime against Team Rose" />
            <p className={css.info_text}>
                The scorebug itself is one row: both teams in their dark panels with the name and the logo, and the black box in the middle with the score of the set, the dashes of the won sets below it and the current round ("ROUND 9 / 24", "OT 1 (3/6)").
                The middle of the box doesn&apos;t show a timer, but the <b>mini-round score</b> of the current round. On the left, there are the Best of, the current set, my pick and the tournament, on the right, the stage and the trophy.
            </p>
            <p className={css.info_text}>
                Below the box is the <b>Round prediction</b> bar. It shows, how likely each team is to win the current round, and it updates after every mini-round. Next to it, the <b>mini-round indicators</b> of both teams fill up towards the middle, so I can see at once, who leads the round:
            </p>
            <SwcShot n={9} alt="The Stormdraft HUD during Round 3 with the Round prediction bar and the mini-round indicators" />
            <p className={css.info_text}>
                Every won round has its own little show: lightning crackles out from the side of the winner, the scorebug fades away, the logo of the winner flashes in, a bright glass panel sweeps over it and turns into the dark "WINS THE ROUND" banner, which stays for a moment, until the scorebug comes back:
            </p>
            <SwcShot n={10} alt="The round banner: the logo of Team Lime flashes in" />
            <SwcShot n={11} alt="The round banner: WINS THE ROUND" />
            <p className={css.info_text}>
                The <b>Momentum Streak</b> is a storm in the panel of the team. From 2 rounds in a row on, gray clouds drift through the bottom of its panel and a "⚡" tag with the count shows up in its corner. The longer the streak, the higher the clouds and the more blue the sky behind them,
                and from 7 rounds in a row on, lightning flickers inside the clouds. A small bolt in the color of the team also shows up next to "Round prediction", on the side of its opponent. Team Lime won 6 rounds in a row here:
            </p>
            <SwcShot n={12} alt="Team Lime with a Momentum Streak of 6: the storm clouds in its panel and the ⚡6 tag" />
            <p className={css.info_text}>
                One round before the end of the set, a crackling yellow lightning outline runs around the panel of the team and a "SET POINT" tag (or "MATCH POINT", if it&apos;s the last set a team needs) shows up below it.
                Neither of them (nor a new Momentum Streak) shows up before the round banner has ended, so the banner always comes first:
            </p>
            <SwcShot n={13} alt="SET POINT for Team Lime at 12-3 with the lightning outline" />
            <p className={css.info_text}>
                The end of a set gets the same banner, but it says "WINS SET 1" (or "WINS THE DECIDER"). Then, until the next set starts, the <b>Live odds</b> show up: the decimal odds of both teams to win the whole series from that point on, the lower, the more likely.
                After Set 1, Team Lime had 1.17 and Team Rose 4.83. Overtimes and Extended Rounds get their own announcement in the same panel:
            </p>
            <SwcShot n={14} alt="WINS SET 1 banner of Team Lime" />
            <SwcShot n={15} alt="Live odds between the sets: Team Lime 1.17, Team Rose 4.83" />
            <p className={css.info_text}>
                And when the series is over, lightning strikes across the whole scorebug, the panel of the winner fills up with its color, the outline crackles around it and bolts fly out of its logo, while the panel of the loser shakes and goes dark.
                The middle of the box says "GG" in the color of the winner and the bar says, who wins the series:
            </p>
            <SwcShot n={16} alt="MATCH POINT for Team Lime at 12-5 in the Decider" />
            <SwcShot n={17} alt="GG: Team Lime wins the series 2:1" />
            <p className={css.info_text}>
                The commentary toasts, the Extended Rounds and the set breakdown of the match modal use the same style. The board of the set, which decided the series, gets the "GG" with the lightning outline, and the winners of the other sets get a lighter glow:
            </p>
            <SwcShot n={18} alt="Set breakdown of the Decider of Lime against Rose with the GG board" />
            <p className={css.info_text}>
                The comparison of the Extended Rounds works like a draft: every card goes to the list of the team, which won that Extended Round:
            </p>
            <SwcShot n={44} alt="The Extended Rounds comparison in Stormdraft World Championship" />
        </section>
        <section>
            <div id="swc-main" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Stormdraft World Championship</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second step is the <b>Stormdraft World Championship</b> itself: the 6 teams invited via the Leaderboard and the 2 teams from the Storm Chase, Team Khaki and Team Royal:
            </p>
            <SwcShot n={23} alt="Tournament Intro Screen of Stormdraft World Championship #1" />
            <p className={css.info_text}>
                It starts with a <b>Group Stage</b> of <b>Group A</b> and <b>Group B</b> with 4 teams each, drawn from 4 Pots (places 5-6, 7-8, 9-10 and the qualifiers), so every Group gets one qualifier. Every Group is the same small Double Elimination bracket as in Stage I of the{" "}
                <InfoLink onClick={scrollToAnchor("big-main-event", "pem-big")} href="?page=pem-big#big-main-event">PEM Big Tournament</InfoLink>, and here, <b>all of its matches are Best of 3</b>.
                The winner of the Winners&apos; Match is 1st of the Group, the winner of the Decider Match is 2nd:
            </p>
            <SwcShot n={24} alt="Group A of the Stormdraft World Championship before the first match" />
            <SwcShot n={25} alt="Match modal of the first Opening Round of Group A: Team Red against Team Khaki" width="35vw" />
            <SwcShot n={26} alt="Series opening of the Stormdraft World Championship: Team Red against Team Khaki" />
            <SwcShot n={27} alt="The Stormdraft HUD in the Group Stage" />
            <p className={css.info_text}>
                Both qualifiers were out after two matches: Team Khaki lost 1:2 against Team Red and 0:2 against Team Mint, Team Royal 0:2 against Team Salmon and 0:2 against Team Silver.
                Team Gray beat Team Mint and Team Red, both 2:1, and Team Mint took the Decider Match 2:0 against Team Red. In Group B, Team Honey beat Team Silver 2:1 and Team Salmon 2:0, and Team Salmon beat Team Silver 2:1 in the Decider Match (14-16 in the Overtime of Set 2):
            </p>
            <SwcShot n={28} alt="The finished Group A of the Stormdraft World Championship" />
            <SwcShot n={29} alt="The finished Group B of the Stormdraft World Championship" />
            <p className={css.info_text}>
                After the Group Stage, the <b>Playoffs</b> start right away. The 1st and the 2nd team of every Group meet crosswise in the <b>Semifinals</b>, both <b>Best of 5</b>, their losers play the <b>Third Place Decider</b> (<b>Best of 5</b>) and their winners the <b>Grand Final</b> (<b>Best of 7</b>).
                Team Salmon beat Team Gray 3:1, Team Honey beat Team Mint 3:2, and Team Mint beat Team Gray 3:0 in the Third Place Decider. And in the Grand Final, Team Honey was 1:3 behind against Team Salmon, won Set 5 16-13 in the Overtime and then the last two sets 13-9 and 13-7:
            </p>
            <SwcShot n={30} alt="The finished Playoffs of the Stormdraft World Championship" />
            <SwcShot n={31} alt="Winners' screen of Stormdraft World Championship #1 with the Stormdraft trophy" width="28vw" />
            <p className={css.info_text}>
                And the last Pick&apos;em challenge was won as well: 47 out of 33 needed Pick&apos;em points.
            </p>
            <SwcShot n={32} alt="Pick'em summary of Stormdraft World Championship #1" width="30vw" />
        </section>
        <section>
            <div id="swc-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The tornado trophy and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Stormdraft World Championship trophy, a golden and blue tornado with a lightning bolt inside it, gets its own icon in the Leaderboard. It is valued right after the Elite Star Series trophy, and its 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with every other Tier 1 tournament.
                Team Blue is still the 1st one, as it took a break, and Team Honey jumped 6 places up to the 5th one with 158 more points. Team Royal, the winner of Bracket B, climbed from the 36th to the 24th place:
            </p>
            <SwcShot n={33} alt="Leaderboard after Stormdraft World Championship #1" />
            <SwcShot n={34} alt="Leaderboard after Stormdraft World Championship #1: Team Honey on the 5th place with the Stormdraft trophy" />
            <p className={css.info_text}>
                In the Hall of Fame, there are two new cards: the Stormdraft World Championship card with its trophy and the top four, and the Storm Chase card with the Qualifier badge, its two qualifiers and the two other finalists:
            </p>
            <SwcShot n={35} alt="Hall of Fame with the cards of Stormdraft World Championship #1" />
            <p className={css.info_text}>
                The Storm Chase&apos;s summary starts with all teams, split into Bracket A and Bracket B. Then come both Brackets and the qualified teams with a link to the main event:
            </p>
            <SwcShot n={36} alt="Hall of Fame, Stormdraft World Championship Storm Chase #1: all teams and the Brackets" />
            <SwcShot n={37} alt="Hall of Fame, Stormdraft World Championship Storm Chase #1: Bracket A" />
            <SwcShot n={38} alt="Hall of Fame, Stormdraft World Championship Storm Chase #1: the qualified teams and the link to the main event" />
            <p className={css.info_text}>
                The main event&apos;s summary has all teams, split into the teams invited via the Leaderboard and the qualifiers from the Storm Chase with a link back to it, and the four teams, which took a break. Then come the Group Stage (one Group at a time, with the Group navigation), all teams to the Playoffs,
                the Playoffs, the podium with the trophy and the 5th-8th places:
            </p>
            <SwcShot n={39} alt="Hall of Fame, Stormdraft World Championship #1: all teams, the link to the Storm Chase and the teams taking a break" />
            <SwcShot n={40} alt="Hall of Fame, Stormdraft World Championship #1: the Group Stage" />
            <SwcShot n={41} alt="Hall of Fame, Stormdraft World Championship #1: the Playoffs" />
            <SwcShot n={42} alt="Hall of Fame, Stormdraft World Championship #1: the podium with the Stormdraft trophy" />
            <SwcShot n={43} alt="Hall of Fame, Stormdraft World Championship #1: the places 5-8" />
            <p className={css.info_text}>
                Who rides the next storm? That&apos;s for Season 3 to tell. Before my Season 2 was over, there was one more tournament, where all 64 teams fight for a Key, see the{" "}
                <InfoLink onClick={scrollToAnchor("ewc-overview", "ewc")} href="?page=ewc#ewc-overview">Esports World Cup</InfoLink> tab.
            </p>
        </section>
    </>
);

const EWC_IMAGES = import.meta.glob("../../../assets/images/ewc-*.webp", { eager: true, import: "default" });
const ewcImg = (n) => EWC_IMAGES[`../../../assets/images/ewc-${String(n).padStart(2, "0")}.webp`];

const EwcShot = ({ n, ...props }) => <PemShot src={ewcImg(n)} {...props} />;

const EwcSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="ewc-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The road to the World Cup</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The eighth event of my Season 2 was the <b>Esports World Cup</b>, a Tier 1 tournament, valued just below the Official. It is played only in every second Season (Season 2, Season 4 and so on), always as the last event before the Official.
                It is two tournaments, played one after another, and the second one is the main event: <br />
                • <b>Esports World Cup Open Qualifier</b> (Qualifier): its 4 Quarterfinal winners go up to the main event <br />
                • <b>Esports World Cup</b> itself (Tier 1)
            </p>
            <p className={css.info_text}>
                Every Esports World Cup is played in one of the biggest cities, which could host it: Riyadh, Jeddah, Paris, Berlin, London, Abu Dhabi, Tokyo or Seoul.
            </p>
            <p className={css.info_text}>
                Both tournaments share the same number, so my first one was the <b>Esports World Cup #1</b> with the <b>Esports World Cup Open Qualifier #1</b> before it.
                The teams are seeded by the Leaderboard at the moment its invites are locked, so when the event before it in the Season starts (see <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>), and this time, all 64 teams play: <br />
                • Top 1-28 → Invited straight to the <b>Esports World Cup</b> <br />
                • Top 29-56 → Start in the Group Stage of the <b>Open Qualifier</b> <br />
                • Top 57-64 → Start in the <b>Play-in</b> of the Open Qualifier
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has an "Esports World Cup" option as well, with a divider before every one of those groups:
            </p>
            <EwcShot n={2} alt="Leaderboard with the divider between the invited teams and the Open Qualifier" />
            <EwcShot n={3} alt="Leaderboard with the divider between the Open Qualifier and the Play-in" />
            <p className={css.info_text}>
                What makes the Esports World Cup special are the <b>Keys</b>: every team of the main event has its own golden triangle Key, and every team, which is knocked out, gets its Key crushed in a hydraulic press.
                The champion then picks three crushed Keys of the teams it beat and seals them into the base of its trophy. More about it in{" "}
                <InfoLink onClick={scrollToAnchor("ewc-keys", "ewc")} href="?page=ewc#ewc-keys">The Keys and the hydraulic press</InfoLink>.
            </p>
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. I played it right after{" "}
                <InfoLink onClick={scrollToAnchor("swc-rewards", "swc")} href="?page=swc#swc-rewards">Stormdraft World Championship #1</InfoLink>.
            </p>
        </section>
        <section>
            <div id="ewc-oq" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Esports World Cup Open Qualifier</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The first step is the <b>Open Qualifier</b> for the 36 teams from the places 29-64. The Tournament Intro Screen shows the 8 teams of the Play-in and the 28 teams, which start in the Group Stage:
            </p>
            <EwcShot n={4} alt="Tournament Intro Screen of Esports World Cup Open Qualifier #1" />
            <p className={css.info_text}>
                It starts with the <b>Play-in</b>: 4 <b>Best of 3</b> matches between the places 57-64 (the 57th against the 64th and so on), and every winner goes to its own Group (E, F, G or H):
            </p>
            <EwcShot n={5} alt="The Play-in of the Open Qualifier before the first match" />
            <EwcShot n={6} alt="Match modal of Play-in #1: Team Slate against Team Forest" width="35vw" />
            <p className={css.info_text}>
                Both tournaments of the Esports World Cup have their own HUD, more about it in{" "}
                <InfoLink onClick={scrollToAnchor("ewc-hud", "ewc")} href="?page=ewc#ewc-hud">The EWC HUD</InfoLink>.
                The first match was Team Slate against Team Forest: Team Slate won Set 1 13-2 and Set 2 16-14 in the Overtime. Team Denim beat Team Ocean 2:0, Team Sunflower beat Team Seafoam 2:1, and Team Copper beat Team Lilac 2:0:
            </p>
            <EwcShot n={21} alt="The finished Play-in of the Open Qualifier" />
            <p className={css.info_text}>
                Then comes the <b>Group Stage</b>: 8 GSL Groups (A-H) of 4 teams each, with the 28 teams spread with a snake seeding and one Play-in winner in each of the Groups E-H.
                Every Group is a small Double Elimination bracket: the <b>Opening Round</b> is <b>Best of 1</b>, the <b>Winners&apos; Match</b>, the <b>Elimination Match</b> and the <b>Decider Match</b> are <b>Best of 3</b>.
                The winner of the Winners&apos; Match and the winner of the Decider Match go to the Knockout Stage:
            </p>
            <EwcShot n={20} alt="Group A of the Open Qualifier before the first match" />
            <EwcShot n={22} alt="The finished Group A of the Open Qualifier" />
            <p className={css.info_text}>
                The Play-in winners didn&apos;t go far: Team Slate lost the Decider Match of Group E against Team Emerald 1:2 and Team Copper the one of Group H against Team Azure 1:2.
            </p>
            <p className={css.info_text}>
                The last stage is the <b>Knockout Stage</b>: the 16 teams play the <b>Round of 16</b> and the <b>Quarterfinals</b>, all <b>Best of 3</b>, and the 4 winners of the Quarterfinals take the <b>"Main event spots"</b>.
                Team Lavender beat Team Magenta 2:1, Team Blush beat Team Wine 2:1, Team Spring beat Team Raspberry 2:0 and Team Apricot beat Team Moss 2:0:
            </p>
            <EwcShot n={23} alt="The finished Knockout Stage of the Open Qualifier with the 4 Main event spots" />
            <p className={css.info_text}>
                The Winners&apos; Screen shows the four qualifiers, each of them with its brand-new Esports World Cup Key, which they get right when they qualify:
            </p>
            <EwcShot n={24} alt="The 4 qualifiers of Esports World Cup Open Qualifier #1 with their Keys" />
            <p className={css.info_text}>
                And the Pick&apos;em challenge was won: 95 out of 54 needed Pick&apos;em points.
            </p>
            <EwcShot n={25} alt="Pick'em summary of the Open Qualifier" width="30vw" />
        </section>
        <section>
            <div id="ewc-hud" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The EWC HUD</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The HUD is modelled on the Counter-Strike broadcast of the real Esports World Cup, as if my simulator were one of its disciplines.
                The series opening covers the screen in the orange light beams of the EWC: the name of the tournament with its trophy, the "EWC" tab ("ROAD TO EWC" in the Open Qualifier), both teams with their countries, the white "VS" and the stage of the match:
            </p>
            <EwcShot n={7} alt="Series opening of Play-in #1: Team Slate against Team Forest" />
            <p className={css.info_text}>
                The scorebug itself is compact: both teams in their black panels with the name and the logo, and the white trapezoid in the middle with the score of the set, the round and the slanted lines of the won sets below the scores.
                The thin bar at the outer edge of every panel is in the color of the team. Above it, the "EWC #1" tab shows the number of the tournament and the current match.
            </p>
            <p className={css.info_text}>
                Below it are the <b>mini-rounds</b> of the current round: the squares show, how many mini-rounds each team has won, and the lines next to them, how many it needs to win the round. On the left, there is the Best of with all sets of the series:
            </p>
            <EwcShot n={8} alt="The EWC HUD during Round 1 with the mini-rounds below the scorebug" />
            <p className={css.info_text}>
                When a team wins a round, its panel flashes and a "ROUND WON" tab with its logo slides out from behind the scorebug:
            </p>
            <EwcShot n={9} alt="ROUND WON of Team Slate" />
            <p className={css.info_text}>
                The <b>Momentum Streak</b> is shown in the style of the EWC as well: from 2 rounds in a row on, orange light beams start to drift through the panel of the team and an orange tag with the count shows up below its logo. The longer the streak, the brighter the beams.
                Team Slate won 5 rounds in a row here:
            </p>
            <EwcShot n={10} alt="Team Slate with a Momentum Streak of 5" />
            <p className={css.info_text}>
                One round before the end of the set, a "SET POINT" tab in the color of the team slides out above its panel (or "MATCH POINT", if it&apos;s the last set a team needs):
            </p>
            <EwcShot n={11} alt="SET POINT for Team Slate at 12-2" />
            <p className={css.info_text}>
                The end of a set gets a "WINS SET 1" tab with the score, and until the next set starts, the score of the series and the next set ("SET 2 · UP NEXT") show up below the scorebug, the same way as the next map on the real broadcast:
            </p>
            <EwcShot n={12} alt="WINS SET 1 for Team Slate" />
            <EwcShot n={13} alt="1:0 and SET 2 UP NEXT between the sets" />
            <p className={css.info_text}>
                Overtimes get their own announcement in the same place, and the dark tab below the scorebug shows, which Overtime it is and how many rounds are needed (and later "DOUBLE OVERTIME - FIRST TO 19" and so on). Set 2 went to 12-12:
            </p>
            <EwcShot n={14} alt="Overtime announcement at 12-12" />
            <EwcShot n={15} alt="ROUND WON of Team Forest in the Overtime" />
            <EwcShot n={16} alt="MATCH POINT for Team Slate at 15-14 in the Overtime" />
            <p className={css.info_text}>
                And when the series is over, a big orange "GG" pops up in the middle, triangles burst out from behind the scorebug, the panel of the winner flashes and fills up with its color, while the panel of the loser shakes and goes dark:
            </p>
            <EwcShot n={17} alt="GG: Team Slate wins the series 2:0" />
            <p className={css.info_text}>
                The commentary toasts, Extended Rounds, Penalties and the set breakdown of the match modal use the same style. The board of the set, which decided the series, gets the "GG" as well:
            </p>
            <EwcShot n={18} alt="Set breakdown of Set 2 of Slate against Forest" />
            <EwcShot n={19} alt="The last rounds of the set breakdown with the GG board" />
            <p className={css.info_text}>
                The Extended Rounds are compared on a split screen. The leading team slowly pushes the slanted border in the middle towards its opponent:
            </p>
            <EwcShot n={60} alt="The Extended Rounds comparison in Esports World Cup" />
        </section>
        <section>
            <div id="ewc-main" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Esports World Cup</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The second step is the <b>Esports World Cup</b> itself: the 28 teams invited via the Leaderboard and the 4 qualifiers from the Open Qualifier, Team Lavender, Team Blush, Team Spring and Team Apricot:
            </p>
            <EwcShot n={26} alt="Tournament Intro Screen of Esports World Cup #1" />
            <p className={css.info_text}>
                It starts with a <b>Group Stage</b> of <b>Group A</b> to <b>Group D</b> with 8 teams each, spread with a snake seeding, so every Group gets one qualifier. Every Group is a Double Elimination bracket:
                the <b>Opening Round</b> (<b>Best of 1</b>), then <b>Lower Round 1</b>, the <b>Upper Semifinals</b> and the <b>Lower Semifinals</b> (all <b>Best of 3</b>).
                Both winners of the Upper Semifinals and both winners of the Lower Semifinals go to the Playoffs, every loss in the lower half of the bracket knocks a team out:
            </p>
            <EwcShot n={27} alt="Group A of the Esports World Cup before the first match" />
            <EwcShot n={28} alt="Match modal of the first Opening Round of Group A: Team Blue against Team Blush, with their Keys" />
            <EwcShot n={29} alt="Series opening of the Esports World Cup: Team Blue against Team Blush" />
            <EwcShot n={30} alt="The EWC HUD in the Group Stage of the main event" />
            <p className={css.info_text}>
                Team Blue, the 1st team of the Leaderboard, beat Team Blush 13-8 in the Opening Round, but then lost the Upper Semifinal against Team Crimson 1:2 and had to go through the Lower Semifinals (2:0 against Team Silver).
                Team Blush beat Team Cyan 2:1 and Team Brown 2:0 and got to the Playoffs as well, together with Team Crimson and Team Royal:
            </p>
            <EwcShot n={35} alt="The finished Group A of the Esports World Cup" />
            <p className={css.info_text}>
                In Group D, Team Spring, the 3rd qualifier, even won its Upper Semifinal against Team Amber 2:1, and Team Apricot made it through Group B. Only Team Lavender was out in Group C:
            </p>
            <EwcShot n={36} alt="The finished Group D of the Esports World Cup" />
            <p className={css.info_text}>
                After the Group Stage, the <b>Playoffs</b> start right away, a Single Elimination bracket of 16 teams, which fits on the screen without scrolling: the <b>Round of 16</b> is <b>Best of 3</b>, the <b>Quarterfinals</b> are <b>Best of 5</b>,
                the <b>Semifinals</b> and the <b>Third Place Decider</b> <b>Best of 7</b> and the <b>Grand Final</b> <b>Best of 9</b>. The pairs of the Round of 16 never meet a team from the same Group:
            </p>
            <EwcShot n={37} alt="The Playoffs of the Esports World Cup before the first match" />
            <p className={css.info_text}>
                Team Blush lost against Team Indigo 1:2 and Team Spring against Team Apricot 0:2, while Team Apricot went on to the Quarterfinals, where Team Blue beat it 3:0.
                In the Semifinals, Team Indigo beat Team Salmon 4:0 and Team Blue beat Team Green 4:1. The Third Place Decider between Team Green and Team Salmon was 3:2 after Set 5, which went to Extended Rounds (24-24, 4-2 in the Extended Rounds), and Team Green won it 4:2:
            </p>
            <EwcShot n={38} alt="The EWC HUD in the Third Place Decider: the Best of 7 with the Extended Rounds badge on Set 5" />
            <p className={css.info_text}>
                And in the Grand Final, Team Indigo took Set 1, but Team Blue won five of the next six sets and the Esports World Cup 5:2:
            </p>
            <EwcShot n={39} alt="The EWC HUD in the Grand Final, a Best of 9" />
            <EwcShot n={40} alt="GG: Team Blue wins Esports World Cup #1" />
            <EwcShot n={45} alt="The finished Playoffs of the Esports World Cup" />
            <EwcShot n={42} alt="Winners' screen of Esports World Cup #1 with the Esports World Cup trophy" width="28vw" />
            <p className={css.info_text}>
                And the last Pick&apos;em challenge was won as well: 150 out of 72 needed Pick&apos;em points.
            </p>
            <EwcShot n={44} alt="Pick'em summary of Esports World Cup #1" width="30vw" />
        </section>
        <section>
            <div id="ewc-keys" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The Keys and the hydraulic press</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Every team of the main event has its Key, a golden triangle with its color inside, which is shown next to its stats in the match modal. The Key of the last champion is black (the "Title defender&apos;s Key").
            </p>
            <p className={css.info_text}>
                Right after a series, which knocks a team out (Lower Round 1, the Lower Semifinals, every round of the Playoffs and the Grand Final), the hydraulic press shows up, still on top of the series screen. I press the button (or Space) myself, the press slams down and the Key is crushed.
                The first one was the Key of Team Cyan, which lost against Team Blush in Lower Round 1:
            </p>
            <EwcShot n={31} alt="The hydraulic press: Team Cyan is out" />
            <EwcShot n={32} alt="The press slams down on the Key of Team Cyan" />
            <EwcShot n={33} alt="Team Cyan's Key is crushed" />
            <p className={css.info_text}>
                The finished match modal then shows the Key of the loser, which breaks from its normal state into the crushed one. The Third Place Decider has no press, as both teams already lost their Keys in the Semifinals. The press can be skipped with the "Key press ceremony" switch in the Settings:
            </p>
            <EwcShot n={34} alt="Finished match modal of Lower Round 1 #1 with the crushed Key of Team Cyan" />
            <p className={css.info_text}>
                The last Key to be crushed is the one of the runner-up, right after the Grand Final:
            </p>
            <EwcShot n={41} alt="Team Indigo's Key is crushed after the Grand Final" />
            <p className={css.info_text}>
                After the Winners&apos; Screen, the champion picks three of the crushed Keys of the teams it beat and seals them into the base of its trophy. Team Blue picked the Keys of Team Indigo, Team Green and Team Blush.
                Around the trophy, the motto of the Esports World Cup, "Nothing is granted, everything is earned", is engraved in the language of the last champion, in English for the very first one:
            </p>
            <EwcShot n={43} alt="Team Blue picks three Keys for its trophy: Team Indigo, Team Green and Team Blush" />
        </section>
        <section>
            <div id="ewc-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The trophy, the Totem and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Esports World Cup trophy gets its own icon in the Leaderboard, valued right after the Official trophy, and every team shows its own trophies, with its own Key and the three sealed Keys of that Esports World Cup. Its 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with every other Tier 1 tournament.
                Team Blue stays 1st with 39 more points, and the qualifiers climbed up: Team Apricot by 12 places to the 24th, Team Blush by 7 places to the 21st:
            </p>
            <p className={css.info_text}>
                In the Trophy room, the panel of an Esports World Cup trophy lists the three sealed Keys, and choosing one of them lights up its shard in the base (see "The Trophy room" in the Official tab).
            </p>
            <EwcShot n={46} alt="Leaderboard after Esports World Cup #1 with the Esports World Cup trophy of Team Blue" />
            <EwcShot n={47} alt="Leaderboard after Esports World Cup #1: the qualifiers" />
            <p className={css.info_text}>
                In the Hall of Fame, there are two new cards: the Esports World Cup card with its own trophy and the top four, and the Open Qualifier card with the Qualifier badge and its four qualifiers:
            </p>
            <EwcShot n={48} alt="Hall of Fame with the cards of Esports World Cup #1" />
            <p className={css.info_text}>
                The Open Qualifier&apos;s summary starts with all teams and the Play-in. Then come the Group Stage (one Group at a time, with the Group navigation), the Knockout Stage and the qualified teams with a link to the main event:
            </p>
            <EwcShot n={49} alt="Hall of Fame, Esports World Cup Open Qualifier #1: all teams and the Play-in" />
            <EwcShot n={50} alt="Hall of Fame, Esports World Cup Open Qualifier #1: the Group Stage" />
            <EwcShot n={51} alt="Hall of Fame, Esports World Cup Open Qualifier #1: the Knockout Stage" />
            <EwcShot n={52} alt="Hall of Fame, Esports World Cup Open Qualifier #1: the qualified teams and the link to the main event" />
            <p className={css.info_text}>
                The main event&apos;s summary has all teams, split into the teams invited via the Leaderboard and the qualifiers with a link back to the Open Qualifier. Then come the Group Stage, all teams to the Playoffs, the Playoffs, the podium with the trophy and the three Keys sealed into it:
            </p>
            <EwcShot n={53} alt="Hall of Fame, Esports World Cup #1: all teams and the link to the Open Qualifier" />
            <EwcShot n={54} alt="Hall of Fame, Esports World Cup #1: the Group Stage" />
            <EwcShot n={55} alt="Hall of Fame, Esports World Cup #1: all teams to the Playoffs and the Playoffs" />
            <EwcShot n={56} alt="Hall of Fame, Esports World Cup #1: the podium with the trophy" />
            <EwcShot n={57} alt="Hall of Fame, Esports World Cup #1: the Keys sealed into the trophy" />
            <p className={css.info_text}>
                And below them stands <b>The Totem</b>: a monument of all Esports World Cups, with the names of all champions engraved into it and a glass case at its base, where the crushed Keys of every Esports World Cup rest (31 of them after the first one). Then come the 5th-8th places:
            </p>
            <EwcShot n={58} alt="Hall of Fame, Esports World Cup #1: The Totem" />
            <EwcShot n={59} alt="Hall of Fame, Esports World Cup #1: the places 5-8" />
            <p className={css.info_text}>
                Whose Key is going to be sealed into the next trophy? That has to wait until Season 4, since Season 3 has no Esports World Cup. My Season 2 had only one event left after it: the Official #2, which closes it, and whose teams were already invited, when the Esports World Cup started (see{" "}
                <InfoLink onClick={scrollToAnchor("seasons-invites", "seasons")} href="?page=seasons#seasons-invites">Invited one tournament ahead</InfoLink>).
            </p>
        </section>
    </>
);

const SeasonsSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="seasons-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>What is a Season?</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The tournaments of the Special Mode aren&apos;t played in a random order, but in <b>Seasons</b>. A Season is a row of events, in which no tournament is played twice, and it always ends with the <b>Official</b>, its finale.
                Some Tier 1 tournaments share their slots and take turns from Season to Season (see{" "}
                <InfoLink onClick={scrollToAnchor("masters-overview", "masters")} href="?page=masters#masters-overview">the twins of the PEM tournaments</InfoLink>,{" "}
                <InfoLink onClick={scrollToAnchor("highs-overview", "highs")} href="?page=highs#highs-overview">the third big slot</InfoLink> and{" "}
                <InfoLink onClick={scrollToAnchor("lows-overview", "lows")} href="?page=lows#lows-overview">the three smaller slots</InfoLink>).
                The <b>Esports World Cup</b> is played only in every second Season (Season 2, Season 4 and so on), always as the last event before the Official, so such a Season has 9 events.
                Every other Season (Season 1, Season 3 and so on) has the <b>Premier circuit</b> instead: the Premier Season Groups and the Premier Season Showdown between its events, the Premier Season Final as an event of its own and the Premier World Final right before the Official, so such a Season has 10 events (see the{" "}
                <InfoLink onClick={scrollToAnchor("premier-overview", "premier")} href="?page=premier#premier-overview">Premier circuit</InfoLink> tab).
            </p>
            <p className={css.info_text}>
                The order of the events is drawn, when a Season begins: it opens with the Premier Bounty Series, the Elite Star Series or the Stormdraft World Championship, and then the other tournaments follow, until the Official closes it.
                Some tournaments have a twin and take turns with it: the PEM Big Tournament with the Fivefold Masters and the PEM Small Tournament with the Nightfall Masters (see the{" "}
                <InfoLink onClick={scrollToAnchor("masters-overview", "masters")} href="?page=masters#masters-overview">Fivefold Masters / Nightfall Masters</InfoLink> tab).
                The host cities of its events are drawn right away as well, so the city of a PGX Grandmasters is known long before it is played. The Qualifiers, Tier 1.5 and Tier 2 tournaments don&apos;t count as events of their own: they are played inside the event, which they belong to.
            </p>
            <p className={css.info_text}>
                "Start Game" always starts the next event of the Season, and the <b>Next up</b> card right above it tells which one it is: the Season, the number of the event, the tournament with its number and its host city.
                The <b>Season</b> pill in the header shows the number of the current Season and the event, which is next (while an event is being played, a pulsing red dot joins it). Both of them open the Season screen.
            </p>
            <p className={css.info_text}>
                (The tournaments in the other tabs were played before the Seasons existed. That&apos;s why my Season 1 is only the Official #1, and why my Season 2 keeps the order, in which I had played its tournaments back then: the order of the tabs.)
            </p>
        </section>
        <section>
            <div id="seasons-screen" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The Season screen</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Season screen starts with the number of the Season, how many of its events have been played and the path of all of them, every played event in the color of its tournament and the finale with the crown.
                Below the path, there is the team, which leads the race for the Season Champion right now (more on it in{" "}
                <InfoLink onClick={scrollToAnchor("seasons-summary")} href="#seasons-summary">Season summary and the Season Champion</InfoLink>). Here is my Season 2 after the Elite Star Series #1:
            </p>
            <SeasonShot n={1} alt="The Season screen of Season 2 after six played events, with the path and the leader of the Season Champion race" />
            <p className={css.info_text}>
                Then, every event has its own card: a played one with its host city, its winner and my Pick&apos;em result, the next one with "Next · Invited" and the later ones with "Predicted". The Official stands at the very end, as the finale, over the whole width:
            </p>
            <SeasonShot n={2} alt="The rest of the Season screen: the invited Stormdraft World Championship, the predicted Esports World Cup and the Official as the finale" />
            <p className={css.info_text}>
                The card of a played event leads right into the Hall of Fame: it scrolls to the card of that tournament and lights it up for a moment. Here, I clicked the PEM Berlin Small #1:
            </p>
            <SeasonShot n={6} alt="The Hall of Fame with the lit up card of PEM Berlin Small #1, opened from the Season screen" />
        </section>
        <section>
            <div id="seasons-invites" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Invited one tournament ahead</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The teams of an event are <b>invited one tournament ahead</b>: when a tournament starts, the field of the next event gets locked from the Leaderboard of that moment, and the random draws of its start (like Groups or Pots) are done right away too.
                Whatever happens in the tournament, which is being played, doesn&apos;t change the invited teams anymore. When the Official starts, the first event of the next Season gets its invites.
                All the later events are only <b>predicted</b> from the current Leaderboard, so their teams may still change.
            </p>
            <p className={css.info_text}>
                Clicking on an event, which isn&apos;t played yet, opens its preview with every part of its field and the place of every team in the Leaderboard. Here is my Stormdraft World Championship #1, whose teams were locked, when the Elite Star Series #1 started:
            </p>
            <SeasonShot n={3} alt="The preview of Stormdraft World Championship #1 with its invited teams: taking a break, the main event and the Storm Chase" />
            <p className={css.info_text}>
                "Full preview in the Hall of Fame" opens the whole summary of the event before it is played, built the same way as the one of a played tournament: all the teams, every part of the field and the brackets, Groups or Stages, which are already known.
                The draws for the later stages happen, when the tournament gets there, so those stay empty:
            </p>
            <SeasonShot n={4} alt="The Hall of Fame preview of Stormdraft World Championship #1 with all invited teams" />
            <SeasonShot n={5} alt="The Hall of Fame preview of Stormdraft World Championship #1: Bracket A of the Storm Chase with its first matches" />
        </section>
        <section>
            <div id="seasons-hall" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Seasons in the Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Hall of Fame starts with the pillar of the current Season and the events, which are still ahead, with dashed borders: the finale on the very left and the next event right before the played cards.
                Every one of them shows "Teams invited" or "Teams predicted", its host city and its top seeds with their places in the Leaderboard and the part of the field, where they start. Clicking on one opens its full preview.
            </p>
            <p className={css.info_text}>
                The event, which is being played right now, has a red <b>Live right now</b> card with a pulsing dot instead, and clicking on it just closes the Hall of Fame, right back into the tournament:
            </p>
            <SeasonShot n={7} alt="The Hall of Fame during Stormdraft World Championship #1: the live card next to the invited Esports World Cup #1" />
            <p className={css.info_text}>
                Every finished Season gets its own pillar, right before its played cards, with its Season Champion and the "Season summary" button, which opens the summary of that Season again (you can see the pillar of my Season 1 in{" "}
                <InfoLink onClick={scrollToAnchor("finale", "official")} href="?page=official#finale">Finale? Or not?</InfoLink>).
                With "Classic Hall of Fame cards" on in the Settings, the cards of the upcoming events and the pillars get the old look as well.
            </p>
            <p className={css.info_text}>
                The Seasons have their own category in the Achievements tab as well (from completing Seasons and the Season Champion stories to winning every Pick&apos;em challenge of a whole Season), and the tasks can ask for Season events, Season openers and finales too (see{" "}
                <InfoLink onClick={scrollToAnchor("levels-explained", "official")} href="?page=official#levels-explained">Levels, XP, Tasks and Achievements</InfoLink>).
            </p>
        </section>
        <section>
            <div id="seasons-summary" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Season summary and the Season Champion</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                When the Official closes a Season, the <b>Season summary</b> shows up right after the XP summary of the Official. On top, there are two teams: the winner of the Official and the <b>Season Champion</b>.
                The winner of the Official doesn&apos;t become the Season Champion by itself: the Season Champion is the team, whose placings throughout the whole Season are worth the most.
                Every trophy and every medal of the Season counts with the same value, as it has in the Leaderboard (a Tier 1 trophy is worth more than a Tier 2 one, a 1st place more than a 2nd one). If two teams have the same value, the winner of the Official goes first, and then the team, which is higher in the Leaderboard at the end of the Season.
            </p>
            <p className={css.info_text}>
                My Season 1 was only the Official #1, so Team Indigo, its winner, is the Season Champion as well:
            </p>
            <SeasonShot n={8} alt="The Season summary of Season 1: Team Indigo as the Official winner and the Season Champion, the stats and the events" />
            <p className={css.info_text}>
                Every finished tournament in the summary can be clicked: the summary closes, the Hall of Fame opens (if it wasn&apos;t open already), scrolls to the card of that tournament and lights it up.
                Below the stats and the events, there is the whole race for the Season Champion with the placings of every team and how many points every one of them brought (like "Official +100"), and at the very end, the whole Leaderboard, as it was at the end of the Season, with the same colors of the places 1-10 as in the Leaderboard itself:
            </p>
            <SeasonShot n={9} alt="The Season Champion race of Season 1 with the points of every placing and the Leaderboard at the end of the Season" />
        </section>
        <section>
            <div id="seasons-balance" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Nobody rules forever</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                A team, which wins a lot, gets better stats, but it can&apos;t stay on top forever. The best team should still be the favourite of most tournaments, but it should win roughly every third one, not all of them.
                Four things take care of it:
            </p>
            <p className={css.info_text}>
                <b>Favourites can be beaten.</b> The bigger the difference between two teams, the bigger the edge of the better one, but that edge grows slower and slower, so even the best team of the Leaderboard loses a Bo3 to a team from the middle of it now and then.
                The stats also grow slower, the higher they are: a stat, which is close to its maximum, gets only a part of every boost.
            </p>
            <p className={css.info_text}>
                <b>The off-season.</b> When the first event of a new Season starts, every stat of every team moves a quarter of the way back to the middle, the Leaderboard points of every team move a fifth of the way to the average, and some teams change their rosters:
                <br />• A few teams from the middle of the Leaderboard get a <b>new signing</b>, which boosts three of their stats.
                <br />• A team from the top 8 can <b>lose a star player</b>, but only if it hasn&apos;t won a single title in the whole last Season. Even then, it happens only now and then, and never to more than one team per off-season.
                <br />• A team from the lower half of the Leaderboard can <b>rebuild its whole roster</b>, but only if it hasn&apos;t made it into the top 8 of any tournament in the last two Seasons. This is rare too, and only one team per off-season can do it.
                <br />All of these moves are listed on the Season screen, right below the events, with every stat, which changed, and how long the team has been waiting.
                This is how the off-season before Season 4 looks with my story: Team Cyan, 5th, hadn&apos;t won a title in Seasons 2 and 3 and lost a star player, Team Spring rebuilt its roster after two Seasons without a top 8, and four teams got a new signing:
            </p>
            <SeasonShot n={15} alt="The off-season before Season 4 on the Season screen: Team Cyan lost a star player, Team Copper, Team Mint, Team Apricot and Team Denim got new signings and Team Spring rebuilt its roster" width="34vw" />
            <p className={css.info_text}>
                <b>Fatigue.</b> Every tournament tires its teams out, and the deeper a team goes, the more tired it gets (a smaller tournament tires less than a big one). A tired team plays a little worse.
                The fatigue goes down a bit with every next tournament and a lot, when a Season ends. The stats panel of a team shows "Tired" or "Exhausted" with its fatigue, as soon as it matters.
                Right before the Official #3, Team Blue had gone deep in most of the big events of Season 3, so it went into the finale exhausted:
            </p>
            <SeasonShot n={16} alt="The Leaderboard after Premier World Final #1 with the stats of Team Blue: Exhausted, fatigue 92" width="26vw" />
            <p className={css.info_text}>
                <b>Taking a break.</b> Teams from the top 8 of the Leaderboard, which are exhausted, skip the Faceoff Elo Clash, the Compass Crown, the Fortune Cup and Clutch Island (at most three of them per tournament), just like the top 4 always take a break from the Stormdraft World Championship.
                The next teams of the Leaderboard take their spots. It is decided with the invites, so the preview of the event already shows them in "Taking a break", and a message tells you about it, when the tournament starts.
            </p>
        </section>
        <section>
            <div id="seasons-parallel" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Two tournaments at the same time</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                When a Season is drawn, there is a <b>35%</b> chance, that one of its slots gets a second tournament, which is played <b>at the same time</b> in its own city. It never happens more than once per Season, and only with two tournaments of the same kind:
                <br />• two of the smaller Tier 1 tournaments: the Faceoff Elo Clash, the Compass Crown, the Fortune Cup and Clutch Island
                <br />• or two of the big ones from the third big slot: the Stormdraft Clash, the Northlight Masters and the Lotus Asia Championship
                <br />If both are possible, each kind has the same chance. Its card on the Season screen shows the second tournament under "At the same time".
                These pictures show how it would look, if Season 4 had opened with the Faceoff Elo Clash in Amsterdam and Clutch Island in Riga at the same time:
            </p>
            <SeasonShot n={10} alt="The card of Event 1 on the Season screen: Faceoff Amsterdam Elo Clash #1 and, at the same time, Clutch Island #1 in Riga" width="16vw" />
            <p className={css.info_text}>
                The teams can&apos;t fly to both, so the top of the Leaderboard splits up: the 1st place goes to the first tournament, the 2nd and 3rd to the second one, the 4th and 5th to the first one again, and so on, until both are full.
                That way, the best teams don&apos;t meet each other there, and the slot has two winners. The preview of the slot lists the teams of both tournaments, and the Hall of Fame has a card for each of them:
            </p>
            <SeasonShot n={11} alt="The preview of Event 1: 16 teams in the Elo Stage of the Faceoff Elo Clash and 12 teams on Clutch Island, split from the Leaderboard" />
            <SeasonShot n={12} alt="The Hall of Fame cards of Clutch Island #1 with Team Honey and Team Green and Faceoff Amsterdam Elo Clash #1 with Team Blue and Team Indigo" width="22vw" />
            <p className={css.info_text}>
                Like the Official and Official Skylines, both are on the same page with a switch on top: one is played, while the other one waits, and the switch lets you look at the other one at any time.
                The first tournament plays its first stage, then the second one plays its first stage, then the Playoffs of the first one follow and then those of the second one.
                The Stormdraft Clash has no separate Playoffs, so its first part is everything up to the Upper Semifinals, and the Lotus Asia Championship plays both the Lotus Challenger and its Group Stage, before it hands over.
                Each one has its own Pick&apos;em challenge, its own Winners&apos; screen and its own card in the Hall of Fame, and the slot is done, when both are finished.
                The city in the corner always belongs to the tournament, which is open right now:
            </p>
            <SeasonShot n={13} alt="Faceoff Amsterdam Elo Clash #1 before Round 1 of the Elo Stage, with the switch to Clutch Island #1 on top" />
            <p className={css.info_text}>
                After the Elo Stage, Clutch Island takes over, and the Playoffs of the Faceoff Elo Clash wait, until Clutch Island has finished its first stage:
            </p>
            <SeasonShot n={14} alt="The paused Playoffs of Faceoff Amsterdam Elo Clash #1, while Clutch Island #1 plays its first stage" />
        </section>
    </>
);

const PREMIER_IMAGES = import.meta.glob("../../../assets/images/premier-*.webp", { eager: true, import: "default" });
const premierImg = (n) => PREMIER_IMAGES[`../../../assets/images/premier-${String(n).padStart(2, "0")}.webp`];

const PremierShot = ({ n, ...props }) => <PemShot src={premierImg(n)} {...props} />;

const MASTERS_IMAGES = import.meta.glob("../../../assets/images/masters-*.webp", { eager: true, import: "default" });
const mastersImg = (n) => MASTERS_IMAGES[`../../../assets/images/masters-${String(n).padStart(2, "0")}.webp`];

const MastersShot = ({ n, ...props }) => <PemShot src={mastersImg(n)} {...props} />;

const MastersSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="masters-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The twins of the PEM tournaments</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The PEM Big Tournament and the PEM Small Tournament aren&apos;t played in every Season anymore: each of them has a <b>twin</b>, and the two of them take turns from Season to Season.
                <br />• <b>Fivefold Masters</b> is the twin of the{" "}
                <InfoLink onClick={scrollToAnchor("big-overview", "pem-big")} href="?page=pem-big#big-overview">PEM Big Tournament</InfoLink>, run by Fivefold Games, the company which made this simulator. It is played in Budapest, Seoul, Berlin, Toronto or Madrid.
                <br />• <b>Nightfall Masters</b> is the twin of the{" "}
                <InfoLink onClick={scrollToAnchor("pem-overview", "pem-small")} href="?page=pem-small#pem-overview">PEM Small Tournament</InfoLink>, run by Nightfall, the organizer of big LAN nights. It is played in Jönköping, Malmö, Valencia, Marseille or Dallas.
            </p>
            <p className={css.info_text}>
                A twin takes the place of its PEM tournament in a Season and is worth exactly as much: the same Leaderboard points for its trophy, the same 🥈 and 🥉 for 2nd and 3rd place, and its winner gets the same spot in the{" "}
                <InfoLink onClick={scrollToAnchor("premier-world", "premier")} href="?page=premier#premier-world">Premier World Final</InfoLink>, which the PEM tournament&apos;s winner would get.
                A twin has the same teams as its PEM tournament (the same Qualifier and the same Tier 2 tournament before the main event), only its brackets look different. The Season screen and the Next up card show, which of the two is played in the current Season:
            </p>
            <MastersShot n={1} alt="The Next up card with the Fivefold Masters #1 in Seoul as Event 1 of Season 4" width="26.3vw" />
        </section>
        <section>
            <div id="masters-fivefold" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Fivefold Masters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Fivefold Masters starts just like the PEM Big Tournament: the <b>Fivefold Masters Qualifier</b>, the <b>Elite Competition League</b> and <b>Stage I</b> with two groups of 4 teams.
                But after Stage I, the 4 qualifiers and places 1-12 of the Leaderboard don&apos;t play another Group Stage with Playoffs: all 16 teams meet in one big <b>Main Bracket</b>, a Double Elimination bracket, where the Upper Final winner and the Consolidation Final winner play the Grand Final:
            </p>
            <MastersShot n={2} alt="The Main Bracket of Fivefold Masters #1 in Seoul in the middle of the Opening Round" />
            <p className={css.info_text}>
                The longer the bracket goes, the longer the matches get: <br />
                • <b>Bo3</b>: the Opening Round, the Upper Quarterfinals and Lower Rounds 1-3 <br />
                • <b>Bo5</b>: the Upper Semifinals and the Lower Semifinals <br />
                • <b>Bo7</b>: the Upper Final, the Lower Final and the Consolidation Final <br />
                • <b>Bo9</b>: the Grand Final <br />
                The loser of the Consolidation Final gets 3rd place, the loser of the Lower Final 4th place.
            </p>
            <p className={css.info_text}>
                Since Fivefold made the Official #1, the Fivefold Masters is played in Fivefold&apos;s own HUD: the HUD of the Official #1, with the Fivefold Masters trophy in the middle:
            </p>
            <MastersShot n={3} alt="A match of the Main Bracket of Fivefold Masters #1 in the HUD of the Official #1" />
            <MastersShot n={4} alt="The Winners' Screen of Fivefold Masters #1 with Team Blue as the winner" />
            <MastersShot n={5} alt="The finished Main Bracket of Fivefold Masters #1" />
        </section>
        <section>
            <div id="masters-nightfall" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Nightfall Masters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Nightfall Masters starts like the PEM Small Tournament with the <b>Nightfall Masters Qualifier</b> and the <b>Champions Series Tour</b>.
                Then places 1-12 of the Leaderboard and the 4 qualifiers are drawn into <b>Groups A-D</b> of 4 teams, one team of every Pot of 4 in every Group:
            </p>
            <MastersShot n={6} alt="Group A of the Group Stage of Nightfall Masters #1 in Jönköping" />
            <p className={css.info_text}>
                Every Group is a small Double Elimination bracket, all its matches are Bo3: <br />
                • <b>Opening Matches</b>: the winners go to the Winners&apos; Match, the losers to the Elimination Match <br />
                • <b>Winners&apos; Match</b>: its winner wins the Group, its loser goes to the Decider Match <br />
                • <b>Elimination Match</b>: its loser is out, its winner goes to the Decider Match <br />
                • <b>Decider Match</b>: its winner finishes 2nd in the Group, its loser is out
            </p>
            <p className={css.info_text}>
                Nightfall brings a HUD of its own: a wide night sky above a horizon. An arc of small dots goes over the sky from one score to the other, and the moon travels along it round by round, while it waxes, until it is full. When a team wins a round, a shooting star flies to its score and lights it up. The sets are small constellations, where every won set lights up one more star, and in the Overtime, the night slowly turns into dawn:
            </p>
            <MastersShot n={7} alt="The intro of a Nightfall Masters match under a starry sky with the moon" />
            <MastersShot n={8} alt="The Nightfall HUD in the middle of a set with the moon on its arc between both scores" />
            <p className={css.info_text}>
                When a series ends, the moon fills with the color of the winner, a flash and a ring burst out of it together with a shower of stars, and the tag below turns into the colors of the winner:
            </p>
            <MastersShot n={9} alt="The end of a series in the Nightfall HUD, Team Yellow wins the series" />
            <p className={css.info_text}>
                The 8 group qualifiers play classic <b>Playoffs</b>: every Group winner meets the 2nd of another Group in the Quarterfinals (Bo3), followed by the Semifinals and the Third Place Decider (Bo5) and the Grand Final (Bo7):
            </p>
            <MastersShot n={10} alt="The finished Playoffs of Nightfall Masters #1" />
            <MastersShot n={11} alt="The Winners' Screen of Nightfall Masters #1" />
        </section>
        <section>
            <div id="masters-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The trophies and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Every twin has its own trophy: the <b>Fivefold Masters</b> trophy, an armoured golden cup with five blades and Fivefold&apos;s star, and the <b>Nightfall Masters</b> trophy, a crystal of the night sky inside of a silver moon ring:
            </p>
            <MastersShot n={12} alt="The trophies of the Fivefold Masters and the Nightfall Masters" />
            <p className={css.info_text}>
                They show up wherever the other trophies do: in the Leaderboard, in the Trophy room, on the Winners&apos; Screen, in the Detailed Match Results and in the Hall of Fame, where the twins get cards and summaries of their own, with their Stage I or Group Stage, the Main Bracket or the Playoffs and the podium.
            </p>
        </section>
    </>
);

const HIGHS_IMAGES = import.meta.glob("../../../assets/images/highs-*.webp", { eager: true, import: "default" });
const highsImg = (n) => HIGHS_IMAGES[`../../../assets/images/highs-${String(n).padStart(2, "0")}.webp`];

const HighsShot = ({ n, ...props }) => <PemShot src={highsImg(n)} {...props} />;

const HighsSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="highs-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The third big slot</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Every Season has three big Tier 1 slots. Two of them belong to the PEM tournaments and their{" "}
                <InfoLink onClick={scrollToAnchor("masters-overview", "masters")} href="?page=masters#masters-overview">twins</InfoLink>, and the third one is shared by four tournaments, which take turns:
                the <InfoLink onClick={scrollToAnchor("pgx-overview", "pgx")} href="?page=pgx#pgx-overview">PGX Grandmasters</InfoLink>, the <b>Stormdraft Clash</b>, the <b>Northlight Masters</b> and the <b>Lotus Asia Championship</b>.
                When a Season is drawn, one of them gets the slot, and a tournament, which has just been played, sits out at least the next Season.
                In some Seasons, the Stormdraft Clash, the Northlight Masters or the Lotus Asia Championship gets one of the other two at the same time (see{" "}
                <InfoLink onClick={scrollToAnchor("seasons-parallel", "seasons")} href="?page=seasons#seasons-parallel">Two tournaments at the same time</InfoLink>).
            </p>
            <p className={css.info_text}>
                All three new ones are run by hosts you may already know, and each of them has its own idea:
                <br />• <b>Stormdraft Clash</b>, run by Stormdraft: a Double Elimination bracket, where the Upper Bracket winner starts the Grand Final one set up
                <br />• <b>Northlight Masters</b>, run by Northlight: every team has three lives, and the last four teams alive play the Semifinals
                <br />• <b>Lotus Asia Championship</b>, run by Lotus: the Lotus Challenger first, then two round-robin Groups and the Playoffs
                <br />Each of them is worth as much as the PEM Small Tournament: <b>50</b> for the trophy, and the same 🥈 and 🥉 as every Tier 1 tournament for 2nd and 3rd place.
            </p>
        </section>
        <section>
            <div id="highs-clash" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Stormdraft Clash</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Stormdraft Clash is played by places 1-12 of the Leaderboard in one <b>Double Elimination</b> bracket. Places 1-4 skip the Opening Round and wait in the Upper Quarterfinals,
                places 5-12 play the Opening Round, and its losers drop to Lower Round 1. It is played in Denver, Vancouver, Zürich, Innsbruck or Salt Lake City:
            </p>
            <HighsShot n={1} alt="The bracket of Stormdraft Clash #1 in Denver before the Opening Round" />
            <p className={css.info_text}>
                • <b>Bo3</b>: the Opening Round, the Upper Quarterfinals, Lower Rounds 1-2 and the Upper and Lower Semifinals <br />
                • <b>Bo5</b>: the Upper Final, the Lower Final and the Consolidation Final <br />
                • <b>Bo7</b>: the Grand Final <br />
                The team, which wins the Upper Final, never lost a match, and that is rewarded: it starts the Grand Final <b>one set up</b>. In the Stormdraft HUD, its first set shows <b>Advantage</b> instead of a score:
            </p>
            <HighsShot n={2} alt="The Grand Final of Stormdraft Clash #1 in the Stormdraft HUD, Set 1 shows Advantage" />
            <p className={css.info_text}>
                The loser of the Consolidation Final gets 3rd place, the loser of the Lower Final 4th place:
            </p>
            <HighsShot n={3} alt="The Winners' Screen of Stormdraft Clash #1 with Team Blue as the winner" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Stormdraft Clash" option: it shows the top 4, which skip the Opening Round, the places 5-12, which start in it, and everyone below, who isn&apos;t playing.
            </p>
        </section>
        <section>
            <div id="highs-northlight" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Northlight Masters</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Northlight Masters is played by places 1-16 of the Leaderboard, and every team starts it with <b>three lives</b>. The board at the top shows, how many lives every team has left.
                It is played in Helsinki, Oslo, Stockholm, Tampere or Tromsø:
            </p>
            <HighsShot n={4} alt="The Lives Stage of Northlight Masters #1 before Round 1" />
            <p className={css.info_text}>
                Round by round, the teams with the same number of lives play each other, and the loser of every match loses a life. The matches are Bo1, but a team on its <b>last life</b> gets a Bo3, and when it loses that one, it is out.
                A team only ever plays a team with as many lives as itself, the best one against the worst one. When a group of teams with the same lives is odd, its best team rests for a round, and a team, which is the only one left with the most lives, can never be caught anymore: it is <b>safe</b> and rests until the Semifinals. A round never knocks out so many teams, that fewer than four would be left. Once only <b>four teams are alive</b>, they play the Semifinals (Bo5), the Third Place Decider (Bo5) and the Grand Final (Bo7):
            </p>
            <HighsShot n={7} alt="The finished Lives Stage of Northlight Masters #1 with all of its rounds" />
            <HighsShot n={8} alt="The finished Playoffs of Northlight Masters #1" />
            <p className={css.info_text}>
                Northlight brings its own HUD: an iceberg in the water. Both teams and their scores stand above the waterline, where light flows along, and in the middle, a compass turns round by round, with the rest of the iceberg going down into the deep below it. Under the water, every team has its sets and its mini-rounds, and in the Lives Stage, its lives as well. The multipliers stand on two slabs of ice with a compass needle between them, which points at the higher one. The series opening looks like the start list of a ski race, and the Extended Rounds are compared in a results table.
                When a series of the Lives Stage ends, one of the loser&apos;s life crystals shatters:
            </p>
            <HighsShot n={5} alt="The start list in the series opening of a Northlight Masters match" />
            <HighsShot n={6} alt="The iceberg HUD of Northlight in the middle of a set, with the lives of both teams under the water" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Northlight Masters" option, with a divider under the 16 teams, which play it.
            </p>
        </section>
        <section>
            <div id="highs-lotus" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Lotus Asia Championship</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Lotus Asia Championship starts with the <b>Lotus Challenger</b> (Tier 1.5) for places 15-30 of the Leaderboard: a Single Elimination bracket with Bo3 matches and Bo5 Semifinals. Both Semifinal winners qualify,
                and as in every Tier 1.5 tournament, they get the Tier 1.5 medal, while the Semifinal losers count as 3rd places. It is played in Shanghai, Shenzhen, Hangzhou, Tokyo or Seoul:
            </p>
            <HighsShot n={9} alt="The bracket of Lotus Challenger #1 in Shanghai" />
            <HighsShot n={10} alt="The 2 qualifiers of Lotus Challenger #1" />
            <p className={css.info_text}>
                Then places 1-14 and the 2 qualifiers are drawn into <b>Groups A and B</b> of 8 teams. Every team plays every other team of its Group once (Bo1), and the top 4 of each Group go to the Playoffs.
                The wins decide the order first. If some teams have the same number of wins, the one with fewer losses is higher, then the one with the better rounds difference. If even that is the same, the match between those teams decides (with three or more such teams, the wins in their matches against each other, once they have all played each other), and if they haven&apos;t played each other yet, the one with more Leaderboard points is higher.
                My first Lotus Asia Championship is from before this rule: back then, the head-to-head wins came before the rounds difference, so its tables have a slightly different order:
            </p>
            <HighsShot n={11} alt="The finished Group Stage of Lotus Asia Championship #1" />
            <p className={css.info_text}>
                In the Quarterfinals (Bo3), every Group winner meets the 4th of the other Group and every 2nd the 3rd of the other Group. The Semifinals and the Third Place Decider are Bo5, the Grand Final Bo7.
                All matches are played in the pond HUD of Lotus (its Official has a lotus HUD of its own): a strip of clear water with lily pads and lotuses at both ends. The scores float on two lily pads, and the one of the team behind turns pale. In the middle, a ring of small petals around the round number fills up with every round. The lotus buds next to the team names are the sets and the pearls below the names are the mini-rounds.
                A narrow strip between two lotuses tells the half, and when an Overtime, the Extended Rounds or the Penalties come, it closes and opens again with its new text. The multipliers stand on two cards with a lily pad, and the card of the higher one turns green. When a team wins 5 rounds in a row, a lotus opens around its circle, rings spread over the water and a koi swims by. A second koi comes along at 7 rounds, a third one at 9, and from 10 rounds on, everything turns golden.
                The Lotus Challenger looks the same and also shows the trophy of the Lotus Asia Championship, as it leads to it:
            </p>
            <HighsShot n={12} alt="A Group Stage match of Lotus Asia Championship #1 in the Lotus HUD" />
            <HighsShot n={13} alt="The finished Playoffs of Lotus Asia Championship #1" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Lotus Asia Championship" option: one divider between the teams, which go straight to the Lotus Asia Championship, and the 16 teams of the Lotus Challenger, and one under them.
            </p>
        </section>
        <section>
            <div id="highs-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The trophies and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Each of them has its own trophy: the <b>Stormdraft Clash</b> trophy with snowy peaks, above which a blue and a golden lightning bolt clash, the <b>Northlight Masters</b> trophy, a silver cup with a crown of ice between the northern lights, and the <b>Lotus Asia Championship</b> trophy, a jade lotus in bloom with two golden koi:
            </p>
            <HighsShot n={14} alt="The trophies of the Stormdraft Clash, the Northlight Masters and the Lotus Asia Championship" />
            <p className={css.info_text}>
                They show up wherever the other trophies do: in the Leaderboard, in the Trophy room, on the Winners&apos; Screen, in the Detailed Match Results and in the Hall of Fame, where every one of them gets its own card and summary
                (the Lotus Challenger gets one of its own as well, and the glowing teams in the Lotus Asia Championship&apos;s summary lead to it).
            </p>
        </section>
    </>
);

const LOWS_IMAGES = import.meta.glob("../../../assets/images/lows-*.webp", { eager: true, import: "default" });
const lowsImg = (n) => LOWS_IMAGES[`../../../assets/images/lows-${String(n).padStart(2, "0")}.webp`];

const LowsShot = ({ n, ...props }) => <PemShot src={lowsImg(n)} {...props} />;

const LowsSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="lows-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The three smaller slots</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Every Season also has three smaller Tier 1 slots, and seven tournaments share them:
                the <InfoLink onClick={scrollToAnchor("pbs-overview", "pbs")} href="?page=pbs#pbs-overview">Premier Bounty Series</InfoLink>, the{" "}
                <InfoLink onClick={scrollToAnchor("ess-overview", "ess")} href="?page=ess#ess-overview">Elite Star Series</InfoLink>, the{" "}
                <InfoLink onClick={scrollToAnchor("swc-overview", "swc")} href="?page=swc#swc-overview">Stormdraft World Championship</InfoLink> and the four tournaments of this tab.
                When a Season is drawn, three of them get a slot, and the three, which were played in the Season before, sit out.
                In some Seasons, one of the four new ones gets a second one of them at the same time (see{" "}
                <InfoLink onClick={scrollToAnchor("seasons-parallel", "seasons")} href="?page=seasons#seasons-parallel">Two tournaments at the same time</InfoLink>).
            </p>
            <p className={css.info_text}>
                None of the four new ones has a qualifier: the best teams of the Leaderboard are simply invited, and each tournament has its own idea:
                <br />• <b>Faceoff Elo Clash</b>, run by Faceoff: every team has its own Elo, and the top 8 go to the Playoffs
                <br />• <b>Compass Crown</b>, run by Compass: one team is the King, and everyone else challenges it
                <br />• <b>Fortune Cup</b>, run by Fortuna: a new random draw in every round, and one loser comes back each time
                <br />• <b>Clutch Island</b>, run by PlayHouse: every day, the last team of each pod leaves the island
                <br />In all four of them, the Semifinals and the Third Place Decider are <b>Bo5</b> and the Grand Final is <b>Bo7</b>.
                The trophies of the Faceoff Elo Clash and the Compass Crown are worth <b>45</b>, those of the Fortune Cup and Clutch Island <b>40</b>, and 2nd and 3rd place get the same 🥈 and 🥉 as in every Tier 1 tournament.
            </p>
        </section>
        <section>
            <div id="lows-elo" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Faceoff Elo Clash</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Faceoff Elo Clash is played by places 1-16 of the Leaderboard in London, Amsterdam, Dublin, Birmingham or Los Angeles. It has its own <b>Elo</b>, which only counts in this tournament:
                every team starts with 1000 Elo and gets 1 more for every 10 Leaderboard points it has over the lowest team of the tournament, but never more than 100:
            </p>
            <LowsShot n={1} alt="The Elo Stage of Faceoff Dublin Elo Clash #1 before Round 1" />
            <p className={css.info_text}>
                In each of the 3 rounds, every team plays a Bo3 against the closest team by Elo, which it hasn&apos;t met yet. The winner takes Elo from the loser:
                the stronger the beaten team is, the more it takes, and a 2:0 is worth more than a 2:1. After Round 3, the <b>top 8 by Elo</b> go to the Playoffs, and the other 8 are out:
            </p>
            <LowsShot n={2} alt="The finished Elo Stage of Faceoff Dublin Elo Clash #1 with the top 8 in green" />
            <p className={css.info_text}>
                The 1st plays the 8th, the 4th the 5th, the 2nd the 7th and the 3rd the 6th. The Quarterfinals are still Bo3:
            </p>
            <LowsShot n={3} alt="The finished Playoffs of Faceoff Dublin Elo Clash #1" />
            <p className={css.info_text}>
                All matches are played in the own HUD of Faceoff, which looks like a match room. It isn&apos;t the same as the one in Faceoff&apos;s Official:
            </p>
            <LowsShot n={4} alt="A match of Faceoff Dublin Elo Clash #1 in the Faceoff HUD" />
            <p className={css.info_text}>
                The comparison of the Extended Rounds is an Elo graph. The line goes up with every Extended Round of the left team and down with every one of the right team:
            </p>
            <LowsShot n={15} alt="The Extended Rounds comparison in Faceoff Dublin Elo Clash #1" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Faceoff Elo Clash" option, with a divider under the 16 teams, which play it.
            </p>
        </section>
        <section>
            <div id="lows-compass" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Compass Crown</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Compass Crown is played by places 1-12 of the Leaderboard in Doha, Riyadh, Muscat, Bahrain or Kuwait City. The 1st of them starts as the <b>King</b>, and the others wait in a queue by their places.
                One by one, they challenge the King in a Bo3. The winner is the King after it, and the loser goes to the back of the queue. After its <b>second loss</b>, a team is out.
            </p>
            <p className={css.info_text}>
                A King, which wins <b>3 defences in a row</b>, is <b>crowned</b>: it goes straight to the Semifinals and leaves the throne to the next team of the queue. Taking the throne doesn&apos;t count as a defence.
                The Throne Stage ends, once the crowned teams and the teams, which are still in, are 4 together, or once 4 teams are crowned, so it doesn&apos;t always have the same number of matches. Every King has its own column, and the crowned ones are golden. The pills on top show where every team is, how many matches it has won and how many it has lost:
            </p>
            <LowsShot n={5} alt="The finished Throne Stage of Compass Crown #1 with a column for every King" />
            <p className={css.info_text}>
                The four teams are seeded by their wins as King, and the 1st plays the 4th in the Semifinals.
                Compass brings its own HUD: a compass, whose needle always points at the team, which is ahead, with the rounds going around its ring. The King wears its crown and has its defences below, and a team, which has already lost once, is on its <b>last life</b>. All of that updates right when the match ends.
                Between the sets, a sea chart unfolds, and the Extended Rounds are the stops of a route:
            </p>
            <LowsShot n={6} alt="The series opening of a Throne Match with the King and its challenger" />
            <LowsShot n={7} alt="The compass HUD in the middle of a Throne Match" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Compass Crown" option: the 1st place starts as the King, the places 2-12 wait in the queue and everyone below isn&apos;t playing.
            </p>
        </section>
        <section>
            <div id="lows-fortune" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Fortune Cup</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                The Fortune Cup is played by places 1-18 of the Leaderboard in Monaco, Las Vegas, Macau, Malta or Lisbon. It has no seeds at all: the matches of every round are <b>drawn completely at random</b>, so the two best teams can meet in the very first one.
                The Round of 18, the Round of 10 and the Round of 6 are Bo3.
            </p>
            <p className={css.info_text}>
                After each of those rounds, one of the teams, which have just lost, is drawn as the <b>Lucky Loser</b> 🍀 and comes back. That&apos;s how 18 teams become 10, then 6 and then 4.
                A team can be the Lucky Loser only <b>once</b>, and it never meets the team, which has just beaten it, right in the next round:
            </p>
            <LowsShot n={8} alt="The finished Draw Stage of Fortune Cup #1 with the Lucky Loser of every round" />
            <p className={css.info_text}>
                Fortuna&apos;s HUD is made of two raffle tickets with a prize wheel between them, which turns in every round, while the bulbs on its rim show how far the set is. The scores are on the stubs, and the mini-rounds are punched into the tickets.
                When a series ends, the loser&apos;s stub is torn off. The multipliers are drawn as lottery balls, and the higher one is golden:
            </p>
            <LowsShot n={9} alt="The series opening of a Fortune Cup match with the prize wheel" />
            <LowsShot n={10} alt="The ticket HUD of Fortuna in the middle of a set" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Fortune Cup" option, with a divider under the 18 teams, which play it.
            </p>
        </section>
        <section>
            <div id="lows-island" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Clutch Island</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Clutch Island is played by places 1-12 of the Leaderboard in Kyiv, Riga, Tallinn, Vilnius or Warsaw. It lasts three <b>days</b> before the Semifinals.
                Every day, the teams are split into pods, and everyone in a pod plays everyone else once (Bo1). At the end of the day, the <b>last team of every pod</b> leaves the island:
                <br />• <b>Day 1</b>: 12 teams in 3 pods of 4
                <br />• <b>Day 2</b>: 9 teams in 3 pods of 3
                <br />• <b>Day 3</b>: 6 teams in 2 pods of 3, and 4 teams are left
                <br />Ties are broken by the head-to-head wins, then by the rounds difference of the day, then by the record of all days. The pods of Days 2 and 3 are built by that record as well.
                <br />The pills on top show the record of every team over all days so far, its round difference and the day, on which it left the island. In the Hall of Fame, every day shows them the way they were at the end of that day:
            </p>
            <LowsShot n={11} alt="Day 1 of Clutch Island #1 with its three pods" />
            <p className={css.info_text}>
                The last four teams are seeded by their record, and it helps them one more time. In the Semifinals, the team with the better record starts the <b>first round of every set one mini-round up</b>. Its board has a <b>+1</b> on it:
            </p>
            <LowsShot n={12} alt="A Semifinal of Clutch Island #1, where the team with the better record starts one mini-round up" />
            <p className={css.info_text}>
                In PlayHouse&apos;s HUD, both teams ride surfboards on the waves, the sun between them rises through the set, and the mini-rounds are bubbles in the water. In an Overtime, the sky turns into a sunset.
                From a streak of <b>5 rounds</b>, a wave rises behind the team&apos;s board, and every further round in a row adds another one, up to five.
                When a set ends, a big wave washes over the whole HUD, and at the end of a series, the loser&apos;s board sinks. The Extended Rounds are hidden in shells:
            </p>
            <LowsShot n={13} alt="The series opening of a Clutch Island match with two surfboards on the beach" />
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Clutch Island" option, with a divider under the 12 teams, which play it.
            </p>
        </section>
        <section>
            <div id="lows-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The trophies and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Each of them has its own trophy: the <b>Faceoff Elo Clash</b> trophy is a winged cup, which is split between two rivals, one half made of bright steel and the other one of black metal, with an orange crystal in the middle. The <b>Compass Crown</b> trophy is a globe inside of a compass, whose crown points to the north. The <b>Fortune Cup</b> trophy is a golden cup with a prize wheel on it and a four-leaf clover on its lid, and the <b>Clutch Island</b> trophy is a golden surfboard between the waves, with a palm island in front of the sunset:
            </p>
            <LowsShot n={14} alt="The trophies of the Faceoff Elo Clash, the Compass Crown, the Fortune Cup and Clutch Island" />
            <p className={css.info_text}>
                They show up wherever the other trophies do: in the Leaderboard, in the Trophy room, on the Winners&apos; Screen, in the Detailed Match Results and in the Hall of Fame, where every one of them gets its own card and summary.
            </p>
        </section>
    </>
);

const PremierSubPage = ({ scrollToAnchor }) => (
    <>
        <section>
            <div id="premier-overview" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>A circuit through the Season</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Every odd Season (Season 1, Season 3 and so on, only my own Season 1 is older than the circuit) has no Esports World Cup, but the <b>Premier circuit</b>: four tournaments, spread over the whole Season, and every one of them leads to the next one: <br />
                • <b>Premier Season Groups</b> (Qualifier): between the 3rd and the 4th event <br />
                • <b>Premier Season Showdown</b> (Tier 1.5): between the 4th and the 5th event <br />
                • <b>Premier Season Final</b> (Tier 1): an event of its own, after the 5th or the 6th event <br />
                • <b>Premier World Final</b> (Tier 1): the last event before the Official
            </p>
            <p className={css.info_text}>
                The Groups and the Showdown are played between two events, so they are "stages" and don&apos;t count as events of their own, while the Season Final and the World Final do. That&apos;s why such a Season has 10 events.
                The Season screen shows the stages with a range instead of a number, like <b>3–4</b>. My Season 3, which began after the PEM Cologne Official #2 had closed my Season 2, was a Season like that. Its first three events were the Elite Star Series #2, the PEM Stockholm Small #2 and the Stormdraft World Championship #2:
            </p>
            <PremierShot n={1} alt="The Season screen of Season 3 with the Premier Season Groups between Events 3 and 4 and the Premier Season Showdown between Events 4 and 5" />
            <PremierShot n={2} alt="The rest of the Season screen of Season 3: the Premier Season Final as Event 7 and the Premier World Final as Event 9 before the Official" />
            <p className={css.info_text}>
                (Seasons, which had already been built before the Premier circuit existed, got its tournaments added to their events, which weren&apos;t played yet.)
            </p>
            <p className={css.info_text}>
                The Groups are played in Copenhagen, the Season Final in Copenhagen, London or Lisbon and the World Final in Abu Dhabi or Singapore. The Showdown is played online, so it has no host city.
                All four tournaments share the same number, so my first ones were the <b>Premier Season Groups #1</b>, the <b>Premier Season Showdown #1</b>, the <b>Premier Season Final #1</b> and the <b>Premier World Final #1</b>.
            </p>
            <p className={css.info_text}>
                How a match itself is played, you can see in{" "}
                <InfoLink onClick={scrollToAnchor("start-match", "official")} href="?page=official#start-match">How to start a match?</InfoLink>{" "}
                of the Official tab. Every Premier tournament has the same HUD as the{" "}
                <InfoLink onClick={scrollToAnchor("pbs-overview", "pbs")} href="?page=pbs#pbs-overview">Premier Bounty Series</InfoLink>, with the name and the number of the tournament, only without the Bounty coins, since there are no bounties here.
            </p>
        </section>
        <section>
            <div id="premier-groups" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Premier Season Groups</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After the Stormdraft World Championship #2, the "Next up" card showed the <b>Premier Season Groups #1</b>, "Between Events 3 and 4":
            </p>
            <PremierShot n={3} alt="The start page with the Premier Season Groups #1 between Events 3 and 4 as the next event" />
            <p className={css.info_text}>
                The top 16 teams of the Leaderboard are drawn into <b>Groups A-D</b> of 4 teams, one team of every Pot of 4 in every Group. After the host reveal of Copenhagen, the Groups start:
            </p>
            <PremierShot n={4} alt="The host reveal of the Premier Season Groups #1 in Copenhagen" />
            <p className={css.info_text}>
                Every Group is a Double Elimination bracket of its own: <br />
                • <b>Opening Round</b>: 2 matches, the winners go to the Upper Final and the losers to the Lower Final <br />
                • <b>Upper Final</b>: its winner goes straight to the Group Final, its loser to the Consolidation Final <br />
                • <b>Lower Final</b>: its loser is out, its winner goes to the Consolidation Final <br />
                • <b>Consolidation Final</b>: its winner goes to the Group Final, its loser is out <br />
                • <b>Group Final</b>: its winner qualifies to the Premier Season Final, its loser goes to the Qualification Matches <br />
                Every match, which sends a team to the Season Final, is a Bo5 (the Group Finals and the Qualification Matches), all the others are Bo3.
            </p>
            <PremierShot n={6} alt="The match modal of the first Opening Round of Group A" />
            <PremierShot n={7} alt="The intro of a Premier Season Groups match" />
            <PremierShot n={8} alt="The HUD of a Premier Season Groups match, without a trophy" />
            <p className={css.info_text}>
                The Groups and the Showdown don&apos;t have a trophy, so their HUD doesn&apos;t show one either. Here is the finished Group A, where Team Green won the Group Final 3-1 against Team Silver:
            </p>
            <PremierShot n={9} alt="The finished Group A of the Premier Season Groups #1" />
            <p className={css.info_text}>
                Once all four Groups are over, the four runners-up play the two <b>Qualification Matches</b>: the runners-up of Groups A and B and the runners-up of Groups C and D. Their winners take the last two spots in the Season Final:
            </p>
            <PremierShot n={10} alt="The Qualification Matches of the Premier Season Groups #1" />
            <PremierShot n={11} alt="The 6 qualifiers of the Premier Season Groups #1" />
            <p className={css.info_text}>
                Team Green, Team Yellow, Team Blue and Team Indigo won their Group Finals, Team Silver and Team Black their Qualification Matches. I won this Pick&apos;em challenge with 74 out of 53 needed Pick&apos;em points.
                The other 10 teams didn&apos;t go home, though: they drop to the Premier Season Showdown.
            </p>
            <p className={css.info_text}>
                The "Stage dividers" select of the Leaderboard has a "Premier Season Groups & Showdown" option: one divider between the 16 teams of the Groups and the 6 teams, which start in the Showdown, and one under them.
            </p>
        </section>
        <section>
            <div id="premier-showdown" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Premier Season Showdown</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After the Global Pro League Season II, the <b>Premier Season Showdown #1</b> came "Between Events 4 and 5". It is the second chance of the circuit: the 10 teams, which dropped out of the Groups, and the places 17-22 of the Leaderboard:
            </p>
            <PremierShot n={13} alt="The Tournament Intro Screen of the Premier Season Showdown #1 with the teams from the Groups and the invited teams" />
            <p className={css.info_text}>
                All 16 teams play one Single Elimination bracket, seeded by the Leaderboard (the best team against the 16th, and so on): the Round of 16, the Quarterfinals and the Semifinals are all Bo3. There is no final: both Semifinal winners qualify to the Season Final.
            </p>
            <PremierShot n={14} alt="The bracket of the Premier Season Showdown #1 before the first match" />
            <PremierShot n={15} alt="The HUD of a Premier Season Showdown match" />
            <p className={css.info_text}>
                Team Honey and Team Blush made it. Since the Showdown is a Tier 1.5 tournament, both of them get a Tier 1.5 medal, and both Semifinal losers get a bronze one:
            </p>
            <PremierShot n={16} alt="The 2 qualifiers of the Premier Season Showdown #1 with their Tier 1.5 medals" />
            <PremierShot n={17} alt="The finished bracket of the Premier Season Showdown #1" />
            <p className={css.info_text}>
                This Pick&apos;em challenge was won as well, 36 out of 20 needed Pick&apos;em points.
            </p>
        </section>
        <section>
            <div id="premier-final" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Premier Season Final</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Two events later, after the PEM Cologne Big #2 and the Premier Bounty Series Season II, the 8 qualified teams met in Copenhagen in the <b>Premier Season Final #1</b>, the 7th event of my Season 3.
                It is a Tier 1 tournament, valued like the PEM Small Tournament:
            </p>
            <PremierShot n={18} alt="The host reveal of the Premier Season Final #1 in Copenhagen" />
            <PremierShot n={19} alt="The Tournament Intro Screen of the Premier Season Final #1 with the teams from the Groups and from the Showdown" />
            <p className={css.info_text}>
                The 8 teams are drawn into Group A and Group B of 4 teams. A Group is short: <br />
                • <b>Opening Round</b>: 2 matches, the winners go to the Upper Final and the losers to the Lower Final <br />
                • <b>Upper Final</b>: its winner goes straight to the Semifinals, its loser to the Quarterfinals <br />
                • <b>Lower Final</b>: its winner goes to the Quarterfinals as well, its loser is out <br />
                All Group matches are Bo3.
            </p>
            <PremierShot n={20} alt="Group A of the Premier Season Final #1 before the first match" />
            <PremierShot n={21} alt="The HUD of a Premier Season Final match with the Premier Season trophy" />
            <p className={css.info_text}>
                In the Playoffs, the runner-up of one Group plays the 3rd one of the other Group in the <b>Quarterfinals</b>, and their winners meet the Group winners in the <b>Semifinals</b>. The Quarterfinals, the Semifinals and the Third Place Decider are Bo5, the Grand Final is Bo7:
            </p>
            <PremierShot n={22} alt="The Playoffs of the Premier Season Final #1 before the Quarterfinals" />
            <p className={css.info_text}>
                Team Blue swept Team Green 4-0 in the Grand Final, and Team Honey, which came all the way from the Showdown, took the Third Place. The champion gets the silver <b>Premier Season trophy</b>:
            </p>
            <PremierShot n={23} alt="The Winners' screen of the Premier Season Final #1 with the Premier Season trophy" />
            <PremierShot n={24} alt="The finished Playoffs of the Premier Season Final #1" />
            <p className={css.info_text}>
                I won this Pick&apos;em challenge too, 38 out of 33 needed Pick&apos;em points.
            </p>
        </section>
        <section>
            <div id="premier-world" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>Premier World Final</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                After the PGX Grandmasters #2, the 9th event of my Season 3 was the <b>Premier World Final #1</b> in Abu Dhabi, the biggest Premier tournament. It is a Tier 1 tournament, valued a little below the Esports World Cup.
                It invites the Season&apos;s winners of the <b>Premier Season Final</b>, the <b>PEM Big Tournament</b> and the <b>PEM Small Tournament</b>, and the highest places of the Leaderboard fill the rest of its 8 spots.
                A team, which won more than one of them, takes only one spot, and the free spots go to the Leaderboard as well.
            </p>
            <PremierShot n={25} alt="The host reveal of the Premier World Final #1 in Abu Dhabi" />
            <p className={css.info_text}>
                Team Blue had won all three of them in my Season 3, so it was the only Season winner, and 7 teams came from the Leaderboard:
            </p>
            <PremierShot n={26} alt="The Tournament Intro Screen of the Premier World Final #1 with Team Blue as the only Season winner" />
            <p className={css.info_text}>
                The format is the one of the Season Final, only the Playoffs are longer: the Groups are Bo3, the Quarterfinals Bo5, the Semifinals and the Third Place Decider Bo7 and the Grand Final Bo9. Its HUD shows the golden World Final trophy:
            </p>
            <PremierShot n={27} alt="Group A of the Premier World Final #1 before the first match" />
            <PremierShot n={28} alt="The HUD of a Premier World Final match with the Premier World trophy" />
            <PremierShot n={29} alt="The Playoffs of the Premier World Final #1 before the Quarterfinals" />
            <p className={css.info_text}>
                And it was Team Blue again: 5-1 against Team Green in the Bo9 Grand Final, while Team Honey took the Third Place once more. The champion gets the golden <b>Premier World trophy</b>:
            </p>
            <PremierShot n={30} alt="The Winners' screen of the Premier World Final #1 with the Premier World trophy" />
            <PremierShot n={31} alt="The finished Playoffs of the Premier World Final #1" />
            <p className={css.info_text}>
                This time, I lost the Pick&apos;em challenge, 34 out of 37 needed Pick&apos;em points. After it, only the PGX Copenhagen Official #3 was left to close my Season 3.
            </p>
        </section>
        <section>
            <div id="premier-rewards" style={{ marginTop: '24px' }} className={css.divider_container}>
                <h3 style={{ marginTop: '12px', width: "max-content" }} className={css.title}>The triangle trophies and Hall of Fame</h3>
                <div className={css.divider} />
            </div>
            <p className={css.info_text}>
                Both trophies get their own icon in the Leaderboard: the golden Premier World trophy is valued right after the Esports World Cup, the silver Premier Season trophy like the silver PEM trophy. Their 2nd and 3rd places count into the <PlaceMedal place={2} size="1.15em" /> and <PlaceMedal place={3} size="1.15em" /> totals, same as with every other Tier 1 tournament:
            </p>
            <PremierShot n={32} alt="Leaderboard after the Premier World Final #1 with both Premier trophies of Team Blue" />
            <p className={css.info_text}>
                In the Trophy room, they stand in the cabinets together with the Premier Bounty Series trophy (see "The Trophy room" in the Official tab):
            </p>
            <PremierShot n={33} alt="The Trophy room of Team Blue with the Premier Bounty Series, the Premier Season and the Premier World trophies" />
            <p className={css.info_text}>
                Every Premier tournament gets its own card in the Hall of Fame: the World Final and the Season Final with their trophies and their top four, the Showdown with its Tier 1.5 medal, its two qualifiers and its bronze medalists, and the Groups with the Qualifier badge and their six qualifiers:
            </p>
            <PremierShot n={34} alt="Hall of Fame with the cards of the Premier World Final #1 and the Premier Season Final #1" />
            <p className={css.info_text}>
                The summary of the Groups has all teams, every Group (one at a time, with the Group navigation), the Qualification Matches, the six qualifiers and the 10 teams, which dropped to the Showdown, with a link to it:
            </p>
            <PremierShot n={35} alt="Hall of Fame, Premier Season Groups #1: all teams and the Groups" />
            <PremierShot n={36} alt="Hall of Fame, Premier Season Groups #1: the Qualification Matches and the qualified teams" />
            <p className={css.info_text}>
                The summary of the Showdown splits its teams into the ones from the Groups and the invited ones, with a link back to the Groups, and then shows the bracket and its two qualifiers:
            </p>
            <PremierShot n={37} alt="Hall of Fame, Premier Season Showdown #1: all teams and the link to the Groups" />
            <PremierShot n={38} alt="Hall of Fame, Premier Season Showdown #1: the bracket" />
            <p className={css.info_text}>
                The summaries of the Season Final and the World Final have all teams with where they came from (with links to the Groups and the Showdown), the Group Stage, all teams to the Playoffs, the Playoffs, the podium with the trophy and the 5th-8th places:
            </p>
            <PremierShot n={39} alt="Hall of Fame, Premier Season Final #1: all teams and the links to the Groups and the Showdown" />
            <PremierShot n={40} alt="Hall of Fame, Premier Season Final #1: the Group Stage" />
            <PremierShot n={41} alt="Hall of Fame, Premier Season Final #1: the Playoffs" />
            <PremierShot n={42} alt="Hall of Fame, Premier World Final #1: all teams and the Season winners" />
            <PremierShot n={43} alt="Hall of Fame, Premier World Final #1: the Group Stage" />
            <PremierShot n={44} alt="Hall of Fame, Premier World Final #1: the Playoffs" />
            <p className={css.info_text}>
                The circuit brings 8 achievements of its own (see{" "}
                <InfoLink onClick={scrollToAnchor("levels-explained", "official")} href="?page=official#levels-explained">Levels, XP, Tasks and Achievements</InfoLink>):
                one for every Premier tournament in Circuits, "Premier Season" in Seasons for every whole Season with the circuit, and three stories: a team from the Showdown winning the Season Final, the Season Final winner winning the World Final as well (Team Blue did that one for me), and an invited team winning the World Final.
            </p>
        </section>
    </>
);

const INFO_SUB_PAGES = [
    {
        id: "official",
        label: () => <>General Mechanics /<br />Official Skylines /<br/>Official</>,
        sections: OFFICIAL_SECTIONS,
        Content: OfficialSubPage,
    },
    {
        id: "seasons",
        label: () => <>Seasons</>,
        sections: SEASONS_SECTIONS,
        Content: SeasonsSubPage,
    },
    {
        id: "pem-small",
        label: () => <>PEM Small Tournament Qualifier /<br />Champions Series Tour /<br />PEM Small Tournament</>,
        sections: PEM_SMALL_SECTIONS,
        Content: PemSmallSubPage,
    },
    {
        id: "pem-big",
        label: () => <>PEM Big Tournament Qualifier /<br />Elite Competition League /<br />PEM Big Tournament</>,
        sections: PEM_BIG_SECTIONS,
        Content: PemBigSubPage,
    },
    {
        id: "masters",
        label: () => <>Fivefold Masters /<br />Nightfall Masters</>,
        sections: MASTERS_SECTIONS,
        Content: MastersSubPage,
    },
    {
        id: "highs",
        label: () => <>Stormdraft Clash /<br />Northlight Masters /<br />Lotus Asia Championship</>,
        sections: HIGHS_SECTIONS,
        Content: HighsSubPage,
    },
    {
        id: "lows",
        label: () => <>Faceoff Elo Clash /<br />Compass Crown /<br />Fortune Cup /<br />Clutch Island</>,
        sections: LOWS_SECTIONS,
        Content: LowsSubPage,
    },
    {
        id: "gpl",
        label: () => <>Global Challenger Cup Open Qualifier /<br />Global Challenger Cup /<br />Global Pro League</>,
        sections: GPL_SECTIONS,
        Content: GplSubPage,
    },
    {
        id: "pbs",
        label: () => <>Premier Bounty Series Open Qualifier /<br />Premier Bounty Series</>,
        sections: PBS_SECTIONS,
        Content: PbsSubPage,
    },
    {
        id: "pgx",
        label: () => <>PGX Candidate Masters /<br />PGX International Masters /<br />PGX Grandmasters</>,
        sections: PGX_SECTIONS,
        Content: PgxSubPage,
    },
    {
        id: "ess",
        label: () => <>Elite Star Series Ladder Qualifier /<br />Elite Star Series Challenger /<br />Elite Star Series</>,
        sections: ESS_SECTIONS,
        Content: EssSubPage,
    },
    {
        id: "swc",
        label: () => <>Stormdraft World Championship Storm Chase /<br />Stormdraft World Championship</>,
        sections: SWC_SECTIONS,
        Content: SwcSubPage,
    },
    {
        id: "ewc",
        label: () => <>Esports World Cup Open Qualifier /<br />Esports World Cup</>,
        sections: EWC_SECTIONS,
        Content: EwcSubPage,
    },
    {
        id: "premier",
        label: () => <>Premier Season Groups /<br />Premier Season Showdown /<br />Premier Season Final /<br />Premier World Final</>,
        sections: PREMIER_SECTIONS,
        Content: PremierSubPage,
    },
];

const SUB_PAGE_SEARCH_PARAM = "page";

const TAB_GLIDE_MS = 420;

const TAB_EDGE = 2;

const TAB_HOLD_MIN_SPEED = 0.35;

const TAB_HOLD_MAX_SPEED = 2.8;

const TAB_HOLD_RAMP_S = 1.6;

const TAB_EASING = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const SCROLL_EASING = (t) =>
    t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

const SpecialModeInfoPage = () => {
    useGlobalTips();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeSubPage =
        INFO_SUB_PAGES.find((page) => page.id === searchParams.get(SUB_PAGE_SEARCH_PARAM)) ?? INFO_SUB_PAGES[0];
    const sections = activeSubPage.sections;
    const SubPageContent = activeSubPage.Content;

    const [activeSection, setActiveSection] = useState(sections[0].id);
    const [isAutoScrolling, setIsAutoScrolling] = useState(false);
    const navRef = useRef(null);
    const lenisRef = useRef(null);
    const headerRef = useRef(null);
    const tabsRef = useRef(null);
    const hasMeasuredTabsRef = useRef(false);
    const [headerHeight, setHeaderHeight] = useState(0);
    const inlineBackRef = useRef(null);
    const dockBackRef = useRef(null);
    const backDockReadyRef = useRef(false);
    const [backDocked, setBackDocked] = useState(false);

    useEffect(() => {
        const el = inlineBackRef.current;
        if (!el || !headerHeight) return undefined;
        const observer = new IntersectionObserver(
            ([entry]) => setBackDocked(entry.intersectionRatio < 1 && entry.boundingClientRect.top < headerHeight + 1),
            { rootMargin: `-${Math.round(headerHeight)}px 0px 0px 0px`, threshold: [0, 1] },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [headerHeight]);

    useLayoutEffect(() => {
        const dock = dockBackRef.current;
        const inline = inlineBackRef.current;
        if (!dock || !inline) return undefined;
        if (!backDockReadyRef.current) {
            backDockReadyRef.current = true;
            dock.style.visibility = backDocked ? "visible" : "hidden";
            inline.style.visibility = backDocked ? "hidden" : "visible";
            return undefined;
        }
        const base = () => {
            const rect = (dock.firstElementChild ?? dock).getBoundingClientRect();
            const shift = new DOMMatrix(getComputedStyle(dock).transform);
            return { left: rect.left - shift.m41, top: rect.top - shift.m42, x: shift.m41, y: shift.m42 };
        };
        const offsetToInline = (b) => {
            const r = inline.getBoundingClientRect();
            return { x: r.left - b.left, y: r.top - b.top };
        };
        const ease = (t) => 1 - Math.pow(1 - t, 3);
        const place = (x, y) => {
            dock.style.transform = `translate(${x}px, ${y}px)`;
        };
        const b = base();
        const from = backDocked ? offsetToInline(b) : { x: b.x, y: b.y };
        const duration = backDocked ? 380 : 320;
        const t0 = performance.now();
        let frame = 0;
        dock.style.visibility = "visible";
        if (backDocked) inline.style.visibility = "hidden";
        place(from.x, from.y);
        const step = (now) => {
            const t = Math.min(1, Math.max(0, (now - t0) / duration));
            const e = ease(t);
            const to = backDocked ? { x: 0, y: 0 } : offsetToInline(b);
            place(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
            if (t < 1) {
                frame = requestAnimationFrame(step);
                return;
            }
            frame = 0;
            if (!backDocked) {
                inline.style.visibility = "visible";
                dock.style.visibility = "hidden";
                place(0, 0);
            }
        };
        frame = requestAnimationFrame(step);
        return () => {
            if (frame) cancelAnimationFrame(frame);
        };
    }, [backDocked]);
    const [tabIndicator, setTabIndicator] = useState({ left: 0, width: 0, animate: false });
    const {
        hallScrollRef: tabWindowRef,
        handleHallWheel: handleTabsWheel,
        handleHallPointerDown: handleTabsDragDown,
        handleHallPointerMove: handleTabsPointerMove,
        handleHallPointerUp: handleTabsPointerUp,
        handleHallClickCapture: handleTabsClickCapture,
    } = useHallDragScroll();
    const tabGlideRef = useRef(null);
    const hasPlacedTabsRef = useRef(false);
    const [tabEdges, setTabEdges] = useState({ start: true, end: true });

    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.8,
            smoothWheel: true,
        });

        lenisRef.current = lenis;

        let rafId;

        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };

        rafId = requestAnimationFrame(raf);

        const onLock = () => (isPageScrollLocked() ? lenis.stop() : lenis.start());
        window.addEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
        const unregister = registerPageScroller(lenis);

        return () => {
            window.removeEventListener(PAGE_SCROLL_LOCK_EVENT, onLock);
            unregister();
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    useLayoutEffect(() => {
        const header = headerRef.current;
        if (!header) return undefined;

        const measure = () => setHeaderHeight(header.offsetHeight);
        measure();

        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        observer?.observe(header);
        return () => observer?.disconnect();
    }, []);

    useLayoutEffect(() => {
        const measure = (animate) => {
            const active = tabsRef.current?.querySelector("[data-sub-page-active='true']");
            if (!active) return;
            setTabIndicator({ left: active.offsetLeft, width: active.offsetWidth, animate });
        };

        measure(hasMeasuredTabsRef.current);
        hasMeasuredTabsRef.current = true;

        const handleResize = () => measure(false);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [activeSubPage.id]);

    const readTabEdges = useCallback(() => {
        const box = tabWindowRef.current;
        if (!box) return;
        const max = box.scrollWidth - box.clientWidth;
        setTabEdges((prev) => {
            const next = { start: box.scrollLeft <= TAB_EDGE, end: box.scrollLeft >= max - TAB_EDGE };
            return prev.start === next.start && prev.end === next.end ? prev : next;
        });
    }, [tabWindowRef]);

    const tabHoldRef = useRef({ frame: null, direction: 0, startedAt: 0, last: 0 });

    const stopTabHold = useCallback(() => {
        const hold = tabHoldRef.current;
        if (hold.frame) cancelAnimationFrame(hold.frame);
        hold.frame = null;
        hold.direction = 0;
    }, []);

    const stopTabGlide = () => {
        if (tabGlideRef.current) cancelAnimationFrame(tabGlideRef.current);
        tabGlideRef.current = null;
    };

    const glideTabsTo = useCallback((target, immediate = false) => {
        const box = tabWindowRef.current;
        if (!box) return;
        const max = box.scrollWidth - box.clientWidth;
        const to = Math.max(0, Math.min(max, target));
        if (tabGlideRef.current) cancelAnimationFrame(tabGlideRef.current);
        tabGlideRef.current = null;
        if (immediate) {
            box.scrollLeft = to;
            readTabEdges();
            return;
        }
        const from = box.scrollLeft;
        if (Math.abs(to - from) < 1) return;
        const t0 = performance.now();
        const step = (now) => {
            const k = Math.min(1, (now - t0) / TAB_GLIDE_MS);
            box.scrollLeft = from + (to - from) * TAB_EASING(k);
            tabGlideRef.current = k < 1 ? requestAnimationFrame(step) : null;
        };
        tabGlideRef.current = requestAnimationFrame(step);
    }, [tabWindowRef, readTabEdges]);

    useLayoutEffect(() => {
        const box = tabWindowRef.current;
        const active = tabsRef.current?.querySelector("[data-sub-page-active='true']");
        if (!box || !active) return;
        const left = active.offsetLeft;
        const right = left + active.offsetWidth;
        const fits = left >= box.scrollLeft && right <= box.scrollLeft + box.clientWidth;
        if (!fits || !hasPlacedTabsRef.current) glideTabsTo(left + active.offsetWidth / 2 - box.clientWidth / 2, !hasPlacedTabsRef.current);
        hasPlacedTabsRef.current = true;
    }, [activeSubPage.id, glideTabsTo, tabWindowRef]);

    useEffect(() => {
        const box = tabWindowRef.current;
        if (!box) return undefined;
        readTabEdges();
        box.addEventListener("scroll", readTabEdges, { passive: true });
        window.addEventListener("resize", readTabEdges);
        return () => {
            box.removeEventListener("scroll", readTabEdges);
            window.removeEventListener("resize", readTabEdges);
            if (tabGlideRef.current) cancelAnimationFrame(tabGlideRef.current);
            stopTabHold();
        };
    }, [readTabEdges, tabWindowRef, stopTabHold]);

    const pendingAnchorRef = useRef(null);

    useEffect(() => {
        lenisRef.current?.scrollTo(0, { immediate: true });
        setIsAutoScrolling(false);
        setActiveSection(activeSubPage.sections[0].id);

        const anchor = pendingAnchorRef.current;
        if (!anchor) return undefined;
        pendingAnchorRef.current = null;

        const t = setTimeout(() => {
            const el = document.getElementById(anchor);
            lenisRef.current?.resize();
            if (el) lenisRef.current?.scrollTo(el, {
                offset: -(headerRef.current?.offsetHeight ?? 0) - 16,
                duration: 1.8,
                easing: SCROLL_EASING,
                lock: true,
            });
        }, 150);
        return () => clearTimeout(t);
    }, [activeSubPage]);

    const selectSubPage = (id) => {
        if (id === activeSubPage.id) return;
        setSearchParams({ [SUB_PAGE_SEARCH_PARAM]: id }, { replace: true });
    };

    const startTabHold = (direction) => {
        const box = tabWindowRef.current;
        if (!box) return;
        stopTabGlide();
        stopTabHold();
        const hold = tabHoldRef.current;
        hold.direction = direction;
        hold.startedAt = performance.now();
        hold.last = hold.startedAt;
        const step = (now) => {
            if (!hold.direction) return;
            const held = (now - hold.startedAt) / 1000;
            const dt = Math.min(48, now - hold.last);
            hold.last = now;
            const speed = TAB_HOLD_MIN_SPEED + (TAB_HOLD_MAX_SPEED - TAB_HOLD_MIN_SPEED) * Math.min(1, (held / TAB_HOLD_RAMP_S) ** 2);
            const max = box.scrollWidth - box.clientWidth;
            const next = Math.max(0, Math.min(max, box.scrollLeft + hold.direction * speed * dt));
            box.scrollLeft = next;
            if ((hold.direction < 0 && next <= 0) || (hold.direction > 0 && next >= max)) {
                stopTabHold();
                return;
            }
            hold.frame = requestAnimationFrame(step);
        };
        hold.frame = requestAnimationFrame(step);
    };

    const handleTabsPointerDown = (e) => {
        stopTabGlide();
        handleTabsDragDown(e);
    };

    const [indicator, setIndicator] = useState({
        top: 0,
        height: 0,
    });

    const updateResultsIndicator = useCallback(() => {
        if (!navRef.current) return;

        const active =
            navRef.current.querySelector(
                "[data-results-active='true']"
            );

        if (!active) return;

        const rect =
            active.getBoundingClientRect();

        const parent =
            navRef.current.getBoundingClientRect();

        setIndicator({
            top: rect.top - parent.top,
            height: rect.height,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeSection, activeSubPage]);

    useEffect(() => {
        requestAnimationFrame(
            updateResultsIndicator
        );
    }, [activeSection, updateResultsIndicator,]);

    useEffect(() => {
        updateResultsIndicator();

        const handleResize = () => updateResultsIndicator();

        window.addEventListener("resize", handleResize);

        return () =>
            window.removeEventListener("resize", handleResize);
    }, [updateResultsIndicator]);

    useEffect(() => {
        const handleScroll = () => {
            if (isAutoScrolling) return;
            const triggerLine = window.innerHeight * 0.5;

            let current = sections[0].id;

            for (const section of sections) {
                const el = document.getElementById(section.id);

                if (!el) continue;

                const rect = el.getBoundingClientRect();

                if (rect.top <= triggerLine) {
                    current = section.id;
                } else {
                    break;
                }
            }

            setActiveSection(current);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll);
        window.addEventListener("resize", handleScroll);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, [isAutoScrolling, sections]);

    const scrollToSection = (id) => {
        const el = document.getElementById(id);

        if (!el) return;

        setActiveSection(id);
        setIsAutoScrolling(true);

        const y =
            el.getBoundingClientRect().top +
            window.scrollY -
            window.innerHeight / 2 +
            el.offsetHeight / 2;

        lenisRef.current?.scrollTo(y, {
            duration: 1.8,
            easing: SCROLL_EASING,
            lock: true,
            onComplete: () => {
                setIsAutoScrolling(false);
            },
        });
    };

    const scrollToAnchor = (id, subPageId = activeSubPage.id) => (e) => {
        e.preventDefault();

        if (subPageId !== activeSubPage.id) {
            pendingAnchorRef.current = id;
            selectSubPage(subPageId);
            return;
        }

        const el = document.getElementById(id);
        if (el) lenisRef.current?.scrollTo(el, {
            offset: -(headerHeight + 16),
            duration: 1.8,
            easing: SCROLL_EASING,
            lock: true,
            onComplete: () => {
                setIsAutoScrolling(false);
            },
        });
    };

    const renderSubPageArrow = (direction) => {
        const isHidden = direction < 0 ? tabEdges.start : tabEdges.end;
        const Icon = direction < 0 ? IoIosArrowBack : IoIosArrowForward;
        return (
            <button
                type="button"
                aria-label={direction < 0 ? "Previous tournaments" : "Next tournaments"}
                aria-hidden={isHidden}
                tabIndex={isHidden ? -1 : 0}
                onPointerDown={(e) => {
                    if (e.pointerType === "mouse" && e.button !== 0) return;
                    e.preventDefault();
                    try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {
                        return startTabHold(direction);
                    }
                    startTabHold(direction);
                }}
                onPointerUp={stopTabHold}
                onPointerCancel={stopTabHold}
                onLostPointerCapture={stopTabHold}
                onKeyDown={(e) => {
                    if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
                    e.preventDefault();
                    startTabHold(direction);
                }}
                onKeyUp={(e) => {
                    if (e.key === "Enter" || e.key === " ") stopTabHold();
                }}
                onBlur={stopTabHold}
                onContextMenu={(e) => e.preventDefault()}
                className={`${css.sub_page_button} ${css.sub_page_arrow} ${isHidden ? css.sub_page_arrow_hidden : ""}`}
            >
                <Icon />
            </button>
        );
    };

    const renderSubPageNavigation = () => (
        <div ref={headerRef} className={css.second_header}>
            <div ref={dockBackRef} className={css.header_back}>
                <Link className={css.back_button} to="/special-mode" tabIndex={backDocked ? 0 : -1}>
                    Back?
                </Link>
            </div>
            <div className={css.sub_page_strip}>
                {renderSubPageArrow(-1)}
                <div
                    ref={tabWindowRef}
                    className={css.sub_page_window}
                    data-lenis-prevent
                    data-fade-start={tabEdges.start ? "false" : "true"}
                    data-fade-end={tabEdges.end ? "false" : "true"}
                    onWheel={(e) => {
                        stopTabGlide();
                        handleTabsWheel(e);
                    }}
                    onPointerDown={handleTabsPointerDown}
                    onPointerMove={handleTabsPointerMove}
                    onPointerUp={handleTabsPointerUp}
                    onPointerCancel={handleTabsPointerUp}
                    onClickCapture={handleTabsClickCapture}
                    onDragStart={(e) => e.preventDefault()}
                >
                    <nav
                        ref={tabsRef}
                        className={css.sub_page_navigation}
                    >
                        {INFO_SUB_PAGES.map((page) => {
                            const isActive = page.id === activeSubPage.id;
                            return (
                                <button
                                    key={page.id}
                                    type="button"
                                    data-sub-page-tab
                                    data-sub-page-active={isActive}
                                    onClick={() => selectSubPage(page.id)}
                                    className={`${css.sub_page_button} ${isActive ? css.sub_page_button_active : ""}`}
                                >
                                    {page.label()}
                                </button>
                            );
                        })}
                        <motion.div
                            className={css.sub_page_indicator}
                            initial={false}
                            animate={{ left: tabIndicator.left, width: tabIndicator.width }}
                            transition={tabIndicator.animate ? { type: "tween", duration: 0.3, ease: "easeInOut" } : { duration: 0 }}
                        />
                    </nav>
                </div>
                {renderSubPageArrow(1)}
            </div>
        </div>
    );

    const renderInfoNavigation = () => {
        return (
            <div
                ref={navRef}
                className={css.infoNavigation}
                style={{ top: headerHeight + 16 }}
            >
                {sections.map((section) => (
                    <button
                        key={section.id}
                        data-results-active={
                            activeSection === section.id
                        }
                        onClick={() =>
                            scrollToSection(section.id)
                        }
                        className={`${css.resultsNavigationButton}
                    ${activeSection === section.id
                                ? css.resultsNavigationButtonActive
                                : ""
                            }`}
                    >
                        {section.label}
                    </button>
                ))}

                <motion.div
                    className={
                        css.resultsNavigationIndicator
                    }
                    initial={false}
                    animate={{
                        top: indicator.top,
                        height: indicator.height,
                    }}
                />
            </div>
        );
    };

    return (
        <>
            {renderSubPageNavigation()}
            <ImageLightbox className={css.image} />
            <div aria-hidden="true" style={{ height: headerHeight }} />
            {renderInfoNavigation()}
            <div className={css.page_container} data-no-fit>
                <h2 style={{ marginBottom: '12px' }} className={css.title}>Welcome to Info Page of Special Mode!</h2>
                <p style={{ fontWeight: '700' }} className={css.info_text}>Here is a full guide, how to correctly play Special Mode.</p>
                <p style={{ marginTop: '12px', fontWeight: '700', textAlign: 'center' }} className={css.info_text}>P. s. If you clicked the "?" button unintentionally, then here's the back button:</p>
                <Link
                    ref={inlineBackRef}
                    style={{ marginTop: '12px' }}
                    className={css.back_button}
                    to="/special-mode"
                >
                    Back?
                </Link>
                <SubPageContent key={activeSubPage.id} scrollToAnchor={scrollToAnchor} />
                <div style={{ marginTop: '24px' }} className={css.divider} />
                <p style={{ fontWeight: '700' }} className={css.info_text}>Hope, it helps those who don't understand how to play without any explanations. 😜</p>
                <RainbowClue />
            </div>
        </>
    );
};

export default SpecialModeInfoPage;