import { memo } from "react";
import css from "./Players.module.css";
import { BarDecor } from "../SpecialModePage/progress/Cosmetics.jsx";
import { levelInfo } from "../SpecialModePage/progress/progressConfig.js";
import { formatXp } from "../SpecialModePage/progress/progressUi.js";
import { Avatar, LevelText } from "./Avatar.jsx";
import { Banner } from "./banners.jsx";
import { TitleRibbon } from "./TitleRibbon.jsx";
import { TeamPill } from "./TeamPill.jsx";
import { TeamPennant } from "../../teamLogos/TeamBanner.jsx";
import { dayText, teamOf } from "./format.js";
import { lookNameOf, safeWorn } from "./worn.js";

export const ProfileHeader = memo(function ProfileHeader({ profile }) {
    const { name, picture, banner, facts, since } = profile;
    const team = teamOf(profile.team);
    const hung = team && profile.teamBanner !== false;
    const worn = safeWorn(facts?.worn);
    const info = levelInfo(facts?.xp ?? 0);
    const title = lookNameOf("title", worn.title);
    return (
        <header className={css.header} data-hung={hung || undefined} style={{ "--accent": team?.color ?? "#747bff" }}>
            <div className={css.header_banner}>
                <Banner banner={banner} />
            </div>
            {hung ? <TeamPennant key={team.id} team={team} className={css.header_pennant} /> : null}
            <div className={css.header_main}>
                <Avatar picture={picture} level={info.level} worn={worn} pantheon={!!facts?.pantheon} />
                <div className={css.header_text}>
                    <h1 className={css.header_name} translate={name ? "no" : undefined}>{name || "Your name"}</h1>
                    <div className={css.header_chips}>
                        {title ? <TitleRibbon name={title} level={info.level} shine /> : null}
                        {team ? <TeamPill team={team} /> : null}
                        {since ? <span className={css.since}>Here since {dayText(since)}</span> : null}
                    </div>
                </div>
            </div>
            <div className={css.level_row}>
                <span className={css.level_word}>Level</span>
                <span className={css.level_number}><LevelText level={info.level} look={worn.number} /></span>
                <span className={css.level_bar}>
                    <span className={css.level_fill} style={{ transform: `translateX(${(info.progress - 1) * 100}%)` }}>
                        <BarDecor kind={worn.bar} />
                    </span>
                </span>
                <span className={css.level_need}>{formatXp(info.need - info.into)} XP to Level {info.level + 1}</span>
            </div>
        </header>
    );
});
