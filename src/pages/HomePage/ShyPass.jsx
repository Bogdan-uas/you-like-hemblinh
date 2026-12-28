import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { emitPassTrick } from "./homeData.js";
import { PASS_DISGUISES, PASS_LINES, PASS_TIRED, PASS_TRICK_LINES } from "./homeLines.js";
import css from "./ShyPass.module.css";

const SPOTS = [
    { x: 0, y: 0 },
    { x: -1, y: -0.3 },
    { x: 1, y: 0.25 },
    { x: -0.62, y: 0.3 },
    { x: 0.7, y: -0.3 },
    { x: -0.3, y: -0.32 },
    { x: 0.35, y: 0.32 },
    { x: -0.95, y: 0.28 },
    { x: 0.95, y: -0.26 },
];
const MIN_ESCAPES = 3;
const MAX_ESCAPES = 7;
const DWELL_MS = 160;
const SLOW_AFTER_MS = 60;
const SLOW_PX_PER_MS = 0.28;
const COOLDOWN_MS = 380;
const DISGUISE_MS = 1900;
const TIRED_SAY_MS = 1700;
const PAGE_CHANCE = 0.6;
const EDGE = 10;
const TICKER_H = 34;
const POINTER_CLEARANCE = 130;
const BUBBLE_EDGE = 130;
const NARROW_PX = 600;
const FREE_QUERY = "(min-width: 1024px)";
const REACH_CHECK_MS = 900;
const REACH_SAMPLES = [0.15, 0.5, 0.85].flatMap((fx) => [0.3, 0.7].map((fy) => [fx, fy]));
const LOCAL_TRICKS = ["dash", "teleport", "shrink", "ghost", "spin", "duck", "flip", "disguise", "jitter"];
const PAGE_TRICKS = ["peekCard", "cardTop", "coinRide", "titlePerch", "wendelHide", "tickerDive", "cornerDash"];

const HOP = {
    frames: [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(-64px) scale(1)", offset: 0.45 },
        { transform: "translateY(0) scale(1)", offset: 0.8 },
        { transform: "translateY(0) scale(1.12, 0.86)", offset: 0.9 },
        { transform: "translateY(0) scale(1)" },
    ],
    ms: 720,
};

