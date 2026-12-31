import { ACHIEVEMENTS, NO_PERKS, SIX_SEVEN_TITLE, hasSixSeven, levelInfo, totalXpForLevel } from "./progressConfig.js";
import { CHEST_KEY, CHEST_PARTS, CHEST_POINTS, CHEST_SET, COLLECTOR_KEY, COLLECTOR_SET, COSMETICS, COSMETIC_CATEGORIES, COSMETIC_COST, HAT_HOLIDAYS, HAT_KEY, HAT_SET, PANTHEON_KEY, PANTHEON_SET, RESPEC_XP_PER_POINT, SKILL_BRANCHES, SKILL_NODES, levelUpPoints, pointsForLevel, rankCost } from "./skillTreeData.js";

import { readBanners, writeBanners } from "./emblemBanners.js";
import { gBuySkill, gKeystoneTitles, gRefundStatus, gSkillById, gWithoutRank, gOwnedRanks, gTreeOf } from "./gamblingTree.js";

export { CHEST_KEY, CHEST_PARTS, CHEST_POINTS, CHEST_SET, COLLECTOR_KEY, COLLECTOR_SET, COSMETICS, COSMETIC_CATEGORIES, HAT_KEY, HAT_SET, PANTHEON_KEY, PANTHEON_SET, RESPEC_XP_PER_POINT, SKILL_BRANCHES, SKILL_NODES, levelUpPoints, rankCost };

export const RESPEC_MAX_PER_RANK = 12000;

export const skillById = Object.fromEntries(SKILL_NODES.map((skill) => [skill.id, skill]));

export const cosmeticId = (category, key) => `${category}:${key}`;

export const cosmeticById = Object.fromEntries(COSMETICS.map((item) => [cosmeticId(item.category, item.key), item]));

export const FOCUS_KINDS = [
    { key: "daily", label: "Daily tasks" },
    { key: "weekly", label: "Weekly tasks" },
    { key: "monthly", label: "Monthly tasks" },
    { key: "crazy", label: "Crazy tasks" },
];

const UNLOCK_PERKS = new Set(["bounceBack", "busyDay", "sharpEye", "extraDaily", "allIn", "safeHands", "ironStreak", "hotHand", "focus", "collector", "specialist", "wideNet"]);

export const EXTRA_PERKS = {
    warmUpPct: 0,
    bounceBack: 0,
    busyDay: 0,
    sharpEye: 0,
    extraDaily: 0,
    giantSlayer: 0,
    podium: 0,
    marathon: 0,
    allIn: 0,
    safeHands: 0,
    ironStreak: 0,
    hotHand: 0,
    focus: 0,
    collector: 0,
    specialist: 0,
    wideNet: 0,
};

export const emptyTree = () => ({ ranks: {}, cosmetics: [], worn: {}, focus: null, freeRespec: false, migrated: true });

export const treeOf = (state) => {
    const tree = state?.tree;
    if (!tree || typeof tree !== "object") return emptyTree();
    return {
        ranks: tree.ranks && typeof tree.ranks === "object" ? tree.ranks : {},
        cosmetics: Array.isArray(tree.cosmetics) ? tree.cosmetics : [],
        worn: tree.worn && typeof tree.worn === "object" ? tree.worn : {},
        focus: FOCUS_KINDS.some((kind) => kind.key === tree.focus) ? tree.focus : null,
        freeRespec: !!tree.freeRespec,
        migrated: tree.migrated !== false,
    };
};

export const ownedRanks = (tree, id) => Math.max(0, Math.min(skillById[id]?.ranks.length ?? 0, Math.floor(Number(tree.ranks[id]) || 0)));

export const activeRanks = (tree, id, level) => {
    const skill = skillById[id];
    if (!skill) return 0;
    const owned = ownedRanks(tree, id);
    let active = 0;
    while (active < owned && skill.ranks[active][0] <= level) active++;
    return active;
};

const PLATINUM_TIERS = 5;

export const collectorPointsOf = (state) =>
    ACHIEVEMENTS.reduce((sum, a) => {
        const tier = state?.achievements?.[a.id]?.tier ?? 0;
        if (Array.isArray(a.tiers)) return sum + (tier >= PLATINUM_TIERS ? 1 : 0);
        return sum + (a.difficulty === "legendary" && tier > 0 ? 1 : 0);
    }, 0);

