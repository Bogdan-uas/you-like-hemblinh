export const EWC_PODIUM_TROPHY_SIZE = 140;
export const EWC_PODIUM_TROPHY_STYLE = { marginLeft: "4px", marginTop: "-108px" };
export const OFFICIAL_HOST_PODIUM_TROPHY_SIZE = 140;
export const OFFICIAL_HOST_PODIUM_TROPHY_STYLE = { marginLeft: "-24px", marginTop: "-104px" };
export const EPIC_PODIUM_TROPHY_SIZE = 140;
export const EPIC_PODIUM_TROPHY_STYLE = { marginLeft: "-6px", marginTop: "-122px" };
export const SLIM_PODIUM_TROPHY_STYLE = { marginLeft: "10px", marginTop: "-118px" };
export const WIDE_PODIUM_TROPHY_SIZE = 120;
export const WIDE_PODIUM_TROPHY_STYLE = { marginLeft: "-4px", marginTop: "-106px" };
const EPIC_OFFICIAL_HOSTS = ["pgx", "premier", "elite", "stormdraft", "lotus", "faceoff"];
export const officialHostPodiumStyle = (hostId) => (EPIC_OFFICIAL_HOSTS.includes(hostId) ? EPIC_PODIUM_TROPHY_STYLE : OFFICIAL_HOST_PODIUM_TROPHY_STYLE);

export const WINNERS_TIMELINE = {
    headline: 500,
    fourthPlace: { text: 0, rise: 1300, duration: 1700 },
    thirdPlace: { text: 6400, rise: 7200, duration: 1800 },
    runnerUp: { text: 12600, rise: 13400, duration: 2000 },
    winner: { text: 19000, rise: 20000, duration: 2400 },
    proceed: 25000,
    done: 28500,
};

