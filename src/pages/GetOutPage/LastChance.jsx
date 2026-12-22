import { useEffect, useRef, useState } from "react";
import { Die } from "../HomePage/DoorCards.jsx";
import css from "./GetOutPage.module.css";

const DECIDE_MS = 6500;
const ROLL_MS = 950;
const FACE_MS = 85;
const RESULT_MS = 1400;
const WIN_FROM = 4;

export default function LastChance({ onWin, onResume }) {
    const [state, setState] = useState("ask");
    const [face, setFace] = useState(6);
    const timers = useRef([]);

    useEffect(() => {
        const list = timers.current;
        list.push(setTimeout(onResume, DECIDE_MS));
        return () => list.forEach((timer) => clearTimeout(timer));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const roll = () => {
        if (state !== "ask") return;
        timers.current.forEach((timer) => clearTimeout(timer));
        timers.current.length = 0;
        setState("rolling");
        const spin = setInterval(() => setFace(1 + Math.floor(Math.random() * 6)), FACE_MS);
        timers.current.push(spin);
        timers.current.push(
            setTimeout(() => {
                clearInterval(spin);
                const value = 1 + Math.floor(Math.random() * 6);
                const won = value >= WIN_FROM;
                setFace(value);
                setState(won ? "won" : "lost");
                timers.current.push(setTimeout(() => (won ? onWin(value) : onResume()), RESULT_MS));
            }, ROLL_MS)
        );
    };

    return (
        <div className={css.offer} data-state={state} role="dialog" aria-label="One free roll before you go">
            <span className={css.offer_die} data-rolling={state === "rolling" || undefined}>
                <Die value={face} tone={state === "won" ? "#d9f7e3" : state === "lost" ? "#ffe0e0" : "#ffffff"} />
            </span>
            <span className={css.offer_body}>
                {state === "ask" ? (
                    <>
                        <b>Wait! One free roll?</b>
                        <span>Roll 4 or more and you stay.</span>
                        <span className={css.offer_buttons}>
                            <button type="button" className={css.offer_roll} onClick={roll}>
                                Roll it!
                            </button>
                            <button type="button" className={css.offer_skip} onClick={onResume}>
                                No, let me go
                            </button>
                        </span>
                        <i className={css.offer_timer} style={{ animationDuration: `${DECIDE_MS}ms` }} />
                    </>
                ) : state === "rolling" ? (
                    <>
                        <b>Rolling…</b>
                        <span>Come on, four or more…</span>
                    </>
                ) : state === "won" ? (
                    <>
                        <b>A {face}! Fine… come back in.</b>
                        <span>The dice want you to stay.</span>
                    </>
                ) : (
                    <>
                        <b>A {face}… the door's all yours.</b>
                        <span>Off you go, then.</span>
                    </>
                )}
            </span>
        </div>
    );
}
