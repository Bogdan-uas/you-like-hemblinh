export const DAILY_TIERS = [
    { min: 365, key: "eternal", label: "Eternal", a: "#fff2a8", b: "#ff8ad8", c: "#5fd8ff" },
    { min: 100, key: "eclipse", label: "Eclipse", a: "#e4dbff", b: "#8f6bff", c: "#2a1a6e" },
    { min: 30, key: "zenith", label: "Zenith", a: "#fff7c2", b: "#ffc21a", c: "#e07b00" },
    { min: 7, key: "sunrise", label: "Sunrise", a: "#ffd9a0", b: "#ff8a3d", c: "#c8401a" },
    { min: 1, key: "dawn", label: "Dawn", a: "#ffe9c4", b: "#f2b35a", c: "#b9741f" },
    { min: 0, key: "none", label: "No streak", a: "#f0f1f6", b: "#b9bcc8", c: "#8b8fa3" },
];

export const dailyTierOf = (streak) => DAILY_TIERS.find((tier) => streak >= tier.min) ?? DAILY_TIERS[DAILY_TIERS.length - 1];