export const PODIUM_QUOTES = {
    qualifier: [
        "The ticket is punched, the real stage awaits",
        "They earned their seat at the elite table",
        "One door closed behind them, a bigger one opened",
        "Qualified on merit, not on reputation",
        "The climb is over, the main event begins",
        "They came through the hard road and made it look easy",
        "From the Challenger straight into the spotlight",
        "Every series was a final, and they passed every one",
        "Their name is now on the Elite Star Series lineup",
        "Nothing was handed to them, everything was taken",
        "They did not ask for a spot, they claimed it",
        "Survivors of the gauntlet, contenders of the stars",
        "The bracket tried to stop them and failed",
        "Proof that the long way can still be the fastest",
        "A qualification built on nerves of steel",
        "The finals just got a new name to worry about",
    ],
    winner: [
        "The best of the best",
        "Champions keep playing until they get it right",
        "Legends aren't born in finals, instead they are confirmed there",
        "They didn't just win the tournament, they rewrote it",
        "Victory is temporary. Legacy is permanent",
        "The final needed mini-win didn't end the match, it crowned a story",
        "No luck, no noise, just pure domination",
        "They came for the trophy and they left with it",
        "The summit of the mountain is reserved for those who dare to climb it",
        "Every round was a statement, not a question",
        "They turned pressure into precision",
        "The final scoreboard tells the truth",
        "Built for the moment, defined by it",
        "When it mattered most, they were already ready",
        "No debate left, only recognition",
        "They didn't chase greatness, they enforced it",
        "Only one team leaves without regrets",
        "The trophy follows those who refuse to let go",
        "Excellence became expectation, and they delivered",
        "History remembers champions, not predictions",
        "Perfection wasn't required, only superiority",
        "The crown found its rightful owner",
        "Every rival had a plan, they had the answer",
        "The last roll fell, and the throne was theirs",
        "Champions are made in the rounds nobody watches",
        "They made the impossible look routine",
        "The bracket bent, but it never broke them",
        "From the first round to the final, nobody could catch them",
        "Calm in the chaos, ruthless at the end",
        "They didn't wait for luck, they rolled their own",
        "Some teams win games, they won the whole story",
        "The final buzzer only confirmed what everyone knew",
        "Gold suits them",
        "They raised the bar and then raised the trophy",
        "Write the name in big letters",
        "Hunted by everyone, caught by no one",
        "Another chapter, same ending: on top"
    ],

    runnerUp: [
        "Neither the best of the best nor the best of the worst",
        "So close it hurts, so strong it matters",
        "They reached the peak… just not the summit",
        "Second place is just first place without the ending",
        "One step away... and yet a world apart",
        "So close to glory, yet so far",
        "Almost champions",
        "They fought like winners, finished like survivors",
        "The gap was small, but history is cruel",
        "They had the moment, but not the ending",
        "Silver is still earned, not given",
        "The final chapter just slipped away",
        "Defeated, but never outclassed",
        "They proved they belong, just not at the top",
        "Next time won't be the same",
        "One victory short of immortality",
        "A painful ending to an unforgettable journey",
        "The trophy escaped them, but respect did not",
        "Close enough to dream, far enough to remember",
        "The finish line was visible, but unreachable",
        "Tomorrow's champions are often today's runners-up",
        "The final was theirs for a while, just not at the end",
        "They pushed the champions further than anyone else",
        "Silver shines brightest on those who almost had it all",
        "Every final needs a worthy opponent, and they were it",
        "One roll away from a different headline",
        "They lost the final, not their reputation",
        "The ending stings, the run was still special",
        "Only one team was better, and only just",
        "A runner-up medal earned the hard way",
        "The road to the final was theirs, the last step wasn't",
        "They will be back hungrier",
        "Second in the standings, first in the stubbornness"
    ],

    thirdPlace: [
        "The best of the worst",
        "Not the champion, but still the fire",
        "Bronze today, gold tomorrow",
        "Proof that the story didn't end after first defeat",
        "A podium built on resilience",
        "Third place, but first in character",
        "Being defeated doesn't mean being a loser",
        "Still standing when others fell earlier",
        "They turned disappointment into position",
        "A reminder that pride survives defeat",
        "Not the final goal, but still a finish worth respect",
        "They stayed sharp when others faded",
        "Resilience has a rank, and it's here",
        "They leave with something still shining",
        "One last victory to leave with heads held high",
        "Bronze medals still shine under bright lights",
        "The tournament ends, but the progress doesn't",
        "They answered defeat with determination",
        "A finish worthy of applause",
        "Not the ending they wanted, but one they earned",
        "The semifinal hurt, the bronze heals a little",
        "They refused to leave empty-handed",
        "A bronze medal won with a silver attitude",
        "Not the final they dreamed of, but a podium they deserved",
        "They bounced back when it mattered",
        "A podium finish never goes out of style",
        "The last win of the tournament still counts",
        "They finished the job others couldn't",
        "Bronze is proof they belonged with the best",
        "The comeback after the heartbreak",
        "Close to the top, closer than most",
        "One door closed, another medal opened"
    ],

    fourthPlace: [
        "One more place and people might have remembered your name",
        "So close the echoes still linger",
        "One match short of memory",
        "They didn't finish last, they finished fighting",
        "The bracket remembers them more than the scoreboard does",
        "Almost there is still somewhere",
        "To be defeated doesn't mean you didn't fight",
        "They stood at the edge of recognition",
        "Close enough to feel it, not enough to hold it",
        "The effort was real, even if the result wasn't",
        "They disappear from standings, not from story",
        "Every great run needs a final witness",
        "Not forgotten, just unfinished",
        "They leave with questions still unanswered",
        "One series away from standing on the podium",
        "The medals slipped away, but the experience remained",
        "Every tournament has heroes without trophies",
        "Sometimes fourth place is the beginning, not the ending",
        "They leave empty-handed, but not empty-hearted",
        "A tournament remembered for the journey, not the destination",
        "So close to the podium you could touch it",
        "Fourth place, but the semis were real",
        "Top four is still top four",
        "They ran out of rounds, not out of heart",
        "The podium was one roll away",
        "The medals went elsewhere, the respect stayed",
        "Fourth today, a warning for tomorrow",
        "They made the final four the hard way",
        "Not quite a medal, definitely a statement",
        "They will remember how close it was",
        "Good enough for the final four, hungry enough for more",
        "The last team standing outside the podium"
    ],
};

const ANNIVERSARY_GLINT = "linear-gradient(110deg,rgba(255,255,255,0) 42%,rgba(255,255,255,0.85) 50%,rgba(255,255,255,0) 58%)";
const ANNIVERSARY_SHINE = "anniversaryShine 4.5s ease-in-out infinite";

const withShine = (theme, glint = ANNIVERSARY_GLINT) => ({
    ...theme,
    gradient: `${glint},${theme.gradient}`,
    backgroundSize: "300% 100%, 100% 100%",
    animation: ANNIVERSARY_SHINE,
});

