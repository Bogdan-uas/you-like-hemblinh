import { fatigueOf, fatigueLevelOf, fatiguePenalty, FATIGUE_MAX, FATIGUE_TIRED_AT, FATIGUE_REST_AT, FATIGUE_EVENT_RECOVERY, FATIGUE_SEASON_RECOVERY } from "../logic/fatigue.js";
import { useState, useLayoutEffect, useRef } from "react";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { lightenHex, darkenHex } from "../logic/colors.js";
import s from "./StatBars.module.css";
import {
    STAT_ROW_FONT_PX,
    fitStatRowFont,
    STAT_ROW_MIN_FONT_PX,
    STATS_TAB_LINK_COLOR,
    MATCH_STATS_TOGGLE_CIRCLE_STYLE,
} from "../logic/statsUi.js";
import { getTeamStatAverage } from "../logic/teamData.js";
import {
    STAT_TABS,
    DEFAULT_TEAM_STAT_VALUES,
    parseStatInput,
    clampStat,
    statToInputString,
} from "../logic/teamStats.js";
import { FormPanelBody, HeadToHeadPanelBody } from "./TeamHistory.jsx";
import { FaBolt } from "react-icons/fa6";
import { usePhone } from "../../../components/FitBox/compact.js";
import { capFromInfo, overloadInfoOf, useOverload } from "../progress/overload.js";

const TONE_STOPS = [
    [0, 357, 76, 56],
    [30, 24, 92, 55],
    [50, 43, 94, 49],
    [75, 92, 58, 47],
    [100, 145, 62, 41],
];

const hslHex = (h, sat, light) => {
    const l = light / 100;
    const a = (sat / 100) * Math.min(l, 1 - l);
    const f = (n) => {
        const k = (n + h / 30) % 12;
        return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255)
            .toString(16)
            .padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
};

const statTone = (pct) => {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const i = Math.max(0, TONE_STOPS.findIndex(([at]) => at >= p) - 1);
    const from = TONE_STOPS[i];
    const to = TONE_STOPS[Math.min(TONE_STOPS.length - 1, i + 1)];
    const t = to[0] > from[0] ? (p - from[0]) / (to[0] - from[0]) : 0;
    const fromHue = from[1] > to[1] ? from[1] - 360 : from[1];
    const hue = (fromHue + (to[1] - fromHue) * t + 360) % 360;
    return hslHex(hue, from[2] + (to[2] - from[2]) * t, from[3] + (to[3] - from[3]) * t);
};

const clampPct = (n) => Math.max(0, Math.min(100, n));

const shiftTo = (pct) => ({ transform: `translateX(${pct - 100}%)` });

const limitOf = (overload, key) => capFromInfo(overload, key);

