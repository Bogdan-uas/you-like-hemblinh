import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import WendelBust from "../../components/Wendel/WendelBust.jsx";
import { TournamentNumberText } from "../SpecialModePage/components/TournamentNumberText.jsx";
import { progressHomeXp, progressUnlockSecret } from "../SpecialModePage/progress/progressStore.js";
import { CHANGED_MIND_ID } from "../SpecialModePage/progress/progressConfig.js";
import { championsOf, readActiveRun, readDaily, useHallRecords, useNextUp, useSpecialFacts } from "../HomePage/homeData.js";
import ExitStage from "./ExitStage.jsx";
import LastChance from "./LastChance.jsx";
import DoorSlam from "./DoorSlam.jsx";
import { buildGuiltLines, IMPATIENT } from "./getOutLines.js";
import { closeSite, markSlammed, pickExitStyle } from "./leaving.js";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import css from "./GetOutPage.module.css";

const TOTAL_MS = 5000;
const OFFER_AT_MS = 2000;
const HOLD_SPEED = 0.15;
const MESSAGE_DELAY_MS = 1000;
const CLOSE_AFTER_MS = 2000;
const IMPATIENT_MS = 1700;
const LAST_CHANCE_XP = 40;

const TIMER_COLORS = {
    0: "black",
    1: "red",
    2: "orange",
    3: "yellow",
};

const GetOutPage = () => {
    const navigate = useNavigate();
    useGlobalTips();
    const facts = useSpecialFacts();
    const nextUp = useNextUp();
    const records = useHallRecords();
    const [exitStyle] = useState(pickExitStyle);
    const [showMessage, setShowMessage] = useState(false);
    const [phase, setPhase] = useState("intro");
    const [remaining, setRemaining] = useState(TOTAL_MS);
    const [holding, setHolding] = useState(false);
    const [lines, setLines] = useState(null);
    const [impatient, setImpatient] = useState(0);
    const remainingRef = useRef(TOTAL_MS);
    const holdingRef = useRef(false);
    const offerUsedRef = useRef(false);
    const factsRef = useRef(null);

    useEffect(() => {
        factsRef.current = { facts, nextUp, records };
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            const { facts: f, nextUp: n, records: r } = factsRef.current;
            setLines(buildGuiltLines({ facts: f, nextUp: n, champion: championsOf(r, 1)[0] ?? null, daily: readDaily(), activeRun: readActiveRun() }));
            setShowMessage(true);
            setPhase("count");
        }, MESSAGE_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (phase !== "count") return undefined;
        let last = performance.now();
        let frame = 0;
        const step = (now) => {
            const dt = Math.min(64, now - last);
            last = now;
            let next = remainingRef.current - dt * (holdingRef.current ? HOLD_SPEED : 1);
            if (!offerUsedRef.current && next <= OFFER_AT_MS) {
                offerUsedRef.current = true;
                remainingRef.current = OFFER_AT_MS;
                setRemaining(OFFER_AT_MS);
                holdingRef.current = false;
                setHolding(false);
                setPhase("offer");
                return;
            }
            if (next <= 0) {
                remainingRef.current = 0;
                setRemaining(0);
                holdingRef.current = false;
                setHolding(false);
                setPhase("slam");
                return;
            }
            remainingRef.current = next;
            setRemaining(next);
            frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [phase]);

    useEffect(() => {
        if (phase === "slam") markSlammed();
    }, [phase]);

    useEffect(() => {
        if (!holding) return undefined;
        const timer = setInterval(() => setImpatient((i) => i + 1), IMPATIENT_MS);
        return () => clearInterval(timer);
    }, [holding]);

    const hold = (on) => {
        if (on && phase !== "count") return;
        holdingRef.current = on;
        setHolding(on);
        if (on) setImpatient((i) => i + 1);
    };

    const reconsider = (e) => {
        e.preventDefault();
        if (phase === "slam") return;
        progressUnlockSecret(CHANGED_MIND_ID, "getOut");
        navigate("/", { state: { back: "reconsidered" } });
    };

    const winRoll = (value) => {
        progressHomeXp("lastChance", "Last-chance roll", LAST_CHANCE_XP, `Rolled a ${value}`);
        navigate("/", { state: { back: "rolled" } });
    };

    const secs = Math.ceil(remaining / 1000);
    const p = 1 - remaining / TOTAL_MS;
    const lineIndex = Math.max(0, Math.min(4, 5 - secs));
    const line = lines?.[lineIndex] ?? "";
    const wendelMood = holding ? "impatient" : phase === "offer" ? "talk" : "idle";

    return (
        <div className={css.getOut_container}>
            <span className={css.then}>Then,</span>
            <div className={`${css.message_block} ${showMessage ? css.visible : ""}`}>
                <h2 className={css.get_out_text}>get the hell out of here!</h2>
                <div className={css.stage_wrap}>
                    <ExitStage style={exitStyle} p={p} secs={secs} />
                    {phase === "offer" ? <LastChance onWin={winRoll} onResume={() => setPhase("count")} /> : null}
                </div>
                <p key={secs} style={{ color: TIMER_COLORS[secs] ?? "" }} className={css.timer}>
                    {secs}s
                </p>
                <p className={css.line}>
                    <span key={`${lineIndex}-${line}`}>
                        <TournamentNumberText text={line} />
                    </span>
                </p>
                <div className={css.actions}>
                    <button
                        type="button"
                        className={css.hold_button}
                        data-holding={holding || undefined}
                        disabled={phase !== "count"}
                        onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture?.(e.pointerId);
                            hold(true);
                        }}
                        onPointerUp={() => hold(false)}
                        onPointerCancel={() => hold(false)}
                        onLostPointerCapture={() => hold(false)}
                        onKeyDown={(e) => {
                            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                                e.preventDefault();
                                hold(true);
                            }
                        }}
                        onKeyUp={(e) => {
                            if (e.key === " " || e.key === "Enter") hold(false);
                        }}
                        onBlur={() => hold(false)}
                        onContextMenu={(e) => e.preventDefault()}
                    >
                        {holding ? "Holding… time is crawling" : "Hold on…"}
                    </button>
                    <Link className={css.reconsider_button} to="/" onClick={reconsider}>
                        I reconsidered my decision!
                    </Link>
                </div>
            </div>
            <div className={css.wendel_corner} data-shown={showMessage || undefined}>
                <WendelBust tall mood={wendelMood} className={css.wendel_bust} />
                <span key={holding ? impatient : "quiet"} className={css.wendel_bubble} data-shown={holding || undefined}>
                    {IMPATIENT[impatient % IMPATIENT.length]}
                </span>
            </div>
            {phase === "slam" ? <DoorSlam onDone={() => setTimeout(closeSite, CLOSE_AFTER_MS)} /> : null}
        </div>
    );
};

export default GetOutPage;
