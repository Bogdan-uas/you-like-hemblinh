import { TournamentNumber } from "../components/TournamentNumber.jsx";
import { FitBox } from "../../../components/FitBox/FitBox.jsx";
import { NeededPerkTag } from "../progress/HudPerks.jsx";
import React from "react";
import { useSkinMarks } from "../logic/skinMarks.js";
import css from "../SpecialModePage.module.css";
import { ChampionCrown, NameCrown } from "../components/ChampionCrown.jsx";
import { PickBadge } from "../components/PickBadge.jsx";
import { BracketConnectors } from "../components/BracketConnectors.jsx";
import { PLAYOFFS_CONNECTOR_LINKS, winnerDataOf } from "../logic/bracketConnectors.js";
import Header from "../../../components/Header/Header.jsx";
import { FaCircle, FaCheck, FaXmark, FaLock, FaArrowTrendUp } from "react-icons/fa6";
import { ReactFitty } from "react-fitty";
import { PemPlayoffsLayout, GccKnockoutLayout, PbsStageLayout } from "../components/BracketLayouts.jsx";
import { PbsTeamTags } from "../components/PbsDraftShow.jsx";
import { QualifierBadge } from "../components/QualifierBadge.jsx";
import { QualifierGroupNav } from "../components/QualifierGroupNav.jsx";
import { StickyBelow } from "../components/StickyBelow.jsx";
import { SkylinesHallSummary } from "../components/SkylinesView.jsx";
import { OpsEventTrophy, PemSeriesTrophy, PemGoldTrophy, PemSilverTrophy, FivefoldTrophy, NightfallTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, Tier15Medal, OfficialTrophy, OfficialEditionTrophy, PlaceMedal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { PGX_CM_GROUPS } from "../logic/pgx.jsx";
import { ESS_LADDERS, ESS_CH_GROUPS } from "../logic/ess.jsx";
import { SWC_SC_BRACKETS, SWC_GROUPS } from "../logic/swc.jsx";
import { EWC_OQ_GROUPS, EWC_GROUPS } from "../logic/ewc.jsx";
import { EwcTotem } from "../components/EwcCeremonies.jsx";
import { HostBadge } from "../worldMap/HostCity.jsx";
import { hostOfRecord, slotHostOf } from "../logic/hostCities.js";
import { officialHostOf, officialNameOf } from "../logic/officialHosts.js";
import { CST_GROUPS } from "../logic/cst.js";
import { hallRecordTime } from "../logic/hallOfFameDb.js";
import { PEM_QUALIFIED_HIGHLIGHT, getPemSeriesConfig, isPemTwinType } from "../logic/pemConfig.js";
import { FM_GROUP, NIGHTFALL_GROUPS, FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID } from "../logic/masters.jsx";
import { isOpsEvent, opsEventOf } from "../logic/eventKinds.js";
import { isPemPlayoffsKind, PEM_MAIN_GROUPS } from "../logic/pemSeries.jsx";
import { PEM_BIG_STAGE2_AUTO_COUNT } from "../logic/pemStage1.jsx";
import { getBestOfForPlayoffs } from "../logic/playoffs.js";
import { OFFICIAL_SWISS_FORMAT } from "../logic/swiss.js";
import { QUALIFIER_GROUPS, PLAY_IN_GROUP } from "../logic/qualifier.jsx";
import { formatOrdinal, buildLeaderboard, loadTeamRatings } from "../logic/teamData.js";
import { PBS_POT_SIZE } from "../logic/pbsConfig.js";
import { getTournamentTypeConfig, PEM_SMALL_TYPE_ID, PEM_BIG_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { formatTournamentNumber, nameCityOf, tournamentLabelOf, tournamentLongLabelOf } from "../logic/tournamentNames.js";
import { EWC_PODIUM_TROPHY_SIZE, EWC_PODIUM_TROPHY_STYLE, EPIC_PODIUM_TROPHY_SIZE, EPIC_PODIUM_TROPHY_STYLE, SLIM_PODIUM_TROPHY_STYLE, WIDE_PODIUM_TROPHY_SIZE, WIDE_PODIUM_TROPHY_STYLE, OFFICIAL_HOST_PODIUM_TROPHY_SIZE, officialHostPodiumStyle } from "../logic/winnersAndPickem.js";
import { HallManagerModals } from "./HallManagerModals.jsx";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { HallCard } from "./HallCard.jsx";
import { hallAccentOf } from "./hallCardStyle.js";
import { medalVariantOf } from "../logic/placeMedals.js";
import { HALL_FOCUS_EVENT, peekHallFocus, takeHallFocus, useSeason, seasonNumberByRecord, seasonPosition, openSeasonSummary, seasonSlotInfo } from "../logic/seasons.js";
import { buildSeasonPreview } from "../logic/seasonFields.js";
import { seasonRace } from "../logic/seasonStandings.js";
import { HallCardSlot } from "./HallCardSlot.jsx";
import { showHallCard } from "./hallCardWait.js";
import { SeasonPillar } from "../seasons/SeasonHall.jsx";
import { PhantomHall } from "../phantom/PhantomHall.jsx";
import scss from "../seasons/Season.module.css";
import { GPL_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, FACEOFF_ELO_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { setHallMorphSource, setHallReturnSource, takeHallReturnSource, peekHallReturnId, playHallReturn } from "./hallCardStyle.js";
import hcss from "./HallCard.module.css";
import { SummaryHero, ModernSectionTitle } from "./HallSummaryParts.jsx";
import { isSecretUnlocked, useSpecialModeSettings } from "../logic/settings.js";
import { matchDomKey } from "../logic/matchDomKey.js";
import { cardNameOf, cardNameProps, cardVarsOf } from "../logic/tournamentSkins.js";
import { eliteOf } from "../logic/tournamentSkins.js";
import { SixSevenStamp } from "../components/SixSeven.jsx";
import { trAs } from "../../../i18n/translate.js";

const SEASON_PREVIEW_EVENT = {
    "PEM Small Tournament": "main",
    "PEM Big Tournament": "main",
    [FIVEFOLD_MASTERS_TYPE_ID]: "main",
    [NIGHTFALL_MASTERS_TYPE_ID]: "main",
    "Global Pro League": "gpl",
    "Premier Bounty Series": "pbs",
    "PGX Grandmasters": "pgxGm",
    "Elite Star Series": "ess",
    "Stormdraft World Championship": "swc",
    "Esports World Cup": "ewc",
    "Premier Season Groups": "pmsGroups",
    "Premier Season Showdown": "pmsShowdown",
    "Premier Season Final": "pmsFinal",
    "Premier World Final": "pmWorld",
    "Stormdraft Clash": "sdClash",
    "Northlight Masters": "nlMain",
    "Lotus Asia Championship": "lotusMain",
    "Faceoff Elo Clash": "eloMain",
    "Fortune Cup": "fortuneMain",
    "Compass Crown": "compassMain",
    "Clutch Island": "islandMain",
};

const PREVIEW_OPENING_EVENT = {
    [PEM_SMALL_TYPE_ID]: "qualifier",
    [PEM_BIG_TYPE_ID]: "qualifier",
    [FIVEFOLD_MASTERS_TYPE_ID]: "qualifier",
    [NIGHTFALL_MASTERS_TYPE_ID]: "qualifier",
    [GPL_TYPE_ID]: "qualifier",
    [PBS_TYPE_ID]: "qualifier",
    [PGX_GM_TYPE_ID]: "pgxCm",
    [ESS_TYPE_ID]: "essLq",
    [SWC_TYPE_ID]: "swcSc",
    [EWC_TYPE_ID]: "ewcOq",
};

const previewSkinRecord = (record) => ({ ...record, event: PREVIEW_OPENING_EVENT[record.type] ?? record.event });

const EAGER_CARDS = 8;
const EAGER_AROUND = 3;

export function HallOfFameView({ hall, hallManager, leaderboardState, hallDrag, page }) {
    useSkinMarks();
    const hallSettings = useSpecialModeSettings();
    const { classicHallCards, classicHallSummary } = hallSettings;
    const secretUnlocked = isSecretUnlocked(hallSettings);
    const morphingRef = React.useRef(null);

    const leaveWithMorph = () => {
        if (!classicHallCards && !classicHallSummary && selectedHallTournament) {
            setHallReturnSource(document.querySelector("[data-hall-hero]"), selectedHallTournament.id);
        }
        leaveHallRecord();
    };

    const {
        setHallQualifierGroup,
        setSelectedHallTournament,
        setHallStage1Group,
        hallOfFame,
        selectedHallTournament,
        closeHallOfFame,
        leaveHallRecord,
        hallStage1Group,
        hallQualifierGroup,
        openLinkedHallRecord,
        hallTeamSortMode,
        setHallTeamSortMode,
    } = hall;
    const {
        handleHallManagerClick,
        hallManagerForm,
        isHallManagerCodeModalOpen,
        hallManagerCode,
        closeHallManagerModals,
        handleVerifyHallManagerPassword,
        isHallManagerModeModalOpen,
        hallManagerMode,
        handleHallManagerModeConfirm,
        isHallManagerSelectModalOpen,
        hallManagerTargetId,
        hallManagerTargetIds,
        handleHallManagerSelectConfirm,
        isHallManagerFormModalOpen,
        canConfirmHallForm,
        handleHallManagerFormConfirm,
        isHallManagerFinalModalOpen,
        handleHallManagerFinalConfirm,
        setHallManagerCode,
        setHallManagerMode,
        setHallManagerTargetIds,
        setHallManagerTargetId,
        setHallManagerForm,
        setHallPickerField,
        emptyHallPicks,
        hallNeededPointsIsValid,
        handleHallNeededPointsBlur,
        handleHallNeededPointsChange,
        hallFormFieldIsUnlocked,
        hallPickerField,
        sortHallTeams,
        hallTeamById,
        getHallPickAccess,
        hallTeamPickerValue,
        handleHallPickPointerDown,
        handleHallPickPointerEnter,
        handleHallPickClick,
    } = hallManager;
    const { setIsLeaderboardOpen } = leaderboardState;
    const {
        hallScrollRef,
        handleHallWheel,
        handleHallPointerDown,
        handleHallPointerMove,
        handleHallPointerUp,
        handleHallClickCapture,
    } = hallDrag;
    const {
        getTournamentTheme,
        renderTournamentLabelFor,
        openArchivedHallMatchModal,
        isButtonLocked,
        setIsRestartModalOpen,
        setIsTerminateModalOpen,
        navigate,
        pageLink,
        renderCstGroupStage,
        renderEclBracket,
        skinOfRecord,
        renderPemStage1Bracket,
        renderPemGroupBracket,
        renderQualifierTitle,
        renderQualifierBracket,
        renderQualifierWinnersBlock,
        renderGccLeague,
        renderSwissBracket,
        renderSkylinesBuilding,
        renderPgxCandidateSection,
        renderPgxInternationalSection,
        renderPgxQualifierWinnersBlock,
        renderEssLadders,
        renderEssChallengerSection,
        renderEssFinalsBracket,
        renderEssQualifierWinnersBlock,
        renderSwcStormChase,
        renderSwcMainSection,
        renderEwcOqSection,
        renderEwcMainSection,
        renderPremierGroupsSection,
        renderPremierShowdownSection,
        renderOpsEventSection,
        renderPremierFinalsSection,
        hallManagerScrollRef,
        getTypeNumber,
        allTeams,
    } = page;

    const [hallFocusTick, setHallFocusTick] = React.useState(0);

    React.useEffect(() => {
        const onFocus = () => setHallFocusTick((tick) => tick + 1);
        window.addEventListener(HALL_FOCUS_EVENT, onFocus);
        return () => window.removeEventListener(HALL_FOCUS_EVENT, onFocus);
    }, []);

    const centeredCardLeft = (container, card) => {
        const box = container.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        return Math.max(0, container.scrollLeft + rect.left - box.left - (container.clientWidth - rect.width) / 2);
    };

    React.useEffect(() => {
        if (selectedHallTournament || !peekHallFocus() || peekHallFocus()?.preview) return undefined;
        let frame = 0;
        let tries = 0;
        const run = () => {
            const focus = peekHallFocus();
            const container = hallScrollRef.current;
            if (focus && container) showHallCard(focus.recordId);
            const card = focus && container ? container.querySelector(`[data-hall-id="${CSS.escape(String(focus.recordId))}"]`) : null;
            if (!card) {
                if (focus && tries++ < 90) frame = requestAnimationFrame(run);
                else takeHallFocus();
                return;
            }
            takeHallFocus();
            container.scrollTo({ left: centeredCardLeft(container, card), behavior: "smooth" });
            container.querySelectorAll("[data-hall-focus]").forEach((el) => el.removeAttribute("data-hall-focus"));
            card.setAttribute("data-hall-focus", "");
            setTimeout(() => card.removeAttribute("data-hall-focus"), 3600);
        };
        frame = requestAnimationFrame(run);
        return () => cancelAnimationFrame(frame);
    }, [selectedHallTournament, hallFocusTick, hallScrollRef]);

    React.useLayoutEffect(() => {
        if (selectedHallTournament) return;
        const source = takeHallReturnSource();
        const container = hallScrollRef.current;
        if (!source || !container) return;
        const card = container.querySelector(`[data-hall-id="${CSS.escape(String(source.recordId))}"]`);
        if (!card) return;
        container.scrollLeft = centeredCardLeft(container, card);
        const faders = [...container.querySelectorAll("button[data-hall-id]"), ...document.querySelectorAll("[data-hall-fade]")].filter((el) => el !== card);
        playHallReturn(source, card, faders);
    }, [selectedHallTournament, hallScrollRef]);

    const hallTeamCircle = (team, size = 52, highlighted = false, highlightedNote = "(via the Qualifier)") => (
        <div
            title={team ? `Team ${team.name}${highlighted ? ` ${highlightedNote}` : ""}` : "Unknown team"}
            style={{
                width: size,
                height: size,
                borderRadius: "50%",
                background: team?.color || "#666",
                border: `3px solid ${highlighted ? PEM_QUALIFIED_HIGHLIGHT.borderColor : "#999"}`,
                boxShadow: highlighted ? PEM_QUALIFIED_HIGHLIGHT.boxShadow : team?.shadow || "0 0 8px rgba(0,0,0,.35)",
                flex: "0 0 auto",
            }}
        />
    );
    const classicHostLine = (item) => {
        const host = hostOfRecord(item);
        if (!host) return null;
        return (
            <span className={hcss.classic_host}>
                <HostBadge host={host} title={hallRecordLabel(item)} variant="line" className={hcss.classic_host_badge} />
            </span>
        );
    };

    const hallCardIcon = (won) => (
        <div style={{ top: "-3.2%", left: "-4.75%" }} className={css.modalSuccessPickemIndicator}>
            <FaCircle size={32} color={won ? "#37b737" : "#be3939"} />
            {won ? <FaCheck size={20} color="#ffffff" /> : <FaXmark size={20} color="#fff" />}
        </div>
    );

    const hallPlaceRow = (label, team, size = 52) => (
        <div style={{ display: "flex", alignItems: "center", marginTop: 18, position: "relative" }}>
            {hallTeamCircle(team, size)}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {label ? (
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            fontSize: 20,
                            fontWeight: 800,
                            color: "#fff",
                            textShadow: `
                                0 0 6px ${team?.color},
                                0 0 14px ${team?.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            width: "max-content",
                            position: "absolute",
                            top: '60%',
                            left: '50%',
                            transform: 'translateX(-50%)'
                        }}
                    >
                        {label}
                    </span>
                ) : null}
                <span
                    className={css.finished_modal_team_label}
                    style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#fff",
                        textShadow: label
                            ? '0 0 4px #000'
                            : `
                                0 0 6px ${team?.color},
                                0 0 14px ${team?.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                        width: "max-content",
                        position: "absolute",
                        top: label ? '-14%' : '60%',
                        left: '50%',
                        transform: 'translateX(-50%)'
                    }}
                >
                    Team {team?.name ?? "—"}
                </span>
            </div>
        </div>
    );

    const balancedRowStyle = (count, size) => {
        if (count <= 24) return null;
        const perRow = Math.ceil(count / Math.ceil(count / 24));
        return { maxWidth: perRow * size + (perRow - 1) * 8, marginInline: "auto" };
    };

    const renderHallTeamRow = (teams, size = 38, highlightedIds = null, highlightedNote = "(via the Qualifier)", centered = false) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: centered ? "center" : undefined, ...(centered ? balancedRowStyle((teams || []).length, size) : null) }}>
            {(teams || []).length === 0
                ? <span className={css.info_text} style={{ fontSize: 14 }}>No teams saved.</span>
                : (teams || []).map((team, index) => {
                    const highlighted = !!highlightedIds?.has(team?.id);
                    return (
                        <span
                            key={`${team?.id ?? "team"}-${index}`}
                            title={`Team ${team?.name}`}
                        >
                            {hallTeamCircle(team, size, highlighted, highlightedNote)}
                        </span>
                    );
                })}
        </div>
    );

    const cityOfItem = (item) => nameCityOf(hostOfRecord(item)?.city ?? null);

    const hallRecordLabel = (item) =>
        item?.event === "pgxCm" || item?.event === "pgxIm" || item?.event === "pgxGm"
            ? `${getTournamentTypeConfig(item.type).label} ${item.city ?? ""} #${item.number}`
            : item?.event === "qualifier" && item?.owner
            ? `${getTournamentTypeConfig(item.type).label} Open Qualifier ${formatTournamentNumber(item.type, item.number)}`
            : item?.event === "qualifier"
            ? `${tournamentLabelOf(item.type, item.number, cityOfItem(item))} Qualifier #${item.number}`
            : item?.event === "main"
                ? `${tournamentLongLabelOf(item.type, item.number, cityOfItem(item))} #${item.number}`
                : `${item?.event ? tournamentLabelOf(item?.type, item?.number, cityOfItem(item)) : tournamentLongLabelOf(item?.type, item?.number)} ${formatTournamentNumber(item?.type, item?.number)}`;

    const renderPemHallCardName = (number, type = PEM_SMALL_TYPE_ID, city = null) => isPemTwinType(type) ? (
        <>
            <span style={{ display: "block", fontSize: 44, fontStyle: "normal" }}>{getPemSeriesConfig(type).label.split(" ")[0]}</span>
            <span style={{ display: "block" }}>Masters</span>
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: `${city ?? ""} #${number}`.length > 14 ? 32 : 40 }}>
                {city ? `${city} ` : ""}
                <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
            </span>
        </>
    ) : (
        <>
            <span style={{ display: "block", fontSize: 44, fontStyle: "normal" }}>PEM</span>
            {city ? <span style={{ display: "block", whiteSpace: "nowrap", fontSize: city.length > 11 ? 32 : 40 }}>{city}</span> : null}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 34 }}>
                <span>{getPemSeriesConfig(type).sizeWord}</span>{" "}
                <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
            </span>
        </>
    );

    const OPEN_QUALIFIER_CARD_WORDS = {
        gpl: ["Global", "Challenger", "Cup"],
        pbs: ["Premier", "Bounty", "Series"],
    };

    const renderOpenQualifierHallCardName = (item) => (
        <>
            {(OPEN_QUALIFIER_CARD_WORDS[item.owner] || []).map((word) => (
                <span key={word} style={{ display: "block" }}>{word}</span>
            ))}
            {formatTournamentNumber(item.type, item.number).startsWith("#") ? (
                <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 30, fontStyle: "normal" }}>
                    Open Qualifier{" "}
                    <TournamentNumber theme={getTournamentTheme(item.number)}>{formatTournamentNumber(item.type, item.number)}</TournamentNumber>
                </span>
            ) : (
                <>
                    <span style={{ display: "block", fontSize: 30, fontStyle: "normal" }}>Open Qualifier</span>
                    <TournamentNumber style={{ display: "block", whiteSpace: "nowrap" }} theme={getTournamentTheme(item.number)}>
                        {formatTournamentNumber(item.type, item.number)}
                    </TournamentNumber>
                </>
            )}
        </>
    );

    const getPgxGmCitySize = (item) => (`${item.city ?? ""} #${item.number}`.length > 14 ? 32 : 40);

    const renderPgxHallCardName = (item, words) => (
        <>
            {["PGX", ...words].map((word) => (
                <span key={word} style={{ display: "block" }}>{word}</span>
            ))}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: getPgxGmCitySize(item) }}>
                {item.city}{" "}
                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
            </span>
        </>
    );

    const renderPgxCardName = (item, words, height) => (
        <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", height, fontSize: 24 }}>
            {words.map((word) => (
                <span key={word} style={{ display: "block" }}>{word}</span>
            ))}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: `${item.city ?? ""} #${item.number}`.length > 14 ? 32 : 36 }}>
                {item.city}{" "}
                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
            </span>
        </span>
    );

    const renderPgxQualifierCardName = (item) => renderPgxCardName(item, ["PGX", "Candidate", "Masters"], 124);

    const renderEssCardName = (item, subtitle) => (
        <>
            {["Elite", "Star", "Series"].map((word) => (
                <span key={word} style={{ display: "block" }}>{word}</span>
            ))}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 30, fontStyle: "normal" }}>
                {subtitle}{" "}
                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
            </span>
        </>
    );

    const renderEssMainCardName = (number) => (
        <span style={{ fontSize: 30 }}>
            <span style={{ display: "block" }}>Elite</span>
            <span style={{ display: "block" }}>Star</span>
            <span style={{ display: "block", whiteSpace: "nowrap" }}>
                Series{" "}
                <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
            </span>
        </span>
    );

    const renderSwcCardName = (item, subtitle) => (
        <>
            {["Stormdraft", "World", "Championship"].map((word) => (
                <span key={word} style={{ display: "block" }}>{word}</span>
            ))}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 30, fontStyle: "normal" }}>
                {subtitle}{" "}
                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
            </span>
        </>
    );

    const renderSwcMainCardName = (number) => (
        <span style={{ fontSize: 30 }}>
            <span style={{ display: "block" }}>Stormdraft</span>
            <span style={{ display: "block" }}>World</span>
            <span style={{ display: "block", whiteSpace: "nowrap" }}>
                Championship{" "}
                <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
            </span>
        </span>
    );

    const renderEwcCardName = (item, subtitle) => (
        <>
            {["Esports", "World Cup"].map((word) => (
                <span key={word} style={{ display: "block", fontSize: 27 }}>{word}</span>
            ))}
            <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 30, fontStyle: "normal" }}>
                {subtitle}{" "}
                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
            </span>
        </>
    );

    const renderEwcMainCardName = (number) => (
        <span style={{ fontSize: 30 }}>
            <span style={{ display: "block" }}>Esports</span>
            <span style={{ display: "block", whiteSpace: "nowrap" }}>
                World Cup{" "}
                <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
            </span>
        </span>
    );

    const renderPgxTier2CardName = (item) => renderPgxCardName(item, ["PGX", "International"], 87);

    const renderQualifierHallCard = (item) => {
        const won = item.pickemWon;
        const isShowdown = item.event === "pmsShowdown";
        const isEssCh = item.event === "essCh" || isShowdown;
        const isSwcSc = item.event === "swcSc";
        const isEwcOq = item.event === "ewcOq";
        const isPmsGroups = item.event === "pmsGroups";
        const qualifiedTeams = item.event === "pgxCm" || item.event === "essLq" || isEssCh || isSwcSc || isEwcOq || isPmsGroups
            ? item.qualifiers || []
            : QUALIFIER_GROUPS.flatMap((group) => item.results?.qualifiers?.[group] || []);

        return (
            <button
                type="button"
                key={item.id}
                data-hall-id={item.id}
                onClick={() => {
                    setHallQualifierGroup("A");
                    setHallStage1Group("A");
                    setSelectedHallTournament(item);
                }}
                className={won ? css.cardPickemWin : css.cardPickemLoss}
                style={{
                    position: "relative",
                    flex: "0 0 auto",
                    width: 340,
                    minHeight: 520,
                    padding: "22px 18px",
                    borderRadius: 16,
                    cursor: "pointer",
                    color: "#2e2f42",
                    textAlign: "center",
                    overflow: "visible",
                }}
            >
                {hallCardIcon(won)}
                {classicHostLine(item)}

                <div style={{ display: "flex", position: "relative", zIndex: 2, marginTop: 24 }}>
                    <div
                        style={{
                            position: "absolute",
                            top: "-60px",
                            left: "-8px",
                            right: "-8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <span
                            style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#fff",
                                position: "absolute",
                                top: "6px",
                                left: "1px"
                            }}
                        >
                            <strong style={{ fontSize: 14 }}>{item.neededPickemPoints}<NeededPerkTag value={item.neededPickemPoints} cut={item.neededPerk ?? null} fallback={false} /></strong> <br /> needed Pick&apos;em Points
                        </span>
                        <div
                            style={{
                                position: "absolute",
                                top: "8px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                zIndex: 3
                            }}
                        >
                            {isEssCh ? <Tier15Medal size={30} style={{ marginTop: -2 }} /> : <QualifierBadge height={20} />}
                        </div>
                        <span
                            style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: won ? "#2e7d32" : "#be3939",
                                position: "absolute",
                                top: "6px",
                                right: "0px"
                            }}
                        >
                            <strong style={{ fontSize: 14 }}><i>{item.achievedPickemPoints}({item.achievedPickemPoints - item.neededPickemPoints > 0 ? '+' : ''}{item.achievedPickemPoints - item.neededPickemPoints})</i></strong> <br /> achieved Pick&apos;em Point{item.achievedPickemPoints !== 1 ? 's' : ''}
                        </span>
                    </div>
                </div>

                <div
                    className={css.game_title}
                    style={{
                        margin: "2px 0 0",
                        position: "relative",
                        zIndex: 2,
                        color: "#fff",
                        fontStyle: "oblique",
                        lineHeight: 1,
                        textTransform: "none",
                        fontSize: 20,
                    }}
                >
                    <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 124 }}>
                        {item.event === "pgxCm"
                            ? renderPgxQualifierCardName(item)
                            : item.event === "essLq"
                            ? renderEssCardName(item, "Ladder Qualifier")
                            : isShowdown || item.event === "pmsGroups"
                            ? renderPremierCardName(item.type, item.number)
                            : isEssCh
                            ? renderEssCardName(item, "Challenger")
                            : isSwcSc
                            ? renderSwcCardName(item, "Storm Chase")
                            : isEwcOq
                            ? renderEwcCardName(item, "Open Qualifier")
                            : item.owner ? renderOpenQualifierHallCardName(item) : renderPemHallCardName(item.number, item.type, cityOfItem(item))}
                    </span>
                </div>

                <div style={{ position: "relative", zIndex: 2, marginTop: 12 }}>
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: "#ffffff",
                            fontSize: "36px",
                            textShadow: `
                                0 0 6px #2e2f42,
                                0 0 14px #2e2f4266,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            position: "relative",
                            top: "auto",
                            left: "auto",
                            display: "inline-block",
                            width: "max-content",
                        }}
                    >
                        {isPmsGroups ? "Six Qualifiers" : isEssCh || isSwcSc ? "Two Qualifiers" : "Four Qualifiers"}
                    </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 2 }}>
                    {qualifiedTeams.map((team) => (
                        <React.Fragment key={team.id}>
                            {hallPlaceRow(null, team, isEssCh || isSwcSc ? 46 : 40)}
                        </React.Fragment>
                    ))}
                </div>

                {isEssCh || isSwcSc ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 2, marginTop: 19 }}>
                        <span
                            className={css.finished_modal_team_label}
                            style={{
                                color: "#ffffff",
                                fontSize: "24px",
                                textShadow: "0 0 4px #000",
                                position: "relative",
                                top: "auto",
                                left: "auto",
                                display: "inline-block",
                                width: "max-content",
                            }}
                        >
                            {isSwcSc ? <><PlaceMedal place={2} size={26} /> Finalists</> : <><PlaceMedal place={3} size={26} /> Bronze Medalists</>}
                        </span>
                        <div style={{ display: "flex", justifyContent: "center", gap: 84 }}>
                            {(isSwcSc ? (item.places || []).slice(2, 4).map((entry) => entry.team).filter(Boolean) : item.bronze || []).map((team) => (
                                <React.Fragment key={team.id}>
                                    {hallPlaceRow(null, team, 34)}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ) : null}
            </button>
        );
    };

    const renderTier2HallCard = (item, [firstWord, secondWord, lastWord], { nameNode = null, winnerBadge = null } = {}) => {
        const won = item.pickemWon;
        const results = item.results || {};

        return (
            <button
                type="button"
                key={item.id}
                data-hall-id={item.id}
                onClick={() => setSelectedHallTournament(item)}
                className={won ? css.cardPickemWin : css.cardPickemLoss}
                style={{
                    position: "relative",
                    flex: "0 0 auto",
                    width: 340,
                    minHeight: 520,
                    padding: "22px 18px",
                    borderRadius: 16,
                    cursor: "pointer",
                    color: "#2e2f42",
                    textAlign: "center",
                    overflow: "visible",
                }}
            >
                {hallCardIcon(won)}
                {classicHostLine(item)}

                <div style={{ display: "flex", position: "relative", zIndex: 2, marginTop: 24 }}>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#fff",
                            position: "absolute",
                            top: item.event === "skylines" ? "-74px" : "-60px",
                            left: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}>{item.neededPickemPoints}<NeededPerkTag value={item.neededPickemPoints} cut={item.neededPerk ?? null} fallback={false} /></strong> <br /> needed Pick&apos;em Points
                    </span>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: won ? "#2e7d32" : "#be3939",
                            position: "absolute",
                            top: item.event === "skylines" ? "-74px" : "-60px",
                            right: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}><i>{item.achievedPickemPoints}({item.achievedPickemPoints - item.neededPickemPoints > 0 ? '+' : ''}{item.achievedPickemPoints - item.neededPickemPoints})</i></strong> <br /> achieved Pick&apos;em Point{item.achievedPickemPoints !== 1 ? 's' : ''}
                    </span>
                </div>

                <div
                    className={css.game_title}
                    style={{
                        margin: "0",
                        position: "relative",
                        zIndex: 2,
                        color: "#fff",
                        fontStyle: "oblique",
                        lineHeight: 1,
                        textTransform: "none",
                        fontSize: 30,
                    }}
                >
                    {nameNode ?? (
                        <>
                            <span style={{ display: "block" }}>{firstWord}</span>
                            <span style={{ display: "block" }}>{secondWord}</span>
                            <span style={{ display: "block", whiteSpace: "nowrap" }}>
                                {lastWord}{" "}
                                <TournamentNumber theme={getTournamentTheme(item.number)}>#{item.number}</TournamentNumber>
                            </span>
                        </>
                    )}
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        marginTop: winnerBadge ? 26 : 34,
                        position: "relative"
                    }}
                >
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: `#ffffff`,
                            fontSize: "26px",
                            width: "max-content",
                            textShadow: '0 0 4px #000',
                            position: "absolute",
                            left: "50%",
                            top: "-20%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        Team {results.winner?.name ?? "—"}
                    </span>
                    <div style={{ position: "relative", zIndex: 2 }}>
                        {hallTeamCircle(results.winner, 84)}
                    </div>
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: '#ffffff',
                            fontSize: "40px",
                            width: "max-content",
                            textShadow: `
                                0 0 6px ${results.winner?.color},
                                0 0 14px ${results.winner?.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            position: "absolute",
                            left: "50%",
                            top: "50%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        1st place
                    </span>
                    {winnerBadge}
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: winnerBadge ? 26 : 14, position: "relative", zIndex: 2 }}>
                    {hallPlaceRow("2nd place", results.runnerUp, 56)}
                    {hallPlaceRow("3rd place", results.thirdPlace, 46)}
                    {hallPlaceRow("4th place", results.fourthPlace, 40)}
                </div>
            </button>
        );
    };

    const renderGplHallCardName = (number) => (
        <span style={{ fontSize: 30 }}>
            <span style={{ display: "block" }}>Global</span>
            <span style={{ display: "block" }}>Pro</span>
            <span style={{ display: "block" }}>League</span>
            <TournamentNumber style={{ display: "block", whiteSpace: "nowrap" }} theme={getTournamentTheme(number)}>{formatTournamentNumber(GPL_TYPE_ID, number)}</TournamentNumber>
        </span>
    );

    const renderPremierCardName = (type, number, city = null) => {
        const words = type === FACEOFF_ELO_TYPE_ID && city ? ["Faceoff", city, "Elo", "Clash"] : String(type ?? "").split(" ");
        const last = words.pop();
        return (
            <span style={{ fontSize: 30 }}>
                {words.map((word) => (
                    <span key={word} style={{ display: "block" }}>{word}</span>
                ))}
                <span style={{ display: "block", whiteSpace: "nowrap" }}>
                    {last}{" "}
                    <TournamentNumber theme={getTournamentTheme(number)}>#{number}</TournamentNumber>
                </span>
            </span>
        );
    };

    const renderPbsHallCardName = (number) => (
        <span style={{ fontSize: 30 }}>
            <span style={{ display: "block" }}>Premier</span>
            <span style={{ display: "block" }}>Bounty</span>
            <span style={{ display: "block" }}>Series</span>
            <span style={{ display: "block", whiteSpace: "nowrap" }}>
                <TournamentNumber theme={getTournamentTheme(number)}>Season {number}</TournamentNumber>
            </span>
        </span>
    );

    const renderPemMainHallCard = (item) => {
        const won = item.pickemWon;
        const results = item.results || {};
        const isGpl = item.event === "gpl";
        const isPbs = item.event === "pbs";
        const isPgx = item.event === "pgxGm";
        const isEss = item.event === "ess";
        const isSwc = item.event === "swc";
        const isEwc = item.event === "ewc";
        const isOpsMain = isOpsEvent(item.event);
        const isPremierFinal = item.event === "pmsFinal" || item.event === "pmWorld" || isOpsMain;

        return (
            <button
                type="button"
                key={item.id}
                data-hall-id={item.id}
                onClick={() => {
                    setHallQualifierGroup("A");
                    setHallStage1Group("A");
                    setSelectedHallTournament(item);
                }}
                className={won ? css.cardPickemWin : css.cardPickemLoss}
                style={{
                    position: "relative",
                    flex: "0 0 auto",
                    width: 340,
                    minHeight: 520,
                    padding: "22px 18px",
                    borderRadius: 16,
                    cursor: "pointer",
                    color: "#2e2f42",
                    textAlign: "center",
                    overflow: "visible",
                }}
            >
                {hallCardIcon(won)}
                {classicHostLine(item)}

                <div style={{ display: "flex", position: "relative", zIndex: 2, marginTop: 12 }}>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#fff",
                            position: "absolute",
                            top: isPgx ? "-36px" : "-32px",
                            left: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}>{item.neededPickemPoints}<NeededPerkTag value={item.neededPickemPoints} cut={item.neededPerk ?? null} fallback={false} /></strong> <br /> needed Pick&apos;em Points
                    </span>
                    <span
                        style={{
                            position: "absolute",
                            top: isPgx ? "-34px" : "-30px",
                            left: "50%",
                            transform: "translateX(-50%)",
                            display: "flex",
                        }}
                    >
                        {isOpsMain ? <OpsEventTrophy type={item.type} size={32} /> : isPremierFinal ? (item.event === "pmWorld" ? <PremierWorldTrophy size={32} /> : <PremierSeasonTrophy size={32} />) : isEwc ? <EwcTrophy size={34} keyColor={results.winner?.color} shardColors={item.pickedKeys?.map((team) => team.color)} /> : isSwc ? <SwcTrophy size={30} /> : isEss ? <EssTrophy size={28} /> : isPgx ? <PgxTrophy size={28} /> : isPbs ? <PbsTrophy size={28} /> : isGpl ? <GplTrophy size={28} /> : <PemSeriesTrophy type={item.type} size={28} />}
                    </span>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: won ? "#2e7d32" : "#be3939",
                            position: "absolute",
                            top: isPgx ? "-36px" : "-32px",
                            right: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}><i>{item.achievedPickemPoints}({item.achievedPickemPoints - item.neededPickemPoints > 0 ? '+' : ''}{item.achievedPickemPoints - item.neededPickemPoints})</i></strong> <br /> achieved Pick&apos;em Point{item.achievedPickemPoints !== 1 ? 's' : ''}
                    </span>
                </div>

                <div
                    className={css.game_title}
                    style={{
                        margin: "2px 0 0",
                        position: "relative",
                        zIndex: 2,
                        color: "#fff",
                        fontStyle: "oblique",
                        lineHeight: 1,
                        textTransform: "none",
                        fontSize: 20,
                        marginTop: isPbs ? "4px" : isGpl || isPgx || isEss || isSwc || isEwc || isPremierFinal ? "20px" : ""
                    }}
                >
                    {isPremierFinal ? renderPremierCardName(item.type, item.number, cityOfItem(item)) : isEwc ? renderEwcMainCardName(item.number) : isSwc ? renderSwcMainCardName(item.number) : isEss ? renderEssMainCardName(item.number) : isPgx ? <span style={{ fontSize: 30 }}>{renderPgxHallCardName(item, ["Grandmasters"])}</span> : isPbs ? renderPbsHallCardName(item.number) : isGpl ? renderGplHallCardName(item.number) : renderPemHallCardName(item.number, item.type, cityOfItem(item))}
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        marginTop: isPbs ? 38 : isGpl || isEss || isSwc || isPremierFinal ? 52 : isEwc ? 82 : isPgx ? 76 - getPgxGmCitySize(item) : 36,
                        position: "relative"
                    }}
                >
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: `#ffffff`,
                            fontSize: "32px",
                            width: "max-content",
                            textShadow: '0 0 4px #000',
                            position: "absolute",
                            left: "50%",
                            top: "-25%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        Team {results.winner?.name ?? "—"}
                    </span>
                    <div style={{ position: "relative", zIndex: 2 }}>
                        {hallTeamCircle(results.winner, 88)}
                    </div>
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: '#ffffff',
                            fontSize: "48px",
                            textShadow: `
                                0 0 6px ${results.winner?.color},
                                0 0 14px ${results.winner?.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            position: "absolute",
                            left: "50%",
                            top: "55%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        CHAMPION
                    </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, position: "relative", zIndex: 2 }}>
                    {hallPlaceRow("Runner Up", results.runnerUp, 58)}
                    {hallPlaceRow("3rd place", results.thirdPlace, 48)}
                    {hallPlaceRow("4th place", results.fourthPlace, 40)}
                </div>
            </button>
        );
    };

    const HALL_TIER_TEXT = { official: "Official", tier1: "Tier 1", tier15: "Tier 1.5", tier2: "Tier 2", qualifier: "Qualifier" };

    const hallTrophyOf = (item, scale = 1) => {
        const z = (n) => Math.round(n * scale);
        const results = item.results || {};
        if (isOpsEvent(item.event) && opsEventOf(item.event).main) return <OpsEventTrophy type={item.type} size={z(80)} />;
        if (item.event === "lotusCh") return <Tier15Medal size={z(74)} />;
        switch (item.event) {
            case "pmWorld":
                return <PremierWorldTrophy size={z(80)} />;
            case "pmsFinal":
                return <PremierSeasonTrophy size={z(80)} />;
            case "pmsShowdown":
                return <Tier15Medal size={z(74)} />;
            case "pmsGroups":
                return <QualifierBadge height={z(24)} color="#ffffff" textColor="#2e2f42" />;
            case "ewc":
                return <EwcTrophy size={z(84)} keyColor={results.winner?.color} shardColors={item.pickedKeys?.map((team) => team.color)} />;
            case "swc":
                return <SwcTrophy size={z(82)} />;
            case "ess":
                return <EssTrophy size={z(78)} />;
            case "pgxGm":
                return <PgxTrophy size={z(78)} />;
            case "pbs":
                return <PbsTrophy size={z(78)} />;
            case "gpl":
                return <GplTrophy size={z(80)} />;
            case "main":
                return <PemSeriesTrophy type={item.type} size={z(78)} />;
            case "pgxIm":
            case "essCh":
                return <Tier15Medal size={z(74)} />;
            case "cst":
            case "ecl":
            case "gcc":
            case "skylines":
                return <PlaceMedal place={1} size={z(74)} />;
            case "qualifier":
            case "pgxCm":
            case "essLq":
            case "swcSc":
            case "ewcOq":
                return <QualifierBadge height={z(24)} color="#ffffff" textColor="#2e2f42" />;
            default:
                return <OfficialEditionTrophy number={item.number} size={z(84)} gold />;
        }
    };

    const hallCardTitle = (item) => {
        const label = item.event === "main" ? `${tournamentLabelOf(item.type, item.number, cityOfItem(item))} #${item.number}` : !item.event ? `${tournamentLabelOf(item.type, item.number)} ${formatTournamentNumber(item.type, item.number)}` : hallRecordLabel(item);
        const match = label.match(/^(.*?)\s+(#\S+|Season \S+)$/);
        return match ? { title: match[1], numberText: match[2] } : { title: label, numberText: "" };
    };

    const hallTierOf = (item) => (!item?.event ? "official" : item.event === "qualifier" ? "qualifier" : getTournamentTypeConfig(item.type).tier);

    const renderSummaryHero = (record, anchor = null) => {
        const tier = hallTierOf(record);
        const { title, numberText } = hallCardTitle(record);
        return (
            <SummaryHero
                record={record}
                accent={hallAccentOf(record)}
                tier={tier}
                tierText={HALL_TIER_TEXT[tier] ?? "Tournament"}
                title={title}
                numberText={numberText}
                trophy={hallTrophyOf(record)}
                host={hostOfRecord(record)}
                anchor={anchor}
            />
        );
    };

    const renderModernHallCard = (item) => {
        const results = item.results || {};
        const isQualifierEvent = ["qualifier", "pgxCm", "essLq", "essCh", "swcSc", "ewcOq", "pmsGroups", "pmsShowdown", "lotusCh"].includes(item.event);
        const config = getTournamentTypeConfig(item.type);
        const tier = !item.event ? "official" : item.event === "qualifier" ? "qualifier" : config.tier;
        const { title, numberText } = hallCardTitle(item);
        let qualified = null;
        if (isQualifierEvent) {
            const teams = item.event === "qualifier" ? QUALIFIER_GROUPS.flatMap((group) => item.results?.qualifiers?.[group] || []) : item.qualifiers || [];
            const extraTeams = item.event === "essCh" || item.event === "pmsShowdown" ? item.bronze || [] : item.event === "swcSc" || item.event === "lotusCh" ? (item.places || []).slice(2, 4).map((entry) => entry.team).filter(Boolean) : [];
            qualified = {
                title: `${teams.length === 2 ? "Two" : teams.length === 4 ? "Four" : teams.length === 6 ? "Six" : teams.length} qualifiers`,
                teams,
                extraTitle: item.event === "swcSc" ? <><PlaceMedal place={2} size={16} /> Finalists</> : <><PlaceMedal place={3} size={16} /> Bronze medalists</>,
                extraTeams,
            };
        }
        return (
            <HallCard
                key={item.id}
                item={item}
                accent={hallAccentOf(item)}
                tier={tier}
                tierText={HALL_TIER_TEXT[tier] ?? "Tournament"}
                hostTitle={`${title} ${numberText}`.trim()}
                title={title}
                numberText={numberText}
                trophy={hallTrophyOf(item)}
                host={hostOfRecord(item)}
                champion={isQualifierEvent ? null : results.winner ?? null}
                places={isQualifierEvent ? [] : [
                    { place: 2, label: tier === "tier2" || tier === "tier15" ? "2nd place" : "Runner-up", team: results.runnerUp },
                    { place: 3, label: "3rd place", team: results.thirdPlace },
                    { place: 4, label: "4th place", team: results.fourthPlace },
                ].filter((entry) => entry.team)}
                medal={medalVariantOf(item)}
                qualified={qualified}
                badge={item.event === "pgxIm" ? (
                    <span className={hcss.badge}>
                        <PgxTrophy size={16} />
                        Qualified to PGX Grandmasters
                    </span>
                ) : null}
                onOpen={(e) => {
                    openWithMorph(item, e?.currentTarget ?? null);
                }}
            />
        );
    };

    const renderHallCard = (item) => {
        if (!classicHallCards) return renderModernHallCard(item);
        if (item.event === "qualifier") return renderQualifierHallCard(item);
        if (item.event === "cst") return renderTier2HallCard(item, ["Champions", "Series", "Tour"]);
        if (item.event === "ecl") return renderTier2HallCard(item, ["Elite", "Competition", "League"]);
        if (item.event === "main" || item.event === "gpl" || item.event === "pbs") return renderPemMainHallCard(item);
        if (item.event === "gcc") return renderTier2HallCard(item, ["Global", "Challenger", "Cup"]);
        if (item.event === "skylines") return renderTier2HallCard(item, ["Official", "", "Skylines"]);
        if (item.event === "pgxCm") return renderQualifierHallCard(item);
        if (item.event === "pgxIm") {
            return renderTier2HallCard(item, [], {
                nameNode: renderPgxTier2CardName(item),
                winnerBadge: (
                    <span className={`${css.pgx_qualified_badge} ${css.pgx_hall_card_badge}`}>
                        <PgxTrophy size={16} />
                        Qualified to PGX Grandmasters
                    </span>
                ),
            });
        }
        if (item.event === "pgxGm") return renderPemMainHallCard(item);
        if (item.event === "essLq" || item.event === "essCh") return renderQualifierHallCard(item);
        if (item.event === "ess") return renderPemMainHallCard(item);
        if (item.event === "swcSc") return renderQualifierHallCard(item);
        if (item.event === "swc" || item.event === "pmsFinal" || item.event === "pmWorld" || (isOpsEvent(item.event) && opsEventOf(item.event).main)) return renderPemMainHallCard(item);
        if (item.event === "lotusCh") return renderQualifierHallCard(item);
        if (item.event === "ewcOq") return renderQualifierHallCard(item);
        if (item.event === "pmsGroups" || item.event === "pmsShowdown") return renderQualifierHallCard(item);
        if (item.event === "ewc") return renderPemMainHallCard(item);

        const won = item.pickemWon;
        const config = getTournamentTypeConfig(item.type);
        const results = item.results || {};

        return (
            <button
                type="button"
                key={item.id}
                data-hall-id={item.id}
                onClick={() => setSelectedHallTournament(item)}
                className={`${config.highlightCard ? css.cardOfficial : ""} ${won ? css.cardPickemWin : css.cardPickemLoss}`}
                style={{
                    position: "relative",
                    flex: "0 0 auto",
                    width: 340,
                    minHeight: 520,
                    padding: "22px 18px",
                    borderRadius: 16,
                    cursor: "pointer",
                    color: "#2e2f42",
                    textAlign: "center",
                    overflow: "visible",
                    border: config.highlightCard ? "none" : "",
                }}
            >
                {hallCardIcon(won)}
                {classicHostLine(item)}

                <div style={{
                    display: "flex",
                    position: "relative",
                    zIndex: 2
                }}>
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#fff",
                            position: "absolute",
                            top: "-60px",
                            left: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}>{item.neededPickemPoints}<NeededPerkTag value={item.neededPickemPoints} cut={item.neededPerk ?? null} fallback={false} /></strong> <br /> needed Pick&apos;em Points
                    </span>
                    {config.highlightCard && (
                        <span
                            style={{
                                position: "absolute",
                                top: "-60px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                color: "#2e2f42",
                                fontWeight: 700,
                                fontSize: "32px"
                            }}
                        >
                            <OfficialEditionTrophy number={item.number} />
                        </span>
                    )}
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: won ? "#2e7d32" : "#be3939",
                            position: "absolute",
                            top: "-60px",
                            right: "-8px"
                        }}
                    >
                        <strong style={{ fontSize: 14 }}><i>{item.achievedPickemPoints}({item.achievedPickemPoints - item.neededPickemPoints > 0 && item.achievedPickemPoints - item.neededPickemPoints !== 0 ? '+' : ''}{item.achievedPickemPoints - item.neededPickemPoints})</i></strong> <br /> achieved Pick&apos;em Point{item.achievedPickemPoints !== 1 ? 's' : ''}
                    </span>
                </div>

                <div
                    className={css.game_title}
                    style={{
                        fontSize: 48,
                        margin: "84px 0 -16px",
                        position: "relative",
                        zIndex: 2,
                        color: "#fff",
                        fontStyle: "oblique"
                    }}
                >
                    <span
                        style={{
                            position: "absolute",
                            width: "300px",
                            textAlign: "center",
                            transform: "translateX(-50%)",
                            left: "50%",
                            bottom: "42px"
                        }}
                    >
                        {renderTournamentLabelFor(item.type, item.number)}
                    </span>
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        marginTop: 14,
                        position: "relative"
                    }}
                >
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: `#ffffff`,
                            fontSize: "32px",
                            width: "max-content",
                            textShadow: '0 0 4px #000',
                            position: "absolute",
                            left: "50%",
                            top: "-25%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        Team {results.winner?.name ?? "—"}
                    </span>
                    <div style={{ position: "relative", zIndex: 2 }}>
                        {hallTeamCircle(results.winner, 96)}
                    </div>
                    <span
                        className={css.finished_modal_team_label}
                        style={{
                            color: '#ffffff',
                            fontSize: "48px",
                            textShadow: `
                                0 0 6px ${results.winner?.color},
                                0 0 14px ${results.winner?.color}66,
                                0 1px 3px rgba(0,0,0,0.4)
                            `,
                            position: "absolute",
                            left: "50%",
                            top: "55%",
                            transform: "translateX(-50%)",
                            zIndex: 3
                        }}
                    >
                        CHAMPION
                    </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, position: "relative", bottom: "-20px", zIndex: 2 }}>
                    {hallPlaceRow("Runner Up", results.runnerUp, 64)}
                    {hallPlaceRow("3rd place", results.thirdPlace, 52)}
                    {hallPlaceRow("4th place", results.fourthPlace, 44)}
                </div>
            </button>
        );
    };

    const renderHallManagerModals = () => <HallManagerModals ctx={{
            hallManagerForm,
            isHallManagerCodeModalOpen,
            hallManagerCode,
            closeHallManagerModals,
            handleVerifyHallManagerPassword,
            isHallManagerModeModalOpen,
            hallManagerMode,
            hallOfFame,
            handleHallManagerModeConfirm,
            isHallManagerSelectModalOpen,
            hallManagerScrollRef,
            hallManagerTargetId,
            hallManagerTargetIds,
            handleHallManagerSelectConfirm,
            isHallManagerFormModalOpen,
            hallTeamSortMode,
            canConfirmHallForm,
            handleHallManagerFormConfirm,
            isHallManagerFinalModalOpen,
            handleHallManagerFinalConfirm,
            setHallManagerCode,
            setHallManagerMode,
            hallRecordLabel,
            setHallManagerTargetIds,
            setHallManagerTargetId,
            setHallManagerForm,
            setHallPickerField,
            getTypeNumber,
            emptyHallPicks,
            hallNeededPointsIsValid,
            handleHallNeededPointsBlur,
            handleHallNeededPointsChange,
            hallFormFieldIsUnlocked,
            hallPickerField,
            sortHallTeams,
            allTeams,
            hallTeamById,
            getHallPickAccess,
            hallTeamPickerValue,
            handleHallPickPointerDown,
            handleHallPickPointerEnter,
            handleHallPickClick,
            setHallTeamSortMode,
        }} />;

    const renderArchivedPlayoffsBracket = (record, pbsView = null) => {
        const bracketKind = record.playoffs?.kind ?? null;
        const hasRoundOf16 = (record.playoffs?.ro16?.length ?? 0) > 0;
        const stages = [
            ["ro16", "Round of 16", css.match_rect, css.columnRo16],
            ["qf", "Quarterfinals", css.quarters_rect, hasRoundOf16 ? css.columnQuarters : css.columnRo16],
            ["sf", "Semifinals", css.semis_rect, hasRoundOf16 ? css.columnSemis : css.columnQuarters],
            ["gf", "Grand Final", css.grandFinal_rect, css.columnGrandFinal],
        ].filter(([stage]) => stage !== "ro16" || hasRoundOf16);

        const renderArchivedMatch = (match, stage, index, rectClass) => {
            if (!match) return null;

            const displayMatch = match;

            const isUserWin =
                displayMatch.pickTeamId &&
                displayMatch.winnerTeamId &&
                displayMatch.pickTeamId === displayMatch.winnerTeamId;

            const leftTeam = displayMatch.slotA;
            const rightTeam = displayMatch.slotB;
            const displayScoreLeft = displayMatch.scoreLeft;
            const displayScoreRight = displayMatch.scoreRight;

            const winnerIsLeft =
                displayMatch.winnerTeamId &&
                leftTeam &&
                displayMatch.winnerTeamId === leftTeam.id;

            return (
                <div
                    key={displayMatch.id || `${stage}-${index}`}
                    className={css.pem_playoffs_wrapper}
                >
                    <button
                        type="button"
                        data-match-key={matchDomKey(displayMatch)}
                        data-bracket-rect={`${stage}-${index}`}
                        {...winnerDataOf(displayMatch)}
                        data-no-press=""
                        className={`${rectClass} ${winnerIsLeft ? css.playoffs_match_win : css.playoffs_match_loss}`}
                        onClick={() => openArchivedHallMatchModal(record, stage, index, displayMatch)}
                        style={{ ...cardVarsOf(leftTeam, rightTeam, getBestOfForPlayoffs(stage, bracketKind), displayScoreLeft, displayScoreRight), cursor: "pointer", borderColor: isUserWin ? "#2e7d32" : "#7d2e2e" }}
                    >
                        <div
                            style={{ padding: "4.2px 4px" }}
                            className={`${stage === "thirdPlace" ? css.bo_thirdPlaceDecider_label : css.bo_playoffs_label} ${isUserWin ? css.playoffs_match_win_label : css.playoffs_match_loss_label}`}
                        >
                            BO{getBestOfForPlayoffs(stage, bracketKind)}
                        </div>

                        {stage !== "thirdPlace" && stage !== "gf" ? (
                            <div
                                style={{ padding: "4.2px 12px 4.2px 4px" }}
                                className={`${css.no_playoffs_label} ${isUserWin ? css.playoffs_match_win_no_label : css.playoffs_match_loss_no_label}`}
                            >
                                #{index + 1}
                            </div>
                        ) : null}

                        <div className={css.match_content}>
                            {[leftTeam, rightTeam].map((team, side) => {
                                const won = isUserWin
                                    ? displayMatch.pickTeamId === team?.id
                                    : displayMatch.pickTeamId !== team?.id;

                                const score = side === 0 ? displayScoreLeft : displayScoreRight;

                                return (
                                    <React.Fragment key={team?.id || side}>
                                        {side === 1 && (
                                            <div className={css.vs_row}>
                                                <div
                                                    style={{ backgroundColor: isUserWin ? "#2e7d32" : "red" }}
                                                    className={css.divider}
                                                />
                                            </div>
                                        )}

                                        <div className={css.team_row} data-row-team={team?.id ?? ""}>
                                            {won && stage === "gf" && <ChampionCrown />}
                                            <div className={css.team_cell}>
                                                {team ? (
                                                    <div
                                                        className={css.team_circle}
                                                        style={{ background: team.color }}
                                                        title={`Team ${team.name}`}
                                                    >
                                                        {(displayMatch.pickTeamId ? displayMatch.pickTeamId === team.id : side === 0) ? <PickBadge result={!!isUserWin} /> : null}
                                                    </div>
                                                ) : (
                                                    <div className={css.placeholder_circle}>?</div>
                                                )}
                                            </div>

                                            <div
                                                style={{
                                                    color: won ? "#2e7d32" : "red",
                                                    fontWeight: 700,
                                                    fontSize: 16
                                                }}
                                                className={css.team_name_placeholder}
                                                {...cardNameProps(team)}
                                            >
                                                {won && stage === "gf" && <NameCrown />}
                                                {cardNameOf(team)}
                                            </div>

                                            <span
                                                style={{
                                                    color: won ? "#2e7d32" : "red",
                                                    fontWeight: 800,
                                                    fontStyle: "italic",
                                                    position: "absolute",
                                                    left: side === 0 ? "85%" : "83%",
                                                    zIndex: 1,
                                                    fontSize: 72,
                                                    opacity: won ? 1 : 0.4
                                                }}
                                                className={won ? css.winnerScoreShadow : css.loserScoreShadow}
                                                data-score={score}
                                            >
                                                {score}
                                            </span>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </button>
                </div>
            );
        };

        if (bracketKind === "pbs") {
            const pbsRectClasses = {
                ro32: css.match_rect,
                ro16: css.match_rect,
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <PbsStageLayout
                    bracket={record.playoffs}
                    view={pbsView ?? "pbsStage1"}
                    renderMatch={(match, stage, index) =>
                        renderArchivedMatch(match, stage, index, pbsRectClasses[stage])
                    }
                />
            );
        }

        if (bracketKind === "gcc") {
            const gccRectClasses = {
                po: css.quarters_rect,
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <GccKnockoutLayout
                    bracket={record.playoffs}
                    renderMatch={(match, stage, index) =>
                        renderArchivedMatch(match, stage, index, gccRectClasses[stage])
                    }
                />
            );
        }

        if (isPemPlayoffsKind(bracketKind)) {
            const pemRectClasses = {
                qf: css.quarters_rect,
                sf: css.semis_rect,
                thirdPlace: css.thirdPlace_rect,
                gf: css.grandFinal_rect,
            };

            return (
                <PemPlayoffsLayout
                    bracket={record.playoffs}
                    renderMatch={(match, stage, index) =>
                        renderArchivedMatch(match, stage, index, pemRectClasses[stage])
                    }
                />
            );
        }

        const thirdPlaceColumn = record.playoffs?.thirdPlace?.length ? (
            <div
                className={css.thirdPlace_container}
                style={hasRoundOf16
                    ? { top: "76.1%", left: "78.3%" }
                    : { top: "calc(100% + 28px)", left: "50%", transform: "translateX(-50%)", marginTop: 0 }}
            >
                <h4 style={{ width: "17ch" }} className={css.column_title}>Third Place Decider</h4>
                <div className={css.columnThirdPlace}>{record.playoffs.thirdPlace.map((match, index) => renderArchivedMatch(match, "thirdPlace", index, css.thirdPlace_rect))}</div>
            </div>
        ) : null;

        return (
            <FitBox>
            <div className={css.bracket_container} style={{ transition: "none", marginLeft: hasRoundOf16 ? 28 : 0, position: "relative" }}>
                <div className={css.bracket_inner}>
                    <BracketConnectors links={PLAYOFFS_CONNECTOR_LINKS} />
                    {stages.map(([stage, title, rectClass, columnClass]) => (
                        <div
                            className={css.column_container}
                            key={stage}
                            style={stage === "gf" && !hasRoundOf16 ? { position: "relative" } : undefined}
                        >
                            <h4 className={css.column_title}>{title}</h4>
                            <div className={columnClass}>{(record.playoffs?.[stage] || []).map((match, index) => renderArchivedMatch(match, stage, index, rectClass))}</div>
                            {stage === "gf" && !hasRoundOf16 && thirdPlaceColumn}
                        </div>
                    ))}
                    {hasRoundOf16 && thirdPlaceColumn}
                </div>
            </div>
            </FitBox>
        );
    };

    const HallOfFameSectionTitle = ({ text, marginTop = "48px", marginBottom = "48px", sectionId }) => !classicHallSummary ? (
        <ModernSectionTitle text={text} marginTop={marginTop} marginBottom={marginBottom} sectionId={sectionId} />
    ) : (
        <div data-hall-section={sectionId} style={{ marginTop, marginBottom, position: "relative" }}>
            <div style={{ position: "absolute", top: "-22px", right: "50%", transform: "translateX(50%)" }}>
                <h4
                    className={css.game_title}
                    style={{ fontSize: "30px", color: "#999", backgroundColor: "#fff", padding: "4px 6px" }}
                >
                    {text}
                </h4>
            </div>
            <hr style={{ width: "1800px", margin: 0 }} className={css.dashed_divider} />
        </div>
    );

    const findPemCounterpartRecord = (record, event, later = event === "main") => {
        const finishedAt = hallRecordTime(record);
        return hallOfFame
            .filter((item) =>
                item.type === (record.type ?? PEM_SMALL_TYPE_ID) &&
                item.event === event &&
                item.number === record.number &&
                (later ? hallRecordTime(item) >= finishedAt : hallRecordTime(item) <= finishedAt)
            )
            .sort((a, b) => Math.abs(hallRecordTime(a) - finishedAt) - Math.abs(hallRecordTime(b) - finishedAt))[0] ?? null;
    };

    const findOpenQualifierLink = (record) => {
        const openQualifierRecord = findPemCounterpartRecord(record, "qualifier");
        const ids = new Set(Object.values(openQualifierRecord?.results?.qualifiers || {}).flat().map((team) => team?.id));
        return { openQualifierRecord, openQualifiedIds: ids.size ? ids : null };
    };

    const renderOpenQualifierLink = (openQualifierRecord) => openQualifierRecord && (
        <div style={{ marginTop: 20 }}>
            {renderHallLink(
                "See how the glowing teams came through the Open Qualifier",
                () => openLinkedHallRecord(openQualifierRecord, "qualifier-bracket")
            )}
        </div>
    );

    const renderHallLink = (label, onClick) => (
        <button type="button" className={css.hall_link} onClick={onClick}>
            {label}
        </button>
    );

    const renderHallPodium = (podium, trophy = null, winnerBadge = null, medal = null) => (
        <div className={css.winnerPodium} style={{ height: "732px" }}>
            {podium.runnerUp && (
                <div className={css.podiumRow} data-podium-team={podium.runnerUp.id}>
                    <div className={css.runnerUpLogo} style={{ backgroundColor: podium.runnerUp.color, boxShadow: podium.runnerUp.shadow }} />
                    <span className={css.runnerUpMedal}><PlaceMedal place={2} variant={medal} /></span>
                    <div className={css.secondPodium} style={{ height: "500px", marginBottom: "0px" }}>
                        <ReactFitty key={podium.runnerUp?.name} className={css.runnerUpName} maxSize={16} minSize={10}>
                            Team <b>{podium.runnerUp.name}</b>
                        </ReactFitty>
                        <span className={css.runnerUpLabel}>RunnerUp</span>
                    </div>
                </div>
            )}
            {podium.winner && (
                <div className={css.podiumRow} data-podium-team={podium.winner.id}>
                    <div className={css.winnerLogo} style={{ backgroundColor: podium.winner.color, boxShadow: podium.winner.shadow }} />
                    <span className={css.winnerMedal}><PlaceMedal place={1} variant={medal} /></span>
                    {trophy && <span className={css.winnerTrophy}>{trophy}</span>}
                    <div className={css.firstPodium} style={{ height: "600px", marginBottom: "0px" }}>
                        <ReactFitty key={podium.winner?.name} className={css.firstPlaceName} maxSize={16} minSize={10}>
                            Team <b>{podium.winner.name}</b>
                        </ReactFitty>
                        <span className={css.firstPlaceLabel}>{trAs("Winner", "podium")}</span>
                        {winnerBadge}
                    </div>
                </div>
            )}
            {podium.thirdPlace && (
                <div className={css.podiumRow} data-podium-team={podium.thirdPlace.id}>
                    <div className={css.placeLogoThird} style={{ background: podium.thirdPlace.color }} />
                    <span className={css.thirdPlaceMedal}><PlaceMedal place={3} variant={medal} /></span>
                    <div className={css.thirdPodium} style={{ height: "300px", marginBottom: "0px" }}>
                        <ReactFitty key={podium.thirdPlace?.name} className={css.thirdPlaceName} maxSize={16} minSize={10}>
                            Team <b>{podium.thirdPlace.name}</b>
                        </ReactFitty>
                        <span className={css.thirdPlaceLabel}>3rd</span>
                    </div>
                </div>
            )}
            {podium.fourthPlace && (
                <div className={css.podiumRow} data-podium-team={podium.fourthPlace.id}>
                    <div className={css.placeLogoFourth} style={{ background: podium.fourthPlace.color }} />
                    <span className={css.fourthPlaceMedal}><PlaceMedal place={4} /></span>
                    <div className={css.fourthPodium} style={{ height: "200px", marginBottom: "0px" }}>
                        <ReactFitty key={podium.fourthPlace?.name} className={css.fourthPlaceName} maxSize={16} minSize={10}>
                            Team <b>{podium.fourthPlace.name}</b>
                        </ReactFitty>
                        <span className={css.fourthPlaceLabel}>4th</span>
                    </div>
                </div>
            )}
        </div>
    );

    const renderHallPlaceEntry = (entry, placementColors) => (
        <div
            key={`${entry.place}-${entry.team?.id}`}
            className={css.hall_place}
            style={{ display: "flex", alignItems: "center", flexDirection: "column", gap: 4, color: "#2e2f42" }}
        >
            {hallTeamCircle(entry.team, 42)}
            <div>
                <span className={css.leaderboard_rank} style={{ color: placementColors[entry.place] || "#2e2f42" }}>
                    {formatOrdinal(entry.place)}
                </span>{" "}
                <span style={{ fontWeight: "700" }}>Team {entry.team?.name}</span>
            </div>
        </div>
    );

    const renderHallChallengeInfo = (record) => {
        const resultColor = record.pickemWon ? "#2e7d32" : "#be3939";
        const difference = record.achievedPickemPoints - record.neededPickemPoints;

        return (
            <div className={css.info_text} style={{ textAlign: "center", width: "max-content" }}>
                <span
                    style={{
                        color: resultColor,
                        fontWeight: 800,
                        fontSize: "28px",
                        display: "inline-block",
                        marginBottom: "12px",
                        marginTop: "6px",
                    }}
                >
                    {record.pickemWon ? "Challenge won" : "Challenge lost"}
                </span>
                {hostOfRecord(record) ? (
                    <span style={{ display: "flex", justifyContent: "center", margin: "6px 0 2px" }}>
                        <HostBadge host={hostOfRecord(record)} />
                    </span>
                ) : null}
                <br />
                <i>
                    <span style={{ fontWeight: 900 }}>{record.neededPickemPoints}</span>{" "}
                    needed Pick&apos;em points
                </i>
                <br />
                <hr style={{ margin: "0", marginTop: "2px" }} className={css.divider} />
                <i>
                    <span style={{ color: resultColor, fontWeight: 900 }}>
                        {record.achievedPickemPoints}{record.pickemSixSeven ? <SixSevenStamp style={{ marginRight: "0.3em" }} /> : null}{" "}
                    </span>
                    achieved Pick&apos;em point{record.achievedPickemPoints !== 1 ? "s" : ""}
                    <span style={{ color: resultColor, fontWeight: 800 }}>
                        ({difference > 0 ? "+" : ""}
                        {difference})
                    </span>
                </i>
                <br />
            </div>
        );
    };

    const season = useSeason();
    React.useEffect(() => {
        morphingRef.current = null;
    }, [selectedHallTournament]);

    const openWithMorph = (item, element) => {
        if (morphingRef.current) return;
        morphingRef.current = item.id;
        hallScrollRef.current?.querySelectorAll("[data-hall-id]").forEach((card) => card.setAttribute(card === element ? "data-chosen" : "data-dimmed", ""));
        const heading = document.querySelector("[data-hall-heading]");
        if (heading) heading.style.opacity = "0";
        window.setTimeout(() => {
            setHallMorphSource(element);
            React.startTransition(() => {
                setHallQualifierGroup("A");
                setHallStage1Group("A");
                setSelectedHallTournament(item);
            });
        }, 320);
    };

    const seasonOfRecord = React.useMemo(() => seasonNumberByRecord(hallOfFame, season), [hallOfFame, season]);
    const seasonBoard = buildLeaderboard(allTeams, loadTeamRatings(allTeams));

    const roleSlotOf = (slot, twin = false) => {
        if (!slot?.parallel?.typeId) return slot;
        const done = slot.doneTypes ?? [];
        if (twin) {
            return { ...slot, typeId: slot.parallel.typeId, city: slot.parallel.city ?? null, parallel: null, parallelTwinOf: slot.typeId, status: done.includes(slot.parallel.typeId) ? "done" : slot.status };
        }
        return done.includes(slot.typeId) ? { ...slot, status: "done" } : slot;
    };

    const previewSlotOf = (record) => {
        const meta = record?.preview;
        if (!meta || !season) return null;
        const list = meta.scope === "upcoming" ? season.upcoming?.slots : season.slots;
        return roleSlotOf(list?.[meta.index] ?? null, !!meta.twin);
    };

    const slotsOfScope = (scope) => (scope === "upcoming" ? season?.upcoming?.slots : season?.slots) ?? [];

    const recordsOfScope = (scope) => {
        const byId = new Map(hallOfFame.map((record) => [record.id, record]));
        return slotsOfScope(scope).flatMap((slot) => (slot.recordIds || []).map((id) => byId.get(id)).filter(Boolean));
    };

    const previewRecordOf = (slot, index, scope, seasonNumber) => {
        const number = slot.status === "live" ? getTypeNumber(slot.typeId) : getTypeNumber(slot.typeId) + 1;
        const host = slotHostOf(slot, number);
        const status = slot.status === "live" ? "live" : slot.invites ? "invited" : "predicted";
        const twin = !!slot.parallelTwinOf;
        return {
            id: `preview-${scope}-${seasonNumber}-${index}${twin ? "-twin" : ""}`,
            preview: { scope, index, seasonNumber, status, twin },
            type: slot.typeId,
            event: SEASON_PREVIEW_EVENT[slot.typeId],
            owner: slot.typeId === GPL_TYPE_ID ? "gpl" : slot.typeId === PBS_TYPE_ID ? "pbs" : undefined,
            number,
            city: slot.typeId === PGX_GM_TYPE_ID ? slot.city ?? null : undefined,
            host: host ? { city: host.city, code: host.code, lat: host.lat, lon: host.lon } : null,
            results: {},
            pickemWon: false,
        };
    };

    const previewTexts = (status, seasonNumber, index, scope) => ({
        kicker: `Season ${seasonNumber} · ${(({ stage, short, label }) => (stage ? `Stage ${short}` : label))(seasonSlotInfo(slotsOfScope(scope), index))}`,
        title: status === "live" ? "Live right now" : status === "invited" ? "Teams invited" : "Teams predicted",
        note: status === "live" ? "Click to go back to it" : status === "invited" ? "Locked one tournament ahead" : "From the current Leaderboard",
    });

    React.useEffect(() => {
        const focus = peekHallFocus();
        if (!focus?.preview || selectedHallTournament) return;
        takeHallFocus();
        const { scope, index } = focus.preview;
        const list = scope === "upcoming" ? season?.upcoming?.slots : season?.slots;
        const slot = list?.[index];
        if (!slot) return;
        const seasonNumber = scope === "upcoming" ? season.upcoming.number : season.number;
        setSelectedHallTournament(previewRecordOf(slot, index, scope, seasonNumber));
    });

    const renderClassicPreviewName = (record) => {
        switch (record.event) {
            case "ewc":
                return renderEwcMainCardName(record.number);
            case "swc":
                return renderSwcMainCardName(record.number);
            case "ess":
                return renderEssMainCardName(record.number);
            case "pgxGm":
                return <span style={{ fontSize: 30 }}>{renderPgxHallCardName(record, ["Grandmasters"])}</span>;
            case "pbs":
                return renderPbsHallCardName(record.number);
            case "gpl":
                return renderGplHallCardName(record.number);
            case "pmsGroups":
            case "pmsShowdown":
            case "pmsFinal":
            case "pmWorld":
            case "sdClash":
            case "nlMain":
            case "lotusCh":
            case "lotusMain":
            case "eloMain":
            case "fortuneMain":
            case "compassMain":
            case "islandMain":
                return renderPremierCardName(record.type, record.number, cityOfItem(record));
            case "main":
                return renderPemHallCardName(record.number, record.type, cityOfItem(record));
            default:
                return <span style={{ fontSize: 40 }}>{renderTournamentLabelFor(record.type, record.number)}</span>;
        }
    };

    const renderClassicPreviewCard = (record, status, texts, places, openPreview) => {
        const statusColor = status === "live" ? "#be3939" : status === "invited" ? "#2e7d32" : "#5b5f7a";
        const [seasonText, eventText] = texts.kicker.split(" · ");
        const label = {
            className: css.finished_modal_team_label,
            style: { color: "#ffffff", textShadow: "0 0 6px #2e2f42, 0 0 14px #2e2f4266, 0 1px 3px rgba(0,0,0,0.4)", position: "relative", top: "auto", left: "auto", display: "inline-block", width: "max-content" },
        };
        return (
            <button
                type="button"
                key={record.id}
                data-hall-id={record.id}
                data-status={status}
                onClick={openPreview}
                className={hcss.classic_preview}
                style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    flex: "0 0 auto",
                    width: 340,
                    minHeight: 520,
                    padding: "22px 18px",
                    borderRadius: 16,
                    cursor: "pointer",
                    color: "#2e2f42",
                    textAlign: "center",
                    overflow: "visible",
                }}
            >
                <div style={{ top: "-3.2%", left: "-4.75%" }} className={css.modalSuccessPickemIndicator}>
                    <FaCircle size={32} color={statusColor} />
                    {status === "live" ? <FaCircle size={11} color="#ffffff" /> : status === "invited" ? <FaLock size={14} color="#ffffff" /> : <FaArrowTrendUp size={16} color="#ffffff" />}
                </div>
                {classicHostLine(record)}

                <div style={{ display: "flex", position: "relative", zIndex: 2, marginTop: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#fff", position: "absolute", top: "-32px", left: "10px" }}>
                        <strong style={{ fontSize: 14 }}>{seasonText}</strong> <br /> {eventText}
                    </span>
                    <span style={{ position: "absolute", top: "-30px", left: "50%", transform: "translateX(-50%)", display: "flex" }}>
                        {hallTrophyOf(record, 0.36)}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: statusColor, position: "absolute", top: "-32px", right: "-8px" }}>
                        <strong style={{ fontSize: 14 }}><i>{status === "live" ? "Live" : status === "invited" ? "Invited" : "Predicted"}</i></strong> <br /> {status === "live" ? "right now" : "teams"}
                    </span>
                </div>

                <div
                    className={css.game_title}
                    style={{ margin: "20px 0 0", position: "relative", zIndex: 2, color: "#fff", fontStyle: "oblique", lineHeight: 1, textTransform: "none", fontSize: 20 }}
                >
                    <span style={{ display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 124 }}>
                        {renderClassicPreviewName(record)}
                    </span>
                </div>

                {status === "live" ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, position: "relative", zIndex: 2, marginTop: 40 }}>
                        <span {...label} style={{ ...label.style, fontSize: "36px", textShadow: "0 0 6px #be3939, 0 0 14px #be393966, 0 1px 3px rgba(0,0,0,0.4)" }}>
                            Live now
                        </span>
                        <span className={hcss.classic_preview_label}>{texts.note}</span>
                    </div>
                ) : (
                    <>
                        <div style={{ position: "relative", zIndex: 2, marginTop: 12 }}>
                            <span {...label} style={{ ...label.style, fontSize: "36px" }}>
                                Top Seeds
                            </span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 2 }}>
                            {places.map((entry) => (
                                <React.Fragment key={entry.team.id}>{hallPlaceRow(entry.mark, entry.team, 40)}</React.Fragment>
                            ))}
                        </div>
                    </>
                )}
            </button>
        );
    };

    const renderSeasonPreviewCard = (slot, index, scope, seasonNumber) => {
        const record = previewRecordOf(slot, index, scope, seasonNumber);
        const status = record.preview.status;
        const built = status === "live" ? null : buildSeasonPreview(slot, allTeams, seasonBoard.sorted, recordsOfScope(scope));
        const sectionOf = new Map();
        const typeConfig = getTournamentTypeConfig(slot.typeId);
        const shortLabel = (label) => (label === typeConfig.label || label === typeConfig.longLabel ? "Main event" : label.replace(/^.* · /, ""));
        (built?.field.sections ?? []).forEach((section) => section.teamIds.forEach((id) => sectionOf.has(String(id)) || sectionOf.set(String(id), section.short ?? shortLabel(section.label))));
        const top = built ? built.ranking.filter((id) => sectionOf.has(id)).slice(0, 4) : [];
        const teamById = new Map(allTeams.map((team) => [String(team.id), team]));
        const config = getTournamentTypeConfig(slot.typeId);
        const tier = slot.typeId === "Official" ? "official" : config.tier;
        const { title, numberText } = hallCardTitle(record);
        const texts = previewTexts(status, seasonNumber, index, scope);
        const places = top.map((id) => ({ place: seasonBoard.rankById[id] ?? 0, mark: `#${seasonBoard.rankById[id] ?? "?"}`, label: sectionOf.get(id), team: teamById.get(id) })).filter((entry) => entry.team);
        const openPreview = (e) => {
            if (status === "live") {
                closeHallOfFame();
                return;
            }
            if (morphingRef.current) return;
            const element = e?.currentTarget ?? null;
            if (classicHallCards) {
                setHallStage1Group("A");
                setHallQualifierGroup("A");
                setSelectedHallTournament(record);
                return;
            }
            openWithMorph(record, element);
        };
        if (classicHallCards) return renderClassicPreviewCard(record, status, texts, places, openPreview);
        return (
            <HallCard
                key={record.id}
                item={record}
                accent={hallAccentOf(record)}
                tier={tier}
                tierText={HALL_TIER_TEXT[tier] ?? "Tournament"}
                hostTitle={`${title} ${numberText}`.trim()}
                title={title}
                numberText={numberText}
                trophy={hallTrophyOf(record)}
                host={hostOfRecord(record)}
                champion={null}
                places={[]}
                preview={{ status, ...texts, placesTitle: "Top seeds", places }}
                onOpen={openPreview}
            />
        );
    };

    const seasonChampionOf = (number) => {
        const entry = (season?.history ?? []).find((item) => item.number === number);
        const ids = new Set((entry?.slots ?? []).flatMap((slot) => slot.recordIds ?? []));
        const leader = seasonRace(hallOfFame.filter((record) => ids.has(record.id)), entry?.standings)[0];
        return leader ? allTeams.find((team) => String(team.id) === leader.teamId) ?? null : null;
    };

    const buildHallRow = () => {
        const nodes = [];
        const startId = peekHallReturnId() ?? peekHallFocus()?.recordId ?? null;
        const startIndex = startId == null ? -1 : hallOfFame.findIndex((record) => String(record.id) === String(startId));
        nodes.push(<PhantomHall key="phantom-hall" />);
        if (season) {
            const position = seasonPosition(season);
            nodes.push(<SeasonPillar key={`pillar-${season.number}`} number={season.number} current position={position} classic={classicHallCards} />);
            const future = season.slots.map((slot, index) => ({ slot, index })).filter(({ slot }) => slot.status !== "done");
            [...future].reverse().forEach(({ slot, index }) => {
                if (slot.status === "live" && season.exhibition) return;
                [roleSlotOf(slot, true), roleSlotOf(slot)]
                    .filter((roleSlot, i) => roleSlot.status !== "done" && (i === 1 || roleSlot !== slot))
                    .forEach((roleSlot) => {
                        const id = previewRecordOf(roleSlot, index, "current", season.number).id;
                        if (!classicHallCards) {
                            nodes.push(<HallCardSlot key={id} id={id} eager={id === startId || (startIndex <= EAGER_AROUND && nodes.length < EAGER_CARDS)}>{() => renderSeasonPreviewCard(roleSlot, index, "current", season.number)}</HallCardSlot>);
                            return;
                        }
                        const preview = renderSeasonPreviewCard(roleSlot, index, "current", season.number);
                        nodes.push(classicHallCards && preview ? <div key={preview.key} className={hcss.classic_slot}>{preview}</div> : preview);
                    });
            });
        }
        let group = season?.number ?? null;
        hallOfFame.forEach((record, order) => {
            const number = seasonOfRecord.get(record.id) ?? group;
            if (number != null && number !== group) {
                group = number;
                const hasSummary = !!(season?.history ?? []).find((item) => item.number === number && item.slots?.length);
                nodes.push(
                    <SeasonPillar
                        key={`pillar-${number}-${record.id}`}
                        number={number}
                        champion={seasonChampionOf(number)}
                        classic={classicHallCards}
                        onSummary={hasSummary ? () => openSeasonSummary(number) : null}
                    />,
                );
            }
            nodes.push(classicHallCards ? <div key={record.id} className={hcss.classic_slot}>{renderHallCard(record)}</div> : (
                <HallCardSlot key={record.id} id={record.id} eager={startIndex >= 0 ? Math.abs(order - startIndex) <= EAGER_AROUND : nodes.length < EAGER_CARDS}>
                    {() => renderHallCard(record)}
                </HallCardSlot>
            ));
        });
        return nodes;
    };

    const teamRow = (teams) => <div className={scss.preview_row}>{renderHallTeamRow(teams, 38, null, "", true)}</div>;

    const renderSeasonPreviewSummary = (record, hallHeader) => {
        const slot = previewSlotOf(record);
        if (!slot) return null;
        const built = buildSeasonPreview(slot, allTeams, seasonBoard.sorted, recordsOfScope(record.preview.scope));
        const sections = built.field.sections;
        const get = (key) => sections.find((section) => section.key === key);
        const status = built.status;
        const finale = slot.typeId === "Official";
        const meta = record.preview;
        const texts = previewTexts(status, meta.seasonNumber, meta.index, meta.scope);
        const allIds = new Set(sections.flatMap((section) => section.teamIds.map(String)));
        const allSorted = built.ranking.filter((id) => allIds.has(id)).map((id) => allTeams.find((team) => String(team.id) === id)).filter(Boolean);
        const tier = finale ? "official" : getTournamentTypeConfig(slot.typeId).tier;
        const { title, numberText } = hallCardTitle(record);
        const opening = built.opening;
        const opened = previewSkinRecord(record);
        const staticBlock = (node) => <div className={scss.preview_static}>{node}</div>;
        const navBlock = (groups, render, labelOf = undefined) => {
            const value = groups.includes(hallStage1Group) ? hallStage1Group : groups[0];
            return (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <StickyBelow anchor='[data-sticky-anchor="hall-preview"]' style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}>
                        <QualifierGroupNav value={value} onChange={setHallStage1Group} groups={groups} labelOf={labelOf} anchorId="hall-preview-groups" />
                    </StickyBelow>
                    {staticBlock(render(value))}
                </div>
            );
        };

        let body = null;
        if (finale) {
            body = (
                <>
                    <HallOfFameSectionTitle text="Joining in Stage III" marginTop="64px" />
                    {teamRow(get("stage3")?.teams)}
                    <HallOfFameSectionTitle text="Joining in Stage II" marginTop="64px" />
                    {teamRow(get("stage2")?.teams)}
                    <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                    {staticBlock(renderSwissBracket(opening.stage1, { archived: true, record }))}
                </>
            );
        } else if (slot.typeId === PEM_SMALL_TYPE_ID || slot.typeId === PEM_BIG_TYPE_ID || isPemTwinType(slot.typeId)) {
            const second = sections.find((section) => section.key === "cst" || section.key === "ecl");
            body = (
                <>
                    <HallOfFameSectionTitle text="Invited to the main event" marginTop="64px" />
                    {teamRow(get("main")?.teams)}
                    <HallOfFameSectionTitle text="Qualifier" marginTop="64px" />
                    {navBlock(QUALIFIER_GROUPS, (group) => renderQualifierBracket(opening.qualifier?.[group], { archived: true, record }))}
                    {second ? (
                        <>
                            <HallOfFameSectionTitle text={second.label} marginTop="64px" />
                            {teamRow(second.teams)}
                        </>
                    ) : null}
                </>
            );
        } else if (slot.typeId === GPL_TYPE_ID || slot.typeId === PBS_TYPE_ID) {
            const oq = opening.openQualifier;
            const isGpl = slot.typeId === GPL_TYPE_ID;
            body = (
                <>
                    {isGpl ? (
                        <>
                            <HallOfFameSectionTitle text="Invited to Stage II" marginTop="64px" />
                            {teamRow(get("stage2Auto")?.teams)}
                            <HallOfFameSectionTitle text="Invited to Stage I" marginTop="64px" />
                            {teamRow(get("stage1")?.teams)}
                            <HallOfFameSectionTitle text="Global Challenger Cup" marginTop="64px" />
                            {teamRow(get("gcc")?.teams)}
                        </>
                    ) : (
                        <>
                            <HallOfFameSectionTitle text="Invited to the Premier Bounty Series" marginTop="64px" />
                            {teamRow(get("direct")?.teams)}
                        </>
                    )}
                    <HallOfFameSectionTitle text="Open Qualifier" marginTop="64px" />
                    {navBlock([PLAY_IN_GROUP, ...QUALIFIER_GROUPS], (group) => renderQualifierBracket(oq?.[group], { archived: true, record }))}
                </>
            );
        } else if (slot.typeId === PGX_GM_TYPE_ID) {
            body = (
                <>
                    <HallOfFameSectionTitle text="Invited to the PGX Grandmasters" marginTop="64px" />
                    {teamRow(get("gm")?.teams)}
                    <HallOfFameSectionTitle text="Invited to the International Masters" marginTop="64px" />
                    {teamRow(get("im")?.teams)}
                    <HallOfFameSectionTitle text="Candidate Masters · Group Stage" marginTop="64px" />
                    {teamRow(get("cmGroups")?.teams)}
                    <HallOfFameSectionTitle text="Candidate Masters · Play-ins" marginTop="64px" />
                    {staticBlock(renderPgxCandidateSection(opening.candidate, "P", { archived: true, record }))}
                </>
            );
        } else if (slot.typeId === ESS_TYPE_ID) {
            body = (
                <>
                    <HallOfFameSectionTitle text="Invited to the Elite Star Series" marginTop="64px" />
                    {teamRow(get("finals")?.teams)}
                    <HallOfFameSectionTitle text="Invited to the Challenger" marginTop="64px" />
                    {teamRow(get("challenger")?.teams)}
                    <HallOfFameSectionTitle text="Ladder Qualifier" marginTop="64px" />
                    {staticBlock(renderEssLadders(opening.ladder, { archived: true, record }))}
                </>
            );
        } else if (slot.typeId === SWC_TYPE_ID) {
            body = (
                <>
                    <HallOfFameSectionTitle text="Taking a break" marginTop="64px" />
                    {teamRow(get("resting")?.teams)}
                    <HallOfFameSectionTitle text="Invited to the Stormdraft World Championship" marginTop="64px" />
                    {teamRow(get("direct")?.teams)}
                    <HallOfFameSectionTitle text="Storm Chase" marginTop="64px" />
                    {navBlock(SWC_SC_BRACKETS, (bracket) => renderSwcStormChase(opening.stormChase, bracket, { archived: true, record }), (bracket) => `Bracket ${bracket}`)}
                </>
            );
        } else if (slot.typeId === EWC_TYPE_ID) {
            body = (
                <>
                    <HallOfFameSectionTitle text="Invited to the Esports World Cup" marginTop="64px" />
                    {teamRow(get("direct")?.teams)}
                    <HallOfFameSectionTitle text="Open Qualifier" marginTop="64px" />
                    {navBlock(["PI", ...EWC_OQ_GROUPS], (group) => renderEwcOqSection(opening.ewcOq, group, { archived: true, record }), (group) => (group === "PI" ? "Play-in" : `Group ${group}`))}
                </>
            );
        } else {
            body = (
                <>
                    {sections.map((section) => (
                        <React.Fragment key={section.key}>
                            <HallOfFameSectionTitle text={section.label} marginTop="64px" />
                            {section.teams?.length ? teamRow(section.teams) : null}
                            {section.pending ? (
                                <div className={scss.preview_row} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginTop: section.teams?.length ? 16 : 0 }}>
                                    <div className={scss.pending_row} title={section.pendingLabel}>
                                        {Array.from({ length: section.pending }, (_, i) => (
                                            <span key={i} className={scss.pending_dot}>?</span>
                                        ))}
                                    </div>
                                    {section.pendingLabel ? <span className={scss.section_note}>{section.pendingLabel}</span> : null}
                                </div>
                            ) : null}
                        </React.Fragment>
                    ))}
                </>
            );
        }

        return (
            <>
                {hallHeader}
                <div className={css.page_container} data-skin={skinOfRecord(opened)} data-elite={eliteOf(opened.event)} style={{ position: "relative", padding: "12vh 6vw 32px" }}>
                    <button type="button" className={css.gamble_button} onClick={leaveWithMorph} style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}>
                        Back to Hall of Fame
                    </button>
                    <SummaryHero
                        record={record}
                        accent={hallAccentOf(record)}
                        tier={tier}
                        tierText={HALL_TIER_TEXT[tier] ?? "Tournament"}
                        title={title}
                        numberText={numberText}
                        trophy={hallTrophyOf(record)}
                        host={hostOfRecord(record)}
                        anchor="hall-preview"
                        preview={{ status, ...texts }}
                    />
                    <span className={scss.preview_note}>
                        {status === "invited"
                            ? "These teams are invited. The draws for the later stages happen when the tournament gets there."
                            : "These teams are predicted from the current Leaderboard. The invites get locked one tournament ahead."}
                    </span>
                    <HallOfFameSectionTitle text="All teams" />
                    {teamRow(allSorted)}
                    {body}
                </div>
                {finale ? (
                    <div className={`${css.page_container} ${scss.preview_skylines}`}>
                        <div className={scss.preview_skylines_back} aria-hidden="true"><span /></div>
                        <HallOfFameSectionTitle text="Official Skylines · Round 1" />
                        {staticBlock(renderSkylinesBuilding(opening.skylines, { archived: true, record, roundView: 0 }))}
                    </div>
                ) : null}
            </>
        );
    };

    const renderHallOfFame = () => {
        const record = selectedHallTournament;
        const hallPickemWonCount = hallOfFame.filter((item) => item.pickemWon).length;
        const hallPickemLostCount = hallOfFame.length - hallPickemWonCount;
        const hallPickemScore = hallOfFame.reduce(
            (score, item) => score + (Number(item.achievedPickemPoints) || 0) - (Number(item.neededPickemPoints) || 0),
            0
        );

        const hallHeader = (
            <Header
                setIsRestartModalOpen={() => setIsRestartModalOpen(true)}
                setIsTerminateModalOpen={() => setIsTerminateModalOpen(true)}
                setIsScoreBoardOpen={closeHallOfFame}
                setIsScoreBoard={() => setIsLeaderboardOpen(true)}
                isIntroClosed={false}
                isLeaderboardOpen={false}
                isHallOfFameOpen
                setIsHallOfFameClose={() => closeHallOfFame()}
                isButtonLocked={isButtonLocked}
                isScoreBoardButtonLocked={true}
                isScoreBoardResetButtonLocked={true}
                onInfoPage={() => navigate("/special-mode-info")}
                pageLink={pageLink}
            />
        );

        const pickemCounters = (
            <div style={{
                position: "fixed",
                top: "7%",
                right: "3%",
                zIndex: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 2,
            }}>
                <span style={{ color: "#2e2f42", fontWeight: 800 }}>
                    Pick&apos;em points score: <i>{hallPickemScore >= 0 ? '+' : ''}{hallPickemScore}</i>
                </span>
                <span style={{ color: "#2e7d32", fontWeight: 800 }}>
                    <span style={{ fontWeight: 900, textDecoration: "underline" }}><i>{hallPickemWonCount}</i></span> Pick&apos;em challenge{hallPickemWonCount !== 1 ? 's' : ''} won
                </span>
                <span style={{ color: "#be3939", fontWeight: 800 }}>
                    <span style={{ fontWeight: 900, textDecoration: "underline" }}><i>{hallPickemLostCount}</i></span> Pick&apos;em challenge{hallPickemLostCount !== 1 ? 's' : ''} lost
                </span>
            </div>
        );

        const managerButton = secretUnlocked ? (
            <button
                type="button"
                className={css.gamble_button}
                onClick={handleHallManagerClick}
                style={{ position: "fixed", top: "7%", left: "2%", zIndex: 6, transition: "none" }}
            >
                Manage tournaments
            </button>
        ) : null;

        if (!record) {
            return (
                <div
                    style={{
                        height: "100dvh",
                        overflow: "hidden",
                    }}
                >
                    {hallHeader}
                    <div
                        className={css.page_container}
                        style={{ position: "relative", alignItems: "center", marginTop: "48px" }}
                    >
                        {managerButton}
                        {classicHallCards ? pickemCounters : null}

                        <div className={css.header_row}>
                            <div
                                className={css.game_title}
                                data-hall-fade="" data-hall-heading="" style={{ fontSize: "40px", textShadow: "0 0 4px #000", textTransform: "none", opacity: 1, transition: "opacity 280ms ease" }}
                            >
                                Hall of Fame
                            </div>
                        </div>

                        <div
                            ref={hallScrollRef}
                            onWheel={handleHallWheel}
                            onPointerDown={handleHallPointerDown}
                            onPointerMove={handleHallPointerMove}
                            onPointerUp={handleHallPointerUp}
                            onPointerCancel={handleHallPointerUp}
                            onClickCapture={handleHallClickCapture}
                            onDragStart={(e) => e.preventDefault()}
                            className={css.hidden_scrollbar}
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                overflowX: "auto",
                                overflowY: "hidden",
                                willChange: "transform",
                                gap: 28,
                                width: "100vw",
                                padding: classicHallCards ? "24px 6vw 128px" : "18px 6vw 128px",
                                cursor: "grab",
                            }}
                        >
                            {hallOfFame.length === 0 && !season ? (
                                <div className={css.info_text} style={{ width: "100%", textAlign: "center" }}>
                                    No finished tournaments yet. Finish a tournament and it will show up right here.
                                </div>
                            ) : buildHallRow()}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </div>
            );
        }

        if (record.preview) return renderSeasonPreviewSummary(record, hallHeader);

        if (record.event === "cst") {
            const groups = record.groups || {};
            const allCstTeams = Array.from({ length: 5 }).flatMap((_, i) =>
                CST_GROUPS.map((group) => groups[group]?.[i]).filter(Boolean)
            );
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
            };

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none", display: "inline-flex", alignItems: "center", gap: 12 }} className={css.game_title}>
                                    <span>
                                        Champions Series Tour{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            #{record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                <div
                                    className={css.info_text}
                                    style={{ textAlign: "center", width: "max-content" }}
                                >
                                    <span
                                        style={{
                                            color: record.pickemWon ? "#2e7d32" : "#be3939",
                                            fontWeight: 800,
                                            fontSize: "28px",
                                            display: "inline-block",
                                            marginBottom: "12px",
                                            marginTop: "6px",
                                        }}
                                    >
                                        {record.pickemWon ? "Challenge won" : "Challenge lost"}
                                    </span>
                                    {hostOfRecord(record) ? (
                                        <span style={{ display: "flex", justifyContent: "center", margin: "6px 0 2px" }}>
                                            <HostBadge host={hostOfRecord(record)} />
                                        </span>
                                    ) : null}
                                    <br />
                                    <i>
                                        <span style={{ fontWeight: 900 }}>{record.neededPickemPoints}</span>{" "}
                                        needed Pick&apos;em points
                                    </i>
                                    <br />
                                    <hr style={{ margin: "0", marginTop: "2px" }} className={css.divider} />
                                    <i>
                                        <span style={{ color: record.pickemWon ? "#2e7d32" : "#be3939", fontWeight: 900 }}>
                                            {record.achievedPickemPoints}{record.pickemSixSeven ? <SixSevenStamp style={{ marginRight: "0.3em" }} /> : null}{" "}
                                        </span>
                                        achieved Pick&apos;em point{record.achievedPickemPoints !== 1 ? "s" : ""}
                                        <span style={{ color: record.pickemWon ? "#2e7d32" : "#be3939", fontWeight: 800 }}>
                                            ({record.achievedPickemPoints - record.neededPickemPoints > 0 ? "+" : ""}
                                            {record.achievedPickemPoints - record.neededPickemPoints})
                                        </span>
                                    </i>
                                    <br />
                                </div>
                            </div>
                        ) : renderSummaryHero(record)}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(allCstTeams)}

                        <div style={{ display: "flex", gap: 56, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                            {CST_GROUPS.map((group) => (
                                <div key={group} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Group {group}
                                    </h4>
                                    {renderHallTeamRow(groups[group])}
                                </div>
                            ))}
                        </div>

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        {renderCstGroupStage(record.groupStage, { archived: true, record })}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium)}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "gcc") {
            const podium = record.results || {};
            const { openQualifierRecord, openQualifiedIds } = findOpenQualifierLink(record);
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5 && entry.place <= 12);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
                9: "#f9e4a1",
                10: "#b0bec5",
            };

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        Global Challenger Cup{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            #{record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record)}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams?.length ? record.teams : record.league?.teams, 38, openQualifiedIds, "(via the Open Qualifier)")}

                        <div style={{ display: "flex", gap: 56, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                            {(record.league?.pots || []).map((pot, potIndex) => (
                                <div key={potIndex} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Pot {potIndex + 1}
                                    </h4>
                                    {renderHallTeamRow(pot, 38, openQualifiedIds, "(via the Open Qualifier)")}
                                </div>
                            ))}
                        </div>
                        {renderOpenQualifierLink(openQualifierRecord)}

                        <HallOfFameSectionTitle text="League Phase" marginTop="64px" />
                        {renderGccLeague(record.league, { archived: true, record })}

                        <HallOfFameSectionTitle text="Knockout Stage" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium)}

                        <HallOfFameSectionTitle text="5th - 12th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "gpl") {
            const qualifiers = record.qualifiers || {};
            const allGplTeams = [...(qualifiers.stage2 || []), ...(qualifiers.stage1 || [])];
            const stage2Lineup = record.stages?.stage2?.teams?.length
                ? record.stages.stage2.teams
                : (qualifiers.stage2 || []);
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
            };

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        Global Pro League{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            {formatTournamentNumber(GPL_TYPE_ID, record.number)}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record)}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(allGplTeams)}

                        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "max-content", marginTop: 36 }}>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    Auto-qualifiers to Stage II
                                </h4>
                                {renderHallTeamRow(qualifiers.stage2)}
                            </div>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    Qualifiers to Stage I
                                </h4>
                                {renderHallTeamRow(qualifiers.stage1)}
                            </div>
                        </div>

                        <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                        {renderSwissBracket(record.stages?.stage1, { archived: true, record })}

                        <HallOfFameSectionTitle text="All teams to Stage II" marginTop="64px" />
                        {renderHallTeamRow(stage2Lineup)}

                        <HallOfFameSectionTitle text="Stage II" marginTop="64px" />
                        {renderSwissBracket(record.stages?.stage2, { archived: true, record })}

                        <HallOfFameSectionTitle text="All teams to Playoffs" marginTop="64px" />
                        {renderHallTeamRow(qualifiers.playoffs)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <GplTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={SLIM_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "pbs") {
            const teams = record.teams || [];
            const teamById = Object.fromEntries(teams.map((team) => [team.id, team]));
            const seedStatus = Object.fromEntries(teams.map((team) => [team.id, { seed: team.seed, bounty: team.bounty }]));
            const draws = record.draws || {};
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
            };
            const drawIds = (draw) => [...(draw?.high || []), ...(draw?.low || [])];
            const { openQualifierRecord, openQualifiedIds } = findOpenQualifierLink(record);

            const renderPbsTeamRow = (ids, status, highlightedIds = null) => (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {ids.map((id) => (
                        <span key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                            {hallTeamCircle(teamById[id], 38, !!highlightedIds?.has(id), "(via the Open Qualifier)")}
                            <PbsTeamTags seed={status?.[id]?.seed} bounty={status?.[id]?.bounty ?? 0} size="small" />
                        </span>
                    ))}
                </div>
            );

            const allIds = teams.map((team) => team.id);
            const ro32Status = draws.ro32?.status ?? seedStatus;

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        Premier Bounty Series{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            Season {record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record)}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(teams, 38, openQualifiedIds, "(via the Open Qualifier)")}

                        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "max-content", marginTop: 36 }}>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    High-Seed Pot
                                </h4>
                                {renderPbsTeamRow(draws.ro32?.high ?? allIds.slice(0, PBS_POT_SIZE), ro32Status, openQualifiedIds)}
                            </div>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    Low-Seed Pot
                                </h4>
                                {renderPbsTeamRow(draws.ro32?.low ?? allIds.slice(PBS_POT_SIZE), ro32Status, openQualifiedIds)}
                            </div>
                        </div>
                        {renderOpenQualifierLink(openQualifierRecord)}

                        <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                        {renderArchivedPlayoffsBracket(record, "pbsStage1")}

                        <HallOfFameSectionTitle text="All teams to Stage II" marginTop="64px" />
                        {renderPbsTeamRow(drawIds(draws.ro16), draws.ro16?.status)}

                        <HallOfFameSectionTitle text="Stage II" marginTop="64px" />
                        {renderArchivedPlayoffsBracket(record, "pbsStage2")}

                        <HallOfFameSectionTitle text="All teams to Finals" marginTop="64px" />
                        {renderPbsTeamRow(drawIds(draws.qf), draws.qf?.status)}

                        <HallOfFameSectionTitle text="Finals" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record, "pbsFinals")}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <PbsTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "ewcOq" || record.event === "ewc" || record.event === "pmsGroups" || record.event === "pmsShowdown" || record.event === "pmsFinal" || record.event === "pmWorld" || isOpsEvent(record.event)) {
            const findEwcRecord = (event) => hallOfFame.find((item) => item.event === event && item.number === record.number) ?? null;
            const titleName = record.event === "pmsFinal" || record.event === "pmWorld" || isOpsEvent(record.event) ? tournamentLabelOf(record.type, record.number, cityOfItem(record)) : record.event === "pmsShowdown" ? "Premier Season Showdown" : record.event === "pmsGroups" ? "Premier Season Groups" : record.event === "ewcOq" ? "Esports World Cup Open Qualifier" : "Esports World Cup";
            const idsOf = (teams) => new Set((teams || []).map((team) => team?.id));
            const divisionRow = (columns, highlightedIds = null, highlightedNote) => (
                <div style={{ display: "flex", gap: 24, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                    {columns.map(([title, teams]) => (
                        <div key={title} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                {title}
                            </h4>
                            {renderHallTeamRow(teams, 38, highlightedIds, highlightedNote)}
                        </div>
                    ))}
                </div>
            );
            const hallLinkRow = (linked, label, marginTop = 40) => (linked ? (
                <div style={{ marginTop }}>{renderHallLink(label, () => openLinkedHallRecord(linked))}</div>
            ) : null);
            const stickyNav = (value, groups) => (
                <StickyBelow
                    anchor='[data-sticky-anchor="hall-ewc"]'
                    style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                >
                    <QualifierGroupNav value={value} onChange={setHallStage1Group} groups={groups} />
                </StickyBelow>
            );

            let content = null;

            if (record.event === "pmsGroups") {
                const pg = record.groupsEvent;
                const group = ["A", "B", "C", "D"].includes(hallStage1Group) ? hallStage1Group : "A";
                const qualifiedIds = idsOf(record.qualifiers);

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, qualifiedIds, "(qualified to the Premier Season Final)", true)}

                        <HallOfFameSectionTitle text="Groups" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(group, ["A", "B", "C", "D"])}
                            {renderPremierGroupsSection(pg, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualification Matches" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                            {renderPremierGroupsSection(pg, "Q", { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified to the Premier Season Final" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "pmsGroups", number: record.number })}

                        <HallOfFameSectionTitle text="Dropped to the Premier Season Showdown" marginTop="64px" />
                        {renderHallTeamRow(record.eliminated, 38, null, undefined, true)}
                        {hallLinkRow(findEwcRecord("pmsShowdown"), `See how they did in Premier Season Showdown #${record.number}`)}
                    </>
                );
            } else if (isOpsEvent(record.event) && opsEventOf(record.event).main) {
                const podium = record.results || {};
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5 && entry.place <= 8);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };
                const lotusChallenger = record.event === "lotusMain" ? findEwcRecord("lotusCh") : null;
                const chIds = idsOf(record.eventState?.challengerQualified);
                const chNote = "(via the Lotus Challenger)";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, chIds, chNote, true)}
                        {hallLinkRow(lotusChallenger, `See how the glowing teams came through Lotus Challenger #${record.number}`, 24)}

                        {(opsEventOf(record.event).hallSections ?? (record.event === "sdClash" ? [["Bracket", null]] : record.event === "nlMain" ? [["Lives Stage", null], ["Playoffs", "PO"]] : [["Group Stage", "G"], ["Playoffs", "PO"]])).map(([title, view]) => (
                            <React.Fragment key={title}>
                                <HallOfFameSectionTitle text={title} marginTop="64px" />
                                <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: view === "PO" ? 40 : 0 }}>
                                    {renderOpsEventSection(record.event, record.eventState, { archived: true, record, view })}
                                </div>
                            </React.Fragment>
                        ))}

                        <HallOfFameSectionTitle text="Podium" marginTop="64px" />
                        {renderHallPodium(podium, <OpsEventTrophy type={record.type} size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            } else if (record.event === "lotusCh") {
                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, idsOf(record.qualifiers), "(qualified)", true)}

                        <HallOfFameSectionTitle text="Bracket" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                            {renderOpsEventSection("lotusCh", record.eventState, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "lotusCh", number: record.number })}
                        {hallLinkRow(findEwcRecord("lotusMain"), `See how the qualified teams did in Lotus Asia Championship #${record.number}`)}
                    </>
                );
            } else if (record.event === "pmsFinal" || record.event === "pmWorld") {
                const ev = record.finalsEvent;
                const podium = record.results || {};
                const isWorld = record.event === "pmWorld";
                const highlighted = isWorld ? record.qualified : record.fromShowdown;
                const highlightedIds = idsOf(highlighted);
                const note = isWorld ? "(qualified as a Season winner)" : "(via the Premier Season Showdown)";
                const group = ["A", "B"].includes(hallStage1Group) ? hallStage1Group : "A";
                const playoffTeams = [...(ev?.playoffs?.qf || []), ...(ev?.playoffs?.sf || [])].flatMap((match) => [match.slotA, match.slotB]).filter(Boolean);
                const seenPlayoff = new Set();
                const uniquePlayoffTeams = playoffTeams.filter((team) => (seenPlayoff.has(team.id) ? false : seenPlayoff.add(team.id)));
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };
                const divisions = isWorld
                    ? [["Qualified as Season winners", record.qualified], ["Invited via the Leaderboard", record.fill]]
                    : [["Qualified via the Premier Season Groups", record.fromGroups], ["Qualified via the Premier Season Showdown", record.fromShowdown]];
                const spotNotes = isWorld
                    ? (record.spots || []).filter((spot) => spot.team).map((spot) => (
                        <div key={spot.key} className={css.info_text} style={{ fontSize: 15, textAlign: "center" }}>
                            <b>Team {spot.team.name}</b> · {spot.label}
                        </div>
                    ))
                    : null;

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, highlightedIds, note, true)}
                        {divisionRow(divisions, highlightedIds, note)}
                        {spotNotes ? <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 20 }}>{spotNotes}</div> : null}
                        {isWorld ? null : (
                            <>
                                {hallLinkRow(findEwcRecord("pmsGroups"), `See how the 6 teams qualified in Premier Season Groups #${record.number}`, 24)}
                                {hallLinkRow(findEwcRecord("pmsShowdown"), `See how the 2 teams qualified in Premier Season Showdown #${record.number}`, 12)}
                            </>
                        )}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(group, ["A", "B"])}
                            {renderPremierFinalsSection(ev, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to the Playoffs" marginTop="64px" />
                        {renderHallTeamRow(uniquePlayoffTeams, 38, highlightedIds, note)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" />
                        {renderPremierFinalsSection(ev, "PO", { archived: true, record })}

                        <HallOfFameSectionTitle text="Podium" marginTop="64px" />
                        {renderHallPodium(podium, isWorld ? <PremierWorldTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} /> : <PremierSeasonTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            } else if (record.event === "pmsShowdown") {
                const qualifiedIds = idsOf(record.qualifiers);
                const fromGroupsIds = idsOf(record.fromGroups);

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, qualifiedIds, "(qualified to the Premier Season Final)", true)}
                        {divisionRow([["Dropped from the Premier Season Groups", record.fromGroups], ["Invited via the Leaderboard", record.direct]], fromGroupsIds, "(via the Premier Season Groups)")}
                        {hallLinkRow(findEwcRecord("pmsGroups"), `See where the 10 teams came from in Premier Season Groups #${record.number}`, 24)}

                        <HallOfFameSectionTitle text="Bracket" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                            {renderPremierShowdownSection(record.showdownEvent, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified to the Premier Season Final" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "pmsShowdown", number: record.number })}
                    </>
                );
            } else if (record.event === "ewcOq") {
                const oq = record.openQualifier;
                const group = EWC_OQ_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, null, undefined, true)}

                        <HallOfFameSectionTitle text="Play-in" marginTop="64px" />
                        {renderEwcOqSection(oq, "PI", { archived: true, record })}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(group, EWC_OQ_GROUPS)}
                            {renderEwcOqSection(oq, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Knockout Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                            {renderEwcOqSection(oq, "KO", { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "ewcOq", number: record.number })}
                        {hallLinkRow(findEwcRecord("ewc"), `See how the qualified teams did in Esports World Cup #${record.number}`)}
                    </>
                );
            } else {
                const main = record.main;
                const podium = record.results || {};
                const oqQualified = record.oqQualified ?? main?.oqQualified ?? [];
                const oqIds = idsOf(oqQualified);
                const viaOq = "(via the Open Qualifier)";
                const playoffTeams = (main?.playoffs?.r16 || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean);
                const group = EWC_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A";
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5 && entry.place <= 8);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, oqIds, viaOq, true)}
                        {divisionRow([["Invited via the Leaderboard", main?.directTeams], ["Qualified via the Open Qualifier", oqQualified]], oqIds, viaOq)}
                        {hallLinkRow(findEwcRecord("ewcOq"), `See how the 4 qualifiers made it through Esports World Cup Open Qualifier #${record.number}`, 24)}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(group, EWC_GROUPS)}
                            {renderEwcMainSection(main, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to the Playoffs" marginTop="64px" />
                        {renderHallTeamRow(playoffTeams, 38, oqIds, viaOq)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", justifyContent: "center", paddingBottom: 120 }}>
                            {renderEwcMainSection(main, "PO", { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Podium" marginTop="64px" />
                        {renderHallPodium(podium, <EwcTrophy size={EWC_PODIUM_TROPHY_SIZE} style={EWC_PODIUM_TROPHY_STYLE} keyColor={podium.winner?.color} motto={record.motto} shardColors={record.pickedKeys?.map((team) => team.color)} />, null, medalVariantOf(record))}

                        {(record.pickedKeys || []).length ? (
                            <>
                                <HallOfFameSectionTitle text="Keys sealed into the trophy" marginTop="82px" />
                                {renderHallTeamRow(record.pickedKeys, 38)}
                            </>
                        ) : null}

                        <HallOfFameSectionTitle text="The Totem" marginTop="82px" />
                        <EwcTotem records={hallOfFame.filter((item) => item.event === "ewc")} />

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            }

            const titleLabel = (
                <>
                    {titleName}{" "}
                    <TournamentNumber theme={getTournamentTheme(record.number)}>
                        #{record.number}
                    </TournamentNumber>
                </>
            );

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-ewc">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    {record.event === "ewcOq" || record.event === "pmsGroups"
                                        ? renderQualifierTitle({ badgeHeight: 36, label: titleLabel })
                                        : <span>{titleLabel}</span>}
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-ewc")}

                        {content}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "swcSc" || record.event === "swc") {
            const findSwcRecord = (event) => hallOfFame.find((item) => item.event === event && item.number === record.number) ?? null;
            const titleName = record.event === "swcSc" ? "Stormdraft World Championship Storm Chase" : "Stormdraft World Championship";
            const idsOf = (teams) => new Set((teams || []).map((team) => team?.id));
            const divisionRow = (columns, highlightedIds = null, highlightedNote) => (
                <div style={{ display: "flex", gap: 24, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                    {columns.map(([title, teams]) => (
                        <div key={title} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                {title}
                            </h4>
                            {renderHallTeamRow(teams, 38, highlightedIds, highlightedNote)}
                        </div>
                    ))}
                </div>
            );
            const hallLinkRow = (linked, label, marginTop = 40) => (linked ? (
                <div style={{ marginTop }}>{renderHallLink(label, () => openLinkedHallRecord(linked))}</div>
            ) : null);
            const stickyNav = (value, groups, labelOf) => (
                <StickyBelow
                    anchor='[data-sticky-anchor="hall-swc"]'
                    style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                >
                    <QualifierGroupNav value={value} onChange={setHallStage1Group} groups={groups} {...(labelOf ? { labelOf } : {})} />
                </StickyBelow>
            );

            let content = null;

            if (record.event === "swcSc") {
                const sc = record.chase;
                const bracket = SWC_SC_BRACKETS.includes(hallStage1Group) ? hallStage1Group : "A";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, null, undefined, true)}
                        {divisionRow(SWC_SC_BRACKETS.map((group) => [`Bracket ${group}`, sc?.brackets?.[group]?.teams]))}

                        <HallOfFameSectionTitle text="Brackets" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(bracket, SWC_SC_BRACKETS, (group) => `Bracket ${group}`)}
                            {renderSwcStormChase(sc, bracket, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "swcSc", number: record.number })}
                        {hallLinkRow(findSwcRecord("swc"), `See how the qualified teams did in Stormdraft World Championship #${record.number}`)}
                    </>
                );
            } else {
                const main = record.main;
                const podium = record.results || {};
                const scQualified = record.scQualified ?? main?.chaseQualified ?? [];
                const scIds = idsOf(scQualified);
                const viaChase = "(via the Storm Chase)";
                const playoffTeams = (main?.playoffs?.sf || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean);
                const group = SWC_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A";
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, scIds, viaChase, true)}
                        {divisionRow([["Invited via the Leaderboard", main?.directTeams], ["Qualified via the Storm Chase", scQualified]], scIds, viaChase)}
                        {hallLinkRow(findSwcRecord("swcSc"), `See how the 2 qualifiers made it through Stormdraft World Championship Storm Chase #${record.number}`, 24)}
                        {(record.resting || []).length ? (
                            <>
                                <HallOfFameSectionTitle text="Taking a break" marginTop="48px" />
                                {renderHallTeamRow(record.resting, 38)}
                            </>
                        ) : null}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            {stickyNav(group, SWC_GROUPS)}
                            {renderSwcMainSection(main, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to the Playoffs" marginTop="64px" />
                        {renderHallTeamRow(playoffTeams, 38, scIds, viaChase)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" />
                        {renderSwcMainSection(main, "PO", { archived: true, record })}

                        <HallOfFameSectionTitle text="Podium" marginTop="64px" />
                        {renderHallPodium(podium, <SwcTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            }

            const titleLabel = (
                <>
                    {titleName}{" "}
                    <TournamentNumber theme={getTournamentTheme(record.number)}>
                        #{record.number}
                    </TournamentNumber>
                </>
            );

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-swc">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    {record.event === "swcSc"
                                        ? renderQualifierTitle({ badgeHeight: 36, label: titleLabel })
                                        : <span>{titleLabel}</span>}
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-swc")}

                        {content}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "essLq" || record.event === "essCh" || record.event === "ess") {
            const findEssRecord = (event) => hallOfFame.find((item) => item.event === event && item.number === record.number) ?? null;
            const titleName = { essLq: "Elite Star Series Ladder Qualifier", essCh: "Elite Star Series Challenger", ess: "Elite Star Series" }[record.event];
            const idsOf = (teams) => new Set((teams || []).map((team) => team?.id));
            const divisionRow = (columns, highlightedIds = null, highlightedNote) => (
                <div style={{ display: "flex", gap: 24, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                    {columns.map(([title, teams]) => (
                        <div key={title} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                {title}
                            </h4>
                            {renderHallTeamRow(teams, 38, highlightedIds, highlightedNote)}
                        </div>
                    ))}
                </div>
            );
            const hallLinkRow = (linked, label, marginTop = 40) => (linked ? (
                <div style={{ marginTop }}>{renderHallLink(label, () => openLinkedHallRecord(linked))}</div>
            ) : null);

            let content = null;

            if (record.event === "essLq") {
                const lq = record.ladder;
                const qualifiedIds = idsOf(record.qualifiers);
                const toChallenger = "(qualified to the Challenger)";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, qualifiedIds, toChallenger, true)}
                        {divisionRow(ESS_LADDERS.map((group) => [`Ladder ${group}`, lq?.ladders?.[group]?.teams]), qualifiedIds, toChallenger)}

                        <HallOfFameSectionTitle text="Ladders" marginTop="64px" />
                        {renderEssLadders(lq, { archived: true, record })}

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "essLq", number: record.number })}
                        {hallLinkRow(findEssRecord("essCh"), `See how the qualified teams did in Elite Star Series Challenger #${record.number}`)}
                    </>
                );
            } else if (record.event === "essCh") {
                const ch = record.challenger;
                const ladderQualified = record.ladderQualified ?? ch?.ladderQualified ?? [];
                const ladderIds = idsOf(ladderQualified);
                const viaLadder = "(via the Ladder Qualifier)";
                const playoffTeams = (ch?.playoffs?.qf || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean);
                const group = ESS_CH_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, ladderIds, viaLadder, true)}
                        {divisionRow([["Invited via the Leaderboard", ch?.directTeams], ["Qualified via the Ladder Qualifier", ladderQualified]], ladderIds, viaLadder)}
                        {hallLinkRow(findEssRecord("essLq"), `See where the 4 qualifiers came from in Elite Star Series Ladder Qualifier #${record.number}`, 24)}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-ess"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={group} onChange={setHallStage1Group} groups={ESS_CH_GROUPS} />
                            </StickyBelow>
                            {renderEssChallengerSection(ch, group, { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to the Playoffs" marginTop="64px" />
                        {renderHallTeamRow(playoffTeams, 38, ladderIds, viaLadder)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" />
                        {renderEssChallengerSection(ch, "PO", { archived: true, record })}

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderEssQualifierWinnersBlock(record.qualifiers, { kind: "essCh", number: record.number })}
                        {hallLinkRow(findEssRecord("ess"), `See how the qualified teams did in Elite Star Series #${record.number}`)}

                        <HallOfFameSectionTitle text="Bronze medalists" marginTop="64px" />
                        {renderHallTeamRow(record.bronze, 52)}
                    </>
                );
            } else {
                const podium = record.results || {};
                const chQualified = record.chQualified ?? (record.teams || []).slice(6);
                const chIds = idsOf(chQualified);
                const viaChallenger = "(via the Challenger)";
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, chIds, viaChallenger, true)}
                        {divisionRow([["Invited via the Leaderboard", (record.teams || []).filter((team) => !chIds.has(team?.id))], ["Qualified via the Challenger", chQualified]], chIds, viaChallenger)}
                        {hallLinkRow(findEssRecord("essCh"), `See how the 2 qualifiers made it through Elite Star Series Challenger #${record.number}`, 24)}

                        <HallOfFameSectionTitle text="Bracket" marginTop="64px" />
                        {renderEssFinalsBracket(record.finals, { archived: true, record })}

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <EssTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            }

            const titleLabel = (
                <>
                    {titleName}{" "}
                    <TournamentNumber theme={getTournamentTheme(record.number)}>
                        #{record.number}
                    </TournamentNumber>
                </>
            );

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-ess">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    {record.event === "essLq"
                                        ? renderQualifierTitle({ badgeHeight: 36, label: titleLabel })
                                        : <span>{titleLabel}</span>}
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-ess")}

                        {content}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "pgxCm" || record.event === "pgxIm" || record.event === "pgxGm") {
            const findPgxRecord = (event) =>
                hallOfFame.find((item) => item.event === event && item.number === record.number && item.city === record.city) ?? null;
            const titleName = { pgxCm: "PGX Candidate Masters", pgxIm: "PGX International Masters", pgxGm: "PGX Grandmasters" }[record.event];
            const podium = record.results || {};
            const divisionRow = (columns, highlightedIds = null, highlightedNote) => (
                <div style={{ display: "flex", gap: 24, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                    {columns.map(([title, teams]) => (
                        <div key={title} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                {title}
                            </h4>
                            {renderHallTeamRow(teams, 38, highlightedIds, highlightedNote)}
                        </div>
                    ))}
                </div>
            );

            let content = null;

            if (record.event === "pgxCm") {
                const cm = record.candidate;
                const imRecord = findPgxRecord("pgxIm");
                const groupTeams = PGX_CM_GROUPS.flatMap((group) => cm?.groups?.[group]?.teams || []);
                const deciderTeams = (cm?.deciders?.dq || []).flatMap((match) => [match.slotA, match.slotB]).filter(Boolean);

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams)}
                        {divisionRow([["Group Stage", cm?.directTeams], ["Play-ins", cm?.playIn?.teams]])}

                        <HallOfFameSectionTitle text="Play-ins" marginTop="64px" />
                        {renderPgxCandidateSection(cm, "P", { archived: true, record })}

                        <HallOfFameSectionTitle text="All teams to the Group Stage" marginTop="64px" />
                        {renderHallTeamRow(groupTeams)}

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-pgx"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={PGX_CM_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A"} onChange={setHallStage1Group} groups={PGX_CM_GROUPS} />
                            </StickyBelow>
                            {renderPgxCandidateSection(cm, PGX_CM_GROUPS.includes(hallStage1Group) ? hallStage1Group : "A", { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to the Deciders" marginTop="64px" />
                        {renderHallTeamRow(deciderTeams)}

                        <HallOfFameSectionTitle text="Deciders" marginTop="64px" />
                        {renderPgxCandidateSection(cm, "DQ", { archived: true, record })}

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderPgxQualifierWinnersBlock(record.qualifiers)}
                        {imRecord && (
                            <div style={{ marginTop: 40 }}>
                                {renderHallLink(
                                    `See how the qualified teams did in PGX International Masters ${record.city} #${record.number}`,
                                    () => openLinkedHallRecord(imRecord)
                                )}
                            </div>
                        )}
                    </>
                );
            } else if (record.event === "pgxIm") {
                const im = record.international;
                const cmRecord = findPgxRecord("pgxCm");
                const gmRecord = findPgxRecord("pgxGm");
                const cmQualifiedIds = new Set((cmRecord?.qualifiers ?? (im?.teams || []).slice(-4)).map((team) => team?.id));
                const viaCandidate = "(via the Candidate Masters)";

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, cmQualifiedIds, viaCandidate)}
                        {divisionRow([["Main Bracket", im?.direct], ["Entry Round", im?.entry?.teams]], cmQualifiedIds, viaCandidate)}
                        {cmRecord && (
                            <div style={{ marginTop: 24 }}>
                                {renderHallLink(
                                    `See where the 4 qualifiers came from in PGX Candidate Masters ${record.city} #${record.number}`,
                                    () => openLinkedHallRecord(cmRecord)
                                )}
                            </div>
                        )}

                        <HallOfFameSectionTitle text="Entry Round" marginTop="64px" />
                        {renderPgxInternationalSection(im, "E", { archived: true, record })}

                        <HallOfFameSectionTitle text="All teams to the Main Bracket" marginTop="64px" />
                        {renderHallTeamRow(im?.bracket?.teams)}

                        <HallOfFameSectionTitle text="Main Bracket" marginTop="64px" />
                        {renderPgxInternationalSection(im, "M", { archived: true, record })}

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, null, (
                            <span className={`${css.pgx_qualified_badge} ${css.pgx_podium_badge}`}>
                                <PgxTrophy size={22} />
                                <span>Qualified to PGX Grandmasters</span>
                            </span>
                        ))}
                        {gmRecord && (
                            <div style={{ marginTop: 40 }}>
                                {renderHallLink(
                                    `See how Team ${podium.winner?.name ?? "—"} did in PGX Grandmasters ${record.city} #${record.number}`,
                                    () => openLinkedHallRecord(gmRecord)
                                )}
                            </div>
                        )}
                    </>
                );
            } else {
                const imRecord = findPgxRecord("pgxIm");
                const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
                const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#ff5e2d", 8: "#81c784" };
                const championIds = record.imChampion ? new Set([record.imChampion.id]) : null;

                content = (
                    <>
                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams, 38, championIds, "(via the International Masters)")}
                        {imRecord && (
                            <div style={{ marginTop: 24 }}>
                                {renderHallLink(
                                    `See how Team ${record.imChampion?.name ?? "—"} won PGX International Masters ${record.city} #${record.number}`,
                                    () => openLinkedHallRecord(imRecord)
                                )}
                            </div>
                        )}

                        <HallOfFameSectionTitle text="Swiss Stage" marginTop="64px" />
                        {renderSwissBracket(record.stages?.stage1, { archived: true, record })}

                        <HallOfFameSectionTitle text="All teams to Playoffs" marginTop="64px" />
                        {renderHallTeamRow(record.qualifiers?.playoffs)}

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <PgxTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}

                        <HallOfFameSectionTitle text="5th - 8th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>
                    </>
                );
            }

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-pgx">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    {record.event === "pgxCm" ? renderQualifierTitle({
                                        badgeHeight: 36,
                                        label: (
                                            <>
                                                {titleName} {record.city}{" "}
                                                <TournamentNumber theme={getTournamentTheme(record.number)}>
                                                    #{record.number}
                                                </TournamentNumber>
                                            </>
                                        ),
                                    }) : (
                                        <span>
                                            {titleName} {record.city}{" "}
                                            <TournamentNumber theme={getTournamentTheme(record.number)}>
                                                #{record.number}
                                            </TournamentNumber>
                                        </span>
                                    )}
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-pgx")}

                        {content}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "skylines") {
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5 && entry.place <= 12);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
                9: "#f9e4a1",
                10: "#b0bec5",
            };
            const officialRecord = hallOfFame.find((item) => !item.event && item.skylinesNumber === record.number) ?? null;

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-skylines">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        Official Skylines{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            #{record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-skylines")}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams?.length ? record.teams : record.skylines?.teams)}

                        <HallOfFameSectionTitle text="The building" marginTop="64px" />
                        <SkylinesHallSummary
                            skylines={record.skylines}
                            anchor='[data-sticky-anchor="hall-skylines"]'
                            renderBuilding={(roundView) => renderSkylinesBuilding(record.skylines, { archived: true, record, roundView })}
                        />

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium)}

                        <HallOfFameSectionTitle text="5th - 12th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {officialRecord && (
                            <div style={{ marginTop: 40 }}>
                                {renderHallLink(
                                    `See how the top 32 teams did in ${officialNameOf(officialRecord.number)} #${officialRecord.number}`,
                                    () => openLinkedHallRecord(officialRecord)
                                )}
                            </div>
                        )}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "ecl") {
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = {
                5: "#40e0d0",
                6: "#ba68c8",
                7: "#ff5e2d",
                8: "#81c784",
                9: "#f9e4a1",
                10: "#b0bec5",
            };

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        Elite Competition League{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            #{record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record)}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(record.teams?.length ? record.teams : record.bracket?.teams)}

                        <HallOfFameSectionTitle text="Bracket" marginTop="64px" />
                        {renderEclBracket(record.bracket, { archived: true, record })}

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium)}

                        <HallOfFameSectionTitle text="5th - 16th places" marginTop="82px" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "main" && isPemTwinType(record.type)) {
            const isFivefold = record.type === FIVEFOLD_MASTERS_TYPE_ID;
            const stage1Groups = record.stage1Groups || {};
            const groupKeys = isFivefold ? PEM_MAIN_GROUPS : NIGHTFALL_GROUPS;
            const qualifiedTeamIds = new Set(record.qualifiedTeamIds || []);
            const qualifierRecord = findPemCounterpartRecord(record, "qualifier");
            const autoTeams = isFivefold ? (record.teams || []).slice(0, PEM_BIG_STAGE2_AUTO_COUNT) : [];
            const stage1Teams = isFivefold ? (record.stage1Teams?.length ? record.stage1Teams : (record.teams || []).slice(PEM_BIG_STAGE2_AUTO_COUNT)) : record.teams || [];
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = { 5: "#40e0d0", 6: "#ba68c8", 7: "#81c784", 8: "#f9e4a1" };
            const anchor = isFivefold ? "hall-fivefold" : "hall-nightfall";
            const stage1Group = groupKeys.includes(hallStage1Group) ? hallStage1Group : "A";

            return (
                <>
                    {hallHeader}
                    <div className={css.page_container} data-skin={skinOfRecord(record)} style={{ position: "relative", padding: "12vh 6vw 32px" }}>
                        <button type="button" className={css.gamble_button} onClick={leaveWithMorph} style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}>
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor={anchor}>
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        {tournamentLongLabelOf(record.type, record.number, cityOfItem(record))}{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>#{record.number}</TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, anchor)}

                        <HallOfFameSectionTitle text="Tournament start" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "max-content", maxWidth: "100%" }}>
                            {isFivefold ? (
                                <div>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Auto-qualifiers to the Main Bracket
                                    </h4>
                                    {renderHallTeamRow(autoTeams)}
                                </div>
                            ) : null}
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    {isFivefold ? "Qualifiers to Stage I" : "All teams"}
                                </h4>
                                {renderHallTeamRow(stage1Teams, 38, qualifiedTeamIds)}
                            </div>
                        </div>

                        {qualifierRecord && (
                            <div style={{ marginTop: 20 }}>
                                {renderHallLink("See how the glowing teams came through the Qualifier", () => openLinkedHallRecord(qualifierRecord, "qualifier-bracket"))}
                            </div>
                        )}

                        <div style={{ display: "flex", gap: 64, marginTop: 24, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                            {groupKeys.map((group) => (
                                <div key={group} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Group {group}
                                    </h4>
                                    {renderHallTeamRow(stage1Groups[group], 38, qualifiedTeamIds)}
                                </div>
                            ))}
                        </div>

                        <HallOfFameSectionTitle text={isFivefold ? "Stage I" : "Group Stage"} marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow anchor={`[data-sticky-anchor="${anchor}"]`} style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}>
                                <QualifierGroupNav value={stage1Group} onChange={setHallStage1Group} groups={groupKeys} />
                            </StickyBelow>
                            {renderPemStage1Bracket(record.stage1?.[stage1Group], { archived: true, record })}
                        </div>

                        {isFivefold ? (
                            <>
                                <HallOfFameSectionTitle text="Main Bracket" marginTop="64px" />
                                <div style={{ marginTop: 24 }}>{renderPemGroupBracket(record.groupStage?.[FM_GROUP], { archived: true, record })}</div>
                            </>
                        ) : (
                            <>
                                <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                                <div>{renderArchivedPlayoffsBracket(record)}</div>
                            </>
                        )}

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, isFivefold ? <FivefoldTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} /> : <NightfallTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}
                        <div style={{ display: "flex", gap: 96, justifyContent: "center", alignItems: "flex-start", marginTop: 48, flexWrap: "wrap" }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "main" && record.type === PEM_BIG_TYPE_ID) {
            const groups = record.groups || {};
            const stage1Groups = record.stage1Groups || {};
            const qualifiedTeamIds = new Set(record.qualifiedTeamIds || []);
            const qualifierRecord = findPemCounterpartRecord(record, "qualifier");
            const stage2AutoTeams = (record.teams || []).slice(0, PEM_BIG_STAGE2_AUTO_COUNT);
            const stage1Teams = record.stage1Teams?.length
                ? record.stage1Teams
                : (record.teams || []).slice(PEM_BIG_STAGE2_AUTO_COUNT);
            const stage2Teams = Array.from({ length: 8 }).flatMap((_, i) =>
                PEM_MAIN_GROUPS.map((group) => groups[group]?.[i]).filter(Boolean)
            );
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = { 5: "#40e0d0", 6: "#ba68c8" };

            const renderGroupRows = (groupTeams) => (
                <div style={{ display: "flex", gap: 64, marginTop: 24, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                    {PEM_MAIN_GROUPS.map((group) => (
                        <div key={group} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                Group {group}
                            </h4>
                            {renderHallTeamRow(groupTeams[group], 38, qualifiedTeamIds)}
                        </div>
                    ))}
                </div>
            );

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-pem-big">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span>
                                        {tournamentLongLabelOf(record.type, record.number, cityOfItem(record))}{" "}
                                        <TournamentNumber theme={getTournamentTheme(record.number)}>
                                            #{record.number}
                                        </TournamentNumber>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-pem-big")}

                        <HallOfFameSectionTitle text="Tournament start" />
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "max-content", maxWidth: "100%" }}>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    Auto-qualifiers to Stage II
                                </h4>
                                {renderHallTeamRow(stage2AutoTeams)}
                            </div>
                            <div>
                                <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                    Qualifiers to Stage I
                                </h4>
                                {renderHallTeamRow(stage1Teams, 38, qualifiedTeamIds)}
                            </div>
                        </div>

                        {qualifierRecord && (
                            <div style={{ marginTop: 20 }}>
                                {renderHallLink(
                                    "See how the glowing teams came through the Qualifier",
                                    () => openLinkedHallRecord(qualifierRecord, "qualifier-bracket")
                                )}
                            </div>
                        )}

                        {renderGroupRows(stage1Groups)}

                        <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-pem-big"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={hallStage1Group} onChange={setHallStage1Group} />
                            </StickyBelow>
                            {renderPemStage1Bracket(record.stage1?.[hallStage1Group], { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="All teams to Stage II" marginTop="64px" />
                        {renderHallTeamRow(stage2Teams, 38, qualifiedTeamIds)}
                        {renderGroupRows(groups)}

                        <HallOfFameSectionTitle text="Stage II" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-pem-big"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={hallQualifierGroup} onChange={setHallQualifierGroup} />
                            </StickyBelow>
                            {renderPemGroupBracket(record.groupStage?.[hallQualifierGroup], { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <PemGoldTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={SLIM_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}
                        <div style={{ display: "flex", gap: 96, justifyContent: "center", alignItems: "flex-start", marginTop: 48 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "main") {
            const groups = record.groups || {};
            const allMainEventTeams = record.teams?.length
                ? record.teams
                : Array.from({ length: 8 }).flatMap((_, i) =>
                    PEM_MAIN_GROUPS.map((group) => groups[group]?.[i]).filter(Boolean)
                );
            const podium = record.results || {};
            const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
            const placementColors = { 5: "#40e0d0", 6: "#ba68c8" };
            const qualifiedTeamIds = new Set(record.qualifiedTeamIds || []);
            const qualifierRecord = findPemCounterpartRecord(record, "qualifier");

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-pem-main">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                                        <span>
                                            {tournamentLongLabelOf(record.type, record.number, cityOfItem(record))}{" "}
                                            <TournamentNumber theme={getTournamentTheme(record.number)}>
                                                #{record.number}
                                            </TournamentNumber>
                                        </span>
                                    </span>
                                </h2>
                                {renderHallChallengeInfo(record)}
                            </div>
                        ) : renderSummaryHero(record, "hall-pem-main")}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(allMainEventTeams, 38, qualifiedTeamIds)}

                        {qualifierRecord && (
                            <div style={{ marginTop: 20 }}>
                                {renderHallLink(
                                    "See how the glowing teams came through the Qualifier",
                                    () => openLinkedHallRecord(qualifierRecord, "qualifier-bracket")
                                )}
                            </div>
                        )}

                        <div style={{ display: "flex", gap: 64, marginTop: qualifierRecord ? 24 : 36, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                            {PEM_MAIN_GROUPS.map((group) => (
                                <div key={group} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Group {group}
                                    </h4>
                                    {renderHallTeamRow(groups[group])}
                                </div>
                            ))}
                        </div>

                        <HallOfFameSectionTitle text="Group Stage" marginTop="64px" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-pem-main"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={hallQualifierGroup} onChange={setHallQualifierGroup} />
                            </StickyBelow>
                            {renderPemGroupBracket(record.groupStage?.[hallQualifierGroup], { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Playoffs" marginTop="64px" marginBottom="88px" />
                        <div>{renderArchivedPlayoffsBracket(record)}</div>

                        <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                        {renderHallPodium(podium, <PemSilverTrophy size={WIDE_PODIUM_TROPHY_SIZE} style={WIDE_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))}
                        <div style={{ display: "flex", gap: 96, justifyContent: "center", alignItems: "flex-start", marginTop: 48 }}>
                            {restPlaces.map((entry) => renderHallPlaceEntry(entry, placementColors))}
                        </div>

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        if (record.event === "qualifier") {
            const groups = record.groups || {};
            const allQualifierTeams = Array.from({ length: 16 }).flatMap((_, i) =>
                QUALIFIER_GROUPS.map((group) => groups[group]?.[i]).filter(Boolean)
            );
            const openOwner = record.owner ?? null;
            const mainEventRecord = openOwner
                ? findPemCounterpartRecord(record, openOwner === "gpl" ? "gcc" : "pbs", true)
                : findPemCounterpartRecord(record, "main");
            const mainEventName = openOwner === "gpl" ? "the Global Challenger Cup" : openOwner === "pbs" ? "the Premier Bounty Series" : "the main event";
            const playInBracket = record.qualifier?.[PLAY_IN_GROUP] ?? null;

            return (
                <>
                    {hallHeader}
                    <div
                        className={css.page_container}
                        data-skin={skinOfRecord(record)}
                        data-elite={eliteOf(record.event)}
                        style={{ position: "relative", padding: "12vh 6vw 32px" }}
                    >
                        <button
                            type="button"
                            className={css.gamble_button}
                            onClick={leaveWithMorph}
                            style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                        >
                            Back to Hall of Fame
                        </button>

                        {classicHallSummary ? (
                            <div className={css.second_header} data-sticky-anchor="hall-qualifier">
                                <h2 style={{ fontStyle: "oblique", textTransform: "none" }} className={css.game_title}>
                                    {renderQualifierTitle({
                                        badgeHeight: 36,
                                        label: (
                                            <>
                                                {openOwner ? `${getTournamentTypeConfig(record.type).label} Open Qualifier` : tournamentLongLabelOf(record.type, record.number, cityOfItem(record))}{" "}
                                                <TournamentNumber theme={getTournamentTheme(record.number)}>
                                                    {openOwner ? formatTournamentNumber(record.type, record.number) : `#${record.number}`}
                                                </TournamentNumber>
                                            </>
                                        ),
                                    })}
                                </h2>
                                <div
                                    className={css.info_text}
                                    style={{ textAlign: "center", width: "max-content" }}
                                >
                                    <span
                                        style={{
                                            color: record.pickemWon ? "#2e7d32" : "#be3939",
                                            fontWeight: 800,
                                            fontSize: "28px",
                                            display: "inline-block",
                                            marginBottom: "12px",
                                            marginTop: "6px",
                                        }}
                                    >
                                        {record.pickemWon ? "Challenge won" : "Challenge lost"}
                                    </span>
                                    {hostOfRecord(record) ? (
                                        <span style={{ display: "flex", justifyContent: "center", margin: "6px 0 2px" }}>
                                            <HostBadge host={hostOfRecord(record)} />
                                        </span>
                                    ) : null}
                                    <br />
                                    <i>
                                        <span style={{ fontWeight: 900 }}>{record.neededPickemPoints}</span>{" "}
                                        needed Pick&apos;em points
                                    </i>
                                    <br />
                                    <hr style={{ margin: "0", marginTop: "2px" }} className={css.divider} />
                                    <i>
                                        <span style={{ color: record.pickemWon ? "#2e7d32" : "#be3939", fontWeight: 900 }}>
                                            {record.achievedPickemPoints}{record.pickemSixSeven ? <SixSevenStamp style={{ marginRight: "0.3em" }} /> : null}{" "}
                                        </span>
                                        achieved Pick&apos;em point{record.achievedPickemPoints !== 1 ? "s" : ""}
                                        <span style={{ color: record.pickemWon ? "#2e7d32" : "#be3939", fontWeight: 800 }}>
                                            ({record.achievedPickemPoints - record.neededPickemPoints > 0 ? "+" : ""}
                                            {record.achievedPickemPoints - record.neededPickemPoints})
                                        </span>
                                    </i>
                                    <br />
                                </div>
                            </div>
                        ) : renderSummaryHero(record, "hall-qualifier")}

                        <HallOfFameSectionTitle text="All teams" />
                        {renderHallTeamRow(allQualifierTeams)}

                        <div style={{ display: "flex", gap: 64, marginTop: 36, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>
                            {QUALIFIER_GROUPS.map((group) => (
                                <div key={group} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                                    <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                        Group {group}
                                    </h4>
                                    {renderHallTeamRow(groups[group])}
                                </div>
                            ))}
                        </div>

                        {playInBracket ? (
                            <>
                                <HallOfFameSectionTitle text="Play-in" marginTop="64px" />
                                {renderQualifierBracket(playInBracket, { archived: true, record })}
                            </>
                        ) : null}

                        <HallOfFameSectionTitle text="Qualifier bracket" marginTop="64px" sectionId="qualifier-bracket" />
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <StickyBelow
                                anchor='[data-sticky-anchor="hall-qualifier"]'
                                style={{ width: "calc(100% + 12vw)", margin: "0 -6vw", paddingTop: 6 }}
                            >
                                <QualifierGroupNav value={hallQualifierGroup} onChange={setHallQualifierGroup} />
                            </StickyBelow>
                            {renderQualifierBracket(record.qualifier?.[hallQualifierGroup], { archived: true, record })}
                        </div>

                        <HallOfFameSectionTitle text="Qualified teams" marginTop="64px" />
                        {renderQualifierWinnersBlock(record.results?.qualifiers)}
                        {mainEventRecord && (
                            <div style={{ marginTop: 40 }}>
                                {renderHallLink(
                                    `See how the qualified teams did in ${mainEventName}`,
                                    () => openLinkedHallRecord(mainEventRecord)
                                )}
                            </div>
                        )}

                        {renderHallManagerModals()}
                    </div>
                </>
            );
        }

        const stage2Lineup = record.stages?.stage2?.teams?.length
            ? record.stages.stage2.teams
            : (record.qualifiers?.stage2 || []).concat(record.qualifiers?.stage1 || []);
        const stage3Lineup = record.stages?.stage3?.teams || [];
        const podium = record.results || {};
        const restPlaces = (record.places || []).filter((entry) => entry.place >= 5);
        const isThirtyTwoTeamOfficial = record.format === OFFICIAL_SWISS_FORMAT;
        const hasPlayedSwiss = (stage) => Object.values(stage?.matchesByNet || {}).some((list) => (list || []).some((m) => m?.played));
        const savedSwiss = {
            stage1: hasPlayedSwiss(record.stages?.stage1),
            stage2: hasPlayedSwiss(record.stages?.stage2),
            stage3: hasPlayedSwiss(record.stages?.stage3),
        };
        const skylinesRecord = record.skylinesNumber
            ? hallOfFame.find((item) => item.event === "skylines" && item.number === record.skylinesNumber) ?? null
            : null;

        const qualificationOrder = [
            0, 8, 12, 4,
            6, 14, 10, 2,
            3, 11, 15, 7,
            5, 13, 9, 1
        ];

        const playoffsByQualificationOrder = isThirtyTwoTeamOfficial
            ? (record.qualifiers?.playoffs || [])
            : qualificationOrder.map((seed) => record.qualifiers.playoffs[seed]);

        const placementColors = {
            1: "gold",
            2: "silver",
            3: "#cd7f32",

            4: "#4fc3f7",
            5: "#40e0d0",
            6: "#ba68c8",
            7: "#ff5e2d",
            8: "#81c784",
            9: "#f9e4a1",
            10: "#b0bec5",
        };

        return (
            <>
                {hallHeader}
                <div
                    className={css.page_container}
                    data-skin={skinOfRecord(record)}
                    data-elite={eliteOf(record.event)}
                    style={{ position: "relative", padding: "12vh 6vw 32px" }}
                >
                    <button
                        type="button"
                        className={css.gamble_button}
                        onClick={leaveWithMorph}
                        style={{ position: "fixed", top: "7%", left: "2%", zIndex: 21 }}
                    >
                        Back to Hall of Fame
                    </button>

                    {classicHallSummary ? (
                        <div className={css.second_header}>
                            <h2 style={{ fontStyle: "oblique" }} className={css.game_title}>
                                {renderTournamentLabelFor(record.type, record.number)}
                            </h2>
                            <div
                                className={css.info_text}
                                style={{
                                    textAlign: "center",
                                    width: "max-content",
                                }}
                            >
                                <span
                                    style={{
                                        color: record.pickemWon ? "#2e7d32" : "#be3939",
                                        fontWeight: 800,
                                        fontSize: "28px",
                                        display: "inline-block",
                                        marginBottom: "12px",
                                        marginTop: "6px",
                                    }}
                                >
                                    {record.pickemWon ? "Challenge won" : "Challenge lost"}
                                </span>
                                {hostOfRecord(record) ? (
                                    <span style={{ display: "flex", justifyContent: "center", margin: "6px 0 2px" }}>
                                        <HostBadge host={hostOfRecord(record)} />
                                    </span>
                                ) : null}
                                <br />
                                <i>
                                    <span style={{ fontWeight: 900 }}>
                                        {record.neededPickemPoints}
                                    </span>{" "}
                                    needed Pick&apos;em points
                                </i>
                                <br />
                                <hr
                                    style={{
                                        margin: "0",
                                        marginTop: "2px",
                                    }}
                                    className={css.divider}
                                />
                                <i>
                                    <span
                                        style={{
                                            color: record.pickemWon ? "#2e7d32" : "#be3939",
                                            fontWeight: 900,
                                        }}
                                    >
                                        {record.achievedPickemPoints}{record.pickemSixSeven ? <SixSevenStamp style={{ marginRight: "0.3em" }} /> : null}{" "}
                                    </span>
                                    achieved Pick&apos;em point
                                    {record.achievedPickemPoints !== 1 ? "s" : ""}
                                    <span
                                        style={{
                                            color: record.pickemWon ? "#2e7d32" : "#be3939",
                                            fontWeight: 800,
                                        }}
                                    >
                                        (
                                        {record.achievedPickemPoints -
                                            record.neededPickemPoints >
                                            0 &&
                                            record.achievedPickemPoints -
                                            record.neededPickemPoints !==
                                            0
                                            ? "+"
                                            : ""}
                                        {record.achievedPickemPoints -
                                            record.neededPickemPoints}
                                        )
                                    </span>
                                </i>
                                <br />
                            </div>
                        </div>
                    ) : renderSummaryHero(record)}

                    <HallOfFameSectionTitle text="Tournament start" />
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center", width: "max-content", maxWidth: "100%" }}>
                        <div>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                Qualifiers for Stage I
                            </h4>
                            {renderHallTeamRow(record.qualifiers?.stage1)}
                        </div>
                        <div>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                Auto-qualifiers for Stage II
                            </h4>
                            {renderHallTeamRow(record.qualifiers?.stage2)}
                        </div>
                        <div>
                            <h4 className={css.game_title} style={{ fontSize: 22, color: "#999" }}>
                                Auto-qualifiers for Stage III
                            </h4>
                            {renderHallTeamRow(record.qualifiers?.stage3)}
                        </div>
                    </div>

                    {isThirtyTwoTeamOfficial ? (
                        <>
                            <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                            {renderSwissBracket(record.stages?.stage1, { archived: true, record })}

                            <HallOfFameSectionTitle text="All teams to Stage II" marginTop="64px" />
                            {renderHallTeamRow(stage2Lineup)}

                            <HallOfFameSectionTitle text="Stage II" marginTop="64px" />
                            {renderSwissBracket(record.stages?.stage2, { archived: true, record })}

                            <HallOfFameSectionTitle text="All teams to Stage III" marginTop="64px" />
                            {renderHallTeamRow(stage3Lineup)}

                            <HallOfFameSectionTitle text="Stage III" marginTop="64px" />
                            {renderSwissBracket(record.stages?.stage3, { archived: true, record })}

                            <HallOfFameSectionTitle text="All teams to Playoffs" marginTop="64px" />
                            {renderHallTeamRow(playoffsByQualificationOrder)}
                        </>
                    ) : (
                        <>
                            {savedSwiss.stage1 ? (
                                <>
                                    <HallOfFameSectionTitle text="Stage I" marginTop="64px" />
                                    {renderSwissBracket(record.stages.stage1, { archived: true, record })}
                                </>
                            ) : null}

                            <HallOfFameSectionTitle text="All teams to Stage II" marginTop={savedSwiss.stage1 ? "64px" : undefined} />
                            {renderHallTeamRow(stage2Lineup)}

                            {savedSwiss.stage2 ? (
                                <>
                                    <HallOfFameSectionTitle text="Stage II" marginTop="64px" />
                                    {renderSwissBracket(record.stages.stage2, { archived: true, record })}
                                </>
                            ) : null}

                            <HallOfFameSectionTitle text="All teams to Stage III" marginTop={savedSwiss.stage2 ? "64px" : undefined} />
                            {renderHallTeamRow(stage3Lineup)}

                            {savedSwiss.stage3 ? (
                                <>
                                    <HallOfFameSectionTitle text="Stage III" marginTop="64px" />
                                    {renderSwissBracket(record.stages.stage3, { archived: true, record })}
                                </>
                            ) : null}

                            <HallOfFameSectionTitle text="All 16 playoffs qualifiers" marginTop={savedSwiss.stage3 ? "64px" : undefined} />
                            {renderHallTeamRow(playoffsByQualificationOrder)}
                        </>
                    )}

                    {Object.keys(record.playoffs || {}).length > 0 && (
                        <>
                            <HallOfFameSectionTitle text="Playoffs" marginTop={isThirtyTwoTeamOfficial || savedSwiss.stage3 ? "64px" : undefined} marginBottom="88px" />
                            <div>
                                {renderArchivedPlayoffsBracket(record)}
                            </div>
                        </>
                    )}

                    <HallOfFameSectionTitle text="Podium" marginTop="102px" />
                    {record.number == null || officialHostOf(record.number).creator
                        ? renderHallPodium(podium, <OfficialEditionTrophy number={record.number} size={WIDE_PODIUM_TROPHY_SIZE} style={WIDE_PODIUM_TROPHY_STYLE} />, null, medalVariantOf(record))
                        : renderHallPodium(podium, <OfficialEditionTrophy number={record.number} size={OFFICIAL_HOST_PODIUM_TROPHY_SIZE} style={officialHostPodiumStyle(officialHostOf(record.number).host.id)} />, null, medalVariantOf(record))}

                    <HallOfFameSectionTitle text={isThirtyTwoTeamOfficial ? "5th - 8th places" : "5th - 16th places"} marginTop="82px" />
                    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        {restPlaces.map((entry) => (
                            <div
                                key={`${entry.place}-${entry.team?.id}`}
                                style={{ display: "flex", alignItems: "center", flexDirection: "column", gap: 4, color: "#2e2f42" }}
                            >
                                {hallTeamCircle(entry.team, 42)}
                                <div>
                                    <span className={css.leaderboard_rank} style={{ color: placementColors[entry.place] || "#2e2f42" }}>
                                        {formatOrdinal(entry.place)}
                                    </span>{" "}
                                    <span style={{ fontWeight: "700" }}>Team {entry.team?.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {skylinesRecord && (
                        <div style={{ marginTop: 40 }}>
                            {renderHallLink(
                                "See how places 33-64 did in the Official Skylines",
                                () => openLinkedHallRecord(skylinesRecord)
                            )}
                        </div>
                    )}

                    {renderHallManagerModals()}
                </div>
            </>
        );
    };

    return renderHallOfFame();
}
