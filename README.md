# You like gambling?

A browser site about luck, multipliers and intuition, with two games:

- **Special Mode**, the main game: a tournament simulator with 64 teams, dozens of tournament formats, Seasons, a Leaderboard and a Hall of Fame, where you try to guess who wins.
- **The Gambling Page**, the classic game: you start with a handful of points, place bets and hope the random multiplier is on your side, until you either reach your goal or run out of points or bets.

## Pages

| Route                | Page         | What it is                                                                                                                                                       |
| -------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                  | Home         | The question "You like gambling?": **Yep!** leads to Special Mode, **Yep, the classic way!** leads to the Gambling Page and **Nah, I'd pass** leads to the exit. |
| `/special-mode`      | Special Mode | The main game: the tournament simulator.                                                                                                                         |
| `/special-mode-info` | Info Page    | A complete, illustrated guide to Special Mode, split into tabs.                                                                                                  |
| `/gambling`          | Gambling     | The classic game: pick a mode and a difficulty, then gamble your points.                                                                                         |
| `/get-out`           | Get Out      | Where you end up if you don't like gambling.                                                                                                                     |

The two games link to each other: the Special Mode start page has a **Gambling Page** button, and so does the Special Mode header on every other screen, while the Gambling Page has its way back to Special Mode in its header and in its mode picker.

---

## Special Mode

Special Mode is the heart of the site. There are no points to gamble and no goal to reach: you follow **64 teams**, each with its own color, country and home city, through a long chain of esports-style tournaments, and you try to predict who wins.

### Matches

