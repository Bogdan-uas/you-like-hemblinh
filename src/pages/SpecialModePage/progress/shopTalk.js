import { keep, tr } from "../../../i18n/translate.js";

export const SHOP_CAT = "Biscuit";

export const EGGS = [
    { id: "oldDebt", name: "The old debt", prize: { points: 1 } },
    { id: "catNap", name: "Biscuit's friend", prize: { xp: 200 } },
    { id: "lightsOut", name: "Lights out", prize: { xp: 250 } },
    { id: "nightOwl", name: "The night owl", prize: { xp: 300 } },
    { id: "magicWord", name: "The magic word", prize: { points: 1 } },
    { id: "prophecy", name: "A true prophecy", prize: { xp: 250 } },
    { id: "beardTug", name: "Hands off the beard", prize: { xp: 200 } },
    { id: "tasting", name: "Just a sip", prize: { xp: 200 } },
    { id: "regular", name: "A regular", prize: { points: 1 } },
    { id: "patience", name: "Patience", prize: { xp: 300 } },
    { id: "witching", name: "The witching hour", prize: { xp: 400 } },
    { id: "hatTrick", name: "The hat trick", prize: { xp: 150 } },
];

export const eggById = Object.fromEntries(EGGS.map((egg) => [egg.id, egg]));

export const MAGIC_WORD = "abracadabra";

export const prizeText = (prize) => (prize.points ? `+${prize.points} Showman point${prize.points === 1 ? "" : "s"}` : `+${prize.xp.toLocaleString("en-US")} XP`);

