import { useId } from "react";
import { EPIC_LOOKS } from "./epicLooks.js";
import { Paints } from "./TrophySolids.jsx";
import { trophyImageOf } from "./trophyImages.js";

const SMALL_SIZE = 100;

const widthOf = (size, ratio) => (typeof size === "number" ? size * ratio : `calc(${size} * ${ratio.toFixed(4)})`);

const SmallTrophy = ({ variant, size, title, style, ...props }) => {
    const { bounds } = EPIC_LOOKS[variant];
    return (
        <img
            src={trophyImageOf(variant)}
            alt={title ?? ""}
            title={title}
            decoding="sync"
            draggable={false}
            style={{ display: "inline-block", verticalAlign: "middle", width: widthOf(size, bounds.w / bounds.h), maxWidth: "none", height: size, flexShrink: 0, transition: "none", ...style }}
            {...props}
        />
    );
};

const LargeTrophy = ({ variant, size, title, style, ...props }) => {
    const { bounds, paints, Top } = EPIC_LOOKS[variant];
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const id = (name) => `epic-${name}-${uid}`;
    const p = { clip: id("clip"), ...Object.fromEntries(Object.keys(paints).map((name) => [name, `url(#${id(name)})`])) };

    return (
        <svg
            viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`}
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
            style={{ display: "inline-block", verticalAlign: "middle", width: widthOf(size, bounds.w / bounds.h), height: size, flexShrink: 0, overflow: "visible", transition: "none", ...style }}
            {...props}
        >
            {title && <title>{title}</title>}
            <defs>
                <Paints paints={paints} id={id} />
            </defs>
            <Top p={p} />
        </svg>
    );
};

const EpicTrophyIcon = ({ size = "1em", ...props }) => (size === "1em" || size <= SMALL_SIZE ? <SmallTrophy size={size} {...props} /> : <LargeTrophy size={size} {...props} />);

export default EpicTrophyIcon;
