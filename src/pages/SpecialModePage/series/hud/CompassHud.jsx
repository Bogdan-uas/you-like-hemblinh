import { useScene } from "../../../../components/FitBox/compact.js";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import { useRef } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Compass.module.css";
import { FitText } from "./FitText.jsx";
import pcss from "../../progress/Progress.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import base from "../../SpecialModePage.module.css";
import { PemCircle } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
import { HudTrophy } from "./HudTrophies.jsx";
import { getPemPenaltyWindow } from "./pemHud.js";
import { DuelSign } from "./DuelSign.jsx";
import { ER_TO_WIN, erStateOf } from "./hudFlow.js";
import { EASE, POP, STREAK_MIN, boardModelOf, erTileOf, lowerFirst, rowModelOf, tagLine, teamVars, useBugModel, useHudIntro } from "./hudKit.js";
import { trAs, trShort } from "../../../../i18n/translate.js";

const INTRO_MS = 4400;
const TICKS = 24;
const MAX_ANGLE = 82;

const polar = (r, deg) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r].map((v) => Math.round(v * 100) / 100);
const tickPath = (i, major = i % 6 === 0) => {
    const angle = -90 + (i * 360) / TICKS;
    const [x1, y1] = polar(major ? 51 : 54, angle);
    const [x2, y2] = polar(61, angle);
    return `M${x1} ${y1}L${x2} ${y2}`;
};
const TICK_PATHS = Array.from({ length: TICKS }, (_, i) => tickPath(i));
const TICK_TRACK = TICK_PATHS.join("");
const spike = (angle, tip, w) => {
    const [tx, ty] = polar(tip, angle);
    const [ax, ay] = polar(w, angle - 45);
    const [bx, by] = polar(w, angle + 45);
    return { light: `M0 0L${ax} ${ay}L${tx} ${ty}Z`, dark: `M0 0L${bx} ${by}L${tx} ${ty}Z` };
};
const ROSE = [...[-45, 45, 135, 225].map((angle) => spike(angle, 41, 15)), ...[-90, 0, 90, 180].map((angle) => spike(angle, 50, 19))];
const ROSE_LIGHT = ROSE.map((s) => s.light).join("");
const ROSE_DARK = ROSE.map((s) => s.dark).join("");
const NEEDLE_N = "M0 -64L14 -27L0 -33L-14 -27Z";
const NEEDLE_S = "M0 52L9 27L0 31L-9 27Z";
const CROWN = "M-13 9L-15 -8L-6 0L0 -12L6 0L15 -8L13 9Z";
const BURST = Array.from({ length: 16 }, (_, i) => (i * 360) / 16);
const CONTOURS = [
    "M-40 160C120 60 260 220 430 130S760 40 1040 170",
    "M-40 200C120 100 270 260 440 170S770 90 1040 210",
    "M-40 248C130 150 290 300 460 216S780 140 1040 256",
    "M180 90C230 20 350 20 380 80S300 160 240 150S150 130 180 90Z",
    "M212 92C246 46 330 46 350 84S296 136 252 130S194 118 212 92Z",
    "M650 250C700 190 830 190 860 250S780 320 720 312S620 288 650 250Z",
    "M686 252C722 214 806 214 826 250S774 296 734 290S668 276 686 252Z",
];

export const CompassCrownMark = ({ className = "" }) => (
    <svg className={className} viewBox="-17 -14 34 26" aria-hidden="true">
        <path d={CROWN} />
    </svg>
);

const Chart = ({ className = "" }) => (
    <svg className={`${css.contours} ${className}`} viewBox="0 0 1000 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d={CONTOURS.join("")} />
    </svg>
);

