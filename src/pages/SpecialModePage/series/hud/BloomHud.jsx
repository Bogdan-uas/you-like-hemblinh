import { useRef } from "react";
import { HudPick, HudPickSpot } from "../../components/HudPick.jsx";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useInView } from "framer-motion";
import { FaCrown } from "react-icons/fa";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useSetMotion } from "./useSetMotion.js";
import css from "./Bloom.module.css";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import base from "../../SpecialModePage.module.css";
import { PemCircle } from "./PemParts.jsx";
import { Fit } from "./PbsHud.jsx";
import { HudTrophy } from "./HudTrophies.jsx";
import { getPemPenaltyWindow } from "./pemHud.js";
import { DuelSign } from "./DuelSign.jsx";
import { ER_TO_WIN, OT_ROUNDS, REGULATION_ROUNDS, erStateOf, seededDots } from "./hudFlow.js";
import { EASE, POP, STREAK_MIN, boardModelOf, erTileOf, lowerFirst, rowModelOf, tagLine, teamVars, useBugModel, useHudIntro } from "./hudKit.js";
import { trShort } from "../../../../i18n/translate.js";

const INTRO_MS = 4600;
const MAX_FIREFLIES = 12;
const HALF = REGULATION_ROUNDS / 2;
const SHOTS = 5;

const round2 = (v) => Math.round(v * 100) / 100;
const turn = (x, y, deg) => {
    const a = (deg * Math.PI) / 180;
    return `${round2(x * Math.cos(a) - y * Math.sin(a))} ${round2(x * Math.sin(a) + y * Math.cos(a))}`;
};
const fan = (count, edge) => Array.from({ length: count }, (_, i) => round2(-edge + (i * edge * 2) / (count - 1)));

const petalSpec = (from, to, width) => {
    const w = round2(width / 0.75);
    const low = round2(from + (to - from) * 0.2);
    const high = round2(from + (to - from) * 0.66);
    const at = (deg) => {
        const p = (x, y) => turn(x, y, deg);
        return `M${p(0, -from)}C${p(-w, -low)} ${p(-w, -high)} ${p(0, -to)}C${p(w, -high)} ${p(w, -low)} ${p(0, -from)}Z`;
    };
    return {
        at,
        full: at(0),
        light: `M0 ${-from}C${-w} ${-low} ${-w} ${-high} 0 ${-to}Z`,
        dark: `M0 ${-from}C${w} ${-low} ${w} ${-high} 0 ${-to}Z`,
    };
};

const BACK = petalSpec(56, 138, 17);
const FRONT = petalSpec(44, 101, 14);
const WIDE = petalSpec(46, 130, 30);
const SHOT = petalSpec(46, 124, 18);
const AURA = petalSpec(60, 152, 15);
const SEPAL = petalSpec(50, 140, 12);

const BACK_ANGLES = fan(HALF, 84);
const FRONT_ANGLES = fan(HALF, 78);
const WIDE_ANGLES = fan(OT_ROUNDS, 72);
const AURA_ANGLES = fan(13, 84);
const SEPAL_ANGLES = fan(OT_ROUNDS + 1, 86);
const SHOT_ANGLES = Array.from({ length: SHOTS }, (_, i) => 84 - i * 17);
const socketsOf = (spec, angles) => angles.map(spec.at).join("");
const SOCKETS = {
    back: socketsOf(BACK, BACK_ANGLES),
    front: socketsOf(FRONT, FRONT_ANGLES),
    wide: socketsOf(WIDE, WIDE_ANGLES),
    shots: socketsOf(SHOT, SHOT_ANGLES.flatMap((angle) => [-angle, angle])),
    sepals: socketsOf(SEPAL, SEPAL_ANGLES),
};
const AURA_PATH = socketsOf(AURA, AURA_ANGLES);
const SEEDS = Array.from({ length: 24 }, (_, i) => `M${turn(0, -42, i * 15)}h0`).join("");

const FLY_SPOTS = [[20, 34], [46, 6], [88, -6], [124, 10], [28, 84], [108, 92], [64, -14], [8, 58], [132, 70], [156, -8], [74, 106], [186, 6]].map(([x, y]) => [round2(x * 0.93), round2(y * 0.8)]);
const STARS = seededDots(34, 7.31, 19.77).map(({ x, y }) => `M${round2(x * 9.6)} ${round2(y * 1.3 + 8)}h0`).join("");
const HILLS_FAR = "M0 100V62C70 40 120 54 180 44C250 30 300 58 372 52C450 46 500 22 572 34C640 46 690 60 752 46C830 30 890 48 960 40V100Z";
const HILLS_NEAR = "M0 100V78C90 62 150 82 236 74C330 64 380 84 470 82C560 80 620 66 710 76C800 86 870 64 960 72V100Z";
const DRIFT = seededDots(22, 11.17, 47.31).map((dot, i) => {
    const angle = (-168 + (i * 156) / 21) * (Math.PI / 180);
    const far = 170 + dot.x * 2.4;
    return { x: Math.cos(angle) * far * 1.5, y: Math.sin(angle) * far * 0.5, r: 90 + dot.y * 5, d: dot.d * 0.5, s: 0.7 + dot.s * 0.4 };
});
const INTRO_FLIES = seededDots(22, 5.91, 37.13);
const COVER = [[petalSpec(60, 660, 74), fan(13, 90)], [petalSpec(50, 452, 62), fan(10, 82)], [petalSpec(40, 272, 46), fan(9, 86)]].map(([spec, angles]) => ({ spec, angles: [...angles].sort((a, b) => Math.abs(b) - Math.abs(a)) }));

