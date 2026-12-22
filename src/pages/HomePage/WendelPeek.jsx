import { useEffect, useRef, useState } from "react";
import WendelBust from "../../components/Wendel/WendelBust.jsx";
import { WENDEL_HELLO, WENDEL_PASS, WENDEL_TIPS, pickLine } from "./homeLines.js";
import { HOME_PASS_EVENT } from "./homeData.js";
import css from "./WendelPeek.module.css";

const ENTER_MS = 1200;
const TALK_MS = 1600;
const BUBBLE_MS = 7000;
const HELLO_MS = 4200;

export default function WendelPeek({ greeting }) {
    const [shown, setShown] = useState(false);
    const [bubble, setBubble] = useState(null);
    const [mood, setMood] = useState("idle");
    const timers = useRef([]);
    const lastTip = useRef(null);

    const later = (fn, ms) => {
        timers.current.push(setTimeout(fn, ms));
    };

    const clearTimers = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    };

    const say = (text, { hold = BUBBLE_MS, happy = false, hello = false } = {}) => {
        clearTimers();
        setBubble({ text, key: Date.now(), hello });
        setMood(happy ? "happy" : "talk");
        later(() => setMood("idle"), TALK_MS);
        later(() => setBubble((current) => (current ? { ...current, out: true } : current)), hold);
    };

    useEffect(() => {
        const enter = setTimeout(() => {
            setShown(true);
            if (greeting) say(greeting, { happy: true, hold: BUBBLE_MS + 1500 });
            else say(pickLine(WENDEL_HELLO), { hold: HELLO_MS, hello: true });
        }, ENTER_MS);
        return () => {
            clearTimeout(enter);
            clearTimers();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [greeting]);

    const sayRef = useRef(say);
    const lastPass = useRef(null);

    useEffect(() => {
        sayRef.current = say;
    });

    useEffect(() => {
        const onPass = (e) => {
            if (e.detail?.type !== "wendel") return;
            const line = pickLine(WENDEL_PASS, lastPass.current);
            lastPass.current = line;
            sayRef.current(line, { hold: 3600 });
        };
        window.addEventListener(HOME_PASS_EVENT, onPass);
        return () => window.removeEventListener(HOME_PASS_EVENT, onPass);
    }, []);

    const tip = () => {
        const line = pickLine(WENDEL_TIPS, lastTip.current);
        lastTip.current = line;
        say(line);
    };

    return (
        <div className={css.corner} data-shown={shown || undefined}>
            <button type="button" className={css.wendel} onClick={tip} data-home-wendel aria-label="Old Wendel. Click for a tip">
                <WendelBust tall mood={mood} className={css.bust} />
            </button>
            <span key={bubble?.key ?? "none"} className={css.bubble} data-shown={bubble ? true : undefined} data-hello={bubble?.hello || undefined} data-out={bubble?.out || undefined} role="status">
                {bubble?.text ?? ""}
            </span>
        </div>
    );
}
