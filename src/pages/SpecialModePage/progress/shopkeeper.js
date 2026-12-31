import { COSMETICS, cosmeticStatus, showmanOf, showmanPointsOf, pointsOf, titleNameOf } from "./skillTree.js";
import { gPointsOf } from "./gamblingTree.js";
import { levelInfo } from "./progressConfig.js";
import { keep, tr } from "../../../i18n/translate.js";

export const SHOPKEEPER = "Old Wendel";
export const SHOP_NAME = "Wendel's Wonders";

const L = {
    intro: [
        "Well, well! A new face in Wendel's Wonders. I trade in Showman points, friend: your skill points for mine, one for one.",
        "Come in, come in, mind the cat. I'm Old Wendel. Bring me skill points from either page and I'll hand you Showman points for them.",
        "First time here? Every glitter and frame in this land goes through my counter. Skill points in, Showman points out. Simple as bread.",
        "Ah, a customer who's never been robbed by me before! Welcome. I buy and sell Showman points, and I never cheat on the count.",
    ],
    greetMorning: [
        "Good morning! The kettle's barely warm and here you are already.",
        "Morning, friend. Early buyers get the shiniest dust, or so my grandmother said.",
        "Ah, the first light and the first customer. A fine start to the day.",
        "Good morning! I've polished every mirror in the shop just for you. Well, for whoever came first.",
        "Morning! You've caught me before my second cup. Be gentle.",
        "Rise and shine, as they say! And shining is exactly what I sell.",
        "Good morning to you! The rooster's still arguing with the sun outside.",
        "Up with the larks, are we? Come in, the counter's all yours.",
        "A bright good morning! I hope you slept better than my old knees did.",
        "Morning! I opened the shutters, the shutters let you in. Fair trade.",
        "Good morning! Fresh day, fresh ledger, fresh customer.",
    ],
    greetAfternoon: [
        "Good afternoon! You've come right after my nap. Excellent timing.",
        "Afternoon, friend. The sun's high and so are my spirits.",
        "Ah, good day to you! Busy morning? Let me guess: lots of bets and picks.",
        "Good afternoon! Come, rest your feet. Looking good is tiring work.",
        "Afternoon! I was just counting points. I lost count when you walked in.",
        "Well met this fine afternoon! What brings you to my humble wonders?",
        "Good afternoon! The bread's gone but the Showman points are fresh.",
        "Afternoon, traveller. The road to good looks starts at this counter.",
        "Hello, hello! Half the day gone and you finally remember old Wendel.",
        "Good afternoon! I've had three customers today. Two were the cat.",
    ],
    greetEvening: [
        "Good evening! Candles are lit, the shop is cosy, and you're just in time.",
        "Evening, friend. The best deals happen by candlelight, you know.",
        "Ah, good evening! Long day? Nothing a new look can't fix.",
        "Good evening! I was about to close, but for you, the door stays open.",
        "Evening! The lantern's swinging and so is my mood. Come in.",
        "A fine evening to you! The market's quiet, the counter's not.",
        "Good evening! Supper can wait, a customer can't.",
        "Evening, evening! You smell of victory. Or of tavern. Either way, welcome.",
        "Good evening! The stars are out, so should your best frame be.",
        "Ah, an evening visitor. The finest kind, they never rush me.",
    ],
    greetNight: [
        "At this hour? Don't you sleep, friend? Well, neither do I. Come in.",
        "Good night! Or good morning? At this hour I never know which to say.",
        "Shh, the cat's asleep. What can a night owl buy from an old owl?",
        "A visitor past midnight! Either you're very dedicated or very lost.",
        "The candles are short, but my patience is long. Welcome, night wanderer.",
        "Midnight trading, eh? My favourite. Nobody sees what you buy.",
        "You're up late! So am I. Counting points keeps an old man awake.",
        "Hush now, the whole town is asleep. Except us two and the moon.",
    ],
    greetBack: [
        "Well, look who's back! I thought you'd moved to another kingdom.",
        "You! It's been ages! I kept your favourite corner dusted, mostly.",
        "Back at last! I told the cat you'd return. The cat didn't believe me.",
        "My long-lost customer! The shelves missed you. So did my purse.",
        "Ah, you've returned! Sit, sit, tell me everything you've won since.",
        "There you are! I was about to put up a 'missing customer' notice.",
    ],
    greetHoliday: [
        "Happy {holiday}! Even an old merchant dresses up for {holiday}.",
        "A merry {holiday} to you! The shop smells of festivities today.",
        "{holiday} greetings, friend! Special day, special looks, same fair prices.",
        "Ah, {holiday}! The busiest time of the year for looking good.",
        "Happy {holiday}! I'd give you a discount, but one for one is already a bargain.",
        "Welcome on this fine {holiday}! Mind the decorations, the cat already didn't.",
    ],
    greetHolidaySoon: [
        "{holiday} is just around the corner! The decorations are up, the prices are the same.",
        "Come in, come in! I'm still getting the shop ready for {holiday}.",
        "Not long until {holiday} now! Have you picked something nice to wear?",
        "You're early for {holiday}! Good. The best looks go first.",
        "I can smell {holiday} in the air already. Or that's the candles.",
    ],
    greetBroke: [
        "Good day! Pockets empty, I see. Well, a visit costs nothing.",
        "Welcome, friend! No points on you today? Then we'll just chat.",
        "Morning or not, I can see it: not a single skill point between us. Come in anyway.",
        "Ah, a customer with empty pockets and a full heart. Welcome all the same.",
        "Hello! No points to trade? Doesn't matter, the fire's warm for free.",
    ],
    broke: [
        "Not a single point, here or there? Go win something, friend, and I'll be waiting.",
        "Empty pockets, empty ledger, empty pages. A clean slate, I'd call it.",
        "I'd sell you something, but you can't pay with smiles. I've tried.",
        "No Showman points, no page points. Come back after a level up or two.",
        "The cat has more points than you right now. And the cat has none.",
        "Window shopping, is it? Fine by me, the windows are free.",
        "You can look, you can touch, but without points you can't take.",
        "I checked twice: nothing on you. Off to the matches and the tables with you!",
        "A merchant without coins sees a customer without points. We're a sad pair today.",
        "Even my mouse brings me crumbs. You bring me nothing! But I like you anyway.",
        "Points don't grow on trees, friend. Well, they do, on skill trees, but you've picked yours bare.",
        "Broke as a bard in winter! Come back when your levels have filled your pockets.",
        "No points at all? Then let's pretend we're haggling. It's good practice.",
        "I'll keep the shelves stocked. You keep playing. Deal?",
    ],
    sellHint: [
        "You've got skill points on you, I can smell them. One for one, friend, best rate in the land.",
        "Those page points are burning a hole in your pocket. I can put them out.",
        "Spare skill points? I take them from either page, no questions asked.",
        "Fancy turning a skill point or two into something shiny?",
        "A skill point in the pocket is worth one Showman point at my counter. Always.",
        "Your skill trees won't mind lending me a point or two. Probably.",
        "I see points you haven't spent. A shame to let them gather dust.",
        "One page point, one Showman point. Even the cat understands that rate.",
    ],
    unspent: [
        "You still have Showman points to spend. The cosmetics won't buy themselves.",
        "Showman points in your purse and no new look? You're breaking my heart.",
        "Spend those Showman points, friend! A frame here, a trail there.",
        "Your Showman points are getting restless. I can hear them jingle.",
        "Unspent Showman points are just sad little sparkles. Let them shine!",
        "You know you can sell them back too, if you've changed your mind.",
        "All those Showman points and the same old look? Live a little!",
        "Look around the Showman tab, friend, there's something there with your name on it.",
    ],
    rich: [
        "Look at you, swimming in skill points! The king himself would be jealous.",
        "A wealthy customer! Let me fetch my good chair.",
        "So many points! Have you been robbing the other merchants?",
        "With a balance like yours, you could buy half my shop. Please do.",
        "My, my. Your pockets are heavier than my anvil.",
        "A rich patron! I'll pretend I'm not excited. I'm very excited.",
        "You carry more points than a tax collector. Welcome, welcome!",
        "Rich and handsome, or at least rich. We can fix the rest here.",
    ],
    quickReturn: [
        "Back already? You've barely left!",
        "Forgot something? Your hat, maybe? Your dignity?",
        "That was quick! Did you miss me or my prices?",
        "You again! The door hasn't even stopped swinging.",
        "In and out and in again. Are you a customer or a draught?",
        "Twice in a minute? Even the cat's suspicious now.",
        "Changed your mind already? That's allowed. Once or twice.",
        "Hello again, again. I'll start charging for the door.",
    ],
    afterTrade: [
        "How are those points treating you? Well, I hope.",
        "Back after our last deal! No refunds on regret, but points I'll always trade back.",
        "Pleasure doing business last time. Shall we do it again?",
        "Last time's trade still warms my ledger. What'll it be today?",
        "A returning trader! I remember your last deal. I remember every deal.",
        "Did you put those points to good use? Show me your new look!",
        "Our last trade was fair and square. That's the only kind I do.",
        "You traded with me before and came back. That's the highest praise a merchant gets.",
    ],
    chatter: [
        "Feel free to look around. Touch anything you like. Well, almost anything.",
        "Everything on these shelves has a story. Poke something and I will tell you one.",
        "Did you know the cat is older than the shop? Neither does the cat.",
        "Some say looks don't matter. Those people never sold anything.",
        "I once traded a frame for a goat. Best deal of my life. The goat disagrees.",
        "Every glitter you wear passed through these old hands first.",
        "Mind the third floorboard, it squeaks secrets.",
        "In my youth I was a showman myself. I juggled. Badly.",
        "The trick to a good look? Confidence. And a nice frame.",
        "That potion on the left? Lemonade. Don't tell anyone.",
        "A good merchant listens more than he talks. I'm a very bad merchant.",
        "They call it a wonder shop because I wonder how it's still standing.",
        "The lantern? Bought it from a wizard. It's just a lantern. Bad wizard.",
        "Business is good, my back is not. Can't have everything.",
        "Ever noticed how a win feels twice as good in a nice title?",
        "My grandfather traded points too. He kept them in a sock. Lost the sock.",
        "If you hear whispering, that's the mirrors. They gossip.",
        "The scales on my counter are honest. I check them every full moon.",
        "Fancy a new emblem? I find emblems make people stand up straighter.",
        "One for one, that's my rule. Wendel never bends the rule.",
        "The rain's good for business. People come in to stay dry and leave looking dashing.",
        "That chest in the corner? Locked since my father's day. Nobody knows the key.",
        "I polish every trophy twice a week. Some of them even sparkle back.",
        "Gamblers and pick'em players, they all end up at my counter eventually.",
        "A frame changes nothing and everything. That's the magic.",
        "Shopkeeping tip: never trust a cat with the ledger.",
        "I've seen champions walk in plain and walk out legendary.",
        "The candles are beeswax. Fancy, I know. Only the best for my customers.",
        "Every look in this shop has a story. Most of them are made up by me.",
        "I don't do discounts. I do one for one. It's already the best price.",
        "You'd be surprised how many Showman points a good title is worth to someone's pride.",
        "Some days I just sit and listen to the fire crackle. Today you're here instead. Better.",
        "If my prices seem fair, it's because they are. Unusual for a merchant, I know.",
        "My shelves hold glitter, glory and a little dust. The dust is free.",
        "Back in my day, levels came slower and points were rarer. Kids these days!",
        "I'd show you my secret stock, but then it wouldn't be secret.",
        "The bell over the door is enchanted. It rings when someone looks good. It rang for you.",
        "Every trade I make, I note it in the big book. It's a very big book.",
        "A wise man once told me: wear your best frame on your worst day.",
        "The ravens outside keep trying to buy shiny things. They never have points.",
        "Do you hear that? That's the sound of a well-run shop. And the cat snoring.",
        "Some customers haggle. I just smile until they stop.",
        "I hum while I count. It keeps the numbers in line.",
        "What sells best? Confidence. Second best? Daily badges.",
    ],
    title: [
        "Ah, {title} graces my shop again! I'll stand up straighter.",
        "Welcome, {title}! The name suits you. Mostly.",
        "{title}! I'd bow, but my back made other plans today.",
        "Make way for {title}! Well, the cat won't, but I will.",
        "They whisper your name in the tavern, {title}. Good things, mostly.",
        "A title like {title} deserves a frame to match, don't you think?",
    ],
    level: [
        "Level {level} already? Time runs faster than my old legs.",
        "Level {level}! I remember when you were barely tall enough for the counter.",
        "At Level {level}, you deserve a look worthy of a legend.",
        "Level {level}, hm? The points must flow like rivers for you.",
        "Every level brings you closer to the top. And closer to my counter.",
    ],
    night: [
        "Still awake? The candles are down to stubs, friend.",
        "Night shopping is my favourite. Fewer customers, more stories.",
        "You should be in bed! But since you're here, let's trade.",
        "The moon's watching us trade. She approves of the rates.",
        "Late again? I'm starting to think you never sleep.",
    ],
    holiday: [
        "{holiday} cheer is the best kind of cheer. Second only to a fair trade.",
        "I decorated for {holiday}. The cat undecorated half of it.",
        "Busy {holiday}, eh? Everyone wants to look their best for it.",
        "On {holiday}, even my old frames look new.",
    ],
    holidaySoon: [
        "Counting the days until {holiday}. The cat is counting the treats.",
        "Everything's ready for {holiday}. Except me. And the cat. So, nothing.",
        "I always dress up before {holiday}. Afterwards it's just laundry.",
        "The decorations for {holiday} are up. The cat has already filed a complaint.",
    ],
    pantheon: [
        "A Pantheon champion in my shop! I'm not worthy. Buy something anyway.",
        "The crown suits you. Very few have worn it through that door.",
        "Even the gods of the Pantheon need a new look now and then.",
    ],
    allOwned: [
        "You own every look I've got! I'll have to invent new ones.",
        "Nothing left on my shelves you don't own. I'm impressed and a bit worried.",
        "You've bought me out! I could sell you the cat, but he's not for sale.",
    ],
    often: [
        "Back again! You'll wear out my doorstep at this rate.",
        "I'm starting to think you live here.",
        "Again? Shall I set a place for you at supper?",
        "You come by so often, the cat thinks you're furniture.",
        "Another visit! You must really like the smell of old wood.",
        "I'll have to give you your own key soon.",
        "Hello again! My ledger has a whole page for your visits today.",
        "You keep coming and I keep smiling. Neither of us is tired yet.",
    ],
    tooOften: [
        "Friend, you've been here more times today than my apprentice!",
        "Again?! I'll start charging rent.",
        "Don't you have matches to watch or bets to place?",
        "This many visits in a day? Are you hiding from someone?",
        "The cat has moved out. He says it's too crowded with you here.",
        "At this point you know the shelves better than I do.",
        "You know, you could just buy everything at once. Saves on boots.",
        "Again. Of course. I'd be worried if you didn't.",
    ],
    obsessed: [
        "Friend, I say this with love: go outside.",
        "I've stopped counting your visits. The ledger ran out of ink.",
        "If you visit once more, I'm naming the shop after you.",
        "At this rate you'll wear a hole through my door. I'll bill you for it.",
        "Even the mirrors are tired of your reflection today.",
        "You've seen every corner, every shelf, every speck of dust. Twice.",
        "Have you considered sleeping? Or eating? Or blinking?",
        "Right. I'm moving the shop. Don't follow me.",
    ],
};

