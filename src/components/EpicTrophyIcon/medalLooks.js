export const MEDAL_METALS = {
    1: ["#4a3000", "#9a6b00", "#d9a514", "#ffd84a", "#fff6c8"],
    2: ["#353a43", "#787f8b", "#b6bcc6", "#e2e5ea", "#ffffff"],
    3: ["#361a07", "#7a431a", "#b56d34", "#e0a06a", "#ffe1c2"],
};

export const MEDAL_LOOKS = {
    fivefold: { shape: "shield", ribbon: ["#2a347a", "#0b0f2c", "#ffd95a"], crop: 0.63 },
    nightfall: { shape: "circle", ribbon: ["#4b2fa8", "#150a3d", "#d9ccff"], crop: 0.7 },
    pembig: { shape: "octagon", ribbon: ["#c49000", "#4f3900", "#fff1a8"], crop: 0.67 },
    pemsmall: { shape: "octagon", ribbon: ["#8a8fa0", "#3a3d4a", "#ffffff"], crop: 0.6 },
    clash: { shape: "diamond", ribbon: ["#34507e", "#0c1628", "#9fd8ff"], crop: 0.74 },
    northlight: { shape: "crest", ribbon: ["#1d5a73", "#081b26", "#7dffcf"], crop: 0.62 },
    lotusac: { shape: "petal", ribbon: ["#4a2440", "#140a14", "#f2c230"], crop: 0.6 },
    eloclash: { shape: "chevron", ribbon: ["#b8430a", "#1d0d05", "#ff8a4d"], crop: 0.6 },
    fortune: { shape: "scallop", ribbon: ["#9a6a16", "#0a3b27", "#fbe39a"], crop: 0.64 },
    compass: { shape: "compass", ribbon: ["#1c5f74", "#071d29", "#f3c677"], crop: 0.72 },
    island: { shape: "oval", ribbon: ["#d2543f", "#3a1030", "#ffd27a"], crop: 0.7 },
    swc: { shape: "hexagon", ribbon: ["#2f8dff", "#0a2a78", "#8fd3ff"], crop: 0.7 },
    ess: { shape: "shield", ribbon: ["#d9142b", "#5e0612", "#ff7a86"], crop: 0.72 },
    pgx: { shape: "crest", ribbon: ["#7a5a12", "#2b1f05", "#ffd23c"], crop: 0.62 },
    bounty: { shape: "triangle", ribbon: ["#12b36a", "#06452a", "#9dffcf"], crop: 0.86 },
    season: { shape: "triangle", ribbon: ["#5b6478", "#1c2029", "#e3e7f0"], crop: 0.82 },
    premierworld: { shape: "triangle", ribbon: ["#b88a12", "#3a2a04", "#ffe58a"], crop: 0.85 },
    gpl: { shape: "capsule", ribbon: ["#3c4a8c", "#141a3a", "#ffd23c"], crop: 0.9 },
    ewc: { shape: "circle", ribbon: ["#2a2b30", "#050506", "#c8a24a"], crop: 0.7, ratio: 312 / 440 },
    original: { shape: "circle", ribbon: ["#3a3b52", "#16171f", "#ffd23c"], crop: 0.66, ratio: 236 / 290 },
    "official-pem": { shape: "octagon", ribbon: ["#3a3b52", "#16171f", "#ffd23c"], crop: 0.62 },
    "official-pgx": { shape: "crest", ribbon: ["#b00c24", "#36000a", "#f7cf5c"], crop: 0.76 },
    "official-premier": { shape: "triangle", ribbon: ["#4b34c4", "#160c52", "#2fe6f2"], crop: 0.78 },
    "official-elite": { shape: "shield", ribbon: ["#c01430", "#5c0414", "#fbcd3a"], crop: 0.74 },
    "official-stormdraft": { shape: "hexagon", ribbon: ["#2f5db4", "#060e26", "#ffb52e"], crop: 0.72 },
    "official-lotus": { shape: "petal", ribbon: ["#d02a78", "#3a0f2b", "#ffb3d6"], crop: 0.74 },
    "official-faceoff": { shape: "chevron", ribbon: ["#c22a08", "#181b24", "#ffe3cc"], crop: 0.74 },
};

export const hasTrophyMedal = (variant) => !!MEDAL_LOOKS[variant];
