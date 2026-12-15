import { useEffect, useRef } from "react";
import { resolveValue, toast } from "react-hot-toast";
import css from "./AppToast.module.css";

const SERIES_EVENTS = {
    "🏁": { label: "Kick-off", accent: "#4fc3f7" },
    "❗": { label: "Halftime", accent: "#ffb300" },
    "🔄": { label: "Switch", accent: "#747bff" },
    "⚔️": { label: "Overtime", accent: "#ff7a1a" },
    "🔥": { label: "Extended Round", accent: "#ff7a1a" },
    "😜": { label: "Round won", accent: "#747bff" },
    "🤯": { label: "Set won", accent: "#ff4f9a" },
    "🎉": { label: "Game over", accent: "#ffc400" },
    "📊": { label: "Extended Rounds", accent: "#8a63ff" },
    "🧮": { label: "Tiebreaker", accent: "#8a63ff" },
    "🤝": { label: "Tiebreaker", accent: "#8a63ff" },
    "😱": { label: "Still tied", accent: "#b388ff" },
    "🥅": { label: "Penalties", accent: "#00c853" },
};

const readableAccent = (color) => {
    const hex = typeof color === "string" ? color.replace("#", "").slice(0, 6) : "";
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return color;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    if (brightness >= 70) return color;
    const lift = (v) => Math.round(v + (255 - v) * 0.45);
    return `rgb(${lift(r)}, ${lift(g)}, ${lift(b)})`;
};

const CheckIcon = () => (
    <svg viewBox="0 0 24 24" className={css.symbol} aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" className={css.check_path} />
    </svg>
);

const CrossIcon = () => (
    <svg viewBox="0 0 24 24" className={css.symbol} aria-hidden="true">
        <path d="M7 7l10 10M17 7L7 17" className={css.cross_path} />
    </svg>
);

const DRAIN_MS = 320;

const Countdown = ({ t, barRef }) =>
    Number.isFinite(t.duration) ? (
        <span className={css.countdown} aria-hidden="true">
            <span ref={barRef} className={css.countdown_bar} style={{ animationDuration: `${t.duration}ms` }} />
        </span>
    ) : null;

const useDrainClose = (t) => {
    const barRef = useRef(null);
    const closingRef = useRef(null);
    const seqRef = useRef(t.seq ?? 0);

    useEffect(() => {
        seqRef.current = t.seq ?? 0;
    }, [t.seq]);

    const close = () => {
        const seq = seqRef.current;
        if (closingRef.current === seq) return;
        closingRef.current = seq;

        const bar = barRef.current;
        if (!bar) {
            toast.dismiss(t.id);
            return;
        }

        const matrix = getComputedStyle(bar).transform;
        const scale = matrix && matrix !== "none" ? Number(matrix.slice(7, -1).split(",")[0]) : 1;
        bar.style.animation = "none";
        bar.style.transform = `scaleX(${Number.isFinite(scale) ? scale : 1})`;
        void bar.offsetWidth;
        bar.style.transition = `transform ${DRAIN_MS}ms ease-in`;
        bar.style.transform = "scaleX(0)";
        setTimeout(() => {
            if (seqRef.current === seq) toast.dismiss(t.id);
        }, DRAIN_MS);
    };

    return { barRef, close };
};

const eventOf = (icon) => SERIES_EVENTS[icon] ?? { label: "Series", accent: "#747bff" };

const SeriesToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = readableAccent(t.accent ?? event.accent);
    const trail = t.trail ?? [];

    return (
        <div
            className={`${css.series} ${t.visible ? css.series_enter : css.series_exit}`}
            style={{ "--toast-accent": accent }}
            onClick={close}
            {...t.ariaProps}
        >
            <span className={css.series_live}>
                <span className={css.series_live_dot} />
                Live
            </span>
            <div key={t.seq ?? t.id} className={css.series_swap}>
                <span className={css.series_shine} aria-hidden="true" />
                <span className={css.series_emblem}>
                    <span className={css.series_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.series_body}>
                    <span className={css.series_label}>{t.label ?? event.label}</span>
                    <span className={css.series_message}>{message}</span>
                </span>
                <Countdown t={t} barRef={barRef} />
            </div>
            {trail.length > 0 && (
                <span className={css.series_trail} aria-hidden="true">
                    {trail.map((item, index) => (
                        <span
                            key={`${t.seq}-${index}`}
                            className={css.series_trail_item}
                            style={{ "--trail-accent": readableAccent(item.accent ?? eventOf(item.icon).accent), opacity: 1 - index * 0.2 }}
                        >
                            {item.icon ?? "📣"}
                        </span>
                    ))}
                </span>
            )}
        </div>
    );
};

const LowerThird = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);

    return (
        <div
            className={`${css.lower} ${t.hud === "gpl" ? css.lower_gpl : t.hud === "gcc" ? css.lower_gcc : t.hud === "pbs" ? css.lower_pbs : ""} ${t.visible ? css.lower_enter : css.lower_exit}`}
            style={{ "--toast-accent": readableAccent(t.accent ?? event.accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.lower_swap}>
                <span className={css.lower_wipe} aria-hidden="true" />
                <span className={css.lower_body}>
                    <span className={css.lower_label}>{t.label ?? event.label}</span>
                    <span className={css.lower_message}>{message}</span>
                </span>
                <span className={css.lower_tile}>
                    <span className={css.lower_emoji}>{t.icon ?? "📣"}</span>
                </span>
            </div>
            <Countdown t={t} barRef={barRef} />
        </div>
    );
};

const labelTextOn = (color) => {
    const hex = typeof color === "string" ? color.replace("#", "").slice(0, 6) : "";
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return "#ffffff";
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0d0e10" : "#ffffff";
};

const PbsToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.pbs} ${t.visible ? css.pbs_enter : css.pbs_exit}`}
            style={{ "--toast-accent": readableAccent(accent), "--label-text": labelTextOn(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.pbs_swap}>
                <span className={css.pbs_icon}>
                    <span className={css.pbs_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.pbs_body}>
                    <span className={css.pbs_label}>{t.label ?? event.label}</span>
                    <span className={css.pbs_message}>{message}</span>
                    <Countdown t={t} barRef={barRef} />
                </span>
            </div>
        </div>
    );
};

const SwcToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.swc} ${t.visible ? css.swc_enter : css.swc_exit}`}
            style={{ "--toast-accent": readableAccent(accent), "--label-text": labelTextOn(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.swc_swap}>
                <span className={css.swc_icon}>
                    <span className={css.swc_spark} aria-hidden="true" />
                    <span className={css.swc_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.swc_body}>
                    <span className={css.swc_head}>
                        <span className={css.swc_label}>{t.label ?? event.label}</span>
                        <span className={css.swc_brand}>Stormdraft</span>
                    </span>
                    <span className={css.swc_message}>{message}</span>
                    <Countdown t={t} barRef={barRef} />
                </span>
            </div>
        </div>
    );
};

const EwcToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.ewc} ${t.visible ? css.ewc_enter : css.ewc_exit}`}
            style={{ "--toast-accent": readableAccent(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.ewc_swap}>
                <span className={css.ewc_pic}>
                    <span className={css.ewc_beam} aria-hidden="true" />
                    <span className={css.ewc_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.ewc_body}>
                    <span className={css.ewc_title}>{t.label ?? event.label}</span>
                    <span className={css.ewc_message}>{message}</span>
                    <Countdown t={t} barRef={barRef} />
                </span>
            </div>
        </div>
    );
};

const PgxToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.pgx} ${t.visible ? css.pgx_enter : css.pgx_exit}`}
            style={{ "--toast-accent": readableAccent(accent), "--label-text": labelTextOn(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.pgx_swap}>
                <span className={css.pgx_head}>
                    <span className={css.pgx_label}>{t.label ?? event.label}</span>
                    <span className={css.pgx_mark}>PGX</span>
                </span>
                <span className={css.pgx_body}>
                    <span className={css.pgx_icon}>
                        <span className={css.pgx_emoji}>{t.icon ?? "📣"}</span>
                    </span>
                    <span className={css.pgx_message}>{message}</span>
                </span>
                <Countdown t={t} barRef={barRef} />
            </div>
        </div>
    );
};

const CstToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.cst} ${t.visible ? css.cst_enter : css.cst_exit}`}
            style={{ "--toast-accent": readableAccent(accent), "--label-text": labelTextOn(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.cst_swap}>
                <span className={css.cst_tile}>
                    <span className={css.cst_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.cst_body}>
                    <span className={css.cst_label}>{t.label ?? event.label}</span>
                    <span className={css.cst_message}>{message}</span>
                    <Countdown t={t} barRef={barRef} />
                </span>
                <span className={css.cst_end} />
            </div>
        </div>
    );
};

const FaceoffToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.fo} ${t.visible ? css.fo_enter : css.fo_exit}`}
            style={{ "--toast-accent": readableAccent(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.fo_swap}>
                <span className={css.fo_icon}>
                    <span className={css.fo_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.fo_body}>
                    <span className={css.fo_head}>
                        <span className={css.fo_label}>
                            <span className={css.fo_dot} aria-hidden="true" />
                            {t.label ?? event.label}
                        </span>
                        <span className={css.fo_brand}>Faceoff</span>
                    </span>
                    <span className={css.fo_message}>{message}</span>
                </span>
            </div>
            <Countdown t={t} barRef={barRef} />
        </div>
    );
};

const LotusToastRoller = ({ className }) => (
    <span className={`${css.lo_roller} ${className}`} aria-hidden="true">
        <span className={css.lo_roller_cap} />
        <span className={css.lo_roller_body} />
        <span className={css.lo_roller_cap} />
    </span>
);

const LotusToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);

    return (
        <div className={`${css.lo} ${t.visible ? css.lo_enter : css.lo_exit}`} onClick={close} {...t.ariaProps}>
            <span className={css.lo_paper} aria-hidden="true" />
            <LotusToastRoller className={css.lo_roller_left} />
            <LotusToastRoller className={css.lo_roller_right} />
            <div className={css.lo_content}>
                <div key={t.seq ?? t.id} className={css.lo_swap}>
                    <span className={css.lo_icon}>
                        <span className={css.lo_emoji}>{t.icon ?? "📣"}</span>
                    </span>
                    <span className={css.lo_body}>
                        <span className={css.lo_label}>{t.label ?? event.label}</span>
                        <span className={css.lo_message}>{message}</span>
                    </span>
                    <svg className={css.lo_mark} viewBox="-26 -30 52 34" aria-hidden="true">
                        {[-48, 48, 0].map((angle) => (
                            <path key={angle} d="M0 0 C-6 -8 -6 -19 0 -28 C6 -19 6 -8 0 0 Z" transform={`rotate(${angle})`} />
                        ))}
                    </svg>
                </div>
                <Countdown t={t} barRef={barRef} />
            </div>
        </div>
    );
};

const BLOOM_PETALS = [-100, 100, -75, 75, -50, 50, -25, 25, 0];

const BloomToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);

    return (
        <div className={`${css.bl} ${t.visible ? css.bl_enter : css.bl_exit}`} onClick={close} {...t.ariaProps}>
            <span className={css.bl_plate} aria-hidden="true" />
            <svg key={`lotus-${t.seq ?? t.id}`} className={css.bl_lotus} viewBox="-60 -60 120 120" aria-hidden="true">
                {BLOOM_PETALS.map((angle, i) => (
                    <g key={angle} transform={`rotate(${angle})`}>
                        <path d="M0 -14C-15 -24 -14 -42 0 -56C14 -42 15 -24 0 -14Z" style={{ animationDelay: `${120 + (BLOOM_PETALS.length - i) * 26}ms` }} />
                    </g>
                ))}
                <circle r="25" />
            </svg>
            <div className={css.bl_content}>
                <div key={t.seq ?? t.id} className={css.bl_swap}>
                    <span className={css.bl_emoji}>{t.icon ?? "📣"}</span>
                    <span className={css.bl_body}>
                        <span className={css.bl_label}>{t.label ?? event.label}</span>
                        <span className={css.bl_message}>{message}</span>
                    </span>
                </div>
                <Countdown t={t} barRef={barRef} />
            </div>
        </div>
    );
};

const NorthlightToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.nlt} ${t.visible ? css.nlt_enter : css.nlt_exit}`}
            style={{ "--toast-accent": readableAccent(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.nlt_swap}>
                <span className={css.nlt_icon}>
                    <span className={css.nlt_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.nlt_body}>
                    <span className={css.nlt_head}>
                        <span className={css.nlt_label}>
                            <span className={css.nlt_petal} aria-hidden="true" />
                            {t.label ?? event.label}
                        </span>
                        <span className={css.nlt_brand}>
                            <svg className={css.nlt_mark} viewBox="-16 -16 32 32" aria-hidden="true">
                                <path d="M0 -14 L2.6 -2.6 L14 0 L2.6 2.6 L0 14 L-2.6 2.6 L-14 0 L-2.6 -2.6 Z" />
                            </svg>
                            Northlight
                        </span>
                    </span>
                    <span className={css.nlt_message}>{message}</span>
                </span>
            </div>
            <Countdown t={t} barRef={barRef} />
        </div>
    );
};

const KIT_TOASTS = {
    fortune: {
        brand: "Fortuna",
        look: css.kt_fortune,
        mark: "M0 0C-2-4-9-6-9-11C-9-15-4-16 0-12C4-16 9-15 9-11C9-6 2-4 0 0ZM0 0C4-2 6-9 11-9C15-9 16-4 12 0C16 4 15 9 11 9C6 9 4 2 0 0ZM0 0C2 4 9 6 9 11C9 15 4 16 0 12C-4 16-9 15-9 11C-9 6-2 4 0 0ZM0 0C-4 2-6 9-11 9C-15 9-16 4-12 0C-16-4-15-9-11-9C-6-9-4-2 0 0Z",
    },
    compass: { brand: "Compass", look: css.kt_compass, mark: "M0-16L4-4L16 0L4 4L0 16L-4 4L-16 0L-4-4Z" },
    island: { brand: "PlayHouse", look: css.kt_island, mark: "M-16 4C-12-2-8-2-4 2S4 6 8 2S14-1 16 1V8C12 5 8 6 4 9S-4 13-8 9S-13 7-16 10ZM-6-6A6 6 0 0 1 6-6Z" },
};

const KitToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const kit = KIT_TOASTS[t.hud];

    return (
        <div
            className={`${css.kt} ${kit.look} ${t.visible ? css.kt_enter : css.kt_exit}`}
            onClick={close}
            {...t.ariaProps}
        >
            <span className={css.kt_back} aria-hidden="true" />
            <div key={t.seq ?? t.id} className={css.kt_swap}>
                <span className={css.kt_icon}>
                    <span className={css.kt_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.kt_body}>
                    <span className={css.kt_head}>
                        <span className={css.kt_label}>{t.label ?? event.label}</span>
                        <span className={css.kt_brand}>
                            <svg className={css.kt_mark} viewBox="-17 -17 34 34" aria-hidden="true">
                                <path d={kit.mark} />
                            </svg>
                            {kit.brand}
                        </span>
                    </span>
                    <span className={css.kt_message}>{message}</span>
                </span>
            </div>
            <Countdown t={t} barRef={barRef} />
        </div>
    );
};

const NightfallToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.nf} ${t.visible ? css.nf_enter : css.nf_exit}`}
            style={{ "--toast-accent": readableAccent(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.nf_swap}>
                <span className={css.nf_icon}>
                    <span className={css.nf_emoji}>{t.icon ?? "📣"}</span>
                </span>
                <span className={css.nf_body}>
                    <span className={css.nf_head}>
                        <span className={css.nf_label}>
                            <span className={css.nf_petal} aria-hidden="true" />
                            {t.label ?? event.label}
                        </span>
                        <span className={css.nf_brand}>
                            <svg className={css.nf_mark} viewBox="-16 -16 32 32" aria-hidden="true">
                                <path d="M6 -13 A13 13 0 1 0 13 6 A10 10 0 1 1 6 -13 Z" />
                            </svg>
                            Nightfall
                        </span>
                    </span>
                    <span className={css.nf_message}>{message}</span>
                </span>
            </div>
            <Countdown t={t} barRef={barRef} />
        </div>
    );
};

const EssToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);
    const event = eventOf(t.icon);
    const accent = t.accent ?? event.accent;

    return (
        <div
            className={`${css.ecl} ${t.visible ? css.ecl_enter : css.ecl_exit}`}
            style={{ "--toast-accent": readableAccent(accent) }}
            onClick={close}
            {...t.ariaProps}
        >
            <div key={t.seq ?? t.id} className={css.ecl_swap}>
                <span className={css.ecl_mark} aria-hidden="true">{t.icon ?? "📣"}</span>
                <span className={css.ecl_line} />
                <span className={css.ecl_body}>
                    <span className={css.ecl_label}>{t.label ?? event.label}</span>
                    <span className={css.ecl_message}>{message}</span>
                </span>
                <Countdown t={t} barRef={barRef} />
            </div>
        </div>
    );
};

const PlainToast = ({ t, message }) => {
    const { barRef, close } = useDrainClose(t);

    const kind = t.type === "success" ? "success" : t.type === "error" ? "error" : t.type === "loading" ? "loading" : "custom";
    const icon =
        kind === "success" ? <CheckIcon />
            : kind === "error" ? <CrossIcon />
                : kind === "loading" ? <span className={css.spinner} />
                    : t.icon ? <span className={css.emoji}>{t.icon}</span>
                        : <span className={css.emoji}>💬</span>;

    return (
        <div
            className={`${css.toast} ${css[kind]} ${t.visible ? css.enter : css.exit}`}
            style={t.accent ? { "--toast-accent": t.accent, "--toast-tint": `color-mix(in srgb, ${t.accent} 14%, #fff)` } : undefined}
            onClick={close}
            {...t.ariaProps}
        >
            <span className={css.badge}>{icon}</span>
            <span className={css.message}>{message}</span>
            {kind !== "loading" && <Countdown t={t} barRef={barRef} />}
        </div>
    );
};

export function AppToast({ t }) {
    const message = resolveValue(t.message, t);

    if (t.variant === "series" && t.hud === "ess") return <EssToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "cst") return <CstToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "faceoff") return <FaceoffToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "lotus") return <LotusToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "bloom") return <BloomToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "nightfall") return <NightfallToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "northlight") return <NorthlightToast t={t} message={message} />;
    if (t.variant === "series" && KIT_TOASTS[t.hud]) return <KitToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "pgx") return <PgxToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "pbs") return <PbsToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "swc") return <SwcToast t={t} message={message} />;
    if (t.variant === "series" && t.hud === "ewc") return <EwcToast t={t} message={message} />;
    if (t.variant === "series" && (t.hud === "pem" || t.hud === "gpl" || t.hud === "gcc")) return <LowerThird t={t} message={message} />;
    if (t.variant === "series") return <SeriesToast t={t} message={message} />;
    return <PlainToast t={t} message={message} />;
}