const TRICK_FRAMES = {
    teleport: {
        frames: [
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
            { opacity: 0, transform: "scale(0.3) rotate(-25deg)", offset: 0.38 },
            { opacity: 0, transform: "scale(0.3) rotate(25deg)", offset: 0.5 },
            { opacity: 1, transform: "scale(1) rotate(0deg)" },
        ],
        ms: 560,
    },
    shrink: {
        frames: [
            { transform: "scale(1)" },
            { transform: "scale(0.38)", offset: 0.16 },
            { transform: "scale(0.38)", offset: 0.82 },
            { transform: "scale(1.08)", offset: 0.92 },
            { transform: "scale(1)" },
        ],
        ms: 2100,
    },
    ghost: {
        frames: [{ opacity: 1 }, { opacity: 0.12, offset: 0.14 }, { opacity: 0.12, offset: 0.84 }, { opacity: 1 }],
        ms: 2300,
    },
    spin: {
        frames: [{ transform: "rotate(0deg) scale(1)" }, { transform: "rotate(200deg) scale(0.8)", offset: 0.55 }, { transform: "rotate(360deg) scale(1)" }],
        ms: 620,
    },
    duck: {
        frames: [
            { transform: "translateY(0) scale(1, 1)" },
            { transform: "translateY(17px) scale(1.18, 0.16)", offset: 0.3 },
            { transform: "translateY(17px) scale(1.18, 0.16)", offset: 0.55 },
            { transform: "translateY(-6px) scale(0.94, 1.1)", offset: 0.8 },
            { transform: "translateY(0) scale(1, 1)" },
        ],
        ms: 900,
    },
    flip: {
        frames: [
            { transform: "rotate(0deg)" },
            { transform: "rotate(180deg)", offset: 0.18 },
            { transform: "rotate(180deg)", offset: 0.84 },
            { transform: "rotate(360deg)" },
        ],
        ms: 2200,
    },
    disguise: {
        frames: [{ transform: "scale(1)" }, { transform: "scale(1.1) rotate(-4deg)", offset: 0.3 }, { transform: "scale(1) rotate(0deg)" }],
        ms: 420,
    },
    jitter: {
        frames: [
            { transform: "translateX(0)" },
            { transform: "translateX(-12px)", offset: 0.25 },
            { transform: "translateX(10px)", offset: 0.5 },
            { transform: "translateX(-6px)", offset: 0.75 },
            { transform: "translateX(0)" },
        ],
        ms: 300,
    },
    peekCard: {
        frames: [
            { transform: "rotate(0deg)" },
            { transform: "rotate(0deg)", offset: 0.3 },
            { transform: "rotate(-9deg)", offset: 0.48 },
            { transform: "rotate(7deg)", offset: 0.64 },
            { transform: "rotate(-4deg)", offset: 0.8 },
            { transform: "rotate(0deg)" },
        ],
        ms: 1900,
    },
    cardTop: HOP,
    coinRide: HOP,
    titlePerch: HOP,
    wendelHide: {
        frames: [
            { transform: "translateX(0)" },
            { transform: "translateX(0)", offset: 0.4 },
            { transform: "translateX(-3px)", offset: 0.5 },
            { transform: "translateX(3px)", offset: 0.6 },
            { transform: "translateX(-3px)", offset: 0.7 },
            { transform: "translateX(3px)", offset: 0.8 },
            { transform: "translateX(0)" },
        ],
        ms: 1500,
    },
    tickerDive: {
        frames: [
            { transform: "translateY(0)" },
            { transform: "translateY(0)", offset: 0.3 },
            { transform: "translateY(-12px)", offset: 0.45 },
            { transform: "translateY(0)", offset: 0.6 },
            { transform: "translateY(-12px)", offset: 0.75 },
            { transform: "translateY(0)" },
        ],
        ms: 2200,
    },
    cornerDash: {
        frames: [{ transform: "scale(1)" }, { transform: "scale(1.35, 0.78)", offset: 0.3 }, { transform: "scale(0.9, 1.1)", offset: 0.8 }, { transform: "scale(1)" }],
        ms: 560,
    },
};

const pickFrom = (list, avoid = null) => {
    const options = list.filter((item) => item !== avoid);
    return options[Math.floor(Math.random() * options.length)];
};

const between = (a, b) => a + Math.random() * (b - a);

const rectOf = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? { el, r } : null;
};

