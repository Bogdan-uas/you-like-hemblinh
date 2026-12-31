import { memo } from "react";
import css from "./Players.module.css";
import { CosmeticPreview } from "../SpecialModePage/progress/Cosmetics.jsx";
import { AchievementMedal } from "../SpecialModePage/progress/ProgressParts.jsx";
import { ACHIEVEMENTS, isTiered } from "../SpecialModePage/progress/progressConfig.js";
import { GAMBLING_DIFFICULTY_ORDER } from "../SpecialModePage/progress/gamblingStats.js";
import { DaysTile, DifficultyTile, StreakTile, Tile } from "../../components/StatTile/StatTile.jsx";
import { TitleRibbon } from "./TitleRibbon.jsx";
import { TeamPill } from "./TeamPill.jsx";
import { TeamPennant } from "../../teamLogos/TeamBanner.jsx";
import { achievementOf, awardsOf, itemsOf, pinOf, sized } from "./awards.jsx";
import { TEAMS, dayText, numberText, shareText, teamOf } from "./format.js";
import { looksOf, safeWorn, wornBannersOf } from "./worn.js";
import { HungBanners } from "../SpecialModePage/progress/cosmeticLooks.js";
import { trAs } from "../../i18n/translate.js";

const TOTAL = ACHIEVEMENTS.length;
const ALL_DIFFICULTIES = GAMBLING_DIFFICULTY_ORDER.length;

const Section = ({ title, note = null, children }) => (
    <section className={css.section}>
        <h2 className={css.section_title}>{title}</h2>
        {note ? <p className={css.section_note}>{note}</p> : null}
        {children}
    </section>
);

const Empty = ({ children }) => <p className={css.empty}>{children}</p>;

function SpecialPart({ special, flame }) {
    if (!special.series && !special.tournaments) return <Empty>No series played yet.</Empty>;
    return (
        <div className={css.tiles}>
            <Tile label="Season" value={numberText(special.season)} />
            <Tile label="Tournaments" value={numberText(special.tournaments)} sub="finished" />
            <Tile label="Series" value={numberText(special.series)} />
            <Tile label="Right picks" tone="good" value={numberText(special.correct)} sub={shareText(special.correct, special.series)} />
            <Tile label="Pick'em won" tone="good" value={numberText(special.pickemWon)} sub={shareText(special.pickemWon, special.tournaments)} />
            <Tile label="Champions guessed" look="champion" value={numberText(special.champions)} />
            <Tile label="Upsets called" look="upset" value={numberText(special.upsets)} />
            <Tile label="Comebacks" look="comeback" value={numberText(special.comebacks)} />
            <Tile label="Perfect rounds" look="perfect" value={numberText(special.perfectRounds)} />
            <StreakTile label="Best pick streak" value={numberText(special.bestStreak)} flame={flame} />
            <DaysTile label="Best daily streak" days={special.bestDailyStreak} value={numberText(special.bestDailyStreak)} />
            <Tile label="Days played" value={numberText(special.daysPlayed)} />
        </div>
    );
}

function GamblingPart({ gambling, flame }) {
    if (!gambling.runs) return <Empty>No runs finished yet.</Empty>;
    return (
        <div className={css.tiles}>
            <Tile label="Runs" value={numberText(gambling.runs)} />
            <Tile label="Runs won" tone="good" value={numberText(gambling.won)} sub={shareText(gambling.won, gambling.runs)} />
            <Tile label="Extended won" look="extended" value={numberText(gambling.extendedWon)} />
            <DifficultyTile label="Hardest win" difficulty={gambling.hardest} />
            <Tile label="Difficulties won" value={numberText(gambling.cleared)} sub={`of ${ALL_DIFFICULTIES}`} look={gambling.cleared >= ALL_DIFFICULTIES ? "champion" : null} />
            <Tile label="Highest goal" look="peak" value={numberText(gambling.bestGoal)} sub="points" />
            <Tile label="Biggest win" look="win" value={numberText(gambling.biggestWin)} sub="points" />
            <StreakTile label="Best bet streak" value={numberText(gambling.bestStreak)} flame={flame} />
            <StreakTile label="Best run streak" value={numberText(gambling.bestRunStreak)} flame={flame} />
            <Tile label="Jackpots" look="jackpot" value={numberText(gambling.jackpots)} />
            <Tile label="Superjackpots" look="superJackpot" value={numberText(gambling.superJackpots)} />
            <Tile label="Daily Challenges" look="daily" value={numberText(gambling.dailyWins)} sub={trAs("won", "count")} />
            <Tile label="Series won" tone="good" value={numberText(gambling.seriesWon)} sub={shareText(gambling.seriesWon, gambling.series)} />
        </div>
    );
}

