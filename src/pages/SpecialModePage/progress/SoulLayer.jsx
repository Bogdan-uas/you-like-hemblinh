import { useEffect, useLayoutEffect, useRef } from "react";
import css from "./Progress.module.css";
import { trailClassesOf, useWorn } from "./cosmeticLooks.js";
import { bridge, launchSouls } from "./progressMotion.js";

const scaled = (point, zoom) => (point ? { x: point.x / zoom, y: point.y / zoom } : point);

export function SoulLayer({ zoom = 1 }) {
    const ref = useRef(null);
    const { trail } = useWorn();
    const trailRef = useRef(trail);

    useLayoutEffect(() => {
        trailRef.current = trail;
    }, [trail]);

    useEffect(() => {
        const before = bridge.token;
        const launch = (token) => launchSouls(ref.current, trailClassesOf(trailRef.current), { ...token, from: scaled(token.from, zoom), to: scaled(token.to, zoom) });
        bridge.token = launch;
        return () => {
            if (bridge.token === launch) bridge.token = before;
        };
    }, [zoom]);

    return <div ref={ref} className={css.token_layer} style={zoom === 1 ? undefined : { zoom }} aria-hidden="true" />;
}
