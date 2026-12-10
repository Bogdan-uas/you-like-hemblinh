import css from "../SpecialModePage.module.css";
import { FadeOut } from "../components/FadeOut.jsx";

export function GameControlModals({ controls, exhibition = null }) {
    const {
        isRestartModalOpen,
        confirmRestart,
        isTerminateModalOpen,
        confirmTerminate,
        setIsRestartModalOpen,
        setIsTerminateModalOpen,
    } = controls;


    return (
        <>
                <FadeOut>{isRestartModalOpen && (
                    <div className={css.restart_modal} data-key-blocker>
                        <p className={css.restart_text}>
                            Are you sure you want to restart the game? <br /> <strong>You will NOT be able to revert this action!</strong>
                        </p>
                        <div className={css.restart_buttons}>
                            <button
                                className={css.cancel_button}
                                onClick={() => setIsRestartModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className={css.confirm_button}
                                onClick={confirmRestart}
                            >
                                Restart
                            </button>
                        </div>
                    </div>
                )}</FadeOut>

                <FadeOut>{isTerminateModalOpen && (
                    <div className={css.restart_modal} data-key-blocker>
                        <p className={css.restart_text}>
                            {exhibition === "replay" ? "Stop the rewatch?" : exhibition ? (
                                <>
                                    Are you sure you want to leave the exhibition? <br /> <strong>This series will not be kept!</strong>
                                </>
                            ) : (
                                "Are you sure you want to terminate the game?"
                            )}
                        </p>
                        <div className={css.restart_buttons}>
                            <button
                                className={css.cancel_button}
                                onClick={() => setIsTerminateModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className={css.confirm_button}
                                onClick={confirmTerminate}
                            >
                                {exhibition ? "Leave" : "Terminate"}
                            </button>
                        </div>
                    </div>
                )}</FadeOut>

        </>
    );
}
