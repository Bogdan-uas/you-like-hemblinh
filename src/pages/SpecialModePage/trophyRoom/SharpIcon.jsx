import { useEffect, useRef, useSyncExternalStore } from "react";
import { canBake, pictureOf, watchIcon } from "../../../components/EpicTrophyIcon/trophyImages.js";
import { paintSharp, vectorPicture } from "./sharpPicture.js";

const BASE_STEP = 640;
const CLOSE = 1.3;
const SPARE = 0.2;

const SharpIcon = ({ stage, icon, ratio, size, style, title }) => {
    const [name, draw] = icon;
    const filter = canBake(style?.filter) ? style.filter : undefined;
    const watch = useRef(null);
    if (watch.current?.name !== name) watch.current = { name, subscribe: (listener) => watchIcon(name, draw, filter, null, BASE_STEP, listener) };
    const ready = useSyncExternalStore(watch.current.subscribe, () => pictureOf(name, draw, filter, null, BASE_STEP));
    const { src, pad } = ready.bitmap || !stage.picture ? ready : { src: stage.picture.src, pad: stage.pad };
    const boxRef = useRef(null);
    const baseRef = useRef(null);
    const hostRef = useRef(null);
    const drawRef = useRef(draw);

    useEffect(() => {
        drawRef.current = draw;
    });

    useEffect(() => {
        const base = baseRef.current;
        const host = hostRef.current;
        let job = null;
        let turn = 0;

        const paint = async () => {
            const own = ++turn;
            job?.cancel();
            const image = await vectorPicture([name, drawRef.current]);
            if (own !== turn || !boxRef.current) return;
            const { x, y, z } = stage.view;
            const width = boxRef.current.offsetWidth;
            const height = boxRef.current.offsetHeight;
            const dpr = window.devicePixelRatio || 1;
            const screen = { width: window.innerWidth, height: window.innerHeight };
            const centre = { x: screen.width / 2 + x, y: screen.height / 2 + y - stage.lift * z };
            const spare = SPARE * screen.width;
            const snap = (local, middle, half) => half + (Math.floor((middle + (local - half) * z) * dpr) / dpr - middle) / z;
            const left = snap(Math.max(0, (-spare - centre.x) / z + width / 2), centre.x, width / 2);
            const top = snap(Math.max(0, (-spare - centre.y) / z + height / 2), centre.y, height / 2);
            const right = Math.min(width, (screen.width + spare - centre.x) / z + width / 2);
            const bottom = Math.min(height, (screen.height + spare - centre.y) / z + height / 2);
            if (right <= left || bottom <= top) return;
            job = paintSharp(image, { width, height, left, top, right, bottom, density: dpr * z * (z <= CLOSE ? 1.5 : 1) });
            const { canvas, scale } = await job.done;
            if (own !== turn) return;
            Object.assign(canvas.style, { position: "absolute", left: `${left}px`, top: `${top}px`, width: `${canvas.width / scale}px`, height: `${canvas.height / scale}px`, transition: "none" });
            host.replaceChildren(canvas);
            base.style.visibility = z > CLOSE ? "hidden" : "";
        };

        const onView = (settled) => {
            if (settled) paint();
            else {
                turn++;
                job?.cancel();
                base.style.visibility = "";
            }
        };
        stage.listeners.add(onView);
        if (stage.landed) paint();
        return () => {
            turn++;
            job?.cancel();
            stage.listeners.delete(onView);
        };
    }, [name, stage]);

    return (
        <span ref={boxRef} title={title} style={{ position: "relative", display: "block", flexShrink: 0, width: size * ratio, height: size }}>
            <img
                ref={baseRef}
                src={src}
                alt=""
                decoding="sync"
                draggable={false}
                style={{ position: "absolute", left: "50%", top: `${-pad * 100}%`, height: `${(1 + pad * 2) * 100}%`, width: "auto", maxWidth: "none", transform: "translateX(-50%)", transition: "none" }}
            />
            <span ref={hostRef} style={{ position: "absolute", inset: 0 }} />
        </span>
    );
};

export default SharpIcon;
