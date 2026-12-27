import { fitTitle } from "../../../components/TabTitle/tabTitle.js";
import { difficultyName } from "./config.js";

const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const long = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

const pointsText = (points) => (Math.abs(points) < 10000 ? long : short).format(Math.floor(points));

export const runTitle = (g) => {
    if (g.showHallOfFame) return "Gambling Hall of Fame";
    if (g.showDifficultyOverlay || !g.difficulty) return "Gambling Page";
    const mode = difficultyName(g.difficulty);
    if (g.showIntro) return `${mode} · New run`;
    if (g.showGameOverScreen) return `${mode} · ${g.isGameWon ? "Run won" : "Run lost"}`;
    if (g.isSeriesActive) return `You ${g.playerWonSets}:${g.playerLostSets} House`;
    const points = pointsText(g.currentPoints);
    return fitTitle(`${points} of ${pointsText(g.goalPoints)} · ${mode}`, `${points} · ${mode}`);
};
