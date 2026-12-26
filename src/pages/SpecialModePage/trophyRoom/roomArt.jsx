import { WEB_BOX } from "./webWeaver.js";

const round = (n) => Math.round(n * 10) / 10;

export const WebArt = ({ web, count, thick }) => {
    const { width, height, drawn } = web;
    const box = [-WEB_BOX.side * height, -WEB_BOX.top * height, width + WEB_BOX.side * 2 * height, (1 + WEB_BOX.top + WEB_BOX.bottom) * height].map(round);
    const used = drawn.slice(0, count);
    return (
        <svg viewBox={box.join(" ")}>
            <g fill="none" stroke="#2a1c12" strokeLinecap="round" transform={`translate(${thick * 0.7} ${thick * 0.9})`}>
                {used.map(({ threads, rings }) => (
                    <path key={threads} d={threads + rings} strokeOpacity="0.4" strokeWidth={thick * 1.5} />
                ))}
            </g>
            <g fill="none" stroke="#ffffff" strokeLinecap="round">
                {used.map(({ threads, rings }) => (
                    <g key={threads}>
                        <path d={threads} strokeOpacity="0.96" strokeWidth={thick} />
                        <path d={rings} strokeOpacity="0.85" strokeWidth={thick * 0.78} />
                    </g>
                ))}
            </g>
        </svg>
    );
};

const LEGS = [
    "M42 50C30 38 20 36 12 46",
    "M40 56C28 48 16 50 8 62",
    "M41 62C30 60 20 66 14 78",
    "M44 67C36 70 30 78 28 90",
];

