import { createElement, Fragment } from "react";
import { EPIC_LOOKS } from "./epicLooks.js";
import { Paints } from "./TrophySolids.jsx";

const CAMEL_ATTRIBUTES = new Set(["viewBox", "gradientUnits", "textLength", "lengthAdjust"]);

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

const images = new Map();

export const trophyImageOf = (variant) => {
    if (!images.has(variant)) {
        const { bounds, paints, Top } = EPIC_LOOKS[variant];
        const id = (name) => name;
        const p = { clip: "clip", ...Object.fromEntries(Object.keys(paints).map((name) => [name, `url(#${name})`])) };
        const svg = createElement(
            "svg",
            { xmlns: "http://www.w3.org/2000/svg", viewBox: `${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`, width: bounds.w, height: bounds.h },
            createElement("defs", null, createElement(Paints, { paints, id })),
            createElement(Top, { p }),
        );
        const image = new Image();
        image.src = URL.createObjectURL(new Blob([markupOf(svg)], { type: "image/svg+xml" }));
        images.set(variant, image);
    }
    return images.get(variant).src;
};

const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 60));

const prepare = (variants) => {
    if (!variants.length) return;
    whenIdle(() => {
        trophyImageOf(variants[0]);
        images.get(variants[0]).decode().catch(() => {}).finally(() => prepare(variants.slice(1)));
    });
};

prepare(Object.keys(EPIC_LOOKS));
