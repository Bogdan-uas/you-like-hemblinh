import { createContext } from "react";

export const PickSideContext = createContext(null);

const OFFICIAL_LOOKS = {
    pem: "pem_official",
    pgx: "pgx_official",
    stormdraft: "swc_official",
    lotus: "bloom",
    faceoff: "faceoff_official",
};

export const pickLookOf = (seriesHud, hostId, phase) => {
    if (phase === "skyline") return "skylines";
    if (seriesHud === "official") return "classic";
    return OFFICIAL_LOOKS[hostId] ?? seriesHud;
};
