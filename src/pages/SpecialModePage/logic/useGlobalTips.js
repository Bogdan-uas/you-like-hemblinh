import { useEffect } from "react";
import css from "./GlobalTips.module.css";
import { NUMBERED_TOURNAMENT_TYPES } from "./tournamentTypes.jsx";
import { getAnniversaryTheme, getTournamentNumberStyle, TOURNAMENT_NUMBER_PATTERN, tournamentNumberValueOf } from "./winnersAndPickem.js";

const TOURNAMENT_NAMES = [...new Set([...NUMBERED_TOURNAMENT_TYPES.flatMap((type) => [type.label, type.longLabel]), "PEM ", "Pro Extreme Masters", "Elo Clash"].filter(Boolean))];

const fillTip = (tip, text) => {
    const named = TOURNAMENT_NAMES.some((name) => text.includes(name));
    if (!named || !TOURNAMENT_NUMBER_PATTERN.test(text)) {
        tip.textContent = text;
        return;
    }
    tip.textContent = "";
    text.split(TOURNAMENT_NUMBER_PATTERN).forEach((part, i) => {
        if (i % 2 === 0) {
            if (part) tip.appendChild(document.createTextNode(part));
            return;
        }
        const theme = getAnniversaryTheme(tournamentNumberValueOf(part));
        const style = getTournamentNumberStyle(theme);
        if (!style) {
            tip.appendChild(document.createTextNode(part));
            return;
        }
        const span = document.createElement("span");
        span.textContent = part;
        Object.assign(span.style, style, { transition: "none" });
        if (theme.glint) {
            span.style.setProperty("--glint", theme.glint);
            const shine = document.createElement("span");
            const band = document.createElement("span");
            shine.className = "anniversary_shine";
            band.className = "anniversary_band";
            band.dataset.text = part;
            shine.appendChild(band);
            span.appendChild(shine);
        }
        tip.appendChild(span);
    });
};

const GAP = 8;
const EDGE = 6;
const SMALL_FONT_PX = 12.5;
const SCROLL_QUIET_MS = 140;
const WHEEL_QUIET_MS = 110;
const FLYING_PX_PER_MS = 1.2;
const STEADY_HAND_PX = 4;
const RETRY_MS = 30;
const TOUCH_DRIFT_PX_PER_MS = 0.05;
const HOLD_MS = 450;
const HOLD_MOVE_LIMIT = 10;
const TAPPABLE = "button, a, input, textarea, select, label, summary, [role=button], [role=radio], [role=tab], [role=option]";

const touchShowMs = (text) => Math.min(9000, 2200 + text.length * 45);
const sharp = (px) => Math.round(px * window.devicePixelRatio) / window.devicePixelRatio;
const reactsToTap = (el) => !!el.closest(TAPPABLE) || getComputedStyle(el).cursor === "pointer";

const relativeFontPx = (el) => {
    const own = parseFloat(getComputedStyle(el).fontSize) || 16;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return (own / root) * 16;
};

