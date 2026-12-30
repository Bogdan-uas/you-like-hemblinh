import { useId } from "react";
import fl from "./Flames.module.css";

const DROP = "M20.6 1.4 C22.4 9 32.4 12.6 33.8 22.4 C35.2 32.6 28.4 38.6 20 38.6 C11.6 38.6 4.8 32.6 6.2 22.4 C6.8 18 9.8 15.2 11 11.2 C13.2 12.8 14.4 14.8 14.8 17 C18 12.8 20.8 7.8 20.6 1.4Z";
const INNER = "M20.4 11 C21.4 16.4 28.6 19 29 26 C29.4 32.6 25.2 36.4 20 36.4 C14.8 36.4 10.6 32.6 11 26.4 C11.2 23.4 12.8 21.4 13.6 19.2 C15 20.2 15.8 21.4 16.2 22.8 C18.6 19.8 20.4 15.6 20.4 11Z";
const HEART = "M20 21 C20.6 24.8 25.2 26 25.2 30.2 C25.2 33.6 23 35.4 20 35.4 C17 35.4 14.8 33.6 14.8 30.4 C14.8 27 19 25.4 20 21Z";

const Fire = ({ outer, mid, core, rim, path = DROP, inner = INNER }) => (
    <>
        <path d={path} fill={outer} stroke={rim} strokeWidth="1.8" strokeLinejoin="round" />
        <path d={inner} fill={mid} className={fl.lick} />
        <path d={HEART} fill={core} className={fl.lick_late} />
    </>
);

const Glint = ({ x, y, size, delay = 0, color = "#ffffff" }) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M0 -1 L0.24 -0.24 L1 0 L0.24 0.24 L0 1 L-0.24 0.24 L-1 0 L-0.24 -0.24Z" fill={color} className={fl.glint} style={{ animationDelay: `${delay}s` }} />
    </g>
);

const Blue = () => <Fire outer="#1454e0" mid="#2fb4ff" core="#e4fbff" rim="#0a2a80" />;

const Emerald = () => (
    <>
        <path d="M9.4 34 C1 29 0.6 20.6 3.6 13.6 C5.6 18 9.6 19.4 11.6 24Z M30.6 34 C39 29 39.4 20.6 36.4 13.6 C34.4 18 30.4 19.4 28.4 24Z" fill="#0c8a4a" stroke="#04452a" strokeWidth="1.6" strokeLinejoin="round" className={fl.lick_late} />
        <Fire outer="#12b85c" mid="#5ff08e" core="#eaffdc" rim="#04452a" />
        <path d="M20 8 V17 M14 25 L17.4 28 M26 25 L22.6 28" stroke="#c9ffd6" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </>
);

const Violet = () => (
    <>
        <Fire
            path="M24.6 0.8 C19.4 6 20.4 10.4 25.4 14 C28.4 13.6 30 11.4 29.6 8.4 C34.2 13 36 18 35 24.4 C33.6 33.4 27.8 38.6 20 38.6 C11 38.6 4.6 32.4 5 23.6 C5.2 18.6 7.8 15 8 10.4 C10.8 12 12.6 14 13 17 C17.6 12.8 14.6 5 24.6 0.8Z"
            outer="#7a22e0"
            mid="#d05cff"
            core="#ffe2fb"
            rim="#33076e"
        />
        <path d="M29.4 27.6 C31.4 23.4 27.6 19.8 24.6 21.8 C22.6 23.2 23.8 26 26 25.4" fill="none" stroke="#ffb8f4" strokeWidth="1.6" strokeLinecap="round" />
        <Glint x={6} y={8} size={3.4} color="#e9b8ff" />
        <Glint x={35.6} y={6.4} size={2.6} delay={0.9} color="#ff9ee6" />
    </>
);

const Golden = () => (
    <>
        <Fire
            path="M20 0.8 C21.8 6.4 27 9 28.6 13.6 C30.8 12 31.8 9.6 31.8 6.8 C36.4 12 37.4 18.4 36.2 24.6 C34.4 33.6 28.2 38.8 20 38.8 C11.8 38.8 5.6 33.6 3.8 24.6 C2.6 18.4 3.6 12 8.2 6.8 C8.2 9.6 9.2 12 11.4 13.6 C13 9 18.2 6.4 20 0.8Z"
            outer="#f0a400"
            mid="#ffe04a"
            core="#fffbe0"
            rim="#7a4400"
        />
        <path d="M20 5.4 C21 9.4 24.6 11.4 26.4 14.8 M8.8 11.6 C9.2 14.2 10.4 15.8 12 17 M31.2 11.6 C30.8 14.2 29.6 15.8 28 17" stroke="#fff6c4" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M20 11.6 L22.4 14.6 L20 17.6 L17.6 14.6Z" fill="#ff5a4d" stroke="#7a4400" strokeWidth="1" strokeLinejoin="round" />
        <Glint x={35} y={3.6} size={3.4} />
        <Glint x={4.4} y={5} size={2.8} delay={1} />
    </>
);

