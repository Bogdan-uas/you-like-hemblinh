import { Cast, Cut, Enamel, Mirror, Raise, Rim, Twin } from "./medalForge.jsx";
import { at, disc, fan, ray, ring } from "./medalGeometry.js";
import { poly, r1, starPoints } from "./trophyShapes.js";
import { blade } from "./trophySolids.js";

const star = (cx, cy, outer, inner, count = 5, turn = 0) => poly(starPoints(cx, cy, outer, inner, count, turn));

const spin = (points, degrees, cx = 50, cy = 50) => {
    const cos = Math.cos((degrees * Math.PI) / 180);
    const sin = Math.sin((degrees * Math.PI) / 180);
    return points.map(([x, y]) => [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos]);
};

const horn = (curve, profile) => blade(curve, profile, { steps: 14 }).d;

export const FivefoldMasters = () => {
    const front = fan(5, (a) => ray(50, 53, [[0, 0], [22, a - 26], [51, a]]));
    const back = fan(5, (a) => ray(50, 53, [[0, 0], [51, a], [41, a + 28], [21, a + 45]]));
    return (
        <>
            <Cast d={[...front, ...back]} fill="field" />
            <Enamel d={back.map((_, i) => ray(50, 53, [[10, i * 72 + 20], [44, i * 72 + 3], [37, i * 72 + 25.5], [20, i * 72 + 39]]))} />
            {front.map((d) => (
                <Raise key={d} d={d} fill="rim" />
            ))}
            <Raise d={disc(50, 53, 13)} fill="field" />
            <Raise d={star(50, 53.4, 11, 4.6)} />
        </>
    );
};

