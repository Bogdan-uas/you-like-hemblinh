import { useEffect, useRef } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FaBookOpen, FaBullseye, FaCalendarDays, FaDice, FaFlagCheckered, FaGamepad, FaRoute, FaSitemap, FaTrophy } from "react-icons/fa6";
import EpicTrophyIcon from "../../../components/EpicTrophyIcon/EpicTrophyIcon.jsx";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import page from "../SpecialModePage.module.css";
import pa from "./Pantheon.module.css";
import { ACHIEVEMENT_CATEGORIES, PANTHEON, pantheonProgress } from "./progressConfig.js";
import { PANTHEON_SET, PANTHEON_SPECTRUM } from "./skillTreeData.js";
import { formatXp } from "./progressUi.js";
import { PantheonCrown } from "./Cosmetics.jsx";
import { rubberPx as px } from "../../../rubber.js";

const CATEGORY_ICONS = { tournaments: FaTrophy, pickem: FaBullseye, matches: FaGamepad, stories: FaBookOpen, circuits: FaRoute, milestones: FaFlagCheckered, seasons: FaCalendarDays, benefits: FaSitemap, gambling: FaDice };

const SEATS = [...ACHIEVEMENT_CATEGORIES.filter((category) => !category.game), { key: "gambling", label: "Gambling Page" }];

const RING_RADIUS = 168;
const MIN_SHOWN_MS = 3400;

const rand = (seed) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
};

const dateOf = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const titleName = PANTHEON_SET.find((item) => item.category === "title")?.name;

export function PantheonCeremony({ award, onDone }) {
    const startedRef = useRef(Date.now());
    const doneRef = useRef(false);
    const finish = () => {
        if (doneRef.current || Date.now() - startedRef.current < MIN_SHOWN_MS) return;
        doneRef.current = true;
        onDone?.();
    };
    const finishRef = useRef(finish);
    finishRef.current = finish;

    useEffect(() => lockPageScroll(), []);

    useEffect(() => {
        const onKey = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (!e.repeat && (e.key === "Enter" || e.key === "Escape" || e.key === " ")) finishRef.current();
        };
        window.addEventListener("keydown", onKey, true);
        return () => window.removeEventListener("keydown", onKey, true);
    }, []);

    return (
        <motion.div className={pa.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} role="dialog" aria-label={PANTHEON.name}>
            <div className={pa.back} />
            <span className={pa.shafts} aria-hidden="true" />
            <div className={pa.stage}>
                <motion.span className={pa.halo_wrap} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, delay: 1.5, ease: [0.22, 1, 0.36, 1] }} aria-hidden="true">
                    <span className={pa.halo} />
                </motion.span>
                <motion.span className={pa.lock_ring} initial={{ opacity: 0, scale: 1.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 1.45, ease: [0.3, 0, 0.2, 1] }} aria-hidden="true" />
                <motion.span className={pa.lock_flash} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: [0, 0.95, 0], scale: [0.6, 1.25, 1.6] }} transition={{ duration: 1, delay: 1.9, times: [0, 0.2, 1] }} aria-hidden="true" />
                <span className={pa.ring_turn}>
                    {SEATS.map((category, i) => {
                        const Icon = CATEGORY_ICONS[category.key] ?? FaTrophy;
                        const angle = (-90 + (i * 360) / SEATS.length) * (Math.PI / 180);
                        const x = Math.cos(angle) * px(RING_RADIUS);
                        const y = Math.sin(angle) * px(RING_RADIUS);
                        const fromAngle = rand(i + 1) * Math.PI * 2;
                        const fromR = 520 + rand(i + 11) * 240;
                        return (
                            <motion.span
                                key={category.key}
                                className={pa.seat}
                                style={{ "--seat": PANTHEON_SPECTRUM[i % PANTHEON_SPECTRUM.length] }}
                                initial={{ x: Math.cos(fromAngle) * fromR, y: Math.sin(fromAngle) * fromR, rotate: rand(i + 21) * 540 - 270, scale: 0.4, opacity: 0 }}
                                animate={{ x, y, rotate: 0, scale: [0.4, 1, 1.18, 1], opacity: 1 }}
                                transition={{ duration: 1.1, delay: 0.25 + i * 0.09, ease: [0.22, 1, 0.36, 1], scale: { duration: 1.75, delay: 0.25 + i * 0.09, times: [0, 0.6, 0.8, 1] } }}
                            >
                                <Icon aria-hidden="true" />
                                <span className={pa.seat_label}>{category.label}</span>
                            </motion.span>
                        );
                    })}
                </span>
                <motion.span className={pa.trophy} initial={{ opacity: 0, y: 60, scale: 0.55 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.2, delay: 2.1, ease: [0.22, 1, 0.36, 1] }}>
                    <EpicTrophyIcon variant="pantheon" size={190} title={PANTHEON.name} />
                </motion.span>
            </div>
            <motion.div className={pa.text} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 2.9, ease: [0.22, 1, 0.36, 1] }}>
                <span className={pa.kicker}>Every achievement · every tier</span>
                <h2 className={pa.title}>{PANTHEON.name}</h2>
                <span className={pa.date}>Earned on {dateOf(award.at)}</span>
                <div className={pa.rewards}>
                    <span>{award.again ? "The XP came with your first award" : `+${formatXp(PANTHEON.xp)} XP · ${PANTHEON.levels} levels`}</span>
                    <span>Title: {titleName}</span>
                    <span>Pantheon set in the Showman tab</span>
                    <span className={pa.reward_crown}>
                        <PantheonCrown className={pa.inline_crown} />
                        Crown on your Level badge
                    </span>
                </div>
                <button type="button" className={`${page.confirm_button} ${pa.continue}`} onClick={() => finishRef.current()}>
                    Continue
                </button>
            </motion.div>
        </motion.div>
    );
}

