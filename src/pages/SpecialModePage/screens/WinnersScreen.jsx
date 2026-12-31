import css from "../SpecialModePage.module.css";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ReactFitty } from "react-fitty";
import { PemSeriesTrophy, OpsEventTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, OfficialEditionTrophy, OfficialHostTrophy, PlaceMedal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { UnfurlingBanner } from "../../../teamLogos/TeamBanner.jsx";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { PodiumEffect, ConfettiRain } from "../components/PodiumEffects.jsx";
import { useSpecialModeSettings } from "../logic/settings.js";
import { PEM_BIG_TYPE_ID } from "../logic/tournamentTypes.jsx";
import { officialHostOf } from "../logic/officialHosts.js";
import { isPemTwinType } from "../logic/pemConfig.js";
import { isOpsEvent, opsEventOf } from "../logic/eventKinds.js";
import { medalVariantOf } from "../logic/placeMedals.js";
import { PODIUM_QUOTES, WINNERS_TIMELINE, EWC_PODIUM_TROPHY_SIZE, EWC_PODIUM_TROPHY_STYLE, OFFICIAL_HOST_PODIUM_TROPHY_SIZE, EPIC_PODIUM_TROPHY_SIZE, EPIC_PODIUM_TROPHY_STYLE, SLIM_PODIUM_TROPHY_STYLE, WIDE_PODIUM_TROPHY_SIZE, WIDE_PODIUM_TROPHY_STYLE, officialHostPodiumStyle } from "../logic/winnersAndPickem.js";
import { trAs } from "../../../i18n/translate.js";

const RISE_EASE = [0.16, 1, 0.3, 1];
const POP_SPRING = { type: "spring", stiffness: 260, damping: 15 };

const PLACES = [
    {
        key: "runnerUp",
        riseFrom: 900,
        logo: css.runnerUpLogo,
        medal: css.runnerUpMedal,
        medalPlace: 2,
        podium: css.secondPodium,
        name: css.runnerUpName,
        label: css.runnerUpLabel,
        labelText: "RunnerUp",
        quote: css.runnerUpQuote,
        originTop: 45,
        until: WINNERS_TIMELINE.winner.text,
    },
    {
        key: "winner",
        riseFrom: 1100,
        logo: css.winnerLogo,
        medal: css.winnerMedal,
        medalPlace: 1,
        podium: css.firstPodium,
        name: css.firstPlaceName,
        label: css.firstPlaceLabel,
        labelText: "Winner",
        quote: css.firstPlaceQuote,
        originTop: 60,
        until: WINNERS_TIMELINE.done,
    },
    {
        key: "thirdPlace",
        riseFrom: 700,
        logo: css.placeLogoThird,
        medal: css.thirdPlaceMedal,
        medalPlace: 3,
        podium: css.thirdPodium,
        name: css.thirdPlaceName,
        label: css.thirdPlaceLabel,
        labelText: "3rd",
        quote: css.thirdPlaceQuote,
        originTop: 34,
        until: WINNERS_TIMELINE.runnerUp.text,
    },
    {
        key: "fourthPlace",
        riseFrom: 600,
        logo: css.placeLogoFourth,
        medal: css.fourthPlaceMedal,
        medalPlace: 4,
        podium: css.fourthPodium,
        name: css.fourthPlaceName,
        label: css.fourthPlaceLabel,
        labelText: "4th",
        quote: css.fourthPlaceQuote,
        originTop: 25,
        until: WINNERS_TIMELINE.thirdPlace.text,
    },
];

export function WinnersScreen({ winners, labels, actions }) {
    const {
        tournamentNumber,
        tournamentResults,
        showWinnerText,
        hasPlayedWinnerAnimation,
        winnersText,
        showPodium,
        showProceed,
    } = winners;
    const { cstLabel, eclLabel, pemLabel, gccLabel, pbsLabel, skylinesLabel, pgxImLabel, pgxGmLabel, essLabel, swcLabel, ewcLabel, premierLabel, tournamentLabel, pemType } = labels;
    const { handleProceed } = actions;
    const reduceMotion = useReducedMotion();

    const pickQuote = (list, seed = 0) => {
        if (!list || list.length === 0) return "";
        const index = ((seed + tournamentNumber * 3) % list.length + list.length) % list.length;
        return list[index];
    };

    const isTier2Results = tournamentResults.kind === "cst" || tournamentResults.kind === "ecl" || tournamentResults.kind === "gcc" || tournamentResults.kind === "skylines" || tournamentResults.kind === "pgxIm";
    const isPgxResults = tournamentResults.kind === "pgx";
    const isEssResults = tournamentResults.kind === "ess";
    const isSwcResults = tournamentResults.kind === "swc";
    const isEwcResults = tournamentResults.kind === "ewc";
    const isOpsResults = isOpsEvent(tournamentResults.kind) && !!opsEventOf(tournamentResults.kind)?.main;
    const isPremierResults = tournamentResults.kind === "pmsFinal" || tournamentResults.kind === "pmWorld" || isOpsResults;
    const isPgxQualifiedWinner = tournamentResults.kind === "pgxIm";
    const isPemResults = tournamentResults.kind === "pem";
    const isGplResults = tournamentResults.kind === "gpl";
    const isPbsResults = tournamentResults.kind === "pbs";
    const isOfficialResults = !isPemResults && !isGplResults && !isPbsResults && !isPgxResults && !isEssResults && !isSwcResults && !isEwcResults && !isPremierResults;
    const officialEdition = isOfficialResults ? officialHostOf(tournamentResults.tournament?.number ?? tournamentNumber) : null;
    const hostEdition = officialEdition && !officialEdition.creator ? officialEdition.host : null;
    const { podiumEffects, skipPodiumReveal } = useSpecialModeSettings();
    const animated = !hasPlayedWinnerAnimation && !skipPodiumReveal;
    const effects = animated && !reduceMotion && podiumEffects;
    const finalLabel = tournamentResults.kind === "cst" ? cstLabel : tournamentResults.kind === "ecl" ? eclLabel : tournamentResults.kind === "gcc" ? gccLabel : tournamentResults.kind === "skylines" ? skylinesLabel : tournamentResults.kind === "pgxIm" ? pgxImLabel : isPgxResults ? pgxGmLabel : isEssResults ? essLabel : isSwcResults ? swcLabel : isEwcResults ? ewcLabel : isPremierResults ? premierLabel : isPemResults ? pemLabel : isPbsResults ? pbsLabel : tournamentLabel;
    const headlineKey = hasPlayedWinnerAnimation ? "top-4" : winnersText;
    const resultsKind = tournamentResults.kind ?? null;
    const medalVariant = isTier2Results
        ? null
        : medalVariantOf({
              event: resultsKind === "pem" ? "main" : resultsKind === "pgx" ? "pgxGm" : resultsKind,
              type: resultsKind === "pem" ? pemType : tournamentResults.tournament?.type,
              number: tournamentResults.tournament?.number ?? tournamentNumber,
          });

    const renderTrophy = () => (
        isPemResults
            ? isPemTwinType(pemType)
                ? <PemSeriesTrophy type={pemType} size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                : <PemSeriesTrophy type={pemType} size={pemType === PEM_BIG_TYPE_ID ? EPIC_PODIUM_TROPHY_SIZE : WIDE_PODIUM_TROPHY_SIZE} style={pemType === PEM_BIG_TYPE_ID ? SLIM_PODIUM_TROPHY_STYLE : WIDE_PODIUM_TROPHY_STYLE} />
            : isGplResults
                ? <GplTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={SLIM_PODIUM_TROPHY_STYLE} />
                : isPbsResults
                    ? <PbsTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isPgxResults
                    ? <PgxTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isEssResults
                    ? <EssTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isSwcResults
                    ? <SwcTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isOpsResults
                    ? <OpsEventTrophy type={tournamentResults.tournament?.type} size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isPremierResults
                    ? tournamentResults.kind === "pmWorld"
                        ? <PremierWorldTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                        : <PremierSeasonTrophy size={EPIC_PODIUM_TROPHY_SIZE} style={EPIC_PODIUM_TROPHY_STYLE} />
                    : isEwcResults
                    ? <EwcTrophy size={EWC_PODIUM_TROPHY_SIZE} style={EWC_PODIUM_TROPHY_STYLE} keyColor={tournamentResults.winner?.color} motto={tournamentResults.motto} shardColors={tournamentResults.pickedKeys?.map((team) => team.color)} />
                    : hostEdition
                    ? <OfficialHostTrophy host={hostEdition.id} size={OFFICIAL_HOST_PODIUM_TROPHY_SIZE} style={officialHostPodiumStyle(hostEdition.id)} />
                    : <OfficialEditionTrophy number={tournamentResults.tournament?.number ?? tournamentNumber} size={WIDE_PODIUM_TROPHY_SIZE} style={WIDE_PODIUM_TROPHY_STYLE} />
    );

    const renderPlace = (place) => {
        const team = tournamentResults[place.key];
        if (!team) return null;

        const timing = WINNERS_TIMELINE[place.key];
        const rise = timing.rise / 1000;
        const landed = (timing.rise + timing.duration) / 1000;
        const at = (offset) => ({ delay: Math.max(0, landed + offset) });
        const isWinner = place.key === "winner";

        return (
            <motion.div
                key={place.key}
                initial={animated ? { opacity: 0, y: place.riseFrom } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={animated
                    ? {
                        y: { duration: timing.duration / 1000, ease: RISE_EASE, delay: rise },
                        opacity: { duration: 0.7, ease: "easeOut", delay: rise },
                    }
                    : { duration: 0 }}
                className={css.podiumRow}
            >
                {effects ? (
                    <PodiumEffect
                        kind={place.key}
                        color={team.color}
                        originTop={place.originTop}
                        start={landed - 0.1}
                        end={place.until / 1000}
                    />
                ) : null}
                <motion.div
                    className={css.podium_logo_wrap}
                    initial={animated ? { scale: 0.3, opacity: 0 } : false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={animated ? { ...POP_SPRING, ...at(-0.45) } : { duration: 0 }}
                >
                    <div
                        className={place.logo}
                        style={{
                            background: team.color,
                            ...(team.shadow && (isWinner || place.key === "runnerUp") ? { boxShadow: team.shadow } : null),
                        }}
                    />
                </motion.div>
                <motion.span
                    className={place.medal}
                    style={{ zIndex: 2 }}
                    initial={animated ? { scale: 0, rotate: -160, opacity: 0 } : false}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={animated ? { ...POP_SPRING, ...at(-0.2) } : { duration: 0 }}
                >
                    <PlaceMedal place={place.medalPlace} variant={medalVariant} />
                </motion.span>
                {isWinner && !isTier2Results ? (
                    <motion.span
                        className={css.winnerTrophy}
                        initial={animated ? { opacity: 0, scale: 0.3, rotate: -70 } : false}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={animated ? { type: "spring", stiffness: 200, damping: 12, ...at(0.1) } : { duration: 0 }}
                    >
                        {renderTrophy()}
                    </motion.span>
                ) : null}
                <div className={place.podium}>
                    <motion.div
                        className={css.podium_text_wrap}
                        initial={animated ? { opacity: 0, y: 10 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={animated ? { duration: 0.5, ease: "easeOut", ...at(0) } : { duration: 0 }}
                    >
                        <ReactFitty key={team.name} className={place.name} maxSize={16} minSize={10}>
                            Team <b>{team.name}</b>
                        </ReactFitty>
                    </motion.div>
                    <motion.span
                        className={place.label}
                        initial={animated ? { opacity: 0, scale: 0.5 } : false}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={animated ? { ...POP_SPRING, ...at(0.15) } : { duration: 0 }}
                    >
                        {trAs(place.labelText, "podium")}
                    </motion.span>
                    {isWinner && isPgxQualifiedWinner ? (
                        <motion.span
                            className={`${css.pgx_qualified_badge} ${css.pgx_podium_badge}`}
                            initial={animated ? { opacity: 0, y: 12, scale: 0.8 } : false}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={animated ? { ...POP_SPRING, ...at(0.45) } : { duration: 0 }}
                        >
                            <PgxTrophy size={22} />
                            <span>Qualified to PGX Grandmasters</span>
                        </motion.span>
                    ) : null}
                    {!isTier2Results ? (
                        <motion.span
                            className={place.quote}
                            initial={animated ? { opacity: 0, y: 12, filter: "blur(4px)" } : false}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                            transition={animated ? { duration: 0.7, ease: "easeOut", ...at(0.45) } : { duration: 0 }}
                        >
                            {pickQuote(PODIUM_QUOTES[place.key], team.id ?? 0)}
                        </motion.span>
                    ) : null}
                </div>
            </motion.div>
        );
    };

    const winnerLanded = (WINNERS_TIMELINE.winner.rise + WINNERS_TIMELINE.winner.duration) / 1000;
    const banner = { team: tournamentResults.winner, live: animated ? (effects ? "unfurl" : "fade") : null, at: winnerLanded - 0.5 };
    const showBanners = showPodium && !!tournamentResults.winner;

    return (
        <>
            <div className={css.winnerScreen}>
                {showBanners ? (
                    <>
                        <UnfurlingBanner {...banner} className={css.winner_banner} side="left" />
                        <UnfurlingBanner {...banner} className={css.winner_banner} side="right" />
                    </>
                ) : null}
                {effects && showPodium && tournamentResults.winner ? (
                    <ConfettiRain
                        start={winnerLanded - 0.2}
                        end={WINNERS_TIMELINE.done / 1000}
                        colors={[tournamentResults.winner.color, "#ffd700", "#fff4b5", "#ffffff"]}
                    />
                ) : null}
                {showWinnerText && (
                    <motion.h2
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className={css.winnerHeadline}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={headlineKey}
                                style={{ display: "inline-block", transition: "none" }}
                                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                                exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                                transition={{ duration: 0.45, ease: "easeInOut" }}
                            >
                                {hasPlayedWinnerAnimation ? <>The Top 4 of {finalLabel}</> : <TournamentNumberText text={winnersText} />}
                            </motion.span>
                        </AnimatePresence>
                    </motion.h2>
                )}
                <div className={css.winnerPodium}>
                    {showPodium && PLACES.map(renderPlace)}
                    {showBanners && tournamentResults.fourthPlace ? <UnfurlingBanner {...banner} className={css.winner_banner_small} /> : null}
                </div>

                {showProceed && (
                    <motion.button
                        data-own-motion=""
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className={css.gamble_button}
                        onClick={handleProceed}
                        data-proceed-button
                        style={{ zIndex: 10, marginTop: "124px" }}
                    >
                        Proceed
                    </motion.button>
                )}
            </div>
        </>
    );
}
