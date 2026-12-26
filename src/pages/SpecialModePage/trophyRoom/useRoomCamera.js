import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";

const GLIDE = 7.5;
const DRAG_SLOP = 6;
const FLING_MS = 260;
const FORE_SPEED = 1.16;
const FAR_SPEED = 0.55;

export const roomUnit = () => Math.min(window.innerHeight / 90, window.innerWidth / 60);

export const useRoomCamera = ({ hall, start, ropesAt, frozen, onMove }) => {
    const roomRef = useRef(null);
    const worldRef = useRef(null);
    const floorRef = useRef(null);
    const foreRef = useRef(null);
    const farRef = useRef(null);
    const cam = useRef({ unit: 10, x: 0, to: 0, min: 0, max: 0, at: start, frame: 0, last: 0 });
    const drag = useRef(null);
    const latest = useRef(null);

    useLayoutEffect(() => {
        latest.current = { onMove, frozen };
    });

    const draw = useCallback(() => {
        const { x, unit } = cam.current;
        const snap = (value) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;
        if (worldRef.current) worldRef.current.style.transform = `translate3d(${snap(-x)}px, 0, 0)`;
        if (foreRef.current) foreRef.current.style.transform = `translate3d(${snap(-x * FORE_SPEED)}px, 0, 0)`;
        if (floorRef.current) floorRef.current.style.transform = `translate3d(${-x}px, 0, 0) rotateX(76deg)`;
        if (farRef.current) farRef.current.style.transform = `translate3d(${x * FAR_SPEED}px, 0, 0)`;
        const middle = (x + window.innerWidth / 2) / unit;
        const reach = window.innerWidth / unit;
        (roomRef.current?.querySelectorAll("[data-glare]") ?? []).forEach((glare) => {
            const away = (Number(glare.dataset.glare) - middle) / reach;
            if (Math.abs(away) < 0.9) glare.style.transform = `translate3d(${(away * -46).toFixed(2)}em, 0, 0) skewX(-18deg)`;
        });
        latest.current?.onMove?.(middle);
    }, []);

    const run = useCallback(() => {
        const state = cam.current;
        if (state.frame) return;
        state.last = performance.now();
        const step = (now) => {
            const dt = Math.min(0.05, (now - state.last) / 1000);
            state.last = now;
            const gap = state.to - state.x;
            if (Math.abs(gap) < 0.15) {
                state.x = state.to;
                state.frame = 0;
                draw();
                return;
            }
            state.x += gap * (1 - Math.exp(-dt * GLIDE));
            draw();
            state.frame = requestAnimationFrame(step);
        };
        state.frame = requestAnimationFrame(step);
    }, [draw]);

    const clamp = (value) => Math.max(cam.current.min, Math.min(cam.current.max, value));

    const glideTo = useCallback(
        (px) => {
            cam.current.to = clamp(px);
            run();
        },
        [run],
    );

    const lookAt = useCallback(
        (em, instant = false) => {
            const state = cam.current;
            const px = clamp(em * state.unit - window.innerWidth / 2);
            state.to = px;
            if (!instant) {
                run();
                return;
            }
            cancelAnimationFrame(state.frame);
            state.frame = 0;
            state.x = px;
            draw();
        },
        [draw, run],
    );

    useLayoutEffect(() => {
        const state = cam.current;
        const measure = () => {
            const middle = state.ready ? (state.to + state.width / 2) / state.unit : state.at;
            state.unit = roomUnit();
            state.width = window.innerWidth;
            state.ready = true;
            const spare = hall * state.unit - window.innerWidth;
            state.min = spare < 0 ? spare / 2 : 0;
            state.max = spare < 0 ? spare / 2 : spare;
            roomRef.current?.style.setProperty("--u", `${state.unit}px`);
            foreRef.current?.style.setProperty("--fore", `${(FORE_SPEED - 1) * (ropesAt * state.unit - window.innerWidth / 2)}px`);
            lookAt(middle, true);
        };
        measure();
        window.addEventListener("resize", measure);
        return () => {
            window.removeEventListener("resize", measure);
            cancelAnimationFrame(state.frame);
            state.frame = 0;
        };
    }, [hall, ropesAt, lookAt]);

    useEffect(() => {
        const room = roomRef.current;
        if (!room) return undefined;
        const onWheel = (e) => {
            if (latest.current.frozen) return;
            e.preventDefault();
            const lines = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerWidth : 1;
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            glideTo(cam.current.to + delta * lines * 2.2);
        };
        const onKey = (e) => {
            if (latest.current.frozen || e.ctrlKey || e.metaKey || e.altKey) return;
            const { unit, to, min, max } = cam.current;
            const next = { ArrowRight: to + unit * 31, ArrowLeft: to - unit * 31, PageDown: to + window.innerWidth * 0.8, PageUp: to - window.innerWidth * 0.8, Home: min, End: max }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            glideTo(next);
        };
        room.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("keydown", onKey);
        return () => {
            room.removeEventListener("wheel", onWheel);
            window.removeEventListener("keydown", onKey);
        };
    }, [glideTo]);

    const handlers = useMemo(
        () => ({
            onPointerDown: (e) => {
                if (e.button !== 0 || latest.current.frozen || (e.pointerType !== "mouse" && e.currentTarget.closest("[data-tool]"))) return;
                drag.current = { id: e.pointerId, from: e.clientX, cam: cam.current.x, moved: false, trail: [[performance.now(), e.clientX]] };
            },
            onPointerMove: (e) => {
                const d = drag.current;
                if (!d || d.id !== e.pointerId) return;
                if (!d.moved) {
                    if (Math.abs(e.clientX - d.from) < DRAG_SLOP) return;
                    d.moved = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    e.currentTarget.dataset.dragging = "";
                }
                d.trail = [...d.trail.slice(-5), [performance.now(), e.clientX]];
                const state = cam.current;
                cancelAnimationFrame(state.frame);
                state.frame = 0;
                state.x = clamp(d.cam + d.from - e.clientX);
                state.to = state.x;
                draw();
            },
            onPointerUp: (e) => {
                const d = drag.current;
                drag.current = null;
                delete e.currentTarget.dataset.dragging;
                if (!d?.moved) return;
                const [[t0, x0]] = d.trail;
                const speed = (e.clientX - x0) / Math.max(16, performance.now() - t0);
                glideTo(cam.current.x - speed * FLING_MS);
                e.currentTarget.dataset.dragged = "";
                const room = e.currentTarget;
                setTimeout(() => delete room.dataset.dragged, 0);
            },
            onPointerCancel: (e) => {
                drag.current = null;
                delete e.currentTarget.dataset.dragging;
            },
            onClickCapture: (e) => {
                if (e.currentTarget.dataset.dragged === undefined) return;
                e.preventDefault();
                e.stopPropagation();
            },
            onFocusCapture: (e) => {
                const item = e.target.closest?.("[data-stop]");
                e.currentTarget.scrollLeft = 0;
                if (!item || !e.target.matches(":focus-visible")) return;
                const rect = item.getBoundingClientRect();
                if (rect.left > 80 && rect.right < window.innerWidth - 80) return;
                glideTo(cam.current.x + rect.left + rect.width / 2 - window.innerWidth / 2);
            },
        }),
        [draw, glideTo],
    );

    return { refs: { roomRef, worldRef, floorRef, foreRef, farRef }, handlers, lookAt };
};
