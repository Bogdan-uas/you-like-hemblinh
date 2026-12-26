const PRESSED_SCALE = 0.93;
const motions = new WeakMap();

const FLOATING = ["absolute", "fixed"];

const holdsFloatingParts = (element) => {
  const style = getComputedStyle(element);
  const isAnchor = style.position !== "static" || style.transform !== "none" || style.filter !== "none";
  if (["::before", "::after"].some((part) => {
    const look = getComputedStyle(element, part);
    return look.content !== "none" && FLOATING.includes(look.position) && !isAnchor;
  })) return true;
  return [...element.querySelectorAll("*")].some((part) => {
    const { position } = getComputedStyle(part);
    if (position === "fixed") return true;
    return !isAnchor && position === "absolute" && "offsetParent" in part && !element.contains(part.offsetParent);
  });
};

const driftOf = (element) => {
  const { transform } = getComputedStyle(element);
  if (transform === "none") return null;
  const { e, f } = new DOMMatrix(transform);
  return e || f ? [e, f] : null;
};

const steady = (element, drift, amounts, timing) =>
  drift && element.animate({ translate: amounts.map((amount) => `${drift[0] * amount}px ${drift[1] * amount}px`) }, { ...timing, composite: "add" });

const stop = (motion) => {
  motion.squeeze.cancel();
  motion.hold?.cancel();
};

export const pressMotion = (element) => {
  if (motions.has(element)) stop(motions.get(element));
  motions.delete(element);
  if (holdsFloatingParts(element)) return;
  const drift = driftOf(element);
  const timing = { duration: 120, easing: "ease-out", fill: "forwards" };
  motions.set(element, {
    drift,
    squeeze: element.animate({ scale: PRESSED_SCALE }, timing),
    hold: steady(element, drift, [0, 1 - PRESSED_SCALE], timing),
  });
};

export const releaseMotion = (element) => {
  const motion = motions.get(element);
  if (!motion) return;
  motions.delete(element);
  const from = 1 - (1 - PRESSED_SCALE) * (motion.squeeze.effect.getComputedTiming().progress ?? 0);
  stop(motion);
  const timing = { duration: 300, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" };
  element.animate({ scale: [from, 1] }, timing);
  steady(element, motion.drift, [1 - from, 0], timing);
};