const TODAY_MILESTONES = {
    5: "That's your fifth visit today. Most folks come once a week!",
    10: "Ten visits today! I'm putting up a little plaque for you.",
    15: "Fifteen times today. I've stopped sweeping, you'd just walk the dust back in.",
    25: "Twenty-five visits! The bell over the door is asking for a holiday.",
    50: "Fifty visits in one day. I've seen sieges with less traffic.",
    100: "One hundred visits today! I don't know whether to give you a medal or a doctor.",
};

const TOTAL_MILESTONES = {
    10: "That's your tenth visit to my shop! A regular already.",
    50: "Fifty visits! You've been here more than my own sister.",
    100: "Your hundredth visit! Here, have a free compliment: you look splendid.",
    250: "Two hundred and fifty visits. The floorboards have learned your steps.",
    500: "Five hundred visits! I'm writing you into my will. The cat gets the rest.",
    1000: "A thousand visits! You're not a customer anymore, you're part of the furniture.",
};

const HOLIDAY_LINES = {
    christmas: ["Merry Christmas! I hung a stocking for every customer. Yours has a point in it. Metaphorically.", "Christmas! Snow on the roof, warm cider on the counter, shiny looks on the shelves."],
    newYear: ["Happy New Year! New year, new look, I always say.", "A fresh year! I've opened a fresh ledger just for you."],
    halloween: ["Boo! Ha, got you. Happy Halloween, friend.", "Halloween night! Even the skeletons come in for a better frame."],
    valentine: ["Happy Valentine's Day! Love is in the air. So is candle smoke.", "Valentine's Day! Buy a look someone will fall for."],
    easter: ["Happy Easter! I hid an egg somewhere in the shop. The cat found it first.", "Easter greetings! Spring is here and so are the pastel colours."],
    aprilFools: ["Everything's free today! April Fools. It's still one for one.", "Happy April Fools' Day! The cat is now the shopkeeper. Just kidding. Or am I?"],
    stPatrick: ["Happy St. Patrick's Day! Green suits you, friend.", "St. Patrick's Day! I'm told there's gold at the end of a rainbow. I'd rather have points."],
    lunarNewYear: ["Happy Lunar New Year! Lanterns everywhere, and mine's the oldest.", "A prosperous Lunar New Year to you! May your points multiply."],
    sakura: ["Hanami time! We look at flowers, drink tea and do absolutely nothing useful. Splendid.", "The sakura is out! I swept the petals off the doorstep. Twice. They're winning."],
    midsummer: ["Happy Midsummer! The longest day, the longest queue. Well, just you.", "Midsummer! Flowers in the windows and sunshine on the shelves."],
};

