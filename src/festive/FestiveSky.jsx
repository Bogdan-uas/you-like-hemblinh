import { useEffect, useRef, useState } from "react";

const MAX_DPR = 1.5;
const SPRITE_PX = 96;

const canUseWorker = () => typeof Worker === "function" && typeof OffscreenCanvas === "function" && typeof createImageBitmap === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype && "roundRect" in CanvasRenderingContext2D.prototype;
const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const viewOf = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight, dpr: Math.min(MAX_DPR, window.devicePixelRatio || 1) });

const bitmapOf = async (svg) => {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", SPRITE_PX);
    copy.setAttribute("height", SPRITE_PX);
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    await image.decode();
    return createImageBitmap(image);
};

const DomSky = ({ particles, drift }) => (
    <div className="festive_sky" data-drift={drift} aria-hidden="true">
        {particles.map((particle) => {
            const Glyph = particle.Icon;
            return (
                <span key={particle.key} className="festive_particle" style={particle.style}>
                    <span className="festive_sway">{particle.confetti ? <span className="festive_confetti" /> : <Glyph className="festive_glyph" />}</span>
                </span>
            );
        })}
    </div>
);

const WorkerSky = ({ particles, drift, onFail }) => {
    const skyRef = useRef(null);
    const inkRef = useRef(null);

    useEffect(() => {
        if (wantsStill()) return undefined;
        const sky = skyRef.current;
        let live = true;
        let worker = null;
        let canvas = null;

        const resize = () => worker?.postMessage({ type: "size", view: viewOf() });

        const start = async () => {
            const glyphs = [...inkRef.current.children];
            const sprites = await Promise.all(glyphs.map(bitmapOf));
            if (!live) return;
            worker = new Worker(new URL("./sky.worker.js", import.meta.url), { type: "module" });
            worker.onerror = () => live && onFail();
            canvas = document.createElement("canvas");
            canvas.className = "festive_canvas";
            sky.appendChild(canvas);
            const offscreen = canvas.transferControlToOffscreen();
            const plans = particles.filter((p) => !p.confetti);
            worker.postMessage(
                {
                    type: "start",
                    canvas: offscreen,
                    sprites,
                    particles: particles.map((p) => ({ ...p.motion, confetti: p.confetti, sprite: plans.indexOf(p) })),
                    drift,
                    view: viewOf(),
                },
                [offscreen, ...sprites],
            );
            window.addEventListener("resize", resize);
        };

        start().catch(() => live && onFail());

        return () => {
            live = false;
            window.removeEventListener("resize", resize);
            worker?.terminate();
            canvas?.remove();
        };
    }, [particles, drift, onFail]);

    return (
        <div ref={skyRef} className="festive_sky" aria-hidden="true">
            <div ref={inkRef} hidden>
                {particles.map((particle) => {
                    const Glyph = particle.Icon;
                    return Glyph ? <Glyph key={particle.key} style={{ color: particle.motion.tone }} /> : null;
                })}
            </div>
        </div>
    );
};

export const FestiveSky = (props) => {
    const [drawn, setDrawn] = useState(canUseWorker);
    const [fail] = useState(() => () => setDrawn(false));
    return drawn ? <WorkerSky {...props} onFail={fail} /> : <DomSky {...props} />;
};
