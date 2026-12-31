import { useId } from "react";
import { FaCheck, FaListCheck } from "react-icons/fa6";
import css from "./Progress.module.css";
import sc from "./Showcase.module.css";
import { EmblemArt } from "./emblemArt.jsx";
import { SceneDecor } from "./sceneArt.jsx";
import { WidgetArt } from "./WidgetArt.jsx";
import { PANTHEON_SPECTRUM } from "./skillTreeData.js";
import { EMBLEM_BANNERS, logoPictureOf } from "../../../teamLogos/collectorArt.js";
import page from "../SpecialModePage.module.css";
import { achPopClassOf, backdropClassOf, badgeClassOf, summaryClassOf, tabsClassOf, taskPopClassOf, widgetClassOf } from "./cosmeticLooks.js";

const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
};

const fill = (name, fallback) => ({ fill: `var(--em-${name}, ${fallback})` });
const stroke = (name, fallback) => ({ stroke: `var(--em-${name}, ${fallback})` });

const BISCUIT = (() => {
    const p = (r, deg) => polar(r, deg).map((v) => v.toFixed(2)).join(" ");
    return {
        body: `M${p(52, 214)} A52 52 0 0 1 ${p(52, 300)} Q${p(62, 309)} ${p(70, 298)} A70 70 0 0 0 ${p(70, 220)} Q${p(63, 205)} ${p(52, 214)} Z`,
        belly: `M${p(53, 232)} A53 53 0 0 1 ${p(53, 286)} A60 60 0 0 0 ${p(60, 232)} Z`,
        stripes: [244, 256, 268].map((deg) => `M${p(60, deg)} L${p(69, deg + 2)}`),
        tail: `M${p(58, 214)} Q${p(70, 196)} ${p(66, 178)} Q${p(62, 166)} ${p(70, 160)}`,
        head: polar(62, 309),
    };
})();

