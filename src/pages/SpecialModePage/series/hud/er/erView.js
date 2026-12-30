import { getBrightness, readableOnDark } from "../../../logic/colors.js";
import { erStateOf } from "../hudFlow.js";

const HEX = /^#[0-9a-f]{3,8}$/i;
const LATE_MS = 220;

export const teamVars = (team) => {
    const color = team?.color ?? "#8b909e";
    const hex = HEX.test(color);
    return {
        "--team": color,
        "--team-gradient": team?.gradient ?? color,
        "--team-ink": hex ? readableOnDark(color) : color,
        "--team-text": hex && getBrightness(color) > 145 ? "#101114" : "#ffffff",
    };
};

export const erViewOf = ({ seriesState, details, setsToWin }) => {
    const er = erStateOf(seriesState, details, setsToWin);
    const { clinchIndex } = details;
    const rounds = details.rounds.map((round, index) => {
        const revealed = index < er.revealedCount && !!round.winner;
        const team = round.winner === "left" ? seriesState.leftTeam : seriesState.rightTeam;
        const lateMs = er.decided && clinchIndex !== null && index > clinchIndex ? (index - clinchIndex) * LATE_MS : 0;
        return {
            ...round,
            index,
            revealed,
            team,
            side: revealed ? round.winner : null,
            next: !!seriesState.extRoundCommentaryShown && !revealed && index === er.revealedCount,
            clinch: revealed && clinchIndex === index,
            faded: revealed && !!er.decided && round.winner !== er.decided,
            minis: round.miniLeft != null && round.miniRight != null ? `${round.miniLeft}:${round.miniRight}` : "",
            vars: { ...(revealed ? teamVars(team) : null), "--late": `${lateMs}ms` },
        };
    });
    const sideOf = (side) => {
        const team = side === "left" ? seriesState.leftTeam : seriesState.rightTeam;
        const score = (side === "left" ? er.leftScore : er.rightScore) ?? 0;
        return { side, team, score, lit: score, state: er.decided ? (er.decided === side ? "won" : "lost") : "open", vars: teamVars(team) };
    };
    return {
        rounds,
        left: sideOf("left"),
        right: sideOf("right"),
        decided: er.decided,
        winner: er.decided ? (er.decided === "left" ? seriesState.leftTeam : seriesState.rightTeam) : null,
        revealed: er.revealedCount,
        total: er.total,
        next: rounds.find((round) => round.next) ?? null,
        last: [...rounds].reverse().find((round) => round.revealed) ?? null,
        status: { ...er.status, vars: er.status.team ? teamVars(er.status.team) : null },
        tiedAt: [seriesState.roundWins, seriesState.roundLosses],
    };
};

export const erTrackViewOf = ({ rounds, clinchIndex, decidedWinner, leftTeam, rightTeam, setNumber, matchOver }) => {
    const last = rounds[rounds.length - 1];
    const view = erViewOf({
        seriesState: {
            leftTeam,
            rightTeam,
            extRoundLeftScore: last?.tallyLeft ?? 0,
            extRoundRightScore: last?.tallyRight ?? 0,
            extRoundRevealIndex: rounds.length,
            extRoundCommentaryShown: true,
            tiebreakerBigSymbol: "=",
            banner: matchOver ? {} : null,
            setNumber,
        },
        details: { rounds, clinchIndex },
        setsToWin: 2,
    });
    return decidedWinner ? view : { ...view, status: { ...view.status, text: "Penalties" } };
};
