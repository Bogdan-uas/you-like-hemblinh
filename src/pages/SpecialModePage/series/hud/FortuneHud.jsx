import { useScene } from "../../../../components/FitBox/compact.js";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import { useRef } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Fortune.module.css";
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
import { ER_TO_WIN, erStateOf, seededDots } from "./hudFlow.js";
import { EASE, POP, STREAK_MIN, boardModelOf, erTileOf, lowerFirst, rowModelOf, tagLine, teamVars, useBugModel, useHudIntro } from "./hudKit.js";
import { trShort } from "../../../../i18n/translate.js";

const INTRO_MS = 4400;
const BULB_COUNT = 24;
const SEGMENTS = 12;
const STEP = 360 / SEGMENTS;

const polar = (r, deg) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r].map((v) => Math.round(v * 100) / 100);
const BULBS = Array.from({ length: BULB_COUNT }, (_, i) => polar(64, -90 + (i * 360) / BULB_COUNT));
const dotPath = (points) => points.map(([x, y]) => `M${x} ${y}h0`).join("");
const BULB_TRACK = dotPath(BULBS);
const wedge = (i, r) => {
    const [x1, y1] = polar(r, -90 + (i - 0.5) * STEP);
    const [x2, y2] = polar(r, -90 + (i + 0.5) * STEP);
    return `M0 0L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`;
};
const WEDGES = [0, 1, 2].map((tone) =>
    Array.from({ length: SEGMENTS }, (_, i) => i)
        .filter((i) => (i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2) === tone)
        .map((i) => wedge(i, 56))
        .join(""),
);
const SPOKES = Array.from({ length: SEGMENTS }, (_, i) => {
    const [x, y] = polar(56, -90 + (i + 0.5) * STEP);
    return `M0 0L${x} ${y}`;
}).join("");

const CLOVER = "M0 0C-2.6-4.4-11-6.8-11-13.6C-11-18.6-4.6-20.4 0-15.6C4.6-20.4 11-18.6 11-13.6C11-6.8 2.6-4.4 0 0Z";
const CONFETTI = seededDots(16, 17.31, 63.7).map((dot, i) => ({
    x: Math.cos((i / 16) * Math.PI * 2) * (150 + dot.x * 1.5),
    y: Math.sin((i / 16) * Math.PI * 2) * (46 + dot.y * 0.5),
    r: dot.x * 7,
    d: dot.d * 0.4,
}));
const INTRO_BALLS = seededDots(14, 9.17, 31.53);

export const FortuneClover = ({ className = "", lit = true }) => (
    <svg className={`${css.clover} ${lit ? css.clover_on : ""} ${className}`} viewBox="-22 -22 44 44" aria-hidden="true">
        {[45, 135, 225, 315].map((angle) => (
            <path key={angle} d={CLOVER} transform={`rotate(${angle})`} />
        ))}
    </svg>
);