const BANDS = ["#ff3d5c", "#ff8a1f", "#ffd52e", "#2fd46b", "#2aa8ff", "#8b4dff"];
function Rainbow() {
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (
        <>
            <defs>
                <clipPath id={`r${id}`}>
                    <path d={DROP} />
                </clipPath>
            </defs>
            <path d={DROP} fill={BANDS[5]} stroke="#2b1459" strokeWidth="3.4" strokeLinejoin="round" />
            <g clipPath={`url(#r${id})`}>
                <g className={fl.waves}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                        <path key={i} d={`M-4 ${i * 6.4 - 40} q6 -5 12 0 t12 0 t12 0 t12 0 V${i * 6.4 - 33} q-6 5 -12 0 t-12 0 t-12 0 t-12 0Z`} fill={BANDS[i % 6]} />
                    ))}
                </g>
            </g>
            <path d="M10 24 C10 19.6 12 17.6 12.8 15.4" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" fill="none" strokeOpacity="0.85" />
            <Glint x={35} y={9} size={3} color="#ffd52e" />
            <Glint x={4} y={12} size={2.6} delay={0.8} color="#2aa8ff" />
        </>
    );
}

const FrostFlame = () => (
    <>
        <g stroke="#0d5fa8" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M7 20 L1.6 11.6 L4.4 27 L10 34Z" fill="#8fd9ff" />
            <path d="M33 20 L38.4 11.6 L35.6 27 L30 34Z" fill="#5ab8f5" />
            <path d="M20 38.8 L8 33 L6.4 21 L11.4 9.6 L14.8 15.4 L20.6 0.8 L26.4 14 L29.6 9.6 L33.6 21 L32 33Z" fill="#6cc9ff" />
        </g>
        <path d="M20.6 0.8 L14.8 15.4 L16 26 L20 38.8 L20.6 16Z" fill="#c9f1ff" />
        <path d="M20.6 0.8 L26.4 14 L24.6 26 L20 38.8 L20.6 16Z" fill="#4aa9ee" />
        <path d="M11.4 9.6 L6.4 21 L8 33 L20 38.8 L16 26 L14.8 15.4Z" fill="#94deff" />
        <path d="M11.4 9.6 L6.4 21 L11.6 20Z" fill="#ffffff" />
        <path d="M20 21 L26 27 L20 36 L14 27Z" fill="#ffffff" fillOpacity="0.55" className={fl.pulse} />
        <Glint x={13} y={6} size={3.6} />
        <Glint x={34.6} y={5.6} size={3} delay={1.1} />
    </>
);

const Shadow = () => (
    <>
        <path d="M8 36 C-1 30 1 21 4.6 15 C5.8 18.6 8 20 10 22Z M32 36 C41 30 39 21 35.4 15 C34.2 18.6 32 20 30 22Z" fill="#6f2ad6" fillOpacity="0.75" className={fl.lick_late} />
        <path d="M22 0.6 C21 7 27 9.4 29.4 13 C30.6 11.6 31 10 30.8 8 C35.4 13.4 37 19 35.8 25.4 C34 34 28 38.8 20 38.8 C12 38.8 6 34 4.2 25.4 C3 18.6 5 13 9.6 7.4 C9.6 10 10.4 12 12 13.4 C14.8 9.6 16 4 22 0.6Z" fill="#150726" stroke="#a45cff" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M20.4 9 C21.4 14 29.6 17 30 26 C30.4 32.8 25.8 36.4 20 36.4 C14.2 36.4 9.6 32.8 10 26.2 C10.2 21.6 12 19.4 13 16.4 C14.8 17.8 15.6 19 16 20.6 C18.6 17.4 20.2 13.4 20.4 9Z" fill="#3b1170" className={fl.lick} />
        <g className={fl.blink}>
            <path d="M11.6 13.6 L18 16.8 C16 18.8 12.6 17.8 11.6 13.6Z M28.4 13.6 L22 16.8 C24 18.8 27.4 17.8 28.4 13.6Z" fill="#ff4df0" />
            <path d="M13.4 15.2 L16.6 16.8 M26.6 15.2 L23.4 16.8" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
        </g>
    </>
);

