import { twistOf } from "./twists.js";

const r2 = (value) => Math.round(value * 100) / 100;
const fmtX = (value) => `${value < 0 ? "−" : ""}${Math.abs(value).toFixed(2)}x`;
const signedX = (value) => `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(2)}x`;
const pick = (list, rng) => list[Math.floor(rng() * list.length)];

const shift = (amountOf) => (value, { unit, rng }) => value + (rng() < 0.5 ? 1 : -1) * amountOf(rng) * unit;
const again = (value, { reroll }) => reroll();

const GAMBLING_TWISTS = {
    christmas: {
        rule: "Now and then a gift lands on the table. If it's yours, your roll gets up to +0.30x. If it's for the House, your roll loses as much.",
        bet: 0.08,
        series: 0.025,
        turn: shift(() => 0.3),
    },
    newYear: {
        rule: "When the clock strikes, the House rolls as well, and the two rolls swap sides.",
        bet: 0.08,
        series: 0.025,
        turn: again,
        swap: true,
    },
    valentine: {
        rule: "Cupid helps the weaker side: a low roll gets up to +0.30x, and a high one gives as much away.",
        bet: 0.08,
        series: 0.025,
        turn: (value, { center, unit }) => value + (value < center ? 1 : -1) * 0.3 * unit,
    },
    lunarNewYear: {
        rule: "A red envelope with a lucky number lands on the table: up to 0.08x, 0.18x, 0.28x or 0.38x, added to your roll or taken by the House.",
        bet: 0.08,
        series: 0.025,
        turn: shift((rng) => pick([0.08, 0.18, 0.28, 0.38], rng)),
    },
    stPatrick: {
        rule: "Rare clovers bring luck to whoever finds them. If it's you, a low roll turns into a high one. If it's the House, a high roll turns into a low one.",
        bet: 0.08,
        series: 0.025,
        turn: (value, { center, rng }) => center + (rng() < 0.5 ? 1 : -1) * Math.abs(value - center),
    },
    aprilFools: {
        rule: "A prank flips your roll upside down: a high one becomes low, and a low one becomes high.",
        bet: 0.06,
        series: 0.02,
        turn: (value, { center }) => 2 * center - value,
    },
    easter: {
        rule: "Your roll cracks an egg and rolls again. The new one can be better or worse.",
        bet: 0.08,
        series: 0.025,
        turn: again,
    },
    sakura: {
        rule: "A breeze lifts up to 0.40x off the House's side and carries it over to your roll, or the other way around.",
        bet: 0.08,
        series: 0.025,
        turn: shift((rng) => 0.1 + rng() * 0.3),
    },
    midsummer: {
        rule: "Somebody jumps over the bonfire. If it's you, you roll again and keep the better roll. If it's the House, you keep the worse one.",
        bet: 0.1,
        series: 0.03,
        turn: (value, { rng, reroll }) => (rng() < 0.5 ? Math.max(value, reroll()) : Math.min(value, reroll())),
    },
    halloween: {
        rule: "A ghost haunts the table and drains up to 0.50x: from your roll, or from the House into your roll.",
        bet: 0.08,
        series: 0.025,
        turn: shift((rng) => 0.2 + rng() * 0.3),
    },
};

export const gamblingTwistOf = (holidayId) => {
    const base = twistOf(holidayId);
    const own = GAMBLING_TWISTS[holidayId];
    return base && own ? { ...own, name: base.name } : null;
};

const FROM_TO = new Set(["newYear", "stPatrick", "aprilFools", "easter", "midsummer"]);

const tagOf = (holidayId, before, after) => ({
    id: holidayId,
    good: after > before,
    text: GAMBLING_TWISTS[holidayId].swap ? `${fmtX(before)} ⇄ ${fmtX(after)}` : FROM_TO.has(holidayId) ? `${fmtX(before)} → ${fmtX(after)}` : signedX(r2(after - before)),
});

export const twistBet = (holidayId, x, { min, max, center, reroll, rng = Math.random }) => {
    const twist = GAMBLING_TWISTS[holidayId];
    if (!twist || rng() >= twist.bet) return null;
    const next = r2(Math.max(min, Math.min(max, twist.turn(x, { center, unit: 1, rng, reroll }))));
    return next === x ? null : { x: next, twist: tagOf(holidayId, x, next) };
};

export const twistSeriesRoll = (holidayId, x, { min, max, reroll, rng = Math.random }) => {
    const twist = GAMBLING_TWISTS[holidayId];
    if (!twist || rng() >= twist.series) return null;
    const low = 0.99 - min;
    const high = max - 1.01;
    const toLine = (value) => (value > 1 ? 0.5 + (0.5 * (value - 1.01)) / high : (0.5 * (value - min)) / low);
    const line = Math.max(0, Math.min(1, twist.turn(toLine(x), { center: 0.5, unit: 0.5 / Math.max(low, high), rng, reroll: () => toLine(reroll()) })));
    const won = line >= 0.5;
    const next = r2(won ? 1.01 + (2 * line - 1) * high : min + 2 * line * low);
    return next === x ? null : { x: next, won, twist: tagOf(holidayId, x, next) };
};
