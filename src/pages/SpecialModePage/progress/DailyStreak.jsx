import { useMemo, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaUmbrella } from "react-icons/fa6";
import { DAILY_TIERS, dailyTierOf } from "./dailyTiers.js";
import css from "./Progress.module.css";
import { dailyWarmUpXp } from "./progressConfig.js";
import { perksOf } from "./skillTree.js";
import { SunLook } from "./sunArt.jsx";
import { calendarClassOf, useWorn, sunClassOf } from "./cosmeticLooks.js";
import { dailyStreakStatus, dayKey, dayStart, daysBetween, playedOn, restDaysLeft, restPeriodOf, restShortfall } from "./progressEngine.js";
import { useProgress } from "./progressStore.js";
import { formatXp, useMinuteTick } from "./progressUi.js";
import { activeHolidays, seasonOf } from "../../../festive/calendar.js";
import { themeOf } from "../../../festive/themes.js";
import { twistOf } from "../../../festive/twists.js";
import { eventOf, mainValue, runsOf } from "../../../festive/quests.js";
import { useFestive } from "../../../festive/festiveState.js";
import { SixSevenDigits } from "../components/SixSeven.jsx";
import { trAs } from "../../../i18n/translate.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const RAYS = 7;
const MONTHS_AHEAD = 12;
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDay = (date) => `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
const SEASON_STARTS = { 2: "spring", 5: "summer", 8: "autumn", 11: "winter" };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

function DayFestive({ dayKeyValue, progress, eventsOn }) {
    const date = new Date(dayStart(dayKeyValue));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const season = themeOf(seasonOf(date));
    const SeasonIcon = season.icon;
    const holidays = activeHolidays(date);
    const runs = runsOf(progress);
    return (
        <span className={css.cal_festive}>
            <span className={css.cal_festive_row} style={{ "--hol": season.accent }}>
                <SeasonIcon aria-hidden="true" className={css.cal_festive_icon} />
                <span>
                    <b>{season.name}</b>
                </span>
            </span>
            {holidays.map((holiday) => {
                const look = themeOf(holiday.id);
                const Icon = look.icon;
                const event = eventOf(holiday.id);
                const run = runs[`${holiday.id}-${holiday.year}`];
                const upcoming = holiday.start > today;
                const over = holiday.end < today;
                const daysTo = Math.round((holiday.start - today) / 86400000);
                const isMain = sameDay(holiday.main, date);
                const mainStatus = !event?.mainQuest
                    ? ""
                    : run?.main?.done
                        ? `${event.mainDay} stamp earned`
                        : date < today
                            ? "day quest not done"
                            : sameDay(date, today)
                                ? `day quest ${Math.min(event.mainQuest.goal, mainValue(run, event.mainQuest.key))}/${event.mainQuest.goal}`
                                : `a one-day quest for the ${event.mainDay} stamp`;
                const status = run?.complete
                    ? "Stamp earned"
                    : upcoming
                        ? `Starts in ${daysTo} ${daysTo === 1 ? "day" : "days"}`
                        : `${run?.done?.length ?? 0}/${event?.quests.length ?? 3} quests${over ? "" : " so far"}`;
                return (
                    <span key={`${holiday.id}-${holiday.year}`} className={css.cal_festive_row} style={{ "--hol": look.accent }}>
                        <Icon aria-hidden="true" className={css.cal_festive_icon} />
                        <span>
                            <b>{look.name}</b>
                            {isMain ? " · the main day" : ""} · {shortDay(holiday.start)} – {shortDay(holiday.end)}
                            {eventsOn && event ? (
                                <span className={css.cal_festive_sub}>
                                    {event.title} event · {twistOf(holiday.id)?.name} twist · {status}
                                </span>
                            ) : null}
                            {eventsOn && event?.mainBonus && isMain ? (
                                <span className={`${css.cal_festive_sub} ${css.cal_festive_main}`}>
                                    {event.mainDay}: +{event.mainBonus}% XP from everything · {mainStatus}
                                    {run?.main?.bonusXp ? ` · +${formatXp(run.main.bonusXp)} bonus XP` : ""}
                                </span>
                            ) : null}
                        </span>
                    </span>
                );
            })}
        </span>
    );
}

const tierTip = (tier, streak) => {
    const next = DAILY_TIERS[DAILY_TIERS.indexOf(tier) - 1];
    if (!tier.min) return `Your streak has no stage yet. ${next.label} starts with the first day`;
    if (!next) return `Streak stage: ${tier.label} (${tier.min} days or more). It's the highest one`;
    const left = next.min - streak;
    return `Streak stage: ${tier.label} (${tier.min} to ${next.min - 1} days). Next: ${next.label} at ${next.min} days, ${left} more ${left === 1 ? "day" : "days"} to go`;
};

