import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { useFestive } from "./festiveState.js";
import { HOLIDAYS, upcomingHolidays } from "./calendar.js";
import { themeOf } from "./themes.js";
import { twistOf } from "./twists.js";
import { COMPLETE_XP, QUEST_XP, albumOf, eventOf, runOf, runValue } from "./quests.js";
import { useProgress } from "../pages/SpecialModePage/progress/progressStore.js";
import { lockPageScroll } from "../components/PageScrollbar/scrollLock.js";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import fx from "./Festive.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;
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
                style={{ "--fx-accent": theme.accent }}
                title={`${theme.name} event · ${leftText(holiday.daysLeft)}`}
                aria-label={`${theme.name} event, ${leftText(holiday.daysLeft)}. Open the event`}
                onClick={() => setOpen(true)}
            >
                <Icon className={fx.chip_icon} />
                <span className={fx.chip_text}>
                    <span className={fx.chip_kicker}>{leftText(holiday.daysLeft)}</span>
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

function QuestRow({ quest, index, run, accent }) {
    const value = Math.min(quest.goal, runValue(run, quest.key));
    const done = run?.done?.includes(index);
    return (
        <li className={fx.quest} data-done={done ? "" : undefined} style={{ "--fx-accent": accent, "--fx-fill": value / quest.goal }}>
            <span className={fx.quest_mark}>{done ? <FaCheck /> : index + 1}</span>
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
                <span className={fx.quest_xp}>+{QUEST_XP[index]} XP</span>
            </span>
        </li>
    );
}

function FestivePanel({ onClose }) {
    const festive = useFestive();
    const { progress } = useProgress();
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
    const album = albumOf(progress);
    const next = upcomingHolidays(festive.date, 1)[0] ?? null;
    const Icon = theme.icon;

    return (
        <Motion.div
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
                        <span className={fx.card_kicker}>Series twist</span>
                        <span className={fx.card_title}>{twist.name}</span>
                        <p className={fx.card_text}>{twist.rule}</p>
                        <p className={fx.card_note}>
                            It can land on either side, so no team gets an edge. Results count as usual.
                            {run?.twists ? ` So far: ${run.twists} ${twist.plural}.` : ""}
                        </p>
                    </div>
                ) : null}

                {event ? (
                    <div className={fx.card}>
                        <span className={fx.card_kicker}>Quests</span>
                        <ul className={fx.quests}>
                            {event.quests.map((quest, index) => (
                                <QuestRow key={quest.key} quest={quest} index={index} run={run} accent={theme.accent} />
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
                    </div>
                ) : null}

                <div className={fx.card}>
                    <span className={fx.card_kicker}>Holiday album</span>
                    <div className={fx.album}>
                        {HOLIDAYS.map((h) => {
                            const look = themeOf(h.id);
                            const StampIcon = look.icon;
                            const years = album.filter((entry) => entry.id === h.id).map((entry) => entry.year);
                            return (
                                <span key={h.id} className={fx.album_slot} data-earned={years.length ? "" : undefined} style={{ "--fx-accent": look.accent }} title={look.name}>
                                    <span className={fx.album_stamp}>
                                        <StampIcon />
                                    </span>
                                    <span className={fx.album_name}>{look.name}</span>
                                    <span className={fx.album_years}>{years.length ? years.join(" · ") : "Not yet"}</span>
                                </span>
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
