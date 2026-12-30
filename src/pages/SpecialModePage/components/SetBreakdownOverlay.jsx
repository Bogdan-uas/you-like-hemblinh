import { useMemo, useState, useEffect, useLayoutEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { FitDown } from "../../../components/FitBox/FitDown.jsx";
import { useCompact, useSceneRoom } from "../../../components/FitBox/compact.js";
import css from "../SpecialModePage.module.css";
import pcss from "../progress/Progress.module.css";
import { PickBonusBadges } from "../progress/HudPerks.jsx";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence, useIsPresent } from "framer-motion";
import { FaCheck, FaXmark, FaCircle, FaCircleHalfStroke } from "react-icons/fa6";
import { flushSync } from "react-dom";
import Lenis from "lenis";
import { useCoveredPageRest } from "../logic/coveredPage.js";
import { createRowWatch } from "../logic/rowWatch.js";
import { DeferredRound } from "./DeferredRound.jsx";
import { NavMarker } from "./NavMarker.jsx";
import { createRoundGate, firstRoundsFor } from "../logic/roundGate.js";
import { RoundCondition } from "./ConditionBadges.jsx";
import { PickSideContext, pickLookOf } from "../logic/pickSide.js";
import { MatchSurface, MatchTitle } from "./MatchHead.jsx";
import { BreakdownDivider, BreakdownScoreRow, BreakdownModalScoreboard, MiniRoundTimeline } from "./BreakdownParts.jsx";
import { BREAKDOWN_OT_NAMES, BREAKDOWN_OT_SHORT } from "../logic/breakdownStyles.js";
import { PENALTY_DISPLAY_CIRCLES } from "../logic/gameConstants.js";
import { buildExtendedRoundWinnerList, buildExtendedRoundDetails, getRoundEdge } from "../logic/series.js";
import { ExtendedRoundsTrack } from "./ExtendedRounds.jsx";
import { BREAKDOWN_HIDDEN_LS_KEY, BREAKDOWN_FULL_HEIGHT_LS_KEY } from "../logic/storageKeys.js";
import { useSpecialModeSettings } from "../logic/settings.js";
import { PemRoundRow, PemBoard } from "../series/hud/PemBreakdown.jsx";
import { PbsRow, PbsBoard, PbsSets } from "../series/hud/PbsHud.jsx";
import { SwcRow, SwcBoard, SwcSets } from "../series/hud/SwcHud.jsx";
import { EwcRow, EwcBoard, EwcSets } from "../series/hud/EwcHud.jsx";
import { PgxRow, PgxBoard, PgxSets } from "../series/hud/PgxHud.jsx";
import { CstRow, CstBoard, CstSets } from "../series/hud/CstHud.jsx";
import { FaceoffRow, FaceoffBoard, FaceoffSets } from "../series/hud/FaceoffHud.jsx";
import { LotusRow, LotusBoard, LotusSets, LotusErTrack } from "../series/hud/LotusHud.jsx";
import { kitHudOf } from "../series/hud/kitHuds.js";
import { NightfallRow, NightfallBoard, NightfallSets, NightfallErTrack } from "../series/hud/NightfallHud.jsx";
import { NorthlightRow, NorthlightBoard, NorthlightSets, NorthlightErTrack } from "../series/hud/NorthlightHud.jsx";
import { EssRow, EssBoard, EssSets } from "../series/hud/EssHud.jsx";
import { ErTrack as HudErTrack } from "../series/hud/er/ErTrack.jsx";
import { PemSetChips, PemDivider } from "../series/hud/PemParts.jsx";
import hudCss from "../series/hud/PemHud.module.css";
import { SkylinePlate, SkylineFloorFrame } from "../series/hud/SkylinesHud.jsx";
import skyCss from "../series/hud/Skylines.module.css";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";

const ROUNDS_DELAY_MS = 340;
const ROUND_ROOM = <div className={css.breakdown_wait} aria-hidden="true" />;

const rootFontSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

const readStoredFullModalHeight = () => {
    try {
        const rem = Number(localStorage.getItem(BREAKDOWN_FULL_HEIGHT_LS_KEY));
        return rem > 0 ? rem * rootFontSize() : 300;
    } catch {
        return 300;
    }
};

const storeFullModalHeight = (height) => {
    try {
        localStorage.setItem(BREAKDOWN_FULL_HEIGHT_LS_KEY, String(height / rootFontSize()));
    } catch {
        /* ignore */
    }
};
import { BestOfBadge } from "./BestOfBadge.jsx";
import { SetPicker } from "./SeriesBadges.jsx";

