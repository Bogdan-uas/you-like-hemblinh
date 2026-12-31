import { SKYLINES_TYPE_ID } from "./skylines.jsx";
import { BEST_PICKEM } from "./neededPickem.js";
import { TOURNAMENT_PICKER_LS_KEY, EXHIBITION_PLAN_LS_KEY } from "./storageKeys.js";
import {
    ACTIVE_TOURNAMENT_TYPE,
    PEM_SMALL_TYPE_ID,
    PEM_BIG_TYPE_ID,
    CST_TYPE_ID,
    ECL_TYPE_ID,
    GPL_TYPE_ID,
    GCC_TYPE_ID,
    PBS_TYPE_ID,
    PGX_GM_TYPE_ID,
    PGX_IM_TYPE_ID,
    PGX_CM_TYPE_ID,
    ESS_TYPE_ID,
    ESS_CH_TYPE_ID,
    ESS_LQ_TYPE_ID,
    SWC_TYPE_ID,
    SWC_SC_TYPE_ID,
    EWC_TYPE_ID,
    EWC_OQ_TYPE_ID,
    PREMIER_GROUPS_TYPE_ID,
    PREMIER_SHOWDOWN_TYPE_ID,
    PREMIER_FINAL_TYPE_ID,
    PREMIER_WORLD_TYPE_ID,
    FIVEFOLD_MASTERS_TYPE_ID,
    NIGHTFALL_MASTERS_TYPE_ID,
    LOTUS_TYPE_ID,
    LOTUS_CH_TYPE_ID,
    STORMDRAFT_CLASH_TYPE_ID,
    NORTHLIGHT_TYPE_ID,
    FACEOFF_ELO_TYPE_ID,
    COMPASS_TYPE_ID,
    FORTUNE_TYPE_ID,
    CLUTCH_ISLAND_TYPE_ID,
} from "./tournamentTypes.jsx";

export const CHAIN_GROUPS = [
    { id: "finale", title: "The finale", note: "Closes every Season." },
    { id: "league", title: "Every Season", note: "Always the 4th event of a Season." },
    { id: "big", title: "Big PEM slot", note: "One of the two in every Season: they take turns from Season to Season." },
    { id: "small", title: "Small PEM slot", note: "One of the two in every Season: they take turns from Season to Season." },
    { id: "open", title: "Open Tier 1 slot", note: "One of these four in every Season, preferably one that wasn't played in the Season before." },
    { id: "low", title: "Smaller Tier 1 slots", note: "Three of these seven in every Season, and a Season always opens with one of them." },
    { id: "even", title: "Every even Season", note: "From Season 2 on, right before the Official." },
    { id: "odd", title: "Every odd Season", note: "Its stops are played between the other events of the Season." },
];

const pemQualifierText = (from, to) => (
    <>
        Places {from}-{to} of the Leaderboard in Group A and Group B (16 teams each). Every Group is a Double Elimination bracket: all Bo3, the
        Upper Final and the Consolidation Final are Bo5. The top 2 of each Group qualify.
    </>
);

const CST_STEP = {
    id: "cst",
    typeId: CST_TYPE_ID,
    name: "Champions Series Tour",
    tier: "tier2",
    role: "Side event",
    field: "Places 45-64",
    best: BEST_PICKEM.cst,
    text: (
        <>
            Groups A-D of 5 teams, each a Round-Robin of Bo1 matches where ties are possible. The top 2 of every Group play the Playoffs:
            Quarterfinals, Semifinals and the Third Place Decider are Bo3, the Grand Final is Bo5.
        </>
    ),
};

const ECL_STEP = {
    id: "ecl",
    typeId: ECL_TYPE_ID,
    name: "Elite Competition League",
    tier: "tier2",
    role: "Side event",
    field: "Places 49-64",
    best: BEST_PICKEM.ecl,
    text: (
        <>
            One Double Elimination bracket with a Grand Final. The Upper Bracket is Bo1 (its Final Bo3), the Lower Bracket is Bo3 and the
            Grand Final between the Upper Final and the Consolidation Final winners is Bo5.
        </>
    ),
};

const singleChain = ({ id, typeId, name, intro, text, field, best, hostsType = typeId }) => ({
    id,
    kind: "ops",
    group: "low",
    name,
    startType: typeId,
    trophyType: typeId,
    hostsType,
    intro,
    steps: [{ id: "main", typeId, name, tier: "tier1", role: "Main event", field, best, text }],
    flow: ["main"],
});

