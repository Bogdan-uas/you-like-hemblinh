import { FestiveChip } from "../../../festive/FestiveEvent.jsx";
import { FestiveBackdrop } from "../../../festive/FestiveBackdrop.jsx";
import { FestiveShelf } from "../../../festive/FestiveShelf.jsx";
import { useEffect, useMemo, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import css from "./Season.module.css";
import tiles from "../../../components/StatTile/StatTile.module.css";
import { lookOf } from "../../../components/StatTile/statLooks.jsx";
import prog from "../progress/Progress.module.css";
import page from "../SpecialModePage.module.css";
import {
    useSeason,
    useSeasonUi,
    openSeasonScreen,
    closeSeasonScreen,
    openSeasonPreview,
    closeSeasonPreview,
    closeSeasonSummary,
    seasonPosition,
    seasonSlotInfo,
    seasonEventTotal,
    isStageSlot,
    seasonHasShowpiece,
    seasonHasPremier,
    requestHallFocus,
    getSeasonHallRecords,
    requestHallPreview,
    familyOfRecord,
    isFinalRecord,
    OFFICIAL_SEASON_TYPE,
} from "../logic/seasons.js";
import { seasonFieldPreview } from "../logic/seasonFields.js";
import { seasonRace } from "../logic/seasonStandings.js";

const awardCounts = (awards) => {
    const counts = { first: 0, second: 0, third: 0 };
    awards.forEach(({ key }) => {
        if (/^(wins|.*Wins)$/.test(key)) counts.first += 1;
        else if (/^(seconds|.*Seconds)$/.test(key)) counts.second += 1;
        else counts.third += 1;
    });
    return counts;
};
import { getTournamentTypeConfig, PEM_BIG_TYPE_ID, PEM_SMALL_TYPE_ID, GPL_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { formatTournamentNumber, tournamentLabelOf, tournamentLongLabelOf } from "../logic/tournamentNames.js";
import { isOpsMainType } from "../logic/eventKinds.js";
import { OpsEventTrophy, PemSeriesTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, OfficialEditionTrophy, PlaceMedal, Tier15Medal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { hallAccentOf } from "../hallOfFame/hallCardStyle.js";
import { medalVariantOf } from "../logic/placeMedals.js";
import { FaArrowTrendUp, FaArrowsRotate, FaCheck, FaCrown, FaLocationDot, FaLock, FaPlaneDeparture, FaUserMinus, FaUserPlus, FaUsers } from "react-icons/fa6";
import { OFFSEASON_KINDS, OFFSEASON_DECAY } from "../logic/offseason.js";
import { pickResting } from "../logic/fatigue.js";
import { STAT_DEFINITIONS } from "../logic/teamStats.js";
import { TournamentTierBadge } from "../components/TournamentTypeInfo.jsx";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { hostOfRecord, hostPlaceText, slotHostOf } from "../logic/hostCities.js";
import { readHallOfFame } from "../logic/hallOfFameDb.js";
import { recordTitle } from "../logic/trophyCase.js";
import { getAllTeams64 } from "../logic/teams.js";
import { buildLeaderboard, loadTeamRatings, formatOrdinal, PLACEMENT_COLORS } from "../logic/teamData.js";
import { useScreenLenis } from "../progress/progressUi.js";
import { useSpecialModeSettings } from "../logic/settings.js";
import CountryFlag from "../worldMap/CountryFlag.jsx";
import { trAs } from "../../../i18n/translate.js";

const useHallRecords = (active) => {
    const [records, setRecords] = useState(getSeasonHallRecords);
    useEffect(() => {
        if (!active) return undefined;
        let cancelled = false;
        readHallOfFame()
            .then((list) => {
                if (!cancelled) setRecords(list || []);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [active]);
    return records;
};

const useLiveBoard = (active) =>
    useMemo(() => {
        if (!active) return null;
        const allTeams = getAllTeams64();
        const { sorted, rankById } = buildLeaderboard(allTeams, loadTeamRatings(allTeams));
        return { allTeams, sorted, rankById };
    }, [active]);

const nextNumbersOf = (records) => {
    const max = {};
    (records || []).forEach((record) => {
        if (!isFinalRecord(record)) return;
        const type = familyOfRecord(record);
        if (!type) return;
        max[type] = Math.max(max[type] ?? 0, Number(record.number) || 0);
    });
    return max;
};

const finalRecordOf = (slot, byId) =>
    (slot.recordIds || []).map((id) => byId.get(id)).find((record) => record && isFinalRecord(record) && familyOfRecord(record) === slot.typeId) ?? null;

const slotNumber = (slot, final, maxNumbers) => final?.number ?? (maxNumbers[slot.typeId] ?? 0) + 1;

const twinSlotOf = (slot) => (slot?.parallel?.typeId ? { ...slot, typeId: slot.parallel.typeId, city: slot.parallel.city ?? null } : null);

const twinInfoOf = (slot, byId, maxNumbers) => {
    const twin = twinSlotOf(slot);
    if (!twin) return null;
    const final = finalRecordOf(twin, byId);
    const number = slotNumber(twin, final, maxNumbers);
    return { typeId: twin.typeId, number, final, host: (final ? hostOfRecord(final) : null) ?? slotHost(twin, number), done: !!final || (slot.doneTypes ?? []).includes(twin.typeId) };
};

const ParallelLine = ({ twin }) => {
    const winner = twin.final?.results?.winner ?? null;
    return (
        <span className={css.tile_twin}>
            <span className={css.tile_twin_label}>
                <FaPlaneDeparture />
                At the same time
            </span>
            <span className={css.tile_twin_row}>
                <SlotTrophy typeId={twin.typeId} number={twin.number} size={26} />
                <span className={css.tile_twin_name}>
                    {tournamentLongLabelOf(twin.typeId, twin.number, slotHost(twin, twin.number)?.city)} <TournamentNumberText text={formatTournamentNumber(twin.typeId, twin.number)} />
                </span>
            </span>
            {twin.host ? (
                <span className={css.tile_host}>
                    {twin.host.code ? <CountryFlag code={twin.host.code} size={13} /> : <FaLocationDot />}
                    {hostPlaceText(twin.host)}
                </span>
            ) : null}
            {winner ? (
                <span className={css.tile_twin_winner}>
                    <TeamDot team={winner} size={16} />
                    Winner: Team {winner.name}
                </span>
            ) : null}
        </span>
    );
};

const slotHost = (slot, number) => (slotHostOf(slot, number));

const TeamDot = ({ team, size = 18 }) => (
    <span className={css.team_dot} style={{ width: size, height: size, background: team?.gradient || team?.color || "#ccc" }} />
);

const LiveDot = () => <span className={css.live_dot} aria-hidden="true" />;

export function SeasonButton() {
    const season = useSeason();
    const seasonUi = useSeasonUi();
    const position = seasonPosition(season);
    if (!position) return null;
    return (
        <button
            type="button"
            className={`${css.season_button} ${seasonUi.screen ? css.season_button_open : ""}`}
            title={`Season ${position.number} · ${position.label}`}
            aria-label={`Season ${position.number}, ${position.label}. Open the Season`}
            onClick={() => (seasonUi.screen ? closeSeasonScreen() : openSeasonScreen())}
        >
            <span className={css.season_button_kicker}>Season</span>
            <span className={css.season_button_number}>{position.number}</span>
            <span className={css.season_button_count}>
                {position.live ? <LiveDot /> : null}
                {position.short}
            </span>
        </button>
    );
}

const accentOfSlot = (typeId) => hallAccentOf({ type: typeId, event: typeId === OFFICIAL_SEASON_TYPE ? null : "main" });

const SlotTrophy = ({ typeId, size = 44, winner = null, number = null }) => {
    if (typeId === OFFICIAL_SEASON_TYPE) return <OfficialEditionTrophy number={number} size={size} gold />;
    if (typeId === GPL_TYPE_ID) return <GplTrophy size={size} />;
    if (typeId === PBS_TYPE_ID) return <PbsTrophy size={size} />;
    if (typeId === PGX_GM_TYPE_ID) return <PgxTrophy size={size} />;
    if (typeId === ESS_TYPE_ID) return <EssTrophy size={size} />;
    if (typeId === SWC_TYPE_ID) return <SwcTrophy size={size} />;
    if (typeId === EWC_TYPE_ID) return <EwcTrophy size={size} keyColor={winner?.color} />;
    if (typeId === PREMIER_WORLD_TYPE_ID) return <PremierWorldTrophy size={size} />;
    if ([PREMIER_GROUPS_TYPE_ID, PREMIER_SHOWDOWN_TYPE_ID, PREMIER_FINAL_TYPE_ID].includes(typeId)) return <PremierSeasonTrophy size={size} />;
    if (isOpsMainType(typeId)) return <OpsEventTrophy type={typeId} size={size} />;
    return <PemSeriesTrophy type={typeId} size={size} />;
};

const STATUS_TEXT = { done: "Played", live: "Live", invited: "Invited", predicted: "Predicted" };

const SlotCard = ({ slot, index, info = null, final, number, isNext, onOpen, wide = false, locked = false, twin = null }) => {
    const type = getTournamentTypeConfig(slot.typeId);
    const host = (final ? hostOfRecord(final) : null) ?? slotHost(slot, number);
    const winner = final?.results?.winner ?? null;
    const status = slot.status === "done" ? "done" : slot.status === "live" ? "live" : slot.invites ? "invited" : "predicted";
    const accent = accentOfSlot(slot.typeId);
    const clickable = !locked && (status !== "done" || !!final);
    const Tag = clickable ? "button" : "div";
    const finale = slot.typeId === OFFICIAL_SEASON_TYPE;
    const name = tournamentLongLabelOf(slot.typeId, number, slotHost(slot, number)?.city);
    const numberText = formatTournamentNumber(slot.typeId, number);
    return (
        <Tag
            type={clickable ? "button" : undefined}
            className={`${css.tile} ${css[`tile_${status}`]} ${clickable ? css.tile_clickable : ""} ${finale ? css.tile_finale : ""} ${wide ? css.tile_wide : ""}`}
            style={{ "--accent": accent.base, "--accent-2": accent.deep, "--accent-glow": accent.glow }}
            onClick={clickable ? onOpen : undefined}
            title={locked ? undefined : status === "done" ? "Open it in the Hall of Fame" : "See the teams of this event"}
        >
            <span className={css.tile_head}>
                <span className={css.tile_pattern} aria-hidden="true" />
                <span className={css.tile_index}>
                    <span className={css.tile_index_label}>{info?.stage ? trAs("Stage", "season") : finale ? "Finale" : "Event"}</span>
                    <span className={css.tile_index_number}>{info ? (info.stage ? info.short : info.number) : index + 1}</span>
                </span>
                <span className={css.tile_trophy}>
                    <SlotTrophy typeId={slot.typeId} number={number} size={finale ? 58 : 46} winner={winner} />
                </span>
                <span className={`${css.tile_status} ${css[`tile_status_${status}`]}`}>
                    {status === "live" ? <LiveDot /> : status === "invited" ? <FaLock /> : status === "predicted" ? <FaArrowTrendUp /> : <FaCheck />}
                    {isNext && status !== "live" ? `Next · ${STATUS_TEXT[status]}` : STATUS_TEXT[status]}
                </span>
            </span>
            <span className={css.tile_body}>
                <span className={css.tile_title}>
                    <TournamentTierBadge tier={type.tier} size={18} />
                    <span className={css.tile_name}>
                        {name} <TournamentNumberText text={numberText} />
                    </span>
                </span>
                {host ? (
                    <span className={css.tile_host}>
                        {host.code ? <CountryFlag code={host.code} size={13} /> : <FaLocationDot />}
                        {hostPlaceText(host)}
                    </span>
                ) : null}
                {twin ? <ParallelLine twin={twin} /> : null}
                <span className={css.tile_foot}>
                    {status === "done" ? (
                        winner ? (
                            <span className={css.tile_winner}>
                                <TeamDot team={winner} size={26} />
                                <span className={css.tile_winner_text}>
                                    <span className={css.tile_winner_label}>Winner</span>
                                    <span className={css.tile_winner_name}>Team {winner.name}</span>
                                </span>
                            </span>
                        ) : (
                            <span className={css.tile_hint}>Played</span>
                        )
                    ) : (
                        <span className={css.tile_hint}>{status === "live" ? "Being played right now" : status === "invited" ? "The teams are locked" : "The teams may still change"}</span>
                    )}
                    {status === "done" && final ? (
                        <span className={`${css.card_pickem} ${final.pickemWon ? css.card_pickem_won : css.card_pickem_lost}`}>
                            {final.achievedPickemPoints}/{final.neededPickemPoints}
                        </span>
                    ) : null}
                </span>
            </span>
        </Tag>
    );
};

const PathNode = ({ slot, index, info = null, active }) => {
    const accent = accentOfSlot(slot.typeId);
    const finale = slot.typeId === OFFICIAL_SEASON_TYPE;
    const stage = !!info?.stage;
    return (
        <span className={css.path_item}>
            {index > 0 ? <span className={`${css.path_line} ${slot.status !== "planned" || active ? css.path_line_lit : ""}`} /> : null}
            <span
                className={`${css.path_node} ${css[`path_node_${slot.status}`]} ${finale ? css.path_node_finale : ""} ${stage ? css.path_node_stage : ""}`}
                style={{ "--accent": accent.base, "--accent-glow": accent.glow }}
                title={`${info ? info.label : index + 1} · ${tournamentLabelOf(slot.typeId, slot.number)}${slot.parallel?.typeId ? ` & ${tournamentLabelOf(slot.parallel.typeId, slot.number)}` : ""}`}
            >
                {finale ? <FaCrown /> : stage ? null : info ? info.number : index + 1}
            </span>
        </span>
    );
};

const OFFSEASON_ICONS = { departure: FaUserMinus, signing: FaUserPlus, rebuild: FaArrowsRotate };
const statLabelOf = (key) => STAT_DEFINITIONS.find((def) => def.key === key)?.label ?? key;

const OffseasonBlock = ({ offseason }) => {
    const teams = getAllTeams64();
    const order = ["departure", "signing", "rebuild"];
    const moves = [...(offseason?.moves ?? [])].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.rank - b.rank);
    return (
        <div className={css.offseason}>
            <span className={css.block_title}>Off-season before Season {offseason.number}</span>
            <p className={css.offseason_note}>
                Every stat of every team moved {Math.round(OFFSEASON_DECAY * 100)}% of the way back to the middle.
                {offseason.ratingPull ? ` The Leaderboard points of every team moved ${Math.round(offseason.ratingPull.share * 100)}% of the way to the average of ${offseason.ratingPull.average.toLocaleString("en-US")} points.` : ""}
                {moves.length ? " On top of that, these teams changed their rosters:" : " No team changed its roster this time."}
            </p>
            <div className={css.offseason_grid}>
                {moves.map((move) => {
                    const team = teams.find((item) => String(item.id) === String(move.teamId));
                    const Icon = OFFSEASON_ICONS[move.kind];
                    const changes = Object.entries(move.changes ?? {});
                    return (
                        <div key={`${move.kind}-${move.teamId}`} className={css.standing} style={{ "--team": team?.color ?? "#8a8d99" }}>
                            <TeamDot team={team} size={24} />
                            <span className={css.offseason_main}>
                                <span className={css.standing_name}>Team {team?.name ?? move.teamId}</span>
                                <span className={css.offseason_kind}>
                                    {Icon ? <Icon aria-hidden="true" /> : null}
                                    {OFFSEASON_KINDS[move.kind]?.label} · was {formatOrdinal(move.rank)}
                                </span>
                                {move.drought && move.kind !== "signing" ? (
                                    <span className={css.offseason_why}>
                                        {move.kind === "departure" ? `No title ${move.drought > 1 ? `in ${move.drought} Seasons` : "in the last Season"}` : `No top 8 in ${move.drought} Seasons`}
                                    </span>
                                ) : null}
                            </span>
                            <span className={css.offseason_changes}>
                                {move.kind === "rebuild" ? (
                                    <span className={css.offseason_change}>Fresh roster, all stats new</span>
                                ) : (
                                    changes.map(([key, delta]) => (
                                        <span key={key} className={`${css.offseason_change} ${delta >= 0 ? css.move_up : css.move_down}`}>
                                            {statLabelOf(key)} {delta >= 0 ? "+" : "−"}
                                            {Math.abs(Math.round(delta))}
                                        </span>
                                    ))
                                )}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

function SeasonScreen() {
    const season = useSeason();
    const seasonUi = useSeasonUi();
    const settings = useSpecialModeSettings();
    const { wrapperRef, contentRef } = useScreenLenis(settings.smoothScroll);
    const records = useHallRecords(true);
    const byId = useMemo(() => new Map(records.map((record) => [record.id, record])), [records]);
    const maxNumbers = useMemo(() => nextNumbersOf(records), [records]);
    const position = seasonPosition(season);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
            e.preventDefault();
            if (seasonUi.preview) closeSeasonPreview();
            else closeSeasonScreen();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [seasonUi.preview]);

    if (!season) return null;
    const nextIndex = season.slots.findIndex((slot) => slot.status === "planned");
    const done = season.slots.filter((slot) => slot.status === "done" && !isStageSlot(slot)).length;
    const upcoming = season.upcoming ?? null;
    const lastIndex = season.slots.length - 1;
    const seasonRecords = season.slots.flatMap((slot) => (slot.recordIds || []).map((id) => byId.get(id)).filter(Boolean));
    const raceLeader = seasonRace(seasonRecords)[0] ?? null;
    const leader = raceLeader ? { team: getAllTeams64().find((team) => String(team.id) === raceLeader.teamId), value: raceLeader.value } : null;

    const openSlot = (slot, i, final) => {
        if (slot.status === "done") {
            if (final) requestHallFocus(final.id);
            return;
        }
        openSeasonPreview({ season: "current", index: i });
    };

    return (
        <motion.div ref={wrapperRef} className={prog.screen} data-festive-clear="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <FestiveBackdrop />
            <FestiveShelf />
            <div ref={contentRef} className={prog.screen_inner} style={{ paddingTop: 28, paddingBottom: 0 }}>
                <div className={css.hero}>
                    <span className={css.hero_glow} aria-hidden="true" />
                    <span className={css.hero_kicker}>Season</span>
                    <span className={css.hero_number}>{season.number}</span>
                    <span className={css.hero_sub}>
                        {done} of {seasonEventTotal(season.slots)} events played{position?.live ? " · one is live right now" : ""}
                        {seasonHasShowpiece(season.number) ? " · with the Esports World Cup" : seasonHasPremier(season.number) || season.slots.some((slot) => slot.typeId === PREMIER_WORLD_TYPE_ID) ? " · with the Premier World Final" : ""}
                    </span>
                    <div className={css.path}>
                        {season.slots.map((slot, i) => (
                            <PathNode key={i} slot={slot} index={i} info={seasonSlotInfo(season.slots, i)} active={i === nextIndex} />
                        ))}
                    </div>
                    {leader?.team ? (
                        <span className={css.hero_leader}>
                            <FaCrown className={css.race_crown} />
                            <TeamDot team={leader.team} size={16} />
                            Team {leader.team.name} leads the Season Champion race with {leader.value} points
                        </span>
                    ) : null}
                </div>
                <div className={css.tiles}>
                    {season.slots.map((slot, i) => {
                        const final = finalRecordOf(slot, byId);
                        return (
                            <motion.div
                                key={`${slot.typeId}-${i}`}
                                className={i === lastIndex ? css.tile_cell_wide : css.tile_cell}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.36, delay: 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <SlotCard
                                    slot={slot}
                                    index={i}
                                    info={seasonSlotInfo(season.slots, i)}
                                    final={final}
                                    number={slotNumber(slot, final, maxNumbers)}
                                    isNext={i === nextIndex}
                                    wide={i === lastIndex}
                                    twin={twinInfoOf(slot, byId, maxNumbers)}
                                    onOpen={() => openSlot(slot, i, final)}
                                />
                            </motion.div>
                        );
                    })}
                </div>
                {season.offseason?.number === season.number && (season.offseason.moves?.length || season.offseason.ratingPull) ? <OffseasonBlock offseason={season.offseason} /> : null}
                {upcoming ? (
                    <div className={css.upcoming}>
                        <span className={css.upcoming_label}>Up next · Season {upcoming.number} opener</span>
                        <SlotCard
                            slot={upcoming.slots[0]}
                            index={0}
                            info={seasonSlotInfo(upcoming.slots, 0)}
                            final={null}
                            number={slotNumber(upcoming.slots[0], null, maxNumbers)}
                            twin={twinInfoOf(upcoming.slots[0], byId, maxNumbers)}
                            isNext
                            onOpen={() => openSeasonPreview({ season: "upcoming", index: 0 })}
                        />
                    </div>
                ) : null}
                <div className={prog.summary_buttons} data-page-floor="">
                    <button type="button" className={page.gamble_button} onClick={closeSeasonScreen}>
                        Close
                    </button>
                </div>
            </div>
            <AnimatePresence>{seasonUi.preview ? <FieldPreview key="preview" preview={seasonUi.preview} maxNumbers={maxNumbers} /> : null}</AnimatePresence>
        </motion.div>
    );
}

function FieldPreview({ preview, maxNumbers }) {
    const season = useSeason();
    const board = useLiveBoard(true);
    const list = preview.season === "upcoming" ? season?.upcoming?.slots : season?.slots;
    const slot = list?.[preview.index] ?? null;
    const records = useHallRecords(true);
    const seasonRecords = useMemo(() => {
        const byId = new Map(records.map((record) => [record.id, record]));
        return (list || []).flatMap((item) => (item.recordIds || []).map((id) => byId.get(id)).filter(Boolean));
    }, [records, list]);
    const result = useMemo(() => (slot && board ? seasonFieldPreview(slot, board.allTeams, board.sorted, seasonRecords) : null), [slot, board, seasonRecords]);
    if (!slot || !result) return null;
    const number = slotNumber(slot, null, maxNumbers);
    const host = slotHost(slot, number);
    const accent = accentOfSlot(slot.typeId);
    const teamById = new Map(board.allTeams.map((team) => [String(team.id), team]));
    const previousSlot = preview.season === "upcoming" ? season.slots[season.slots.length - 1] : preview.index > 0 ? list[preview.index - 1] : null;
    const isLive = slot.status === "live";
    const statusKey = isLive ? "live" : result.status;
    const statusText = result.field.note && !isLive
        ? result.field.note
        : isLive
        ? "Live right now · these teams were invited one tournament ahead"
        : result.status === "invited"
          ? `Invited · the invites were locked${previousSlot ? ` when the ${getTournamentTypeConfig(previousSlot.typeId).label} started` : ""}`
          : previousSlot && previousSlot.status === "planned"
            ? `Predicted from the current Leaderboard · the invites lock when the ${getTournamentTypeConfig(previousSlot.typeId).label} starts`
            : "Predicted from the current Leaderboard · the invites lock when this event starts";
    const twinSlot = twinSlotOf(slot);
    const twinNumber = twinSlot ? slotNumber(twinSlot, null, maxNumbers) : null;
    const twinHost = twinSlot ? slotHost(twinSlot, twinNumber) : null;
    const sections = result.twin
        ? [
              ...result.field.sections.map((section) => ({ ...section, key: `main-${section.key}`, label: `${tournamentLabelOf(slot.typeId, number, slotHost(slot, number)?.city)} · ${section.label}` })),
              ...result.twin.sections.map((section) => ({ ...section, key: `twin-${section.key}`, label: `${tournamentLabelOf(twinSlot.typeId, twinNumber, twinHost?.city)} · ${section.label}` })),
          ]
        : result.field.sections;
    const total = new Set(sections.flatMap((section) => section.teamIds.map(String))).size + sections.reduce((sum, section) => sum + (section.pending || 0), 0);
    const resting = slot.invites?.ranking?.length ? slot.invites.resting ?? [] : pickResting(slot.typeId, board.sorted.map((team) => team.id));

    return (
        <motion.div className={css.preview_overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={closeSeasonPreview}>
            <motion.div
                className={`${css.preview} ${page.hidden_scrollbar}`}
                style={{ "--accent": accent.base, "--accent-2": accent.deep, "--accent-glow": accent.glow }}
                data-lenis-prevent
                initial={{ opacity: 0, y: 22, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={css.preview_head}>
                    <span className={css.tile_pattern} aria-hidden="true" />
                    <span className={css.preview_trophy}>
                        <SlotTrophy typeId={slot.typeId} number={number} size={70} />
                    </span>
                    <span className={css.preview_kicker}>
                        {preview.season === "upcoming" ? `Season ${season.upcoming.number}` : `Season ${season.number}`} · {seasonSlotInfo(list, preview.index).label}
                    </span>
                    <span className={css.preview_title}>
                        {tournamentLongLabelOf(slot.typeId, number, slotHost(slot, number)?.city)} <TournamentNumberText text={formatTournamentNumber(slot.typeId, number)} />
                    </span>
                    <span className={css.preview_meta}>
                        {host ? (
                            <span className={css.preview_meta_item}>
                                {host.code ? <CountryFlag code={host.code} size={13} /> : <FaLocationDot />}
                                {hostPlaceText(host)}
                            </span>
                        ) : null}
                        <span className={css.preview_meta_item}>
                            <FaUsers />
                            {total} teams
                        </span>
                        {twinSlot ? (
                            <span className={css.preview_meta_item}>
                                <FaPlaneDeparture />
                                At the same time: {tournamentLongLabelOf(twinSlot.typeId, twinNumber, twinHost?.city)} {formatTournamentNumber(twinSlot.typeId, twinNumber)}
                                {twinHost ? ` · ${hostPlaceText(twinHost)}` : ""}
                            </span>
                        ) : null}
                    </span>
                </div>
                {twinSlot ? (
                    <span className={css.preview_parallel_note}>
                        Two events take place at the same time, so the top of the Leaderboard splits up: 1st here, 2nd and 3rd there, 4th and 5th here, and so on.
                    </span>
                ) : null}
                <span className={`${css.preview_status} ${css[`preview_status_${statusKey}`]}`}>
                    {isLive ? <LiveDot /> : result.status === "invited" ? <FaLock /> : <FaArrowTrendUp />}
                    {statusText}
                </span>
                <div className={css.sections}>
                    {sections.map((section, si) => (
                        <motion.div
                            key={section.key}
                            className={css.section}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 + si * 0.035, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <span className={css.section_title}>
                                {section.label}
                                <span className={css.section_count}>{section.teamIds.length + (section.pending || 0)}</span>
                            </span>
                            <div className={css.section_teams}>
                                {section.teamIds.map((id) => {
                                    const team = teamById.get(String(id));
                                    if (!team) return null;
                                    const seed = section.bounties?.[id];
                                    return (
                                        <span key={id} className={css.team_chip} title={`Team ${team.name} · ${board.rankById[team.id]}. in the Leaderboard${seed ? ` · Seed #${seed.seed}` : ""}`}>
                                            <TeamDot team={team} size={18} />
                                            <span className={css.team_chip_name}>{team.name}</span>
                                            <span className={css.team_chip_rank}>{seed ? `#${seed.seed}` : board.rankById[team.id]}</span>
                                        </span>
                                    );
                                })}
                                {Array.from({ length: section.pending || 0 }, (_, i) => (
                                    <span key={`pending-${i}`} className={`${css.team_chip} ${css.team_chip_pending}`} title={section.pendingLabel}>
                                        <span className={css.team_chip_unknown}>?</span>
                                        <span className={css.team_chip_name}>To be decided</span>
                                    </span>
                                ))}
                            </div>
                            {section.pending && section.pendingLabel ? <span className={css.section_note}>{section.pendingLabel}</span> : null}
                        </motion.div>
                    ))}
                    {resting.length ? (
                        <motion.div
                            className={css.section}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.05 + sections.length * 0.035, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <span className={css.section_title}>
                                Taking a break
                                <span className={css.section_count}>{resting.length}</span>
                            </span>
                            <div className={css.section_teams}>
                                {resting.map((entry) => {
                                    const team = teamById.get(String(entry.id));
                                    if (!team) return null;
                                    return (
                                        <span key={entry.id} className={css.team_chip} title={`Team ${team.name} · fatigue ${entry.fatigue}`}>
                                            <TeamDot team={team} size={18} />
                                            <span className={css.team_chip_name}>{team.name}</span>
                                            <span className={css.team_chip_rank}>{board.rankById[team.id]}</span>
                                        </span>
                                    );
                                })}
                            </div>
                            <span className={css.section_note}>Too tired after their deep runs, so they rest and the next teams of the Leaderboard move up.</span>
                        </motion.div>
                    ) : null}
                </div>
                <div className={css.preview_buttons}>
                    {isLive ? null : (
                        <button type="button" className={page.gamble_button} onClick={() => requestHallPreview(preview.season, preview.index)}>
                            Full preview in the Hall of Fame
                        </button>
                    )}
                    <button type="button" className={page.gamble_button} onClick={closeSeasonPreview}>
                        Close
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

const rankingOf = (standings) =>
    Object.entries(standings || {})
        .map(([id, points]) => ({ id: String(id), points: Number(points) || 0 }))
        .sort((a, b) => b.points - a.points);

const RACE_SHORT_NAMES = {
    gpl: "GPL",
    gcc: "GCC",
    pbs: "PBS",
    pgxGm: "PGX",
    pgxIm: "PGX IM",
    ess: "ESS",
    essCh: "ESS Challenger",
    swc: "SWC",
    ewc: "EWC",
    cst: "CST",
    ecl: "ECL",
    skylines: "Skylines",
    pmsShowdown: "Showdown",
    pmsFinal: "Season Final",
    pmWorld: "World Final",
};

const raceNameOf = (record) => {
    if (!record?.event) return "Official";
    if (record.event === "main") return record.type === PEM_BIG_TYPE_ID ? "PEM Big" : record.type === PEM_SMALL_TYPE_ID ? "PEM Small" : getTournamentTypeConfig(record.type).label;
    return RACE_SHORT_NAMES[record.event] ?? record.type ?? "Tournament";
};

const racePlaceOf = (key) => (/^(wins|.*Wins)$/.test(key) ? 1 : /^(seconds|.*Seconds)$/.test(key) ? 2 : 3);

const RACE_PLACE_TEXT = { 1: "1st place", 2: "2nd place", 3: "3rd place" };

const RaceChipIcon = ({ award, record, team }) => {
    const place = racePlaceOf(award.key);
    if (award.key === "tier15Wins") return <Tier15Medal size={16} />;
    if (place !== 1 || award.key === "tier2Wins") return <PlaceMedal place={place} size={16} variant={medalVariantOf(record)} />;
    return <SlotTrophy typeId={familyOfRecord(record) ?? record?.type} number={record?.number ?? null} size={16} winner={team} />;
};

const SummaryStat = ({ label, value, sub = null, tone = null, look = null }) => {
    const { className, icon, ...looks } = lookOf(look, value);
    return (
        <span className={`${css.stat} ${tone && !icon ? css[`stat_${tone}`] : ""} ${className}`} {...looks}>
            <span className={css.stat_label}>{label}</span>
            <span className={css.stat_value}>
                {icon} <span className={tiles.tile_value}>{value}</span>
            </span>
            {sub ? <span className={css.stat_sub}>{sub}</span> : null}
        </span>
    );
};

function SeasonSummary({ summary }) {
    const season = useSeason();
    const settings = useSpecialModeSettings();
    const { wrapperRef, contentRef } = useScreenLenis(settings.smoothScroll);
    const records = useHallRecords(true);
    const byId = useMemo(() => new Map(records.map((record) => [record.id, record])), [records]);
    const teams = useMemo(() => new Map(getAllTeams64().map((team) => [String(team.id), team])), []);
    const entry = (season?.history ?? []).find((item) => item.number === summary.number) ?? null;
    const previous = (season?.history ?? []).find((item) => item.number === summary.number - 1) ?? null;

    const slots = entry?.slots ?? [];
    const events = slots.map((slot) => {
        const list = (slot.recordIds || []).map((id) => byId.get(id)).filter(Boolean);
        const final = list.find((record) => isFinalRecord(record) && familyOfRecord(record) === slot.typeId) ?? null;
        const twinFinal = slot.parallel?.typeId ? list.find((record) => isFinalRecord(record) && familyOfRecord(record) === slot.parallel.typeId) ?? null : null;
        return { slot, final, twinFinal, list };
    });
    const challenges = events.flatMap((event) => event.list.filter((record) => record.neededPickemPoints != null));
    const won = challenges.filter((record) => record.pickemWon).length;
    const margin = challenges.reduce((sum, record) => sum + ((Number(record.achievedPickemPoints) || 0) - (Number(record.neededPickemPoints) || 0)), 0);
    const championRecord = events.find((event) => event.slot.typeId === OFFICIAL_SEASON_TYPE)?.final ?? null;
    const champion = championRecord?.results?.winner ?? null;
    const titles = {};
    events.forEach((event) => {
        [event.final, event.twinFinal].forEach((record) => {
            const winner = record?.results?.winner;
            if (winner?.id != null) titles[winner.id] = { team: winner, count: (titles[winner.id]?.count ?? 0) + 1 };
        });
    });
    const topTitles = Object.values(titles).sort((a, b) => b.count - a.count);
    const mostTitles = topTitles[0]?.count > 1 ? topTitles.filter((item) => item.count === topTitles[0].count) : [];
    const ranking = rankingOf(entry?.standings);
    const race = seasonRace(events.flatMap((event) => event.list), entry?.standings);
    const seasonChampionEntry = race[0] ?? null;
    const seasonChampion = seasonChampionEntry ? teams.get(seasonChampionEntry.teamId) ?? null : null;
    const raceTop = race.slice(0, 8);
    const half = Math.ceil(ranking.length / 2);
    const before = rankingOf(previous?.standings);
    const beforeRank = new Map(before.map((item, i) => [item.id, i + 1]));
    const beforePoints = new Map(before.map((item) => [item.id, item.points]));
    const lastIndex = slots.length - 1;
    const maxNumbers = {};
    const eventCount = events.filter((event) => !isStageSlot(event.slot)).length;

    return (
        <motion.div ref={wrapperRef} className={prog.screen} data-festive-clear="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <FestiveShelf />
            <div ref={contentRef} className={prog.screen_inner} style={{ paddingTop: 28, paddingBottom: 0 }}>
                <div className={`${css.hero} ${css.hero_end}`}>
                    <span className={css.hero_glow} aria-hidden="true" />
                    <span className={css.hero_kicker}>Season summary</span>
                    <span className={css.hero_number}>{summary.number}</span>
                    <span className={css.hero_sub}>The Season is over · the Official has decided it</span>
                    <div className={css.path}>
                        {slots.map((slot, i) => (
                            <PathNode key={i} slot={slot} index={i} info={seasonSlotInfo(slots, i)} active={false} />
                        ))}
                    </div>
                    <div className={css.crowns}>
                        {champion ? (
                            <motion.div
                                className={`${css.crown} ${css.crown_official}`}
                                initial={{ opacity: 0, y: 18, scale: 0.92 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <span className={css.crown_trophy}>
                                    <OfficialEditionTrophy number={championRecord?.number ?? null} size={48} gold />
                                </span>
                                <span className={css.crown_team}>
                                    <TeamDot team={champion} size={64} />
                                </span>
                                <span className={css.crown_text}>
                                    <span className={css.crown_label}>Official winner{championRecord?.number ? ` · #${championRecord.number}` : ""}</span>
                                    <span className={css.crown_name_small}>Team {champion.name}</span>
                                </span>
                            </motion.div>
                        ) : null}
                        {seasonChampion ? (
                            <motion.div
                                className={css.crown}
                                initial={{ opacity: 0, y: 18, scale: 0.92 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <span className={css.crown_trophy}>
                                    <FaCrown className={css.crown_icon} />
                                </span>
                                <span className={css.crown_team}>
                                    <span className={css.crown_halo} aria-hidden="true" />
                                    <TeamDot team={seasonChampion} size={92} />
                                </span>
                                <span className={css.crown_text}>
                                    <span className={css.crown_label}>Season Champion · {seasonChampionEntry.value} points</span>
                                    <span className={css.crown_name}>Team {seasonChampion.name}</span>
                                </span>
                            </motion.div>
                        ) : null}
                    </div>
                </div>

                <div className={css.stats}>
                    <SummaryStat label="Events" value={eventCount} sub={slots.some((slot) => slot.typeId === EWC_TYPE_ID) ? "with the Esports World Cup" : slots.some((slot) => slot.typeId === PREMIER_WORLD_TYPE_ID) ? "with the Premier World Final" : null} />
                    <SummaryStat label="Pick'em challenges" value={`${won}/${challenges.length}`} sub={trAs("won", "count")} tone={won * 2 >= challenges.length ? "good" : "bad"} look={challenges.length && won === challenges.length ? "perfect" : null} />
                    <SummaryStat label="Pick'em balance" value={`${margin >= 0 ? "+" : ""}${margin}`} sub="points over all challenges" tone={margin >= 0 ? "good" : "bad"} />
                    {mostTitles.length ? (
                        <SummaryStat
                            label="Most titles"
                            look="champion"
                            value={
                                <span className={css.stat_teams}>
                                    {mostTitles.map((item) => (
                                        <TeamDot key={item.team.id} team={item.team} size={18} />
                                    ))}
                                    {mostTitles[0].count}
                                </span>
                            }
                            sub={mostTitles.map((item) => `Team ${item.team.name}`).join(", ")}
                        />
                    ) : null}
                </div>

                <span className={css.block_title}>The events</span>
                <div className={css.tiles}>
                    {events.map(({ slot, final }, i) => (
                        <motion.div
                            key={`${slot.typeId}-${i}`}
                            className={i === lastIndex ? css.tile_cell_wide : css.tile_cell}
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.3 + 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <SlotCard slot={{ ...slot, status: "done" }} index={i} info={seasonSlotInfo(slots, i)} final={final} number={slotNumber(slot, final, maxNumbers)} isNext={false} wide={i === lastIndex} locked={!final} twin={twinInfoOf(slot, byId, maxNumbers)} onOpen={final ? () => requestHallFocus(final.id) : undefined} />
                        </motion.div>
                    ))}
                </div>

                {raceTop.length ? (
                    <>
                        <span className={css.block_title}>The Season Champion race · points from every placing of the Season</span>
                        <div className={css.race}>
                            {raceTop.map((item, i) => {
                                const team = teams.get(item.teamId);
                                const counts = awardCounts(item.awards);
                                const max = raceTop[0].value || 1;
                                return (
                                    <motion.div
                                        key={item.teamId}
                                        className={`${css.race_row} ${i === 0 ? css.race_row_first : ""}`}
                                        style={{ "--team": team?.color ?? "#8a8d99" }}
                                        initial={{ opacity: 0, x: -14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.32, delay: 0.4 + 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                        <span className={css.standing_rank}>{i === 0 ? <FaCrown className={css.race_crown} /> : i + 1}</span>
                                        <TeamDot team={team} size={26} />
                                        <span className={css.race_main}>
                                            <span className={css.standing_name}>Team {team?.name ?? item.teamId}</span>
                                            <span className={css.race_bar}>
                                                <span style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }} />
                                            </span>
                                            <span className={css.race_chips}>
                                                {item.awards.map((award, k) => {
                                                    const record = byId.get(award.recordId);
                                                    return (
                                                        <span
                                                            key={`${award.recordId}-${award.key}-${k}`}
                                                            className={css.race_chip}
                                                            title={`${recordTitle(record)} · ${RACE_PLACE_TEXT[racePlaceOf(award.key)]} · +${award.value} points`}
                                                        >
                                                            <RaceChipIcon award={award} record={record} team={team} />
                                                            {raceNameOf(record)}
                                                            <b>+{award.value}</b>
                                                        </span>
                                                    );
                                                })}
                                            </span>
                                        </span>
                                        <span className={css.race_awards}>
                                            {counts.first ? <span title="Wins">{counts.first}× <PlaceMedal place={1} size={18} /></span> : null}
                                            {counts.second ? <span title="2nd places">{counts.second}× <PlaceMedal place={2} size={18} /></span> : null}
                                            {counts.third ? <span title="3rd places">{counts.third}× <PlaceMedal place={3} size={18} /></span> : null}
                                        </span>
                                        <span className={css.standing_points}>{item.value}</span>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </>
                ) : null}

                {ranking.length ? (
                    <>
                        <span className={css.block_title}>Leaderboard at the end of the Season</span>
                        <div className={css.standings} style={{ gridTemplateRows: `repeat(${half}, auto)` }}>
                            {ranking.map((item, i) => {
                                const team = teams.get(item.id);
                                const oldRank = beforeRank.get(item.id);
                                const move = oldRank ? oldRank - (i + 1) : null;
                                const gained = beforePoints.has(item.id) ? item.points - beforePoints.get(item.id) : null;
                                return (
                                    <motion.div
                                        key={item.id}
                                        className={`${css.standing} ${i < 3 ? css[`standing_top${i + 1}`] : ""}`}
                                        style={{ "--team": team?.color ?? "#8a8d99", "--place": PLACEMENT_COLORS[i + 1] ?? "transparent" }}
                                        data-placed={i >= 3 && PLACEMENT_COLORS[i + 1] ? "" : undefined}
                                        initial={{ opacity: 0, x: -14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.32, delay: 0.45 + Math.min(i, 20) * 0.025, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                        <span className={css.standing_rank} data-placed={i >= 3 && PLACEMENT_COLORS[i + 1] ? "" : undefined} style={i >= 3 && PLACEMENT_COLORS[i + 1] ? { color: PLACEMENT_COLORS[i + 1] } : undefined}>
                                            {i < 3 ? <PlaceMedal place={i + 1} size={30} /> : PLACEMENT_COLORS[i + 1] ? formatOrdinal(i + 1) : i + 1}
                                        </span>
                                        <TeamDot team={team} size={i < 3 ? 30 : 24} />
                                        <span className={css.standing_name}>Team {team?.name ?? item.id}</span>
                                        {move ? (
                                            <span className={`${css.move} ${move > 0 ? css.move_up : css.move_down}`}>{move > 0 ? `▲${move}` : `▼${-move}`}</span>
                                        ) : null}
                                        <span className={css.standing_points}>{item.points}p</span>
                                        {gained != null ? (
                                            <span className={`${css.standing_delta} ${gained >= 0 ? css.move_up : css.move_down}`}>
                                                {gained >= 0 ? "+" : ""}
                                                {gained}
                                            </span>
                                        ) : null}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </>
                ) : null}

                <div className={prog.summary_buttons} data-page-floor="">
                    <button type="button" className={page.gamble_button} onClick={closeSeasonSummary}>
                        {summary.replay ? "Close" : "Continue"}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

export function FestiveDock() {
    return (
        <div className={css.season_dock} data-header-dock>
            <FestiveChip />
        </div>
    );
}

export function SeasonLayer() {
    const seasonUi = useSeasonUi();
    return (
        <>
            <div className={css.season_dock} data-header-dock>
                <FestiveChip />
                <SeasonButton />
            </div>
            <AnimatePresence>{seasonUi.screen ? <SeasonScreen key="season-screen" /> : null}</AnimatePresence>
            {seasonUi.summary ? <SeasonSummary key={`season-summary-${seasonUi.summary.number}`} summary={seasonUi.summary} /> : null}
        </>
    );
}
