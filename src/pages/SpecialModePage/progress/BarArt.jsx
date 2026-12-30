import ba from "./Bars.module.css";

const BUBBLES = [[9, 4, 2.6, 0], [24, 6, 3.2, 1.1], [38, 3.5, 2.2, 0.5], [55, 5, 2.9, 1.7], [71, 6, 3.4, 0.8], [86, 4, 2.4, 2]];
const STARS = [[6, 34, 7], [17, 68, 5], [29, 30, 6], [41, 62, 8], [54, 26, 5], [66, 70, 6], [78, 36, 8], [91, 60, 6]];
const EMBERS = Array.from({ length: 14 }, (_, i) => [3 + i * 7, 3 + ((i * 5) % 4), 1.1 + ((i * 7) % 5) * 0.22, (i * 0.37) % 1.7, ((i * 11) % 9) - 4]);
const PULSES = [[19, 2.1, 0], [81, 2.7, 0.7], [50, 3.6, 1.5]];
const DROPS = [13, 31, 49, 68, 84];
const POPS = [[11, 6, 2.6, 0], [28, 8, 3.1, 1.2], [47, 5, 2.4, 0.6], [63, 8, 3.3, 1.9], [82, 6, 2.8, 0.9]];

const Roll = ({ look, back = false }) => <span className={`${ba.roll} ${back ? ba.roll_back : ""} ${ba[look]}`} />;

const ARTS = {
    stripes: () => <Roll look="stripes" />,
    dots: () => <Roll look="dots_a" />,
    flow: () => (
        <>
            <Roll look="flow" />
            <Roll look="flow_silk" />
        </>
    ),
    liquid: () => (
        <>
            <Roll look="wave_a" back />
            <Roll look="wave_b" />
            {BUBBLES.map(([left, size, time, delay]) => (
                <span key={left} className={ba.bubble} style={{ left: `${left}%`, "--size": `${size}px`, "--time": `${time}s`, animationDelay: `${delay}s` }} />
            ))}
        </>
    ),
    honeycomb: () => (
        <>
            <span className={ba.comb} />
            {DROPS.map((left, i) => (
                <span key={left} className={ba.honey_drop} style={{ left: `${left}%`, animationDelay: `${-i * 0.7}s` }} />
            ))}
            <span className={ba.sweep} />
        </>
    ),
    segmented: () => (
        <>
            <span className={ba.cells} />
            <span className={ba.sweep} style={{ "--time": "1.7s" }} />
        </>
    ),
    starlight: () => (
        <>
            <Roll look="nebula" />
            <Roll look="sky_far" />
            <Roll look="sky_near" />
            {STARS.map(([left, top, size], i) => (
                <span key={left} className={ba.star} style={{ left: `${left}%`, top: `${top}%`, "--size": `${size}px`, animationDelay: `${(i * 0.53) % 2.2}s` }} />
            ))}
        </>
    ),
    embers: () => (
        <>
            <span className={ba.heat} />
            {EMBERS.map(([left, size, time, delay, drift]) => (
                <span key={left} className={ba.ember} style={{ left: `${left}%`, "--size": `${size}px`, "--time": `${time}s`, "--drift": `${drift}px`, animationDelay: `${delay}s` }} />
            ))}
        </>
    ),
    circuitPulse: () => (
        <>
            <span className={ba.scan} />
            {PULSES.map(([top, time, delay]) => (
                <span key={top} className={ba.pulse} style={{ top: `${top}%`, "--time": `${time}s`, animationDelay: `${delay}s` }} />
            ))}
        </>
    ),
    lava: () => (
        <>
            <Roll look="magma" />
            <Roll look="crust" />
            {POPS.map(([left, size, time, delay]) => (
                <span key={left} className={ba.pop} style={{ left: `${left}%`, "--size": `${size}px`, "--time": `${time}s`, animationDelay: `${delay}s` }} />
            ))}
        </>
    ),
    comet: () => <Roll look="streaks" />,
};

export function BarArt({ kind }) {
    const Art = ARTS[kind];
    if (!Art) return null;
    return (
        <span className={ba.art} aria-hidden="true">
            <Art />
        </span>
    );
}

export function BarHead({ kind }) {
    if (kind !== "comet") return null;
    return (
        <span className={ba.comet} aria-hidden="true">
            <span className={ba.comet_tail} />
            <span className={ba.comet_core} />
        </span>
    );
}
