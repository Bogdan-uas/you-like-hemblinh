import { memo, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FaFeather, FaLightbulb, FaMedal, FaTrophy, FaCrown, FaRegLightbulb } from "react-icons/fa6";
import IconImage from "../../../components/EpicTrophyIcon/IconImage.jsx";
import { IconEm, IconInk } from "../../../components/EpicTrophyIcon/trophyImages.js";
import { PemGoldTrophy, PemSilverTrophy, FivefoldTrophy, NightfallTrophy, ClashTrophy, NorthlightTrophy, LotusAcTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, Tier15Medal, OfficialEditionTrophy, PlaceMedal, PremierSeasonTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { LOW_EVENT_TROPHIES } from "../logic/placings.jsx";
import { medalVariantOf } from "../logic/placeMedals.js";
import { PhantomCarving, PhantomRoomTrophy } from "../phantom/PhantomRoom.jsx";
import { useCoveredPageRest } from "../logic/coveredPage.js";
import { getProgress, progressHoldQueue } from "../progress/progressStore.js";
import { DusterArt } from "./roomArt.jsx";
import { RoomCabinet, RoomLamp } from "./RoomCabinet.jsx";
import { plantIconOf, viewIconOf } from "./roomIcons.js";
import { HangingMedal, RoomItem } from "./RoomItem.jsx";
import { TrophyInspect } from "./TrophyInspect.jsx";
import { buildItems, chunk, matchesFocus, mostPreciousOf, periodOf, titleOf } from "./roomItems.js";
import { careFor, neglectOf, refreshTrophyCare, setRoomNight, useTrophyCare } from "./trophyCare.js";
import { useRoomCamera } from "./useRoomCamera.js";
import css from "./TrophyRoom.module.css";

const INK = "#2e2f42";

const RoomOfficialTrophy = ({ size, number }) => <OfficialEditionTrophy number={number} size={size} color={INK} />;

const medalOf = (place) => {
    const Medal = ({ size, record }) => <PlaceMedal place={place} size={size} variant={medalVariantOf(record)} />;
    return Medal;
};

const TROPHY_KEYS = [
    { key: "wins", label: "Official", Icon: RoomOfficialTrophy },
    { key: "ewcWins", label: "Esports World Cup", Icon: EwcTrophy },
    { key: "pmWorldWins", label: "Premier World Final", Icon: PremierWorldTrophy },
    { key: "pemBigWins", label: "PEM Big Tournament", Icon: PemGoldTrophy },
    { key: "fivefoldWins", label: "Fivefold Masters", Icon: FivefoldTrophy },
    { key: "gplWins", label: "Global Pro League", Icon: GplTrophy },
    { key: "pbsWins", label: "Premier Bounty Series", Icon: PbsTrophy },
    { key: "tier1Wins", label: "PEM Small Tournament", Icon: PemSilverTrophy },
    { key: "nightfallWins", label: "Nightfall Masters", Icon: NightfallTrophy },
    { key: "clashWins", label: "Stormdraft Clash", Icon: ClashTrophy },
    { key: "northlightWins", label: "Northlight Masters", Icon: NorthlightTrophy },
    { key: "lotusWins", label: "Lotus Asia Championship", Icon: LotusAcTrophy },
    { key: "pmsFinalWins", label: "Premier Season Final", Icon: PremierSeasonTrophy },
    { key: "pgxWins", label: "PGX Grandmasters", Icon: PgxTrophy },
    { key: "essWins", label: "Elite Star Series", Icon: EssTrophy },
    { key: "swcWins", label: "Stormdraft World Championship", Icon: SwcTrophy },
    ...LOW_EVENT_TROPHIES,
];

const MEDAL_KEYS = [
    { key: "tier15Wins", label: "Tier 1.5 tournament", place: 1, Icon: Tier15Medal },
    { key: "tier2Wins", label: "Tier 2 tournament", place: 1, Icon: medalOf(1) },
    { key: "seconds", label: "Official", place: 2, Icon: medalOf(2) },
    { key: "ewcSeconds", label: "Esports World Cup", place: 2, Icon: medalOf(2) },
    { key: "tier1Seconds", label: "Tier 1 tournament", place: 2, Icon: medalOf(2) },
    { key: "tier15Seconds", label: "Tier 1.5 tournament", place: 2, Icon: medalOf(2) },
    { key: "tier2Seconds", label: "Tier 2 tournament", place: 2, Icon: medalOf(2) },
    { key: "thirds", label: "Official", place: 3, Icon: medalOf(3) },
    { key: "ewcThirds", label: "Esports World Cup", place: 3, Icon: medalOf(3) },
    { key: "tier1Thirds", label: "Tier 1 tournament", place: 3, Icon: medalOf(3) },
    { key: "tier15Thirds", label: "Tier 1.5 tournament", place: 3, Icon: medalOf(3) },
    { key: "tier2Thirds", label: "Tier 2 tournament", place: 3, Icon: medalOf(3) },
];

const PEDESTAL_AT = 104;
const CABINETS_FROM = 148;
const CABINET = { width: 58, step: 66, shelves: 3, row: 4 };
const BOARD_SIZE = 24;
const BOARD_GAP = 8;
const LAMP_LIFT = 2.4;
const boardShape = (count) => {
    const [cols, rows, scale] = count <= 4 ? [4, 1, 1.6] : count <= 8 ? [4, 2, 1.45] : count <= 12 ? [6, 2, 1.2] : [Math.ceil(count / 3), 3, 1];
    const height = (rows * 14.4 + 6.4) * scale + 3.4;
    return { cols, rows, scale, height, width: (cols * 8.3 + 6) * scale + 3.4 };
};
const TAIL = 40;
const PLANT_POT = "#2f4a6b";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

const numeralOf = (i) => ROMAN[i] ?? String(i + 1);

const Motes = () => (
    <span className={css.motes} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ "--x": (i * 37) % 26, "--y": (i * 53) % 40, "--t": `${7 + (i % 5) * 1.7}s`, "--d": `${-i * 1.3}s`, "--s": 0.22 + (i % 3) * 0.12 }} />
        ))}
    </span>
);

