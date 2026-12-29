const GENERIC = [
    "Wendel is closing the shop early…",
    "Biscuit the cat is staring at the door…",
    "The dice are crying. Real tears.",
    "Who's going to pick the upsets now?",
    "The Leaderboard will forget your name…",
    "The next jackpot was right there…",
    "Somewhere, a comeback is starting without you…",
    "The trophies will gather dust…",
    "Go touch some grass!",
    "The grass outside has been asking about you…",
];

export const IMPATIENT = ["Well? I haven't got all day…", "Tick… tock…", "Are you going or not?", "My tea's getting cold here.", "Any day now…", "I can wait. I'm old, not busy.", "Go on, the grass is waiting."];

const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
};

export const buildGuiltLines = ({ facts, nextUp, champion, daily, activeRun }, count = 5) => {
    const personal = [];
    if (facts.streak > 1) personal.push(`Your ${facts.streak}-day streak will miss you…`);
    if (nextUp) personal.push(nextUp.live ? `${nextUp.title} is live without you…` : `${nextUp.title} is about to start without you…`);
    if (champion) personal.push(`Team ${champion.team} still wants a rematch…`);
    if (facts.level > 1) personal.push(`Level ${facts.level.toLocaleString("en-US")}, and you're just walking away?`);
    if (activeRun) personal.push(`Your ${activeRun.daily ? "Daily" : activeRun.difficulty} run is stuck at ${activeRun.points.toLocaleString("en-US")} points…`);
    if (daily && daily.status !== "won") personal.push(`Today's ${daily.difficulty} Daily Challenge is still waiting…`);
    const picked = shuffle(personal).slice(0, 3);
    const rest = shuffle(GENERIC).slice(0, count - picked.length);
    return shuffle([...picked, ...rest]);
};
