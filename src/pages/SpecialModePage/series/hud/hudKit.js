import { useEffect, useRef, useState } from "react";
import { isCheatTargeting } from "../../logic/secretCheats.js";
import { getBrightness } from "../../logic/colors.js";
import { useHudPerksShown } from "../../progress/progressStore.js";
import { buildPemSetChips, isFreshPemSeries, isPemExtendedRoundNow, otPreviewRound, otPreviewState, useOtMorphPreview } from "./pemHud.js";
import { cueOf, liveTagOf, nextSetView, roundTotalOf, rowTagOf, useCueFlow, useRoundWon, winnerSideOf } from "./hudFlow.js";

const MORPH_MS = 480;
export const STREAK_MIN = 5;
export const EASE = [0.22, 1, 0.36, 1];
export const POP = [0.3, 1.45, 0.5, 1];

const inkOn = (color) => (getBrightness(color ?? "#8b909e") > 145 ? "#1c1810" : "#ffffff");

export const teamVars = (team) => ({
    "--team-color": team?.color ?? "#8b909e",
    "--team-gradient": team?.gradient ?? team?.color ?? "#8b909e",
    "--team-text": inkOn(team?.color),
});

export const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export const tagLine = (tag) => (tag.tone === "shoot" ? `${tag.side === "left" ? "◂ " : ""}${tag.text}${tag.side === "right" ? " ▸" : ""}` : tag.text);

