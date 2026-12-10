import { useEffect, useMemo } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import page from "../SpecialModePage.module.css";
import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";
import { PHANTOM_TEAM, PHANTOM_TROPHY_NAME, canRewatch, eggOf, witnessOf } from "./phantomQuest.js";
import { progressCloseArena, progressRequestPhantomSeries, useProgress } from "../progress/progressStore.js";
import { achievementById, achievementXp, SECRET_ID } from "../progress/progressConfig.js";
import { formatXp } from "../progress/progressUi.js";
import { getAllTeams64 } from "../logic/teams.js";

const UNKNOWN = { id: "?", name: "Unknown", color: "#8a8d99", gradient: "#8a8d99" };

const EASE = [0.22, 1, 0.36, 1];
const FLICKER = { opacity: [0, 0.55, 0.12, 0.8, 0.35, 1], times: [0, 0.18, 0.34, 0.55, 0.72, 1] };
const TITLE = [..."TEAM PHANTOM"];

const SummonBack = () => (
    <span className={ph.summon_back} aria-hidden="true">
        <span className={ph.intro_moon} />
        <span className={ph.backdrop_fog} />
        <span className={ph.backdrop_fog} data-slow="" />
        <span className={ph.backdrop_fog} data-low="" />
        <span className={ph.backdrop_veil} />
    </span>
);

function Reveal({ witness, onFace, onLeave }) {
    const facts = [
        { label: "Leaderboard", value: "Never listed" },
        { label: "Sets lost", value: "None remembered" },
        {
            label: "Last seen by",
            value: (
                <>
                    <span className={ph.summon_dot} style={{ background: witness.gradient || witness.color }} />
                    Team {witness.name}
                </>
            ),
        },
    ];
    return (
        <motion.div key="reveal" className={ph.summon} exit={{ opacity: 0, y: -40, transition: { duration: 0.45, ease: "easeIn" } }}>
            <motion.span className={ph.summon_crest} initial={{ opacity: 0, y: 40 }} animate={{ ...FLICKER, y: 0 }} transition={{ opacity: { duration: 1.1, delay: 0.25, ease: "linear" }, y: { duration: 1.4, delay: 0.25, ease: EASE } }}>
                <span className={ph.summon_halo} aria-hidden="true" />
                <span className={ph.summon_face}>
                    <PhantomCrest size={190} />
                </span>
            </motion.span>
            <motion.span className={ph.reveal_kicker} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.05, ease: EASE }}>
                Season 0 · Point Nemo
            </motion.span>
            <h2 className={`${ph.intro_title} ${ph.summon_title}`} aria-label="Team Phantom">
                {TITLE.map((letter, i) => (
                    <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 1.2 + i * 0.05, ease: EASE }}>
                        {letter}
                    </motion.span>
                ))}
            </h2>
            <motion.span className={ph.intro_thread} aria-hidden="true" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.8, delay: 1.75, ease: EASE }} />
            <div className={ph.summon_facts}>
                {facts.map((fact, i) => (
                    <motion.span key={fact.label} className={ph.summon_fact} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 2.05 + i * 0.15, ease: EASE }}>
                        <span className={ph.summon_fact_label}>{fact.label}</span>
                        <span className={ph.summon_fact_value}>{fact.value}</span>
                    </motion.span>
                ))}
            </div>
            <motion.p className={ph.summon_text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 2.6 }}>
                Team {witness.name} has to face them in an exhibition. It counts for nothing but this.
            </motion.p>
            <motion.span className={ph.reveal_buttons} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 2.85, ease: EASE }}>
                <button type="button" className={`${page.confirm_button} ${ph.summon_go}`} onClick={onFace}>
                    Face them
                </button>
                <button type="button" className={`${page.cancel_button} ${ph.summon_skip}`} onClick={onLeave}>
                    Not now
                </button>
            </motion.span>
        </motion.div>
    );
}

const setNote = (set) => (set.pens ? " · Pens" : set.er ? " · ER" : set.ot ? " · OT" : "");

