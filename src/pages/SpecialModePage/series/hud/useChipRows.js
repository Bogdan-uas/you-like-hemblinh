import { useLayoutEffect, useState } from "react";

const CHIP_HEIGHT = 28;
const CHIP_GAP = 6;
const SET_WIDTH = 93;
const DECIDER_WIDTH = 104;

const ONE_ROW = { breaks: [], balanced: true };

const rowsWithin = (widths, gap, limit) => {
    const breaks = [];
    let width = widths[0];
    for (let i = 1; i < widths.length; i++) {
        if (width + gap + widths[i] <= limit) width += gap + widths[i];
        else {
            breaks.push(i);
            width = widths[i];
        }
    }
    return breaks;
};

const evenRows = (widths, gap, room) => {
    const count = rowsWithin(widths, gap, room).length;
    let low = Math.max(...widths);
    let high = room;
    while (high - low > 1) {
        const middle = (low + high) / 2;
        if (rowsWithin(widths, gap, middle).length > count) low = middle;
        else high = middle;
    }
    return rowsWithin(widths, gap, high);
};

const planOf = (row) => {
    const items = [...row.querySelectorAll("[data-chip]")];
    if (!items.length) return ONE_ROW;
    const scale = items[0].offsetHeight / CHIP_HEIGHT || 1;
    const gap = CHIP_GAP * scale;
    const style = getComputedStyle(row);
    const outside = -(parseFloat(style.marginLeft) || 0) - (parseFloat(style.marginRight) || 0);
    const room = row.clientWidth - Math.max(0, outside);
    const isSet = (item) => item.dataset.set !== undefined;
    const lead = items.filter((item) => !isSet(item)).map((item) => item.offsetWidth);
    const perks = lead.slice(0, -1).reduce((sum, width) => sum + width + gap, 0);
    const sets = items.filter(isSet).map((item) => (item.dataset.set === "DEC" ? DECIDER_WIDTH : SET_WIDTH) * scale);
    const head = perks + (lead.at(-1) ?? 0);
    const full = head + sets.reduce((sum, width) => sum + gap + width, 0);
    if (full + perks <= room) return ONE_ROW;
    if (full <= room) return { breaks: [], balanced: false };
    const breaks = evenRows([head, ...sets], gap, room).map((i) => i - 1);
    return { breaks, balanced: false };
};

export const useChipRows = (rowRef, count, live) => {
    const [plan, setPlan] = useState(ONE_ROW);

    useLayoutEffect(() => {
        const row = rowRef.current;
        if (!live || !row) return undefined;
        let width = 0;
        const read = () => {
            if (row.clientWidth === width) return;
            width = row.clientWidth;
            const next = planOf(row);
            setPlan((now) => (now.balanced === next.balanced && now.breaks.join() === next.breaks.join() ? now : next));
        };
        read();
        const observer = new ResizeObserver(read);
        observer.observe(row);
        return () => observer.disconnect();
    }, [rowRef, count, live]);

    return plan;
};
