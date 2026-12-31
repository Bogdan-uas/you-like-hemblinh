import { drawTeamLogo } from "./drawTeamLogo.js";
import { keyOf, lookOf } from "./teamLook.js";
import { getAllTeams64 } from "../pages/SpecialModePage/logic/teams.js";

const hueOf = (hex) => {
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const top = Math.max(r, g, b);
    const span = top - Math.min(r, g, b);
    if (span < 0.12) return 400 + top;
    const turn = top === r ? ((g - b) / span) % 6 : top === g ? (b - r) / span + 2 : (r - g) / span + 4;
    return (turn * 60 + 375) % 360;
};

const TEAMS = getAllTeams64();

export const TEAM_SPECTRUM = TEAMS.map((team) => team.color.slice(0, 7)).sort((a, b) => hueOf(a) - hueOf(b));

export const EMBLEM_BANNERS = ["Red", "Orange", "Gold", "Lime", "Teal", "Blue", "Violet", "Pink"].map((name) => {
    const team = TEAMS.find((entry) => entry.name === name) ?? TEAMS[0];
    return { name, team, color: team.color.slice(0, 7), on: lookOf(team).on };
});

const pictures = new Map();
const SIZE = 112;

export const logoPictureOf = (team) => {
    const key = keyOf(team);
    if (!pictures.has(key)) {
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const g = canvas.getContext("2d");
        g.translate(SIZE / 2, SIZE / 2);
        drawTeamLogo(g, key, SIZE / 1.24);
        pictures.set(key, canvas.toDataURL());
    }
    return pictures.get(key);
};
