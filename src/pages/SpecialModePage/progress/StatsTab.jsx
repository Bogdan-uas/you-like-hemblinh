import { useEffect, useMemo, useState } from "react";
import { FitDown } from "../../../components/FitBox/FitDown.jsx";
import css from "./Progress.module.css";
import hcss from "../hallOfFame/HallCard.module.css";
import { hallRecordTime, readHallOfFame } from "../logic/hallOfFameDb.js";
import { buildHallEntries, teamView } from "../logic/teamHistory.js";
import { TOURNAMENT_TIERS } from "../logic/tournamentTiers.jsx";
import { getTournamentTypeConfig } from "../logic/tournamentTypes.jsx";
import { officialHostOf } from "../logic/officialHosts.js";
import { TournamentTierBadge } from "../components/TournamentTypeInfo.jsx";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { PlaceMedal } from "../components/Trophies.jsx";
import { achievementValue, recordName, recordTier } from "./progressEngine.js";
import { levelInfo } from "./progressConfig.js";
import { TASK_DIFF_COLORS, TASK_LOOKS, formatTaskDate, formatXp } from "./progressUi.js";
import { wornOf } from "./skillTree.js";
import { DaysTile, LevelTile, StreakTile, Tile } from "../../../components/StatTile/StatTile.jsx";
import { TASK_CATEGORIES, TASK_LOG_LIMIT, taskCategoriesOf, taskEntryInfo } from "./tasks.js";
import { trAs, trCounted } from "../../../i18n/translate.js";

const TIER_ORDER = Object.keys(TOURNAMENT_TIERS);
const BIG_TIERS = ["official", "tier1"];
const RECENT_COUNT = 24;

const signed = (n) => `${n > 0 ? "+" : ""}${n}`;
const pct = (part, total) => (total ? Math.round((part / total) * 100) : 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const diffOf = (record) => (Number(record.achievedPickemPoints) || 0) - (Number(record.neededPickemPoints) || 0);
const toneOf = (n) => (n > 0 ? "good" : n < 0 ? "bad" : undefined);
const dateOf = (record) => {
    const time = hallRecordTime(record);
    return time ? new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
};

const familyOf = (record) => {
    if (!record.event) return `${officialHostOf(record.number).host.name} Official`;
    const label = getTournamentTypeConfig(record.type).label;
    if (record.event === "qualifier") return `${label} ${record.owner ? "Open " : ""}Qualifier`;
    return label;
};

const bump = (map, key, make) => {
    if (!map.has(key)) map.set(key, make());
    return map.get(key);
};

const runsOf = (flags) =>
    flags.reduce(
        (acc, ok) => {
            const current = ok ? acc.current + 1 : 0;
            const cold = ok ? 0 : acc.cold + 1;
            return { current, cold, best: Math.max(acc.best, current), worst: Math.max(acc.worst, cold) };
        },
        { current: 0, cold: 0, best: 0, worst: 0 },
    );

const challengeStatsOf = (records) => {
    const timeline = [...records].sort((a, b) => hallRecordTime(a) - hallRecordTime(b));
    const won = records.filter((r) => r.pickemWon);
    const lost = records.filter((r) => !r.pickemWon);
    const byDiff = [...records].sort((a, b) => diffOf(b) - diffOf(a));
    const achieved = records.reduce((sum, r) => sum + (Number(r.achievedPickemPoints) || 0), 0);
    const needed = records.reduce((sum, r) => sum + (Number(r.neededPickemPoints) || 0), 0);
    const group = (keyOf, make) => {
        const map = new Map();
        records.forEach((r) => {
            const key = keyOf(r);
            if (key == null) return;
            const row = bump(map, key, () => ({ ...make(r), played: 0, won: 0, score: 0, last: null }));
            row.played += 1;
            row.won += r.pickemWon ? 1 : 0;
            row.score += diffOf(r);
            if (!row.last || hallRecordTime(r) > hallRecordTime(row.last)) row.last = r;
        });
        return [...map.values()];
    };
    return {
        timeline,
        played: records.length,
        won: won.length,
        lost: lost.length,
        score: records.reduce((sum, r) => sum + diffOf(r), 0),
        achieved,
        needed,
        runs: runsOf(timeline.map((r) => !!r.pickemWon)),
        best: byDiff[0] ?? null,
        worst: byDiff.at(-1) ?? null,
        closestWin: [...won].sort((a, b) => diffOf(a) - diffOf(b))[0] ?? null,
        closestMiss: [...lost].sort((a, b) => diffOf(b) - diffOf(a))[0] ?? null,
        tiers: group(recordTier, (r) => ({ tier: recordTier(r) })).sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)),
        families: group(familyOf, (r) => ({ name: familyOf(r), tier: recordTier(r) })).sort((a, b) => b.played - a.played || b.won - a.won || a.name.localeCompare(b.name)),
        seasons: group((r) => (r.season?.number != null && !r.season.exhibition ? r.season.number : null), (r) => ({ number: r.season.number })).sort((a, b) => a.number - b.number),
    };
};