export const SpiderArt = () => (
    <svg viewBox="0 0 100 100">
        <defs>
            <radialGradient id="body" cx="0.36" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#8b7bb0" />
                <stop offset="0.55" stopColor="#4a3d6b" />
                <stop offset="1" stopColor="#241b3a" />
            </radialGradient>
        </defs>
        <g fill="none" stroke="#2d2346" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            {LEGS.map((d) => (
                <path key={d} d={d} />
            ))}
            <g transform="matrix(-1 0 0 1 100 0)">
                {LEGS.map((d) => (
                    <path key={d} d={d} />
                ))}
            </g>
        </g>
        <ellipse cx="50" cy="45" rx="19" ry="21" fill="url(#body)" />
        <path d="M50 30L55 38L50 46L45 38Z" fill="#f2c14e" fillOpacity="0.9" />
        <circle cx="50" cy="67" r="15" fill="url(#body)" />
        <circle cx="44" cy="67" r="5.2" fill="#fff" />
        <circle cx="56" cy="67" r="5.2" fill="#fff" />
        <circle cx="44.8" cy="68.4" r="2.7" fill="#15101f" />
        <circle cx="55.2" cy="68.4" r="2.7" fill="#15101f" />
        <circle cx="43.8" cy="67.2" r="0.9" fill="#fff" />
        <circle cx="54.2" cy="67.2" r="0.9" fill="#fff" />
        <path d="M46 75.5Q50 78.6 54 75.5" fill="none" stroke="#f5dbe6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const curveAt = ([a, b, c], t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]);
const slopeAt = ([a, b, c], t) => {
    const [dx, dy] = [0, 1].map((k) => 2 * (1 - t) * (b[k] - a[k]) + 2 * t * (c[k] - b[k]));
    return Math.atan2(dy, dx);
};

const leafletOf = ([x, y], angle, length, width, droop) => {
    const tipX = x + Math.cos(angle) * length;
    const tipY = y + Math.sin(angle) * length + droop;
    const bend = (side, at, w) => {
        const px = x + (tipX - x) * at - Math.sin(angle) * w * side;
        const py = y + (tipY - y) * at + Math.cos(angle) * w * side - droop * at * 0.45;
        return `${round(px)} ${round(py)}`;
    };
    return {
        blade: `M${round(x)} ${round(y)}C${bend(1, 0.22, width)} ${bend(1, 0.62, width)} ${round(tipX)} ${round(tipY)}C${bend(-1, 0.62, width)} ${bend(-1, 0.22, width)} ${round(x)} ${round(y)}Z`,
        half: `M${round(x)} ${round(y)}C${bend(1, 0.22, width)} ${bend(1, 0.62, width)} ${round(tipX)} ${round(tipY)}Q${bend(0, 0.5, 0)} ${round(x)} ${round(y)}Z`,
        rib: `M${round(x)} ${round(y)}Q${bend(0, 0.5, 0)} ${round(tipX)} ${round(tipY)}`,
    };
};

const frondOf = ([bend, tip, tone], index) => {
    const curve = [[150 + (tip[0] - 150) * 0.05, 292], bend, tip];
    const leaflets = [];
    const pairs = 15;
    for (let i = 0; i < pairs; i++) {
        const t = 0.3 + (i / (pairs - 1)) * 0.69;
        const at = curveAt(curve, t);
        const along = slopeAt(curve, t);
        const swell = Math.sin(Math.PI * (0.16 + 0.8 * ((t - 0.3) / 0.69)));
        const length = 17 + 45 * swell;
        const spread = 1.12 - 0.62 * ((t - 0.3) / 0.69);
        [1, -1].forEach((side) => {
            const nudge = Math.sin(index * 5.1 + i * 2.3 + side) * 0.07;
            leaflets.push(leafletOf(at, along + side * (spread + nudge), length * (side > 0 ? 0.97 : 1.03), 3.5 + 1.6 * swell, 8 + length * 0.17));
        });
    }
    leaflets.push(leafletOf(curveAt(curve, 0.985), slopeAt(curve, 1), 26, 3.4, 6));
    return { curve, leaflets, tone };
};

const FRONDS = [
    [[104, 128], [52, 84], "back"],
    [[196, 128], [250, 88], "back"],
    [[142, 96], [118, 18], "back"],
    [[160, 92], [188, 26], "back"],
    [[92, 176], [16, 176], "mid"],
    [[210, 176], [286, 182], "mid"],
    [[118, 142], [74, 42], "mid"],
    [[184, 140], [232, 48], "mid"],
    [[152, 110], [154, 6], "front"],
    [[114, 190], [48, 232], "front"],
    [[188, 192], [252, 238], "front"],
    [[132, 168], [92, 128], "front"],
    [[172, 168], [212, 132], "front"],
].map(frondOf);

const TONES = {
    back: { fill: "url(#leafBack)", shade: 0.26, rib: "#4f8a55", stem: "#3f6a35" },
    mid: { fill: "url(#leafMid)", shade: 0.2, rib: "#8ccb7f", stem: "#58863d" },
    front: { fill: "url(#leafFront)", shade: 0.16, rib: "#c3eb9f", stem: "#769f4a" },
};

const Stops = ({ list }) => list.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);

const POT = "M103 304H197C199 330 192 362 180 378Q178 382 172 382H128Q122 382 120 378C108 362 101 330 103 304Z";

