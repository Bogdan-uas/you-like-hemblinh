import { useScene } from "../../../../components/FitBox/compact.js";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import { useRef } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Island.module.css";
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
const SUN_TRAVEL = 13;

const STARFISH = "M0 -10C2.6 -9 2.6 -5 3.6 -3.6C5.4 -3.4 9.4 -4.6 9.8 -2.2C9.8 0.4 6 1.4 4.8 2.8C5 4.8 7.6 8 5.6 9.4C3.2 10.2 1.4 6.6 0 5.8C-1.4 6.6 -3.2 10.2 -5.6 9.4C-7.6 8 -5 4.8 -4.8 2.8C-6 1.4 -9.8 0.4 -9.8 -2.2C-9.4 -4.6 -5.4 -3.4 -3.6 -3.6C-2.6 -5 -2.6 -9 0 -10Z";
const SHELL = "M0 25C-9 25 -11 19 -12 17C-26 11 -29 -6 -21 -14C-19 -21 -11 -25 -7 -22C-4 -27 4 -27 7 -22C11 -25 19 -21 21 -14C29 -6 26 11 12 17C11 19 9 25 0 25Z";
const SHELL_RIBS = "M0 18V-23M-4 18L-9 -20M4 18L9 -20M-8 17L-20 -10M8 17L20 -10";
const PALM = "M60 120C58 92 62 66 76 44L82 47C72 70 70 94 72 120ZM79 45C66 26 44 22 26 34C46 34 62 38 79 45ZM79 45C60 38 40 46 32 62C50 52 64 48 79 45ZM79 45C76 24 64 8 46 4C58 16 68 30 79 45ZM79 45C82 22 96 8 114 6C102 18 90 30 79 45ZM79 45C94 28 116 26 132 38C112 38 96 40 79 45ZM79 45C98 40 116 48 124 64C108 54 94 50 79 45Z";
const CREST = "M0 60C18 58 30 46 40 30C50 13 66 4 84 8C98 11 106 22 104 33C101 24 92 19 83 22C73 25 70 36 76 45C80 52 90 58 104 60Z";
const CREST_FOAM = "M14 56C26 50 34 40 41 29C51 13 66 4 84 8C98 11 106 22 104 33C101 24 92 19 83 22C75 25 72 33 74 41";
const CREST_LINE = "M34 60C46 54 52 42 58 33C62 26 67 20 74 17";
const MAX_CRESTS = 5;
const SPRAY = [0, 1, 2, 3];
const DROPS = seededDots(18, 13.71, 41.3).map((dot, i) => ({ x: (i - 8.5) * 24 + dot.x * 0.3, y: -40 - dot.y * 0.95, d: dot.d * 0.5, s: 0.6 + dot.s * 0.6 }));

const Starfish = ({ lit }) => (
    <svg className={`${css.starfish} ${lit ? css.starfish_on : ""}`} viewBox="-12 -12 24 24" aria-hidden="true">
        <path d={STARFISH} />
    </svg>
);

const Bubbles = ({ minis, side }) => {
    if (!minis) return null;
    const { kind, total = 0, lit = 0, results = [], nextIndex = null, opacity = 1 } = minis;
    return (
        <span className={`${css.bubbles} ${side === "right" ? css.bubbles_right : ""}`} style={{ opacity }}>
            {kind === "pens"
                ? getPemPenaltyWindow(results, total).map(({ index, result }) => (
                    <span key={index} className={`${css.pen} ${result === "success" ? css.pen_goal : result === "fail" ? css.pen_miss : ""} ${index === nextIndex ? css.pen_next : ""}`}>
                        {result === "success" ? <FaCheck aria-hidden="true" /> : result === "fail" ? <FaXmark aria-hidden="true" /> : null}
                    </span>
                ))
                : Array.from({ length: total }, (_, i) => (
                    <span key={i} className={css.bubble}>
                        <span className={`${css.bubble_fill} ${i < lit ? css.bubble_on : ""}`} />
                    </span>
                ))}
        </span>
    );
};

const Score = ({ value, animated }) =>
    animated ? (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={value} className={css.score} initial={{ y: 26, scale: 0.7, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: -22, opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.38, ease: POP }}>
                {value}
            </motion.span>
        </AnimatePresence>
    ) : (
        <span className={css.score}>{value}</span>
    );

