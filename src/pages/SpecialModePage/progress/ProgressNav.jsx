import css from "./Progress.module.css";
import page from "../SpecialModePage.module.css";
import { QualifierGroupNav } from "../components/QualifierGroupNav.jsx";
import { progressTabsOf } from "./progressUi.js";
import { useActiveGame } from "../../../components/GameShell/activeGame.js";
import { badgeClassOf, tabsClassOf, useWorn } from "./cosmeticLooks.js";

export function ProgressNav({ tab, onTab, unseen = 0, unseenTasks = 0, pointsReady = false, showmanReady = false, anchorId = "progress-tabs" }) {
    const worn = useWorn();
    const tabs = progressTabsOf(useActiveGame());
    return (
        <div className={`${css.screen_sticky_nav} ${tabsClassOf(worn.tabs)}`} data-no-fit="">
            <span className={`${page.second_header} ${css.screen_sticky_nav_bg}`} aria-hidden="true" />
            <QualifierGroupNav
                value={tab}
                onChange={onTab}
                groups={tabs}
                anchorId={anchorId}
                labelOf={(key) => {
                    if (key === "level")
                        return (
                            <span className={css.tab_label} title={pointsReady ? "Skill points to spend" : undefined}>
                                Level
                                {pointsReady ? <span className={css.tab_points} aria-hidden="true" /> : null}
                            </span>
                        );
                    if (key === "stats") return "Stats";
                    if (key === "logos") return "Logos";
                    if (key === "showman")
                        return (
                            <span className={css.tab_label} title={showmanReady ? "Showman points to spend" : undefined}>
                                Showman
                                {showmanReady ? <span className={css.tab_points} aria-hidden="true" /> : null}
                            </span>
                        );
                    const count = key === "tasks" ? unseenTasks : unseen;
                    return (
                        <span className={css.tab_label}>
                            {key === "tasks" ? "Tasks" : "Achievements"}
                            {count ? <span className={`${css.tab_new} ${badgeClassOf(worn.badge)}`}>{count > 99 ? "99+" : count}</span> : null}
                        </span>
                    );
                }}
            />
        </div>
    );
}
