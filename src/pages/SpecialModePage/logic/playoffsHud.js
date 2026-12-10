import { FM_GROUP } from "./masters.jsx";
import { SKYLINES_ROOF } from "./skylines.jsx";

export const usesPlayoffsHud = (type, { skylineRound = null, pemGroup = null } = {}) =>
    type === "playoffs" || (type === "skyline" && skylineRound === SKYLINES_ROOF) || (type === "pemGroup" && pemGroup === FM_GROUP);