const shortfallText = ({ missed, left }, weekly) => {
    if (!left) return missed === 1 ? "You missed 1 day, but no Rest days were left. " : `You missed ${missed} days, but no Rest days were left. `;
    if (left === 1) return weekly ? `You missed ${missed} days in one week, but only 1 Rest day was left. ` : `You missed ${missed} days in one month, but only 1 Rest day was left. `;
    return weekly ? `You missed ${missed} days in one week, but only ${left} Rest days were left. ` : `You missed ${missed} days in one month, but only ${left} Rest days were left. `;
};

const tierVars = (tier) => ({ "--dt-a": tier.a, "--dt-b": tier.b, "--dt-c": tier.c });

const annivVars = (tint) => (tint ? { ...tint, "--dt-a": tint["--an-light"], "--dt-b": tint["--an-mid"], "--dt-c": tint["--an-dark"], "--dt-ink": tint["--an-ink"] } : null);


export function SunDial({ streak, size = 14, className = "" }) {
    const lit = streak > 0 ? ((streak - 1) % RAYS) + 1 : 0;
    return (
        <svg className={`${css.sundial} ${className}`} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
            {Array.from({ length: RAYS }, (_, i) => {
                const angle = ((i * 360) / RAYS - 90) * (Math.PI / 180);
                return (
                    <line
                        key={i}
                        x1={Math.cos(angle) * 6.4}
                        y1={Math.sin(angle) * 6.4}
                        x2={Math.cos(angle) * 9.2}
                        y2={Math.sin(angle) * 9.2}
                        className={i < lit ? css.sundial_ray_lit : css.sundial_ray}
                    />
                );
            })}
            <circle r="4.6" className={css.sundial_core} />
        </svg>
    );
}


const BADGE_PLACES = { below: css.daily_badge_below };

export function DailyStreakBadge({ place = "ring", tint, streak = null }) {
    const { progress } = useProgress();
    const { sun, frame } = useWorn();
    const now = useMinuteTick();
    if (!progress.stats.lastDay && streak === null) return null;
    const perks = perksOf(progress);
    const status = streak === null ? dailyStreakStatus(progress.stats, perks, now) : { streak, today: true };
    const tier = dailyTierOf(status.streak);
    return (
        <span className={`${css.daily_badge} ${BADGE_PLACES[place] ?? ""} ${status.today ? "" : css.daily_badge_waiting} ${sunClassOf(sun, status.today, status.streak)}`} data-tier={tier.key} data-framed={frame ? "" : undefined} style={{ ...tierVars(tier), ...annivVars(tint) }} aria-hidden="true">
            {sun ? <SunLook kind={sun} streak={status.streak} size={14} /> : <SunDial streak={status.streak} size={11} />}
            {status.streak === 67 ? (
                <SixSevenDigits bob className={css.daily_badge_value} style={{ "--ss-six": "currentColor", "--ss-seven": "currentColor" }} />
            ) : (
                <span className={css.daily_badge_value}>{status.streak}</span>
            )}
        </span>
    );
}


