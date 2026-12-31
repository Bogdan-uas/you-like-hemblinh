import { memo, useEffect, useState } from "react";
import css from "./Logos.module.css";
import progress from "./Progress.module.css";
import page from "../SpecialModePage.module.css";
import { LogoPrize } from "./LogoPrize.jsx";
import { TeamPennant } from "../../../teamLogos/TeamBanner.jsx";
import { getAllTeams64 } from "../logic/teams.js";
import { FitText } from "../series/hud/FitText.jsx";

const TEAMS = getAllTeams64();
const AT_ONCE = 16;
const PER_FRAME = 4;

const LogoCard = memo(function LogoCard({ team, times, first, drawn }) {
    return (
        <li className={css.card} title={times ? `Champion guessed: ${times}× · First time: ${first}` : "Guess this champion in a Grand Final to get the logo."}>
            {drawn ? <TeamPennant team={team} empty={!times} /> : <span className={css.waiting} />}
            <span className={css.name}>
                <span className={`${page.team_circle} ${css.dot}`} style={{ background: team.color }} />
                <span className={css.label}><FitText watch={team.name}>Team {team.name}</FitText></span>
            </span>
            <span className={css.times} data-on={times > 0 || undefined}>{times ? `${times}×` : "–"}</span>
        </li>
    );
});

export function LogosTab({ progress: state }) {
    const { logos } = state.stats;
    const count = TEAMS.filter(({ id }) => logos[id]).length;
    const [drawn, setDrawn] = useState(AT_ONCE);

    useEffect(() => {
        if (drawn >= TEAMS.length) return undefined;
        const frame = requestAnimationFrame(() => setDrawn(drawn + PER_FRAME));
        return () => cancelAnimationFrame(frame);
    }, [drawn]);

    return (
        <div>
            <h3 className={progress.section_title}>Logo collection</h3>
            <div className={css.head}>
                <span className={css.count}><strong>{count}</strong> of {TEAMS.length} logos</span>
                <span className={css.bar}><span style={{ transform: `translateX(${(count / TEAMS.length - 1) * 100}%)` }} /></span>
                <p className={progress.note}>
                    {count >= TEAMS.length
                        ? "All 64 logos are yours. No champion can surprise you anymore!"
                        : "Pick the right winner of a Grand Final, and the logo of the new champion is yours. Every tournament with a champion counts, and so do the ones in your Hall of Fame."}
                </p>
            </div>
            <LogoPrize count={count} earned={!!state.logoPrize} />
            <ul className={css.grid}>
                {TEAMS.map((team, i) => (
                    <LogoCard key={team.id} team={team} times={logos[team.id]?.n ?? 0} first={logos[team.id]?.by} drawn={i < drawn} />
                ))}
            </ul>
        </div>
    );
}