const StatScaleBar = ({ value, max = 100, height = 8, animated = true, scaleMax = null, limit = null, dim = false }) => {
    const numeric = Number(value) || 0;
    const scale = scaleMax > max ? scaleMax : max;
    const tone = statTone((Math.min(numeric, max) / max) * 100);
    const overloaded = scale === max && limit > max && numeric >= max;
    const pct = clampPct((Math.min(numeric, max) / scale) * 100);
    const boundary = scale > max ? (max / scale) * 100 : null;
    const overPct = boundary !== null && numeric > max ? clampPct(((Math.min(numeric, scale) - max) / (scale - max)) * 100) : 0;
    const surplus = overloaded ? clampPct(((numeric - max) / max) * 100) : 0;
    const reach = overloaded ? clampPct(((limit - max) / max) * 100) : 0;
    const moving = animated ? s.fill_animated : "";

    return (
        <div
            className={`${s.track} ${overloaded ? s.track_over : ""} ${dim ? s.track_dim : ""}`}
            style={{
                height: `${height}px`,
                borderRadius: `${height / 2}px`,
                "--tone": tone,
                "--tone-hi": lightenHex(tone, 0.3),
                "--tone-lo": darkenHex(tone, 0.16),
            }}
        >
            {overloaded ? (
                <>
                    <div className={s.clip}>
                        <div className={`${s.fill} ${moving}`} style={shiftTo(100)} />
                    </div>
                    <div className={s.clip}>
                        <div className={`${s.electric} ${moving}`} style={{ transform: `translateX(${100 - surplus}%)` }}>
                            <div className={s.surge} />
                        </div>
                    </div>
                    {reach < 100 ? <div className={s.reach} style={{ left: `${100 - reach}%` }} /> : null}
                </>
            ) : (
                <>
                    {boundary !== null ? <div className={s.zone} style={{ left: `${boundary}%` }} /> : null}
                    <div className={s.clip}>
                        <div className={`${s.fill} ${moving}`} style={shiftTo(pct)} />
                    </div>
                    {overPct > 0 ? (
                        <div className={s.over_clip} style={{ left: `${boundary}%` }}>
                            <div className={`${s.over_fill} ${moving}`} style={shiftTo(overPct)}>
                                <div className={s.surge} />
                            </div>
                        </div>
                    ) : null}
                </>
            )}
            {[25, 50, 75].map((tick) => (
                <div key={tick} className={s.notch} style={{ left: `${(tick * max) / scale}%` }} />
            ))}
            {boundary !== null ? <div className={s.boundary} style={{ left: `${boundary}%` }} /> : null}
        </div>
    );
};

const OverloadBadge = ({ overloaded, limit, over = 0 }) => (
    <span
        className={overloaded ? s.bolt_over : s.bolt_able}
        title={overloaded ? `Overloaded: ${over} over 100, can go up to ${limit}` : `Overloadable: can go up to ${limit}`}
    >
        <FaBolt aria-label={overloaded ? "Overloaded" : "Overloadable"} />
    </span>
);

const DiffPill = ({ diff, ...rest }) => (
    <span {...rest} className={`${s.diff} ${diff > 0 ? s.diff_up : s.diff_down}`}>
        {diff > 0 ? "+" : ""}
        {diff}
    </span>
);

export const StatFactorRow = ({ label, value, max = 100, diff, marginBottom = "8px", note = null, limit = null }) => {
    const overloadable = limit > max;
    const rounded = Math.round(Math.min(Number(value) || 0, max === 100 ? (overloadable ? limit : max) : Infinity) * 10) / 10;
    const overloaded = overloadable && rounded >= max;
    const roundedDiff = diff == null ? null : Math.round(diff * 10) / 10;
    const rowRef = useRef(null);
    const labelRef = useRef(null);
    const inlineNoteRef = useRef(null);
    const barNoteRef = useRef(null);

    useLayoutEffect(() => {
        const rowEl = rowRef.current;
        const labelEl = labelRef.current;
        if (!rowEl || !labelEl) return;

        const inlineNoteEl = inlineNoteRef.current;
        const barNoteEl = barNoteRef.current;

        labelEl.style.fontSize = "";
        if (inlineNoteEl) inlineNoteEl.style.display = "";
        if (barNoteEl) barNoteEl.style.display = "none";

        const shownScale = rowEl.getBoundingClientRect().width / rowEl.offsetWidth || 1;
        const widthOf = (element) => element.getBoundingClientRect().width / shownScale;

        const rightEl = rowEl.querySelector("[data-stat-right]");
        const rightWidth = rightEl ? widthOf(rightEl) + 6 : 0;
        const available = rowEl.clientWidth - rightWidth;
        if (!(available > 0)) return;

        let natural = widthOf(labelEl);
        if (natural <= available) return;

        if (inlineNoteEl && barNoteEl && fitStatRowFont(natural, available) < STAT_ROW_MIN_FONT_PX) {
            inlineNoteEl.style.display = "none";
            barNoteEl.style.display = "inline";
            natural = widthOf(labelEl);
            if (natural <= available) return;
        }

        labelEl.style.fontSize = `${Math.max(STAT_ROW_MIN_FONT_PX, fitStatRowFont(natural, available)) / 16}rem`;
    });

    const bar = <StatScaleBar value={rounded} max={max} limit={overloadable ? limit : null} dim={!!note} />;

    return (
        <div style={{ marginBottom }}>
            <div ref={rowRef} className={s.head} style={{ fontSize: `${STAT_ROW_FONT_PX}px` }}>
                <span ref={labelRef} className={s.label}>
                    {label}
                    {overloadable ? <OverloadBadge overloaded={overloaded} limit={limit} over={Math.round((rounded - max) * 10) / 10} /> : null}
                    {note ? (
                        <span ref={inlineNoteRef} className={s.note}>
                            {note}
                        </span>
                    ) : null}
                </span>
                <span data-stat-right className={s.right}>
                    {roundedDiff != null && roundedDiff !== 0 ? <DiffPill diff={roundedDiff} /> : null}
                    <span className={s.value}>
                        <span className={`${s.value_num} ${overloaded ? s.value_over : ""}`}>{rounded}</span>
                        <span className={`${s.value_max} ${overloaded ? s.value_max_over : ""}`}>/{overloadable ? limit : max}</span>
                    </span>
                </span>
            </div>
            {note ? (
                <div style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>{bar}</div>
                    <span ref={barNoteRef} className={s.bar_note}>
                        {note}
                    </span>
                </div>
            ) : (
                bar
            )}
        </div>
    );
};

