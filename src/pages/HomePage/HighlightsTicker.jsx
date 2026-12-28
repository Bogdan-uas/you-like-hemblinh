import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { FaCalendarDay, FaCoins, FaDice, FaFire, FaFlagCheckered, FaTrophy } from "react-icons/fa6";
import { TournamentNumberText } from "../SpecialModePage/components/TournamentNumberText.jsx";
import { championsOf, gamblingFactsOf, lastPickemOf, useGamblingRuns, useNextUp, useSpecialFacts } from "./homeData.js";
import { trAs } from "../../i18n/translate.js";
import css from "./HighlightsTicker.module.css";

const PX_PER_SECOND = 70;

export default function HighlightsTicker({ records }) {
    const facts = useSpecialFacts();
    const nextUp = useNextUp();
    const runs = useGamblingRuns();
    const trackRef = useRef(null);
    const viewRef = useRef(null);
    const [reps, setReps] = useState(1);

    const items = useMemo(() => {
        const list = [];
        championsOf(records, 8)
            .filter((champ, i, all) => all.findIndex((other) => other.title === champ.title) === i)
            .slice(0, 4)
            .forEach((champ) =>
            list.push({
                key: `c-${champ.id}`,
                icon: <FaTrophy />,
                body: (
                    <>
                        <b style={{ color: champ.color ?? undefined }}>Team {champ.team}</b> {trAs("won", "event")} <TournamentNumberText text={champ.title} />
                    </>
                ),
            })
        );
        const pickem = lastPickemOf(records);
        if (pickem)
            list.splice(1, 0, {
                key: "pickem",
                icon: <FaFlagCheckered />,
                body: (
                    <>
                        Pick'em in <TournamentNumberText text={pickem.title} />: {pickem.got} of {pickem.needed} needed, {pickem.won ? "won!" : "so close"}
                    </>
                ),
            });
        if (nextUp)
            list.push({
                key: "next",
                icon: <FaCalendarDay />,
                body: (
                    <>
                        Season {nextUp.season} · {nextUp.live ? "live now" : "next up"}: <TournamentNumberText text={nextUp.title} />
                    </>
                ),
            });
        if (facts.streak > 1) list.push({ key: "streak", icon: <FaFire />, body: <>Your daily streak: {facts.streak} days in a row</> });
        const g = gamblingFactsOf(runs);
        if (g.biggestWin) list.push({ key: "gwin", icon: <FaDice />, body: <>Biggest Gambling win: +{Math.round(g.biggestWin).toLocaleString("en-US")} points</> });
        if (g.jackpots) list.push({ key: "jack", icon: <FaCoins />, body: <>{g.jackpots} {g.jackpots === 1 ? "jackpot" : "jackpots"} hit on the Gambling Page so far</> });
        if (!list.length) {
            list.push({ key: "hello", icon: <FaTrophy />, body: <>Welcome! Your champions, Pick'em results and big wins will show up right here</> });
            list.push({ key: "hello2", icon: <FaDice />, body: <>Pick a door above and make some history</> });
        }
        return list;
    }, [records, nextUp, facts.streak, runs]);

    useLayoutEffect(() => {
        const track = trackRef.current;
        const view = viewRef.current;
        if (!track || !view) return;
        const half = track.scrollWidth / 2;
        const one = half / reps;
        const need = Math.max(1, Math.ceil(view.clientWidth / Math.max(1, one)));
        if (need !== reps) {
            setReps(need);
            return;
        }
        track.style.setProperty("--ticker-dur", `${Math.max(18, half / PX_PER_SECOND).toFixed(1)}s`);
    }, [items, reps]);

    const renderSet = (copy) =>
        items.map((item) => (
            <span key={`${copy}-${item.key}`} className={css.item} aria-hidden={copy ? true : undefined}>
                <span className={css.icon}>{item.icon}</span>
                <span>{item.body}</span>
                <i className={css.dot} />
            </span>
        ));

    return (
        <div className={css.ticker} aria-label="Highlights" data-home-ticker data-page-floor="">
            <span className={css.live}>Highlights</span>
            <div ref={viewRef} className={css.viewport}>
                <div key={`${reps}-${items.map((item) => item.key).join("|")}`} ref={trackRef} className={css.track}>
                    {Array.from({ length: reps * 2 }, (_, copy) => renderSet(copy))}
                </div>
            </div>
        </div>
    );
}