const Pen = ({ result, next }) => (
    <span className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${next ? css.pen_next : ""}`}>
        {result === "success" ? <FaCheck aria-hidden="true" /> : result === "fail" ? <FaXmark aria-hidden="true" /> : null}
    </span>
);

const Holes = ({ minis, side }) => {
    if (!minis) return null;
    const { kind, total = 0, lit = 0, results = [], nextIndex = null, opacity = 1 } = minis;
    return (
        <span className={`${css.holes} ${side === "right" ? css.holes_right : ""}`} style={{ opacity }}>
            {kind === "pens"
                ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Pen key={index} result={result} next={index === nextIndex} />)
                : Array.from({ length: total }, (_, i) => (
                    <span key={i} className={css.hole}>
                        <span className={`${css.hole_fill} ${i < lit ? css.hole_on : ""}`} />
                    </span>
                ))}
        </span>
    );
};

const Streak = ({ streak, shown }) => (
    <AnimatePresence>
        {shown ? (
            <motion.span key="streak" className={css.streak} title={`${streak} rounds in a row`} initial={{ opacity: 0, scale: 1.5, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }} transition={{ duration: 0.35, ease: POP }}>
                <FortuneClover className={css.streak_clover} />
                <span className={css.streak_value}>{streak}</span>
            </motion.span>
        ) : null}
    </AnimatePresence>
);

const Score = ({ value, animated }) =>
    animated ? (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={value} className={css.score} initial={{ y: "-45%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: "45%", opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.3, ease: EASE }}>
                {value}
            </motion.span>
        </AnimatePresence>
    ) : (
        <span className={css.score}>{value}</span>
    );

const Ticket = ({ side, team, score, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, animated = true, cheat = false, minis = null, lead = false, punched = null }) => {
    const single = setsTotal <= 1;
    const total = setsTotal;
    const lit = single ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, total);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.ticket} ${side === "right" ? css.ticket_right : ""} ${finale ? css[`ticket_${finale}`] : ""} ${lead ? css.ticket_lead : ""}`} style={teamVars(team)}>
            <div className={css.body}>
                <span className={css.body_paper} aria-hidden="true">
                    <span className={css.body_lines} />
                    <span className={css.foil} data-on={onStreak || finale === "won"}>
                        {onStreak || finale === "won" ? <span className={css.foil_band} /> : null}
                    </span>
                </span>
                <span className={css.avatar}>
                    <PemCircle team={team} className={css.avatar_circle} />
                    <HudPick side={side} hud="fortune" />
                    {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
                </span>
                <span className={css.info}>
                    <span className={css.name_row}>
                        {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                        <span className={css.name}>
                            <Fit>{team?.name}</Fit>
                        </span>
                    </span>
                    <span className={css.clovers} aria-hidden="true">
                        {Array.from({ length: total }, (_, i) => (
                            <FortuneClover key={i} lit={i < lit} className={css.set_clover} />
                        ))}
                    </span>
                    <Holes minis={minis} side={side} />
                </span>
                {animated ? <Streak streak={streak} shown={onStreak} /> : onStreak ? (
                    <span className={css.streak} style={{ transform: "rotate(-4deg)" }}>
                        <FortuneClover className={css.streak_clover} />
                        <span className={css.streak_value}>{streak}</span>
                    </span>
                ) : null}
            </div>
            <div className={css.stub}>
                <span className={css.stub_paper} aria-hidden="true" />
                {punched ? <span key={punched} className={css.punch} aria-hidden="true" /> : null}
                <span className={css.score_box}>
                    <Score value={score} animated={animated} />
                </span>
            </div>
            {finale === "won" && animated ? (
                <motion.span className={css.stamp} aria-hidden="true" initial={celebrate ? { opacity: 0, scale: 2.2, rotate: -24 } : false} animate={{ opacity: 1, scale: 1, rotate: side === "left" ? -9 : 9 }} transition={{ duration: 0.4, delay: 0.55, ease: POP }}>
                    Winner
                </motion.span>
            ) : finale === "won" ? (
                <span className={css.stamp} style={{ transform: `rotate(${side === "left" ? -9 : 9}deg)` }} aria-hidden="true">Winner</span>
            ) : null}
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Wheel = ({ centre, animated }) => {
    const lit = Math.round(Math.max(0, Math.min(1, centre.share ?? 0)) * BULB_COUNT);
    const turn = (centre.round ?? 0) * STEP;
    return (
        <div className={`${css.wheel} ${css[`wheel_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
            <span className={css.wheel_rim} aria-hidden="true" />
            <svg className={css.wheel_svg} viewBox="-72 -72 144 144" aria-hidden="true">
                <path d={BULB_TRACK} className={css.bulb_track} />
                {animated
                    ? BULBS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" className={`${css.bulb} ${i < lit ? css.bulb_on : ""}`} />)
                    : lit > 0 ? <path d={dotPath(BULBS.slice(0, lit))} className={css.bulbs_lit} /> : null}
                <g className={animated ? css.disc_live : undefined} style={{ transform: `rotate(${turn}deg)` }}>
                    {WEDGES.map((d, tone) => (
                        <path key={tone} d={d} className={css[`wedge_${tone}`]} />
                    ))}
                    <path d={SPOKES} className={css.spokes} />
                </g>
            </svg>
            <span className={css.pointer} aria-hidden="true" />
            <span className={css.hub}>
                {centre.tone === "gg" ? <motion.span className={css.hub_fill} aria-hidden="true" initial={centre.celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: POP }} /> : null}
                <span className={css.hub_small}>{centre.small}</span>
                <span className={css.hub_big}>
                    <Fit>{centre.big}</Fit>
                </span>
            </span>
        </div>
    );
};

const Confetti = ({ team }) => (
    <span className={css.confetti} style={teamVars(team)} aria-hidden="true">
        {CONFETTI.map((piece, i) => (
            <motion.span key={i} className={css.confetti_piece} data-tone={i % 3} initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.6 }} animate={{ x: piece.x, y: piece.y, rotate: piece.r, opacity: 0, scale: 1 }} transition={{ duration: 1.25, delay: 0.15 + piece.d, ease: [0.12, 0.8, 0.3, 1] }} />
        ))}
    </span>
);

