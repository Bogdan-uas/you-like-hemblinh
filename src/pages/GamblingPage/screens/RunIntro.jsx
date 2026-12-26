import CountUp from "react-countup";
import { FaCalendarDay, FaDice, FaFire, FaTrophy, FaUserGear, FaWandMagicSparkles } from "react-icons/fa6";
import css from "../GamblingPage.module.css";
import ui from "../GamblingUi.module.css";
import { DIFFICULTIES, difficultyName } from "../logic/config.js";
import { SETS_TO_WIN, bestOfLabel, dailyLabel, fmtRange, fmtShort, fmtX, lookStyle, multTone, sizeOf, streakCapText } from "../logic/look.js";
import { skillStrengthOf, twistChoicesOf, twistEveryOf, twistOf } from "../logic/mechanics.js";

const LONG_TITLES = { Advanced: "wide", Impossible: "wide", "LUCK GOD": "wide", "Eternal Madness": "very" };

const nth = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"}`;

const RuleCard = ({ icon, title, value, kind, children }) => (
    <div className={ui.rule_card} data-kind={kind}>
        <span className={ui.rule_icon}>{icon}</span>
        <span className={ui.score_label}>{title}</span>
        <span className={ui.rule_value}>{value}</span>
        <p className={ui.rule_text}>{children}</p>
    </div>
);