const pickStatsOf = (records) => {
    const entries = buildHallEntries(records)
        .filter((entry) => entry.match.pickTeamId != null)
        .sort((a, b) => a.time - b.time || a.order - b.order);
    const views = entries.map((entry) => teamView(entry, entry.match.pickTeamId));
    const decided = views.filter((v) => v.result !== "T");
    const wins = views.filter((v) => v.result === "W").length;
    const losses = views.filter((v) => v.result === "L").length;
    const byBestOf = new Map();
    const byTier = new Map();
    const teams = new Map();
    const beatenBy = new Map();
    const beaten = new Map();
    views.forEach((v) => {
        const format = bump(byBestOf, v.bestOf, () => ({ bestOf: v.bestOf, played: 0, wins: 0, sweeps: 0, deciders: 0 }));
        format.played += 1;
        format.wins += v.result === "W" ? 1 : 0;
        format.sweeps += v.sweep ? 1 : 0;
        format.deciders += v.decider ? 1 : 0;
        const tier = bump(byTier, v.entry.tier, () => ({ played: 0, wins: 0 }));
        tier.played += 1;
        tier.wins += v.result === "W" ? 1 : 0;
        const team = bump(teams, String(v.team.id), () => ({ team: v.team, picks: 0, wins: 0, losses: 0 }));
        team.picks += 1;
        team.wins += v.result === "W" ? 1 : 0;
        team.losses += v.result === "L" ? 1 : 0;
        if (v.result === "L") bump(beatenBy, String(v.opponent.id), () => ({ team: v.opponent, n: 0 })).n += 1;
        if (v.result === "W") bump(beaten, String(v.opponent.id), () => ({ team: v.opponent, n: 0 })).n += 1;
    });
    const teamRows = [...teams.values()];
    const top = (list, score) => [...list].sort(score)[0] ?? null;
    const deciders = views.filter((v) => v.decider);
    return {
        total: views.length,
        wins,
        losses,
        ties: views.length - wins - losses,
        runs: runsOf(decided.map((v) => v.result === "W")),
        upsets: views.filter((v) => v.upset).length,
        sweeps: views.filter((v) => v.sweep).length,
        comebacks: views.filter((v) => v.comeback).length,
        deciders: deciders.length,
        decidersWon: deciders.filter((v) => v.result === "W").length,
        otSets: views.reduce((sum, v) => sum + v.otSets, 0),
        otSetsWon: views.reduce((sum, v) => sum + v.otSetsWon, 0),
        setsWon: views.reduce((sum, v) => sum + v.setsWon, 0),
        setsLost: views.reduce((sum, v) => sum + v.setsLost, 0),
        roundsFor: views.reduce((sum, v) => sum + v.roundsFor, 0),
        roundsAgainst: views.reduce((sum, v) => sum + v.roundsAgainst, 0),
        formats: [...byBestOf.values()].sort((a, b) => a.bestOf - b.bestOf),
        tiers: byTier,
        teams: [...teamRows].sort((a, b) => b.picks - a.picks || b.wins - a.wins).slice(0, 10),
        teamCount: teamRows.length,
        reliable: top(teamRows.filter((row) => row.picks >= 5), (a, b) => b.wins / b.picks - a.wins / a.picks || b.picks - a.picks),
        letDown: top(teamRows.filter((row) => row.losses > 0), (a, b) => b.losses - a.losses || a.wins - b.wins),
        nemesis: top([...beatenBy.values()], (a, b) => b.n - a.n),
        victim: top([...beaten.values()], (a, b) => b.n - a.n),
    };
};

