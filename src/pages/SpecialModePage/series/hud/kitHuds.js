import { FortuneScorebug, FortuneIntro, FortuneRow, FortuneBoard, FortuneSets, FortuneErTrack, FortuneExtendedRoundsOverlay, FortuneDuel } from "./FortuneHud.jsx";
import { CompassScorebug, CompassIntro, CompassRow, CompassBoard, CompassSets, CompassErTrack, CompassExtendedRoundsOverlay, CompassDuel } from "./CompassHud.jsx";
import { IslandScorebug, IslandIntro, IslandRow, IslandBoard, IslandSets, IslandErTrack, IslandExtendedRoundsOverlay, IslandDuel } from "./IslandHud.jsx";
import { BloomScorebug, BloomIntro, BloomRow, BloomBoard, BloomSets, BloomErTrack, BloomExtendedRoundsOverlay, BloomDuel } from "./BloomHud.jsx";

export const KIT_HUDS = {
    fortune: {
        Scorebug: FortuneScorebug,
        Intro: FortuneIntro,
        Row: FortuneRow,
        Board: FortuneBoard,
        Sets: FortuneSets,
        ErTrack: FortuneErTrack,
        ErOverlay: FortuneExtendedRoundsOverlay,
        Duel: FortuneDuel,
        rowWidth: "940px",
    },
    compass: {
        Scorebug: CompassScorebug,
        Intro: CompassIntro,
        Row: CompassRow,
        Board: CompassBoard,
        Sets: CompassSets,
        ErTrack: CompassErTrack,
        ErOverlay: CompassExtendedRoundsOverlay,
        Duel: CompassDuel,
        rowWidth: "940px",
    },
    island: {
        Scorebug: IslandScorebug,
        Intro: IslandIntro,
        Row: IslandRow,
        Board: IslandBoard,
        Sets: IslandSets,
        ErTrack: IslandErTrack,
        ErOverlay: IslandExtendedRoundsOverlay,
        Duel: IslandDuel,
        rowWidth: "940px",
    },
    bloom: {
        Scorebug: BloomScorebug,
        Intro: BloomIntro,
        Row: BloomRow,
        Board: BloomBoard,
        Sets: BloomSets,
        ErTrack: BloomErTrack,
        ErOverlay: BloomExtendedRoundsOverlay,
        Duel: BloomDuel,
        rowWidth: "860px",
    },
};

export const kitHudOf = (hud, official = null) => KIT_HUDS[hud === "lotus" && official === "lotus" ? "bloom" : hud] ?? null;