const Marks = ({ minis, side }) => {
    if (!minis) return null;
    const { kind, total = 0, lit = 0, results = [], nextIndex = null, opacity = 1 } = minis;
    return (
        <span className={`${css.marks} ${side === "right" ? css.marks_right : ""}`} style={{ opacity }}>
            {kind === "pens"
                ? getPemPenaltyWindow(results, total).map(({ index, result }) => (
                    <span key={index} className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${index === nextIndex ? css.pen_next : ""}`}>
                        {result === "success" ? <FaCheck aria-hidden="true" /> : result === "fail" ? <FaXmark aria-hidden="true" /> : null}
                    </span>
                ))
                : Array.from({ length: total }, (_, i) => (
                    <span key={i} className={css.scale}>
                        <span className={`${css.scale_fill} ${i < lit ? css.scale_on : ""}`} />
                    </span>
                ))}
        </span>
    );
};

const Score = ({ value, animated }) =>
    animated ? (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={value} className={css.score} initial={{ rotateX: -80, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: 80, opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.32, ease: EASE }}>
                {value}
            </motion.span>
        </AnimatePresence>
    ) : (
        <span className={css.score}>{value}</span>
    );

const LOSSES_OUT = 2;

const throneAfter = (throne, winnerSide) => {
    if (!throne || !winnerSide) return throne;
    const loserSide = winnerSide === "left" ? "right" : "left";
    const kept = throne.king === winnerSide;
    return { ...throne, king: winnerSide, oldKing: kept ? null : loserSide, defences: kept ? throne.defences + 1 : 0, kept, [loserSide]: (throne[loserSide] ?? 0) + 1 };
};

const throneRoleOf = (throne, side) => {
    if (throne.king !== side) return throne.oldKing === side ? "Old King" : trAs("Challenger", "compass");
    if (throne.defences >= throne.target) return "Crowned";
    return throne.oldKing ? "New King" : "King";
};

const Throne = ({ throne, side, celebrate = false }) => {
    const isKing = throne.king === side;
    const losses = throne[side] ?? 0;
    const role = throneRoleOf(throne, side);
    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.span
                key={`${role}-${losses}`}
                className={`${css.throne} ${side === "right" ? css.throne_right : ""} ${isKing ? css.throne_king : ""}`}
                title={`${role}: ${isKing ? `${throne.defences} of ${throne.target} defences, ` : ""}${losses} of ${LOSSES_OUT} losses`}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8, transition: { duration: 0.13 } }}
                transition={{ duration: 0.28, ease: EASE }}
            >
                {isKing ? <CompassCrownMark className={css.throne_crown} /> : null}
                <span>{role}</span>
                {isKing ? (
                    <span className={css.defences}>
                        {Array.from({ length: throne.target }, (_, i) => {
                            const fresh = throne.kept && i === throne.defences - 1;
                            return (
                                <span key={i} className={css.defence}>
                                    {i < throne.defences ? <motion.span className={css.defence_on} initial={fresh && celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: POP }} /> : null}
                                </span>
                            );
                        })}
                    </span>
                ) : null}
                {losses > 0 ? <span className={css.last_life}>{losses >= LOSSES_OUT ? "Out" : "Last life"}</span> : null}
            </motion.span>
        </AnimatePresence>
    );
};

const Arm = ({ side, team, score, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, animated = true, cheat = false, minis = null, lead = false, landed = null, throne = null }) => {
    const total = setsTotal;
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, total);
    const onStreak = streak >= STREAK_MIN && !finale;
    const isKing = throne?.king === side;
    const crowned = finale === "won";
    return (
        <div className={`${css.arm} ${side === "right" ? css.arm_right : ""} ${finale ? css[`arm_${finale}`] : ""} ${lead ? css.arm_lead : ""} ${onStreak ? css.arm_streak : ""}`} style={teamVars(team)}>
            <span className={css.arm_edge} aria-hidden="true" />
            <span className={css.arm_plate} aria-hidden="true">
                <span className={css.arm_lines} />
                <span className={css.arm_tint} />
                {onStreak ? <span className={css.arm_current} /> : null}
                {crowned && animated ? <motion.span className={css.arm_shine} initial={celebrate ? { x: "-110%" } : { x: "230%" }} animate={{ x: "230%" }} transition={{ duration: 1.1, delay: 0.45, ease: [0.45, 0, 0.25, 1] }} /> : null}
            </span>
            <span className={css.avatar}>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="compass" />
                {isKing || crowned ? (
                    animated && crowned && celebrate ? (
                        <motion.span className={css.avatar_crown} initial={{ y: -34, opacity: 0, rotate: -16 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ duration: 0.55, delay: 0.4, ease: POP }}>
                            <CompassCrownMark />
                        </motion.span>
                    ) : (
                        <span className={css.avatar_crown}>
                            <CompassCrownMark />
                        </span>
                    )
                ) : null}
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.info}>
                <span className={css.name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.meta}>
                    <span className={css.studs} aria-hidden="true">
                        {Array.from({ length: total }, (_, i) => (
                            <span key={i} className={`${css.stud} ${i < lit ? css.stud_on : ""}`} />
                        ))}
                    </span>
                    {onStreak ? <span className={css.streak} title={`${streak} rounds in a row`}>{streak} in a row</span> : null}
                </span>
                <Marks minis={minis} side={side} />
            </span>
            <span className={css.score_box}>
                {landed ? <span key={landed} className={css.ripple} aria-hidden="true" /> : null}
                <Score value={score} animated={animated} />
            </span>
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const needleAngle = ({ leftScore, rightScore, winnerSide }) => {
    if (winnerSide) return winnerSide === "left" ? -90 : 90;
    const diff = rightScore - leftScore;
    return Math.sign(diff) * Math.min(MAX_ANGLE, 18 + (Math.abs(diff) - 1) * 9) * (diff ? 1 : 0);
};

const Dial = ({ centre, angle, animated }) => {
    const lit = Math.round(Math.max(0, Math.min(1, centre.share ?? 0)) * TICKS);
    return (
        <div className={`${css.dial} ${css[`dial_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
            <span className={css.bezel} aria-hidden="true" />
            <svg className={css.dial_svg} viewBox="-66 -66 132 132" aria-hidden="true">
                <path d={TICK_TRACK} className={css.tick_track} />
                {animated
                    ? TICK_PATHS.map((d, i) => <path key={d} d={d} className={`${css.tick} ${i < lit ? css.tick_on : ""}`} />)
                    : lit > 0 ? <path d={TICK_PATHS.slice(0, lit).join("")} className={css.ticks_lit} /> : null}
                <path d={ROSE_DARK} className={css.rose_dark} />
                <path d={ROSE_LIGHT} className={css.rose_light} />
                <g className={animated ? css.needle_live : undefined} style={{ transform: `rotate(${angle}deg)` }}>
                    <path d={NEEDLE_S} className={css.needle_s} />
                    <path d={NEEDLE_N} className={css.needle_n} />
                </g>
            </svg>
            <span className={css.cap}>
                {centre.tone === "gg" ? <motion.span className={css.cap_fill} aria-hidden="true" initial={centre.celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.45, ease: POP }} /> : null}
                <span className={css.cap_big}>
                    <Fit>{centre.big}</Fit>
                </span>
                <span className={css.cap_small}>{centre.small}</span>
            </span>
        </div>
    );
};

const Burst = ({ team }) => (
    <svg className={css.burst} style={teamVars(team)} viewBox="-200 -200 400 400" aria-hidden="true">
        {BURST.map((angle, i) => (
            <g key={angle} transform={`rotate(${angle})`}>
                <motion.path d="M0 -74L5 -92L0 -150L-5 -92Z" className={i % 2 ? css.burst_team : css.burst_brass} initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 1.3, opacity: 0 }} transition={{ duration: 1.1, delay: 0.15 + (i % 2) * 0.1, ease: [0.15, 0.8, 0.3, 1] }} />
            </g>
        ))}
    </svg>
);

const Folds = ({ cue }) => {
    const cells = cue ? [{ head: cue.head, team: cue.team }, ...cue.blocks] : [];
    return (
        <AnimatePresence>
            {cue ? (
                <motion.div key={cue.key} className={`${css.folds} ${css[`folds_${cue.kind}`] ?? ""}`} style={cue.team ? teamVars(cue.team) : undefined} aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}>
                    {cells.map((cell, i) => (
                        <motion.span key={i} className={css.fold} style={{ transformOrigin: i === 1 ? "50% 50%" : i === 0 ? "100% 50%" : "0% 50%" }} initial={{ rotateY: i === 1 ? 0 : i === 0 ? 96 : -96, scaleX: i === 1 ? 0.05 : 1, opacity: i === 1 ? 1 : 0 }} animate={{ rotateY: 0, scaleX: 1, opacity: 1 }} transition={{ duration: 0.4, delay: i === 1 ? 0 : 0.2, ease: EASE }}>
                            <Chart />
                            {i === 0 ? (
                                <span className={css.fold_head}>
                                    {cell.team ? <PemCircle team={cell.team} className={css.fold_circle} /> : <span className={css.fold_pin} />}
                                    <span className={css.fold_text}>
                                        <Fit>{cell.head}</Fit>
                                    </span>
                                </span>
                            ) : (
                                <>
                                    <span className={css.fold_label}>{cell.label}</span>
                                    <span className={css.fold_value}>
                                        <Fit>{cell.value}</Fit>
                                    </span>
                                </>
                            )}
                        </motion.span>
                    ))}
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
};

const Instrument = ({ left, right, centre, winnerSide = null, alert = false, ot = false, extended = false, roundWon = null, throne = null, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const landed = (side) => (roundWon?.side === side ? roundWon.key : null);
    return (
        <div className={`${css.instrument} ${alert ? css.is_alert : ""} ${ot ? css.is_ot : ""} ${extended ? css.is_extended : ""}`}>
            <Arm {...left} lead={leftScore >= rightScore} landed={landed("left")} throne={throne} />
            <Arm {...right} lead={rightScore >= leftScore} landed={landed("right")} throne={throne} />
            <Dial centre={centre} angle={needleAngle({ leftScore, rightScore, winnerSide: centre.tone === "gg" ? winnerSide : null })} animated={left.animated !== false} />
            {centre.tone === "gg" && centre.celebrate ? <Burst team={centre.team} /> : null}
            {children}
        </div>
    );
};

const Legend = ({ tag, animated = true, onExtended = null, throne = null, celebrate = false }) => {
    const className = `${css.legend} ${css[`legend_${tag.tone}`] ?? ""}`;
    return (
        <div className={css.legend_row}>
            {throne ? <Throne throne={throne} side="left" celebrate={celebrate} /> : <span />}
            <span className={css.legend_slot}>
                {animated ? (
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={tag.key} className={className} style={tag.team ? teamVars(tag.team) : undefined} initial={{ opacity: 0, scaleX: 0.7 }} animate={{ opacity: 1, scaleX: 1 }} exit={{ opacity: 0, scaleX: 0.7, transition: { duration: 0.13 } }} transition={{ duration: 0.25, ease: EASE }}>
                            {tagLine(tag)}
                        </motion.span>
                    </AnimatePresence>
                ) : (
                    <span className={className} style={tag.team ? teamVars(tag.team) : undefined}>
                        {onExtended ? (
                            <button type="button" className={css.er_link} onClick={onExtended} title="Show this round in the Extended Rounds">
                                {tagLine(tag)}
                            </button>
                        ) : tagLine(tag)}
                    </span>
                )}
            </span>
            {throne ? <Throne throne={throne} side="right" celebrate={celebrate} /> : <span />}
        </div>
    );
};

export const CompassSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live });
    return (
        <div ref={rowRef} className={`${css.hud} ${css.sets_wrap}`}>
            <div className={`${css.sets} ${extra ? pcss.hud_anchor : ""}`}>
                {extra}
                <span data-chip className={`${css.set} ${css.set_bo}`}>
                    <span className={css.set_label}>Best of</span>
                    <span className={css.set_value}>{bestOf}</span>
                </span>
                {chips.map((chip, i) => {
                    const Tag = onSelect ? "button" : "span";
                    const selected = selectedIndex === i;
                    return (
                        <Tag
                            key={chip.set}
                            data-chip
                            data-fresh={freshOf(i)}
                            type={onSelect ? "button" : undefined}
                            disabled={onSelect ? selected : undefined}
                            onClick={onSelect ? () => onSelect(i) : undefined}
                            className={`${css.set} ${css.flag} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
                            style={chip.winnerTeam ? { "--set-color": chip.winnerTeam.color } : undefined}
                        >
                            <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
                            {chip.result ? (
                                <span className={css.set_value}>
                                    {chip.result.headStart ? "Adv." : `${chip.result.leftScore}-${chip.result.rightScore}`}
                                    {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                                </span>
                            ) : (
                                <span className={`${css.set_value} ${chip.status === "current" ? css.set_live : ""}`}>{chip.status === "current" ? "Live" : "-"}</span>
                            )}
                            {freshOf(i) ? <span className={css.set_fx} aria-hidden="true" /> : null}
                        </Tag>
                    );
                })}
            </div>
        </div>
    );
};

const Cartouche = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.title_wrap}>
        <span className={css.title_rule} aria-hidden="true" />
        <div className={css.title}>
            <span className={css.title_live}>Live</span>
            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={26} /> : null}
            <span className={css.title_event}>
                {eventName}
                <span className={css.title_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.title_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </div>
        <span className={css.title_rule} aria-hidden="true" />
    </div>
);