const HOLIDAY_SOON_LINES = {
    christmas: ["I'm hanging the stockings already. No peeking until Christmas!", "The cider is warming up and so am I. Christmas is coming!"],
    newYear: [
        "The old year is packing its bags. I put out a snack for its journey. The cat ate it.",
        "Only a few pages left in this year's ledger! Let's fill them with something shiny.",
        "New year, new look, they say. Why wait? Start with the look.",
        "I'm saving my New Year's wishes for midnight. Saying them early brings bad luck. And bad trades.",
        "The bubbly is chilling, the streamers are up. Now we wait.",
    ],
    halloween: ["Did you hear that creak? That's just me practising for Halloween.", "I'm carving pumpkins for Halloween. The cat wants one as a bed."],
    valentine: ["Valentine's Day is coming! There's still time to pick a look someone will fall for.", "I'm writing cards for Valentine's Day. The cat gets one. So does my favourite customer."],
    easter: ["I'm painting eggs for Easter. The cat has blue paws now. Don't ask.", "Easter is near! I'm still looking for a good place to hide the eggs."],
    aprilFools: ["April Fools' Day is coming. Don't believe a word I say. Starting soon.", "I'm preparing my jokes for April Fools' Day. The cat has already heard them all."],
    stPatrick: ["St. Patrick's Day is near! I'm polishing everything green I own.", "I'm looking for a four-leaf clover for St. Patrick's Day. So far: three leaves and a snail."],
    lunarNewYear: ["The lanterns are going up for the Lunar New Year. Mind your head!", "I'm sweeping out the old luck before the Lunar New Year. Lift your feet, please."],
    midsummer: ["The days are getting longer and so is my to-do list. Midsummer is coming!", "I'm weaving flower wreaths for Midsummer. The cat keeps eating the daisies."],
};