const Ghost = () => (
    <>
        <circle cx="20" cy="22" r="20" fill="#9fb4ff" fillOpacity="0.3" className={fl.pulse} />
        <g className={fl.float}>
            <path d="M23 0.8 C21.6 5 26 7.4 29.6 10.6 C33.6 14.2 35.2 19 34.8 25 L38.4 29 L34 29.6 C33.4 33 32.4 35.6 31 38 C28.8 38.6 28 35.4 25.6 35.6 C23.4 35.8 22.8 39 20 39 C17.2 39 16.6 35.8 14.4 35.6 C12 35.4 11.2 38.6 9 38 C7.6 35.6 6.6 33 6 29.6 L1.6 29 L5.2 25 C4.6 14 13.6 11.6 16.8 7.2 C18.6 4.8 20.2 2.6 23 0.8Z" fill="#eef3ff" stroke="#5a6cb8" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M31.6 18 C33 24 32.4 31 30.4 35.4 C28.8 34.2 27.8 33.2 25.8 33.2 C28.6 28 30.6 23.6 31.6 18Z" fill="#b8c6f5" />
            <ellipse cx="14.8" cy="14.4" rx="2.2" ry="2.9" fill="#2b356b" />
            <ellipse cx="25.2" cy="14.4" rx="2.2" ry="2.9" fill="#2b356b" />
            <circle cx="15.5" cy="13.4" r="0.8" fill="#ffffff" />
            <circle cx="25.9" cy="13.4" r="0.8" fill="#ffffff" />
            <circle cx="10.8" cy="18.4" r="1.5" fill="#ffb3d9" />
            <circle cx="29.2" cy="18.4" r="1.5" fill="#ffb3d9" />
        </g>
    </>
);

const Inferno = () => (
    <>
        <path d="M20 -5 C22 3 28 5 30.4 10 C32.6 8 33.4 5 32.6 1.4 C38.6 7 41 12 40.4 18 C42.4 17 43.4 15 43.6 12.6 C47 20 45.6 28 41 33.4 C36 39.6 28 41.4 20 41.4 C12 41.4 4 39.6 -1 33.4 C-5.6 28 -7 20 -3.6 12.6 C-3.4 15 -2.4 17 -0.4 18 C-1 12 1.4 7 7.4 1.4 C6.6 5 7.4 8 9.6 10 C12 5 18 3 20 -5Z" fill="#c4120a" stroke="#4d0303" strokeWidth="1.9" strokeLinejoin="round" className={fl.roar} />
        <path d="M20 2 C21.4 8.6 28 10.6 29.6 16.6 C31.8 15.4 32.8 13.2 32.8 10.6 C37 15 38.4 20 37.4 25.6 C36 34 29 39.6 20 39.6 C11 39.6 4 34 2.6 25.6 C1.6 20 3 15 7.2 10.6 C7.2 13.2 8.2 15.4 10.4 16.6 C12 10.6 18.6 8.6 20 2Z" fill="#ff5a0a" className={fl.lick_late} />
        <path d="M20.4 9.6 C21.8 15 28.8 16.6 30.8 24 C32.6 33 26.4 38.4 20 38.4 C13.6 38.4 7.4 33 9.2 24 C10.2 21 12 19.4 12.8 17.2 C14.4 18 15.2 19.2 15.8 20.8 C18.4 18 20 14.4 20.4 9.6Z" fill="#ffb81f" className={fl.lick} />
        <path d={HEART} fill="#fff8d0" transform="translate(-4 -5.6) scale(1.2)" className={fl.lick_late} />
        <g fill="#3a0d08" stroke="#ff9a1f" strokeWidth="0.9" strokeLinejoin="round">
            <path d="M-1 38 L2 34 L7.4 34.6 L10 39 L6 42 L1 41.6Z M9 40.6 L13 36.6 L18 38 L19.6 42 L12 43.4Z M20.6 42 L23 37.8 L28 37.4 L31 41 L27 43.4Z M30 39.4 L33.4 34.6 L38.6 34.4 L41 38 L37.6 41.6Z" />
        </g>
        <Glint x={-2} y={4} size={3.6} color="#ffe14d" />
        <Glint x={42} y={5} size={4} delay={0.7} color="#ffe14d" />
        <Glint x={14} y={-3} size={2.8} delay={1.3} />
    </>
);

const ART = { blue: Blue, emerald: Emerald, violet: Violet, golden: Golden, rainbow: Rainbow, frostFlame: FrostFlame, shadow: Shadow, ghost: Ghost, inferno: Inferno };

export function FlameArt({ kind, size = "1em" }) {
    const Art = ART[kind];
    if (!Art) return null;
    return (
        <svg className={fl.flame} viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
            <Art />
        </svg>
    );
}
