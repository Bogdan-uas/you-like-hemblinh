import { useEffect, useRef, useState } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FaCaretLeft, FaCaretRight } from "react-icons/fa";
import css from "./PemHud.module.css";
import { HudPickSpot } from "../../components/HudPick.jsx";
import { PemStinger, PemIntroBand, PemRoundSweep } from "./PemStinger.jsx";
import { HudInsurance } from "../../progress/HudPerks.jsx";
import { LiveCondition } from "../../components/ConditionBadges.jsx";
import { useHudPerksShown } from "../../progress/progressStore.js";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { FitText } from "./FitText.jsx";
import { PemStreak } from "./PemStreak.jsx";
import { useGplFinish } from "./gplFinish.js";
import { GplIntro } from "./GplIntro.jsx";
import { GplFinish, GplStinger } from "./GplPoster.jsx";
import { GccHalftime, GccIntro, GccRoundFlash, GccStinger, GccStreakGlow } from "./GccHud.jsx";
import { PemTrophy, PemCircle, PemHalf, PemMainFrame, PemMiniGrid, PemPenaltyGrid, PemNameTab, PemRoll, PemSetChips } from "./PemParts.jsx";
import {
    buildPemSetChips,
    getPemHalfIndex,
    isFreshPemSeries,
    isPemExtendedRoundNow,
    pemOvertimeName,
    pemInkOn,
} from "./pemHud.js";

const INTRO_MS = 2800;

const getCentre = ({ seriesState: s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam }) => {
    if (s.banner) {
        return s.banner.tie
            ? { tone: "final", top: "Draw", bottom: `Best of ${setsToWin * 2 - 1}` }
            : { tone: "gg", top: "GG", bottom: `Team ${winnerTeam?.name}` };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: "tiebreak", top: "Penalties", bottom: suddenDeath ? "Sudden death" : `Attempt ${penaltyAttempt}` };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", top: "Tiebreaker", bottom: "Extended Rounds" };
    if (point) return { tone: "alert", top: point.label, bottom: `Round ${displayedRound}` };
    if (isPemExtendedRoundNow(s)) return { tone: "extended", top: `Round ${displayedRound}`, bottom: "Extended Round" };
    return { tone: "normal", top: `Round ${displayedRound}`, bottom: getPemHalfIndex(s) === 0 ? "1st Half" : "2nd Half" };
};

const UnderBox = ({ seriesState: s, overtimeToWin, winnerTeam, setsToWin }) => {
    let content = null;
    let key = "none";
    let tone = "";

    if (s.banner && !s.banner.tie) {
        key = "gg";
        tone = css.under_box_gg;
        content = (
            <>
                <span className={css.under_box_top}>Wins the series</span>
                <span className={css.under_box_bottom}>{Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0)}-{Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0)}{setsToWin === 1 ? ` · ${s.roundWins}-${s.roundLosses}` : ""}</span>
            </>
        );
    } else if (s.tiebreakerPhase === "penalties" && !s.penaltyResolved) {
        const side = s.penaltyTurn;
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        key = `shoot-${side}`;
        content = (
            <>
                <span className={css.under_box_top}>
                    {side === "left" ? <FaCaretLeft aria-hidden="true" /> : null}
                    Shoots
                    {side === "right" ? <FaCaretRight aria-hidden="true" /> : null}
                </span>
                <span className={css.under_box_bottom}>
                    <FitText>{`Team ${team?.name}`}</FitText>
                </span>
            </>
        );
    } else if (s.isOvertime && s.tiebreakerPhase === "idle" && !s.banner) {
        const block = Math.max(1, s.overtimeBlock ?? 1);
        key = `ot-${block}`;
        content = (
            <>
                <span className={css.under_box_top}>
                    <FitText>{pemOvertimeName(block)}</FitText>
                </span>
                <span className={css.under_box_bottom}>First to {overtimeToWin}</span>
            </>
        );
    }

    return (
        <div className={css.under_slot}>
            <AnimatePresence initial={false}>
                {content ? (
                    <motion.span
                        key={key}
                        className={`${css.panel} ${css.under_box} ${tone}`}
                        style={tone ? { background: winnerTeam?.gradient, color: pemInkOn(winnerTeam?.color) } : undefined}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {content}
                    </motion.span>
                ) : null}
            </AnimatePresence>
        </div>
    );
};


