import { useEffect, useMemo } from "react";
import { useFestive } from "./festiveState.js";
import { themeOf } from "./themes.js";
import { FestiveSky } from "./FestiveSky.jsx";
import { SakuraGrove } from "./SakuraArt.jsx";
import "./festive.css";

const seeded = (index, salt) => {
    const x = Math.sin((index + 1) * 91.17 + salt * 13.31) * 10000;
    return x - Math.floor(x);
};

const particlesOf = (theme, dense) =>
    Array.from({ length: dense ? theme.count * 2 : theme.count }, (_, i) => {
        const r = (salt) => seeded(i, salt);
        const Icon = theme.particles[i % theme.particles.length];
        const confetti = theme.confetti && i % 2 === 0;
        const duration = theme.drift === "fly" ? 18 + r(2) * 14 : 14 + r(2) * 16;
        const motion = {
            x: r(1) * (theme.drift === "breeze" ? 128 : 100),
            y: 8 + r(7) * 70,
            size: Math.round(((confetti ? 8 : 16) + r(3) * (confetti ? 6 : 16)) * (confetti ? 1 : theme.scale ?? 1)),
            dur: duration,
            lead: r(4) * duration,
            sway: Math.round(24 + r(5) * 48),
            swayDur: 3.2 + r(6) * 3,
            spin: (r(8) - 0.5) * 4 * Math.PI,
            flip: 4 + r(10) * 5,
            tone: theme.colors[i % theme.colors.length],
            alpha: 0.45 + r(9) * 0.35,
        };
        return {
            key: i,
            Icon: confetti ? null : Icon,
            confetti,
            motion,
            style: {
                "--x": `${motion.x.toFixed(2)}vw`,
                "--y": `${motion.y.toFixed(2)}vh`,
                "--size": `${motion.size}px`,
                "--dur": `${motion.dur.toFixed(2)}s`,
                "--delay": `${(-motion.lead).toFixed(2)}s`,
                "--sway": `${motion.sway}px`,
                "--sway-dur": `${motion.swayDur.toFixed(2)}s`,
                "--spin": `${Math.round((motion.spin * 180) / Math.PI)}deg`,
                "--flip": `${motion.flip.toFixed(2)}s`,
                "--tone": motion.tone,
                "--alpha": motion.alpha.toFixed(2),
            },
        };
    });

export default function FestiveLayer() {
    const festive = useFestive();
    const themeId = festive.look ? festive.theme : null;

    useEffect(() => {
        const root = document.documentElement;
        if (!themeId) {
            delete root.dataset.festive;
            delete root.dataset.season;
            delete root.dataset.evening;
            return;
        }
        root.dataset.festive = themeId;
        root.dataset.season = festive.season;
        if (festive.evening) root.dataset.evening = "";
        else delete root.dataset.evening;
    }, [themeId, festive.season, festive.evening]);

    const theme = themeId ? themeOf(themeId) : null;
    const dense = !!festive.holiday?.isMain;
    const particles = useMemo(() => (theme ? particlesOf(theme, dense) : []), [theme, dense]);

    if (!theme) return null;

    return (
        <>
            <FestiveSky key={`${themeId}-${dense}`} particles={particles} drift={theme.drift} />
            <div className="festive_layer" aria-hidden="true">
                {theme.scenery === "sakura" ? (
                    <SakuraGrove evening={festive.evening} />
                ) : theme.corners.length ? (
                    <>
                        <span className="festive_corner festive_corner_left">
                            {theme.corners.slice(0, 2).map((Icon, i) => (
                                <Icon key={i} className="festive_corner_icon" style={{ "--tone": theme.cornerColors?.[i] ?? theme.accent, "--i": i }} />
                            ))}
                        </span>
                        <span className="festive_corner festive_corner_right">
                            {theme.corners.slice(theme.corners.length > 2 ? 1 : 0).reverse().map((Icon, i) => (
                                <Icon key={i} className="festive_corner_icon" style={{ "--tone": theme.cornerColors?.[theme.corners.length - 1 - i] ?? theme.accent, "--i": i }} />
                            ))}
                        </span>
                    </>
                ) : null}
            </div>
        </>
    );
}