const winnersOf = ({ wins = 0, losses = 0, log = [], prefix = null }) => {
    const total = wins + losses;
    const found = Array(total).fill(null);
    for (const entry of log ?? []) {
        if (!entry?.winner || (prefix && !String(entry.key).startsWith(prefix))) continue;
        const spot = (entry.scoreLeft ?? 0) + (entry.scoreRight ?? 0) - 1;
        if (spot >= 0 && spot < total) found[spot] = entry.winner;
    }
    let left = wins - found.filter((side) => side === "left").length;
    return found.map((side) => {
        if (side) return side;
        left -= 1;
        return left >= 0 ? "left" : "right";
    });
};

const bloomOf = ({ wins, losses, block = 0, log, prefix }) => {
    const winners = winnersOf({ wins, losses, log, prefix });
    if (!block) return { mode: "rounds", winners: winners.slice(0, REGULATION_ROUNDS) };
    const start = REGULATION_ROUNDS + (block - 1) * OT_ROUNDS;
    return { mode: "ot", block, winners: winners.slice(start, start + OT_ROUNDS) };
};

const blockOf = (played) => (played > REGULATION_ROUNDS ? Math.ceil((played - REGULATION_ROUNDS) / OT_ROUNDS) : 0);

const shotsOf = (leftResults, rightResults) => {
    const taken = Math.max(1, leftResults?.length ?? 0, rightResults?.length ?? 0);
    const start = Math.floor((taken - 1) / SHOTS) * SHOTS;
    const pick = (results) => Array.from({ length: SHOTS }, (_, i) => results?.[start + i] ?? null);
    return { mode: "pens", start, left: pick(leftResults), right: pick(rightResults) };
};

const liveBloomOf = (board, log) =>
    board.tiebreakerPhase === "penalties"
        ? shotsOf(board.penaltyLeftResults, board.penaltyRightResults)
        : bloomOf({
            wins: board.roundWins ?? 0,
            losses: board.roundLosses ?? 0,
            block: board.isOvertime ? Math.max(1, board.overtimeBlock ?? 1) : 0,
            log,
            prefix: `s${board.setNumber}-`,
        });

const petalsOf = (bloom) => {
    if (bloom.mode === "pens") {
        return ["left", "right"].flatMap((side) =>
            bloom[side]
                .map((result, i) => (result ? { key: `${side}-${i}`, side, spec: SHOT, angle: side === "left" ? -SHOT_ANGLES[i] : SHOT_ANGLES[i], miss: result !== "success" } : null))
                .filter(Boolean),
        );
    }
    if (bloom.mode === "tally") {
        const spots = fan(Math.max(2, bloom.left + bloom.right), 72);
        return Array.from({ length: bloom.left + bloom.right }, (_, i) => ({ key: i, side: i < bloom.left ? "left" : "right", spec: WIDE, angle: spots[i] }));
    }
    return bloom.winners.map((side, i) => {
        if (bloom.mode === "ot") return { key: `o${i}`, side, spec: WIDE, angle: WIDE_ANGLES[i] };
        return i < HALF ? { key: `a${i}`, side, spec: BACK, angle: BACK_ANGLES[i] } : { key: `b${i}`, side, spec: FRONT, angle: FRONT_ANGLES[i - HALF], front: true };
    });
};

const nextOf = (bloom) => {
    const count = bloom.winners?.length ?? 0;
    if (bloom.mode === "ot") return count < OT_ROUNDS ? { spec: WIDE, angle: WIDE_ANGLES[count] } : null;
    if (bloom.mode !== "rounds" || count >= REGULATION_ROUNDS) return null;
    return count < HALF ? { spec: BACK, angle: BACK_ANGLES[count] } : { spec: FRONT, angle: FRONT_ANGLES[count - HALF] };
};

const inwards = (a, b) => Math.abs(b.angle) - Math.abs(a.angle);

const Petal = ({ petal, pop = false, delay = 0, newest = false }) => (
    <g transform={`rotate(${petal.angle})`} className={`${petal.miss ? css.petal_miss : css[`petal_${petal.side}`]} ${newest ? css.petal_newest : ""}`}>
        <g className={pop ? css.petal_pop : undefined} style={pop && delay ? { animationDelay: `${delay}s` } : undefined}>
            <path d={petal.spec.light} className={css.petal_light} />
            <path d={petal.spec.dark} className={css.petal_dark} />
            <path d={petal.spec.full} className={css.petal_edge} />
        </g>
    </g>
);

const Next = ({ spot }) => (spot ? <path d={spot.spec.at(spot.angle)} className={css.next} /> : null);

