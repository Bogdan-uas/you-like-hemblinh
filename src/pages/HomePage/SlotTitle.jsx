import { useEffect, useRef, useState } from "react";
import { JackpotFx } from "../GamblingPage/components/JackpotFx.jsx";
import { HOME_PASS_EVENT } from "./homeData.js";
import { trAs } from "../../i18n/translate.js";
import css from "./SlotTitle.module.css";

const HOME_WORD = "Gambling";
const JACKPOT_WORD = "Jackpots";
const WORDS = ["Pick'em", "Upsets", "Overtime", "Sweeps", "Streaks", "Trophies", "Deciders", "Dice", "Rivals"];
const ALL_WORDS = [HOME_WORD, JACKPOT_WORD, ...WORDS];
const JACKPOT_CHANCE = 0.1;
const SPIN_MS = 1700;
const BACK_SPIN_MS = 1100;
const JACKPOT_HOLD_MS = 2600;

const fillerOf = (count, avoid) => {
    const out = [];
    while (out.length < count) {
        const word = WORDS[Math.floor(Math.random() * WORDS.length)];
        if (word !== out[out.length - 1] && word !== avoid) out.push(word);
    }
    return out;
};

export default function SlotTitle() {
    const [reel, setReel] = useState({ strip: [HOME_WORD], at: 0, ms: 0, spinning: false });
    const [fxId, setFxId] = useState(null);
    const frameRef = useRef(0);
    const holdRef = useRef(0);
    const anchorRef = useRef(null);

    useEffect(
        () => () => {
            cancelAnimationFrame(frameRef.current);
            clearTimeout(holdRef.current);
        },
        []
    );

    const spinTo = (target, filler, ms) => {
        setReel((current) => {
            const from = current.strip[current.at];
            return { strip: [from, ...fillerOf(filler, target), target], at: 0, ms: 0, spinning: true };
        });
        cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(() => {
            frameRef.current = requestAnimationFrame(() => {
                setReel((current) => ({ ...current, at: current.strip.length - 1, ms }));
            });
        });
    };

    const spin = () => {
        if (reel.spinning) return;
        const target = Math.random() < JACKPOT_CHANCE ? JACKPOT_WORD : HOME_WORD;
        spinTo(target, 12 + Math.floor(Math.random() * 5), SPIN_MS);
    };

    const landed = (e) => {
        if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
        const word = reel.strip[reel.at];
        setReel({ strip: [word], at: 0, ms: 0, spinning: word === JACKPOT_WORD });
        if (word === JACKPOT_WORD) {
            setFxId(`home-${Date.now()}`);
            holdRef.current = setTimeout(() => spinTo(HOME_WORD, 6, BACK_SPIN_MS), JACKPOT_HOLD_MS);
        }
    };

    const kickRef = useRef(null);

    useEffect(() => {
        kickRef.current = () => {
            if (!reel.spinning) spinTo(HOME_WORD, 8, BACK_SPIN_MS);
        };
    });

    useEffect(() => {
        const onPass = (e) => {
            if (e.detail?.type === "title") kickRef.current?.();
        };
        window.addEventListener(HOME_PASS_EVENT, onPass);
        return () => window.removeEventListener(HOME_PASS_EVENT, onPass);
    }, []);

    const shift = reel.strip.length > 1 ? (reel.at / reel.strip.length) * 100 : 0;

    return (
        <h1 className={css.title} data-home-title>
            You like
            <button type="button" ref={anchorRef} className={css.reel} onClick={spin} data-no-fit data-spinning={reel.spinning || undefined} title="Give it a spin!" aria-label={`${reel.strip[reel.at]}. Spin the reel`}>
                <span className={css.sizer} aria-hidden="true">
                    {ALL_WORDS.map((word) => (
                        <span key={word}>{trAs(word, "slot")}</span>
                    ))}
                </span>
                <span className={css.window} aria-hidden="true">
                    <span
                        className={css.strip}
                        style={{ transform: `translateY(-${shift}%)`, transition: reel.ms ? `transform ${reel.ms}ms cubic-bezier(0.16, 0.84, 0.26, 1.04)` : "none" }}
                        onTransitionEnd={landed}
                    >
                        {reel.strip.map((word, i) => (
                            <span key={`${i}-${word}`} className={css.word} data-jackpot={word === JACKPOT_WORD || undefined}>
                                {trAs(word, "slot")}
                            </span>
                        ))}
                    </span>
                </span>
                {fxId ? (
                    <span key={fxId} className={css.fx_stage} aria-hidden="true">
                        <JackpotFx kind="jackpot" id={fxId} panelRef={anchorRef} />
                        <JackpotFx kind="jackpot" id={fxId} panelRef={anchorRef} front />
                    </span>
                ) : null}
            </button>
            ?
        </h1>
    );
}