const CueTickets = ({ cue }) => (
    <AnimatePresence>
        {cue ? (
            <motion.div key={cue.key} className={`${css.cue} ${css[`cue_${cue.kind}`] ?? ""}`} style={cue.team ? teamVars(cue.team) : undefined} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.16 } }} transition={{ duration: 0.2 }}>
                <motion.span className={`${css.cue_ticket} ${css.cue_head}`} initial={{ y: -120, rotate: -14, opacity: 0 }} animate={{ y: 0, rotate: -1.4, opacity: 1 }} exit={{ y: 70, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }} transition={{ duration: 0.4, ease: EASE }}>
                    {cue.team ? <PemCircle team={cue.team} className={css.cue_circle} /> : <FortuneClover className={css.cue_clover} />}
                    <span className={css.cue_text}>
                        <Fit>{cue.head}</Fit>
                    </span>
                </motion.span>
                {cue.blocks.map((block, i) => (
                    <motion.span key={i} className={css.cue_ticket} initial={{ y: -120, rotate: 16, opacity: 0 }} animate={{ y: 0, rotate: i ? -2 : 2, opacity: 1 }} exit={{ y: 70, opacity: 0, transition: { duration: 0.28, delay: 0.05 * (i + 1), ease: "easeIn" } }} transition={{ duration: 0.4, delay: 0.1 + i * 0.1, ease: EASE }}>
                        <span className={css.cue_label}>{block.label}</span>
                        <span className={css.cue_value}>
                            <Fit>{block.value}</Fit>
                        </span>
                    </motion.span>
                ))}
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const Table = ({ left, right, centre, alert = false, ot = false, extended = false, roundWon = null, children = null }) => {
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const punched = (side) => (roundWon?.side === side ? roundWon.key : null);
    return (
        <div className={`${css.table} ${ot ? css.table_ot : ""} ${extended ? css.table_extended : ""}`}>
            <span className={css.felt} aria-hidden="true" />
            <span className={`${css.glow} ${alert ? css.glow_on : ""}`} aria-hidden="true" />
            <Ticket {...left} lead={leftScore >= rightScore} punched={punched("left")} />
            <Wheel centre={centre} animated={left.animated !== false} />
            <Ticket {...right} lead={rightScore >= leftScore} punched={punched("right")} />
            {centre.tone === "gg" && centre.celebrate ? <Confetti team={centre.team} /> : null}
            {children}
        </div>
    );
};

const Sign = ({ tag, animated = true, onExtended = null }) => (
    <div className={css.sign_slot}>
        {animated ? (
            <AnimatePresence mode="wait" initial={false}>
                <motion.span key={tag.key} className={`${css.sign} ${css[`sign_${tag.tone}`] ?? ""}`} style={tag.team ? teamVars(tag.team) : undefined} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.14 } }} transition={{ duration: 0.24, ease: EASE }}>
                    {tagLine(tag)}
                </motion.span>
            </AnimatePresence>
        ) : (
            <span className={`${css.sign} ${css[`sign_${tag.tone}`] ?? ""}`} style={tag.team ? teamVars(tag.team) : undefined}>
                {onExtended ? (
                    <button type="button" className={css.er_link} onClick={onExtended} title="Show this round in the Extended Rounds">
                        {tagLine(tag)}
                    </button>
                ) : tagLine(tag)}
            </span>
        )}
    </div>
);