const Lotus = ({ bloom, centre, left, right, animated = true, playing = false, reflect = false }) => {
    const petals = petalsOf(bloom);
    const mountedRef = useRef(null);
    if (mountedRef.current === null) mountedRef.current = petals.length;
    const next = playing ? nextOf(bloom) : null;
    const rounds = bloom.mode === "rounds";
    const frontOpen = rounds && bloom.winners.length >= HALF;
    const gg = centre.tone === "gg";
    const newest = petals[petals.length - 1];
    const draw = (list) =>
        [...list].sort(inwards).map((petal) => {
            const order = petals.indexOf(petal);
            return <Petal key={`${petal.key}-${petal.side}`} petal={petal} pop={animated} delay={order < mountedRef.current ? order * 0.025 : 0} newest={!gg && !animated && bloom.mode !== "pens" && petal === newest} />;
        });

    return (
        <div className={`${css.lotus} ${css[`lotus_${centre.tone}`] ?? ""}`} style={{ "--left": left.team?.color ?? "#8b909e", "--right": right.team?.color ?? "#8b909e", ...(gg ? teamVars(centre.team) : {}) }}>
            <svg className={css.lotus_svg} viewBox="-158 -156 316 226" aria-hidden="true">
                {reflect ? (
                    <g transform="scale(1 -0.44)" className={css.reflection}>
                        <path d={rounds ? SOCKETS.back : SOCKETS.sepals} className={css.reflection_sockets} />
                        {["left", "right"].map((side) => (
                            <path key={side} d={petals.filter((petal) => petal.side === side && !petal.miss).map((petal) => petal.spec.at(petal.angle)).join("")} className={css[`reflection_${side}`]} />
                        ))}
                    </g>
                ) : null}
                {gg && centre.team ? (
                    centre.celebrate && animated ? (
                        AURA_ANGLES.map((angle, i) => (
                            <g key={angle} transform={`rotate(${angle})`}>
                                <path d={AURA.full} className={`${css.aura} ${css.aura_open}`} style={{ animationDelay: `${0.1 + Math.abs(i - 6) * 0.06}s` }} />
                            </g>
                        ))
                    ) : (
                        <path d={AURA_PATH} className={css.aura} />
                    )
                ) : null}
                {rounds ? (
                    <>
                        <path d={SOCKETS.back} className={css.sockets} />
                        {draw(petals.filter((petal) => !petal.front))}
                        {frontOpen ? null : <Next spot={next} />}
                        <g className={`${css.front} ${frontOpen ? css.front_open : ""}`}>
                            <path d={SOCKETS.front} className={css.sockets_front} />
                            {draw(petals.filter((petal) => petal.front))}
                            {frontOpen ? <Next spot={next} /> : null}
                        </g>
                    </>
                ) : (
                    <g key={`${bloom.mode}-${bloom.block ?? bloom.start ?? 0}`}>
                        {bloom.mode === "pens" ? null : <path d={SOCKETS.sepals} className={css.sepals} />}
                        {bloom.mode === "tally" ? null : <path d={bloom.mode === "pens" ? SOCKETS.shots : SOCKETS.wide} className={css.sockets} />}
                        {draw(petals)}
                        <Next spot={next} />
                    </g>
                )}
                <circle r="46" className={css.pod} />
                <path d={SEEDS} className={css.seeds} />
            </svg>
            <span className={css.pod_text}>
                <span className={css.pod_small}>{centre.small}</span>
                <span className={css.pod_big}>
                    <Fit>{centre.big}</Fit>
                </span>
            </span>
        </div>
    );
};

const Firefly = ({ spot, side, i, animated }) => {
    const style = { [side]: spot[0], top: spot[1] };
    const glow = <span className={animated ? `${css.fly} ${css.fly_live}` : css.fly} style={animated ? { animationDuration: `${2.6 + (i % 5) * 0.45}s`, animationDelay: `${-i * 0.7}s` } : undefined} />;
    return animated ? (
        <motion.span className={css.fly_spot} style={style} initial={{ x: side === "left" ? 260 - spot[0] : spot[0] - 260, y: -60, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0, transition: { duration: 0.4, delay: (i % 4) * 0.05 } }} transition={{ duration: 0.9, delay: (i % 6) * 0.05, ease: EASE }}>
            {glow}
        </motion.span>
    ) : (
        <span className={css.fly_spot} style={style}>{glow}</span>
    );
};

const Fireflies = ({ streak, side, shown, animated }) => {
    const flies = shown ? FLY_SPOTS.slice(0, Math.min(streak, MAX_FIREFLIES)).map((spot, i) => <Firefly key={i} spot={spot} side={side} i={i} animated={animated} />) : [];
    const chip = `${streak} in a row`;
    return (
        <span className={css.flies}>
            {animated ? <AnimatePresence>{flies}</AnimatePresence> : flies}
            {animated ? (
                <AnimatePresence>
                    {shown ? (
                        <motion.span key="chip" className={css.streak} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6, transition: { duration: 0.2 } }} transition={{ duration: 0.4, delay: 0.3, ease: EASE }}>
                            {chip}
                        </motion.span>
                    ) : null}
                </AnimatePresence>
            ) : shown ? <span className={css.streak}>{chip}</span> : null}
        </span>
    );
};