const monthStart = (y, m) => new Date(y, m, 1);
const formatMonth = (y, m) => monthStart(y, m).toLocaleDateString("en-US", { month: "long", year: "numeric" });
const formatDay = (key) => new Date(dayStart(key)).toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const chainOf = (dayLog) => {
    const days = Object.keys(dayLog || {})
        .filter((key) => playedOn(dayLog[key]) || dayLog[key]?.r)
        .sort((a, b) => dayStart(a) - dayStart(b));
    const index = {};
    let run = 0;
    let prev = null;
    days.forEach((key) => {
        const played = playedOn(dayLog[key]);
        run = prev && daysBetween(prev, key) === 1 ? run + (played ? 1 : 0) : played ? 1 : 0;
        index[key] = run;
        prev = key;
    });
    return { index, first: days[0] ?? null };
};

const heatOf = (series) => (series >= 30 ? 4 : series >= 15 ? 3 : series >= 5 ? 2 : series > 0 ? 1 : 0);

function DayDetails({ dayKeyValue, entry, streakDay, isToday, isFuture, progress, eventsOn, restAhead }) {
    if (!dayKeyValue) return null;
    const series = entry?.s ?? 0;
    const correct = entry?.c ?? 0;
    const gambled = !!entry?.gd;
    const bets = entry?.b ?? 0;
    const finished = (entry?.g ?? 0) + (entry?.gs ?? 0);
    return (
        <div className={css.cal_details}>
            <span className={css.cal_details_date}>{formatDay(dayKeyValue)}</span>
            <DayFestive dayKeyValue={dayKeyValue} progress={progress} eventsOn={eventsOn} />
            {isFuture ? null : (entry?.r || restAhead) && !series && !gambled ? (
                <span key="rest" className={css.cal_details_rest}>
                    <FaUmbrella aria-hidden="true" /> Rest day: your Rest days skill kept the daily streak alive
                </span>
            ) : series || gambled ? (
                <>
                    {streakDay ? (
                        <span className={css.cal_details_streak}>
                            <SunDial streak={streakDay} size={16} />
                            Day {streakDay} of the daily streak
                        </span>
                    ) : null}
                    <span className={css.cal_stats}>
                        {series ? (
                            <>
                                <span className={css.cal_stat}><b>{series}</b> {series === 1 ? "series" : "series"} played</span>
                                <span className={css.cal_stat}><b>{correct}</b> correct {correct === 1 ? "pick" : "picks"} ({Math.round((correct / series) * 100)}%)</span>
                                <span className={css.cal_stat}><b>{entry.p ?? 0}</b> Pick&apos;em points</span>
                            </>
                        ) : null}
                        {gambled ? (
                            <span className={css.cal_stat}>
                                Gambling Page: <b>{bets}</b> {bets === 1 ? "bet" : "bets"}{finished ? <>, <b>{finished}</b> {finished === 1 ? "game or series" : "games and series"} finished</> : null}
                            </span>
                        ) : null}
                        {entry.x != null ? <span className={css.cal_stat}><b>+{formatXp(entry.x)}</b> XP</span> : null}
                        {entry.w ? <span className={css.cal_stat}><b>+{formatXp(entry.w)}</b> XP Daily warm-up</span> : null}
                    </span>
                    {entry.e?.length ? (
                        <span className={css.cal_events}>
                            Finished: {entry.e.join(", ")}
                        </span>
                    ) : null}
                </>
            ) : (
                <span key="none" className={css.note}>{isToday ? "Nothing played yet today." : "Nothing played on this day."}</span>
            )}
        </div>
    );
}

function CellMark({ id }) {
    const look = themeOf(id);
    const Icon = look.icon;
    return <Icon aria-hidden="true" className={css.cal_mark} style={{ "--hol": look.accent }} />;
}

