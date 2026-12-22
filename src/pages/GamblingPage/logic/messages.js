import { DIFFICULTIES, difficultyName } from "./config.js";
import { fmt } from "./look.js";

const ORDER = Object.keys(DIFFICULTIES);

export const DIFFICULTY_END_MESSAGES = {
    Easy: {
        win: [
            "You made it through Easy mode! 🎉",
            "Easy done and dusted! 🧹",
            "A smooth ride to the goal! 🍃",
            "Easy mode: cleared, no sweat! 😎",
            "The first step is taken! 👣",
        ],
        lose: [
            "Easy mode got the better of you this time... 😅",
            "Even Easy mode has its bad days! 🌧️",
            "The dice weren't in a friendly mood... 🎲",
            "A rough start — everyone has one! 🙃",
            "Easy mode wins this round... 😢",
        ],
    },
    Normal: {
        win: [
            "Well done! Normal mode conquered! 🎯",
            "A clean, steady win! 📈",
            "Normal mode? Handled! ✅",
            "Fair odds, fair fight, and you won it! 🤝",
            "Steady hands, steady win! 🧘",
        ],
        lose: [
            "Normal mode has bested you… 😢",
            "The wheel turned against you this time... 🎡",
            "Normal odds, not so normal luck... 🌧️",
            "Fate checked your patience and won... ⏳",
            "Not today — but Normal is far from over! 💭",
        ],
    },
    Challenging: {
        win: [
            "Nice! You outplayed Tricky mode! 🧩",
            "Tricky? Not for you! 😏",
            "You saw through every trick! 🔍",
            "Tricky mode tried — you won anyway! ⚔️",
            "Slippery odds, firm grip! 🤞",
        ],
        lose: [
            "Tricky mode lived up to its name... 🌀",
            "The dice pulled a trick on you... 🎲",
            "Tricky mode slipped out of your hands... 😓",
            "That was a sneaky one... 🦊",
            "Tricky mode wins this round... 🧩",
        ],
    },
    Advanced: {
        win: [
            "Awesome! You cleared Advanced mode like a pro! 🚀",
            "Advanced skills, advanced win! 🎓",
            "Calm, sharp and lucky — a pro run! 🎯",
            "Advanced mode cleared! The big leagues are calling... 📞",
            "That's how it's done! 💫",
        ],
        lose: [
            "Advanced mode proved tricky... 💫",
            "The numbers were less forgiving this time... 😬",
            "Advanced odds pushed back hard... 🧱",
            "Advanced mode taught you a lesson... 📚",
            "Not this time — the gamble got the last word... 🎲",
        ],
    },
    Hard: {
        win: [
            "Impressive! You survived Hard mode! 💪",
            "Hard mode? You made it look easy! 😤",
            "Hard odds, harder will! 🔥",
            "You stared Hard mode down and won! 👀",
            "Hard mode is now officially beaten! 🏅",
        ],
        lose: [
            "Hard mode crushed you… 💀 That's why it's hard!",
            "Hard mode showed its teeth... 🐉",
            "The odds were rough — and they won this time... 🌑",
            "Hard mode doesn't hand out wins... 🧱",
            "Ouch! Hard mode hits hard... 🥊",
        ],
    },
    Brutal: {
        win: [
            "You fought through Brutal mode! 💪 Respect!",
            "Brutal mode, brutally beaten! 🔨",
            "No mercy given, none needed! 😤",
            "You took every hit and still won! 🛡️",
            "Brutal? You were more brutal! ⚔️",
        ],
        lose: [
            "Brutal mode lived up to its name... 💢",
            "No mercy from RNG today... 🔥",
            "Brutal mode knocked you down... 🥊",
            "That one hurt — Brutal mode always does... 💀",
            "Brutal mode wins this fight... ⚔️",
        ],
    },
    Insane: {
        win: [
            "Incredible! You conquered Insane mode! 😵🔥",
            "That was insane — in the best way! 🤯",
            "You kept your head while the odds lost theirs! 🧠",
            "Madness tamed! 🌀",
            "Insane mode? Insanely good run! ⚡",
        ],
        lose: [
            "Insane mode drove you off the edge… 🌀",
            "The madness won this time... 🤪",
            "Insane odds, insane fall... 💫",
            "Your sanity held, your points didn't... 🧠",
            "Insane mode laughed last... 😵",
        ],
    },
    Impossible: {
        win: [
            "Legendary! You beat Impossible mode! 🏆",
            "Impossible? Apparently not! 🤯",
            "You just did the impossible! 🌟",
            "Reality blinked — and you won! 🌘",
            "Someone tell the universe: it's possible! 📣",
        ],
        lose: [
            "Impossible mode was… well, impossible 😵",
            "The impossible stayed impossible this time... 🕳️",
            "Reality pushed back... 🌀",
            "Impossible mode keeps its name... for now! 🔒",
            "The universe flipped a coin — and kept it... 🪙",
        ],
    },
    "Tuff Luck": {
        win: [
            "Unbelievable! You beat Tuff Luck! 🍀🔥 Fate blinked first!",
            "Tuff Luck? More like tuff player! 💪🍀",
            "You turned Tuff Luck into good luck! 🔄🍀",
            "Fortune smirked — you smirked back! 😏",
            "Tuff Luck has met its match! 🥊",
        ],
        lose: [
            "Tuff Luck lived up to its name... 😬",
            "Tuff Luck, tough day... 🌧️",
            "Fortune tripped you right at the start of the dance... 💃",
            "Every roll was a dare — this one won... 🧨",
            "Tuff Luck keeps its reputation... 🍀💀",
        ],
    },
    "LUCK GOD": {
        win: [
            "OMG! You are truly a LUCK GOD! 🌈💥",
            "All hail the LUCK GOD! 👑",
            "The cosmos bowed to you! 🌌",
            "Pure, divine luck! ✨",
            "Fortune doesn't smile at you — it works for you! 💎",
        ],
        lose: [
            "Even a LUCK GOD can fall… 😭",
            "The heavens looked away for a moment... ☁️",
            "Divine luck, mortal ending... 🕯️",
            "The stars were not aligned today... 🌠",
            "The throne waits for another try... 👑",
        ],
    },
    "Eternal Madness": {
        win: [
            "Yoooo! You are a real grinder! 😵",
            "You walked out of Eternal Madness! 🚪🔥",
            "The abyss blinked first! 🕳️",
            "Madness beaten — your mind is made of steel! 🧠⚙️",
            "Eternal? Not for you! ♾️❌",
        ],
        lose: [
            "Eternal Madness swallowed another run... 🕳️",
            "The madness goes on... ♾️",
            "The void kept your points... 👁️",
            "Order has left the building — and so have your points... 🌀",
            "Eternal Madness wins — as it usually does... 😵‍💫",
        ],
    },
};