export function CompassScorebug(props) {
    const { eventName, eventNumber, stageText, entrance = false, pemType = null, seriesState } = props;
    const m = useBugModel(props);
    const throne = throneAfter(seriesState.throne ?? null, m.winnerSide);
    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Cartouche eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="compass" seriesState={seriesState} />
            <Instrument left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} alert={m.alert} ot={m.ot} extended={m.extended} roundWon={m.roundWon} throne={throne}>
                <Folds cue={m.cue} />
            </Instrument>
            <Legend tag={m.tag} throne={throne} celebrate={m.celebrate} />
            {m.chipsShown ? <CompassSets live chips={m.chips} bestOf={m.bestOf} extra={<HudInsurance variant="faceoff" hud={css} seriesState={seriesState} />} /> : null}
        </div>
    );
}

export const CompassRow = (props) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const m = rowModelOf(props, inView);
    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <Instrument left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} alert={m.alert} extended={m.extended} />
                <Legend tag={m.tag} animated={false} onExtended={m.onExtended} />
            </div>
        </div>
    );
};

export const CompassBoard = (props) => {
    const m = boardModelOf(props);
    return (
        <div className={`${css.hud} ${css.board}`}>
            <Instrument left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} />
        </div>
    );
};

const Route = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={`${css.hud} ${css.route}`}>
        {rounds.map((round, i) => {
            const tile = erTileOf({ round, index: i, revealedCount, clinchIndex, decidedWinner, leftTeam, rightTeam, onTileClick });
            const Slot = tile.clickable ? "button" : "span";
            return (
                <Slot
                    key={round.label}
                    type={tile.clickable ? "button" : undefined}
                    data-ext-round-key={round.roundKey ?? undefined}
                    onClick={tile.clickable ? () => onTileClick(round) : undefined}
                    title={tile.title}
                    className={`${css.stop} ${i % 2 ? css.stop_low : ""} ${tile.isNext ? css.stop_next : ""} ${tile.clickable ? css.stop_link : ""} ${tile.isClinch ? css.stop_clinch : ""}`}
                    style={tile.revealed ? teamVars(tile.team) : undefined}
                >
                    <span className={css.stop_label}>{round.label}</span>
                    <span className={css.stop_pin}>
                        <span className={css.stop_mark} aria-hidden="true" />
                        {tile.revealed ? (
                            <motion.span className={css.pin} initial={animate ? { y: -44, opacity: 0 } : false} animate={{ y: 0, opacity: tile.faded ? 0.42 : 1 }} transition={{ duration: 0.45, ease: [0.4, 1.35, 0.5, 1] }}>
                                <span className={css.pin_drop} aria-hidden="true" />
                                <PemCircle team={tile.team} className={css.pin_circle} />
                            </motion.span>
                        ) : (
                            <span className={css.pin_blank}>?</span>
                        )}
                    </span>
                    <span className={css.stop_name}>{tile.revealed ? tile.team?.name : " "}</span>
                    {tile.revealed && round.miniLeft != null && round.miniRight != null ? <span className={css.stop_minis}>{round.miniLeft}:{round.miniRight}</span> : null}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.stop_minis}>Round {round.roundNumber}</span> : null}
                    {tile.isClinch ? <span className={css.stop_tag}>Clinched</span> : null}
                </Slot>
            );
        })}
    </div>
);

