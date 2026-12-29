import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FitBox } from "../../../components/FitBox/FitBox.jsx";
import { usePhone } from "../../../components/FitBox/compact.js";
import { SIX_SEVEN_TITLE, hasSixSeven } from "./progressConfig.js";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import {
    FaAnchor,
    FaRainbow,
    FaTemperatureArrowUp,
    FaParachuteBox,
    FaHammer,
    FaSeedling,
    FaHelmetSafety,
    FaSkull,
    FaSnowflake,
    FaMoneyBillWave,
    FaCouch,
    FaHouse,
    FaMicrophone,
    FaHeartPulse,
    FaShieldHeart,
    FaAnglesUp,
    FaSkullCrossbones,
    FaArrowRotateRight,
    FaArrowTrendUp,
    FaArrowUpRightDots,
    FaArrowUpWideShort,
    FaBarsProgress,
    FaBed,
    FaBrain,
    FaBroom,
    FaBullseye,
    FaCalendarDay,
    FaCalendarDays,
    FaCalendarPlus,
    FaChartColumn,
    FaCheck,
    FaChessKnight,
    FaClock,
    FaCloudSun,
    FaCoins,
    FaCrosshairs,
    FaCrown,
    FaDiceD6,
    FaDiceFive,
    FaDragon,
    FaEye,
    FaFire,
    FaFireFlameCurved,
    FaGears,
    FaGem,
    FaGift,
    FaGraduationCap,
    FaHandFist,
    FaHandHoldingHeart,
    FaHandSparkles,
    FaHashtag,
    FaHourglassHalf,
    FaLayerGroup,
    FaListCheck,
    FaLock,
    FaMedal,
    FaMeteor,
    FaMicrochip,
    FaMugHot,
    FaNetworkWired,
    FaPercent,
    FaPersonRunning,
    FaRankingStar,
    FaRegCircle,
    FaRocket,
    FaScaleBalanced,
    FaShield,
    FaShieldHalved,
    FaShuffle,
    FaSignature,
    FaStamp,
    FaStar,
    FaSun,
    FaTicket,
    FaTrophy,
    FaUsers,
    FaWandMagicSparkles,
    FaXmark,
    FaGaugeHigh,
    FaAward,
    FaBell,
    FaFolderOpen,
    FaNoteSticky,
    FaPanorama,
    FaReceipt,
    FaWindowMaximize,
    FaSackDollar,
    FaFlagCheckered,
    FaLifeRing,
    FaHandHoldingDollar,
    FaLandmark,
    FaRoute,
    FaRotateLeft,
    FaMoneyBillTransfer,
    FaClover,
    FaBolt,
    FaFeather,
    FaDice,
    FaTags,
    FaStopwatch,
    FaWandSparkles,
    FaSquarePlus,
    FaToolbox,
    FaFilm,
    FaBookOpen,
    FaCalendarCheck,
    FaIndustry,
    FaPiggyBank,
    FaChessRook,
    FaBook,
} from "react-icons/fa6";
import css from "./Progress.module.css";
import sk from "./SkillTree.module.css";
import shop from "./ShowmanShop.module.css";
import page from "../SpecialModePage.module.css";
import { FadeOut } from "../components/FadeOut.jsx";
import {
    CHEST_KEY,
    CHEST_SET,
    HAT_KEY,
    HAT_SET,
    COSMETICS,
    COSMETIC_CATEGORIES,
    FOCUS_KINDS,
    PANTHEON_KEY,
    PANTHEON_SET,
    RESPEC_MAX_PER_RANK,
    RESPEC_XP_PER_POINT,
    SKILL_BRANCHES,
    SKILL_NODES,
    chestOpened,
    hatSeasonOf,
    cosmeticId,
    cosmeticRefundStatus,
    cosmeticStatus,
    keystoneTitles,
    ownedRanks,
    pointsOf,
    rankCost,
    showmanPointsOf,
    refundStatus,
    skillById,
    skillStatus,
    treeOf,
    wornHatsOf,
    wornOf,
} from "./skillTree.js";
import { ShowmanShop } from "./ShowmanShop.jsx";
import { WindowGarland } from "./shopDecor.jsx";
import { SHOPKEEPER, SHOP_NAME } from "./shopkeeper.js";
import { useFestive } from "../../../festive/festiveState.js";
import { progressVisitShop, progressBuyCosmetic, progressBuyGSkill, progressBuySkill, progressRefundCosmetic, progressRefundGSkill, progressRefundSkill, progressResetTree, progressSetFocus, progressWearCosmetic } from "./progressStore.js";
import { GAMBLING_BRANCHES, GAMBLING_NODES, gKeystoneTitles, gOwnedRanks, gPointsOf, gSkillById, gSkillStatus, gSpentPointsOf, gTreeOf } from "./gamblingTree.js";
import { gRefundOf } from "./skillTree.js";
import { barTargetOf, bridge, centerOf, playXpDrain } from "./progressMotion.js";
import { formatXp } from "./progressUi.js";
import { edgeChance } from "../../GamblingPage/logic/series.js";
import { CosmeticPreview } from "./Cosmetics.jsx";
import { contentSizeOf } from "../logic/rowWatch.js";
import { tr, trAs, trNumbers } from "../../../i18n/translate.js";

const SKILL_ICONS = {
    insurance: FaShieldHalved,
    insurePct: FaPercent,
    needed: FaBullseye,
    bonusCap: FaCoins,
    bonusPicks: FaLayerGroup,
    overtimeBonus: FaClock,
    streakBonus: FaFire,
    closeSetBonus: FaScaleBalanced,
    comebackBonus: FaArrowTrendUp,
    knockoutBonus: FaHandFist,
    deciderBonus: FaDiceD6,
    sweepBonus: FaBroom,
    longShotBonus: FaCrosshairs,
    gfBonus: FaTrophy,
    longSeriesBonus: FaHourglassHalf,
    bagelBonus: FaRegCircle,
    dominationBonus: FaCrown,
    upsetBonus: FaArrowUpRightDots,
    allIn: FaDiceFive,
    safeHands: FaHandHoldingHeart,
    streakShield: FaShield,
    restDays: FaBed,
    momentum: FaGaugeHigh,
    bounceBack: FaArrowRotateRight,
    warmUpPct: FaMugHot,
    busyDay: FaCalendarDay,
    freshPct: FaSun,
    freshSeries: FaCloudSun,
    ironStreak: FaAnchor,
    hotHand: FaHandSparkles,
    xpBoost: FaStar,
    giantSlayer: FaDragon,
    marathon: FaPersonRunning,
    achievementBoost: FaMedal,
    sharpEye: FaEye,
    podium: FaRankingStar,
    taskBoost: FaListCheck,
    taskRerolls: FaShuffle,
    extraDaily: FaCalendarPlus,
    focus: FaBrain,
    collector: FaGem,
    overloadTeams: FaUsers,
    overloadStats: FaChartColumn,
    overloadPct: FaArrowUpWideShort,
    specialist: FaMicrochip,
    wideNet: FaNetworkWired,
    gStart: FaSackDollar,
    gInterest: FaPercent,
    gSuperLuck: FaRainbow,
    gStreakStep: FaTemperatureArrowUp,
    gWildWin: FaMeteor,
    gWildLoss: FaParachuteBox,
    gBigBet: FaHammer,
    gAllInEdge: FaDiceFive,
    gSafeWin: FaSeedling,
    gSafeLoss: FaHelmetSafety,
    gDaredevil: FaSkull,
    gIceCold: FaSnowflake,
    gSeriesPay: FaMoneyBillWave,
    gSweepPay: FaBroom,
    gSeriesCushion: FaCouch,
    gDecider: FaScaleBalanced,
    gHomeEdge: FaHouse,
    gOvertimeEdge: FaClock,
    gHeadliner: FaMicrophone,
    gSurvivor: FaHeartPulse,
    gShieldPower: FaShieldHeart,
    gDoublePower: FaAnglesUp,
    gRunXp: FaBell,
    gThrillXp: FaTicket,
    gSeriesXp: FaTrophy,
    gGoal: FaFlagCheckered,
    gLifeline: FaLifeRing,
    gHouseMoney: FaHandHoldingDollar,
    gOldMoney: FaLandmark,
    gShortcut: FaRoute,
    gRefund: FaRotateLeft,
    gRefundMax: FaReceipt,
    gRefundAll: FaMoneyBillTransfer,
    gJackpot: FaClover,
    gStreakCap: FaFire,
    gStreakStart: FaBolt,
    gStreakShield: FaShield,
    gSoftLanding: FaFeather,
    gLuckySeven: FaDice,
    gBigSpender: FaGem,
    gBoosterCost: FaTags,
    gCooldown: FaStopwatch,
    gTwistEvery: FaWandSparkles,
    gTwistChoice: FaLayerGroup,
    gTwistSlot: FaSquarePlus,
    gArmory: FaToolbox,
    gDirector: FaFilm,
    gXpBoost: FaBookOpen,
    gDailyXp: FaCalendarCheck,
    gTaskBoost: FaListCheck,
    gTaskRerolls: FaShuffle,
    gExtraDaily: FaCalendarPlus,
    gGrinder: FaIndustry,
    gBanker: FaPiggyBank,
};

