import { useEffect } from "react";
import { useFestive } from "./festiveState.js";
import { themeOf } from "./themes.js";
import { eventOf } from "./quests.js";
import { useNewYearShowing } from "./newYear/midnight.js";
import { progressFestiveVisit } from "../pages/SpecialModePage/progress/progressStore.js";
import { isPrank } from "../i18n/language.js";
import { useActiveGame } from "../components/GameShell/activeGame.js";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import fx from "./Festive.module.css";

const ToastIcon = ({ id, sad }) => {
    const Icon = themeOf(id).icon;
    return <Icon className={sad ? fx.toast_icon_sad : fx.toast_icon} />;
};

export function FestiveGreeter() {
    const festive = useFestive();
    const gambling = useActiveGame() === "gambling";
    const celebrating = useNewYearShowing();

    useEffect(() => {
        if (celebrating) return;
        const visit = progressFestiveVisit(festive, isPrank);
        if (!visit) return;
        if (visit.missed) {
            const event = eventOf(visit.missed.id);
            toast.always(
                <span>
                    <b>You missed {event.mainDay}.</b> It&apos;s a shame: its +{event.mainBonus}% XP and the one-day quest for the {event.mainDay} stamp are gone until next year.
                </span>,
                { icon: <ToastIcon id={visit.missed.id} sad />, accent: "#7d8296", duration: 9000 },
            );
        }
        if (visit.greet) {
            const event = eventOf(visit.greet.id);
            const theme = themeOf(visit.greet.id);
            toast.always(
                <span>
                    <b>{event.greeting}</b> It&apos;s {event.mainDay}: every XP you earn today gets +{event.mainBonus}%, and a one-day quest for the {event.mainDay} stamp is open{gambling ? " in the Special Mode" : ""}.
                </span>,
                { icon: <ToastIcon id={visit.greet.id} />, accent: theme.accent, duration: 10000 },
            );
        }
    }, [festive, gambling, celebrating]);

    return null;
}
