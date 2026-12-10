# You like gambling?

A browser game about luck, multipliers and nerves. You start with a handful of points, place bets and hope the random multiplier is on your side, until you either reach your goal or run out of points.

Next to the classic game, the site has a whole second game inside it: **Special Mode**, a tournament simulator with 64 teams, dozens of tournament formats, Seasons, a Leaderboard and a Hall of Fame.

## Pages

| Route                | Page         | What it is                                                                                                           |
| -------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `/`                  | Home         | The question "You like gambling?" with two answers: **Yep!** leads to the game, **Nah, I'd pass** leads to the exit. |
| `/gambling`          | Gambling     | The main game: pick a mode and a difficulty, then gamble your points.                                                |
| `/special-mode`      | Special Mode | The tournament simulator.                                                                                            |
| `/special-mode-info` | Info Page    | A complete, illustrated guide to Special Mode, split into tabs.                                                      |
| `/get-out`           | Get Out      | Where you end up if you don't like gambling.                                                                         |

---

## The gambling game

### Picking a mode

Before the first bet, you choose how you want to play:

- **Standard**: the classic game. Bet any amount of your points, get a multiplier, repeat.
- **Extended**: the same difficulties, but every game is played as a **series** of sets instead of single bets.
- **Special**: opens [Special Mode](#special-mode). It needs no difficulty and has no points or goal.

### Difficulties

Every difficulty sets how many points you start with, how many you need, and how good or bad your multipliers can get. The higher ones add jackpots, and their multipliers can even drop below zero, so a bet can cost you more than you put in.

| Difficulty      | Start     | Goal                   | Multiplier   | Jackpot      | Super Jackpot  | Streak cap | Extended series |
| --------------- | --------- | ---------------------- | ------------ | ------------ | -------------- | ---------- | --------------- |
| Easy            | 500–1,000 | 5,000–10,000           | 0.30x–2.80x  | –            | –              | +1.0x      | Bo1             |
| Normal          | 400–800   | 9,000–15,000           | 0.15x–2.75x  | –            | –              | +1.0x      | Bo1             |
| Challenging     | 300–700   | 12,000–20,000          | 0.10x–2.60x  | –            | –              | +1.2x      | Bo1             |
| Advanced        | 200–600   | 15,000–25,000          | 0.05x–2.50x  | 0.15%, 4–10x | –              | +1.4x      | Bo1             |
| Hard            | 100–400   | 15,000–30,000          | 0.05x–2.25x  | 0.3%, 4–10x  | –              | +1.6x      | Bo3             |
| Brutal          | 100–300   | 20,000–45,000          | 0.03x–2.10x  | 0.4%, 5–11x  | –              | +1.8x      | Bo3             |
| Insane          | 100–250   | 25,000–50,000          | 0.025x–2.00x | 0.4%, 6–12x  | –              | +1.8x      | Bo3             |
| Impossible      | 80–200    | 40,000–75,000          | 0x–2.00x     | 0.5%, 10–18x | 0.1%, 20–40x   | +1.9x      | Bo5             |
| Tuff Luck       | 50–150    | 50,000–100,000         | −0.05x–2.00x | 0.5%, 8–20x  | 0.15%, 20–70x  | +2.0x      | Bo5             |
| LUCK GOD        | 25        | 75,000–500,000         | −0.50x–2.50x | 0.6%, 5–25x  | 0.3%, 30–100x  | +2.0x      | Bo7             |
| Eternal Madness | 25–100    | 500,000 and far beyond | −0.50x–2.50x | 1%, 10–50x   | 0.5%, 100–200x | none       | Bo9             |

Multipliers don't fall evenly in their range: they follow a bell curve, and from Insane upwards the lower edge of that curve shifts with every bet, which makes the hard difficulties feel unpredictable. The start and the goal are rolled from their ranges when a game begins.

### Win streaks and jackpots

- After **5 wins in a row**, every next win adds **+0.20x** to your multiplier: +0.20x at 5 wins, +1.00x at 9 wins, and so on, up to the cap of your difficulty.
- A **Jackpot** or **Super Jackpot** replaces the normal multiplier with a huge one, and it gets its own celebration.

### Winning and losing

You win once your points reach the goal and lose when they hit zero. The game-over screen then sums up your whole run: best and worst multiplier, number of bets, points earned and lost, jackpots, biggest win, longest win and loss streaks, and the highest number of points you ever had. If you leave that screen alone, the game restarts by itself after a while.

### Extended mode: series

In Extended mode, you don't type in a bet. Your points ride on a whole series, from a Best of 1 on the easy difficulties up to a Best of 9 on Eternal Madness:

- Each gamble is a **mini-round**: the higher multiplier takes it.
- The first to win 5 mini-rounds takes the **round**, and the first to win 13 rounds takes the **set**. At 12-12, the set goes into **overtime**.
- When the series ends, your points change by a share that depends on the final score. A 2-0 in a Best of 3 gives **+250%**, a 0-2 costs **65%**, and a 5-0 in a Best of 9 gives **+800%**.

Your game, statistics and series are saved in the browser, so a reload doesn't cost you anything.

---

## Special Mode

Special Mode drops the points and the goal: you aren't gambling your own points any more. Instead, you follow **64 teams**, each with its own color, country and home city, through a long chain of esports-style tournaments, and you try to predict who wins.

### Matches

Every match is played with the same multiplier duels as Extended mode, shown in a TV-style broadcast HUD:

- **Mini-rounds, rounds, sets**: both teams roll a multiplier, and the higher one takes the mini-round. Mini-rounds decide rounds, rounds decide sets, sets decide the series. Series run from Best of 1 up to Best of 9.
- **Overtime**: a tied set goes into Overtime blocks. If it is still tied after Quadruple Overtime, every Extended Round is compared, and if even that is level, the set goes to penalties.
- **Team stats**: every team has stats such as Clutch Factor, Composure, Big-Stage Pedigree, Overtime Stamina, Upset Pedigree, Bounce-Back and Anti-Tilt. They grow and shrink with results and quietly affect the multipliers in the right moments.
- **Momentum**: a team on a run of rounds gets a visible streak in the HUD.

You can play every round yourself, simulate a whole series, or quick-simulate entire stages.

### Pick'em

Before each match you pick the team you believe in. Correct picks earn **Pick'em points**, and every tournament sets how many you need. Reach that number and you win the tournament's Pick'em challenge. Level perks add tools such as Pick'em Insurance and match bonuses (Sweep, Comeback, Decider, Upset, Long Shot and more).

### Tournaments

All of these run on the same match engine, but each has its own format, its own broadcast HUD and its own trophy:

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

### Seasons

Tournaments are grouped into **Seasons**: a row of events in which no tournament is played twice, with the **Official** as the finale. The Season screen shows the full schedule with host cities, which teams are invited, and a live race for **Season Champion**.

### Leaderboard, Hall of Fame and more

- **Leaderboard**: placement points from every tournament, with trophies and medals per team. It can be sorted and split by divider, and it opens each team's profile.
- **Team profiles and match history**: recent form, head-to-head records, points over time, and every match a team ever played.
- **Detailed Match Results**: a round-by-round replay of any finished match in its original HUD, mini-round by mini-round.
- **Hall of Fame**: a card for every finished tournament with a full summary of its stages, its podium and your Pick'em result.
- **Trophy room**: a room for every team, where all its trophies and medals stand on shelves.
- **World map**: every team's country and headquarters, and the host city of every tournament.
- **Levels, XP, Tasks and Achievements**: your own progress as a player, with level perks that unlock along the way.
- **Settings**: smooth scrolling, Escape to close windows, simulation speed and modes, faster Extended Rounds, commentary toasts and more.

Everything is stored in the browser: the running tournament in `localStorage`, the Hall of Fame in IndexedDB.

### The Info Page

`/special-mode-info` explains all of this in detail, with hundreds of screenshots. It has one tab for the Official and the general mechanics, one for Seasons, and one for every tournament family.

---

## Tech stack

- **React 19** with **React Router 7**, built with **Vite 7** (SWC plugin).
- **CSS Modules** for styling, plus a small custom Vite plugin (`vite.rubber.js`). It turns pixel sizes in CSS and JSX into scalable units, so the whole interface scales with the screen.
- **framer-motion** for animations, **Lenis** for smooth scrolling, **react-hot-toast** for notifications, **react-countup** and **react-odometerjs** for rolling numbers, **react-fitty** for fitting text, **react-icons** for icons.
- **d3-random** for the normal and uniform distributions behind the multipliers.
- Deployed on **Vercel**; `vercel.json` sends every route to the single-page app.

## Project structure

```
src/
  components/          shared UI: App shell, Header, Layout, Loader, page scrollbar, trophy icons
  pages/
    HomePage/          the landing question
    GamblingPage/      the classic game: modes, difficulties, series
    SpecialModePage/   the tournament simulator
      logic/           tournament formats, Seasons, Pick'em, stats, saves
      series/          the series screen and every broadcast HUD
      matchModal/      the match window
      leaderboard/     Leaderboard, profiles and their tools
      hallOfFame/      Hall of Fame cards and summaries
      progress/        levels, XP, tasks, achievements, perks
      seasons/         the Season screen and its layers
      worldMap/        world map data, country reveals, host cities
      renderers/       tournament pages and brackets
      screens/         intro, Winners' and summary screens
      quickSim/        fast simulation of whole stages
      components/      shared Special Mode parts (breakdowns, trophy room, settings…)
    SpecialModeInfoPage/   the illustrated guide
    GetOutPage/        the exit
assets/images/         screenshots used by the Info Page
```

## Getting started for devs

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```
