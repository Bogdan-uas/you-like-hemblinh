import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tr } from "../../i18n/translate.js";
import { COLORS } from "../../pages/SpecialModePage/logic/colors.js";
import { lockPageScroll } from "../../components/PageScrollbar/scrollLock.js";
import { canUseWorker, screenOf, wantsStill } from "../../pages/SpecialModePage/progress/shows/screen.js";
import { endNight, reachMidnight } from "./midnight.js";
import { playNight } from "./nightStage.js";
import { TALKS, partyPlan, partySpot } from "./partyPlan.js";
import css from "./NewYear.module.css";

const STAY_MS = 30000;
const LEAVE_MS = 700;
const GRACE_MS = 1400;
const PLAY_MS = 12000;
const SPEECH = [
    "Happy New Year, friend! All 64 teams are here, and even Biscuit woke up!",
    "May your picks be lucky, your streaks be long and your frames be shiny!",
    "One glass of bubbly, then back to the books. Well, maybe two.",
];

function NightCanvas({ year, zeroAt, late, tapRef }) {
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
        const base = { year, late, zeroAt: performance.timeOrigin + zeroAt, label: String(tr("Nah, I'd party")), names: Object.values(COLORS).map((team) => String(tr(`Team ${team.name}`))) };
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
        tapRef.current = (kind, ...at) => {
            if (worker) worker.postMessage({ [kind]: at });
            else night?.[kind](...at);
        };
        return () => {
            window.removeEventListener("resize", onResize);
            tapRef.current = null;
            worker?.terminate();
            night?.stop();
            host.replaceChildren();
        };
    }, [year, zeroAt, late, tapRef]);

    return <div ref={hostRef} className={css.scene} aria-hidden="true" />;
}

const placeOf = () => {
    const screen = screenOf();
    const { wendel } = partyPlan(screen);
    return { "--from-right": `${Math.max(0, screen.w - wendel.x)}px`, "--from-bottom": `${screen.h - wendel.y + wendel.tall * 1.03}px` };
};

function WendelSays({ zeroAt }) {
    const [said, setSaid] = useState(-1);
    const [isOver, setIsOver] = useState(false);
    const [place, setPlace] = useState(placeOf);

    useEffect(() => {
        const after = (seconds, act) => setTimeout(act, Math.max(0, zeroAt + seconds * 1000 - performance.now()));
        const timers = TALKS.flatMap(({ from, to }, i) => [
            after(from, () => {
                setIsOver(false);
                setSaid(i);
            }),
            after(to, () => setIsOver(true)),
        ]);
        return () => timers.forEach(clearTimeout);
    }, [zeroAt]);

    useLayoutEffect(() => {
        const onResize = () => setPlace(placeOf());
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    if (said < 0) return null;
    return (
        <p key={said} className={css.says} style={place} data-over={isOver || undefined}>
            {tr(SPEECH[said])}
        </p>
    );
}

export default function NewYearNight({ year, lead, late, from }) {
    const zeroAt = from + lead * 1000;
    const [isMidnight, setIsMidnight] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);
    const tapRef = useRef(null);
    const goRef = useRef(null);
    const overRef = useRef({ timer: null, at: 0 });

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsMidnight(true);
            reachMidnight();
        }, Math.max(0, zeroAt - performance.now()));
        const over = overRef.current;
        over.at = zeroAt + STAY_MS;
        const watch = () => {
            const left = over.at - performance.now();
            if (left > 0) over.timer = setTimeout(watch, left);
            else setIsLeaving(true);
        };
        watch();
        return () => {
            clearTimeout(timer);
            clearTimeout(over.timer);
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
        if (!isMidnight) return undefined;
        const measure = () => {
            const go = goRef.current;
            tapRef.current?.("keepOff", go.offsetLeft, go.offsetLeft + go.offsetWidth, go.offsetParent.offsetTop + go.offsetTop + go.offsetHeight);
        };
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [isMidnight]);

    useEffect(() => {
        if (!isLeaving) return undefined;
        const timer = setTimeout(endNight, LEAVE_MS);
        return () => clearTimeout(timer);
    }, [isLeaving]);

    const stayLonger = () => {
        overRef.current.at = Math.max(overRef.current.at, performance.now() + PLAY_MS);
    };

    const leave = ({ target, clientX, clientY }) => {
        if (!isMidnight || performance.now() - zeroAt < GRACE_MS) return;
        if (!target.closest("button") && partySpot(partyPlan(screenOf()), clientX, clientY)) {
            stayLonger();
            tapRef.current?.("tap", clientX, clientY);
        } else setIsLeaving(true);
    };

    const point = ({ pointerType, clientX, clientY }) => {
        if (!isMidnight || isLeaving || pointerType === "touch") return;
        if (partySpot(partyPlan(screenOf()), clientX, clientY)) stayLonger();
        tapRef.current?.("point", clientX, clientY);
    };

    return (
        <div className={css.night} data-open={isMidnight && !isLeaving ? "" : undefined} data-leaving={isLeaving || undefined} data-key-blocker={isMidnight && !isLeaving ? "" : undefined} onClick={leave} onPointerMove={point} onPointerLeave={() => tapRef.current?.("point", -1, -1)}>
            <NightCanvas year={year} zeroAt={zeroAt} late={late} tapRef={tapRef} />
            {isMidnight ? <WendelSays zeroAt={zeroAt} /> : null}
            {isMidnight ? (
                <div className={css.wish} role="status">
                    <h2 className={css.title}>Happy New Year!</h2>
                    <p className={css.line}>{`${year - 1} is history. May your picks in ${year} be even better!`}</p>
                    <button ref={goRef} type="button" className={css.go} data-own-motion="">
                        {`Let's go, ${year}!`}
                    </button>
                </div>
            ) : null}
        </div>
    );
}