const CrestMark = ({ className = "" }) => (
    <svg className={className} viewBox="4 0 106 62" aria-hidden="true">
        <path d={CREST_FOAM} className={css.crest_edge} />
        <path d={CREST} className={css.crest_body} />
        <path d={CREST_LINE} className={css.crest_line} />
        <path d={CREST_FOAM} className={css.crest_foam} />
    </svg>
);

const Swell = ({ streak, shown, animated }) => {
    const count = shown ? Math.min(MAX_CRESTS, streak - STREAK_MIN + 1) : 0;
    const crests = Array.from({ length: count }, (_, i) => {
        const face = (
            <span className={css.crest_bob} style={{ animationDelay: `${i * -0.55}s` }}>
                <span className={css.crest_face}>
                    <CrestMark className={css.crest} />
                    {animated && i === count - 1 ? SPRAY.map((n) => <span key={n} className={css.spray} style={{ left: 50 + n * 4, animationDelay: `${n * -0.41}s` }} />) : null}
                </span>
            </span>
        );
        return animated ? (
            <motion.span key={i} className={css.crest_slot} style={{ zIndex: MAX_CRESTS - i }} initial={{ y: 46 }} animate={{ y: 0 }} exit={{ y: 46, transition: { duration: 0.32, ease: "easeIn" } }} transition={{ duration: 0.62, ease: POP }}>
                {face}
            </motion.span>
        ) : (
            <span key={i} className={css.crest_slot} style={{ zIndex: MAX_CRESTS - i }}>
                {face}
            </span>
        );
    });
    return (
        <span className={css.swell} aria-hidden="true">
            {animated ? <AnimatePresence initial={false}>{crests}</AnimatePresence> : crests}
        </span>
    );
};

const StreakChip = ({ streak, animated }) => (
    <span className={css.streak} title={`${streak} rounds in a row`}>
        <CrestMark className={css.streak_mark} />
        {animated ? (
            <motion.span key={streak} className={css.streak_value} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={{ duration: 0.4, ease: POP }}>
                {streak}
            </motion.span>
        ) : (
            <span className={css.streak_value}>{streak}</span>
        )}
    </span>
);

