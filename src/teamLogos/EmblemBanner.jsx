import { logoPictureOf } from "./collectorArt.js";
import { lookOf } from "./teamLook.js";

export function EmblemBanner({ team }) {
    return (
        <>
            <path d="M-9.5 -12 H9.5 V14 L0 8.5 L-9.5 14 Z" fill={lookOf(team).on} stroke={team.color.slice(0, 7)} strokeWidth="1.3" />
            <image href={logoPictureOf(team)} x="-9.2" y="-11.2" width="18.4" height="18.4" />
            <rect x="-12" y="-14.2" width="24" height="3" rx="1.5" fill="#f0cd6d" stroke="#7a5310" strokeWidth="0.7" />
        </>
    );
}