export const FortuneSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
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
                            className={`${css.set} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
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

const Booth = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.booth_wrap}>
        <div className={css.booth}>
            <span className={css.booth_live}>Live</span>
            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={24} /> : <FortuneClover className={css.booth_clover} />}
            <span className={css.booth_event}>
                {eventName}
                <span className={css.booth_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.booth_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </div>
    </div>
);

export function FortuneScorebug(props) {
    const { eventName, eventNumber, stageText, entrance = false, pemType = null, seriesState } = props;
    const m = useBugModel(props);
    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Booth eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="fortune" seriesState={seriesState} />
            <Table left={m.left} right={m.right} centre={m.centre} alert={m.alert} ot={m.ot} extended={m.extended} roundWon={m.roundWon}>
                <CueTickets cue={m.cue} />
            </Table>
            <Sign tag={m.tag} />
            {m.chipsShown ? <FortuneSets live chips={m.chips} bestOf={m.bestOf} extra={<HudInsurance variant="faceoff" hud={css} seriesState={seriesState} />} /> : null}
        </div>
    );
}

export const FortuneRow = (props) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const m = rowModelOf(props, inView);
    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <Table left={m.left} right={m.right} centre={m.centre} alert={m.alert} extended={m.extended} />
                <Sign tag={m.tag} animated={false} onExtended={m.onExtended} />
            </div>
        </div>
    );
};

export const FortuneBoard = (props) => {
    const m = boardModelOf(props);
    return (
        <div className={`${css.hud} ${css.board}`}>
            <Table left={m.left} right={m.right} centre={m.centre} />
        </div>
    );
};

const Balls = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={`${css.hud} ${css.balls}`}>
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
                    className={`${css.ball_slot} ${tile.isNext ? css.ball_next : ""} ${tile.clickable ? css.ball_link : ""} ${tile.isClinch ? css.ball_clinch : ""}`}
                    style={tile.revealed ? teamVars(tile.team) : undefined}
                >
                    <span className={css.ball_label}>{round.label}</span>
                    <span className={css.ball_tray}>
                        {tile.revealed ? (
                            <motion.span className={css.ball} initial={animate ? { y: -46, rotate: -200, opacity: 0 } : false} animate={{ y: 0, rotate: 0, opacity: tile.faded ? 0.4 : 1 }} transition={{ duration: 0.55, ease: [0.3, 1.25, 0.5, 1] }}>
                                <PemCircle team={tile.team} className={css.ball_circle} />
                            </motion.span>
                        ) : (
                            <span className={css.ball_blank}>?</span>
                        )}
                    </span>
                    <span className={css.ball_name}>{tile.revealed ? tile.team?.name : " "}</span>
                    {tile.revealed && round.miniLeft != null && round.miniRight != null ? <span className={css.ball_minis}>{round.miniLeft}:{round.miniRight}</span> : null}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.ball_minis}>Round {round.roundNumber}</span> : null}
                    {tile.isClinch ? <span className={css.ball_tag}>Clinched</span> : null}
                </Slot>
            );
        })}
    </div>
);

export const FortuneErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <Balls {...props} />
    </div>
);

export const FortuneExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const end = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <motion.div className={`${css.er_end} ${side === "right" ? css.er_end_right : ""} ${er.decided ? (er.decided === side ? css.er_end_won : css.er_end_lost) : ""}`} style={teamVars(team)} initial={{ opacity: 0, rotate: side === "left" ? -14 : 14, y: -40 }} animate={{ opacity: 1, rotate: side === "left" ? -2 : 2, y: 0 }} transition={{ duration: 0.55, delay: 0.15, ease: EASE }}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.er_end_circle} />
                </HudPickSpot>
                <span className={css.er_end_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.er_end_score}>
                    <Score value={score} animated />
                </span>
            </motion.div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className={css.er_panel}>
                <Booth eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <div className={css.er_table}>
                    <span className={css.felt} aria-hidden="true" />
                    <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                    <div className={css.er_body}>
                        {end("left")}
                        <Balls rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                        {end("right")}
                    </div>
                    <span className={css.er_still}>Drawn {er.revealedCount} / {er.total}</span>
                </div>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export const FortuneDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <div key={side.side} className={`${css.draw} ${side.side === "right" ? css.draw_right : ""} ${side.good === true ? css.draw_win : side.good === false ? css.draw_loss : ""}`} style={teamVars(side.team)}>
                <motion.span className={css.draw_ball} initial={{ y: -34, rotate: side.side === "left" ? -160 : 160, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.5, ease: [0.3, 1.2, 0.5, 1] }}>
                    <span className={css.draw_value}>{side.value.toFixed(2)}</span>
                </motion.span>
                <span className={css.draw_text}>
                    <span className={css.draw_team}>{side.team?.name}</span>
                    <span className={css.draw_caption}>{lowerFirst(side.caption)}</span>
                </span>
            </div>
        ))}
        <span className={css.draw_mid} data-winner={winner} aria-hidden="true">
            <DuelSign winner={winner} size={18} />
        </span>
    </div>
);

export function FortuneIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone }) {
    const { vh, vw } = useScene();
    const [open, close] = useHudIntro(seriesState, INTRO_MS, onDone);
    const teams = [["left", seriesState.leftTeam], ["right", seriesState.rightTeam]];
    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="fortune-intro" className={`${css.hud} ${css.intro}`} onClick={close} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.3 } }}>
                    <span className={css.intro_rays} aria-hidden="true" />
                    {INTRO_BALLS.map((ball, i) => (
                        <motion.span key={i} className={css.intro_ball} data-tone={i % 3} style={{ left: `${ball.x}%` }} initial={{ y: vh(-12), rotate: 0 }} animate={{ y: vh(112), rotate: 420 }} transition={{ duration: 2.6 + ball.s, delay: ball.d * 3, ease: "linear" }} aria-hidden="true">
                            {i * 3 + 1}
                        </motion.span>
                    ))}
                    <div className={css.intro_stage}>
                        <motion.div className={css.intro_head} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }} transition={{ duration: 0.5, delay: 0.15, ease: EASE }}>
                            <span className={css.intro_event}>
                                {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={54} /> : null}
                                {eventName}
                                <span className={css.booth_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_sub}>
                                {stageText} · Best of {setsToWin * 2 - 1}
                            </span>
                        </motion.div>
                        <div className={css.intro_row}>
                            {teams.map(([side, team], i) => (
                                <motion.div key={side} className={`${css.intro_ticket} ${side === "right" ? css.intro_ticket_right : ""}`} style={teamVars(team)} initial={{ x: side === "left" ? vw(40) : vw(-40), rotate: side === "left" ? 30 : -30, opacity: 0, scale: 0.6 }} animate={{ x: 0, rotate: side === "left" ? -3 : 3, opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 60, transition: { duration: 0.25, ease: "easeIn" } }} transition={{ duration: 0.75, delay: 0.75 + i * 0.16, ease: EASE }}>
                                    <span className={css.intro_stub} aria-hidden="true" />
                                    <HudPickSpot side={side} hud="intro">
                                        <PemCircle team={team} className={css.intro_circle} />
                                    </HudPickSpot>
                                    <span className={css.intro_name}>
                                        <Fit>{team?.name}</Fit>
                                    </span>
                                    <IntroHome team={team} className={css.intro_home} />
                                </motion.div>
                            ))}
                            <motion.div className={css.intro_wheel} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.25 } }} transition={{ duration: 0.6, delay: 0.3, ease: POP }}>
                                <span className={css.wheel_rim} aria-hidden="true" />
                                <svg className={css.wheel_svg} viewBox="-72 -72 144 144" aria-hidden="true">
                                    <path d={BULB_TRACK} className={css.bulbs_lit} />
                                    <motion.g initial={{ rotate: -760 }} animate={{ rotate: 0 }} transition={{ duration: 2.6, delay: 0.3, ease: [0.1, 0.7, 0.2, 1] }}>
                                        <circle r="57" fill="transparent" />
                                        {WEDGES.map((d, tone) => (
                                            <path key={tone} d={d} className={css[`wedge_${tone}`]} />
                                        ))}
                                        <path d={SPOKES} className={css.spokes} />
                                    </motion.g>
                                </svg>
                                <span className={css.pointer} aria-hidden="true" />
                                <span className={css.hub}>
                                    <span className={css.hub_big}>VS</span>
                                </span>
                            </motion.div>
                        </div>
                        <span className={css.intro_track}>
                            <motion.span className={css.intro_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 700) / 1000, delay: 0.5, ease: "linear" }} />
                        </span>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