Every match is played with the same multiplier duels as the [Gambling Page](#the-gambling-page)'s Extended mode, shown in a TV-style broadcast HUD:

- **Mini-rounds, rounds, sets**: both teams roll a multiplier, and the higher one takes the mini-round. Mini-rounds decide rounds, rounds decide sets, sets decide the series. Series run from Best of 1 up to Best of 9.
- **Overtime**: a tied set goes into Overtime blocks. If it is still tied after Quadruple Overtime, every Extended Round is compared on a screen in the style of the tournament, and if even that is level, the set goes to penalties.
- **Team stats**: every team has stats such as Clutch Factor, Composure, Big-Stage Pedigree, Overtime Stamina, Upset Pedigree, Bounce-Back and Anti-Tilt. They grow and shrink with results and quietly affect the multipliers in the right moments.
- **Momentum**: a team on a run of rounds gets a visible streak in the HUD.
- **What a team brings into a match**: its rhythm in the tournament, tired legs from the last matches, its form, the home crowd, an old score to settle or a new roster. Small badges in the match modal show it (and in a finished one, arrows show what the match changed), the stats of the team make it stronger or weaker, and the winning chances already include it.
- **Condition during a series**: teams feel what happens to them. They can tilt or get fired up after a lost set, relax after an easy one, get tired in a long series and shake when they are one round away from winning. Small badges show it in every HUD and in the Detailed Match Results.

You can play every round yourself, simulate a whole series, or quick-simulate entire stages. A series you've just opened can be recalled before its first mini-round, and every match that is already drawn can be opened to look at its odds and stats, while only the current one can be started.

### Pick'em

Before each match you pick the team you believe in. Correct picks earn **Pick'em points**, and every tournament sets how many you need. Reach that number and you win the tournament's Pick'em challenge. Level perks add tools such as Pick'em Insurance and match bonuses (Sweep, Comeback, Decider, Upset, Long Shot and more).

### Tournaments

All of these run on the same match engine, but each has its own format, its own broadcast HUD, its own trophy and medals and its own look: the intro screen, the background, the match cards, the match window and the Detailed Match Results all follow the style of the tournament, while the layout stays the same everywhere.

- **The Official**: the biggest event, a Swiss Stage over three stages followed by Playoffs. It is played by the top 32 teams of the Leaderboard, while the other 32 play the **Official Skylines**, a tower to climb floor by floor up to the Rooftop. Every Official after the first one is hosted by one of seven rotating **hosts** (PEM, PGX, Premier, Elite, Stormdraft, Lotus, Faceoff), each with its own trophy and HUD.
- **PEM Small Tournament** and **PEM Big Tournament**: each comes with a Qualifier and its own side event (Champions Series Tour, Elite Competition League).
- **Global Pro League**, with the Global Challenger Cup and its Open Qualifier.
- **Premier Bounty Series**: seeds and bounties that teams steal from each other.
- **PGX** (Candidate Masters, International Masters and Grandmasters), **Elite Star Series** (Ladder Qualifier, Challenger and the main event) and the **Stormdraft World Championship** with its Storm Chase.
- **Esports World Cup**: an Open Qualifier and the main event, where every team carries a Key and three Keys are sealed into the trophy.
- **Premier circuit**: Season Groups, Season Showdown, Season Final and the Premier World Final.
- **Rotating events**:
  - Fivefold Masters and Nightfall Masters, the twins of the PEM tournaments.
  - Stormdraft Clash, Northlight Masters (three lives per team) and the Lotus Asia Championship.
  - Faceoff Elo Clash, Compass Crown (King of the Hill), Fortune Cup (redrawn every round, with a Lucky Loser) and Clutch Island (survival pods over three days).

### Holidays

The site follows the real calendar. Winter, spring, summer and autumn each have their own colors and decorations, and ten holidays take over around their dates: New Year, Valentine's Day, Lunar New Year, St. Patrick's Day, April Fools' Day, Easter, the Sakura Festival, Midsummer, Halloween and Christmas.

- **Piles**: snow, leaves, petals, eggs, hearts and confetti fall with real physics and pile up at the bottom of the screen. Drag through the snow to roll snowballs and stack three into a snowman (leaves work too in autumn and during Halloween), or brush the pile away. Smash a ball against something and it falls apart into everything it was made of. A shovel, rake or broom stands in the pile to clean it up by hand, and a setting decides whether piles survive a reload.
- **Events**: every holiday adds a small twist to the rolls of a series, which is fair to both sides, and three quests for XP and a stamp.
- **Main day**: a bonus on all XP for the whole day, on the Special Mode and the Gambling Page alike, and a one-day quest with a stamp of its own.
- **On both pages**: the event shows up on the Gambling Page too, with a twist of its own for bets and Extended series, which helps you as often as the House. The quests for twists and days played count on both pages, the other quests belong to the Special Mode.
- **New Year Hat**: a free Showman cosmetic for the level button and the big level emblem, worn over any frame or emblem from December 1 to January 10. Biscuit, the cat in Wendel's Wonders, wears one too.
- **Holiday album**: keeps the stamps of every year, with empty outlines for the years you played in but didn't finish.
- **Sakura Festival** (April 29 to May 10): your own sakura tree blooms with your quest progress. Every year grows a different kind, the album keeps all of them, and in the evening the lanterns light up.

The look and the events can each be turned off in the Settings.

### Seasons

Tournaments are grouped into **Seasons**: a row of events in which no tournament is played twice, with the **Official** as the finale. The Season screen shows the full schedule with host cities, which teams are invited, and a live race for **Season Champion**.

### Leaderboard, Hall of Fame and more

- **Logo collection**: all 64 teams have their own logo. Pick the right winner of a Grand Final, and the logo of the champion joins the Logos tab of your Level screen. All 64 logos together have a prize: 64,000 XP and an exclusive set of looks. Its level emblem, the Hall of Banners, shows the banners of eight teams of your choice.
- **Leaderboard**: placement points from every tournament, with trophies and medals per team. It can be sorted and split by divider, and it opens each team's profile.
- **Team profiles and match history**: recent form, head-to-head records, points over time, and every match a team ever played.
- **Detailed Match Results**: a round-by-round replay of any finished match in its original HUD, mini-round by mini-round.
- **Hall of Fame**: a card for every finished tournament with a full summary of its stages, its podium and your Pick'em result.
- **Trophy room**: a hall for every team to walk through, with its best trophy on a pedestal, glass cabinets and medal boards. Forgotten trophies collect dust and cobwebs, until you clean them.
- **World map**: every team's country and headquarters, and the host city of every tournament.
- **Levels, XP, Tasks and Achievements**: your own progress as a player, with a skill tree that unlocks along the way. The level and the daily streak are shared with the Gambling Page, while achievements, tasks, stats, settings and the skill tree are kept apart for each game (see [Shared progress](#shared-progress)).
- **Account and settings**: one window on every page, with tabs for your account and cloud saves, the general settings and the settings of each game: smooth scrolling, Escape to close windows, simulation speed and modes, faster Extended Rounds, commentary toasts and more.
- **Phones, tablets and laptops**: every page, bracket and HUD adapts to the screen, in portrait and landscape. When the header runs out of space, its buttons move into a burger menu. On a touch screen, tap or hold something to see its tooltip.
- **Tab titles**: the browser tab tells you where you are and what is going on: the page, the tournament and its phase, the match you opened, the score of a series or the points of your Gambling Page run.

Everything is stored in the browser: the running tournament in `localStorage`, the Hall of Fame in IndexedDB. If `localStorage` ever gets full, the running tournament moves to IndexedDB by itself, so no save is lost.

If you want, you can also log in and keep your progress in the cloud, or download it as a file (see [Accounts and saves](#accounts-and-saves)).

### The Info Page

`/special-mode-info` explains all of this in detail, with hundreds of screenshots. It has one tab for the Official and the general mechanics, one for Seasons, and one for every tournament family.

---

## The Gambling Page

### Picking a mode

Before the first bet, you pick a mode and a difficulty on one screen: the modes sit on the left, the difficulty cards in the middle, and a run ticket on the right shows all the numbers of the difficulty you pick or hover over, together with your own record on it, above the button that starts the run. A briefing then shows your starting points, the goal and how many times over you need to multiply your points, next to the rules of the run.

- **Standard**: the classic game. Bet any amount of your points, get a multiplier, repeat.
- **Extended**: the same difficulties, but every game is played as a **series** of sets instead of single bets.
- **Daily Challenge**: one Standard run a day. The difficulty, start, goal, first twist and every roll come from the date, so the day plays the same for everyone, and you only get one try.

Only Easy and Normal are open at first. The harder difficulties unlock with your level (Tricky at Level 3, Advanced at 6, Hard at 10, Brutal at 15, Insane at 20, Impossible at 30, Tuff Luck at 40, LUCK GOD at 50, Eternal Madness at 60), or earlier once you win a run on the difficulty right below.

### Difficulties

Every difficulty sets how many points you start with, how many you need, and how good or bad your multipliers can get. The higher ones add jackpots, and their multipliers can even drop below zero, so a bet can cost you more than you put in.

| Difficulty      | Start     | Goal                   | Multiplier   | Jackpot      | Super Jackpot  | Streak cap | Extended series | Skills |
| --------------- | --------- | ---------------------- | ------------ | ------------ | -------------- | ---------- | --------------- | ------ |
| Easy            | 500–1,000 | 5,000–10,000           | 0x–2.80x     | –            | –              | +1.0x      | Bo1             | 60%    |
| Normal          | 400–800   | 9,000–15,000           | 0x–2.75x     | –            | –              | +1.0x      | Bo1             | 50%    |
| Tricky          | 300–700   | 12,000–20,000          | 0x–2.60x     | –            | –              | +1.2x      | Bo1             | 42%    |
| Advanced        | 200–600   | 15,000–25,000          | 0x–2.50x     | 0.15%, 4–10x | –              | +1.4x      | Bo1             | 36%    |
| Hard            | 100–400   | 15,000–30,000          | −0.05x–2.40x | 0.3%, 4–10x  | –              | +1.6x      | Bo3             | 31%    |
| Brutal          | 100–300   | 20,000–45,000          | −0.10x–2.30x | 0.4%, 5–11x  | –              | +1.8x      | Bo3             | 27%    |
| Insane          | 100–250   | 25,000–50,000          | −0.20x–2.20x | 0.4%, 6–12x  | –              | +1.8x      | Bo3             | 24%    |
| Impossible      | 80–200    | 40,000–75,000          | −0.30x–2.20x | 0.5%, 10–18x | 0.1%, 20–40x   | +1.9x      | Bo5             | 22%    |
| Tuff Luck       | 50–150    | 50,000–100,000         | −0.40x–2.20x | 0.5%, 8–20x  | 0.15%, 20–70x  | +2.0x      | Bo5             | 20%    |
| LUCK GOD        | 25        | 75,000–500,000         | −0.50x–2.50x | 0.6%, 5–25x  | 0.3%, 30–100x  | +2.0x      | Bo7             | 18%    |
| Eternal Madness | 25–100    | 500,000 and far beyond | −0.50x–2.50x | 1%, 10–50x   | 0.5%, 100–200x | none       | Bo9             | 15%    |

Multipliers don't fall evenly in their range: they follow a bell curve that sits close to 1.00x, a bit higher on the easy difficulties and lower on the hard ones, so no difficulty is free and going all-in can always wipe you out. From Insane upwards, the middle of that curve wobbles with every bet, which makes the hard difficulties feel unpredictable. The start and the goal are rolled from their ranges when a game begins.

Every run also has a **bet limit**: 60 bets plus 8 more for every time the goal doubles your starting points (both as rolled, before skills), rounded to 5. That makes about 85 bets on Easy, 110 on Hard, 170 on LUCK GOD and 560 on Eternal Madness. The run ticket shows the limit, and the Bets chip on the board counts toward it, with the limit turning red for the last 10 bets. Starting an Extended series uses 1 bet of the limit, while its rolls don't count as bets. A run that was already going before the bet limit keeps playing without one, and with the old Safe risk, and a run that was already going before series counted keeps its series free.

Your Gambling skills work at the **strength** of the difficulty, from 60% of their value on Easy down to 15% on Eternal Madness (see the Skills column). The XP and twist skills and the number of refunds always work in full. A negative multiplier is meant to end a run, so Lifeline only saves you from one with a chance as high as that strength (31% on Hard, 15% on Eternal Madness), while it always saves you from a roll of 0x or more. The run ticket and the briefing show that strength, and the effects of every roll show the real, weakened numbers. A run that was already going before this rule keeps playing by the old rules.

### The board

During a run, the page stays in one fixed two-column layout that fits on the screen, so nothing jumps around while you play:

- **On the left**: your points, the goal with a progress bar and a marker for the most points you've had, and a live points graph of the whole run, with the goal as a dashed line. The graph switches to a log scale when the goal is far beyond your points.
- **On the right**: the result panel, where every roll shows your bet and, in big, the final multiplier that pays out. When skills, twists, the risk or a streak bonus changed it, the raw multiplier you rolled shows up small right next to it, with every bonus listed below. When a skill rescues a bet (Lifeline keeps you alive, Streak Shield keeps your streak, or your skill bonuses turn a losing roll into a win or stop a wipe-out), a **Skill save** card in the colour of its branch pops up in the corner of the panel. Below it sit the bet bar (type a bet, or use Clear, Half and Max) and the risk, boosters and twists.

The Gambling tab of the settings has a **Gambling Key** of their own, apart from the Special Mode one. Its press clicks the Gamble button, also while the bet box is focused, unless the box needs that key (a digit or Enter). Holding it keeps rolling only during an Extended series, while every normal bet takes its own press. The key can also press Start Game and close the result of a series, and it can show up as a small badge on the Gamble button.

### Risk, boosters and twists

Under the bet bar, every run has three more tools:

- **Risk**: Safe, Normal or Wild, chosen for every bet. Safe pulls the multiplier about halfway toward 1.00x, turns jackpots off and leaves out the big-bet bonuses (Heavy Hitter, All or Nothing and High Roller). Wild pushes it away from 1.00x (losses more than wins) and makes jackpots 1.5 times as likely.
- **Boosters**, bought with your points for the next bet. Every run shows the three boosters of your loadout, in its order. **Shield** (halves a loss), **Re-roll** (rolls twice and keeps the better multiplier) and **Double Down** (doubles the change, win or lose) are yours from the start, and seven more are bought once on the Booster shelf in Wendel's Wonders with Gambling Page skill points: **Parachute** (the roll can't go below 0.50x; Level 10, 5 points), **Streak Guard** (a loss keeps your win streak and its bonus; Level 20, 10 points), **Kindling** (a win adds 3 wins to your streak; Level 35, 20 points), **Magnet** (3× the Jackpot and Super Jackpot chance; Level 50, 40 points), **Steady Aim** (rolls three times and keeps the middle one; Level 100, 80 points), **Extra Time** (5 more bets for this run, right away; Level 250, 150 points) and **Mulligan** (a loss gives every lost point back; Level 1000, 400 points). Each costs a share of your points that grows with every buy, and the new ones are priced by what they are worth on that difficulty, risk and streak, so even bought every time they never make a run easier to win than playing without them. Only one can be armed at a time (and the risk stays locked while it is), after using one the next can be bought 3 bets later, and a booster that can't help right now (Streak Guard without a streak, Magnet without Jackpots) stays shut.
- **Booster loadout**: the Boosters button in the run picker opens your three booster slots and all your boosters. Drag a booster onto a slot (or click it and then a slot) to swap it in. Every run uses this loadout, the Daily Challenge too.
- **Twists**: every 15 bets, you pick 1 of 3 twists that last until the run ends, up to 3 per run, like Hot Hands (the win streak bonus starts at 4 wins), Glass Cannon, Thick Skin, Cashback, Jackpot Fever or Big Stage (won series pay 25% more). The twist choice opens a moment after the bet that unlocked it, so you see that bet first. Under every result, each risk, twist and skill shows how much it changed the multiplier, like Glass Cannon −0.20x on a loss.

### Win streaks and jackpots

- After **5 wins in a row**, every next win adds **+0.20x** to your multiplier: +0.20x at 5 wins, +1.00x at 9 wins, and so on, up to the cap of your difficulty. The losing bet that ends a streak gets the bonus one last time, but it wins back at most half of what the bet would lose, and a roll of 0x or less gets nothing. When Streak Guard or a Streak Shield keeps the streak alive, the bet gets the whole bonus.
- In Extended mode, a **won series** adds 1 win to the streak, while a **lost series** ends it and counts as one loss in a row. Streak Guard and Streak Shield only save a streak from a losing bet.
- A **Jackpot** or **Super Jackpot** replaces the normal multiplier with a huge one, and it gets its own celebration: a Jackpot bounces in its golden number with a light sweep, gold rings and a shower of coins, while a Super Jackpot slams in a rainbow number with a white flash, a shake, spinning rainbow rays, shockwaves and confetti across the whole screen.

### Winning and losing

You win once your points reach the goal and lose when they hit zero or your bets run out. The final bet plays out first, then a Goal reached!, Busted! or Out of bets! card shows the result before the game-over screen sums up your whole run, with the result and its buttons on the left. Above the buttons, a line reacts to the run (a near miss, a quick wipe-out, running out of bets, a comeback, a lightning-fast win, a jackpot, a Daily Challenge…) or to the difficulty, and a tip points to what to try next. Its stats are: best and worst multiplier, number of bets, points earned and lost, jackpots, biggest win, longest win and loss streaks, the highest number of points you ever had and the points graph. If you leave that screen alone, the game restarts by itself after a while. Restarting a run before it ends takes back everything that run earned (XP, achievements, task progress, Gambling stats and the day it counted for the daily streak), while anything else done in the meantime, like skills bought or Special Mode games, stays.

### Hall of Fame

Every finished run, won or lost, lands in the Gambling **Hall of Fame**, which opens from the picker, the board and the game-over screen. It shows your totals (runs, wins, the hardest difficulty you've cleared, your highest points), your record on every difficulty, and a card for every run with its points graph. The cards can be filtered by result, mode (including Daily) and difficulty, and a click on one opens all the stats of that run. The runs are stored in the browser's IndexedDB, so there's room for as many of them as you like; runs saved by older versions in `localStorage` are moved over by themselves the first time the page loads.

### Extended mode: series

In Extended mode, you place bets as in Standard, and every 10 bets you can also play a whole series against the House, from a Best of 1 on the easy difficulties up to a Best of 9 on Eternal Madness. You type your **stake** into the bet box (50 points up to all of them) and press "Wanna more at once?". The dock shows how many bets are left before the next series, and there is no limit on how many series a run can have:

- The series plays on its own green-felt table against **the House**. Above it, the series dock lists what every final score pays and dims the scores you can no longer reach. The table shows the rounds, the won rolls of the current round, the sets as chips, set or series point, every roll in the middle and a race bar toward the rounds that take the set. When a score reaches the rounds that take the set, it lights up with rings and sparks, and the score that wins the series sends poker chips flying.
- Each gamble is a **mini-round**: a multiplier above 1.00x takes it. Every mini-round is a fair coin flip, and only your Showdown skills tip it a tiny bit your way. Series rolls aren't bets: they don't count toward your bets, hit rate, multipliers or streaks, but the result of the whole series counts as one win or loss for your streaks. Only starting the series takes 1 bet from the run's bet limit.
- The first to win 5 mini-rounds takes the **round**, and the first to win 13 rounds takes the **set**. At 12-12, the set goes into **overtime**.
- When the series ends, only your stake is at play: the final score decides which share of it you win or lose. A clean win doubles it, a clean loss costs all of it, and the closer scores pay and cost the same shares both ways (a 2-1 gives +60% and a 1-2 costs 60%, a 5-4 gives +35% and a 4-5 costs 35%). Only a house edge, from none on Easy to 12% on Eternal Madness, takes a cut of the wins, so on Hard a 2-0 gives **+95%** and a 2-1 **+57%**.

Your game, statistics, series and Hall of Fame are saved in the browser, so a reload doesn't cost you anything: the last result stays on the board with its multiplier, bonuses and skill saves, a series goes on from the exact roll it stopped at, and a set, Overtime or series end that was still playing out is finished first.

---

## Shared progress

Both games share one **level**, one pool of **XP**, the **daily streak**, the Showman cosmetics and The Pantheon. The level button and the account button sit in the top-right corner of both pages.

- **Daily streak**: a day counts after the first Special Mode series or, on the Gambling Page, after a finished game, a finished Extended series or 10 bets. Whichever comes first gives the Daily warm-up XP.
- **Split per game**: the Achievements, Tasks and Stats tabs only show what belongs to the page you are on, and each game has its own tab in the settings.
- **Two skill trees**: a switcher in the Level tab picks the Special Mode tree or the Gambling tree, and every level up gives its skill points to both. Gambling skills cost 44% fewer points than Special Mode ones, since the same points also buy the boosters on the Booster shelf, so the whole Gambling tree and every booster fit into the points of Level 10000.
- **Showman tab and Wendel's Wonders**: the 203 cosmetics live in their own Showman tab, shared by both pages, and cost Showman points instead of skill points. Each of them has a Preview button, which shows it in action before you buy it. Showman points only come from Wendel's Wonders, a medieval shop with an animated shopkeeper, Old Wendel, who sells them for Special Mode or Gambling Page skill points and buys them back for either, always one for one. His Booster shelf sells the new Gambling Page boosters for Gambling Page skill points. He says a new line on every visit: a greeting on the first visit of the day, small talk, comments on your level and points, and lines for visiting too often or having no points at all. Almost everything in the shop can be clicked, and Old Wendel has lines about each thing, speaks up when you linger (and dozes off if you stay long enough), and the shop hides 12 little secrets with small prizes of XP or Showman points. The valley outside the shop window changes with the season, and with the seasonal and holiday look turned on, Old Wendel decorates the shop for the current holiday or season (garlands, a counter piece, and extras like stockings at Christmas, lanterns at Lunar New Year or a sakura bonsai during the Sakura Festival). There's also an old locked chest in the corner, and Old Wendel might tell you about it if you keep asking.
- **Gambling XP**: every 10 bets worth at least 10% of your points, every 5 bets or series won in a row, Jackpots and Super Jackpots, all-in wins (once per run, not on Safe), won Extended series, every finished run (a won one gives 120 XP on Easy up to 3,500 XP on Eternal Madness, a lost one a small share that shrinks for runs shorter than 20 bets, and every further win on the same difficulty on the same day gives less: 60%, then 40%, 25% and 15%), the first win on a difficulty (150 XP on Easy up to 3,000 XP on Eternal Madness), comeback runs (half the run XP) and the Daily Challenge with its daily wins in a row.
- **Gambling achievements**: Runs, Bets, Series, Risk, Boosters & Twists and Daily Challenge, built around the risk dial, the boosters, the twists and the Daily. They count toward The Pantheon, so a Pantheon from before them waits until they are maxed too, and earning it again doesn't pay its XP twice.
- **Gambling tasks**: daily, weekly, monthly and crazy tasks of their own, with their own re-rolls.
- **Gambling stats**: runs, every difficulty, bets, multipliers, Jackpots, series, risk, boosters, twists, the Daily Challenge and the Gambling tasks.
- **The Gambling tree**: six branches with keystones to choose from (one per branch), growing up to Level 10000 like the Special Mode tree. Bankroll (more starting points, lower goals, Interest on wins, a Lifeline, money back on losses, refunds of your last lost bet), Fortune (Jackpot and Super Jackpot chances, a higher and faster win streak bonus, a Streak Shield, softer losses), Daredevil (bigger Wild and Safe wins, smaller losses, extra multiplier on big bets and all-ins, but not on Safe), Showdown (bigger series wins and sweeps, cheaper series losses, an edge on series, Overtime and decider rolls), Tactician (cheaper and stronger boosters, shorter waits, more and bigger twist offers, a 4th twist, Director's Cut) and Bookkeeper (more Gambling XP from bets, runs, Jackpots, series and tasks, re-rolls, a 4th daily task). Its skills work in every run except the Daily Challenge.
- **Refunds**: the Refund skill puts a Refund button on the result panel, which gives back a share of the points your last bet lost, a limited number of times per run. Return Policy adds more refunds per run. The Bulk Refund keystone lets you pick any of your last 10 lost bets at once and doubles the refunds per run, but every 2nd refunded bet also uses up 1 more bet of the run's limit. A bet that ended the run can't be refunded.

---

## Accounts and saves

The website works without an account: everything stays in the browser. The Account tab (the round button in the top-right corner, then "Account & Settings") adds two ways to keep it safe or to take it to another device.

- **Cloud save**: log in, then use **Save to cloud** and **Load from cloud**. The cloud keeps the current save and the three before it. Only the parts that changed are uploaded. **Save automatically** (on by default) does it after every finished tournament and run and every 5 minutes while you play; it never loads anything by itself. If the save in the cloud comes from another device or is further than yours, both are shown next to each other before anything is replaced.
- **Save file**: **Download my save** puts everything into one compressed file, and **Load a save file** opens it again. No account needed.
- **Undo**: every load first backs up the save you have. If something goes wrong on the way (a full disk, a closed tab), the old save comes back or the loading continues on the next visit, so a save is never left half replaced.

A save holds both games, both Halls of Fame, the Seasons, your level and your settings. **Delete my account** removes the account, its logins, its profile with the uploaded pictures and all its cloud saves at once, while the progress in the browser stays. The `/privacy` page explains what is stored for an account.

### Ways to log in

- **Google**, **Discord**, a **passkey** (added to an account you already have) or a **username and password** without any email. The Account tab connects several of them to the same account, and the last one can't be removed.
- **Password check**: while you type, a strength meter looks for common passwords, words, names, dates, keyboard patterns and simple letter swaps, and says what would make the password better. The server repeats the same check, so a weak password is never saved.
- **Recovery code**: shown once after creating the account. With it, a forgotten password can be replaced through a one-time link, which works for 15 minutes. Afterwards there is a new code.
- **Email**: optional, and confirmed with a code before it's used. If the password is forgotten, the website sends an 8-digit code there (15 minutes, 5 tries), which opens the same one-time link. The email of a connected Google login works without adding it.
- **Changing the password** needs the current one, which is checked right away while typing (20 wrong tries per 15 minutes), and the new one twice.
- **Your other devices**: one button logs all of them out, for example after losing a phone. Deleting the account or changing the ways to log in needs a login from the last 30 minutes.
- Passwords, recovery codes, email codes and links are only stored as hashes (scrypt for passwords). Wrong tries are limited, and so are new accounts per internet connection.

### Profiles and the Players page

Every account has a profile with a name, a picture, a banner, a favourite team and a showcase of trophies, medals and achievements. It shows the level with the Showman look you wear and the numbers of both games, taken from your own save. The banner with the logo of the favourite team hangs next to the name (it can be turned off), and the logos you have collected get their own section. A profile is private until you turn on **Public profile**; then it gets its own link (`/players/your-name`) and a row on the Players page. The username for the login, the email, and the name and picture from Google or Discord are never shown.

- **Own picture and banner**: you can upload a JPG, PNG, WebP or GIF with up to 8 MB for each (best 384 x 384 px or bigger for the picture and 1536 x 320 px or bigger for the banner) and choose the part to show. GIFs and animated WebPs (up to 4 MB, 15 seconds and 300 frames) keep moving on the profile, and the Players page shows their first frame. The server redraws it as a small WebP, which also removes everything hidden in the file, like the place it was taken.
- **Reports**: every public profile has a Report button for impossible numbers, bad names and pictures or banners that don't belong there. The reported player isn't told who sent it.
- **Bug reports**: "Report a bug" in the menu of the round button works for everyone, also without an account. A screenshot can be chosen or pasted; it is redrawn smaller and only the owner sees it. The page, the language, the browser, the size of its window, the version of the website and the last error messages are sent with it. Reports are limited per account and per internet connection. Whoever was logged in sees the status and can chat with the owner under "My bug reports", with a red number on the round button.

---

## Tech stack

- **React 19** with **React Router 7**, built with **Vite 7** (SWC plugin).
- **CSS Modules** for styling, plus a small custom Vite plugin (`vite.rubber.js`). It turns pixel sizes in CSS and JSX into scalable units, so the whole interface scales with the screen.
- **framer-motion** for animations, **Lenis** for smooth scrolling, **react-hot-toast** for notifications, **react-countup** for rolling numbers, **react-fitty** for fitting text, **react-icons** for icons.
- Translations with a small custom Vite plugin (`vite.i18n.js`) instead of a library: the English texts stay in the code and are the keys, and every text is translated right before React shows it. The game itself and the saves never see a translated text, and an English visitor doesn't load any of it. The Info Page has dictionaries of its own, which only load together with that page.
- **d3-random** for the normal and uniform distributions behind the multipliers.
- **Better Auth** for the logins (**zxcvbn-ts** rates the passwords) and **MongoDB** for the accounts and cloud saves, behind one Vercel function in `api/`. **sharp** redraws the uploaded pictures and banners.
- Deployed on **Vercel**; `vercel.json` sends `/api/…` to that function and every other route to the single-page app.
- **Security headers**: also in `vercel.json`. The Content Security Policy only allows the website's own scripts, Google Fonts and its own pictures, and no other website can show this one in a frame. `vite.headers.js` uses the same rules on localhost, so anything new from outside (a font, a picture, a request) that isn't allowed yet already fails there. Add its address to the policy in `vercel.json`.

## Project structure

```
api/                   the entry point of the back-end on Vercel
server/                the back-end: logins, cloud saves, profiles, pictures, reports, bug reports, bans, limits
shared/                what the website and the back-end both use, like the password check
src/
  cloud/               the account button and tab, cloud saves, automatic saving, save files, backups and loading
  components/          shared UI: App shell, the game shell (Level and Season for the games), Header, Layout, Loader, page scrollbar, trophy icons
  i18n/                languages: choosing one, translating texts, fitting longer texts, one folder per language in locales/
  festive/             seasons and holidays: calendar, themes, twists, quests, the Sakura Festival
  pages/
    HomePage/          the landing question
    SpecialModePage/   the main game: the tournament simulator
      logic/           tournament formats, Seasons, Pick'em, stats, saves
      series/          the series screen and every broadcast HUD
      matchModal/      the match window
      leaderboard/     Leaderboard, profiles and their tools
      hallOfFame/      Hall of Fame cards and summaries
      progress/        levels, XP, tasks, achievements, perks
      seasons/         the Season screen and its layers
      trophyRoom/      the walkable Trophy room and its dust and cobwebs
      worldMap/        world map data, country reveals, host cities
      renderers/       tournament pages and brackets
      screens/         intro, Winners' and summary screens
      quickSim/        fast simulation of whole stages
      components/      shared Special Mode parts (breakdowns, settings…)
    SpecialModeInfoPage/   the illustrated guide
    GamblingPage/      the classic game: logic (game hook, config, Hall of Fame), screens and components
    GetOutPage/        the exit
    PlayersPage/       public profiles, the profile editor and the Players page
    AdminPage/         reports, bug reports, players, bans and one-time links for lost passwords, only for the owner of the website
    PrivacyPage/       what is stored for an account
    ResetPasswordPage/ a new password through a one-time link
assets/images/         screenshots used by the Info Page
extension/             the Door Closer browser extension (closes the tab after the Get Out slam)
```

## Getting started for devs

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

The dev server also runs the back-end under `/api`, with a database of its own (`you_like_gambling_dev`), so accounts and saves from `localhost` never mix with the ones of the live website. Without the keys below the website works as usual, only the cloud saves are off. To turn them on, put these into `.env.local` (and into the environment variables of the Vercel project):

| Variable | What it is |
| --- | --- |
| `MONGODB_URI` | the connection string of the MongoDB database |
| `BETTER_AUTH_SECRET` | a long random text that signs the logins |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | the Google login, with `<address>/api/auth/callback/google` as its redirect address |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | optional: the Discord login, with `<address>/api/auth/callback/discord` as its redirect address. Without them the Discord button isn't shown |
| `MAIL_USER`, `MAIL_PASSWORD` | optional: the Gmail address that sends the codes for a forgotten password, and an [app password](https://myaccount.google.com/apppasswords) of it (needs 2-step verification). Without them only the recovery code works |
| `ADMIN_EMAIL` | optional: the Google account that can open the admin page at `/admin` |
| `SAVE_LIMIT_MB` | optional: the space of one account in MB, 60 by default. The account of `ADMIN_EMAIL` always has at least 200, and without an `ADMIN_EMAIL` everyone has 200 |

### Door Closer extension

Browsers only let a page close its own tab when that tab has a single history entry, so after the Get Out slam the site normally falls back to a blank page. The small extension in `extension/` lets the Get Out page really close its tab, with normal Back and Forward buttons.

1. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
2. Click **Load unpacked** and pick the `extension` folder.

It runs on `localhost` and `127.0.0.1` (any port) and on https://you-like-hemblinh.vercel.app. To use it on another address, add it to `matches` in `extension/manifest.json` and reload the extension.
