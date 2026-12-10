import { BountyMini, SeasonMini, WorldMini } from "./PremierMinis.jsx";
import { ClashMini, FivefoldMini, GrandmastersMini, LotusAsiaMini, NightfallMini, NorthlightMini, WorldStormMini } from "./EventMinis.jsx";
import { BastionMini, StarSeriesMini } from "./ClassicMinis.jsx";
import { GplMini, ParagonMini, PemBigMini, PemSmallMini } from "./GlobalMinis.jsx";
import { ApexMini, BloomMini, DominionMini, SovereignMini, TempestMini } from "./HostMinis.jsx";
import { CompassMini, EloMini, FortuneMini, IslandMini } from "./LowEventMinis.jsx";

const EVENT_VIEW = { x: -10, y: -10, w: 260, h: 352 };
const HOST_VIEW = { x: -14, y: -18, w: 268, h: 382 };

export const MINI_LOOKS = {
    eloclash: { Mini: EloMini, view: { x: -2, y: -4, w: 244, h: 342 } },
    compass: { Mini: CompassMini, view: { x: -6, y: -4, w: 252, h: 340 } },
    fortune: { Mini: FortuneMini, view: { x: 2, y: -2, w: 236, h: 332 } },
    island: { Mini: IslandMini, view: { x: -10, y: -6, w: 260, h: 344 } },
    fivefold: { Mini: FivefoldMini, view: { x: -4, y: -8, w: 248, h: 360 } },
    nightfall: { Mini: NightfallMini, view: EVENT_VIEW },
    clash: { Mini: ClashMini, view: { x: -12, y: -14, w: 264, h: 354 } },
    northlight: { Mini: NorthlightMini, view: { x: -14, y: -10, w: 268, h: 350 } },
    lotusac: { Mini: LotusAsiaMini, view: { x: -22, y: -8, w: 284, h: 348 } },
    pgx: { Mini: GrandmastersMini, view: { x: 2, y: -10, w: 236, h: 350 } },
    swc: { Mini: WorldStormMini, view: { x: 8, y: -14, w: 226, h: 354 } },
    bounty: { Mini: BountyMini, view: EVENT_VIEW },
    season: { Mini: SeasonMini, view: EVENT_VIEW },
    premierworld: { Mini: WorldMini, view: { x: -16, y: -14, w: 272, h: 354 } },
    gpl: { Mini: GplMini, view: { x: 162, y: 130, w: 188, h: 408 }, white: true },
    pemsmall: { Mini: PemSmallMini, view: { x: -2, y: 4, w: 244, h: 274 }, white: true },
    pembig: { Mini: PemBigMini, view: { x: 44, y: 6, w: 152, h: 384 }, white: true },
    ess: { Mini: StarSeriesMini, view: { x: -14, y: -14, w: 268, h: 354 } },
    "official-pem": { Mini: ParagonMini, view: { x: 12, y: 0, w: 216, h: 356 }, white: true },
    "official-elite": { Mini: BastionMini, view: { x: -14, y: -6, w: 268, h: 370 } },
    "official-pgx": { Mini: DominionMini, view: HOST_VIEW },
    "official-premier": { Mini: ApexMini, view: HOST_VIEW },
    "official-stormdraft": { Mini: TempestMini, view: HOST_VIEW },
    "official-lotus": { Mini: BloomMini, view: HOST_VIEW },
    "official-faceoff": { Mini: SovereignMini, view: HOST_VIEW },
};