export function PemScorebug({
    theme = "pem",
    entrance = false,
    seriesState,
    setsToWin,
    displayedRound,
    eventName,
    eventNumber,
    stageText,
    pemType,
    point,
    loserOpacity,
    activeCheat,
    finalRoundMinis,
    displayedMiniSquares,
    penaltyAttempt,
    suddenDeath,
    penaltyAttempts,
    overtimeToWin,
}) {
    const perksShown = useHudPerksShown();
    const bannerAtMountRef = useRef(!!seriesState.banner);
    const celebrate = !bannerAtMountRef.current;
    const finish = useGplFinish(seriesState, theme === "gpl" && celebrate);
    const s = finish.held ? { ...seriesState, banner: "" } : seriesState;
    const isPens = s.tiebreakerPhase === "penalties";
    const isExtended = s.tiebreakerPhase === "extended";
    const winnerSide = s.banner && !s.banner.tie ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null;
    const namedSide = seriesState.banner && !seriesState.banner.tie && finish.named ? ((s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0) ? "left" : "right") : null;
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const centre = getCentre({ seriesState: s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam });
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);
    const streakOf = (side) => (s.tiebreakerPhase === "idle" && !s.banner ? s.liveStats?.[side]?.momentum ?? 0 : 0);

    const slotsFor = (side) => {
        const team = side === "left" ? s.leftTeam : s.rightTeam;
        if (isPens) {
            const results = side === "left" ? s.penaltyLeftResults : s.penaltyRightResults;
            const nextIndex = !s.penaltyResolved && s.penaltyTurn === side ? results.length : null;
            return <PemPenaltyGrid results={results} attempts={attempts} side={side} nextIndex={nextIndex} />;
        }
        if (isExtended) {
            return <PemMiniGrid team={team} total={4} lit={Math.min(4, side === "left" ? s.extRoundLeftScore ?? 0 : s.extRoundRightScore ?? 0)} side={side} />;
        }
        const lit = finalRoundMinis ? finalRoundMinis[side] : side === "left" ? s.miniWins ?? 0 : s.miniLosses ?? 0;
        return <PemMiniGrid team={team} total={displayedMiniSquares} lit={lit} side={side} />;
    };

    return (
        <div className={`${css.hud} ${css[`theme_${theme}`] ?? ""}`}>
            <div className={`${css.scorebug} ${entrance ? css.entrance : ""}`}>
                {setsToWin > 1 || perksShown ? <PemSetChips live chips={setsToWin > 1 ? buildPemSetChips(s) : []} bestOf={setsToWin * 2 - 1} extra={<HudInsurance variant="pem" hud={css} seriesState={s} />} /> : null}
                <LiveCondition hud={theme} seriesState={s} />
                <div className={`${css.panel} ${css.strip}`}>
                    <span className={css.strip_deco} aria-hidden="true" />
                    <span className={`${css.strip_side} ${css.strip_event}`}>
                        <FitText>
                            {eventName}
                            <span className={css.event_number}>{eventNumber}</span>
                        </FitText>
                    </span>
                    <span className={css.strip_trophy}>
                        <PemTrophy type={pemType} size={32} className={css.trophy} />
                    </span>
                    <span className={`${css.strip_side} ${css.strip_side_right}`} >
                        <FitText>{stageText}</FitText>
                    </span>
                </div>
                <PemMainFrame alert={!!point}>
                    {theme === "gcc" ? <GccRoundFlash seriesState={s} /> : null}
                    {theme === "gcc" ? null : <PemRoundSweep seriesState={s} paper={theme === "gpl"} />}
                    {theme === "gcc" ? <GccStreakGlow left={streakOf("left")} right={streakOf("right")} /> : null}
                    <PemHalf
                        side="left"
                        team={s.leftTeam}
                        score={s.roundWins ?? 0}
                        setsTotal={setsToWin}
                        setsLit={s.playerWonSets ?? 0}
                        slots={slotsFor("left")}
                        dimmed={loserOpacity === "win" && !finish.held}
                        winner={winnerSide === "left"}
                        finale={winnerSide ? (winnerSide === "left" ? "won" : "lost") : null}
                        celebrate={celebrate}
                    />
                    <div
                        className={`${css.centre} ${css[`centre_${centre.tone}`]}`}
                        style={centre.tone === "gg" && theme !== "gcc" ? { background: winnerTeam?.gradient, color: pemInkOn(winnerTeam?.color) } : undefined}
                    >
                        {centre.tone !== "gg" ? (
                            <>
                                <PemRoll value={centre.top} className={`${css.centre_reel} ${css.centre_top}`} delay={0.06} fit />
                                <PemRoll value={centre.bottom} className={`${css.centre_reel} ${css.centre_bottom}`} delay={0.12} fit />
                            </>
                        ) : (
                            <>
                                <motion.span
                                    key={centre.top}
                                    className={css.centre_top}
                                    initial={{ opacity: 0, transform: theme === "gpl" ? "scale(2.4) rotate(-16deg)" : "scale(1.8)" }}
                                    animate={{ opacity: 1, transform: theme === "gpl" ? "scale(1) rotate(-4deg)" : "scale(1)" }}
                                    transition={{ duration: 0.45, delay: theme === "gpl" && celebrate ? 0.86 : 0, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    {centre.top}
                                </motion.span>
                                <span className={css.centre_bottom}>{centre.bottom}</span>
                            </>
                        )}
                        {centre.tone === "gg" ? <span className={css.gg_shine} aria-hidden="true" /> : null}
                    </div>
                    <PemHalf
                        side="right"
                        team={s.rightTeam}
                        score={s.roundLosses ?? 0}
                        setsTotal={setsToWin}
                        setsLit={s.playerLostSets ?? 0}
                        slots={slotsFor("right")}
                        dimmed={loserOpacity === "loss" && !finish.held}
                        winner={winnerSide === "right"}
                        finale={winnerSide ? (winnerSide === "right" ? "won" : "lost") : null}
                        celebrate={celebrate}
                    />
                    {theme === "gcc" ? (
                        <GccStinger seriesState={s} setsToWin={setsToWin} />
                    ) : theme === "gpl" ? (
                        <>
                            <GplStinger seriesState={s} setsToWin={setsToWin} pemType={pemType} />
                            <GplFinish show={finish.poster} seriesState={seriesState} setsToWin={setsToWin} pemType={pemType} />
                        </>
                    ) : (
                        <PemStinger seriesState={s} setsToWin={setsToWin} pemType={pemType} />
                    )}
                </PemMainFrame>
                <div className={css.under}>
                    <span className={`${css.streak_slot} ${css.streak_left}`}>
                        <PemStreak value={streakOf("left")} theme={theme} side="left" team={s.leftTeam} />
                    </span>
                    <span className={`${css.streak_slot} ${css.streak_right}`}>
                        <PemStreak value={streakOf("right")} theme={theme} side="right" team={s.rightTeam} />
                    </span>
                    <PemNameTab side="left" team={s.leftTeam} cheat={isCheatTargeting(activeCheat, "left")} finale={namedSide ? (namedSide === "left" ? "won" : "lost") : null} celebrate={celebrate} />
                    {theme === "gcc" ? <GccHalftime seriesState={s} /> : null}
                    <UnderBox seriesState={s} overtimeToWin={overtimeToWin} winnerTeam={winnerTeam} setsToWin={setsToWin} />
                    <PemNameTab side="right" team={s.rightTeam} cheat={isCheatTargeting(activeCheat, "right")} finale={namedSide ? (namedSide === "right" ? "won" : "lost") : null} celebrate={celebrate} />
                </div>
            </div>
        </div>
    );
}

export function PemIntro(props) {
    return props.theme === "gpl" ? <GplIntro {...props} /> : props.theme === "gcc" ? <GccIntro {...props} /> : <BandIntro {...props} />;
}

function BandIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType, onDone, theme = "pem" }) {
    const [open, setOpen] = useState(() => isFreshPemSeries(seriesState));

    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => setOpen(false), INTRO_MS);
        return () => clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) onDone?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const ease = [0.22, 1, 0.36, 1];

    return (
        <AnimatePresence onExitComplete={onDone}>
            {open ? (
                <motion.div
                    key="pem-intro"
                    className={`${css.hud} ${css[`theme_${theme}`] ?? ""} ${css.intro}`}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.5 } }}
                    transition={{ duration: 0.25 }}
                >
                    <motion.div className={css.intro_band}>
                        <PemIntroBand panelClass={css.panel} />
                        <motion.div
                            className={css.intro_head}
                            initial={{ opacity: 0, y: -16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, transition: { duration: 0.16 } }}
                            transition={{ duration: 0.5, delay: 0.6, ease }}
                        >
                            <PemTrophy type={pemType} size={64} className={css.intro_trophy} />
                            <span className={css.intro_event}>
                                {eventName}
                                <span className={css.event_number}>{eventNumber}</span>
                            </span>
                            <span className={css.intro_stage}>{stageText}</span>
                        </motion.div>
                        <div className={css.intro_teams}>
                            {["left", "right"].map((side) => {
                                const team = side === "left" ? seriesState.leftTeam : seriesState.rightTeam;
                                return (
                                    <motion.div
                                        key={side}
                                        className={`${css.intro_team} ${side === "right" ? css.intro_team_right : ""}`}
                                        initial={{ opacity: 0, x: side === "left" ? -120 : 120 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: side === "left" ? -80 : 80, transition: { duration: 0.2, ease: "easeIn" } }}
                                        transition={{ duration: 0.65, delay: 0.7, ease }}
                                    >
                                        <HudPickSpot side={side} hud="intro">
                                            <PemCircle team={team} className={css.intro_circle} />
                                        </HudPickSpot>
                                        <span className={css.intro_name} style={{ position: "relative" }}>
                                            Team {team?.name}
                                            <IntroHome team={team} under={side === "left" ? "left" : "right"} />
                                        </span>
                                    </motion.div>
                                );
                            })}
                            <motion.span
                                className={css.intro_vs}
                                initial={{ opacity: 0, scale: 1.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                                transition={{ duration: 0.4, delay: 1.0, ease }}
                            >
                                VS
                            </motion.span>
                        </div>
                        <motion.span
                            className={css.intro_format}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.16 } }}
                            transition={{ duration: 0.4, delay: 1.15 }}
                        >
                            Best of {setsToWin * 2 - 1}
                        </motion.span>
                    </motion.div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