export const StatAverageLine = ({ statsNow, statsBefore }) => {
    const average = getTeamStatAverage(statsNow);
    const diff = statsBefore ? Math.round((average - getTeamStatAverage(statsBefore)) * 100) / 100 : null;

    return (
        <>
            Average: {average}
            {diff != null && diff !== 0 ? <DiffPill diff={diff} style={{ marginLeft: "6px", verticalAlign: "1px" }} /> : null}
        </>
    );
};

export const StatsTabLink = ({ side, tab, total, onClick, interactive = true }) => {
    if (!(total > 1)) return null;

    const isLast = tab >= total - 1;
    const Arrow = side === "left" ? IoIosArrowBack : IoIosArrowForward;
    const arrowFirst = side === "left" ? !isLast : isLast;

    const arrow = (
        <Arrow
            size={13}
            style={{
                flexShrink: 0,
                transform: `rotate(${isLast ? 180 : 0}deg)`,
                transition: "transform 0.3s ease",
            }}
        />
    );
    const counter = (
        <span style={{ fontWeight: 700 }}>
            {tab + 1}/{total}
        </span>
    );

    const sharedStyle = {
        position: "absolute",
        top: "6px",
        [side === "left" ? "left" : "right"]: "10px",
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        fontSize: "11px",
        lineHeight: 1,
        color: STATS_TAB_LINK_COLOR,
        userSelect: "none",
        whiteSpace: "nowrap",
        zIndex: 2,
    };

    const content = arrowFirst ? (
        <>
            {arrow}
            {counter}
        </>
    ) : (
        <>
            {counter}
            {arrow}
        </>
    );

    if (!interactive) {
        return <span style={{ ...sharedStyle, pointerEvents: "none" }}>{content}</span>;
    }

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Show stats tab ${((tab + 1) % total) + 1} of ${total}`}
            onMouseEnter={(e) => {
                e.currentTarget.style.color = "#5b5e6e";
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.color = STATS_TAB_LINK_COLOR;
            }}
            style={{
                ...sharedStyle,
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                transition: "color 0.15s ease",
            }}
        >
            {content}
        </button>
    );
};

const FATIGUE_TONES = { fresh: "#2fae66", tired: "#f2994a", exhausted: "#e5484d" };
const FATIGUE_NAMES = { fresh: "Fresh", tired: "Tired", exhausted: "Exhausted" };

const formatPenalty = (value) => `−${fatiguePenalty(value).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}`;

export const FatigueMeter = ({ value, variant = "panel", marginBottom = "10px" }) => {
    const raw = Math.round(Math.max(0, Math.min(FATIGUE_MAX, Number(value) || 0)));
    const level = fatigueLevelOf(raw);
    const tone = FATIGUE_TONES[level];
    const profile = variant === "profile";
    const toneVars = { "--tone": tone, "--tone-hi": lightenHex(tone, 0.3), "--tone-lo": darkenHex(tone, 0.16) };
    if (variant === "tag") {
        return (
            <span className={s.fatigue_tag} data-level={level} aria-label={`Fatigue ${raw}, ${FATIGUE_NAMES[level]}`}>
                <span className={`${s.track} ${s.fatigue_mini}`} style={toneVars}>
                    <span className={s.fatigue_zones} />
                    <span className={s.clip}>
                        <span className={`${s.fill} ${s.fill_animated}`} style={shiftTo((raw / FATIGUE_MAX) * 100)} />
                    </span>
                </span>
                Fatigue <b>{raw}</b>
            </span>
        );
    }
    const effect =
        level === "fresh"
            ? profile
                ? `No effect yet. A team gets tired at ${FATIGUE_TIRED_AT}.`
                : `No effect below ${FATIGUE_TIRED_AT}`
            : profile
              ? `${formatPenalty(raw)} on every round roll${level === "exhausted" ? ". In the top 8 of the Leaderboard it may skip the Faceoff Elo Clash, Compass Crown, Fortune Cup or Clutch Island to rest" : `. Exhausted at ${FATIGUE_REST_AT}`}.`
              : `${formatPenalty(raw)} on every round roll`;

    return (
        <div className={`${s.fatigue} ${profile ? s.fatigue_profile : ""}`} data-level={level} style={{ marginBottom }}>
            <div className={s.head} style={{ fontSize: `${profile ? 13 : STAT_ROW_FONT_PX}px` }}>
                <span className={s.label}>
                    Fatigue
                    <span className={s.fatigue_chip}>{FATIGUE_NAMES[level]}</span>
                </span>
                <span className={s.right}>
                    <span className={s.value}>
                        <span className={s.value_num}>{raw}</span>
                        <span className={s.value_max}>/{FATIGUE_MAX}</span>
                    </span>
                </span>
            </div>
            <div
                className={s.track}
                style={{ height: "8px", borderRadius: "4px", ...toneVars }}
            >
                <div className={s.fatigue_zones} />
                <div className={s.clip}>
                    <div className={`${s.fill} ${s.fill_animated}`} style={shiftTo((raw / FATIGUE_MAX) * 100)} />
                </div>
                {[FATIGUE_TIRED_AT, FATIGUE_REST_AT].map((at) => (
                    <div key={at} className={s.fatigue_mark} style={{ left: `${(at / FATIGUE_MAX) * 100}%` }} />
                ))}
            </div>
            {profile ? (
                <div className={s.fatigue_scale}>
                    <span style={{ left: 0 }}>0</span>
                    <span style={{ left: `${FATIGUE_TIRED_AT}%` }}>Tired {FATIGUE_TIRED_AT}</span>
                    <span style={{ left: `${FATIGUE_REST_AT}%` }}>Exhausted {FATIGUE_REST_AT}</span>
                    <span style={{ right: 0 }}>{FATIGUE_MAX}</span>
                </div>
            ) : null}
            <div className={s.fatigue_effect}>{effect}</div>
            {profile && raw > 0 ? (
                <div className={s.fatigue_effect}>
                    Recovery: {raw} → {Math.round(raw * FATIGUE_EVENT_RECOVERY)} with the next tournament (before what it plays there), → {Math.round(raw * FATIGUE_SEASON_RECOVERY)} after the next Official.
                </div>
            ) : null}
        </div>
    );
};

export const StatsFactorPanelBody = ({ team, statsNow, statsBefore, tab = 0 }) => {
    const overloadState = useOverload();
    const overload = overloadInfoOf(overloadState, team?.id);
    const defs = STAT_TABS[Math.max(0, Math.min(tab, STAT_TABS.length - 1))] ?? [];

    return (
        <>
            <div
                style={{
                    fontWeight: 800,
                    fontSize: "13px",
                    marginBottom: "2px",
                    textAlign: "center",
                    opacity: 0.85,
                    color: team?.color ?? "#2e2f42",
                }}
            >
                Team {team?.name}
            </div>
            <div
                style={{
                    fontWeight: 700,
                    fontSize: "11px",
                    marginBottom: "10px",
                    textAlign: "center",
                    opacity: 0.7,
                }}
            >
                <StatAverageLine statsNow={statsNow} statsBefore={statsBefore} />
            </div>
            <FatigueMeter value={fatigueOf(team?.id)} />
            {defs.map((def) => {
                const val = statsNow?.[def.key] ?? DEFAULT_TEAM_STAT_VALUES[def.key];
                const beforeVal = statsBefore
                    ? statsBefore?.[def.key] ?? DEFAULT_TEAM_STAT_VALUES[def.key]
                    : null;
                const diff = statsBefore ? val - beforeVal : null;

                return (
                    <StatFactorRow
                        key={def.key}
                        label={def.label}
                        value={val}
                        max={def.max}
                        diff={diff}
                        limit={limitOf(overload, def.key)}
                    />
                );
            })}
        </>
    );
};

const STACKED_STATS_STYLE = {
    position: "relative",
    bottom: "auto",
    left: "auto",
    right: "auto",
    width: "auto",
    minHeight: 0,
    zIndex: 0,
    pointerEvents: "auto",
};

const MatchStatsSidePanel = ({ side, outset, team, opponent = null, open, statsNow, statsBefore, overload = null, rowNotes = null, fatigue = null, tab: tabProp = null, onTabChange = null, form = null, formBefore = false, onOpenEntry = null, onOpenProfile = null }) => {
    const anchorProp = side === "left" ? "right" : "left";
    const [ownTab, setOwnTab] = useState(0);
    const hasH2h = !!form?.h2h;
    const total = STAT_TABS.length + (form ? 1 : 0) + (hasH2h ? 1 : 0);
    const tab = Math.min(tabProp ?? ownTab, total - 1);
    const setTab = (next) => (onTabChange ? onTabChange(next) : setOwnTab(next));
    const isH2hTab = hasH2h && tab === STAT_TABS.length + 1;
    const isFormTab = (!!form && tab === STAT_TABS.length) || isH2hTab;
    const defs = STAT_TABS[Math.max(0, Math.min(tab, STAT_TABS.length - 1))] ?? [];
    const stacked = usePhone();

    return (
        <motion.div
            initial={false}
            className={`${css.stats_panel} ${stacked ? css.stats_stacked : ""}`}
            animate={stacked ? { x: 0, opacity: 1 } : {
                x: open ? (side === "left" ? -262 : 262) : 0,
                opacity: open ? 1 : 0,
            }}
            transition={{
                x: { type: "spring", duration: 0.0000001 },
                opacity: open ? { type: "spring", duration: 0.0000001 } : { duration: 0.15, delay: 0.45 },
            }}
            style={{
                position: "absolute",
                top: 0,
                bottom: isFormTab ? "auto" : 0,
                minHeight: isFormTab ? "max(307.2px, 100%)" : "307.2px",
                width: "230px",
                [anchorProp]: `calc(50% + ${outset})`,
                zIndex: -1,
                pointerEvents: open ? "auto" : "none",
                transform: "translateX(-50%)",
                background: "#fff",
                color: "#2e2f42",
                boxShadow: "0 2px 10px rgba(0,0,0,.2)",
                border: "2px solid #999",
                padding: "6px 10px",
                borderRadius: 12,
                fontSize: 10,
                whiteSpace: "nowrap",
                display: "flex",
                flexDirection: "column",
                ...(stacked ? STACKED_STATS_STYLE : null),
            }}
        >
            <StatsTabLink
                side={side}
                tab={tab}
                total={total}
                onClick={() => setTab((tab + 1) % total)}
            />

            <div
                style={{
                    fontWeight: 800,
                    fontSize: "13px",
                    textAlign: "center",
                    paddingInline: "38px",
                    opacity: 0.85,
                    color: team?.color ?? "#2e2f42",
                }}
            >
                Team {team?.name}
            </div>
            {isFormTab ? (
                <div style={{ marginTop: "4px", paddingBottom: "4px" }}>
                    {isH2hTab ? (
                        <HeadToHeadPanelBody h2h={form.h2h} opponent={opponent} before={formBefore} onOpen={onOpenEntry} />
                    ) : (
                        <FormPanelBody form={form} before={formBefore} onOpen={onOpenEntry} team={team} onProfile={onOpenProfile} />
                    )}
                </div>
            ) : (
            <>
            <div
                style={{
                    fontWeight: 700,
                    fontSize: "11px",
                    marginBottom: "10px",
                    textAlign: "center",
                }}
            >
                <span style={{ opacity: 0.7 }}>
                    <StatAverageLine statsNow={statsNow} statsBefore={statsBefore} />
                </span>
                {fatigue != null ? <FatigueMeter value={fatigue} variant="tag" /> : null}
            </div>
            <div
                style={{
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    paddingBottom: "4px",
                }}
            >
                {defs.map((def, i) => {
                    const val = statsNow?.[def.key] ?? DEFAULT_TEAM_STAT_VALUES[def.key];
                    const beforeVal = statsBefore
                        ? statsBefore?.[def.key] ?? DEFAULT_TEAM_STAT_VALUES[def.key]
                        : null;
                    const diff = statsBefore ? val - beforeVal : null;

                    return (
                        <StatFactorRow
                            key={def.key}
                            label={def.label}
                            value={val}
                            max={def.max}
                            diff={diff}
                            note={rowNotes?.[def.key] ?? null}
                            limit={limitOf(overload, def.key)}
                            marginBottom={i === defs.length - 1 ? "0px" : "8px"}
                        />
                    );
                })}
            </div>
            </>
            )}
        </motion.div>
    );
};

const StatScaleSlider = ({ value, max = 100, base = null, onChange, height = 10, handleSize = 18 }) => {
    const trackRef = useRef(null);
    const dragRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [focusVisible, setFocusVisible] = useState(false);

    const numeric = Number(value) || 0;
    const pct = Math.max(0, Math.min(100, (numeric / max) * 100));
    const overBase = base !== null && numeric > base;

    const valueFromPointer = (clientX) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect || rect.width <= 0) return null;
        const x = clientX - (dragRef.current?.grabOffset ?? 0) - rect.left;
        return Math.round(Math.max(0, Math.min(1, x / rect.width)) * max);
    };

    const handlePointerDown = (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return;

        e.currentTarget.setPointerCapture?.(e.pointerId);
        e.currentTarget.focus?.({ preventScroll: true });

        dragRef.current = {
            grabOffset: e.clientX - (rect.left + (pct / 100) * rect.width),
            last: numeric,
        };
        setDragging(true);
    };

    const handlePointerMove = (e) => {
        if (!dragRef.current) return;
        const next = valueFromPointer(e.clientX);
        if (next === null || next === dragRef.current.last) return;
        dragRef.current.last = next;
        onChange?.(next);
    };

    const endDrag = (e) => {
        if (!dragRef.current) return;
        dragRef.current = null;
        setDragging(false);
        e.currentTarget.releasePointerCapture?.(e.pointerId);
    };

    const handleKeyDown = (e) => {
        const step = e.shiftKey ? 10 : 1;
        let next = null;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = numeric - step;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = numeric + step;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = max;
        if (next === null) return;
        e.preventDefault();
        onChange?.(Math.max(0, Math.min(max, next)));
    };

    return (
        <div
            style={{
                position: "relative",
                width: "100%",
                height: `${handleSize}px`,
                display: "flex",
                alignItems: "center",
                userSelect: "none",
            }}
        >
            <div ref={trackRef} style={{ width: "100%" }}>
                <StatScaleBar value={numeric} max={base ?? max} scaleMax={max} height={height} animated={false} />
            </div>
            <div
                role="slider"
                tabIndex={0}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Math.round(numeric * 100) / 100}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={handleKeyDown}
                onFocus={(e) => setFocusVisible(e.currentTarget.matches(":focus-visible"))}
                onBlur={() => setFocusVisible(false)}
                className={`${s.knob} ${overBase ? s.knob_over : ""} ${focusVisible ? s.knob_focus : dragging ? s.knob_drag : ""}`}
                style={{
                    left: `${pct}%`,
                    width: `${handleSize}px`,
                    height: `${handleSize}px`,
                    "--tone": statTone((Math.min(numeric, base ?? max) / (base ?? max)) * 100),
                    transform: `translate(-50%, -50%) scale(${dragging ? 1.12 : 1})`,
                    cursor: dragging ? "grabbing" : "grab",
                }}
            />
        </div>
    );
};

export const ManageStatRow = ({
    def,
    max: limit = null,
    currentValue,
    inputValue,
    isEditing,
    onStartEdit,
    onInputChange,
    onInputCommit,
    onSlide,
    picked,
    onTogglePick,
}) => {
    const typed = parseStatInput(inputValue);
    const max = limit ?? def.max;
    const raised = max > def.max;
    const effective = typed === null ? currentValue : clampStat(typed, 0, max);
    const differs =
        typed !== null &&
        Math.abs(Math.round(effective * 100) / 100 - Math.round(currentValue * 100) / 100) > 0.0001;

    return (
        <div>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    minHeight: "28px",
                }}
            >
                <div
                    className={css.reset_label}
                    style={{ margin: 0, display: "flex", alignItems: "center", gap: "5px" }}
                >
                    {picked !== undefined ? (
                        <input
                            type="checkbox"
                            checked={picked}
                            onChange={() => onTogglePick?.(def.key)}
                            aria-label={`Set ${def.label} with "Based on rating"`}
                            style={{ margin: "0 3px 0 0", accentColor: "#747bff", cursor: "pointer" }}
                        />
                    ) : null}
                    <span>{def.label}:</span>
                    <span style={{ display: "inline-flex", alignItems: "center" }}>
                    {isEditing ? (
                        <motion.input
                            key="edit"
                            autoFocus
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={inputValue ?? ""}
                            onChange={(e) => onInputChange(def.key, e.target.value)}
                            onFocus={(e) => e.target.select()}
                            onBlur={() => onInputCommit(def.key)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
                            }}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.12 }}
                            style={{
                                width: "32px",
                                height: "24px",
                                boxSizing: "border-box",
                                padding: "0 6px",
                                border: "1px solid #0d6aff",
                                borderRadius: "6px",
                                outline: "none",
                                background: "#fff",
                                color: "#2e2f42",
                                font: "inherit",
                                fontWeight: 700,
                                textAlign: "center",
                                boxShadow: "0 0 0 2px rgba(13,106,255,0.18)",
                            }}
                        />
                    ) : (
                        <motion.button
                            data-own-motion=""
                            key="text"
                            type="button"
                            onClick={() => onStartEdit(def.key)}
                            title="Click to type a value manually"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.12 }}
                            style={{
                                all: "unset",
                                cursor: "text",
                                borderBottom: "1px dashed #8a8d99",
                                padding: "0 2px",
                                fontWeight: 700,
                                minWidth: "14px",
                                textAlign: "center",
                            }}
                        >
                            <span className={effective >= def.max && raised ? s.value_over : ""}>{statToInputString(effective)}</span>
                        </motion.button>
                    )}
                    <span className={raised && effective >= def.max ? s.value_max_over : ""}>/{max}</span>
                    {raised ? <OverloadBadge overloaded={effective >= def.max} limit={max} over={Math.round((effective - def.max) * 100) / 100} /> : null}
                    </span>
                </div>

                {differs && (
                    <motion.span
                        initial={{ opacity: 0, x: 6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{
                            fontSize: "12px",
                            fontWeight: 700,
                            color: "#777",
                            whiteSpace: "nowrap",
                        }}
                    >
                        Current: {statToInputString(currentValue)}
                    </motion.span>
                )}
            </div>

            <StatScaleSlider
                value={effective}
                max={max}
                base={raised ? def.max : null}
                onChange={(v) => onSlide(def.key, v)}
            />
        </div>
    );
};

export const MatchStatsOverlay = ({
    outset = "0px",
    leftTeam,
    rightTeam,
    leftNow,
    rightNow,
    leftBefore,
    rightBefore,
    showDiff,
    leftOpen = true,
    rightOpen = true,
    onToggleLeft,
    onToggleRight,
    leftRowNotes = null,
    rightRowNotes = null,
    leftOverload = null,
    rightOverload = null,
    leftFatigue = null,
    rightFatigue = null,
    panelTabs = null,
    onPanelTabChange = null,
    leftForm = null,
    rightForm = null,
    formBefore = false,
    onOpenEntry = null,
    onOpenProfile = null,
}) => {
    if (!leftTeam || !rightTeam) return null;

    return (
        <>
            <button
                type="button"
                onClick={() => onToggleLeft?.()}
                className={css.stats_toggle}
                aria-label="Toggle left team factors"
                style={{
                    ...MATCH_STATS_TOGGLE_CIRCLE_STYLE,
                    position: "absolute",
                    top: "50%",
                    left: 0,
                    transform: "translate(-50%, -50%)",
                }}
            >
                <span style={{ display: "flex", transform: `rotate(${leftOpen ? 180 : 0}deg)`, transition: "transform 0.4s ease" }}>
                    <IoIosArrowBack size={18} color="#2e2f42" />
                </span>
            </button>

            <button
                type="button"
                onClick={() => onToggleRight?.()}
                className={css.stats_toggle}
                aria-label="Toggle right team factors"
                style={{
                    ...MATCH_STATS_TOGGLE_CIRCLE_STYLE,
                    position: "absolute",
                    top: "50%",
                    right: 0,
                    transform: "translate(50%, -50%)",
                }}
            >
                <span style={{ display: "flex", transform: `rotate(${rightOpen ? 180 : 0}deg)`, transition: "transform 0.4s ease" }}>
                    <IoIosArrowForward size={18} color="#2e2f42" />
                </span>
            </button>

            <MatchStatsSidePanel
                side="left"
                outset={outset}
                team={leftTeam}
                opponent={rightTeam}
                open={leftOpen}
                statsNow={leftNow}
                statsBefore={showDiff ? leftBefore : null}
                overload={leftOverload}
                rowNotes={leftRowNotes}
                fatigue={leftFatigue}
                tab={panelTabs?.left ?? null}
                onTabChange={onPanelTabChange ? (next) => onPanelTabChange("left", next) : null}
                form={leftForm}
                formBefore={formBefore}
                onOpenEntry={onOpenEntry}
                onOpenProfile={onOpenProfile}
            />
            <MatchStatsSidePanel
                side="right"
                outset={outset}
                team={rightTeam}
                opponent={leftTeam}
                open={rightOpen}
                statsNow={rightNow}
                statsBefore={showDiff ? rightBefore : null}
                overload={rightOverload}
                rowNotes={rightRowNotes}
                fatigue={rightFatigue}
                tab={panelTabs?.right ?? null}
                onTabChange={onPanelTabChange ? (next) => onPanelTabChange("right", next) : null}
                form={rightForm}
                formBefore={formBefore}
                onOpenEntry={onOpenEntry}
                onOpenProfile={onOpenProfile}
            />
        </>
    );
};
