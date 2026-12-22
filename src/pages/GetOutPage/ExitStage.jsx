import { useLayoutEffect, useRef } from "react";
import WendelBust from "../../components/Wendel/WendelBust.jsx";
import css from "./ExitStage.module.css";

const FUSE = "M16 112 C 26 136, 58 130, 70 104 S 104 58, 136 86 S 190 124, 206 92 S 236 44, 262 58";

function Fuse({ p }) {
    const pathRef = useRef(null);
    const sparkRef = useRef(null);

    useLayoutEffect(() => {
        const path = pathRef.current;
        const spark = sparkRef.current;
        if (!path || !spark) return;
        const point = path.getPointAtLength(path.getTotalLength() * Math.min(1, p));
        spark.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
    }, [p]);

    const shake = Math.max(0, (p - 0.55) / 0.45);

    return (
        <svg viewBox="0 0 360 170" className={css.svg} aria-hidden="true">
            <ellipse cx="292" cy="160" rx="58" ry="7" fill="rgba(0,0,0,0.12)" />
            <g className={css.bomb} style={{ "--amp": shake.toFixed(2) }}>
                <rect x="276" y="50" width="26" height="18" rx="4" fill="#3a3846" transform="rotate(18 289 59)" />
                <circle cx="292" cy="108" r="50" fill="#26242f" />
                <circle cx="292" cy="108" r="50" fill="url(#es-bomb)" />
                <ellipse cx="274" cy="88" rx="14" ry="9" fill="#ffffff" opacity="0.25" transform="rotate(-30 274 88)" />
            </g>
            <defs>
                <radialGradient id="es-bomb" cx="0.35" cy="0.3" r="0.8">
                    <stop offset="0" stopColor="#6a6878" stopOpacity="0.9" />
                    <stop offset="0.6" stopColor="#26242f" stopOpacity="0" />
                </radialGradient>
            </defs>
            <path d={FUSE} fill="none" stroke="#3b2a1a" strokeWidth="5" strokeLinecap="round" opacity="0.25" />
            <path ref={pathRef} d={FUSE} pathLength="1" fill="none" stroke="#c9a46a" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${Math.max(0, 1 - p)} 2`} strokeDashoffset={-Math.min(1, p)} />
            <g ref={sparkRef}>
                <g className={css.spark}>
                    <circle r="9" fill="#ffdd55" opacity="0.5" />
                    <path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z" fill="#ff9d1c" />
                    <circle r="3.5" fill="#ffffff" />
                </g>
            </g>
        </svg>
    );
}

function Broom({ p }) {
    const x = 56 + Math.min(1, p) * 214;
    return (
        <div className={css.broom_stage}>
            <span className={css.exit_door}>
                <span className={css.exit_sign}>EXIT</span>
            </span>
            <span className={css.walker} style={{ transform: `translateX(${x.toFixed(1)}px)` }}>
                <span className={css.pawn}>
                    <i className={css.pawn_head}>
                        <i className={css.pawn_eye} />
                        <i className={css.pawn_eye} />
                    </i>
                    <i className={css.pawn_body} />
                </span>
                <span className={css.sweeper}>
                    <WendelBust mood="talk" broom className={css.sweeper_bust} />
                    <i className={css.dust_puff} />
                    <i className={css.dust_puff} style={{ animationDelay: "-0.35s" }} />
                </span>
            </span>
            <i className={css.floor} />
        </div>
    );
}

const SYMBOLS = ["7", "★", "BAR", "♣", "♥", "◆"];

function Slot({ secs }) {
    return (
        <div className={css.slot_stage}>
            <div className={css.cabinet} data-done={secs <= 1 || undefined}>
                <span className={css.bulbs}>
                    {Array.from({ length: 9 }, (_, i) => (
                        <i key={i} style={{ "--i": i }} />
                    ))}
                </span>
                <span className={css.reels}>
                    {[0, 1, 2].map((i) => {
                        const locked = secs <= 3 - i;
                        return (
                            <span key={i} className={css.reel_window}>
                                {locked ? (
                                    <span className={css.exit_word}>EXIT</span>
                                ) : (
                                    <span className={css.reel_strip} style={{ animationDuration: `${360 + i * 70}ms` }}>
                                        {[...SYMBOLS, ...SYMBOLS].map((symbol, k) => (
                                            <span key={k} data-bar={symbol === "BAR" || undefined}>
                                                {symbol}
                                            </span>
                                        ))}
                                    </span>
                                )}
                            </span>
                        );
                    })}
                </span>
            </div>
            <span className={css.lever} />
        </div>
    );
}

function Lights({ secs }) {
    const off = Math.max(0, Math.min(5, 5 - secs));
    return (
        <div className={css.lights_stage} style={{ "--dark": (off * 0.16).toFixed(2) }}>
            <i className={css.pitch} />
            {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={css.light} data-off={i < off || undefined} style={{ left: `${8 + i * 21}%` }}>
                    <i className={css.cone} />
                    <i className={css.head} />
                    <i className={css.pole} />
                </span>
            ))}
            <span className={css.crowd} />
            <i className={css.darkness} />
        </div>
    );
}

export default function ExitStage({ style, p, secs }) {
    return (
        <div className={css.stage} data-style={style}>
            {style === "fuse" ? <Fuse p={p} /> : style === "broom" ? <Broom p={p} /> : style === "slot" ? <Slot secs={secs} /> : <Lights secs={secs} />}
        </div>
    );
}
