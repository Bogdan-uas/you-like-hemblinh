import { tr } from "../../../i18n/translate.js";
import { TournamentNumber } from "./TournamentNumber.jsx";
import { getAnniversaryTheme, TOURNAMENT_NUMBER_PATTERN, tournamentNumberValueOf } from "../logic/winnersAndPickem.js";

const translatedParts = (text) => {
    const parts = text.split(TOURNAMENT_NUMBER_PATTERN).map((part, i) => ({ text: part, number: i % 2 === 1 ? part : null }));
    const translated = tr(text);
    if (translated === text) return parts;

    const next = [];
    let rest = translated;
    for (const { number } of parts) {
        if (!number) continue;
        const shown = tr(number);
        const at = rest.indexOf(shown);
        if (at < 0) return parts;
        next.push({ text: rest.slice(0, at), number: null }, { text: shown, number });
        rest = rest.slice(at + shown.length);
    }
    return [...next, { text: rest, number: null }];
};

export const TournamentNumberText = ({ text }) => {
    if (typeof text !== "string") return text ?? null;

    return (
        <>
            {translatedParts(text).map((part, i) =>
                part.number ? (
                    <TournamentNumber key={i} theme={getAnniversaryTheme(tournamentNumberValueOf(part.number))}>
                        {part.text}
                    </TournamentNumber>
                ) : (
                    part.text
                )
            )}
        </>
    );
};