export const TOURNAMENT_CHAINS = [
    {
        id: "official",
        kind: "official",
        parallel: true,
        group: "finale",
        name: "The Official",
        startType: ACTIVE_TOURNAMENT_TYPE,
        trophyType: ACTIVE_TOURNAMENT_TYPE,
        intro: <>The biggest tournament of all and the last event of every Season. The whole Leaderboard plays: the top 32 in the Official, the other 32 in the Official Skylines next to it.</>,
        steps: [
            {
                id: "official",
                typeId: ACTIVE_TOURNAMENT_TYPE,
                name: "The Official",
                tier: "official",
                role: "Main event",
                field: "Places 1-32",
                best: BEST_PICKEM.official,
                text: (
                    <>
                        Three Swiss Stages: places 17-32 start in Stage I, places 9-16 join in Stage II and the top 8 in Stage III. 8 teams go
                        through every Stage, and the last 8 play the Playoffs. From Official #2 on, every Official has a new host with its own
                        trophy and HUD.
                    </>
                ),
            },
            {
                id: "skylines",
                typeId: SKYLINES_TYPE_ID,
                name: "Official Skylines",
                tier: "tier2",
                role: "Side event",
                field: "Places 33-64",
                best: BEST_PICKEM.skylines,
                text: (
                    <>
                        A tower of 8 Floors with 4 teams each. After every Round an elevator moves them: the 1st goes up 2 Floors, the 2nd up
                        1, the 3rd down 1 and the 4th down 2. After 4 Rounds, the teams on the Penthouse play the Rooftop Final. It is played
                        between the Stages of the Official.
                    </>
                ),
            },
        ],
        flow: ["skylines", "official"],
    },
    {
        id: "gpl",
        kind: "gpl",
        group: "league",
        name: "Global Pro League",
        startType: GPL_TYPE_ID,
        trophyType: GPL_TYPE_ID,
        hostsType: GPL_TYPE_ID,
        intro: <>The league of every Season: the Open Qualifier fills the Global Challenger Cup, and the top 24 play the Global Pro League itself.</>,
        steps: [
            {
                id: "openQualifier",
                typeId: GCC_TYPE_ID,
                name: "Global Challenger Cup Open Qualifier",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 37-64",
                best: BEST_PICKEM.openQualifier.gpl,
                sends: "4 teams",
                sendsTo: "gcc",
                text: (
                    <>
                        Places 57-64 play the Play-in (4 Bo3 matches), its winners join places 37-56 in Group A and Group B of 12 teams. Every
                        Group is a Double Elimination bracket (the early rounds Bo1, the rest Bo3), and the top 2 of each Group qualify.
                    </>
                ),
            },
            {
                id: "gcc",
                typeId: GCC_TYPE_ID,
                name: "Global Challenger Cup",
                tier: "tier2",
                role: "Side event",
                field: "Places 25-36 + 4",
                best: BEST_PICKEM.gcc,
                text: (
                    <>
                        One League Phase of 16 teams: 4 Pots and 4 Matchdays, so every team meets one team of every Pot (Bo3). The top 4 go
                        straight to the Quarterfinals, places 5-12 play the Knockout Play-offs for the other 4 spots. The Grand Final is Bo5,
                        the rest Bo3.
                    </>
                ),
            },
            {
                id: "gpl",
                typeId: GPL_TYPE_ID,
                name: "Global Pro League",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-24",
                best: BEST_PICKEM.gpl,
                text: (
                    <>
                        Places 9-24 start in the Swiss Stage I, its 8 best teams join places 1-8 in Stage II. Stage I is all Bo3, Stage II has
                        Bo5 Progression and Elimination matches. Its 8 best teams play the Playoffs: Quarterfinals Bo5, Semifinals and the
                        Third Place Decider Bo7, the Grand Final Bo9.
                    </>
                ),
            },
        ],
        flow: ["openQualifier", "gcc", "gpl"],
    },
    {
        id: "pemBig",
        kind: "pem",
        group: "big",
        name: "PEM Big Tournament",
        startType: PEM_BIG_TYPE_ID,
        trophyType: PEM_BIG_TYPE_ID,
        hostsType: PEM_BIG_TYPE_ID,
        intro: <>The Pro Extreme Masters Big Tournament: a Qualifier, the Elite Competition League for the lower places and a main event in two Stages. Its winner goes to the Premier World Final.</>,
        steps: [
            { id: "qualifier", typeId: PEM_BIG_TYPE_ID, name: "PEM Big Tournament Qualifier", tier: "qualifier", role: "Qualifier", field: "Places 17-48", best: BEST_PICKEM.pemQualifier, sends: "4 teams", sendsTo: "main", text: pemQualifierText(17, 48) },
            ECL_STEP,
            {
                id: "main",
                typeId: PEM_BIG_TYPE_ID,
                name: "PEM Big Tournament",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-16 + 4",
                best: BEST_PICKEM.pemBig,
                text: (
                    <>
                        Stage I: places 13-16 and the 4 qualifiers in Group A and Group B of 4 teams (Double Elimination, Bo3). Its top 2 per
                        Group join places 1-12 in Stage II: two Double Elimination Groups of 8 and the 6-team Playoffs. Quarterfinals Bo5,
                        Semifinals and the Third Place Decider Bo7, the Grand Final Bo9.
                    </>
                ),
            },
        ],
        flow: ["qualifier", "ecl", "main"],
    },
    {
        id: "fivefold",
        kind: "pem",
        group: "big",
        name: "Fivefold Masters",
        startType: FIVEFOLD_MASTERS_TYPE_ID,
        trophyType: FIVEFOLD_MASTERS_TYPE_ID,
        hostsType: FIVEFOLD_MASTERS_TYPE_ID,
        twin: "PEM Big Tournament",
        intro: <>The twin of the PEM Big Tournament, run by Fivefold. It takes PEM Big&apos;s place in a Season and is worth just as much, and its winner goes to the Premier World Final.</>,
        steps: [
            { id: "qualifier", typeId: FIVEFOLD_MASTERS_TYPE_ID, name: "Fivefold Masters Qualifier", tier: "qualifier", role: "Qualifier", field: "Places 17-48", best: BEST_PICKEM.pemQualifier, sends: "4 teams", sendsTo: "main", text: pemQualifierText(17, 48) },
            ECL_STEP,
            {
                id: "main",
                typeId: FIVEFOLD_MASTERS_TYPE_ID,
                name: "Fivefold Masters",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-16 + 4",
                best: BEST_PICKEM.fivefold,
                text: (
                    <>
                        Stage I: places 13-16 and the 4 qualifiers in Group A and Group B of 4 teams (Double Elimination, Bo3). Its top 2 per
                        Group join places 1-12 in the Main Bracket: one 16-team Double Elimination bracket. Early rounds Bo3, the Semifinals
                        Bo5, the Upper, Lower and Consolidation Finals Bo7, the Grand Final Bo9.
                    </>
                ),
            },
        ],
        flow: ["qualifier", "ecl", "main"],
    },
    {
        id: "pemSmall",
        kind: "pem",
        group: "small",
        name: "PEM Small Tournament",
        startType: PEM_SMALL_TYPE_ID,
        trophyType: PEM_SMALL_TYPE_ID,
        hostsType: PEM_SMALL_TYPE_ID,
        intro: <>The Pro Extreme Masters Small Tournament: a Qualifier, the Champions Series Tour for the lower places and the main event. Its winner goes to the Premier World Final.</>,
        steps: [
            { id: "qualifier", typeId: PEM_SMALL_TYPE_ID, name: "PEM Small Tournament Qualifier", tier: "qualifier", role: "Qualifier", field: "Places 13-44", best: BEST_PICKEM.pemQualifier, sends: "4 teams", sendsTo: "main", text: pemQualifierText(13, 44) },
            CST_STEP,
            {
                id: "main",
                typeId: PEM_SMALL_TYPE_ID,
                name: "PEM Small Tournament",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-12 + 4",
                best: BEST_PICKEM.pemSmall,
                text: (
                    <>
                        Group A and Group B of 8 teams, each a Double Elimination bracket (Bo3, the Upper and Lower Finals Bo5). Both Upper
                        Finalists and the Lower Final winner of each Group reach the 6-team Playoffs, the Upper Final winners start in the
                        Semifinals. Quarterfinals, Semifinals and the Third Place Decider Bo5, the Grand Final Bo7.
                    </>
                ),
            },
        ],
        flow: ["qualifier", "cst", "main"],
    },
    {
        id: "nightfall",
        kind: "pem",
        group: "small",
        name: "Nightfall Masters",
        startType: NIGHTFALL_MASTERS_TYPE_ID,
        trophyType: NIGHTFALL_MASTERS_TYPE_ID,
        hostsType: NIGHTFALL_MASTERS_TYPE_ID,
        twin: "PEM Small Tournament",
        intro: <>The twin of the PEM Small Tournament, run by Nightfall. It takes PEM Small&apos;s place in a Season and is worth just as much, and its winner goes to the Premier World Final.</>,
        steps: [
            { id: "qualifier", typeId: NIGHTFALL_MASTERS_TYPE_ID, name: "Nightfall Masters Qualifier", tier: "qualifier", role: "Qualifier", field: "Places 13-44", best: BEST_PICKEM.pemQualifier, sends: "4 teams", sendsTo: "main", text: pemQualifierText(13, 44) },
            CST_STEP,
            {
                id: "main",
                typeId: NIGHTFALL_MASTERS_TYPE_ID,
                name: "Nightfall Masters",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-12 + 4",
                best: BEST_PICKEM.nightfall,
                text: (
                    <>
                        Groups A-D of 4 teams, each a small Double Elimination bracket (Opening Matches, Winners&apos; Match, Elimination and
                        Decider Match, all Bo3). The 8 group qualifiers play the Playoffs: Quarterfinals Bo3, Semifinals and the Third Place
                        Decider Bo5, the Grand Final Bo7.
                    </>
                ),
            },
        ],
        flow: ["qualifier", "cst", "main"],
    },
    {
        id: "pgx",
        kind: "pgx",
        group: "open",
        name: "PGX",
        startType: PGX_GM_TYPE_ID,
        trophyType: PGX_GM_TYPE_ID,
        hostsType: PGX_GM_TYPE_ID,
        intro: <>Three tournaments in one host city, picked from 12 cities for every edition. Only one team climbs from the International Masters to the Grandmasters.</>,
        steps: [
            {
                id: "cm",
                typeId: PGX_CM_TYPE_ID,
                name: "PGX Candidate Masters",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 33-64",
                best: BEST_PICKEM.pgx.cm,
                sends: "4 teams",
                sendsTo: "im",
                text: (
                    <>
                        Places 41-64 play two Bo3 Play-in rounds, its 8 winners join places 33-40 in Groups A-D of 4 (Opening Round Bo1, the
                        rest Bo3). The top 2 of every Group play the Bo3 Deciders, and their 4 winners qualify.
                    </>
                ),
            },
            {
                id: "im",
                typeId: PGX_IM_TYPE_ID,
                name: "PGX International Masters",
                tier: "tier15",
                role: "Second-tier event",
                field: "Places 16-32 + 4",
                best: BEST_PICKEM.pgx.im,
                sends: "the winner",
                sendsTo: "gm",
                text: (
                    <>
                        The 10 lowest seeds play the Bo3 Entry Round, its 5 winners join the other 11 teams in a Double Elimination bracket
                        (the early rounds Bo1, the Grand Final Bo5, the rest Bo3). Only the winner qualifies.
                    </>
                ),
            },
            {
                id: "gm",
                typeId: PGX_GM_TYPE_ID,
                name: "PGX Grandmasters",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-15 + 1",
                best: BEST_PICKEM.pgx.gm,
                text: (
                    <>
                        One Swiss Stage of 16 teams (all Bo3), whose 8 best teams play the Playoffs: Quarterfinals Bo3, Semifinals and the
                        Third Place Decider Bo5, the Grand Final Bo7.
                    </>
                ),
            },
        ],
        flow: ["cm", "im", "gm"],
    },
    {
        id: "lotus",
        kind: "lotus",
        group: "open",
        name: "Lotus Asia Championship",
        startType: LOTUS_TYPE_ID,
        trophyType: LOTUS_TYPE_ID,
        hostsType: LOTUS_TYPE_ID,
        intro: <>Lotus&apos;s own Tier 1 tournament, opened by the Lotus Challenger.</>,
        steps: [
            {
                id: "lotusCh",
                typeId: LOTUS_CH_TYPE_ID,
                name: "Lotus Challenger",
                tier: "tier15",
                role: "Second-tier event",
                field: "Places 15-30",
                best: BEST_PICKEM.lotusChallenger,
                sends: "2 teams",
                sendsTo: "lotusMain",
                text: <>One 16-team Single Elimination bracket: Bo3, the Semifinals Bo5. Both Semifinal winners qualify.</>,
            },
            {
                id: "lotusMain",
                typeId: LOTUS_TYPE_ID,
                name: "Lotus Asia Championship",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-14 + 2",
                best: BEST_PICKEM.lotus,
                text: (
                    <>
                        Two round-robin Groups of 8 (Bo1). The top 4 of each Group play the Playoffs: Quarterfinals Bo3, Semifinals and the
                        Third Place Decider Bo5, the Grand Final Bo7.
                    </>
                ),
            },
        ],
        flow: ["lotusCh", "lotusMain"],
    },
    {
        ...singleChain({
            id: "clash",
            typeId: STORMDRAFT_CLASH_TYPE_ID,
            name: "Stormdraft Clash",
            field: "Places 1-12",
            best: BEST_PICKEM.clash,
            intro: <>Stormdraft&apos;s own Tier 1 tournament.</>,
            text: (
                <>
                    One Double Elimination bracket, where places 1-4 skip the Opening Round. Early rounds and Semifinals Bo3, the Upper, Lower
                    and Consolidation Finals Bo5, the Grand Final Bo7, which the Upper Final winner starts <b>one set up</b>.
                </>
            ),
        }),
        group: "open",
    },
    {
        ...singleChain({
            id: "northlight",
            typeId: NORTHLIGHT_TYPE_ID,
            name: "Northlight Masters",
            field: "Places 1-16",
            best: BEST_PICKEM.northlight,
            intro: <>Every team starts with three lives.</>,
            text: (
                <>
                    Each round, teams with the same number of lives play each other (Bo1, Bo3 for a team on its last life), and a loss costs
                    a life. Once only four teams are alive, they play the Semifinals and the Third Place Decider (Bo5) and the Grand Final
                    (Bo7).
                </>
            ),
        }),
        group: "open",
    },
    {
        id: "pbs",
        kind: "pbs",
        group: "low",
        name: "Premier Bounty Series",
        startType: PBS_TYPE_ID,
        trophyType: PBS_TYPE_ID,
        hostsType: PBS_TYPE_ID,
        intro: <>Seeds and bounties: an underdog that wins steals half of the loser&apos;s bounty and takes over its seed.</>,
        steps: [
            {
                id: "openQualifier",
                typeId: PBS_TYPE_ID,
                name: "Premier Bounty Series Open Qualifier",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 29-64",
                best: BEST_PICKEM.openQualifier.pbs,
                sends: "4 teams",
                sendsTo: "pbs",
                text: (
                    <>
                        Places 57-64 play the Play-in (4 Bo3 matches), its winners join places 29-56 in Group A and Group B of 16 teams. Every
                        Group is a Double Elimination bracket (the early rounds Bo1, the rest Bo3), and the top 2 of each Group qualify.
                    </>
                ),
            },
            {
                id: "pbs",
                typeId: PBS_TYPE_ID,
                name: "Premier Bounty Series",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-28 + 4",
                best: BEST_PICKEM.pbs,
                text: (
                    <>
                        Seeds 1-16 carry a bounty (60 Bounty Gems down to 15). Before every round a live draft takes place: every Low-Seed
                        Pot team picks its opponent from the High-Seed Pot. Rounds of 32 and 16 Bo3, Quarterfinals Bo5, Semifinals and the
                        Third Place Decider Bo7, the Grand Final Bo9.
                    </>
                ),
            },
        ],
        flow: ["openQualifier", "pbs"],
    },
    {
        id: "ess",
        kind: "ess",
        group: "low",
        name: "Elite Star Series",
        startType: ESS_TYPE_ID,
        trophyType: ESS_TYPE_ID,
        hostsType: ESS_TYPE_ID,
        intro: <>A climb in three tournaments, from the Ladders to the main event.</>,
        steps: [
            {
                id: "lq",
                typeId: ESS_LQ_TYPE_ID,
                name: "Ladder Qualifier",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 19-64",
                best: BEST_PICKEM.ess.lq,
                sends: "4 teams",
                sendsTo: "ch",
                text: (
                    <>
                        4 Ladders of 11-12 teams. The two lowest seeds play, the winner climbs a rung and meets the next higher seed, until
                        someone beats the top seed. All rungs Bo1, the Top Rung Bo3.
                    </>
                ),
            },
            {
                id: "ch",
                typeId: ESS_CH_TYPE_ID,
                name: "Elite Star Series Challenger",
                tier: "tier15",
                role: "Second-tier event",
                field: "Places 7-18 + 4",
                best: BEST_PICKEM.ess.ch,
                sends: "2 teams",
                sendsTo: "main",
                text: (
                    <>
                        Groups A-D of 4 teams (Opening Round, Winners&apos; Match, Elimination and Decider Match, Bo3). The top 2 of every
                        Group play the Bo3 Quarterfinals and Semifinals, and both Semifinal winners qualify.
                    </>
                ),
            },
            {
                id: "main",
                typeId: ESS_TYPE_ID,
                name: "Elite Star Series",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-6 + 2",
                best: BEST_PICKEM.ess.main,
                text: (
                    <>
                        One 8-team Double Elimination bracket: the early rounds Bo3, the Lower, Upper and Consolidation Finals Bo5, the Grand
                        Final Bo7.
                    </>
                ),
            },
        ],
        flow: ["lq", "ch", "main"],
    },
    {
        id: "swc",
        kind: "swc",
        group: "low",
        name: "Stormdraft World Championship",
        startType: SWC_TYPE_ID,
        trophyType: SWC_TYPE_ID,
        hostsType: SWC_TYPE_ID,
        intro: <>Places 1-4 of the Leaderboard take a break, while the Storm Chase decides the last two spots.</>,
        steps: [
            {
                id: "sc",
                typeId: SWC_SC_TYPE_ID,
                name: "Storm Chase",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 11-42",
                best: BEST_PICKEM.swc.sc,
                sends: "2 teams",
                sendsTo: "main",
                text: <>Bracket A and Bracket B of 16 teams, both Single Elimination: Bo3, the Finals Bo5. Both Bracket winners qualify.</>,
            },
            {
                id: "main",
                typeId: SWC_TYPE_ID,
                name: "Stormdraft World Championship",
                tier: "tier1",
                role: "Main event",
                field: "Places 5-10 + 2",
                best: BEST_PICKEM.swc.main,
                text: (
                    <>
                        Group A and Group B of 4 teams (Opening Matches, Winners&apos; Match, Elimination and Decider Match, Bo3). The top 2
                        of each Group play the Semifinals and the Third Place Decider (Bo5) and the Grand Final (Bo7).
                    </>
                ),
            },
        ],
        flow: ["sc", "main"],
    },
    singleChain({
        id: "elo",
        typeId: FACEOFF_ELO_TYPE_ID,
        name: "Faceoff Elo Clash",
        field: "Places 1-16",
        best: BEST_PICKEM.elo,
        intro: <>Faceoff&apos;s own Tier 1 tournament, built around Elo.</>,
        text: (
            <>
                Every team starts with 1000 Elo plus a bonus for its Leaderboard points. In 3 rounds (Bo3), teams meet the closest rival by Elo
                they haven&apos;t played yet. The top 8 play the Playoffs: Quarterfinals Bo3, Semifinals and the Third Place Decider Bo5, the
                Grand Final Bo7.
            </>
        ),
    }),
    singleChain({
        id: "compass",
        typeId: COMPASS_TYPE_ID,
        name: "Compass Crown",
        field: "Places 1-12",
        best: BEST_PICKEM.compass,
        intro: <>King of the Hill: one team at a time sits on the throne.</>,
        text: (
            <>
                The top seed starts as the King and the others challenge it one by one (Bo3). A second loss knocks a team out, and a King with 3
                defences in a row is crowned and goes to the Semifinals. The last 4 play the Semifinals and the Third Place Decider (Bo5) and
                the Grand Final (Bo7).
            </>
        ),
    }),
    singleChain({
        id: "fortune",
        typeId: FORTUNE_TYPE_ID,
        name: "Fortune Cup",
        field: "Places 1-18",
        best: BEST_PICKEM.fortune,
        intro: <>Every round is drawn anew.</>,
        text: (
            <>
                Every round is a random draw (Bo3), and one loser comes back as the Lucky Loser (once per team). 18 teams become 10, then 6,
                then 4, who play the Semifinals and the Third Place Decider (Bo5) and the Grand Final (Bo7).
            </>
        ),
    }),
    singleChain({
        id: "island",
        typeId: CLUTCH_ISLAND_TYPE_ID,
        name: "Clutch Island",
        field: "Places 1-12",
        best: BEST_PICKEM.island,
        intro: <>Three days of survival pods.</>,
        text: (
            <>
                Every day the teams play round-robin pods (Bo1) and the last of each pod leaves the island: 12 become 9, then 6, then 4. In
                the Semifinals (Bo5) the team with the better record starts every set one mini-round up. Then the Third Place Decider (Bo5)
                and the Grand Final (Bo7).
            </>
        ),
    }),
    {
        id: "ewc",
        kind: "ewc",
        group: "even",
        name: "Esports World Cup",
        startType: EWC_TYPE_ID,
        trophyType: EWC_TYPE_ID,
        hostsType: EWC_TYPE_ID,
        intro: <>Every team of the main event carries a Key. A knocked-out team&apos;s Key is crushed in the press, and the champion seals three of them into its trophy.</>,
        steps: [
            {
                id: "oq",
                typeId: EWC_OQ_TYPE_ID,
                name: "Esports World Cup Open Qualifier",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 29-64",
                best: BEST_PICKEM.ewc.oq,
                sends: "4 teams",
                sendsTo: "main",
                text: (
                    <>
                        Places 57-64 play the Play-in (4 Bo3 matches), its winners join places 29-56 in 8 GSL Groups of 4. The top 2 of every
                        Group play the Bo3 Round of 16 and Quarterfinals, and the 4 Quarterfinal winners qualify.
                    </>
                ),
            },
            {
                id: "main",
                typeId: EWC_TYPE_ID,
                name: "Esports World Cup",
                tier: "tier1",
                role: "Main event",
                field: "Places 1-28 + 4",
                best: BEST_PICKEM.ewc.main,
                text: (
                    <>
                        Groups A-D of 8 teams, each a Double Elimination bracket (Opening Rounds Bo1, the rest Bo3). The top 4 of each Group
                        play the Playoffs: Round of 16 Bo3, Quarterfinals Bo5, Semifinals and the Third Place Decider Bo7, the Grand Final Bo9.
                    </>
                ),
            },
        ],
        flow: ["oq", "main"],
    },
    {
        id: "premier",
        kind: "premier",
        group: "odd",
        name: "Premier Circuit",
        circuit: true,
        stepTypes: { groups: PREMIER_GROUPS_TYPE_ID, showdown: PREMIER_SHOWDOWN_TYPE_ID, final: PREMIER_FINAL_TYPE_ID, world: PREMIER_WORLD_TYPE_ID },
        startType: PREMIER_GROUPS_TYPE_ID,
        trophyType: PREMIER_WORLD_TYPE_ID,
        intro: (
            <>
                &quot;Premier Circuit&quot; is only the name of the four Premier stops of an odd Season, there is no tournament called that. The
                Groups are played after the 3rd event, the Showdown after the 4th, the Season Final after the 5th or 6th and the World Final
                right before the Official.
            </>
        ),
        steps: [
            {
                id: "groups",
                typeId: PREMIER_GROUPS_TYPE_ID,
                name: "Premier Season Groups",
                tier: "qualifier",
                role: "Qualifier",
                field: "Places 1-16",
                best: BEST_PICKEM.premier.groups,
                sends: "6 teams",
                sendsTo: "final",
                text: (
                    <>
                        Groups A-D of 4, each a Double Elimination bracket (Bo3, the Group Final Bo5). The Group winners qualify, the runners-up
                        play two Bo5 Qualification Matches for two more spots, and the other 10 drop to the Showdown.
                    </>
                ),
            },
            {
                id: "showdown",
                typeId: PREMIER_SHOWDOWN_TYPE_ID,
                name: "Premier Season Showdown",
                tier: "tier15",
                role: "Second chance",
                field: "10 + places 17-22",
                best: BEST_PICKEM.premier.showdown,
                sends: "2 teams",
                sendsTo: "final",
                text: <>One 16-team Single Elimination bracket seeded by the Leaderboard, all Bo3. Both Semifinal winners qualify.</>,
            },
            {
                id: "final",
                typeId: PREMIER_FINAL_TYPE_ID,
                name: "Premier Season Final",
                tier: "tier1",
                role: "Main event",
                field: "6 + 2 qualifiers",
                best: BEST_PICKEM.premier.final,
                sends: "the winner",
                sendsTo: "world",
                text: (
                    <>
                        Group A and Group B of 4 (Opening Round, Upper and Lower Final, Bo3). The Upper Final winner goes to the Semifinals,
                        the next two to the Quarterfinals. Quarterfinals, Semifinals and the Third Place Decider Bo5, the Grand Final Bo7.
                    </>
                ),
            },
            {
                id: "world",
                typeId: PREMIER_WORLD_TYPE_ID,
                name: "Premier World Final",
                tier: "tier1",
                role: "Showpiece",
                field: "8 invited teams",
                best: BEST_PICKEM.premier.world,
                text: (
                    <>
                        The winners of the Premier Season Final and of the Season&apos;s big and small PEM slot events, filled up to 8 by the
                        Leaderboard. The format of the Season Final, but with Bo7 Semifinals and Third Place Decider and a Bo9 Grand Final.
                    </>
                ),
            },
        ],
        flow: ["groups", "showdown", "final", "world"],
    },
];

