import { createContext, useContext } from "react";

export const GAMES = {
    special: { key: "special", label: "Special Mode" },
    gambling: { key: "gambling", label: "Gambling Page" },
};

export const GAME_KEYS = Object.keys(GAMES);

export const gameOfPath = (path) => (path.startsWith("/gambling") ? "gambling" : "special");

export const ActiveGameContext = createContext("special");

export const useActiveGame = () => useContext(ActiveGameContext);

export const SettingsOpenContext = createContext({ open: false, setOpen: () => {} });

export const SettingsChangeContext = createContext(() => {});

export const useSettingsOpen = () => useContext(SettingsOpenContext);
