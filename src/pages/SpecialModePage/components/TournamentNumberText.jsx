import { TournamentNumber } from "./TournamentNumber.jsx";
import { getAnniversaryTheme, TOURNAMENT_NUMBER_PATTERN, tournamentNumberValueOf } from "../logic/winnersAndPickem.js";

export const TournamentNumberText = ({ text }) => {
    if (typeof text !== "string") return text ?? null;

    return (
        <>
            {text.split(TOURNAMENT_NUMBER_PATTERN).map((part, i) =>
                i % 2 === 1 ? (
                    <TournamentNumber key={i} theme={getAnniversaryTheme(tournamentNumberValueOf(part))}>
                        {part}
                    </TournamentNumber>
                ) : (
                    part
                )
            )}
        </>
    );
};
