export const RAINBOW = [
    { name: "Red", color: "#ff3b3b" },
    { name: "Orange", color: "#ff8a1f" },
    { name: "Yellow", color: "#ffe11f" },
    { name: "Green", color: "#25b84a" },
    { name: "Blue", color: "#2f5bff" },
    { name: "Indigo", color: "#5a1fa8" },
    { name: "Violet", color: "#a35cf0" },
];

export const STAGES = ["none", "riddle", "cracked", "witness", "met"];

export const PHANTOM_TEAM = {
    id: "phantom",
    key: "phantom",
    name: "Phantom",
    color: "#c9d2f0",
    gradient: "radial-gradient(circle at 38% 32%, #ffffff 0%, #dfe5fb 30%, #8f98c4 72%, #3c4166 100%)",
    shadow: "0 0 18px rgba(196, 210, 255, 0.75)",
};

export const PHANTOM_TROPHY_NAME = "The Veil";
export const PHANTOM_CITY = { lat: -48.88, lon: -123.39, name: "Point Nemo" };
export const PHANTOM_ENGINE = 2;
export const PHANTOM_RATING_EDGE = 110;

export const PHANTOM_SERIES_TEAM = {
    ...PHANTOM_TEAM,
    color: "#5a6192",
    gradient: "linear-gradient(180deg, #a4abd8 0%, #5a6192 45%, #2f3459 100%)",
    hoverOn: "#474d78",
    unlitColor: "#9ea3bf",
    unlitGradient: "linear-gradient(180deg, #c6c9dc 0%, #9ea3bf 45%, #80869f 100%)",
    shadow: "0 0 14px rgba(90, 97, 146, 0.55)",
};

export const emptyEgg = () => ({ stage: "none", rainbow: 0, witnessId: null, attempts: [], won: null });

export const eggOf = (progress) => ({ ...emptyEgg(), ...(progress?.egg ?? {}) });

export const stageAtLeast = (egg, stage) => STAGES.indexOf(egg?.stage ?? "none") >= STAGES.indexOf(stage);

export const rainbowStep = (egg, { pickedName, correct, tie }) => {
    if (egg.stage !== "riddle" || tie) return null;
    const expected = RAINBOW[egg.rainbow];
    if (!expected || pickedName !== expected.name) return null;
    if (!correct) return egg.rainbow ? { egg: { ...egg, rainbow: 0 }, glint: { color: "#6b6f86", broken: true } } : null;
    const rainbow = egg.rainbow + 1;
    const done = rainbow >= RAINBOW.length;
    return { egg: { ...egg, rainbow, stage: done ? "cracked" : egg.stage, crackedAt: done ? new Date().toISOString() : egg.crackedAt }, glint: { color: expected.color, done } };
};

const CHARS = "0123456789abcdefghijklmnopqrstuvwxyz";

const encodeRoll = (value) => {
    const n = Math.max(0, Math.min(1295, Math.round(value * 100)));
    return CHARS[Math.floor(n / 36)] + CHARS[n % 36];
};

const decodeRoll = (text) => (CHARS.indexOf(text[0]) * 36 + CHARS.indexOf(text[1])) / 100;

const pairAt = (tape = "", index) => (tape.length >= (index + 1) * 4 ? { left: decodeRoll(tape.slice(index * 4, index * 4 + 2)), right: decodeRoll(tape.slice(index * 4 + 2, index * 4 + 4)) } : null);

export const canRewatch = (attempt) => attempt?.engine === PHANTOM_ENGINE && !!attempt.tape;

const usedPairs = new WeakMap();

export const phantomPair = (prev, live) => {
    const ph = prev?.phantom;
    if (!ph) return live();
    const pair = (ph.replay ? pairAt(ph.tape, ph.cursor ?? 0) : null) ?? live();
    usedPairs.set(prev, pair);
    return pair;
};

export const withPhantomTape = (update) => (prev) => {
    const next = update(prev);
    const ph = prev?.phantom;
    const pair = ph ? usedPairs.get(prev) : null;
    if (!pair || !next || next === prev) return next;
    return { ...next, phantom: ph.replay ? { ...ph, cursor: (ph.cursor ?? 0) + 1 } : { ...ph, tape: ph.tape + encodeRoll(pair.left) + encodeRoll(pair.right) } };
};

export const phantomTurn = (state, live) => {
    const ph = state?.phantom;
    if (!ph) return { penaltyTurn: live };
    if (ph.replay) {
        const mark = (ph.turns ?? "")[ph.turnCursor ?? 0];
        return { penaltyTurn: mark === "l" ? "left" : mark === "r" ? "right" : live, phantom: { ...ph, turnCursor: (ph.turnCursor ?? 0) + 1 } };
    }
    return { penaltyTurn: live, phantom: { ...ph, turns: (ph.turns ?? "") + (live === "left" ? "l" : "r") } };
};

export const witnessOf = (teams, id) => teams.find((team) => String(team.id) === String(id)) ?? null;

export const formatEggDate = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
