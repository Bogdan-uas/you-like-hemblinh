import { createContext, createElement, Fragment } from "react";
import { EPIC_LOOKS } from "./epicLooks.js";
import { Paints } from "./TrophySolids.jsx";

const CAMEL_ATTRIBUTES = new Set(["viewBox", "gradientUnits", "gradientTransform", "textLength", "lengthAdjust", "patternUnits", "patternTransform", "stdDeviation", "filterUnits", "surfaceScale", "diffuseConstant", "specularConstant", "specularExponent", "startOffset", "preserveAspectRatio"]);

const escapeText = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const attributeOf = (name) => (CAMEL_ATTRIBUTES.has(name) ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));

const markupOf = (node) => {
    if (node == null || typeof node === "boolean") return "";
    if (Array.isArray(node)) return node.map(markupOf).join("");
    if (typeof node !== "object") return escapeText(node);
    const { type, props } = node;
    if (type === Fragment) return markupOf(props.children);
    if (typeof type === "function") return markupOf(type(props));
    const { children, ...rest } = props;
    const attributes = Object.entries(rest)
        .filter(([, value]) => value != null && value !== false)
        .map(([name, value]) => ` ${attributeOf(name)}="${escapeText(value)}"`)
        .join("");
    return `<${type}${attributes}>${markupOf(children)}</${type}>`;
};

export const IconInk = createContext(null);

export const IconEm = createContext(16);

export const IconFinish = createContext(null);

export const IconStage = createContext(null);

export const isSmallIcon = (size) => typeof size !== "number" || size <= 100;

const STEPS = [20, 32, 48, 64, 100, 160, 256, 400, 640];
const SHADOW = /^drop-shadow\(0(?:px)? ([\d.]+)(px|rem)? ([\d.]+)(px|rem) (rgba\([^)]*\))\)$/;
const PLAIN = { lift: 0, blur: 0, ink: null };
const canPaintShadows = "filter" in CanvasRenderingContext2D.prototype;

export const stepOf = (pixels) => STEPS.find((step) => step >= pixels) ?? STEPS[STEPS.length - 1];

const shadowOf = (filter) => {
    const [, lift, liftUnit, blur, blurUnit, ink] = SHADOW.exec(filter) ?? [];
    if (!ink) return PLAIN;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const px = (value, unit) => Number(value) * (unit === "rem" ? root : 1);
    return { lift: px(lift, liftUnit), blur: px(blur, blurUnit), ink };
};

export const canBake = (filter) => canPaintShadows && SHADOW.test(filter ?? "");

const icons = new Map();
const queue = [];
let working = false;

const iconOf = (name, draw, filter, finish) => {
    const key = `${name}|${filter ?? ""}|${finish?.name ?? ""}`;
    if (!icons.has(key)) icons.set(key, { draw, filter, finish, vector: null, bitmaps: new Map(), listeners: new Set() });
    return icons.get(key);
};

export const svgOf = (draw) => {
    const { viewBox, children } = draw().props;
    const [, , width, height] = viewBox.split(" ");
    return { markup: markupOf({ type: "svg", props: { xmlns: "http://www.w3.org/2000/svg", viewBox, width, height, children } }), ratio: width / height };
};

const vectorOf = (icon) => {
    if (!icon.vector) {
        const { markup, ratio } = svgOf(icon.draw);
        icon.vector = { filter: icon.filter, pad: 0, src: URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" })), ratio };
    }
    return icon.vector;
};

const loadImage = async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
};

const paintBitmap = async (icon, step) => {
    const { src, ratio } = vectorOf(icon);
    const image = await loadImage(src);
    const { lift, blur, ink } = shadowOf(icon.filter);
    const scale = (window.devicePixelRatio || 1) * (step > 100 ? 1.25 : 1.6);
    const pad = ink ? Math.ceil(blur * 3 + lift) : 0;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((step * ratio + pad * 2) * scale);
    canvas.height = Math.round((step + pad * 2) * scale);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (ink) context.filter = `drop-shadow(0 ${lift * scale}px ${blur * scale}px ${ink})`;
    context.drawImage(image, pad * scale, pad * scale, canvas.width - pad * 2 * scale, canvas.height - pad * 2 * scale);
    icon.finish?.paint(context, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve));
    if (!blob) return;
    const bitmap = await loadImage(URL.createObjectURL(blob));
    icon.bitmaps.set(step, { src: bitmap.src, pad: pad / step, filter: undefined, bitmap });
    icon.listeners.forEach((listener) => listener());
};

const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 60));

const QUIET_MS = 9;
const PATIENCE = 24;

const work = () => {
    if (working || !queue.length) return;
    working = true;
    const next = () => {
        working = false;
        work();
    };
    whenIdle((deadline) => {
        const job = queue.shift();
        const { icon, step, waited = 0 } = job;
        if (step > 100 && waited < PATIENCE && (deadline?.timeRemaining?.() ?? QUIET_MS) < QUIET_MS) {
            queue.push({ ...job, waited: waited + 1 });
            setTimeout(next, 80);
            return;
        }
        paintBitmap(icon, step)
            .catch(() => {})
            .finally(next);
    });
};

const wantBitmap = (icon, step, soon) => {
    if (icon.bitmaps.has(step)) return;
    icon.bitmaps.set(step, null);
    if (soon) queue.unshift({ icon, step });
    else queue.push({ icon, step });
    work();
};

const pictureIn = (icon, step) => icon.bitmaps.get(step) ?? STEPS.filter((other) => other > step / 2 && other !== step).map((other) => icon.bitmaps.get(other)).find(Boolean) ?? vectorOf(icon);

export const pictureOf = (name, draw, filter, finish, step) => pictureIn(iconOf(name, draw, filter, finish), step);

export const watchIcon = (name, draw, filter, finish, step, listener) => {
    const icon = iconOf(name, draw, filter, finish);
    icon.listeners.add(listener);
    wantBitmap(icon, step, true);
    return () => icon.listeners.delete(listener);
};

export const prepareIcons = (list, filter, step = 32) => list.forEach(([name, draw]) => wantBitmap(iconOf(name, draw, filter), step, false));

export const RIM_SHADOW = "drop-shadow(0 0 1px rgba(0, 0, 0, 0.55))";

export const epicIconOf = (variant) => [
    `epic|${variant}`,
    () => {
        const { bounds, paints, Top } = EPIC_LOOKS[variant];
        const id = (name) => name;
        const p = { clip: "clip", ...Object.fromEntries(Object.keys(paints).map((name) => [name, `url(#${name})`])) };
        return createElement(
            "svg",
            { viewBox: `${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}` },
            createElement("defs", null, createElement(Paints, { paints, id })),
            createElement(Top, { p }),
        );
    },
];

prepareIcons(Object.keys(EPIC_LOOKS).map(epicIconOf), RIM_SHADOW);