const BRANCH_ICONS = {
    strategist: FaChessKnight,
    endurance: FaFireFlameCurved,
    scholar: FaGraduationCap,
    engineer: FaGears,
    showman: FaWandMagicSparkles,
    bankroll: FaSackDollar,
    fortune: FaClover,
    tactician: FaChessRook,
    bookkeeper: FaBook,
    daredevil: FaSkullCrossbones,
    showdown: FaHandFist,
};

const CATEGORY_ICONS = {
    frame: FaRegCircle,
    number: FaHashtag,
    emblem: FaAward,
    widget: FaWindowMaximize,
    achPop: FaTrophy,
    taskPop: FaNoteSticky,
    summary: FaReceipt,
    backdrop: FaPanorama,
    tabs: FaFolderOpen,
    badge: FaBell,
    sun: FaSun,
    bar: FaBarsProgress,
    chip: FaTicket,
    trail: FaMeteor,
    levelUp: FaRocket,
    seal: FaStamp,
    flame: FaFire,
    calendar: FaCalendarDays,
    confetti: FaGift,
    title: FaSignature,
};

const PCT_PLUS = new Set(["xpBoost", "giantSlayer", "marathon", "podium", "achievementBoost", "taskBoost", "warmUpPct", "freshPct", "momentum", "overloadPct"]);

const shortValue = (skill, v) => {
    if (skill.unit === "pct") return `+${v}%`;
    if (skill.unit === "minusPct") return `−${v}%`;
    if (skill.unit === "plainPct") return `${v}%`;
    if (skill.unit === "x") return `+${Number(v).toFixed(2)}x`;
    if (skill.unit === "chance") return `+${edgeChance(v)}`;
    if (skill.unit === "times") return `×${Number(v).toFixed(2)}`;
    if (skill.group === "bonus") return `+${v}`;
    if (PCT_PLUS.has(skill.perk)) return `+${v}%`;
    if (skill.perk === "needed") return `−${v}%`;
    if (skill.perk === "insurePct" || skill.perk === "bonusCap") return `${v}%`;
    if (skill.perk === "overloadStats" && v >= 21) return "All";
    return `${v}`;
};

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

const ROW_H = 122;
const COL_W = 176;
const FACE = 60;
const TOP_PAD = 46;
const CARD_W = 318;

const useWidth = (ref) => {
    const [width, setWidth] = useState(0);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        setWidth(el.getBoundingClientRect().width);
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(el);
        return () => observer.disconnect();
    }, [ref]);
    return width;
};

const spark = (host, className, angle, distance, delay) => {
    const el = document.createElement("span");
    el.className = className;
    host.appendChild(el);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    el.animate(
        [
            { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
            { transform: `translate(${x}px, ${y}px) scale(0.2)`, opacity: 0 },
        ],
        { duration: 560, delay, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" },
    ).onfinish = () => el.remove();
};

const popNode = (el, delay = 0) => {
    const face = el?.querySelector("[data-face]");
    if (!face) return;
    face.animate(
        [
            { transform: "scale(1)" },
            { transform: "scale(0.84)", offset: 0.25 },
            { transform: "scale(1.22)", offset: 0.6 },
            { transform: "scale(1)" },
        ],
        { duration: 560, delay, easing: "cubic-bezier(.3,.7,.3,1)" },
    );
    const burst = document.createElement("span");
    burst.className = sk.burst;
    face.appendChild(burst);
    burst.animate(
        [
            { transform: "scale(0.7)", opacity: 0.95 },
            { transform: "scale(2.4)", opacity: 0 },
        ],
        { duration: 640, delay: delay + 180, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" },
    ).onfinish = () => burst.remove();
    const burst2 = document.createElement("span");
    burst2.className = `${sk.burst} ${sk.burst_soft}`;
    face.appendChild(burst2);
    burst2.animate(
        [
            { transform: "scale(0.9)", opacity: 0.8 },
            { transform: "scale(1.7)", opacity: 0 },
        ],
        { duration: 520, delay: delay + 260, easing: "ease-out", fill: "both" },
    ).onfinish = () => burst2.remove();
    for (let i = 0; i < 10; i++) spark(face, sk.spark, (i / 10) * Math.PI * 2 + 0.2, 46 + (i % 3) * 12, delay + 200);
};

const crackNode = (el) => {
    const face = el?.querySelector("[data-face]");
    if (!face) return;
    face.animate(
        [
            { transform: "translateX(0px) rotate(0deg)" },
            { transform: "translateX(-5px) rotate(-5deg)", offset: 0.12 },
            { transform: "translateX(5px) rotate(4deg)", offset: 0.26 },
            { transform: "translateX(-4px) rotate(-2deg)", offset: 0.4 },
            { transform: "translateX(2px) scale(0.92)", offset: 0.56 },
            { transform: "scale(0.88)", offset: 0.78 },
            { transform: "translateX(0px) rotate(0deg) scale(1)" },
        ],
        { duration: 720, easing: "ease-out" },
    );
    face.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0.35, offset: 0.7 }, { opacity: 1 }], { duration: 1200, easing: "ease-in-out" });
    const crack = el.querySelector("[data-crack]");
    if (crack) {
        crack.style.display = "block";
        crack.animate(
            [
                { transform: "scale(0.7)", opacity: 0 },
                { transform: "scale(1)", opacity: 1, offset: 0.14 },
                { transform: "scale(1)", opacity: 1, offset: 0.72 },
                { transform: "scale(1.08)", opacity: 0 },
            ],
            { duration: 1250, easing: "ease-out" },
        ).onfinish = () => {
            if (!crack.getAnimations().length) crack.style.removeProperty("display");
        };
    }
    for (let i = 0; i < 7; i++) {
        const chip = document.createElement("span");
        chip.className = sk.chip;
        face.appendChild(chip);
        const x = (i - 3) * 9 + (i % 2 ? 4 : -4);
        chip.animate(
            [
                { transform: "translate(0px, 0px) rotate(0deg)", opacity: 0 },
                { transform: `translate(${x * 0.4}px, 4px) rotate(${i * 30}deg)`, opacity: 1, offset: 0.15 },
                { transform: `translate(${x}px, ${44 + (i % 3) * 10}px) rotate(${i * 90 + 140}deg)`, opacity: 0 },
            ],
            { duration: 760, delay: 140 + i * 24, easing: "cubic-bezier(.4,0,.8,.6)", fill: "both" },
        ).onfinish = () => chip.remove();
    }
};

