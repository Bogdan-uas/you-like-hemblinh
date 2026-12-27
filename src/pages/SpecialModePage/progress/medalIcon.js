import { createElement } from "react";

export const MEDAL_SHADOW = "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45))";

const icons = new Map();

export const medalIconOf = (id, Icon) => {
    if (!icons.has(id)) {
        icons.set(id, [
            `achievement|${id}`,
            () => {
                const { attr, children } = Icon({}).props;
                const { viewBox, ...paint } = attr;
                const [x, y, width, height] = viewBox.split(" ").map(Number);
                const side = Math.max(width, height);
                return createElement(
                    "svg",
                    { viewBox: `${x - (side - width) / 2} ${y - (side - height) / 2} ${side} ${side}` },
                    createElement("g", { fill: "#ffffff", stroke: "#ffffff", strokeWidth: 0, ...paint }, children),
                );
            },
        ]);
    }
    return icons.get(id);
};
