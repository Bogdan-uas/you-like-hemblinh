import { PemSilverTrophy, PemGoldTrophy, FivefoldTrophy, NightfallTrophy, ClashTrophy, NorthlightTrophy, LotusAcTrophy, EloClashTrophy, FortuneTrophy, CompassTrophy, IslandTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, Tier15Medal, PlaceMedal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { getPemSeriesConfig } from "./pemConfig.js";
import { TEAM_PLACINGS_LS_KEY } from "./storageKeys.js";
import { PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID, STORMDRAFT_CLASH_TYPE_ID, NORTHLIGHT_TYPE_ID, LOTUS_TYPE_ID, FACEOFF_ELO_TYPE_ID, FORTUNE_TYPE_ID, COMPASS_TYPE_ID, CLUTCH_ISLAND_TYPE_ID, GPL_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "./tournamentTypes.jsx";

export const LOW_EVENT_TROPHIES = [
    { key: "eloClashWins", label: FACEOFF_ELO_TYPE_ID, Icon: EloClashTrophy },
    { key: "compassWins", label: COMPASS_TYPE_ID, Icon: CompassTrophy },
    { key: "fortuneWins", label: FORTUNE_TYPE_ID, Icon: FortuneTrophy },
    { key: "islandWins", label: CLUTCH_ISLAND_TYPE_ID, Icon: IslandTrophy },
];

export const isLowEventTrophy = (key) => LOW_EVENT_TROPHIES.some((trophy) => trophy.key === key);

export const EMPTY_TEAM_PLACINGS = {
    wins: 0,
    seconds: 0,
    thirds: 0,
    tier1Wins: 0,
    pemBigWins: 0,
    fivefoldWins: 0,
    nightfallWins: 0,
    clashWins: 0,
    northlightWins: 0,
    lotusWins: 0,
    eloClashWins: 0,
    compassWins: 0,
    fortuneWins: 0,
    islandWins: 0,
    gplWins: 0,
    pbsWins: 0,
    pgxWins: 0,
    essWins: 0,
    swcWins: 0,
    ewcWins: 0,
    pmsFinalWins: 0,
    pmWorldWins: 0,
    ewcSeconds: 0,
    ewcThirds: 0,
    tier1Seconds: 0,
    tier1Thirds: 0,
    tier15Wins: 0,
    tier15Seconds: 0,
    tier15Thirds: 0,
    tier2Wins: 0,
    tier2Seconds: 0,
    tier2Thirds: 0,
};

export const tier1SecondPlaces = (p) => (p?.tier1Seconds ?? 0) + (p?.ewcSeconds ?? 0);
export const tier1ThirdPlaces = (p) => (p?.tier1Thirds ?? 0) + (p?.ewcThirds ?? 0);

export const totalSecondPlaces = (p) => (p?.seconds ?? 0) + tier1SecondPlaces(p) + (p?.tier15Seconds ?? 0) + (p?.tier2Seconds ?? 0);
export const totalThirdPlaces = (p) => (p?.thirds ?? 0) + tier1ThirdPlaces(p) + (p?.tier15Thirds ?? 0) + (p?.tier2Thirds ?? 0);

export const buildDefaultTeamPlacings = (teams) => {
    const out = {};
    teams.forEach((t) => {
        out[t.id] = { ...EMPTY_TEAM_PLACINGS };
    });
    return out;
};

export const loadTeamPlacings = (teams) => {
    try {
        const raw = localStorage.getItem(TEAM_PLACINGS_LS_KEY);
        const base = buildDefaultTeamPlacings(teams);
        if (!raw) return base;

        const parsed = JSON.parse(raw);
        teams.forEach((t) => {
            const v = parsed?.[t.id];
            if (!v) return;
            base[t.id] = {
                wins: Math.max(0, Number(v.wins) || 0),
                seconds: Math.max(0, Number(v.seconds) || 0),
                thirds: Math.max(0, Number(v.thirds) || 0),
                tier1Wins: Math.max(0, Number(v.tier1Wins) || 0),
                pemBigWins: Math.max(0, Number(v.pemBigWins) || 0),
                fivefoldWins: Math.max(0, Number(v.fivefoldWins) || 0),
                nightfallWins: Math.max(0, Number(v.nightfallWins) || 0),
                clashWins: Math.max(0, Number(v.clashWins) || 0),
                northlightWins: Math.max(0, Number(v.northlightWins) || 0),
                lotusWins: Math.max(0, Number(v.lotusWins) || 0),
                eloClashWins: Math.max(0, Number(v.eloClashWins) || 0),
                compassWins: Math.max(0, Number(v.compassWins) || 0),
                fortuneWins: Math.max(0, Number(v.fortuneWins) || 0),
                islandWins: Math.max(0, Number(v.islandWins) || 0),
                gplWins: Math.max(0, Number(v.gplWins) || 0),
                pbsWins: Math.max(0, Number(v.pbsWins) || 0),
                pgxWins: Math.max(0, Number(v.pgxWins) || 0),
                essWins: Math.max(0, Number(v.essWins) || 0),
                swcWins: Math.max(0, Number(v.swcWins) || 0),
                ewcWins: Math.max(0, Number(v.ewcWins) || 0),
                pmsFinalWins: Math.max(0, Number(v.pmsFinalWins) || 0),
                pmWorldWins: Math.max(0, Number(v.pmWorldWins) || 0),
                ewcSeconds: Math.max(0, Number(v.ewcSeconds) || 0),
                ewcThirds: Math.max(0, Number(v.ewcThirds) || 0),
                tier1Seconds: Math.max(0, Number(v.tier1Seconds) || 0),
                tier1Thirds: Math.max(0, Number(v.tier1Thirds) || 0),
                tier15Wins: Math.max(0, Number(v.tier15Wins) || 0),
                tier15Seconds: Math.max(0, Number(v.tier15Seconds) || 0),
                tier15Thirds: Math.max(0, Number(v.tier15Thirds) || 0),
                tier2Wins: Math.max(0, Number(v.tier2Wins) || 0),
                tier2Seconds: Math.max(0, Number(v.tier2Seconds) || 0),
                tier2Thirds: Math.max(0, Number(v.tier2Thirds) || 0),
            };
        });
        return base;
    } catch {
        return buildDefaultTeamPlacings(teams);
    }
};

export const saveTeamPlacings = (placings) => {
    try {
        localStorage.setItem(TEAM_PLACINGS_LS_KEY, JSON.stringify(placings));
    } catch {
        console.error("Couldn't save tournament placings");
    }
};

const medalBreakdownText = (official, tier1, tier2, tier15 = 0) =>
    [
        official > 0 ? `${official} from Official${official === 1 ? "" : "s"}` : null,
        tier1 > 0 ? `${tier1} from Tier 1 tournament${tier1 === 1 ? "" : "s"}` : null,
        tier15 > 0 ? `${tier15} from Tier 1.5 tournament${tier15 === 1 ? "" : "s"}` : null,
        tier2 > 0 ? `${tier2} from Tier 2 tournament${tier2 === 1 ? "" : "s"}` : null,
    ].filter(Boolean).join(", ");

const medalBreakdownTitle = (official, tier1, tier2, tier15 = 0) =>
    tier1 > 0 || tier2 > 0 || tier15 > 0 ? medalBreakdownText(official, tier1, tier2, tier15) : null;

const pemTrophyTitle = (type, n) => `${n} from ${getPemSeriesConfig(type).label}${n === 1 ? "" : "s"}`;

export const buildPlacingItems = (p, trophyIcon, tier1TrophyIcon = <PemSilverTrophy />) => {
    const items = [];
    if ((p?.wins ?? 0) > 0) items.push({ key: "wins", icon: trophyIcon, value: p.wins, title: null });
    if ((p?.ewcWins ?? 0) > 0) {
        items.push({ key: "ewcWins", icon: <EwcTrophy />, value: p.ewcWins, title: `${p.ewcWins} from ${EWC_TYPE_ID}${p.ewcWins === 1 ? "" : "s"}` });
    }
    if ((p?.pmWorldWins ?? 0) > 0) {
        items.push({ key: "pmWorldWins", icon: <PremierWorldTrophy />, value: p.pmWorldWins, title: `${p.pmWorldWins} from ${PREMIER_WORLD_TYPE_ID}${p.pmWorldWins === 1 ? "" : "s"}` });
    }
    if ((p?.pemBigWins ?? 0) > 0) {
        items.push({ key: "pemBigWins", icon: <PemGoldTrophy />, value: p.pemBigWins, title: pemTrophyTitle(PEM_BIG_TYPE_ID, p.pemBigWins) });
    }
    if ((p?.fivefoldWins ?? 0) > 0) {
        items.push({ key: "fivefoldWins", icon: <FivefoldTrophy />, value: p.fivefoldWins, title: pemTrophyTitle(FIVEFOLD_MASTERS_TYPE_ID, p.fivefoldWins) });
    }
    if ((p?.gplWins ?? 0) > 0) {
        items.push({ key: "gplWins", icon: <GplTrophy />, value: p.gplWins, title: `${p.gplWins} from ${GPL_TYPE_ID}${p.gplWins === 1 ? "" : "s"}` });
    }
    if ((p?.pbsWins ?? 0) > 0) {
        items.push({ key: "pbsWins", icon: <PbsTrophy />, value: p.pbsWins, title: `${p.pbsWins} from ${PBS_TYPE_ID}` });
    }
    if ((p?.pgxWins ?? 0) > 0) {
        items.push({ key: "pgxWins", icon: <PgxTrophy />, value: p.pgxWins, title: `${p.pgxWins} from ${PGX_GM_TYPE_ID}` });
    }
    if ((p?.pmsFinalWins ?? 0) > 0) {
        items.push({ key: "pmsFinalWins", icon: <PremierSeasonTrophy />, value: p.pmsFinalWins, title: `${p.pmsFinalWins} from ${PREMIER_FINAL_TYPE_ID}${p.pmsFinalWins === 1 ? "" : "s"}` });
    }
    if ((p?.tier1Wins ?? 0) > 0) {
        items.push({ key: "tier1Wins", icon: tier1TrophyIcon, value: p.tier1Wins, title: pemTrophyTitle(PEM_SMALL_TYPE_ID, p.tier1Wins) });
    }
    if ((p?.nightfallWins ?? 0) > 0) {
        items.push({ key: "nightfallWins", icon: <NightfallTrophy />, value: p.nightfallWins, title: pemTrophyTitle(NIGHTFALL_MASTERS_TYPE_ID, p.nightfallWins) });
    }
    if ((p?.clashWins ?? 0) > 0) {
        items.push({ key: "clashWins", icon: <ClashTrophy />, value: p.clashWins, title: `${p.clashWins} from ${STORMDRAFT_CLASH_TYPE_ID}` });
    }
    if ((p?.northlightWins ?? 0) > 0) {
        items.push({ key: "northlightWins", icon: <NorthlightTrophy />, value: p.northlightWins, title: `${p.northlightWins} from ${NORTHLIGHT_TYPE_ID}` });
    }
    if ((p?.lotusWins ?? 0) > 0) {
        items.push({ key: "lotusWins", icon: <LotusAcTrophy />, value: p.lotusWins, title: `${p.lotusWins} from ${LOTUS_TYPE_ID}` });
    }
    LOW_EVENT_TROPHIES.forEach((trophy) => {
        const { key, label } = trophy;
        if ((p?.[key] ?? 0) > 0) items.push({ key, icon: <trophy.Icon />, value: p[key], title: `${p[key]} from ${label}` });
    });
    if ((p?.essWins ?? 0) > 0) {
        items.push({ key: "essWins", icon: <EssTrophy />, value: p.essWins, title: `${p.essWins} from ${ESS_TYPE_ID}` });
    }
    if ((p?.swcWins ?? 0) > 0) {
        items.push({ key: "swcWins", icon: <SwcTrophy />, value: p.swcWins, title: `${p.swcWins} from ${SWC_TYPE_ID}` });
    }
    if ((p?.tier15Wins ?? 0) > 0) {
        items.push({ key: "tier15Wins", icon: <Tier15Medal />, value: p.tier15Wins, title: medalBreakdownText(0, 0, 0, p.tier15Wins) });
    }
    if ((p?.tier2Wins ?? 0) > 0) {
        items.push({ key: "tier2Wins", icon: <PlaceMedal place={1} />, value: p.tier2Wins, title: medalBreakdownText(0, 0, p.tier2Wins) });
    }
    const seconds = totalSecondPlaces(p);
    if (seconds > 0) {
        items.push({ key: "seconds", icon: <PlaceMedal place={2} />, value: seconds, title: medalBreakdownTitle(p?.seconds ?? 0, tier1SecondPlaces(p), p?.tier2Seconds ?? 0, p?.tier15Seconds ?? 0) });
    }
    const thirds = totalThirdPlaces(p);
    if (thirds > 0) {
        items.push({ key: "thirds", icon: <PlaceMedal place={3} />, value: thirds, title: medalBreakdownTitle(p?.thirds ?? 0, tier1ThirdPlaces(p), p?.tier2Thirds ?? 0, p?.tier15Thirds ?? 0) });
    }
    return items;
};

export const trophyCountToDisplay = (n) => {
    if (!n) return null;
    if (n < 11) return { mode: "icons", n };
    return { mode: "count", n };
};
