const SKINS = new Set(["pem", "gpl", "gcc", "pbs", "pgx", "ess", "swc", "ewc", "cst", "lotus", "northlight", "faceoff", "bounty", "fortune", "compass", "island", "nightfall"]);

const OFFICIAL_SKINS = { lotus: "bloom", faceoff: "sovereign", pem: "paragon", pgx: "dominion", stormdraft: "tempest", premier: "apex", elite: "bastion" };

export const skinOf = (hud, official) => (official in OFFICIAL_SKINS ? OFFICIAL_SKINS[official] : SKINS.has(hud) ? hud : undefined);

const letterRoom = (letter) => (/[iljtfr]/i.test(letter) ? 0.72 : /[mw]/i.test(letter) ? 1.4 : 1);

const nameLength = (team) => (team?.name ? Math.round([...team.name].reduce((sum, letter) => sum + letterRoom(letter), 4.8) * 10) / 10 : 3);

const EMPTY_HALF = "#464b56";

const previewColor = (team) => (team ? `color-mix(in srgb, ${team.color} 72%, #23252b)` : EMPTY_HALF);

const discVarsOf = (side, team, feed) => {
    if (team) return { [`--fa-${side}`]: team.color, [`--fb-${side}`]: team.color, [`--glow-${side}`]: team.color, [`--ring-${side}`]: "rgba(255, 255, 255, 0.78)" };
    const [first, second] = feed ?? [];
    if (!first && !second) return {};
    return {
        [`--fa-${side}`]: previewColor(first),
        [`--fb-${side}`]: previewColor(second),
        [`--glow-${side}`]: `color-mix(in srgb, ${first?.color ?? EMPTY_HALF}, ${second?.color ?? EMPTY_HALF})`,
        [`--split-${side}`]: "rgba(255, 255, 255, 0.6)",
    };
};

export const cardVarsOf = (leftTeam, rightTeam, bestOf = 1, scoreLeft = 0, scoreRight = 0, feeds = []) => ({
    "--tl": leftTeam?.color,
    "--tr": rightTeam?.color,
    ...discVarsOf("left", leftTeam, feeds[0]),
    ...discVarsOf("right", rightTeam, feeds[1]),
    "--len-left": nameLength(leftTeam),
    "--len-right": nameLength(rightTeam),
    ...(bestOf > 1 ? { "--need": Math.ceil(bestOf / 2), "--won-left": scoreLeft ?? 0, "--won-right": scoreRight ?? 0 } : {}),
});

export const eliteOf = (event) => (event === "ecl" ? "ecl" : ["ess", "essCh", "essLq"].includes(event) ? "ess" : undefined);
