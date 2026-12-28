const SMALLEST = 0.68;
const STEP = 0.05;
const LONGEST = 260;
const TINY = 0.4;
const RETRY_MS = 500;
const MOST_RETRIES = 6;
const RECHECK_MS = 900;
const SVG_ROOM = 1.12;
const KEPT_REFS = 4000;
const BOX_LEVELS = 5;
const ROW_LEVELS = 3;
const ROW_HEIGHT = 4;
const MOST_PEERS = 40;
const SMALLEST_PX = 9.5;
const ALWAYS_ALLOWED = 0.84;
const SENTENCE = 32;
const STACKED = 0.9;
const EVEN = 0.98;
const TOUCH = 2.5;

const SVG = "http://www.w3.org/2000/svg";

const jobs = new Set();
const englishOf = new WeakMap();
const fittedSize = new WeakMap();
const held = new Set();
let queued = false;
let pen = null;
let animated = null;

const widthOf = (text, style) => {
    pen ??= document.createElement("canvas").getContext("2d");
    pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const shown = style.textTransform === "uppercase" ? text.toUpperCase() : style.textTransform === "capitalize" ? text.replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase()) : text;
    return pen.measureText(shown).width + (parseFloat(style.letterSpacing) || 0) * shown.length;
};

const scaleOf = (element) => {
    const scale = element.offsetWidth ? element.getBoundingClientRect().width / element.offsetWidth : 1;
    return Math.abs(scale - 1) < 0.04 ? 1 : scale;
};

const animatedNow = () =>
    new Set(
        document
            .getAnimations()
            .filter(({ playState, effect }) => playState === "running" && effect && !effect.pseudoElement && effect.getTiming().iterations !== Infinity)
            .map(({ effect }) => effect.target),
    );

