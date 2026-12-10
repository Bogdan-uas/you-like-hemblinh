import { useMemo } from "react";
import { FaPlay } from "react-icons/fa6";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import page from "../SpecialModePage.module.css";
import ph from "./Phantom.module.css";
import { PHANTOM_TROPHY_NAME, canRewatch, eggOf, formatEggDate, witnessOf } from "./phantomQuest.js";
import { progressRequestPhantomSeries, useProgress } from "../progress/progressStore.js";
import { achievementById, achievementXp, SECRET_ID } from "../progress/progressConfig.js";
import { formatXp } from "../progress/progressUi.js";
import { getAllTeams64 } from "../logic/teams.js";
import { formatOrdinal } from "../logic/teamData.js";

export function PhantomShrine({ progress }) {
    const egg = eggOf(progress);
    const teams = useMemo(() => getAllTeams64(), []);
    const { ui } = useProgress();
    if (!egg.won) return null;
    const rewatch = !!ui.phantomHost && canRewatch(egg.attempts.find((attempt) => attempt.id === egg.won.attemptId));
    const witness = witnessOf(teams, egg.won.witnessId);
    const index = egg.attempts.findIndex((attempt) => attempt.id === egg.won.attemptId);
    const tries = index >= 0 ? index + 1 : egg.attempts.length;
    const secret = achievementById[SECRET_ID];
    return (
        <div className={ph.shrine}>
            <span className={ph.shrine_plinth}>
                <span className={ph.shrine_trophy}>
                    <EpicTrophyIcon variant="phantom" size={150} title={PHANTOM_TROPHY_NAME} />
                </span>
                <span className={ph.shrine_top} />
                <span className={ph.shrine_plate}>{formatEggDate(egg.won.at)}</span>
            </span>
            <div className={ph.shrine_text}>
                <b>{PHANTOM_TROPHY_NAME}</b>
                <span>
                    Team {witness?.name ?? "?"} beat Team Phantom {egg.won.score.join(":")} on {formatEggDate(egg.won.at)}
                    {tries > 1 ? `, at the ${formatOrdinal(tries)} attempt` : ", at the very first attempt"}. It gave you {secret.name}, a Secret achievement worth {formatXp(achievementXp(secret))} XP.
                </span>
                {rewatch ? (
                    <button type="button" className={`${page.cancel_button} ${ph.ghost_button} ${ph.shrine_button}`} onClick={() => progressRequestPhantomSeries({ replayId: egg.won.attemptId })}>
                        <FaPlay aria-hidden="true" /> Rewatch the win
                    </button>
                ) : null}
            </div>
        </div>
    );
}