const EMBLEMS = {
    wendelChest: () => {
        const [hx, hy] = BISCUIT.head;
        return (
            <>
                <path d={BISCUIT.tail} fill="none" stroke="#3d3a3f" strokeWidth="6.5" strokeLinecap="round" />
                <path d={BISCUIT.body} fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1.2" />
                <path d={BISCUIT.belly} fill="#4c4850" />
                {BISCUIT.stripes.map((d) => (
                    <path key={d} d={d} stroke="#2a282d" strokeWidth="2.2" strokeLinecap="round" />
                ))}
                <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) rotate(28)`}>
                    <path d="M-10 -5 L-9 -17 L-2 -9 Z M2 -9 L9 -17 L10 -5 Z" fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M-8 -8 L-7.5 -13.5 L-4 -9.5 Z M4 -9.5 L7.5 -13.5 L8 -8 Z" fill="#d98a9a" />
                    <circle r="11" fill="#3d3a3f" stroke="#1d1b20" strokeWidth="1" />
                    <path d="M-7 0 Q-4.5 2.4 -2 0 M2 0 Q4.5 2.4 7 0" stroke="#a8a1ab" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                    <circle cy="4" r="1.4" fill="#d98a9a" />
                    <path d="M-5 5 L-13 4 M-5 6.5 L-13 8 M5 5 L13 4 M5 6.5 L13 8" stroke="#8a838c" strokeWidth="0.7" />
                </g>
                <text className={sc.twinkle} x={(hx + 10).toFixed(1)} y={(hy - 16).toFixed(1)} fontFamily="Georgia, serif" fontSize="11" fontWeight="700" fill="#e9e2f5">
                    z
                </text>
            </>
        );
    },
    logoCollector: () => (
        <>
            <circle r="59" fill="none" stroke="#7a5310" strokeWidth="4.4" />
            <circle r="59" fill="none" stroke="#f0cd6d" strokeWidth="2.6" />
            {EMBLEM_BANNERS.map(({ name, team, color, on }, i) => {
                const [x, y] = polar(66, i * 38 - 223);
                return (
                    <g key={name} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
                        <path d="M-9.5 -12 H9.5 V14 L0 8.5 L-9.5 14 Z" fill={on} stroke={color} strokeWidth="1.3" />
                        <image href={logoPictureOf(team)} x="-9.2" y="-11.2" width="18.4" height="18.4" />
                        <rect x="-12" y="-14.2" width="24" height="3" rx="1.5" fill="#f0cd6d" stroke="#7a5310" strokeWidth="0.7" />
                    </g>
                );
            })}
        </>
    ),
    pantheon: () => (
        <>
            <circle r="55" fill="none" style={stroke("c", "#d8b24a")} strokeWidth="2.6" />
            <circle r="76" fill="none" style={stroke("c", "#d8b24a")} strokeWidth="1.2" strokeDasharray="1.5 4" />
            {PANTHEON_SPECTRUM.map((color, i) => (
                <g key={color} transform={`rotate(${i * 45})`}>
                    <rect x="-5" y="-71" width="10" height="15" rx="0.8" style={{ ...fill("a", "#fbf8f1"), ...stroke("b", "#a89a7e") }} strokeWidth="0.9" />
                    <path d="M-1.8 -69.5V-57.5M1.8 -69.5V-57.5" fill="none" style={stroke("b", "#a89a7e")} strokeWidth="0.6" strokeOpacity="0.7" />
                    <rect x="-7" y="-74.5" width="14" height="3.8" rx="1" style={fill("c", "#d8b24a")} />
                    <rect x="-6.6" y="-57" width="13.2" height="2.8" rx="0.8" style={fill("c", "#d8b24a")} />
                    <path d="M0 -84 L4 -79.5 L0 -75 L-4 -79.5 Z" fill={color} stroke="#ffffff" strokeWidth="0.9" className={sc.pantheon_gem} style={{ animationDelay: `${(i * 0.3).toFixed(1)}s` }} />
                </g>
            ))}
        </>
    ),
};

export function EmblemDecor({ kind, tint }) {
    const id = useId().replace(/:/g, "");
    const Emblem = EMBLEMS[kind];
    if (!Emblem) return <EmblemArt kind={kind} className={sc.emblem} tint={tint} />;
    return (
        <span className={sc.emblem} style={tint} aria-hidden="true">
            <svg viewBox="-80 -80 160 160" className={sc.emblem_svg}>
                <defs>
                    <clipPath id={`m${id}`}>
                        <path d="M-80 -80H80V80H-80Z M51.5 0A51.5 51.5 0 1 0 -51.5 0A51.5 51.5 0 1 0 51.5 0Z" clipRule="evenodd" />
                    </clipPath>
                </defs>
                <g clipPath={`url(#m${id})`}>
                    <Emblem gid={`g${id}`} />
                </g>
            </svg>
        </span>
    );
}

const Scaled = ({ scale, width, height, children }) => (
    <span className={sc.pv_box} style={{ width: width * scale, height: height * scale }}>
        <span className={sc.pv_scaled} style={{ width, height, transform: `scale(${scale})` }}>
            {children}
        </span>
    </span>
);

const TIER = { "--tier": "#f5b700", "--tier-dark": "#a87400", "--tier-light": "#fff1a0" };

const MiniCircle = ({ md = false }) => (
    <span className={`${css.circle} ${md ? css.circle_md : css.circle_lg} ${sc.mini_circle}`}>
        <span className={css.circle_label}>LEVEL</span>
        <span className={`${css.lvnum} ${css.circle_number}`}>42</span>
    </span>
);

const MiniRows = () => (
    <span className={`${css.rows} ${css.mini_rows}`} style={{ width: "100%" }}>
        {[0, 1, 2].map((i) => (
            <span key={i} data-sum="row" data-state={i === 1 ? "active" : i === 0 ? "done" : "next"} className={`${css.row} ${i === 1 ? css.row_active : i === 0 ? css.row_done : ""}`}>
                <span className={css.row_main}>
                    <span className={css.row_title}>{["Group stage", "Playoffs", "Grand Final"][i]}</span>
                </span>
                <span className={css.chip_xp}>+{[120, 340, 560][i]} XP</span>
            </span>
        ))}
    </span>
);

export function ShowcasePreview({ category, kind }) {
    if (category === "emblem")
        return (
            <span className={sc.pv_emblem}>
                <span className={sc.pv_emblem_ring}>
                    <span>42</span>
                </span>
                <EmblemDecor kind={kind} />
            </span>
        );
    if (category === "widget")
        return (
            <Scaled scale={0.15} width={390} height={116}>
                <span className={`${css.widget} ${widgetClassOf(kind)}`} style={{ position: "relative", top: 0, right: 0 }}>
                    <WidgetArt kind={kind} />
                    <MiniCircle md />
                    <span className={sc.pv_bar}>
                        <span />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "achPop")
        return (
            <Scaled scale={0.12} width={480} height={420}>
                <span className={`${css.ach_shake} ${achPopClassOf(kind)}`} style={TIER}>
                    <span className={css.ach_kicker} data-ap="kicker">Achievement unlocked</span>
                    <span className={css.ach_medal_wrap} data-ap="medal"><span className={sc.pv_medal} /></span>
                    <span className={css.ach_name} data-ap="name">Hands On</span>
                    <span className={css.ach_tier} data-ap="tier" style={{ color: "#a87400" }}>
                        Gold
                    </span>
                    <span className={css.ach_text} data-ap="text">Finish a tournament without using Simulate</span>
                </span>
            </Scaled>
        );
    if (category === "taskPop")
        return (
            <Scaled scale={0.13} width={440} height={190}>
                <span className={`${sc.pv_tpop} ${taskPopClassOf(kind)}`} style={{ "--task-color": "#2f80ed" }}>
                    <span className={css.tpop_head} data-tp="head">
                        <span className={css.tpop_icon} data-tp="icon">
                            <FaListCheck />
                        </span>
                        <span className={css.tpop_kicker} data-tp="kicker">Daily task complete</span>
                    </span>
                    <span className={`${css.task_card} ${css.task_done}`} data-tp="card">
                        <span className={css.task_top}>
                            <span className={css.task_check}>
                                <FaCheck />
                            </span>
                            <span className={css.task_text} data-tp="text">Guess 5 matches right</span>
                        </span>
                        <span className={css.task_foot} data-tp="foot">
                            <span data-tp="label">Completed</span>
                            <span className={css.chip_xp}>+60 XP</span>
                        </span>
                    </span>
                </span>
            </Scaled>
        );
    if (category === "summary")
        return (
            <Scaled scale={0.15} width={420} height={300}>
                <span className={`${sc.pv_screen} ${summaryClassOf(kind)}`}>
                    <SceneDecor category="summary" kind={kind} />
                    <span className={sc.pv_screen_inner}>
                        <span className={css.summary_head} data-sum="head" style={{ marginBottom: 10 }}>
                            <span className={css.summary_title} data-sum="title">Fivefold #1</span>
                        </span>
                        <MiniRows />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "backdrop")
        return (
            <Scaled scale={0.15} width={420} height={300}>
                <span className={`${sc.pv_screen} ${backdropClassOf(kind)}`}>
                    <SceneDecor category="backdrop" kind={kind} />
                    <span className={sc.pv_screen_inner} style={{ padding: "42px 104px" }}>
                        <span className={sc.pv_card} />
                        <span className={sc.pv_card} />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "tabs")
        return (
            <Scaled scale={0.36} width={170} height={60}>
                <span className={`${sc.pv_tabs} ${tabsClassOf(kind)}`}>
                    <span className={page.groups_navigation} data-tabs="" style={{ gap: 28 }}>
                        {["Level", "Tasks"].map((label, i) => (
                            <span key={label} data-group-active={i === 0} style={{ display: "inline-block", fontFamily: "inherit" }} className={`${page.resultsNavigationButton} ${page.groupNavigationButton} ${i === 0 ? page.resultsNavigationButtonActive : ""}`}>
                                {label}
                            </span>
                        ))}
                        <span className={page.groupNavigationIndicator} style={{ left: 0, width: 62 }} />
                    </span>
                </span>
            </Scaled>
        );
    if (category === "badge")
        return (
            <span className={sc.pv_badge}>
                <span className={`${css.tab_new} ${badgeClassOf(kind)}`}>3</span>
            </span>
        );
    return null;
}
