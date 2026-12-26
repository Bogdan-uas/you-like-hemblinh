import { useEffect, useLayoutEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FaXmark, FaMagnifyingGlassPlus, FaMagnifyingGlassMinus, FaArrowsRotate, FaArrowRight, FaKey, FaWandMagicSparkles } from "react-icons/fa6";
import { HostBadge } from "../worldMap/HostCity.jsx";
import { hostOfRecord } from "../logic/hostCities.js";
import { TournamentNumberText } from "../components/TournamentNumberText.jsx";
import { WaapiParticles } from "../progress/ProgressParts.jsx";
import { IconStage } from "../../../components/EpicTrophyIcon/trophyImages.js";
import SharpIcon from "./SharpIcon.jsx";
import { Cobwebs, ItemIcon } from "./RoomItem.jsx";
import { formatDate, placeTextOf, titleOf } from "./roomItems.js";
import { paintDust } from "./roomIcons.js";
import css from "./TrophyRoom.module.css";

const MEDAL_LIFT = 64;
const GRID = 26;
const ENOUGH = 0.82;
const EASE = [0.22, 1, 0.36, 1];

const rootScale = () => (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;

const TILT_UNTIL = 1.3;

const PanZoom = ({ children, stage, wiping, onWipe, onTilt }) => {
    const stageRef = useRef(null);
    const layerRef = useRef(null);
    const view = useRef({ x: 0, y: 0, z: 1 });
    const drag = useRef(null);
    const settleRef = useRef(0);
    const [zoom, setZoom] = useState(1);

    const apply = (animate = false) => {
        const layer = layerRef.current;
        if (!layer) return;
        const { x, y, z } = view.current;
        layer.style.transition = animate ? "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
        layer.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
        setZoom(z);
        stage.view = { x, y, z };
        stage.listeners.forEach((listener) => listener(false));
        if (z > TILT_UNTIL) onTilt(null);
        clearTimeout(settleRef.current);
        settleRef.current = setTimeout(() => stage.listeners.forEach((listener) => listener(true)), animate ? 360 : 140);
    };

    useEffect(() => () => clearTimeout(settleRef.current), []);

    const zoomAt = (factor, cx, cy, animate = false) => {
        const stage = stageRef.current;
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const px = (cx ?? rect.left + rect.width / 2) - rect.left - rect.width / 2;
        const py = (cy ?? rect.top + rect.height / 2) - rect.top - rect.height / 2;
        const { x, y, z } = view.current;
        const next = Math.min(6, Math.max(0.45, z * factor));
        const k = next / z;
        view.current = { x: px - (px - x) * k, y: py - (py - y) * k, z: next };
        apply(animate);
    };

    const reset = () => {
        view.current = { x: 0, y: 0, z: 1 };
        apply(true);
    };

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const onWheel = (e) => {
            e.preventDefault();
            zoomAt(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
        };
        stage.addEventListener("wheel", onWheel, { passive: false });
        return () => stage.removeEventListener("wheel", onWheel);
    });

    const endDrag = (e) => {
        drag.current = null;
        delete e.currentTarget.dataset.dragging;
    };

    return (
        <div
            ref={stageRef}
            className={css.pz_stage}
            data-wiping={wiping || undefined}
            onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { sx: e.clientX, sy: e.clientY, x: view.current.x, y: view.current.y };
                e.currentTarget.dataset.dragging = "";
                if (wiping) onWipe(e.clientX, e.clientY, true);
            }}
            onPointerMove={(e) => {
                const d = drag.current;
                if (!d) {
                    if (view.current.z <= TILT_UNTIL) onTilt(e.clientX, e.clientY);
                    return;
                }
                if (wiping) {
                    onWipe(e.clientX, e.clientY, false);
                    return;
                }
                view.current = { ...view.current, x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy };
                apply(false);
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={() => onTilt(null)}
            onDoubleClick={reset}
        >
            <div ref={layerRef} className={css.pz_layer}>
                {children}
            </div>
            <div className={css.pz_controls} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => zoomAt(1 / 1.35, null, null, true)} aria-label="Zoom out">
                    <FaMagnifyingGlassMinus aria-hidden="true" />
                </button>
                <span className={css.pz_zoom}>{Math.round(zoom * 100)}%</span>
                <button type="button" onClick={() => zoomAt(1.35, null, null, true)} aria-label="Zoom in">
                    <FaMagnifyingGlassPlus aria-hidden="true" />
                </button>
                <button type="button" onClick={reset} aria-label="Reset the view">
                    <FaArrowsRotate aria-hidden="true" />
                </button>
            </div>
            <span className={css.pz_hint}>{wiping ? "Press and rub the dust off · scroll to zoom" : "Scroll to zoom · drag to look around · double-click to reset"}</span>
        </div>
    );
};

