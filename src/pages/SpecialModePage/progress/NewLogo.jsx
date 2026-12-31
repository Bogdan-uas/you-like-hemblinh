// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import css from "./Logos.module.css";
import { TeamPennant } from "../../../teamLogos/TeamBanner.jsx";
import { getAllTeams64 } from "../logic/teams.js";

export function NewLogo({ logo }) {
    const teams = getAllTeams64();
    const team = teams.find(({ id }) => String(id) === logo.team);
    if (!team) return null;
    const isLast = logo.count >= teams.length;
    return (
        <motion.div className={css.news} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <TeamPennant team={team} className={css.news_banner} />
            <span className={css.news_text}>
                <span className={css.news_kicker}>{isLast ? "Your logo collection is complete!" : "New logo in your collection!"}</span>
                <span className={css.news_name}>Team {team.name}</span>
                <span className={css.news_count}>{logo.count} of {teams.length} logos</span>
                {isLast ? <span className={css.news_count}>The Collector set is waiting for you in the Logos tab.</span> : null}
            </span>
        </motion.div>
    );
}