const HOLIDAY_EVE_LINES = {
    newYear: [
        "The last day of the year! Drop by at midnight tonight. I hear the whole town is throwing a party.",
        "One more sunset and this year is history. Any last trades?",
        "I'm staying up until midnight tonight. Biscuit says he will too. He's already asleep.",
    ],
};

const POOL_WEIGHTS = { chatter: 5, sellHint: 3, unspent: 3, rich: 2, title: 2, level: 1.5, night: 2, holiday: 2, pantheon: 1, allOwned: 2 };

const timeOfDay = (hour) => (hour >= 5 && hour < 12 ? "greetMorning" : hour >= 12 && hour < 18 ? "greetAfternoon" : hour >= 18 && hour < 23 ? "greetEvening" : "greetNight");

const fill = (text, ctx) =>
    keep(
        tr(text)
            .replaceAll("{holiday}", tr(ctx.holiday ?? "the holidays"))
            .replaceAll("{title}", tr(ctx.title ?? "friend"))
            .replaceAll("{level}", tr(ctx.level.toLocaleString("en-US"))),
    );

const pickFrom = (pool, recent, rng) => {
    const entries = (L[pool] ?? []).map((text, i) => ({ id: `${pool}:${i}`, text }));
    if (!entries.length) return null;
    const fresh = entries.filter((entry) => !recent.includes(entry.id));
    if (fresh.length) return fresh[Math.floor(rng() * fresh.length)];
    return [...entries].sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id))[0];
};

