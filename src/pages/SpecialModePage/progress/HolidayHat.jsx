import { useId } from "react";
import hat from "./HolidayHat.module.css";

const an = (role, fallback) => `var(--an-${role}, ${fallback})`;

const FUR = [-31, -22.5, -13.5, -4.5, 4.5, 13.5, 22.5, 31].map((deg, i) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: Math.cos(a) * 52, y: Math.sin(a) * 52, r: i % 2 ? 7.4 : 6.8 };
});

export function HolidayHat({ place, look, tint }) {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (
        <span className={`${hat.hat} ${hat[`hat_${place}`]}`} data-look={look || undefined} style={tint} aria-hidden="true">
            <svg viewBox="-80 -80 160 160" className={hat.svg}>
                <defs>
                    <linearGradient id={`h${id}`} x1="1" y1="0" x2="0" y2="0.7">
                        <stop offset="0" style={{ stopColor: an("mid", "#f0404c") }} />
                        <stop offset="0.55" style={{ stopColor: an("deep", "#d31b2f") }} />
                        <stop offset="1" style={{ stopColor: an("dark", "#a30f22") }} />
                    </linearGradient>
                </defs>
                <path
                    d="M29 -49 C 27 -69, 13 -88, -8 -89 C -28 -90, -45 -79, -50 -60 C -43 -67, -35 -70, -27 -67 C -29 -60, -29 -55, -28 -49 Z"
                    fill={`url(#h${id})`}
                    style={{ stroke: an("dark", "#8a0d1d") }}
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                />
                <path d="M-27 -67 C -20 -65, -13 -69, -9 -76" fill="none" style={{ stroke: an("dark", "#8a0d1d") }} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M20 -62 C 16 -73, 7 -81, -6 -83" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
                <g fill="#b3bfd1">
                    {FUR.map(({ x, y, r }) => (
                        <circle key={x} cx={x} cy={y} r={r + 1.2} />
                    ))}
                    <circle cx="-50" cy="-56" r="9.4" />
                </g>
                <g fill="#ffffff">
                    {FUR.map(({ x, y, r }) => (
                        <circle key={x} cx={x} cy={y} r={r} />
                    ))}
                    <circle cx="-50" cy="-56" r="8.2" />
                </g>
                <path d="M-26 -41 A 48.6 48.6 0 0 1 26 -41" fill="none" stroke="#d5deea" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M-55 -52 A 7 7 0 0 0 -46 -50.4" fill="none" stroke="#d5deea" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
        </span>
    );
}
