import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent } from "framer-motion";
import Lenis from "lenis";
import {
    FaReceipt,
    FaArrowRotateLeft,
    FaArrowTrendUp,
    FaArrowUpWideShort,
    FaAward,
    FaBatteryFull,
    FaBolt,
    FaBomb,
    FaBoxOpen,
    FaBreadSlice,
    FaBriefcase,
    FaBroom,
    FaBuilding,
    FaBullseye,
    FaCakeCandles,
    FaCalendarCheck,
    FaCalendarDay,
    FaCalendarDays,
    FaCalendarPlus,
    FaCalendarWeek,
    FaCamera,
    FaChartLine,
    FaChess,
    FaChessKing,
    FaChessQueen,
    FaCircleCheck,
    FaCircleDot,
    FaCircleHalfStroke,
    FaCircleNodes,
    FaClapperboard,
    FaClock,
    FaCloudBolt,
    FaCloudRain,
    FaClover,
    FaCoins,
    FaCompass,
    FaCrosshairs,
    FaCrown,
    FaDice,
    FaDoorClosed,
    FaDoorOpen,
    FaDragon,
    FaEarthAmericas,
    FaEarthEurope,
    FaEye,
    FaFaceSadTear,
    FaFeather,
    FaFire,
    FaFireFlameCurved,
    FaFlag,
    FaFlagCheckered,
    FaFutbol,
    FaGamepad,
    FaGaugeHigh,
    FaGavel,
    FaGem,
    FaGift,
    FaGlasses,
    FaGlobe,
    FaHammer,
    FaHand,
    FaHandFist,
    FaHandshake,
    FaHatCowboy,
    FaHatWizard,
    FaHeart,
    FaHeartPulse,
    FaHourglassEnd,
    FaHourglassHalf,
    FaInfinity,
    FaKey,
    FaLandmark,
    FaLandmarkDome,
    FaLayerGroup,
    FaListCheck,
    FaListOl,
    FaLocationCrosshairs,
    FaMapLocationDot,
    FaMasksTheater,
    FaMedal,
    FaMoneyBillWave,
    FaMonument,
    FaMoon,
    FaMountain,
    FaMountainSun,
    FaPeopleGroup,
    FaPersonRunning,
    FaRankingStar,
    FaRegCircle,
    FaRepeat,
    FaRoad,
    FaRocket,
    FaRotateLeft,
    FaRoute,
    FaSackDollar,
    FaScaleBalanced,
    FaScaleUnbalanced,
    FaScissors,
    FaScroll,
    FaSeedling,
    FaShield,
    FaShieldHalved,
    FaShieldHeart,
    FaShoePrints,
    FaSkull,
    FaSquarePlus,
    FaStairs,
    FaStar,
    FaStopwatch,
    FaSun,
    FaTableList,
    FaTicket,
    FaTornado,
    FaTrophy,
    FaUmbrella,
    FaUsers,
    FaUserTie,
    FaWandMagicSparkles,
    FaWind,
    FaRotateRight,
    FaCertificate,
    FaEnvelopeOpenText,
    FaGhost,
    FaQuestion,
    FaPiggyBank,
    FaMoneyBills,
    FaChartColumn,
    FaJetFighterUp,
    FaChessRook,
    FaVault,
    FaTemperatureHigh,
    FaForwardFast,
    FaArrowUpRightDots,
    FaSoap,
    FaArrowsToDot,
    FaFaceGrimace,
    FaHandSparkles,
    FaHurricane,
    FaVolumeHigh,
    FaHandHoldingDollar,
    FaPepperHot,
    FaDiceSix,
    FaMeteor,
    FaShuttleSpace,
    FaMoneyBillTrendUp,
    FaCookieBite,
    FaMoneyBill1Wave,
    FaBrain,
    FaSkullCrossbones,
    FaBoltLightning,
    FaChessBoard,
    FaHouseCrack,
    FaBroomBall,
    FaUserClock,
    FaCat,
    FaArrowsRotate,
    FaCookie,
    FaToolbox,
    FaUserShield,
    FaPuzzlePiece,
    FaBinoculars,
    FaBurst,
    FaAnchor,
    FaDiceFive,
    FaHouseChimney,
    FaClone,
    FaCalendarXmark,
    FaFaceGrinStars,
    FaLanguage,
    FaLeaf,
} from "react-icons/fa6";
import { ONE_TIME_LOOK, TIERS, anniversaryRank, dailyWarmUpXp, levelInfo, achievementById } from "./progressConfig.js";
import { perksOf } from "./skillTree.js";
import { dailyStreakStatus } from "./progressEngine.js";
import { useProgress } from "./progressStore.js";
import { getAnniversaryTheme } from "../logic/winnersAndPickem.js";
import { runLenisLoop } from "../logic/lenisLoop.js";