export const spentPointsOf = (tree) =>
    SKILL_NODES.reduce((sum, skill) => {
        const owned = ownedRanks(tree, skill.id);
        let total = 0;
        for (let i = 0; i < owned; i++) total += rankCost(skill, i);
        return sum + total;
    }, 0);

export const SHOWMAN_PAGES = ["special", "gambling"];

export const emptyShowman = () => ({ ledger: { special: 0, gambling: 0, gift: 0 }, shop: { day: null, today: 0, total: 0, days: 0, lastAt: 0, firstAt: 0, recent: [], traded: false, trades: 0, bought: 0, sold: 0, eggs: {} }, chest: { parts: {}, seen: {}, told: 0, opened: 0 } });

export const showmanOf = (state) => {
    const raw = state?.showman && typeof state.showman === "object" ? state.showman : {};
    const base = emptyShowman();
    const ledger = raw.ledger && typeof raw.ledger === "object" ? raw.ledger : {};
    const shop = raw.shop && typeof raw.shop === "object" ? raw.shop : {};
    const chest = raw.chest && typeof raw.chest === "object" ? raw.chest : {};
    const parts = {};
    const seen = {};
    CHEST_PARTS.forEach((part) => {
        if (chest.parts?.[part]) parts[part] = Number(chest.parts[part]) || 1;
        if (chest.seen?.[part]) seen[part] = true;
    });
    return {
        ledger: { special: Math.trunc(Number(ledger.special) || 0), gambling: Math.trunc(Number(ledger.gambling) || 0), gift: Math.max(0, Math.trunc(Number(ledger.gift) || 0)) },
        shop: { ...base.shop, ...shop, recent: Array.isArray(shop.recent) ? shop.recent : [], eggs: shop.eggs && typeof shop.eggs === "object" ? shop.eggs : {} },
        chest: { parts, seen, told: Number(chest.told) || 0, opened: Number(chest.opened) || 0 },
    };
};

export const tradedPointsOf = (state, page) => showmanOf(state).ledger[page] ?? 0;

export const ownedCosmeticCount = (tree) => tree.cosmetics.filter((id) => cosmeticById[id]).length;

export const showmanPointsOf = (state) => {
    const { ledger } = showmanOf(state);
    const earned = ledger.special + ledger.gambling + ledger.gift;
    const spent = ownedCosmeticCount(treeOf(state)) * COSMETIC_COST;
    return { earned, spent, free: earned - spent };
};

export const pointsOf = (state) => {
    const tree = treeOf(state);
    const level = levelInfo(state?.xp ?? 0).level;
    const collector = ownedRanks(tree, "collector") > 0 ? collectorPointsOf(state) : 0;
    const earned = pointsForLevel(level) + collector;
    const spent = spentPointsOf(tree);
    const traded = tradedPointsOf(state, "special");
    return { level, earned, collector, spent, traded, free: earned - spent - traded };
};

const perksCache = new WeakMap();

const computePerks = (tree, level) => {
    const perks = { ...NO_PERKS, ...EXTRA_PERKS };
    SKILL_NODES.forEach((skill) => {
        const active = activeRanks(tree, skill.id, level);
        if (!active) return;
        perks[skill.perk] = UNLOCK_PERKS.has(skill.perk) ? 1 : skill.ranks[active - 1][1];
    });
    if (perks.freshPct) perks.freshSeries = Math.max(1, perks.freshSeries || 0);
    else perks.freshSeries = 0;
    if (perks.specialist && perks.overloadPct) {
        perks.overloadPct += 50;
        perks.overloadTeams = Math.min(perks.overloadTeams, 5);
    }
    if (perks.wideNet && perks.overloadPct) perks.overloadPct += 15;
    perks.focusKind = perks.focus ? tree.focus : null;
    return perks;
};

export const perksOf = (state) => {
    const level = levelInfo(state?.xp ?? 0).level;
    const key = state?.tree && typeof state.tree === "object" ? state.tree : null;
    if (key) {
        const cached = perksCache.get(key);
        if (cached && cached.level === level) return { ...cached.perks };
    }
    const perks = computePerks(treeOf(state), level);
    if (key) perksCache.set(key, { level, perks });
    return { ...perks };
};