const Shot = ({ result, next }) => (
    <span className={`${css.shot} ${result === "success" ? css.shot_goal : result === "fail" ? css.shot_miss : ""} ${next ? css.shot_next : ""}`}>
        {result === "success" ? <FaCheck aria-hidden="true" /> : result === "fail" ? <FaXmark aria-hidden="true" /> : null}
    </span>
);

const Drops = ({ minis }) => {
    if (!minis) return null;
    const { kind, total = 0, lit = 0, results = [], nextIndex = null, opacity = 1 } = minis;
    return (
        <span className={`${css.drops} ${total > 5 ? css.drops_many : ""}`} style={{ opacity }}>
            {kind === "pens"
                ? getPemPenaltyWindow(results, total).map(({ index, result }) => <Shot key={index} result={result} next={index === nextIndex} />)
                : Array.from({ length: total }, (_, i) => (
                    <span key={i} className={css.drop}>
                        <span className={`${css.drop_fill} ${i < lit ? css.drop_on : ""}`} />
                    </span>
                ))}
        </span>
    );
};

const Score = ({ value, animated }) =>
    animated ? (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={value} className={css.score} initial={{ y: "55%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: "-55%", opacity: 0, transition: { duration: 0.18 } }} transition={{ duration: 0.42, ease: EASE }}>
                {value}
            </motion.span>
        </AnimatePresence>
    ) : (
        <span className={css.score}>{value}</span>
    );

const Seal = ({ lit }) => (
    <svg className={`${css.seal} ${lit ? css.seal_on : ""}`} viewBox="-14 -15 28 18" aria-hidden="true">
        {[-58, 58, -29, 29, 0].map((angle) => (
            <path key={angle} d="M0 1C-4.4-3-4.2-9.4 0-14C4.2-9.4 4.4-3 0 1Z" transform={`rotate(${angle})`} />
        ))}
    </svg>
);

const WING = "M4 58C34 25 96 6 164 6H322C334 40 334 76 322 110H164C96 110 34 91 4 58Z";
const WING_LINE = "M15 58C43 31 101 13 165 13H316C326 43 326 73 316 103H165C101 103 43 85 15 58Z";

const Wing = ({ side, team, score, setsTotal = 0, setsLit = 0, streak = 0, finale = null, celebrate = false, result = null, animated = true, cheat = false, minis = null }) => {
    const lit = setsTotal <= 1 ? (finale === "won" || result === "won" ? 1 : 0) : Math.min(setsLit, setsTotal);
    const onStreak = streak >= STREAK_MIN && !finale;
    return (
        <div className={`${css.wing} ${side === "right" ? css.wing_right : ""} ${finale ? css[`wing_${finale}`] : ""}`} style={teamVars(team)}>
            <span className={css.lacquer} aria-hidden="true">
                <span className={css.lacquer_fill} />
                {finale === "won" && celebrate && animated ? <span className={css.sheen} /> : null}
            </span>
            <svg className={css.wing_lines} viewBox="0 0 336 116" preserveAspectRatio="none" aria-hidden="true">
                <path d={WING} className={css.wing_edge} />
                <path d={WING_LINE} className={css.wing_inlay} />
            </svg>
            <span className={css.avatar}>
                <PemCircle team={team} className={css.avatar_circle} />
                <HudPick side={side} hud="bloom" />
                {finale === "won" && celebrate && animated ? <span className={css.crown_ring} aria-hidden="true" /> : null}
                {finale === "won" ? <FaCrown className={`${css.crown} ${celebrate && animated ? css.crown_drop : ""}`} aria-hidden="true" /> : null}
                {result ? <span className={`${css.result} ${css[`result_${result}`]}`}>{result === "won" ? <FaCheck aria-hidden="true" /> : <FaXmark aria-hidden="true" />}</span> : null}
            </span>
            <span className={css.info}>
                {setsTotal > 0 ? (
                    <span className={css.seals} aria-hidden="true">
                        {Array.from({ length: setsTotal }, (_, i) => (
                            <Seal key={i} lit={i < lit} />
                        ))}
                    </span>
                ) : null}
                <span className={css.name_row}>
                    <span className={css.name}>
                        <Fit>{team?.name}</Fit>
                    </span>
                </span>
                <Drops minis={minis} />
            </span>
            <span className={css.score_box}>
                <Score value={score} animated={animated} />
            </span>
            <Fireflies streak={streak} side={side} shown={onStreak} animated={animated} />
            {cheat ? <span className={`${base.cheat_indicator} ${css.cheat}`} aria-hidden="true" /> : null}
        </div>
    );
};

const Night = ({ live = false, alert = false }) => (
    <span className={css.night} aria-hidden="true">
        <svg className={css.stars} viewBox="0 0 960 150" preserveAspectRatio="none">
            <path d={STARS} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={css.moon} />
        <span className={`${css.moon_alert} ${alert ? css.moon_alert_on : ""}`} />
        <svg className={css.hills} viewBox="0 0 960 100" preserveAspectRatio="none">
            <path d={HILLS_FAR} className={css.hill_far} />
            <path d={HILLS_NEAR} className={css.hill_near} />
        </svg>
        <span className={css.water}>
            <span className={`${css.shimmer} ${live ? css.shimmer_live : ""}`} />
            <span className={`${css.shimmer} ${css.shimmer_two} ${live ? css.shimmer_back : ""}`} />
        </span>
    </span>
);

const Ripples = ({ won, team }) => (
    <span className={css.ripples} style={teamVars(team)} aria-hidden="true">
        {won ? [0, 1, 2].map((i) => <span key={`${won.key}-${i}`} className={css.ripple} style={{ animationDelay: `${i * 0.18}s` }} />) : null}
    </span>
);

const PetalStorm = ({ team }) => (
    <span className={css.storm} style={teamVars(team)} aria-hidden="true">
        {DRIFT.map((petal, i) => (
            <motion.span key={i} className={css.storm_petal} data-tone={i % 3} initial={{ x: 0, y: 0, rotate: 0, scale: 0.2, opacity: 0 }} animate={{ x: [0, petal.x * 0.7, petal.x], y: [0, petal.y, petal.y + 70], rotate: petal.r, scale: petal.s, opacity: [0, 1, 0] }} transition={{ duration: 2.4, delay: 0.35 + petal.d, times: [0, 0.45, 1], ease: "easeOut" }} />
        ))}
    </span>
);

const CoverRow = ({ row, i }) => (
    <motion.svg className={css.cover_row} data-row={i} viewBox="-480 -330 960 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true" initial={{ scale: 0.1 }} animate={{ scale: 1 }} exit={{ scale: 0.1, opacity: 0, transition: { duration: 0.52, delay: 0.06 + i * 0.05, ease: [0.5, 0, 0.75, 0.35], opacity: { duration: 0.16, delay: 0.42 + i * 0.05 } } }} transition={{ duration: 0.46, delay: i * 0.05, ease: EASE }}>
        {row.angles.map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
                <path d={row.spec.light} className={css.cover_light} />
                <path d={row.spec.dark} className={css.cover_fill} />
                <path d={row.spec.full} className={css.cover_line} />
            </g>
        ))}
    </motion.svg>
);

