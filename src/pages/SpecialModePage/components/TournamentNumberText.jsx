import { getAnniversaryTheme, getTournamentNumberStyle, TOURNAMENT_NUMBER_PATTERN, tournamentNumberValueOf } from "../logic/winnersAndPickem.js";

export const TournamentNumberText = ({ text }) => {
    if (typeof text !== "string") return text ?? null;

    return (
        <>
            {text.split(TOURNAMENT_NUMBER_PATTERN).map((part, i) =>
                i % 2 === 1 ? (
                    <span key={i} style={getTournamentNumberStyle(getAnniversaryTheme(tournamentNumberValueOf(part)))}>
                        {part}
                    </span>
                ) : (
                    part
                )
            )}
        </>
    );
};
