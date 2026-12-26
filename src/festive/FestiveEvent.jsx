import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { FaCheck, FaStar, FaXmark } from "react-icons/fa6";
import { useFestive } from "./festiveState.js";
import { HOLIDAYS, upcomingHolidays } from "./calendar.js";
import { themeOf } from "./themes.js";
import { twistOf } from "./twists.js";
import { gamblingTwistOf } from "./gamblingTwists.js";
import { bloomOf, stageOf, varietyOf } from "./sakuraTree.js";
import { SakuraTree } from "./SakuraArt.jsx";
import { COMPLETE_XP, MAIN_QUEST_XP, QUEST_XP, SHARED_KEYS, editionsOf, eventOf, mainValue, runOf, runValue } from "./quests.js";
import { GAMBLING_DAY_BETS } from "../pages/SpecialModePage/progress/progressConfig.js";
import { useProgress } from "../pages/SpecialModePage/progress/progressStore.js";
import { useActiveGame } from "../components/GameShell/activeGame.js";
import { lockPageScroll } from "../components/PageScrollbar/scrollLock.js";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import fx from "./Festive.module.css";
import sk from "./Sakura.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;
const earnedText = (ms) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const leftText = (days) => (days <= 0 ? "Last day" : days === 1 ? "1 day left" : `${days} days left`);

export function FestiveChip() {
    const festive = useFestive();
    const { progress } = useProgress();
    const [open, setOpen] = useState(false);
    const holiday = festive.event;
    const event = eventOf(holiday?.id);
    if (!holiday || !event) return null;
    const theme = themeOf(holiday.id);
    const Icon = theme.icon;
    const run = runOf(progress, holiday);
    const done = run?.done?.length ?? 0;
    return (
        <>
            <button
                type="button"
                className={fx.chip}
                data-main={holiday.isMain ? "" : undefined}
                style={{ "--fx-accent": theme.accent }}
                title={holiday.isMain ? `${event.mainDay}: +${event.mainBonus}% XP from everything today` : `${theme.name} event · ${leftText(holiday.daysLeft)}`}
                aria-label={`${theme.name} event, ${leftText(holiday.daysLeft)}. Open the event`}
                onClick={() => setOpen(true)}
            >
                <Icon className={fx.chip_icon} />
                <span className={fx.chip_text}>
                    <span className={fx.chip_kicker}>{holiday.isMain ? `Main day · +${event.mainBonus}% XP` : leftText(holiday.daysLeft)}</span>
                    <span className={fx.chip_name}>{event.title}</span>
                </span>
                <span className={fx.chip_count} data-complete={run?.complete ? "" : undefined}>
                    {run?.complete ? <FaCheck /> : `${done}/${event.quests.length}`}
                </span>
            </button>
            {createPortal(<AnimatePresence>{open ? <FestivePanel key="festive-panel" onClose={() => setOpen(false)} /> : null}</AnimatePresence>, document.body)}
        </>
    );
}

const sharedText = (event, gambling) => {
    const days = event.quests.some((quest) => quest.key === "days");
    const base = `The twists${days ? " and the days" : ""} count on both pages`;
    if (!gambling) return `${base}, here and on the Gambling Page.`;
    return `${base}, the rest is played in the Special Mode.${days ? ` A day counts here once you finish a run or an Extended series, or place ${GAMBLING_DAY_BETS} bets.` : ""}`;
};

function QuestRow({ quest, index, run, accent, where = null }) {
    const value = Math.min(quest.goal, runValue(run, quest.key));
    const done = run?.done?.includes(index);
    return (
        <li className={fx.quest} data-done={done ? "" : undefined} style={{ "--fx-accent": accent, "--fx-fill": value / quest.goal }}>
            <span className={fx.quest_mark}>{done ? <FaCheck /> : index + 1}</span>
            <span className={fx.quest_body}>
                <span className={fx.quest_label}>
                    {quest.label}
                    {where ? <span className={fx.quest_where}>{where}</span> : null}
                </span>
                <span className={fx.quest_bar}>
                    <span className={fx.quest_fill} />
                </span>
            </span>
            <span className={fx.quest_side}>
                <span className={fx.quest_value}>
                    {value}/{quest.goal}
                </span>
                <span className={fx.quest_xp}>+{QUEST_XP[index]} XP</span>
            </span>
        </li>
    );
}