const teamStatsOfRecords = (records) => {
    const medals = new Map();
    const cities = new Map();
    records.forEach((record) => {
        const tier = recordTier(record);
        const city = record.host?.city ?? record.city ?? null;
        if (city) bump(cities, city, () => ({ city, n: 0 })).n += 1;
        if (tier === "qualifier") return;
        [
            [record.results?.winner, "gold"],
            [record.results?.runnerUp, "silver"],
            [record.results?.thirdPlace, "bronze"],
        ].forEach(([team, key]) => {
            if (team?.id == null) return;
            const row = bump(medals, String(team.id), () => ({ team, gold: 0, silver: 0, bronze: 0, bigTitles: 0 }));
            row.team = team;
            row[key] += 1;
            if (key === "gold" && BIG_TIERS.includes(tier)) row.bigTitles += 1;
        });
    });
    const rows = [...medals.values()];
    return {
        medals: rows.sort((a, b) => b.gold - a.gold || b.bigTitles - a.bigTitles || b.silver - a.silver || b.bronze - a.bronze).slice(0, 10),
        champions: rows.filter((row) => row.gold > 0).length,
        cities: [...cities.values()].sort((a, b) => b.n - a.n || a.city.localeCompare(b.city)),
    };
};

export function Strip({ children }) {
    return <div className={`${hcss.stats} ${css.stats_strip}`}>{children}</div>;
}

export function Rate({ part, total }) {
    const value = pct(part, total);
    return (
        <span className={css.rate_cell}>
            <b>{total ? `${value}%` : "—"}</b>
            <span className={hcss.stat_bar}>
                <span style={{ width: `${value}%` }} />
            </span>
        </span>
    );
}

function TeamName({ team }) {
    if (!team) return "—";
    return (
        <span className={css.team_cell}>
            <span className={hcss.stat_dot} style={{ background: team.color }} />
            Team {team.name}
        </span>
    );
}

function RecordName({ record }) {
    return record ? <TournamentNumberText text={recordName(record)} /> : "—";
}

function TierName({ tier }) {
    return (
        <span className={css.team_cell}>
            <TournamentTierBadge tier={tier} size={20} />
            {TOURNAMENT_TIERS[tier]?.label ?? tier}
        </span>
    );
}

function Score({ value }) {
    return <span style={{ color: value > 0 ? "#23913d" : value < 0 ? "#be3939" : "var(--ui-text)" }}>{signed(value)}</span>;
}

function RecentForm({ timeline }) {
    const recent = timeline.slice(-RECENT_COUNT);
    if (!recent.length) return null;
    return (
        <div className={css.form_row}>
            <span className={css.form_label}>Last {plural(recent.length, "challenge")}</span>
            <span className={css.form_dots}>
                {recent.map((record) => (
                    <span
                        key={record.id}
                        className={css.form_dot}
                        data-won={record.pickemWon ? "" : undefined}
                        title={`${recordName(record)} · ${signed(diffOf(record))}`}
                    >
                        {record.pickemWon ? "W" : "L"}
                    </span>
                ))}
            </span>
        </div>
    );
}

const TASK_PAGE = 25;

function TaskKind({ cat }) {
    const def = TASK_CATEGORIES.find((item) => item.key === cat);
    return (
        <span className={css.team_cell}>
            <span className={hcss.stat_dot} style={{ background: TASK_LOOKS[cat]?.color }} />
            {def?.label ?? cat}
        </span>
    );
}