const createActiveSectionStore = () => {
    let value = null;
    const listeners = new Set();
    return {
        get: () => value,
        set: (next) => {
            if (next === value) return;
            value = next;
            listeners.forEach((listener) => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
};

const useActiveSection = (store) => useSyncExternalStore(store.subscribe, store.get);

const ActiveSectionConsumer = ({ store, children }) => children(useActiveSection(store));

const BreakdownNav = ({ sections, store, onSelect }) => {
    const activeSection = useActiveSection(store);
    const navRef = useRef(null);
    const [indicator, setIndicator] = useState({ top: 0, height: 0 });

    const updateIndicator = useCallback(() => {
        if (!navRef.current) return;

        const active = navRef.current.querySelector(
            "[data-breakdown-active='true']"
        );

        if (!active) {
            setIndicator({
                top: 0,
                height: 0,
            });
            return;
        }

        const rect = active.getBoundingClientRect();
        const parent = navRef.current.getBoundingClientRect();

        setIndicator({
            top: rect.top - parent.top,
            height: rect.height,
        });
    }, []);

    useLayoutEffect(() => {
        requestAnimationFrame(updateIndicator);
    }, [activeSection, sections, updateIndicator]);

    useEffect(() => {
        window.addEventListener("resize", updateIndicator);
        return () => window.removeEventListener("resize", updateIndicator);
    }, [updateIndicator]);

    return (
        <div
            ref={navRef}
            className={css.infoNavigation}
        >
            {sections.map((section) => (
                <button
                    key={section.id}
                    data-breakdown-active={activeSection === section.id}
                    type="button"
                    onClick={() => onSelect(section.id)}
                    className={`${css.resultsNavigationButton} ${activeSection === section.id
                        ? css.resultsNavigationButtonActive
                        : ""
                        }`}
                >
                    {section.label}
                </button>
            ))}
            <NavMarker top={indicator.top} height={indicator.height} />
        </div>
    );
};

export const SetBreakdownOverlay = ({
    sets,
    index,
    onIndexChange,
    onClose,
    leftTeam,
    rightTeam,
    bestOf,
    stageLabel,
    matchTitle,
    matchNumber,
    isPlayoffs = false,
    pointLabelText = "MATCH POINT!!!",
    hud = "official",
    official = null,
    skyline = null,
    pickemBonuses = [],
    pickIsRight = false,
}) => {
    const isBroadcast = hud === "pem" || hud === "gpl" || hud === "pbs" || hud === "pgx" || hud === "cst" || hud === "ess" || hud === "gcc" || hud === "swc" || hud === "ewc" || hud === "faceoff" || hud === "lotus" || hud === "nightfall" || hud === "northlight" || !!kitHudOf(hud);
    const kitHud = kitHudOf(hud, official);
    const hudTheme = hudCss[`theme_${official === "pem" ? "pem_official" : hud === "lotus" && official !== "lotus" ? "koi" : hud}`] ?? "";
    const ScoreRow = kitHud ? kitHud.Row : hud === "ess" ? EssRow : hud === "faceoff" ? FaceoffRow : hud === "lotus" ? LotusRow : hud === "nightfall" ? NightfallRow : hud === "northlight" ? NorthlightRow : hud === "cst" ? CstRow : hud === "pgx" ? PgxRow : hud === "pbs" ? PbsRow : hud === "swc" ? SwcRow : hud === "ewc" ? EwcRow : isBroadcast ? PemRoundRow : BreakdownScoreRow;
    const ModalBoard = kitHud ? kitHud.Board : hud === "ess" ? EssBoard : hud === "faceoff" ? FaceoffBoard : hud === "lotus" ? LotusBoard : hud === "nightfall" ? NightfallBoard : hud === "northlight" ? NorthlightBoard : hud === "cst" ? CstBoard : hud === "pgx" ? PgxBoard : hud === "pbs" ? PbsBoard : hud === "swc" ? SwcBoard : hud === "ewc" ? EwcBoard : isBroadcast ? PemBoard : BreakdownModalScoreboard;
    const conditionHud = hud === "lotus" && official === "lotus" ? "bloom" : hud === "swc" && official === "stormdraft" ? "swc_off" : hud === "faceoff" && official === "faceoff" ? "faceoff_off" : hud === "pgx" && official === "pgx" ? "pgx_off" : hud;
    const Divider = isBroadcast ? PemDivider : BreakdownDivider;
    const ErTrack = kitHud ? kitHud.ErTrack : hud === "nightfall" ? NightfallErTrack : hud === "northlight" ? NorthlightErTrack : hud === "lotus" ? LotusErTrack : isBroadcast ? HudErTrack : ExtendedRoundsTrack;
    const BroadcastSets = kitHud ? kitHud.Sets : hud === "ess" ? EssSets : hud === "faceoff" ? FaceoffSets : hud === "lotus" ? LotusSets : hud === "nightfall" ? NightfallSets : hud === "northlight" ? NorthlightSets : hud === "cst" ? CstSets : hud === "pgx" ? PgxSets : hud === "pbs" ? PbsSets : hud === "swc" ? SwcSets : hud === "ewc" ? EwcSets : PemSetChips;
    const isBo1 = bestOf === 1;
    const isSkylines = hud === "skylines" && !!skyline;
    const skylineRow = (lit, row) =>
        isSkylines ? (
            <div className={`${skyCss.host} ${skyCss.row_host}`}>
                <SkylineFloorFrame seriesState={skyline} className={`${skyCss.frame_row} ${lit ? "" : skyCss.frame_unlit}`} />
                {row}
            </div>
        ) : row;
    const entry = sets?.[index] ?? null;

    const scrollRef = useRef(null);
    const lenisRef = useRef(null);
    const contentRef = useRef(null);
    const sectionRefs = useRef({});
    const modalRef = useRef(null);
    const [activeSectionStore] = useState(createActiveSectionStore);
    const [watchRow] = useState(createRowWatch);
    useCoveredPageRest(scrollRef, useIsPresent());
    const [fullModalHeight, setFullModalHeight] = useState(readStoredFullModalHeight);
    const { smoothScroll } = useSpecialModeSettings();
    const smoothScrollRef = useRef(smoothScroll);

    useEffect(() => {
        smoothScrollRef.current = smoothScroll;
        if (lenisRef.current) lenisRef.current.options.smoothWheel = smoothScroll;
    }, [smoothScroll]);

    useEffect(() => {
        return lockPageScroll();
    }, []);

    useLayoutEffect(() => {
        const content = contentRef.current;
        if (!content) return undefined;
        content.style.transition = "none";
        const id = setTimeout(() => {
            content.style.transition = "";
        }, 700);
        return () => clearTimeout(id);
    }, []);

    useLayoutEffect(() => {
        const content = contentRef.current;
        const row = content?.querySelector("[data-round-key]");
        if (row) content.style.setProperty("--round-room", `${row.offsetHeight + parseFloat(getComputedStyle(row).marginTop)}px`);
    }, []);

    useEffect(() => {
        if (!scrollRef.current || !contentRef.current) return;

        const lenis = new Lenis({
            wrapper: scrollRef.current,
            content: contentRef.current,
            duration: 1.8,
            smoothWheel: smoothScrollRef.current,
        });

        lenisRef.current = lenis;

        let rafId;

        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };

        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    const compact = useCompact();
    const room = useSceneRoom();
    const short = compact && room.height < 640;
    const boardZoom = compact ? Math.min(short ? 0.7 : 1, room.width / 668) : 1;
    const [isBoardHidden, setIsModalHidden] = useState(() => {
        try {
            return localStorage.getItem(BREAKDOWN_HIDDEN_LS_KEY) === "1";
        } catch {
            return false;
        }
    });

    const isModalHidden = isBoardHidden || short;

    const toggleModalHidden = () => {
        setIsModalHidden((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(BREAKDOWN_HIDDEN_LS_KEY, next ? "1" : "0");
            } catch {
                /* ignore */
            }
            return next;
        });
    };

    const plan = useMemo(() => {
        if (!entry) return null;

        const log = Array.isArray(entry.roundLog) ? entry.roundLog : [];

        const firstHalf = log.filter((r) => r.part === "firstHalf");
        const secondHalf = log.filter((r) => r.part === "secondHalf");

        const otMap = new Map();
        log
            .filter((r) => typeof r.part === "string" && r.part.startsWith("ot"))
            .forEach((r) => {
                const block = r.overtimeBlock ?? Number(String(r.part).slice(2));
                if (!otMap.has(block)) otMap.set(block, []);
                otMap.get(block).push(r);
            });

        const overtimes = [...otMap.entries()]
            .sort((a, b) => a[0] - b[0])
            .map(([block, rounds]) => ({ block, rounds }));

        const extendedRounds = entry.extendedRounds ?? {
            firstHalf: null,
            secondHalf: null,
            overtimes: [],
        };

        const extWinners = buildExtendedRoundWinnerList(extendedRounds).filter(
            (x) => x.winner
        );

        const isATie = entry.wins === entry.losses;
        const isTrueTie = !!entry.tie;
        const hasExtended = isATie && !isTrueTie && extWinners.length > 0;
        const penalties = extendedRounds.penalties ?? null;

        let extLeft = 0;
        let extRight = 0;
        extWinners.forEach((w) => {
            if (w.winner === "left") extLeft += 1;
            else extRight += 1;
        });

        const tieDecidedBy = isATie && !isTrueTie
            ? penalties
                ? "penalties"
                : extWinners.length
                    ? "extended"
                    : null
            : null;

        const tieLeftScore = penalties ? (penalties.leftScore ?? 0) : extLeft;
        const tieRightScore = penalties ? (penalties.rightScore ?? 0) : extRight;

        const sections = [];
        if (firstHalf.length) sections.push({ id: "firstHalf", label: "1st Half" });
        if (secondHalf.length) sections.push({ id: "secondHalf", label: "2nd Half" });
        overtimes.forEach(({ block }) =>
            sections.push({
                id: `ot${block}`,
                label: BREAKDOWN_OT_SHORT[block] ?? `${block}x OT`,
            })
        );
        if (hasExtended) sections.push({ id: "extended", label: "Extended Rounds" });
        if (penalties) sections.push({ id: "penalties", label: "Pens" });

        const lastLogged = log.length ? log[log.length - 1] : null;
        const extDetails = hasExtended ? buildExtendedRoundDetails(extendedRounds, log) : null;

        return {
            edge: getRoundEdge(log[0]),
            extDetails,
            firstHalf,
            secondHalf,
            overtimes,
            extWinners,
            hasExtended,
            penalties,
            sections,
            lastLogged,
            isATie,
            tieDecidedBy,
            tieLeftScore,
            tieRightScore,
        };
    }, [entry]);

    const totalRounds = plan
        ? plan.firstHalf.length + plan.secondHalf.length + plan.overtimes.reduce((sum, ot) => sum + ot.rounds.length, 0)
        : 0;
    const gate = useMemo(() => createRoundGate(firstRoundsFor(readStoredFullModalHeight()), index), [index]);

    useEffect(() => {
        const timer = setTimeout(() => gate.start(totalRounds + 2), ROUNDS_DELAY_MS);
        return () => {
            clearTimeout(timer);
            gate.stop();
        };
    }, [gate, totalRounds]);

    const setsWonByLeft = useMemo(
        () =>
            (sets ?? [])
                .slice(0, index + 1)
                .filter((s) => s.won).length,
        [sets, index]
    );

    const setLinesTotal = Math.max(1, Math.ceil(bestOf / 2));
    const setsToWin = Math.max(1, Math.ceil(bestOf / 2));
    const leftSetsAfter = setsWonByLeft;
    const rightSetsAfter = (sets ?? []).slice(0, index + 1).filter((s) => !s.won && !s.tie).length;

    const setsWonByLeftBefore = useMemo(
        () => (sets ?? []).slice(0, index).filter((s) => s.won).length,
        [sets, index]
    );
    const setsWonByRightBefore = Math.max(0, index - setsWonByLeftBefore);

    useLayoutEffect(() => {
        const node = modalRef.current;
        if (!node) return;

        const measure = () => {
            const height = node.offsetHeight || 300;

            if (compact) {
                setFullModalHeight(Math.round(height * boardZoom));
                return;
            }

            if (!isModalHidden) {
                setFullModalHeight(height);
                storeFullModalHeight(height);
            } else {
                setFullModalHeight(readStoredFullModalHeight());
            }
        };

        measure();

        const id = setTimeout(measure, 0);

        window.addEventListener("resize", measure);

        return () => {
            clearTimeout(id);
            window.removeEventListener("resize", measure);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [index, entry, compact, boardZoom, compact && isModalHidden]);

    const topOf = useCallback(
        (node) => {
            const container = scrollRef.current;
            return compact ? node.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop : node.offsetTop;
        },
        [compact]
    );

    const updateActiveSection = useCallback(() => {
        const container = scrollRef.current;
        if (!container || !plan) return;

        let current = plan.sections[0]?.id ?? null;
        const threshold = fullModalHeight + 100;

        plan.sections.forEach((section) => {
            const node = sectionRefs.current[section.id];
            if (!node) return;
            if (topOf(node) - container.scrollTop <= threshold) {
                current = section.id;
            }
        });

        activeSectionStore.set(current);
    }, [plan, fullModalHeight, activeSectionStore, topOf]);

    useEffect(() => {
        requestAnimationFrame(() => updateActiveSection());
    }, [updateActiveSection]);

    const totalPickemPoints = useMemo(() => {
        let leftSets = 0;
        let rightSets = 0;
        let points = 0;

        for (let i = 0; i <= index; i++) {
            const set = sets[i];

            if (set.tie || !!set.won === pickIsRight) continue;

            if (set.winner === "left") {
                leftSets++;
            } else {
                rightSets++;
            }

            const clinched =
                leftSets === setsToWin ||
                rightSets === setsToWin;

            points += clinched ? 1 : 2;
        }

        return points;
    }, [sets, index, setsToWin, pickIsRight]);

    const scrollToSection = (id) => {
        const container = scrollRef.current;
        flushSync(() => gate.finish());
        lenisRef.current?.resize();
        const node = sectionRefs.current[id];
        if (!container || !node) return;
        lenisRef.current?.scrollTo(
            Math.max(0, topOf(node) - fullModalHeight - 60), {
            duration: 1.8,
            easing: (t) =>
                t < 0.5
                    ? 4 * t * t * t
                    : 1 - Math.pow(-2 * t + 2, 3) / 2,
        }
        );
    };

    const scrollToRound = (round) => {
        const node = contentRef.current?.querySelector(`[data-round-key="${round.roundKey}"]`);
        if (!node) return;
        lenisRef.current?.scrollTo(
            Math.max(0, topOf(node) - fullModalHeight - 120), {
            duration: 1.8,
            easing: (t) =>
                t < 0.5
                    ? 4 * t * t * t
                    : 1 - Math.pow(-2 * t + 2, 3) / 2,
        }
        );
        node.classList.remove(css.ert_round_flash);
        setTimeout(() => node.classList.add(css.ert_round_flash), 1500);
    };

    const scrollToExtendedCard = (roundKey) => {
        const node = contentRef.current?.querySelector(`[data-ext-round-key="${roundKey}"]`);
        if (!node) return;
        let top = 0;
        if (compact) top = topOf(node);
        else for (let el = node; el && el !== scrollRef.current; el = el.offsetParent) top += el.offsetTop;
        lenisRef.current?.scrollTo(
            Math.max(0, top - fullModalHeight - 160), {
            duration: 1.8,
            easing: (t) =>
                t < 0.5
                    ? 4 * t * t * t
                    : 1 - Math.pow(-2 * t + 2, 3) / 2,
        }
        );
        node.classList.remove(css.ert_card_flash);
        node.removeAttribute("data-flash");
        setTimeout(() => {
            node.classList.add(css.ert_card_flash);
            node.setAttribute("data-flash", "");
        }, 1500);
    };

    if (!entry || !plan) return null;

    const edgeProps = kitHud && plan.edge ? { edge: plan.edge } : {};
    const won = !!entry.won;
    const isTieSet = !!entry.tie;
    const pickWon = !isTieSet && won !== pickIsRight;
    const tieDecided = !!plan.tieDecidedBy;

    const isClinchingSet =
        (won && leftSetsAfter === setsToWin) ||
        (!won && rightSetsAfter === setsToWin);

    const isFinalSet = index === (sets?.length ?? 0) - 1;

    const roundsPlayed = entry.headStart ? "UF" : (entry.wins ?? 0) + (entry.losses ?? 0);
    const roundsLabel = entry.headStart
        ? "Advantage"
        : roundsPlayed === 1
            ? "Round"
            : "Rounds";

    const penaltyView = plan.penalties
        ? (() => {
            const leftResults = plan.penalties.leftResults ?? [];
            const rightResults = plan.penalties.rightResults ?? [];
            const completedSuddenDeathPairs = Math.min(
                Math.max(0, leftResults.length - 5),
                Math.max(0, rightResults.length - 5)
            );

            return {
                leftResults,
                rightResults,
                attemptsToDisplay:
                    PENALTY_DISPLAY_CIRCLES + completedSuddenDeathPairs,
                resolved: plan.penalties.penaltyResolved ?? true,
            };
        })()
        : null;

    const loserSideOpacity = (loserSetsBefore) =>
        loserSetsBefore + 1 >= setsToWin ? 0.4 : 0.7;

    const decisiveOpacities = (leftWins) => {
        if (leftWins) {
            return { leftOpacity: 1, rightOpacity: loserSideOpacity(setsWonByRightBefore) };
        }
        return { leftOpacity: loserSideOpacity(setsWonByLeftBefore), rightOpacity: 1 };
    };

    const renderRound = (round, key, ordinal) => {
        const isDecisive =
            !tieDecided &&
            plan.lastLogged &&
            round.key === plan.lastLogged.key;

        const isFinalSet = index === (sets?.length ?? 0) - 1;

        const isMatchDecidingRound =
            isFinalSet &&
            isDecisive &&
            !plan.hasExtended &&
            !plan.penalties;

        const isLastRoundOfSet =
            !!plan.lastLogged && round.key === plan.lastLogged.key;

        const threshold = 12 + 3 * (round.overtimeBlock ?? 0);
        const leftAtPoint =
            round.scoreLeft === threshold && round.scoreRight < threshold;
        const rightAtPoint =
            round.scoreRight === threshold && round.scoreLeft < threshold;

        const leftLabel = leftAtPoint
            ? setsWonByLeftBefore === setsToWin - 1
                ? pointLabelText
                : "Set point!"
            : "";
        const rightLabel = rightAtPoint
            ? setsWonByRightBefore === setsToWin - 1
                ? pointLabelText
                : "Set point!"
            : "";

        const opacities = isDecisive && !isTieSet
            ? decisiveOpacities(!!won)
            : { leftOpacity: 1, rightOpacity: 1 };

        return (
            <DeferredRound key={key} gate={gate} order={ordinal} room={ROUND_ROOM}>
            <div ref={watchRow} data-late={gate.isLate(ordinal) ? "" : undefined} data-round-key={round.key} className={css.breakdown_round} style={isBroadcast ? { maxWidth: kitHud ? kitHud.rowWidth : hud === "pbs" ? "620px" : hud === "swc" ? "780px" : hud === "ewc" ? "800px" : hud === "cst" ? "900px" : hud === "faceoff" ? "930px" : hud === "lotus" || hud === "nightfall" || hud === "northlight" ? "940px" : hud === "ess" ? "740px" : "812px", padding: "14px 0" } : undefined}>
                {isBroadcast && hud !== "northlight" ? <RoundCondition hud={conditionHud} code={round.cond} raised={{ left: /point/i.test(leftLabel), right: /point/i.test(rightLabel) }} /> : null}
                {skylineRow(isDecisive, <ScoreRow
                    official={official}
                    {...(isSkylines && compact ? { nameLayout: "top" } : {})}
                    leftTeam={leftTeam}
                    rightTeam={rightTeam}
                    leftScore={round.scoreLeft}
                    rightScore={round.scoreRight}
                    squaresTotal={round.squares}
                    leftSquares={round.miniLeft}
                    rightSquares={round.miniRight}
                    setLinesTotal={isDecisive ? setLinesTotal : 0}
                    leftSets={leftSetsAfter}
                    rightSets={rightSetsAfter}
                    leftGlow={isDecisive && won && !isTieSet}
                    rightGlow={isDecisive && !won && !isTieSet}
                    isPlayoffs={isPlayoffs}
                    leftLabel={leftLabel}
                    rightLabel={rightLabel}
                    roundNumber={round.roundNumber}
                    winnerSide={round.winner}
                    trail={entry.roundLog}
                    extended={round.squares === 10 ? { onClick: plan.hasExtended ? () => scrollToExtendedCard(round.key) : null } : null}
                    tag={round.squares === 10 ? (
                        plan.hasExtended ? (
                            <button
                                type="button"
                                className={css.breakdown_er_tag}
                                onClick={() => scrollToExtendedCard(round.key)}
                                title="Show this round in the Extended Rounds"
                            >
                                Extended Round
                            </button>
                        ) : (
                            <span className={css.breakdown_er_tag}>Extended Round</span>
                        )
                    ) : null}
                    streakTheme={hud}
                    condition={round.cond}
                    leftMomentumStreak={!isLastRoundOfSet && round.momentumSide === "left" ? round.momentumValue : null}
                    rightMomentumStreak={!isLastRoundOfSet && round.momentumSide === "right" ? round.momentumValue : null}
                    ggBanner={
                        isMatchDecidingRound
                            ? isTieSet ? { tie: true } : { team: won ? leftTeam : rightTeam }
                            : null
                    }
                    {...edgeProps}
                    {...opacities}
                />)}

                <MiniRoundTimeline minis={round.minis} leftTeam={leftTeam} rightTeam={rightTeam} edge={getRoundEdge(round)} hud={hud} />
            </div>
            </DeferredRound>
        );
    };

    const setChips = (sets ?? []).map((s, i) => {
        const ext = s.extendedRounds;
        const pens = ext?.penalties ?? null;
        let extra = null;
        if (pens) {
            extra = { label: "P", title: "Penalties", left: pens.leftScore ?? 0, right: pens.rightScore ?? 0 };
        } else if (ext && s.wins === s.losses && !s.tie) {
            const winners = buildExtendedRoundWinnerList(ext).filter((x) => x.winner);
            if (winners.length) {
                const left = winners.filter((x) => x.winner === "left").length;
                extra = { label: "ER", title: "Extended Rounds", left, right: winners.length - left };
            }
        }
        return {
            set: i + 1,
            result: { leftScore: s.wins, rightScore: s.losses, extra, headStart: !!s.headStart },
            winnerColor: s.tie ? null : s.won ? leftTeam?.color : rightTeam?.color,
            winnerSide: s.tie ? null : s.won ? "left" : "right",
        };
    });

    const pickemPoints = pickWon ? (isClinchingSet ? 1 : 2) : 0;

    const handleSetSwitched = () => {
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        requestAnimationFrame(() => updateActiveSection());
    };

    const clinchIndex = (() => {
        let left = 0;
        let right = 0;
        for (let i = 0; i < sets.length; i++) {
            if (!sets[i]?.won && sets[i]?.tie) continue;
            if (sets[i]?.won) left++;
            else right++;
            if (left === setsToWin || right === setsToWin) return i;
        }
        return -1;
    })();
    const isLastSet = clinchIndex >= 0 ? index === clinchIndex : index === sets.length - 1;
    const bonusPoints = isLastSet ? pickemBonuses.reduce((sum, bonus) => sum + (bonus.points || 0), 0) : 0;
    const shownTotal = totalPickemPoints + bonusPoints;
    const totalTitle = [
        !pickWon && totalPickemPoints > 0 ? "Your pick took some sets, but not the series" : null,
        bonusPoints > 0 ? `Includes +${bonusPoints} from your skills` : null,
    ].filter(Boolean).join(". ") || undefined;

    const totalPill = isClinchingSet && (!isBo1 || bonusPoints > 0) ? (
        <span
            className={`${css.breakdown_pickem_pill} ${pickWon ? css.breakdown_pickem_pill_total : shownTotal > 0 ? css.breakdown_pickem_pill_partial : css.breakdown_pickem_pill_loss}`}
            title={totalTitle}
        >
            {!pickWon ? (shownTotal > 0 ? <FaCircleHalfStroke /> : <FaXmark />) : null}
            Total +{shownTotal}
        </span>
    ) : null;

    const bonusRow = isLastSet && pickemBonuses.length ? (
        <span className={pcss.bonus_row}>
            <PickBonusBadges bonuses={pickemBonuses} />
        </span>
    ) : null;

    const renderPickemPills = (full = false) => (
        <AnimatePresence mode="wait" initial={false}>
            <motion.span
                key={`pickem-${index}`}
                className={full ? css.breakdown_pickem_spread : css.breakdown_pickem_row}
                style={full && bonusRow ? { alignItems: "flex-end" } : undefined}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
            >
                {totalPill ?? (full ? <span /> : null)}
                <span className={pcss.pickem_stack}>
                    {bonusRow}
                    <span className={`${css.breakdown_pickem_pill} ${pickWon ? css.breakdown_pickem_pill_win : css.breakdown_pickem_pill_loss}`}>
                        {pickWon ? <FaCheck /> : <FaXmark />}
                        +{pickemPoints} Pick&apos;em point{pickemPoints !== 1 ? "s" : ""}
                    </span>
                </span>
            </motion.span>
        </AnimatePresence>
    );

    const tieLabel = plan.tieDecidedBy === "penalties" ? "Penalties" : "Extended Rounds";
    const tieTone = (own, other) => (own > other ? css.set_chip_win : own < other ? css.set_chip_loss : "");

    return (
        <PickSideContext.Provider value={`${pickIsRight ? "right" : "left"}:${pickLookOf(hud, official)}:log`}>
            <motion.div
                ref={scrollRef}
                data-breakdown-scroll=""
                className={`${css.breakdown_scroll} ${hudTheme}`}
                onScroll={updateActiveSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                    position: "fixed",
                    inset: 0,
                    background: "#ffffff",
                    overflowY: "auto",
                    zIndex: 80,
                }}
            >
                {plan.sections.length > 1 && (!compact || short) && (
                    <BreakdownNav
                        sections={plan.sections}
                        store={activeSectionStore}
                        onSelect={scrollToSection}
                    />
                )}

                <div
                    ref={contentRef}
                    style={{
                        paddingTop: `${fullModalHeight + 60}px`,
                        paddingBottom: "80px",
                        textAlign: "center",
                    }}
                >
                    <AnimatePresence mode="wait" initial={false} onExitComplete={handleSetSwitched}>
                        <motion.div
                            key={`set-${index}`}
                            initial={{ opacity: 0, y: 28 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.32, ease: "easeInOut" }}
                            style={{ transition: "none" }}
                        >
                            <FitDown>
                            <div className={css.breakdown_rounds} style={compact && !isBroadcast ? { minWidth: isSkylines ? "760px" : "710px" } : undefined}>
                            {entry.headStart ? (
                                <div>
                                    <Divider to={entry.headStartLabel ?? "Advantage"} first />
                                    <p
                                        className={css.info_text}
                                        style={{ fontSize: "15px", color: "#555", fontWeight: 600, margin: "18px auto 0", maxWidth: "620px" }}
                                    >
                                        <span style={{ color: (won ? leftTeam : rightTeam)?.color, fontWeight: 900 }}>
                                            Team {(won ? leftTeam : rightTeam)?.name}
                                        </span>
                                        {" "}won the Upper Final, so this set was counted for them automatically, before the first round of the Grand Final.
                                    </p>
                                    <div style={{ marginTop: "34px", display: "flex", justifyContent: "center", transition: "none" }}>
                                        <ModalBoard
                                            official={official}
                                            leftTeam={leftTeam}
                                            rightTeam={rightTeam}
                                            leftScore={entry.wins}
                                            rightScore={entry.losses}
                                            isPlayoffs={isPlayoffs}
                                            centerMinWidth={170}
                                            animated={false}
                                            setLinesTotal={setLinesTotal}
                                            leftSets={leftSetsAfter}
                                            rightSets={rightSetsAfter}
                                            leftGlow={won}
                                            rightGlow={!won}
                                            roundsPlayed="UF"
                                            roundsLabel="Advantage"
                                            roundsLine="Advantage"
                                            {...decisiveOpacities(won)}
                                        />
                                    </div>
                                </div>
                            ) : null}

                            {plan.firstHalf.length > 0 && (
                                <div ref={(node) => { sectionRefs.current.firstHalf = node; }}>
                                    <Divider to="First Half" first />
                                    {plan.firstHalf.map((round, i) => renderRound(round, `s${index}-fh-${i}`, i))}
                                </div>
                            )}

                            {plan.secondHalf.length > 0 && (
                                <div ref={(node) => { sectionRefs.current.secondHalf = node; }}>
                                    <Divider from="First Half" to="Second Half" />
                                    {plan.secondHalf.map((round, i) => renderRound(round, `s${index}-sh-${i}`, plan.firstHalf.length + i))}
                                </div>
                            )}

                            {plan.overtimes.map(({ block, rounds }, i) => {
                                const previousLabel =
                                    i === 0
                                        ? "Second Half"
                                        : BREAKDOWN_OT_NAMES[plan.overtimes[i - 1].block] ??
                                        `${plan.overtimes[i - 1].block}x Overtime`;

                                const label = BREAKDOWN_OT_NAMES[block] ?? `${block}x Overtime`;
                                const offset = plan.firstHalf.length + plan.secondHalf.length
                                    + plan.overtimes.slice(0, i).reduce((sum, ot) => sum + ot.rounds.length, 0);

                                return (
                                    <div
                                        key={`ot-${block}`}
                                        ref={(node) => { sectionRefs.current[`ot${block}`] = node; }}
                                    >
                                        <Divider from={previousLabel} to={label} section="overtime" level={block} />
                                        {rounds.map((round, j) => renderRound(round, `s${index}-ot-${block}-${j}`, offset + j))}
                                    </div>
                                );
                            })}

                            {plan.hasExtended && plan.extDetails && (
                                <DeferredRound gate={gate} order={totalRounds}>
                                <div ref={(node) => { sectionRefs.current.extended = node; }}>
                                    <Divider
                                        from={
                                            plan.overtimes.length
                                                ? BREAKDOWN_OT_NAMES[
                                                plan.overtimes[plan.overtimes.length - 1].block
                                                ] ?? "Overtime"
                                                : "Second Half"
                                        }
                                        to="Extended Rounds"
                                        section="extended"
                                    />

                                    {(() => {
                                        const { rounds, clinchIndex, left, right } = plan.extDetails;
                                        const extDecisive = plan.tieDecidedBy === "extended";
                                        const isMatchDecidingExtendedRound = isFinalSet && extDecisive;
                                        const winnerTeam = left > right ? leftTeam : rightTeam;
                                        const clinchRound = clinchIndex !== null ? rounds[clinchIndex] : null;

                                        return (
                                            <div style={{ marginTop: "18px" }}>
                                                <p
                                                    className={css.info_text}
                                                    style={{ fontSize: "15px", color: "#555", fontWeight: 600, margin: "0 auto 4px", maxWidth: "620px" }}
                                                >
                                                    Still {entry.wins}:{entry.losses} after Quadruple Overtime, so every Extended Round winner was compared.
                                                    {rounds.some((r) => r.roundKey) ? " Click a card to jump to that round." : ""}
                                                </p>

                                                <ErTrack
                                                    {...(ErTrack === HudErTrack ? { hud, official, setNumber: entry.set ?? index + 1, matchOver: isMatchDecidingExtendedRound } : null)}
                                                    rounds={rounds}
                                                    clinchIndex={clinchIndex}
                                                    decidedWinner={extDecisive ? (left > right ? "left" : "right") : null}
                                                    leftTeam={leftTeam}
                                                    rightTeam={rightTeam}
                                                    showRoundNumbers
                                                    animate={false}
                                                    onTileClick={scrollToRound}
                                                />

                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "center",
                                                        gap: "2px",
                                                        marginTop: "26px",
                                                    }}
                                                >
                                                    <span
                                                        className={css.info_text}
                                                        style={{ fontSize: "15px", color: "#555", fontWeight: 600 }}
                                                    >
                                                        {extDecisive ? (
                                                            <>
                                                                <span style={{ color: winnerTeam?.color, fontWeight: 900 }}>
                                                                    Team {winnerTeam?.name}
                                                                </span>
                                                                {" "}won the Extended Rounds {Math.max(left, right)}:{Math.min(left, right)}
                                                                {clinchRound ? `, clinched in the ${clinchRound.title}` : ""}
                                                            </>
                                                        ) : (
                                                            <>{left}:{right}, tied again, so Penalties had to decide it</>
                                                        )}
                                                    </span>

                                                    <div style={{ marginTop: "34px", transition: "none" }}>
                                                    <ModalBoard
                        official={official}
                                                        leftTeam={leftTeam}
                                                        rightTeam={rightTeam}
                                                        leftScore={left}
                                                        rightScore={right}
                                                        isPlayoffs={isPlayoffs}
                                                        centerMinWidth={170}
                                                        animated={false}
                                                        setLinesTotal={extDecisive ? setLinesTotal : 0}
                                                        leftSets={leftSetsAfter}
                                                        rightSets={rightSetsAfter}
                                                        leftGlow={extDecisive && won}
                                                        rightGlow={extDecisive && !won}
                                                        ggBanner={
                                                            isMatchDecidingExtendedRound
                                                                ? { team: won ? leftTeam : rightTeam }
                                                                : null
                                                        }
                                                        {...edgeProps}
                                                        {...(extDecisive
                                                            ? decisiveOpacities(!!won)
                                                            : { leftOpacity: 1, rightOpacity: 1 })}
                                                    />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                                </DeferredRound>
                            )}

                            {plan.penalties && (
                                <DeferredRound gate={gate} order={totalRounds + 1}>
                                <div ref={(node) => { sectionRefs.current.penalties = node; }}>
                                    <Divider
                                        from="Extended Rounds"
                                        to="Penalties"
                                        section="penalties"
                                    />

                                    {(() => {
                                        const leftScore = plan.penalties.leftScore ?? 0;
                                        const rightScore = plan.penalties.rightScore ?? 0;
                                        const leftWon = leftScore > rightScore;

                                        return (
                                            <div style={{ marginTop: "14px" }}>
                                                <ScoreRow
                    official={official}
                                                    leftTeam={leftTeam}
                                                    rightTeam={rightTeam}
                                                    leftScore={leftScore}
                                                    rightScore={rightScore}
                                                    isPlayoffs={isPlayoffs}
                                                    penalties={penaltyView}
                                                    setLinesTotal={setLinesTotal}
                                                    leftSets={leftSetsAfter}
                                                    rightSets={rightSetsAfter}
                                                    leftGlow={leftWon}
                                                    rightGlow={!leftWon}
                                                    ggBanner={
                                                        isFinalSet
                                                            ? { team: leftWon ? leftTeam : rightTeam }
                                                            : null
                                                    }
                                                    {...decisiveOpacities(leftWon)}
                                                />
                                            </div>
                                        );
                                    })()}
                                </div>
                                </DeferredRound>
                            )}
                            </div>
                            </FitDown>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
            <motion.div
                ref={modalRef}
                data-set-breakdown=""
                data-chip-base=""
                data-won={pickWon || undefined}
                className={`${css.breakdown_modal} ${hudTheme}`}
                initial={{ opacity: 0, y: -120 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -100 }}
                transition={{ type: "spring", stiffness: 240, damping: 22, duration: 3 }}
                onClick={(e) => e.stopPropagation()}
                style={{
                    zoom: compact ? boardZoom : undefined,
                    padding: isModalHidden ? "14px 40px 12px" : "18px 40px 16px",
                    borderColor: pickWon ? "#2e7d32" : "#7d2e2e",
                    "--fade": isModalHidden ? "170px" : "260px",
                }}
            >
                <MatchSurface win={isTieSet ? "tie" : won ? "left" : "right"} />
                <div className={css.breakdown_modal_mark}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={pickWon ? "won" : "lost"}
                            initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.6, rotate: 90 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            style={{ display: "grid", placeItems: "center", transition: "none" }}
                        >
                            <FaCircle size={32} color={pickWon ? "#37b737" : "#be3939"} style={{ gridArea: "1 / 1" }} />
                            {pickWon
                                ? <FaCheck size={20} color="#ffffff" style={{ gridArea: "1 / 1" }} />
                                : <FaXmark size={20} color="#ffffff" style={{ gridArea: "1 / 1" }} />}
                        </motion.span>
                    </AnimatePresence>
                </div>

                <AnimatePresence initial={false}>
                    {!isModalHidden && (
                        <motion.div
                            key="breakdown-modal-header"
                            className={css.breakdown_modal_top}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: "easeInOut" }}
                            style={{ width: "100%", overflow: "hidden", display: "flex", justifyContent: "center", transition: "none" }}
                        >
                            <div className={css.breakdown_modal_header}>
                                <MatchTitle
                                    caption={stageLabel}
                                    title={matchTitle}
                                    number={matchNumber}
                                    result={pickWon ? "win" : "loss"}
                                    plate={isSkylines ? <SkylinePlate seriesState={skyline} size={30} className={skyCss.dmb_plate} /> : null}
                                />
                                <BestOfBadge bestOf={bestOf} size={16} style={{ marginTop: 2 }} />
                                {renderPickemPills(true)}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {!isBo1 && isBroadcast && (
                    <div style={{ marginTop: isModalHidden ? 0 : "6px", transition: "none" }}>
                        <BroadcastSets
                            official={official}
                            chips={setChips.map((chip) => ({
                                set: chip.set,
                                label: chip.set === bestOf ? "DEC" : `S${chip.set}`,
                                status: "done",
                                result: chip.result,
                                winnerTeam: chip.winnerSide === "left" ? leftTeam : chip.winnerSide === "right" ? rightTeam : null,
                            }))}
                            bestOf={bestOf}
                            showBestOf={false}
                            selectedIndex={index}
                            onSelect={(i) => i !== index && onIndexChange(i)}
                        />
                    </div>
                )}
                {!isBo1 && !isBroadcast && (
                    <div style={{ marginTop: isModalHidden ? 0 : "6px", transition: "none" }}>
                        <SetPicker
                            sets={setChips}
                            totalSets={bestOf}
                            selectedIndex={index}
                            onSelect={(i) => i !== index && onIndexChange(i)}
                        />
                    </div>
                )}

                <div className={`${css.breakdown_modal_board} ${isSkylines ? skyCss.host : ""}`} style={{ marginTop: (isModalHidden ? 26 : 34) + (isSkylines ? 14 : 0) }}>
                    {isSkylines ? <SkylineFloorFrame seriesState={skyline} className={skyCss.frame_dmb} /> : null}
                    <ModalBoard
                        official={official}
                        leftTeam={leftTeam}
                        rightTeam={rightTeam}
                        leftScore={entry.wins}
                        rightScore={entry.losses}
                        isPlayoffs={isPlayoffs}
                        setLinesTotal={setLinesTotal}
                        leftSets={leftSetsAfter}
                        rightSets={rightSetsAfter}
                        leftGlow={won && !isTieSet}
                        rightGlow={!won && !isTieSet}
                        roundsPlayed={roundsPlayed}
                        roundsLabel={roundsLabel}
                        trail={entry.roundLog}
                        roundsLine={entry.headStart ? "Advantage" : null}
                        {...edgeProps}
                        {...(isTieSet ? { leftOpacity: 1, rightOpacity: 1 } : decisiveOpacities(!!won))}
                    />
                </div>

                <div className={css.breakdown_modal_tie}>
                    <AnimatePresence mode="wait" initial={false}>
                        {tieDecided ? (
                            <motion.span
                                key={`tie-${index}`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                style={{ display: "inline-flex", transition: "none" }}
                            >
                                <ActiveSectionConsumer store={activeSectionStore}>
                                    {(activeSection) => {
                                        const here = activeSection === plan.tieDecidedBy;
                                        return (
                                            <button
                                                type="button"
                                                className={css.breakdown_tie_button}
                                                disabled={here}
                                                onClick={() => scrollToSection(plan.tieDecidedBy)}
                                                title={here ? undefined : `Go to the ${tieLabel}`}
                                            >
                                                <span className={`${css.best_of_badge} ${css.overtime_badge}`} style={{ fontSize: 15 }}>
                                                    <span className={`${css.overtime_badge_label} ${plan.tieDecidedBy === "penalties" ? css.penalty_badge_label : css.ert_badge_label}`}>
                                                        {tieLabel}
                                                    </span>
                                                    <span className={css.overtime_badge_target}>
                                                        <b className={tieTone(plan.tieLeftScore, plan.tieRightScore)}>{plan.tieLeftScore}</b>
                                                        <span className={css.set_chip_colon}>:</span>
                                                        <b className={tieTone(plan.tieRightScore, plan.tieLeftScore)}>{plan.tieRightScore}</b>
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    }}
                                </ActiveSectionConsumer>
                            </motion.span>
                        ) : null}
                    </AnimatePresence>
                </div>

                <AnimatePresence initial={false}>
                    {isModalHidden && (
                        <motion.div
                            key="breakdown-modal-pickem"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className={css.breakdown_pickem_compact}
                        >
                            {renderPickemPills()}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "6px",
                        marginTop: isModalHidden ? "8px" : "12px",
                    }}
                >
                    <button
                        className={css.gamble_button}
                        style={
                            isModalHidden
                                ? { padding: "6px 16px", fontSize: "14px" }
                                : undefined
                        }
                        onClick={() => {
                            onIndexChange(-1);

                            requestAnimationFrame(() => {
                                onClose();
                            });
                        }}
                    >
                        Back?
                    </button>

                    <button
                        type="button"
                        onClick={toggleModalHidden}
                        className={css.breakdown_modal_toggle}
                    >
                        {isModalHidden ? "Show full modal" : "Hide full modal"}
                    </button>
                </div>
            </motion.div>
        </PickSideContext.Provider>
    );
};
