import { useState, useLayoutEffect, useRef } from "react";
import css from "../SpecialModePage.module.css";
import { layoutScale } from "../../../components/FitBox/compact.js";
import { shiftPath } from "../logic/bracketConnectors.js";

const FRESH_FOR = 2500;
const openMatches = new Set();
const decidedAt = new Map();

const isFresh = ({ matchKey, color }) => {
    if (!matchKey) return false;
    if (!color) {
        openMatches.add(matchKey);
        decidedAt.delete(matchKey);
        return false;
    }
    if (openMatches.delete(matchKey)) decidedAt.set(matchKey, performance.now());
    return decidedAt.has(matchKey) && performance.now() - decidedAt.get(matchKey) < FRESH_FOR;
};

export const ConnectorLines = ({ measureLines, swiss = false }) => {
    const svgRef = useRef(null);
    const [lines, setLines] = useState([]);

    useLayoutEffect(() => {
        const svg = svgRef.current;
        const container = svg?.parentElement;
        if (!container) return undefined;

        const measure = () => {
            const base = svg.getBoundingClientRect();
            const scale = layoutScale(container);
            const box = (element) => {
                const rect = element.getBoundingClientRect();
                return {
                    left: (rect.left - base.left) / scale,
                    right: (rect.right - base.left) / scale,
                    top: (rect.top - base.top) / scale,
                    bottom: (rect.bottom - base.top) / scale,
                    width: rect.width / scale,
                    height: rect.height / scale,
                };
            };
            const next = measureLines(container, box).map((line) => ({ ...line, shade: shiftPath(line.d, 0, 2), gloss: shiftPath(line.d, -0.6, -0.9), fresh: isFresh(line) }));
            const keyOf = (list) => list.map((line) => `${line.id}|${line.d}|${line.color}|${line.head}`).join(";");
            setLines((prev) => (keyOf(prev) === keyOf(next) ? prev : next));
        };

        measure();

        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        observer?.observe(container);
        window.addEventListener("resize", measure);
        document.fonts?.ready?.then(measure).catch(() => { });

        return () => {
            observer?.disconnect();
            window.removeEventListener("resize", measure);
        };
    });

    return (
        <svg ref={svgRef} aria-hidden="true" className={css.connector_layer} style={swiss ? { zIndex: -3 } : undefined}>
            {lines.map(({ id, d, shade, gloss, head, color, fresh }) => (
                <g key={id} className={css.connector} data-swiss={swiss ? "" : undefined} data-fresh={fresh ? "" : undefined} style={color ? { "--line": color } : undefined}>
                    <path className={css.connector_shade} d={shade} />
                    <path className={css.connector_track} d={d} />
                    <path className={css.connector_hollow} d={d} />
                    {head && <path className={css.connector_head} d={head} />}
                    {color && (
                        <>
                            <path className={css.connector_edge} d={d} pathLength={1} />
                            <path className={css.connector_flow} d={d} pathLength={1} />
                            <path className={css.connector_gloss} d={gloss} pathLength={1} />
                            {head && <path className={`${css.connector_head} ${css.connector_head_on}`} d={head} />}
                        </>
                    )}
                </g>
            ))}
        </svg>
    );
};