const CLOTH = 1120;

const useDustCloth = ({ dusty, picture, onDone }) => {
    const canvasRef = useRef(null);
    const work = useRef(null);
    const [share, setShare] = useState(0);
    const [clean, setClean] = useState(!dusty);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!dusty || !canvas || !picture) return;
        const width = CLOTH * (picture.naturalWidth / picture.naturalHeight || 1);
        canvas.width = Math.round(width);
        canvas.height = CLOTH;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(picture, 0, 0, canvas.width, canvas.height);
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        const cells = new Set();
        for (let row = 0; row < GRID; row++) {
            for (let column = 0; column < GRID; column++) {
                const x = Math.floor(((column + 0.5) / GRID) * canvas.width);
                const y = Math.floor(((row + 0.5) / GRID) * canvas.height);
                if (data[(y * canvas.width + x) * 4 + 3] > 120) cells.add(row * GRID + column);
            }
        }
        context.globalCompositeOperation = "source-in";
        context.fillStyle = "#a99f8c";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.globalCompositeOperation = "source-over";
        paintDust(context, canvas.width, canvas.height);
        context.globalCompositeOperation = "destination-in";
        context.fillStyle = "rgba(0, 0, 0, 0.8)";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.globalCompositeOperation = "destination-out";
        context.lineCap = "round";
        context.lineJoin = "round";
        work.current = { context, cells, total: Math.max(1, cells.size), last: null };
    }, [dusty, picture]);

    const finish = () => {
        if (!work.current || work.current.done) return;
        work.current.done = true;
        setShare(1);
        setClean(true);
        onDone();
    };

    const wipe = (clientX, clientY, fresh) => {
        const state = work.current;
        const canvas = canvasRef.current;
        if (!state || state.done || !canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * canvas.width;
        const y = ((clientY - rect.top) / rect.height) * canvas.height;
        const radius = Math.max(CLOTH / 35, (46 / rect.height) * canvas.height);
        const [fromX, fromY] = fresh || !state.last ? [x, y] : state.last;
        state.last = [x, y];
        const { context, cells } = state;
        [
            [1, 0.45],
            [0.72, 1],
        ].forEach(([size, alpha]) => {
            context.globalAlpha = alpha;
            context.lineWidth = radius * 2 * size;
            context.beginPath();
            context.moveTo(fromX, fromY);
            context.lineTo(x + 0.01, y);
            context.stroke();
        });
        const length = Math.hypot(x - fromX, y - fromY);
        const stops = Math.max(1, Math.ceil(length / (radius / 2)));
        for (let i = 0; i <= stops; i++) {
            const px = fromX + ((x - fromX) * i) / stops;
            const py = fromY + ((y - fromY) * i) / stops;
            cells.forEach((cell) => {
                const cx = (((cell % GRID) + 0.5) / GRID) * canvas.width;
                const cy = ((Math.floor(cell / GRID) + 0.5) / GRID) * canvas.height;
                if (Math.hypot(cx - px, cy - py) < radius * 0.95) cells.delete(cell);
            });
        }
        const done = 1 - cells.size / state.total;
        setShare(Math.round(done * 50) / 50);
        if (done >= ENOUGH) finish();
    };

    return { canvasRef, share, clean, wipe, finish };
};