const Surfboard = ({ side, team, score, setsTotal = 0, setsLit = 0, streak = 0, finale = null, result = null, animated = true, cheat = false, minis = null, lead = false, landed = null, edge = false }) => {
    const total = setsTotal;
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, total);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.lane} ${side === "right" ? css.lane_right : ""} ${finale ? css[`lane_${finale}`] : ""} ${lead ? css.lane_lead : ""} ${animated ? css.lane_live : ""}`} style={teamVars(team)}>
            <div className={css.board_shape}>
                <Swell streak={streak} shown={onStreak} animated={animated} />
                <span className={css.deck} aria-hidden="true">
                    <span className={css.deck_nose} />
                    <span className={css.deck_stripe} />
                    <span className={css.deck_line} />
                    {onStreak ? <span className={css.deck_spray} /> : null}
                </span>
                <span className={css.avatar}>
                    <PemCircle team={team} className={css.avatar_circle} />
                    <HudPick side={side} hud="island" />
                    {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
                </span>
                <span className={css.info}>
                    <span className={css.name_row}>
                        {finale === "won" ? <FaCrown className={css.crown} aria-hidden="true" /> : null}
                        <span className={css.name}>
                            <Fit>{team?.name}</Fit>
                        </span>
                    </span>
                    <span className={css.meta}>
                        <span className={css.stars} aria-hidden="true">
                            {Array.from({ length: total }, (_, i) => (
                                <Starfish key={i} lit={i < lit} />
                            ))}
                        </span>
                        {onStreak ? <StreakChip streak={streak} animated={animated} /> : null}
                        {edge ? <span className={css.edge} title="Better record: starts the first round of every set one mini-round up">+1</span> : null}
                    </span>
                </span>
                <span className={css.score_box}>
                    {landed ? <span key={landed} className={css.splash} aria-hidden="true" /> : null}
                    <Score value={score} animated={animated} />
                </span>
                {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
            </div>
            <Bubbles minis={minis} side={side} />
        </div>
    );
};

const Sun = ({ centre, animated }) => {
    const share = centre.round == null ? 1 : Math.max(0, Math.min(1, centre.share ?? 0));
    const y = Math.round((1 - share) * SUN_TRAVEL);
    return (
        <div className={`${css.sun} ${css[`sun_${centre.tone}`] ?? ""}`} style={centre.tone === "gg" ? teamVars(centre.team) : undefined}>
            <span className={`${css.sun_disc} ${animated ? css.sun_live : ""}`} style={{ transform: `translateY(${y}px)` }} aria-hidden="true">
                <span className={css.sun_rays} />
                <span className={css.sun_core} />
                {centre.tone === "gg" ? <motion.span className={css.sun_team} initial={centre.celebrate ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: POP }} /> : null}
            </span>
            <span className={css.sun_text}>
                <span className={css.sun_small}>{centre.small}</span>
                <span className={css.sun_big}>
                    <Fit>{centre.big}</Fit>
                </span>
            </span>
        </div>
    );
};

const Splash = ({ team, side }) => (
    <span className={`${css.gg_splash} ${side === "right" ? css.gg_splash_right : ""}`} style={teamVars(team)} aria-hidden="true">
        {DROPS.map((drop, i) => (
            <motion.span key={i} className={css.gg_drop} data-tone={i % 3} initial={{ x: drop.x * 0.3, y: 10, scale: 0.4, opacity: 1 }} animate={{ x: drop.x, y: drop.y, scale: drop.s, opacity: 0 }} transition={{ duration: 1.1, delay: 0.2 + drop.d, ease: [0.15, 0.75, 0.3, 1] }} />
        ))}
    </span>
);

const BigWave = ({ cue }) => (
    <AnimatePresence>
        {cue ? (
            <motion.div key={cue.key} className={`${css.cue} ${css[`cue_${cue.kind}`] ?? ""}`} style={cue.team ? teamVars(cue.team) : undefined} aria-hidden="true" initial={{ x: "-112%" }} animate={{ x: "0%" }} exit={{ x: "112%", transition: { duration: 0.55, ease: [0.5, 0, 0.75, 0.4] } }} transition={{ duration: 0.5, ease: EASE }}>
                <span className={css.cue_water} />
                <span className={css.cue_foam} />
                <span className={`${css.cue_foam} ${css.cue_foam_back}`} />
                <span className={css.cue_body}>
                    <motion.span className={css.cue_head} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.3, ease: EASE }}>
                        {cue.team ? <PemCircle team={cue.team} className={css.cue_circle} /> : <Starfish lit />}
                        <span className={css.cue_text}>
                            <Fit>{cue.head}</Fit>
                        </span>
                    </motion.span>
                    {cue.blocks.map((block, i) => (
                        <motion.span key={i} className={css.cue_block} initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, delay: 0.38 + i * 0.1, ease: POP }}>
                            <span className={css.cue_label}>{block.label}</span>
                            <span className={css.cue_value}>
                                <Fit>{block.value}</Fit>
                            </span>
                        </motion.span>
                    ))}
                </span>
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const Beach = ({ left, right, centre, winnerSide = null, alert = false, ot = false, extended = false, roundWon = null, edge = null, children = null }) => {
    const animated = left.animated !== false;
    const leftScore = Number(left.score) || 0;
    const rightScore = Number(right.score) || 0;
    const landed = (side) => (roundWon?.side === side ? roundWon.key : null);
    return (
        <div className={`${css.beach} ${ot ? css.beach_ot : ""} ${extended ? css.beach_extended : ""}`}>
            <div className={css.scene}>
                <span className={css.sky} aria-hidden="true" />
                <span className={`${css.palms}`} aria-hidden="true">
                    <svg viewBox="0 0 160 120">
                        <path d={PALM} />
                    </svg>
                    <svg viewBox="0 0 160 120">
                        <path d={PALM} />
                    </svg>
                </span>
                <span className={`${css.wave} ${css.wave_back} ${animated ? css.wave_live : ""}`} aria-hidden="true" />
                <div className={css.lanes}>
                    <Surfboard {...left} lead={leftScore >= rightScore} landed={landed("left")} edge={edge === "left"} />
                    <Sun centre={centre} animated={animated} />
                    <Surfboard {...right} lead={rightScore >= leftScore} landed={landed("right")} edge={edge === "right"} />
                </div>
                <span className={`${css.wave} ${css.wave_front} ${animated ? css.wave_live : ""}`} aria-hidden="true" />
                {children}
            </div>
            <span className={`${css.frame} ${alert ? css.frame_alert : ""}`} aria-hidden="true" />
            {centre.tone === "gg" && centre.celebrate && winnerSide ? <Splash team={centre.team} side={winnerSide} /> : null}
        </div>
    );
};

const Plank = ({ tag, animated = true, onExtended = null }) => {
    const className = `${css.plank} ${css[`plank_${tag.tone}`] ?? ""}`;
    return (
        <div className={css.plank_slot}>
            {animated ? (
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={tag.key} className={className} style={tag.team ? teamVars(tag.team) : undefined} initial={{ opacity: 0, y: -9, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.13 } }} transition={{ duration: 0.26, ease: EASE }}>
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
        </div>
    );
};

export const IslandSets = ({ chips, bestOf, selectedIndex = null, onSelect = null, extra = null, live = false }) => {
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

const Shack = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.shack_wrap}>
        <div className={css.shack}>
            <span className={css.shack_live}>Live</span>
            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={28} /> : null}
            <span className={css.shack_event}>
                {eventName}
                <span className={css.shack_number}>{eventNumber}</span>
            </span>
            {stageText ? (
                <span className={css.shack_stage}>
                    <FitText>{stageText}</FitText>
                </span>
            ) : null}
        </div>
    </div>
);

export function IslandScorebug(props) {
    const { eventName, eventNumber, stageText, entrance = false, pemType = null, seriesState } = props;
    const m = useBugModel(props);
    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <Shack eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
            <LiveCondition hud="island" seriesState={seriesState} />
            <Beach left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} alert={m.alert} ot={m.ot} extended={m.extended} roundWon={m.roundWon} edge={seriesState.setEdge ?? null}>
                <BigWave cue={m.cue} />
            </Beach>
            <Plank tag={m.tag} />
            {m.chipsShown ? <IslandSets live chips={m.chips} bestOf={m.bestOf} extra={<HudInsurance variant="faceoff" hud={css} seriesState={seriesState} />} /> : null}
        </div>
    );
}

export const IslandRow = (props) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const m = rowModelOf(props, inView);
    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <Beach left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} alert={m.alert} extended={m.extended} edge={props.edge ?? null} />
                <Plank tag={m.tag} animated={false} onExtended={m.onExtended} />
            </div>
        </div>
    );
};

export const IslandBoard = (props) => {
    const m = boardModelOf(props);
    return (
        <div className={`${css.hud} ${css.mini}`}>
            <Beach left={m.left} right={m.right} centre={m.centre} winnerSide={m.winnerSide} edge={props.edge ?? null} />
        </div>
    );
};

const Shells = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={`${css.hud} ${css.shells}`}>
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
                    className={`${css.shell_slot} ${tile.isNext ? css.shell_next : ""} ${tile.clickable ? css.shell_link : ""} ${tile.isClinch ? css.shell_clinch : ""}`}
                    style={tile.revealed ? teamVars(tile.team) : undefined}
                >
                    <span className={css.shell_label}>{round.label}</span>
                    <span className={css.shell_box} style={{ opacity: tile.faded ? 0.45 : 1 }}>
                        <svg className={css.shell} viewBox="-32 -30 64 60" aria-hidden="true">
                            <path d={SHELL} className={css.shell_body} />
                            <path d={SHELL_RIBS} className={css.shell_ribs} />
                        </svg>
                        {tile.revealed ? (
                            <motion.span className={css.pearl} initial={animate ? { y: 16, scale: 0.2, opacity: 0 } : false} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: POP }}>
                                <PemCircle team={tile.team} className={css.pearl_circle} />
                            </motion.span>
                        ) : (
                            <span className={css.shell_unknown}>?</span>
                        )}
                    </span>
                    <span className={css.shell_name}>{tile.revealed ? tile.team?.name : " "}</span>
                    {tile.revealed && round.miniLeft != null && round.miniRight != null ? <span className={css.shell_minis}>{round.miniLeft}:{round.miniRight}</span> : null}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.shell_minis}>Round {round.roundNumber}</span> : null}
                    {tile.isClinch ? <span className={css.shell_tag}>Clinched</span> : null}
                </Slot>
            );
        })}
    </div>
);

export const IslandErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <Shells {...props} />
    </div>
);

export const IslandExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const towel = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <motion.div className={`${css.towel} ${er.decided ? (er.decided === side ? css.towel_won : css.towel_lost) : ""}`} style={teamVars(team)} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2, ease: EASE }}>
                <HudPickSpot side={side}>
                    <PemCircle team={team} className={css.towel_circle} />
                </HudPickSpot>
                <span className={css.towel_name}>
                    <Fit>{team?.name}</Fit>
                </span>
                <span className={css.towel_score}>
                    <Score value={score} animated />
                </span>
            </motion.div>
        );
    };
    return (
        <motion.div className={`${css.hud} ${css.er_overlay}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <span className={`${css.wave} ${css.er_sea} ${css.wave_live}`} aria-hidden="true" />
            <div className={css.er_panel}>
                <Shack eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <span className={css.er_note}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                <div className={css.er_body}>
                    {towel("left")}
                    <div className={css.er_sand}>
                        <Shells rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                    </div>
                    {towel("right")}
                </div>
                <span className={css.er_note}>Opened {er.revealedCount} of {er.total}</span>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export const IslandDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <div key={side.side} className={`${css.banner} ${side.side === "right" ? css.banner_right : ""} ${side.good === true ? css.banner_win : side.good === false ? css.banner_loss : ""}`} style={teamVars(side.team)}>
                <span className={css.pole} aria-hidden="true" />
                <motion.span className={css.cloth} initial={{ y: 30, opacity: 0 }} animate={{ y: side.good === true ? 0 : side.good === false ? 9 : 4, opacity: 1 }} transition={{ duration: 0.5, ease: POP }}>
                    <span className={css.banner_value}>{side.value.toFixed(2)}</span>
                    <span className={css.banner_text}>
                        <span className={css.banner_team}>{side.team?.name}</span>
                        <span className={css.banner_caption}>{lowerFirst(side.caption)}</span>
                    </span>
                </motion.span>
            </div>
        ))}
        <span className={css.dune} aria-hidden="true" />
        <span className={css.banner_mid} data-winner={winner} aria-hidden="true">
            <DuelSign winner={winner} size={18} />
        </span>
    </div>
);

