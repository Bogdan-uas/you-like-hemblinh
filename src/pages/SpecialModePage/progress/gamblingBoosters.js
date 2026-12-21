import { BOOSTERS, BOOSTER_SLOTS } from "../../GamblingPage/logic/mechanics.js";
import { DEFAULT_BOOSTER_SLOTS, boosterSlotsOf } from "../../GamblingPage/logic/boosters.js";
import { levelInfo } from "./progressConfig.js";

export const emptyGBoost = () => ({ owned: [], slots: [...DEFAULT_BOOSTER_SLOTS] });

export const gBoostOf = (state) => {
    const raw = state?.gboost && typeof state.gboost === "object" ? state.gboost : {};
    const owned = Array.isArray(raw.owned) ? [...new Set(raw.owned.filter((key) => BOOSTERS[key]?.unlock))] : [];
    const has = (key) => !BOOSTERS[key]?.unlock || owned.includes(key);
    const slots = boosterSlotsOf(raw.slots);
    return { owned, slots: slots.every(has) ? slots : [...DEFAULT_BOOSTER_SLOTS] };
};

export const gBoosterOwned = (state, key) => !!BOOSTERS[key] && (!BOOSTERS[key].unlock || gBoostOf(state).owned.includes(key));

export const gBoostSpentOf = (state) => gBoostOf(state).owned.reduce((sum, key) => sum + BOOSTERS[key].unlock.cost, 0);

export const gBoosterStatus = (state, key, free) => {
    const b = BOOSTERS[key];
    if (!b?.unlock) return { owned: true, can: false, reason: null };
    if (gBoostOf(state).owned.includes(key)) return { owned: true, can: false, reason: null };
    const level = levelInfo(state?.xp ?? 0).level;
    if (level < b.unlock.level) return { owned: false, can: false, reason: "level" };
    if (free < b.unlock.cost) return { owned: false, can: false, reason: "points" };
    return { owned: false, can: true, reason: null };
};

export const gBuyBooster = (state, key, free) => {
    if (!gBoosterStatus(state, key, free).can) return state;
    const boost = gBoostOf(state);
    return { ...state, gboost: { ...boost, owned: [...boost.owned, key] } };
};

export const gSetBoosterSlots = (state, slots) => {
    if (!Array.isArray(slots) || slots.length !== BOOSTER_SLOTS || new Set(slots).size !== BOOSTER_SLOTS) return state;
    if (!slots.every((key) => gBoosterOwned(state, key))) return state;
    const boost = gBoostOf(state);
    if (boost.slots.every((key, i) => key === slots[i])) return state;
    return { ...state, gboost: { ...boost, slots: [...slots] } };
};