const withTree = (state, tree) => ({ ...state, tree });

const requiresMet = (tree, skill, level) => skill.requires.every((id) => activeRanks(tree, id, level) > 0);

const exclusiveTaken = (tree, skill) => !!skill.exclusive && SKILL_NODES.some((other) => other.id !== skill.id && other.exclusive === skill.exclusive && ownedRanks(tree, other.id) > 0);

export const skillStatus = (state, id) => {
    const skill = skillById[id];
    const tree = treeOf(state);
    const { level, free } = pointsOf(state);
    const owned = ownedRanks(tree, id);
    const maxed = owned >= skill.ranks.length;
    const nextGate = maxed ? null : skill.ranks[owned][0];
    const cost = maxed ? 0 : rankCost(skill, owned);
    const requires = requiresMet(tree, skill, level);
    const blockedBy = exclusiveTaken(tree, skill) ? SKILL_NODES.find((other) => other.id !== skill.id && other.exclusive === skill.exclusive && ownedRanks(tree, other.id) > 0) : null;
    let reason = null;
    if (maxed) reason = "maxed";
    else if (blockedBy) reason = "exclusive";
    else if (!requires) reason = "requires";
    else if (level < nextGate) reason = "level";
    else if (free < cost) reason = "points";
    const open = level >= skill.ranks[0][0];
    return { skill, owned, active: activeRanks(tree, id, level), maxed, nextGate, cost, requires, blockedBy, reason, canBuy: !reason, open, level, free };
};

export const buySkill = (state, id) => {
    const status = skillStatus(state, id);
    if (!status.canBuy) return state;
    const tree = treeOf(state);
    return withTree(state, { ...tree, ranks: { ...tree.ranks, [id]: status.owned + 1 } });
};

export const refundCostOf = (points) => Math.min(RESPEC_MAX_PER_RANK, points * RESPEC_XP_PER_POINT);

export const xpIntoLevel = (state) => levelInfo(state?.xp ?? 0).into;

export const refundStatus = (state, id) => {
    const skill = skillById[id];
    const tree = treeOf(state);
    const owned = ownedRanks(tree, id);
    if (!owned) return { can: false, reason: "none", xp: 0, points: 0 };
    const points = rankCost(skill, owned - 1);
    const xp = refundCostOf(points);
    const dependents = owned === 1 ? SKILL_NODES.filter((other) => other.requires.includes(id) && ownedRanks(tree, other.id) > 0) : [];
    if (dependents.length) return { can: false, reason: "dependents", dependents, xp, points };
    if (id === "collector") {
        const { free: freePoints, collector } = pointsOf(state);
        if (freePoints + points - collector < 0) return { can: false, reason: "collector", need: collector - freePoints - points, xp, points };
    }
    if (xp > xpIntoLevel(state)) return { can: false, reason: "xp", xp, points, into: xpIntoLevel(state) };
    return { can: true, reason: null, xp, points };
};

const shiftEventStart = (event, removed) => (event && typeof event === "object" && Number.isFinite(event.startXp) ? { ...event, startXp: Math.max(0, event.startXp - removed) } : event);

const payXp = (state, xp) => {
    if (!xp) return state;
    const stash = state.eventStash && typeof state.eventStash === "object" ? Object.fromEntries(Object.entries(state.eventStash).map(([slot, event]) => [slot, shiftEventStart(event, xp)])) : state.eventStash;
    return {
        ...state,
        xp: Math.max(totalXpForLevel(levelInfo(state.xp).level), state.xp - xp),
        event: shiftEventStart(state.event, xp),
        eventStash: stash,
        stats: { ...state.stats, respecXp: (state.stats?.respecXp ?? 0) + xp, respecs: (state.stats?.respecs ?? 0) + 1 },
    };
};

export const gRefundOf = (state, id) => gRefundStatus(state, id, refundCostOf, xpIntoLevel);

export const gBuy = (state, id) => gBuySkill(state, id);

export const gRefundSkill = (state, id) => {
    const status = gRefundOf(state, id);
    if (!status.can) return { state, xp: 0 };
    const last = gOwnedRanks(gTreeOf(state), id) === 1;
    let next = gWithoutRank(state, id);
    const tree = treeOf(next);
    if (last && tree.worn.title === `gks:${id}`) {
        const worn = { ...tree.worn };
        delete worn.title;
        next = withTree(next, { ...tree, worn });
    }
    return { state: payXp(next, status.xp), xp: status.xp };
};