const CueCover = ({ cue }) => (
    <AnimatePresence>
        {cue ? (
            <motion.div key={cue.key} className={css.cue} style={cue.team ? teamVars(cue.team) : { "--team-color": "#a3225f" }} aria-hidden="true" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0.99, transition: { duration: 0.7 } }}>
                <motion.span className={css.cue_back} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.2, delay: 0.24 }} />
                {COVER.map((row, i) => (
                    <CoverRow key={i} row={row} i={i} />
                ))}
                <motion.div className={css.cue_plate} initial={{ opacity: 0, scale: 0.86 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }} transition={{ duration: 0.36, delay: 0.3, ease: EASE }}>
                    <span className={css.cue_head}>
                        {cue.team ? <PemCircle team={cue.team} className={css.cue_circle} /> : null}
                        <span className={css.cue_text}>
                            <Fit>{cue.head}</Fit>
                        </span>
                    </span>
                    <span className={css.cue_blocks}>
                        {cue.blocks.map((block, i) => (
                            <motion.span key={i} className={css.cue_block} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, delay: 0.44 + i * 0.1, ease: EASE }}>
                                <span className={css.cue_label}>{block.label}</span>
                                <span className={css.cue_value}>
                                    <Fit>{block.value}</Fit>
                                </span>
                            </motion.span>
                        ))}
                    </span>
                </motion.div>
            </motion.div>
        ) : null}
    </AnimatePresence>
);

