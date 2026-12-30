const OFFICIAL_KEYS = { pem: "pem_official", pgx: "pgx_official", stormdraft: "swc_official", faceoff: "faceoff_official" };

export const erKeyOf = (hud, official) => OFFICIAL_KEYS[official] ?? hud;