const chargeLink = (el, length, drain) => {
    const charge = el?.querySelector("[data-charge]");
    if (!charge) return;
    charge.classList.toggle(sk.charge_drain, !!drain);
    const a = drain ? length : 0;
    const b = drain ? 0 : length;
    charge.animate(
        [
            { transform: `translateX(${a}px) scaleX(0.6)`, opacity: 0 },
            { transform: `translateX(${a + (b - a) * 0.12}px) scaleX(1.3)`, opacity: 1, offset: 0.12 },
            { transform: `translateX(${a + (b - a) * 0.9}px) scaleX(1.3)`, opacity: 1, offset: 0.9 },
            { transform: `translateX(${b}px) scaleX(0.6)`, opacity: 0 },
        ],
        { duration: drain ? 520 : 380, easing: "cubic-bezier(.5,0,.3,1)" },
    );
};

const STEPS = 18;

const launchShards = (layer, from, to, { count = 8, delay = 0, text = null } = {}) =>
    new Promise((resolve) => {
        if (!layer || !from || !to) {
            resolve();
            return;
        }
        let landed = 0;
        for (let i = 0; i < count; i++) {
            const el = document.createElement("span");
            el.className = `${sk.shard} ${i % 3 === 0 ? sk.shard_b : ""}`;
            layer.appendChild(el);
            const angle = (i / count) * Math.PI * 2 + 0.35;
            const reach = 38 + (i % 3) * 16;
            const sx = from.x + Math.cos(angle) * reach;
            const sy = from.y + Math.sin(angle) * reach;
            const cx = (sx + to.x) / 2 + (i % 2 ? 1 : -1) * (40 + (i % 4) * 22);
            const cy = Math.min(sy, to.y) - 70 - (i % 3) * 30;
            const spin = (i % 2 ? 1 : -1) * (540 + i * 60);
            const frames = [];
            for (let j = 0; j <= STEPS; j++) {
                const t = j / STEPS;
                let x;
                let y;
                if (t <= 0.24) {
                    const k = t / 0.24;
                    const e = 1 - (1 - k) * (1 - k);
                    x = from.x + (sx - from.x) * e;
                    y = from.y + (sy - from.y) * e;
                } else {
                    const k = (t - 0.24) / 0.76;
                    const u = 1 - k;
                    x = u * u * sx + 2 * u * k * cx + k * k * to.x;
                    y = u * u * sy + 2 * u * k * cy + k * k * to.y;
                }
                const scale = t < 0.24 ? 0.5 + (t / 0.24) * 0.7 : 1.2 - (t - 0.24) * 0.85;
                frames.push({
                    transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(spin * t).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                    opacity: t < 0.06 ? t / 0.06 : t > 0.94 ? 0.5 : 1,
                });
            }
            el.animate(frames, { duration: 1000, delay: delay + i * 42, easing: "cubic-bezier(.45,.05,.5,1)", fill: "both" }).onfinish = () => {
                el.remove();
                landed += 1;
                if (landed === 1) {
                    const hit = document.createElement("span");
                    hit.className = sk.shard_hit;
                    layer.appendChild(hit);
                    hit.animate(
                        [
                            { transform: `translate(${to.x}px, ${to.y}px) scale(0.3)`, opacity: 0.95 },
                            { transform: `translate(${to.x}px, ${to.y}px) scale(2.2)`, opacity: 0 },
                        ],
                        { duration: 560, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" },
                    ).onfinish = () => hit.remove();
                    if (text) {
                        const label = document.createElement("span");
                        label.className = sk.loss_label;
                        label.textContent = tr(text);
                        layer.appendChild(label);
                        label.animate(
                            [
                                { transform: `translate(${to.x}px, ${to.y + 10}px) translate(-50%, 0) scale(0.7)`, opacity: 0 },
                                { transform: `translate(${to.x}px, ${to.y + 30}px) translate(-50%, 0) scale(1.1)`, opacity: 1, offset: 0.2 },
                                { transform: `translate(${to.x}px, ${to.y + 40}px) translate(-50%, 0) scale(1)`, opacity: 1, offset: 0.75 },
                                { transform: `translate(${to.x}px, ${to.y + 54}px) translate(-50%, 0) scale(1)`, opacity: 0 },
                            ],
                            { duration: 1500, easing: "ease-out", fill: "both" },
                        ).onfinish = () => label.remove();
                    }
                }
                if (landed === count) resolve();
            };
        }
    });

const floatLabel = (layer, at, text, className) => {
    if (!layer || !at) return;
    const label = document.createElement("span");
    label.className = className;
    label.textContent = tr(text);
    layer.appendChild(label);
    label.animate(
        [
            { transform: `translate(${at.x}px, ${at.y - 20}px) translate(-50%, -50%) scale(0.7)`, opacity: 0 },
            { transform: `translate(${at.x}px, ${at.y - 44}px) translate(-50%, -50%) scale(1.08)`, opacity: 1, offset: 0.22 },
            { transform: `translate(${at.x}px, ${at.y - 70}px) translate(-50%, -50%) scale(1)`, opacity: 0 },
        ],
        { duration: 1100, easing: "ease-out", fill: "both" },
    ).onfinish = () => label.remove();
};

const playUnequip = (layer, el, result) => {
    const face = el?.querySelector("[data-face]");
    const origin = centerOf(face);
    if (!result?.xp) {
        floatLabel(layer, origin, "Free", sk.free_label);
        return;
    }
    const bar = bridge.levelBar?.();
    const target = barTargetOf(bar, result.from);
    if (!target) return;
    floatLabel(layer, origin, `−${formatXp(result.xp)} XP`, sk.loss_float);
    playXpDrain({ from: result.from, to: result.to, delay: 1.05 });
    launchShards(layer, origin, target, { count: Math.max(6, Math.min(12, 5 + Math.round(Math.log2(Math.max(1, result.xp / 200))))), delay: 260, text: `−${formatXp(result.xp)} XP` });
};

function PointsCounter({ value }) {
    const mv = useMotionValue(value);
    const text = useTransform(mv, (v) => trNumbers(Math.round(v).toLocaleString("en-US")));
    const ref = useRef(null);
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return undefined;
        }
        const control = animate(mv, value, { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] });
        ref.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)", offset: 0.35 }, { transform: "scale(1)" }], { duration: 520, easing: "ease-out" });
        return () => control.stop();
    }, [value, mv]);
    return (
        <motion.span ref={ref} className={sk.points_value}>
            {text}
        </motion.span>
    );
}

const Pips = ({ owned, total, color }) => {
    if (total <= 1) return null;
    if (total > 10) {
        return (
            <span className={sk.pip_bar} aria-hidden="true">
                <span className={sk.pip_bar_fill} style={{ transform: `scaleX(${owned / total})`, background: color }} />
            </span>
        );
    }
    return (
        <span className={sk.pips} aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className={`${sk.pip} ${i < owned ? sk.pip_on : ""}`} />
            ))}
        </span>
    );
};

const Crack = () => (
    <svg className={sk.crack} data-crack viewBox="0 0 60 60" aria-hidden="true">
        <polyline points="30,2 27,16 33,24 26,34 31,44 28,58" />
        <polyline points="27,16 16,20 8,17" />
        <polyline points="33,24 45,22 53,27" />
        <polyline points="26,34 15,40 10,48" />
        <polyline points="31,44 42,48 47,56" />
    </svg>
);

