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

const particlesOf = (theme, dense) => {
    const twice = dense ? 2 : 1;
    const list = [];
    const add = (extra) => {
        const i = list.length;
        const r = (salt) => seeded(i, salt);
        const paper = extra.kind === "confetti";
        const duration = theme.drift === "fly" ? 18 + r(2) * 14 : 14 + r(2) * 16;
        const size = Math.round(((paper ? 8 : 16) + r(3) * (paper ? 6 : 16)) * (paper ? 1 : theme.scale ?? 1));
        list.push({
            key: i,
            Icon: null,
            depth: r(3),
            ...extra,
            style: {
                "--x": `${(r(1) * (theme.drift === "breeze" ? 128 : 100)).toFixed(2)}vw`,
                "--y": `${(8 + r(7) * 70).toFixed(2)}vh`,
                "--size": `${size}px`,
                "--dur": `${duration.toFixed(2)}s`,
                "--delay": `${(-r(4) * duration).toFixed(2)}s`,
                "--sway": `${Math.round(24 + r(5) * 48)}px`,
                "--sway-dur": `${(3.2 + r(6) * 3).toFixed(2)}s`,
                "--spin": `${Math.round((r(8) - 0.5) * 720)}deg`,
                "--flip": `${(4 + r(10) * 5).toFixed(2)}s`,
                "--tone": extra.tone,
                "--alpha": (0.45 + r(9) * 0.35).toFixed(2),
            },
        });
    };
    for (let i = 0; i < theme.count * twice; i += 1) {
        const which = i % theme.particles.length;
        const colors = theme.colorOf?.[which] ?? theme.colors;
        if (theme.confetti && i % 2 === 0) add({ kind: "confetti", tone: theme.colors[Math.floor(i / 2) % theme.colors.length] });
        else add({ kind: theme.kinds[which], Icon: theme.particles[which], tone: colors[Math.floor(i / Math.max(theme.confetti ? 2 : 1, theme.particles.length)) % colors.length] });
    }
    if (theme.paper) for (let i = 0; i < 16 * twice; i += 1) add({ kind: "confetti", tone: theme.paper[i % theme.paper.length] });
    if (theme.dust) for (let i = 0; i < theme.dust * twice; i += 1) add({ kind: "dust", tone: theme.colors[i % theme.colors.length] });
    return list;
};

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
            <FestiveSky key={`${themeId}-${dense}`} particles={particles} theme={theme} />
        </>
    );
}
