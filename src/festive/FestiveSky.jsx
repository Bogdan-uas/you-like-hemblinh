import { useEffect, useMemo, useRef, useState } from "react";
import { FESTIVE_SETTINGS_EVENT } from "./festiveState.js";
import { onShelfChange, topShelf } from "./shelf.js";
import { CLEAR_EVENT, forgetPile, keepsPile, readPile, watchPile, writePile } from "./pileTouch.js";

const MAX_DPR = 1.5;
const SPRITE_PX = 88;

const canUseWorker = () => typeof Worker === "function" && typeof OffscreenCanvas === "function" && typeof createImageBitmap === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype && "roundRect" in CanvasRenderingContext2D.prototype;
const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const whenIdle = (run) => (window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 250 }) : setTimeout(run, 0));
const dropIdle = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
const unitOf = () => (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
const viewOf = (lift) => ({ width: document.documentElement.clientWidth, height: window.innerHeight, dpr: Math.min(MAX_DPR, window.devicePixelRatio || 1), unit: unitOf(), lift });

const liftOf = (shelf = null) => {
    const screen = shelf?.closest("[data-festive-clear]") ?? null;
    const footer = [...document.querySelectorAll("[data-page-floor]")].find((node) => node.closest("[data-festive-clear]") === screen);
    if (!footer) return 0;
    const { top, bottom } = footer.getBoundingClientRect();
    return bottom >= window.innerHeight - 2 && top < window.innerHeight ? Math.min(160, Math.round(window.innerHeight - top)) : 0;
};

const ceilingOf = () => {
    const header = document.querySelector("[data-festive-ceiling]");
    return header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
};

const alphaOf = (color) => {
    if (color === "transparent") return 0;
    const part = color.match(/^rgba\(.*,\s*([\d.]+)\)$/) ?? color.match(/\/\s*([\d.]+)\)$/);
    return part ? parseFloat(part[1]) : 1;
};

const isSolid = (look) => look.backgroundImage.includes("gradient") || alphaOf(look.backgroundColor) > 0.85;

const coveredAt = (x, y) => {
    for (let node = document.elementFromPoint(x, y); node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
        if (node.dataset.festiveClear !== undefined) return false;
        if (node.offsetWidth < window.innerWidth * 0.97 || node.offsetHeight < 60) continue;
        if (isSolid(getComputedStyle(node))) return true;
    }
    return false;
};

const isCovered = (lift) => [0.04, 0.27, 0.5, 0.73, 0.96].every((part) => coveredAt(document.documentElement.clientWidth * part, window.innerHeight - lift - 5));

const ledgeIds = new WeakMap();
let ledgeCount = 0;

const ledgesOf = () =>
    [...document.querySelectorAll("[data-festive-ledge]")].flatMap((node) => {
        const box = node.getBoundingClientRect();
        if (box.width < 40 || box.height < 16 || box.top < 40 || box.top > window.innerHeight - 20) return [];
        if (!ledgeIds.has(node)) {
            ledgeCount += 1;
            ledgeIds.set(node, { id: ledgeCount, round: parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0 });
        }
        const { id, round } = ledgeIds.get(node);
        const front = document.elementFromPoint(box.left + box.width / 2, box.top + Math.min(12, box.height / 2));
        return [{ id, x: Math.round(box.left), y: Math.round(box.top), w: Math.round(box.width), h: Math.round(box.height), round: Math.min(round, box.height / 2), covered: !front || !node.contains(front) }];
    });

const sameLedges = (a, b) => a.length === b.length && a.every((one, i) => one.id === b[i].id && one.covered === b[i].covered && Math.abs(one.x - b[i].x) < 3 && Math.abs(one.y - b[i].y) < 3 && Math.abs(one.w - b[i].w) < 3 && Math.abs(one.h - b[i].h) < 3);

const iconIds = new Map();
const iconId = (Icon) => {
    if (!iconIds.has(Icon)) iconIds.set(Icon, iconIds.size);
    return iconIds.get(Icon);
};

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
                    <span className="festive_sway">{!particle.Icon ? <span className="festive_confetti" /> : <Glyph className="festive_glyph" />}</span>
                </span>
            );
        })}
    </div>
);

const spritesOf = (particles) => {
    const found = new Map();
    particles.forEach((particle) => {
        const id = particle.Icon ? `${particle.kind}|${particle.tone}|${iconId(particle.Icon)}` : null;
        if (id && !found.has(id)) found.set(id, { id, Icon: particle.Icon, tone: particle.tone, kind: particle.kind, at: found.size });
    });
    return found;
};

