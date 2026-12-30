import { ER_TRACKS } from "./erTracks.js";
import { erTrackViewOf } from "./erView.js";
import { erKeyOf } from "./erKeys.js";

export const ErTrack = ({ hud, official = null, onTileClick, ...props }) => {
    const Track = ER_TRACKS[erKeyOf(hud, official)];
    const jump = (round) => {
        if (!round.roundKey || !onTileClick) return null;
        const go = () => onTileClick(round);
        return {
            "data-ext-round-key": round.roundKey,
            "data-jump": "true",
            role: "button",
            tabIndex: 0,
            title: `Go to Round ${round.roundNumber}`,
            onClick: go,
            onKeyDown: (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                go();
            },
        };
    };
    return <Track view={erTrackViewOf(props)} jump={jump} official={!!official} />;
};
