export const WENDEL_TIPS = [
    "Click the blue word in the title. The reel never lies… mostly.",
    "One coin flip a day, free of charge. Heads pays more, but tails still pays.",
    "They say a coin once landed on its edge. Imagine the luck!",
    "Play a series every day and your daily streak keeps burning.",
    "Rest days keep a daily streak alive. The right skills hand you a few.",
    "Levelling up earns skill points. Spend them in the skill tree, don't hoard them!",
    "My shop trades Showman points for frames, numbers, backdrops and more. Do drop by!",
    "Some corners of my shop hide little secrets. Poke around, I won't tell.",
    "Rumour has it I keep an old chest somewhere. Can't say I remember where the key went…",
    "Biscuit naps on my counter all day. Don't wake him, he bites. Gently.",
    "The Daily Challenge changes every day, and it's the same for the whole day.",
    "Every Season ends with an Official. Big finale, big trophy!",
    "Tournament numbers like #5, #10 or #25 wear special colours. Anniversaries!",
    "Coming back from two sets down? That's worth some extra XP.",
    "Upset picks pay extra. Fortune favours the brave!",
    "Jackpots shine. Super Jackpots go boom. Ask me how I know.",
    "On the Gambling Page you can load three boosters. Use them wisely!",
    "Holidays bring their own looks and quests. Keep an eye on the calendar.",
    "The Hall of Fame remembers every champion. Every single one.",
    "The Level button in the corner keeps your achievements, tasks and stats.",
    "Thinking of passing? Try catching that red button first.",
    "Some achievements are secret. You'll know one when you find it.",
    "Pick'em is simple: guess the winners, collect points, beat the needed score.",
    "A long pick streak is a lovely thing. Shields help keep it alive.",
];

export const WENDEL_HELLO = ["Psst! Click me for a tip.", "Good to see you!", "Fancy a tip? Click me!"];

export const WENDEL_BACK = {
    reconsidered: ["Good choice. The dice missed you.", "Changed your mind? Smart move!", "Welcome back. Let's pretend that never happened."],
    rolled: ["The dice brought you home. Welcome back!", "Lucky roll! Come in, come in.", "See? The dice wanted you to stay."],
};

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const RETURN_LINES = [
    [
        MINUTE,
        () => [
            "Back already? The door's still rattling!",
            "That was quick. Did you even reach the street?",
            "You forgot to actually leave.",
            "I hadn't even sat down yet!",
            "The dust hasn't even settled, and here you are.",
        ],
    ],
    [
        10 * MINUTE,
        () => [
            "You came back. I knew you would.",
            "My tea is still hot. That's how long you lasted.",
            "One lap around the house? Nice walk.",
            "Biscuit won the bet. He said under ten minutes.",
            "Forgot your umbrella? Sure, sure…",
        ],
    ],
    [
        HOUR,
        (away) => [
            `${Math.floor(away / MINUTE)} minutes! A new personal best?`,
            "You just opened a window, didn't you? That's not outside.",
            "Was it raining, or did you just miss me?",
            "Enough fresh air for one day?",
            "Fetching a snack doesn't count as leaving.",
        ],
    ],
    [
        3 * HOUR,
        () => [
            "That was a balcony, not grass.",
            "Did you see a tree? Through the window doesn't count.",
            "One film and you're back. Was it any good?",
            "The grass called. You never showed up.",
            "You smell of sofa, not of meadow.",
            "You came back. The dice missed you.",
        ],
    ],
    [
        6 * HOUR,
        (away) => [
            `${Math.floor(away / HOUR)} hours? That gets you to the bus stop and back.`,
            "That was a nap. I can still see the pillow on your cheek.",
            "A walk in the park? Show me your shoes. Hm. Clean.",
            "You touched a houseplant, didn't you?",
            "The ducks in the park say hello. They hardly saw you.",
        ],
    ],
    [
        12 * HOUR,
        (away) => [
            `${Math.floor(away / HOUR)} hours! Work, school, or a very long queue?`,
            "You only slept, admit it. So did the dice.",
            "Not bad! The grass almost learned your name.",
            "Biscuit had already moved into your chair.",
            "Now that's a proper walk. The meadow wants more, though.",
        ],
    ],
    [
        20 * HOUR,
        (away) => [
            `${Math.floor(away / HOUR)} hours! You must have seen the sun at least once.`,
            "More than half a day! I nearly sold your chair.",
            "You're getting good at this leaving thing.",
            "So that's what you look like in daylight!",
        ],
    ],
    [
        DAY,
        (away) => [
            `${Math.floor(away / HOUR)} hours! A few more cups of tea and it's a whole day.`,
            "So close to a whole day! The grass was right there.",
            "Almost! I already had the confetti in my hand.",
            "The grass was already leaning towards you…",
        ],
    ],
    [
        2 * DAY,
        () => [
            "You smell of fresh air. Suspicious.",
            "A whole day! Is that… grass on your knee?",
            "You really went outside! Is the sun still up there?",
            "A full day without dice! I'm not crying, it's the onions.",
            "Rosy cheeks, green fingers… Who are you?",
        ],
    ],
    [
        7 * DAY,
        (away) => [
            `${Math.floor(away / DAY)} days! Biscuit asked about you. Twice.`,
            `${Math.floor(away / DAY)} days outside! Did you build a hut?`,
            "I kept your chair clean. Well, Biscuit slept on it.",
            "Is that a tan, or is it ketchup?",
            "The dice practised while you were away. Careful.",
        ],
    ],
    [
        30 * DAY,
        (away) => [
            `${Math.floor(away / DAY)} days! I was about to rent out your chair.`,
            "Did you move into a forest?",
            "I've been telling new customers legends about you.",
            "Is it really you? Blink twice.",
        ],
    ],
    [
        Infinity,
        (away) => [
            `${Math.floor(away / DAY)} days! My beard grew a whole inch.`,
            "I thought you'd become a shepherd.",
            "A ghost! Oh, it's you. Come in, come in!",
            "The spiders run the shop now. They send their regards.",
            "After all this time, the dice still know your name.",
        ],
    ],
];