export const ACHIEVEMENT_ICONS = {
    beyondTheVeil: FaGhost,
    changedMyMind: FaArrowRotateLeft,
    doorSlammer: FaDoorClosed,
    bilingual: FaLanguage,
    touchGrass: FaLeaf,
    hiddenSecret: FaQuestion,
    regular: FaFlagCheckered,
    hallOfFamer: FaLandmark,
    globetrotter: FaEarthEurope,
    anniversary: FaCakeCandles,
    worldTour: FaRoute,
    handsOn: FaHand,
    oracle: FaEye,
    sharpshooter: FaBullseye,
    upsetWhisperer: FaBolt,
    hotHand: FaFire,
    byAHair: FaFeather,
    crushingIt: FaHammer,
    againstAllOdds: FaDice,
    perfectRound: FaCircleCheck,
    underdogChampion: FaCrown,
    insured: FaShieldHalved,
    grinder: FaGamepad,
    marathon: FaPersonRunning,
    bigStage: FaTrophy,
    doubleTrouble: FaClock,
    tiebreaker: FaScaleBalanced,
    spotKick: FaFutbol,
    bagel: FaRegCircle,
    reverseSweep: FaRotateLeft,
    fullDistance: FaRoad,
    cleanSweep: FaBroom,
    fromTheBottom: FaStairs,
    allTheWayUp: FaMountain,
    dynasty: FaChessKing,
    bountyKing: FaGem,
    roadWarrior: FaShoePrints,
    contender: FaMedal,
    eliteCompany: FaRankingStar,
    kingmaker: FaChessQueen,
    manyCrowns: FaUsers,
    partyTime: FaGift,
    longHaul: FaHourglassHalf,
    pointHoarder: FaCoins,
    onARoll: FaRocket,
    longShotHunter: FaLocationCrosshairs,
    safeHands: FaHandshake,
    finalWord: FaGavel,
    photoFinish: FaCamera,
    soClose: FaFaceSadTear,
    coinFlip: FaCircleHalfStroke,
    clairvoyant: FaHatWizard,
    roughPatch: FaCloudRain,
    setCollector: FaLayerGroup,
    comebackKid: FaArrowTrendUp,
    sweeper: FaWind,
    downToTheWire: FaHourglassEnd,
    extendedStay: FaInfinity,
    fromTheSpot: FaCircleDot,
    baker: FaBreadSlice,
    tripleThreat: FaFireFlameCurved,
    endlessSet: FaStopwatch,
    nailBiter: FaHeartPulse,
    backToBack: FaRepeat,
    newBlood: FaSeedling,
    ragsToRiches: FaSackDollar,
    officialBusiness: FaBriefcase,
    pemRegular: FaAward,
    proLeaguer: FaListOl,
    bountyHunter: FaCrosshairs,
    grandmaster: FaChess,
    starPower: FaStar,
    skylineWalker: FaBuilding,
    cupRunner: FaTableList,
    climber: FaMountainSun,
    starlight: FaWandMagicSparkles,
    completionist: FaListCheck,
    dailyHabit: FaCalendarCheck,
    riskManager: FaUmbrella,
    bonusHunter: FaSquarePlus,
    trimmedDown: FaScissors,
    secondWind: FaHeart,
    hatTrick: FaHatCowboy,
    explorer: FaCompass,
    untouchable: FaShieldHeart,
    sharpEye: FaGlasses,
    upsetNight: FaSkull,
    closeCalls: FaScaleUnbalanced,
    sevenWonders: FaMonument,
    blowout: FaBomb,
    endurance: FaBatteryFull,
    openEra: FaDoorOpen,
    openDoors: FaDoorClosed,
    tourGuide: FaMapLocationDot,
    leagueClimber: FaChartLine,
    candidate: FaUserTie,
    international: FaGlobe,
    ladderClimber: FaArrowUpWideShort,
    challengerCircuit: FaFlag,
    stormChaser: FaTornado,
    openWorld: FaEarthAmericas,
    worldStage: FaKey,
    eyeOfTheStorm: FaCloudBolt,
    benefitCollector: FaBoxOpen,
    nightOwl: FaMoon,
    earlyBird: FaSun,
    shieldBearer: FaShield,
    boosted: FaGaugeHigh,
    luckyCharm: FaClover,
    overtimePayday: FaMoneyBillWave,
    knockoutArtist: FaHandFist,
    livingLegend: FaLandmarkDome,
    propheticRun: FaScroll,
    theEpic: FaDragon,
    penaltyDrama: FaMasksTheater,
    dynastySupreme: FaChessKing,
    circuitMaster: FaRoute,
    legendaryCollector: FaInfinity,
    fullyInsured: FaUmbrella,
    seasonVeteran: FaCalendarCheck,
    onTheCalendar: FaCalendarPlus,
    curtainRaiser: FaTicket,
    everyOtherYear: FaEarthAmericas,
    crowned: FaCrown,
    winningSeason: FaChartLine,
    grandFinale: FaClapperboard,
    seasonHaul: FaSackDollar,
    seasonTicket: FaListCheck,
    seasonForm: FaCircleNodes,
    openingNight: FaDoorOpen,
    strongFinish: FaFlagCheckered,
    turnaround: FaArrowRotateLeft,
    doubleCrown: FaChessQueen,
    splitCrowns: FaScaleBalanced,
    dominantForce: FaHandFist,
    titleDefence: FaRepeat,
    spreadTheWealth: FaPeopleGroup,
    consistency: FaMedal,
    cleanSheet: FaShieldHalved,
    perfectSeason: FaGem,
    calledIt: FaHatWizard,
    era: FaLandmarkDome,
    premierGroups: FaLayerGroup,
    premierShowdown: FaRotateRight,
    premierFinal: FaTrophy,
    premierWorld: FaGlobe,
    premierSeason: FaRoute,
    backFromTheBrink: FaStairs,
    premierDouble: FaCertificate,
    openInvitation: FaEnvelopeOpenText,
    dailyRitual: FaCalendarCheck,
    busyDay: FaPersonRunning,
    dayOff: FaUmbrella,
    gRegular: FaPiggyBank,
    gCashOut: FaMoneyBills,
    gLadder: FaChartColumn,
    gThrill: FaJetFighterUp,
    gLongGame: FaChessRook,
    gBigMoney: FaVault,
    gWinStreak: FaTemperatureHigh,
    gSpeedrun: FaForwardFast,
    gComebackKid: FaArrowUpRightDots,
    gCleanRun: FaSoap,
    gOnTarget: FaArrowsToDot,
    gAlmost: FaFaceGrimace,
    gLuckGod: FaHandSparkles,
    gBeyondMadness: FaHurricane,
    gVolume: FaVolumeHigh,
    gWinningHand: FaHandHoldingDollar,
    gHotTable: FaPepperHot,
    gJackpotHunter: FaDiceSix,
    gSuperJackpot: FaMeteor,
    gMoonshot: FaShuttleSpace,
    gPayday: FaMoneyBillTrendUp,
    gFortune: FaCookieBite,
    gAllIn: FaMoneyBill1Wave,
    gIronNerves: FaBrain,
    gWipeout: FaSkullCrossbones,
    gTwice: FaBoltLightning,
    gSeriesPlayer: FaChessBoard,
    gHouseBreaker: FaHouseCrack,
    gCleanSweep: FaBroomBall,
    gOvertime: FaUserClock,
    gBestOfNine: FaCat,
    gReverseSweep: FaArrowsRotate,
    gBagel: FaCookie,
    gEquipped: FaToolbox,
    gShieldUp: FaUserShield,
    gTwistCollector: FaPuzzlePiece,
    gSeenItAll: FaBinoculars,
    gWildCard: FaBurst,
    gSteady: FaAnchor,
    gSecondChance: FaDiceFive,
    gOverpaid: FaReceipt,
    gFullHouse: FaHouseChimney,
    gDoubleJackpot: FaClone,
    gDailyPlayer: FaCalendarDay,
    gDailyChampion: FaCalendarDays,
    gDailyHabit: FaCalendarWeek,
    gDailyImpossible: FaCalendarXmark,
    gPerfectWeek: FaFaceGrinStars,
};