const skyOf = (hour) => (hour < 5 || hour >= 21 ? "night" : hour < 8 ? "dawn" : hour < 18 ? "day" : "dusk");

const RoomWindow = ({ farRef }) => {
    const [sky] = useState(() => skyOf(new Date().getHours()));
    return (
        <div className={css.window} data-sky={sky} aria-hidden="true">
            <span className={css.window_view}>
                <span ref={farRef} className={css.window_far}>
                    <IconImage icon={viewIconOf(sky)} ratio={2.5} size="36em" />
                </span>
            </span>
            <span className={css.window_bars} />
            <span className={css.curtain} />
            <span className={css.curtain} data-right="" />
            <span className={css.window_rod} />
            <span className={css.window_sill} />
        </div>
    );
};

const useRoomKeys = ({ held, tool, close, drop, dropTool }) => {
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "Escape" || getProgress().ui.arena) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            if (held) drop();
            else if (tool) dropTool();
            else close();
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, [held, tool, close, drop, dropTool]);
};

const puffAt = (layer, el) => {
    const home = layer.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const x = rect.left - home.left + rect.width / 2;
    const y = rect.top - home.top + rect.height / 2;
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.random();
        const reach = rect.height * (0.35 + Math.random() * 0.35);
        const size = rect.height * (0.2 + Math.random() * 0.22);
        const puff = document.createElement("span");
        puff.className = css.puff;
        Object.assign(puff.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
        layer.append(puff);
        puff.animate(
            [
                { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
                { transform: `translate(${Math.cos(angle) * reach * 0.6}px, ${Math.sin(angle) * reach * 0.5}px) scale(1)`, opacity: 0.85, offset: 0.25 },
                { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach * 0.6 + rect.height * 0.25}px) scale(1.5)`, opacity: 0 },
            ],
            { duration: 750 + Math.random() * 350, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)", fill: "both" },
        ).onfinish = () => puff.remove();
    }
    const body = el.querySelector("[data-body]");
    body?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-3.5deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-1.5deg)" }, { transform: "rotate(0deg)" }], { duration: 420, easing: "ease-in-out", composite: "add" });
};

const nearestOf = (stops, middle) => stops.reduce((best, stop, i) => (Math.abs(stop.at - middle) < Math.abs(stops[best].at - middle) ? i : best), 0);

const RoomMap = memo(function RoomMap({ stops, start, lookAt, moveRef, tool }) {
    const [near, setNear] = useState(() => nearestOf(stops, start));

    useLayoutEffect(() => {
        moveRef.current = (middle) => setNear(nearestOf(stops, middle));
        return () => {
            moveRef.current = null;
        };
    }, [stops, moveRef]);

    return (
        <>
            {stops.length > 1 ? (
                <div className={css.map}>
                    {stops.map((stop, i) => (
                        <button key={stop.at} type="button" data-near={near === i || undefined} onClick={() => lookAt(stop.at)} title={stop.label} aria-label={stop.label}>
                            <stop.Icon aria-hidden="true" />
                        </button>
                    ))}
                </div>
            ) : null}
            <span className={css.hint} data-gone={near > 0 || undefined}>
                {tool ? "Open a cabinet and sweep over the trophies · Esc puts the duster away" : "Scroll or drag to walk around · open a cabinet and take a trophy"}
            </span>
        </>
    );
});

export function TrophyRoom({ team, placings, cases, ewcTrophies, focus = null, onClose, onOpenTournament, onCovered = null }) {
    const [now] = useState(() => {
        refreshTrophyCare();
        return Date.now();
    });
    const care = useTrophyCare(String(team.id));
    const [held, setHeld] = useState(null);
    const [away, setAway] = useState(null);
    const [tool, setTool] = useState(false);
    const [wave, setWave] = useState(0);
    const mapRef = useRef(null);
    const puffsRef = useRef(null);
    const dusterRef = useRef(null);
    const dusterAt = useRef({ x: 0, y: 0, tilt: 0 });

    const trophies = useMemo(() => buildItems(TROPHY_KEYS, placings, cases, ewcTrophies, "trophy").sort((a, b) => a.time - b.time), [placings, cases, ewcTrophies]);
    const medals = useMemo(() => buildItems(MEDAL_KEYS, placings, cases, ewcTrophies, "medal").sort((a, b) => a.place - b.place || a.time - b.time), [placings, cases, ewcTrophies]);
    const featured = useMemo(() => mostPreciousOf(trophies), [trophies]);
    const cabinets = useMemo(() => chunk(trophies.filter((item) => item !== featured), CABINET.shelves * CABINET.row), [trophies, featured]);
    const all = useMemo(() => [...trophies, ...medals], [trophies, medals]);
    const byId = useMemo(() => new Map(all.map((item) => [item.id, item])), [all]);
    const state = useMemo(() => new Map(all.map((item) => [item.id, neglectOf(item, care, now)])), [all, care, now]);
    const waiting = all.filter((item) => state.get(item.id).dusty || state.get(item.id).web).length;

    const boards = useMemo(() => {
        let at = CABINETS_FROM + cabinets.length * CABINET.step;
        const each = Math.ceil(medals.length / Math.max(1, Math.ceil(medals.length / BOARD_SIZE)));
        const shape = boardShape(each);
        return medals.length
            ? chunk(medals, each).map((items) => {
                  const board = { ...shape, items, at, middle: at + shape.width / 2 };
                  at += shape.width + BOARD_GAP;
                  return board;
              })
            : [];
    }, [medals, cabinets]);
    const lastBoard = boards.at(-1);
    const hall = (lastBoard ? lastBoard.at + lastBoard.width + BOARD_GAP : CABINETS_FROM + cabinets.length * CABINET.step) + TAIL;
    const stops = useMemo(
        () => [
            { at: PEDESTAL_AT, label: "The most precious trophy", Icon: FaCrown },
            ...cabinets.map((items, i) => ({ at: CABINETS_FROM + i * CABINET.step + CABINET.width / 2, label: `Cabinet ${numeralOf(i)} · ${periodOf(items)}`, Icon: FaTrophy })),
            ...boards.map((board, i) => ({ at: board.middle, label: boards.length > 1 ? `Medals ${numeralOf(i)}` : "Medals", Icon: FaMedal })),
        ],
        [cabinets, boards],
    );

    const start = useMemo(() => {
        const wanted = focus ? all.find((item) => matchesFocus(item, focus)) : null;
        if (!wanted || wanted === featured) return PEDESTAL_AT;
        const cabinet = cabinets.findIndex((items) => items.includes(wanted));
        if (cabinet >= 0) return CABINETS_FROM + cabinet * CABINET.step + CABINET.width / 2;
        return boards.find((board) => board.items.includes(wanted)).middle;
    }, [focus, all, featured, cabinets, boards]);

    const onMove = useCallback((middle) => mapRef.current?.(middle), []);

    const { refs, handlers, lookAt } = useRoomCamera({ hall, start, ropesAt: PEDESTAL_AT, frozen: !!held, onMove });
    const { roomRef, worldRef, floorRef, foreRef, farRef } = refs;
    useCoveredPageRest(roomRef, true, true);

    const drop = useCallback(() => setHeld(null), []);
    const dropTool = useCallback(() => setTool(false), []);
    useRoomKeys({ held, tool, close: onClose, drop, dropTool });

    useEffect(() => {
        progressHoldQueue(1);
        return () => progressHoldQueue(-1);
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            onCovered?.(true);
        }, 420);
        return () => {
            clearTimeout(timer);
            onCovered?.(false);
        };
    }, [onCovered]);

    const bayCount = cabinets.length + boards.length;
    useEffect(() => {
        if (wave >= bayCount) return undefined;
        const timer = setTimeout(() => startTransition(() => setWave(wave + 1)), wave ? 50 : 480);
        return () => clearTimeout(timer);
    }, [wave, bayCount]);

    const built = (middle) => Math.abs(middle - start) < 78 + wave * CABINET.step;

    const stateRef = useRef(state);
    useEffect(() => {
        stateRef.current = state;
    }, [state]);

    const clean = useCallback(
        (item, el) => {
            const { dusty, web } = stateRef.current.get(item.id);
            if (!dusty && !web) return;
            stateRef.current.set(item.id, { dusty: false, web: 0 });
            puffAt(puffsRef.current, el);
            careFor(String(team.id), [item], { polish: true });
        },
        [team.id],
    );

    const toolRef = useRef(tool);
    useEffect(() => {
        toolRef.current = tool;
    }, [tool]);

    const open = useCallback(
        async (item, el) => {
            if (toolRef.current) {
                clean(item, el);
                return;
            }
            const img = el.querySelector("[data-body] img[data-icon]");
            const pad = Number(img.dataset.icon) || 0;
            const rect = img.getBoundingClientRect();
            const picture = new Image();
            picture.src = img.src;
            await picture.decode().catch(() => {});
            setAway(item.id);
            const info = { look: img.dataset.look, src: img.src, pad, ratio: (img.offsetWidth / img.offsetHeight) * (1 + pad * 2) - pad * 2 };
            setHeld({ item, info, box: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, height: rect.height / (1 + pad * 2) }, picture, pad, ...stateRef.current.get(item.id) });
        },
        [clean],
    );

    const moveDuster = (e) => {
        if (!tool) return;
        const at = dusterAt.current;
        at.tilt = Math.max(-34, Math.min(34, at.tilt * 0.7 + (e.clientX - at.x) * 0.9));
        at.x = e.clientX;
        at.y = e.clientY;
        if (dusterRef.current) dusterRef.current.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${at.tilt - 24}deg)`;
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-item]");
        const item = el && byId.get(el.dataset.item);
        if (item) clean(item, el);
    };

    useLayoutEffect(() => {
        const { x, y } = dusterAt.current;
        if (tool && dusterRef.current) dusterRef.current.style.transform = `translate(${x}px, ${y}px) rotate(-24deg)`;
    }, [tool]);

    const seen = useCallback((item) => careFor(String(team.id), [item]), [team.id]);
    const polished = useCallback((item) => careFor(String(team.id), [item], { polish: true }), [team.id]);

    const renderTrophy = (item, size, className) => {
        const { dusty, web } = state.get(item.id);
        return <RoomItem key={item.id} item={item} size={size} dusty={dusty} web={web} focused={matchesFocus(item, focus)} held={away === item.id} onOpen={open} className={className} />;
    };

    return createPortal(
        <motion.div
            className={css.room}
            style={{ "--team": team.color }}
            data-night={care.night || undefined}
            data-tool={tool || undefined}
            data-resting={held ? "" : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35 }}
            data-lenis-prevent
        >
            <IconInk.Provider value={INK}>
                <IconEm.Provider value={11}>
                    <div
                        ref={roomRef}
                        className={css.scene}
                        {...handlers}
                        onPointerMoveCapture={moveDuster}
                        role="group"
                        aria-label={`The Trophy room of Team ${team.name}`}
                    >
                        <div className={css.floor_view} aria-hidden="true">
                            <div ref={floorRef} className={css.floor} style={{ "--w": hall }}>
                                <span className={css.rug} style={{ "--x": PEDESTAL_AT }} />
                                <span className={css.sunbeam} />
                            </div>
                        </div>
                        <span className={css.floor_shade} aria-hidden="true" />
                        <div ref={worldRef} className={css.world} style={{ "--w": hall }}>
                            <span className={css.wall} aria-hidden="true" />
                            <span className={css.ceiling} aria-hidden="true" />
                            <span className={css.wainscot} aria-hidden="true" />
                            <span className={css.wall_dark} aria-hidden="true" />

                            <div className={css.bay} style={{ "--x": 0, "--bw": 64 }}>
                                <RoomWindow farRef={farRef} />
                                <span className={css.door_sign} aria-hidden="true">
                                    Exit
                                </span>
                                <button type="button" className={css.door} onClick={onClose} title="Leave the room" data-stop="">
                                    <span className={css.door_way} />
                                    <span className={css.door_leaf}>
                                        <span className={css.door_panel} />
                                        <span className={css.door_panel} />
                                        <span className={css.door_knob} />
                                    </span>
                                </button>
                            </div>

                            <div className={css.bay} style={{ "--x": PEDESTAL_AT - 42, "--bw": 84 }}>
                                <span className={css.niche} aria-hidden="true">
                                    <span className={css.niche_light} />
                                </span>
                                <span className={css.banner} aria-hidden="true">
                                    <span style={{ background: team.gradient || team.color }} />
                                </span>
                                <span className={css.banner} data-right="" aria-hidden="true">
                                    <span style={{ background: team.gradient || team.color }} />
                                </span>
                                <span className={css.beam} aria-hidden="true" />
                                <Motes />
                                <div className={css.showcase}>
                                    {featured ? renderTrophy(featured, 25, css.showcase_item) : null}
                                    <span className={css.pedestal}>
                                        <span className={css.pedestal_plate}>
                                            <TournamentNumberText text={featured ? titleOf(featured) : "Waiting for the first trophy"} />
                                        </span>
                                        <PhantomCarving team={team} />
                                    </span>
                                    <span className={css.pedestal_step} aria-hidden="true" />
                                    <span className={css.pedestal_step} data-low="" aria-hidden="true" />
                                    <PhantomRoomTrophy team={team} />
                                </div>
                            </div>

                            {cabinets.map((items, i) => built(CABINETS_FROM + i * CABINET.step + CABINET.width / 2) ? (
                                <div key={`cabinet-${i}`} className={css.bay} style={{ "--x": CABINETS_FROM + i * CABINET.step - 3, "--bw": CABINET.width + 6 }}>
                                    <RoomLamp x={CABINET.width / 2 + 3} y={76.7 + LAMP_LIFT} />
                                    <RoomCabinet items={items} numeral={numeralOf(i)} middle={CABINETS_FROM + i * CABINET.step + CABINET.width / 2} shape={CABINET} state={state} focus={focus} away={away} onOpen={open} />
                                </div>
                            ) : null)}

                            {boards.map(({ items, at, width, height, middle, cols, rows, scale }, b) => built(middle) ? (
                                <div key={`board-${b}`} className={css.bay} style={{ "--x": at - 2, "--bw": width + 4 }}>
                                    <RoomLamp x={width / 2 + 2} y={50 + height / 2 + LAMP_LIFT} />
                                    <div className={css.board} style={{ "--cols": cols, "--rows": rows, "--k": scale, "--bh": height }}>
                                        <span className={css.board_plate}>{boards.length > 1 ? `Medals ${numeralOf(b)}` : "Medals"}</span>
                                        {chunk(items, cols).map((row, r) => (
                                            <div key={r} className={css.rack}>
                                                <span className={css.rail} aria-hidden="true" />
                                                <div className={css.rack_items}>
                                                    {row.map((item) => {
                                                        const { dusty, web } = state.get(item.id);
                                                        return <HangingMedal key={item.id} item={item} dusty={dusty} web={web} focused={matchesFocus(item, focus)} held={away === item.id} onOpen={open} />;
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null)}

                            <div className={css.bay} style={{ "--x": hall - TAIL, "--bw": TAIL }} aria-hidden="true">
                                <span className={css.plant}>
                                    <IconImage icon={plantIconOf(PLANT_POT)} ratio={316 / 408} size="42em" />
                                </span>
                            </div>
                            <div ref={puffsRef} className={css.puffs} aria-hidden="true" />
                        </div>
                        <div ref={foreRef} className={css.fore} aria-hidden="true">
                            <span className={css.ropes} style={{ "--x": PEDESTAL_AT }}>
                                <span className={css.post} />
                                <span className={css.rope} />
                                <span className={css.post} />
                                <span className={css.rope_gap} />
                                <span className={css.post} />
                                <span className={css.rope} />
                                <span className={css.post} />
                            </span>
                        </div>
                        <span className={css.vignette} aria-hidden="true" />
                    </div>

                    <div className={css.head}>
                        <span className={css.head_dot} style={{ background: team.gradient || team.color }} />
                        <span className={css.head_text}>
                            <span className={css.kicker}>Trophy room</span>
                            <span className={css.title}>Team {team.name}</span>
                        </span>
                        <span className={css.counts}>
                            <span>
                                <b>{trophies.length}</b> {trophies.length === 1 ? "trophy" : "trophies"} · <b>{medals.length}</b> {medals.length === 1 ? "medal" : "medals"}
                            </span>
                            <span className={css.care} data-clean={!waiting || undefined}>
                                {waiting ? `${waiting} need${waiting === 1 ? "s" : ""} some dusting` : "Everything shines"}
                            </span>
                        </span>
                        <span className={css.tools}>
                            <button type="button" className={css.tool} data-on={tool || undefined} onClick={(e) => {
                                dusterAt.current = { x: e.clientX, y: e.clientY, tilt: 0 };
                                setTool((on) => !on);
                            }} title={tool ? "Put the duster away" : "Take the duster"} aria-pressed={tool}>
                                <FaFeather aria-hidden="true" />
                            </button>
                            <button type="button" className={css.tool} data-on={!care.night || undefined} onClick={() => setRoomNight(!care.night)} title={care.night ? "Turn the lights on" : "Turn the lights off"} aria-pressed={!care.night}>
                                {care.night ? <FaRegLightbulb aria-hidden="true" /> : <FaLightbulb aria-hidden="true" />}
                            </button>
                        </span>
                        <button type="button" className={css.close} onClick={onClose}>
                            Leave the room
                        </button>
                    </div>

                    <RoomMap stops={stops} start={start} lookAt={lookAt} moveRef={mapRef} tool={tool} />

                    {tool ? (
                        <span ref={dusterRef} className={css.duster} aria-hidden="true">
                            <DusterArt />
                        </span>
                    ) : null}
                </IconEm.Provider>
            </IconInk.Provider>

            <AnimatePresence onExitComplete={() => setAway(null)}>
                {held ? (
                    <TrophyInspect
                        key={held.item.id}
                        held={held}
                        team={team}
                        onSeen={seen}
                        onPolished={polished}
                        onClose={drop}
                        onOpenTournament={(record) => onOpenTournament?.(record, held.item)}
                    />
                ) : null}
            </AnimatePresence>
        </motion.div>,
        document.body,
    );
}
