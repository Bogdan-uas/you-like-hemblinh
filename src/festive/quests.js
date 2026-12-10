export const QUEST_XP = [350, 500, 650];
export const COMPLETE_XP = 1200;

export const EVENTS = {
    christmas: {
        title: "Advent Calendar",
        stamp: "Christmas",
        quests: [
            { key: "twists", goal: 12, label: "Open 12 gifts" },
            { key: "days", goal: 5, label: "Play on 5 different days of Advent" },
            { key: "correct", goal: 8, label: "Pick 8 winners" },
        ],
    },
    newYear: {
        title: "The Countdown",
        stamp: "New Year",
        quests: [
            { key: "series", goal: 10, label: "Play 10 series" },
            { key: "twists", goal: 8, label: "Watch 8 Midnight Swaps" },
            { key: "decider", goal: 2, label: "Go down to the wire twice" },
        ],
    },
    valentine: {
        title: "Follow Your Heart",
        stamp: "Valentine's Day",
        quests: [
            { key: "twists", goal: 10, label: "Deliver 10 Love Letters" },
            { key: "correct", goal: 6, label: "Pick 6 winners" },
            { key: "sweep", goal: 1, label: "Find a perfect match: pick a sweep" },
        ],
    },
    lunarNewYear: {
        title: "Spring Festival",
        stamp: "Lunar New Year",
        quests: [
            { key: "twists", goal: 10, label: "Open 10 red envelopes" },
            { key: "days", goal: 4, label: "Visit on 4 days of the festival" },
            { key: "upset", goal: 1, label: "Catch a lucky upset pick" },
        ],
    },
    stPatrick: {
        title: "Luck of the Draw",
        stamp: "St. Patrick's Day",
        quests: [
            { key: "twists", goal: 5, label: "Find 5 four-leaf clovers" },
            { key: "upset", goal: 2, label: "Ride your luck to 2 upset picks" },
            { key: "correct", goal: 7, label: "Pick 7 winners" },
        ],
    },
    aprilFools: {
        title: "Prank Week",
        stamp: "April Fools' Day",
        quests: [
            { key: "twists", goal: 6, label: "Fall for 6 pranks" },
            { key: "series", goal: 6, label: "Play 6 series" },
            { key: "comeback", goal: 1, label: "Have the last laugh: pick a comeback" },
        ],
    },
    easter: {
        title: "Egg Hunt",
        stamp: "Easter",
        quests: [
            { key: "twists", goal: 12, label: "Crack 12 eggs" },
            { key: "days", goal: 4, label: "Hunt on 4 different days" },
            { key: "correct", goal: 8, label: "Pick 8 winners" },
        ],
    },
    midsummer: {
        title: "The Longest Day",
        stamp: "Midsummer",
        quests: [
            { key: "twists", goal: 10, label: "Light 10 bonfires" },
            { key: "series", goal: 8, label: "Play 8 series" },
            { key: "overtime", goal: 2, label: "Keep the sun up: play 2 sets into overtime" },
        ],
    },
    halloween: {
        title: "Haunted Arena",
        stamp: "Halloween",
        quests: [
            { key: "twists", goal: 10, label: "Survive 10 hauntings" },
            { key: "overtime", goal: 2, label: "Let the night drag on: 2 sets into overtime" },
            { key: "upset", goal: 2, label: "Pull off 2 upset scares" },
        ],
    },
};

export const eventOf = (holidayId) => EVENTS[holidayId] ?? null;

export const emptyRun = (holiday) => ({ id: holiday.id, year: holiday.year, series: 0, correct: 0, twists: 0, days: [], upset: 0, comeback: 0, sweep: 0, decider: 0, overtime: 0, done: [], complete: null });

export const runValue = (run, key) => (key === "days" ? run?.days?.length ?? 0 : run?.[key] ?? 0);

export const runsOf = (progress) => progress?.festive?.runs ?? {};

export const runOf = (progress, holiday) => (holiday ? runsOf(progress)[holiday.key] ?? null : null);

export const albumOf = (progress) =>
    Object.values(runsOf(progress))
        .filter((run) => run.complete)
        .sort((a, b) => a.complete - b.complete);