function MainQuestRow({ quest, run, accent }) {
    const value = Math.min(quest.goal, mainValue(run, quest.key));
    const done = !!run?.main?.done;
    return (
        <li className={fx.quest} data-done={done ? "" : undefined} data-main="" style={{ "--fx-accent": accent, "--fx-fill": value / quest.goal }}>
            <span className={fx.quest_mark}>{done ? <FaCheck /> : <FaStar />}</span>
            <span className={fx.quest_body}>
                <span className={fx.quest_label}>{quest.label}</span>
                <span className={fx.quest_bar}>
                    <span className={fx.quest_fill} />
                </span>
            </span>
            <span className={fx.quest_side}>
                <span className={fx.quest_value}>
                    {value}/{quest.goal}
                </span>
                <span className={fx.quest_xp}>+{MAIN_QUEST_XP} XP</span>
            </span>
        </li>
    );
}

function MainDayNote({ holiday, event, run }) {
    const passed = festiveDay(holiday.main) < festiveDay(holiday.today);
    const text = run?.main?.done
        ? `You earned the ${event.mainDay} ${holiday.year} stamp.`
        : passed
            ? `${event.mainDay} (${dayText(holiday.main)}) has passed for this year.`
            : `On ${event.mainDay} (${dayText(holiday.main)}): +${event.mainBonus}% XP from everything, plus a one-day quest for the ${event.mainDay} stamp.`;
    return (
        <p className={fx.main_note}>
            <FaStar className={fx.main_note_icon} />
            {text}
        </p>
    );
}

const festiveDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const EDITION_TILT = 2.5;
const cycleOf = (year, size) => ((year % size) + size) % size;

function Edition({ run, index, icon, name, dayName }) {
    const Icon = icon;
    const day = run.main?.done;
    return (
        <span className={fx.edition} data-variant={cycleOf(run.year, 11)} data-paper={cycleOf(run.year, 3)} style={{ "--ed-tilt": `${index % 2 ? EDITION_TILT : -EDITION_TILT}deg` }}>
            <span
                className={fx.edition_stamp}
                data-earned={run.complete ? "" : undefined}
                title={run.complete ? `${name} ${run.year} stamp · earned ${earnedText(run.complete)}` : `${name} ${run.year} stamp · not earned`}
            >
                <span className={fx.edition_face}>
                    <span className={fx.edition_year}>{run.year}</span>
                    <Icon className={fx.edition_icon} />
                </span>
            </span>
            <span
                className={fx.edition_day}
                data-earned={day ? "" : undefined}
                title={day ? `${dayName} ${run.year} stamp · earned ${earnedText(day)}` : `${dayName} ${run.year} stamp · not earned`}
            >
                <Icon className={fx.edition_day_icon} />
                <span className={fx.edition_day_year}>&apos;{String(run.year).slice(-2)}</span>
            </span>
        </span>
    );
}

function TreeCard({ year, run, evening }) {
    const variety = varietyOf(year);
    const bloom = bloomOf(run);
    const stage = stageOf(bloom);
    return (
        <div className={`${fx.card} ${sk.tree_card}`}>
            <span className={sk.tree_frame} data-evening={evening ? "" : undefined}>
                <SakuraTree className={sk.tree_svg} seed={year} variety={variety} bloom={bloom} batches={5} lanterns={run?.main?.done ? 2 : 0} lit={evening} fallen={bloom >= 1} />
            </span>
            <span className={sk.tree_info}>
                <span className={fx.card_kicker}>Your tree of {year}</span>
                <span className={fx.card_title}>{variety.name}</span>
                <p className={fx.card_note}>This year&apos;s tree is {variety.note}. Every year brings another one.</p>
                <span className={sk.tree_steps} aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                        <span key={step} className={sk.tree_step} data-on={stage.id >= step ? "" : undefined} />
                    ))}
                </span>
                <p className={fx.card_text}>{stage.name}</p>
                <p className={fx.card_note}>
                    {stage.next}
                    {run?.main?.done ? " The lanterns are from Full Bloom Day." : " The quest of Full Bloom Day hangs lanterns on it."}
                </p>
            </span>
        </div>
    );
}