const isMoving = (element) => {
    if (/\(/.test(element.style?.transform ?? "")) return true;
    animated ??= animatedNow();
    return animated.has(element);
};

const textRects = (node) => {
    const range = document.createRange();
    const words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const rects = [];
    while (words.nextNode()) {
        range.selectNodeContents(words.currentNode);
        for (const rect of range.getClientRects()) if (rect.width > 0.5) rects.push(rect);
    }
    return rects;
};

const englishWidth = (node, style) => {
    const { english, mixed } = englishOf.get(node);
    if (mixed == null) return widthOf(english, style);
    const now = textRects(node).reduce((sum, rect) => sum + rect.width, 0) / scaleOf(node);
    return Math.max(0, now - widthOf(mixed, style) + widthOf(english, style));
};

const linesOf = (rects, size) => {
    const middles = rects.map((rect) => (rect.top + rect.bottom) / 2).sort((a, b) => a - b);
    return middles.filter((middle, i) => !i || middle - middles[i - 1] > size * 0.55).length;
};

const isPainted = (style) =>
    style.backgroundImage !== "none" || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(style.backgroundColor) || parseFloat(style.borderLeftWidth) > 0;

const boxesOf = (node) => {
    const boxes = [];
    let painted = false;
    let moves = false;
    let element = node;
    for (let i = 0; element && element !== document.body && i < BOX_LEVELS; i += 1) {
        const style = getComputedStyle(element);
        if (/auto|scroll/.test(style.overflowX)) break;
        const clips = /hidden|clip/.test(style.overflowX);
        const paints = !painted && style.display !== "inline" && isPainted(style);
        if (clips || paints) boxes.push({ element, isTall: paints && !clips, isRoomy: paints && element !== node, moves });
        painted ||= paints;
        moves ||= isMoving(element);
        element = element.parentElement;
    }
    return boxes;
};

const flowWidth = (node) => {
    let element = node;
    while (element && getComputedStyle(element).display === "inline") element = element.parentElement;
    if (!element) return 0;
    const style = getComputedStyle(element);
    const edges = [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth];
    return element.getBoundingClientRect().width - edges.reduce((sum, edge) => sum + parseFloat(edge), 0) * scaleOf(element);
};

const recheck = (node) => {
    const text = englishOf.get(node);
    if (text.isChecked) return;
    text.isChecked = true;
    setTimeout(() => enqueue(node), RECHECK_MS);
};

const isPlainText = (element) => [...element.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.nodeValue.trim());

const isPushed = (other) => {
    if (!isPlainText(other) || other.scrollWidth <= other.clientWidth + 1) return false;
    const style = getComputedStyle(other);
    return /hidden|clip/.test(style.overflowX) && !/absolute|fixed/.test(style.position);
};

const meetsPeer = (node, area) => {
    const name = node.classList[0];
    const root = node.parentElement?.parentElement?.parentElement;
    if (!name || !root) return false;
    return [...root.getElementsByClassName(name)].slice(0, MOST_PEERS).some((peer) => {
        if (peer === node || !englishOf.has(peer)) return false;
        const box = peer.getBoundingClientRect();
        const overlap = Math.min(area.right, box.right) - Math.max(area.left, box.left);
        if (overlap > Math.min(area.right - area.left, box.width) * STACKED) return false;
        return overlap > 1 && Math.min(area.bottom, box.bottom) - Math.max(area.top, box.top) > box.height / 2;
    });
};

const isCrowded = (node, area, grown) => {
    let element = node;
    for (let i = 0; i < ROW_LEVELS && element.parentElement; i += 1) {
        const position = getComputedStyle(element).position;
        const isLoose = position === "absolute" || position === "fixed";
        if (isLoose && i) break;
        const row = element.parentElement;
        if (row.scrollWidth > row.clientWidth + 1 && row.clientHeight < (area.bottom - area.top) * ROW_HEIGHT) {
            const style = getComputedStyle(row);
            if (/flex/.test(style.display) && style.flexDirection === "row" && /hidden|clip/.test(style.overflowX)) return true;
        }
        for (const other of element.parentElement.children) {
            if (other === element || !other.textContent.trim()) continue;
            const box = other.getBoundingClientRect();
            const shared = Math.min(area.bottom, box.bottom) - Math.max(area.top, box.top);
            if (shared <= Math.min(area.bottom - area.top, box.height) / 2) continue;
            if (isPushed(other)) return true;
            if (isMoving(element) || isMoving(other)) {
                recheck(node);
                continue;
            }
            const overlap = Math.min(area.right, box.right) - Math.max(area.left, box.left);
            if (overlap > TOUCH && overlap <= grown + 2) return true;
        }
        if (isLoose) break;
        element = element.parentElement;
    }
    return meetsPeer(node, area);
};

const longestWord = (node, style) => {
    const { english, mixed } = englishOf.get(node);
    if (mixed != null) return 0;
    return Math.max(0, ...english.split(/\s+/).map((word) => widthOf(word, style)));
};

const troubleOf = (node, plainWidth) => {
    const rects = textRects(node);
    if (!rects.length) return false;
    const style = getComputedStyle(node);
    const scale = scaleOf(node);
    const size = parseFloat(style.fontSize) * scale;
    const english = plainWidth * scale;
    const isSentence = englishOf.get(node).english.length > SENTENCE;
    const lines = linesOf(rects, size);
    const room = flowWidth(node);
    if (lines > 1 && !isSentence && english <= room + 0.5) return true;
    const left = Math.min(...rects.map((rect) => rect.left));
    const right = Math.max(...rects.map((rect) => rect.right));
    const top = Math.min(...rects.map((rect) => rect.top));
    const bottom = Math.max(...rects.map((rect) => rect.bottom));
    if (lines === 1 && right - left > room * 1.02 + 2 && english <= room + 0.5) return true;
    if (lines === 1 && isCrowded(node, { left, right, top, bottom }, right - left - english)) return true;
    const needed = lines > 1 ? longestWord(node, style) * scale : english;
    return boxesOf(node).some(({ element, isTall, isRoomy, moves }) => {
        const box = element.getBoundingClientRect();
        if (bottom <= box.top || top >= box.bottom) return false;
        if (moves) {
            recheck(node);
            return lines === 1 && english <= box.width && right - left > box.width;
        }
        if (isTall && lines > 1 && box.height > size && top >= box.top - size * 0.25 && bottom > box.bottom + size * 0.25) return true;
        const pad = isRoomy ? Math.min(6 * scale, Math.max(2 * scale, (box.width - needed) / 4)) : 0;
        const beyond = Math.max(box.left + pad - left, right - box.right + pad);
        const isOurs = lines > 1 || beyond <= right - left - english + pad + scale;
        return box.width > 0 && needed <= box.width && beyond > 0.5 * scale && isOurs;
    });
};

const hold = (node) => {
    held.add(node);
    node.setAttribute("data-fitting", "");
};

const letGo = () => {
    if (!held.size) return;
    document.body.getBoundingClientRect();
    held.forEach((node) => node.removeAttribute("data-fitting"));
    held.clear();
};

const fitSvg = (node, english) => {
    const style = getComputedStyle(node);
    const now = node.textContent;
    const ratio = widthOf(now, style) / Math.max(1, widthOf(english, style));
    if (ratio <= SVG_ROOM) return;
    hold(node);
    fittedSize.set(node, node.style.fontSize);
    node.style.fontSize = `${(parseFloat(style.fontSize) * Math.max(SMALLEST, SVG_ROOM / ratio)).toFixed(2)}px`;
};

const isFitted = (node) => node.isConnected && englishOf.get(node) != null && !node.hasAttribute("data-fit") && !node.closest("[data-no-fit]");

const undo = (node) => {
    if (!fittedSize.has(node)) return;
    hold(node);
    node.style.fontSize = fittedSize.get(node);
    fittedSize.delete(node);
};

const scaledBy = (style) => {
    const own = parseFloat(style.scale);
    return (Number.isNaN(own) ? 1 : own) * (style.transform === "none" ? 1 : Math.abs(new DOMMatrixReadOnly(style.transform).a));
};

const GROWN = ["transition", "transform", "scale"];

const grow = (nodes) => {
    const grown = new Map();
    const passed = new Set();
    nodes.forEach((node) => {
        let element = node;
        while (element && element !== document.body && !passed.has(element)) {
            passed.add(element);
            if (scaledBy(getComputedStyle(element)) < 0.96) {
                grown.set(element, GROWN.map((name) => [name, element.style.getPropertyValue(name), element.style.getPropertyPriority(name)]));
            }
            element = element.parentElement;
        }
    });
    const putBack = (element, [name, value, priority]) => (value ? element.style.setProperty(name, value, priority) : element.style.removeProperty(name));
    grown.forEach((_, element) => GROWN.forEach((name) => element.style.setProperty(name, "none", "important")));
    return () => {
        if (!grown.size) return;
        grown.forEach(([, transform, scale], element) => [transform, scale].forEach((style) => putBack(element, style)));
        document.body.getBoundingClientRect();
        grown.forEach(([transition], element) => putBack(element, transition));
    };
};

const looksTiny = (node) => node.namespaceURI !== SVG && scaleOf(node) < TINY;

const isTiny = (node) => {
    if (!looksTiny(node)) return false;
    const text = englishOf.get(node);
    text.retries = (text.retries ?? 0) + 1;
    return text.retries <= MOST_RETRIES;
};

const isTroubled = (node) => {
    if (node.namespaceURI !== SVG) return troubleOf(node, englishWidth(node, getComputedStyle(node)));
    fitSvg(node, englishOf.get(node).english);
    return false;
};

const shrink = (node) => {
    const style = getComputedStyle(node);
    const english = englishWidth(node, style);
    const full = parseFloat(style.fontSize);
    const now = textRects(node).reduce((sum, rect) => sum + rect.width, 0) / scaleOf(node);
    const even = englishOf.get(node).english.length > SENTENCE ? 0 : Math.min(1, (english / Math.max(1, now)) * EVEN);
    const least = Math.max(SMALLEST, even, Math.min(ALWAYS_ALLOWED, SMALLEST_PX / full));
    const { fontSize } = node.style;
    hold(node);
    let scale = 1;
    while (scale > least) {
        scale = Math.max(least, scale - STEP);
        node.style.fontSize = `${(full * scale).toFixed(2)}px`;
        if (!troubleOf(node, english * scale)) break;
    }
    fittedSize.set(node, fontSize);
};

const run = () => {
    queued = false;
    const all = [...jobs].filter(isFitted);
    jobs.clear();
    const shrinkBack = grow(all.filter(looksTiny));
    const tiny = all.filter(isTiny);
    if (tiny.length) setTimeout(() => tiny.forEach(enqueue), RETRY_MS);
    const list = all.filter((node) => !tiny.includes(node));
    list.forEach(undo);
    list.filter(isTroubled).forEach(shrink);
    letGo();
    shrinkBack();
    animated = null;
};

const enqueue = (node) => {
    jobs.add(node);
    if (queued) return;
    queued = true;
    queueMicrotask(run);
};

globalThis.document?.fonts?.addEventListener?.("loadingdone", ({ fontfaces = [] }) => {
    const loaded = new Set(fontfaces.map(({ family }) => family.replace(/["']/g, "")));
    if (!loaded.size) return;
    document.querySelectorAll("[data-tr]").forEach((node) => {
        const first = getComputedStyle(node).fontFamily.split(",")[0].replace(/["']/g, "").trim();
        if (loaded.has(first)) enqueue(node);
    });
});

const passOn = (ref, node) => {
    if (typeof ref === "function") return ref(node);
    if (ref) ref.current = node;
    return undefined;
};

const plainRefs = new Map();
const joinedRefs = new WeakMap();

const makeRef = (english, mixed, other) => (node) => {
    const cleanup = passOn(other, node);
    if (!node) return undefined;
    if (node instanceof Element) {
        englishOf.set(node, { english, mixed });
        node.setAttribute("data-tr", "");
        enqueue(node);
    }
    return () => {
        if (typeof cleanup === "function") cleanup();
        else passOn(other, null);
    };
};

const WIDE = /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uff60]/g;

const weightOf = (text) => text.length + (text.match(WIDE)?.length ?? 0) * 0.8;

export const fitRef = (english, translated, other, isMixed = false) => {
    if (weightOf(translated) < english.length * 0.85 || english.length > LONGEST) return other;
    if (translated === english) return other;
    const key = `${isMixed}\u0000${english}\u0000${translated}`.replace(/\d+/g, "0");
    let refs = plainRefs;
    if (other) {
        refs = joinedRefs.get(other) ?? new Map();
        joinedRefs.set(other, refs);
    }
    let ref = refs.get(key);
    if (!ref) {
        if (refs.size > KEPT_REFS) refs.clear();
        ref = makeRef(english, isMixed ? translated : null, other);
        refs.set(key, ref);
    }
    return ref;
};
