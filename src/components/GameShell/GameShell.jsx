import { useCallback, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ActiveGameContext, SettingsOpenContext, gameOfPath } from "./activeGame.js";
import { SettingsContext, loadSettings, saveSettings } from "../../pages/SpecialModePage/logic/settings.js";
import { SettingsPanel } from "../../pages/SpecialModePage/components/SettingsPanel.jsx";
import { ProgressLayer } from "../../pages/SpecialModePage/progress/ProgressLayer.jsx";
import { FestiveDock, SeasonLayer } from "../../pages/SpecialModePage/seasons/SeasonLayer.jsx";

export default function GameShell() {
    const { pathname } = useLocation();
    const game = gameOfPath(pathname);
    const [settings, setSettings] = useState(loadSettings);
    const [open, setOpen] = useState(false);
    const [openGame, setOpenGame] = useState(game);
    if (open && openGame !== game) {
        setOpenGame(game);
        setOpen(false);
    }

    const updateSettings = useCallback((next) => {
        setSettings(next);
        saveSettings(next);
    }, []);

    const openValue = useMemo(() => ({
        open,
        setOpen: (next) => {
            setOpenGame(game);
            setOpen(next);
        },
    }), [open, game]);

    return (
        <ActiveGameContext.Provider value={game}>
            <SettingsContext.Provider value={settings}>
                <SettingsOpenContext.Provider value={openValue}>
                    <Outlet />
                    <SettingsPanel game={game} settings={settings} onChange={updateSettings} open={open} setOpen={openValue.setOpen} />
                    <ProgressLayer />
                    {game === "special" ? <SeasonLayer /> : <FestiveDock />}
                </SettingsOpenContext.Provider>
            </SettingsContext.Provider>
        </ActiveGameContext.Provider>
    );
}
