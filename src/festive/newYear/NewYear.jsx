import { Suspense, lazy, useEffect, useState } from "react";
import { secondsLeft, useNewYear } from "./midnight.js";
import { FireworkIcon } from "../FireworkIcon.jsx";
import css from "./NewYear.module.css";

const loadNight = () => import("./NewYearNight.jsx");
const NewYearNight = lazy(loadNight);

const clockOf = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function CountdownPill() {
    const [left, setLeft] = useState(secondsLeft);
    useEffect(() => {
        loadNight();
        const timer = setInterval(() => setLeft(secondsLeft()), 200);
        return () => clearInterval(timer);
    }, []);
    return (
        <div className={css.pill} role="timer">
            <FireworkIcon aria-hidden="true" />
            <span>New Year in</span>
            <b>{clockOf(left)}</b>
        </div>
    );
}

export default function NewYear() {
    const night = useNewYear();
    if (night.phase === "soon") return <CountdownPill />;
    if (night.phase !== "show") return null;
    return (
        <Suspense fallback={null}>
            <NewYearNight key={night.from} year={night.year} lead={night.lead} late={night.late} from={night.from} />
        </Suspense>
    );
}