const liveCentre = ({ s, setsToWin, displayedRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate }) => {
    if (s.banner) {
        if (s.banner.tie) return { tone: "final", big: "Draw", small: "Final", share: 1 };
        const won = Math.max(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        const lost = Math.min(s.playerWonSets ?? 0, s.playerLostSets ?? 0);
        return { tone: "gg", big: "GG", small: setsToWin > 1 ? `${won} - ${lost}` : `${s.roundWins} - ${s.roundLosses}`, team: winnerTeam, celebrate, share: 1 };
    }
    if (s.tiebreakerPhase === "penalties") return { tone: suddenDeath ? "sudden" : "tiebreak", big: penaltyAttempt, small: suddenDeath ? "Sudden" : "Attempt", share: 0 };
    if (s.tiebreakerPhase === "extended") return { tone: "tiebreak", big: "ER", small: "Tiebreak", share: 0 };
    const total = roundTotalOf(s);
    const round = Number(displayedRound) || 0;
    return { tone: point ? "alert" : isPemExtendedRoundNow(s) ? "extended" : "normal", big: displayedRound, small: "Round", share: round / Math.max(1, total), round };
};

export const useBugModel = ({ seriesState: s, setsToWin, displayedRound, point, activeCheat, finalRoundMinis, displayedMiniSquares, penaltyAttempt, suddenDeath, penaltyAttempts, overtimeToWin }) => {
    const perksShown = useHudPerksShown();
    const preview = useOtMorphPreview(s, MORPH_MS);
    const view = preview ? otPreviewState(s) : s;
    const bannerAtMountRef = useRef(!!s.banner);
    const celebrate = !bannerAtMountRef.current;
    const roundWon = useRoundWon(s);
    const flow = useCueFlow(s, setsToWin, { delay: 0 });
    const toNextSet = flow.swapped === "NEXT_SET" || flow.swapped === "NEXT_SET_AFTER_PENALTIES";
    const toNextOt = flow.swapped === "NEXT_OT";
    const board = toNextSet ? nextSetView(s) : toNextOt ? otPreviewState(s) : s;
    const boardRound = toNextSet ? 1 : toNextOt ? otPreviewRound(s) : displayedRound;
    const isPens = s.tiebreakerPhase === "penalties";
    const winnerSide = winnerSideOf(s);
    const winnerTeam = winnerSide === "left" ? s.leftTeam : winnerSide === "right" ? s.rightTeam : null;
    const attempts = Math.max(penaltyAttempts ?? 0, s.penaltyLeftResults?.length ?? 0, s.penaltyRightResults?.length ?? 0);

    const minisOf = (side) => {
        if (isPens) {
            const results = (side === "left" ? s.penaltyLeftResults : s.penaltyRightResults) ?? [];
            return { kind: "pens", total: attempts, results, nextIndex: !s.penaltyResolved && s.penaltyTurn === side ? results.length : null };
        }
        const lit = finalRoundMinis && !preview ? finalRoundMinis[side] : side === "left" ? view.miniWins ?? 0 : view.miniLosses ?? 0;
        return { kind: "minis", total: preview ? 10 : displayedMiniSquares, lit };
    };

    const sideOf = (side) => ({
        side,
        team: side === "left" ? s.leftTeam : s.rightTeam,
        score: side === "left" ? board.roundWins ?? 0 : board.roundLosses ?? 0,
        setsTotal: setsToWin,
        setsLit: side === "left" ? s.playerWonSets ?? 0 : s.playerLostSets ?? 0,
        streak: s.tiebreakerPhase === "idle" && !s.banner ? s.liveStats?.[side]?.momentum ?? 0 : 0,
        finale: winnerSide ? (winnerSide === side ? "won" : "lost") : null,
        celebrate,
        animated: true,
        cheat: isCheatTargeting(activeCheat, side),
        minis: minisOf(side),
    });

    return {
        left: sideOf("left"),
        right: sideOf("right"),
        centre: liveCentre({ s: board, setsToWin, displayedRound: boardRound, point, penaltyAttempt, suddenDeath, winnerTeam, celebrate }),
        tag: liveTagOf({
            s: preview ? { ...view, pendingAction: null } : s,
            view,
            point: preview ? null : point,
            overtimeToWin: preview ? 16 + (view.overtimeBlock - 1) * 3 : overtimeToWin,
            winnerTeam,
            celebrate,
        }),
        cue: flow.cue,
        flow,
        board,
        winnerTeam,
        winnerSide,
        celebrate,
        roundWon: roundWon && !flow.cue && !s.banner && !cueOf(s, setsToWin) ? roundWon : null,
        alert: !!point && !s.banner && !flow.swapped,
        ot: !!board.isOvertime && !s.banner,
        extended: isPemExtendedRoundNow(board) && !s.banner,
        chips: setsToWin > 1 ? buildPemSetChips(s) : [],
        chipsShown: setsToWin > 1 || perksShown,
        bestOf: setsToWin * 2 - 1,
    };
};

export const rowModelOf = (props, inView) => {
    const { leftTeam, rightTeam, leftLabel, rightLabel, penalties = null, roundNumber = null, winnerSide = null, extended = null, ggBanner = null } = props;
    const ggTeam = ggBanner?.team ?? null;
    const glowOf = (side) => !!(side === "left" ? props.leftGlow : props.rightGlow);
    const finaleSide = ggBanner && !ggBanner.tie ? (glowOf("left") ? "left" : glowOf("right") ? "right" : null) : null;
    const label = String(leftLabel || rightLabel || "").replace(/!+$/, "");
    const winner = winnerSide === "left" ? leftTeam : winnerSide === "right" ? rightTeam : null;
    const attempts = penalties ? Math.max(penalties.leftResults?.length ?? 0, penalties.rightResults?.length ?? 0) : 0;
    const round = Number(roundNumber) || 0;

    const centre = ggBanner
        ? ggBanner.tie
            ? { tone: "final", big: "Draw", small: "Final", share: 1 }
            : { tone: "gg", big: "GG", small: `Round ${roundNumber ?? ""}`.trim(), team: ggTeam, celebrate: inView, share: 1 }
        : penalties
            ? { tone: "tiebreak", big: attempts, small: attempts === 1 ? "Attempt" : "Attempts", share: 0 }
            : { tone: label ? "alert" : extended ? "extended" : "normal", big: roundNumber, small: "Round", share: round / Math.max(24, round), round };

    const sideOf = (side) => {
        const other = side === "left" ? "right" : "left";
        const opacity = (side === "left" ? props.leftOpacity : props.rightOpacity) ?? 1;
        return {
            side,
            team: side === "left" ? leftTeam : rightTeam,
            score: side === "left" ? props.leftScore : props.rightScore,
            setsTotal: props.setLinesTotal ?? 0,
            setsLit: (side === "left" ? props.leftSets : props.rightSets) ?? 0,
            streak: (side === "left" ? props.leftMomentumStreak : props.rightMomentumStreak) ?? 0,
            finale: finaleSide ? (finaleSide === side ? "won" : "lost") : null,
            celebrate: inView,
            result: glowOf(side) ? "won" : glowOf(other) ? "lost" : null,
            animated: false,
            minis: penalties
                ? { kind: "pens", total: Math.max(penalties.attemptsToDisplay ?? 0, attempts), results: (side === "left" ? penalties.leftResults : penalties.rightResults) ?? [], opacity }
                : { kind: "minis", total: props.squaresTotal ?? 0, lit: (side === "left" ? props.leftSquares : props.rightSquares) ?? 0, opacity },
        };
    };

    return {
        left: sideOf("left"),
        right: sideOf("right"),
        centre,
        tag: rowTagOf({ ggBanner, ggTeam, penalties, label, extended, winner, roundNumber }),
        alert: !!label && !ggBanner,
        extended: !!extended && !ggBanner,
        onExtended: extended?.onClick ?? null,
        winnerSide: finaleSide ?? winnerSide,
    };
};

export const boardModelOf = (props) => {
    const { leftTeam, rightTeam, roundsPlayed = null, roundsLabel = "Rounds", ggBanner = null } = props;
    const glowOf = (side) => !!(side === "left" ? props.leftGlow : props.rightGlow);
    const centre = ggBanner
        ? { tone: "gg", big: "GG", small: "Series", team: ggBanner.team ?? null, celebrate: false, share: 1 }
        : roundsPlayed != null
            ? { tone: "normal", big: roundsPlayed, small: roundsLabel, share: 1, round: Number(roundsPlayed) || 0 }
            : { tone: "tiebreak", big: "ER", small: "Extended", share: 0 };
    const sideOf = (side) => {
        const won = glowOf(side);
        const lost = glowOf(side === "left" ? "right" : "left");
        return {
            side,
            team: side === "left" ? leftTeam : rightTeam,
            score: side === "left" ? props.leftScore : props.rightScore,
            setsTotal: props.setLinesTotal ?? 0,
            setsLit: (side === "left" ? props.leftSets : props.rightSets) ?? 0,
            result: won ? "won" : lost ? "lost" : null,
            finale: ggBanner && !ggBanner.tie ? (won ? "won" : "lost") : null,
            animated: false,
        };
    };
    return { left: sideOf("left"), right: sideOf("right"), centre, winnerSide: glowOf("left") ? "left" : glowOf("right") ? "right" : null };
};

export const erTileOf = ({ round, index, revealedCount, clinchIndex, decidedWinner, leftTeam, rightTeam, onTileClick }) => {
    const revealed = index < revealedCount && !!round.winner;
    const team = round.winner === "left" ? leftTeam : rightTeam;
    const clickable = revealed && !!onTileClick && !!round.roundKey;
    return {
        revealed,
        team,
        isNext: !revealed && index === revealedCount,
        isClinch: revealed && clinchIndex === index,
        faded: revealed && !!decidedWinner && round.winner !== decidedWinner,
        clickable,
        title: revealed ? (clickable ? `Go to Round ${round.roundNumber}` : `${round.title}: Team ${team?.name}`) : round.title,
    };
};

export const useHudIntro = (seriesState, introMs, onDone) => {
    const [open, setOpen] = useState(() => isFreshPemSeries(seriesState));

    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => setOpen(false), introMs);
        return () => clearTimeout(timer);
    }, [open, introMs]);

    useEffect(() => {
        if (!open) onDone?.();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return [open, () => setOpen(false)];
};
