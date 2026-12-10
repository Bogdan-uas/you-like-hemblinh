import { useMemo, useState } from "react";
import { FaPlay } from "react-icons/fa6";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";
import { canRewatch, PHANTOM_TEAM, PHANTOM_TROPHY_NAME, eggOf, formatEggDate, stageAtLeast, witnessOf } from "./phantomQuest.js";
import { progressRequestPhantomSeries, useProgress } from "../progress/progressStore.js";
import { getAllTeams64 } from "../logic/teams.js";

const CRACKS = "M18 0L52 92L30 148L78 236L60 300L104 392L86 470L120 560L112 624M52 92L96 110M78 236L36 262M104 392L148 380M86 470L48 500";

function SealedCard({ egg, witness }) {
    const [shake, setShake] = useState(0);
    const won = !!egg.won;
    const named = stageAtLeast(egg, "witness");
    const line = won ? `Beaten on ${formatEggDate(egg.won.at)} · ${egg.won.score.join(":")}` : named ? `The last witness keeps a carving${witness ? `: Team ${witness.name}` : ""}.` : "Look where no city stands.";
    return (
        <button type="button" className={ph.sealed} data-won={won || undefined} key={shake} data-shake={shake ? "" : undefined} onClick={() => setShake((n) => n + 1)} data-hall-fade="">
            {won ? null : (
                <svg className={ph.sealed_cracks} viewBox="0 0 320 624" preserveAspectRatio="none" aria-hidden="true">
                    <path d={CRACKS} />
                </svg>
            )}
            <span className={ph.sealed_kicker}>{won ? "Season 0 · Exhibition" : "Unknown event"}</span>
            <span className={ph.sealed_trophy}>
                <EpicTrophyIcon variant="phantom" size={170} title={won ? PHANTOM_TROPHY_NAME : undefined} />
            </span>
            <span className={ph.sealed_name}>{named || won ? "Team Phantom" : "Team Ph…"}</span>
            <span className={ph.sealed_line}>{line}</span>
            {won ? <span className={ph.sealed_title}>{PHANTOM_TROPHY_NAME}</span> : null}
        </button>
    );
}

function AttemptCard({ attempt, number, teams }) {
    const witness = witnessOf(teams, attempt.witnessId) ?? { name: attempt.witnessName ?? "Unknown", color: "#8a8d99" };
    const rewatch = canRewatch(attempt);
    return (
        <button type="button" className={ph.attempt} data-won={attempt.won} data-still={rewatch ? undefined : ""} onClick={rewatch ? () => progressRequestPhantomSeries({ replayId: attempt.id }) : undefined} data-hall-fade="">
            <span className={ph.attempt_head}>
                <span className={ph.attempt_kicker}>Season 0 · Exhibition</span>
                <span className={ph.attempt_date}>{formatEggDate(attempt.at)}</span>
                <span className={ph.attempt_title}>Attempt #{number}</span>
            </span>
            <span className={ph.attempt_teams}>
                <span className={ph.attempt_team}>
                    <span className={ph.attempt_circle} style={{ background: witness.gradient || witness.color, boxShadow: witness.shadow }} />
                    <span>Team {witness.name}</span>
                </span>
                <span className={ph.attempt_score}>
                    <b>{attempt.setLeft}</b>:<b>{attempt.setRight}</b>
                </span>
                <span className={ph.attempt_team}>
                    <span className={ph.attempt_circle} style={{ background: PHANTOM_TEAM.gradient, boxShadow: PHANTOM_TEAM.shadow }}>
                        <PhantomCrest size={44} glow={false} />
                    </span>
                    <span>Team {PHANTOM_TEAM.name}</span>
                </span>
            </span>
            <span className={ph.attempt_sets}>
                {attempt.sets.map((set, i) => (
                    <span key={i} data-winner={set.winner}>
                        Set {i + 1} · {set.left} : {set.right}
                        {set.pens ? " · Pens" : set.er ? " · ER" : set.ot ? " · OT" : ""}
                    </span>
                ))}
            </span>
            <span className={ph.attempt_result}>{attempt.won ? `Team ${witness.name} won` : "Team Phantom won"}</span>
            {rewatch ? (
                <span className={ph.attempt_rewatch}>
                    <FaPlay aria-hidden="true" /> Rewatch
                </span>
            ) : null}
        </button>
    );
}

export function PhantomHall() {
    const { progress } = useProgress();
    const egg = eggOf(progress);
    const teams = useMemo(() => getAllTeams64(), []);
    if (!stageAtLeast(egg, "cracked")) return null;
    const witness = witnessOf(teams, egg.witnessId);
    const attempts = egg.attempts.map((attempt, i) => ({ attempt, number: i + 1 })).reverse();
    return (
        <>
            {stageAtLeast(egg, "witness") ? (
                <div className={ph.pillar} data-hall-fade="">
                    <span className={ph.pillar_kicker}>Season</span>
                    <span className={ph.pillar_number}>0</span>
                    <span className={ph.pillar_state}>{egg.won ? "Ended" : "Never ended"}</span>
                </div>
            ) : null}
            <SealedCard egg={egg} witness={witness} />
            {attempts.map(({ attempt, number }) => (
                <AttemptCard key={attempt.id} attempt={attempt} number={number} teams={teams} />
            ))}
        </>
    );
}
