import { cloneElement, Fragment, useState } from "react";
import { HudPick } from "../../components/HudPick.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { FaCaretRight, FaCrown } from "react-icons/fa";
import css from "./PemHud.module.css";
import base from "../../SpecialModePage.module.css";
import { FitText } from "./FitText.jsx";
import { useSetMotion } from "./useSetMotion.js";
import { useChipRows } from "./useChipRows.js";
import { HudTrophy } from "./HudTrophies.jsx";
import { PEM_SLOT_COUNT, getPemPenaltyWindow, pemInkOn } from "./pemHud.js";
import { trTeam } from "../../../../i18n/translate.js";

export const PemTrophy = ({ type, size, className }) => (
    <span className={`${css.pem_trophy} ${className ?? ""}`}>
        <HudTrophy type={type} size={size} />
    </span>
);

export const PemCircle = ({ team, className }) => (
    <span
        className={`${css.circle} ${className ?? ""}`}
        style={{ background: team?.gradient ?? team?.color, "--team-color": team?.color ?? "#8b909e" }}
    />
);

export const PemSetPips = ({ total, lit }) => (
    <span className={css.pips}>
        {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`${css.pip} ${lit > i ? css.pip_won : ""}`} />
        ))}
    </span>
);

export const PemMiniGrid = ({ team, total, lit, side }) => (
    <span className={`${css.slots} ${side === "right" ? css.slots_right : ""}`}>
        {Array.from({ length: total }, (_, i) => (
            <span
                key={i}
                className={`${css.slot} ${i < lit ? css.slot_lit : ""}`}
                style={{ "--slot-fill": team?.gradient ?? team?.color, "--team-color": team?.color, "--slot-i": i }}
            />
        ))}
    </span>
);

export const PemPenaltyGrid = ({ results, attempts, side, nextIndex = null, animated = true }) => {
    const [lightFrom] = useState(() => (animated ? results.length : Infinity));
    return (
        <span className={`${css.slots} ${side === "right" ? css.slots_right : ""}`}>
            {getPemPenaltyWindow(results, attempts).map(({ index, result }) => (
                <span
                    key={index}
                    className={`${css.slot} ${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${index >= lightFrom ? css.pen_fresh : ""} ${index === nextIndex ? css.pen_next : ""} ${index >= PEM_SLOT_COUNT ? css.pen_sudden : ""}`}
                >
                    {result === "success" || result === "fail" ? (
                        <>
                            <span className={css.pen_burst} />
                            <span className={css.pen_burst} />
                            <span className={css.pen_fill}>
                                <span className={css.pen_ink} />
                            </span>
                            <span className={css.pen_icon}>{result === "success" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span>
                        </>
                    ) : null}
                </span>
            ))}
        </span>
    );
};

export const PemRoll = ({ value, className = "", wordClass = "", reach = 115, duration = 0.46, delay = 0, fit = false }) => (
    <span className={`${css.roll} ${className}`}>
        <AnimatePresence initial={false}>
            <motion.span
                key={value}
                className={`${css.roll_word} ${wordClass}`}
                data-text={value}
                initial={{ transform: `translateY(${reach}%)` }}
                animate={{ transform: "translateY(0%)" }}
                exit={{ transform: `translateY(-${reach}%)` }}
                transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
            >
                {fit ? <FitText>{value}</FitText> : value}
            </motion.span>
        </AnimatePresence>
    </span>
);

export const PemScore = ({ value, team, animated = true }) => (
    <span className={css.score_cell}>
        {animated ? <PemRoll value={value} wordClass={css.score} reach={135} duration={0.6} delay={0.1} /> : <span className={css.score} data-text={value}>{value}</span>}
        <span className={css.side_bar} style={{ background: team?.gradient ?? team?.color, "--team-color": team?.color }} />
    </span>
);

const FINALE_BURST = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2 + ((i * 37) % 11) / 22;
    const distance = 90 + ((i * 53) % 7) * 20;
    return {
        dx: `${Math.round(Math.cos(angle) * distance)}px`,
        dy: `${Math.round(Math.sin(angle) * distance * 0.32)}px`,
        rot: `${((i * 71) % 260) - 130}deg`,
        size: `${7 + ((i * 29) % 6)}px`,
        round: i % 3 === 0,
        tone: ["white", "gold", "team"][i % 3],
    };
});

