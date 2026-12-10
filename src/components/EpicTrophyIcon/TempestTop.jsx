import { band, poly, r1 } from "./trophyShapes.js";
import { blade, both, cutGem, diamond, plate, spike } from "./trophySolids.js";
import { Edge, Glint, Metal } from "./TrophyParts.jsx";
import { Blade, Gem, Plate } from "./TrophySolids.jsx";

const ringOf = ({ y, rx, ry, tilt, width }) => {
    const angle = (tilt * Math.PI) / 180;
    const spin = ([x, dy]) => [120 + x * Math.cos(angle) - dy * Math.sin(angle), y + x * Math.sin(angle) + dy * Math.cos(angle)];
    const k = 0.5523;
    const arc = (dir) => [[-rx, 0], [-rx, dir * ry * k], [-rx * k, dir * ry], [0, dir * ry], [rx * k, dir * ry], [rx, dir * ry * k], [rx, 0]].map(spin);
    const swell = (t) => width * (0.62 + 0.38 * Math.sin(Math.PI * t));
    const fin = (side) => ({
        body: blade([[side * (rx - 2), width * 0.5], [side * (rx + width * 0.9), width * 0.5], [side * (rx + width * 1.8), -width * 0.8], [side * (rx + width * 2.1), -width * 3.2]].map(spin), (t) => width * 0.8 * (1 - t) + 0.3, { steps: 12 }),
    });
    const clasp = (side) => {
        const at = (dx, dy) => spin([side * rx + dx, dy]);
        const w = width * 0.62;
        const h = width * 1.02;
        return { plate: plate([at(0, -h), at(w, -h * 0.5), at(w, h * 0.5), at(0, h), at(-w, h * 0.5), at(-w, -h * 0.5)], 2, 62, 48), gem: spin([side * rx, 0]) };
    };
    const at = (t) => {
        const a = Math.PI * (1 - t);
        return spin([rx * Math.cos(a), ry * Math.sin(a)]);
    };
    return {
        back: blade(arc(-1), () => width * 0.56, { ridge: 0.2 }),
        backTrim: blade(arc(-1), () => width * 0.56).one,
        front: blade(arc(1), swell, { ridge: -0.35, light: 34, dark: 34 }),
        channel: blade(arc(1), (t) => swell(t) * 0.5, {}),
        glow: blade(arc(1), () => 0.6).ridge,
        fins: [fin(-1), fin(1)],
        clasps: [clasp(-1), clasp(1)],
        gems: [0.2, 0.345, 0.655, 0.8].map(at),
        crest: at(0.5),
        width,
    };
};

const RINGS = [
    { y: 74, rx: 92, ry: 27, tilt: -8, width: 13 },
    { y: 137, rx: 73, ry: 22, tilt: 7, width: 12 },
    { y: 191, rx: 54, ry: 17, tilt: -6, width: 11 },
].map(ringOf);

const BOLT = plate([[176, -10], [160, 46], [190, 42], [148, 112], [168, 110], [140, 170], [154, 170], [120, 262], [118, 186], [98, 188], [112, 126], [84, 130], [110, 66], [76, 70], [126, 2]], 4.6, 74, 48);
const BOLT_CORE = "M158 6L128 62L148 60L122 120L138 119L120 176L132 176L122 226";
const BOLT_SHINE = "M128 6L84 66M111 71L91 125M113 131L102 183";

const STRUT = [[108, 280], [52, 240], [70, 226], [20, 166], [42, 152], [-2, 62], [22, 94], [66, 148], [50, 160], [92, 216], [80, 226], [116, 260]];
const STRUTS = both((points) => plate(points, 3.4, 60, 48), STRUT);
const STRUT_LINES = "M96 264L62 239L80 226L34 167L54 155L24 106";

const SHARDS = [
    ...both((points) => spike(points[0], points[1], 10, { shoulder: 0.5 }), [[98, 262], [62, 196]]),
    ...both((points) => spike(points[0], points[1], 9, { shoulder: 0.5 }), [[90, 268], [38, 236]]),
];
const FRONT_SHARDS = both((points) => spike(points[0], points[1], 7, { shoulder: 0.5 }), [[96, 262], [86, 222]]);

const BOWL = [[64, 244], [176, 244], [166, 262], [144, 284], [96, 284], [74, 262]];
const BOWL_FACES = [
    ["M64 244H90L98 264L96 284L74 262Z", "#fff", 0.34],
    ["M90 244H120V284H96L98 264Z", "#fff", 0.1],
    ["M120 244H150L142 264L144 284H120Z", "#000", 0.2],
    ["M150 244H176L166 262L144 284L142 264Z", "#000", 0.44],
];
const CRACKS = "M120 252L112 260L117 267L107 278M120 252L128 261L123 268L133 280M112 260L100 258L92 264M128 261L140 259L148 264M117 267L120 274";