export const formatXp = (value) => Math.round(value || 0).toLocaleString("en-US");

const FX_PALETTES = [
    { min: 10000, colors: ["#ffffff", "#ffd1f7", "#a8f0ff", "#fff3b0", "#c9b8ff", "#1a1033"], deep: ["#e85fb8", "#2fa5dc", "#d99a00", "#7f5cf0", "#43289a"], glow: "#f4e9ff", spark: "#ffffff" },
    { min: 5000, colors: ["#e8f0ff", "#7a9cff", "#3b2bd6", "#ff5ec8", "#14093d"], deep: ["#5674ff", "#3b2bd6", "#c42a94", "#22105e"], glow: "#7a6cff", spark: "#e6e9ff" },
    { min: 2500, colors: ["#d8fff1", "#3dffb4", "#14c2a3", "#2a7bd6", "#7a3bd6"], deep: ["#12b585", "#0d8f88", "#2a72d0", "#7435d0"], glow: "#33f0c0", spark: "#e6fff7" },
    { min: 1000, colors: ["#fff1a0", "#ffcf1a", "#ffe98a", "#3fd8ff", "#d4a017"], deep: ["#e0a200", "#b87d00", "#1796c4", "#a87600"], glow: "#ffcc33", spark: "#fff3a6" },
    { min: 500, colors: ["#ff3b3b", "#ff9f1a", "#ffe600", "#2ee66b", "#1ab8ff", "#9b4dff", "#ff2d95"], deep: ["#ea2b2b", "#ee7f00", "#cfa200", "#1ba850", "#0c8fd4", "#7c36e4", "#df1f7a"], glow: "#ff6ad5", spark: "#ffffff" },
    { min: 250, colors: ["#e2b8ff", "#c77dff", "#9d4edd", "#5a189a"], deep: ["#a94fe8", "#8633cc", "#4b1088"], glow: "#b56cff", spark: "#f1dcff" },
    { min: 100, colors: ["#d9f7ff", "#7fdcff", "#29a9e0", "#0b6fa3"], deep: ["#1f9fd8", "#0f7fb8", "#07557f"], glow: "#4fc8ff", spark: "#e8fbff" },
    { min: 50, colors: ["#ffa3a3", "#ff4d6d", "#d61a3c", "#760019"], deep: ["#f03a5c", "#c8153a", "#760019"], glow: "#ff4d6d", spark: "#ffd6dd" },
    { min: 25, colors: ["#eef0f4", "#b9bec8", "#7d8492", "#4b515e"], deep: ["#7d8492", "#5f6675", "#3f4552"], glow: "#9aa3b5", spark: "#ffffff" },
    { min: 10, colors: ["#fff7b3", "#ffd700", "#e0a800", "#a87400"], deep: ["#dfa200", "#bb8000", "#855700"], glow: "#ffc400", spark: "#fff6c2" },
    { min: 5, colors: ["#f2c792", "#cd7f32", "#a5611f", "#6e3f10"], deep: ["#c97526", "#a05a1a", "#653809"], glow: "#e0913f", spark: "#ffe0bd" },
    { min: 1, colors: ["#b5f0d0", "#2ecc71", "#169158", "#0a5a34"], deep: ["#21b362", "#138a4c", "#0a5a34"], glow: "#2ecc71", spark: "#e6fff1" },
];

