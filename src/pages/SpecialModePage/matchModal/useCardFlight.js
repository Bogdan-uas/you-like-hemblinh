import { useEffect, useLayoutEffect, useRef } from "react";
import { useIsPresent, useReducedMotion } from "framer-motion";
import { matchDomKey } from "../logic/matchDomKey.js";

const CLICK_FRESH = 1500;
const OPEN = { duration: 340, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" };
const CLOSE = { duration: 230, easing: "cubic-bezier(0.5, 0, 0.75, 0.4)", fill: "forwards" };
const RESTING = { translate: "0px 0px", scale: "1" };

let lastClick = null;

if (typeof document !== "undefined") {
    document.addEventListener(
        "click",
        (event) => {
            const card = event.target.closest?.("[data-match-key]");
            lastClick = card ? { card, at: performance.now() } : null;
        },
        true,
    );
}

const onScreen = (element) => {
    if (!element?.isConnected) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
};

const cardOf = (key, known) => {
    if (onScreen(known)) return known;
    if (!key) return null;
    return [...document.querySelectorAll(`[data-match-key="${CSS.escape(key)}"]`)].find(onScreen) ?? null;
};

const centerOf = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

const poseAt = (box, band, card) => {
    const target = card.getBoundingClientRect();
    const bandRect = band.getBoundingClientRect();
    const middle = centerOf(box.getBoundingClientRect());
    const from = centerOf(bandRect);
    const to = centerOf(target);
    const scale = target.width / bandRect.width;
    const zoom = box.currentCSSZoom || 1;
    const x = (to.x - middle.x - scale * (from.x - middle.x)) / zoom;
    const y = (to.y - middle.y - scale * (from.y - middle.y)) / zoom;
    return { translate: `${x}px ${y}px`, scale: String(scale) };
};

export function useCardFlight({ boxRef, bandRef, match, scale }) {
    const isPresent = useIsPresent();
    const calm = useReducedMotion();
    const cardRef = useRef(null);
    const openedAt = useRef(null);
    const flight = useRef(null);
    const key = matchDomKey(match);

    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const now = performance.now();
        if (openedAt.current !== null && now - openedAt.current > 60) return;
        if (openedAt.current === null) {
            openedAt.current = now;
            const clicked = lastClick && now - lastClick.at < CLICK_FRESH ? lastClick.card : null;
            cardRef.current = cardOf(key, clicked);
        }
        if (calm) return;
        flight.current?.cancel();
        const card = cardRef.current;
        const start = card && bandRef.current ? poseAt(box, bandRef.current, card) : { translate: "0px 0px", scale: "0.96" };
        flight.current = box.animate([start, RESTING], OPEN);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scale]);

    useEffect(() => {
        const card = cardRef.current;
        if (!card || !isPresent) return undefined;
        card.dataset.matchOpen = "";
        return () => {
            delete card.dataset.matchOpen;
        };
    }, [isPresent]);

    useLayoutEffect(() => {
        const box = boxRef.current;
        if (isPresent || calm || !box) return;
        const card = cardRef.current ? cardOf(key, cardRef.current) : null;
        const { translate, scale: current } = getComputedStyle(box);
        flight.current?.cancel();
        const end = card && bandRef.current ? poseAt(box, bandRef.current, card) : { translate: "0px 0px", scale: "0.96" };
        const start = { translate: translate === "none" ? "0px 0px" : translate, scale: current === "none" ? "1" : current };
        flight.current = box.animate([start, end], CLOSE);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPresent]);
}
