import css from "./Progress.module.css";
import { FitDown } from "../../../components/FitBox/FitDown.jsx";
import { Rate, Strip, TaskSection } from "./StatsTab.jsx";
import { wornOf } from "./skillTree.js";
import { DifficultyText, DifficultyTile, LevelTile, StreakTile, Tile } from "../../../components/StatTile/StatTile.jsx";
import { levelInfo } from "./progressConfig.js";
import { formatXp } from "./progressUi.js";
import { GAMBLING_DIFFICULTY_ORDER, emptyGStats } from "./gamblingStats.js";
import { BOOSTERS, MODIFIERS, RISKS } from "../../GamblingPage/logic/mechanics.js";

const pct = (part, total) => (total ? Math.round((part / total) * 100) : 0);
const fmt = (n) => Math.round(n ?? 0).toLocaleString("en-US");
const plural = (n, word, many = `${word}s`) => `${fmt(n)} ${n === 1 ? word : many}`;

const RISK_LOOKS = { safe: "shield", wild: "wild" };

const topOf = (map) => Object.entries(map || {}).sort((a, b) => b[1] - a[1])[0] ?? null;

export function GamblingStatsTab({ progress }) {
    const g = { ...emptyGStats(), ...(progress.gstats || {}) };
    const flame = wornOf(progress).flame ?? null;
    const hardest = GAMBLING_DIFFICULTY_ORDER.findLast((key) => g.cleared.includes(key)) ?? null;
    const level = levelInfo(progress.xp).level;
    const rows = GAMBLING_DIFFICULTY_ORDER.map((key) => ({ key, ...(g.byDifficulty?.[key] ?? { runs: 0, won: 0 }) })).filter((row) => row.runs > 0);
    const favTwist = topOf(g.twistKinds);
    const favBooster = topOf(g.boosterKinds);
    const riskTotal = Object.values(g.riskBets || {}).reduce((sum, n) => sum + n, 0);

    return (
        <>
            <p className={css.note} style={{ marginTop: 24, textAlign: "center" }}>
                Everything you have played on the Gambling Page, in numbers. The runs come from your Gambling Hall of Fame, the rest is counted with every bet you place.
            </p>
            <Strip>
                <Tile label="Runs" value={fmt(g.runs)} sub={g.runs ? `${fmt(g.runs - g.runsWon)} lost` : null} />
                <Tile label="Runs won" value={fmt(g.runsWon)} tone="good" />
                <Tile label="Win rate" look="aim" value={`${pct(g.runsWon, g.runs)}%`} bar={pct(g.runsWon, g.runs)} />
                <StreakTile label="Runs won in a row" flame={flame} value={g.runStreak} sub={`now · best ${g.bestRunStreak}`} />
                {hardest ? <DifficultyTile label="Hardest win" difficulty={hardest} /> : null}
                <Tile label="Difficulties won" look={g.cleared.length >= GAMBLING_DIFFICULTY_ORDER.length ? "champion" : null} value={`${g.cleared.length} / ${GAMBLING_DIFFICULTY_ORDER.length}`} bar={pct(g.cleared.length, GAMBLING_DIFFICULTY_ORDER.length)} />
                <Tile label="Biggest goal won" look="peak" value={fmt(g.bestGoal)} sub="points" />
            </Strip>

            {!g.runs && !g.bets ? (
                <p className={css.note} style={{ marginTop: 28, textAlign: "center" }}>
                    Nothing played yet. Start your first run on the Gambling Page and its numbers show up here.
                </p>
            ) : null}

            {rows.length ? (
                <>
                    <h3 className={css.section_title}>Difficulties</h3>
                    <FitDown>
                    <table className={css.table}>
                        <thead>
                            <tr>
                                <th>Difficulty</th>
                                <th style={{ width: "16%" }}>Runs</th>
                                <th style={{ width: "16%" }}>Won</th>
                                <th style={{ width: "24%" }}>Win rate</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={row.key}>
                                    <td><DifficultyText difficulty={row.key} /></td>
                                    <td>{fmt(row.runs)}</td>
                                    <td>{fmt(row.won)}</td>
                                    <td><Rate part={row.won} total={row.runs} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </FitDown>
                </>
            ) : null}

            <h3 className={css.section_title}>Bets</h3>
            <Strip>
                <Tile label="Bets" value={fmt(g.bets)} />
                <Tile label="Bets won" look="aim" value={fmt(g.betWins)} sub={`${pct(g.betWins, g.bets)}%`} bar={pct(g.betWins, g.bets)} />
                <StreakTile label="Best win streak" flame={flame} value={g.bestStreak} sub={`now ${g.streak}`} />
                <Tile label="Best multiplier" look={g.bestX > 300 ? "star" : null} value={`${(g.bestX / 100).toFixed(2)}x`} tone={g.bestX > 100 ? "good" : undefined} />
                <Tile label="Biggest win" look="win" value={fmt(g.biggestWin)} sub="points" />
            </Strip>
            <Strip>
                <Tile label="Points won" value={fmt(g.earned)} tone="good" />
                <Tile label="Points lost" value={fmt(g.lost)} tone="bad" />
                {g.refunds ? <Tile label="Bets refunded" value={fmt(g.refunds)} sub={`+${fmt(g.refundPoints)} points`} /> : null}
                <Tile label="Jackpots" look="jackpot" value={fmt(g.jackpots)} />
                <Tile label="Super Jackpots" look="superJackpot" value={fmt(g.superJackpots)} />
            </Strip>

            <h3 className={css.section_title}>Series against the House</h3>
            <Strip>
                <Tile label="Series" value={fmt(g.series)} />
                <Tile label="Series won" look="aim" value={fmt(g.seriesWon)} sub={`${pct(g.seriesWon, g.series)}%`} bar={pct(g.seriesWon, g.series)} />
                <Tile label="Sweeps" look="sweep" value={fmt(g.seriesSweeps)} />
                <Tile label="Sets won" value={fmt(g.setsWon)} sub={`of ${fmt(g.sets)}`} />
                <Tile label="Overtimes" look="overtime" value={fmt(g.overtimes)} />
            </Strip>

            <h3 className={css.section_title}>Risk, boosters & twists</h3>
            <Strip>
                {Object.entries(RISKS).map(([key, r]) => (
                    <Tile key={key} look={RISK_LOOKS[key]} label={`${r.label} risk`} value={fmt(g.riskBets?.[key] ?? 0)} sub={`${pct(g.riskBets?.[key] ?? 0, riskTotal)}% of bets`} bar={pct(g.riskBets?.[key] ?? 0, riskTotal)} />
                ))}
                <Tile label="Wild wins" look="wild" value={fmt(g.wildWins)} />
                <Tile label="Safe wins" look="shield" value={fmt(g.safeWins)} />
            </Strip>
            <Strip>
                <Tile label="Boosters used" look="boost" value={fmt(g.boosters)} sub={favBooster ? `most: ${BOOSTERS[favBooster[0]]?.label ?? favBooster[0]}` : null} />
                <Tile label="Spent on boosters" value={fmt(g.boosterSpent)} sub="points" />
                <Tile label="Shield saves" look="shield" value={fmt(g.shieldSaves)} />
                <Tile label="Re-roll saves" look="reroll" value={fmt(g.rerollSaves)} />
                <Tile label="Twists picked" look="twist" value={fmt(g.twists)} sub={`${Object.keys(g.twistKinds || {}).length} of ${Object.keys(MODIFIERS).length} kinds`} />
                {favTwist ? <Tile label="Favourite twist" look="twist" value={MODIFIERS[favTwist[0]]?.label ?? favTwist[0]} sub={plural(favTwist[1], "time")} /> : null}
            </Strip>

            <h3 className={css.section_title}>Daily Challenge</h3>
            <Strip>
                <Tile label="Finished" value={fmt(g.dailies)} />
                <Tile label="Won" look="daily" value={fmt(g.dailyWins)} sub={`${pct(g.dailyWins, g.dailies)}%`} bar={pct(g.dailyWins, g.dailies)} />
                <StreakTile label="Daily wins in a row" flame={flame} value={g.dailyStreak} sub={`now · best ${g.bestDailyStreak}`} />
            </Strip>

            {progress.taskHistory ? <TaskSection history={progress.taskHistory} game="gambling" /> : null}

            <h3 className={css.section_title}>Your journey</h3>
            <Strip>
                <LevelTile level={level} sub={`${formatXp(progress.xp)} XP`} />
                <Tile label="XP from the Gambling Page" value={formatXp(g.xp)} sub="with its achievements and tasks" />
            </Strip>
        </>
    );
}
