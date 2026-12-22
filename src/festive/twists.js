const MIN = 0;
const MAX = 5;
const round2 = (value) => Math.round(value * 100) / 100;
const clamp = (value) => round2(Math.max(MIN, Math.min(MAX, value)));
const other = (side) => (side === "left" ? "right" : "left");
const lowerOf = (pair) => (pair.left < pair.right ? "left" : pair.right < pair.left ? "right" : null);

const noiseOf = (raw) => (salt) => {
    const x = Math.sin(raw[0] * 12.9898 + raw[1] * 78.233 + salt * 37.719) * 43758.5453;
    return x - Math.floor(x);
};

export const TWISTS = {
    christmas: {
        name: "Gift Drop",
        plural: "gifts opened",
        rule: "Now and then a gift lands on a random side and adds +0.60 to its roll.",
        chance: 0.025,
        apply: (pair, { side }) => ({ ...pair, [side]: clamp(pair[side] + 0.6), side, text: "+0.60" }),
    },
    newYear: {
        name: "Midnight Swap",
        plural: "midnight swaps",
        rule: "When the clock strikes, the two rolls swap sides.",
        chance: 0.02,
        apply: (pair) => {
            if (pair.left === pair.right) return null;
            const side = pair.left < pair.right ? "left" : "right";
            return { ...pair, left: pair.right, right: pair.left, side, text: "swapped" };
        },
    },
    valentine: {
        name: "Love Letter",
        plural: "love letters",
        rule: "Cupid helps the lower roll: it gets +0.45.",
        chance: 0.025,
        apply: (pair) => {
            const side = lowerOf(pair);
            if (!side) return null;
            return { ...pair, [side]: clamp(pair[side] + 0.45), side, text: "+0.45" };
        },
    },
    lunarNewYear: {
        name: "Red Envelope",
        plural: "red envelopes",
        rule: "A red envelope multiplies a random side's roll by 1.25.",
        chance: 0.025,
        apply: (pair, { side }) => ({ ...pair, [side]: clamp(Math.max(pair[side] * 1.25, pair[side] + 0.2)), side, text: "×1.25" }),
    },
    stPatrick: {
        name: "Four-Leaf Clover",
        plural: "clovers found",
        rule: "Rare clovers hand a random side the mini-round, whatever it rolled.",
        chance: 0.012,
        apply: (pair, { side }) => {
            const rival = pair[other(side)];
            const own = Math.max(pair[side], rival + 0.01);
            if (own > MAX) return { ...pair, [side]: MAX, [other(side)]: clamp(MAX - 0.01), side, text: "lucky" };
            return { ...pair, [side]: clamp(own), side, text: "lucky" };
        },
    },
    aprilFools: {
        name: "Upside Down",
        plural: "pranks pulled",
        rule: "A prank flips both rolls upside down: every roll becomes 5.00 minus itself.",
        chance: 0.02,
        apply: (pair) => {
            const next = { left: clamp(MAX - pair.left), right: clamp(MAX - pair.right) };
            const side = next.left > next.right ? "left" : next.right > next.left ? "right" : null;
            return { ...pair, ...next, side, text: "flipped" };
        },
    },
    easter: {
        name: "Egg Hunt",
        plural: "eggs cracked",
        rule: "A random side cracks an egg and rolls again. The new roll can be better or worse.",
        chance: 0.025,
        apply: (pair, { side, reroll }) => {
            const fresh = reroll()[side];
            return { ...pair, [side]: fresh, side, text: fresh >= pair[side] ? `+${(fresh - pair[side]).toFixed(2)}` : `−${(pair[side] - fresh).toFixed(2)}` };
        },
    },
    sakura: {
        name: "Petal Breeze",
        plural: "breezes caught",
        rule: "A breeze lifts up to 0.40 off one side's roll and carries it over to the other.",
        chance: 0.022,
        apply: (pair, { side }) => {
            const from = other(side);
            const moved = round2(Math.min(0.4, pair[from] - MIN, MAX - pair[side]));
            if (moved <= 0) return null;
            return { ...pair, [side]: clamp(pair[side] + moved), [from]: clamp(pair[from] - moved), side, text: moved.toFixed(2) };
        },
    },
    midsummer: {
        name: "Bonfire",
        plural: "bonfires lit",
        rule: "The lower roll jumps over the bonfire: it rolls again and keeps the better one.",
        chance: 0.025,
        apply: (pair, { reroll }) => {
            const side = lowerOf(pair);
            if (!side) return null;
            const fresh = Math.max(pair[side], reroll()[side]);
            return { ...pair, [side]: fresh, side, text: `+${(fresh - pair[side]).toFixed(2)}` };
        },
    },
    halloween: {
        name: "Haunting",
        plural: "hauntings",
        rule: "A ghost possesses a random side and drains 50–90% of its roll.",
        chance: 0.022,
        apply: (pair, { side, noise }) => {
            const keep = 0.1 + noise(4) * 0.4;
            return { ...pair, [side]: clamp(pair[side] * keep), side, text: `×${keep.toFixed(2)}` };
        },
    },
};

export const twistOf = (holidayId) => TWISTS[holidayId] ?? null;

export const applyTwist = (holidayId, pair, raw, rerollWith) => {
    const twist = TWISTS[holidayId];
    if (!twist || !raw) return null;
    const noise = noiseOf(raw);
    if (noise(1) >= twist.chance) return null;
    const side = noise(2) < 0.5 ? "left" : "right";
    const reroll = () => rerollWith([round2(noise(5) * MAX), round2(noise(6) * MAX)]);
    const result = twist.apply({ left: pair.left, right: pair.right }, { side, noise, reroll });
    if (!result) return null;
    return { left: result.left, right: result.right, twist: { id: holidayId, side: result.side, text: result.text } };
};
