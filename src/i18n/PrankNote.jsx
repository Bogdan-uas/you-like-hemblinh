import { useState } from "react";
import own from "./Language.module.css";
import { changeLanguage, homeLanguage } from "./language.js";
import { PRANK_TEXTS } from "./prankTexts.js";

const SEARCH_MS = 3000;

const home = PRANK_TEXTS[homeLanguage] ? homeLanguage : "en";
const texts = PRANK_TEXTS[home];
const spoken = home === "en" ? {} : { lang: home, translate: "no" };

export function PrankNote() {
    const [step, setStep] = useState(0);

    const goTo = (next) => (event) => {
        event.stopPropagation();
        setStep(next);
        if (next === 2) setTimeout(() => changeLanguage(homeLanguage), SEARCH_MS);
    };

    return (
        <span className={own.steps} onClick={step === 2 ? (event) => event.stopPropagation() : undefined}>
            <span className={own.step} data-on={step === 0 || undefined} inert={step !== 0}>
                <span {...spoken}>{texts.now}</span>
                <button type="button" className={own.back} onClick={goTo(1)} {...spoken}>{texts.back}</button>
            </span>
            <span className={own.step} data-on={step === 1 || undefined} inert={step !== 1}>
                <span {...spoken}>{texts.never}</span>
                <button type="button" className={own.back} onClick={goTo(2)} {...spoken}>{texts.no}</button>
            </span>
            <span className={own.step} data-on={step === 2 || undefined} inert={step !== 2}>
                <span {...spoken}>{texts.search}</span>
                <span className={own.search}>
                    <span className={own.search_bar} style={{ animationDuration: `${SEARCH_MS}ms` }} />
                </span>
            </span>
        </span>
    );
}