const Tag = ({ tag, animated = true, onExtended = null }) => {
    const look = `${css.tag} ${css[`tag_${tag.tone}`] ?? ""}`;
    const style = tag.team ? teamVars(tag.team) : undefined;
    return (
        <div className={css.tag_slot}>
            {animated ? (
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={tag.key} className={look} style={style} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.14 } }} transition={{ duration: 0.26, ease: EASE }}>
                        {tagLine(tag)}
                    </motion.span>
                </AnimatePresence>
            ) : (
                <span className={look} style={style}>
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

const Pad = ({ chip, i = 0, selectedIndex = null, onSelect = null, fresh = undefined }) => {
    const Slot = onSelect ? "button" : "span";
    const selected = selectedIndex === i;
    return (
        <Slot
            data-chip
            data-fresh={fresh}
            type={onSelect ? "button" : undefined}
            disabled={onSelect ? selected : undefined}
            onClick={onSelect ? () => onSelect(i) : undefined}
            className={`${css.set} ${css.pad} ${css[`set_${chip.status}`] ?? ""} ${selected ? css.set_selected : ""}`}
            style={chip.winnerTeam ? teamVars(chip.winnerTeam) : undefined}
        >
            <span className={css.leaf} aria-hidden="true" />
            {chip.winnerTeam ? <Seal lit /> : null}
            <span className={css.set_label}>{chip.label === "DEC" ? trShort("Decider") : `Set ${chip.set}`}</span>
            {chip.result ? (
                <span className={css.set_value}>
                    {chip.result.headStart ? "Adv." : `${chip.result.leftScore}-${chip.result.rightScore}`}
                    {chip.result.extra ? <span className={css.set_extra}>{chip.result.extra.label} {chip.result.extra.left}-{chip.result.extra.right}</span> : null}
                </span>
            ) : (
                <span className={`${css.set_value} ${chip.status === "current" ? css.set_live : ""}`}>{chip.status === "current" ? "Live" : "-"}</span>
            )}
            {fresh ? <span className={css.set_fx} aria-hidden="true" /> : null}
        </Slot>
    );
};

const BestOf = ({ bestOf }) => (
    <span data-chip className={`${css.set} ${css.set_bo}`}>
        <span className={css.set_label}>Best of</span>
        <span className={css.set_value}>{bestOf}</span>
    </span>
);

const Lake = ({ chips, bestOf }) => {
    const { rowRef, freshOf } = useSetMotion(chips, { live: true });
    const pads = [<BestOf key="bo" bestOf={bestOf} />, ...chips.map((chip, i) => <Pad key={chip.set} chip={chip} fresh={freshOf(i)} />)];
    const middle = Math.ceil(pads.length / 2);
    return (
        <div ref={rowRef} className={`${css.pads_slot} ${pads.length > 6 ? css.pads_tight : ""}`}>
            <div className={css.pads_half}>{pads.slice(0, middle)}</div>
            <div className={css.pads_half}>{pads.slice(middle)}</div>
        </div>
    );
};

const Pads = ({ chips, bestOf, showBestOf = true, selectedIndex = null, onSelect = null }) => {
    const pads = chips.map((chip, i) => <Pad key={chip.set} chip={chip} i={i} selectedIndex={selectedIndex} onSelect={onSelect} />);
    const middle = pads.length > 5 ? Math.ceil(pads.length / 2) : pads.length;
    return (
        <div className={css.pads}>
            {[pads.slice(0, middle), pads.slice(middle)].map((row, i) =>
                row.length ? (
                    <div key={i} className={css.pads_row}>
                        {showBestOf && i === 0 ? <BestOf bestOf={bestOf} /> : null}
                        {row}
                    </div>
                ) : null,
            )}
        </div>
    );
};

export const BloomSets = (props) => (
    <div className={`${css.hud} ${css.sets_wrap}`}>
        <Pads {...props} />
    </div>
);

const Title = ({ eventName, eventNumber, stageText, pemType }) => (
    <div className={css.title}>
        <span className={css.title_event}>
            {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={30} /> : null}
            <span className={css.title_text}>
                <Fit>
                    {eventName}
                    <span className={css.title_number}>{eventNumber}</span>
                </Fit>
            </span>
        </span>
        <span className={css.title_stage}>
            <span className={css.title_text}>
                <Fit>{stageText}</Fit>
            </span>
            <span className={css.title_live}>Live</span>
        </span>
    </div>
);

export function BloomScorebug(props) {
    const { eventName, eventNumber, stageText, entrance = false, pemType = null, seriesState, roundLog = null } = props;
    const m = useBugModel(props);
    const { roundWon } = m;
    const wonTeam = roundWon ? (roundWon.side === "left" ? seriesState.leftTeam : seriesState.rightTeam) : null;
    return (
        <div className={`${css.hud} ${entrance ? css.entrance : ""}`}>
            <LiveCondition hud="bloom" seriesState={seriesState} />
            <div className={css.scene}>
                <Night live alert={m.alert} />
                <Title eventName={eventName} eventNumber={eventNumber} stageText={stageText} pemType={pemType} />
                <Ripples won={roundWon} team={wonTeam} />
                <Wing {...m.left} />
                <Wing {...m.right} />
                <Lotus bloom={liveBloomOf(m.board, roundLog)} centre={m.centre} left={m.left} right={m.right} playing={!seriesState.banner && !m.cue} reflect />
                <Tag tag={m.tag} />
                {m.chips.length ? <Lake chips={m.chips} bestOf={m.bestOf} /> : null}
                {m.centre.tone === "gg" && m.centre.celebrate ? <PetalStorm team={m.centre.team} /> : null}
                <CueCover cue={m.cue} />
                <span className={css.frame} aria-hidden="true" />
            </div>
            <div className={css.perks}>
                <HudInsurance variant="faceoff" hud={css} seriesState={seriesState} />
            </div>
        </div>
    );
}

export const BloomRow = (props) => {
    const { penalties = null, leftScore = 0, rightScore = 0, trail = null } = props;
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    const m = rowModelOf(props, inView);
    const bloom = penalties
        ? shotsOf(penalties.leftResults, penalties.rightResults)
        : bloomOf({ wins: leftScore, losses: rightScore, block: blockOf(leftScore + rightScore), log: trail });
    return (
        <div ref={ref} className={css.row_wrap}>
            <div className={`${css.hud} ${css.row}`}>
                <div className={css.scene}>
                    <Night alert={m.alert} />
                    <Wing {...m.left} />
                    <Wing {...m.right} />
                    <Lotus bloom={bloom} centre={m.centre} left={m.left} right={m.right} animated={false} />
                    <Tag tag={m.tag} animated={false} onExtended={m.onExtended} />
                    <span className={css.frame} aria-hidden="true" />
                </div>
            </div>
        </div>
    );
};

export const BloomBoard = (props) => {
    const { leftScore = 0, rightScore = 0, trail = null, roundsPlayed = null } = props;
    const m = boardModelOf(props);
    const bloom = roundsPlayed == null
        ? { mode: "tally", left: leftScore, right: rightScore }
        : bloomOf({ wins: leftScore, losses: rightScore, block: blockOf(leftScore + rightScore), log: trail });
    return (
        <div className={`${css.hud} ${css.board}`}>
            <div className={css.scene}>
                <Night />
                <Wing {...m.left} />
                <Wing {...m.right} />
                <Lotus bloom={bloom} centre={m.centre} left={m.left} right={m.right} animated={false} />
                <span className={css.frame} aria-hidden="true" />
            </div>
        </div>
    );
};

const BUD_ANGLES = [-66, 66, -33, 33, 0];

const Bud = ({ open, animate }) => (
    <svg className={css.bud} viewBox="-62 -66 124 78" aria-hidden="true">
        <ellipse cy="4" rx="46" ry="7" className={css.bud_pad} />
        <g key={String(open)} className={open ? css.bud_on : undefined}>
            {BUD_ANGLES.map((angle) => (
                <g key={angle} className={open && animate ? `${css.bud_petal} ${css.bud_petal_live}` : css.bud_petal} style={{ "--a": `${open ? angle : angle * 0.2}deg` }}>
                    <path d="M0 0C-15-17-14-43 0-62C14-43 15-17 0 0Z" className={css.bud_fill} />
                    <path d="M0 0C15-17 14-43 0-62Z" className={css.bud_dark} />
                </g>
            ))}
        </g>
    </svg>
);

const Buds = ({ rounds, revealedCount = rounds.length, clinchIndex = null, decidedWinner = null, leftTeam, rightTeam, animate = true, showRoundNumbers = false, onTileClick = null }) => (
    <div className={css.buds}>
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
                    className={`${css.bud_slot} ${tile.isNext ? css.bud_next : ""} ${tile.clickable ? css.bud_link : ""} ${tile.isClinch ? css.bud_clinch : ""} ${tile.faded ? css.bud_faded : ""}`}
                    style={tile.revealed ? teamVars(tile.team) : undefined}
                >
                    <span className={css.bud_label}>{round.label}</span>
                    <span className={css.bud_stage}>
                        <Bud open={tile.revealed} animate={animate} />
                        {tile.revealed ? (
                            <motion.span className={css.bud_heart} initial={animate ? { scale: 0, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, delay: animate ? 0.3 : 0, ease: POP }}>
                                <PemCircle team={tile.team} className={css.bud_circle} />
                            </motion.span>
                        ) : null}
                    </span>
                    <span className={css.bud_name}>{tile.revealed ? <Fit>{tile.team?.name}</Fit> : " "}</span>
                    {tile.revealed && round.miniLeft != null && round.miniRight != null ? <span className={css.bud_minis}>{round.miniLeft}:{round.miniRight}</span> : <span className={css.bud_minis}>{" "}</span>}
                    {showRoundNumbers && round.roundNumber != null ? <span className={css.bud_minis}>Round {round.roundNumber}</span> : null}
                    <span className={css.bud_tag}>{tile.isClinch ? "Clinched" : " "}</span>
                </Slot>
            );
        })}
    </div>
);

