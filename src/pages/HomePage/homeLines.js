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
    slammed: ["You came back. I knew you would.", "Back already? The door's still rattling!", "You came back. The dice missed you."],
    reconsidered: ["Good choice. The dice missed you.", "Changed your mind? Smart move!", "Welcome back. Let's pretend that never happened."],
    rolled: ["The dice brought you home. Welcome back!", "Lucky roll! Come in, come in.", "See? The dice wanted you to stay."],
};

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