function SkillNode({ skill, status, x, y, selected, onSelect, nodeRef }) {
    const Icon = SKILL_ICONS[skill.id] ?? FaStar;
    const stateClass = status.maxed ? sk.node_max : status.owned ? sk.node_owned : status.canBuy ? sk.node_ready : !status.open ? sk.node_locked : sk.node_closed;
    const rankText = !status.open ? `Level ${skill.ranks[0][0].toLocaleString("en-US")}` : skill.ranks.length > 1 ? `${status.owned}/${skill.ranks.length}` : status.owned ? "Equipped" : `${status.cost} ${status.cost === 1 ? "point" : "points"}`;
    return (
        <button
            type="button"
            ref={nodeRef}
            className={`${sk.node} ${sk[`node_${skill.kind}`]} ${stateClass} ${selected ? sk.node_selected : ""}`}
            style={{ left: x, top: y - FACE / 2 }}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(skill.id);
            }}
        >
            <span className={sk.face} data-face>
                <span className={sk.shape} />
                <span className={sk.ring} />
                <Icon className={sk.icon} aria-hidden="true" />
                {!status.open ? (
                    <span className={sk.lock}>
                        <FaLock aria-hidden="true" />
                    </span>
                ) : null}
                <Crack />
            </span>
            {status.canBuy ? <span className={sk.plus}>+</span> : null}
            <span className={sk.name}>{skill.name}</span>
            <span className={sk.rank}>{rankText}</span>
            <Pips owned={status.owned} total={skill.ranks.length} />
        </button>
    );
}

function Link({ from, to, lit, ready, linkRef }) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return (
        <span ref={linkRef} className={`${sk.link} ${ready ? sk.link_ready : ""}`} style={{ width: length, transform: `translate(${from.x}px, ${from.y}px) rotate(${angle}deg)` }} data-length={length}>
            <span className={sk.link_base} />
            <span className={sk.link_lit} style={{ transform: `scaleX(${lit ? 1 : 0})` }} />
            <span className={sk.link_charge} data-charge />
        </span>
    );
}

const skillReasonText = (status, byId = skillById) => {
    const { reason, skill, owned, nextGate, cost, free, blockedBy } = status;
    if (reason === "maxed") return skill.ranks.length > 1 ? "Every rank is equipped." : null;
    if (reason === "exclusive") return `Only one keystone per branch: unequip ${blockedBy.name} first.`;
    if (reason === "requires") return `Equip ${skill.requires.map((id) => byId[id]?.name).join(" and ")} first.`;
    if (reason === "level") return `${skill.ranks.length > 1 ? `Rank ${owned + 1}` : "It"} opens at Level ${nextGate.toLocaleString("en-US")}.`;
    if (reason === "points") return `Needs ${plural(cost, "skill point")}, you have ${free.toLocaleString("en-US")}.`;
    return null;
};

const refundReasonText = (refund) => {
    if (refund.reason === "dependents") return `Unequip ${refund.dependents.map((s) => s.name).join(" and ")} first.`;
    if (refund.reason === "collector") return `Your Collector points are already spent: free ${plural(refund.need, "more point")} first.`;
    if (refund.reason === "xp") return `Needs ${formatXp(refund.xp)} XP inside your current level, you have ${formatXp(refund.into)}.`;
    return null;
};