export const TempestTop = ({ p }) => (
    <>
        {RINGS.map(({ back, backTrim, fins }) => (
            <g key={back.d}>
                <Blade shape={back} fill={p.steelDeep} line="#050a14" width={1.4} ridgeWidth={0} />
                <path d={backTrim} fill="none" stroke="#b58427" strokeWidth="1.8" strokeLinejoin="round" />
                {fins.map(({ body }) => (
                    <Blade key={body.d} shape={body} fill={p.gold} line="#3d2503" width={1.3} ridgeOpacity={0.7} />
                ))}
            </g>
        ))}

        {STRUTS.map((shape, i) => (
            <g key={shape.d}>
                <Plate shape={shape} fill={i ? p.goldDark : p.gold} face={i ? p.goldDark : p.gold} width={1.5} />
            </g>
        ))}
        <Edge d={STRUT_LINES} color="#12306e" width={3.2} opacity={1} />
        <Edge d={STRUT_LINES} color="#6cc8ff" width={1.2} opacity={0.9} />
        <g transform="translate(240 0) scale(-1 1)">
            <Edge d={STRUT_LINES} color="#0c2252" width={3.2} opacity={1} />
            <Edge d={STRUT_LINES} color="#4fa6ea" width={1.2} opacity={0.8} />
        </g>

        {SHARDS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.bolt} line="#061a52" width={1.3} ridgeOpacity={0.85} />
        ))}

        <path d={BOLT.d} fill="#020612" fillOpacity="0.24" transform="translate(2 3)" />
        <Plate shape={BOLT} fill={p.bolt} face={p.boltFace} line="#061a52" width={1.8} />
        <path d={BOLT_CORE} fill="none" stroke="#9fe0ff" strokeOpacity="0.45" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <path d={BOLT_CORE} fill="none" stroke="#f2fbff" strokeOpacity="0.95" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <Edge d={BOLT_SHINE} width={1.9} opacity={0.85} />

        {RINGS.map(({ front, channel, glow, gems, crest, clasps, width }, i) => (
            <g key={front.d}>
                <path d={front.d} fill="#020612" fillOpacity="0.42" transform="translate(0 4.4)" />
                <Blade shape={front} fill={p.steel} line="#050a14" width={1.6} ridgeWidth={0} />
                <path d={front.one} fill="none" stroke={p.goldTrim} strokeWidth="3.2" strokeLinejoin="round" />
                <path d={front.two} fill="none" stroke={p.goldTrim} strokeWidth="3.2" strokeLinejoin="round" />
                <path d={front.two} fill="none" stroke="#fffbe0" strokeOpacity="0.85" strokeWidth="1" strokeLinejoin="round" />
                <path d={channel.d} fill={p.navy} stroke="#040a1e" strokeWidth="1" strokeLinejoin="round" />
                <path d={glow} fill="none" stroke="#2f8dff" strokeOpacity="0.8" strokeWidth="3" />
                <path d={glow} fill="none" stroke="#c9efff" strokeWidth="1.1" />
                {clasps.map(({ plate: shape, gem: [x, y] }) => (
                    <g key={shape.d}>
                        <Plate shape={shape} fill={p.gold} face={p.gold} width={1.4} />
                        <Gem shape={cutGem(diamond(x, y, width * 0.28, width * 0.5), 0.45)} fill={p.bolt} line="#3d2503" />
                    </g>
                ))}
                {gems.map(([x, y]) => (
                    <Gem key={`${r1(x)}`} shape={cutGem(diamond(x, y, width * 0.46, width * 0.5), 0.45)} fill={p.bolt} line="#f6cd58" width={1.3} />
                ))}
                <path d={poly(diamond(crest[0], crest[1], width * 1.06, width * 0.98))} fill={p.gold} stroke="#3d2503" strokeWidth="1.2" strokeLinejoin="round" />
                <Gem shape={cutGem(diamond(crest[0], crest[1], width * 0.74, width * 0.7), 0.5)} fill={i === 1 ? p.amber : p.bolt} line="#3d2503" />
            </g>
        ))}

        {FRONT_SHARDS.map((shape) => (
            <Blade key={shape.d} shape={shape} fill={p.bolt} line="#061a52" width={1.2} ridgeOpacity={0.9} />
        ))}
        <Metal d={poly(BOWL)} fill={p.steelBar} line="#050a14" width={1.6} />
        {BOWL_FACES.map(([d, tint, opacity]) => (
            <path key={d} d={d} fill={tint} fillOpacity={opacity} />
        ))}
        <path d={CRACKS} fill="none" stroke="#1f6cf0" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <path d={CRACKS} fill="none" stroke="#e6f8ff" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
        <Metal d="M56 234H112L120 243L128 234H184L178 248H128L120 257L112 248H62Z" fill={p.goldBar} width={1.5} />
        <Edge d="M60 236.4H111L120 246.4L129 236.4H160" width={1.7} />
        {[74, 92, 148, 166].map((x) => (
            <Gem key={x} shape={cutGem(diamond(x, 241, 4.6, 4.2), 0.45)} fill={p.bolt} line="#3d2503" />
        ))}
        <Metal d={band(278, 30, 9, 4)} fill={p.goldBar} />
        <Glint d="M92 280H140V281.6H92Z" opacity={0.8} />
    </>
);
