import { useEffect, useRef } from "react";
import { playShow } from "./stage.js";
import { canUseWorker, screenOf, wantsStill } from "./screen.js";

export function ShowCanvas({ type, kind, envOf, className, startedAt = 0, seed = 7, onReady, onDone }) {
    const hostRef = useRef(null);
    const callsRef = useRef({ onReady, onDone });

    useEffect(() => {
        callsRef.current = { onReady, onDone };
    });

    useEffect(() => {
        const host = hostRef.current;
        const env = { ...screenOf(), seed, still: wantsStill(), ...envOf?.() };
        const ready = () => callsRef.current.onReady?.();
        const done = () => callsRef.current.onDone?.();
        const makeSheet = () => {
            const canvas = document.createElement("canvas");
            canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
            host.replaceChildren(canvas);
            return canvas;
        };
        const playHere = () => playShow({ canvas: makeSheet(), type, kind, env, startedAt, onReady: ready, onDone: done });
        let stop = null;
        if (canUseWorker()) {
            const worker = new Worker(new URL("./show.worker.js", import.meta.url), { type: "module" });
            const sheet = makeSheet().transferControlToOffscreen();
            worker.onmessage = ({ data }) => (data === "done" ? done() : ready());
            worker.onerror = () => {
                worker.terminate();
                stop = playHere();
            };
            worker.postMessage({ canvas: sheet, type, kind, env, startedAt }, [sheet]);
            stop = () => worker.terminate();
        } else stop = playHere();
        return () => {
            stop();
            host.replaceChildren();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type, kind]);

    return <div ref={hostRef} className={className} aria-hidden="true" />;
}