const KNOT = Array.from({ length: 241 }, (_, i) => {
    const t = (i / 240) * Math.PI * 4;
    return at(33 + 14 * Math.cos(2.5 * t), (t * 180) / Math.PI);
});
const KNOT_PATH = poly(KNOT);
const KNOT_CROSSINGS = Array.from({ length: 5 }, (_, i) => at(33, 36 + i * 72));
const strandAt = (index) => `M${KNOT.slice(index - 9, index + 10).map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;
const KNOT_OVERS = [12, 60, 108, 156, 204].map((index) => ({ d: strandAt(index), spot: KNOT[index] }));

export const TheOriginal = () => (
    <>
        <g fill="none" stroke="url(#edge)" strokeWidth="12.5" transform="translate(0.7 1.6)">
            <path d={KNOT_PATH} />
        </g>
        <Enamel d={fan(5, (a) => ray(50, 50, [[23, a], [32, a - 24], [42, a - 14], [46, a], [42, a + 14], [32, a + 24]]))} />
        <g fill="none" stroke="url(#rim)" strokeWidth="9.6" filter="url(#cast)">
            <path d={KNOT_PATH} />
        </g>
        <clipPath id="crossing">
            {KNOT_OVERS.map(({ d, spot }) => (
                <circle key={d} cx={r1(spot[0])} cy={r1(spot[1])} r="8.6" />
            ))}
        </clipPath>
        <g clipPath="url(#crossing)" fill="none">
            {KNOT_OVERS.map(({ d }) => (
                <path key={d} d={d} stroke="url(#edge)" strokeWidth="11.8" />
            ))}
            <g stroke="url(#rim)" strokeWidth="9.6" filter="url(#cast)">
                {KNOT_OVERS.map(({ d }) => (
                    <path key={d} d={d} />
                ))}
            </g>
        </g>
        <Cast d={star(50, 50.6, 18, 8)} fill="face" />
        <Cut d={fan(5, (a) => `M50 50.6L${at(14, a, 50, 50.6).map(r1).join(" ")}`)} w={1.1} />
    </>
);

const CRESCENT = "M63 9.5A45 45 0 1 0 92.5 69A36 36 0 1 1 63 9.5Z";
const CRESCENT_INLAY = "M38 20.5A37.5 37.5 0 1 0 69 83.5A41 41 0 0 1 38 20.5Z";

export const Nightfall = () => (
    <>
        <Cast d="M46 -1H54V15H46Z" fill="field" />
        <Cast d={CRESCENT} />
        <Enamel d={CRESCENT_INLAY} />
        <Rim d={CRESCENT} w={3.6} join="round" />
        <Raise d={[star(22, 42, 5.5, 1.6, 4), star(28, 66, 7.5, 2.1, 4), star(46, 82, 4.6, 1.4, 4)]} />
        <Raise d={[disc(19.5, 55, 1.4), disc(34, 78, 1.4), disc(34, 30, 1.5)]} />
        <Cast d={star(64, 45, 34, 6.5, 4)} />
        <Raise d={star(64, 45, 15, 4.4, 4, Math.PI / 4)} />
        <Enamel d={star(64, 45, 11, 3.6, 4)} fill="glow" />
    </>
);

const LETTERS = {
    P: "M0 0H21L26 5V17L21 22H9V32H0ZM9 7.5V14.5H16.5V7.5Z",
    E: "M0 0H23L20.5 7.5H9V12.3H19V19.4H9V24.5H23L20.5 32H0Z",
    M: "M0 32V0H8L15.5 11.5L23 0H31V32H22.4V14.5L15.5 24.5L8.6 14.5V32Z",
    G: "M5 0H25L22.5 7.5H9V24.5H17V20H13V13H26V27L21 32H5L0 27V5Z",
    L: "M0 0H9V24.5H23L20.5 32H0Z",
};

const word = (text, x, y, k, gap = 3) => {
    const widths = { P: 26, E: 23, M: 31, G: 26, L: 23 };
    let left = x;
    return [...text].map((letter, i) => {
        const node = <path key={i} d={LETTERS[letter]} fillRule="evenodd" transform={`translate(${r1(left)} ${y}) scale(${k})`} />;
        left += (widths[letter] + gap) * k;
        return node;
    });
};

const BURST = [[0, 50], [23, 40], [44, 50], [66, 41], [114, 41], [137, 50], [158, 41], [180, 49], [203, 40], [224, 50], [246, 41], [294, 41], [316, 50], [337, 41]];

export const PemMajor = () => (
    <>
        <Cast d={BURST.map(([a, r]) => ray(50, 50, [[0, 0], [r * 0.58, a - 13], [r, a], [r * 0.58, a + 13]]))} fill="field" />
        {BURST.map(([a, r]) => (
            <Raise key={a} d={ray(50, 50, [[8, a], [r * 0.58, a - 12], [r - 1, a]])} fill="rim" />
        ))}
        <Enamel d={BURST.map(([a, r]) => ray(50, 50, [[20, a + 3], [r - 7, a + 1.4], [r * 0.58, a + 9]]))} />
        <Cast d="M8 32H98L92 69H2Z" />
        <Enamel d="M12.5 37H92L87.7 64H8.2Z" fill="night" />
        <Raise>{word("PEM", 15, 39.6, 0.71, 4.5)}</Raise>
    </>
);

const SPIRES = [[50, 2, 11], [31, 16, 9], [69, 16, 9], [14, 33, 8], [86, 33, 8]];

export const PemCity = () => (
    <>
        <Cast d={[...SPIRES.map(([x, y, w]) => `M${x} ${y}L${x + w} ${y + 17}L${x + w * 0.72} 74H${x - w * 0.72}L${x - w} ${y + 17}Z`), "M1 58L50 70L99 58V79L50 99L1 79Z"]} fill="field" />
        {SPIRES.map(([x, y, w]) => (
            <Raise key={x} d={`M${x} ${y}L${x} 74H${r1(x - w * 0.72)}L${x - w} ${y + 17}Z`} fill="rim" />
        ))}
        <Enamel d={SPIRES.map(([x, y, w]) => `M${x + 1.6} ${y + 8}L${r1(x + w - 2.4)} ${y + 18}L${r1(x + w * 0.72 - 2)} 66H${x + 1.6}Z`)} />
        <Cast d="M1 57L50 69L99 57V78L50 98L1 78Z" />
        <Enamel d="M6 63.4L50 74L94 63.4V75L50 93L6 75Z" fill="night" />
        <Raise>{word("PEM", 27.5, 73.6, 0.45, 4)}</Raise>
        <Raise d={["M10 68L22 71V75.5L10 72Z", "M90 68L78 71V75.5L90 72Z"]} />
    </>
);

const sceptre = (points) => poly(spin(points, 42, 50, 54));

export const Paragon = () => (
    <>
        {[true, false].map((mirrored) => {
            const Side = mirrored ? Mirror : "g";
            return (
                <g key={String(mirrored)}>
                    <Cast fill={mirrored ? "field" : "rim"}>
                        <Side>
                            <path d={sceptre([[46, 34], [54, 34], [54, 92], [58, 97], [50, 108], [42, 97], [46, 92]])} />
                            <path d={sceptre([[36, 26], [64, 26], [58, 38], [42, 38]])} />
                        </Side>
                    </Cast>
                    <Cast fill="field">
                        <Side>
                            <path d={sceptre([[50, -14], [63, 5], [58, 27], [42, 27], [37, 5]])} />
                        </Side>
                    </Cast>
                    <Enamel>
                        <Side>
                            <path d={sceptre([[50, -6.6], [58.4, 6], [54.6, 23], [45.4, 23], [41.6, 6]])} />
                        </Side>
                    </Enamel>
                    <Cut w={1.1}>
                        <Side>
                            <path d={`${sceptre([[50, -4], [50, 24]])}${sceptre([[43, 7], [57, 7]])}`} />
                        </Side>
                    </Cut>
                </g>
            );
        })}
        <Cast d={["M50 3L58 20L50 34L42 20Z", "M47 28H53V40H47Z"]} />
        <Enamel d="M50 10L54.4 20L50 28L45.6 20Z" fill="glow" />
        <Cast d={ray(50, 60, [[25, 0], [25, 60], [25, 120], [25, 180], [25, 240], [25, 300]])} />
        <Enamel d={ray(50, 60, [[20.4, 0], [20.4, 60], [20.4, 120], [20.4, 180], [20.4, 240], [20.4, 300]])} fill="night" />
        <Raise>{word("PEM", 35.2, 54.6, 0.345, 4)}</Raise>
        <Raise d={[star(50, 48.4, 4, 1.7), "M40.4 69L50 74.6L59.6 69V72L50 77.6L40.4 72Z"]} />
    </>
);

const SURGE = "M2 6L27 2L24 33L41 29L52 100L27 58L6 63Z";
const SURGE_CORE = "M7.6 10.4L21.8 8L19 39L36.6 35L44.6 80L29.4 52.6L11.4 56.6Z";

export const Clash = () => (
    <>
        <Cast>
            <path d={SURGE} />
        </Cast>
        <Cast fill="field">
            <Mirror>
                <path d={SURGE} />
            </Mirror>
        </Cast>
        <Enamel d={SURGE_CORE} />
        <Enamel fill="night">
            <Mirror>
                <path d={SURGE_CORE} />
            </Mirror>
        </Enamel>
        <Cast d={ray(50, 38, [[38, 0], [8, 22], [21, 45], [8, 67], [30, 90], [8, 113], [21, 135], [8, 158], [34, 180], [8, 202], [21, 225], [8, 247], [30, 270], [8, 293], [21, 315], [8, 338]])} fill="face" />
        <Enamel d={star(50, 38, 8.6, 4, 4, Math.PI / 4)} fill="glow" />
    </>
);

const armOf = (a, from, to, sweep, width) => horn(
    [at(from, a), at(from + (to - from) * 0.55, a + sweep * 0.2), at(to, a + sweep * 0.55), at(to, a + sweep)],
    (t) => width * (1 - t) ** 0.72 + 0.3,
);
const BOLT_EYE = [[56, 34], [40, 53], [48.6, 53], [44, 67], [60.5, 47], [51.6, 47], [60, 34]];

export const WorldStorm = () => (
    <>
        <Cast d={fan(6, (a) => armOf(a, 15, 49, -112, 10.5), 112)} fill="rim" />
        <Enamel d={fan(3, (a) => armOf(a - 7, 21, 47, -92, 6.4), 112)} />
        <Cast d={disc(50, 50, 23)} />
        <Enamel d={disc(50, 50, 18.4)} fill="night" />
        <Raise d={poly(BOLT_EYE)} />
    </>
);

const CLOUD = "M20 58C6 58 0 48 2 39C4 30 12 26 19 27C20 14 33 3 48 6C56 -1 74 1 78 16C90 15 100 25 99 38C98 50 90 58 79 58Z";

export const Tempest = () => (
    <>
        <Cast d={["M49 44L30 74H45L37 100L69 64H54L67 44Z", "M21 46L6 70H17L10 90L36 62H25L34 46Z", "M81 46L66 70H77L70 90L96 62H85L94 46Z"]} />
        <Enamel d="M53 56L39.5 70H51.5L46 86L61.5 68H49L58 56Z" fill="glow" />
        <Cast d={CLOUD} fill="field" />
        <Enamel d="M22 52.5C11 52.5 6 46 8 39.5C10 33.5 17 31.5 24 34C23 20 36 8.5 49 12.5C57 4 70 7 72.5 22C85 19 94 27 93 38C92 47 86 52.5 78 52.5Z" />
        <Raise>
            <g fill="none" stroke="url(#face)" strokeWidth="4" strokeLinecap="round">
                <path d="M17 45H52C62 45 65 34 57 29C50 25 42 30 44 37" />
                <path d="M62 45H76C86 45 87 33 79 31" />
                <path d="M31 36C35 35 37 30 34 25" />
            </g>
        </Raise>
    </>
);

const crystalArm = (a) => {
    const place = (points) => poly(spin(points, a));
    return [
        place([[45.4, 50], [45.4, 9], [50, 0], [54.6, 9], [54.6, 50]]),
        place([[50, 31], [33, 17], [33, 9.5], [38, 9], [50, 19.5], [62, 9], [67, 9.5], [67, 17]]),
    ];
};

export const Northlight = () => (
    <>
        <Cast d={[...fan(6, crystalArm).flat(), star(50, 50, 27, 23, 6, Math.PI / 6)]} />
        <Enamel d={fan(3, (a) => poly(spin([[48, 30], [48, 11], [50, 6], [52, 11], [52, 30]], a)), 0).concat(fan(3, (a) => poly(spin([[48, 30], [48, 11], [50, 6], [52, 11], [52, 30]], a)), 60))} fill="glow" />
        <Enamel d={star(50, 50, 21.5, 18.6, 6, Math.PI / 6)} />
        <Raise d={star(50, 50, 13, 3.6, 4, Math.PI / 4)} />
        <Raise d={star(50, 50, 22, 4.6, 4)} />
    </>
);

const KOI = 34;
const onKoi = (points) => poly(points.map(([along, off]) => at(KOI + off, along - 62)));
const KOI_WIDTHS = [[0, 2.6], [3, 5.2], [9, 7.2], [20, 9], [34, 9.8], [50, 9.2], [68, 7.4], [86, 5.2], [104, 3.4], [116, 2.8]];
const KOI_BODY = onKoi([...KOI_WIDTHS, ...KOI_WIDTHS.map(([along, off]) => [along, -off]).reverse()]);
const KOI_FINS = [1, -1].flatMap((side) => [
    onKoi([[24, side * 7], [30, side * 13], [40, side * 17], [54, side * 17.6], [50, side * 13], [42, side * 8]]),
    onKoi([[70, side * 5.4], [78, side * 10], [92, side * 12], [88, side * 7], [84, side * 4]]),
    onKoi([[108, side * -2], [122, side * 6], [138, side * 14], [152, side * 14.6], [146, side * 8], [134, side * 1.4], [116, side * -2]]),
]);
const KOI_PATCHES = [onKoi([[13, 2], [20, 5.6], [31, 5.4], [36, 0], [30, -5], [19, -4.6]]), onKoi([[50, 5.4], [62, 4.8], [70, 1], [64, -4], [52, -5.4], [45, -1]]), onKoi([[82, 2.4], [94, 1.8], [100, 0], [93, -1.8], [82, -2.4], [77, 0]])];
const KOI_EYES = [at(KOI + 5, -54.6), at(KOI - 5, -54.6)];
const koiArc = (along, off) => `M${at(KOI + off, along - 62).map(r1).join(" ")}Q${at(KOI, along - 53).map(r1).join(" ")} ${at(KOI - off, along - 62).map(r1).join(" ")}`;
const KOI_LINES = [koiArc(11, 5.6), koiArc(41, 6.6), koiArc(74, 4), ...[1, -1].flatMap((side) => [`M${at(KOI + side * 2.4, 62).map(r1).join(" ")}L${at(KOI + side * 10.4, 84).map(r1).join(" ")}`, `M${at(KOI + side * 10.6, -25).map(r1).join(" ")}L${at(KOI + side * 14.8, -14).map(r1).join(" ")}`])];
const HALF_TURN = "rotate(180 50 50)";

export const LotusKoi = () => (
    <>
        <Cast d={["M46 -1H54V14H46Z", disc(50, 50, 33)]} fill="field" />
        <Enamel d={disc(50, 50, 28.6)} fill="night" />
        {[undefined, HALF_TURN].map((transform, i) => (
            <g key={i}>
                <Cast fill="field">
                    <g transform={transform}>
                        {KOI_FINS.map((d) => (
                            <path key={d} d={d} />
                        ))}
                    </g>
                </Cast>
                <Cast>
                    <path d={KOI_BODY} transform={transform} />
                </Cast>
                <Enamel fill={i ? "enamel" : "glow"}>
                    <g transform={transform}>
                        {KOI_PATCHES.map((d) => (
                            <path key={d} d={d} />
                        ))}
                    </g>
                </Enamel>
                <Cut w={1.2}>
                    <g transform={transform}>
                        {KOI_LINES.map((d) => (
                            <path key={d} d={d} />
                        ))}
                    </g>
                </Cut>
                <g fill="url(#edge)" transform={transform}>
                    {KOI_EYES.map(([x, y]) => (
                        <circle key={x} cx={r1(x)} cy={r1(y)} r="1.5" />
                    ))}
                </g>
            </g>
        ))}
        <Raise d={["M49.4 60C42 61 36 56 35 47C43 48 49 53 49.4 60Z", "M50.6 60C58 61 64 56 65 47C57 48 51 53 50.6 60Z"]} fill="rim" />
        <Raise d="M50 61C43 55 43 45 50 37C57 45 57 55 50 61Z" />
        <Enamel d="M50 56C46.6 52 46.6 47 50 42.6C53.4 47 53.4 52 50 56Z" />
    </>
);

const petal = (a, length, width, cy = 82) => {
    const tip = at(length, a, 50, cy);
    const p1 = at(length * 0.34, a - width, 50, cy);
    const p2 = at(length * 0.8, a - width * 0.5, 50, cy);
    const q1 = at(length * 0.34, a + width, 50, cy);
    const q2 = at(length * 0.8, a + width * 0.5, 50, cy);
    const s = ([x, y]) => `${r1(x)} ${r1(y)}`;
    return `M50 ${cy}C${s(p1)} ${s(p2)} ${s(tip)}C${s(q2)} ${s(q1)} 50 ${cy}Z`;
};
const BLOOM_BACK = [[-26, 72, 34], [26, 72, 34]];
const BLOOM_MID = [[-52, 60, 34], [52, 60, 34], [0, 80, 34]];
const BLOOM_LOW = [[-79, 50, 32], [79, 50, 32]];

export const Bloom = () => (
    <>
        <Cast d="M8 84C22 78 36 82 50 80C64 82 78 78 92 84C84 95 66 99 50 99C34 99 16 95 8 84Z" fill="field" />
        {[BLOOM_BACK, BLOOM_LOW, BLOOM_MID].map((row, n) => (
            <g key={n}>
                <Cast d={row.map(([a, l, w]) => petal(a, l, w))} fill="rim" />
                <Enamel d={row.map(([a, l, w]) => petal(a, l - 9, w * 0.72, 80))} fill={n === 2 ? "glow" : "enamel"} />
            </g>
        ))}
        <Cast d={[petal(-27, 50, 36), petal(27, 50, 36)]} fill="face" />
        <Enamel d={[petal(-27, 41, 25, 80), petal(27, 41, 25, 80)]} />
        <Cast d={petal(0, 42, 40)} fill="face" />
        <Cut d={["M50 78V56M44 77C43 71 43 66 45 61M56 77C57 71 57 66 55 61", "M20 89C34 94 66 94 80 89"]} w={1.2} />
    </>
);

const chevron = (y, half, height, thick) => `M50 ${y}L${50 + half} ${y + height}V${y + height + thick}L50 ${y + thick}L${50 - half} ${y + height + thick}V${y + height}Z`;

export const EloClash = () => (
    <>
        <Cast fill="field">
            <Twin>
                <path d="M46 88L18 70L0 24L15 36L12 10L26 28L30 18L46 50Z" />
            </Twin>
        </Cast>
        <Enamel fill="night">
            <Twin>
                <path d="M40 78L22 67L8 36L19.6 45.4L17.4 24L27.6 38L31 31L42 54Z" />
            </Twin>
        </Enamel>
        <Cast d={["M50 1L77 41L50 30L23 41Z", chevron(35, 29, 21, 14), chevron(56, 29, 21, 14), chevron(77, 19, 11, 12), "M46 25H54V82H46Z"]} />
        <Enamel d={[chevron(39.4, 25, 18.2, 6), chevron(60.4, 25, 18.2, 6), chevron(80.8, 15, 8.8, 5)]} />
        <Raise d="M50 7L49.6 27L30 34.6Z" />
    </>
);

const HELM = "M47 36L42 27C36 18 22 17 14 26C7 34 6 46 9 58L4 76L22 84L30 74L36 86L46 78L44 62L47 56Z";
const PLUME = "M42 25C36 10 14 8 5 24C-1 36 0 52 5 66C6 56 5 46 9 36C14 24 30 17 42 25Z";

export const Sovereign = () => {
    const Duel = ({ d }) => (
        <Twin>
            <path d={d} transform="translate(0 5) scale(0.93)" />
        </Twin>
    );
    return (
        <>
            <Cast fill="field">
                <Duel d={PLUME} />
            </Cast>
            <Enamel>
                <Duel d="M36 17.4C27 11.5 14 14 8.6 25.4C4.6 34 4.4 42 5 50C6 41 7.4 34 12 27C17.6 19 27 15.6 36 17.4Z" />
            </Enamel>
            <Cast>
                <Duel d={HELM} />
            </Cast>
            <Enamel fill="night">
                <Duel d="M46.4 41L27 39L22.6 44.6L33.6 49.6L31.6 71L35 78L38.4 55.4L46.4 50Z" />
            </Enamel>
            <Cut>
                <Duel d="M39 27C29 24 19 32 17.4 46C16 56 20 64 18 77M31.4 71L22 68M12 62L20 66" />
            </Cut>
            <Cast d={["M47.4 20H52.6L53.4 84L50 92L46.6 84Z", "M31 21L28 3L39 10L50 0L61 10L72 3L69 21Z", "M34 90L50 84L66 90L50 99Z"]} />
            <Enamel d={["M50 10.6L54.4 15.6L50 20.4L45.6 15.6Z", "M50 87L55 90.6L50 94.6L45 90.6Z"]} fill="glow" />
            <Raise d={[disc(37.5, 15.6, 1.8), disc(62.5, 15.6, 1.8)]} />
        </>
    );
};

const LEAF = "M0 0C-5 -5 -15 -8 -15.5 -17C-16 -25 -5 -28 0 -20.5C5 -28 16 -25 15.5 -17C15 -8 5 -5 0 0Z";
const LEAF_INLAY = "M0 -4C-4 -8 -11.5 -10.5 -12 -17C-12.4 -22 -4 -24 0 -16C4 -24 12.4 -22 12 -17C11.5 -10.5 4 -8 0 -4Z";
const SHOE = "M14 26L2 28C-4 62 10 99 50 99C90 99 104 62 98 28L86 26C90 40 88 50 82 58L74 32L68 32C76 56 72 76 50 76C28 76 24 56 32 32L26 32L18 58C12 50 10 40 14 26Z";
const NAILS = [[13, 52], [20, 69], [32, 83], [87, 52], [80, 69], [68, 83]];

export const Fortune = () => (
    <>
        <Cast d="M4 26L17 24C19 36 20 44 22 51C26 66 36 74 50 74C64 74 74 66 78 51C80 44 81 36 83 24L96 26L99 34L95 36C101 70 82 99 50 99C18 99 -1 70 5 36L1 34Z" />
        <Enamel d="M10.6 36C8 62 22 92.5 50 92.5C78 92.5 92 62 89.4 36L85.6 36.6C85 48 82 58 77 66C71 75 61 80.5 50 80.5C39 80.5 29 75 23 66C18 58 15 48 14.4 36.6Z" fill="night" />
        <Raise d={NAILS.map(([x, y]) => disc(x, y + 1, 2.6))} />
        <Cast d="M46.6 -1H53.4V24H46.6Z" fill="field" />
        <Cast>
            <path d="M46 40C48 52 47 62 42 70L49 73C54 63 55 52 53 40Z" />
            {[0, 90, 180, 270].map((a) => (
                <path key={a} d={LEAF} transform={`translate(50 31) rotate(${a + 45}) scale(1.06)`} />
            ))}
        </Cast>
        <Enamel>
            {[0, 90, 180, 270].map((a) => (
                <path key={a} d={LEAF_INLAY} transform={`translate(50 31) rotate(${a + 45}) scale(1.06)`} />
            ))}
        </Enamel>
        <Cut d={fan(4, (a) => `M${at(5, a, 50, 31).map(r1).join(" ")}L${at(15, a, 50, 31).map(r1).join(" ")}`, 45)} w={1.2} />
        <Raise d={disc(50, 31, 4)} />
    </>
);

const roseHalf = (a, length, foot, side) => ray(50, 60, [[0, 0], [length, a], [foot, a + side * 45]]);

export const Compass = () => (
    <>
        <Cast d={ring(50, 60, 34, 25.5)} fill="field" />
        <Enamel d={ring(50, 60, 31.4, 28)} />
        <Raise d={fan(24, (a) => ray(50, 60, [[27.4, a - 1.8], [32, a - 1.8], [32, a + 1.8], [27.4, a + 1.8]]), 7.5)} />
        <Cast d={fan(4, (a) => ray(50, 60, [[29, a], [9, a + 45], [4, a + 180], [9, a - 45]]), 45)} fill="field" />
        <Cast d={[90, 180, 270].map((a) => ray(50, 60, [[a === 180 ? 40 : 49, a], [10.5, a + 45], [2, a + 180], [10.5, a - 45]])).concat("M44 52L46 28H54L56 52L50 62Z")} fill="field" />
        <Raise d={[90, 180, 270].map((a) => roseHalf(a, a === 180 ? 39 : 48, 10, -1)).concat("M50 60L43 53L46.6 28H50Z")} fill="rim" />
        <Enamel d={[90, 180, 270].map((a) => ray(50, 60, [[4, a + 20], [a === 180 ? 33 : 41, a + 1.6], [8.4, a + 40]])).concat("M51.6 32H53L55 52L51.6 56Z")} />
        <Cast d="M26 34L20 9L36 19L50 0L64 19L80 9L74 34Q50 40 26 34Z" />
        <Enamel d="M29.4 30L27.4 19.6L37 25L50 10L63 25L72.6 19.6L70.6 30Q50 35 29.4 30Z" />
        <Raise d={[star(50, 23.6, 8, 2.6, 4), disc(35.6, 27.6, 1.8), disc(64.4, 27.6, 1.8)]} />
        <Raise d={disc(50, 60, 5.4)} />
    </>
);

export const Island = () => (
    <>
        <Cast d="M46 -1H54V18H46Z" fill="field" />
        <Cast d={disc(46, 44, 36)} fill="field" />
        <Enamel d={disc(46, 44, 31.4)} fill="glow" />
        <Cast d={["M27 78C29 62 31 50 37 38L42 40C38 52 37 64 38 78Z", "M39 40C30 32 18 33 11 43C20 41 28 41 39 40Z", "M39 40C32 24 20 21 11 24C20 28 29 33 39 40Z", "M39 40C39 26 46 17 57 16C54 25 49 33 39 40Z", "M39 40C48 33 60 35 65 45C56 43 48 42 39 40Z"]} />
        <Cast d="M2 70C16 62 26 70 38 72C54 74 66 64 68 50C69 41 62 35 54 37C52 26 62 14 76 15C92 16 101 32 99 52C97 80 78 99 50 99C26 99 8 88 2 70Z" />
        <Enamel d="M10 74.6C20 70 28 76 39 77.6C58 79 72 67 73 50C73.4 41 68 33 61 31C64 24 70 20.4 77 21C88 22 95 34 93 52C91 76 74 93 50 93C31 93 16 86 10 74.6Z" />
        <Cut d={["M83 27C90 40 86 60 74 72C62 83 44 86 28 82", "M24 88C40 92 58 90 70 82"]} w={1.8} />
        <Raise d={["M54 38C50 34 50 28 54 25C57 20 62 17 68 16C64 20 63 23 64 26C60 27 59 30 60 33C57 33 55 35 54 38Z", disc(48, 32, 2), disc(52, 20, 1.7), disc(45.6, 40.6, 1.5)]} />
    </>
);

const TRAILS = [
    [[26, 40], [15, 48], [6, 58], [1, 72], 5.4],
    [[36, 48], [20, 58], [10, 72], [7, 90], 6],
    [[46, 54], [34, 64], [25, 78], [22, 97], 6.2],
    [[60, 58], [50, 68], [42, 78], [40, 93], 5.6],
];

export const StarSeries = () => (
    <>
        <Cast d={TRAILS.map(([a, b, c, d, w]) => horn([a, b, c, d], (t) => w * (1.1 - t * 0.6)))} />
        <Enamel d={TRAILS.map(([a, b, c, d, w]) => horn([a, b, c, [d[0], d[1] - 5]], (t) => w * 0.5 * (1.1 - t * 0.6)))} />
        <Cast d={star(57, 40, 41, 18, 5, -0.17)} />
        <Enamel d={star(57, 40, 30, 13, 5, -0.17)} />
        <Raise d={fan(5, (a) => ray(57, 40, [[0, 0], [20, a - 9.7], [8.8, a + 26.3]]))} fill="face" />
        <Raise d={fan(5, (a) => ray(57, 40, [[0, 0], [20, a - 9.7], [8.8, a - 45.7]]))} fill="field" />
    </>
);

const FORT = fan(5, (a) => [[24, a - 11], [35, a - 20], [50, a], [35, a + 20], [24, a + 11], [29, a + 36]]).flat();
const FORT_IN = fan(5, (a) => [[20, a - 12], [30, a - 17], [41.5, a], [30, a + 17], [20, a + 12], [22.6, a + 36]]).flat();

export const Bastion = () => (
    <>
        <Cast d={[...fan(5, (a) => ray(50, 52, [[47, a], [38.5, a - 15], [32, a - 12], [38, a], [32, a + 12], [38.5, a + 15]]), 36), ...fan(5, (a) => ray(50, 52, [[20, a - 5], [36, a - 3.4], [36, a + 3.4], [20, a + 5]]), 36)]} fill="field" />
        <Cast d={ray(50, 52, FORT)} />
        <Enamel d={ray(50, 52, FORT_IN)} fill="enamel" />
        <Raise d={fan(5, (a) => ray(50, 52, [[26, a - 9], [36, a], [26, a + 9], [22, a]]))} />
        <Cast d={ray(50, 52, fan(5, (a) => [[23.5, a], [18, a + 36]]).flat())} fill="field" />
        <Raise d={star(50, 52.4, 16.6, 6.8)} />
    </>
);

const CLAW = [[44, 56], [34, 40], [38, 22], [12, 0]];
const CLAW_LOW = [[44, 46], [34, 62], [38, 80], [12, 101]];
const clawWidth = (t) => 0.5 + 9 * Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.7)) ** 0.8;

export const Grandmasters = () => (
    <>
        <Cast>
            <Twin>
                <path d={horn(CLAW, clawWidth)} />
                <path d={horn(CLAW_LOW, clawWidth)} />
                <path d="M38 34C24 36 10 30 0 16C0 36 12 48 34 50C12 52 0 64 0 84C10 70 24 64 38 66Z" />
            </Twin>
        </Cast>
        <Enamel fill="night">
            <Twin>
                <path d="M33 40C22 41 13 37 6 29C9 39 19 46 33 46.4Z" />
                <path d="M33 60C22 59 13 63 6 71C9 61 19 54 33 53.6Z" />
            </Twin>
        </Enamel>
        <Cast d="M50 1L64 27L59 50L64 73L50 99L36 73L41 50L36 27Z" />
        <Enamel d={["M48.8 11L41.6 27.4L45.8 50L41.6 72.6L48.8 89Z"]} />
        <Enamel d={["M51.2 11L58.4 27.4L54.2 50L58.4 72.6L51.2 89Z"]} fill="night" />
        <Cast d="M50 34L66 50L50 66L34 50Z" />
        <Enamel d="M50 40.4L59.6 50L50 59.6L40.4 50Z" fill="glow" />
        <Raise d={star(50, 50, 7.4, 2.6, 4)} />
    </>
);

const QUILLS = [
    [[36, 26], [20, 14], [8, 22], [1, 44], 5.4],
    [[38, 30], [24, 22], [13, 34], [7, 57], 5.6],
    [[40, 34], [30, 32], [20, 44], [15, 68], 5.6],
    [[43, 40], [36, 42], [28, 54], [25, 76], 5.4],
];
const quillOf = ([a, b, c, d, w], k = 1) => horn([a, b, c, k === 1 ? d : [d[0] + 0.6, d[1] - 6]], (t) => k * w * Math.min(1, (1.02 - t) * 2.2) ** 0.7);

export const Dominion = () => (
    <>
        <Cast d={["M44 66L33 88L41 87L42 97L50 91L58 97L59 87L67 88L56 66Z"]} fill="field" />
        <Enamel d="M46.4 71L40 82.6L45 82.4L46 89L50 85.6L54 89L55 82.4L60 82.6L53.6 71Z" />
        {[3, 2, 1, 0].map((i) => (
            <Cast key={i}>
                <Twin>
                    <path d={quillOf(QUILLS[i])} />
                </Twin>
            </Cast>
        ))}
        <Enamel>
            <Twin>
                {QUILLS.map((quill) => (
                    <path key={quill[4] + quill[0][0]} d={quillOf(quill, 0.42)} />
                ))}
            </Twin>
        </Enamel>
        <Cast d="M52 2C61 2 66 7 66 13C71 14 74 18 73 25C70 22 66 21 62 21.4C62 27 66 31 70 37C72 52 62 68 50 80C38 68 28 52 30 37C34 31 40 28 41 21C41 17 38 14 34 13C38 6 45 2 52 2Z" />
        <Enamel d="M50 36L62 42C62 53 57 61 50 69C43 61 38 53 38 42Z" />
        <Raise d={["M50 41L55 48L50 59L45 48Z"]} />
        <Cut d="M40 30C46 33 54 33 61 29.4M53 10L62 11.6M62.4 21C64 17 66 14.6 66 13" w={1.4} />
        <g fill="url(#edge)">
            <path d="M54.4 12.4L61 13.6L57 16.4Z" />
        </g>
    </>
);

export const Bounty = () => (
    <>
        <Cast d={fan(4, (a) => `${ray(50, 50, [[41, a + 14], [41, a + 24], [41, a + 34], [41, a + 45], [41, a + 56], [41, a + 66], [41, a + 76], [31, a + 76], [31, a + 66], [31, a + 56], [31, a + 45], [31, a + 34], [31, a + 24], [31, a + 14]])}`)} />
        <Enamel d={fan(4, (a) => ray(50, 50, [[38, a + 19], [38, a + 32], [38, a + 45], [38, a + 58], [38, a + 71], [34, a + 71], [34, a + 58], [34, a + 45], [34, a + 32], [34, a + 19]]))} fill="night" />
        <Cast d={fan(4, (a) => ray(50, 50, [[50, a], [40, a + 9], [18, a + 9], [18, a - 9], [40, a - 9]])).concat(fan(4, (a) => ray(50, 50, [[42, a - 4], [42, a + 4], [20, a + 9], [20, a - 9]]), 45))} />
        <Cast d="M33 26H67L82 43L50 79L18 43Z" />
        <Enamel d={["M35.6 30.6H48L41 41H26.6Z", "M52 30.6H64.4L73.4 41H59Z", "M50 32L56 41H44Z", "M27 45H40.6L46.4 66Z", "M73 45H59.4L53.6 66Z"]} />
        <Enamel d="M44 45H56L50 69Z" fill="glow" />
    </>
);

export const SeasonFinal = () => (
    <>
        <Cast fill="field">
            <Twin>
                <path d="M34 78L20 74L2 34L14 50L12 22L26 52Z" />
                <path d="M30 96L4 92L0 66L16 80Z" />
            </Twin>
        </Cast>
        <Enamel>
            <Twin>
                <path d="M29 72L23 69L13 48L18 53L17 40L25 58Z" />
            </Twin>
        </Enamel>
        <Cast d="M46 10H54V92H46Z" fill="dim" />
        <Cast d={["M50 1L61 26L41 32L39.4 26Z", "M38.6 36.6L62.6 29.4L74 56L28 67Z", "M26 71.6L75.6 60L91 96H15Z"]} />
        <Enamel d={["M50 11L55 23.4L45 26.4Z"]} fill="glow" />
        <Enamel d={["M42 40.6L60 35.2L67 52.8L35 60.4Z", "M29.4 76L72.4 66L83 91H22.4Z"]} fill="night" />
        <Cast d="M50 34L61 50L50 74L39 50Z" />
        <Enamel d="M50 40L56.4 50.4L50 66L43.6 50.4Z" fill="glow" />
        <Raise d={["M33 82H67L69 86H31Z"]} />
    </>
);

const LANDS = ["M22 48C32 41 44 42 49 49C46 56 39 55 37 62C40 70 35 78 30 82C22 75 18 62 22 48Z", "M57 45C66 41 76 46 82 55C78 60 72 57 67 62C72 69 70 78 62 85C55 80 58 71 53 65C51 56 53 49 57 45Z"];
const orbitPath = (x, y) => `M${50 - x} 0A${x} ${y} 0 1 0 ${50 + x} 0A${x} ${y} 0 1 0 ${50 - x} 0Z`;
const ORBIT = <path d={`${orbitPath(51, 15)}${orbitPath(44.6, 9.4)}`} fillRule="evenodd" transform="translate(0 62) rotate(-16 50 0)" />;

export const WorldFinal = () => (
    <>
        <Cast>{ORBIT}</Cast>
        <Cast d={disc(50, 62, 36)} />
        <Enamel d={disc(50, 62, 31.4)} />
        <Raise d={LANDS} fill="rim" />
        <Cast d="M50 1L68 35L50 41L32 35Z" fill="field" />
        <Raise d="M50 3L49.6 39.4L33.6 34.2Z" fill="rim" />
        <Enamel d="M52.4 13L63 33L52.4 36.6Z" fill="night" />
        <clipPath id="near">
            <path d="M-20 62H120V130H-20Z" transform="rotate(-16 50 62)" />
        </clipPath>
        <g clipPath="url(#near)">
            <Cast>{ORBIT}</Cast>
        </g>
        <Cast d={star(84, 65, 11, 4.6)} fill="face" />
    </>
);

export const Apex = () => (
    <>
        <Cast fill="field">
            <Twin>
                <path d="M26 92L8 80L1 44L12 60L13 30L25 54L30 44Z" />
            </Twin>
        </Cast>
        <Enamel>
            <Twin>
                <path d="M22 83L12.6 76.6L8.6 61.6L16.4 71L17 46L26 65Z" />
            </Twin>
        </Enamel>
        <Cast d="M27 66H73L78 81H22Z" fill="field" />
        <Enamel d="M30 70H70L72 77H28Z" fill="glow" />
        <Cast>
            <Twin>
                <path d="M50 1V31L27.5 98H5Z" />
            </Twin>
        </Cast>
        <Enamel fill="night">
            <path d="M47.4 20.6V30L24.6 93H12.2Z" />
        </Enamel>
        <Enamel>
            <Mirror>
                <path d="M47.4 20.6V30L24.6 93H12.2Z" />
            </Mirror>
        </Enamel>
        <Cast d="M50 47L64 71L50 95L36 71Z" />
        <Enamel d="M50 55.6L58.6 71L50 86.4L41.4 71Z" fill="glow" />
        <Cut d="M41.4 71H58.6M50 55.6L46 71L50 86.4L54 71Z" w={0.9} />
    </>
);

export const ProLeague = () => (
    <>
        <Cast d={["M46 -1H54V14H46Z", "M5 50A45 45 0 0 1 95 50V56H5Z"]} fill="field" />
        <Enamel d="M10.6 52A39.4 41 0 0 1 89.4 52Z" />
        <Rim w={3.4} join="round" d={["M50 9V54M31 54C31 34 38 17 50 9C62 17 69 34 69 54M13 32H87M22 19C40 25 60 25 78 19"]} />
        <Cast d="M1 50L18 46L30 49L46 45L58 48L78 44L99 48L96 62L99 76L94 90L78 88L66 96L54 90L38 99L26 91L8 94L4 78L1 66Z" />
        <Enamel d="M6 54L19 51L30 54L46 50L58 53L78 49L93.6 52.4L91 62L93.6 76L90 85L77 83L65 90.4L54 85L38 93L27 86L11.6 88.4L9 77L6 66Z" fill="night" />
        <Raise>{word("GPL", 14.5, 54.4, 0.86, 3.6)}</Raise>
    </>
);

export const EsportsWorldCup = () => (
    <>
        <Cast fill="field">
            <Twin>
                <path d="M40 58L14 66L22 72L6 78L20 84L16 93L42 80Z" />
            </Twin>
        </Cast>
        <Enamel fill="night">
            <Twin>
                <path d="M38 63L25 67L30 72L18 77.6L28 82L26 85.4L40 77Z" />
            </Twin>
        </Enamel>
        <Cast d={["M44 50H56V90L50 100L44 90Z", "M36 54H64L60 62H40Z", "M52 72H67V79H60V82H67V89H52Z"]} />
        <Cast d="M50 0L58 2L93 50L89 57H11L7 50L42 2Z" />
        <Enamel d="M50 7L54.6 8L85 49.6L83.6 51.6H16.4L15 49.6L45.4 8Z" fill="night" />
        <Cast d="M50 14L73 46.6H27Z" />
        <Raise d="M50 16L50 36.6L30.6 45.4Z" fill="face" />
        <Raise d="M50 16L50 36.6L69.4 45.4Z" fill="field" />
        <Cut d={["M37.4 43L50 25.6L62.6 43", "M43.8 43L50 34.6L56.2 43"]} w={1.3} />
        <Raise d="M50 66V92L47.4 88V66Z" />
    </>
);
