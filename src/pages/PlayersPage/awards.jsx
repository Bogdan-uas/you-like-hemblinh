import { cloneElement } from "react";
import { OfficialTrophy } from "../SpecialModePage/components/Trophies.jsx";
import { placingPlace } from "../SpecialModePage/logic/trophyCase.js";
import { buildPlacingItems } from "../SpecialModePage/logic/placings.jsx";
import { AchievementMedal } from "../SpecialModePage/progress/ProgressParts.jsx";
import { PantheonCrown } from "../SpecialModePage/progress/Cosmetics.jsx";
import { TIERS, achievementById, isTiered } from "../SpecialModePage/progress/progressConfig.js";
import { teamOf } from "./format.js";
import css from "./Players.module.css";

const PLACES = { 1: "1st place", 2: "2nd place", 3: "3rd place" };

export const awardsOf = (placings) =>
    Object.entries(placings ?? {}).flatMap(([award, count]) => {
        const [item] = buildPlacingItems({ [award]: count }, <OfficialTrophy />);
        return item ? [{ award, count, icon: item.icon, title: item.title ?? `${count} from Official${count === 1 ? "" : "s"}` }] : [];
    });

export const itemsOf = (placings) =>
    buildPlacingItems(placings, <OfficialTrophy />).map((item) => ({ ...item, title: item.title ?? `${item.value} from Official${item.value === 1 ? "" : "s"}` }));

export const sized = (icon, size) => cloneElement(icon, { size });

export const achievementOf = (id, tier) => {
    const entry = Object.hasOwn(achievementById, id) ? achievementById[id] : null;
    if (!entry || entry.secret || !(tier > 0)) return null;
    const step = isTiered(entry) ? Math.min(tier, entry.tiers.length) : 0;
    return { id, entry, tierIndex: step - 1, tier: step ? TIERS[step - 1] : null, text: entry.text(step ? entry.tiers[step - 1] : entry.once) };
};

export const pinOf = (pin, count) => {
    const [kind, id, award] = pin.split(":");
    if (kind === "pantheon")
        return { pin, name: "The Pantheon", text: "Unlocked every achievement in its highest tier", icon: <span className={css.pin_crown}><PantheonCrown /></span> };
    if (kind === "ach") {
        const found = achievementOf(id, count);
        return found && { pin, name: found.entry.name, text: found.text, label: found.tier?.label, icon: <AchievementMedal id={id} tierIndex={found.tierIndex} size={56} /> };
    }
    const team = teamOf(id);
    const [found] = awardsOf({ [award]: count });
    return team && found ? { pin, name: `Team ${team.name}`, text: `${PLACES[placingPlace(award)]}: ${found.title}`, icon: sized(found.icon, "56px") } : null;
};
