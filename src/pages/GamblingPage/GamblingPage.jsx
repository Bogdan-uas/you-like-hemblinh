import { AnimatePresence } from "framer-motion";
import css from "./GamblingPage.module.css";
import Header from "../../components/Header/Header";
import useGamblingGame from "./logic/useGamblingGame.js";
import ModePicker from "./screens/ModePicker.jsx";
import RunIntro from "./screens/RunIntro.jsx";
import GameBoard from "./screens/GameBoard.jsx";
import GameOverScreen from "./screens/GameOverScreen.jsx";
import HallOfFame from "./screens/HallOfFame.jsx";
import { useGambleKey, useSpecialModeSettings } from "../SpecialModePage/logic/settings.js";
import { useSettingsOpen } from "../../components/GameShell/activeGame.js";
import { useTabTitle } from "../../components/TabTitle/tabTitle.js";
import { runTitle } from "./logic/runTitle.js";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";

const GamblingPage = () => {
    const g = useGamblingGame();
    const settings = useSpecialModeSettings();
    const { open: isSettingsOpen } = useSettingsOpen();
    useGlobalTips();
    useTabTitle(runTitle(g));

    useGambleKey({
        code: settings.gpGambleKey,
        hold: settings.gpHoldToGamble,
        proceeds: settings.gpGambleKeyProceeds,
        enabled: !isSettingsOpen,
    });

    return (
        <>
            <Header
                isGameWon={g.isGameWon}
                setIsRestartModalOpen={() => g.setIsRestartModalOpen(true)}
                setIsTerminateModalOpen={() => g.setIsTerminateModalOpen(true)}
                isButtonLocked={g.isButtonLocked}
                pageLink={{ label: "Special Mode", onClick: () => g.navigate("/special-mode"), locked: g.isButtonLocked }}
            />
            <div className={css.container}>
                {g.showDifficultyOverlay && g.hallReady && <ModePicker g={g} />}
                {g.showIntro && <RunIntro g={g} />}
                {!g.showIntro && !g.showDifficultyOverlay && <GameBoard g={g} />}
                <GameOverScreen g={g} />
                <AnimatePresence>{g.showHallOfFame ? <HallOfFame key="hall" g={g} /> : null}</AnimatePresence>
            </div>
        </>
    );
};

export default GamblingPage;
