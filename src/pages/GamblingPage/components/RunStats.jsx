import ui from "../GamblingUi.module.css";
import { DIFFICULTIES } from "../logic/config.js";
import { fmt, fmtX, multTone } from "../logic/look.js";
import { BOOSTERS, MODIFIERS, RISKS, RISK_KEYS } from "../logic/mechanics.js";

const Stat = ({ label, value, sub, tone, valueTone }) => (
    <div className={ui.stat} data-tone-edge={tone}>
        <span className={ui.stat_label}>{label}</span>
        <span className={ui.stat_value} data-tone={valueTone}>
            {value}
            {sub ? <small>{sub}</small> : null}
        </span>
    </div>
);

const RunStats = ({ run }) => {
    const config = DIFFICULTIES[run.difficulty] ?? {};
    const bets = run.bets ?? 0;
    const wins = run.wins ?? 0;
    const hit = bets ? (wins / bets) * 100 : 0;
    const avg = bets ? run.sumX / bets : null;
    const avgBonus = bets ? (run.sumX + (run.sumBonus ?? 0)) / bets : null;
    const showBonus = avg !== null && Math.abs(avgBonus - avg) >= 0.005;
    const riskBets = run.riskBets ?? null;
    const riskTop = riskBets ? RISK_KEYS.reduce((a, k) => ((riskBets[k] ?? 0) > (riskBets[a] ?? 0) ? k : a), "normal") : null;
    const boosters = run.boosters ? Object.entries(run.boosters).filter(([, n]) => n > 0) : null;
    const boosterCount = boosters ? boosters.reduce((a, [, n]) => a + n, 0) : 0;
    const twists = (run.modifiers ?? []).filter((k) => MODIFIERS[k]);
    return (
        <div className={ui.stats}>
            <Stat label="Final points" value={fmt(run.final)} tone={run.won ? "good" : "bad"} />
            <Stat label="Highest points" value={fmt(run.best)} />
            <Stat label="Start → Goal" value={fmt(run.start)} sub={`→ ${fmt(run.goal)}`} />
            <Stat label="Bets" value={fmt(bets)} sub={`${fmt(wins)} won · ${fmt(bets - wins)} lost`} />
            <Stat label="Hit rate" value={`${hit.toFixed(1)}%`} tone={hit >= 50 ? "good" : "bad"} />
            <Stat label="Best multiplier" value={fmtX(run.bestX)} valueTone={multTone(run.bestX)} />
            <Stat label="Worst multiplier" value={fmtX(run.worstX)} valueTone={multTone(run.worstX)} />
            <Stat
                label="Avg multiplier"
                value={fmtX(avg)}
                sub={showBonus ? `${fmtX(avgBonus)} with bonuses` : null}
                valueTone={multTone(avg)}
            />
            <Stat label="Biggest win" value={fmt(run.biggestWin)} />
            <Stat label="Points earned" value={fmt(run.earned)} tone="good" />
            <Stat label="Points lost" value={fmt(run.lost)} tone="bad" />
            <Stat label="Longest streaks" value={`🔥 ${run.longestWin ?? 0}`} sub={`💀 ${run.longestLoss ?? 0}`} />
            {config.jackpot ? <Stat label="Jackpots" value={fmt(run.jackpots ?? 0)} tone={run.jackpots ? "good" : undefined} /> : null}
            {config.superjackpot ? (
                <Stat label="Super Jackpots" value={fmt(run.superJackpots ?? 0)} tone={run.superJackpots ? "good" : undefined} />
            ) : null}
            {run.mode === "extended" ? (
                <Stat
                    label="Series"
                    value={`${run.seriesWon ?? 0}–${(run.seriesPlayed ?? 0) - (run.seriesWon ?? 0)}`}
                    sub={`${run.seriesPlayed ?? 0} played`}
                />
            ) : null}
            {riskBets ? (
                <Stat
                    label="Risk"
                    value={RISKS[riskTop].label}
                    sub={RISK_KEYS.map((k) => `${RISKS[k].label} ${riskBets[k] ?? 0}`).join(" · ")}
                />
            ) : null}
            {boosters ? (
                <Stat
                    label="Boosters"
                    value={fmt(boosterCount)}
                    sub={boosterCount ? `${boosters.map(([k, n]) => `${BOOSTERS[k]?.icon ?? ""}${n}`).join(" ")} · ${fmt(run.boosterSpent ?? 0)} pts` : "None bought"}
                />
            ) : null}
            {run.modifiers ? (
                <Stat
                    label="Twists"
                    value={twists.length ? twists.map((k) => MODIFIERS[k].icon).join(" ") : "0"}
                    sub={twists.length ? twists.map((k) => MODIFIERS[k].label).join(", ") : "None picked"}
                />
            ) : null}
        </div>
    );
};

export default RunStats;
