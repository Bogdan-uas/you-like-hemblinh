import { useEffect, useState } from "react";
import cos from "../Cosmetics.module.css";
import { canUseWorker } from "./screen.js";
import { paintStill } from "./stills.js";
import { useLightLevels } from "../cosmeticLooks.js";

const made = new Map();
const ready = new Map();
let worker = null;
const waiting = new Map();

const keyOf = (type, kind, light) => `${type}:${kind}${light ? ":light" : ""}`;

const stillOf = (type, kind, light) => {
    const key = keyOf(type, kind, light);
    if (made.has(key)) return made.get(key);
    const dpr = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
    const still = new Promise((resolve) => {
        const local = () => {
            const canvas = document.createElement("canvas");
            paintStill(canvas, type, kind, dpr, light);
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
        worker.postMessage({ key, type, kind, dpr, light });
    }).then((blob) => {
        const url = URL.createObjectURL(blob);
        ready.set(key, url);
        return url;
    });
    made.set(key, still);
    return still;
};

export function ShowStill({ type, kind }) {
    const bright = useLightLevels();
    const light = type === "level" && bright;
    const [url, setUrl] = useState(() => ready.get(keyOf(type, kind, light)) ?? null);
    useEffect(() => {
        let live = true;
        stillOf(type, kind, light).then((made) => {
            if (live) setUrl(made);
        });
        return () => {
            live = false;
        };
    }, [type, kind, light]);
    const look = type === "level" ? cos.pv_scene : cos.pv_confetti;
    return url ? <img src={url} className={look} alt="" draggable={false} /> : <span className={look} />;
}
