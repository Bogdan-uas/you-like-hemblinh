import { getAnniversaryTheme, getTournamentNumberStyle } from "../logic/winnersAndPickem.js";

const NUMBER_PATTERN = /(#\d+|Season \d+|Season [IVXLCDM]+\b)/;

const ROMAN_VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

const numberOf = (part) => {
    const digits = part.replace(/\D/g, "");
    if (digits) return Number(digits);
    const marks = part.replace(/^Season /, "").split("").map((mark) => ROMAN_VALUES[mark] ?? 0);
    return marks.reduce((sum, value, i) => sum + (value < (marks[i + 1] ?? 0) ? -value : value), 0);
};

export const TournamentNumberText = ({ text }) => {
    if (typeof text !== "string") return text ?? null;

    return (
        <>
            {text.split(NUMBER_PATTERN).map((part, i) =>
                i % 2 === 1 ? (
                    <span key={i} style={getTournamentNumberStyle(getAnniversaryTheme(numberOf(part)))}>
                        {part}
                    </span>
                ) : (
                    part
                )
            )}
        </>
    );
};