export function PantheonSection({ progress }) {
    const award = progress.pantheon;
    const paid = !!progress.pantheonPaid;
    const { done, total } = pantheonProgress(progress.achievements);
    return (
        <div className={`${pa.shrine} ${award ? pa.shrine_earned : ""}`}>
            <span className={pa.plinth}>
                <span className={pa.plinth_trophy}>
                    <EpicTrophyIcon variant="pantheon" size={150} title={award ? PANTHEON.name : undefined} />
                </span>
                <span className={pa.plinth_top} />
                <span className={pa.plinth_plate}>{award ? dateOf(award.at) : `${done} / ${total}`}</span>
            </span>
            <div className={pa.shrine_text}>
                <b>{PANTHEON.name}</b>
                {award ? (
                    <span>
                        You maxed every tier of every achievement (Completionist not counted) and earned the award on {dateOf(award.at)}. {award.again ? "Its XP came with your first award," : `It gave you ${formatXp(PANTHEON.xp)} XP (${PANTHEON.levels} levels),`} the title {titleName}, the
                        Pantheon set in the Showman tab and the crown on your Level badge.
                    </span>
                ) : (
                    <>
                        <span>
                            Max every tier of every achievement (Completionist not counted) to earn it: {formatXp(PANTHEON.xp)} XP ({PANTHEON.levels} levels), the title {titleName}, a Pantheon set for the Showman tab that
                            no skill points can buy, and a crown on your Level badge. The Gambling Page achievements count too.
                            {paid ? " You already got its XP once, so earning it again gives back everything else, but not the XP." : ""}
                        </span>
                        <span className={pa.shrine_bar}>
                            <span style={{ transform: `scaleX(${done / total})` }} />
                        </span>
                        <span className={pa.shrine_steps}>
                            {done} / {total} steps · {total - done} to go
                        </span>
                    </>
                )}
            </div>
        </div>
    );
}

export function PantheonSeal({ progress }) {
    const award = progress.pantheon;
    const { done, total } = pantheonProgress(progress.achievements);
    if (award)
        return (
            <span className={pa.seal} title={`${PANTHEON.name} · earned on ${dateOf(award.at)}`}>
                <EpicTrophyIcon variant="pantheon" size={24} />
                {PANTHEON.name} · {dateOf(award.at)}
            </span>
        );
    return (
        <span className={pa.seal_open} title={`Max every achievement (Completionist not counted) to earn ${PANTHEON.name}`}>
            {PANTHEON.name}: {done} / {total}
        </span>
    );
}
