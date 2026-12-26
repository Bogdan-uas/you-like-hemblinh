import { useEffect, useRef, useState } from "react";
import { waitForCard } from "./hallCardWait.js";
import css from "./HallCard.module.css";

export const HallCardSlot = ({ id, eager = false, children }) => {
    const [ready, setReady] = useState(eager);
    const ref = useRef(null);

    useEffect(() => {
        if (ready || !ref.current) return undefined;
        return waitForCard(ref.current, () => setReady(true));
    }, [ready]);

    return ready ? children() : <div ref={ref} className={css.shell} data-hall-id={id} aria-hidden="true" />;
};
