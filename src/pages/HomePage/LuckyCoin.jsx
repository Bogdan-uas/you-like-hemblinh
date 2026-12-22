import { useEffect, useRef, useState } from "react";
import { FaCrown, FaStar } from "react-icons/fa6";
import { progressHomeXp } from "../SpecialModePage/progress/progressStore.js";
import { readLuckyCoin, saveLuckyCoin } from "./homeData.js";
import css from "./LuckyCoin.module.css";

const RESULTS = {
    heads: { xp: 80, word: "Heads!", detail: "Heads" },
    tails: { xp: 30, word: "Tails!", detail: "Tails" },
    edge: { xp: 250, word: "On its edge?!", detail: "Landed on its edge" },
};
const EDGE_CHANCE = 0.01;
const FLIP_MS = { heads: 1500, tails: 1500, edge: 2300 };

const tossSide = () => {
    const roll = Math.random();
    if (roll < EDGE_CHANCE) return "edge";
    return roll < 0.5 + EDGE_CHANCE / 2 ? "heads" : "tails";
};

const untilMidnight = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const mins = Math.max(1, Math.ceil((next - now) / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
};

const pay = (entry) => {
    const result = RESULTS[entry.side];
    if (!result) return;
    progressHomeXp("luckyCoin", "Lucky Coin", result.xp, result.detail);
    saveLuckyCoin({ ...entry, paid: true });
};

export default function LuckyCoin() {
    const [entry, setEntry] = useState(readLuckyCoin);
    const [phase, setPhase] = useState(() => (readLuckyCoin() ? "done" : "ready"));
    const [left, setLeft] = useState(untilMidnight);
    const timer = useRef(0);

    useEffect(() => {
        const saved = readLuckyCoin();
        if (saved && !saved.paid) {
            pay(saved);
            setEntry({ ...saved, paid: true });
        }
        const tick = setInterval(() => {
            setLeft(untilMidnight());
            if (!readLuckyCoin()) {
                setEntry(null);
                setPhase("ready");
            }
        }, 30000);
        return () => {
            clearInterval(tick);
            clearTimeout(timer.current);
        };
    }, []);

    const flip = () => {
        if (phase !== "ready") return;
        const side = tossSide();
        const next = { side, xp: RESULTS[side].xp, paid: false };
        saveLuckyCoin(next);
        setEntry(next);
        setPhase("flipping");
        timer.current = setTimeout(() => {
            pay(next);
            setEntry({ ...next, paid: true });
            setPhase("done");
            setLeft(untilMidnight());
        }, FLIP_MS[side]);
    };

    const side = entry?.side ?? null;
    const result = side ? RESULTS[side] : null;

    return (
        <div className={css.box} data-phase={phase} data-home-coin>
            <button type="button" className={css.coin_button} onClick={flip} disabled={phase !== "ready"} aria-label={phase === "ready" ? "Flip the Lucky Coin" : result ? `${result.word} +${result.xp} XP` : "Flipping"} data-no-press>
                <span className={css.toss} data-side={phase === "flipping" ? side : undefined}>
                    <span className={css.coin} data-rest={phase === "done" ? side : undefined}>
                        <span className={`${css.face} ${css.heads}`}>
                            <FaStar />
                        </span>
                        <span className={`${css.face} ${css.tails}`}>
                            <FaCrown />
                        </span>
                    </span>
                </span>
                <i className={css.shadow} data-side={phase === "flipping" ? side : undefined} />
            </button>
            <span className={css.text}>
                {phase === "ready" ? (
                    <>
                        <b>Feeling lucky?</b>
                        <span>One free flip a day. Click the coin!</span>
                    </>
                ) : phase === "flipping" ? (
                    <>
                        <b>Flipping…</b>
                        <span>Come on, come on…</span>
                    </>
                ) : (
                    <>
                        <b data-edge={side === "edge" || undefined}>
                            {result?.word ?? "Flipped!"} <span className={css.xp}>+{result?.xp ?? 0} XP</span>
                        </b>
                        <span>Next flip in {left}</span>
                    </>
                )}
            </span>
        </div>
    );
}