const weighted = (options, rng) => {
    const total = options.reduce((sum, [, weight]) => sum + weight, 0);
    let roll = rng() * total;
    for (const [pool, weight] of options) {
        roll -= weight;
        if (roll <= 0) return pool;
    }
    return options[options.length - 1][0];
};

export const shopContextOf = (state, { now = Date.now(), dayKey, holiday = null, holidayId = null, daysToHoliday = 0 } = {}) => {
    const showman = showmanOf(state);
    const special = pointsOf(state).free;
    const gambling = gPointsOf(state).free;
    const own = showmanPointsOf(state).free;
    const shop = showman.shop;
    const today = shop.day === dayKey ? shop.today : 0;
    return {
        now,
        dayKey,
        hour: new Date(now).getHours(),
        visit: today + 1,
        total: (shop.total || 0) + 1,
        first: !shop.total,
        away: shop.lastAt ? now - shop.lastAt : 0,
        special,
        gambling,
        own,
        broke: own <= 0 && special <= 0 && gambling <= 0,
        holiday,
        holidayId,
        daysToHoliday,
        title: titleNameOf(state),
        level: levelInfo(state?.xp ?? 0).level,
        pantheon: !!state?.pantheon,
        canSpend: own > 0 && COSMETICS.some((item) => cosmeticStatus(state, item.category, item.key).canBuy),
        allOwned: COSMETICS.every((item) => cosmeticStatus(state, item.category, item.key).owned),
        traded: !!shop.traded,
        trades: shop.trades || 0,
        recent: shop.recent,
    };
};