function Champions({ champions }) {
    const rows = champions.map((entry) => ({ ...entry, team: teamOf(entry.team), icon: entry.award ? awardsOf({ [entry.award]: 1 })[0]?.icon : null })).filter(({ team }) => team);
    if (!rows.length) return null;
    return (
        <Section title="Last champions">
            <ul className={css.champions}>
                {rows.map(({ title, team, icon, at }, i) => (
                    <li key={i} className={css.champion}>
                        <span className={css.champion_icon}>{icon ? sized(icon, "34px") : null}</span>
                        <span className={css.champion_title}>{title}</span>
                        <TeamPill team={team} />
                        <span className={css.champion_date}>{at ? dayText(at) : ""}</span>
                    </li>
                ))}
            </ul>
        </Section>
    );
}

function Logos({ logos }) {
    const collected = TEAMS.filter(({ id }) => logos[id]).sort((a, b) => logos[b.id] - logos[a.id]);
    return (
        <Section title={`Logo collection · ${collected.length} of ${TEAMS.length}`} note={collected.length ? "The logos of all the champions this player guessed right" : null}>
            {collected.length ? (
                <div className={css.logos}>
                    {collected.map((team) => (
                        <span key={team.id} className={css.logo} title={`Team ${team.name}`}>
                            <TeamPennant team={team} />
                            <strong>{numberText(logos[team.id])}×</strong>
                        </span>
                    ))}
                </div>
            ) : (
                <Empty>No logos collected yet.</Empty>
            )}
        </Section>
    );
}

export const ProfileBody = memo(function ProfileBody({ facts, team: teamId, pins }) {
    const team = teamOf(teamId);
    const shown = pins.map(({ pin, count }) => pinOf(pin, count)).filter(Boolean);
    const looks = looksOf(facts.worn);
    const flame = safeWorn(facts.worn).flame ?? null;
    const achievements = Object.entries(facts.achievements)
        .map(([id, tier]) => achievementOf(id, tier))
        .filter(Boolean)
        .sort((a, b) => b.tierIndex - a.tierIndex || a.entry.name.localeCompare(b.entry.name));
    const trophies = itemsOf(facts.team);
    return (
        <div className={css.body} style={{ "--accent": team?.color ?? "#747bff" }}>
            {shown.length ? (
                <Section title="Showcase">
                    <div className={css.pins}>
                        {shown.map(({ pin, name, text, label, icon }) => (
                            <div key={pin} className={css.pin}>
                                <span className={css.pin_icon}>{icon}</span>
                                <span className={css.pin_text}>
                                    <span className={css.pin_name}>{name}</span>
                                    <span className={css.pin_note}>{label ? `${label} · ` : ""}{text}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                </Section>
            ) : null}
            <Section title="Special Mode">
                <SpecialPart special={facts.special} flame={flame} />
            </Section>
            <Section title="Gambling Page">
                <GamblingPart gambling={facts.gambling} flame={flame} />
            </Section>
            {team ? (
                <Section title={`Trophies of Team ${team.name}`} note="The favourite team, in this player's tournaments">
                    {trophies.length ? (
                        <div className={css.trophies}>
                            {trophies.map(({ key, icon, value, title }) => (
                                <span key={key} className={css.trophy} title={title}>
                                    {sized(icon, "46px")}
                                    <strong>{numberText(value)}</strong>
                                </span>
                            ))}
                        </div>
                    ) : (
                        <Empty>Team {team.name} hasn&apos;t won anything here yet.</Empty>
                    )}
                </Section>
            ) : null}
            {facts.logos ? <Logos logos={facts.logos} /> : null}
            <Champions champions={facts.champions} />
            <Section title={`Achievements · ${achievements.length} of ${TOTAL}`}>
                {achievements.length ? (
                    <div className={css.achievements}>
                        {achievements.map(({ id, entry, tierIndex, tier, text }) => (
                            <span key={id} className={css.achievement} title={`${entry.name}${tier ? ` · ${tier.label}` : ""}: ${text}`}>
                                <AchievementMedal id={id} tierIndex={isTiered(entry) ? tierIndex : -1} size={44} flat />
                            </span>
                        ))}
                    </div>
                ) : (
                    <Empty>No achievements yet.</Empty>
                )}
            </Section>
            {looks.length ? (
                <Section title="Showman look">
                    <HungBanners.Provider value={wornBannersOf(facts.worn)}>
                        <div className={css.looks}>
                            {looks.map(({ category, label, kind, name }) => (
                                <span key={category} className={css.look}>
                                    <span className={css.look_art}>
                                        {category === "title" ? <TitleRibbon name={name} /> : <CosmeticPreview category={category} kind={kind} still />}
                                    </span>
                                    <span className={css.look_name}>{name}</span>
                                    <span className={css.look_label}>{label}</span>
                                </span>
                            ))}
                        </div>
                    </HungBanners.Provider>
                </Section>
            ) : null}
        </div>
    );
});