const T = {
    window: [
        "That window's older than me. Well, nearly.",
        "Mind the glass. It's the only window in town that still shows the right sky.",
        "I like watching the weather. It never asks for a discount.",
        "Lovely view, isn't it? The view's free. Everything else is one for one.",
        "I'd open it, but the last time I did, a pigeon walked off with my best frame.",
        "Leaded glass, every diamond cut by hand. Mine were the hands. It took a winter.",
        "People knock on that window as if someone lives out there. Who knows, maybe someone does.",
    ],
    windowNight: [
        "The moon's out. Best light there is for reading prices.",
        "Stars tonight. Each one a little Showman point, if you ask me.",
        "Careful, at night the owls stare back.",
        "They say if you knock three times at night, someone answers. Nonsense, of course. Mostly.",
        "Look at that moon. Round as a fresh coin and twice as honest.",
    ],
    windowDay: [
        "Sunshine! Bad for potions, good for customers.",
        "The birds out there sing for free. Show-offs.",
        "Clouds rolling by. I name them after my customers. That one's you.",
        "Knocking in daylight won't bring anyone, friend. Owls are night folk.",
    ],
    windowEvening: [
        "Look at that sunset. Free of charge, and still the best look in town.",
        "The sky's blushing. Must have heard my prices.",
        "Evening already? The day went by like a Best of 1.",
    ],
    knockDay: ["Nobody answers a knock in daylight. Try again when the moon's up. Owls are fussy about their hours."],
    knockNight: ["Did you hear that? Something rustled outside. Knock once more, gently."],
    owlFound: ["Hoo! Ha, the old owl came to see who's knocking! She only comes at night, and look, she's brought you something."],
    owlAgain: ["There she is again, the old owl. She likes you, I think. Or the cat. Mostly the cat."],

    lantern: [
        "Careful, that lantern's been burning since my grandfather's time. Same oil, too. I think.",
        "Don't swing it! The moths get seasick.",
        "That lantern lit the way for three kings and one very lost goat.",
        "It's enchanted, you know. Never goes out. Well, almost never.",
        "It flickers when someone lies in here. Go on, tell me you love my prices.",
        "Old lamps, old tricks. Just like me.",
    ],
    lanternHint: ["It's flickering... it doesn't like being poked. One more and it'll sulk for good."],
    lanternOut: ["Oh! Lights out! Ha, nobody's managed that in years. Hold on, my staff will do. And here, a little prize for the trouble."],
    lanternOutAgain: ["Out again! You've found its weak spot. Don't worry, the staff's got us covered."],
    lanternLit: ["There we go, light again. Don't do that to an old man's eyes.", "And... light! Lucky I always keep a spark in my sleeve.", "Back on. The lantern forgives you. I'm still deciding."],

    banner: [
        "Painted that sign myself. The second W was a struggle.",
        "Wendel's Wonders! I wanted 'Wendel's Wonderful Wonders', but the board was too short.",
        "Don't touch the sign, it's held up by two nails and a prayer.",
        "My sign, my pride. The stars on it were real once. Now they're paint.",
        "People ask why it's not 'Wendel's Bargains'. Because nothing here is a bargain, friend. Everything's exactly fair.",
    ],

    books: [
        "Careful with those, they bite. Only the blue one, really.",
        "My little library: 'Pick'em for Beginners', 'Pick'em for Experts' and 'Why I Lost My Pick'em Anyway'.",
        "A spellbook, an account book and a cookbook. Don't mix them up. I did once.",
        "Don't open the purple one. The chains are there for a reason.",
        "That thick one is a list of every bracket I ever got wrong. It's still growing.",
        "I wrote one of those myself. 'Thirty-Two Ways to Polish a Level Frame'. It didn't sell.",
        "Ah, a reader! Most customers just stare at the shiny things.",
    ],
    hourglass: [
        "Time flies in here. On Tuesdays the sand even goes upward.",
        "That hourglass measures exactly one Best of 3. Give or take an Overtime.",
        "Turn it all you like, time won't wait. I've asked it nicely.",
        "My grandmother's hourglass. She said it ran slow on purpose, so customers would stay longer.",
        "The sand's from a desert far away. It still misses the heat.",
    ],

    scale: [
        "The scale never lies. Unlike some customers. Not you, of course.",
        "One point on one side, one point on the other. Perfectly fair, every time.",
        "Don't lean on the scale, it gets nervous.",
        "This scale once weighed a dragon's tooth. Took three days to stop wobbling.",
        "Balanced as my books and twice as shiny.",
        "I've had offers for that scale. I weighed them, and they came up light.",
    ],
    coins: [
        "Hands off the stars, friend! Those are for paying customers.",
        "Pretty, aren't they? Each one's a Showman point waiting for a good home.",
        "I count them every night. Six. Always six. Unless the cat's been at them.",
        "Shiny, shiny. Don't stare at them too long, they get vain.",
        "Touch a star, buy a star. That's the rule. I just made it up, but it's the rule.",
        "They clink like little bells. Lovely sound, the sound of trade.",
    ],
    ledger: [
        "My ledger. Every trade, every point, every visit. And a doodle of the cat.",
        "Don't smudge the ink! I've only just balanced the week.",
        "Let me see... yes, you're in here. Several times. Often, even.",
        "That quill's from a griffin. Or a goose. The seller was vague.",
        "I write in three colours: black for trades, red for debts, gold for compliments.",
    ],
    ledgerHint: ["Wait, wait. Let me look at this page again... something's not right here."],
    ledgerFound: ["Well, would you look at that! An old entry, never paid out: one Showman point, owed to you. Wendel always pays his debts. Here."],
    candle: [
        "Mind your sleeves near the candles.",
        "Beeswax, from the bees behind the shop. They charge me rent.",
        "These candles burn slow. Much like my patience on a Monday.",
        "A wish on a candle flame never hurts. Go on, wish for a Bagel.",
        "Candlelight makes everything look better. Including my prices.",
        "Don't blow it out! It took ages to light with these old hands.",
    ],

    cat: [
        "That's Biscuit. She's asleep. She's always asleep.",
        "Pet her gently, she's the real owner of the shop.",
        "Biscuit doesn't trade, she only naps. Best business plan in town.",
        "Careful, she purrs louder than she looks.",
        "She likes you. Or she's dreaming of fish. Hard to tell.",
        "Every shop needs a cat. Mine came with the building.",
        "She once caught a mouse. In twelve years. We still talk about it.",
        "Biscuit says hello. Well, she says 'mrrp', but I translate.",
    ],
    catHat: [
        "The hat? She picked it herself. Slept on all the others.",
        "It took me three treats to get that hat on her. Now she won't take it off.",
        "Everyone in this shop wears a hat in winter. Even the owner.",
    ],
    catHint: ["Oh, she's starting to purr. Don't stop now, she hardly ever does that!"],
    catFound: ["Look at that! She's never let anyone pet her that long. You've made a friend for life, and friends of Biscuit get a little something."],
    catAfter: ["She's purring so loud the bottles are rattling.", "You've spoiled her now. She'll expect this every visit.", "Careful, any more and she'll follow you home."],

    orb: [
        "The orb says... a long series is coming your way. Bring snacks.",
        "I see... an upset. A big one. Or a smudge on the glass.",
        "The mists clear... I see a five-set thriller and someone biting their nails. It's you.",
        "The orb whispers: 'trust the underdog'. The orb is often wrong.",
        "I see a level up in your future. Probably. Eventually. Definitely.",
        "Hmm, the orb shows... a cat. Oh no, that's just Biscuit's reflection.",
        "I see Overtime. Lots of Overtime. Hold on to your seat.",
        "It shows a Jackpot! Or a pancake. The orb isn't great with shapes.",
        "I see a pick streak, growing and growing... and then a cat walks across the orb.",
        "Your future holds a shiny new frame. And possibly soup.",
        "The orb says you should buy something. I didn't tell it to say that. Honestly.",
        "Mists, mists... I see a Grand Final that goes to the very last round.",
        "The orb shows a Bagel: thirteen to nothing. Scary stuff.",
        "I see a roll of the dice, a gasp, and a very big multiplier. Whose? The orb won't say.",
    ],
    orbHint: ["The orb's warming up. Ask once more, and it might show something true."],
    orbFound: ["Oh! The mist parts... a true prophecy, the first in years: 'You will leave this shop richer than you came.' And look, it's already true. Take this."],
    orbTired: ["The orb's tired. Too many questions, it says.", "The orb is sulking. It only does three readings a visit, and you've had them.", "Cloudy, cloudy. The orb needs a nap, like Biscuit."],

    trophy: [
        "That trophy? Third place, Royal Bowling Tournament. Don't ask about first and second.",
        "I polish it every morning. It's the only thing in here I'm not selling.",
        "A trophy for 'Most Honest Merchant'. I was the only nominee.",
        "Champions come in here sometimes. They always look at it with envy.",
        "Won it in a Pick'em, centuries ago. I picked every upset. Every single one.",
        "Gold-plated, not gold. Like most of the glory in this world.",
    ],
    mirror: [
        "Mirror, mirror on the shelf... it says you'd look better with a new frame.",
        "That mirror shows you as you'll look in your next cosmetic. Handy, eh?",
        "It's a magic mirror. It mostly shows people who want to buy things.",
        "Careful, it's vain. It only reflects your good side.",
        "Break it and that's seven years of bad luck. Plus my prices.",
        "I don't look in it anymore. It keeps telling me I need a haircut.",
    ],
    potion: [
        "Don't drink that one! It's... decorative. Mostly.",
        "That's a potion of Extra Overtime. Very rare, very sticky.",
        "Liquid luck! Well, liquid something. The label fell off.",
        "Shake it gently, it sulks when it's shaken hard.",
        "That's elderflower and moonlight. Lovely for the voice.",
        "Every bottle's got a story. Most of them end with 'and then it exploded'.",
        "That one glows when someone nearby guesses a champion. Haven't seen it glow in a while.",
        "Don't mix the red and the blue. The last customer who did is now a pleasant shade of purple.",
    ],
    potionHint: ["You really like that one, don't you? Hmm. Hmm, hmm."],
    potionFound: ["Oh, fine, fine! Just a sip. ...Well? Feel anything? Ha! Look at my robe! It does that. Here, a prize for being brave."],
    potionAfter: ["No more sips today. My robe can only change colour once a visit."],
    barrel: [
        "Those swords came from adventurers who couldn't pay. Now they pay me in swords.",
        "Careful, they're blunt. Mostly. That one isn't.",
        "A barrel of old blades. Nobody buys them. Everybody touches them.",
        "That's where I keep the swords of heroes. Retired heroes. Very retired.",
        "Rattle away, they've seen worse than you.",
        "One of those swords belonged to a dragon slayer. The other to a cheese seller.",
    ],
    chest: [
        "Ah, the chest. Locked, as it should be.",
        "Hands off! Some things in this shop aren't for sale.",
        "What's in it? Things. Old things. Shiny things. Not your business... yet.",
        "Rattle it all you like, it won't open for rattling.",
        "That chest has been locked since before the cat was born. And the cat's grandmother.",
        "Even I don't open that one lightly. Don't look at me like that.",
    ],
    chestStory: [
        "Fine, I'll tell you. The key to that chest broke into three pieces, long ago. Bring all three back, and what's inside is yours.",
        "The chest? Its key snapped in three when I was young and foolish. Find the pieces, and I'll let you open it. I'm too old to be curious.",
    ],
    chestHintShop: [
        "One piece I still keep myself. I'll hand it over to someone who has found half of this shop's little secrets.",
        "The first piece sleeps in my pocket. It wakes up for whoever finds six of my shop's secrets.",
    ],
    chestHintSpecial: [
        "Another piece rides with champions. Win a Pick'em and call its champion right, and it may fall out of the trophy.",
        "The second piece sleeps in a champion's crown. Name the champion before the trophy is lifted, and win the Pick'em too.",
    ],
    chestHintGambling: [
        "The last piece lies on a gambling table where only the brave play. Win a run on Hard or harder.",
        "The third piece? Gamblers keep it. Not the timid ones: win a Hard run on the Gambling Page, or something even worse.",
    ],
    chestCount: [
        "You've got {parts} of the three. The chest can smell them, I swear it rattles louder.",
        "{parts} of three. Keep going, the lock's getting nervous.",
    ],
    chestShopGive: [
        "Six secrets found! A deal is a deal. Here, the first piece of my old key. Don't lose it, it's older than the cat.",
        "Half my secrets, uncovered! You've earned this: a piece of the chest's key. I've kept it warm for years.",
    ],
    chestNewSpecial: [
        "What's that glint in your pocket? A key piece from a champion's trophy! I knew you'd call that one right.",
        "Well, well. A piece of my key, still smelling of champagne and a trophy ceremony. Well called!",
    ],
    chestNewGambling: [
        "Is that... the gambler's piece of my key? You must have won a very brave run. My hat's off to you. Well, nearly.",
        "The third piece, warm from the gambling table! Only the brave come back with that one.",
    ],
    chestReady: [
        "All three pieces! Put them together and try the chest. Go on, I've waited longer than you have.",
        "The key's whole again! Click the chest, quick, before I change my mind.",
    ],
    chestOpen: [
        "Click... it opens! Wendel's Hat, Biscuit herself on a crest, the Keeper of the Key title and a few Showman points. They're all yours now.",
    ],
    chestAfter: [
        "Empty, now. Well, apart from the dust. The dust stays, it's family.",
        "You opened it. I still can't quite believe it. Wear that hat with pride.",
        "Keeper of the Key! Does it suit you? It suits you.",
        "The chest's been much quieter since you opened it. I almost miss the rattling.",
    ],
    staff: [
        "That's my staff. Don't touch the crystal, it remembers fingerprints.",
        "Oak from the old forest, crystal from the old mountain, and dust from the old shop.",
        "It used to throw lightning. Now it mostly holds up my coat.",
        "Careful! The last one who touched it turned blue for a week.",
        "A wizard without a staff is just an old man with a beard. Well, I'm both.",
        "This staff only listens to the magic word. You know the one. It starts with an A.",
        "The crystal hums when the moon is full. Or when Biscuit sits on it.",
    ],
    herbs: [
        "Dried sage, rosemary and something I can't pronounce.",
        "Those herbs keep the bad luck out. And the moths. Mostly the moths.",
        "Hanging herbs make a shop smell like a shop. Ask anyone.",
        "Don't sniff the purple bunch. Just... trust me.",
        "Picked them myself under a full moon. Or a full lamp, I can't see well at night.",
    ],

    wendel: [
        "Yes? Can I help you? I'm right here, you know.",
        "Ow! I'm old, not a doorbell.",
        "Poking the shopkeeper is not a trade, friend.",
        "Something on my face? Is it the soup? It's the soup, isn't it.",
        "Ha! That tickles. Don't tell anyone I'm ticklish.",
        "I've been poked by kings, you know. Well, one king. By accident.",
        "Mind the spectacles! They're older than both of us put together.",
        "Hm? Oh, I was miles away. Thinking about frames.",
        "In my day, people said the magic word before buying. Nobody types it anymore.",
        "I'm a wizard, you know. A retired one. Now I do the magic of fair prices.",
    ],
    wendelAnnoyed: [
        "If you poke me again, I'll raise the prices. Ha, I can't, they're fixed. Lucky you.",
        "Alright, alright, I'm awake, I'm here, I'm listening!",
        "One more poke and I'll turn you into a newt. A small, polite newt.",
    ],
    beard: [
        "Hey! The beard is not for sale.",
        "Mind the beard, it took three hundred years to grow.",
        "Don't tug! Things live in there. Small, friendly things.",
    ],
    beardHint: ["One more tug and I'll... oh, you wouldn't. Would you?"],
    beardFound: ["Alright, alright! You win. A hair from a wizard's beard, very lucky. And take a little luck from me as well."],
    beardAfter: ["Still tugging? My beard needs a holiday.", "Enough! The beard has filed a complaint."],
    hat: [
        "Like my hat? Pointed hats are back in fashion. They never left, actually.",
        "Mind the moon on it, it's sharp. And slightly magic.",
        "My hat's got a pocket. Inside the pocket, another hat.",
        "The tip bends because the hat's tired. It's carried a lot of thoughts.",
    ],
    hatHint: ["You want to see a trick? Hmm, maybe. Ask me once more."],
    hatFound: ["Alright, a trick! Watch the hat... ta-da! Stars! Not bad for an old man, eh? Here's a little prize for the audience."],
    hatAgain: ["Another trick? Fine, just a little one... ta-da!", "Stars from a hat, the oldest trick there is. And still the best."],

    same: [
        "You really love that thing, don't you?",
        "It's not going to change if you keep touching it.",
        "Again? I'm counting, you know. I count everything.",
        "I'll start charging for touches, friend.",
        "Fascinating, isn't it? Still not for sale.",
    ],
    spam: [
        "Easy, easy! You'll knock the whole shop over.",
        "Slow down! My ears can't keep up with your fingers.",
        "One at a time, one at a time! I'm old, not a juggler.",
        "Whoa there! This is a shop, not a drum.",
        "Gently, friend! Everything in here is older than your grandmother.",
    ],

    linger: [
        "Take your time. I'm not going anywhere. I'm too old to go anywhere.",
        "Just browsing? That's fine. Browsing is free.",
        "Lovely quiet moment, isn't it?",
        "If you need anything, just point. I'll pretend I didn't see you staring.",
        "Still thinking it over? Wise. Rash buyers make poor customers and rich shopkeepers.",
        "Hm, hm, hm... sorry, I hum when it's quiet.",
        "The cat's snoring. You can hear it if you're very quiet. ...See?",
        "Don't mind me, I'll just polish this scale. Again.",
    ],
    lingerLong: [
        "You've been here a while. Should I put the kettle on?",
        "Still here! You're welcome to stay, but after ten minutes I charge rent. Joking. Mostly.",
        "Are you waiting for a sale? There are no sales. It's always one for one.",
        "Most customers have bought something by now. Or left. You're special.",
        "I've counted every star coin twice while you were standing there.",
        "If you stay any longer, I'll have to find you a stool.",
    ],
    lingerVery: [
        "My, my. You've been here longer than some of my potions.",
        "Shall I make up a bed? The cat might share the counter with you.",
        "I'm starting to think you live here now.",
        "Even the dust has started settling on you, friend.",
        "If I fall asleep, please don't steal the cat.",
        "My eyes are getting heavy... you're very relaxing company, you know.",
    ],
    sleep: ["Zzz... one for one... zzz... mind the cat... zzz...", "Zzz... shiny frames... zzz... very fair... zzz...", "Zzz... mmh... the orb... the orb is wrong... zzz..."],
    wake: [
        "Hm? Wha...? I wasn't sleeping! I was resting my eyes. Professionally.",
        "Oh! You're still here! I dreamt you'd left. It was a sad dream.",
        "Snrk... yes! Yes, welcome to Wendel's Wonders! Oh, it's you.",
    ],
    patienceFound: ["You waited while I napped? Nobody's ever done that! Patience like yours deserves a reward. Here."],
    regularFound: ["Seven different days you've come to my shop! That makes you a proper regular. Here's a regular's gift: a Showman point, on the house."],
    witchingFound: ["It's the witching hour! Only wizards and very odd customers are awake now. Here, a little something for keeping me company."],
    magicFound: ["ABRACADABRA! Oh, you know the magic word! Nobody says it properly anymore. Here, take a point, you've earned it."],
    magicAgain: ["Abracadabra to you too! The staff remembers you, friend."],

    buy: [
        "Pleasure doing business! {points}, counted twice.",
        "There you go, {points}. Spend them on something that sparkles.",
        "Done! Mind you don't drop them on the way out.",
        "{points}, freshly minted. Well, freshly dusted.",
        "Excellent choice. The mirror's already jealous.",
        "A fine trade! I'll write it down in gold ink.",
    ],
    booster: [
        "One {booster}, fresh off the shelf! It'll be waiting in your Gambling Page boosters.",
        "Ah, the {booster}! Handle it gently, it bites the house a little.",
        "{booster}, sold! I polished it myself this morning.",
        "A {booster}! Put it in a slot and give those dice something to think about.",
        "Splendid. The {booster} always liked you, I could tell.",
    ],
    sell: [
        "Back to the pages they go: {skills}, counted twice.",
        "Selling back? No hard feelings. The stars will wait for you.",
        "There you are, {skills}. Use them wisely. Or wildly, I don't judge.",
        "Done and done. My scale says it's perfectly fair.",
        "Ah, practical. Not everyone needs to sparkle every day.",
    ],
    view_winter: [
        "Snow on every roof in the valley. The chimneys are working overtime.",
        "Winter out there. In here it's candles and cider, so stay a while.",
        "See the frost on the glass? Biscuit tries to catch the snowflakes through it.",
    ],
    view_spring: [
        "The cherry tree is in bloom again. Every spring it outdoes itself.",
        "Spring! The meadow out there is full of flowers. So is my sneezing.",
        "Petals on the wind. The best kind of weather for window shopping.",
    ],
    view_summer: [
        "Green hills as far as you can see. Summer suits the valley.",
        "Long summer days. More daylight to admire your looks in.",
        "Summer nights bring the fireflies out. Little lanterns, free of charge.",
    ],
    view_autumn: [
        "The leaves are turning. Orange, red, gold, a bit like my best frames.",
        "Autumn out there. Every gust takes a few more leaves off that tree.",
        "Leaves falling, prices not. One for one, all year round.",
    ],
    decor_christmas: [
        "The garland is real fir. It's been dropping needles on my ledger since the first of December.",
        "Every bauble on that garland is older than you. Handle with care.",
        "Fairy lights! Well, enchanted candles in little glass bulbs. Same thing.",
    ],
    decor_christmas_item: [
        "Biscuit thinks the little tree is his. He's not wrong, he sleeps under it.",
        "A tree on the counter. The big one wouldn't fit through the door.",
        "The star on top is the only one in the shop I don't sell.",
    ],
    decor_christmas_shelf: [
        "The stockings are for my customers. Yes, that means you.",
        "One red stocking, one green. Biscuit keeps trying to sleep in the green one.",
    ],
    decor_newYear: [
        "Tinsel and streamers for the turn of the year.",
        "A sparkly new year deserves a sparkly shop.",
        "I hung the streamers myself. On a ladder. At my age.",
    ],
    decor_newYear_item: [
        "I keep the bubbly for the New Year. One glass, then back to the books.",
        "Last year's bottle? Don't ask. This one's for midnight.",
        "Confetti on the counter. I'll be finding it until spring.",
    ],
    decor_halloween: [
        "Orange, purple and green. Halloween is my favourite colour scheme.",
        "Those bats? Paper. Mostly. I think.",
        "The bats came with the shop. I just gave them a string to hang on.",
    ],
    decor_halloween_item: [
        "The pumpkin grins at everyone. Took me an hour to carve that smile.",
        "Careful, the pumpkin bites. Only on Halloween, though.",
        "A candle inside the pumpkin. Cosiest lantern I own.",
    ],
    decor_valentine: [
        "Little hearts everywhere. Biscuit already ate one. It was paper.",
        "Love is in the air. So are the hearts I hung up there.",
        "Pink, red and white. The shop's wearing its best colours.",
    ],
    decor_valentine_item: [
        "A red rose on the counter. For the shop. The shop deserves love too.",
        "That rose was a gift. From whom? A wizard never tells.",
    ],
    decor_lunarNewYear: [
        "Red lanterns for luck. Red is the colour of a prosperous year.",
        "Red and gold everywhere. My shop has never looked so lucky.",
        "Two lanterns for a good year. The old one by the door still counts as a third.",
    ],
    decor_lunarNewYear_item: [
        "Oranges on the counter, for luck and good fortune. Don't eat them.",
        "Three oranges, a little pyramid of luck. Biscuit knocked it over twice.",
    ],
    decor_stPatrick: [
        "Shamrocks on the garland. Three leaves, never found a four.",
        "Everything's a bit greener today. Even my old robe, if you squint.",
    ],
    decor_stPatrick_item: [
        "A pot of gold at the end of my counter. Look, don't touch.",
        "The rainbow came with the pot. Or the pot came with the rainbow. Hard to say.",
    ],
    decor_aprilFools: [
        "The flags are crooked on purpose. Mostly.",
        "Everything in the shop is upside down today. Wait, no, that's just the flags.",
    ],
    decor_aprilFools_item: [
        "That's a rubber chicken. It was in a box marked 'wands'. Funny, that.",
        "Squeeze the chicken and it squeaks. Biscuit hates it. I love it.",
    ],
    decor_easter: [
        "Painted eggs on the garland. Painted them myself, one per evening.",
        "Pastel colours everywhere. Easter makes even an old shop feel new.",
    ],
    decor_easter_item: [
        "A basket of eggs on the counter. One of them is missing. I wonder who took it.",
        "Three eggs in the basket. There were four this morning.",
    ],
    decor_sakura: [
        "That garland is a real sakura branch. It fell by itself, I only gave it a home.",
        "Blossoms for two weeks a year. That's why everyone looks up.",
        "Biscuit chases every petal that falls off. So far it's petals nine, cat nil.",
    ],
    decor_sakura_hanging: [
        "Paper lanterns for the evening. The petals glow when the light comes from below.",
        "I painted a flower on each lantern. Five petals, each with a little notch. That's how you know it's sakura.",
    ],
    decor_sakura_item: [
        "A picnic on the counter: green tea and two sticks of dango. One is mine. The other is also mine.",
        "Pink, white, green. You eat dango in that order. Or in any order, I won't tell.",
    ],
    decor_sakura_shelf: [
        "A sakura in a pot. Forty years old and still smaller than the cat.",
        "I trim the little tree once a year. It trims my patience the rest of the time.",
    ],
    decor_midsummer: [
        "Flower garlands for the longest day of the year.",
        "Every flower on that garland came from the meadow out there.",
    ],
    decor_midsummer_item: [
        "Wildflowers from the meadow. Picked them at sunrise.",
        "A little vase of summer on the counter.",
    ],
    decor_midsummer_shelf: [
        "Midsummer flowers on the sill. Pick seven and you'll dream of your future, they say.",
        "A flower box on the sill. The bees keep knocking on the glass for it.",
    ],
    decor_winter: [
        "Paper snowflakes. Cut them myself, no two the same.",
        "Snowflakes inside and out. At least mine don't melt.",
    ],
    decor_winter_item: [
        "A warm mug on the counter. Cider, with a pinch of cinnamon.",
        "Hot cider. Want some? It's free. The only free thing in the shop.",
    ],
    decor_spring: [
        "Spring flowers on the garland. Smells lovely in here.",
        "A few flowers make any shop feel younger. Not the shopkeeper, sadly.",
    ],
    decor_spring_item: [
        "Tulips! The first ones from the garden.",
        "Red and yellow tulips. Spring in a little pot.",
    ],
    decor_spring_shelf: [
        "A flower box on the sill. The cherry tree outside got jealous.",
        "The flowers on the sill get the best light in the shop.",
    ],
    decor_summer: [
        "Bright flags for a bright summer.",
        "Summer colours on the garland. The shop's on holiday too.",
    ],
    decor_summer_item: [
        "Lemonade on the counter. Fresh, sour, perfect.",
        "A cold lemonade with a slice of lemon. The sun's been merciless.",
    ],
    decor_autumn: [
        "Autumn leaves on the garland, picked from right outside.",
        "Orange and red everywhere. Autumn is the shop's best season.",
    ],
    decor_autumn_item: [
        "A pumpkin and an apple on the counter. The harvest was good this year.",
        "The apple's for me. The pumpkin's for soup. The leaf's for decoration.",
    ],
    decorEgg: [
        "Ah, you found the egg! Well, Biscuit found it first. He's guarding it.",
        "That's the egg I hid. Biscuit's been sitting on it all morning.",
        "Found it! Don't tell Biscuit, he thinks it's his.",
    ],
    decorEggAgain: [
        "Still the egg. Still Biscuit's.",
        "Leave the egg be, friend. Biscuit's grown attached.",
    ],
};