function SkillCard({ status, refund, side, position, focus, onEquip, onUnequip, onClose, byId }) {
    const { skill, owned, maxed, cost, canBuy } = status;
    const Icon = SKILL_ICONS[skill.id] ?? FaStar;
    const current = owned ? skill.ranks[owned - 1][1] : null;
    const next = maxed ? null : skill.ranks[owned][1];
    const [showRanks, setShowRanks] = useState(false);
    const kindLabel = skill.kind === "keystone" ? `Keystone · one of ${Object.values(byId).filter((other) => other.exclusive === skill.exclusive).length > 2 ? "three" : "two"}` : skill.kind === "unlock" ? "Unlock" : `Skill · ${plural(skill.ranks.length, "rank")}`;
    const reason = skillReasonText(status, byId);
    const refundReason = owned ? refundReasonText(refund) : null;
    return (
        <motion.div
            className={sk.card}
            style={{ ...position, width: CARD_W }}
            initial={{ opacity: 0, scale: 0.94, x: side === "right" ? -10 : 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
        >
            <div className={sk.card_head}>
                <span className={`${sk.card_icon} ${owned ? sk.card_icon_on : ""}`}>
                    <Icon aria-hidden="true" />
                </span>
                <span className={sk.card_title}>
                    <b>{skill.name}</b>
                    <span>{kindLabel}</span>
                </span>
                <button type="button" className={sk.card_close} onClick={onClose} aria-label="Close">
                    <FaXmark aria-hidden="true" />
                </button>
            </div>
            {owned ? (
                <p className={sk.card_now}>
                    {skill.ranks.length > 1 ? <span className={sk.card_tag}>Rank {owned}</span> : <span className={sk.card_tag}>Equipped</span>}
                    {skill.describe(current)}
                </p>
            ) : (
                <p className={sk.card_now}>{skill.describe(next)}</p>
            )}
            {owned && !maxed ? (
                <p className={sk.card_next}>
                    <span className={sk.card_tag}>Rank {owned + 1}</span>
                    {skill.describe(next)}
                </p>
            ) : null}
            {skill.title ? <p className={sk.card_meta}>Also gives the title “{skill.title}”.</p> : null}
            {reason ? <p className={sk.card_reason}>{reason}</p> : null}
            <div className={sk.card_buttons}>
                {maxed ? null : (
                    <button type="button" className={`${page.gamble_button} ${sk.equip}`} disabled={!canBuy} onClick={onEquip}>
                        Equip · {plural(cost, "point")}
                    </button>
                )}
                {owned ? (
                    <button type="button" className={`${page.confirm_button} ${sk.unequip}`} disabled={!refund.can} onClick={onUnequip}>
                        Unequip · −{formatXp(refund.xp)} XP
                    </button>
                ) : null}
            </div>
            {refundReason ? <p className={sk.card_reason}>{refundReason}</p> : null}
            {skill.id === "focus" && owned ? (
                <div className={sk.focus}>
                    <span>Double XP for:</span>
                    <div className={sk.focus_row}>
                        {FOCUS_KINDS.map((kind) => (
                            <button key={kind.key} type="button" className={`${css.filter} ${focus === kind.key ? css.filter_active : ""}`} onClick={() => progressSetFocus(kind.key)}>
                                {kind.label}
                            </button>
                        ))}
                    </div>
                </div>
            ) : null}
            {skill.ranks.length > 1 ? (
                <>
                    <button type="button" className={sk.card_more} onClick={() => setShowRanks((v) => !v)}>
                        {showRanks ? "Hide the ranks" : `Show all ${skill.ranks.length} ranks`}
                    </button>
                    {showRanks ? (
                        <ol className={sk.ranks}>
                            {skill.ranks.map(([gate, value], i) => (
                                <li key={gate} className={`${i < owned ? sk.rank_on : ""} ${i === owned ? sk.rank_next : ""}`}>
                                    <span>Level {gate.toLocaleString("en-US")}</span>
                                    <b>{shortValue(skill, value)}</b>
                                    <span>{plural(rankCost(skill, i), "point")}</span>
                                </li>
                            ))}
                        </ol>
                    ) : null}
                </>
            ) : null}
        </motion.div>
    );
}

const SPECIAL_TREE = {
    nodes: SKILL_NODES,
    byId: skillById,
    status: skillStatus,
    refund: refundStatus,
    owned: (progress, id) => ownedRanks(treeOf(progress), id),
    buy: progressBuySkill,
    sell: progressRefundSkill,
};

const GAMBLING_TREE = {
    nodes: GAMBLING_NODES,
    byId: gSkillById,
    status: gSkillStatus,
    refund: gRefundOf,
    owned: (progress, id) => gOwnedRanks(gTreeOf(progress), id),
    buy: progressBuyGSkill,
    sell: progressRefundGSkill,
};

function BranchTree({ branch, progress, layerRef, api = SPECIAL_TREE }) {
    const wrapRef = useRef(null);
    const width = useWidth(wrapRef);
    const nodeRefs = useRef({});
    const linkRefs = useRef({});
    const [selected, setSelected] = useState(null);
    const tree = treeOf(progress);

    const phone = usePhone();
    const layout = useMemo(() => {
        const nodes = api.nodes.filter((skill) => skill.branch === branch.key);
        const cols = Math.max(...nodes.map((skill) => skill.path)) + 1;
        const rows = Math.max(...nodes.map((skill) => skill.row)) + 1;
        const edges = nodes.flatMap((skill) => skill.requires.map((id) => ({ from: id, to: skill.id })));
        return { nodes, cols, rows, edges };
    }, [branch.key, api]);

    const colW = Math.min(COL_W, (width || COL_W * layout.cols) / layout.cols);
    const innerW = colW * layout.cols;
    const offset = Math.max(0, ((width || innerW) - innerW) / 2);
    const height = layout.rows * ROW_H + TOP_PAD;
    const pos = (skill) => ({ x: offset + (skill.path + 0.5) * colW, y: TOP_PAD / 2 + (skill.row + 0.5) * ROW_H - 10 });
    const statuses = Object.fromEntries(layout.nodes.map((skill) => [skill.id, api.status(progress, skill.id)]));

    const incoming = (id) => layout.edges.filter((edge) => edge.to === id);

    const equip = (id) => {
        if (!api.buy(id)) return;
        const links = incoming(id);
        requestAnimationFrame(() => {
            links.forEach((edge) => {
                const el = linkRefs.current[`${edge.from}>${edge.to}`];
                chargeLink(el, Number(el?.dataset.length) || 0, false);
            });
            popNode(nodeRefs.current[id], links.length ? 300 : 0);
        });
    };

    const unequip = (id) => {
        const el = nodeRefs.current[id];
        crackNode(el);
        const owned = api.owned(progress, id);
        const result = api.sell(id);
        if (!result) return;
        if (owned === 1) {
            incoming(id).forEach((edge) => {
                const link = linkRefs.current[`${edge.from}>${edge.to}`];
                chargeLink(link, Number(link?.dataset.length) || 0, true);
            });
        }
        playUnequip(layerRef.current, el, result);
    };

    const chosen = selected ? statuses[selected] : null;
    const chosenPos = chosen ? pos(chosen.skill) : null;
    const side = chosenPos && chosenPos.x + 46 + CARD_W > (width || innerW) ? "left" : "right";
    const low = chosen ? chosen.skill.row >= layout.rows - 3 && layout.rows > 3 : false;
    const cardPosition = chosenPos
        ? {
              left: side === "right" ? chosenPos.x + 48 : Math.max(0, chosenPos.x - 48 - CARD_W),
              ...(low ? { bottom: height - chosenPos.y - FACE / 2 - 10 } : { top: Math.max(0, chosenPos.y - FACE / 2 - 10) }),
          }
        : null;

    const map = (
        <div
            ref={wrapRef}
            className={sk.tree}
            style={{ height, "--branch": branch.color, "--glow": branch.glow }}
            onClick={() => setSelected(null)}
        >
            <span className={sk.tree_rows} aria-hidden="true">
                {Array.from({ length: layout.rows }, (_, i) => (
                    <span key={i} className={sk.tree_row} style={{ transform: `translateY(${TOP_PAD / 2 + i * ROW_H}px)`, height: ROW_H }} />
                ))}
            </span>
            {layout.edges.map((edge) => {
                const a = pos(api.byId[edge.from]);
                const b = pos(api.byId[edge.to]);
                const key = `${edge.from}>${edge.to}`;
                const lit = api.owned(progress, edge.to) > 0;
                const ready = !lit && statuses[edge.from].owned > 0;
                return (
                    <Link
                        key={key}
                        from={a}
                        to={b}
                        lit={lit}
                        ready={ready}
                        linkRef={(node) => {
                            linkRefs.current[key] = node;
                        }}
                    />
                );
            })}
            {layout.nodes.map((skill) => {
                const p = pos(skill);
                return (
                    <SkillNode
                        key={skill.id}
                        skill={skill}
                        status={statuses[skill.id]}
                        x={p.x}
                        y={p.y}
                        selected={selected === skill.id}
                        onSelect={(id) => setSelected((cur) => (cur === id ? null : id))}
                        nodeRef={(node) => {
                            nodeRefs.current[skill.id] = node;
                        }}
                    />
                );
            })}
            <AnimatePresence>
                {chosen ? (
                    <SkillCard
                        key={chosen.skill.id}
                        status={chosen}
                        refund={api.refund(progress, chosen.skill.id)}
                        byId={api.byId}
                        side={side}
                        position={cardPosition}
                        focus={tree.focus}
                        onEquip={() => equip(chosen.skill.id)}
                        onUnequip={() => unequip(chosen.skill.id)}
                        onClose={() => setSelected(null)}
                    />
                ) : null}
            </AnimatePresence>
        </div>
    );

    return phone ? <FitBox min={0.8}>{map}</FitBox> : map;
}

function CosmeticPanel({ category, item, progress, onEquip, onUnequip }) {
    const status = cosmeticStatus(progress, category.key, item.key);
    const refund = cosmeticRefundStatus(progress, category.key, item.key);
    const reason = status.reason === "level" ? `Opens at Level ${item.level.toLocaleString("en-US")}.` : status.reason === "points" ? "Needs 1 skill point." : null;
    return (
        <motion.div className={sk.cos_panel} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} onClick={(e) => e.stopPropagation()}>
            <span className={sk.cos_panel_preview}>
                <CosmeticPreview category={category.key} kind={item.key} />
            </span>
            <div className={sk.cos_panel_text}>
                <b>{item.name}</b>
                <span>
                    {item.describe} · Level {item.level.toLocaleString("en-US")}
                </span>
                {reason ? <span className={sk.card_reason}>{reason}</span> : null}
                {status.owned && refund.reason === "xp" ? <span className={sk.card_reason}>{refundReasonText(refund)}</span> : null}
            </div>
            <div className={sk.card_buttons}>
                {status.owned ? (
                    <>
                        <button type="button" className={page.cancel_button} onClick={() => progressWearCosmetic(category.key, status.worn ? null : item.key)}>
                            {status.worn ? "Take off" : "Wear"}
                        </button>
                        <button type="button" className={`${page.confirm_button} ${sk.unequip}`} disabled={!refund.can} onClick={onUnequip}>
                            Unequip · −{formatXp(refund.xp)} XP
                        </button>
                    </>
                ) : (
                    <button type="button" className={`${page.gamble_button} ${sk.equip}`} disabled={!status.canBuy} onClick={onEquip}>
                        Equip · 1 point
                    </button>
                )}
            </div>
        </motion.div>
    );
}

const ALL_KEYSTONES = [...SKILL_NODES, ...GAMBLING_NODES].filter((skill) => skill.kind === "keystone" && skill.title);
const titleKey = (skill) => `${skill.game === "gambling" ? "gks" : "ks"}:${skill.id}`;

const ROWS_FIRST = 4;
const ROWS_PER_FRAME = 3;
const WAKE_PARTS = 3;

const CosmeticRow = memo(function CosmeticRow({ category, level, progress, wornKey, chosenKey, nodeRefs, onSelect, onEquip, onUnequip, ready }) {
    const items = COSMETICS.filter((item) => item.category === category.key);
    const Icon = CATEGORY_ICONS[category.key] ?? FaStar;
    const open = items.filter((item) => level >= item.level).length;
    const next = items[open];
    const prev = items[open - 1];
    const part = prev && next ? (level - prev.level) / (next.level - prev.level) : 0;
    const lit = items.length > 1 ? Math.min(1, Math.max(0, open - 1 + part) / (items.length - 1)) : 0;
    const chosen = chosenKey ? items.find((item) => item.key === chosenKey) : null;
    const titles = category.key === "title" ? [...keystoneTitles(treeOf(progress)), ...gKeystoneTitles(progress)] : [];
    return (
        <div className={sk.cos_row}>
            <div className={sk.cos_head}>
                <span className={sk.cos_label}>
                    <Icon aria-hidden="true" />
                    <b>{category.label}</b>
                    <span>{category.note}</span>
                </span>
                <div className={sk.cos_track}>
                    <span className={sk.cos_line}>
                        <span className={sk.cos_line_lit} style={{ transform: `scaleX(${lit})` }} />
                    </span>
                    {(ready ? items : []).map((item, i) => {
                        const id = cosmeticId(category.key, item.key);
                        const status = cosmeticStatus(progress, category.key, item.key);
                        const stateClass = status.owned ? sk.node_owned : status.canBuy ? sk.node_ready : !status.open ? sk.node_locked : sk.node_closed;
                        const isWorn = wornKey === item.key;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                ref={(node) => {
                                    nodeRefs.current[id] = node;
                                }}
                                className={`${sk.cnode} ${category.key === "title" ? sk.cnode_title : ""} ${stateClass} ${chosen?.key === item.key ? sk.node_selected : ""}`}
                                style={{ left: `${items.length > 1 ? (i / (items.length - 1)) * 100 : 50}%` }}
                                title={item.name}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect(category.key, item.key);
                                }}
                            >
                                <span className={sk.face} data-face>
                                    <span className={sk.shape} />
                                    <span className={sk.ring} />
                                    <span className={sk.cpv}>
                                        <CosmeticPreview category={category.key} kind={item.key} still />
                                    </span>
                                    {!status.open ? (
                                        <span className={sk.lock}>
                                            <FaLock aria-hidden="true" />
                                        </span>
                                    ) : null}
                                    <Crack />
                                </span>
                                {isWorn ? (
                                    <span className={sk.worn}>
                                        <FaCheck aria-hidden="true" />
                                    </span>
                                ) : status.canBuy ? (
                                    <span className={sk.plus}>+</span>
                                ) : null}
                                <span className={sk.rank}>{item.level.toLocaleString("en-US")}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
            <AnimatePresence>
                {chosen ? (
                    <CosmeticPanel
                        key={chosen.key}
                        category={category}
                        item={chosen}
                        progress={progress}
                        onEquip={() => onEquip(category.key, chosen.key)}
                        onUnequip={() => onUnequip(category.key, chosen.key)}
                    />
                ) : null}
            </AnimatePresence>
            {category.key === "title" ? (
                <div className={sk.ks_titles}>
                    <span>Keystone titles:</span>
                    {ALL_KEYSTONES.map((skill) => {
                        const entry = titles.find((title) => title.keystone === skill.id);
                        const on = wornKey === titleKey(skill);
                        return (
                            <button
                                key={skill.id}
                                type="button"
                                className={`${css.filter} ${on ? css.filter_active : ""} ${entry ? "" : sk.ks_locked}`}
                                disabled={!entry}
                                title={entry ? undefined : `Equip the ${skill.name} keystone${skill.game === "gambling" ? " in the Gambling tree" : ""}`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    progressWearCosmetic("title", on ? null : titleKey(skill));
                                }}
                            >
                                {skill.title}
                            </button>
                        );
                    })}
                </div>
            ) : null}
            {category.key === "title" && hasSixSeven(progress) ? (
                <div className={sk.ks_titles}>
                    <span>Secret titles:</span>
                    <button
                        type="button"
                        className={`${css.filter} ${wornKey === SIX_SEVEN_TITLE ? css.filter_active : ""}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            progressWearCosmetic("title", wornKey === SIX_SEVEN_TITLE ? null : SIX_SEVEN_TITLE);
                        }}
                    >
                        67
                    </button>
                </div>
            ) : null}
        </div>
    );

});

function ShowmanTree({ branch, progress, layerRef }) {
    const { level } = pointsOf(progress);
    const worn = wornOf(progress);
    const { holiday } = useFestive();
    const hats = wornHatsOf(progress, holiday);
    const nodeRefs = useRef({});
    const treeRef = useRef(null);
    const [selected, setSelected] = useState(null);
    const [readyRows, setReadyRows] = useState(ROWS_FIRST);

    useEffect(() => {
        if (readyRows >= COSMETIC_CATEGORIES.length) return undefined;
        const frame = requestAnimationFrame(() => setReadyRows((n) => n + ROWS_PER_FRAME));
        return () => cancelAnimationFrame(frame);
    }, [readyRows]);

    useEffect(() => {
        const rows = treeRef.current?.querySelectorAll(`.${sk.cos_row}`);
        if (!rows?.length) return undefined;
        let root = treeRef.current.parentElement;
        while (root && !/auto|scroll/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
        const waking = [];
        let frame = null;
        const wakePart = () => {
            const row = waking[0];
            const part = Number(row?.dataset.part) || 0;
            if (part > 1) row.dataset.part = part - 1;
            else if (row) {
                delete row.dataset.part;
                waking.shift();
            }
            frame = waking.length ? requestAnimationFrame(wakePart) : null;
        };
        const observer = new IntersectionObserver(
            (entries) => {
                const leaving = entries.filter((entry) => !entry.isIntersecting && !entry.target.hasAttribute("data-off"));
                const sizes = leaving.map((entry) => contentSizeOf(entry.target));
                leaving.forEach((entry, i) => {
                    entry.target.style.containIntrinsicSize = sizes[i];
                });
                entries.forEach(({ target, isIntersecting }) => {
                    const at = waking.indexOf(target);
                    if (!isIntersecting) {
                        if (at >= 0) waking.splice(at, 1);
                        delete target.dataset.part;
                    } else if (target.hasAttribute("data-off") && at < 0) {
                        target.dataset.part = WAKE_PARTS;
                        waking.push(target);
                    }
                    target.toggleAttribute("data-off", !isIntersecting);
                });
                if (waking.length && frame === null) frame = requestAnimationFrame(wakePart);
            },
            { root: root === document.documentElement ? null : root, rootMargin: "400px 0px" }
        );
        rows.forEach((row) => observer.observe(row));
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);

    const select = useCallback((category, key) => setSelected((cur) => (cur?.category === category && cur.key === key ? null : { category, key })), []);

    const equip = useCallback((category, key) => {
        if (!progressBuyCosmetic(category, key)) return;
        requestAnimationFrame(() => popNode(nodeRefs.current[cosmeticId(category, key)]));
    }, []);

    const unequip = useCallback(
        (category, key) => {
            const el = nodeRefs.current[cosmeticId(category, key)];
            crackNode(el);
            const result = progressRefundCosmetic(category, key);
            if (!result) return;
            playUnequip(layerRef.current, el, result);
        },
        [layerRef]
    );

    return (
        <div ref={treeRef} className={`${sk.tree} ${sk.tree_cos}`} style={{ "--branch": branch.color, "--glow": branch.glow }} onClick={() => setSelected(null)}>
            {hatSeasonOf(holiday) ? (
                <div className={`${sk.ks_titles} ${sk.pantheon_row}`}>
                    <span>Holiday gift:</span>
                    {HAT_SET.map((item) => {
                        const on = hats[item.category];
                        return (
                            <button
                                key={item.category}
                                type="button"
                                className={`${css.filter} ${on ? css.filter_active : ""}`}
                                aria-pressed={on}
                                title={item.describe}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    progressWearCosmetic(item.category, on ? null : HAT_KEY);
                                }}
                            >
                                {item.label}: {item.name}
                            </button>
                        );
                    })}
                    <span>Free until January 10</span>
                </div>
            ) : null}
            <div className={`${sk.ks_titles} ${sk.pantheon_row}`}>
                <span>Pantheon set:</span>
                {PANTHEON_SET.map((item) => {
                    const label = COSMETIC_CATEGORIES.find((category) => category.key === item.category)?.label ?? item.category;
                    const on = worn[item.category] === PANTHEON_KEY;
                    return (
                        <button
                            key={item.category}
                            type="button"
                            className={`${css.filter} ${on ? css.filter_active : ""} ${progress.pantheon ? "" : sk.ks_locked}`}
                            disabled={!progress.pantheon}
                            title={progress.pantheon ? item.describe : "Earn The Pantheon: max every tier of every achievement (Completionist not counted)"}
                            onClick={(e) => {
                                e.stopPropagation();
                                progressWearCosmetic(item.category, on ? null : PANTHEON_KEY);
                            }}
                        >
                            {label}: {item.name}
                        </button>
                    );
                })}
            </div>
            <div className={`${sk.ks_titles} ${sk.pantheon_row}`}>
                <span>{chestOpened(progress) ? "Wendel's chest:" : "Locked chest:"}</span>
                {CHEST_SET.map((item) => {
                    const label = COSMETIC_CATEGORIES.find((category) => category.key === item.category)?.label ?? item.category;
                    const open = chestOpened(progress);
                    const on = worn[item.category] === CHEST_KEY;
                    return (
                        <button
                            key={item.category}
                            type="button"
                            className={`${css.filter} ${on ? css.filter_active : ""} ${open ? "" : sk.ks_locked}`}
                            disabled={!open}
                            title={open ? item.describe : "Something lies inside the old chest in Wendel's Wonders"}
                            onClick={(e) => {
                                e.stopPropagation();
                                progressWearCosmetic(item.category, on ? null : CHEST_KEY);
                            }}
                        >
                            {label}: {open ? item.name : "???"}
                        </button>
                    );
                })}
            </div>
            {COSMETIC_CATEGORIES.map((category, i) => (
                <CosmeticRow
                    key={category.key}
                    category={category}
                    level={level}
                    progress={progress}
                    wornKey={worn[category.key]}
                    chosenKey={selected?.category === category.key ? selected.key : null}
                    nodeRefs={nodeRefs}
                    onSelect={select}
                    onEquip={equip}
                    onUnequip={unequip}
                    ready={i < readyRows}
                />
            ))}
        </div>
    );
}

const TREE_BRANCHES = SKILL_BRANCHES.filter((entry) => entry.key !== "showman");

const SHOWMAN_BRANCH = SKILL_BRANCHES.find((entry) => entry.key === "showman");

const tradedNote = (traded) => (traded > 0 ? ` · ${traded.toLocaleString("en-US")} traded to the shop` : traded < 0 ? ` · ${(-traded).toLocaleString("en-US")} from the shop` : "");

const branchSpent = (tree, key) => {
    return SKILL_NODES.filter((skill) => skill.branch === key).reduce((sum, skill) => {
        let total = 0;
        for (let i = 0; i < ownedRanks(tree, skill.id); i++) total += rankCost(skill, i);
        return sum + total;
    }, 0);
};

const branchReady = (progress, key) => {
    return SKILL_NODES.some((skill) => skill.branch === key && skillStatus(progress, skill.id).canBuy);
};

const gBranchSpent = (progress, key) => {
    const tree = gTreeOf(progress);
    return GAMBLING_NODES.filter((skill) => skill.branch === key).reduce((sum, skill) => {
        let total = 0;
        for (let i = 0; i < gOwnedRanks(tree, skill.id); i++) total += rankCost(skill, i);
        return sum + total;
    }, 0);
};

export function GamblingTreeSection({ progress }) {
    const [branchKey, setBranchKey] = useState(GAMBLING_BRANCHES[0].key);
    const layerRef = useRef(null);
    const points = gPointsOf(progress);
    const branch = GAMBLING_BRANCHES.find((entry) => entry.key === branchKey) ?? GAMBLING_BRANCHES[0];
    return (
        <>
            <div className={sk.head}>
                <div className={sk.points}>
                    <span className={sk.points_label}>Skill points</span>
                    <PointsCounter value={points.free} />
                    <span className={sk.points_sub}>
                        {gSpentPointsOf(gTreeOf(progress)).toLocaleString("en-US")} of {points.earned.toLocaleString("en-US")} spent
                        {points.boosters ? ` · ${points.boosters.toLocaleString("en-US")} on boosters` : ""}
                        {tradedNote(points.traded)}
                    </span>
                </div>
                <p className={`${css.note} ${sk.head_note}`}>
                    Every level up gives its skill points to both trees, so spending them here never takes anything from your Special Mode tree. The skills work in every run except the Daily Challenge, which stays the same for everybody, and only the XP skills count there. Harder difficulties weaken them, from 60% of their value on Easy to 15% on Eternal Madness, while the XP and twist skills always work in full. Unequipping costs {formatXp(RESPEC_XP_PER_POINT)} XP per point
                    (at most {formatXp(RESPEC_MAX_PER_RANK)} XP per rank), just like in the Special Mode tree. Its skills cost 44% fewer points than the Special Mode ones, because these points also buy new boosters on the Booster shelf in Wendel&apos;s Wonders. The Showman cosmetics have their own tab with their own points from the shop.
                </p>
            </div>
            <div className={sk.branches} data-six>
                {GAMBLING_BRANCHES.map((entry) => {
                    const Icon = BRANCH_ICONS[entry.key];
                    const active = entry.key === branch.key;
                    return (
                        <button
                            key={entry.key}
                            type="button"
                            className={`${sk.branch} ${active ? sk.branch_active : ""}`}
                            style={{ "--branch": entry.color, "--glow": entry.glow }}
                            onClick={() => setBranchKey(entry.key)}
                        >
                            <span className={sk.branch_icon}>
                                <Icon aria-hidden="true" />
                            </span>
                            <span className={sk.branch_text}>
                                <b>{trAs(entry.label, "branch")}</b>
                                <span>
                                    {entry.tagline} · {plural(gBranchSpent(progress, entry.key), "point")}
                                </span>
                            </span>
                            {GAMBLING_NODES.some((skill) => skill.branch === entry.key && gSkillStatus(progress, skill.id).canBuy) ? <span className={sk.branch_dot} aria-hidden="true" /> : null}
                        </button>
                    );
                })}
            </div>
            <BranchTree key={`g-${branch.key}`} branch={branch} progress={progress} layerRef={layerRef} api={GAMBLING_TREE} />
            <div ref={layerRef} className={sk.fx_layer} aria-hidden="true" />
        </>
    );
}

export function SkillTreeSection({ progress }) {
    const [branchKey, setBranchKey] = useState("strategist");
    const [confirmReset, setConfirmReset] = useState(false);
    const layerRef = useRef(null);
    const tree = treeOf(progress);
    const points = pointsOf(progress);
    const branch = TREE_BRANCHES.find((entry) => entry.key === branchKey) ?? TREE_BRANCHES[0];

    const resetAll = () => {
        setConfirmReset(false);
        const nodes = document.querySelectorAll(`.${sk.node_owned}, .${sk.node_max}`);
        nodes.forEach((el) => crackNode(el));
        progressResetTree();
    };

    return (
        <>
            <div className={sk.head}>
                <div className={sk.points}>
                    <span className={sk.points_label}>Skill points</span>
                    <PointsCounter value={points.free} />
                    <span className={sk.points_sub}>
                        {points.spent.toLocaleString("en-US")} of {points.earned.toLocaleString("en-US")} spent
                        {points.collector ? ` · ${points.collector} from Collector` : ""}
                        {tradedNote(points.traded)}
                    </span>
                </div>
                <p className={`${css.note} ${sk.head_note}`}>
                    Every level up gives 1 skill point, and up to Level 200, every 2nd level up gives 1 more. Each rank opens at its level, and later ranks cost more points. Unequipping gives the points back but costs {formatXp(RESPEC_XP_PER_POINT)} XP per
                    point (at most {formatXp(RESPEC_MAX_PER_RANK)} XP per rank), taken only from the XP inside your current level, so it never costs you a level.
                </p>
            </div>
            {tree.freeRespec ? (
                <div className={sk.free_reset}>
                    <span>Your old level benefits were turned into skills for you. You can reset the whole tree for free once and build it your own way.</span>
                    <button type="button" className={page.gamble_button} onClick={() => setConfirmReset(true)}>
                        Free reset
                    </button>
                </div>
            ) : null}
            <div className={sk.branches} data-four>
                {TREE_BRANCHES.map((entry) => {
                    const Icon = BRANCH_ICONS[entry.key];
                    const active = entry.key === branch.key;
                    return (
                        <button
                            key={entry.key}
                            type="button"
                            className={`${sk.branch} ${active ? sk.branch_active : ""}`}
                            style={{ "--branch": entry.color, "--glow": entry.glow }}
                            onClick={() => setBranchKey(entry.key)}
                        >
                            <span className={sk.branch_icon}>
                                <Icon aria-hidden="true" />
                            </span>
                            <span className={sk.branch_text}>
                                <b>{entry.label}</b>
                                <span>
                                    {entry.tagline} · {plural(branchSpent(tree, entry.key), "point")}
                                </span>
                            </span>
                            {branchReady(progress, entry.key) ? <span className={sk.branch_dot} aria-hidden="true" /> : null}
                        </button>
                    );
                })}
            </div>
            <BranchTree key={branch.key} branch={branch} progress={progress} layerRef={layerRef} />
            <div ref={layerRef} className={sk.fx_layer} aria-hidden="true" />
            <FadeOut>
                {confirmReset ? (
                    <div className={`${page.restart_modal} ${sk.reset_dialog}`} data-key-blocker>
                        <span>Reset the whole skill tree? Every skill point comes back and no XP is taken. This works only once.</span>
                        <div className={page.restart_buttons}>
                            <button type="button" className={page.cancel_button} onClick={() => setConfirmReset(false)}>
                                Cancel
                            </button>
                            <button type="button" className={page.confirm_button} onClick={resetAll}>
                                Reset
                            </button>
                        </div>
                    </div>
                ) : null}
            </FadeOut>
        </>
    );
}

const ShowmanTreeMemo = memo(ShowmanTree);

const WINDOW_STAR = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 ? 3.4 : 7.6;
    return `${(100 + Math.cos(a) * r).toFixed(1)},${(47 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

const StoreWindow = memo(function StoreWindow({ theme }) {
    return (
        <span className={shop.store_window} aria-hidden="true">
            <svg viewBox="0 0 200 132">
                <defs>
                    <radialGradient id="storeGlow" cx="50%" cy="62%" r="70%">
                        <stop offset="0%" stopColor="#fff3cc" />
                        <stop offset="45%" stopColor="#f7c25e" />
                        <stop offset="100%" stopColor="#a8571c" />
                    </radialGradient>
                </defs>
                <path d="M8 126 V50 Q8 10 100 10 Q192 10 192 50 V126 Z" fill="#3a2212" stroke="#2e1b0d" strokeWidth="3" />
                <path d="M17 124 V52 Q17 20 100 20 Q183 20 183 52 V124 Z" fill="url(#storeGlow)" />
                <g fill="#7a3c14" opacity="0.5">
                    <rect x="22" y="86" width="156" height="4" rx="1" />
                    <rect x="30" y="72" width="7" height="14" rx="2" />
                    <circle cx="46" cy="80" r="6" />
                    <rect x="152" y="70" width="6" height="16" rx="2" />
                    <rect x="163" y="76" width="9" height="10" rx="2" />
                    <rect x="34" y="104" width="40" height="5" rx="1" />
                    <rect x="126" y="104" width="40" height="5" rx="1" />
                </g>
                <circle cx="46" cy="80" r="3" fill="#f472b6" opacity="0.75" />
                <rect x="153.5" y="74" width="3" height="10" rx="1" fill="#6fd3a8" opacity="0.8" />
                <rect x="165" y="78" width="5" height="6" rx="1" fill="#8fb6ff" opacity="0.8" />
                <path d="M76 86 Q100 80 124 86 Q113 72 106 50 Q102 34 96 30 Q98 48 90 64 Q84 78 76 86 Z" fill="#3b2366" />
                <path d="M74 87 Q100 79 126 87 Q100 92 74 87 Z" fill="#2c1a4f" />
                <path d="M91 70 Q100 66 110 70" stroke="#e8c36a" strokeWidth="2.4" fill="none" />
            </svg>
            <svg className={shop.door_star} viewBox="91 37.27 18 18">
                <polygon points={WINDOW_STAR} />
            </svg>
            <svg viewBox="0 0 200 132">
                <path d="M100 20 V124 M17 74 H183" stroke="#3a2212" strokeWidth="4" />
                <path d="M34 112 L70 30" stroke="#ffffff" strokeWidth="5" opacity="0.14" strokeLinecap="round" />
                {theme ? (
                    <g transform="translate(20 22) scale(0.55)">
                        <WindowGarland theme={theme} x0={4} x1={290} y={4} sag={22} />
                    </g>
                ) : null}
                <rect x="2" y="122" width="196" height="9" rx="2" fill="#8a5a32" stroke="#2e1b0d" strokeWidth="2" />
            </svg>
        </span>
    );
});

export function ShowmanSection({ progress }) {
    const layerRef = useRef(null);
    const [line, setLine] = useState(null);
    const [treeLive, setTreeLive] = useState(true);
    const frozenRef = useRef(progress);
    if (treeLive) frozenRef.current = progress;
    const own = showmanPointsOf(progress);
    const special = Math.max(0, pointsOf(progress).free);
    const gambling = Math.max(0, gPointsOf(progress).free);
    const festive = useFestive();
    const decor = festive.look ? festive.theme : null;

    const openShop = () => {
        setTreeLive(false);
        setLine(progressVisitShop());
    };

    return (
        <>
            <div className={sk.head}>
                <div className={sk.points} data-wood>
                    <span className={sk.points_label}>Showman points</span>
                    <PointsCounter value={own.free} />
                    <span className={sk.points_sub}>
                        {own.spent.toLocaleString("en-US")} of {own.earned.toLocaleString("en-US")} spent
                    </span>
                </div>
                <div className={`${sk.points} ${shop.pages_points}`} data-wood>
                    <span className={sk.points_label}>Skill points</span>
                    <PointsCounter value={gambling + special} />
                    <span className={sk.points_sub}>
                        {plural(gambling, "Gambling Page skill point")} + {plural(special, "Special Mode skill point")}
                    </span>
                </div>
                <p className={`${css.note} ${sk.head_note}`}>
                    Showman points don&apos;t come from level ups: you get them only in {SHOP_NAME}, where {SHOPKEEPER} trades them one for one for the skill points of either page, and buys them back the same way whenever you like. Every cosmetic costs 1 Showman point and
                    opens at its level. Unequipping gives the point back but costs {formatXp(RESPEC_XP_PER_POINT)} XP, taken only from the XP inside your current level. Everything you wear shows up on both pages.
                </p>
            </div>
            <div className={shop.door}>
                <span className={shop.awning} aria-hidden="true" />
                <StoreWindow theme={decor} />
                <span className={shop.door_text}>
                    <b>{SHOP_NAME}</b>
                    <span>
                        {SHOPKEEPER} sells Showman points for Gambling Page or Special Mode skill points and buys them back for either, always one for one.
                    </span>
                </span>
                <button type="button" className={shop.door_enter} onClick={openShop}>
                    <span className={shop.door_leaf}>
                        <span className={shop.door_pane} aria-hidden="true" />
                        <span className={shop.door_label}>Enter the shop</span>
                        <span className={shop.door_knob} aria-hidden="true" />
                    </span>
                </button>
            </div>
            <ShowmanTreeMemo key="showman" branch={SHOWMAN_BRANCH} progress={frozenRef.current} layerRef={layerRef} />
            <div ref={layerRef} className={sk.fx_layer} aria-hidden="true" />
            <AnimatePresence onExitComplete={() => setTreeLive(true)}>{line ? <ShowmanShop key="shop" progress={progress} line={line} onClose={() => setLine(null)} Counter={PointsCounter} /> : null}</AnimatePresence>
        </>
    );
}
