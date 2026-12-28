import { useRef, useState } from "react";
import css from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import own from "./Language.module.css";
import { allLanguages, changeLanguage, language } from "./language.js";
import { JOKE, findJoke, isJokeFound } from "./prank.js";

const ENGLISH_LINES = [
    "You already speak English.",
    "Still English.",
    "It doesn't get more English than this.",
    "We even write colour with a u for you.",
    "Please stop. The button is getting warm.",
    "Alright, alright. There is one more language, but nobody ever asked for it.",
    "Here you go: Gäämblïsh. No refunds.",
];

export function LanguagePicker() {
    const [languages, setLanguages] = useState(allLanguages);
    const [isNew, setIsNew] = useState(false);
    const clicksRef = useRef(0);
    if (languages.length < 2) return null;

    const askForEnglish = () => {
        const at = clicksRef.current;
        clicksRef.current += 1;
        if (clicksRef.current === ENGLISH_LINES.length) {
            findJoke();
            setLanguages(allLanguages());
            setIsNew(true);
        }
        toast.always(
            <span className={own.steps}>
                {ENGLISH_LINES.map((line, i) => (
                    <span key={line} className={own.step} data-on={i === at || undefined}>{line}</span>
                ))}
            </span>,
            { id: "english", icon: "💂", duration: 3500 },
        );
    };

    const choose = (id) => (id === "en" && language === "en" && !isJokeFound() ? askForEnglish() : changeLanguage(id));

    return (
        <>
            <h3 className={css.settings_section_title}>Language</h3>
            <div className={css.settings_row}>
                <div className={css.settings_option}>
                    <p className={css.settings_info_text}>Language of the website</p>
                    <p className={css.settings_hint}>Tournaments keep their names in every language. The page reloads once to switch. The languages marked as Beta can still have mistakes, and the pictures of the Info Page are only in English.</p>
                    <div className={own.grid} role="radiogroup" aria-label="Language of the website">
                        {languages.map(({ id, name, beta }) => (
                            <button
                                key={id}
                                type="button"
                                role="radio"
                                aria-checked={id === language}
                                lang={id}
                                translate="no"
                                className={`${css.settings_choice_option} ${own.option} ${id === language ? css.settings_choice_option_active : ""}`}
                                data-new={(isNew && id === JOKE) || undefined}
                                data-no-press
                                onClick={() => choose(id)}
                            >
                                {name}
                                {beta ? <span className={own.beta}>Beta</span> : null}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
