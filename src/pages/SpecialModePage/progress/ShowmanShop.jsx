import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import shop from "./ShowmanShop.module.css";
import page from "../SpecialModePage.module.css";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import { CHEST_PARTS, CHEST_POINTS, CHEST_SET, pointsOf, showmanOf, showmanPointsOf } from "./skillTree.js";
import { gPointsOf } from "./gamblingTree.js";
import { gBoosterStatus } from "./gamblingBoosters.js";
import { BOOSTERS, UNLOCKABLE_BOOSTERS } from "../../GamblingPage/logic/mechanics.js";
import { progressBuyBooster, progressChestPart, progressChestSeen, progressChestTold, progressFlushShopPrizes, progressOpenChest, progressRecordShopVisit, progressShopEgg, progressTradeShowman } from "./progressStore.js";
import { SHOPKEEPER, SHOP_NAME } from "./shopkeeper.js";
import { EGGS, MAGIC_WORD, prizeText, talk } from "./shopTalk.js";
import { DecorBack, DecorFront, DecorShelf, SeasonView } from "./shopDecor.jsx";
import { tugGarland } from "./garlandRope.js";
import { useFestive } from "../../../festive/festiveState.js";
import { HatArt } from "./HolidayHat.jsx";
import { tr } from "../../../i18n/translate.js";

const CAT_HAT_THEMES = ["christmas", "newYear"];

const PAGES = {
    special: { label: "Special Mode", long: "Special Mode skill points" },
    gambling: { label: "Gambling Page", long: "Gambling Page skill points" },
};

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

const SHOP_PART_AT = 6;

const HINT_POOL = { shop: "chestHintShop", special: "chestHintSpecial", gambling: "chestHintGambling" };

const NEW_PART_POOL = { special: "chestNewSpecial", gambling: "chestNewGambling" };

const chestStateOf = (chest) => (chest.opened ? "open" : CHEST_PARTS.every((part) => chest.parts[part]) ? "ready" : null);

function KeyPieces({ parts }) {
    return (
        <svg viewBox="0 0 64 24" className={shop.key_svg} aria-hidden="true">
            <g className={parts.shop ? shop.key_on : shop.key_off}>
                <circle cx="11" cy="12" r="7.5" fill="none" strokeWidth="3.4" />
                <circle cx="11" cy="12" r="2" />
            </g>
            <g className={parts.special ? shop.key_on : shop.key_off}>
                <rect x="20" y="10" width="20" height="4" rx="1.2" />
            </g>
            <g className={parts.gambling ? shop.key_on : shop.key_off}>
                <rect x="42" y="10" width="17" height="4" rx="1.2" />
                <rect x="47" y="14" width="3.4" height="6" rx="0.8" />
                <rect x="54" y="14" width="3.4" height="8" rx="0.8" />
            </g>
        </svg>
    );
}

const CHAR_MS = 22;
const FIRST_DELAY = 560;
const NEXT_DELAY = 140;
const QUIET_MS = 50000;
const SLEEP_AFTER = 10 * 60000;

const gestureOf = (id = "") => {
    const pool = id.split(":")[0];
    if (pool.startsWith("greet") || pool === "intro" || pool === "title" || pool.startsWith("h-") || pool === "total") return pool === "greetBroke" ? "shrug" : "wave";
    if (pool === "broke") return "shrug";
    if (pool === "often" || pool === "tooOften" || pool === "obsessed" || pool === "quickReturn" || pool === "today") return "sigh";
    return "nod";
};

const skyOf = (hour) => (hour >= 5 && hour < 12 ? "morning" : hour >= 12 && hour < 18 ? "day" : hour >= 18 && hour < 22 ? "evening" : "night");

