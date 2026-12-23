import css from "../SpecialModePage.module.css";
import { ConnectorLines } from "./ConnectorLines.jsx";

const WIN = "#2fb56d";
const LOSS = "#dc5359";
const HEAD = 7;

const SWISS_LINKS = [
    { net: "0:0", pos: "first", to: "1:0", toPos: "first", win: true },
    { net: "0:0", pos: "last", to: "0:1", toPos: "last" },
    { net: "1:0", pos: "first", to: "2:0", toPos: "first", win: true },
    { net: "1:0", pos: "last", to: "1:1", toPos: "first" },
    { net: "0:1", pos: "first", to: "1:1", toPos: "last", win: true },
    { net: "0:1", pos: "last", to: "0:2", toPos: "last" },
    { net: "2:0", pos: "first", box: "3:0", win: true },
    { net: "2:0", pos: "last", to: "2:1", toPos: "first" },
    { net: "1:1", pos: "first", to: "2:1", toPos: "last", win: true },
    { net: "1:1", pos: "last", to: "1:2", toPos: "first" },
    { net: "0:2", pos: "first", to: "1:2", toPos: "last", win: true },
    { net: "0:2", pos: "last", box: "0:3" },
    { net: "2:1", pos: "first", box: "3:1", win: true },
    { net: "2:1", pos: "last", to: "2:2", toPos: "first" },
    { net: "1:2", pos: "first", to: "2:2", toPos: "last", win: true },
    { net: "1:2", pos: "last", box: "1:3" },
    { net: "2:2", pos: "first", box: "3:2", win: true, vertical: true },
    { net: "2:2", pos: "last", box: "2:3", vertical: true },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const labelWidth = (rect, side, box) => {
    const label = rect.querySelector(`.${side === "left" ? css.no_label : css.bo_label}`);
    if (!label) return 0;
    const own = box(rect);
    const tab = box(label);
    return side === "left" ? own.left - tab.left : tab.right - own.right;
};

const measureSwiss = (container, box) => {
    const cardOf = (net, pos) => container.querySelector(`[data-net="${net}"][data-pos="${pos}"]`);

    return SWISS_LINKS.flatMap(({ net, pos, to, toPos, box: boxTitle, win = false, vertical = false }) => {
        const a = cardOf(net, pos);
        const b = boxTitle ? container.querySelector(`[data-swiss-box="${boxTitle}"]`) : cardOf(to, toPos);
        if (!a || !b) return [];

        const ra = box(a);
        const rb = box(b);
        const color = a.dataset.notStarted ? null : win ? WIN : LOSS;
        const id = `${net}-${pos}`;

        if (vertical) {
            const x = Math.round(ra.left + ra.width / 2);
            const y1 = Math.round(win ? ra.top : ra.bottom);
            const y2 = Math.round(win ? rb.bottom + 2 : rb.top - 2);
            const dir = win ? 1 : -1;
            return [{
                id,
                color,
                d: `M${x} ${y1} V${y2 + dir * HEAD}`,
                head: `M${x} ${y2} l-6 ${dir * (HEAD + 1)} h12 Z`,
            }];
        }

        const x1 = Math.round(ra.right + labelWidth(a, "right", box) - 1);
        const y1 = Math.round(ra.top + ra.height / 2);
        const x2 = Math.round(rb.left - (boxTitle ? 0 : labelWidth(b, "left", box)) - 2);
        const y2 = Math.round(boxTitle ? clamp(y1, rb.top + 14, rb.bottom - 14) : rb.top + rb.height / 2);
        const bend = (x2 - HEAD - x1) / 2;

        return [{
            id,
            color,
            d: `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - HEAD - bend} ${y2} ${x2 - HEAD} ${y2}`,
            head: `M${x2} ${y2} l-${HEAD + 1} -6 v12 Z`,
        }];
    });
};

export const SwissConnectors = () => <ConnectorLines measureLines={measureSwiss} swiss />;