export const refundSkill = (state, id) => {
    const status = refundStatus(state, id);
    if (!status.can) return { state, xp: 0 };
    const tree = treeOf(state);
    const owned = ownedRanks(tree, id);
    const ranks = { ...tree.ranks };
    if (owned - 1 > 0) ranks[id] = owned - 1;
    else delete ranks[id];
    const worn = { ...tree.worn };
    if (owned === 1 && worn.title === `ks:${id}`) delete worn.title;
    const focus = id === "focus" && owned === 1 ? null : tree.focus;
    return { state: payXp(withTree(state, { ...tree, ranks, worn, focus }), status.xp), xp: status.xp };
};

export const cosmeticStatus = (state, category, key) => {
    const id = cosmeticId(category, key);
    const item = cosmeticById[id];
    const tree = treeOf(state);
    const { level } = pointsOf(state);
    const { free } = showmanPointsOf(state);
    const owned = tree.cosmetics.includes(id);
    const worn = tree.worn[category] === key;
    let reason = null;
    if (owned) reason = "owned";
    else if (level < item.level) reason = "level";
    else if (free < COSMETIC_COST) reason = "points";
    return { item, owned, worn, reason, canBuy: !reason, cost: COSMETIC_COST, open: level >= item.level };
};

export const buyCosmetic = (state, category, key) => {
    const status = cosmeticStatus(state, category, key);
    if (!status.canBuy) return state;
    const tree = treeOf(state);
    return withTree(state, { ...tree, cosmetics: [...tree.cosmetics, cosmeticId(category, key)], worn: { ...tree.worn, [category]: key } });
};

export const cosmeticRefundStatus = (state, category, key) => {
    const tree = treeOf(state);
    if (!tree.cosmetics.includes(cosmeticId(category, key))) return { can: false, reason: "none", xp: 0, points: 0 };
    const xp = refundCostOf(COSMETIC_COST);
    if (xp > xpIntoLevel(state)) return { can: false, reason: "xp", xp, points: COSMETIC_COST, into: xpIntoLevel(state) };
    return { can: true, reason: null, xp, points: COSMETIC_COST };
};

export const refundCosmetic = (state, category, key) => {
    const status = cosmeticRefundStatus(state, category, key);
    if (!status.can) return { state, xp: 0 };
    const tree = treeOf(state);
    const id = cosmeticId(category, key);
    const worn = { ...tree.worn };
    if (worn[category] === key) delete worn[category];
    return { state: payXp(withTree(state, { ...tree, cosmetics: tree.cosmetics.filter((other) => other !== id), worn }), status.xp), xp: status.xp };
};

export const keystoneTitles = (tree) =>
    SKILL_NODES.filter((skill) => skill.kind === "keystone" && skill.title && ownedRanks(tree, skill.id) > 0).map((skill) => ({ key: `ks:${skill.id}`, name: skill.title, keystone: skill.id }));

export const pantheonItemOf = (category) => PANTHEON_SET.find((item) => item.category === category) ?? null;

export const chestItemOf = (category) => CHEST_SET.find((item) => item.category === category) ?? null;

export const chestOpened = (state) => !!showmanOf(state).chest.opened;

export const ownsChestLook = (state, category, key) => key === CHEST_KEY && !!chestItemOf(category) && chestOpened(state);

export const ownsPantheonLook = (state, category, key) => key === PANTHEON_KEY && !!state?.pantheon && !!pantheonItemOf(category);

export const collectorItemOf = (category) => COLLECTOR_SET.find((item) => item.category === category) ?? null;

export const ownsCollectorLook = (state, category, key) => key === COLLECTOR_KEY && !!state?.logoPrize && !!collectorItemOf(category);

export const bannersOf = (state) => (state?.logoPrize && readBanners(state.banners) ? state.banners : null);

export const hangBanners = (state, ids) => {
    const banners = writeBanners(ids);
    return state?.logoPrize && readBanners(banners) && banners !== state.banners ? { ...state, banners } : state;
};

const isHat = (category, key) => key === HAT_KEY && HAT_SET.some((item) => item.category === category);

