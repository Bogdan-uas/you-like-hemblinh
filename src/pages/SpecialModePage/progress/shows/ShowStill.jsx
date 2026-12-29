import { useEffect, useState } from "react";
import cos from "../Cosmetics.module.css";
import { canUseWorker } from "./screen.js";
import { paintStill } from "./stills.js";

const made = new Map();
const ready = new Map();
let worker = null;
const waiting = new Map();

const stillOf = (type, kind) => {
    const key = `${type}:${kind}`;
    if (made.has(key)) return made.get(key);
    const dpr = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
    const still = new Promise((resolve) => {
        const local = () => {
            const canvas = document.createElement("canvas");
            paintStill(canvas, type, kind, dpr);
            canvas.toBlob(resolve);
        };
        if (!canUseWorker()) {
            local();
            return;
        }
        if (!worker) {
            worker = new Worker(new URL("./stills.worker.js", import.meta.url), { type: "module" });
            worker.onmessage = ({ data }) => {
                waiting.get(data.key)?.(data.image);
                waiting.delete(data.key);
            };
        }
        waiting.set(key, resolve);
        worker.postMessage({ key, type, kind, dpr });
    }).then((blob) => {
        const url = URL.createObjectURL(blob);
        ready.set(key, url);
        return url;
    });
    made.set(key, still);
    return still;
};

export function ShowStill({ type, kind }) {
    const [url, setUrl] = useState(() => ready.get(`${type}:${kind}`) ?? null);
    useEffect(() => {
        let live = true;
        stillOf(type, kind).then((made) => {
            if (live) setUrl(made);
        });
        return () => {
            live = false;
        };
    }, [type, kind]);
    const look = type === "level" ? cos.pv_scene : cos.pv_confetti;
    return url ? <img src={url} className={look} alt="" draggable={false} /> : <span className={look} />;
}
