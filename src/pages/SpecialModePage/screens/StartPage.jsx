import { Link } from "react-router-dom";
import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { WhiteCaretIcon, TournamentTierBadge } from "../components/TournamentTypeInfo.jsx";
import { getTournamentTypeConfig, loadTournamentNumbers } from "../logic/tournamentTypes.jsx";
import { formatTournamentNumber, tournamentLongLabelOf } from "../logic/tournamentNames.js";
import { useSeason, seasonPosition, openSeasonScreen } from "../logic/seasons.js";
import { hostPlaceText, slotHostOf } from "../logic/hostCities.js";
import { TOURNAMENT_NUMBER_LS_KEY } from "../logic/storageKeys.js";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import CountryFlag from "../worldMap/CountryFlag.jsx";
import { TournamentsModal } from "./TournamentsModal.jsx";

const nextNumberOf = (typeId) => {
    try {
        if (typeId === "Official") return (Number(localStorage.getItem(TOURNAMENT_NUMBER_LS_KEY)) || 0) + 1;
    } catch {
        return 1;
    }
    return (Number(loadTournamentNumbers()?.[typeId]) || 0) + 1;
};

function SeasonNextUp() {
    const season = useSeason();
    const position = seasonPosition(season);
    const slot = season?.slots?.find((item) => item.status !== "done") ?? null;
    if (!position || !slot) return null;
    const type = getTournamentTypeConfig(slot.typeId);
    const number = nextNumberOf(slot.typeId);
    const host = slotHostOf(slot, number);
    return (
        <button type="button" className={css.season_next} data-festive-ledge="" onClick={openSeasonScreen} title="Open the Season">
            <span className={css.season_next_kicker}>
                Season {position.number} · {position.label}
            </span>
            <span className={css.season_next_title}>
                <TournamentTierBadge tier={type.tier} size={18} />
                <TournamentNumberText text={`${tournamentLongLabelOf(slot.typeId, number, host?.city)} ${formatTournamentNumber(slot.typeId, number)}`} />
            </span>
            {host ? (
                <span className={css.season_next_host}>
                    {host.code ? <CountryFlag code={host.code} size={12} /> : null}
                    {hostPlaceText(host)}
                </span>
            ) : null}
        </button>
    );
}

export function StartPage({ intro, picker, actions }) {
    const { colorSeq } = intro;
    const {
        isTournamentPickerOpen,
        tournamentPicker,
        handlePickRandomTournament,
        setIsTournamentPickerOpen,
        handleToggleChain,
        handleToggleStep,
        adminPick,
        officialNext = 1,
    } = picker;
    const { handleTournamentStart, navigate } = actions;

    return (
        <>
            <div className={`${css.header_row} ${css.intro_heading}`}>
                <div className={css.intro_titles}>
                    <h1 className={css.intro_name}>Special Mode</h1>
                    <p className={css.intro_question}>
                        Are you intuitive enough to guess which team could win?
                    </p>
                </div>
                <button
                    aria-label="Special mode info"
                    className={css.info_button}
                    onClick={() => navigate("/special-mode-info")}
                >
                    ?
                </button>
            </div>

            <div className={css.marquee_wrap}>
                <div className={css.marquee_track}>
                    <div className={css.marquee_group}>
                        {colorSeq.map((t, idx) => (
                            <div
                                key={`a-${idx}`}
                                className={css.circle_wrap}
                            >
                                <div
                                    className={css.circle}
                                    style={{
                                        background: t.color,
                                        borderColor: "#999"
                                    }}
                                    title={t.name}
                                />
                            </div>
                        ))}
                    </div>

                    <div
                        className={css.marquee_group}
                        aria-hidden
                    >
                        {colorSeq.map((t, idx) => (
                            <div
                                key={`b-${idx}`}
                                className={css.circle_wrap}
                            >
                                <div
                                    className={css.circle}
                                    style={{
                                        background: t.color,
                                        borderColor: "#999"
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <SeasonNextUp />

            <footer className={css.intro_footer} data-page-floor="">
                <div className={css.start_split}>
                    <button
                        className={`${css.gamble_button} ${css.start_split_main}`}
                        onClick={handleTournamentStart}
                    >
                        Start Game
                    </button>
                    <button
                        type="button"
                        className={`${css.gamble_button} ${css.start_split_toggle}`}
                        aria-label="Tournaments and Seasons"
                        aria-haspopup="dialog"
                        aria-expanded={isTournamentPickerOpen}
                        onClick={() => setIsTournamentPickerOpen((open) => !open)}
                    >
                        <WhiteCaretIcon size={12} rotation={isTournamentPickerOpen ? 90 : -90} />
                    </button>
                </div>
                <Link className={`${css.gamble_button} ${css.back_button}`} to="/gambling">
                    Gambling Page
                </Link>
            </footer>

            <AnimatePresence>{isTournamentPickerOpen && (
                <motion.div
                    key="tournament-picker"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={css.tournament_picker_overlay}
                    onClick={() => setIsTournamentPickerOpen(false)}
                >
                    <TournamentsModal
                        picker={tournamentPicker}
                        adminPick={adminPick}
                        officialNext={officialNext}
                        onPickSeasons={handlePickRandomTournament}
                        onToggleChain={handleToggleChain}
                        onToggleStep={handleToggleStep}
                        onClose={() => setIsTournamentPickerOpen(false)}
                    />
                </motion.div>
            )}</AnimatePresence>
        </>
    );
}