function AlbumTree({ run }) {
    const variety = varietyOf(run.year);
    const bloom = bloomOf(run);
    return (
        <span className={sk.album_tree} title={`${variety.name} ${run.year} · ${stageOf(bloom).name}`}>
            <SakuraTree className={sk.album_tree} seed={run.year} variety={variety} bloom={bloom} detail={false} lanterns={run.main?.done ? 2 : 0} />
        </span>
    );
}

function FestivePanel({ onClose }) {
    const festive = useFestive();
    const { progress } = useProgress();
    const gambling = useActiveGame() === "gambling";
    const holiday = festive.event;

    useEffect(() => lockPageScroll(), []);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            e.preventDefault();
            onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const event = eventOf(holiday?.id);
    const theme = themeOf(holiday?.id ?? festive.theme);
    const twist = twistOf(holiday?.id);
    const run = runOf(progress, holiday);
    const next = upcomingHolidays(festive.date, 1)[0] ?? null;
    const Icon = theme.icon;

    return (
        <Motion.div
            data-key-blocker=""
            className={fx.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
        >
            <Motion.div
                className={fx.panel}
                role="dialog"
                aria-label={`${theme.name} event`}
                style={{ "--fx-accent": theme.accent }}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
            >
                <button type="button" className={fx.close} aria-label="Close" onClick={onClose}>
                    <FaXmark />
                </button>
                <div className={fx.hero}>
                    <span className={fx.hero_badge}>
                        <Icon />
                    </span>
                    <span className={fx.hero_kicker}>
                        {theme.name} event{holiday ? ` · ${dayText(holiday.start)} – ${dayText(holiday.end)}` : ""}
                    </span>
                    <h2 className={fx.hero_title}>{event?.title ?? "No event right now"}</h2>
                    {holiday ? <span className={fx.hero_left}>{leftText(holiday.daysLeft)}</span> : null}
                </div>

                {twist ? (
                    <div className={fx.card}>
                        <span className={fx.card_kicker}>{gambling ? "Holiday twist" : "Series twist"}</span>
                        <span className={fx.card_title}>{twist.name}</span>
                        <p className={fx.card_text}>{gambling ? gamblingTwistOf(holiday.id).rule : twist.rule}</p>
                        <p className={fx.card_note}>
                            {gambling
                                ? "It works for bets and for the rolls of an Extended series, and it helps you as often as the House. Jackpots and bets with a booster are left alone."
                                : "It can land on either side, so no team gets an edge. Results count as usual."}
                            {run?.twists ? ` So far: ${run.twists} ${twist.plural}.` : ""}
                        </p>
                    </div>
                ) : null}

                {holiday?.id === "sakura" ? <TreeCard year={holiday.year} run={run} evening={festive.evening} /> : null}

                {event && holiday.isMain ? (
                    <div className={fx.card} data-main="">
                        <span className={fx.card_kicker}>Main day · today only</span>
                        <span className={fx.card_title}>{event.mainDay}</span>
                        <p className={fx.card_text}>
                            Every XP you earn today gets +{event.mainBonus}%, whatever it comes from{gambling ? ", bets, series and runs here included" : ""}.
                            {run?.main?.bonusXp ? ` So far: +${run.main.bonusXp.toLocaleString("en-US")} XP.` : ""}
                        </p>
                        {gambling ? <p className={fx.card_note}>The one-day quest is played in the Special Mode.</p> : null}
                        <ul className={fx.quests}>
                            <MainQuestRow quest={event.mainQuest} run={run} accent={theme.accent} />
                        </ul>
                        <div className={fx.stamp_line} data-done={run?.main?.done ? "" : undefined}>
                            <span className={fx.day_seal} data-earned={run?.main?.done ? "" : undefined}>
                                <Icon />
                            </span>
                            {run?.main?.done
                                ? `The ${event.mainDay} ${holiday.year} stamp is in your album.`
                                : `It doesn't count toward the ${event.stamp} stamp: it earns its own ${event.mainDay} stamp.`}
                        </div>
                    </div>
                ) : null}

                {event ? (
                    <div className={fx.card}>
                        <span className={fx.card_kicker}>Quests</span>
                        <p className={fx.card_note}>{sharedText(event, gambling)}</p>
                        <ul className={fx.quests}>
                            {event.quests.map((quest, index) => (
                                <QuestRow key={quest.key} quest={quest} index={index} run={run} accent={theme.accent} where={gambling && !SHARED_KEYS.includes(quest.key) ? "Special Mode" : null} />
                            ))}
                        </ul>
                        <div className={fx.stamp_line} data-done={run?.complete ? "" : undefined}>
                            <span className={fx.stamp_mini}>
                                <Icon />
                            </span>
                            {run?.complete
                                ? `The ${event.stamp} ${holiday.year} stamp is in your album.`
                                : `Finish all three for the ${event.stamp} ${holiday.year} stamp and +${COMPLETE_XP} XP.`}
                        </div>
                        {holiday.isMain ? null : <MainDayNote holiday={{ ...holiday, today: festive.date }} event={event} run={run} />}
                    </div>
                ) : null}

                <div className={fx.card}>
                    <span className={fx.card_kicker}>Holiday album</span>
                    <div className={fx.album}>
                        {HOLIDAYS.map((h) => {
                            const look = themeOf(h.id);
                            const StampIcon = look.icon;
                            const event = eventOf(h.id);
                            const played = editionsOf(progress, h.id);
                            const editions = holiday?.id === h.id && !played.some((run) => run.year === holiday.year) ? [...played, { id: h.id, year: holiday.year, open: true }] : played;
                            const stamps = played.filter((run) => run.complete).length;
                            const days = played.filter((run) => run.main?.done).length;
                            return (
                                <div key={h.id} className={fx.album_row} data-earned={stamps + days ? "" : undefined} style={{ "--fx-accent": look.accent }}>
                                    <span className={fx.album_head}>
                                        <StampIcon className={fx.album_head_icon} />
                                        <span className={fx.album_head_text}>
                                            <span className={fx.album_name}>{look.name}</span>
                                            <span className={fx.album_years}>
                                                {stamps + days ? `${stamps} ${stamps === 1 ? "stamp" : "stamps"} · ${days} day ${days === 1 ? "stamp" : "stamps"}` : "Not yet"}
                                            </span>
                                        </span>
                                    </span>
                                    <span className={fx.editions}>
                                        {editions.map((run, index) =>
                                            h.id === "sakura" ? (
                                                <span key={run.year} className={sk.album_pair}>
                                                    <Edition run={run} index={index} icon={StampIcon} name={event.stamp} dayName={event.mainDay} />
                                                    <AlbumTree run={run} />
                                                </span>
                                            ) : (
                                                <Edition key={run.year} run={run} index={index} icon={StampIcon} name={event?.stamp ?? look.name} dayName={event?.mainDay ?? look.name} />
                                            )
                                        )}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    {next ? (
                        <p className={fx.card_note}>
                            Next up: {themeOf(next.id).name}, from {dayText(next.start)}.
                        </p>
                    ) : null}
                </div>

                <div className={fx.footer}>
                    <button type="button" className={page.gamble_button} onClick={onClose}>
                        Close
                    </button>
                </div>
            </Motion.div>
        </Motion.div>
    );
}