const GESTURE = {
    owlFound: "surprise",
    lanternOut: "surprise",
    lanternOutAgain: "laugh",
    ledgerFound: "surprise",
    catFound: "laugh",
    orbFound: "magic",
    orb: "magic",
    potionFound: "laugh",
    beard: "shrug",
    beardHint: "sigh",
    beardFound: "laugh",
    beardAfter: "sigh",
    hatFound: "magic",
    hatAgain: "magic",
    wendel: "surprise",
    wendelAnnoyed: "sigh",
    same: "shrug",
    spam: "shrug",
    lingerLong: "sigh",
    lingerVery: "sigh",
    wake: "surprise",
    patienceFound: "laugh",
    regularFound: "wave",
    witchingFound: "magic",
    magicFound: "magic",
    magicAgain: "magic",
    staff: "magic",
    knockDay: "shrug",
    potionAfter: "shrug",
    orbTired: "shrug",
    chest: "shrug",
    chestStory: "sigh",
    chestShopGive: "magic",
    chestNewSpecial: "surprise",
    chestNewGambling: "surprise",
    chestReady: "wave",
    chestOpen: "magic",
    chestAfter: "laugh",
    chestCount: "nod",
    lanternLit: "nod",
    decorEgg: "laugh",
    decor_halloween_item: "laugh",
    decor_aprilFools_item: "laugh",
    decor_christmas_shelf: "wave",
};

