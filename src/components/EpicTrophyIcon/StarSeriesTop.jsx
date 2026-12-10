import { band, facetsOf, poly, r1, starPoints } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, plate, spike, step } from "./trophySolids.js";
import { Edge, Facets, Glint, Metal, Shadow } from "./TrophyParts.jsx";
import { Blade, Gem, Mirror, Plate } from "./TrophySolids.jsx";

const OUTER = [[104, 232], [22, 224], [-12, 130], [26, 2]];
const INNER = [[108, 216], [58, 204], [32, 130], [52, 54]];
const pointOn = ([a, b, c, d], t) => {
    const m = 1 - t;
    return [0, 1].map((k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]);
};
const RUNGS = [0.24, 0.36, 0.48, 0.6, 0.72].map((t) => {
    const from = pointOn(OUTER, t * 0.93);
    const to = pointOn(INNER, t + 0.02);
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy);
    const nx = (-dy / length) * 4.2;
    const ny = (dx / length) * 4.2;
    return [[from[0] + nx, from[1] + ny], [to[0] + nx, to[1] + ny], [to[0] - nx, to[1] - ny], [from[0] - nx, from[1] - ny]];
});
const LADDER_RUNGS = RUNGS.map((points) => both((list) => plate(list, 1.8, 60, 50), points));
const OUTER_RAILS = both((curve) => blade(curve, (t) => 5 + 6.4 * Math.sin(Math.PI * t ** 0.8) * (1 - t * 0.35) - 4.8 * t, { ridge: 0.1 }), OUTER);
const INNER_RAILS = both((curve) => blade(curve, (t) => 4 + 2.6 * Math.sin(Math.PI * t) - 3.6 * t, { ridge: 0.1 }), INNER);

const PEAKS = [
    ...both((points) => spike(points[0], points[1], 11, { shoulder: 0.3, foot: 1, ridge: 0.1 }), [[70, 68], [58, 24]]),
    ...both((points) => spike(points[0], points[1], 12, { shoulder: 0.3, foot: 1, ridge: 0.1 }), [[95, 70], [90, 14]]),
    spike([120, 72], [120, 0], 14, { shoulder: 0.3, foot: 1, ridge: 0.1 }),
];
const PEAK_GEMS = [[61, 50, 3.6], [91, 44, 4], [120, 36, 5], [149, 44, 4], [179, 50, 3.6]];

const CUP = [[56, 70], [184, 70], [178, 128], [152, 196], [134, 218], [106, 218], [88, 196], [62, 128]];
const CUP_FACES = [
    ["M56 70H82L86 130L102 200L106 218L88 196L62 128Z", "#fff", 0.42],
    ["M82 70H120V218H106L102 200L86 130Z", "#fff", 0.12],
    ["M120 70H158L154 130L138 200L134 218H120Z", "#000", 0.1],
    ["M158 70H184L178 128L152 196L134 218L138 200L154 130Z", "#000", 0.4],
];
const PANEL = [[65, 84], [77, 84], [81, 130], [93, 182], [86, 178], [69, 128]];

const SHIELD = plate([[86, 84], [120, 92], [154, 84], [150, 144], [120, 176], [90, 144]], 5, 64, 48);
const STAR = starPoints(120, 124, 38, 15.6, 5);
const HEART = cutGem(starPoints(120, 124, 13.6, 13.6, 5).filter((_, i) => i % 2 === 0), 0.5, [120, 124]);
const BASE_STAR = starPoints(120, 316, 11, 4.5, 5);

