import { Outlet, useLocation } from "react-router-dom";
import { ActiveGameContext, gameOfPath } from "./activeGame.js";
import { ProgressLayer } from "../../pages/SpecialModePage/progress/ProgressLayer.jsx";
import { FestiveDock, SeasonLayer } from "../../pages/SpecialModePage/seasons/SeasonLayer.jsx";

export default function GameShell() {
    const { pathname } = useLocation();
    const game = gameOfPath(pathname);

    return (
        <ActiveGameContext.Provider value={game}>
            <Outlet />
            <ProgressLayer />
            {game === "special" ? <SeasonLayer /> : <FestiveDock />}
        </ActiveGameContext.Provider>
    );
}
