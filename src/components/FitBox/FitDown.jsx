import { useLayoutEffect, useMemo, useRef, useState } from "react";
import css from "./FitBox.module.css";
import { SceneContext, useCompact, useSceneRoom } from "./compact.js";

const sideReach = (content) => {
    const middle = content.offsetWidth / 2;
    let reach = 0;
    content.querySelectorAll("[data-side]").forEach((item) => {
        let left = 0;
        let node = item;
        while (node && node !== content) {
            left += node.offsetLeft;
            node = node.offsetParent;
        }
        if (node !== content) return;
        reach = Math.max(reach, middle - left, left + item.offsetWidth - middle);
    });
    return Math.ceil(reach * 2) + 12;
};

const FittedDown = ({ children, min, spread, live }) => {
    const boxRef = useRef(null);
    const contentRef = useRef(null);
    const zoomRef = useRef(1);
    const [zoom, setZoom] = useState(1);

    useLayoutEffect(() => {
        const box = boxRef.current;
        const content = contentRef.current;
        if (!box || !content) return undefined;
        const fit = () => {
            const room = box.clientWidth;
            const natural = spread ? Math.max(content.offsetWidth, sideReach(content)) : content.offsetWidth;
            if (room <= 0 || !natural) return;
            const next = Math.max(min, Math.min(1, Math.floor((room / natural) * 500) / 500));
            if (Math.abs(next - zoomRef.current) < 0.003) return;
            zoomRef.current = next;
            setZoom(next);
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(box);
        observer.observe(content);
        return () => observer.disconnect();
    }, [min, spread]);

    return (
        <div ref={boxRef} className={css.down} data-live-hud={live ? "" : undefined}>
            <div ref={contentRef} className={css.content} style={{ zoom }}>
                {children}
            </div>
        </div>
    );
};

export const FitDown = ({ children, min = 0.3, spread = null, live = false }) => {
    const compact = useCompact();
    return compact ? <FittedDown min={min} spread={spread} live={live}>{children}</FittedDown> : children;
};

const FittedScene = ({ children, width, height }) => {
    const room = useSceneRoom();
    const zoom = Math.min(1, room.width / width, room.height / height);
    const wide = room.width / zoom;
    const tall = room.height / zoom;
    const units = { "--scene-w": `${wide / 16}rem`, "--scene-h": `${tall / 16}rem`, "--scene-m": `${Math.min(tall, wide * 0.8) / 16}rem` };
    const scene = useMemo(() => ({ vw: (part) => `${part / zoom}vw`, vh: (part) => `${part / zoom}vh` }), [zoom]);
    return (
        <SceneContext.Provider value={scene}>
            <div className={css.scene} style={{ zoom, ...units }}>{children}</div>
        </SceneContext.Provider>
    );
};

export const FitScene = ({ children, width = 1240, height = 620 }) => {
    const compact = useCompact();
    if (!children) return null;
    return compact ? <FittedScene width={width} height={height}>{children}</FittedScene> : children;
};
