import { useEffect, useRef, useState } from "react";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { CENTER, MOST_ZOOM, cutPhoto, keepInside, sidesOf } from "./photoCrop.js";

const STEP = 0.04;
const MOVES = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };

const gapOf = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);

export function PhotoCrop({ photo, isBanner = false, onCancel, onUse }) {
    const [view, setView] = useState(CENTER);
    const [sending, setSending] = useState(false);
    const stageRef = useRef(null);
    const pointers = useRef(new Map());
    const { wide, tall } = sidesOf(photo);
    const change = (next) => setView((now) => keepInside(photo, next(now)));

    useEffect(() => {
        const stage = stageRef.current;
        const onWheel = (event) => {
            event.preventDefault();
            setView((now) => keepInside(photo, { ...now, zoom: now.zoom * Math.exp(-event.deltaY / 600) }));
        };
        stage.addEventListener("wheel", onWheel, { passive: false });
        return () => stage.removeEventListener("wheel", onWheel);
    }, [photo]);

    const onPointerDown = (event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    };

    const onPointerMove = (event) => {
        const held = pointers.current;
        const last = held.get(event.pointerId);
        if (!last || sending) return;
        const stage = stageRef.current.getBoundingClientRect();
        const before = held.size === 2 ? gapOf([...held.values()]) : 0;
        held.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const pinch = before ? gapOf([...held.values()]) / before : 1;
        const across = stage.width * held.size;
        const down = stage.height * held.size;
        change(({ x, y, zoom }) => ({ x: x + (event.clientX - last.x) / across, y: y + (event.clientY - last.y) / down, zoom: zoom * pinch }));
    };

    const onPointerEnd = (event) => pointers.current.delete(event.pointerId);

    const use = async () => {
        setSending(true);
        await onUse(() => cutPhoto(photo, view));
        setSending(false);
    };

    return (
        <>
            <p className={css.dialog_text}>Drag the picture to the right spot and zoom in if you want. {isBanner ? "This is the part everyone sees on a computer. Phones show about the part between the two lines." : "Only the part inside the circle is used."}</p>
            <div
                ref={stageRef}
                className={`${css.crop} ${isBanner ? css.crop_banner : ""}`}
                role="group"
                aria-label="Move the picture with the arrow keys"
                tabIndex={0}
                data-crop
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onKeyDown={(event) => {
                    const move = MOVES[event.key];
                    if (!move) return;
                    event.preventDefault();
                    change((now) => ({ ...now, x: now.x + move[0], y: now.y + move[1] }));
                }}
            >
                <img
                    src={photo.url}
                    alt=""
                    draggable={false}
                    className={css.crop_image}
                    style={{ width: `${wide * 100}%`, height: `${tall * 100}%`, transform: `translate(${(view.x / wide) * 100 - 50}%, ${(view.y / tall) * 100 - 50}%) scale(${view.zoom})` }}
                />
                <span className={isBanner ? css.crop_middle : css.crop_ring} />
            </div>
            <label className={css.zoom}>
                <span>Zoom</span>
                <input type="range" min="1" max={MOST_ZOOM} step="0.01" value={view.zoom} onChange={(event) => change((now) => ({ ...now, zoom: Number(event.target.value) }))} />
            </label>
            <p className={css.dialog_note}>Everyone can see it on your public profile, right away. Nothing sexual, violent or hateful, and no photos of other people without their permission. Hidden data of the photo, like the place it was taken, is removed.</p>
            <div className={css.dialog_buttons}>
                <button type="button" className={page.cancel_button} disabled={sending} onClick={onCancel}>Cancel</button>
                <button type="button" className={`${page.gamble_button} ${sending ? page.locked : ""}`} disabled={sending} onClick={use}>{sending ? "Uploading..." : isBanner ? "Use this banner" : "Use this picture"}</button>
            </div>
        </>
    );
}
