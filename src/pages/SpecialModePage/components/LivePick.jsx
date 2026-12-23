import css from "../SpecialModePage.module.css";
import { useIsLivePick } from "../logic/livePick.js";
import { matchDomKey } from "../logic/matchDomKey.js";
import { PickBadge } from "./PickBadge.jsx";

export const LivePick = ({ match, team, className = css.card_pick }) => {
    const chosen = useIsLivePick(matchDomKey(match), team?.id);
    return chosen && !match.played ? <PickBadge className={`${className} ${css.live_pick}`} /> : null;
};
