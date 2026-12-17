import { FaEarthEurope } from "react-icons/fa6";
import css from './Header.module.css';

const Header = ({
    isGameWon = false,
    setIsRestartModalOpen,
    setIsTerminateModalOpen,
    setIsScoreBoardOpen,
    setIsScoreBoard,
    isScoreBoardResetButtonLocked,
    setIsScoreBoardResetModalOpen,
    isIntroClosed = false,
    isLeaderboardOpen = false,
    isHallOfFameOpen = false,
    setIsHallOfFameClose,
    isButtonLocked = false,
    isScoreBoardButtonLocked,
    setIsAddTournamentPlacingsModalOpen,
    setIsRemoveTournamentPlacingsModalOpen,
    showSecretButtons = false,
    hasAnyPlacings = false,
    onInfoPage,
    onHallOfFame,
    onWorldMap,
    isWorldMapOpen = false,
    onLeaveExhibition,
    pageLink,
}) => {
    if (onLeaveExhibition) {
        return (
            <header className={css.header}>
                <div className={css.bottom_buttons}>
                    <button className={`${css.restart_button} ${isButtonLocked ? css.locked : ""}`} onClick={onLeaveExhibition} disabled={isButtonLocked}>
                        Leave the exhibition?
                    </button>
                </div>
            </header>
        );
    }
    return (
        <header className={css.header}>
            <div className={css.bottom_buttons}>
                <button
                    className={`${css.restart_button} ${isButtonLocked ? css.locked : ""}`}
                    onClick={setIsRestartModalOpen}
                    disabled={isButtonLocked}
                    style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                >
                    Restart the game?
                </button>

                <button
                    className={`${css.restart_button} ${isButtonLocked ? css.locked : ""}`}
                    onClick={setIsTerminateModalOpen}
                    disabled={isButtonLocked}
                    style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                >
                    Terminate the game?
                </button>

                {isHallOfFameOpen ? (
                    <button
                        className={css.gamble_button}
                        onClick={setIsHallOfFameClose}
                        style={{ pointerEvents: isGameWon ? "none" : "auto", marginLeft: "64px" }}
                    >
                        Close Hall of Fame
                    </button>
                ) : isLeaderboardOpen ? (
                    <div className={css.bottom_buttons}>
                        <button
                            className={`${css.gamble_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                            onClick={setIsScoreBoardOpen}
                            disabled={isScoreBoardButtonLocked}
                            style={{ pointerEvents: isGameWon ? "none" : "auto", marginLeft: "64px" }}
                        >
                            Close leaderboard?
                        </button>

                        {showSecretButtons ? (
                            <button
                                className={`${css.restart_button} ${isScoreBoardResetButtonLocked ? css.locked : ""}`}
                                onClick={setIsScoreBoardResetModalOpen}
                                disabled={isScoreBoardResetButtonLocked}
                                style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                            >
                                Reset the leaderboard?
                            </button>
                        ) : null}
                    </div>
                ) : isIntroClosed ? (
                    <button
                        className={`${css.gamble_button} ${css.back_back_back_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                        onClick={setIsScoreBoard}
                        disabled={isScoreBoardButtonLocked}
                        style={{ pointerEvents: isGameWon ? "none" : "auto", marginLeft: "64px" }}
                    >
                        Leaderboard
                    </button>
                ) : onInfoPage ? (
                    <button
                        className={`${css.gamble_button} ${isButtonLocked ? css.locked : ""}`}
                        onClick={onInfoPage}
                        disabled={isButtonLocked}
                        style={{
                            pointerEvents: isGameWon ? "none" : "auto",
                            marginLeft: "64px",
                        }}
                    >
                        Info Page
                    </button>
                ) : null}

                {onHallOfFame && !isHallOfFameOpen ? (
                    <button
                        className={`${css.gamble_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                        onClick={onHallOfFame}
                        disabled={isScoreBoardButtonLocked}
                        style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                    >
                        Hall of Fame
                    </button>
                ) : null}

                {isLeaderboardOpen && !isHallOfFameOpen && onWorldMap ? (
                    <button
                        className={`${css.gamble_button} ${css.world_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                        onClick={onWorldMap}
                        disabled={isScoreBoardButtonLocked || isWorldMapOpen}
                        aria-hidden={isWorldMapOpen || undefined}
                        tabIndex={isWorldMapOpen ? -1 : undefined}
                        style={{ pointerEvents: isGameWon || isWorldMapOpen ? "none" : "auto", opacity: isWorldMapOpen ? 0 : 1 }}
                    >
                        <FaEarthEurope className={css.world_icon} aria-hidden="true" />
                        World map
                    </button>
                ) : null}

                {pageLink ? (
                    <button
                        className={`${css.gamble_button} ${css.page_link} ${pageLink.locked ? css.locked : ""}`}
                        onClick={pageLink.onClick}
                        disabled={!!pageLink.locked}
                        style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                    >
                        {pageLink.label}
                    </button>
                ) : null}

                {showSecretButtons && isLeaderboardOpen && !isHallOfFameOpen ? (
                    <div style={{ position: "fixed", top: "calc(7% + 54px)", left: "2%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                        <button
                            className={`${css.restart_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                            onClick={setIsAddTournamentPlacingsModalOpen}
                            disabled={isScoreBoardButtonLocked}
                            style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                        >
                            Add tournament placings?
                        </button>

                        {hasAnyPlacings ? (
                            <button
                                className={`${css.restart_button} ${isScoreBoardButtonLocked ? css.locked : ""}`}
                                onClick={setIsRemoveTournamentPlacingsModalOpen}
                                disabled={isScoreBoardButtonLocked}
                                style={{ pointerEvents: isGameWon ? "none" : "auto" }}
                            >
                                Remove tournament placings?
                            </button>
                        ) : null}
                    </div>
                ) : null}
            </div>
        </header>
    );
};

export default Header;