const WorkerSky = ({ particles, theme, onFail }) => {
    const skyRef = useRef(null);
    const groundRef = useRef(null);
    const inkRef = useRef(null);
    const inks = useMemo(() => spritesOf(particles), [particles]);

    useEffect(() => {
        if (wantsStill()) return undefined;
        const sky = skyRef.current;
        const floor = groundRef.current;
        let live = true;
        let worker = null;
        let watch = null;
        let canvases = [];
        let lift = 0;
        let ceiling = 0;
        let ledges = [];
        let timer = null;
        let idle = 0;
        let shelf = null;
        let hidden = false;
        let forget = null;
        let kept = keepsPile();

        const place = () => {
            const [, low, stage] = canvases;
            if (!low) return;
            const view = { ...viewOf(lift), top: ceiling };
            low.style.width = "100%";
            low.style.height = `${Math.min(380, Math.round(view.height * 0.6))}px`;
            stage.style.width = "100%";
            stage.style.height = `${Math.min(480, Math.round(view.height * 0.75))}px`;
            (shelf ?? floor).style.bottom = `${lift}px`;
            worker.postMessage({ type: "size", view });
        };

        const checkFloor = () => {
            if (theme.pile) {
                const found = shelf ? ledgesOf().filter((ledge) => !ledge.covered) : ledgesOf();
                if (!sameLedges(found, ledges)) {
                    ledges = found;
                    worker.postMessage({ type: "ledges", ledges });
                }
            }
            const next = liftOf(shelf);
            const top = shelf ? 0 : ceilingOf();
            const covered = isCovered(next);
            if (covered !== hidden) {
                hidden = covered;
                worker.postMessage({ type: "hidden", hidden });
            }
            if (next === lift && top === ceiling) return;
            lift = next;
            ceiling = top;
            place();
        };

        const moveIn = () => {
            const next = topShelf();
            if (next === shelf) return;
            shelf = next;
            const host = shelf ?? floor;
            canvases.slice(1).forEach((canvas) => host.appendChild(canvas));
            host.style.bottom = `${lift}px`;
            checkFloor();
        };

        const onClear = () => worker?.postMessage({ type: "clear" });
        const onSettings = () => {
            const keeps = keepsPile();
            if (keeps === kept) return;
            kept = keeps;
            if (keeps) worker?.postMessage({ type: "save" });
            else forgetPile();
        };

        const start = async () => {
            const glyphs = [...inkRef.current.children];
            const sprites = await Promise.all(glyphs.map(bitmapOf));
            if (!live) return;
            worker = new Worker(new URL("./sky.worker.js", import.meta.url), { type: "module" });
            worker.onerror = () => live && onFail();
            canvases = [sky, floor, floor].map((host, i) => {
                const canvas = document.createElement("canvas");
                canvas.className = ["festive_canvas", "festive_floor", "festive_stage"][i];
                host.appendChild(canvas);
                return canvas;
            });
            lift = liftOf();
            ceiling = ceilingOf();
            const [high, low, stage] = canvases.map((canvas) => canvas.transferControlToOffscreen());
            const list = [...inks.values()];
            worker.postMessage(
                {
                    type: "start",
                    sky: high,
                    ground: low,
                    stage,
                    sprites,
                    flakes: particles.map((p) => {
                        const ink = p.Icon ? inks.get(`${p.kind}|${p.tone}|${iconId(p.Icon)}`) : null;
                        return { kind: p.kind, depth: p.depth, scale: p.kind === "lantern" ? 1 : undefined, sprite: ink?.at, tone: p.kind === "confetti" ? p.tone : null };
                    }),
                    plan: {
                        pile: theme.pile ?? null,
                        figure: theme.figure ?? null,
                        tool: theme.figure?.tool ?? "broom",
                        accent: theme.accent,
                        wind: theme.wind ?? 0,
                        gusty: theme.gusty ?? 1,
                        leaves: list.filter((ink) => ink.kind === "leaf").map((ink) => ink.at),
                    },
                    shot: theme.pile ? readPile(theme.pile) : null,
                    view: { ...viewOf(lift), top: ceiling },
                },
                [high, low, stage, ...sprites],
            );
            place();
            watch = watchPile(worker);
            worker.onmessage = ({ data }) => {
                if (data.type === "ground") watch.update(data);
                else if (data.type === "save") writePile(theme.pile, data.shot);
            };
            window.addEventListener("resize", place);
            window.addEventListener(CLEAR_EVENT, onClear);
            window.addEventListener(FESTIVE_SETTINGS_EVENT, onSettings);
            checkFloor();
            moveIn();
            forget = onShelfChange(moveIn);
            timer = setInterval(() => {
                if (idle || document.hidden) return;
                idle = whenIdle(() => {
                    idle = 0;
                    if (live) checkFloor();
                });
            }, 300);
        };

        start().catch(() => live && onFail());

        return () => {
            live = false;
            clearInterval(timer);
            if (idle) dropIdle(idle);
            forget?.();
            window.removeEventListener("resize", place);
            window.removeEventListener(CLEAR_EVENT, onClear);
            window.removeEventListener(FESTIVE_SETTINGS_EVENT, onSettings);
            watch?.stop();
            worker?.terminate();
            canvases.forEach((canvas) => canvas.remove());
        };
    }, [particles, inks, theme, onFail]);

    return (
        <>
            <div ref={groundRef} className="festive_ground" aria-hidden="true" />
            <div ref={skyRef} className="festive_sky" aria-hidden="true">
                <div ref={inkRef} hidden>
                    {[...inks.values()].map((ink) => {
                        const Glyph = ink.Icon;
                        return <Glyph key={ink.id} style={{ color: ink.tone }} />;
                    })}
                </div>
            </div>
        </>
    );
};

export const FestiveSky = ({ particles, theme }) => {
    const [drawn, setDrawn] = useState(canUseWorker);
    const [fail] = useState(() => () => setDrawn(false));
    return drawn ? <WorkerSky particles={particles} theme={theme} onFail={fail} /> : <DomSky particles={particles} drift={theme.drift} />;
};
