import { useCallback, useEffect, useRef, useState } from "react";
import IntroHome from "../../worldMap/IntroHome.jsx";
import hud from "./PemHud.module.css";
import css from "./GplIntro.module.css";
import { HudPick } from "../../components/HudPick.jsx";
import { PemTrophy, PemCircle } from "./PemParts.jsx";
import { isFreshPemSeries } from "./pemHud.js";
import { GPL_INTRO_IMAGES, loadGplIntro } from "./gplPaper.js";

const BOARD_AT = 1900;
const TEAR_AT = 4150;
const TEAR_MS = 760;
const FADE_MS = 220;

const CUTS = [
    { src: "cutCrowd", x: -36, y: -13, w: 56, r: -7, fx: -84, fy: -46, fr: -30, at: 0 },
    { src: "cutCrowdGreen", x: 37, y: 14, w: 56, r: -6, fx: 84, fy: 46, fr: 26, at: 40 },
    { src: "cutGlobeGreen", x: -35, y: 16, w: 56, r: 6, fx: -84, fy: 46, fr: 30, at: 80 },
    { src: "cutTrophy", x: 35, y: -14, w: 56, r: 6, fx: 84, fy: -46, fr: -26, at: 120 },
    { src: "cutType", x: -3, y: -18, w: 50, r: -4, fx: -80, fy: -52, fr: 22, at: 180 },
    { src: "cutGlobe", x: 5, y: 17, w: 52, r: 4, fx: 80, fy: 52, fr: -22, at: 220 },
    { src: "cutCrowdGreen", x: -15, y: 1, w: 44, r: 9, fx: -84, fy: 40, fr: 28, at: 280, flip: true },
    { src: "cutCrowd", x: 17, y: -1, w: 44, r: -9, fx: 84, fy: -40, fr: -28, at: 320, flip: true },
];

const u = (value) => `calc(var(--u) * ${value})`;

const jitter = (i, salt) => {
    const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
    return v - Math.floor(v) - 0.5;
};

const TEAR_STEPS = 64;

const tearLine = Array.from({ length: TEAR_STEPS + 1 }, (_, i) => ({
    y: (i / TEAR_STEPS) * 100,
    base: 53.5 - (i / TEAR_STEPS) * 7,
    x: jitter(Math.floor(i / 6), 1) * 2.4 + jitter(i, 2) * 0.9,
    left: 0.35 + (jitter(i, 3) + 0.5) * 0.7,
    right: 0.5 + (jitter(i, 4) + 0.5) * 1.3,
}));

const edgeOf = (key, sign) =>
    tearLine.map((p) => `calc(${p.base.toFixed(2)}% + var(--u) * ${(p.x + (key ? p[key] * sign : 0)).toFixed(3)}) ${p.y.toFixed(2)}%`).join(", ");

const TEAR = {
    left: { paper: `polygon(0% 0%, ${edgeOf("left", 1)}, 0% 100%)`, board: `polygon(0% 0%, ${edgeOf(null, 0)}, 0% 100%)` },
    right: { paper: `polygon(100% 0%, ${edgeOf("right", -1)}, 100% 100%)`, board: `polygon(100% 0%, ${edgeOf(null, 0)}, 100% 100%)` },
};

const Collage = () => (
    <div className={css.collage} aria-hidden="true">
        {CUTS.map((cut, i) => (
            <span
                key={i}
                className={css.cut_out}
                style={{ "--x": u(cut.x), "--y": u(cut.y), "--w": u(cut.w), "--fx": u(cut.fx), "--fy": u(cut.fy), "--fr": `${cut.fr}deg`, "--at": `${cut.at}ms`, "--off": `${1180 + (CUTS.length - i) * 26}ms` }}
            >
                <span className={css.cut_in}>
                    <img src={GPL_INTRO_IMAGES[cut.src]} alt="" decoding="sync" draggable={false} style={{ rotate: `${cut.r}deg`, scale: cut.flip ? "-1 1" : undefined }} />
                </span>
            </span>
        ))}
    </div>
);

const TeamSheet = ({ side, team }) => (
    <div className={`${css.sheet} ${css[`sheet_${side}`]}`} style={{ "--team-color": team?.color ?? "#8b909e" }}>
        <span className={css.sheet_print} aria-hidden="true">
            <span className={css.sheet_tint} />
        </span>
        <span className={css.sheet_circle}>
            <PemCircle team={team} className={css.circle} />
            <HudPick side={side} hud="intro" />
        </span>
        <span className={css.sheet_name}>Team {team?.name}</span>
        <span className={css.sheet_home}>
            <IntroHome team={team} />
        </span>
    </div>
);

const Board = ({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType, still = false }) => (
    <div className={`${css.board} ${still ? css.still : ""}`} aria-hidden={still || undefined}>
        <span className={css.backdrop} />
        <div className={css.drift}>
            <TeamSheet side="left" team={seriesState.leftTeam} />
            <TeamSheet side="right" team={seriesState.rightTeam} />
            <span className={css.versus}>VS</span>
            <span className={css.details}>
                <span className={css.stage}>{stageText}</span>
                <span className={css.format}>Best of {setsToWin * 2 - 1}</span>
            </span>
        </div>
        {still ? null : <Collage />}
        <div className={css.drift}>
            <span className={css.title}>
                <span className={css.emblem}>
                    <PemTrophy type={pemType} size="calc(var(--u) * 8)" />
                </span>
                <span className={css.title_name}>{eventName}</span>
                <span className={css.title_number}>{eventNumber}</span>
            </span>
        </div>
    </div>
);

export function GplIntro({ seriesState, eventName, eventNumber, stageText, setsToWin, pemType, onDone }) {
    const [phase, setPhase] = useState(() => (isFreshPemSeries(seriesState) ? "load" : "done"));
    const startRef = useRef(0);
    const doneRef = useRef(false);

    const finish = useCallback(() => {
        if (doneRef.current) return;
        doneRef.current = true;
        setPhase("done");
        onDone?.();
    }, [onDone]);

    useEffect(() => {
        if (phase === "done") {
            finish();
            return undefined;
        }
        if (phase === "load") {
            let live = true;
            loadGplIntro().then(() => {
                if (!live) return;
                startRef.current = performance.now();
                setPhase("play");
            });
            return () => {
                live = false;
            };
        }
        const timer = setTimeout(
            () => (phase === "play" ? setPhase("tear") : finish()),
            phase === "play" ? TEAR_AT : phase === "tear" ? TEAR_MS : FADE_MS,
        );
        return () => clearTimeout(timer);
    }, [phase, finish]);

    if (phase === "done") return null;

    const skip = () => {
        if (phase === "load") setPhase("fade");
        else if (phase === "play") setPhase(performance.now() - startRef.current > BOARD_AT + 500 ? "tear" : "fade");
    };

    const board = { seriesState, eventName, eventNumber, stageText, setsToWin, pemType };

    return (
        <div className={`${hud.hud} ${hud.theme_gpl} ${css.intro} ${phase === "fade" ? css.fade : ""}`} onClick={skip}>
            {phase === "tear" ? (
                ["right", "left"].map((side) => (
                    <div key={side} className={`${css.half} ${css[`half_${side}`]}`} style={{ "--tear-ms": `${TEAR_MS}ms` }}>
                        <span className={css.half_paper} style={{ clipPath: TEAR[side].paper }} />
                        <div className={css.half_board} style={{ clipPath: TEAR[side].board }}>
                            <Board {...board} still />
                        </div>
                    </div>
                ))
            ) : phase === "load" ? (
                <span className={css.backdrop} />
            ) : (
                <Board {...board} />
            )}
        </div>
    );
}