export const CompassErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <Chart />
        <Route {...props} />
    </div>
);

export const CompassExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const port = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <motion.div className={`${css.port} ${side === "right" ? css.port_right : ""} ${er.decided ? (er.decided === side ? css.port_won : css.port_lost) : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? -60 : 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2, ease: EASE }}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.port_circle} />
                </HudPickSpot>
                <span className={css.port_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.port_score}>
                    <Score value={score} animated />
                </span>
            </motion.div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <Chart className={css.er_chart} />
            <div className={css.er_panel}>
                <Cartouche eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <span className={css.er_note}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                <div className={css.er_body}>
                    {port("left")}
                    <div className={css.er_map}>
                        <Route rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                    </div>
                    {port("right")}
                </div>
                <span className={css.er_note}>Stop {er.revealedCount} of {er.total}</span>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, scaleX: 0.8 }} animate={{ opacity: 1, scaleX: 1 }} exit={{ opacity: 0, scaleX: 0.8 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export const CompassDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <motion.div key={side.side} className={`${css.bearing} ${side.side === "right" ? css.bearing_right : ""} ${side.good === true ? css.bearing_win : side.good === false ? css.bearing_loss : ""}`} style={teamVars(side.team)} initial={{ opacity: 0, x: side.side === "left" ? 46 : -46 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.42, ease: EASE }}>
                <span className={css.bearing_plate} aria-hidden="true" />
                <span className={css.bearing_text}>
                    <span className={css.bearing_team}>{side.team?.name}</span>
                    <span className={css.bearing_caption}>{lowerFirst(side.caption)}</span>
                </span>
                <span className={css.bearing_value}>{side.value.toFixed(2)}</span>
            </motion.div>
        ))}
        <span className={css.bearing_mid} data-winner={winner} aria-hidden="true">
            {winner === "tie" ? (
                <DuelSign winner="tie" size={22} />
            ) : (
                <motion.svg className={css.bearing_needle} viewBox="-30 -30 60 60" initial={{ rotate: 0 }} animate={{ rotate: winner === "left" ? -90 : 90 }} transition={{ type: "spring", stiffness: 130, damping: 9, delay: 0.12 }}>
                    <circle r="29" fill="transparent" />
                    <path d="M0 22L6 2L-6 2Z" className={css.needle_s} />
                    <path d="M0 -25L8 2L-8 2Z" className={css.needle_n} />
                </motion.svg>
            )}
        </span>
    </div>
);

export function CompassIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone }) {
    const { vw } = useScene();
    const [open, close] = useHudIntro(seriesState, INTRO_MS, onDone);
    const throne = seriesState.throne ?? null;
    const teams = [["left", seriesState.leftTeam], ["right", seriesState.rightTeam]];
    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="compass-intro" className={`${css.hud} ${css.intro}`} onClick={close} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.3 } }}>
                    <Chart className={css.intro_chart} />
                    <span className={css.intro_grid} aria-hidden="true" />
                    <motion.svg className={css.intro_rose} viewBox="-66 -66 132 132" initial={{ rotate: -150, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ scale: 1.3, opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 1.5, ease: [0.16, 0.9, 0.25, 1] }} aria-hidden="true">
                        <circle r="63" className={css.intro_ring} />
                        <path d={TICK_TRACK} className={css.ticks_lit} />
                        <path d={ROSE_DARK} className={css.rose_dark} />
                        <path d={ROSE_LIGHT} className={css.rose_light} />
                    </motion.svg>
                    <motion.div className={css.intro_head} initial={{ opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }} transition={{ duration: 0.5, delay: 0.35, ease: EASE }}>
                        <span className={css.intro_event}>
                            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={56} /> : null}
                            {eventName}
                            <span className={css.title_number}>{eventNumber}</span>
                        </span>
                        <span className={css.intro_sub}>
                            {stageText} · Best of {setsToWin * 2 - 1}
                        </span>
                    </motion.div>
                    <div className={css.intro_teams}>
                        {teams.map(([side, team], i) => (
                            <motion.div key={side} className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? vw(-42) : vw(42) }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: side === "left" ? -120 : 120, transition: { duration: 0.28, ease: "easeIn" } }} transition={{ duration: 0.8, delay: 0.85 + i * 0.12, ease: EASE }}>
                                <span className={css.intro_edge} aria-hidden="true" />
                                <span className={css.intro_plate} aria-hidden="true" />
                                <span className={css.intro_avatar}>
                                    <HudPickSpot side={side} hud="intro">
                                        <PemCircle team={team} className={css.intro_circle} />
                                    </HudPickSpot>
                                    {throne?.king === side ? (
                                        <motion.span className={css.intro_crown} initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 1.6, ease: POP }}>
                                            <CompassCrownMark />
                                        </motion.span>
                                    ) : null}
                                </span>
                                <span className={css.intro_text}>
                                    <span className={css.intro_name}>
                                        <Fit>{team?.name}</Fit>
                                    </span>
                                    {throne ? <span className={css.intro_role}>{throne.king === side ? `King · ${throne.defences} of ${throne.target} defences` : trAs("Challenger", "compass")}</span> : null}
                                    <IntroHome team={team} className={css.intro_home} />
                                </span>
                            </motion.div>
                        ))}
                        <motion.span className={css.intro_vs} initial={{ opacity: 0, scale: 1.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.4, delay: 1.5, ease: POP }}>
                            VS
                        </motion.span>
                    </div>
                    <span className={css.intro_track}>
                        <motion.span className={css.intro_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 700) / 1000, delay: 0.5, ease: "linear" }} />
                    </span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
