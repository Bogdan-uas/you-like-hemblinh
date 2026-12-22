import { useMemo } from "react";
import { useFestive } from "./festiveState.js";
import { themeOf } from "./themes.js";
import { SakuraScene } from "./SakuraArt.jsx";
import fx from "./Festive.module.css";

const seeded = (index, salt) => {
    const x = Math.sin((index + 1) * 57.31 + salt * 19.73) * 10000;
    return x - Math.floor(x);
};

const SPOTS = 14;
const DENSE_SPOTS = 21;

export function FestiveBackdrop() {
    const festive = useFestive();
    const themeId = festive.look ? festive.theme : null;
    const theme = themeId ? themeOf(themeId) : null;
    const dense = !!festive.holiday?.isMain;

    const spots = useMemo(() => {
        if (!theme) return [];
        const icons = [...new Set([theme.icon, ...theme.corners, ...theme.particles])];
        return Array.from({ length: dense ? DENSE_SPOTS : SPOTS }, (_, i) => {
            const r = (salt) => seeded(i, salt);
            const column = i % 7;
            const row = Math.floor(i / 7);
            return {
                key: i,
                Icon: icons[i % icons.length],
                style: {
                    "--x": `${(column * 14.3 + 2 + r(1) * 9).toFixed(2)}%`,
                    "--y": `${(dense ? row * 30 + 6 + r(2) * 18 : row * 44 + 8 + r(2) * 26).toFixed(2)}%`,
                    "--size": `${Math.round(70 + r(3) * 90)}px`,
                    "--turn": `${Math.round((r(4) - 0.5) * 50)}deg`,
                    "--float": `${(7 + r(5) * 6).toFixed(2)}s`,
                    "--delay": `${(-r(6) * 10).toFixed(2)}s`,
                    "--tone": i % 3 === 0 ? theme.accent : theme.colors[i % theme.colors.length],
                },
            };
        });
    }, [theme, dense]);

    if (!theme) return null;

    const tones = festive.evening && theme.eveningTones ? theme.eveningTones : [theme.accent, ...theme.colors];

    return (
        <div className={fx.backdrop_scene} data-festive-scene="" style={{ "--fx-accent": tones[0], "--fx-a": tones[1], "--fx-b": tones[2] ?? tones[0], "--fx-c": tones[3] ?? tones[0] }} aria-hidden="true">
            <span className={fx.scene_blob} data-blob="a" />
            <span className={fx.scene_blob} data-blob="b" />
            <span className={fx.scene_blob} data-blob="c" />
            {spots.map((spot) => {
                const Glyph = spot.Icon;
                return (
                    <span key={spot.key} className={fx.scene_spot} style={spot.style}>
                        <Glyph className={fx.scene_glyph} />
                    </span>
                );
            })}
            {theme.scenery === "sakura" ? (
                <SakuraScene evening={festive.evening} />
            ) : (
                <svg className={fx.scene_hills} viewBox="0 0 1440 240" preserveAspectRatio="none">
                    <path className={fx.scene_hill_back} d="M0 120 C 180 60 360 150 560 110 C 760 70 900 20 1100 70 C 1260 110 1360 90 1440 70 L 1440 240 L 0 240 Z" />
                    <path className={fx.scene_hill_front} d="M0 180 C 220 130 420 200 640 170 C 860 140 1020 110 1220 150 C 1330 172 1400 165 1440 155 L 1440 240 L 0 240 Z" />
                </svg>
            )}
        </div>
    );
}