const RunIntro = ({ g }) => {
    const { difficulty, setShowIntro, currentPoints, goalPoints, seriesMode, dailyKey, modifiers, runPerks, rules, todayWins, winXpShare, betLimit } = g;
    const strength = Math.round(skillStrengthOf(difficulty, rules) * 100);
    const startBoost = Math.round(((1 + runPerks.gStart / 100) * (1 + (runPerks.gOldMoney ?? 0)) - 1) * 100);
    const goalCut = Math.round((1 - (1 - runPerks.gGoal / 100) * (1 - 0.2 * (runPerks.gShortcut ?? 0))) * 100);
    const twist = dailyKey ? twistOf(modifiers[0], rules) : null;
    const d = DIFFICULTIES[difficulty];
    const extended = seriesMode === "extended";
    const sets = SETS_TO_WIN[difficulty] ?? 2;
    const cap = streakCapText(difficulty, 1);
    const ratio = currentPoints > 0 ? goalPoints / currentPoints : 0;
    return (
        <div className={ui.picker_overlay} data-festive-clear="">
            <div className={ui.intro} style={lookStyle(difficulty)}>
                <div className={ui.intro_hero}>
                    <span className={ui.mode_pill} data-mode={dailyKey ? "daily" : extended ? "extended" : "standard"}>
                        {dailyKey ? `Daily Challenge · ${dailyLabel(dailyKey)}` : extended ? `Extended · ${bestOfLabel(difficulty)}` : "Standard"}
                    </span>
                    <h2 className={ui.intro_title} data-long={LONG_TITLES[difficulty]}>{difficultyName(difficulty)} Mode</h2>
                    <div className={ui.route}>
                        <div className={ui.route_stop}>
                            <span className={ui.route_label}>Your points</span>
                            <span className={ui.route_value} data-size={sizeOf(currentPoints)}>
                                <CountUp start={0} end={currentPoints} duration={1.2} key={currentPoints} />
                            </span>
                            <span className={ui.route_sub}>
                                {dailyKey
                                    ? "Same for everyone today"
                                    : d.start[0] === d.start[1]
                                      ? "Always the same"
                                      : `Range ${fmtRange(d.start)}${startBoost ? ` · +${startBoost}% from skills` : ""}`}
                            </span>
                        </div>
                        <div className={ui.route_link}>
                            <span>
                                ×{ratio >= 1000 ? fmtShort(ratio) : ratio.toFixed(1)} to reach the goal{betLimit ? ` in ${betLimit} bets` : ""}
                            </span>
                        </div>
                        <div className={ui.route_stop} data-kind="goal">
                            <span className={ui.route_label}>Goal</span>
                            <span className={ui.route_value} data-size={sizeOf(goalPoints)}>
                                <CountUp start={0} end={goalPoints} duration={1.2} key={goalPoints} />
                            </span>
                            <span className={ui.route_sub}>
                                {dailyKey ? "Same for everyone today" : `Range ${fmtRange(d.goal)}${goalCut ? ` · −${goalCut}% from skills` : ""}`}
                            </span>
                        </div>
                    </div>
                    <button className={`${css.proceed_button} ${ui.intro_go}`} onClick={() => setShowIntro(false)} data-proceed-button>
                        Start Game
                    </button>
                </div>
                <div className={ui.intro_rules}>
                    <span className={ui.section_label}>How this run works</span>
                    <div className={ui.rule_grid}>
                        <RuleCard
                            icon={<FaDice />}
                            title="Multiplier"
                            value={
                                <>
                                    <b data-tone={multTone(d.multiplier[0])}>{fmtX(d.multiplier[0])}</b>
                                    <small>to</small>
                                    <b data-tone="win">{fmtX(d.multiplier[1])}</b>
                                </>
                            }
                        >
                            Every bet rolls a random multiplier in this range, most of them close to 1.00x, so every bet is a real gamble.
                        </RuleCard>
                        <RuleCard icon={<FaFire />} title="Win streaks" value={cap === "No cap" ? "No cap" : `${cap} cap`}>
                            {extended ? (
                                <>
                                    From a 5 win streak on, every bet gets +0.20x more (+1.00x at 9 wins), {cap === "No cap" ? "with no cap here" : `up to ${cap}`}. A series
                                    counts as 1 win or loss. The bet that ends a streak gets a smaller last bonus.
                                </>
                            ) : (
                                <>
                                    From a 5 win streak on, every bet gets +0.20x more on top of its multiplier (+1.00x at a 9 win streak).{" "}
                                    {cap === "No cap" ? `${difficultyName(difficulty)} Mode has no cap on that bonus.` : `${difficultyName(difficulty)} Mode caps that bonus at ${cap}.`} The bet that ends it gets a smaller last bonus.
                                </>
                            )}
                        </RuleCard>
                        {twist ? (
                            <RuleCard icon={<FaCalendarDay />} title="Today's twist" value={`${twist.icon} ${twist.label}`} kind="daily">
                                {twist.text} Every roll comes from today&apos;s seed, and you only get this one try. Your Gambling skills stay out
                                of it, only the XP ones count.
                            </RuleCard>
                        ) : (
                            <RuleCard icon={<FaWandMagicSparkles />} title="Twists & kit" value={`Every ${twistEveryOf(runPerks)} bets`}>
                                You pick 1 of {twistChoicesOf(runPerks)} twists for this run. Pick a risk for every bet and buy boosters with your
                                points below the bet bar.
                            </RuleCard>
                        )}
                        {extended ? (
                            <RuleCard icon={<FaTrophy />} title="Series" value={`${bestOfLabel(difficulty)} series`} kind="series">
                                Win {sets} {sets === 1 ? "set" : "sets"} to triumph. Stake 50 points or more, and your score decides which share of
                                the stake you win or lose. A new series opens every 10 bets{betLimit && rules >= 5 ? ", and starting one uses 1 bet" : ""}.
                            </RuleCard>
                        ) : null}
                        {dailyKey ? null : (
                            <RuleCard icon={<FaUserGear />} title="Skills & XP" value={`${strength}% skills`} kind="skills">
                                Harder modes weaken your Gambling skills, here they work at {strength}% of their value.{" "}
                                {winXpShare < 1
                                    ? `Your ${nth(todayWins + 1)} ${difficultyName(difficulty)} win today pays ${Math.round(winXpShare * 100)}% of the run XP.`
                                    : `Your first ${difficultyName(difficulty)} win today pays the full run XP, more wins today pay less.`}
                            </RuleCard>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RunIntro;
