import { useEffect, useMemo, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FaBolt } from "react-icons/fa6";
import css from "./Progress.module.css";
import page from "../SpecialModePage.module.css";
import { LevelNumber } from "./ProgressParts.jsx";
import { useScreenLenis } from "./progressUi.js";
import { OVERLOAD_ALL_STATS } from "./progressConfig.js";
import { markOverloadSeen, saveOverloadPicks, useOverload } from "./overload.js";
import { STAT_TABS } from "../logic/teamStats.js";
import { getAllTeams64 } from "../logic/teams.js";
import { buildLeaderboard, loadTeamRatings } from "../logic/teamData.js";
import { useSpecialModeSettings } from "../logic/settings.js";

const s = (n, one, many = `${one}s`) => (n === 1 ? one : many);

export function OverloadScreen() {
    const { level, picks, allowance, ui, needsChoice } = useOverload();
    const { smoothScroll, closeWithEscape } = useSpecialModeSettings();
    const { wrapperRef, contentRef } = useScreenLenis(smoothScroll);
    const [teamDraft, setTeamDraft] = useState(() => picks.teams.slice(0, allowance.teams));
    const [statDraft, setStatDraft] = useState(() => picks.stats.slice(0, allowance.stats));
    const unlock = ui.reason === "unlock" && needsChoice;

    const ranked = useMemo(() => {
        const teams = getAllTeams64();
        return buildLeaderboard(teams, loadTeamRatings(teams));
    }, []);

    useEffect(() => {
        if (!closeWithEscape) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") markOverloadSeen();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [closeWithEscape]);

    const toggle = (list, setList, value, max) =>
        setList(list.includes(value) ? list.filter((v) => v !== value) : list.length < max ? [...list, value] : list);

    const teamsFull = teamDraft.length >= allowance.teams;
    const statsFull = statDraft.length >= allowance.stats;
    const newTeams = Math.max(0, allowance.teams - picks.seen.teams);
    const newStats = Math.max(0, allowance.stats - picks.seen.stats);

    return (
        <motion.div ref={wrapperRef} className={`${css.screen} ${css.overload_screen}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} data-key-blocker>
            <div ref={contentRef} className={css.screen_inner}>
                <h3 className={css.section_title} style={{ marginTop: 0 }}>
                    <span className={css.overload_title}>
                        <FaBolt aria-hidden="true" className={css.overload_bolt} />
                        Stats&apos; Overload at Level <LevelNumber level={level} className={css.title_level} sparkles={false} />
                    </span>
                </h3>
                {unlock ? (
                    <div className={css.perk_now} style={{ marginBottom: 12 }}>
                        {newTeams ? <span className={`${css.perk_chip} ${css.overload_chip}`}>+{newTeams} {s(newTeams, "team")} to overload</span> : null}
                        {newStats ? (
                            <span className={`${css.perk_chip} ${css.overload_chip}`}>
                                {allowance.allStats ? "Every stat can be overloaded now" : `+${newStats} ${s(newStats, "stat")} to overload`}
                            </span>
                        ) : null}
                    </div>
                ) : null}
                <p className={css.note}>
                    Choose up to {allowance.teams} {s(allowance.teams, "team")} and {allowance.allStats ? `all ${OVERLOAD_ALL_STATS} stats` : `up to ${allowance.stats} ${s(allowance.stats, "stat")}`}. For an
                    overloaded team, the limit of its overloaded stats goes up by {allowance.pct}%, from 100 to {100 + allowance.pct}: they keep growing past 100 through its matches. Below 100, an
                    overloaded stat works as always. If a team or a stat is taken out of the overload, its value counts as 100 again. You can change your choice any time with &quot;Choose the overload&quot; in the Level tab.
                    {" "}More teams, stats and a higher limit come from the Engineer skills in the skill tree.
                </p>

                <h3 className={css.section_title}>
                    Teams
                    <span className={css.overload_count}>
                        {teamDraft.length} / {allowance.teams}
                    </span>
                </h3>
                <div className={css.overload_quick}>
                    <button type="button" className={css.filter} onClick={() => setTeamDraft(ranked.sorted.slice(0, allowance.teams).map((team) => team.id))}>
                        Top {allowance.teams}
                    </button>
                    <button type="button" className={css.filter} disabled={!teamDraft.length} onClick={() => setTeamDraft([])}>
                        Clear
                    </button>
                </div>
                <div className={css.overload_teams}>
                    {ranked.sorted.map((team) => {
                        const on = teamDraft.includes(team.id);
                        return (
                            <button
                                key={team.id}
                                type="button"
                                className={`${css.overload_team} ${on ? css.overload_team_on : ""}`}
                                disabled={!on && teamsFull}
                                aria-pressed={on}
                                onClick={() => toggle(teamDraft, setTeamDraft, team.id, allowance.teams)}
                            >
                                <span className={css.overload_rank}>#{ranked.rankById[team.id]}</span>
                                <span className={css.overload_dot} style={{ background: team.color }} />
                                <span className={css.overload_name}>Team {team.name}</span>
                                {on ? <FaBolt aria-hidden="true" className={css.overload_team_bolt} /> : null}
                            </button>
                        );
                    })}
                </div>

                <h3 className={css.section_title}>
                    Stats
                    <span className={css.overload_count}>{allowance.allStats ? `all ${OVERLOAD_ALL_STATS}` : `${statDraft.length} / ${allowance.stats}`}</span>
                </h3>
                {allowance.allStats ? null : (
                    <div className={css.overload_quick}>
                        <button type="button" className={css.filter} disabled={!statDraft.length} onClick={() => setStatDraft([])}>
                            Clear
                        </button>
                    </div>
                )}
                {STAT_TABS.map((defs, i) => (
                    <div key={i} className={css.overload_group}>
                        <span className={css.overload_group_label}>Tab {i + 1}</span>
                        <div className={css.perk_now}>
                            {defs.map((def) => {
                                const on = allowance.allStats || statDraft.includes(def.key);
                                return (
                                    <button
                                        key={def.key}
                                        type="button"
                                        className={`${css.filter} ${on ? css.overload_stat_on : ""}`}
                                        disabled={allowance.allStats || (!on && statsFull)}
                                        aria-pressed={on}
                                        onClick={() => toggle(statDraft, setStatDraft, def.key, allowance.stats)}
                                    >
                                        {def.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}

                <div className={css.overload_actions}>
                    <button type="button" className={page.cancel_button} onClick={markOverloadSeen}>
                        {unlock ? "Not now" : "Close"}
                    </button>
                    <button type="button" className={page.gamble_button} onClick={() => saveOverloadPicks({ teams: teamDraft, stats: statDraft })}>
                        Save
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
