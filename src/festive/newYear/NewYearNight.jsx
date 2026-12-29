import { useEffect, useRef, useState } from "react";
import { lockPageScroll } from "../../components/PageScrollbar/scrollLock.js";
import { canUseWorker, screenOf, wantsStill } from "../../pages/SpecialModePage/progress/shows/screen.js";
import { endNight, reachMidnight } from "./midnight.js";
import { playNight } from "./nightStage.js";
import css from "./NewYear.module.css";

const STAY_MS = 24000;
const LEAVE_MS = 700;
const GRACE_MS = 1400;

function NightCanvas({ year, zeroAt, late }) {
    const hostRef = useRef(null);

    useEffect(() => {
        const host = hostRef.current;
        const makeSheet = () => {
            const canvas = document.createElement("canvas");
            canvas.className = css.sheet;
            host.replaceChildren(canvas);
            return canvas;
        };
        const envOf = () => ({ ...screenOf(), still: wantsStill() });
        const base = { year, late, zeroAt: performance.timeOrigin + zeroAt };
        let night = null;
        let worker = null;
        const playHere = () => {
            night = playNight({ ...base, canvas: makeSheet(), env: envOf() });
        };
        if (canUseWorker()) {
            worker = new Worker(new URL("./night.worker.js", import.meta.url), { type: "module" });
            const sheet = makeSheet().transferControlToOffscreen();
            worker.onerror = () => {
                worker.terminate();
                worker = null;
                playHere();
            };
            worker.postMessage({ ...base, canvas: sheet, env: envOf() }, [sheet]);
        } else playHere();
        const onResize = () => {
            if (worker) worker.postMessage({ resize: envOf() });
            else night?.resize(envOf());
        };
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("resize", onResize);
            worker?.terminate();
            night?.stop();
            host.replaceChildren();
        };
    }, [year, zeroAt, late]);

    return <div ref={hostRef} className={css.scene} aria-hidden="true" />;
}

export default function NewYearNight({ year, lead, late, from }) {
    const zeroAt = from + lead * 1000;
    const [isMidnight, setIsMidnight] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsMidnight(true);
            reachMidnight();
        }, Math.max(0, zeroAt - performance.now()));
        const over = setTimeout(() => setIsLeaving(true), Math.max(0, zeroAt - performance.now()) + STAY_MS);
        return () => {
            clearTimeout(timer);
            clearTimeout(over);
        };
    }, [zeroAt]);

    useEffect(() => {
        if (!isMidnight || isLeaving) return undefined;
        const unlock = lockPageScroll();
        const onKey = (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopImmediatePropagation();
            if (performance.now() - zeroAt > GRACE_MS) setIsLeaving(true);
        };
        window.addEventListener("keydown", onKey, true);
        return () => {
            unlock();
            window.removeEventListener("keydown", onKey, true);
        };
    }, [isMidnight, isLeaving, zeroAt]);

    useEffect(() => {
        if (!isLeaving) return undefined;
        const timer = setTimeout(endNight, LEAVE_MS);
        return () => clearTimeout(timer);
    }, [isLeaving]);

    const leave = () => {
        if (isMidnight && performance.now() - zeroAt > GRACE_MS) setIsLeaving(true);
    };

    return (
        <div className={css.night} data-open={isMidnight && !isLeaving ? "" : undefined} data-leaving={isLeaving || undefined} data-key-blocker={isMidnight && !isLeaving ? "" : undefined} onClick={leave}>
            <NightCanvas year={year} zeroAt={zeroAt} late={late} />
            {isMidnight ? (
                <div className={css.wish} role="status">
                    <h2 className={css.title}>Happy New Year!</h2>
                    <p className={css.line}>{`${year - 1} is history. May your picks in ${year} be even better!`}</p>
                    <button type="button" className={css.go} data-own-motion="">
                        {`Let's go, ${year}!`}
                    </button>
                </div>
            ) : null}
        </div>
    );
}
