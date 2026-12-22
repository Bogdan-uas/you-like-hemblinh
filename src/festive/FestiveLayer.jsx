import { useEffect, useMemo } from "react";
import { useFestive } from "./festiveState.js";
import { themeOf } from "./themes.js";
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
        return {
            key: i,
            Icon: confetti ? null : Icon,
            confetti,
            style: {
                "--x": `${(r(1) * (theme.drift === "breeze" ? 128 : 100)).toFixed(2)}vw`,
                "--y": `${(8 + r(7) * 70).toFixed(2)}vh`,
                "--size": `${Math.round(((confetti ? 8 : 16) + r(3) * (confetti ? 6 : 16)) * (confetti ? 1 : theme.scale ?? 1))}px`,
                "--dur": `${duration.toFixed(2)}s`,
                "--delay": `${(-r(4) * duration).toFixed(2)}s`,
                "--sway": `${Math.round(24 + r(5) * 48)}px`,
                "--sway-dur": `${(3.2 + r(6) * 3).toFixed(2)}s`,
                "--spin": `${Math.round((r(8) - 0.5) * 720)}deg`,
                "--flip": `${(4 + r(10) * 5).toFixed(2)}s`,
                "--tone": theme.colors[i % theme.colors.length],
                "--alpha": (0.45 + r(9) * 0.35).toFixed(2),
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
            <div className="festive_sky" data-drift={theme.drift} data-dense={dense ? "" : undefined} aria-hidden="true">
                {particles.map((particle) => {
                    const Glyph = particle.Icon;
                    return (
                        <span key={particle.key} className="festive_particle" style={particle.style}>
                            <span className="festive_sway">{particle.confetti ? <span className="festive_confetti" /> : <Glyph className="festive_glyph" />}</span>
                        </span>
                    );
                })}
            </div>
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
