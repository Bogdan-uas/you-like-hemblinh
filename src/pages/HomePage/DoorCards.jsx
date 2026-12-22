import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FaCalendarDay, FaCrown, FaFire, FaFlagCheckered, FaPlay, FaRankingStar, FaStar, FaTrophy } from "react-icons/fa6";
import { OfficialTrophy } from "../SpecialModePage/components/Trophies.jsx";
import { TournamentTierBadge } from "../SpecialModePage/components/TournamentTypeInfo.jsx";
import { TournamentNumberText } from "../SpecialModePage/components/TournamentNumberText.jsx";
import { FitText } from "../SpecialModePage/series/hud/FitText.jsx";
import { useFestive } from "../../festive/festiveState.js";
import { championsOf, gamblingFactsOf, readActiveRun, readDaily, useGamblingRuns, useNextUp, useSpecialFacts } from "./homeData.js";
import css from "./DoorCards.module.css";

const PIPS = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[26, 26], [50, 50], [74, 74]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

export const Die = ({ value = 5, className = "", tone = "#ffffff", pip = "#2e2f42" }) => (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <rect x="6" y="6" width="88" height="88" rx="20" fill={tone} stroke="#2e2f42" strokeWidth="5" />
        <rect x="14" y="12" width="72" height="20" rx="10" fill="#ffffff" opacity="0.35" />
        {(PIPS[value] ?? PIPS[5]).map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="8.5" fill={pip} />
        ))}
    </svg>
);

const Row = ({ icon, children, tone }) => (
    <span className={css.row} style={tone ? { "--row-tone": tone } : undefined}>
        <span className={css.row_icon}>{icon}</span>
        <span className={css.row_text}>
            <FitText>{children}</FitText>
        </span>
    </span>
);

const DAILY_TEXT = { won: "won today", lost: "got away today", playing: "in progress" };

export default function DoorCards({ records, puff, onLeave }) {
    const facts = useSpecialFacts();
    const nextUp = useNextUp();
    const festive = useFestive();
    const runs = useGamblingRuns();
    const gFacts = useMemo(() => gamblingFactsOf(runs), [runs]);
    const daily = useMemo(() => readDaily(), []);
    const activeRun = useMemo(() => readActiveRun(), []);
    const champion = useMemo(() => championsOf(records, 1)[0] ?? null, [records]);
    const event = festive.event;

    return (
        <div className={css.cards} data-puff={puff || undefined}>
            <Link to="/special-mode" data-home-card="special" className={`${css.card} ${css.card_special}`} onClick={onLeave("/special-mode")}>
                <span className={css.head}>
                    <span className={css.art}>
                        <span className={css.trophy}>
                            <OfficialTrophy size={58} />
                        </span>
                        <i className={css.shine} />
                    </span>
                    <span className={css.head_text}>
                        <span className={css.kicker}>Special Mode</span>
                        <span className={css.name}>Pick'em, tournaments & Seasons</span>
                    </span>
                </span>
                <span className={css.rows}>
                    <Row icon={<FaStar />}>
                        Level {facts.level.toLocaleString("en-US")}
                        {facts.streak > 0 ? (
                            <>
                                {" · "}
                                <FaFire className={css.flame} /> {facts.streak}-day streak{facts.playedToday ? "" : ", play today to keep it"}
                            </>
                        ) : null}
                    </Row>
                    {nextUp ? (
                        <Row icon={<TournamentTierBadge tier={nextUp.tier} size={15} />}>
                            {nextUp.live ? "Live now: " : "Next up: "}
                            <TournamentNumberText text={nextUp.title} />
                        </Row>
                    ) : (
                        <Row icon={<FaFlagCheckered />}>Pick a tournament and start predicting</Row>
                    )}
                    {nextUp ? <Row icon={<FaCalendarDay />}>Season {nextUp.season} · {nextUp.label}</Row> : null}
                    {event ? (
                        <Row icon={<FaStar />} tone="#e5484d">
                            {event.name} event · {event.daysLeft > 0 ? `${event.daysLeft} ${event.daysLeft === 1 ? "day" : "days"} left` : "last day"}
                        </Row>
                    ) : champion ? (
                        <Row icon={<FaCrown />}>
                            Last champion: <b style={{ color: champion.color ?? undefined }}>Team {champion.team}</b>
                        </Row>
                    ) : null}
                </span>
                <span className={`${css.cta} ${css.cta_special}`}>Yep!</span>
            </Link>

            <Link to="/gambling" data-home-card="gambling" className={`${css.card} ${css.card_gambling}`} onClick={onLeave("/gambling")}>
                <span className={css.head}>
                    <span className={css.art}>
                        <Die value={5} className={`${css.die} ${css.die_a}`} />
                        <Die value={3} className={`${css.die} ${css.die_b}`} tone="#ffd34d" />
                    </span>
                    <span className={css.head_text}>
                        <span className={css.kicker}>Gambling Page</span>
                        <span className={css.name}>Bets, series & jackpots</span>
                    </span>
                </span>
                <span className={css.rows}>
                    <Row icon={<FaCalendarDay />} tone={daily.status === "won" ? "#2e7d32" : undefined}>
                        Daily Challenge: {daily.difficulty} · {DAILY_TEXT[daily.status] ?? "not played yet"}
                        {daily.streak > 1 ? ` · ${daily.streak} wins in a row` : ""}
                    </Row>
                    {activeRun ? (
                        <Row icon={<FaPlay />} tone="#b7791f">
                            Your {activeRun.daily ? "Daily" : activeRun.difficulty} run: {activeRun.points.toLocaleString("en-US")} / {activeRun.goal.toLocaleString("en-US")} points
                        </Row>
                    ) : null}
                    <Row icon={<FaTrophy />}>
                        {gFacts.played ? `${gFacts.won} of ${gFacts.played} runs won${gFacts.hardest ? ` · hardest win: ${gFacts.hardest}` : ""}` : "No runs yet, your first one is waiting"}
                    </Row>
                    {!activeRun ? (
                        <Row icon={<FaRankingStar />}>
                            {gFacts.biggestWin ? `Biggest win: +${Math.round(gFacts.biggestWin).toLocaleString("en-US")} points` : "Jackpots shine, Super Jackpots go boom"}
                            {gFacts.jackpots ? ` · ${gFacts.jackpots} ${gFacts.jackpots === 1 ? "jackpot" : "jackpots"}` : ""}
                        </Row>
                    ) : null}
                </span>
                <span className={`${css.cta} ${css.cta_gambling}`}>{activeRun ? "Yep, back to my run!" : "Yep, the classic way!"}</span>
            </Link>
        </div>
    );
}
