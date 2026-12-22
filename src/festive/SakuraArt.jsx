import { memo, useMemo } from "react";
import { TREE_HEIGHT, TREE_WIDTH, VARIETIES, openShare, treeOf } from "./sakuraTree.js";
import sk from "./Sakura.module.css";

const BARK = ["#5d3f36", "#7d5748"];
const CLASSIC = VARIETIES[0];

const disc = (x, y, r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${(r * 2).toFixed(1)} 0a${r} ${r} 0 1 0 ${(-r * 2).toFixed(1)} 0`;

const cloud = (x, y, r, turn, lobes = 7) => {
    const step = (Math.PI * 2) / lobes;
    const at = (i) => `${(x + Math.cos(turn + i * step) * r * 0.86).toFixed(1)} ${(y + Math.sin(turn + i * step) * r * 0.86).toFixed(1)}`;
    const arc = (r * 0.46).toFixed(1);
    return `M${at(0)}${Array.from({ length: lobes }, (_, i) => `A${arc} ${arc} 0 0 1 ${at(i + 1)}`).join("")}Z`;
};

const blossom = (x, y, size, turn) =>
    [0, 1, 2, 3, 4]
        .map((i) => {
            const a = turn + (i * Math.PI * 2) / 5;
            const at = (angle, radius) => `${(x + Math.cos(angle) * radius).toFixed(1)} ${(y + Math.sin(angle) * radius).toFixed(1)}`;
            return `M${x.toFixed(1)} ${y.toFixed(1)}Q${at(a - 0.75, size * 0.8)} ${at(a - 0.2, size)}L${at(a, size * 0.8)}L${at(a + 0.2, size)}Q${at(a + 0.75, size * 0.8)} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join("");

const layersOf = (puffs, detail) => ({
    shade: puffs.map((p) => cloud(p.x + 0.8, p.y + p.r * 0.18, p.r * 1.04, p.a * 6)).join(""),
    mid: puffs.map((p) => cloud(p.x, p.y, p.r * 0.94, p.b * 6)).join(""),
    light: puffs.map((p) => cloud(p.x - p.r * 0.16, p.y - p.r * 0.26, p.r * 0.56, p.a * 9, 5)).join(""),
    flowers: detail ? puffs.map((p) => blossom(p.x + (p.a - 0.5) * p.r * 1.3, p.y + (p.b - 0.5) * p.r * 1.3, 3.1 + p.a * 1.5, p.b * 6)).join("") : "",
    hearts: detail ? puffs.map((p) => disc(p.x + (p.a - 0.5) * p.r * 1.3, p.y + (p.b - 0.5) * p.r * 1.3, 0.8)).join("") : "",
    leaves: puffs
        .filter((p) => p.a > 0.45)
        .map((p) => `M${(p.x + (p.b - 0.5) * p.r * 1.7).toFixed(1)} ${(p.y + (p.a - 0.6) * p.r * 1.7).toFixed(1)}q3 -4 7 -3q-1 4 -7 3`)
        .join(""),
});

export function Lantern({ x, y, scale = 1, drop = 10, lit = false }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${scale})`}>
            {lit ? <circle className={sk.glow} cx="0" cy={drop + 11} r="26" fill="url(#sakura-glow)" /> : null}
            <path d={`M0 0V${drop}`} stroke="#5d3f36" strokeWidth="1.2" />
            <ellipse cx="0" cy={drop + 11} rx="9.5" ry="10" fill={lit ? "#ffb56b" : "#f29bb4"} />
            <path d={`M-9 ${drop + 8}H9M-9.4 ${drop + 12}H9.4M-8 ${drop + 16}H8`} stroke="#ffffff" strokeWidth="0.9" opacity="0.75" />
            <path d={`M-5 ${drop - 0.5}H5V${drop + 2}H-5ZM-5 ${drop + 20}H5V${drop + 22.5}H-5Z`} fill="#5d3f36" />
            <path d={`M0 ${drop + 22.5}V${drop + 30}`} stroke="#c9566f" strokeWidth="1.8" />
        </g>
    );
}

export function SakuraDefs() {
    return (
        <defs>
            <radialGradient id="sakura-glow">
                <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.95" />
                <stop offset="0.4" stopColor="#ffc07a" stopOpacity="0.45" />
                <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
            </radialGradient>
        </defs>
    );
}

export const TreeArt = memo(function TreeArt({ seed, variety = CLASSIC, bloom = 1, batches = 1, detail = true, lanterns = 0, lit = false, fallen = false }) {
    const tree = treeOf(seed, variety.form);
    const parts = useMemo(() => {
        const open = tree.puffs.slice(0, Math.round(tree.puffs.length * openShare(bloom)));
        const size = Math.ceil(open.length / batches) || 1;
        return {
            open: Array.from({ length: Math.ceil(open.length / size) }, (_, i) => layersOf(open.slice(i * size, (i + 1) * size), detail)),
            buds: bloom > 0 ? tree.puffs.slice(open.length).map((p) => disc(p.x, p.y, 1.9)).join("") : "",
        };
    }, [tree, bloom, batches, detail]);
    const hooks = useMemo(() => {
        const sorted = [...tree.tips].filter((tip) => tip.y < 158).sort((a, b) => b.y - a.y);
        const left = sorted.find((tip) => tip.x < tree.base - 34);
        const right = sorted.find((tip) => tip.x > tree.base + 34);
        return [left, right].filter(Boolean).slice(0, lanterns);
    }, [tree, lanterns]);
    const [shade, mid, light] = variety.tones;

    return (
        <g>
            {fallen ? (
                <g fill={mid}>
                    {tree.fallen.map((p, i) => (
                        <ellipse key={i} cx={p.x} cy={p.y} rx="3" ry="1.5" transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
                    ))}
                </g>
            ) : null}
            <g fill="none" strokeLinecap="round">
                <path d={`M${tree.base - 11} 212Q${tree.base - 3} 206 ${tree.base} 196Q${tree.base + 4} 206 ${tree.base + 12} 212Z`} fill={BARK[0]} />
                {tree.limbs.map((limb, i) => (
                    <path key={i} d={limb.d} stroke={BARK[0]} strokeWidth={Math.max(1.4, limb.width)} />
                ))}
                {tree.limbs.filter((limb) => limb.width > 4).map((limb, i) => (
                    <path key={`b${i}`} d={limb.d} stroke={BARK[1]} strokeWidth={limb.width * 0.32} transform="translate(-1.2 -0.4)" />
                ))}
                {tree.strands ? <path d={tree.strands} stroke={BARK[1]} strokeWidth="1" /> : null}
            </g>
            {parts.buds ? <path d={parts.buds} fill={shade} /> : null}
            {parts.open.map((layer, i) => (
                <g key={i} className={batches > 1 ? sk.burst : undefined} style={batches > 1 ? { animationDelay: `${(0.15 + i * 0.11).toFixed(2)}s` } : undefined}>
                    <path d={layer.shade} fill={shade} />
                    <path d={layer.mid} fill={mid} />
                    <path d={layer.light} fill={light} />
                    {variety.leaf ? <path d={layer.leaves} fill={variety.leaf} /> : null}
                    {layer.flowers ? <path d={layer.flowers} fill={variety.flower} opacity="0.95" /> : null}
                    {layer.hearts ? <path d={layer.hearts} fill={shade} /> : null}
                </g>
            ))}
            {hooks.map((hook, i) => (
                <Lantern key={i} x={hook.x} y={hook.y} lit={lit} scale={1.05} />
            ))}
        </g>
    );
});

export function SakuraTree({ className, ...art }) {
    return (
        <svg className={className} viewBox={`0 0 ${TREE_WIDTH} ${TREE_HEIGHT}`} aria-hidden="true">
            {art.lit ? <SakuraDefs /> : null}
            <TreeArt {...art} />
        </svg>
    );
}

export const SakuraGrove = memo(function SakuraGrove({ evening }) {
    return (
        <>
            <span className={`festive_corner ${sk.grove} ${sk.grove_left}`}>
                <SakuraTree className={sk.grove_tree} seed={11} lanterns={2} lit={evening} fallen />
            </span>
            <span className={`festive_corner ${sk.grove} ${sk.grove_right}`}>
                <SakuraTree className={sk.grove_tree} seed={23} variety={VARIETIES[2]} lanterns={1} lit={evening} fallen />
            </span>
        </>
    );
});

const ROW = [
    [60, 178, 0.42, 3],
    [168, 166, 0.36, 5],
    [282, 170, 0.4, 8],
    [398, 184, 0.44, 13],
    [1010, 178, 0.42, 21],
    [1124, 164, 0.36, 34],
    [1240, 160, 0.4, 55],
    [1362, 168, 0.44, 89],
];

const STRING = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.5) / 9;
    return { x: 470 + t * 500, y: 118 + 4 * 30 * t * (1 - t) };
});

export const SakuraScene = memo(function SakuraScene({ evening }) {
    return (
        <svg className={sk.scene} data-evening={evening ? "" : undefined} viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice">
            <SakuraDefs />
            <circle className={sk.scene_sun} cx="1060" cy="70" r="44" />
            <path className={sk.scene_peak} d="M430 230 C560 190 640 120 690 62 Q720 50 750 62 C800 120 880 190 1010 230 Z" />
            <path className={sk.scene_snow} d="M690 62 Q720 50 750 62 C764 80 780 96 796 112 L774 104 L758 122 L736 102 L716 124 L698 104 L678 120 L646 112 C662 96 677 79 690 62 Z" />
            <path className={sk.scene_far} d="M0 232 C160 190 330 196 520 226 C660 246 800 246 930 222 C1120 188 1300 190 1440 220 V420 H0 Z" />
            {ROW.map(([x, y, scale, seed]) => (
                <g key={seed} transform={`translate(${x - 120 * scale} ${y + 52 - 210 * scale}) scale(${scale})`}>
                    <TreeArt seed={seed} detail={false} variety={VARIETIES[seed % 2 ? 0 : 2]} />
                </g>
            ))}
            <path className={sk.scene_near} d="M0 300 C200 250 420 262 600 300 L600 420 H0 Z M840 300 C1020 260 1240 246 1440 292 V420 H840 Z" />
            <path className={sk.scene_water} d="M560 420 C600 350 640 300 706 262 L744 262 C800 300 850 350 890 420 Z" />
            <path className={sk.scene_ripple} d="M672 318h44M726 338h52M650 364h58M738 384h64M640 404h48" />
            <g className={sk.scene_bridge}>
                <path d="M566 330 Q720 246 874 330 L874 344 Q720 264 566 344 Z" />
                <path d="M572 304 Q720 222 868 304" fill="none" strokeWidth="5" />
                <path d="M590 296V326M632 277V306M676 266V294M720 262V290M764 266V294M808 277V306M850 296V326" fill="none" strokeWidth="5" />
            </g>
            <path d="M470 118 Q720 178 970 118" className={sk.scene_rope} />
            <path d="M470 108V300M970 108V300" className={sk.scene_pole} />
            {STRING.map((spot) => (
                <Lantern key={spot.x} x={spot.x} y={spot.y} drop={5} scale={0.85} lit={evening} />
            ))}
            <g transform="translate(-34 118) scale(1.32)">
                <TreeArt seed={11} lanterns={1} lit={evening} fallen />
            </g>
            <g transform="translate(1150 128) scale(1.28)">
                <TreeArt seed={23} variety={VARIETIES[2]} lanterns={1} lit={evening} fallen />
            </g>
        </svg>
    );
});