const RUN_END_MESSAGES = {
    superJackpot: [
        ({ name }) => `A SUPER JACKPOT carried you through ${name} mode! 💎💥`,
        () => "When the super jackpot hits, everything changes! 💎",
    ],
    comeback: [
        ({ low }) => `Down to ${low} points and still won — what a comeback! 🔥`,
        () => "From almost nothing to the goal! Never give up! 📈",
        () => "They counted you out. Big mistake! 😤",
    ],
    fast: [
        ({ bets }) => `Only ${bets} bets — that was lightning fast! ⚡`,
        ({ bets }) => `Goal reached in just ${bets} bets! 🏎️`,
        () => "In and out before the dice even warmed up! 🎲💨",
    ],
    overshoot: [
        ({ extra }) => `You didn't just reach the goal, you flew ${extra} points past it! 🚀`,
        () => "Goal? You blew right through it! 💥",
    ],
    jackpot: [
        () => "That jackpot made all the difference! 🎰",
        () => "A well-timed jackpot never hurts! 💰",
    ],
    nearMiss: [
        ({ gap }) => `So close! At your peak you were only ${gap} points away... 😩`,
        ({ peak }) => `You reached ${peak} points — the goal was right there... 💔`,
        () => "That goal was within touching distance... 🤏",
    ],
    earlyWipe: [
        ({ bets }) => `Over after just ${bets} ${bets === 1 ? "bet" : "bets"}... ouch! 💥`,
        () => "That ended before it even started... 🫠",
        () => "The dice were not ready to share today... 🎲",
    ],
    coldStreak: [
        ({ streak }) => `${streak} losses in a row — the dice went cold... 🥶`,
        ({ streak }) => `A ${streak}-loss streak is hard to survive... 🧊`,
    ],
    outOfBets: [
        ({ bets }) => `${bets} bets played, and the goal still wasn't there... ⏳`,
        ({ short }) => `Out of bets with ${short} points still to go... ⌛`,
        () => "The bets ran out before the dice came through... 🎲",
    ],
    grind: [
        ({ bets }) => `${bets} bets of pure fight — respect for the grind! 💪`,
        ({ bets }) => `You lasted ${bets} bets — that's real endurance! ⏳`,
    ],
    dailyWin: [
        () => "Today's Daily Challenge is yours! 📅✅",
        () => "Daily Challenge won — a perfect day! ☀️",
    ],
    dailyLose: [
        () => "Today's Daily Challenge got away... 📅",
        () => "One try, one shot — not today... 🎯",
    ],
};

