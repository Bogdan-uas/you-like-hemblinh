import { useState } from "react";
import cos from "./Cosmetics.module.css";
import { ShowCanvas } from "./shows/ShowCanvas.jsx";

export function WinConfetti({ kind, onDone }) {
    const [played, setPlayed] = useState(false);
    if (!kind || played) return null;
    return (
        <ShowCanvas
            type="confetti"
            kind={kind}
            className={cos.cf_layer}
            onDone={() => {
                setPlayed(true);
                onDone?.();
            }}
        />
    );
}
