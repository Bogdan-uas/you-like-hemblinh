import { memo, useEffect, useMemo, useRef } from "react";
import { useFestive } from "../../festive/festiveState.js";
import { themeOf } from "../../festive/themes.js";
import css from "./HomeBackdrop.module.css";

const BASE_COLORS = ["#747bff", "#ffc94a", "#fa5256", "#3bceac"];

const seeded = (i, salt) => {
    const x = Math.sin((i + 1) * 78.233 + salt * 12.9898) * 43758.5453;
    return x - Math.floor(x);
};

const Shape = ({ kind, color }) => {
    if (kind === "die")
        return (
            <svg viewBox="0 0 40 40">
                <rect x="3" y="3" width="34" height="34" rx="8" fill="none" stroke={color} strokeWidth="3" />
                <circle cx="13" cy="13" r="3" fill={color} />
                <circle cx="20" cy="20" r="3" fill={color} />
                <circle cx="27" cy="27" r="3" fill={color} />
            </svg>
        );
    if (kind === "chip")
        return (
            <svg viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="3" />
                <circle cx="20" cy="20" r="9" fill="none" stroke={color} strokeWidth="2" strokeDasharray="4 3" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <rect key={deg} x="18.5" y="2" width="3" height="6" rx="1" fill={color} transform={`rotate(${deg} 20 20)`} />
                ))}
            </svg>
        );
    if (kind === "card")
        return (
            <svg viewBox="0 0 40 40">
                <rect x="9" y="3" width="22" height="34" rx="4" fill="none" stroke={color} strokeWidth="3" />
                <path d="M20 12 C 26 18, 27 22, 23 24 C 21 25, 20.5 24, 20 23 C 19.5 24, 19 25, 17 24 C 13 22, 14 18, 20 12 Z M18.5 23 L17.5 28 L22.5 28 L21.5 23 Z" fill={color} />
            </svg>
        );
    if (kind === "trophy")
        return (
            <svg viewBox="0 0 40 40">
                <path d="M12 6 H28 V14 C28 21 24 25 20 25 C16 25 12 21 12 14 Z M12 9 H6 C6 15 9 18 12.5 18 M28 9 H34 C34 15 31 18 27.5 18 M20 25 V31 M13 35 H27 M15 31 H25 V35 H15 Z" fill="none" stroke={color} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
        );
    if (kind === "coin")
        return (
            <svg viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="15" fill="none" stroke={color} strokeWidth="3" />
                <path d="M20 11 L22.6 17 L29 17.4 L24 21.5 L25.6 28 L20 24.4 L14.4 28 L16 21.5 L11 17.4 L17.4 17 Z" fill={color} />
            </svg>
        );
    return (
        <svg viewBox="0 0 40 40">
            <path d="M20 4 L24.5 15.5 L36 20 L24.5 24.5 L20 36 L15.5 24.5 L4 20 L15.5 15.5 Z" fill={color} />
        </svg>
    );
};

const KINDS = ["die", "chip", "card", "trophy", "coin", "spark"];
const COUNT = 18;

const Items = memo(function Items({ colors }) {
    const items = useMemo(
        () =>
            Array.from({ length: COUNT }, (_, i) => {
                const r = (salt) => seeded(i, salt);
                const col = i % 6;
                const row = Math.floor(i / 6);
                return {
                    key: i,
                    kind: KINDS[(i * 5 + row) % KINDS.length],
                    color: colors[i % colors.length],
                    style: {
                        left: `${(col * 16.6 + 2 + r(1) * 11).toFixed(2)}%`,
                        top: `${(row * 32 + 4 + r(2) * 20).toFixed(2)}%`,
                        "--size": `${Math.round(30 + r(3) * 34)}px`,
                        "--depth": (0.35 + r(4) * 0.9).toFixed(2),
                        "--float-dur": `${(7 + r(5) * 6).toFixed(2)}s`,
                        "--float-delay": `${(-r(6) * 9).toFixed(2)}s`,
                        "--tilt": `${Math.round((r(7) - 0.5) * 50)}deg`,
                        "--alpha": (0.13 + r(8) * 0.12).toFixed(2),
                    },
                };
            }),
        [colors]
    );
    return items.map((item) => (
        <span key={item.key} className={css.item} style={item.style}>
            <span className={css.float}>
                <Shape kind={item.kind} color={item.color} />
            </span>
        </span>
    ));
});

export default function HomeBackdrop() {
    const festive = useFestive();
    const layerRef = useRef(null);
    const colors = useMemo(() => (festive.look ? [...themeOf(festive.theme).colors, ...BASE_COLORS.slice(0, 2)] : BASE_COLORS), [festive.look, festive.theme]);

    useEffect(() => {
        const layer = layerRef.current;
        if (!layer) return undefined;
        const target = { x: 0, y: 0 };
        const now = { x: 0, y: 0 };
        let frame = 0;
        const step = () => {
            now.x += (target.x - now.x) * 0.08;
            now.y += (target.y - now.y) * 0.08;
            layer.style.setProperty("--mx", now.x.toFixed(4));
            layer.style.setProperty("--my", now.y.toFixed(4));
            frame = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.001 ? requestAnimationFrame(step) : 0;
        };
        const onMove = (e) => {
            if (e.pointerType !== "mouse") return;
            target.x = (e.clientX / window.innerWidth - 0.5) * 2;
            target.y = (e.clientY / window.innerHeight - 0.5) * 2;
            if (!frame) frame = requestAnimationFrame(step);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onMove);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div ref={layerRef} className={css.layer} aria-hidden="true">
            <Items colors={colors} />
        </div>
    );
}