export const PlantArt = ({ color }) => (
    <svg viewBox="-8 -8 316 408">
        <defs>
            <linearGradient id="leafBack" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="230" y2="260">
                <Stops list={[["0", "#2f6b45"], ["1", "#143a2a"]]} />
            </linearGradient>
            <linearGradient id="leafMid" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="230" y2="270">
                <Stops list={[["0", "#55a257"], ["0.55", "#2f7d43"], ["1", "#1b5333"]]} />
            </linearGradient>
            <linearGradient id="leafFront" gradientUnits="userSpaceOnUse" x1="70" y1="10" x2="220" y2="280">
                <Stops list={[["0", "#8dcc62"], ["0.5", "#4c9f4a"], ["1", "#27703a"]]} />
            </linearGradient>
            <linearGradient id="round" x1="0" y1="0" x2="1" y2="0">
                <Stops list={[["0", "#000", 0.5], ["0.18", "#000", 0.12], ["0.32", "#fff", 0.42], ["0.44", "#fff", 0.08], ["0.7", "#000", 0.14], ["1", "#000", 0.56]]} />
            </linearGradient>
            <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">
                <Stops list={[["0", "#000", 0.42], ["0.16", "#000", 0], ["1", "#000", 0.3]]} />
            </linearGradient>
            <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">
                <Stops list={[["0", "#6b4510"], ["0.3", "#fff0b4"], ["0.5", "#d7a437"], ["0.8", "#8c5f14"], ["1", "#5a3a0c"]]} />
            </linearGradient>
            <radialGradient id="ground">
                <Stops list={[["0", "#000", 0.55], ["1", "#000", 0]]} />
            </radialGradient>
        </defs>
        <ellipse cx="156" cy="386" rx="92" ry="12" fill="url(#ground)" />
        <ellipse cx="150" cy="303" rx="45" ry="9" fill="#2a1a10" />
        {FRONDS.map(({ curve, leaflets, tone }, index) => {
            const paint = TONES[tone];
            const stem = `M${curve[0].map(round).join(" ")}Q${curve[1].join(" ")} ${curve[2].join(" ")}`;
            return (
                <g key={index} strokeLinecap="round">
                    <path d={stem} fill="none" stroke="#1d3a1c" strokeWidth="5.4" />
                    <path d={stem} fill="none" stroke={paint.stem} strokeWidth="3.6" />
                    {leaflets.map(({ blade, half, rib }) => (
                        <g key={blade}>
                            <path d={blade} fill={paint.fill} stroke="#0f2c1d" strokeOpacity="0.5" strokeWidth="0.7" />
                            <path d={half} fill="#04160c" fillOpacity={paint.shade} />
                            <path d={rib} fill="none" stroke={paint.rib} strokeOpacity="0.6" strokeWidth="0.75" />
                        </g>
                    ))}
                </g>
            );
        })}
        <path d={POT} fill={color} />
        <path d={POT} fill="#fff" fillOpacity="0.08" />
        <path d="M104.6 326H195.4L193.6 340H106.4Z" fill="url(#brass)" />
        <path d="M118 340L128 362L138 340L150 362L162 340L172 362L182 340" fill="none" stroke="#f3d27a" strokeOpacity="0.85" strokeWidth="2" strokeLinejoin="round" />
        <path d={POT} fill="url(#round)" />
        <path d={POT} fill="url(#fall)" />
        <path d="M97 296Q97 292 101 292H199Q203 292 203 296V304Q203 309 198 309H102Q97 309 97 304Z" fill="url(#brass)" stroke="#4d310b" strokeOpacity="0.6" strokeWidth="0.8" />
        <path d="M100 294.6H200" stroke="#fff7d6" strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M122 378H178L174 386H126Z" fill="url(#brass)" />
    </svg>
);

const FEATHERS = Array.from({ length: 15 }, (_, i) => {
    const angle = -Math.PI / 2 + ((i - 7) / 7) * 1.35;
    const reach = 34 - Math.abs(i - 7) * 0.9;
    const x = 40 + Math.cos(angle) * reach;
    const y = 42 + Math.sin(angle) * reach;
    const side = angle + Math.PI / 2;
    const w = 6.5;
    return `M40 46Q${round((40 + x) / 2 + Math.cos(side) * w)} ${round((42 + y) / 2 + Math.sin(side) * w)} ${round(x)} ${round(y)}Q${round((40 + x) / 2 - Math.cos(side) * w)} ${round((42 + y) / 2 - Math.sin(side) * w)} 40 46Z`;
});

export const DusterArt = (props) => (
    <svg viewBox="0 0 80 130" aria-hidden="true" {...props}>
        {FEATHERS.map((d, i) => (
            <path key={d} d={d} fill={i % 3 === 0 ? "#f7f3ea" : i % 3 === 1 ? "#e3d8c4" : "#cdbda2"} stroke="#8d7b5f" strokeOpacity="0.5" strokeWidth="0.7" />
        ))}
        <path d="M32 44H48L46 58H34Z" fill="#c9992f" stroke="#6b4a12" strokeWidth="1" />
        <path d="M35 58H45L43.5 118Q40 124 36.5 118Z" fill="#8a5528" stroke="#46280f" strokeWidth="1" />
        <path d="M37.4 62L38.6 112" stroke="#d29a62" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);
