const CONTROLS = "a, button, img, input, select, textarea, label, summary, video, audio, iframe, [role='button'], [role='tab'], [role='slider'], [contenteditable='true'], [draggable='true'], [data-match-key], [data-lenis-prevent]";
const SAVE_KEY = "festive_pile_v1";
const SETTINGS_KEY = "specialMode_settings_v1";
const FINGER = 12;
export const CLEAR_EVENT = "festive-clear";

export const keepsPile = () => {
    try {
        return JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null")?.festiveKeepPiles !== false;
    } catch {
        return true;
    }
};

export const forgetPile = () => {
    try {
        localStorage.removeItem(SAVE_KEY);
    } catch {
        return;
    }
};

export const clearPile = () => {
    forgetPile();
    window.dispatchEvent(new Event(CLEAR_EVENT));
};

export const readPile = (pile) => {
    if (!keepsPile()) {
        forgetPile();
        return null;
    }
    try {
        const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null");
        return saved?.pile === pile ? saved.shot : null;
    } catch {
        return null;
    }
};

export const writePile = (pile, shot) => {
    if (!keepsPile()) return false;
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ pile, shot }));
        return true;
    } catch {
        return false;
    }
};

const seeThrough = (color) => color === "transparent" || /,\s*0(\.0\d*)?\)$/.test(color);

const hasText = (node) => [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.data.trim());

const isFree = (target) => {
    if (!(target instanceof Element) || target.closest(CONTROLS) || hasText(target)) return false;
    for (let node = target; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
        const look = getComputedStyle(node);
        if (node.dataset.festiveClear !== undefined) continue;
        if (!seeThrough(look.backgroundColor) || look.backgroundImage !== "none" || look.backdropFilter !== "none") return false;
        if (node === target && look.cursor === "pointer") return false;
    }
    return true;
};

const onTool = (tool, x, y, slack) => {
    if (!tool) return false;
    const [x0, y0, x1, y1] = tool;
    const long = (x1 - x0) ** 2 + (y1 - y0) ** 2;
    const at = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / long));
    return Math.hypot(x0 + (x1 - x0) * at - x, y0 + (y1 - y0) * at - y) < (at < 0.36 ? 24 : 11) + slack;
};

export const watchPile = (worker) => {
    let ground = null;
    let holding = null;
    let cursorOn = null;
    let cursorWas = "";
    let lastTarget = null;
    let lastFree = false;

    const touches = (x, y, slack = 0) => {
        if (!ground) return false;
        if (ground.balls.some(([bx, by, r]) => Math.hypot(bx - x, by - y) < r + 4 + slack)) return true;
        if (onTool(ground.tool, x, y, slack)) return true;
        const onCap = ground.caps.some((cap) => {
            const tall = cap.spots[Math.round((x - cap.x) / ground.step)];
            return tall >= 5 && y <= cap.y && y >= cap.y - tall - 5 - slack;
        });
        if (onCap) return true;
        const at = x / ground.step;
        const low = Math.max(0, Math.min(ground.spots.length - 1, Math.floor(at)));
        const high = Math.min(ground.spots.length - 1, low + 1);
        const height = Math.max(ground.spots[low], ground.spots[high]);
        return height >= 5 && y <= ground.floor && y >= ground.floor - height - 5 - slack;
    };

    const freeAt = (target) => {
        if (target !== lastTarget) {
            lastTarget = target;
            lastFree = isFree(target);
        }
        return lastFree;
    };

    const setCursor = (target, look) => {
        if (cursorOn && cursorOn !== target) {
            cursorOn.style.cursor = cursorWas;
            cursorOn = null;
        }
        if (!target) return;
        if (!cursorOn) {
            cursorOn = target;
            cursorWas = target.style.cursor;
        }
        if (target.style.cursor !== look) target.style.cursor = look;
    };

    const send = (type, event) => worker.postMessage({ type, x: event.clientX, y: event.clientY, at: event.timeStamp });

    const onDown = (event) => {
        lastTarget = null;
        if (event.button !== 0 || !event.isPrimary || holding || !touches(event.clientX, event.clientY, event.pointerType === "mouse" ? 0 : FINGER) || !freeAt(event.target)) return;
        holding = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        if (event.pointerType === "mouse") {
            event.preventDefault();
            setCursor(event.target, "grabbing");
        }
        send("down", event);
    };

    const onMove = (event) => {
        if (holding) {
            if (event.pointerId !== holding.id) return;
            if (Math.hypot(event.clientX - holding.x, event.clientY - holding.y) > 4) holding.moved = true;
            send("move", event);
            return;
        }
        if (event.pointerType !== "mouse") return;
        send("move", event);
        const over = event.target instanceof HTMLElement && touches(event.clientX, event.clientY) && freeAt(event.target);
        setCursor(over ? event.target : null, "grab");
    };

    const swallow = (event) => {
        event.stopPropagation();
        event.preventDefault();
    };

    const onUp = (event) => {
        if (!holding || event.pointerId !== holding.id) return;
        if (holding.moved) {
            window.addEventListener("click", swallow, { capture: true, once: true });
            setTimeout(() => window.removeEventListener("click", swallow, true), 0);
        }
        holding = null;
        setCursor(null);
        worker.postMessage({ type: "up" });
    };

    const onSelect = (event) => {
        if (holding) event.preventDefault();
    };

    const onTouch = (event) => {
        const finger = event.touches[0];
        lastTarget = null;
        if (event.touches.length === 1 && touches(finger.clientX, finger.clientY, FINGER) && freeAt(event.target)) event.preventDefault();
    };

    const coarse = window.matchMedia("(any-pointer: coarse)").matches;

    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("selectstart", onSelect);
    if (coarse) window.addEventListener("touchstart", onTouch, { passive: false });

    return {
        update: (next) => {
            ground = next;
        },
        stop: () => {
            setCursor(null);
            window.removeEventListener("pointerdown", onDown, true);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp, true);
            window.removeEventListener("pointercancel", onUp, true);
            window.removeEventListener("selectstart", onSelect);
            if (coarse) window.removeEventListener("touchstart", onTouch);
        },
    };
};
