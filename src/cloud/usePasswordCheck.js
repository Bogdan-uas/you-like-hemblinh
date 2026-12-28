import { useEffect, useState } from "react";
import { MIN_LENGTH } from "../../shared/passwordLength.js";
import { isOwnPassword } from "./logins.js";

const WAIT_MS = 600;

const ask = async (password) => {
    try {
        return (await isOwnPassword(password)) ? "right" : "wrong";
    } catch {
        return "unknown";
    }
};

export const usePasswordCheck = (password, isLeft) => {
    const [answers, setAnswers] = useState(() => new Map());
    const [asked, setAsked] = useState(null);
    const answer = answers.get(password);
    const isLong = [...password.normalize("NFKC")].length >= MIN_LENGTH;
    const isOpen = isLong && !answer && asked !== password;

    useEffect(() => {
        if (!isOpen) return undefined;
        const timer = setTimeout(async () => {
            setAsked(password);
            const found = await ask(password);
            setAnswers((old) => new Map(old).set(password, found));
        }, isLeft ? 0 : WAIT_MS);
        return () => clearTimeout(timer);
    }, [password, isLeft, isOpen]);

    if (answer) return answer;
    if (isLong) return "asking";
    return password && isLeft ? "wrong" : "empty";
};