const SUGGESTION_POOLS = {
    next: [
        ({ next }) => `Go try ${next} next!`,
        ({ next }) => `Ready to step up to ${next}? 💪`,
        ({ next }) => `${next} is waiting for you... if you dare! 😈`,
        ({ next }) => `Next stop: ${next}! 🚀`,
    ],
    retry: [
        ({ name }) => `Retry ${name} — your luck can flip anytime! 🎲`,
        ({ name }) => `One more ${name} run? The next one could be yours! 🍀`,
        ({ name }) => `Shake it off and give ${name} another spin! 🔄`,
        () => "Every run is a fresh roll of the dice! 🎲",
    ],
    stepDown: [
        ({ prev, name }) => `Warm up on ${prev} first, then come back for ${name}! 🔥`,
        ({ prev }) => `A quick ${prev} run could get your luck going again! 🍀`,
    ],
    again: [
        ({ name }) => `Play ${name} again — new numbers, new story! 🎲`,
        ({ name }) => `Back to ${name} for an even bigger goal? 🌈`,
    ],
    daily: [
        () => "Come back tomorrow for a brand new Daily Challenge! 📅",
        () => "A new Daily Challenge is waiting tomorrow! 🌅",
        () => "Pick a normal run while you wait for tomorrow's Daily! 🎲",
    ],
};

const SPECIAL_SUGGESTIONS = {
    Easy: { lose: [() => "Retry Easy to warm up your luck, then go to Normal! 🍀"] },
    "LUCK GOD": {
        win: [({ next }) => `The LUCK GOD has one last trial: ${next}... 😵‍💫`],
        lose: [() => "Even a LUCK GOD needs a second try! 🌈"],
    },
    "Eternal Madness": {
        win: [() => "Go try again and you may receive even crazier numbers! 🤯", () => "The madness never ends — dare another run? ♾️"],
        lose: [() => "You can try again and maybe succeed?! 😏", () => "The abyss is patient — and so are you! 🕳️"],
    },
};

const seedOf = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

const pickFrom = (list, seed) => list[seed % list.length];

const lowestOf = (run) => {
    const history = Array.isArray(run.history) ? run.history.map((p) => (typeof p === "number" ? p : p?.points ?? p?.y)).filter(Number.isFinite) : [];
    return history.length ? Math.min(...history) : run.start;
};

const runContextOf = (run) => {
    const goal = run.goal || 1;
    const start = Math.max(1, run.start || 1);
    if (run.daily) return run.won ? "dailyWin" : "dailyLose";
    if (run.won) {
        if (run.superJackpots > 0) return "superJackpot";
        if (lowestOf(run) <= start * 0.25) return "comeback";
        if (run.bets > 0 && run.bets <= Math.ceil(Math.log(goal / start) / Math.log(2)) + 3) return "fast";
        if (run.final >= goal * 1.5) return "overshoot";
        if (run.jackpots > 0) return "jackpot";
        return null;
    }
    if (run.best >= goal * 0.7) return "nearMiss";
    if (run.betLimit && run.final > 0 && run.runBets + (run.seriesBets || 0) + (run.refundBets || 0) >= run.betLimit) return "outOfBets";
    if (run.bets <= 5) return "earlyWipe";
    if (run.longestLoss >= 6) return "coldStreak";
    if (run.bets >= 120) return "grind";
    return null;
};

