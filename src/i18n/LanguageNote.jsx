import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { readAccount } from "../cloud/account.js";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { BILINGUAL_ID } from "../pages/SpecialModePage/progress/progressConfig.js";
import { progressUnlockSecret } from "../pages/SpecialModePage/progress/progressStore.js";
import own from "./Language.module.css";
import { changeLanguage, isPrank, isPrankWaiting, startPrank, takeLanguageNote } from "./language.js";
import { PrankNote } from "./PrankNote.jsx";
import { JOKE, isPlainPage, notePrankDue } from "./prank.js";

const NOTE_MS = 12000;
const PRANK_MS = 60000;
const PRANK_DELAY_MS = 2500;
const LOOK_MS = 5000;
const LOOKS = 36;

const NOTES = {
    1: () =>
        toast.always(
            <span className={own.note}>
                The website is in your language now. You can change it in the settings.
                <button type="button" lang="en" translate="no" className={own.back} onClick={() => changeLanguage("en")}>
                    Back to English
                </button>
            </span>,
            { icon: "🌍", duration: NOTE_MS },
        ),
    fools: () =>
        toast.always(
            <span className={own.note}>
                <span>
                    <b>April Fools!</b> Nobody speaks Gäämblïsh. If you miss it anyway, it&apos;s in the language settings now.
                </span>
                <button type="button" className={own.back} onClick={() => changeLanguage(JOKE)}>I miss it</button>
            </span>,
            { icon: "🃏", duration: NOTE_MS },
        ),
    joke: () => {
        progressUnlockSecret(BILINGUAL_ID, "language");
        toast.always("Welcome! Not many people speak Gäämblïsh. Nobody, actually.", { icon: "🎩", duration: 5000 });
    },
};

export function LanguageNote() {
    const { pathname, search } = useLocation();
    const isDue = useRef(false);

    useEffect(() => {
        if (!isPrankWaiting) return undefined;
        let looks = 0;
        const timer = setInterval(() => {
            if (!document.hidden) looks += 1;
            if (looks < LOOKS) return;
            clearInterval(timer);
            isDue.current = notePrankDue();
        }, LOOK_MS);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!isDue.current || search || isPlainPage() || readAccount().job || document.documentElement.hasAttribute("data-series-on")) return;
        startPrank();
    }, [pathname, search]);

    useEffect(() => {
        NOTES[takeLanguageNote()]?.();
        if (!isPrank) return undefined;
        const timer = setTimeout(() => toast.always(<PrankNote />, { icon: "🌍", duration: PRANK_MS, variant: "plain" }), PRANK_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);
    return null;
}
