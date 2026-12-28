import { useState } from "react";
import own from "./Language.module.css";
import { changeLanguage } from "./language.js";

const SEARCH_MS = 3000;

export function PrankNote() {
    const [step, setStep] = useState(0);

    const goTo = (next) => (event) => {
        event.stopPropagation();
        setStep(next);
        if (next === 2) setTimeout(() => changeLanguage("en"), SEARCH_MS);
    };

    return (
        <span className={own.steps} onClick={step === 2 ? (event) => event.stopPropagation() : undefined}>
            <span className={own.step} data-on={step === 0 || undefined} inert={step !== 0}>
                The website is in your language now. You can change it in the settings.
                <button type="button" className={own.back} onClick={goTo(1)}>Back to English</button>
            </span>
            <span className={own.step} data-on={step === 1 || undefined} inert={step !== 1}>
                English? Never heard of it. Did you mean Gäämblïsh?
                <button type="button" className={own.back} onClick={goTo(2)}>No. English!</button>
            </span>
            <span className={own.step} data-on={step === 2 || undefined} inert={step !== 2}>
                Looking for your English...
                <span className={own.search}>
                    <span className={own.search_bar} style={{ animationDuration: `${SEARCH_MS}ms` }} />
                </span>
            </span>
        </span>
    );
}