export const chooseLine = (ctx, rng = Math.random) => {
    const special = (id, text) => ({ id, text: fill(text, ctx) });
    const take = (pool) => {
        const entry = pickFrom(pool, ctx.recent, rng);
        return entry ? { id: entry.id, text: fill(entry.text, ctx) } : null;
    };
    const isSoon = ctx.daysToHoliday > 0;
    const ownLine = () => {
        const [mark, own] = !isSoon ? ["h", HOLIDAY_LINES[ctx.holidayId]] : ctx.daysToHoliday === 1 && HOLIDAY_EVE_LINES[ctx.holidayId] ? ["e", HOLIDAY_EVE_LINES[ctx.holidayId]] : HOLIDAY_SOON_LINES[ctx.holidayId] ? ["s", HOLIDAY_SOON_LINES[ctx.holidayId]] : ["h", HOLIDAY_LINES[ctx.holidayId]];
        const fresh = (own ?? []).map((text, i) => ({ id: `${mark}-${ctx.holidayId}:${i}`, text })).filter((entry) => !ctx.recent.includes(entry.id));
        if (!fresh.length) return null;
        const entry = fresh[Math.floor(rng() * fresh.length)];
        return special(entry.id, entry.text);
    };
    if (ctx.first) return take("intro");
    if (ctx.visit === 1) {
        if (ctx.broke) return take("greetBroke");
        if (ctx.away >= 7 * 86400000) return take("greetBack");
        if (ctx.holidayId && rng() < 0.6) {
            const own = rng() < 0.6 ? ownLine() : null;
            return own ?? take(isSoon ? "greetHolidaySoon" : "greetHoliday");
        }
        return take(timeOfDay(ctx.hour));
    }
    if (TOTAL_MILESTONES[ctx.total]) return special(`total:${ctx.total}`, TOTAL_MILESTONES[ctx.total]);
    if (TODAY_MILESTONES[ctx.visit]) return special(`today:${ctx.visit}`, TODAY_MILESTONES[ctx.visit]);
    if (ctx.broke) return take("broke");
    if (ctx.visit >= 20 && rng() < 0.75) return take("obsessed");
    if (ctx.visit >= 10 && rng() < 0.65) return take("tooOften");
    if (ctx.visit >= 6 && rng() < 0.5) return take("often");
    if (ctx.away > 0 && ctx.away < 45000 && rng() < 0.6) return take("quickReturn");
    if (ctx.traded && rng() < 0.45) return take("afterTrade");
    const options = [["chatter", POOL_WEIGHTS.chatter]];
    if (ctx.own <= 0 && ctx.special + ctx.gambling > 0) options.push(["sellHint", POOL_WEIGHTS.sellHint]);
    if (ctx.canSpend) options.push(["unspent", POOL_WEIGHTS.unspent]);
    if (ctx.special + ctx.gambling + ctx.own >= 100) options.push(["rich", POOL_WEIGHTS.rich]);
    if (ctx.title) options.push(["title", POOL_WEIGHTS.title]);
    if (ctx.level >= 10) options.push(["level", POOL_WEIGHTS.level]);
    if (ctx.hour >= 23 || ctx.hour < 5) options.push(["night", POOL_WEIGHTS.night]);
    if (ctx.holiday) options.push([isSoon ? "holidaySoon" : "holiday", POOL_WEIGHTS.holiday]);
    if (ctx.pantheon) options.push(["pantheon", POOL_WEIGHTS.pantheon]);
    if (ctx.allOwned) options.push(["allOwned", POOL_WEIGHTS.allOwned]);
    const pool = weighted(options, rng);
    if (pool === "holidaySoon" && rng() < 0.6) return ownLine() ?? take(pool);
    return take(pool);
};

export const RECENT_LINES = 60;

export const recordVisit = (state, ctx, line) => {
    const showman = showmanOf(state);
    const shop = showman.shop;
    const recent = [line.id, ...shop.recent.filter((id) => id !== line.id)].slice(0, RECENT_LINES);
    return {
        ...state,
        showman: {
            ...showman,
            shop: {
                ...shop,
                day: ctx.dayKey,
                today: ctx.visit,
                total: ctx.total,
                days: (shop.days || (shop.total ? 1 : 0)) + (shop.day !== ctx.dayKey ? 1 : 0),
                lastAt: ctx.now,
                firstAt: shop.firstAt || ctx.now,
                recent,
                traded: (shop.trades || 0) > ctx.trades,
                line: { id: line.id, text: line.text, at: ctx.now },
            },
        },
    };
};

export const SHOP_LINE_COUNT = Object.values(L).reduce((sum, pool) => sum + pool.length, 0) + Object.keys(TODAY_MILESTONES).length + Object.keys(TOTAL_MILESTONES).length + [HOLIDAY_LINES, HOLIDAY_SOON_LINES, HOLIDAY_EVE_LINES].flatMap(Object.values).reduce((sum, pool) => sum + pool.length, 0);