function TaskLog({ history, cats }) {
    const [kind, setKind] = useState("all");
    const [shown, setShown] = useState(TASK_PAGE);
    const list = useMemo(() => history.log.filter((entry) => (kind === "all" ? cats.some((def) => def.key === entry.c) : entry.c === kind)).reverse(), [history.log, kind, cats]);
    const kinds = [{ key: "all", label: "All" }, ...cats.filter(({ key }) => history.log.some((entry) => entry.c === key))];
    return (
        <>
            <div className={css.filters} style={{ marginTop: 18 }}>
                {kinds.map(({ key, label }) => (
                    <button
                        key={key}
                        type="button"
                        className={`${css.filter} ${kind === key ? css.filter_active : ""}`}
                        onClick={() => {
                            setKind(key);
                            setShown(TASK_PAGE);
                        }}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <FitDown>
            <table className={css.table} style={{ marginTop: 10 }}>
                <thead>
                    <tr>
                        <th style={{ width: "14%" }}>Completed</th>
                        <th style={{ width: "12%" }}>Kind</th>
                        <th>Task</th>
                        <th style={{ width: "12%" }}>Difficulty</th>
                        <th style={{ width: "12%" }}>XP</th>
                    </tr>
                </thead>
                <tbody>
                    {list.slice(0, shown).map((entry, i) => {
                        const info = taskEntryInfo(entry);
                        return (
                            <tr key={`${entry.at}-${i}`}>
                                <td>{formatTaskDate(entry.at)}</td>
                                <td><TaskKind cat={entry.c} /></td>
                                <td>{info.text}</td>
                                <td>
                                    <span className={css.task_diff} style={{ "--diff-color": TASK_DIFF_COLORS[info.difficulty.key] }}>
                                        {trAs(info.difficulty.label, "task")}
                                    </span>
                                </td>
                                <td>+{formatXp(entry.x)} XP</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            </FitDown>
            {list.length > shown ? (
                <div className={css.filters}>
                    <button type="button" className={css.filter} onClick={() => setShown((n) => n + TASK_PAGE * 2)}>
                        Show more ({(list.length - shown).toLocaleString("en-US")} left)
                    </button>
                </div>
            ) : null}
        </>
    );
}

const taskVars = (key) => ({ "--tint": TASK_LOOKS[key].color, "--tint-2": `color-mix(in srgb, ${TASK_LOOKS[key].color} 72%, #000000)` });

function TaskIcon({ category }) {
    const Icon = TASK_LOOKS[category].icon;
    return <Icon style={{ color: TASK_LOOKS[category].color }} aria-hidden="true" />;
}

export function TaskSection({ history, game = "special" }) {
    const cats = taskCategoriesOf(game);
    const total = cats.reduce((sum, { key }) => sum + (history.done[key] ?? 0), 0);
    const totalXp = cats.reduce((sum, { key }) => sum + (history.xp[key] ?? 0), 0);
    return (
        <>
            <h3 className={css.section_title}>Tasks</h3>
            <p className={css.note}>
                Every task you complete is saved here, from {formatTaskDate(history.since)} on{history.seeded ? ", together with the tasks, which were already done on the Tasks tab then" : ""}.
                {total > history.log.length ? ` The list keeps your latest ${TASK_LOG_LIMIT.toLocaleString("en-US")} tasks, the numbers count all of them.` : ""}
            </p>
            <Strip>
                <Tile label="Tasks completed" value={total.toLocaleString("en-US")} sub={`${formatXp(totalXp)} XP`} />
                {cats.map(({ key, label }) => (
                    <Tile key={key} label={label} value={(history.done[key] ?? 0).toLocaleString("en-US")} look="task" vars={taskVars(key)} icon={<TaskIcon category={key} />} sub={`${formatXp(history.xp[key] ?? 0)} XP`} />
                ))}
            </Strip>
            {history.log.some((entry) => cats.some((def) => def.key === entry.c)) ? <TaskLog history={history} cats={cats} /> : null}
        </>
    );
}

export function StatsTab({ progress }) {
    const [records, setRecords] = useState(null);

    useEffect(() => {
        let alive = true;
        readHallOfFame()
            .then((list) => alive && setRecords(list))
            .catch(() => alive && setRecords([]));
        return () => {
            alive = false;
        };
    }, []);

    const data = useMemo(() => {
        if (!records) return null;
        return {
            challenges: challengeStatsOf(records),
            picks: pickStatsOf(records),
            teams: teamStatsOfRecords(records),
        };
    }, [records]);

    if (!data) return <p className={css.note} style={{ marginTop: 32, textAlign: "center" }}>Loading your stats…</p>;

    const { challenges: ch, picks: pk, teams: tm } = data;
    const stats = progress.stats;
    const flame = wornOf(progress).flame ?? null;
    const level = levelInfo(progress.xp).level;
    const first = ch.timeline[0] ?? null;
    const latest = ch.timeline.at(-1) ?? null;
    const shieldWord = (stats.shieldSaves ?? 0) === 1 ? "save" : "saves";

    return (
        <>
            <p className={css.note} style={{ marginTop: 24, textAlign: "center" }}>
                Everything you have played, in numbers. The Pick&apos;em, picks, tournaments and teams come from every record in your Hall of Fame, the match moments, bonuses and tasks from your level.
            </p>
            <Strip>
                <Tile label="Pick'em score" value={signed(ch.score)} tone={ch.score >= 0 ? "good" : "bad"} />
                <Tile label="Challenges won" value={ch.won} tone="good" />
                <Tile label="Challenges lost" value={ch.lost} tone="bad" />
                <Tile label="Win rate" look="aim" value={`${pct(ch.won, ch.played)}%`} bar={pct(ch.won, ch.played)} />
                <StreakTile label="Win streak" flame={flame} value={ch.runs.current} sub={`now · best ${ch.runs.best}`} />
                <Tile label="Picks right" look="aim" value={`${pct(pk.wins, pk.wins + pk.losses)}%`} sub={`${pk.wins} of ${pk.total}`} bar={pct(pk.wins, pk.wins + pk.losses)} />
                <Tile label="Tournaments" value={ch.played} sub={ch.seasons.length ? plural(ch.seasons.length, "Season") : null} />
            </Strip>

            {!ch.played ? (
                <p className={css.note} style={{ marginTop: 28, textAlign: "center" }}>
                    Your Hall of Fame is still empty. Finish your first tournament and its numbers show up here.
                </p>
            ) : (
                <>
                    <h3 className={css.section_title}>Pick&apos;em challenges</h3>
                    <Strip>
                        {ch.best ? <Tile label="Best challenge" look={diffOf(ch.best) > 0 ? "finish" : null} value={signed(diffOf(ch.best))} tone={toneOf(diffOf(ch.best))} sub={<RecordName record={ch.best} />} /> : null}
                        {ch.worst ? <Tile label="Worst challenge" value={signed(diffOf(ch.worst))} tone={toneOf(diffOf(ch.worst))} sub={<RecordName record={ch.worst} />} /> : null}
                        {ch.closestWin ? <Tile label="Closest win" look="close" value={signed(diffOf(ch.closestWin))} tone="good" sub={<RecordName record={ch.closestWin} />} /> : null}
                        {ch.closestMiss ? <Tile label="Closest miss" value={signed(diffOf(ch.closestMiss))} tone="bad" sub={<RecordName record={ch.closestMiss} />} /> : null}
                    </Strip>
                    <Strip>
                        <Tile label="Points earned" value={ch.achieved.toLocaleString("en-US")} sub={`of ${ch.needed.toLocaleString("en-US")} needed`} bar={Math.min(100, pct(ch.achieved, ch.needed))} />
                        <Tile label="Average result" value={signed(Math.round((ch.score / ch.played) * 10) / 10)} tone={toneOf(ch.score)} sub="per tournament" />
                        <Tile label="Longest dry spell" look="rain" value={ch.runs.worst} sub={ch.runs.cold ? `${ch.runs.cold} now` : "challenges lost in a row"} tone={ch.runs.worst ? "bad" : undefined} />
                    </Strip>
                    <RecentForm timeline={ch.timeline} />

                    <h3 className={css.section_title}>By tier</h3>
                    <FitDown>
                    <table className={css.table}>
                        <thead>
                            <tr>
                                <th style={{ width: "22%" }}>Tier</th>
                                <th>Tournaments</th>
                                <th>Challenges won</th>
                                <th style={{ width: "18%" }}>Win rate</th>
                                <th style={{ width: "18%" }}>Picks right</th>
                                <th>Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ch.tiers.map((row) => {
                                const picks = pk.tiers.get(row.tier) ?? { played: 0, wins: 0 };
                                return (
                                    <tr key={row.tier}>
                                        <td><TierName tier={row.tier} /></td>
                                        <td>{row.played}</td>
                                        <td>{row.won}</td>
                                        <td><Rate part={row.won} total={row.played} /></td>
                                        <td><Rate part={picks.wins} total={picks.played} /></td>
                                        <td><Score value={row.score} /></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    </FitDown>

                    <h3 className={css.section_title}>By tournament</h3>
                    <FitDown>
                    <table className={css.table}>
                        <thead>
                            <tr>
                                <th style={{ width: "34%" }}>Tournament</th>
                                <th>Played</th>
                                <th>Won</th>
                                <th style={{ width: "18%" }}>Win rate</th>
                                <th>Last played</th>
                                <th>Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ch.families.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <span className={css.team_cell}>
                                            <TournamentTierBadge tier={row.tier} size={18} />
                                            {row.name}
                                        </span>
                                    </td>
                                    <td>{row.played}</td>
                                    <td>{row.won}</td>
                                    <td><Rate part={row.won} total={row.played} /></td>
                                    <td>{dateOf(row.last)}</td>
                                    <td><Score value={row.score} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </FitDown>

                    {ch.seasons.length ? (
                        <>
                            <h3 className={css.section_title}>By Season</h3>
                            <FitDown>
                            <table className={css.table}>
                                <thead>
                                    <tr>
                                        <th style={{ width: "22%" }}>Season</th>
                                        <th>Tournaments</th>
                                        <th>Challenges won</th>
                                        <th style={{ width: "22%" }}>Win rate</th>
                                        <th>Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ch.seasons.map((row) => (
                                        <tr key={row.number}>
                                            <td><b><TournamentNumberText text={`Season ${row.number}`} /></b></td>
                                            <td>{row.played}</td>
                                            <td>{row.won}</td>
                                            <td><Rate part={row.won} total={row.played} /></td>
                                            <td><Score value={row.score} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            </FitDown>
                        </>
                    ) : null}

                    <h3 className={css.section_title}>Your picks</h3>
                    <Strip>
                        <Tile label="Picks made" value={pk.total.toLocaleString("en-US")} sub={pk.ties ? `${pk.ties} tied` : null} />
                        <Tile label={trAs("Right", "pick")} value={pk.wins.toLocaleString("en-US")} tone="good" />
                        <Tile label="Wrong" value={pk.losses.toLocaleString("en-US")} tone="bad" />
                        <StreakTile label="Pick streak" flame={flame} value={pk.runs.current} sub={`now · best ${pk.runs.best}`} />
                        <Tile label="Worst cold run" look="cold" value={pk.runs.worst} tone={pk.runs.worst ? "bad" : undefined} sub="wrong in a row" />
                    </Strip>
                    <Strip>
                        <Tile label="Underdogs that won" look="upset" value={pk.upsets} tone="good" sub="beat a higher-ranked team" />
                        <Tile label="Sweeps" look="sweep" value={pk.sweeps} sub="by your picks" />
                        <Tile label="Comebacks" look="comeback" value={pk.comebacks} sub="by your picks" />
                        <Tile label="Deciders won" look="decider" value={`${pk.decidersWon}/${pk.deciders}`} bar={pct(pk.decidersWon, pk.deciders)} />
                        <Tile label="Overtime sets won" look="overtime" value={`${pk.otSetsWon}/${pk.otSets}`} bar={pct(pk.otSetsWon, pk.otSets)} />
                        <Tile label="Sets" value={`${pk.setsWon}-${pk.setsLost}`} sub={`rounds ${signed(pk.roundsFor - pk.roundsAgainst)}`} />
                    </Strip>
                    {pk.formats.length ? (
                        <FitDown>
                        <table className={css.table} style={{ marginTop: 18 }}>
                            <thead>
                                <tr>
                                    <th style={{ width: "22%" }}>Format</th>
                                    <th>Picks</th>
                                    <th>{trAs("Right", "pick")}</th>
                                    <th>Sweeps</th>
                                    <th>Went the distance</th>
                                    <th style={{ width: "22%" }}>Accuracy</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pk.formats.map((row) => (
                                    <tr key={row.bestOf}>
                                        <td><b>Best of {row.bestOf}</b></td>
                                        <td>{row.played}</td>
                                        <td>{row.wins}</td>
                                        <td>{row.bestOf > 1 ? row.sweeps : "—"}</td>
                                        <td>{row.bestOf > 1 ? row.deciders : "—"}</td>
                                        <td><Rate part={row.wins} total={row.played} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </FitDown>
                    ) : null}

                    <h3 className={css.section_title}>Teams you picked</h3>
                    <Strip>
                        <Tile label="Different teams" value={pk.teamCount} />
                        {pk.reliable ? <Tile label="Most reliable" value={`${pct(pk.reliable.wins, pk.reliable.picks)}%`} tone="good" dot={pk.reliable.team.color} sub={`Team ${pk.reliable.team.name}`} /> : null}
                        {pk.letDown ? <Tile label="Let you down most" value={pk.letDown.losses} tone="bad" dot={pk.letDown.team.color} sub={`Team ${pk.letDown.team.name}`} /> : null}
                        {pk.nemesis ? <Tile label="Your nemesis" look="nemesis" value={pk.nemesis.n} tone="bad" dot={pk.nemesis.team.color} sub={`Team ${pk.nemesis.team.name}`} /> : null}
                        {pk.victim ? <Tile label="Favourite victim" value={pk.victim.n} tone="good" dot={pk.victim.team.color} sub={`Team ${pk.victim.team.name}`} /> : null}
                    </Strip>
                    {pk.teams.length ? (
                        <FitDown>
                        <table className={css.table} style={{ marginTop: 18 }}>
                            <thead>
                                <tr>
                                    <th style={{ width: "30%" }}>Team</th>
                                    <th>Picked</th>
                                    <th>Won</th>
                                    <th>Lost</th>
                                    <th style={{ width: "24%" }}>Accuracy</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pk.teams.map((row) => (
                                    <tr key={row.team.id}>
                                        <td><TeamName team={row.team} /></td>
                                        <td>{row.picks}</td>
                                        <td>{row.wins}</td>
                                        <td>{row.losses}</td>
                                        <td><Rate part={row.wins} total={row.wins + row.losses} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </FitDown>
                    ) : null}

                    <h3 className={css.section_title}>Champions & medals</h3>
                    <Strip>
                        <Tile label="Different champions" value={tm.champions} />
                        <Tile label="Champions called" look="champion" value={stats.championsGuessed ?? 0} tone="good" sub={`grand finals ${stats.grandFinalsCorrect ?? 0}/${stats.grandFinals ?? 0}`} />
                        {tm.medals[0] ? <Tile label="Most titles" look="champion" value={tm.medals[0].gold} dot={tm.medals[0].team.color} sub={`Team ${tm.medals[0].team.name}`} /> : null}
                        <Tile label="Host cities" look="world" value={tm.cities.length} sub={tm.cities[0] ? `most: ${tm.cities[0].city}` : null} />
                    </Strip>
                    {tm.medals.length ? (
                        <FitDown>
                        <table className={css.table} style={{ marginTop: 18 }}>
                            <thead>
                                <tr>
                                    <th style={{ width: "34%" }}>Team</th>
                                    <th><PlaceMedal place={1} size="1.3em" title="Titles" /></th>
                                    <th><PlaceMedal place={2} size="1.3em" title="2nd places" /></th>
                                    <th><PlaceMedal place={3} size="1.3em" title="3rd places" /></th>
                                    <th>Official & Tier 1 titles</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tm.medals.map((row) => (
                                    <tr key={row.team.id}>
                                        <td><TeamName team={row.team} /></td>
                                        <td><b>{row.gold}</b></td>
                                        <td>{row.silver}</td>
                                        <td>{row.bronze}</td>
                                        <td>{row.bigTitles}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </FitDown>
                    ) : null}
                    {tm.cities.length ? (
                        <div className={css.perk_now} style={{ marginTop: 4 }}>
                            {tm.cities.slice(0, 16).map((row) => (
                                <span key={row.city} className={css.perk_chip}>
                                    {row.city} ×{row.n}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </>
            )}

            <h3 className={css.section_title}>Match moments</h3>
            <p className={css.note}>Every series you played since your level started, whoever you picked.</p>
            <Strip>
                <Tile label="Series" value={(stats.seriesPlayed ?? 0).toLocaleString("en-US")} />
                <Tile label="Sets" value={(stats.setsPlayed ?? 0).toLocaleString("en-US")} />
                <Tile label="Overtimes" look="overtime" value={stats.overtimes ?? 0} />
                <Tile label="Deciders" look="decider" value={stats.deciders ?? 0} />
                <Tile label="Sweeps" look="sweep" value={stats.sweeps ?? 0} />
                <Tile label="Comebacks" look="comeback" value={stats.comebacks ?? 0} />
            </Strip>
            <Strip>
                <Tile label="13-11 sets" look="close" value={stats.closeSets ?? 0} />
                <Tile label="Bagels" look="bagel" value={stats.bagels ?? 0} sub="13-0" />
                <Tile label="Penalties" look="penalty" value={stats.penaltySets ?? 0} />
                <Tile label="Extended rounds" look="extended" value={stats.erSets ?? 0} />
                <Tile label="Perfect rounds" look="perfect" value={stats.perfectRounds ?? 0} />
            </Strip>

            <h3 className={css.section_title}>Calls, bonuses & perks</h3>
            <Strip>
                <Tile label="Favourites called" value={stats.favoritesCorrect ?? 0} />
                <Tile label="Upsets called" look="upset" value={stats.upsetPicks ?? 0} tone="good" sub="by win chance" />
                <Tile label="Long shots" look="longShot" value={stats.longShots ?? 0} tone="good" />
                <StreakTile label="Best pick streak" flame={flame} value={stats.bestStreak ?? 0} sub={`now ${stats.streak ?? 0}`} />
            </Strip>
            <Strip>
                <Tile label="Bonus points" value={signed(stats.perkPoints ?? 0)} tone={toneOf(stats.perkPoints ?? 0)} />
                <Tile label="Knockout bonus" value={signed(stats.knockoutBonusPoints ?? 0)} tone={toneOf(stats.knockoutBonusPoints ?? 0)} />
                <Tile label="Overtime bonus" value={signed(stats.overtimeBonusPoints ?? 0)} tone={toneOf(stats.overtimeBonusPoints ?? 0)} />
                <Tile label="Streak shield" look="shield" value={stats.shieldSaves ?? 0} sub={trCounted(shieldWord, stats.shieldSaves ?? 0)} />
                <Tile label="Insurance paid" look="insurance" value={stats.insurancePaid ?? 0} />
                <Tile label="XP from boosts" look="boost" value={formatXp(stats.boostXp ?? 0)} />
            </Strip>

            {progress.taskHistory ? <TaskSection history={progress.taskHistory} /> : null}

            <h3 className={css.section_title}>Your journey</h3>
            <Strip>
                <LevelTile level={level} sub={`${formatXp(progress.xp)} XP`} />
                <Tile label="Achievement steps" look="medal" value={achievementValue(progress, "achievementSteps")} />
                <Tile label="Days played" value={stats.daysPlayed ?? 0} />
                <DaysTile label="Best daily streak" days={stats.bestDailyStreak ?? 0} value={stats.bestDailyStreak ?? 0} />
                <Tile label="Seasons completed" value={stats.seasonsCompleted ?? 0} sub={`${stats.winningSeasons ?? 0} winning`} />
                <Tile label="Season finales called" look="champion" value={stats.seasonFinalesGuessed ?? 0} />
            </Strip>
            {first ? (
                <Strip>
                    <Tile label="First tournament" value={dateOf(first)} sub={<RecordName record={first} />} />
                    <Tile label="Latest tournament" value={dateOf(latest)} sub={<RecordName record={latest} />} />
                </Strip>
            ) : null}
        </>
    );
}
