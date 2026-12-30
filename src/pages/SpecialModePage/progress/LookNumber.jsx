import css from "./Progress.module.css";
import cos from "./Cosmetics.module.css";
import nu from "./Numbers.module.css";

const SEGMENTS = {
    a: "M2.6 1 H9.4 L7.9 3.4 H4.1Z",
    b: "M10 1.7 V9.4 L8.8 10.4 L7.6 9.4 V4Z",
    c: "M10 11.9 V19.3 L7.6 17 V11.9 L8.8 10.9Z",
    d: "M2.6 20 H9.4 L7.9 17.6 H4.1Z",
    e: "M2 11.9 V19.3 L4.4 17 V11.9 L3.2 10.9Z",
    f: "M2 1.7 V9.4 L3.2 10.4 L4.4 9.4 V4Z",
    g: "M4.7 9.45 H7.3 L8.4 10.6 L7.3 11.75 H4.7 L3.6 10.6Z",
};
const DIGITS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];

function Segments({ text }) {
    const digits = [...text];
    const wide = digits.length * 11 + 1;
    const per = digits.length > 3 ? 26 : 37;
    return (
        <svg className={nu.segments} viewBox={`0 0 ${wide} 21`} style={{ width: `${wide / per}em`, height: `${21 / per}em` }} aria-hidden="true">
            {digits.map((digit, i) => (
                <g key={i} transform={`translate(${i * 11 + 0.9} 0) skewX(-4)`}>
                    {Object.entries(SEGMENTS).map(([name, d]) => (
                        <path key={name} d={d} className={DIGITS[digit]?.includes(name) ? nu.lit : nu.unlit} />
                    ))}
                </g>
            ))}
        </svg>
    );
}

export function LookNumber({ level, look, className = "", tint }) {
    const text = String(level);
    return (
        <span className={`${css.lvnum} ${cos.num} ${nu[look] ?? cos[`num_${look}`] ?? ""} ${className}`} style={tint} data-text={text} data-length={text.length}>
            {look === "digital" ? <Segments text={text} /> : <span className={nu.text}>{text}</span>}
            {look === "fire" || look === "retro" || look === "bubble" || look === "outlineGlow" ? <span className={nu.extra} data-text={text} aria-hidden="true" /> : null}
        </span>
    );
}
