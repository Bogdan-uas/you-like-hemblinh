const MIN_THUMB = 32;
const SETTLE_MS = 750;

export const attachFloatingScrollbar = (track, thumb, source) => {
    let frame = 0;
    let last = null;
    let animateUntil = 0;
    let settleTimer = 0;
    let pointer = null;
    let drag = null;

    const setState = (state) => {
        if (track.dataset.state !== state) track.dataset.state = state;
    };

    const zoneOf = (x, y) => {
        if (x == null) return "idle";
        const rect = track.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return "hover";
        return source.isNear(x, y) ? "near" : "idle";
    };

    const refreshState = () => {
        if (drag) {
            setState("drag");
            return;
        }
        if (settleTimer) return;
        setState(pointer ? zoneOf(pointer.x, pointer.y) : "idle");
    };

    const onPointerMove = (e) => {
        if (e.pointerType === "touch") return;
        pointer = { x: e.clientX, y: e.clientY };
        if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = 0;
        }
        refreshState();
    };

    const onPointerOut = (e) => {
        if (e.relatedTarget) return;
        pointer = null;
        refreshState();
    };

    const measure = () => {
        const { view, full } = source.size();
        const trackH = track.clientHeight;
        const range = Math.max(0, full - view);
        const thumbH = range > 0 ? Math.max(MIN_THUMB, Math.round((trackH * view) / full)) : trackH;
        return { view, full, trackH, range, thumbH, travel: Math.max(0, trackH - thumbH) };
    };

    const update = () => {
        frame = 0;
        const m = measure();
        const hidden = m.range <= 1 || source.isLocked();
        if (hidden) track.dataset.hidden = "";
        else delete track.dataset.hidden;
        if (hidden) {
            if (last) last.hidden = true;
            return;
        }
        const scroll = source.scrollTop();
        const jumped = !last || last.hidden || Math.abs(m.full - last.full) > 2 || Math.abs(m.view - last.view) > 2 || Math.abs(scroll - last.scroll) > m.view * 1.5;
        const now = performance.now();
        if (!!last && !last.hidden && jumped && !drag) animateUntil = now + 380;
        const animate = now < animateUntil && !drag;
        if (animate) thumb.dataset.animate = "";
        else delete thumb.dataset.animate;
        last = { full: m.full, view: m.view, scroll, hidden: false };
        thumb.style.height = `${m.thumbH}px`;
        const y = m.range > 0 ? (scroll / m.range) * m.travel : 0;
        thumb.style.transform = `translateY(${Math.min(m.travel, Math.max(0, y))}px)`;
    };

    const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
    };

    const onDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        thumb.setPointerCapture(e.pointerId);
        thumb.dataset.dragging = "";
        const scroll = source.scrollTop();
        source.scrollTo(scroll);
        drag = { y: e.clientY, scroll, m: measure() };
        if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = 0;
        }
        setState("drag");
    };
    const onMove = (e) => {
        if (!drag || !drag.m.travel) return;
        const top = drag.scroll + ((e.clientY - drag.y) * drag.m.range) / drag.m.travel;
        source.scrollTo(Math.min(drag.m.range, Math.max(0, top)));
    };
    const onUp = (e) => {
        if (!drag) return;
        drag = null;
        delete thumb.dataset.dragging;
        if (thumb.hasPointerCapture(e.pointerId)) thumb.releasePointerCapture(e.pointerId);
        setState("settle");
        pointer = null;
        settleTimer = setTimeout(() => {
            settleTimer = 0;
            setState("idle");
        }, SETTLE_MS);
    };
    const onTrack = (e) => {
        if (e.target !== track) return;
        const rect = thumb.getBoundingClientRect();
        const { view, full } = source.size();
        const page = view * 0.9;
        const range = Math.max(0, full - view);
        source.scrollTo(Math.min(range, Math.max(0, source.scrollTop() + (e.clientY < rect.top ? -page : page))), true);
    };

    const unsubscribe = source.subscribe(schedule);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", onPointerOut);
    thumb.addEventListener("pointerdown", onDown);
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("pointerup", onUp);
    thumb.addEventListener("pointercancel", onUp);
    track.addEventListener("pointerdown", onTrack);
    schedule();

    return () => {
        if (frame) cancelAnimationFrame(frame);
        unsubscribe();
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerout", onPointerOut);
        window.removeEventListener("blur", onPointerOut);
        if (settleTimer) clearTimeout(settleTimer);
        thumb.removeEventListener("pointerdown", onDown);
        thumb.removeEventListener("pointermove", onMove);
        thumb.removeEventListener("pointerup", onUp);
        thumb.removeEventListener("pointercancel", onUp);
        track.removeEventListener("pointerdown", onTrack);
    };
};