export const chainById = (id) => TOURNAMENT_CHAINS.find((chain) => chain.id === id) ?? null;

export const chainOfType = (typeId) =>
    TOURNAMENT_CHAINS.find((chain) => chain.startType === typeId || Object.values(chain.stepTypes ?? {}).includes(typeId)) ?? null;

export const DEFAULT_CHAIN_PICKER = { random: true, chains: {} };

const normalizeChains = (chains) => {
    const clean = {};
    Object.entries(chains ?? {}).forEach(([id, pick]) => {
        const chain = chainById(id);
        if (!chain) return;
        if (pick === "all") {
            clean[id] = "all";
            return;
        }
        const steps = Array.isArray(pick) ? chain.flow.filter((step) => pick.includes(step)) : [];
        if (steps.length === chain.flow.length) clean[id] = "all";
        else if (steps.length > 0) clean[id] = steps;
    });
    return Object.keys(clean).length > 0 ? { random: false, chains: clean } : DEFAULT_CHAIN_PICKER;
};

export const loadChainPicker = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(TOURNAMENT_PICKER_LS_KEY) || "null");
        if (!parsed || parsed.random) return DEFAULT_CHAIN_PICKER;
        if (parsed.chains) return normalizeChains(parsed.chains);
        const migrated = {};
        (Array.isArray(parsed.ids) ? parsed.ids : []).forEach((typeId) => {
            const chain = chainOfType(typeId);
            if (!chain) return;
            if (chain.stepTypes) {
                const step = Object.keys(chain.stepTypes).find((key) => chain.stepTypes[key] === typeId);
                migrated[chain.id] = migrated[chain.id] === "all" ? "all" : [...(migrated[chain.id] ?? []), step];
            } else migrated[chain.id] = "all";
        });
        return normalizeChains(migrated);
    } catch {
        return DEFAULT_CHAIN_PICKER;
    }
};