export const gestureOfPool = (pool) => GESTURE[pool] ?? "nod";

const recentByPool = new Map();

const plural = (n, word) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

export const talk = (pool, vars = {}, rng = Math.random) => {
    const lines = T[pool] ?? [];
    if (!lines.length) return null;
    const recent = recentByPool.get(pool) ?? [];
    const fresh = lines.map((text, i) => ({ text, i })).filter((entry) => !recent.includes(entry.i));
    const options = fresh.length ? fresh : lines.map((text, i) => ({ text, i })).filter((entry) => entry.i !== recent[0]);
    const entry = options[Math.floor(rng() * options.length)] ?? { text: lines[0], i: 0 };
    recentByPool.set(pool, [entry.i, ...recent.filter((i) => i !== entry.i)].slice(0, Math.max(1, lines.length - 1)));
    const text = keep(
        tr(entry.text)
            .replaceAll("{points}", tr(plural(vars.n ?? 1, "Showman point")))
            .replaceAll("{skills}", tr(plural(vars.n ?? 1, "skill point")))
            .replaceAll("{parts}", String(vars.parts ?? 0))
            .replaceAll("{booster}", tr(vars.booster ?? "booster")),
    );
    return { id: `t-${pool}:${entry.i}`, text, gesture: gestureOfPool(pool) };
};

export const TALK_LINE_COUNT = Object.values(T).reduce((sum, pool) => sum + pool.length, 0);