export const ANNIVERSARY_THEMES = [
    {
        min: 10000,
        max: Infinity,
        every: 1000,
        gradient: "linear-gradient(90deg,#ffffff 0%,#ffd1f7 14%,#a8f0ff 28%,#fff3b0 42%,#c9b8ff 56%,#ffffff 70%,#ffd1f7 84%,#a8f0ff 100%)",
        glow: "#f4e9ff",
        animation: "gradientShift 6s linear infinite",
    },
    {
        min: 5000,
        max: 9999,
        every: 500,
        gradient: "linear-gradient(90deg,#14093d 0%,#3b2bd6 20%,#7a9cff 38%,#e8f0ff 50%,#ff5ec8 66%,#3b2bd6 84%,#14093d 100%)",
        glow: "#7a6cff",
        animation: "gradientShift 14s linear infinite",
    },
    {
        min: 2500,
        max: 4999,
        every: 250,
        gradient: "linear-gradient(90deg,#3dffb4 0%,#d8fff1 18%,#14c2a3 38%,#2a7bd6 62%,#7a3bd6 82%,#3dffb4 100%)",
        glow: "#33f0c0",
        animation: "gradientShift 20s linear infinite",
    },
    {
        min: 1000,
        max: 2499,
        every: 100,
        gradient: "linear-gradient(90deg,#ffd700 0%,#ffffff 18%,#7df9ff 35%,#ffd700 100%)",
        glow: "#ffd700",
        animation: "gradientShift 30s linear infinite",
    },
    {
        min: 500,
        max: 999,
        every: 50,
        gradient: "linear-gradient(90deg,#ff0000 0%,#ff7f00 18%,#ffff00 35%,#00ff00 55%,#00bfff 75%,#8a2be2 85%,#ff1493 100%)",
        glow: "#ffffff",
        animation: "gradientShift 10s linear infinite",
    },
    withShine({
        min: 250,
        max: 499,
        every: 25,
        gradient: "linear-gradient(180deg,#c77dff 0%,#9d4edd 45%,#5a189a 100%)",
        glow: "#b56cff",
    }),
    withShine({
        min: 100,
        max: 249,
        every: 10,
        gradient: "linear-gradient(180deg,#ffffff 0%,#b8f3ff 45%,#5fd3ff 100%)",
        glow: "#8be7ff",
    }),
    withShine({
        min: 50,
        max: 99,
        every: 5,
        gradient: "linear-gradient(180deg,#ff7f7f 0%,#d61a3c 45%,#760019 100%)",
        glow: "#ff4d6d",
    }),
    withShine({
        min: 25,
        max: 49,
        every: 5,
        gradient: "linear-gradient(180deg,#ffffff 0%,#dcdcdc 45%,#9c9c9c 100%)",
        glow: "#f0f0f0",
    }),
    withShine({
        min: 10,
        max: 24,
        every: 5,
        gradient: "linear-gradient(180deg,#fff7b3 0%,gold 45%,#c49000 100%)",
        glow: "gold",
    }),
    {
        min: 5,
        max: 9,
        every: 5,
        gradient: "linear-gradient(180deg,#e8b67a 0%,#cd7f32 45%,#8c5317 100%)",
        glow: "#cd7f32",
    },
    withShine({
        min: 1,
        max: 1,
        every: 1,
        gradient: "linear-gradient(180deg,#86d9ae 0%,#169158 45%,#0a5a34 100%)",
        glow: "#2ecc71",
    }, "linear-gradient(110deg,rgba(255,255,255,0) 42%,rgba(240,255,247,0.85) 50%,rgba(255,255,255,0) 58%)"),
];

export const getAnniversaryTheme = (number) =>
    ANNIVERSARY_THEMES.find((theme) => number >= theme.min && number <= theme.max && number % theme.every === 0) ?? null;

export const TOURNAMENT_NUMBER_PATTERN = /(#\d+|Season \d+|Season [IVXLCDM]+\b)/;

const ROMAN_VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export const tournamentNumberValueOf = (part) => {
    const digits = part.replace(/\D/g, "");
    if (digits) return Number(digits);
    const marks = part.replace(/^Season /, "").split("").map((mark) => ROMAN_VALUES[mark] ?? 0);
    return marks.reduce((sum, value, i) => sum + (value < (marks[i + 1] ?? 0) ? -value : value), 0);
};

export const getTournamentNumberStyle = (theme) => (
    theme
        ? {
            backgroundImage: theme.gradient,
            backgroundRepeat: "no-repeat",
            backgroundSize: theme.backgroundSize ?? (theme.animation ? "120% 120%" : "100% 100%"),
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            filter: `drop-shadow(0 0 3px ${theme.glow})`,
            animation: theme.animation,
        }
        : undefined
);

export const PICKEM_PLAYOFF_KEYS = ["ro16", "qf", "sf", "tpd", "gf"];
export const PICKEM_STEP_MS = 520;
export const PICKEM_INTRO_SCALE = 8;
export const PICKEM_INTRO_HOLD_S = 0.5;
export const PICKEM_INTRO_MOVE_S = 1.4;
export const PICKEM_WIN_COUNT_MS = 30000;
export const PICKEM_LOSS_COUNT_MS = 12000;
export const PICKEM_LOSS_CLOSE_MS = 14000;
export const PICKEM_LOSS_STALL_MS = 700;
export const PICKEM_SLOWDOWN = 4;
export const PICKEM_SNAP_DELAY_MS = 500;