const paletteFor = (level) => FX_PALETTES.find((p) => level >= p.min) ?? FX_PALETTES[FX_PALETTES.length - 1];

export const levelFx = (level) => {
    const anniversary = !!getAnniversaryTheme(level);
    const rank = anniversaryRank(level);
    const palette = paletteFor(level);
    const strength = anniversary ? (rank >= 2 ? 3 : 2) : level > 100 ? 1 : 0;
    const stops = palette.colors;
    const textOf = (colors) => ({
        backgroundImage: `linear-gradient(180deg, ${colors.join(", ")})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
    });
    return {
        level,
        strength,
        palette,
        rank,
        text: strength ? textOf(stops) : null,
        deepText: strength ? textOf(palette.deep) : null,
        ring: strength ? `conic-gradient(from 210deg, ${[...stops, stops[0]].join(", ")})` : null,
        glow: palette.glow,
        spark: palette.spark,
    };
};

export const levelNumberStyle = (level) => levelFx(level).text ?? undefined;

export const SECRET_LOOK = { key: "secret", label: "Secret", color: "#2a2b38", light: "#b9c2ea", dark: "#06060a" };

export const achievementLook = (id, tierIndex) => (achievementById[id]?.secret ? SECRET_LOOK : tierLook(tierIndex));

export const tierLook = (tierIndex) => (tierIndex == null || tierIndex < 0 ? ONE_TIME_LOOK : TIERS[tierIndex]);


const PROGRESS_TABS = ["level", "showman", "achievements", "tasks", "stats"];

export const progressTabsOf = (game) => (game === "special" ? [...PROGRESS_TABS, "logos"] : PROGRESS_TABS);

export const useLevelUpPulse = (level) => {
    const [state, setState] = useState({ level, pulse: 0 });
    if (state.level !== level) {
        const pulse = level > state.level ? state.pulse + 1 : state.pulse;
        setState({ level, pulse });
        return pulse;
    }
    return state.pulse;
};

export const useLevelOf = (xpMV) => {
    const [level, setLevel] = useState(() => levelInfo(xpMV.get()).level);
    useMotionValueEvent(xpMV, "change", (value) => {
        const next = levelInfo(value).level;
        if (next !== level) setLevel(next);
    });
    return level;
};

export const useScreenLenis = (smooth) => {
    const wrapperRef = useRef(null);
    const contentRef = useRef(null);
    const lenisRef = useRef(null);
    const smoothRef = useRef(smooth);

    useEffect(() => {
        return lockPageScroll();
    }, []);

    useEffect(() => {
        if (!wrapperRef.current || !contentRef.current) return undefined;
        const lenis = new Lenis({ wrapper: wrapperRef.current, content: contentRef.current, duration: 1.8, smoothWheel: smoothRef.current });
        lenisRef.current = lenis;
        const endLoop = runLenisLoop(lenis);
        return () => {
            endLoop();
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    useEffect(() => {
        smoothRef.current = smooth;
        if (lenisRef.current) lenisRef.current.options.smoothWheel = smooth;
    }, [smooth]);

    return { wrapperRef, contentRef, lenisRef };
};

export const TASK_LOOKS = {
    daily: { color: "#2f80ed", icon: FaCalendarDay, title: "Daily tasks", blurb: "Three fresh tasks every day." },
    weekly: { color: "#27ae60", icon: FaCalendarWeek, title: "Weekly tasks", blurb: "A bigger set of tasks for the whole week." },
    monthly: { color: "#9b51e0", icon: FaCalendarDays, title: "Monthly tasks", blurb: "Long goals, which take the whole month." },
    crazy: { color: "#ff3d77", icon: FaBolt, title: "Crazy tasks", blurb: "Only for the bravest. No re-rolls, no mercy." },
    gDaily: { color: "#2f80ed", icon: FaCalendarDay, title: "Daily tasks", blurb: "Three fresh Gambling tasks every day." },
    gWeekly: { color: "#27ae60", icon: FaCalendarWeek, title: "Weekly tasks", blurb: "A bigger set of Gambling tasks for the whole week." },
    gMonthly: { color: "#9b51e0", icon: FaCalendarDays, title: "Monthly tasks", blurb: "Long Gambling goals, which take the whole month." },
    gCrazy: { color: "#ff3d77", icon: FaBolt, title: "Crazy tasks", blurb: "Only for the biggest risk takers. No re-rolls, no mercy." },
};

export const TASK_DIFF_COLORS = {
    easy: "#4caf50",
    medium: "#2f80ed",
    hard: "#e53935",
    wild: "#ff9f1c",
    insane: "#ff3d77",
    unhinged: "#b84dff",
};

export const formatTaskDate = (value) => {
    const d = new Date(value);
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
};

const TASK_CAT_TIER = { daily: 0, weekly: 1, monthly: 2, crazy: 3, gDaily: 0, gWeekly: 1, gMonthly: 2, gCrazy: 3 };
const TASK_DIFF_INDEX = { easy: 0, medium: 1, hard: 2, wild: 0, insane: 1, unhinged: 2 };
const TASK_POP_HOLD_MS = [1650, 2000, 2450, 3200];

export const taskTierOf = (task) => TASK_CAT_TIER[task?.cat] ?? 0;
export const taskDiffOf = (task) => TASK_DIFF_INDEX[task?.difficultyKey ?? String(task?.difficulty ?? "").toLowerCase()] ?? 1;
export const taskPopHoldMs = (task) => TASK_POP_HOLD_MS[taskTierOf(task)] + taskDiffOf(task) * 150;

export const useMinuteTick = () => {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60000);
        return () => clearInterval(timer);
    }, []);
    return now;
};

const dailyStreakTitle = (status) => {
    if (status.today) return `Daily streak: ${status.streak} ${status.streak === 1 ? "day" : "days"} · today's warm-up is done`;
    if (status.streak > 0) {
        const rest = status.rests ? ` (${status.rests} ${status.rests === 1 ? "Rest day" : "Rest days"} will keep it alive)` : "";
        return `Daily streak: ${status.streak} ${status.streak === 1 ? "day" : "days"} · play a series today to make it ${status.next}${rest} (+${formatXp(dailyWarmUpXp(status.next))} XP warm-up)`;
    }
    return `No daily streak right now · play a series today to start one (+${formatXp(dailyWarmUpXp(1))} XP warm-up)`;
};

export const useDailyStreakTitle = () => {
    const { progress } = useProgress();
    const now = useMinuteTick();
    if (!progress.stats.lastDay) return "";
    const perks = perksOf(progress);
    return dailyStreakTitle(dailyStreakStatus(progress.stats, perks, now));
};
