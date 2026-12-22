import { useEffect, useMemo } from "react";
import WendelBust from "../../components/Wendel/WendelBust.jsx";
import css from "./DoorSlam.module.css";

const DONE_MS = 3450;

const seeded = (i, salt) => {
    const x = Math.sin((i + 1) * 57.31 + salt * 17.17) * 24634.6345;
    return x - Math.floor(x);
};

const dustOf = () =>
    Array.from({ length: 34 }, (_, i) => {
        const r = (salt) => seeded(i, salt);
        const side = i < 26;
        const along = side ? r(1) * 2 - 1 : 0.5 + r(1) * 0.1;
        const dir = side ? (along < 0 ? -1 : 1) : 1;
        return {
            left: side ? `${(50 + along * 50).toFixed(1)}%` : "100%",
            top: side ? "100%" : `${(20 + r(2) * 75).toFixed(1)}%`,
            "--dx": `${Math.round(dir * (60 + r(3) * 240))}px`,
            "--dy": `${Math.round(side ? -(10 + r(4) * 110) : -40 + r(4) * 80)}px`,
            "--s": (0.8 + r(5) * 1.6).toFixed(2),
            "--size": `${Math.round(16 + r(6) * 26)}px`,
            "--t": `${Math.round(900 + r(7) * 700)}ms`,
            "--d": `${Math.round(r(8) * 90)}ms`,
        };
    });

const splintersOf = () =>
    Array.from({ length: 10 }, (_, i) => {
        const r = (salt) => seeded(i + 40, salt);
        return {
            top: `${(8 + r(1) * 84).toFixed(1)}%`,
            "--dx": `${Math.round(60 + r(2) * 220)}px`,
            "--dy": `${Math.round(-80 + r(3) * 60)}px`,
            "--fall": `${Math.round(120 + r(4) * 160)}px`,
            "--r": `${Math.round((r(5) - 0.5) * 1080)}deg`,
            "--t": `${Math.round(800 + r(6) * 500)}ms`,
            "--w": `${Math.round(10 + r(7) * 16)}px`,
        };
    });

export default function DoorSlam({ onDone }) {
    const dust = useMemo(dustOf, []);
    const splinters = useMemo(splintersOf, []);

    useEffect(() => {
        const timer = setTimeout(onDone, DONE_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className={css.overlay} role="presentation">
            <div className={css.scene}>
                <i className={css.wall} />
                <i className={css.ground} />
                <i className={css.spill} />
                <div className={css.lamp}>
                    <i className={css.lamp_glow} />
                    <svg viewBox="0 0 60 110" className={css.lantern} aria-hidden="true">
                        <path d="M4 6 H34 V12" stroke="#1d1a24" strokeWidth="4" fill="none" strokeLinecap="round" />
                        <path d="M34 12 V22" stroke="#1d1a24" strokeWidth="2.5" />
                        <path d="M20 24 H48 L44 32 H24 Z" fill="#2a2633" />
                        <rect x="24" y="32" width="20" height="38" rx="3" fill="#ffd27a" className={css.lantern_glass} />
                        <path d="M24 32 V70 M44 32 V70 M34 32 V70" stroke="#2a2633" strokeWidth="2.5" />
                        <path d="M20 70 H48 L44 78 H24 Z" fill="#2a2633" />
                    </svg>
                </div>

                <div className={css.doorway}>
                    <div className={css.interior}>
                        <i className={css.interior_floor} />
                        <WendelBust mood="happy" className={css.wendel} />
                        <i className={css.mote} style={{ left: "22%", animationDelay: "-0.4s" }} />
                        <i className={css.mote} style={{ left: "64%", animationDelay: "-1.4s" }} />
                        <i className={css.mote} style={{ left: "80%", animationDelay: "-2.1s" }} />
                    </div>
                    <div className={css.door}>
                        <i className={css.grain} />
                        <i className={`${css.strap} ${css.strap_top}`} />
                        <i className={`${css.strap} ${css.strap_bottom}`} />
                        <i className={css.knob} />
                        <i className={css.plate}>
                            <i className={css.keyhole} />
                        </i>
                        <span className={css.sign}>
                            <i className={css.string} />
                            <span className={css.board}>
                                <b>CLOSED</b>
                                <small>come back soon</small>
                            </span>
                        </span>
                        <i className={css.door_shade} />
                    </div>
                    <i className={css.gap_light} />
                </div>
                <i className={css.frame} />
                <i className={css.step} />
                <span className={css.bye}>Off you go!</span>

                <span className={css.fx_floor}>
                    <i className={css.shock} />
                    <i className={`${css.shock} ${css.shock_late}`} />
                    {dust.map((style, i) => (
                        <i key={i} className={css.dust} style={style} />
                    ))}
                </span>
                <span className={css.fx_edge}>
                    {splinters.map((style, i) => (
                        <i key={i} className={css.splinter} style={style} />
                    ))}
                </span>

            </div>
            <i className={css.flash} />
            <i className={css.night} />
        </div>
    );
}
