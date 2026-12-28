import { useEffect } from "react";
import { AnimatePresence, usePresence } from "framer-motion";
import css from "./GplPoster.module.css";
import { PemTrophy } from "./PemParts.jsx";
import { getPemExtendedCue, getPemStingerCue } from "./pemHud.js";
import { useCueFlow } from "./hudFlow.js";
import { GPL_INTRO_IMAGES, loadGplIntro } from "./gplPaper.js";
import { tr } from "../../../../i18n/translate.js";

const LAND_MS = 750;
const RIP_MS = 660;
const TEAR_STEPS = 34;

const jitter = (i, salt) => {
    const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
    return v - Math.floor(v) - 0.5;
};

const tearLine = Array.from({ length: TEAR_STEPS + 1 }, (_, i) => ({
    y: (i / TEAR_STEPS) * 100,
    base: 53 - (i / TEAR_STEPS) * 6,
    x: jitter(Math.floor(i / 5), 1) * 20 + jitter(i, 2) * 7,
    left: 2.5 + (jitter(i, 3) + 0.5) * 4,
    right: 3 + (jitter(i, 4) + 0.5) * 6,
}));

const edgeOf = (key, sign) =>
    tearLine.map((p) => `calc(${p.base.toFixed(2)}% + ${(p.x + (key ? p[key] * sign : 0)).toFixed(1)}px) ${p.y.toFixed(1)}%`).join(", ");

const TEAR = {
    left: { paper: `polygon(-2% 0%, ${edgeOf("left", 1)}, -2% 100%)`, print: `polygon(-2% 0%, ${edgeOf(null, 0)}, -2% 100%)` },
    right: { paper: `polygon(102% 0%, ${edgeOf("right", -1)}, 102% 100%)`, print: `polygon(102% 0%, ${edgeOf(null, 0)}, 102% 100%)` },
};

const SHAPES = [
    "polygon(8% 12%, 62% 0%, 100% 40%, 78% 100%, 22% 84%, 0% 52%)",
    "polygon(0% 20%, 44% 6%, 96% 0%, 100% 74%, 58% 100%, 12% 88%)",
    "polygon(18% 0%, 100% 22%, 84% 92%, 34% 100%, 0% 58%)",
];

const SCRAPS = Array.from({ length: 18 }, (_, i) => ({
    left: `${50 + jitter(i, 11) * 12}%`,
    top: `${10 + (jitter(i, 12) + 0.5) * 70}%`,
    width: `${9 + ((i * 29) % 8)}px`,
    height: `${7 + ((i * 17) % 7)}px`,
    clipPath: SHAPES[i % SHAPES.length],
    "--dx": `${Math.round((i % 2 ? 1 : -1) * (40 + ((i * 53) % 9) * 38))}px`,
    "--up": `${-14 - ((i * 31) % 5) * 9}px`,
    "--turn": `${((i * 71) % 520) - 260}deg`,
    "--late": `${(i % 5) * 26}ms`,
}));

const Print = ({ words, pemType }) => (
    <>
        <span className={css.ground} />
        <span className={css.cuts}>
            <span className={`${css.cut} ${css.cut_left}`}>
                <img src={GPL_INTRO_IMAGES.cutTrophy} alt="" decoding="sync" draggable={false} />
            </span>
            <span className={`${css.cut} ${css.cut_right}`}>
                <img src={GPL_INTRO_IMAGES.cutCrowd} alt="" decoding="sync" draggable={false} />
            </span>
        </span>
        <span className={css.strip}>
            <span className={css.strip_paper} />
            <span className={css.emblem}>
                <PemTrophy type={pemType} size={46} />
            </span>
            <span className={css.words}>
                <span className={css.sub}>{words.sub}</span>
                <span className={css.headline}>
                    {tr(words.text).split(" ").map((word, i) => (
                        <span key={i} className={css.word} style={{ "--word": i, "--tilt": `${i % 2 ? 9 : -9}deg` }}>
                            {word}
                        </span>
                    ))}
                </span>
            </span>
        </span>
    </>
);

const Poster = ({ words, team, from, pemType }) => {
    const [present, remove] = usePresence();

    useEffect(() => {
        if (present) return undefined;
        const timer = setTimeout(remove, RIP_MS);
        return () => clearTimeout(timer);
    }, [present, remove]);

    return (
        <div
            className={css.poster}
            data-from={from}
            data-tone={team ? "team" : "green"}
            style={{ "--print": team?.gradient ?? "var(--gpl-green)", "--print-color": team?.color ?? "var(--gpl-green)", "--rip-ms": `${RIP_MS}ms` }}
            aria-hidden="true"
        >
            {present ? (
                <>
                    {["left", "right"].map((side) => (
                        <span key={side} className={`${css.sheet} ${css[`sheet_${side}`]}`}>
                            <span className={css.sheet_edge} style={{ clipPath: TEAR[side].paper }} />
                            <span className={css.ground} style={{ clipPath: TEAR[side].print }} />
                        </span>
                    ))}
                    <span className={css.live}>
                        <Print words={words} pemType={pemType} />
                    </span>
                </>
            ) : (
                <>
                    {["right", "left"].map((side) => (
                        <span key={side} className={`${css.half} ${css[`half_${side}`]}`}>
                            <span className={css.sheet_edge} style={{ clipPath: TEAR[side].paper }} />
                            <span className={css.half_print} style={{ clipPath: TEAR[side].print }}>
                                <Print words={words} pemType={pemType} />
                            </span>
                        </span>
                    ))}
                    {SCRAPS.map((style, i) => (
                        <span key={i} className={css.scrap} data-paper={i % 3} style={style} />
                    ))}
                </>
            )}
        </div>
    );
};

const usePaper = () => {
    useEffect(() => {
        loadGplIntro();
    }, []);
};

export const GplStinger = ({ seriesState: s, setsToWin, pemType }) => {
    usePaper();
    const { cue } = useCueFlow(s, setsToWin, { delay: LAND_MS });
    const words = cue ? getPemExtendedCue(s) ?? getPemStingerCue(s, setsToWin) : null;

    return (
        <AnimatePresence>
            {cue && words ? <Poster key={cue.key} words={words} team={cue.kind === "set" ? cue.team : null} from={cue.side ?? "both"} pemType={pemType} /> : null}
        </AnimatePresence>
    );
};

export const GplFinish = ({ show, seriesState: s, setsToWin, pemType }) => {
    const leftWon = (s.playerWonSets ?? 0) >= (s.playerLostSets ?? 0);
    const team = leftWon ? s.leftTeam : s.rightTeam;
    const [a, b] = setsToWin === 1 ? [s.roundWins ?? 0, s.roundLosses ?? 0] : [s.playerWonSets ?? 0, s.playerLostSets ?? 0];

    return (
        <AnimatePresence>
            {show ? <Poster key="finish" words={{ text: `Team ${team?.name}`, sub: `Wins the series ${Math.max(a, b)}-${Math.min(a, b)}` }} team={team} from={leftWon ? "left" : "right"} pemType={pemType} /> : null}
        </AnimatePresence>
    );
};