export const returnLinesOf = (away) => RETURN_LINES.find(([limit]) => away < limit)[1](away);

export const pickLine = (pool, avoid = null) => {
    const choices = pool.length > 1 ? pool.filter((line) => line !== avoid) : pool;
    return choices[Math.floor(Math.random() * choices.length)];
};

export const PASS_LINES = [
    "Nope!",
    "Not so fast!",
    "Too slow!",
    "Missed me!",
    "Catch me if you can!",
    "Nice try!",
    "Almost!",
    "Hehe, nope.",
    "You'll have to be quicker!",
    "Not today!",
    "Whoosh!",
    "Over here!",
    "Did you really think…?",
    "You'll miss the jackpot!",
    "The dice say no.",
    "Stay a little longer!",
    "My buttons, my rules!",
    "Try the other button!",
    "I'm shy, okay?",
    "Wendel told me to run!",
    "So close… not really.",
    "Ha! Predictable.",
    "Have you tried Pick'em instead?",
    "One more round?",
    "I've got places to be!",
    "You blinked, I moved.",
    "Wrong button, friend.",
    "Gotta go fast!",
    "Is that all you've got?",
    "Not on my watch!",
    "Nah, you'd stay.",
    "The cursor is lava!",
    "You'll never take me alive!",
    "Plot twist: I'm fast.",
    "Keep dreaming!",
    "I can do this all day.",
];

export const PASS_TRICK_LINES = {
    teleport: ["Poof!", "Now you see me…", "Teleported!", "Abracadabra!"],
    shrink: ["Tiny mode!", "You can't click what you can't see!", "Shrinking out of trouble!"],
    ghost: ["Boo! I'm a ghost.", "Invisible-ish!", "Who, me? I'm not here."],
    spin: ["Wheee!", "Spin to win!", "Round and round!"],
    duck: ["Duck!", "Under the radar!", "Hit the deck!"],
    flip: ["Upside down!", "Flipped out!", "Read me now!"],
    disguise: ["Nothing to see here.", "Perfect disguise.", "Totally a different button."],
    jitter: ["Psych!", "Fake-out!", "Left… no, right!"],
    peekCard: ["Peekaboo!", "You can't see me back here!", "Hiding behind the cards!", "Shh, I'm not here."],
    cardTop: ["King of the card!", "Nice view up here!", "Parkour!"],
    coinRide: ["Heads I win, tails you lose!", "Riding the Lucky Coin!", "Ooh, shiny!"],
    titlePerch: ["Spin it!", "Top of the title!", "Look, I'm famous!"],
    wendelHide: ["Wendel, hide me!", "Behind the wizard!", "He'll protect me!"],
    tickerDive: ["Periscope up!", "Breaking news: I escaped!", "Diving into the highlights!"],
    cornerDash: ["Corner time!", "Zoom!", "All the way over here!"],
};

export const WENDEL_PASS = ["Hey! Don't drag me into this!", "I didn't see anything.", "Leave me out of your games!", "Hiding behind a wizard? Bold.", "Shoo, button, shoo!", "Not behind my robe!"];

export const PASS_DISGUISES = ["Yep, I'd stay!", "Not a button", "Just a sign", "Play more!", "Totally safe"];

export const PASS_TIRED = ["Okay, okay… you win.", "Fine! I give up.", "I'm too tired. Go on…", "You win. Click me, I guess.", "Phew… alright, alright."];