export const saveChainPicker = (picker) => {
    try {
        localStorage.setItem(TOURNAMENT_PICKER_LS_KEY, JSON.stringify(picker));
    } catch {
        console.error("Couldn't save the tournament choice");
    }
};

export const chainPickOf = (picker, chainId) => (picker?.random ? null : picker?.chains?.[chainId] ?? null);

export const isStepPicked = (picker, chainId, stepId) => {
    const pick = chainPickOf(picker, chainId);
    return pick === "all" || (Array.isArray(pick) && pick.includes(stepId));
};

export const toggleChainPick = (picker, chainId) => {
    const chains = picker?.random ? {} : { ...(picker?.chains ?? {}) };
    if (chains[chainId] === "all") delete chains[chainId];
    else chains[chainId] = "all";
    return normalizeChains(chains);
};

export const toggleStepPick = (picker, chainId, stepId) => {
    const chain = chainById(chainId);
    if (!chain) return picker;
    const chains = picker?.random ? {} : { ...(picker?.chains ?? {}) };
    const current = chains[chainId] === "all" ? chain.flow : chains[chainId] ?? [];
    chains[chainId] = current.includes(stepId) ? current.filter((step) => step !== stepId) : [...current, stepId];
    return normalizeChains(chains);
};

export const resolveExhibitionPlan = (picker, rng = Math.random) => {
    if (!picker || picker.random) return null;
    const ids = Object.keys(picker.chains ?? {}).filter((id) => chainById(id));
    if (ids.length === 0) return null;
    const id = ids[Math.floor(rng() * ids.length)];
    const chain = chainById(id);
    const pick = picker.chains[id];
    const steps = chain.flow.filter((step) => pick === "all" || pick.includes(step));
    return steps.length > 0 ? { chain: id, steps } : null;
};

export const planStartType = (plan) => {
    const chain = chainById(plan?.chain);
    if (!chain) return null;
    return chain.stepTypes ? chain.stepTypes[plan.steps[0]] : chain.startType;
};

export const planNextStep = (plan, currentStep) => {
    const chain = chainById(plan?.chain);
    if (!chain) return null;
    const at = chain.flow.indexOf(currentStep);
    if (at < 0) return null;
    return chain.flow.slice(at + 1).find((step) => plan.steps.includes(step)) ?? null;
};

export const loadExhibitionPlan = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(EXHIBITION_PLAN_LS_KEY) || "null");
        const chain = chainById(parsed?.chain);
        if (!chain || !Array.isArray(parsed.steps)) return null;
        const steps = chain.flow.filter((step) => parsed.steps.includes(step));
        return steps.length > 0 ? { chain: chain.id, steps } : null;
    } catch {
        return null;
    }
};

export const saveExhibitionPlan = (plan) => {
    try {
        if (plan) localStorage.setItem(EXHIBITION_PLAN_LS_KEY, JSON.stringify(plan));
        else localStorage.removeItem(EXHIBITION_PLAN_LS_KEY);
    } catch {
        console.error("Couldn't save the exhibition");
    }
};
