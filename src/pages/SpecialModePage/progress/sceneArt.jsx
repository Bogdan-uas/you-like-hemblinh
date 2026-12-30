import sc from "./Showcase.module.css";
import bd from "./Backdrops.module.css";
import sm from "./Summaries.module.css";

const rand = (i) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};

const BOKEH = Array.from({ length: 16 }, (_, i) => ({ left: `${rand(i + 3) * 96}%`, top: `${rand(i + 7) * 96}%`, size: `${7 + rand(i + 11) * 15}cqmin`, delay: `${-rand(i + 13) * 14}s`, hue: ["255, 120, 160", "110, 160, 255", "255, 190, 80", "160, 120, 255", "80, 210, 180"][i % 5] }));
const FALLING = Array.from({ length: 14 }, (_, i) => ({ left: `${i % 2 ? 78 + rand(i + 21) * 21 : rand(i + 21) * 21}%`, delay: `${-rand(i + 23) * 18}s`, time: 13 + rand(i + 25) * 8, size: 3 + rand(i + 27) * 1.8, sway: `${2 + rand(i + 29) * 3}cqmin` }));

const Falling = ({ className, speed = 1, count = 14, scale = 1 }) =>
    FALLING.slice(0, count).map((f, i) => (
        <span key={i} className={`${sc.leaf_lane} ${className}`} style={{ left: f.left, animationDelay: f.delay, animationDuration: `${(f.time * speed).toFixed(1)}s` }}>
            <span className={sc.leaf} style={{ width: `${(f.size * scale).toFixed(2)}cqmin`, height: `${(f.size * scale).toFixed(2)}cqmin`, "--sway": f.sway, animationDelay: f.delay }} />
        </span>
    ));

const Bokeh = () =>
    BOKEH.map((b, i) => (
        <span
            key={i}
            className={sc.bokeh}
            style={{ left: b.left, top: b.top, width: b.size, height: b.size, background: `radial-gradient(circle, rgba(${b.hue}, 0.42) 0 58%, rgba(${b.hue}, 0.75) 64%, rgba(${b.hue}, 0) 70%)`, animationDelay: b.delay }}
        />
    ));

const EXTRAS = {
    backdrop: { bokeh: <Bokeh />, leaves: <Falling className={bd.bit_leaves} /> },
    summary: { gold: <Falling className={sm.bit_gold} speed={0.6} scale={1.1} /> },
};

const LAYERS = {
    backdrop: { dots: 1, waves: 6, graph: 3, confetti: 4, bokeh: 1, leaves: 3, honeycomb: 7, clouds: 8, aurora: 5, prism: 8 },
    summary: { sunrise: 5, notebook: 4, stage: 8, ocean: 8, blueprint: 3, party: 6, mountains: 7, city: 7, arcade: 10, gold: 6 },
};

export function SceneDecor({ category, kind, fixed = false }) {
    const count = LAYERS[category]?.[kind];
    if (!count) return null;
    const art = category === "backdrop" ? bd : sm;
    return (
        <span className={`${sc.scene} ${fixed ? sc.scene_fixed : ""} ${art[`root_${kind}`] ?? ""}`} aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (art[`${kind}_${i + 1}`] ? <span key={i} className={`${sc.scene_layer} ${art[`${kind}_${i + 1}`]}`} /> : null))}
            {EXTRAS[category][kind] ?? null}
            {category === "backdrop" && fixed ? <span className={bd.veil} /> : null}
        </span>
    );
}