function Result({ attempt, witness, firstWin, onAgain, onRewatch, onLeave }) {
    const won = attempt.won;
    const secret = achievementById[SECRET_ID];
    const title = [...(won ? "The veil lifts" : "The fog closes again").toUpperCase()].map((letter) => (letter === " " ? "\u00a0" : letter));
    const lead = won ? 1.1 : 0.7;
    const after = lead + title.length * 0.04 + 0.35;
    const rewards = won && firstWin
        ? [
              { label: "Secret achievement", value: secret.name, note: `+${formatXp(achievementXp(secret))} XP` },
              { label: "Level tab", value: PHANTOM_TROPHY_NAME, note: "A trophy of its own" },
              { label: "Trophy room", value: `Team ${witness.name}`, note: "A plate for the win" },
          ]
        : [];
    const buttons = [
        !won ? { label: "Try again", onClick: onAgain } : null,
        onRewatch ? { label: "Rewatch", onClick: onRewatch } : null,
        { label: "Leave", onClick: onLeave },
    ].filter(Boolean);
    return (
        <motion.div key="result" className={ph.summon} exit={{ opacity: 0, y: -40, transition: { duration: 0.45, ease: "easeIn" } }}>
            {won ? (
                <motion.span className={ph.summon_crest} initial={{ opacity: 0, y: 70, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
                    <span className={ph.verdict_beam} aria-hidden="true" />
                    <span className={ph.summon_halo} aria-hidden="true" />
                    <span className={ph.summon_face}>
                        <EpicTrophyIcon variant="phantom" size={180} title={PHANTOM_TROPHY_NAME} />
                    </span>
                </motion.span>
            ) : (
                <motion.span className={ph.summon_crest} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EASE }}>
                    <span className={ph.summon_halo} aria-hidden="true" />
                    <span className={`${ph.summon_face} ${ph.verdict_fade}`}>
                        <PhantomCrest size={150} />
                    </span>
                </motion.span>
            )}
            <motion.span className={ph.reveal_kicker} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: lead - 0.15, ease: EASE }}>
                Season 0 · Exhibition
            </motion.span>
            <h2 className={`${ph.intro_title} ${ph.verdict_title}`} aria-label={won ? "The veil lifts" : "The fog closes again"}>
                {title.map((letter, i) => (
                    <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: lead + i * 0.04, ease: EASE }}>
                        {letter}
                    </motion.span>
                ))}
            </h2>
            <motion.span className={ph.intro_thread} aria-hidden="true" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: won ? 1 : 0.45 }} transition={{ duration: 0.8, delay: after - 0.2, ease: EASE }} />
            <motion.div className={ph.verdict} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: after, ease: EASE }}>
                <span className={ph.verdict_team} data-won={won || undefined}>
                    <span className={ph.verdict_disc} style={{ background: witness.gradient || witness.color }} />
                    <span>Team {witness.name}</span>
                </span>
                <span className={ph.verdict_score}>
                    <b data-won={won || undefined}>{attempt.setLeft}</b>
                    <i>:</i>
                    <b data-won={!won || undefined}>{attempt.setRight}</b>
                </span>
                <span className={ph.verdict_team} data-won={!won || undefined}>
                    <span className={ph.verdict_disc} style={{ background: PHANTOM_TEAM.gradient }}>
                        <PhantomCrest size={40} glow={false} />
                    </span>
                    <span>Team {PHANTOM_TEAM.name}</span>
                </span>
                <span className={ph.verdict_sets}>
                    {attempt.sets.map((set, i) => (
                        <span key={i} data-winner={set.winner}>
                            Set {i + 1} · {set.left}:{set.right}
                            {setNote(set)}
                        </span>
                    ))}
                </span>
            </motion.div>
            {rewards.length ? (
                <div className={ph.summon_facts}>
                    {rewards.map((reward, i) => (
                        <motion.span key={reward.label} className={ph.summon_fact} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: after + 0.3 + i * 0.15, ease: EASE }}>
                            <span className={ph.summon_fact_label}>{reward.label}</span>
                            <span className={ph.summon_fact_value}>{reward.value}</span>
                            <span className={ph.verdict_note}>{reward.note}</span>
                        </motion.span>
                    ))}
                </div>
            ) : null}
            <motion.p className={ph.summon_text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: after + (rewards.length ? 0.8 : 0.35) }}>
                {won
                    ? firstWin
                        ? `The trophy, ${PHANTOM_TROPHY_NAME}, is yours.`
                        : "Beaten once more. This one is kept in the Hall of Fame as well."
                    : `The attempt is kept in the Hall of Fame, and the carving in the trophy room of Team ${witness.name} can call them again.`}
            </motion.p>
            <motion.span className={ph.reveal_buttons} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: after + (rewards.length ? 1 : 0.55), ease: EASE }}>
                {buttons.map((button, i) => (
                    <button key={button.label} type="button" className={i === 0 ? `${page.confirm_button} ${ph.summon_go}` : `${page.cancel_button} ${ph.summon_skip}`} onClick={button.onClick}>
                        {button.label}
                    </button>
                ))}
            </motion.span>
        </motion.div>
    );
}

export function PhantomArena({ arena }) {
    const { progress } = useProgress();
    const egg = eggOf(progress);
    const teams = useMemo(() => getAllTeams64(), []);
    const attempt = arena.mode === "result" ? egg.attempts.find((item) => item.id === arena.attemptId) ?? null : null;
    const witness = witnessOf(teams, attempt?.witnessId ?? arena.witnessId ?? egg.witnessId) ?? UNKNOWN;

    useEffect(() => lockPageScroll(), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            e.stopImmediatePropagation();
            progressCloseArena();
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, []);

    const face = () => {
        if (!progressRequestPhantomSeries({ witnessId: witness.id })) progressCloseArena();
    };

    return (
        <motion.div className={ph.arena} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} role="dialog" aria-label="Team Phantom" data-lenis-prevent>
            <SummonBack />
            <AnimatePresence mode="wait">
                {arena.mode === "result" && attempt ? (
                    <Result
                        key="result"
                        attempt={attempt}
                        witness={witness}
                        firstWin={!!arena.firstWin}
                        onAgain={() => progressRequestPhantomSeries({ witnessId: attempt.witnessId })}
                        onRewatch={canRewatch(attempt) ? () => progressRequestPhantomSeries({ replayId: attempt.id }) : null}
                        onLeave={progressCloseArena}
                    />
                ) : arena.mode === "result" ? null : (
                    <Reveal key="reveal" witness={witness} onFace={face} onLeave={progressCloseArena} />
                )}
            </AnimatePresence>
        </motion.div>
    );
}
