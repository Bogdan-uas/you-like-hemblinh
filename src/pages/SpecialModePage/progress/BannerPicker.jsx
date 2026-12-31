import { useEffect, useState } from "react";
import css from "./BannerPicker.module.css";
import players from "../../PlayersPage/Players.module.css";
import page from "../SpecialModePage.module.css";
import { Dialog } from "../../PlayersPage/Dialog.jsx";
import { EmblemBanner } from "../../../teamLogos/EmblemBanner.jsx";
import { DEFAULT_BANNERS, EMBLEM_PLACES } from "../../../teamLogos/collectorArt.js";
import { FitText } from "../series/hud/FitText.jsx";
import { getAllTeams64 } from "../logic/teams.js";
import { BANNER_PLACES, readBanners } from "./emblemBanners.js";
import { getProgress, progressHangBanners } from "./progressStore.js";
import { levelInfo } from "./progressConfig.js";

const TEAMS = getAllTeams64().map((team) => ({ ...team, id: String(team.id) }));
const TEAM_BY_ID = Object.fromEntries(TEAMS.map((team) => [team.id, team]));
const AT_ONCE = 8;
const PER_FRAME = 2;
const AFTER_OPENING = 260;

const drawEight = () => {
    const pool = TEAMS.map(({ id }) => id);
    return Array.from({ length: BANNER_PLACES }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
};

function Choice({ onClose }) {
    const [ids, setIds] = useState(() => readBanners(getProgress().progress.banners) ?? DEFAULT_BANNERS);
    const [place, setPlace] = useState(0);
    const [drawn, setDrawn] = useState(AT_ONCE);
    const { level } = levelInfo(getProgress().progress.xp);

    useEffect(() => {
        if (drawn >= TEAMS.length) return undefined;
        let frame = 0;
        const later = setTimeout(() => {
            frame = requestAnimationFrame(() => setDrawn(drawn + PER_FRAME));
        }, drawn === AT_ONCE ? AFTER_OPENING : 0);
        return () => {
            clearTimeout(later);
            cancelAnimationFrame(frame);
        };
    }, [drawn]);

    const hang = (id) => {
        const from = ids.indexOf(id);
        setIds(ids.map((other, i) => (i === place ? id : i === from ? ids[place] : other)));
        setPlace((place + 1) % BANNER_PLACES);
    };

    const [x, y] = EMBLEM_PLACES[place];

    return (
        <>
            <div className={css.choice}>
                <div className={css.side}>
                    <div className={css.emblem}>
                        <svg viewBox="-80 -84 160 160" className={css.art} aria-hidden="true">
                            <circle r="59" fill="none" stroke="#7a5310" strokeWidth="4.4" />
                            <circle r="59" fill="none" stroke="#f0cd6d" strokeWidth="2.6" />
                            <circle r="46" fill="#ffffff" stroke="#2e2f42" strokeWidth="5" />
                            <g className={css.glow} style={{ transform: `translate(${x / 1.6}%, ${y / 1.6}%)` }}>
                                <rect x="-15.5" y="-18" width="31" height="35.5" rx="5" fill="#fff6da" stroke="#747bff" strokeWidth="2" />
                            </g>
                            {ids.map((id, i) => (
                                <g key={EMBLEM_PLACES[i].join()} transform={`translate(${EMBLEM_PLACES[i].join(" ")})`}>
                                    <g key={id} className={css.hung}>
                                        <EmblemBanner team={TEAM_BY_ID[id]} />
                                    </g>
                                </g>
                            ))}
                        </svg>
                        <span className={css.level}><FitText watch={level}>{level}</FitText></span>
                        {ids.map((id, i) => {
                            const [left, top] = EMBLEM_PLACES[i];
                            return (
                                <button
                                    key={EMBLEM_PLACES[i].join()}
                                    type="button"
                                    className={css.place}
                                    style={{ left: `${((left + 80) / 160) * 100}%`, top: `${((top + 84) / 160) * 100}%` }}
                                    aria-pressed={i === place}
                                    title={`Team ${TEAM_BY_ID[id].name}`}
                                    onClick={() => setPlace(i)}
                                />
                            );
                        })}
                    </div>
                    <p className={css.hint}>Click on a place around the level, then on the banner you want there. A banner that already hangs somewhere else swaps places.</p>
                    <div className={css.quick}>
                        <button type="button" className={css.small} onClick={() => setIds(drawEight())}>Random banners</button>
                        <button type="button" className={css.small} onClick={() => setIds(DEFAULT_BANNERS)}>Standard banners</button>
                    </div>
                </div>
                <div className={css.grid}>
                    {TEAMS.map((team, i) => (
                        <button key={team.id} type="button" className={css.team} aria-pressed={ids.includes(team.id)} aria-label={`Team ${team.name}`} title={`Team ${team.name}`} onClick={() => hang(team.id)}>
                            {i < drawn ? (
                                <svg viewBox="-13 -15 26 30" className={css.banner} aria-hidden="true">
                                    <EmblemBanner team={team} />
                                </svg>
                            ) : null}
                        </button>
                    ))}
                </div>
            </div>
            <div className={`${players.dialog_buttons} ${css.buttons}`}>
                <button type="button" className={page.cancel_button} onClick={onClose}>Cancel</button>
                <button
                    type="button"
                    className={page.gamble_button}
                    onClick={() => {
                        progressHangBanners(ids);
                        onClose();
                    }}
                >
                    Save
                </button>
            </div>
        </>
    );
}

export function BannerPicker({ className }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
        <>
            <button
                type="button"
                className={className}
                onClick={(event) => {
                    event.stopPropagation();
                    setOpen(true);
                }}
            >
                Choose the banners
            </button>
            <span hidden onClick={(event) => event.stopPropagation()}>
                <Dialog open={open} title="Choose your eight banners" className={css.dialog} onClose={close}>
                    <Choice onClose={close} />
                </Dialog>
            </span>
        </>
    );
}