export const FinaleCircleEffects = () => (
    <>
        <span className={`${css.fin_ring} ${css.fin_ring_1}`} aria-hidden="true" />
        <span className={`${css.fin_ring} ${css.fin_ring_2}`} aria-hidden="true" />
        <span className={css.fin_halo} aria-hidden="true" />
        {FINALE_BURST.map((piece, i) => (
            <span
                key={i}
                aria-hidden="true"
                className={`${css.fin_piece} ${css[`fin_piece_${piece.tone}`]}`}
                style={{
                    "--dx": piece.dx,
                    "--dy": piece.dy,
                    "--rot": piece.rot,
                    width: piece.size,
                    height: piece.round ? piece.size : `calc(${piece.size} * 0.55)`,
                    borderRadius: piece.round ? "50%" : "2px",
                    animationDelay: `${520 + (i % 4) * 30}ms`,
                }}
            />
        ))}
    </>
);

export const PemHalf = ({ side, team, score, setsTotal, setsLit, slots, dimmed, opacity, winner, result = null, finale = null, celebrate = false, animated = true }) => (
    <div
        className={`${css.half} ${side === "right" ? css.half_right : ""} ${result ? css[`half_${result}`] : ""} ${finale ? `${css[`fin_${finale}`]} ${celebrate ? css.fin_play : css.fin_static}` : ""}`}
        style={{ opacity: finale ? 1 : opacity ?? (dimmed ? 0.45 : 1), "--team-color": team?.color, "--team-gradient": team?.gradient ?? team?.color }}
    >
        {finale === "won" ? (
            <>
                <span className={`${css.fin_layer} ${css.fin_fill}`} aria-hidden="true" />
                <span className={`${css.fin_layer} ${css.fin_rays}`} aria-hidden="true" />
                <span className={`${css.fin_layer} ${css.fin_flash}`} aria-hidden="true" />
            </>
        ) : finale === "lost" ? (
            <span className={`${css.fin_layer} ${css.fin_shutter}`} aria-hidden="true" />
        ) : null}
        <span className={css.circle_wrap}>
            {finale === "won" ? <FinaleCircleEffects /> : null}
            <PemCircle team={team} />
            <HudPick side={side} hud="pem" />
            {result ? (
                <span className={`${css.result_badge} ${css[`result_${result}`]}`} title={result === "won" ? `Team ${team?.name} won` : `Team ${team?.name} lost`}>
                    {result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}
                </span>
            ) : null}
        </span>
        {setsTotal > 0 ? <PemSetPips total={setsTotal} lit={setsLit} /> : <span className={css.pips} />}
        {slots ?? <span className={css.slots} />}
        <PemScore value={score} team={team} animated={animated} />
        {winner ? <span className={css.half_flow} aria-hidden="true" /> : null}
    </div>
);

export const PemMainFrame = ({ alert = false, glow = null, children }) => (
    <div className={`${css.main_wrap} ${alert ? css.wrap_alert : ""}`}>
        {["left", "right"].map((side) => (glow?.[side] ? (
            <span key={side} className={`${css.glow_layer} ${css[`glow_${side}`]} ${css[`glow_${glow[side]}`]}`} aria-hidden="true">
                <span className={css.glow_shape} />
            </span>
        ) : null))}
        <div className={`${css.panel} ${css.main}`}>{children}</div>
    </div>
);

const CROWN_ROOM = 24;

const measureTab = (tab) => {
    if (tab) tab.style.setProperty("--tab-from", (tab.offsetWidth - CROWN_ROOM) / tab.offsetWidth);
};