export function DailyStreakSection({ progress, at = null }) {
    const tick = useMinuteTick();
    const now = at ?? tick;
    const worn = useWorn();
    const perks = perksOf(progress);
    const stats = progress.stats;
    const status = dailyStreakStatus(stats, perks, now);
    const tier = dailyTierOf(status.streak);
    const today = dayKey(now);
    const todayDate = new Date(now);
    const [view, setView] = useState({ y: todayDate.getFullYear(), m: todayDate.getMonth() });
    const [selected, setSelected] = useState(today);
    const log = useMemo(() => stats.dayLog || {}, [stats.dayLog]);
    const chain = useMemo(() => chainOf(log), [log]);
    const restAhead = new Set(status.restKeys);
    const restLeft = Math.max(0, restDaysLeft(stats, perks, now) - status.restKeys.filter((key) => restPeriodOf(key, perks) === restPeriodOf(today, perks)).length);
    const shortfall = status.lost ? restShortfall(stats, perks, now) : null;
    const festive = useFestive();

    const firstDate = chain.first ? new Date(dayStart(chain.first)) : todayDate;
    const canPrev = view.y > firstDate.getFullYear() || (view.y === firstDate.getFullYear() && view.m > firstDate.getMonth());
    const lastView = monthStart(todayDate.getFullYear(), todayDate.getMonth() + MONTHS_AHEAD);
    const canNext = view.y < lastView.getFullYear() || (view.y === lastView.getFullYear() && view.m < lastView.getMonth());
    const shiftMonth = (delta) => {
        const d = monthStart(view.y, view.m + delta);
        setView({ y: d.getFullYear(), m: d.getMonth() });
    };

    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const lead = (monthStart(view.y, view.m).getDay() + 6) % 7;
    const holidaysOn = (day) => activeHolidays(new Date(view.y, view.m, day, 12)).sort((a, b) => a.start - b.start);
    const dayHolidays = Array.from({ length: daysInMonth }, (_, i) => holidaysOn(i + 1));
    const tracks = [];
    dayHolidays.flat().forEach((holiday) => {
        const key = `${holiday.id}-${holiday.year}`;
        if (tracks.includes(key)) return;
        const busy = new Set(dayHolidays.flatMap((list) => (list.some((h) => `${h.id}-${h.year}` === key) ? list.map((h) => tracks.indexOf(`${h.id}-${h.year}`)).filter((t) => t >= 0) : [])));
        let slot = 0;
        while (busy.has(slot)) slot += 1;
        tracks[slot] = key;
    });
    const monthSeason = themeOf(seasonOf(new Date(view.y, view.m, 15)));
    const MonthSeasonIcon = monthSeason.icon;
    const legend = dayHolidays.flat().filter((holiday, i, list) => list.findIndex((other) => other.id === holiday.id && other.year === holiday.year) === i);
    const cells = [
        ...Array.from({ length: lead }, (_, i) => ({ blank: true, id: `b${i}` })),
        ...Array.from({ length: daysInMonth }, (_, i) => {
            const key = `${view.y}-${view.m + 1}-${i + 1}`;
            const entry = log[key];
            const played = playedOn(entry);
            const rested = (k) => !!log[k]?.r || restAhead.has(k);
            const linked = (k) => playedOn(log[k]) || rested(k);
            const next = dayKey(dayStart(key) + 36 * 3600000);
            const inChain = played || rested(key);
            return {
                id: key,
                key,
                day: i + 1,
                entry,
                played,
                rest: rested(key) && !played,
                future: dayStart(key) > dayStart(today),
                today: key === today,
                linkNext: inChain && linked(next) && (lead + i) % 7 !== 6 && i + 1 < daysInMonth,
                heat: heatOf((entry?.s ?? 0) + (entry?.g ?? 0) + (entry?.gs ?? 0) + (entry?.gd && !entry?.s ? 1 : 0)),
                bands: dayHolidays[i].map((h) => {
                    const key = `${h.id}-${h.year}`;
                    return { key, id: h.id, slot: Math.max(0, tracks.indexOf(key)) };
                }),
                mainOf: dayHolidays[i].find((h) => sameDay(h.main, new Date(view.y, view.m, i + 1))) ?? null,
                seasonStart: i === 0 && SEASON_STARTS[view.m] ? SEASON_STARTS[view.m] : null,
            };
        }),
    ];
    const monthDays = cells.filter((cell) => !cell.blank && cell.played).length;
    const daysPlayed = Math.max(stats.daysPlayed ?? 0, Object.values(log).filter(playedOn).length);
    const selectedEntry = log[selected];

    return (
        <div className={css.daily_panel} data-tier={tier.key} style={tierVars(tier)}>
            <div className={css.daily_head}>
                <span className={`${css.daily_emblem} ${status.today ? "" : css.daily_emblem_waiting} ${worn.sun ? css.daily_emblem_worn : ""}`} data-sun={worn.sun || undefined}>
                    {worn.sun ? <SunLook kind={worn.sun} streak={status.streak} size={58} /> : <SunDial streak={status.streak} size={58} />}
                    <span className={css.daily_emblem_value}>{status.streak}</span>
                </span>
                <span className={css.daily_info}>
                    <span className={css.daily_title}>
                        {status.streak ? `${status.streak} ${status.streak === 1 ? "day" : "days"} in a row` : "No daily streak"}
                        <span className={css.daily_tier} title={tierTip(tier, status.streak)}>
                            {tier.label}
                        </span>
                    </span>
                    <span className={css.daily_sub}>
                        {status.today
                            ? `Today's warm-up is done (+${formatXp(log[today]?.w ?? dailyWarmUpXp(status.streak))} XP). Come back tomorrow for day ${status.streak + 1} (+${formatXp(dailyWarmUpXp(status.streak + 1))} XP).`
                            : status.streak
                                ? `Play a series today to make it day ${status.next}: the Daily warm-up gives +${formatXp(dailyWarmUpXp(status.next))} XP.${status.rests ? ` ${status.rests === 1 ? "A Rest day keeps" : `${status.rests} Rest days keep`} it alive.` : ""}`
                                : null}
                        {status.streak || !status.lost ? null : `Your streak of ${status.lost} ${status.lost === 1 ? "day" : "days"} is over. `}
                        {shortfall ? shortfallText(shortfall, !!perks.ironStreak) : null}
                        {status.streak ? null : `Play a series today to start a new one (+${formatXp(dailyWarmUpXp(1))} XP warm-up).`}
                    </span>
                    <span className={css.daily_facts}>
                        <span className={css.perk_chip}>Best: {stats.bestDailyStreak ?? 0} {(stats.bestDailyStreak ?? 0) === 1 ? "day" : "days"}</span>
                        <span className={css.perk_chip}>{daysPlayed} {daysPlayed === 1 ? "day" : "days"} played</span>
                        {perks.restDays ? (
                            <span className={css.perk_chip}>
                                <FaUmbrella aria-hidden="true" /> Rest days: {restLeft} of {perks.restDays} left this {trAs(perks.ironStreak ? "week" : "month", "rest")}
                            </span>
                        ) : null}
                    </span>
                </span>
            </div>

            <div className={css.cal}>
                <div className={`${css.cal_main} ${calendarClassOf(worn.calendar)}`}>
                <div className={css.cal_nav} data-cal="nav">
                    <button type="button" className={css.cal_arrow} data-cal="arrow" onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month">
                        <span><FaChevronLeft aria-hidden="true" /></span>
                    </button>
                    <span className={css.cal_month} data-cal="month">
                        {formatMonth(view.y, view.m)}
                        <span className={css.cal_month_count} data-cal="count">{monthDays} {monthDays === 1 ? "day" : "days"} played</span>
                        <span className={`${css.cal_season} ${css.cal_month_count}`} data-cal="season" style={{ "--hol": monthSeason.accent }}>
                            <MonthSeasonIcon aria-hidden="true" />
                            {monthSeason.name}
                        </span>
                    </span>
                    <button type="button" className={css.cal_arrow} data-cal="arrow" onClick={() => shiftMonth(1)} disabled={!canNext} aria-label="Next month">
                        <span><FaChevronRight aria-hidden="true" /></span>
                    </button>
                </div>
                <div className={css.cal_grid}>
                    {WEEKDAYS.map((day) => (
                        <span key={day} className={css.cal_weekday} data-cal="weekday">{day}</span>
                    ))}
                    {cells.map((cell) =>
                        cell.blank ? (
                            <span key={cell.id} className={css.cal_blank} />
                        ) : (
                            <button
                                key={cell.id}
                                type="button"
                                className={`${css.cal_day} ${cell.future ? css.cal_future : ""} ${cell.played ? css.cal_played : ""} ${cell.rest ? css.cal_rest : ""} ${cell.today ? css.cal_today : ""} ${selected === cell.key ? css.cal_selected : ""} ${cell.linkNext ? css.cal_link : ""}`}
                                data-cal="day"
                                data-heat={cell.heat || undefined}
                                data-rest={cell.rest || undefined}
                                data-today={cell.today || undefined}
                                data-selected={selected === cell.key || undefined}
                                data-link={cell.linkNext ? true : undefined}
                                onClick={() => setSelected(cell.key)}
                                title={[...cell.bands.map((band) => themeOf(band.id).name), cell.mainOf && festive.eventsOn && eventOf(cell.mainOf.id)?.mainBonus ? `${eventOf(cell.mainOf.id).mainDay}: +${eventOf(cell.mainOf.id).mainBonus}% XP` : null, cell.seasonStart ? `${themeOf(cell.seasonStart).name} begins` : null, cell.played ? `${[cell.entry.s ? `${cell.entry.s} series` : null, cell.entry.gd ? `${cell.entry.b ?? 0} Gambling ${cell.entry.b === 1 ? "bet" : "bets"}` : null].filter(Boolean).join(" · ")}${cell.entry.x != null ? ` · +${formatXp(cell.entry.x)} XP` : ""}` : cell.rest ? "Rest day" : null].filter(Boolean).join(" · ") || undefined}
                            >
                                {cell.bands.length ? (
                                    <span className={css.cal_bands}>
                                        {[...cell.bands].sort((x, y) => x.slot - y.slot).map((band) => (
                                            <span key={band.key} className={css.cal_band} style={{ "--hol": themeOf(band.id).accent }} />
                                        ))}
                                    </span>
                                ) : null}
                                {cell.mainOf || cell.seasonStart ? <CellMark id={cell.mainOf ? cell.mainOf.id : cell.seasonStart} /> : null}
                                <span className={css.cal_num} data-cal="num">{cell.day}</span>
                                {cell.played && chain.index[cell.key] ? <span className={css.cal_chain} data-cal="chain">{chain.index[cell.key]}</span> : null}
                                {cell.rest ? <FaUmbrella aria-hidden="true" className={css.cal_rest_icon} /> : null}
                            </button>
                        ),
                    )}
                </div>
                {legend.length ? (
                    <div className={css.cal_legend} data-cal="legend">
                        {legend.map((holiday) => {
                            const look = themeOf(holiday.id);
                            const Icon = look.icon;
                            return (
                                <span key={`${holiday.id}-${holiday.year}`} className={`${css.cal_legend_item} ${css.cal_month_count}`} style={{ "--hol": look.accent }}>
                                    <Icon aria-hidden="true" />
                                    <b>{look.name}</b>
                                    {shortDay(holiday.start)} – {shortDay(holiday.end)}
                                </span>
                            );
                        })}
                    </div>
                ) : null}
                </div>
                <DayDetails
                    dayKeyValue={selected}
                    entry={selectedEntry}
                    streakDay={chain.index[selected]}
                    isToday={selected === today}
                    isFuture={dayStart(selected) > dayStart(today)}
                    progress={progress}
                    eventsOn={festive.eventsOn}
                    restAhead={restAhead.has(selected)}
                />
            </div>
        </div>
    );
}