export function useGlobalTips() {
    useEffect(() => {
        const tip = document.createElement("div");
        tip.className = css.tip;
        tip.setAttribute("role", "tooltip");
        document.body.appendChild(tip);

        let current = null;
        let scrolledAt = -Infinity;
        let waiting = null;
        let waitTimer = null;
        let skipped = null;
        let mouseX = null;
        let mouseY = null;
        let wheelAt = -Infinity;
        let wheelX = -Infinity;
        let wheelY = -Infinity;
        let speed = 0;
        let width = 0;
        let height = 0;
        let followFrame = null;
        let byTouch = false;
        const lastTops = new WeakMap();

        const place = () => {
            if (!current || !current.isConnected) {
                hide();
                return;
            }
            const rect = current.getBoundingClientRect();
            let top = rect.top - height - GAP;
            let below = false;
            if (top < EDGE) {
                top = rect.bottom + GAP;
                below = true;
            }
            const left = Math.max(EDGE, Math.min(window.innerWidth - width - EDGE, rect.left + rect.width / 2 - width / 2));
            tip.style.translate = `${sharp(left)}px ${sharp(top)}px`;
            tip.classList.toggle(css.below, below);
        };

        const hide = () => {
            current = null;
            cancelAnimationFrame(followFrame);
            followFrame = null;
            tip.classList.remove(css.shown);
        };

        const follow = () => {
            followFrame = null;
            if (!current?.isConnected) {
                hide();
                return;
            }
            const rect = current.getBoundingClientRect();
            if (!byTouch && (mouseY < rect.top - 1 || mouseY > rect.bottom + 1 || mouseX < rect.left - 1 || mouseX > rect.right + 1)) hide();
            else place();
        };

        const canShow = () => {
            const now = performance.now();
            if (now - scrolledAt >= SCROLL_QUIET_MS) return true;
            return now - wheelAt >= WHEEL_QUIET_MS && speed <= FLYING_PX_PER_MS && Math.hypot(mouseX - wheelX, mouseY - wheelY) >= STEADY_HAND_PX;
        };

        const stopWaiting = () => {
            clearTimeout(waitTimer);
            waiting = null;
        };

        const show = (el) => {
            const text = el.getAttribute("data-tip");
            if (!text) {
                hide();
                return;
            }
            stopWaiting();
            current = el;
            byTouch = false;
            fillTip(tip, text);
            const size = el.getAttribute("data-tip-size") ?? (relativeFontPx(el) <= SMALL_FONT_PX ? "small" : "normal");
            tip.classList.toggle(css.small, size === "small");
            tip.classList.remove(css.shown);
            width = tip.offsetWidth;
            height = tip.offsetHeight;
            place();
            void tip.offsetWidth;
            tip.classList.add(css.shown);
        };

        const convert = (el) => {
            const text = el.getAttribute("title");
            if (text == null) return;
            el.removeAttribute("title");
            if (text) {
                el.setAttribute("data-tip", text);
                if (!el.hasAttribute("aria-label") && !el.textContent.trim()) el.setAttribute("aria-label", text);
            } else {
                el.removeAttribute("data-tip");
            }
            if (el === current) show(el);
        };

        const scan = (node) => {
            if (node.nodeType !== 1) return;
            if (node.hasAttribute("title")) convert(node);
            node.querySelectorAll("[title]").forEach(convert);
        };

        scan(document.body);

        const handle = (records) => {
            const changed = new Set(records.filter((record) => record.type === "attributes").map((record) => record.target));
            changed.forEach((el) => {
                if (el.hasAttribute("title")) {
                    convert(el);
                } else if (el.hasAttribute("data-tip")) {
                    el.removeAttribute("data-tip");
                    if (el === current) hide();
                }
            });
            records.forEach((record) => record.addedNodes.forEach(scan));
            if (current && !current.isConnected) hide();
            observer.takeRecords();
        };

        const observer = new MutationObserver(handle);
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["title"] });

        const settle = () => {
            const el = waiting;
            if (!el?.isConnected || !el.matches(":hover")) stopWaiting();
            else if (canShow()) show(el);
            else waitTimer = setTimeout(settle, RETRY_MS);
        };

        const showAfterScroll = (el) => {
            stopWaiting();
            waiting = el;
            settle();
        };

        let press = null;
        let holdTimer = null;
        let fadeTimer = null;
        let blockClickUntil = 0;

        const showForTouch = (el) => {
            if (!el.isConnected) return;
            show(el);
            byTouch = true;
            clearTimeout(fadeTimer);
            fadeTimer = setTimeout(hide, touchShowMs(el.getAttribute("data-tip") ?? ""));
        };

        const endPress = () => {
            clearTimeout(holdTimer);
            press = null;
        };

        const onDown = (e) => {
            clearTimeout(fadeTimer);
            endPress();
            stopWaiting();
            skipped = null;
            hide();
            if (e.pointerType !== "touch" || !e.isPrimary || !(e.target instanceof Element)) return;
            const el = e.target.closest("[data-tip]");
            if (!el?.getAttribute("data-tip")) return;
            press = { el, x: e.clientX, y: e.clientY, held: false, tapShows: !reactsToTap(e.target) };
            holdTimer = setTimeout(() => {
                if (!press) return;
                press.held = true;
                showForTouch(press.el);
            }, HOLD_MS);
        };

        const onMove = (e) => {
            if (e.pointerType !== "touch") {
                mouseX = e.clientX;
                mouseY = e.clientY;
                if (skipped && !current && !waiting && !e.buttons && e.target instanceof Element && e.target.closest("[data-tip]") === skipped) showAfterScroll(skipped);
                return;
            }
            if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) <= HOLD_MOVE_LIMIT) return;
            if (press.held) hide();
            endPress();
        };

        const onUp = () => {
            if (!press) return;
            if (press.held) blockClickUntil = performance.now() + 400;
            else if (press.tapShows) showForTouch(press.el);
            endPress();
        };

        const onClick = (e) => {
            if (performance.now() > blockClickUntil) return;
            blockClickUntil = 0;
            e.preventDefault();
            e.stopPropagation();
        };

        const onContextMenu = (e) => {
            if (press) e.preventDefault();
        };

        const onOver = (e) => {
            if (e.pointerType === "touch") return;
            handle(observer.takeRecords());
            const target = e.target instanceof Element ? e.target.closest("[data-tip]") : null;
            const moved = e.clientX !== mouseX || e.clientY !== mouseY;
            const firstMove = mouseX === null;
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (byTouch && current && (firstMove || !moved)) return;
            stopWaiting();
            skipped = null;
            if (performance.now() - scrolledAt < SCROLL_QUIET_MS && target !== current) {
                hide();
                if (!target) return;
                if (moved) showAfterScroll(target);
                else skipped = target;
                return;
            }
            if (target === current) return;
            if (target?.getAttribute("data-tip")) show(target);
            else hide();
        };

        const onOut = (e) => {
            if (!current || e.pointerType === "touch") return;
            const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest("[data-tip]") : null;
            if (next !== current) hide();
        };

        const onWheel = (e) => {
            wheelAt = performance.now();
            wheelX = e.clientX;
            wheelY = e.clientY;
        };

        const onScroll = (e) => {
            const now = performance.now();
            const box = e.target === document ? document.scrollingElement : e.target;
            const last = lastTops.get(box);
            const passed = last ? now - last.at : Infinity;
            speed = passed > SCROLL_QUIET_MS ? 0 : Math.hypot(box.scrollTop - last.top, box.scrollLeft - last.left) / Math.max(1, passed);
            lastTops.set(box, { top: box.scrollTop, left: box.scrollLeft, at: now });
            const drifts = speed < TOUCH_DRIFT_PX_PER_MS;
            if (!drifts) endPress();
            if (current && !box.contains(current)) return;
            scrolledAt = now;
            if (!current) return;
            if (byTouch ? drifts : now - wheelAt >= WHEEL_QUIET_MS && speed <= FLYING_PX_PER_MS) {
                followFrame ??= requestAnimationFrame(follow);
                return;
            }
            skipped = current;
            hide();
        };

        document.addEventListener("pointerover", onOver, true);
        document.addEventListener("pointerout", onOut, true);
        document.addEventListener("pointerdown", onDown, true);
        document.addEventListener("pointermove", onMove, { capture: true, passive: true });
        document.addEventListener("pointerup", onUp, true);
        document.addEventListener("pointercancel", endPress, true);
        document.addEventListener("click", onClick, true);
        document.addEventListener("contextmenu", onContextMenu, true);
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("wheel", onWheel, { capture: true, passive: true });
        window.addEventListener("blur", hide);

        return () => {
            observer.disconnect();
            stopWaiting();
            document.removeEventListener("pointerover", onOver, true);
            document.removeEventListener("pointerout", onOut, true);
            document.removeEventListener("pointerdown", onDown, true);
            document.removeEventListener("pointermove", onMove, true);
            document.removeEventListener("pointerup", onUp, true);
            document.removeEventListener("pointercancel", endPress, true);
            document.removeEventListener("click", onClick, true);
            document.removeEventListener("contextmenu", onContextMenu, true);
            clearTimeout(holdTimer);
            clearTimeout(fadeTimer);
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("wheel", onWheel, true);
            cancelAnimationFrame(followFrame);
            window.removeEventListener("blur", hide);
            tip.remove();
        };
    }, []);
}
