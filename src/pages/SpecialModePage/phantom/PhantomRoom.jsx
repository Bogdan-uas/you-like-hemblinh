import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";
import { PHANTOM_TROPHY_NAME, canRewatch, eggOf, formatEggDate, stageAtLeast } from "./phantomQuest.js";
import { progressOpenArena, progressPatchEgg, progressRequestPhantomSeries, useProgress } from "../progress/progressStore.js";

const isWitness = (egg, team) => !!team && egg.witnessId != null && String(egg.witnessId) === String(team.id) && stageAtLeast(egg, "witness");

export function PhantomCarving({ team }) {
    const { progress } = useProgress();
    const egg = eggOf(progress);
    if (!isWitness(egg, team)) return null;
    const summon = () => {
        if (egg.stage === "witness") progressPatchEgg({ summonedAt: new Date().toISOString() });
        if (stageAtLeast(egg, "met")) progressRequestPhantomSeries({ witnessId: team.id });
        else progressOpenArena({ mode: "live", witnessId: team.id });
    };
    return (
        <button type="button" className={ph.carving} onClick={summon} title={stageAtLeast(egg, "met") ? "Call Team Phantom again" : "A carving"} aria-label="A carving on the pedestal">
            <PhantomCrest size={34} glow={false} />
        </button>
    );
}

export function PhantomRoomTrophy({ team }) {
    const { progress } = useProgress();
    const egg = eggOf(progress);
    if (!isWitness(egg, team) || !egg.won || String(egg.won.witnessId) !== String(team.id)) return null;
    return (
        <span className={ph.room_trophy}>
            <button type="button" className={ph.room_trophy_item} onClick={() => progressRequestPhantomSeries({ replayId: egg.won.attemptId })} title={canRewatch(egg.attempts.find((attempt) => attempt.id === egg.won.attemptId)) ? `${PHANTOM_TROPHY_NAME} · rewatch the win` : PHANTOM_TROPHY_NAME}>
                <EpicTrophyIcon variant="phantom" size="10em" />
            </button>
            <span className={ph.room_trophy_base}>
                <span className={ph.room_trophy_plate}>
                    <b>Beat Team Phantom</b>
                    <span>
                        {formatEggDate(egg.won.at)} · {egg.won.score.join(":")}
                    </span>
                </span>
            </span>
        </span>
    );
}