export const PemNameTab = ({ side, team, cheat, finale = null, celebrate = false }) => (
    <span
        ref={finale === "won" && celebrate ? measureTab : null}
        className={`${css.name_tab} ${side === "right" ? css.name_tab_right : ""} ${finale ? `${css[`name_${finale}`]} ${celebrate ? css.fin_play : css.fin_static}` : ""}`}
        style={{ "--team-gradient": team?.gradient ?? team?.color, "--team-color": team?.color, ...(finale === "won" ? { color: pemInkOn(team?.color) } : null) }}
    >
        {finale === "won" ? <FaCrown className={css.name_crown} aria-hidden="true" /> : null}
        <span className={css.name_prefix}>Team</span>
        <span className={css.name_text}>{trTeam(team?.name)}</span>
        {cheat ? <span className={`${base.cheat_indicator} ${side === "left" ? base.cheat_indicator_left : base.cheat_indicator_right}`} aria-hidden="true" /> : null}
    </span>
);

const scoreTone = (own, other) => (own > other ? css.chip_win : own < other ? css.chip_loss : "");

export const PemSetChip = ({ chip, selected = false, onSelect = null, fresh = undefined }) => {
    const content = (
        <>
            <span className={css.chip_label}>
                {chip.status === "current" ? <span className={css.chip_live} aria-hidden="true" /> : null}
                {chip.label}
            </span>
            {chip.result ? (
                <span className={css.chip_result}>
                    <span className={scoreTone(chip.result.leftScore, chip.result.rightScore)}>{chip.result.leftScore}</span>
                    <span className={css.chip_colon}>:</span>
                    <span className={scoreTone(chip.result.rightScore, chip.result.leftScore)}>{chip.result.rightScore}</span>
                    {chip.result.extra ? (
                        <span className={css.chip_extra}>
                            {chip.result.extra.label}
                            <span className={scoreTone(chip.result.extra.left, chip.result.extra.right)}>{chip.result.extra.left}</span>
                            <span className={css.chip_colon}>:</span>
                            <span className={scoreTone(chip.result.extra.right, chip.result.extra.left)}>{chip.result.extra.right}</span>
                        </span>
                    ) : null}
                </span>
            ) : null}
            {fresh ? <span className={css.chip_fx} aria-hidden="true" /> : null}
        </>
    );
    const className = `${css.chip} ${css[`chip_${chip.status}`] ?? ""} ${selected ? css.chip_selected : ""}`;
    const style = { "--chip-accent": chip.winnerTeam?.gradient ?? "transparent" };

    if (onSelect) {
        return (
            <button type="button" className={className} style={style} disabled={selected} onClick={onSelect} aria-pressed={selected}>
                {content}
            </button>
        );
    }
    return (
        <span data-chip data-set={chip.label} data-fresh={fresh} className={className} style={style}>
            {content}
        </span>
    );
};

export const PemSetChips = ({ chips, bestOf, selectedIndex = null, onSelect = null, showBestOf = true, extra = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live, grow: true });
    const { breaks, balanced } = useChipRows(rowRef, chips.length, live);
    return (
        <div ref={rowRef} className={`${css.hud} ${css.chips} ${live ? css.chips_live : ""}`} style={live ? { "--chip-rows": breaks.length + 1 } : undefined}>
            {extra}
            {showBestOf ? <span data-chip className={`${css.chip} ${css.chip_bo}`}>Bo{bestOf}</span> : null}
            {chips.map((chip, i) => (
                <Fragment key={chip.set}>
                    {breaks.includes(i) ? <span className={css.chip_break} aria-hidden="true" /> : null}
                    <PemSetChip chip={chip} selected={selectedIndex === i} onSelect={onSelect ? () => onSelect(i) : null} fresh={freshOf(i)} />
                </Fragment>
            ))}
            {extra && balanced ? cloneElement(extra, { ghost: true }) : null}
        </div>
    );
};

export const PemDivider = ({ from, to, section = "half" }) => (
    <div className={`${css.hud} ${css.divider}`}>
        <span className={css.divider_line} aria-hidden="true" />
        <span className={`${css.panel} ${css.divider_badge} ${css[`divider_${section}`] ?? ""}`}>
            {from ? (
                <span className={css.divider_from}>
                    {from}
                    <FaCaretRight aria-hidden="true" />
                </span>
            ) : null}
            <span className={css.divider_to}>{to}</span>
        </span>
        <span className={css.divider_line} aria-hidden="true" />
    </div>
);
