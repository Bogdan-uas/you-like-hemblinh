import { CstEnd, EssEnd, EwcEnd, FaceoffEnd, FaceoffOfficialEnd, GccEnd, GplEnd, PbsEnd, PemEnd, PemOfficialEnd, PgxEnd, PgxOfficialEnd, SwcEnd, SwcOfficialEnd } from "./ErEndsA.jsx";
import { BloomEnd, CompassEnd, FivefoldEnd, FortuneEnd, IslandEnd, LotusEnd, NightfallEnd, NorthlightEnd } from "./ErEndsB.jsx";

export const END_SCREENS = {
    pem: PemEnd,
    pem_official: PemOfficialEnd,
    gpl: GplEnd,
    gcc: GccEnd,
    pgx: PgxEnd,
    pgx_official: PgxOfficialEnd,
    cst: CstEnd,
    faceoff: FaceoffEnd,
    faceoff_official: FaceoffOfficialEnd,
    pbs: PbsEnd,
    swc: SwcEnd,
    swc_official: SwcOfficialEnd,
    ewc: EwcEnd,
    ess: EssEnd,
    nightfall: NightfallEnd,
    northlight: NorthlightEnd,
    lotus: LotusEnd,
    bloom: BloomEnd,
    fortune: FortuneEnd,
    compass: CompassEnd,
    island: IslandEnd,
};

export const FALLBACK_END = FivefoldEnd;