export const endLinesOf = (run, difficulty) => {
    const seed = seedOf(`${run.id}|${run.start}|${run.goal}|${difficulty}`);
    const won = !!run.won;
    const index = ORDER.indexOf(difficulty);
    const name = difficultyName(difficulty);
    const next = index >= 0 && index < ORDER.length - 1 ? difficultyName(ORDER[index + 1]) : null;
    const prev = index > 0 ? difficultyName(ORDER[index - 1]) : null;
    const info = {
        name,
        next,
        prev,
        bets: fmt(run.bets),
        gap: fmt(Math.max(0, run.goal - run.best)),
        peak: fmt(run.best),
        low: fmt(Math.max(0, lowestOf(run))),
        extra: fmt(Math.max(0, run.final - run.goal)),
        short: fmt(Math.max(0, run.goal - run.final)),
        streak: run.longestLoss,
    };
    const context = runContextOf(run);
    const own = DIFFICULTY_END_MESSAGES[difficulty]?.[won ? "win" : "lose"] ?? [won ? "You won! 🎉" : "You lost! 😢"];
    const useContext = context && (context.startsWith("daily") || seed % 4 !== 0);
    const message = useContext ? pickFrom(RUN_END_MESSAGES[context], seed >>> 3)(info) : pickFrom(own, seed >>> 3);
    const special = SPECIAL_SUGGESTIONS[difficulty]?.[won ? "win" : "lose"];
    let pool;
    if (run.daily) pool = SUGGESTION_POOLS.daily;
    else if (special && (won ? !next || seed % 2 === 0 : seed % 3 === 0)) pool = special;
    else if (won) pool = next ? SUGGESTION_POOLS.next : SUGGESTION_POOLS.again;
    else if (prev && (context === "earlyWipe" || seed % 5 === 0)) pool = SUGGESTION_POOLS.stepDown;
    else pool = SUGGESTION_POOLS.retry;
    const suggestion = pickFrom(pool, seed >>> 7)(info);
    return { message, suggestion };
};