export function IslandIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone }) {
    const { vh } = useScene();
    const [open, close] = useHudIntro(seriesState, INTRO_MS, onDone);
    const teams = [["left", seriesState.leftTeam], ["right", seriesState.rightTeam]];
    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="island-intro" className={`${css.hud} ${css.intro}`} onClick={close} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.3 } }}>
                    <motion.span className={css.intro_sun} initial={{ y: vh(34) }} animate={{ y: 0 }} transition={{ duration: 2.6, ease: [0.16, 0.8, 0.3, 1] }} aria-hidden="true" />
                    <span className={`${css.wave} ${css.intro_sea_back} ${css.wave_live}`} aria-hidden="true" />
                    <span className={`${css.wave} ${css.intro_sea_front} ${css.wave_live}`} aria-hidden="true" />
                    {["left", "right"].map((side) => (
                        <motion.svg key={side} className={`${css.intro_palm} ${side === "right" ? css.intro_palm_right : ""}`} viewBox="0 0 160 120" initial={{ rotate: side === "left" ? -10 : 10, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.15, ease: EASE }} aria-hidden="true">
                            <path d={PALM} />
                        </motion.svg>
                    ))}
                    <span className={css.intro_sand} aria-hidden="true" />
                    <motion.div className={css.intro_head} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }} transition={{ duration: 0.5, delay: 0.3, ease: EASE }}>
                        <span className={css.intro_event}>
                            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={60} /> : null}
                            {eventName}
                            <span className={css.shack_number}>{eventNumber}</span>
                        </span>
                        <span className={css.intro_sub}>
                            {stageText} · Best of {setsToWin * 2 - 1}
                        </span>
                    </motion.div>
                    <div className={css.intro_teams}>
                        {teams.map(([side, team], i) => (
                            <motion.div key={side} className={css.intro_board} style={{ ...teamVars(team), transformOrigin: "50% 100%" }} initial={{ y: vh(70), rotate: side === "left" ? -26 : 26 }} animate={{ y: 0, rotate: side === "left" ? -5 : 5 }} exit={{ y: 120, opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }} transition={{ duration: 0.85, delay: 0.7 + i * 0.16, ease: [0.25, 1.15, 0.4, 1] }}>
                                <span className={css.intro_stripe} aria-hidden="true" />
                                <HudPickSpot side={side} hud="intro">
                                    <PemCircle team={team} className={css.intro_circle} />
                                </HudPickSpot>
                                <span className={css.intro_name}>
                                    <Fit>{team?.name}</Fit>
                                </span>
                                <IntroHome team={team} className={css.intro_home} />
                            </motion.div>
                        ))}
                        <motion.span className={css.intro_vs} initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.45, delay: 1.5, ease: POP }}>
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