export const StarSeriesTop = ({ p }) => {
    const line = "#1b212e";
    return (
        <>
            {OUTER_RAILS.map((shape, i) => (
                <Blade key={shape.d} shape={shape} fill={i ? p.silverDark : p.silver} line={line} width={1.4} ridgeOpacity={i ? 0.5 : 0.9} />
            ))}
            {LADDER_RUNGS.map((pair) => pair.map((shape) => <Plate key={shape.d} shape={shape} fill={p.ruby} line="#3c0410" width={1.1} />))}
            {INNER_RAILS.map((shape, i) => (
                <Blade key={shape.d} shape={shape} fill={i ? p.silverDark : p.silver} line={line} width={1.3} ridgeOpacity={i ? 0.5 : 0.9} />
            ))}
            {[false, true].map((right) => {
                const joints = RUNGS.map((points) => {
                    const x = r1((points[0][0] + points[3][0]) / 2);
                    const y = r1((points[0][1] + points[3][1]) / 2);
                    return <path key={y} d={poly(diamond(x, y, 4.4, 5.4))} fill={p.silver} stroke={line} strokeWidth="0.9" strokeLinejoin="round" />;
                });
                return right ? <Mirror key="right">{joints}</Mirror> : <g key="left">{joints}</g>;
            })}

            <path d="M58 62H182V76H58Z" fill="#3c0410" />
            {PEAKS.map((shape) => (
                <Blade key={shape.d} shape={shape} fill={p.silver} line={line} width={1.3} ridgeOpacity={0.85} />
            ))}
            {PEAK_GEMS.map(([x, y, size]) => (
                <Gem key={x} shape={cutGem(diamond(x, y, size, size * 1.8), 0.45)} fill={p.ruby} line="#3c0410" />
            ))}

            <Metal d={poly(CUP)} fill={p.silver} line={line} width={1.5} />
            {CUP_FACES.map(([d, tint, opacity]) => (
                <path key={d} d={d} fill={tint} fillOpacity={opacity} />
            ))}
            <path d={poly(PANEL)} fill={p.ruby} stroke="#3c0410" strokeWidth="1.1" strokeLinejoin="round" />
            <path d={poly(PANEL.map(([x, y]) => [240 - x, y]))} fill={p.crimson} stroke="#3c0410" strokeWidth="1.1" strokeLinejoin="round" />
            <Edge d="M66 86L70 128L86 176" color="#ffc4c9" width={1.1} opacity={0.8} />
            <Edge d="M82 74L86 130L102 200M158 74L154 130L138 200" width={1.1} opacity={0.6} />

            <Metal d="M50 62L90 70L120 73L150 70L190 62L192 76L152 85L120 88L88 85L48 76Z" fill={p.bar} line={line} width={1.4} />
            <Edge d="M52 65L90 72.6L120 75.6L146 73.6" width={1.8} />
            <path d="M50 73L88 81.6L120 84.6L152 81.6L190 73" fill="none" stroke="#b3122a" strokeWidth="2.2" />

            <Plate shape={SHIELD} fill={p.bar} face={p.crimson} line={line} />
            <path d="M96 92L120 98L120 168L99 144Z" fill="#fff" fillOpacity="0.12" />
            <path d={poly(STAR)} fill="#14000a" fillOpacity="0.45" transform="translate(1.8 2.6)" />
            <path d={poly(STAR)} fill={p.star} stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
            <Facets facets={facetsOf(STAR, [120, 124])} />
            <Gem shape={HEART} fill={p.ruby} line="#3c0410" width={1.2} table={0.36} />

            <Metal d="M109 238H131L135 286H105Z" fill={p.bar} line={line} />
            <Metal d={band(214, 24, 11, 5)} fill={p.bar} line={line} />
            <Edge d="M98 217H138" width={1.6} />
            <Metal d={band(225, 30, 12, 5)} fill={p.bar} line={line} />
            <Edge d="M92 228H140" width={1.6} />
            <Metal d="M103 244H137L149 256L137 268H103L91 256Z" fill={p.rubyBar} line="#2a020b" width={1.2} />
            <path d="M103 244H120V256H91Z" fill="#fff" fillOpacity="0.32" />
            <path d="M120 256H149L137 268H120Z" fill="#000" fillOpacity="0.28" />
            <Gem shape={cutGem(diamond(120, 256, 9, 9), 0.45)} fill={p.star} line={line} />
            <Metal d="M106 268H134L148 290L172 299H68L92 290Z" fill={p.bar} line={line} />
            <Glint d="M106 268H115L104 290L88 299H68L92 290Z" opacity={0.36} />

            <Metal d={step(298, 7, 56, 60)} fill={p.bar} line={line} />
            <Metal d={step(305, 22, 61, 69)} fill={p.rubyBar} line="#2a020b" width={1.3} />
            <Glint d="M59 305H86L80 327H51Z" opacity={0.18} />
            <Shadow d="M154 305H181L189 327H162Z" opacity={0.34} />
            <Edge d="M66 312H98M64 319H98M142 312H174M142 319H176" color="#f1f4fa" width={1.5} opacity={0.8} />
            <path d={poly(BASE_STAR)} fill={p.star} stroke={line} strokeWidth="1" strokeLinejoin="round" />
            <Facets facets={facetsOf(BASE_STAR, [120, 316])} />
            <Metal d={step(327, 8, 71, 75)} fill={p.bar} line={line} />
            <Edge d="M50 329.4H150" width={1.6} />
        </>
    );
};