const SPARKS = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2 + Math.sin(i * 7.1) * 0.3;
    const reach = 40 + ((i * 37) % 24);
    const size = 1.1 + (i % 3) * 0.55;
    return {
        className: css.polish_spark,
        css: { "--s": size },
        frames: [
            { transform: "translate(-50%, -50%) scale(0.2) rotate(0deg)", opacity: 0 },
            { transform: `translate(calc(-50% + ${(Math.cos(angle) * reach * 0.6).toFixed(1)}vmin), calc(-50% + ${(Math.sin(angle) * reach * 0.6).toFixed(1)}vmin)) scale(1.2) rotate(70deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(calc(-50% + ${(Math.cos(angle) * reach).toFixed(1)}vmin), calc(-50% + ${(Math.sin(angle) * reach).toFixed(1)}vmin)) scale(0) rotate(160deg)`, opacity: 0 },
        ],
        timing: { fill: "both", duration: 1100 + (i % 5) * 120, delay: (i % 6) * 35, easing: "cubic-bezier(0.16, 0.7, 0.3, 1)" },
    };
});

export const TrophyInspect = ({ held, team, onSeen, onPolished, onClose, onOpenTournament }) => {
    const { item, box, picture, pad, dusty, web, info } = held;
    const record = item.record;
    const host = hostOfRecord(record);
    const date = formatDate(record?.finishedAt);
    const results = record?.results ?? {};
    const opponent = item.place === 1 ? results.runnerUp : item.place === 2 ? results.winner : null;
    const keys = item.ewc ? (record?.pickedKeys ?? []).slice(0, 3) : [];
    const [shard, setShard] = useState(null);
    const [landed, setLanded] = useState(false);
    const [webGone, setWebGone] = useState(!web);
    const tiltRef = useRef(null);
    const medal = item.kind === "medal";
    const size = medal ? 340 : 440;
    const [stage] = useState(() => ({ Sharp: SharpIcon, view: { x: 0, y: 0, z: 1 }, listeners: new Set(), landed: false, lift: medal ? MEDAL_LIFT * rootScale() : 0, picture, pad }));
    const ratio = picture ? picture.naturalWidth / picture.naturalHeight : 1;
    const { canvasRef, share, clean, wipe, finish } = useDustCloth({ dusty, picture, onDone: () => onPolished(item) });

    const scale = rootScale();
    const flight = {
        x: box.x - window.innerWidth / 2,
        y: box.y - window.innerHeight / 2 + (medal ? MEDAL_LIFT * scale : 0),
        scale: box.height / (size * scale),
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setWebGone(true);
            onSeen(item);
        }, 260);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const tilt = (x, y) => {
        const el = tiltRef.current;
        if (!el) return;
        if (x == null) {
            el.style.transform = "none";
            return;
        }
        const turn = [(x / window.innerWidth - 0.5) * 30, (0.5 - y / window.innerHeight) * 18];
        el.style.transform = `perspective(1200px) rotateY(${turn[0].toFixed(2)}deg) rotateX(${turn[1].toFixed(2)}deg)`;
    };

    return (
        <motion.div className={css.inspect} initial={{ backgroundColor: "rgba(14, 9, 6, 0)" }} animate={{ backgroundColor: "rgba(14, 9, 6, 0)" }} exit={{ backgroundColor: "rgba(14, 9, 6, 0)" }} transition={{ duration: 0.45 }}>
            <motion.span className={css.inspect_back} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
            <PanZoom stage={stage} wiping={!clean} onWipe={wipe} onTilt={tilt}>
                <motion.span
                    className={css.inspect_icon}
                    style={{ willChange: landed ? "auto" : "transform", ...(medal ? { position: "relative", top: -MEDAL_LIFT } : null) }}
                    initial={flight}
                    animate={{ x: 0, y: 0, scale: 1 }}
                    exit={{ ...flight, transition: { duration: 0.42, ease: [0.5, 0, 0.2, 1] } }}
                    transition={{ duration: 0.62, ease: EASE }}
                    onAnimationComplete={() => {
                        stage.landed = true;
                        setLanded(true);
                        stage.listeners.forEach((listener) => listener(true));
                    }}
                >
                    <span ref={tiltRef} className={css.inspect_tilt}>
                        <IconStage.Provider value={stage}>
                            <ItemIcon item={item} size={size} highlightShard={shard} engraved />
                        </IconStage.Provider>
                        {dusty ? (
                            <canvas
                                ref={canvasRef}
                                className={css.dust}
                                data-clean={clean || undefined}
                                style={{ height: `${(1 + pad * 2) * 100}%`, aspectRatio: ratio }}
                                aria-hidden="true"
                            />
                        ) : null}
                        {web ? (
                            <span className={css.inspect_webs} data-gone={webGone || undefined}>
                                <Cobwebs item={item} web={web} size={medal ? 340 / 11 : 40} info={info} />
                            </span>
                        ) : null}
                        {picture && landed ? (
                            <span
                                key={clean ? "shine" : "dull"}
                                className={css.gleam}
                                data-on={clean || undefined}
                                style={{ height: `${(1 + pad * 2) * 100}%`, aspectRatio: ratio, maskImage: `url(${picture.src})`, WebkitMaskImage: `url(${picture.src})` }}
                                aria-hidden="true"
                            >
                                <span />
                            </span>
                        ) : null}
                    </span>
                </motion.span>
            </PanZoom>
            {dusty && clean ? (
                <span className={css.polish_burst} aria-hidden="true">
                    <WaapiParticles items={SPARKS} />
                </span>
            ) : null}

            <motion.div className={css.panel_wrap} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30, transition: { duration: 0.2 } }} transition={{ duration: 0.45, delay: 0.18, ease: EASE }}>
                <aside className={css.panel}>
                    <span className={css.panel_place} data-place={item.place}>
                        {placeTextOf(item)}
                    </span>
                    <span className={css.panel_title}>
                        <TournamentNumberText text={titleOf(item)} />
                    </span>
                    {host ? <HostBadge host={host} title={titleOf(item)} /> : null}
                    <span className={css.panel_lines}>
                        {date ? (
                            <span>
                                {item.place === 1 ? "Won" : "Earned"} on <b>{date}</b>
                            </span>
                        ) : (
                            <span>Earned before the Hall of Fame kept its records</span>
                        )}
                        {opponent ? (
                            <span>
                                {item.place === 1 ? "Beat " : "Lost the final to "}
                                <b style={{ color: opponent.color }}>Team {opponent.name}</b>
                                {item.place === 1 ? " in the final" : ""}
                            </span>
                        ) : null}
                    </span>
                    {dusty ? (
                        <span className={css.polish} data-clean={clean || undefined}>
                            <span className={css.polish_text}>{clean ? "Polished and shining again" : "Covered in dust. Rub it clean!"}</span>
                            <span className={css.polish_track}>
                                <span className={css.polish_fill} style={{ transform: `scaleX(${clean ? 1 : Math.min(1, share / ENOUGH)})` }} />
                            </span>
                            <button type="button" className={css.polish_button} onClick={finish} disabled={clean}>
                                <FaWandMagicSparkles aria-hidden="true" /> {clean ? "Clean" : "Polish it for me"}
                            </button>
                        </span>
                    ) : null}
                    {keys.length ? (
                        <span className={css.keys}>
                            <span className={css.keys_title}>
                                <FaKey aria-hidden="true" /> Keys sealed into its base
                            </span>
                            {keys.map((key, i) => (
                                <button
                                    key={`${key?.id ?? i}`}
                                    type="button"
                                    className={css.key_row}
                                    data-active={shard === i || undefined}
                                    onClick={() => setShard((current) => (current === i ? null : i))}
                                    style={{ "--key": key?.color ?? "#d6a531" }}
                                >
                                    <span className={css.key_dot} />
                                    <span className={css.key_text}>
                                        <b>Team {key?.name ?? "—"}</b>
                                        <span>{["Left shard", "Centre shard", "Right shard"][i]} · its Key was crushed in the press</span>
                                    </span>
                                </button>
                            ))}
                        </span>
                    ) : null}
                    <span className={css.panel_team}>
                        <span className={css.panel_dot} style={{ background: team.gradient || team.color }} />
                        Team {team.name}
                    </span>
                    {record ? (
                        <button type="button" className={css.panel_go} onClick={() => onOpenTournament?.(record)}>
                            Go to the tournament <FaArrowRight aria-hidden="true" />
                        </button>
                    ) : null}
                </aside>
            </motion.div>

            <button type="button" className={css.inspect_close} onClick={onClose} aria-label="Put it back">
                <FaXmark aria-hidden="true" />
            </button>
        </motion.div>
    );
};
