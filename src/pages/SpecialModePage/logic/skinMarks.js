import { useLayoutEffect } from "react";

const WEIGHTS = [400, 500, 600, 700, 800, 900];
const SHARED = ['"Barlow Condensed"', '"Montserrat"'];
const fetched = new Set();

const fetchFamily = (family) => {
    if (!family || fetched.has(family)) return;
    fetched.add(family);
    WEIGHTS.forEach((weight) => document.fonts.load(`${weight} 16px ${family}`).catch(() => {}));
};

const fetchFonts = () => {
    document.querySelectorAll("[data-skin]").forEach((node) => {
        fetchFamily(getComputedStyle(node).getPropertyValue("--sk-font").split(",")[0].trim());
    });
    SHARED.forEach(fetchFamily);
};

const setMark = (skins) => {
    const root = document.documentElement;
    if (!skins) {
        root.removeAttribute("data-page-skin");
        return;
    }
    if (root.dataset.pageSkin === skins) return;
    root.dataset.pageSkin = skins;
    if (typeof requestIdleCallback === "function") requestIdleCallback(fetchFonts, { timeout: 2000 });
    else setTimeout(fetchFonts, 300);
};

const skinsShown = () => {
    const skins = new Set();
    document.querySelectorAll("[data-skin]").forEach((node) => skins.add(node.dataset.skin));
    return [...skins].join(" ");
};

export const useSkinMarks = () => {
    useLayoutEffect(() => setMark(skinsShown()));
    useLayoutEffect(() => () => setMark(""), []);
};