const GESTURES = {
    wave: [
        ["arm_left", [{ transform: "rotate(0deg)" }, { transform: "rotate(146deg)", offset: 0.22 }, { transform: "rotate(126deg)", offset: 0.34 }, { transform: "rotate(150deg)", offset: 0.46 }, { transform: "rotate(126deg)", offset: 0.58 }, { transform: "rotate(146deg)", offset: 0.7 }, { transform: "rotate(0deg)" }], 2100],
        ["brows", [{ transform: "translateY(0)" }, { transform: "translateY(-5px)", offset: 0.2 }, { transform: "translateY(-5px)", offset: 0.75 }, { transform: "translateY(0)" }], 2100],
    ],
    shrug: [
        ["arm_left", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(16deg) translateY(-8px)", offset: 0.3 }, { transform: "rotate(16deg) translateY(-8px)", offset: 0.7 }, { transform: "rotate(0deg) translateY(0)" }], 1600],
        ["arm_right", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(-16deg) translateY(-8px)", offset: 0.3 }, { transform: "rotate(-16deg) translateY(-8px)", offset: 0.7 }, { transform: "rotate(0deg) translateY(0)" }], 1600],
        ["head_move", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(-5deg) translateY(4px)", offset: 0.3 }, { transform: "rotate(-5deg) translateY(4px)", offset: 0.7 }, { transform: "rotate(0deg) translateY(0)" }], 1600],
        ["brows", [{ transform: "translateY(0)" }, { transform: "translateY(-5px)", offset: 0.2 }, { transform: "translateY(-5px)", offset: 0.75 }, { transform: "translateY(0)" }], 1600],
    ],
    sigh: [
        ["head_move", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(7deg) translateY(5px)", offset: 0.3 }, { transform: "rotate(7deg) translateY(5px)", offset: 0.68 }, { transform: "rotate(0deg) translateY(0)" }], 2200],
        ["brows", [{ transform: "translateY(0) scaleY(1)" }, { transform: "translateY(3px) scaleY(0.85)", offset: 0.25 }, { transform: "translateY(3px) scaleY(0.85)", offset: 0.75 }, { transform: "translateY(0) scaleY(1)" }], 2200],
    ],
    nod: [["head_move", [{ transform: "rotate(0deg)" }, { transform: "rotate(5deg) translateY(3px)", offset: 0.25 }, { transform: "rotate(-1deg)", offset: 0.5 }, { transform: "rotate(4deg) translateY(2px)", offset: 0.75 }, { transform: "rotate(0deg)" }], 1300]],
    laugh: [
        ["head_move", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(-3deg) translateY(-3px)", offset: 0.15 }, { transform: "rotate(3deg) translateY(2px)", offset: 0.3 }, { transform: "rotate(-3deg) translateY(-3px)", offset: 0.45 }, { transform: "rotate(3deg) translateY(2px)", offset: 0.6 }, { transform: "rotate(-2deg) translateY(-2px)", offset: 0.75 }, { transform: "rotate(0deg) translateY(0)" }], 1200],
        ["brows", [{ transform: "translateY(0)" }, { transform: "translateY(-4px)", offset: 0.2 }, { transform: "translateY(-4px)", offset: 0.8 }, { transform: "translateY(0)" }], 1200],
    ],
    surprise: [
        ["head_move", [{ transform: "rotate(0deg) translateY(0)" }, { transform: "rotate(-3deg) translateY(-5px)", offset: 0.2 }, { transform: "rotate(-3deg) translateY(-5px)", offset: 0.65 }, { transform: "rotate(0deg) translateY(0)" }], 1300],
        ["brows", [{ transform: "translateY(0)" }, { transform: "translateY(-8px)", offset: 0.15 }, { transform: "translateY(-8px)", offset: 0.7 }, { transform: "translateY(0)" }], 1300],
    ],
    magic: [
        ["arm_right", [{ transform: "rotate(0deg)" }, { transform: "rotate(-118deg)", offset: 0.3 }, { transform: "rotate(-104deg)", offset: 0.5 }, { transform: "rotate(-118deg)", offset: 0.7 }, { transform: "rotate(0deg)" }], 1900],
        ["brows", [{ transform: "translateY(0)" }, { transform: "translateY(-5px)", offset: 0.25 }, { transform: "translateY(-5px)", offset: 0.75 }, { transform: "translateY(0)" }], 1900],
    ],
};

const MOTIONS = {
    swing: [[{ transform: "rotate(0deg)" }, { transform: "rotate(7deg)", offset: 0.2 }, { transform: "rotate(-5deg)", offset: 0.45 }, { transform: "rotate(3deg)", offset: 0.7 }, { transform: "rotate(0deg)" }], 1300],
    hop: [[{ transform: "translateY(0)" }, { transform: "translateY(-10px)", offset: 0.35 }, { transform: "translateY(0)", offset: 0.7 }, { transform: "translateY(-3px)", offset: 0.85 }, { transform: "translateY(0)" }], 620],
    shake: [[{ transform: "translateX(0)" }, { transform: "translateX(-4px)", offset: 0.2 }, { transform: "translateX(4px)", offset: 0.4 }, { transform: "translateX(-3px)", offset: 0.6 }, { transform: "translateX(2px)", offset: 0.8 }, { transform: "translateX(0)" }], 460],
    jiggle: [[{ transform: "rotate(0deg)" }, { transform: "rotate(-10deg)", offset: 0.25 }, { transform: "rotate(8deg)", offset: 0.5 }, { transform: "rotate(-4deg)", offset: 0.75 }, { transform: "rotate(0deg)" }], 640],
    flare: [[{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.45)", opacity: 1, offset: 0.3 }, { transform: "scale(1)", opacity: 1 }], 900],
    spin: [[{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], 900],
    tug: [[{ transform: "translateY(0) scaleY(1)" }, { transform: "translateY(7px) scaleY(1.04)", offset: 0.3 }, { transform: "translateY(-2px) scaleY(0.99)", offset: 0.65 }, { transform: "translateY(0) scaleY(1)" }], 700],
    lift: [[{ transform: "translateY(0) rotate(0deg)" }, { transform: "translateY(-14px) rotate(-4deg)", offset: 0.35 }, { transform: "translateY(0) rotate(0deg)", offset: 0.7 }, { transform: "translateY(-3px)", offset: 0.85 }, { transform: "translateY(0) rotate(0deg)" }], 760],
    tip: [[{ transform: "rotate(0deg)" }, { transform: "rotate(-10deg)", offset: 0.3 }, { transform: "rotate(6deg)", offset: 0.6 }, { transform: "rotate(-2deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], 1100],
    flash: [[{ opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0 }], 700],
    dangle: [
        [
            { transform: "rotate(0deg)", easing: "ease-out" },
            { transform: "rotate(12deg)", offset: 0.12, easing: "ease-in-out" },
            { transform: "rotate(-8.5deg)", offset: 0.33, easing: "ease-in-out" },
            { transform: "rotate(5.5deg)", offset: 0.54, easing: "ease-in-out" },
            { transform: "rotate(-3deg)", offset: 0.73, easing: "ease-in-out" },
            { transform: "rotate(1.2deg)", offset: 0.88, easing: "ease-in-out" },
            { transform: "rotate(0deg)" },
        ],
        2000,
    ],
    sway: [[{ transform: "rotate(0deg)" }, { transform: "rotate(-7deg)", offset: 0.25 }, { transform: "rotate(5deg)", offset: 0.55 }, { transform: "rotate(-2deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], 900],
    squash: [[{ transform: "scale(1, 1)" }, { transform: "scale(1.18, 0.78)", offset: 0.25 }, { transform: "scale(0.94, 1.08)", offset: 0.55 }, { transform: "scale(1.03, 0.97)", offset: 0.8 }, { transform: "scale(1, 1)" }], 620],
    wobble: [[{ transform: "rotate(0deg)" }, { transform: "rotate(-14deg)", offset: 0.2 }, { transform: "rotate(11deg)", offset: 0.45 }, { transform: "rotate(-6deg)", offset: 0.7 }, { transform: "rotate(2deg)", offset: 0.88 }, { transform: "rotate(0deg)" }], 900],
    knock: [[{ transform: "translate(0, 0)" }, { transform: "translate(-1.4px, 0.4px)", offset: 0.15 }, { transform: "translate(1.2px, -0.3px)", offset: 0.3 }, { transform: "translate(-0.8px, 0)", offset: 0.48 }, { transform: "translate(0.5px, 0)", offset: 0.66 }, { transform: "translate(0, 0)" }], 420],
};

const DECOR_ITEM_MOTION = { christmas: "sway", valentine: "sway", midsummer: "sway", sakura: "wobble", spring: "sway", aprilFools: "squash", newYear: "wobble", summer: "wobble", winter: "wobble" };

const HIT_MOTION = {
    lantern: "swing",
    banner: "swing",
    herbs: "swing",
    books: "hop",
    hourglass: "spin",
    scale: "tip",
    coins: "hop",
    ledger: "hop",
    candle: "flare",
    orb: "flare",
    trophy: "hop",
    mirror: "flash",
    potion: "jiggle",
    barrel: "shake",
    chest: "shake",
    staff: "flare",
    beard: "tug",
    hat: "lift",
};

const SPOTS = {
    window: [165, 230],
    cat: [1012, 420],
    hat: [612, 92],
    staff: [430, 214],
    lantern: [360, 150],
    orb: [1010, 340],
    potion: [1060, 400],
    chest: [1113, 500],
    beard: [600, 400],
    coins: [458, 430],
    ledger: [800, 436],
    wendel: [600, 170],
};

function SpokenLine({ text, delay }) {
    const words = useMemo(() => {
        let index = 0;
        return tr(text).split(" ").map((word) => {
            const chars = [...word].map((ch) => ({ ch, i: index++ }));
            index += 1;
            return chars;
        });
    }, [text]);
    return (
        <span className={shop.line} aria-label={text}>
            {words.map((chars, w) => (
                <Fragment key={w}>
                    <span className={shop.word} aria-hidden="true">
                        {chars.map(({ ch, i }) => (
                            <span key={i} className={shop.ch} style={{ animationDelay: `${delay + i * CHAR_MS}ms` }}>
                                {ch}
                            </span>
                        ))}
                    </span>
                    {w < words.length - 1 ? " " : null}
                </Fragment>
            ))}
        </span>
    );
}

function Star({ x, y, r = 9, className }) {
    const points = Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 ? r * 0.45 : r;
        return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
    }).join(" ");
    return <polygon className={className} points={points} />;
}

function Bottle({ x, y, h = 46, w = 22, color, neck = 10, delay = 0, sub }) {
    return (
        <g className={shop.hit} data-hit="potion" data-sub={sub}>
            <g data-move="potion" data-sub={sub} style={{ transformOrigin: "50% 100%" }}>
                <rect x={x + w / 2 - 4} y={y - h - neck} width={8} height={neck + 4} rx={2} fill="#cfd8dc" opacity="0.75" />
                <rect x={x + w / 2 - 5} y={y - h - neck - 5} width={10} height={6} rx={2} fill="#7a4b2a" />
                <rect x={x} y={y - h} width={w} height={h} rx={w / 2.6} fill="#e6eef0" opacity="0.35" />
                <rect x={x + 2} y={y - h * 0.62} width={w - 4} height={h * 0.62 - 2} rx={w / 3} fill={color} />
                <rect className={shop.glow} style={{ animationDelay: `${delay}s` }} x={x - 4} y={y - h * 0.7} width={w + 8} height={h * 0.72} rx={w / 2} fill={color} opacity="0.35" filter="url(#ws-blur)" />
                <circle className={shop.bubble_dot} style={{ animationDelay: `${delay * 0.7}s` }} cx={x + w / 2} cy={y - h * 0.3} r={2.2} fill="#fff" opacity="0.7" />
                <rect x={x + 4} y={y - h + 5} width={3} height={h * 0.5} rx={1.5} fill="#fff" opacity="0.55" />
            </g>
        </g>
    );
}

function Candle({ x, y, h = 34, delay = 0, sub }) {
    return (
        <g className={shop.hit} data-hit="candle" data-sub={sub}>
            <path className={shop.wisp} style={{ animationDelay: `${delay * 3 - 1}s` }} d={`M${x} ${y - h - 24} q -5 -8 0 -16 q 5 -8 0 -16`} stroke="#d8d2c8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <circle className={shop.candle_glow} style={{ animationDelay: `${delay}s` }} cx={x} cy={y - h - 10} r={34} fill="url(#ws-candle)" />
            <rect x={x - 7} y={y - h} width={14} height={h} rx={3} fill="#f3e6c4" />
            <path d={`M${x - 7} ${y - h + 4} q 3 8 0 14`} stroke="#e3d0a2" strokeWidth="3" fill="none" />
            <line x1={x} y1={y - h} x2={x} y2={y - h - 5} stroke="#3a2a1a" strokeWidth="1.6" />
            <g data-move="candle" data-sub={sub} style={{ transformOrigin: "50% 100%" }}>
                <path className={shop.flame} style={{ animationDelay: `${delay}s` }} d={`M${x} ${y - h - 22} C ${x + 7} ${y - h - 12}, ${x + 6} ${y - h - 4}, ${x} ${y - h - 3} C ${x - 6} ${y - h - 4}, ${x - 7} ${y - h - 12}, ${x} ${y - h - 22} Z`} fill="#ffcf4a" />
                <path className={shop.flame} style={{ animationDelay: `${delay}s` }} d={`M${x} ${y - h - 15} C ${x + 3} ${y - h - 10}, ${x + 3} ${y - h - 6}, ${x} ${y - h - 5} C ${x - 3} ${y - h - 6}, ${x - 3} ${y - h - 10}, ${x} ${y - h - 15} Z`} fill="#fff6d0" />
            </g>
            <rect x={x - 13} y={y - 4} width={26} height={6} rx={3} fill="#8c6a3a" />
            <rect x={x - 16} y={y - h - 34} width={32} height={h + 36} fill="transparent" />
        </g>
    );
}

const WINDOW_PATH = "M80 330 L80 170 Q80 105 165 105 Q250 105 250 170 L250 330 Z";
const BEAM = { dx: 260, dy: 200 };
const SHELF_DROP = 22;

const Scene = memo(function Scene({ sky, season, decor, svgRef, dark, owl, tint, asleep, chest, onHit }) {
    const stones = useMemo(() => {
        const list = [];
        for (let row = 0; row < 11; row++) {
            const y = 46 + row * 48;
            const offset = row % 2 ? 0 : -45;
            for (let col = 0; col < 14; col++) {
                const x = offset + col * 92;
                const tone = (row * 7 + col * 3) % 5 === 0 ? "#4a372b" : (row + col) % 3 === 0 ? "#43322a" : "#3f2f26";
                list.push(
                    <g key={`${row}-${col}`}>
                        <rect x={x + 3} y={y + 3} width={86} height={42} rx={7} fill={tone} />
                        <rect x={x + 8} y={y + 4} width={76} height={3} rx={1.5} fill="#6a5242" opacity="0.45" />
                        <rect x={x + 8} y={y + 40} width={76} height={3} rx={1.5} fill="#1e140e" opacity="0.4" />
                        {(row * 5 + col * 11) % 13 === 0 ? <path d={`M${x + 30} ${y + 8} l8 12 l-5 9 l9 10`} stroke="#2a1d15" strokeWidth="1.6" fill="none" opacity="0.8" /> : null}
                    </g>
                );
            }
        }
        return list;
    }, []);
    const lattice = useMemo(() => {
        const list = [];
        for (let i = -10; i <= 10; i++) {
            list.push(<line key={`a${i}`} x1={80 + i * 26} y1={100} x2={80 + i * 26 + 240} y2={340} />);
            list.push(<line key={`b${i}`} x1={250 - i * 26} y1={100} x2={250 - i * 26 - 240} y2={340} />);
        }
        return list;
    }, []);
    const motes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: 110 + ((i * 53) % 300), y: 170 + ((i * 89) % 300), r: 1.3 + (i % 3) * 0.7, d: 5 + (i % 5) * 1.3, delay: -((i * 1.7) % 8) })), []);
    const sparkles = useMemo(
        () =>
            [
                [478, 300, 0],
                [720, 330, -1.4],
                [500, 200, -2.6],
                [706, 220, -0.7],
                [468, 400, -3.1],
                [734, 420, -2.1],
                [560, 120, -1.9],
                [650, 128, -3.6],
            ].map(([x, y, delay], i) => ({ x, y, delay, d: 3.6 + (i % 3) * 0.8 })),
        []
    );
    const runes = useMemo(() => Array.from({ length: 16 }, (_, i) => (Math.PI * 2 * i) / 16), []);
    const beamColor = sky === "night" ? "#a9bcff" : sky === "evening" ? "#ffb27a" : "#fff1c4";
    const hull = `228.9,121.4 ${228.9 + BEAM.dx},${121.4 + BEAM.dy} ${80 + BEAM.dx},${330 + BEAM.dy} 80,330`;

    return (
        <svg
            ref={svgRef}
            className={shop.scene}
            viewBox="0 0 1200 675"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            data-dark={dark || undefined}
            data-owl={owl || undefined}
            data-tint={tint || undefined}
            data-asleep={asleep || undefined}
            data-chest={chest || undefined}
            onClick={(e) => {
                const el = e.target.closest?.("[data-hit]");
                if (!el) return;
                const m = e.currentTarget.getScreenCTM?.();
                const at = m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null;
                onHit(el.dataset.hit, el.dataset.sub ?? null, at ? [at.x, at.y] : null);
            }}
        >
            <defs>
                <filter id="ws-blur" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="6" />
                </filter>
                <radialGradient id="ws-candle">
                    <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffd27a" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="ws-lantern">
                    <stop offset="0%" stopColor="#ffc861" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#ffc861" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="ws-room" cx="50%" cy="38%" r="75%">
                    <stop offset="0%" stopColor="#000" stopOpacity="0" />
                    <stop offset="70%" stopColor="#000" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#000" stopOpacity="0.62" />
                </radialGradient>
                <radialGradient id="ws-aura" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stopColor="#c4a3ff" stopOpacity="0.55" />
                    <stop offset="45%" stopColor="#8b5cf6" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="ws-staff">
                    <stop offset="0%" stopColor="#d8f6ff" stopOpacity="0.9" />
                    <stop offset="40%" stopColor="#7dd3fc" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ws-crystal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#e0fbff" />
                    <stop offset="55%" stopColor="#67c7f0" />
                    <stop offset="100%" stopColor="#5b4bd6" />
                </linearGradient>
                <linearGradient id="ws-sky-morning" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8ec5ff" />
                    <stop offset="100%" stopColor="#ffe3b0" />
                </linearGradient>
                <linearGradient id="ws-sky-day" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f9be8" />
                    <stop offset="100%" stopColor="#bfe3ff" />
                </linearGradient>
                <linearGradient id="ws-sky-evening" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b2d6b" />
                    <stop offset="55%" stopColor="#c2557a" />
                    <stop offset="100%" stopColor="#ffb36b" />
                </linearGradient>
                <linearGradient id="ws-sky-night" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0b1030" />
                    <stop offset="100%" stopColor="#24305e" />
                </linearGradient>
                <linearGradient id="ws-wood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7a4a28" />
                    <stop offset="100%" stopColor="#4c2c17" />
                </linearGradient>
                <linearGradient id="ws-counter" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8a5631" />
                    <stop offset="100%" stopColor="#4a2a15" />
                </linearGradient>
                <linearGradient id="ws-floor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5a3a22" />
                    <stop offset="100%" stopColor="#2d1b0f" />
                </linearGradient>
                <linearGradient id="ws-beam" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3a2414" />
                    <stop offset="50%" stopColor="#5a3820" />
                    <stop offset="100%" stopColor="#3a2414" />
                </linearGradient>
                <linearGradient id="ws-curtain" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#5a1626" />
                    <stop offset="50%" stopColor="#8a2a3c" />
                    <stop offset="100%" stopColor="#5a1626" />
                </linearGradient>
                <linearGradient id="ws-beam-fade" gradientUnits="userSpaceOnUse" x1="165" y1="215" x2={165 + BEAM.dx} y2={215 + BEAM.dy}>
                    <stop offset="0%" stopColor="#fff" />
                    <stop offset="45%" stopColor="#fff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="ws-beam-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="675">
                    <rect x="0" y="0" width="1200" height="675" fill="url(#ws-beam-fade)" />
                </mask>
                <clipPath id="ws-beam-clip">
                    <path d={WINDOW_PATH} />
                    <polygon points={hull} />
                    <path d={WINDOW_PATH} transform={`translate(${BEAM.dx} ${BEAM.dy})`} />
                </clipPath>
                <radialGradient id="ws-orb" cx="35%" cy="30%">
                    <stop offset="0%" stopColor="#ffe6fb" />
                    <stop offset="45%" stopColor="#c56be0" />
                    <stop offset="100%" stopColor="#4a1f6b" />
                </radialGradient>
                <radialGradient id="ws-orb-glow">
                    <stop offset="0%" stopColor="#e9a8ff" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#e9a8ff" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ws-gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe39a" />
                    <stop offset="100%" stopColor="#c48a1f" />
                </linearGradient>
                <linearGradient id="ws-shoot" gradientUnits="userSpaceOnUse" x1="214" y1="104" x2="168" y2="124">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="ws-chest-light" cx="50%" cy="100%" r="100%">
                    <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.95" />
                    <stop offset="40%" stopColor="#ffcf4a" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#ffcf4a" stopOpacity="0" />
                </radialGradient>
                <clipPath id="ws-window">
                    <path d={WINDOW_PATH} />
                </clipPath>
            </defs>

            <rect x="0" y="0" width="1200" height="675" fill="#35271f" />
            {stones}

            <g className={shop.hit} data-hit="window">
                <g data-move="window">
                <g clipPath="url(#ws-window)">
                    <rect x="80" y="100" width="170" height="235" fill={`url(#ws-sky-${sky})`} />
                    {sky === "night" ? (
                        <>
                            <circle className={shop.moon_halo} cx="200" cy="160" r="40" fill="#f4f1dc" opacity="0.12" />
                            <circle cx="200" cy="160" r="22" fill="#f4f1dc" />
                            <circle cx="210" cy="153" r="20" fill="#1a2247" />
                            {[
                                [110, 140],
                                [140, 190],
                                [230, 220],
                                [120, 250],
                                [175, 125],
                                [215, 280],
                                [100, 205],
                                [160, 240],
                            ].map(([x, y], i) => (
                                <circle key={i} className={shop.twinkle} style={{ animationDelay: `${-i * 0.7}s` }} cx={x} cy={y} r={1.8} fill="#fff" />
                            ))}
                        </>
                    ) : (
                        <>
                            <circle className={shop.sun} cx={sky === "evening" ? 165 : 205} cy={sky === "evening" ? 300 : sky === "morning" ? 250 : 150} r={sky === "evening" ? 30 : 22} fill={sky === "evening" ? "#ffcf7a" : "#fff4c2"} />
                            <g className={shop.cloud}>
                                <ellipse cx="120" cy="200" rx="34" ry="11" fill="#fff" opacity="0.8" />
                                <ellipse cx="140" cy="192" rx="20" ry="11" fill="#fff" opacity="0.8" />
                            </g>
                            <path className={shop.bird} d="M150 160 q6 -6 12 0 q6 -6 12 0" stroke="#2a2a3a" strokeWidth="2" fill="none" />
                        </>
                    )}
                    <SeasonView season={season} sky={sky} />
                    {sky === "night" ? <rect x="112" y="305" width="8" height="10" fill="#ffd27a" className={shop.twinkle} /> : null}
                    {sky === "night" || sky === "evening" ? (
                        <g className={shop.shooting}>
                            <path d="M214 104 L168 124" stroke="url(#ws-shoot)" strokeWidth="2.4" strokeLinecap="round" />
                            <circle cx="168" cy="124" r="2" fill="#fff" />
                        </g>
                    ) : null}
                    <g className={shop.owl}>
                        <ellipse cx="200" cy="306" rx="15" ry="19" fill="#7a5a3a" />
                        <ellipse cx="200" cy="312" rx="9" ry="11" fill="#c9a77a" />
                        <path d="M186 292 l2 -10 l7 7 z M214 292 l-2 -10 l-7 7 z" fill="#7a5a3a" />
                        <circle cx="194" cy="298" r="6" fill="#ffd34d" />
                        <circle cx="206" cy="298" r="6" fill="#ffd34d" />
                        <circle className={shop.owl_eye} cx="194" cy="298" r="3" fill="#1a1208" />
                        <circle className={shop.owl_eye} cx="206" cy="298" r="3" fill="#1a1208" />
                        <path d="M197 304 l3 5 l3 -5 z" fill="#e0a23a" />
                        <path d="M190 325 l3 -4 l3 4 M204 325 l3 -4 l3 4" stroke="#e0a23a" strokeWidth="2" fill="none" />
                    </g>
                    <g stroke="#2b1a0e" strokeWidth="1.6" opacity="0.5">
                        {lattice}
                    </g>
                    <rect x="80" y="100" width="170" height="235" fill="#fff" opacity="0.04" />
                </g>
                <path d={WINDOW_PATH} fill="none" stroke="#2b1a0e" strokeWidth="12" />
                <path d={WINDOW_PATH} fill="none" stroke="#5a3820" strokeWidth="3" opacity="0.7" />
                <line x1="165" y1="105" x2="165" y2="330" stroke="#2b1a0e" strokeWidth="7" />
                <line x1="80" y1="215" x2="250" y2="215" stroke="#2b1a0e" strokeWidth="7" />
                </g>
                <rect x="66" y="328" width="198" height="16" rx="3" fill="#5a3820" />
                <rect x="66" y="328" width="198" height="4" rx="2" fill="#7a5030" />
            </g>

            <g>
                <rect x="48" y="88" width="234" height="7" rx="3" fill="#2a1a0e" />
                <circle cx="48" cy="91.5" r="7" fill="url(#ws-gold)" />
                <circle cx="282" cy="91.5" r="7" fill="url(#ws-gold)" />
                <path d="M56 95 L104 95 Q96 160 106 214 Q94 230 88 262 Q80 304 72 346 L56 346 Z" fill="url(#ws-curtain)" />
                <path d="M68 100 Q74 200 64 340 M84 100 Q86 180 80 250" stroke="#4a1020" strokeWidth="2" fill="none" opacity="0.7" />
                <path d="M274 95 L226 95 Q234 160 224 214 Q236 230 242 262 Q250 304 258 346 L274 346 Z" fill="url(#ws-curtain)" />
                <path d="M262 100 Q256 200 266 340 M246 100 Q244 180 250 250" stroke="#4a1020" strokeWidth="2" fill="none" opacity="0.7" />
                <path d="M92 210 Q106 218 112 214 M238 210 Q224 218 218 214" stroke="#e8c36a" strokeWidth="4" strokeLinecap="round" fill="none" />
                <circle cx="113" cy="216" r="4" fill="#e8c36a" />
                <circle cx="217" cy="216" r="4" fill="#e8c36a" />
                <path d="M228 328 L232 310 L250 310 L254 328 Z" fill="#b5653a" />
                <rect x="229" y="306" width="24" height="5" rx="2" fill="#c97a4a" />
                <path d="M241 306 Q236 292 228 288 Q238 290 241 300 Q244 288 254 284 Q246 294 242 306 Z" fill="#5a9a4a" />
            </g>

            <g mask="url(#ws-beam-mask)">
                <g className={shop.beam_light}>
                    <g opacity={sky === "night" ? 0.2 : 0.26} fill={beamColor}>
                        <path d={WINDOW_PATH} />
                        <polygon points={hull} />
                        <path d={WINDOW_PATH} transform={`translate(${BEAM.dx} ${BEAM.dy})`} />
                    </g>
                </g>
            </g>
            <g clipPath="url(#ws-beam-clip)">
                {motes.map((m, i) => (
                    <circle key={i} className={shop.mote} style={{ animationDuration: `${m.d}s`, animationDelay: `${m.delay}s` }} cx={m.x} cy={m.y} r={m.r} fill="#fff6d8" />
                ))}
            </g>

            <g>
                <rect x="266" y="288" width="150" height="10" rx="3" fill="url(#ws-wood)" />
                <path d="M276 298 l14 18 l-14 0 z M406 298 l-14 18 l14 0 z" fill="#3a2414" />
                <g className={shop.hit} data-hit="books">
                    <g data-move="books" style={{ transformOrigin: "50% 100%" }}>
                        <rect x="276" y="236" width="16" height="52" rx="2" fill="#7b2d3a" />
                        <rect x="293" y="244" width="14" height="44" rx="2" fill="#2d4a7b" />
                        <g className={shop.chained_book}>
                            <rect x="308" y="230" width="19" height="58" rx="2" fill="#5b2d7b" />
                            <path d="M308 246 L327 262 M327 246 L308 262" stroke="#9aa0ad" strokeWidth="2" />
                            <circle cx="317.5" cy="254" r="4" fill="#9aa0ad" />
                            <path d="M311 238 L324 238 M311 280 L324 280" stroke="#e8c36a" strokeWidth="2" />
                        </g>
                        <rect x="328" y="248" width="12" height="40" rx="2" fill="#3e6b3e" />
                        <rect x="344" y="250" width="14" height="40" rx="2" transform="rotate(14 351 288)" fill="#6b5b2d" />
                        <path d="M279 246 L289 246 M279 276 L289 276 M296 254 L304 254 M331 256 L337 256" stroke="#e8c36a" strokeWidth="2" />
                    </g>
                </g>
                <g className={shop.hit} data-hit="hourglass">
                    <g data-move="hourglass" style={{ transformOrigin: "50% 50%" }}>
                        <rect x="370" y="243" width="32" height="6" rx="2" fill="#6b4126" />
                        <rect x="370" y="282" width="32" height="6" rx="2" fill="#6b4126" />
                        <line x1="373" y1="249" x2="373" y2="282" stroke="#6b4126" strokeWidth="3" />
                        <line x1="399" y1="249" x2="399" y2="282" stroke="#6b4126" strokeWidth="3" />
                        <path d="M377 249 L395 249 Q395 260 386 265.5 Q377 260 377 249 Z M386 265.5 Q395 271 395 282 L377 282 Q377 271 386 265.5 Z" fill="#dfeef5" opacity="0.4" />
                        <path d="M380 282 L392 282 Q391 276 386 273 Q381 276 380 282 Z" fill="#e8c36a" />
                        <path d="M382 253 L390 253 Q389 258 386 260 Q383 258 382 253 Z" fill="#e8c36a" />
                        <line className={shop.sand} x1="386" y1="262" x2="386" y2="274" stroke="#e8c36a" strokeWidth="1.4" />
                    </g>
                </g>
            </g>
            <DecorShelf theme={decor} />

            <g>
                <rect x="1046" y="445" width="122" height="10" rx="3" fill="url(#ws-wood)" />
                <path d="M1056 455 l12 14 l-12 0 z M1158 455 l-12 14 l12 0 z" fill="#3a2414" />
                <Bottle x={1056} y={445} h={34} w={24} color="#4b7bd9" delay={-2.4} sub="1" />
                <Bottle x={1092} y={445} h={44} w={18} color="#d94b7b" delay={-1.4} sub="2" />
                <Bottle x={1124} y={445} h={30} w={30} color="#f0b23c" delay={-0.3} sub="3" />
            </g>
            <g transform={`translate(0 ${SHELF_DROP})`}>
                <rect x="888" y="350" width="280" height="12" rx="3" fill="url(#ws-wood)" />
                <path d="M898 362 l14 16 l-14 0 z M1158 362 l-14 16 l14 0 z" fill="#3a2414" />

                <g className={shop.hit} data-hit="trophy">
                    <g data-move="trophy" style={{ transformOrigin: "50% 100%" }}>
                        <path d="M915 350 l8 -34 l24 0 l8 34 z" fill="url(#ws-gold)" />
                        <path d="M917 316 q-14 -2 -12 -16 q2 -10 14 -6 M953 316 q14 -2 12 -16 q-2 -10 -14 -6" stroke="#d9a63a" strokeWidth="4" fill="none" />
                        <rect x="910" y="345" width="50" height="6" rx="2" fill="#8c6a2a" />
                        <path className={shop.shine} d="M926 321 l3 18" stroke="#fff6cf" strokeWidth="3" strokeLinecap="round" />
                        <Star x={935} y={332} r={6} className={shop.trophy_star} />
                    </g>
                </g>
                <g className={shop.hit} data-hit="orb">
                    <g data-move="orb" style={{ transformOrigin: "50% 50%" }}>
                        <circle className={shop.orb_halo} cx="1010" cy="325" r="44" fill="url(#ws-orb-glow)" />
                    </g>
                    <circle cx="1010" cy="325" r="24" fill="url(#ws-orb)" />
                    <path className={shop.orb_swirl} d="M996 326 q8 -10 16 -2 q6 6 14 -4" stroke="#ffd6fa" strokeWidth="2" fill="none" opacity="0.6" />
                    <circle className={shop.orb_glint} cx="1001" cy="317" r="6" fill="#fff" opacity="0.75" />
                    <path d="M994 347 l32 0 l-5 8 l-22 0 z" fill="#3a2414" />
                </g>
                <g className={shop.hit} data-hit="mirror">
                    <ellipse cx="1090" cy="330" rx="26" ry="20" fill="url(#ws-gold)" />
                    <ellipse cx="1090" cy="330" rx="21" ry="15" fill="#b9d6e8" opacity="0.8" />
                    <path className={shop.shine} d="M1076 326 q10 -6 22 -2" stroke="#fff" strokeWidth="2.5" fill="none" />
                    <ellipse data-move="mirror" cx="1090" cy="330" rx="21" ry="15" fill="#fff" opacity="0" />
                    <path d="M1080 350 l20 0 l-4 -6 l-12 0 z" fill="#8c6a2a" />
                </g>
                <Bottle x={1130} y={350} h={44} w={22} color="#4bd9a0" delay={-0.9} sub="0" />
            </g>

            <g className={shop.spider}>
                <line x1="128" y1="-120" x2="128" y2="60" stroke="#ddd5c6" strokeWidth="0.9" opacity="0.55" />
                <g className={shop.spider_legs}>
                    <path d="M124 64 l-7 -5 l-3 4 M124 67 l-8 0 l-2 5 M132 64 l7 -5 l3 4 M132 67 l8 0 l2 5 M125 70 l-6 4 l-1 5 M131 70 l6 4 l1 5" stroke="#1a1410" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
                </g>
                <ellipse cx="128" cy="68" rx="5" ry="6" fill="#1a1410" />
                <circle cx="128" cy="61" r="3.4" fill="#241a14" />
                <circle cx="126.8" cy="60.4" r="0.9" fill="#fff" opacity="0.75" />
                <circle cx="129.2" cy="60.4" r="0.9" fill="#fff" opacity="0.75" />
            </g>

            <rect x="0" y="0" width="1200" height="46" fill="url(#ws-beam)" />
            <path d="M0 12 L1200 14 M0 30 L1200 28" stroke="#2a190d" strokeWidth="1.5" opacity="0.6" />
            <rect x="0" y="40" width="1200" height="8" fill="#2a190d" />
            <rect x="0" y="0" width="42" height="575" fill="url(#ws-beam)" />
            <rect x="1158" y="0" width="42" height="575" fill="url(#ws-beam)" />
            <path d="M42 48 L150 48 L42 130 Z M1158 48 L1050 48 L1158 130 Z" fill="#3a2414" />
            <g stroke="#ddd5c6" strokeWidth="1" fill="none" opacity="0.28">
                <path d="M150 48 L42 130 M42 48 L118 98 M42 48 L84 122 M42 48 L136 70" />
                <path d="M70 48 Q66 62 42 66 M100 48 Q92 76 42 84 M128 48 Q116 90 42 104" />
                <path d="M1050 48 L1158 130 M1158 48 L1082 98 M1158 48 L1116 122 M1158 48 L1064 70" />
                <path d="M1130 48 Q1134 62 1158 66 M1100 48 Q1108 76 1158 84 M1072 48 Q1084 90 1158 104" />
            </g>
            {[60, 300, 520, 1140].map((x) => (
                <circle key={x} cx={x} cy="23" r="4" fill="#1d1109" />
            ))}
            <DecorBack theme={decor} />

            <g className={shop.hit} data-hit="herbs">
                <g className={shop.herbs_sway}>
                <g data-move="herbs" style={{ transformOrigin: "50% 0%" }}>
                    {[
                        [762, 76, "#6b8f4a"],
                        [792, 86, "#8a6fa8"],
                        [822, 72, "#7a9a5a"],
                    ].map(([x, len, color]) => (
                        <g key={x}>
                            <line x1={x} y1="48" x2={x} y2={len} stroke="#2a1a0e" strokeWidth="2" />
                            <path d={`M${x - 3} ${len} Q${x - 16} ${len + 22} ${x - 8} ${len + 40} Q${x} ${len + 30} ${x + 8} ${len + 40} Q${x + 16} ${len + 22} ${x + 3} ${len} Z`} fill={color} />
                            <path d={`M${x} ${len} L${x - 5} ${len + 34} M${x} ${len} L${x + 5} ${len + 34}`} stroke="#3a4a2a" strokeWidth="1.2" opacity="0.6" />
                            <rect x={x - 5} y={len - 3} width="10" height="6" rx="2" fill="#c9a877" />
                        </g>
                    ))}
                </g>
                </g>
            </g>

            <g className={shop.hit} data-hit="banner">
                <g className={shop.banner}>
                    <g data-move="banner" style={{ transformOrigin: "50% 0%" }}>
                        <line x1="884" y1="46" x2="894" y2="72" stroke="#2a1a0e" strokeWidth="3" />
                        <line x1="1136" y1="46" x2="1126" y2="72" stroke="#2a1a0e" strokeWidth="3" />
                        <rect x="866" y="70" width="288" height="50" rx="8" fill="url(#ws-wood)" stroke="#2a1a0e" strokeWidth="4" />
                        <rect x="875" y="78" width="270" height="34" rx="5" fill="none" stroke="#c99b4f" strokeWidth="1.5" opacity="0.7" />
                        <text x="1010" y="101" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="18" fontWeight="700" letterSpacing="1.2" fill="#f3d48a">
                            {SHOP_NAME.toUpperCase()}
                        </text>
                        <Star x={887} y={95} r={6} className={shop.banner_star} />
                        <Star x={1133} y={95} r={6} className={shop.banner_star} />
                    </g>
                </g>
            </g>

            <g className={shop.hit} data-hit="lantern">
                <g className={shop.lantern}>
                    <g data-move="lantern" style={{ transformOrigin: "50% 0%" }}>
                        <line x1="360" y1="46" x2="360" y2="118" stroke="#2a1a0e" strokeWidth="3" />
                        <g className={shop.lantern_light}>
                            <circle className={shop.lantern_glow} cx="360" cy="150" r="80" fill="url(#ws-lantern)" />
                        </g>
                        <path d="M340 122 L380 122 L374 112 L346 112 Z" fill="#2a1a0e" />
                        <rect x="342" y="122" width="36" height="50" rx="4" fill="#ffcf6a" opacity="0.85" />
                        <g className={shop.lantern_light}>
                            <rect className={shop.lantern_core} x="350" y="130" width="20" height="34" rx="6" fill="#fff3c4" />
                        </g>
                        <path d="M342 122 L342 172 M360 122 L360 172 M378 122 L378 172" stroke="#2a1a0e" strokeWidth="3" />
                        <path d="M338 172 L382 172 L376 182 L344 182 Z" fill="#2a1a0e" />
                    </g>
                </g>
                <g className={shop.moths} pointerEvents="none">
                    <g transform="translate(360 150) scale(1 0.5)">
                        {[0, 1].map((i) => (
                            <g key={i} className={shop.moth_orbit} style={{ animationDelay: `${-i * 2.6}s`, animationDirection: i ? "reverse" : "normal" }}>
                                <g transform={`translate(${i ? 46 : 58} 0) scale(1 2)`}>
                                    <g className={shop.moth}>
                                        <path d="M0 0 L-5 -4 L-6 1 Z M0 0 L5 -4 L6 1 Z" fill="#e8dcc0" opacity="0.85" />
                                        <ellipse rx="1" ry="2.4" fill="#6b5a44" />
                                    </g>
                                </g>
                            </g>
                        ))}
                    </g>
                </g>
            </g>

            <g className={shop.hit} data-hit="barrel">
                <g data-move="barrel" style={{ transformOrigin: "50% 100%" }}>
                    <path d="M48 470 Q40 530 48 590 L150 590 Q158 530 150 470 Z" fill="#6b4126" />
                    <path d="M62 474 Q56 530 62 588 M84 474 Q80 530 84 590 M114 474 Q118 530 114 590 M136 474 Q142 530 136 588" stroke="#55331d" strokeWidth="2" fill="none" />
                    <path d="M48 470 Q40 530 48 590" stroke="#3a2414" strokeWidth="3" fill="none" />
                    <path d="M150 470 Q158 530 150 590" stroke="#3a2414" strokeWidth="3" fill="none" />
                    <rect x="44" y="490" width="110" height="8" fill="#3d3d44" />
                    <rect x="44" y="560" width="110" height="8" fill="#3d3d44" />
                    <ellipse cx="99" cy="470" rx="51" ry="11" fill="#7a4b2a" stroke="#3a2414" strokeWidth="3" />
                    <path d="M70 470 l8 -40 l4 0 l-6 40 z M100 470 l14 -52 l4 1 l-12 51 z M86 470 l-4 -46 l4 -1 l4 47 z" fill="#8a6a3e" />
                    <path d="M78 430 l6 -14 l4 14 z M114 418 l9 -12 l1 14 z M80 424 l2 -14 l5 13 z" fill="#c9c9cf" />
                    <path d="M72 432 l14 -2 M108 420 l14 1" stroke="#e8c36a" strokeWidth="3" strokeLinecap="round" />
                </g>
            </g>

            <g className={shop.hit} data-hit="chest">
                <g data-move="chest" style={{ transformOrigin: "50% 100%" }}>
                    <g className={shop.chest_lid_open}>
                        <path d="M1052 524 L1060 482 Q1113 470 1166 482 L1174 524 Z" fill="#4a2814" stroke="#2a1a0e" strokeWidth="3" />
                        <path d="M1064 522 L1069 484 L1077 483 L1073 522 Z M1153 522 L1149 483 L1157 484 L1162 522 Z" fill="#3d3d44" />
                        <path d="M1070 500 Q1113 492 1156 500" stroke="#5a3218" strokeWidth="2" fill="none" />
                    </g>
                    <g className={shop.chest_inside}>
                        <path className={shop.chest_rays} d="M1113 522 L1070 452 L1088 448 Z M1113 522 L1106 442 L1122 442 Z M1113 522 L1140 448 L1158 452 Z" fill="#ffe39a" />
                        <ellipse cx="1113" cy="520" rx="70" ry="46" fill="url(#ws-chest-light)" />
                        <path d="M1078 522 C 1084 506, 1092 494, 1100 486 C 1104 482, 1110 480, 1114 482 C 1110 488, 1108 496, 1110 506 C 1114 512, 1118 518, 1120 522 Z" fill="#3b2f8f" />
                        <path d="M1080 518 L1118 518 L1119 522 L1079 522 Z" fill="#e8c36a" />
                        <Star x={1136} y={514} r={8} className={shop.coin} />
                        <Star x={1152} y={518} r={7} className={shop.coin} />
                        <circle cx="1068" cy="516" r="6" fill="#4c4850" />
                        <path d="M1064 512 l1 -6 l4 4 z M1070 510 l4 -5 l1 6 z" fill="#4c4850" />
                    </g>
                    <rect x="1048" y="522" width="130" height="68" rx="6" fill="#6b3a1f" stroke="#2a1a0e" strokeWidth="3" />
                    <path d="M1052 540 L1174 540 M1052 566 L1174 566" stroke="#55301a" strokeWidth="2" />
                    <rect x="1060" y="522" width="10" height="68" fill="#3d3d44" />
                    <rect x="1156" y="522" width="10" height="68" fill="#3d3d44" />
                    <circle cx="1065" cy="530" r="2.5" fill="#8a8a96" />
                    <circle cx="1161" cy="530" r="2.5" fill="#8a8a96" />
                    <circle cx="1065" cy="575" r="2.5" fill="#8a8a96" />
                    <circle cx="1161" cy="575" r="2.5" fill="#8a8a96" />
                    <rect x="1102" y="528" width="22" height="26" rx="3" fill="url(#ws-gold)" />
                    <circle className={shop.keyhole_glow} cx="1113" cy="542" r="12" fill="url(#ws-chest-light)" />
                    <circle cx="1113" cy="539" r="3.5" fill="#2a1a0e" />
                    <rect x="1111.5" y="539" width="3" height="8" fill="#2a1a0e" />
                    <g className={shop.chest_lid}>
                        <path d="M1048 524 Q1113 478 1178 524 Z" fill="#7a4626" stroke="#2a1a0e" strokeWidth="3" />
                        <path d="M1060 520 L1060 506 Q1065 503 1070 501 L1070 520 Z M1156 501 Q1161 503 1166 506 L1166 520 L1156 520 Z" fill="#3d3d44" />
                        <rect x="1048" y="519" width="130" height="6" rx="2" fill="#55301a" />
                    </g>
                </g>
            </g>

            <rect x="0" y="575" width="1200" height="100" fill="url(#ws-floor)" />
            {[600, 625, 652].map((y) => (
                <line key={y} x1="0" y1={y} x2="1200" y2={y} stroke="#24160c" strokeWidth="2" opacity="0.7" />
            ))}

            <g className={shop.aura}>
                <ellipse className={shop.aura_glow} cx="600" cy="290" rx="190" ry="230" fill="url(#ws-aura)" />
                <g className={shop.rune_ring}>
                    <circle cx="600" cy="250" r="138" fill="none" stroke="#e8c36a" strokeWidth="1.6" strokeDasharray="3 9" opacity="0.55" />
                    <circle cx="600" cy="250" r="124" fill="none" stroke="#c4a3ff" strokeWidth="1" opacity="0.45" />
                    {runes.map((a, i) => (
                        <path
                            key={i}
                            d={i % 3 === 0 ? `M${600 + Math.cos(a) * 131 - 4} ${250 + Math.sin(a) * 131} l4 -6 l4 6 z` : i % 3 === 1 ? `M${600 + Math.cos(a) * 131 - 3} ${250 + Math.sin(a) * 131 - 3} l6 6 M${600 + Math.cos(a) * 131 + 3} ${250 + Math.sin(a) * 131 - 3} l-6 6` : `M${600 + Math.cos(a) * 131} ${250 + Math.sin(a) * 131 - 4} l0 8`}
                            stroke="#e8c36a"
                            strokeWidth="1.6"
                            fill="none"
                            opacity="0.7"
                        />
                    ))}
                </g>
                {sparkles.map((s, i) => (
                    <Star key={i} x={s.x} y={s.y} r={i % 2 ? 4 : 5.5} className={shop.sparkle} />
                ))}
            </g>

            <g className={shop.hit} data-hit="staff">
                <g data-move="staff" style={{ transformOrigin: "50% 50%" }}>
                    <circle className={shop.staff_glow} cx="430" cy="222" r="40" fill="url(#ws-staff)" />
                </g>
                <circle className={shop.staff_dark_glow} cx="430" cy="222" r="140" fill="url(#ws-staff)" />
                <path d="M444 472 L431 246" stroke="#5a3820" strokeWidth="8" strokeLinecap="round" />
                <path d="M444 472 L431 246" stroke="#7a4e2c" strokeWidth="3" strokeLinecap="round" />
                <path d="M436 330 q-6 4 -2 10 M439 390 q6 4 2 10" stroke="#4a2c18" strokeWidth="3" fill="none" />
                {[0, 1, 2, 3].map((i) => (
                    <circle key={i} className={shop.staff_dust} style={{ animationDelay: `${-i * 0.9}s` }} cx={424 + i * 4} cy="214" r={1.4 + (i % 2) * 0.6} fill="#d8f6ff" />
                ))}
                <path d="M431 248 Q416 240 418 222 Q420 206 430 198 M431 248 Q446 240 443 222 Q441 208 432 200" stroke="#5a3820" strokeWidth="4" fill="none" strokeLinecap="round" />
                <polygon points="430,200 442,222 430,242 418,222" fill="url(#ws-crystal)" />
                <path d="M430 200 L430 242 M418 222 L442 222" stroke="#e0fbff" strokeWidth="1" opacity="0.6" />
                <circle className={shop.crystal_glint} cx="425" cy="214" r="2.5" fill="#fff" />
                <rect x="412" y="196" width="40" height="280" fill="transparent" />
            </g>

            <g className={shop.keeper} data-hit="wendel">
                <g className={shop.breathe}>
                    <path className={shop.robe_dark} d="M520 322 Q508 272 534 246 L560 304 Z M680 322 Q692 272 666 246 L640 304 Z" />
                    <path d="M534 246 L560 304 M666 246 L640 304" stroke="#e8c36a" strokeWidth="2.5" fill="none" />
                    <path className={shop.robe} d="M462 470 L472 380 Q484 330 540 316 L660 316 Q716 330 728 380 L738 470 Z" />
                    <path className={shop.robe_dark} d="M462 470 L472 380 Q478 356 494 342 L500 470 Z M738 470 L728 380 Q722 356 706 342 L700 470 Z" />
                    <path d="M600 330 L600 470" stroke="#e8c36a" strokeWidth="3" />
                    <path className={shop.robe_dark} d="M484 346 Q540 302 600 318 Q660 302 716 346 Q700 374 660 370 Q600 386 540 370 Q500 374 484 346 Z" />
                    <path d="M484 346 Q500 374 540 370 Q600 386 660 370 Q700 374 716 346" stroke="#e8c36a" strokeWidth="3" fill="none" />
                    <Star x={512} y={402} r={6} className={shop.robe_star} />
                    <Star x={694} y={392} r={5} className={shop.robe_star} />
                    <Star x={530} y={440} r={4} className={shop.robe_star} />
                    <Star x={680} y={436} r={6} className={shop.robe_star} />
                    <path d="M708 418 a9 9 0 1 0 6 -14 a7 7 0 1 1 -6 14 z" fill="#e8c36a" opacity="0.85" />
                    <rect x="470" y="446" width="260" height="14" fill="#5a1f3e" />
                    <rect x="470" y="446" width="260" height="3" fill="#7a2f58" />

                    <g className={shop.arm_left}>
                        <path className={shop.robe} d="M486 348 Q452 396 448 466 L522 466 Q512 410 524 362 Z" />
                        <path className={shop.robe_dark} d="M486 348 Q462 386 456 430 L470 432 Q474 392 496 360 Z" />
                        <path d="M448 452 L522 452 L522 466 L448 466 Z" fill="#e8c36a" />
                        <circle cx="486" cy="466" r="15" fill="#efc29a" />
                        <circle cx="478" cy="470" r="3.5" fill="#7dd3fc" stroke="#e8c36a" strokeWidth="1.5" />
                    </g>

                    <g className={shop.head}>
                        <g className={shop.head_move}>
                            <rect x="584" y="282" width="32" height="40" fill="#e0ad86" />
                            <ellipse cx="541" cy="240" rx="11" ry="16" fill="#efc29a" />
                            <ellipse cx="659" cy="240" rx="11" ry="16" fill="#efc29a" />
                            <ellipse cx="600" cy="230" rx="58" ry="64" fill="#f2c7a1" />
                            <path d="M542 196 Q528 240 548 290 Q544 250 556 226 Z M658 196 Q672 240 652 290 Q656 250 644 226 Z" fill="#ebe7df" />
                            <ellipse cx="564" cy="262" rx="12" ry="7" fill="#e8907e" opacity="0.4" />
                            <ellipse cx="636" cy="262" rx="12" ry="7" fill="#e8907e" opacity="0.4" />
                            <g className={shop.beard} data-hit="beard">
                                <path d="M548 248 C536 300, 548 360, 572 410 C584 436, 594 452, 600 466 C606 452, 616 436, 628 410 C652 360, 664 300, 652 248 C632 282, 568 282, 548 248 Z" fill="#f1ede6" />
                                <path d="M572 300 Q584 350 596 420 M628 300 Q616 350 604 420 M560 290 Q566 330 580 370 M640 290 Q634 330 620 370 M600 300 L600 440" stroke="#d6d0c4" strokeWidth="2.5" fill="none" />
                                <rect x="588" y="396" width="24" height="11" rx="4" fill="url(#ws-gold)" />
                                <path d="M590 401 L610 401" stroke="#a87a22" strokeWidth="1.5" />
                            </g>
                            <ellipse className={shop.mouth} cx="600" cy="290" rx="12" ry="7" fill="#5a2424" />
                            <path d="M600 272 Q584 268 568 278 Q556 286 548 276 Q560 262 584 264 Q594 264 600 270 Q606 264 616 264 Q640 262 652 276 Q644 286 632 278 Q616 268 600 272 Z" fill="#f7f4ee" />
                            <ellipse cx="600" cy="252" rx="13" ry="16" fill="#e7a982" />
                            <g className={shop.eyes}>
                                <circle cx="577" cy="226" r="6.5" fill="#2a1a12" />
                                <circle cx="623" cy="226" r="6.5" fill="#2a1a12" />
                                <circle cx="579" cy="223.5" r="2" fill="#fff" />
                                <circle cx="625" cy="223.5" r="2" fill="#fff" />
                            </g>
                            <g className={shop.sleep_eyes}>
                                <path d="M569 227 Q577 232 585 227 M615 227 Q623 232 631 227" stroke="#2a1a12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                            </g>
                            <g className={shop.brows}>
                                <path d="M556 210 Q568 194 594 204 Q576 202 560 216 Z" fill="#f1ede6" />
                                <path d="M644 210 Q632 194 606 204 Q624 202 640 216 Z" fill="#f1ede6" />
                                <path d="M556 210 L548 206 M644 210 L652 206" stroke="#f1ede6" strokeWidth="3" strokeLinecap="round" />
                            </g>
                            <path d="M561 228 A16 14 0 0 0 593 228 Z" fill="#fff" fillOpacity="0.14" stroke="#c99a3a" strokeWidth="3" strokeLinejoin="round" />
                            <path d="M607 228 A16 14 0 0 0 639 228 Z" fill="#fff" fillOpacity="0.14" stroke="#c99a3a" strokeWidth="3" strokeLinejoin="round" />
                            <path d="M593 229 Q600 224 607 229 M561 228 L546 222 M639 228 L654 222" stroke="#c99a3a" strokeWidth="2.5" fill="none" />
                            <circle className={shop.lens_glint} cx="586" cy="233" r="2" fill="#fff" />
                            <g className={shop.cap} data-hit="hat">
                                <path className={shop.hat_fill} d="M530 184 C 548 150, 572 112, 598 82 C 610 68, 626 62, 640 64 C 646 100, 656 150, 672 184 Z" />
                                <path className={shop.hat_dark} d="M598 82 C 610 68, 626 62, 640 64 C 642 90, 646 120, 652 150 C 640 120, 620 96, 598 82 Z" />
                                <path d="M534 176 C 580 164, 624 164, 668 176 L 671 186 C 626 174, 578 174, 531 186 Z" fill="url(#ws-gold)" />
                                <path d="M594 152 a11 11 0 1 0 8 -18 a8.5 8.5 0 1 1 -8 18 z" fill="#ffe39a" />
                                <Star x={566} y={146} r={5} className={shop.hat_star} />
                                <Star x={628} y={110} r={4} className={shop.hat_star} />
                                <Star x={644} y={156} r={4.5} className={shop.hat_star} />
                                <g className={shop.cap_tail}>
                                    <path className={shop.hat_fill} d="M626 64 C 650 60, 676 76, 694 104 C 700 114, 704 122, 706 128 C 694 116, 676 104, 652 104 C 646 92, 640 78, 626 64 Z" />
                                    <Star x={706} y={132} r={7} className={shop.tip_star} />
                                </g>
                                <ellipse className={shop.hat_dark} cx="600" cy="186" rx="98" ry="13" />
                                <ellipse className={shop.hat_fill} cx="600" cy="183" rx="92" ry="9" />
                            </g>
                        </g>
                    </g>

                    <g className={shop.arm_right}>
                        <path className={shop.robe} d="M714 348 Q748 396 752 466 L678 466 Q688 410 676 362 Z" />
                        <path className={shop.robe_dark} d="M714 348 Q738 386 744 430 L730 432 Q726 392 704 360 Z" />
                        <path d="M752 452 L678 452 L678 466 L752 466 Z" fill="#e8c36a" />
                        <circle cx="714" cy="466" r="15" fill="#efc29a" />
                    </g>
                </g>
                <g className={shop.sleep_z}>
                    <text className={shop.zzz} x="676" y="150" fontFamily="Georgia, serif" fontSize="22" fontWeight="700" fill="#e9e2f5">
                        Z
                    </text>
                    <text className={shop.zzz} style={{ animationDelay: "-0.9s" }} x="700" y="126" fontFamily="Georgia, serif" fontSize="16" fontWeight="700" fill="#e9e2f5">
                        z
                    </text>
                    <text className={shop.zzz} style={{ animationDelay: "-1.8s" }} x="716" y="108" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#e9e2f5">
                        z
                    </text>
                </g>
            </g>

            <g>
                <rect x="160" y="458" width="880" height="24" rx="6" fill="#9a6438" />
                <rect x="160" y="458" width="880" height="7" rx="3" fill="#b87a47" />
                <path d="M170 470 Q400 466 600 471 T1030 469" stroke="#7a4a28" strokeWidth="1.5" fill="none" opacity="0.6" />
                <rect x="170" y="482" width="860" height="160" fill="url(#ws-counter)" />
                {[290, 410, 530, 650, 790, 910].map((x) => (
                    <line key={x} x1={x} y1="482" x2={x} y2="642" stroke="#3a2010" strokeWidth="3" opacity="0.6" />
                ))}
                <rect x="170" y="498" width="860" height="10" fill="#3d3d44" opacity="0.85" />
                <rect x="170" y="612" width="860" height="10" fill="#3d3d44" opacity="0.85" />
                {[190, 1010].map((x) => (
                    <g key={x}>
                        <circle cx={x} cy="503" r="4" fill="#7b7b86" />
                        <circle cx={x} cy="617" r="4" fill="#7b7b86" />
                    </g>
                ))}
            </g>

            <g className={shop.hit} data-hit="scale">
                <rect x="318" y="452" width="64" height="9" rx="3" fill="#6b4a1f" />
                <rect x="346" y="372" width="8" height="82" fill="url(#ws-gold)" />
                <circle cx="350" cy="370" r="7" fill="url(#ws-gold)" />
                <g data-scale="1" className={shop.scale_beam}>
                    <g data-move="scale" style={{ transformOrigin: "50% 6%" }}>
                        <rect x="292" y="366" width="116" height="7" rx="3" fill="url(#ws-gold)" />
                        <g className={shop.pan_left}>
                            <line x1="298" y1="370" x2="286" y2="416" stroke="#b8862b" strokeWidth="1.5" />
                            <line x1="298" y1="370" x2="310" y2="416" stroke="#b8862b" strokeWidth="1.5" />
                            <path d="M278 416 L318 416 Q314 430 298 430 Q282 430 278 416 Z" fill="url(#ws-gold)" />
                            <Star x={298} y={410} r={7} className={shop.pan_star} />
                        </g>
                        <g className={shop.pan_right}>
                            <line x1="402" y1="370" x2="390" y2="416" stroke="#b8862b" strokeWidth="1.5" />
                            <line x1="402" y1="370" x2="414" y2="416" stroke="#b8862b" strokeWidth="1.5" />
                            <path d="M382 416 L422 416 Q418 430 402 430 Q386 430 382 416 Z" fill="url(#ws-gold)" />
                            <circle cx="402" cy="410" r="6" fill="#8fb4ff" />
                        </g>
                    </g>
                </g>
            </g>

            <g className={shop.hit} data-hit="coins">
                <g data-move="coins" style={{ transformOrigin: "50% 100%" }}>
                    {[
                        [440, 455],
                        [458, 455],
                        [449, 444],
                        [476, 456],
                        [466, 446],
                        [458, 433],
                    ].map(([x, y], i) => (
                        <Star key={i} x={x} y={y} r={9} className={shop.coin} />
                    ))}
                    <circle className={shop.coin_glint} cx="452" cy="436" r="3" fill="#fff" />
                </g>
            </g>

            <g className={shop.hit} data-hit="ledger">
                <g data-move="ledger" style={{ transformOrigin: "50% 100%" }}>
                    <path d="M752 458 L800 446 L848 458 L848 462 L752 462 Z" fill="#5a2f1a" />
                    <path d="M756 456 L800 440 L800 456 Z" fill="#f4e9cc" />
                    <path d="M844 456 L800 440 L800 456 Z" fill="#efe2c0" />
                    <path d="M766 452 L792 444 M768 448 L790 441 M810 444 L836 452 M810 441 L834 448" stroke="#9c8a66" strokeWidth="1.2" />
                    <path className={shop.ledger_page} d="M844 456 L800 440 L800 456 Z" fill="#f7eed6" />
                    <path d="M800 440 L800 470" stroke="#b0303a" strokeWidth="3" />
                </g>
                <g className={shop.quill}>
                    <path d="M826 446 Q850 400 876 384 Q860 414 832 448 Z" fill="#f7f4ee" />
                    <line x1="828" y1="450" x2="872" y2="388" stroke="#c9c3b5" strokeWidth="1.2" />
                </g>
                <rect x="866" y="444" width="16" height="14" rx="3" fill="#24242c" />
            </g>

            <Candle x={228} y={460} h={40} sub="0" />
            <Candle x={256} y={460} h={26} delay={-0.4} sub="1" />
            <Candle x={895} y={460} h={32} delay={-0.8} sub="2" />

            <g className={shop.hit} data-hit="cat">
                <g className={shop.cat}>
                    <g className={shop.cat_body}>
                        <path d="M930 458 Q928 420 975 418 Q1022 418 1024 458 Z" fill="#3d3a3f" />
                        <path d="M950 458 Q960 440 980 442 Q1000 442 1008 458 Z" fill="#4c4850" />
                    </g>
                    <g className={shop.cat_head}>
                        <g data-move="cat" style={{ transformOrigin: "50% 100%" }}>
                            <circle cx="1018" cy="440" r="17" fill="#3d3a3f" />
                            <path d="M1005 430 L1006 414 L1016 426 Z" fill="#3d3a3f" />
                            <path d="M1009 427 L1009 419 L1014 425 Z" fill="#d98a9a" />
                            <g className={shop.cat_ear}>
                                <path d="M1022 425 L1032 413 L1034 430 Z" fill="#3d3a3f" />
                                <path d="M1025 424 L1030 418 L1031 427 Z" fill="#d98a9a" />
                            </g>
                            <g data-cat-closed="1">
                                <path d="M1009 441 Q1013 444 1017 441 M1021 441 Q1025 444 1029 441" stroke="#a8a1ab" strokeWidth="1.8" fill="none" />
                            </g>
                            <g data-cat-open="1" opacity="0">
                                <ellipse cx="1013" cy="440" rx="3.4" ry="4" fill="#c8e66a" />
                                <ellipse cx="1025" cy="440" rx="3.4" ry="4" fill="#c8e66a" />
                                <ellipse cx="1013" cy="440" rx="1.2" ry="3.4" fill="#1a1a1a" />
                                <ellipse cx="1025" cy="440" rx="1.2" ry="3.4" fill="#1a1a1a" />
                            </g>
                            <circle cx="1019" cy="448" r="1.8" fill="#d98a9a" />
                            <path d="M1006 448 L996 446 M1006 451 L996 452 M1032 448 L1042 446 M1032 451 L1042 452" stroke="#8a838c" strokeWidth="1" />
                            {CAT_HAT_THEMES.includes(decor) ? (
                                <g transform="translate(1018 445) rotate(-6) scale(0.4)">
                                    <HatArt />
                                </g>
                            ) : null}
                        </g>
                    </g>
                    <g className={shop.cat_tail}>
                        <path d="M932 452 Q904 452 908 432 Q912 420 922 426" stroke="#3d3a3f" strokeWidth="8" strokeLinecap="round" fill="none" />
                    </g>
                    <text className={shop.zzz} x="1036" y="410" fontFamily="Georgia, serif" fontSize="15" fontWeight="700" fill="#e9e2f5">
                        z
                    </text>
                    <text className={shop.zzz} style={{ animationDelay: "-1.3s" }} x="1046" y="398" fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill="#e9e2f5">
                        z
                    </text>
                </g>
            </g>

            <DecorFront theme={decor} />
            <rect className={shop.dark} x="0" y="0" width="1200" height="675" fill="#06040c" pointerEvents="none" />
            <rect x="0" y="0" width="1200" height="675" fill="url(#ws-room)" pointerEvents="none" />
        </svg>
    );
});

function TradeModal({ kind, own, free, onClose, onTrade }) {
    const options = Object.keys(PAGES).map((key) => ({ key, have: free[key], ok: kind === "sell" || free[key] > 0 }));
    const start = kind === "buy" ? [...options].sort((a, b) => b.have - a.have)[0].key : free.special >= free.gambling ? "special" : "gambling";
    const [pageKey, setPageKey] = useState(start);
    const max = Math.max(0, kind === "buy" ? free[pageKey] : own);
    const [amount, setAmount] = useState(1);
    const value = Math.min(Math.max(1, amount), Math.max(1, max));
    const target = PAGES[pageKey];

    return (
        <Motion.div className={shop.modal_back} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={onClose} data-key-blocker>
            <Motion.div
                className={shop.modal}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
            >
                <span className={shop.modal_kicker}>{kind === "buy" ? "Buy Showman points" : "Sell Showman points"}</span>
                <h3 className={shop.modal_title}>{kind === "buy" ? "Which skill points do you want to give?" : "Which skill points do you want to get?"}</h3>
                <div className={shop.choices}>
                    {options.map((option) => (
                        <button
                            key={option.key}
                            type="button"
                            className={`${shop.choice} ${pageKey === option.key ? shop.choice_on : ""}`}
                            disabled={!option.ok}
                            onClick={() => {
                                setPageKey(option.key);
                                setAmount(1);
                            }}
                        >
                            <b>{PAGES[option.key].label}</b>
                            <span>{plural(option.have, "skill point")} free</span>
                        </button>
                    ))}
                </div>
                <div className={shop.amount}>
                    <button type="button" className={shop.step} disabled={value <= 1} onClick={() => setAmount(value - 1)} aria-label="One less">
                        −
                    </button>
                    <span className={shop.amount_value}>{value.toLocaleString("en-US")}</span>
                    <button type="button" className={shop.step} disabled={value >= max} onClick={() => setAmount(value + 1)} aria-label="One more">
                        +
                    </button>
                    <button type="button" className={shop.step_max} disabled={value >= max} onClick={() => setAmount(max)}>
                        Max
                    </button>
                </div>
                <p className={shop.modal_text}>
                    {kind === "buy"
                        ? `You give ${plural(value, `${target.label} skill point`)} and get ${plural(value, "Showman point")}.`
                        : `You give ${plural(value, "Showman point")} and get ${plural(value, `${target.label} skill point`)}.`}
                </p>
                <div className={page.restart_buttons}>
                    <button type="button" className={shop.plank} onClick={onClose}>
                        Cancel
                    </button>
                    <button type="button" className={shop.plank} data-tone="brass" disabled={max < 1} onClick={() => onTrade(pageKey, value)}>
                        {kind === "buy" ? "Buy" : "Sell"}
                    </button>
                </div>
            </Motion.div>
        </Motion.div>
    );
}

function BoosterShelf({ progress, free, onClose, onBuy }) {
    return (
        <Motion.div className={shop.modal_back} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={onClose} data-key-blocker>
            <Motion.div
                className={`${shop.modal} ${shop.shelf}`}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
            >
                <span className={shop.modal_kicker}>Booster shelf</span>
                <h3 className={shop.modal_title}>Gambling Page boosters</h3>
                <p className={shop.modal_text}>Paid once with Gambling Page skill points, then yours to put in any of your three booster slots. You have {plural(free.gambling, "Gambling Page skill point")} free.</p>
                <div className={shop.shelf_rows}>
                    {UNLOCKABLE_BOOSTERS.map((key) => {
                        const b = BOOSTERS[key];
                        const status = gBoosterStatus(progress, key, free.gambling);
                        const note = status.owned ? "On your Gambling Page" : status.reason === "level" ? `Opens at Level ${b.unlock.level.toLocaleString("en-US")} · ${plural(b.unlock.cost, "skill point")}` : plural(b.unlock.cost, "skill point");
                        return (
                            <div key={key} className={shop.shelf_row} data-owned={status.owned || undefined} data-shut={status.reason === "level" || undefined}>
                                <span className={shop.shelf_icon}>{b.icon}</span>
                                <span className={shop.shelf_text}>
                                    <b>{b.label}</b>
                                    <small>{b.text}</small>
                                    <em>{note}</em>
                                </span>
                                <button type="button" className={shop.plank} data-tone="brass" disabled={!status.can} onClick={() => onBuy(key)}>
                                    {status.owned ? "Owned" : "Buy"}
                                </button>
                            </div>
                        );
                    })}
                </div>
                <div className={page.restart_buttons}>
                    <button type="button" className={shop.plank} onClick={onClose}>
                        Close
                    </button>
                </div>
            </Motion.div>
        </Motion.div>
    );
}

const SPARK_GLYPH = { heart: "♥", star: "★", sparkle: "✦", knock: "knock", hoo: "Hoo!", smoke: "", note: "♪" };

export function ShowmanShop(props) {
    const { progress, line, onClose } = props;
    const Counter = props.Counter;
    const svgRef = useRef(null);
    const [modal, setModal] = useState(null);
    const [burst, setBurst] = useState(null);
    const [utter, setUtter] = useState(() => ({ id: line.id, text: line.text, key: 0, gesture: gestureOf(line.id), first: true }));
    const [sky] = useState(() => skyOf(new Date().getHours()));
    const festive = useFestive();
    const season = festive.season;
    const decor = festive.look ? festive.theme : null;
    const decorRef = useRef(decor);
    decorRef.current = decor;
    const [flags, setFlags] = useState({ dark: false, owl: false, tint: false, asleep: false });
    const [sparks, setSparks] = useState([]);
    const [toast, setToast] = useState(null);
    const own = showmanPointsOf(progress).free;
    const free = { special: Math.max(0, pointsOf(progress).free), gambling: Math.max(0, gPointsOf(progress).free) };
    const eggs = showmanOf(progress).shop.eggs;
    const found = EGGS.filter((egg) => eggs[egg.id]).length;
    const chest = showmanOf(progress).chest;
    const chestState = chestStateOf(chest);
    const partCount = CHEST_PARTS.filter((part) => chest.parts[part]).length;
    const keyShown = !!(chest.told || partCount || chest.opened);
    const modalRef = useRef(null);
    modalRef.current = modal;
    const progressRef = useRef(progress);
    progressRef.current = progress;
    const flagsRef = useRef(flags);
    flagsRef.current = flags;
    const keyRef = useRef(0);
    const giveShopPartRef = useRef(null);
    const sparkRef = useRef(0);
    const visitRef = useRef(null);
    if (!visitRef.current) {
        const now = Date.now();
        visitRef.current = { counts: {}, potions: {}, clicks: [], openedAt: now, quietAt: now, spamUntil: 0, sleptAt: 0, typed: "", eggsNow: {} };
    }

    useEffect(() => lockPageScroll(), []);

    const recordedRef = useRef(false);
    const pendingRef = useRef(null);
    useEffect(() => {
        const record = () => {
            if (recordedRef.current) return;
            recordedRef.current = true;
            progressRecordShopVisit(line);
        };
        clearTimeout(pendingRef.current);
        const id = setTimeout(record, 1200);
        return () => {
            clearTimeout(id);
            pendingRef.current = setTimeout(record, 400);
        };
    }, [line]);

    useEffect(() => () => setTimeout(progressFlushShopPrizes, 450), []);

    const playGesture = useCallback((name) => {
        const svg = svgRef.current;
        const list = GESTURES[name];
        if (!svg || !list) return;
        list.forEach(([part, frames, duration]) => {
            svg.querySelector(`.${shop[part]}`)?.animate(
                frames.map((frame) => ({ easing: "ease-in-out", ...frame })),
                { duration }
            );
        });
    }, []);

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return undefined;
        const delay = utter.first ? FIRST_DELAY : NEXT_DELAY;
        const timers = [];
        if (utter.talk !== false) {
            svg.setAttribute("data-talk", "");
            timers.push(setTimeout(() => svg.removeAttribute("data-talk"), delay + utter.text.length * CHAR_MS));
        } else {
            svg.removeAttribute("data-talk");
        }
        if (utter.gesture) timers.push(setTimeout(() => playGesture(utter.gesture), utter.first ? 450 : 120));
        return () => timers.forEach(clearTimeout);
    }, [utter, playGesture]);

    const say = useCallback((entry, extra = {}) => {
        if (!entry) return;
        visitRef.current.quietAt = Date.now();
        keyRef.current += 1;
        setUtter({ id: entry.id, text: entry.text, key: keyRef.current, gesture: extra.gesture === undefined ? entry.gesture : extra.gesture, talk: extra.talk, first: false });
    }, []);

    const spawn = useCallback((kind, spot, count = 5) => {
        const [x, y] = spot;
        const id = ++sparkRef.current;
        const items = Array.from({ length: count }, (_, i) => ({ key: `${id}-${i}`, kind, x, y, dx: (i - (count - 1) / 2) * (kind === "knock" || kind === "hoo" ? 26 : 16), delay: i * 70 }));
        setSparks((list) => [...list, ...items]);
        setTimeout(() => setSparks((list) => list.filter((item) => !item.key.startsWith(`${id}-`))), 1700 + count * 70);
    }, []);

    const move = useCallback((target, sub, motion, composite) => {
        const svg = svgRef.current;
        const spec = MOTIONS[motion];
        if (!svg || !spec) return;
        const selector = sub != null ? `[data-move="${target}"][data-sub="${sub}"]` : `[data-move="${target}"]`;
        const el = target === "beard" ? svg.querySelector(`.${shop.beard}`) : target === "hat" ? svg.querySelector(`.${shop.cap}`) : svg.querySelector(selector);
        el?.animate(spec[0], { duration: spec[1], easing: "ease-out", composite: composite ? "add" : "replace" });
    }, []);

    const partTimer = useRef(null);
    const prize = useCallback(
        (id) => {
            const egg = progressShopEgg(id);
            if (!egg) return false;
            visitRef.current.eggsNow[id] = true;
            const state = showmanOf(progressRef.current);
            const count = EGGS.filter((item) => state.shop.eggs[item.id]).length + (state.shop.eggs[id] ? 0 : 1);
            if (!state.chest.parts.shop && count >= SHOP_PART_AT) {
                clearTimeout(partTimer.current);
                const attempt = () => {
                    if (modalRef.current || Date.now() - visitRef.current.quietAt < 4500) partTimer.current = setTimeout(attempt, 1500);
                    else giveShopPartRef.current?.();
                };
                partTimer.current = setTimeout(attempt, 6000);
            }
            setToast({ key: Date.now(), kicker: "Secret found", name: egg.name, text: prizeText(egg.prize) });
            spawn("star", [600, 120], 7);
            return true;
        },
        [spawn]
    );

    const has = (id) => !!showmanOf(progressRef.current).shop.eggs[id];
    useEffect(() => () => clearTimeout(partTimer.current), []);

    const giveShopPart = useCallback(() => {
        const state = showmanOf(progressRef.current);
        const owned = CHEST_PARTS.filter((part) => state.chest.parts[part]).length;
        if (state.chest.parts.shop || state.chest.opened) return false;
        if (!progressChestPart("shop")) return false;
        progressChestTold();
        spawn("sparkle", SPOTS.wendel, 6);
        setToast({ key: Date.now(), kicker: "Key piece", name: "Wendel's piece", text: `${owned + 1} / ${CHEST_PARTS.length} pieces` });
        say(talk("chestShopGive"));
        return true;
    }, [say, spawn]);
    giveShopPartRef.current = giveShopPart;

    const openChest = useCallback(() => {
        if (!progressOpenChest()) return false;
        const svg = svgRef.current;
        svg?.querySelector(`.${shop.chest_lid_open}`)?.animate([{ transform: "scaleY(0.2)", opacity: 0 }, { transform: "scaleY(1.08)", opacity: 1, offset: 0.6 }, { transform: "scaleY(1)", opacity: 1 }], { duration: 700, easing: "ease-out" });
        svg?.querySelector(`.${shop.chest_inside}`)?.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 900, easing: "ease-out" });
        move("chest", null, "hop", false);
        spawn("star", SPOTS.chest, 9);
        setTimeout(() => spawn("sparkle", SPOTS.chest, 7), 380);
        setToast({ key: Date.now(), kicker: "Treasure found", name: "Wendel's chest", text: `${CHEST_SET.map((item) => item.name).join(", ")} + ${CHEST_POINTS} Showman points` });
        say(talk("chestOpen"));
        return true;
    }, [move, say, spawn]);

    const onHitRef = useRef(null);
    onHitRef.current = (target, sub, at) => {
        const v = visitRef.current;
        const now = Date.now();
        if (modalRef.current) return;
        if (flagsRef.current.asleep) {
            setFlags((f) => ({ ...f, asleep: false }));
            const napped = now - v.openedAt >= SLEEP_AFTER;
            if (napped && !has("patience") && prize("patience")) say(talk("patienceFound"));
            else say(talk("wake"));
            return;
        }
        const motion = HIT_MOTION[target];
        if (target === "cat") {
            move("cat", null, "hop", false);
            const svg = svgRef.current;
            svg?.querySelector("[data-cat-open]")?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2600 });
            svg?.querySelector("[data-cat-closed]")?.animate([{ opacity: 1 }, { opacity: 0, offset: 0.1 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: 2600 });
            spawn("heart", SPOTS.cat, 3);
        } else if (target === "window") {
            spawn("knock", SPOTS.window, 1);
            svgRef.current?.querySelector('[data-move="window"]')?.animate(MOTIONS.knock[0], { duration: MOTIONS.knock[1], easing: "ease-out" });
        } else if (target === "decor") {
            const group = svgRef.current?.querySelector(`[data-hit="decor"][data-sub="${sub}"]`);
            if (sub === "garland") {
                tugGarland(svgRef.current, at?.[0] ?? 500);
            } else if (sub === "hanging" || sub === "shelf") {
                const from = at?.[0] ?? 500;
                group?.querySelectorAll(`.${shop.dangle}, .${shop.bat}`).forEach((el) => {
                    const box = el.getBBox();
                    const near = Math.abs(box.x + box.width / 2 - from) < 60;
                    el.animate(MOTIONS.dangle[0], { duration: MOTIONS.dangle[1], delay: near ? 0 : 140, composite: "add" });
                });
                group?.querySelectorAll("[data-sway]").forEach((el, i) => el.animate(MOTIONS.sway[0], { duration: MOTIONS.sway[1], delay: i * 70, easing: "ease-out" }));
            } else {
                move("decor", sub, sub === "egg" ? "wobble" : DECOR_ITEM_MOTION[decorRef.current] ?? "hop", false);
            }
        } else if (target === "staff") {
            move("staff", null, "flare", false);
            spawn("sparkle", SPOTS.staff, 4);
        } else if (target === "hat") {
            move("hat", null, "lift", true);
        } else if (target === "beard") {
            move("beard", null, "tug", true);
        } else if (motion) {
            move(target, sub, motion, false);
        }
        if (target === "orb") spawn("sparkle", SPOTS.orb, 3);
        if (target === "potion") spawn("note", [1080, 380], 2);

        v.clicks = [...v.clicks.filter((t) => now - t < 6000), now];
        if (now < v.spamUntil) return;
        if (v.clicks.length >= 9) {
            v.spamUntil = now + 3200;
            v.clicks = [];
            say(talk("spam"));
            return;
        }
        const n = (v.counts[target] = (v.counts[target] || 0) + 1);
        const run = (id, hintAt, foundAt, pools) => {
            if (has(id)) return false;
            if (n === foundAt && prize(id)) {
                say(talk(pools.found));
                return true;
            }
            if (n !== hintAt) return false;
            say(talk(pools.hint));
            return true;
        };

        if (target === "ledger") {
            if (run("oldDebt", 4, 5, { hint: "ledgerHint", found: "ledgerFound" })) return;
            return say(talk("ledger"));
        }
        if (target === "cat") {
            if (v.eggsNow.catNap && n > 7) return say(talk("catAfter"));
            if (run("catNap", 5, 7, { hint: "catHint", found: "catFound" })) return;
            if (n >= 9 && n % 3 === 0) return say(talk("catAfter"));
            if (n === 2 && CAT_HAT_THEMES.includes(decorRef.current)) return say(talk("catHat"));
            return say(talk("cat"));
        }
        if (target === "lantern") {
            if (flagsRef.current.dark) {
                v.counts.lantern = 0;
                setFlags((f) => ({ ...f, dark: false }));
                return say(talk("lanternLit"));
            }
            if (n === 5) {
                setFlags((f) => ({ ...f, dark: true }));
                v.counts.lantern = 0;
                if (!has("lightsOut") && prize("lightsOut")) return say(talk("lanternOut"));
                return say(talk("lanternOutAgain"));
            }
            if (n === 4) return say(talk("lanternHint"));
            return say(talk("lantern"));
        }
        if (target === "window") {
            if (sky === "night") {
                if (n === 3) {
                    setFlags((f) => ({ ...f, owl: true }));
                    spawn("hoo", [200, 270], 1);
                    if (!has("nightOwl") && prize("nightOwl")) return say(talk("owlFound"));
                    return say(talk("owlAgain"));
                }
                if (n === 2) return say(talk("knockNight"));
                if (n % 4 === 0) return say(talk(`view_${season}`));
                return say(talk(n % 2 ? "windowNight" : "window"));
            }
            if (n === 3) return say(talk("knockDay"));
            if (n % 4 === 2) return say(talk(`view_${season}`));
            return say(talk(n % 2 ? (sky === "evening" ? "windowEvening" : "windowDay") : "window"));
        }
        if (target === "decor") {
            const theme = decorRef.current;
            if (sub === "egg") return say(talk(v.counts.decor > 3 ? "decorEggAgain" : "decorEgg"));
            return say(talk(`decor_${theme}_${sub}`) ?? talk(`decor_${theme}`) ?? talk("same"));
        }
        if (target === "orb") {
            if (v.eggsNow.prophecy || (has("prophecy") && n > 3)) return say(talk("orbTired"));
            if (run("prophecy", 2, 3, { hint: "orbHint", found: "orbFound" })) return;
            return say(talk("orb"));
        }
        if (target === "beard") {
            if (v.eggsNow.beardTug) return say(talk("beardAfter"));
            if (run("beardTug", 4, 5, { hint: "beardHint", found: "beardFound" })) return;
            if (n >= 6) return say(talk("beardAfter"));
            return say(talk("beard"));
        }
        if (target === "hat") {
            if (!has("hatTrick")) {
                if (n === 3 && prize("hatTrick")) {
                    spawn("star", SPOTS.hat, 7);
                    return say(talk("hatFound"));
                }
                if (n === 2) return say(talk("hatHint"));
                return say(talk("hat"));
            }
            if (n % 3 === 0) {
                spawn("star", SPOTS.hat, 6);
                return say(talk("hatAgain"));
            }
            return say(talk("hat"));
        }
        if (target === "potion") {
            const key = sub ?? "0";
            const pn = (v.potions[key] = (v.potions[key] || 0) + 1);
            if (flagsRef.current.tint) return say(talk(pn >= 2 ? "potionAfter" : "potion"));
            if (!has("tasting")) {
                if (pn === 3) {
                    spawn("smoke", [600, 160], 6);
                    setTimeout(() => setFlags((f) => ({ ...f, tint: true })), 260);
                    if (prize("tasting")) return say(talk("potionFound"));
                }
                if (pn === 2) return say(talk("potionHint"));
            }
            return say(talk("potion"));
        }
        if (target === "chest") {
            const c = showmanOf(progressRef.current).chest;
            if (c.opened) return say(talk("chestAfter"));
            const owned = CHEST_PARTS.filter((part) => c.parts[part]);
            if (owned.length === CHEST_PARTS.length) return openChest();
            if (!c.told) {
                if (n < 2) return say(talk("chest"));
                progressChestTold();
                return say(talk("chestStory"));
            }
            if (n % 2 === 1) {
                const missing = CHEST_PARTS.filter((part) => !c.parts[part]);
                v.hint = ((v.hint ?? -1) + 1) % missing.length;
                return say(talk(HINT_POOL[missing[v.hint]]));
            }
            return say(talk(owned.length ? "chestCount" : "chest", { parts: owned.length }));
        }
        if (target === "wendel") {
            if (n >= 6 && n % 2 === 0) return say(talk("wendelAnnoyed"));
            return say(talk("wendel"));
        }
        if (n >= 5 && n % 2 === 1) return say(talk("same"));
        say(talk(target));
    };
    const onHit = useCallback((target, sub, at) => onHitRef.current(target, sub, at), []);

    useEffect(() => {
        const timers = [];
        const ctx = line.ctx;
        const at = FIRST_DELAY + line.text.length * CHAR_MS + 2600;
        const queue = [];
        const shopState = showmanOf(progressRef.current).shop;
        const days = (shopState.days || (shopState.total ? 1 : 0)) + (ctx?.visit === 1 ? 1 : 0);
        if (days >= 7 && !shopState.eggs.regular) queue.push(["regular", "regularFound"]);
        if (new Date().getHours() === 3 && !shopState.eggs.witching) queue.push(["witching", "witchingFound"]);
        queue.forEach(([id, pool], i) => {
            timers.push(
                setTimeout(() => {
                    if (modalRef.current) return;
                    if (prize(id)) say(talk(pool));
                }, at + i * 6500)
            );
        });
        const steps = [() => EGGS.filter((egg) => showmanOf(progressRef.current).shop.eggs[egg.id]).length >= SHOP_PART_AT && giveShopPart()];
        const chestNow = showmanOf(progressRef.current).chest;
        CHEST_PARTS.filter((part) => NEW_PART_POOL[part] && chestNow.parts[part] && !chestNow.seen[part]).forEach((part) =>
            steps.push(() => {
                progressChestSeen();
                spawn("sparkle", SPOTS.wendel, 5);
                say(talk(NEW_PART_POOL[part]));
                return true;
            })
        );
        steps.push(() => {
            const c = showmanOf(progressRef.current).chest;
            if (c.opened || !CHEST_PARTS.every((part) => c.parts[part])) return false;
            say(talk("chestReady"));
            return true;
        });
        const slot = queue.length;
        const runStep = (i) => {
            if (i >= steps.length) return;
            if (modalRef.current || Date.now() - visitRef.current.quietAt < 4500) {
                timers.push(setTimeout(() => runStep(i), 1500));
                return;
            }
            const spoke = steps[i]();
            timers.push(setTimeout(() => runStep(i + 1), spoke ? 6500 : 0));
        };
        timers.push(setTimeout(() => runStep(0), at + slot * 6500));
        return () => timers.forEach(clearTimeout);
    }, [line, prize, say, spawn, giveShopPart]);

    useEffect(() => {
        const id = setInterval(() => {
            const v = visitRef.current;
            if (modalRef.current || flagsRef.current.asleep) return;
            const now = Date.now();
            const quiet = now - v.quietAt;
            const inShop = now - v.openedAt;
            if (inShop >= SLEEP_AFTER && quiet >= 60000) {
                v.sleptAt = now;
                setFlags((f) => ({ ...f, asleep: true }));
                say(talk("sleep"), { gesture: null, talk: false });
                return;
            }
            if (quiet >= QUIET_MS) say(talk(inShop >= 7 * 60000 ? "lingerVery" : inShop >= 3 * 60000 ? "lingerLong" : "linger"));
        }, 4000);
        return () => clearInterval(id);
    }, [say]);

    useEffect(() => {
        if (!toast) return undefined;
        const id = setTimeout(() => setToast(null), 4600);
        return () => clearTimeout(id);
    }, [toast]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                e.stopImmediatePropagation();
                if (modalRef.current) setModal(null);
                else onClose();
                return;
            }
            if (e.key.length !== 1 || modalRef.current) return;
            const v = visitRef.current;
            v.typed = (v.typed + e.key.toLowerCase()).slice(-MAGIC_WORD.length);
            if (v.typed !== MAGIC_WORD) return;
            v.typed = "";
            spawn("sparkle", SPOTS.staff, 7);
            spawn("star", SPOTS.wendel, 6);
            const svg = svgRef.current;
            svg?.querySelector('[data-move="staff"]')?.animate(MOTIONS.flare[0], { duration: 1200, easing: "ease-out" });
            if (flagsRef.current.asleep) setFlags((f) => ({ ...f, asleep: false }));
            if (!showmanOf(progressRef.current).shop.eggs.magicWord && prize("magicWord")) say(talk("magicFound"));
            else say(talk("magicAgain"));
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [onClose, prize, say, spawn]);

    const trade = (pageKey, amount) => {
        const kind = modal;
        if (!progressTradeShowman(kind, pageKey, amount)) return;
        setModal(null);
        setBurst({ id: Date.now(), kind, amount });
        if (flagsRef.current.asleep) setFlags((f) => ({ ...f, asleep: false }));
        say(talk(kind, { n: amount }), { gesture: null });
        svgRef.current?.querySelector(`.${shop.head_move}`)?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(5deg) translateY(4px)", offset: 0.3 }, { transform: "rotate(-2deg)", offset: 0.65 }, { transform: "rotate(0deg)" }], {
            duration: 720,
            easing: "ease-in-out",
            composite: "add",
        });
        svgRef.current?.querySelector("[data-scale]")?.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${kind === "buy" ? -9 : 9}deg)`, offset: 0.35 }, { transform: `rotate(${kind === "buy" ? 4 : -4}deg)`, offset: 0.7 }, { transform: "rotate(0deg)" }], {
            duration: 1100,
            easing: "ease-in-out",
        });
    };

    const buyBooster = (key) => {
        if (!progressBuyBooster(key)) return;
        setModal(null);
        setBurst({ id: Date.now(), kind: "sell", amount: 3 });
        if (flagsRef.current.asleep) setFlags((f) => ({ ...f, asleep: false }));
        say(talk("booster", { booster: BOOSTERS[key].label }), { gesture: null });
    };

    const canBuy = free.special + free.gambling > 0;
    const canSell = own > 0;

    return createPortal(
        <Motion.div className={shop.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} data-key-blocker>
            <Motion.div
                className={shop.stage}
                initial={{ opacity: 0, scale: 0.97, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
            >
                <Scene sky={sky} svgRef={svgRef} dark={flags.dark} owl={flags.owl} tint={flags.tint} asleep={flags.asleep} chest={chestState} season={season} decor={decor} onHit={onHit} />

                <div className={shop.spark_layer} aria-hidden="true">
                    {sparks.map((s) => (
                        <span
                            key={s.key}
                            className={`${shop.spark} ${shop[`spark_${s.kind}`]}`}
                            style={{ left: `${(s.x / 1200) * 100}%`, top: `${(s.y / 675) * 100}%`, "--dx": `${s.dx}px`, animationDelay: `${s.delay}ms` }}
                        >
                            {SPARK_GLYPH[s.kind]}
                        </span>
                    ))}
                </div>

                <div className={shop.bubble}>
                    <span className={shop.speaker}>{SHOPKEEPER}</span>
                    <SpokenLine key={utter.key} text={utter.text} delay={utter.first ? FIRST_DELAY : NEXT_DELAY} />
                </div>

                <div className={shop.tags}>
                    <div className={shop.secrets} title="Little secrets hidden in the shop">
                        <span className={shop.secrets_label}>Secrets found</span>
                        <b>
                            {found} / {EGGS.length}
                        </b>
                    </div>
                    <div className={`${shop.secrets} ${shop.key_tag} ${keyShown ? shop.key_tag_on : ""}`} title={chest.opened ? "The old chest is open" : "Pieces of the old chest's key"} aria-hidden={!keyShown}>
                        <span className={shop.secrets_label}>{chest.opened ? "Chest opened" : "Key pieces"}</span>
                        <KeyPieces parts={chest.parts} />
                        <b>
                            {partCount} / {CHEST_PARTS.length}
                        </b>
                    </div>
                </div>

                <AnimatePresence>
                    {toast ? (
                        <Motion.div key={toast.key} className={shop.toast} initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                            <span className={shop.toast_kicker}>{toast.kicker}</span>
                            <b className={shop.toast_name}>{toast.name}</b>
                            <span className={shop.toast_prize}>{toast.text}</span>
                        </Motion.div>
                    ) : null}
                </AnimatePresence>

                <button type="button" className={`${shop.plank} ${shop.leave}`} onClick={onClose}>
                    Leave the shop
                </button>

                <div className={shop.counter}>
                    <div className={shop.plaque}>
                        <span className={shop.plaque_label}>Showman points</span>
                        <Counter value={own} />
                    </div>
                    <div className={`${shop.plaque} ${shop.plaque_wide}`}>
                        <span className={shop.plaque_label}>Skill points</span>
                        <Counter value={free.gambling + free.special} />
                        <span className={shop.plaque_sub}>
                            {plural(free.gambling, "Gambling Page skill point")} + {plural(free.special, "Special Mode skill point")}
                        </span>
                    </div>
                    <div className={shop.trade_buttons}>
                        <button type="button" className={shop.plank} disabled={!canBuy} title={canBuy ? undefined : "You have no free skill points on either page"} onClick={() => setModal("buy")}>
                            Buy Showman points
                        </button>
                        <button type="button" className={shop.plank} disabled={!canSell} title={canSell ? undefined : "You have no free Showman points"} onClick={() => setModal("sell")}>
                            Sell Showman points
                        </button>
                        <button type="button" className={shop.plank} onClick={() => setModal("shelf")}>
                            Booster shelf
                        </button>
                    </div>
                </div>

                <div className={shop.burst_layer} aria-hidden="true">
                    {burst
                        ? Array.from({ length: Math.min(9, 3 + burst.amount) }, (_, i) => (
                              <span
                                  key={`${burst.id}-${i}`}
                                  className={`${shop.token} ${burst.kind === "buy" ? shop.token_in : shop.token_out}`}
                                  style={{ "--dx": `${(i - 4) * 14}px`, animationDelay: `${i * 55}ms` }}
                              >
                                  ★
                              </span>
                          ))
                        : null}
                </div>

                <AnimatePresence>
                    {modal === "shelf" ? (
                        <BoosterShelf key="shelf" progress={progress} free={free} onClose={() => setModal(null)} onBuy={buyBooster} />
                    ) : modal ? (
                        <TradeModal key={modal} kind={modal} own={own} free={free} onClose={() => setModal(null)} onTrade={trade} />
                    ) : null}
                </AnimatePresence>
            </Motion.div>
        </Motion.div>,
        document.body
    );
}