export const hatSeasonOf = (holiday) => HAT_HOLIDAYS.includes(holiday?.id);

export const wornHatsOf = (state, holiday) => {
    const { worn } = treeOf(state);
    const open = hatSeasonOf(holiday);
    return { hatButton: open && worn.hatButton === HAT_KEY, hatEmblem: open && worn.hatEmblem === HAT_KEY };
};

export const wearCosmetic = (state, category, key) => {
    const tree = treeOf(state);
    const worn = { ...tree.worn };
    if (key == null) delete worn[category];
    else {
        const ownedKey = isHat(category, key) || ownsPantheonLook(state, category, key) || ownsChestLook(state, category, key) || ownsCollectorLook(state, category, key) || (category === "title" && key === SIX_SEVEN_TITLE ? hasSixSeven(state) : category === "title" && String(key).startsWith("ks:") ? keystoneTitles(tree).some((title) => title.key === key) : category === "title" && String(key).startsWith("gks:") ? gKeystoneTitles(state).some((title) => title.key === key) : tree.cosmetics.includes(cosmeticId(category, key)));
        if (!ownedKey) return state;
        worn[category] = key;
    }
    return withTree(state, { ...tree, worn });
};

export const wornOf = (state) => {
    const tree = treeOf(state);
    const worn = {};
    COSMETIC_CATEGORIES.forEach(({ key }) => {
        const value = tree.worn[key];
        if (!value) return;
        if (value === PANTHEON_KEY) {
            if (ownsPantheonLook(state, key, value)) worn[key] = value;
            return;
        }
        if (value === CHEST_KEY) {
            if (ownsChestLook(state, key, value)) worn[key] = value;
            return;
        }
        if (value === COLLECTOR_KEY) {
            if (ownsCollectorLook(state, key, value)) worn[key] = value;
            return;
        }
        if (key === "title" && value === SIX_SEVEN_TITLE) {
            if (hasSixSeven(state)) worn.title = value;
            return;
        }
        if (key === "title" && String(value).startsWith("gks:")) {
            if (gKeystoneTitles(state).some((entry) => entry.key === value)) worn.title = value;
            return;
        }
        if (key === "title" && String(value).startsWith("ks:")) {
            const title = keystoneTitles(tree).find((entry) => entry.key === value);
            if (title) worn.title = value;
            return;
        }
        if (tree.cosmetics.includes(cosmeticId(key, value))) worn[key] = value;
    });
    const banners = worn.emblem === COLLECTOR_KEY ? bannersOf(state) : null;
    if (banners) worn.banners = banners;
    return worn;
};

export const titleNameOf = (state) => {
    const value = wornOf(state).title;
    if (!value) return null;
    if (value === PANTHEON_KEY) return pantheonItemOf("title")?.name ?? null;
    if (value === CHEST_KEY) return chestItemOf("title")?.name ?? null;
    if (value === COLLECTOR_KEY) return collectorItemOf("title")?.name ?? null;
    if (value === SIX_SEVEN_TITLE) return "67";
    if (String(value).startsWith("gks:")) return gSkillById[value.slice(4)]?.title ?? null;
    if (String(value).startsWith("ks:")) return skillById[value.slice(3)]?.title ?? null;
    return cosmeticById[cosmeticId("title", value)]?.name ?? null;
};

export const setFocus = (state, kind) => {
    const tree = treeOf(state);
    if (!ownedRanks(tree, "focus") || !FOCUS_KINDS.some((entry) => entry.key === kind)) return state;
    return withTree(state, { ...tree, focus: kind });
};

export const resetTree = (state) => {
    const tree = treeOf(state);
    if (!tree.freeRespec) return state;
    return withTree(state, { ...emptyTree(), cosmetics: tree.cosmetics, worn: Object.fromEntries(Object.entries(tree.worn).filter(([, value]) => !/^ks:/.test(String(value)))), freeRespec: false });
};

export const openedAtLevel = (level) => ({
    skills: SKILL_NODES.flatMap((skill) => skill.ranks.map(([gate, value], index) => (gate === level ? { skill, index, value } : null)).filter(Boolean)),
    cosmetics: COSMETICS.filter((item) => item.level === level),
});

