import { FitScene } from "../../../../../../components/FitBox/FitDown.jsx";
import { teamVars } from "../erView.js";
import { END_SCREENS, FALLBACK_END } from "./endScreens.js";

export const ErSeriesEnd = ({ endKey, seriesState, celebrate = true, coins = false, official = false }) => {
    const { leftTeam, rightTeam, playerWonSets, playerLostSets } = seriesState;
    const Screen = END_SCREENS[endKey] ?? FALLBACK_END;
    const side = playerWonSets > playerLostSets ? "left" : "right";
    const team = side === "left" ? leftTeam : rightTeam;
    const end = {
        side,
        team,
        sets: [playerWonSets, playerLostSets],
        text: `Team ${team?.name} wins the series`,
        vars: teamVars(team),
        still: !celebrate,
        coins,
        official,
    };
    return (
        <FitScene width={Screen === FALLBACK_END ? 820 : 1240}>
            <Screen end={end} />
        </FitScene>
    );
};
