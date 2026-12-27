import ui from "../GamblingUi.module.css";
import tiles from "../../../components/StatTile/StatTile.module.css";
import { lookOf } from "../../../components/StatTile/statLooks.jsx";
import { DIFFICULTIES } from "../logic/config.js";
import { fmt, fmtX, multTone } from "../logic/look.js";
import { BOOSTERS, MODIFIERS, RISKS, RISK_KEYS } from "../logic/mechanics.js";

const RISK_LOOKS = { safe: "shield", wild: "wild" };

export const RunStat = ({ label, value, sub, tone, valueTone, look, vars = null, valueClass = "" }) => {
    const { className, icon, ...looks } = lookOf(look, value, vars);
    return (
        <div className={`${ui.stat} ${className}`} data-tone-edge={looks["data-look"] ? undefined : tone} {...looks}>
            <span className={ui.stat_label}>{label}</span>
            <span className={ui.stat_value} data-tone={valueTone}>
                {icon}
                <span className={`${tiles.tile_value} ${valueClass}`} data-long={look === "difficulty" ? "" : undefined}>{value}</span>
                {sub ? <small>{sub}</small> : null}
            </span>
        </div>
    );
};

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
            <RunStat label="Final points" value={fmt(run.final)} tone="bad" look={run.won ? "finish" : null} />
            <RunStat look="peak" label="Highest points" value={fmt(run.best)} />
            <RunStat label="Start → Goal" value={fmt(run.start)} sub={`→ ${fmt(run.goal)}`} />
            <RunStat label="Bets" value={fmt(bets)} sub={`${fmt(wins)} won · ${fmt(bets - wins)} lost`} />
            <RunStat look={hit >= 50 ? "aim" : null} label="Hit rate" value={`${hit.toFixed(1)}%`} tone={hit >= 50 ? "good" : "bad"} />
            <RunStat label="Best multiplier" value={fmtX(run.bestX)} valueTone={multTone(run.bestX)} />
            <RunStat label="Worst multiplier" value={fmtX(run.worstX)} valueTone={multTone(run.worstX)} />
            <RunStat
                label="Avg multiplier"
                value={fmtX(avg)}
                sub={showBonus ? `${fmtX(avgBonus)} with bonuses` : null}
                valueTone={multTone(avg)}
            />
            <RunStat look="win" label="Biggest win" value={fmt(run.biggestWin)} />
            <RunStat label="Points earned" value={fmt(run.earned)} tone="good" />
            <RunStat label="Points lost" value={fmt(run.lost)} tone="bad" />
            <RunStat look="streak" label="Longest streaks" value={run.longestWin ?? 0} sub={`💀 ${run.longestLoss ?? 0}`} />
            {config.jackpot ? <RunStat look="jackpot" label="Jackpots" value={fmt(run.jackpots ?? 0)} /> : null}
            {config.superjackpot ? (
                <RunStat look="superJackpot" label="Super Jackpots" value={fmt(run.superJackpots ?? 0)} />
            ) : null}
            {run.mode === "extended" ? (
                <RunStat
                    look="extended"
                    label="Series"
                    value={`${run.seriesWon ?? 0}–${(run.seriesPlayed ?? 0) - (run.seriesWon ?? 0)}`}
                    sub={`${run.seriesPlayed ?? 0} played`}
                />
            ) : null}
            {riskBets ? (
                <RunStat
                    look={RISK_LOOKS[riskTop]}
                    label="Risk"
                    value={RISKS[riskTop].label}
                    sub={RISK_KEYS.map((k) => `${RISKS[k].label} ${riskBets[k] ?? 0}`).join(" · ")}
                />
            ) : null}
            {boosters ? (
                <RunStat
                    look="boost"
                    label="Boosters"
                    value={fmt(boosterCount)}
                    sub={boosterCount ? `${boosters.map(([k, n]) => `${BOOSTERS[k]?.icon ?? ""}${n}`).join(" ")} · ${fmt(run.boosterSpent ?? 0)} pts` : "None bought"}
                />
            ) : null}
            {run.modifiers ? (
                <RunStat
                    look="twist"
                    label="Twists"
                    value={twists.length ? twists.map((k) => MODIFIERS[k].icon).join(" ") : "0"}
                    sub={twists.length ? twists.map((k) => MODIFIERS[k].label).join(", ") : "None picked"}
                />
            ) : null}
        </div>
    );
};

export default RunStats;