export const BloomErTrack = (props) => (
    <div className={`${css.hud} ${css.er_track}`}>
        <Buds {...props} />
    </div>
);

export const BloomExtendedRoundsOverlay = ({ seriesState, details, setsToWin, eventName, eventNumber, pemType }) => {
    const { leftTeam, rightTeam, roundWins, roundLosses } = seriesState;
    const er = erStateOf(seriesState, details, setsToWin);
    const end = (side) => {
        const team = side === "left" ? leftTeam : rightTeam;
        const score = side === "left" ? er.leftScore : er.rightScore;
        return (
            <motion.div className={`${css.er_end} ${er.decided ? (er.decided === side ? css.er_end_won : css.er_end_lost) : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? -60 : 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: EASE }}>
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
                <Night live />
                <Title eventName={eventName} eventNumber={eventNumber} stageText={`Extended Rounds · First to ${ER_TO_WIN}`} pemType={pemType} />
                <span className={css.er_still}>Still {roundWins}-{roundLosses} after Quadruple Overtime</span>
                <div className={css.er_body}>
                    {end("left")}
                    <Buds rounds={details.rounds} revealedCount={er.revealedCount} clinchIndex={details.clinchIndex} decidedWinner={er.decided} leftTeam={leftTeam} rightTeam={rightTeam} />
                    {end("right")}
                </div>
                <div className={css.er_status_slot} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={er.status.key} className={css.er_status} style={teamVars(er.status.team)} data-team={er.status.team ? "true" : "false"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28, ease: EASE }}>
                            <span className={css.er_status_label}>{er.status.label}</span>
                            <span className={css.er_status_text}>{er.status.text}</span>
                        </motion.div>
                    </AnimatePresence>
                </div>
                <span className={css.frame} aria-hidden="true" />
            </div>
        </motion.div>
    );
};

export const BloomDuel = ({ sides, winner }) => (
    <div className={`${css.hud} ${css.duel}`}>
        {sides.map((side) => (
            <motion.div key={side.side} className={`${css.draw} ${side.side === "right" ? css.draw_right : ""} ${side.good === true ? css.draw_win : side.good === false ? css.draw_loss : ""}`} style={teamVars(side.team)} initial={{ x: side.side === "left" ? 90 : -90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5, ease: EASE }}>
                <span className={css.draw_fill} aria-hidden="true" />
                <svg className={css.draw_lines} viewBox="0 0 294 76" aria-hidden="true">
                    <path d="M3 38C24 14 62 4 108 3H268C284 3 291 20 291 38C291 56 284 73 268 73H108C62 72 24 62 3 38Z" />
                </svg>
                <span className={css.draw_text}>
                    <span className={css.draw_team}>
                        <Fit>{side.team?.name}</Fit>
                    </span>
                    <span className={css.draw_caption}>{lowerFirst(side.caption)}</span>
                </span>
                <span className={css.draw_value}>{side.value.toFixed(2)}</span>
            </motion.div>
        ))}
        <motion.span className={css.draw_mid} aria-hidden="true" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, ease: POP }}>
            <DuelSign winner={winner} size={20} />
        </motion.span>
    </div>
);

const INTRO_LAYERS = [BACK_ANGLES.map((angle) => ({ spec: BACK, angle })), FRONT_ANGLES.map((angle) => ({ spec: FRONT, angle }))];
const INTRO_MIRROR = [["left", socketsOf(BACK, BACK_ANGLES.slice(0, HALF / 2))], ["right", socketsOf(BACK, BACK_ANGLES.slice(HALF / 2))]];

export function BloomIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType = null, onDone }) {
    const [open, close] = useHudIntro(seriesState, INTRO_MS, onDone);
    const { leftTeam, rightTeam } = seriesState;
    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div key="bloom-intro" className={`${css.hud} ${css.intro}`} onClick={close} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.3 } }}>
                    <Night live />
                    {INTRO_FLIES.map((fly, i) => (
                        <span key={i} className={css.intro_fly} style={{ left: `${fly.x}%`, top: `${18 + fly.y * 0.7}%` }} aria-hidden="true">
                            <span className={`${css.fly} ${css.fly_live}`} style={{ animationDuration: `${3 + fly.s * 2}s`, animationDelay: `${-i * 0.6}s` }} />
                        </span>
                    ))}
                    <motion.div className={css.intro_head} initial={{ opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }}>
                        {pemType && pemType !== "none" ? <HudTrophy type={pemType} size={64} /> : null}
                        <span className={css.intro_event}>
                            {eventName}
                            <span className={css.title_number}>{eventNumber}</span>
                        </span>
                        <span className={css.intro_sub}>
                            {stageText} · Best of {setsToWin * 2 - 1}
                        </span>
                    </motion.div>
                    <div className={css.intro_row}>
                        {[["left", leftTeam], ["right", rightTeam]].map(([side, team]) => (
                            <motion.div key={side} className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`} style={teamVars(team)} initial={{ opacity: 0, x: side === "left" ? 120 : -120 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: side === "left" ? -60 : 60, transition: { duration: 0.28, ease: "easeIn" } }} transition={{ duration: 0.9, delay: 1.1, ease: EASE }}>
                                <HudPickSpot side={side} hud="intro">
                                    <PemCircle team={team} className={css.intro_circle} />
                                </HudPickSpot>
                                <span className={css.intro_name}>
                                    <Fit>{team?.name}</Fit>
                                </span>
                                <IntroHome team={team} className={css.intro_home} />
                            </motion.div>
                        ))}
                        <motion.div className={css.intro_lotus} style={{ "--left": leftTeam?.color, "--right": rightTeam?.color }} initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.34, ease: "easeIn" } }}>
                            {[0, 1, 2].map((i) => (
                                <span key={i} className={css.intro_ripple} style={{ animationDelay: `${0.5 + i * 0.5}s` }} aria-hidden="true" />
                            ))}
                            <svg className={css.lotus_svg} viewBox="-158 -156 316 226" aria-hidden="true">
                                <g transform="scale(1 -0.44)" className={`${css.reflection} ${css.intro_reflection}`}>
                                    {INTRO_MIRROR.map(([side, d]) => (
                                        <path key={side} d={d} className={css[`reflection_${side}`]} />
                                    ))}
                                </g>
                                {INTRO_LAYERS.map((layer, l) =>
                                    [...layer].sort(inwards).map(({ spec, angle }) => (
                                        <Petal key={`${l}-${angle}`} petal={{ spec, angle, side: angle < 0 ? "left" : "right" }} pop delay={0.45 + l * 0.35 + ((84 - Math.abs(angle)) / 84) * 0.55} />
                                    )),
                                )}
                                <circle r="46" className={css.pod} />
                                <path d={SEEDS} className={css.seeds} />
                            </svg>
                            <span className={css.pod_text}>
                                <span className={css.pod_big}>VS</span>
                            </span>
                        </motion.div>
                    </div>
                    <span className={css.intro_track}>
                        <motion.span className={css.intro_fill} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (INTRO_MS - 700) / 1000, delay: 0.5, ease: "linear" }} />
                    </span>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