const bump = (el, frames, ms, delay) => el?.animate(frames, { duration: ms, delay, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" });

const pageBox = () => {
    const vw = window.innerWidth;
    const page = document.querySelector("[data-home-page]");
    if (window.matchMedia(FREE_QUERY).matches || !page) return { left: 0, right: vw };
    const r = page.getBoundingClientRect();
    return { left: Math.max(0, r.left), right: Math.min(vw, r.right) };
};

const pagePlan = (kind, size) => {
    const box = pageBox();
    const vw = box.right - box.left;
    const vh = window.innerHeight;
    const { w, h } = size;
    const inX = (x) => Math.min(box.right - w / 2 - EDGE, Math.max(box.left + w / 2 + EDGE, x));
    const inY = (y) => Math.min(vh - TICKER_H - h / 2 - 4, Math.max(h / 2 + EDGE, y));
    if (kind === "peekCard") {
        const cards = [...document.querySelectorAll("[data-home-card]")].map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.top < vh - TICKER_H - 40 && r.bottom > 40);
        if (!cards.length) return null;
        const { el, r } = cards[Math.floor(Math.random() * cards.length)];
        const left = el.dataset.homeCard === "special";
        const x = left ? r.left + w * 0.15 : r.right - w * 0.15;
        const sideOk = x - w / 2 > box.left + EDGE && x + w / 2 < box.right - EDGE;
        const t = sideOk ? { x, y: inY(r.top + r.height * between(0.3, 0.7)) } : { x: inX(r.left + r.width * between(0.3, 0.7)), y: r.top + h * 0.15 };
        return { t, layer: "behind", run: () => bump(el, [{ transform: "rotate(0deg)" }, { transform: `rotate(${left ? -1.5 : 1.5}deg)` }, { transform: "rotate(0deg)" }], 520, 520) };
    }
    if (kind === "cardTop") {
        const title = rectOf("[data-home-title]")?.r;
        const spots = [...document.querySelectorAll("[data-home-card]")]
            .map((el) => {
                const r = el.getBoundingClientRect();
                const x = inX(el.dataset.homeCard === "special" ? r.left + w / 2 + 8 : r.right - w / 2 - 8);
                const y = r.top - h / 2 + 3;
                const clear = !title || x + w / 2 < title.left || x - w / 2 > title.right || y + h / 2 < title.top || y - h / 2 > title.bottom;
                return { el, x, y, ok: clear && r.top - h > 20 && r.top < vh - TICKER_H - 40 };
            })
            .filter((spot) => spot.ok);
        if (!spots.length) return null;
        const { el, x, y } = spots[Math.floor(Math.random() * spots.length)];
        return { t: { x, y }, layer: "top", run: () => bump(el, [{ transform: "translateY(0)" }, { transform: "translateY(5px)" }, { transform: "translateY(0)" }], 380, 560) };
    }
    if (kind === "coinRide") {
        const coin = rectOf("[data-home-coin]");
        if (!coin || coin.r.top - h < 20 || coin.r.top > vh - TICKER_H - 30) return null;
        return { t: { x: inX(coin.r.left + between(70, coin.r.width - 70)), y: coin.r.top - h / 2 + 3 }, layer: "top", run: () => bump(coin.el, [{ transform: "translateY(0)" }, { transform: "translateY(5px)" }, { transform: "translateY(0)" }], 380, 560) };
    }
    if (kind === "titlePerch") {
        const title = rectOf("[data-home-title]");
        if (!title || title.r.top - h < 12) return null;
        return {
            t: { x: inX(title.r.left + title.r.width * between(0.2, 0.8)), y: title.r.top - h / 2 + 4 },
            layer: "top",
            run: () => {
                bump(title.el, [{ transform: "translateY(0)" }, { transform: "translateY(3px)" }, { transform: "translateY(0)" }], 360, 560);
                setTimeout(() => emitPassTrick("title"), 600);
            },
        };
    }
    if (kind === "wendelHide") {
        const wendel = rectOf("[data-home-wendel]");
        if (!wendel || wendel.r.right < box.left + w * 0.5) return null;
        return { t: { x: Math.max(box.left + w / 2 + 4, wendel.r.right - w * (vw < NARROW_PX ? -0.1 : 0.15)), y: inY(wendel.r.top + wendel.r.height * 0.62) }, layer: "behind", run: () => setTimeout(() => emitPassTrick("wendel"), 650) };
    }
    if (kind === "tickerDive") {
        const ticker = rectOf("[data-home-ticker]");
        if (!ticker) return null;
        return { t: { x: inX(box.left + between(Math.max(vw * 0.2, 240), vw * 0.8)), y: ticker.r.top + h * 0.2 }, layer: "behind" };
    }
    if (kind === "cornerDash") {
        const corners = [
            { x: box.left + w / 2 + 28, y: h / 2 + 64 },
            { x: box.right - w / 2 - 130, y: h / 2 + 64 },
            { x: box.left + w / 2 + 28, y: vh * 0.45 },
            { x: box.right - w / 2 - 28, y: vh * 0.5 },
        ];
        const c = corners[Math.floor(Math.random() * corners.length)];
        return { t: { x: inX(c.x), y: inY(c.y) }, layer: "top" };
    }
    return null;
};

export default function ShyPass({ onNear }) {
    const zoneRef = useRef(null);
    const trickRef = useRef(null);
    const passRef = useRef(null);
    const hoverRef = useRef(null);
    const dwellRef = useRef(0);
    const disguiseRef = useRef(0);
    const cooldownRef = useRef(0);
    const tiredTimerRef = useRef(0);
    const reachTimerRef = useRef(0);
    const usedRef = useRef(new Set());
    const [escapes] = useState(() => MIN_ESCAPES + Math.floor(Math.random() * (MAX_ESCAPES - MIN_ESCAPES + 1)));
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [layer, setLayer] = useState(null);
    const [dodges, setDodges] = useState(0);
    const [trick, setTrick] = useState(null);
    const [bubble, setBubble] = useState(null);
    const [disguise, setDisguise] = useState(null);
    const [tiredLine] = useState(() => pickFrom(PASS_TIRED));
    const [width, setWidth] = useState(480);
    const tired = dodges >= escapes;

    useLayoutEffect(() => {
        const zone = zoneRef.current;
        if (!zone) return undefined;
        const observer = new ResizeObserver(() => setWidth(zone.offsetWidth));
        observer.observe(zone);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const onResize = () => {
            setPos({ x: 0, y: 0 });
            setLayer(null);
            setTrick(null);
        };
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("resize", onResize);
            clearTimeout(dwellRef.current);
            clearTimeout(disguiseRef.current);
            clearTimeout(tiredTimerRef.current);
            clearTimeout(reachTimerRef.current);
        };
    }, []);

    const reach = () => ({ x: Math.max(60, Math.min(190, width / 2 - 90)), y: 30 });

    const say = (text, at) => {
        const h = passRef.current?.offsetHeight ?? 40;
        const below = at.y - h / 2 - 44 < 0;
        const x = Math.min(window.innerWidth - BUBBLE_EDGE, Math.max(BUBBLE_EDGE, at.x));
        setBubble((current) => ({ text, n: (current?.n ?? 0) + 1, x, y: below ? at.y + h / 2 + 8 : at.y - h / 2 - 8, below }));
    };

    const passCenter = () => {
        const r = passRef.current.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const lineFor = (kind) => {
        const used = usedRef.current;
        const special = (PASS_TRICK_LINES[kind] ?? []).filter((line) => !used.has(line));
        const plain = PASS_LINES.filter((line) => !used.has(line));
        const pool = special.length && (Math.random() < 0.55 || !plain.length) ? special : plain.length ? plain : PASS_LINES;
        const line = pool[Math.floor(Math.random() * pool.length)];
        used.add(line);
        return line;
    };

    const localPlan = (zc, pointer) => {
        const { x: rx, y: ry } = reach();
        const ranked = SPOTS.map((s) => ({ x: zc.x + s.x * rx, y: zc.y + s.y * ry }))
            .filter((t) => Math.hypot(t.x - zc.x - pos.x, t.y - zc.y - pos.y) > 12)
            .sort((a, b) => Math.hypot(b.x - pointer.x, b.y - pointer.y) - Math.hypot(a.x - pointer.x, a.y - pointer.y));
        return { t: ranked[Math.floor(Math.random() * Math.min(2, ranked.length))], layer: null };
    };

    const ensureReachable = () => {
        const pass = passRef.current;
        if (!pass) return;
        const r = pass.getBoundingClientRect();
        const hits = REACH_SAMPLES.filter(([fx, fy]) => pass.contains(document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy))).length;
        if (hits >= 2) return;
        setTrick("dash");
        setLayer(null);
        setPos({ x: 0, y: 0 });
    };

    const dodge = (point) => {
        if (tired || performance.now() < cooldownRef.current) return;
        cooldownRef.current = performance.now() + COOLDOWN_MS;
        const zr = zoneRef.current.getBoundingClientRect();
        const zc = { x: zr.left + zr.width / 2, y: zr.top + zr.height / 2 };
        const pointer = point ?? passCenter();
        const size = { w: passRef.current.offsetWidth, h: passRef.current.offsetHeight };
        let kind = null;
        let plan = null;
        if (Math.random() < PAGE_CHANCE) {
            for (let i = 0; i < 5 && !plan; i++) {
                const next = pickFrom(PAGE_TRICKS, trick);
                const candidate = pagePlan(next, size);
                if (candidate && Math.hypot(candidate.t.x - pointer.x, candidate.t.y - pointer.y) > POINTER_CLEARANCE) {
                    kind = next;
                    plan = candidate;
                }
            }
        }
        if (!plan) {
            kind = pickFrom(LOCAL_TRICKS, trick);
            plan = localPlan(zc, pointer);
        }
        const motion = TRICK_FRAMES[kind];
        if (motion && trickRef.current) {
            trickRef.current.getAnimations().forEach((animation) => animation.cancel());
            trickRef.current.animate(motion.frames, { duration: motion.ms, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" });
        }
        clearTimeout(disguiseRef.current);
        if (kind === "disguise") {
            setDisguise(pickFrom(PASS_DISGUISES));
            disguiseRef.current = setTimeout(() => setDisguise(null), DISGUISE_MS);
        } else setDisguise(null);
        plan.run?.();
        setTrick(kind);
        setLayer(plan.layer);
        setPos({ x: Math.round(plan.t.x - zc.x), y: Math.round(plan.t.y - zc.y) });
        say(lineFor(kind), plan.t);
        clearTimeout(reachTimerRef.current);
        reachTimerRef.current = setTimeout(ensureReachable, REACH_CHECK_MS);
        if (dodges + 1 >= escapes) tiredTimerRef.current = setTimeout(() => say(tiredLine, passCenter()), TIRED_SAY_MS);
        setDodges((n) => n + 1);
    };

    const stopHover = () => {
        clearTimeout(dwellRef.current);
        hoverRef.current = null;
    };

    const fire = () => {
        const hover = hoverRef.current;
        if (!hover) return;
        stopHover();
        dodge(hover);
    };

    const enter = (e) => {
        onNear(true);
        if (tired) {
            clearTimeout(tiredTimerRef.current);
            say(tiredLine, passCenter());
            return;
        }
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        hoverRef.current = { x: e.clientX, y: e.clientY, t: now, at: now, speed: Infinity };
        clearTimeout(dwellRef.current);
        dwellRef.current = setTimeout(fire, DWELL_MS);
    };

    const move = (e) => {
        const hover = hoverRef.current;
        if (!hover || e.pointerType !== "mouse") return;
        const now = performance.now();
        const dt = Math.max(1, now - hover.t);
        const step = Math.hypot(e.clientX - hover.x, e.clientY - hover.y) / dt;
        const speed = hover.speed === Infinity ? step : hover.speed * 0.6 + step * 0.4;
        hoverRef.current = { ...hover, x: e.clientX, y: e.clientY, t: now, speed };
        if (now - hover.at >= SLOW_AFTER_MS && speed < SLOW_PX_PER_MS) fire();
    };

    const click = (e) => {
        if (tired) return;
        e.preventDefault();
        stopHover();
        dodge(e.detail ? { x: e.clientX, y: e.clientY } : null);
    };

    return (
        <div ref={zoneRef} className={css.zone} data-layer={layer ?? undefined} onPointerLeave={() => onNear(false)}>
            <span className={css.mover} data-trick={trick ?? undefined} style={{ transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}>
                <span ref={trickRef} className={css.trick}>
                    <NavLink
                        ref={passRef}
                        to="/get-out"
                        className={css.pass}
                        data-tired={tired || undefined}
                        data-disguised={disguise ? true : undefined}
                        aria-label="Nah, I'd pass"
                        onClick={click}
                        onPointerEnter={enter}
                        onPointerMove={move}
                        onPointerLeave={stopHover}
                        onFocus={() => onNear(true)}
                        onBlur={() => onNear(false)}
                    >
                        <span className={css.labels} aria-hidden="true" data-no-fit>
                            <span className={css.label} data-on={!disguise || undefined}>
                                Nah, I'd pass
                            </span>
                            <span className={css.label} data-on={disguise ? true : undefined}>
                                {disguise ?? PASS_DISGUISES[0]}
                            </span>
                        </span>
                        {tired ? <i className={css.sweat} aria-hidden="true" /> : null}
                    </NavLink>
                </span>
            </span>
            {bubble
                ? createPortal(
                      <span key={bubble.n} className={css.bubble} data-below={bubble.below || undefined} style={{ left: bubble.x, top: bubble.y }} aria-live="polite">
                          {bubble.text}
                      </span>,
                      document.body
                  )
                : null}
        </div>
    );
}