export const nextOpenings = (level, limit = 3) => {
    const gates = [...new Set([...SKILL_NODES.flatMap((skill) => skill.ranks.map(([gate]) => gate)), ...COSMETICS.map((item) => item.level)])].filter((gate) => gate > level).sort((a, b) => a - b);
    return gates.slice(0, limit).map((gate) => ({ level: gate, ...openedAtLevel(gate) }));
};

const MIGRATION_ORDER = [
    "insurance", "bonusPicks", "bonusCap", "overloadTeams", "overloadStats", "overloadPct", "xpBoost", "insurePct", "needed", "streakShield", "restDays", "momentum",
    "bounceBack", "busyDay", "sharpEye", "freshPct", "freshSeries", "taskBoost", "achievementBoost", "taskRerolls",
    "streakBonus", "overtimeBonus", "closeSetBonus", "comebackBonus", "deciderBonus", "knockoutBonus", "sweepBonus", "longShotBonus", "longSeriesBonus", "bagelBonus", "gfBonus", "dominationBonus", "upsetBonus",
];

export const migrateTree = (state) => {
    if (state?.tree && typeof state.tree === "object") return state;
    const level = levelInfo(state?.xp ?? 0).level;
    let next = withTree(state, { ...emptyTree(), freeRespec: level > 1 });
    const tryBuy = (id) => {
        const skill = skillById[id];
        const tree = treeOf(next);
        const owned = ownedRanks(tree, id);
        if (owned >= skill.ranks.length || skill.ranks[owned][0] > level) return false;
        for (const req of skill.requires) {
            if (activeRanks(treeOf(next), req, level) > 0) continue;
            if (!tryBuy(req)) return false;
        }
        const status = skillStatus(next, id);
        if (!status.canBuy) return false;
        next = buySkill(next, id);
        return true;
    };
    let bought = true;
    while (bought) {
        bought = false;
        for (const id of MIGRATION_ORDER) {
            if (tryBuy(id)) bought = true;
        }
    }
    return next;
};

export const skillRankCount = (state) => {
    const tree = treeOf(state);
    return SKILL_NODES.reduce((sum, skill) => sum + ownedRanks(tree, skill.id), 0);
};

export const branchOf = (key) => SKILL_BRANCHES.find((branch) => branch.key === key);

export const hasSkillToBuy = (state) => pointsOf(state).free > 0 && SKILL_NODES.some((skill) => skillStatus(state, skill.id).canBuy);

export const hasShowmanToBuy = (state) => showmanPointsOf(state).free > 0 && COSMETICS.some((item) => cosmeticStatus(state, item.category, item.key).canBuy);

const plainCosmetic = (category, value) => value != null && value !== PANTHEON_KEY && value !== CHEST_KEY && value !== COLLECTOR_KEY && value !== SIX_SEVEN_TITLE && !(category === "title" && /^g?ks:/.test(String(value)));

export const migrateShowman = (state) => {
    if (state?.showman && typeof state.showman === "object") return state;
    const tree = treeOf(state);
    const count = ownedCosmeticCount(tree);
    const worn = Object.fromEntries(Object.entries(tree.worn).filter(([category, value]) => !plainCosmetic(category, value)));
    const showman = emptyShowman();
    showman.ledger.special = count * COSMETIC_COST;
    return { ...state, tree: state?.tree && typeof state.tree === "object" ? { ...state.tree, cosmetics: [], worn } : state?.tree, showman };
};

export const pageFreePoints = (state, page, gFree) => (page === "special" ? pointsOf(state).free : gFree);

export const tradeShowman = (state, kind, page, amount, pageFree) => {
    const n = Math.floor(Number(amount) || 0);
    if (n < 1 || !SHOWMAN_PAGES.includes(page)) return state;
    const current = showmanOf(state);
    if (kind === "buy" && pageFree < n) return state;
    if (kind === "sell" && showmanPointsOf(state).free < n) return state;
    const ledger = { ...current.ledger, [page]: current.ledger[page] + (kind === "buy" ? n : -n) };
    const shop = { ...current.shop, traded: true, trades: current.shop.trades + 1, [kind === "buy" ? "bought" : "sold"]: (current.shop[kind === "buy" ? "bought" : "sold"] || 0) + n };
    return { ...state, showman: { ...current, ledger, shop } };
};