export const DIFFICULTY_LOADING_MESSAGES = {
    Easy: [
        "Rolling nice and easy... 🍃",
        "Luck feels chill today... 🌤️",
        "A calm spin of chance... 🍀",
        "Taking it slow and lucky... ☕",
        "RNG is feeling kind... 😌",
        "A gentle roll begins... 🎲",
        "The breeze carries your luck... 🌬️",
        "Soft spin, soft heart... 💫",
        "No pressure — just vibes... 😎",
        "A peaceful roll of fate... 🌈",
        "Even fortune's relaxing... 💤",
        "You could nap through this roll... 😴",
    ],

    Normal: [
        "Crunching the odds... ⚙️",
        "Building up some tension... 😬",
        "Balancing chance and chaos... ⚖️",
        "A fair roll is coming... 🎯",
        "Let's see what fate decides... 📜",
        "The wheel of luck spins on... 🎡",
        "Just another day with destiny... 🌠",
        "Everything feels... unpredictable. 🎲",
        "Steady spin, steady heart... 💭",
        "Luck and logic meet halfway... 🤝",
        "Fate checks your patience... ⏳",
        "Your destiny's being calculated... 💫",
    ],

    Challenging: [
        "Luck tests your courage... ⚔️",
        "The dice feel heavier now... 🎲",
        "You sense the odds turning... 🌒",
        "The challenge begins... 🔥",
        "Fate sharpens its edges... 🗡️",
        "The spin could make or break you... 💀",
        "Confidence or chaos? 🤔",
        "Destiny grows bolder... 🌀",
        "You feel the tension in the air... ⚡",
        "This is where luck gets serious... 💫",
        "The RNG gods are watching closely... 👁️",
        "Balance wavers — can you tip it? ⚖️",
    ],

    Advanced: [
    "You feel the tension build... ⚡",
    "Advanced odds incoming... stay sharp! 🎯",
    "Luck and logic start to blur... 🌀",
    "The gamble intensifies... 🔥",
    "You've come far — don't flinch now! 💪",
    "The dice roll with intent... 🎲",
    "Fate watches closely this time... 👁️",
    "The numbers are less forgiving... 😬",
    "Your instincts will decide this one... 🧠",
    "Luck tests your patience... ⏳",
    "It's not hard... but not easy either. ⚖️",
    "A balanced battle between skill and chaos... 🌟",
    ],

    Hard: [
        "Hold steady... 🔥",
        "The odds look rough... 💀",
        "RNG is in a bad mood... 🌑",
        "Chaos stirs behind the numbers... 🌪️",
        "Your nerve's being tested... 🗡️",
        "Brace yourself, this could hurt... 🧱",
        "A real challenge rolls in... ⚔️",
        "The gamble gets serious... 🧨",
        "Courage over comfort... 💪",
        "Hope is your only strategy... 🙃",
        "Fate sharpens its claws... 🐉",
        "Ready to defy the odds? 🎰",
    ],

    Brutal: [
        "Brace yourself... this is gonna hurt. 💀",
        "Luck isn't on your side — fight anyway. ⚔️",
        "This spin hits harder. 💢",
        "You chose Brutal. Be proud. 😤",
        "No mercy from RNG today. 🔥",
        "Breathe in... roll out. 🌀",
        "The numbers grow sharper... ⚡",
        "Are you able to make it through? 💪",
    ],

    Insane: [
        "You feel the insanity creeping in... 😵",
        "This roll defies all reason... 🔮",
        "Luck or madness — who wins first? 💫",
        "The numbers whisper... 👁️",
        "Chaos calls your name... 🌀",
        "You've crossed into insanity's edge... ⚡",
        "RNG doesn't care anymore... 💀",
        "This isn't normal anymore... 🔥",
        "You laugh as the wheel spins... 🤪",
        "Even fate is nervous now... 🌪️",
        "Your luck unravels and reforms... 🧩",
        "Sanity costs extra here... 🧠",
    ],

    Impossible: [
        "Reality starts to twist... 🌀",
        "Logic takes a break... 🔮",
        "The void hums quietly... 🕳️",
        "Luck won't save you now... 🙏😅",
        "You're entering pure chaos... 🚫",
        "Fate's rules don't apply here... 🧩",
        "Just spin and hope for the best... 🌪️",
        "The laws of chance crumble... ⚡",
        "You've stepped off the edge... 💀",
        "Impossible odds — perfect timing... 😈",
        "Even reality hesitates... 🌘",
        "The universe flips a coin... 🪙",
    ],

    "Tuff Luck": [
        "Luck mocks you softly... 🍀😏",
        "Fate whispers: 'Bet you won't win this one'... 😈",
        "Even the gods are rolling their eyes... 🌪️",
        "You're tempting destiny again... 💫",
        "The air crackles with unlucky energy... ⚡",
        "Your fortune trembles... 🪙",
        "A dangerous spin begins... 🔥",
        "Luck stumbles — can you catch it? 🎲",
        "Every roll is a dare... 🧨",
        "Fortune smirks in the shadows... 🌒",
        "You're in Tuff Luck territory now... 😬",
        "May your chaos be merciful... 💀",
    ],

    "LUCK GOD": [
        "Luck itself wakes up... 🌈💥",
        "The universe leans your way... 🪄",
        "Fortune whispers your name... ⚡",
        "The divine wheel turns... 🌀",
        "Cosmic luck joins your side... 💫",
        "The stars cheer you on... ✨",
        "You're glowing with pure chance... 🔥",
        "Destiny kneels before you... 👑",
        "Even fate applauds... 🌟",
        "You're the chosen roller... 🌠",
        "Miracles line up in your favor... 💎",
        "The cosmos smiles at your gamble... 🌌",
    ],

    "Eternal Madness": [
        "Sanity drifts away... 😵‍💫",
        "Madness begins its dance... 🔥",
        "The abyss rolls for you... 🌌",
        "Order has left the building... 🕳️",
        "Even gods look away... ⚠️",
        "You spin beyond reason... 🌀",
        "The edge of chaos awaits... 💀",
        "The void whispers your name... 👁️",
        "Nothing makes sense anymore... 🌀",
        "You laugh as fate screams... 🤪",
        "Welcome to endless chaos... 🧠",
        "The dice have lost their minds... 🎲💫",
    ],
};
