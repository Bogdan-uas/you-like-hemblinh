import { useMemo } from "react";
import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import { useProgress } from "./progressStore.js";
import { wornHatsOf, wornOf } from "./skillTree.js";
import { useFestive } from "../../../festive/festiveState.js";
import { useSpecialModeSettings } from "../logic/settings.js";
import { mix } from "./shows/paint.js";

export const useWorn = () => {
    const { progress } = useProgress();
    return useMemo(() => wornOf(progress), [progress]);
};

export const useHats = () => {
    const { progress } = useProgress();
    const { holiday } = useFestive();
    return useMemo(() => wornHatsOf(progress, holiday), [progress, holiday]);
};

export const useLightLevels = () => useSpecialModeSettings().levelColors !== "dark";

export const usePantheon = () => !!useProgress().progress.pantheon;

export const chipClassOf = (kind) => (kind ? `${css.chip_cos} ${css[`chip_${kind}`] ?? ""}` : "");

export const trailClassesOf = (kind) => {
    const pick = (name) => `${css[name]} ${kind ? cos[`${name}_${kind}`] ?? "" : ""}`;
    return { soul: pick("soul"), wisp: pick("soul_wisp"), impact: pick("soul_impact"), spark: pick("soul_spark"), label: pick("soul_label") };
};

export const calendarClassOf = (kind) => (kind ? `${css.cal_cos} ${css[`cal_${kind}`] ?? ""}` : "");

const themed = (prefix) => (kind) => (kind ? `${css[prefix]} ${css[`${prefix}_${kind}`] ?? ""}` : "");

export const widgetClassOf = themed("wg");
export const achPopClassOf = themed("ap");
export const taskPopClassOf = themed("tp");
export const summaryClassOf = themed("sm");
export const backdropClassOf = themed("bd");
export const tabsClassOf = themed("tb");
export const badgeClassOf = themed("bg");
export const streakClassOf = themed("st");

const luminance = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};

export const annivTint = (fx) => {
    if (!fx || fx.strength < 2) return undefined;
    const byLight = [...fx.palette.colors].sort((a, b) => luminance(a) - luminance(b));
    const dark = byLight[0];
    return {
        "--an-dark": dark,
        "--an-deep": byLight[1] ?? dark,
        "--an-mid": byLight[Math.floor(byLight.length / 2)],
        "--an-light": byLight.at(-1),
        "--an-glow": fx.glow,
        "--an-ring": fx.ring,
        "--an-lcd": `color-mix(in srgb, ${dark} 22%, #050608)`,
        "--an-ink": `color-mix(in srgb, ${dark} 55%, #161616)`,
    };
};

const paler = (color) => {
    let out = color;
    while (luminance(out) < 128) out = mix(out, "#ffffff", 0.1);
    return out;
};

export const ribbonTint = (fx) => {
    if (!fx || fx.strength < 2) return undefined;
    const { colors } = fx.palette;
    const mixed = colors.length > 4;
    const [top, mid] = mixed ? ["#ffffff", "#ffffff"] : [mix(colors[0], "#ffffff", 0.3), paler(colors[1])];
    const band = mixed ? colors.map(paler) : [mid, mid];
    const dark = [...colors].sort((a, b) => luminance(a) - luminance(b))[0];
    const tails = [band[0], band.at(-1)].map((color) => mix(color, dark, mixed ? 0.3 : 0.42));
    return {
        "--rb-face": mixed ? `linear-gradient(90deg, ${band.join(", ")})` : `linear-gradient(180deg, ${top}, ${mid} 58%, ${mix(mid, paler(colors[2]), 0.7)})`,
        "--rb-tail-a": tails[0],
        "--rb-tail-b": tails[1],
        "--rb-fold": mix(dark, "#08060c", 0.35),
        "--rb-edge": mix(dark, "#08060c", 0.2),
        "--rb-trim": mix(top, "#ffffff", 0.5),
        "--rb-ink": mix(dark, "#08060c", 0.62),
    };
};

export const emblemTint = (fx) => {
    if (!fx || fx.strength < 2) return undefined;
    const c = fx.palette.colors;
    return { "--em-a": c[1], "--em-b": c[Math.max(1, c.length - 2)], "--em-c": c[0], "--em-glow": fx.glow };
};
