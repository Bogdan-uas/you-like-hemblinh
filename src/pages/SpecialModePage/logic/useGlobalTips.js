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
const HOLD_MS = 450;
const HOLD_MOVE_LIMIT = 10;
const TAPPABLE = "button, a, input, textarea, select, label, summary, [role=button], [role=radio], [role=tab], [role=option]";

const touchShowMs = (text) => Math.min(9000, 2200 + text.length * 45);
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

        const ours = new WeakSet();
        let current = null;
        let scrolledAt = -Infinity;

        const place = () => {
            if (!current || !current.isConnected) {
                hide();
                return;
            }
            const rect = current.getBoundingClientRect();
            const width = tip.offsetWidth;
            const height = tip.offsetHeight;
            let top = rect.top - height - GAP;
            let below = false;
            if (top < EDGE) {
                top = rect.bottom + GAP;
                below = true;
            }
            const left = Math.max(EDGE, Math.min(window.innerWidth - width - EDGE, rect.left + rect.width / 2 - width / 2));
            tip.style.left = `${left}px`;
            tip.style.top = `${top}px`;
            tip.classList.toggle(css.below, below);
        };

        const hide = () => {
            current = null;
            tip.classList.remove(css.shown);
        };

        const show = (el) => {
            const text = el.getAttribute("data-tip");
            if (!text) {
                hide();
                return;
            }
            current = el;
            fillTip(tip, text);
            const size = el.getAttribute("data-tip-size") ?? (relativeFontPx(el) <= SMALL_FONT_PX ? "small" : "normal");
            tip.classList.toggle(css.small, size === "small");
            tip.classList.remove(css.shown);
            place();
            void tip.offsetWidth;
            tip.classList.add(css.shown);
        };

        const convert = (el) => {
            const text = el.getAttribute("title");
            if (text == null) return;
            ours.add(el);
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

        const observer = new MutationObserver((records) => {
            records.forEach((record) => {
                if (record.type === "childList") {
                    record.addedNodes.forEach(scan);
                    if (current && !current.isConnected) hide();
                    return;
                }
                const el = record.target;
                if (el.hasAttribute("title")) convert(el);
                else if (ours.has(el)) ours.delete(el);
                else if (el.hasAttribute("data-tip")) {
                    el.removeAttribute("data-tip");
                    if (el === current) hide();
                }
            });
        });
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["title"] });

        let press = null;
        let holdTimer = null;
        let fadeTimer = null;
        let blockClickUntil = 0;

        const showForTouch = (el) => {
            if (!el.isConnected) return;
            show(el);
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
            if (performance.now() - scrolledAt < SCROLL_QUIET_MS) return;
            const target = e.target instanceof Element ? e.target.closest("[data-tip], [title]") : null;
            if (target?.hasAttribute("title")) convert(target);
            if (target === current) return;
            if (target?.getAttribute("data-tip")) show(target);
            else hide();
        };

        const onOut = (e) => {
            if (!current || e.pointerType === "touch") return;
            const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest("[data-tip]") : null;
            if (next !== current) hide();
        };

        const onScroll = () => {
            scrolledAt = performance.now();
            endPress();
            if (current) hide();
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
        window.addEventListener("blur", hide);

        return () => {
            observer.disconnect();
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
            window.removeEventListener("blur", hide);
            tip.remove();
        };
    }, []);
}
