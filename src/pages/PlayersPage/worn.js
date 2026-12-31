import { COSMETIC_CATEGORIES } from "../SpecialModePage/progress/skillTreeData.js";
import { SIX_SEVEN_TITLE } from "../SpecialModePage/progress/progressConfig.js";
import { chestItemOf, collectorItemOf, cosmeticById, cosmeticId, pantheonItemOf, skillById } from "../SpecialModePage/progress/skillTree.js";
import { readBanners } from "../SpecialModePage/progress/emblemBanners.js";
import { gSkillById } from "../SpecialModePage/progress/gamblingTree.js";

const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : null);

export const lookNameOf = (category, key) => {
    if (typeof key !== "string") return null;
    if (key === "pantheon") return pantheonItemOf(category)?.name ?? null;
    if (key === "wendelChest") return chestItemOf(category)?.name ?? null;
    if (key === "logoCollector") return collectorItemOf(category)?.name ?? null;
    if (category === "title" && key === SIX_SEVEN_TITLE) return "67";
    if (category === "title" && key.startsWith("gks:")) return own(gSkillById, key.slice(4))?.title ?? null;
    if (category === "title" && key.startsWith("ks:")) return own(skillById, key.slice(3))?.title ?? null;
    return own(cosmeticById, cosmeticId(category, key))?.name ?? null;
};

export const looksOf = (worn) =>
    COSMETIC_CATEGORIES.map(({ key, label }) => ({ category: key, label, kind: worn?.[key], name: lookNameOf(key, worn?.[key]) })).filter(({ name }) => name);

export const wornBannersOf = (worn) => (readBanners(worn?.banners) ? worn.banners : null);

export const safeWorn = (worn) => ({ ...Object.fromEntries(looksOf(worn).map(({ category, kind }) => [category, kind])), banners: wornBannersOf(worn) });
