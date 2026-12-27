import css from "../SpecialModePage.module.css";
import "./IntroSkins.css";
import { TeamCircle } from "../components/SwissMatch.jsx";
import { CST_GROUPS } from "../logic/cst.js";
import { PEM_QUALIFIED_HIGHLIGHT } from "../logic/pemConfig.js";
import { PEM_MAIN_GROUPS, buildPemMainEventTeams } from "../logic/pemSeries.jsx";
import { PEM_BIG_STAGE2_AUTO_COUNT, buildPemStage1Teams, pemStage1GroupsOf } from "../logic/pemStage1.jsx";
import { FIVEFOLD_MASTERS_TYPE_ID, NIGHTFALL_MASTERS_TYPE_ID } from "../logic/masters.jsx";
import { QUALIFIER_GROUPS, PLAY_IN_GROUP } from "../logic/qualifier.jsx";
import { FadeOut } from "../components/FadeOut.jsx";
import { PbsTeamTags } from "../components/PbsDraftShow.jsx";
import { PBS_POT_SIZE } from "../logic/pbsConfig.js";
import { splitPbsEntrants } from "../logic/pbs.jsx";
import { SKYLINES_FLOOR_COUNT, getSkylinesFloorName } from "../logic/skylines.jsx";
import { OFFICIAL_STAGE3_AUTO_COUNT, OFFICIAL_STAGE2_AUTO_COUNT, OFFICIAL_TEAM_COUNT } from "../logic/gameConstants.js";
import { useSeason, seasonPosition } from "../logic/seasons.js";

function SeasonIntroTag() {
    const season = useSeason();
    const position = seasonPosition(season);
    if (!position) return null;
    const text = season.exhibition ? "Exhibition · outside the Season" : position.live ? `Season ${position.number} · ${position.label}` : null;
    if (!text) return null;
    return <span data-intro-tag className={css.season_intro_tag}>{text}</span>;
}

const PBS_INTRO_STAGES = { ro16: "Stage II", qf: "Finals" };

export function TournamentIntros({ intro, phase, labels, tournament }) {
    const { showTournamentIntro, handleCloseTournamentIntro } = intro;
    const { isQualifierPhase, isCstPhase, isEclPhase, isPemMainPhase, isPemBigSeries, isGccPhase, isGplMainPhase, isPbsPhase, isSkylinesPhase, isPgxCmPhase, isPgxImPhase, isPgxMainPhase, isEssLqPhase, isEssChPhase, isEssMainPhase, isSwcScPhase, isSwcMainPhase, isEwcOqPhase, isEwcMainPhase, isPmsGroupsPhase, isPmsShowdownPhase, isPmsFinalPhase, isPmWorldPhase, isOpsEventPhase } = phase;
    const { renderQualifierTitle, renderCstTitle, eclLabel, pemLabel, gccLabel, pbsLabel, skylinesLabel, pgxCmLabel, pgxImLabel, pgxGmLabel, essLqLabel, essChLabel, essLabel, swcScLabel, swcLabel, ewcOqLabel, ewcLabel, premierLabel, tournamentLabel } = labels;
    const { ecl, pemSeries, leaderboard, qualifier, teamRatings, cst, pemStage1, pemMain, gcc, gplSeries, pbs, pbsTeamsById, skylines, pgxSeries, pgxCm, pgxIm, essSeries, essLq, essCh, essFin, swcSc, swcMain, ewcOq, ewcMain, premierEvent } = tournament;
    const isPgxPhase = isPgxCmPhase || isPgxImPhase || isPgxMainPhase || isEssLqPhase || isEssChPhase || isEssMainPhase || isSwcScPhase || isSwcMainPhase || isEwcOqPhase || isEwcMainPhase || isPmsGroupsPhase || isPmsShowdownPhase || isPmsFinalPhase || isPmWorldPhase || isOpsEventPhase;

    const renderTeamsIntro = (titleNode, sections) => (
        <div data-intro className={css.intro_overlay}>
            <div className={css.intro_content}>
                <div className={css.fade_in}>
                    <div
                        data-intro-title
                        className={css.game_title}
                        style={{ fontSize: "44px", fontStyle: "italic", marginBottom: 18, textTransform: "none" }}
                    >
                        {titleNode}
                    </div>
                </div>

                {sections.map((section, i) => (
                    <div
                        key={section.title}
                        className={[css.fade_in, css.fade_in_delay, css.fade_in_delay_more][Math.min(i, 2)]}
                        style={{ marginTop: i ? 22 : 0, width: "100%" }}
                        data-intro-part
                    >
                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                            {section.title}
                        </div>
                        <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: section.width ?? "60%", margin: "0 auto" }}>
                            {(section.teams || []).map((t) => (
                                <TeamCircle
                                    key={t.id}
                                    team={t}
                                    showRating
                                    ratingValue={teamRatings[t.id] ?? 0}
                                    specialStyle={{ width: "48px", height: "48px", ...(section.highlighted ? PEM_QUALIFIED_HIGHLIGHT : {}) }}
                                />
                            ))}
                        </div>
                    </div>
                ))}

                <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                    <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );

    const pbsPlan = pbs?.draft?.plan ?? (pbs?.draft?.entrants ? splitPbsEntrants(pbs.draft.entrants) : null);
    const pbsStageTitle = PBS_INTRO_STAGES[pbs?.draft?.round] ?? null;
    const pbsStatus = pbsPlan?.status ?? pbs?.status ?? {};
    const pbsSeedIds = (pbs?.seeds || []).map((team) => team.id);
    const pbsHigh = pbsPlan?.high ?? pbsSeedIds.slice(0, PBS_POT_SIZE);
    const pbsLow = pbsPlan?.low ?? pbsSeedIds.slice(PBS_POT_SIZE);

    const renderPbsCircle = (teamId) => (
        <TeamCircle
            key={teamId}
            team={pbsTeamsById?.[teamId]}
            showRating
            ratingValue={teamRatings[teamId] ?? 0}
            specialStyle={{ width: "48px", height: "48px" }}
        />
    );


    return (
        <>
                {showTournamentIntro ? <SeasonIntroTag /> : null}
                <FadeOut variant="overlay">{showTournamentIntro && isQualifierPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {renderQualifierTitle({ badgeHeight: 46, gap: 10 })}
                                </div>

                                {[...(qualifier?.[PLAY_IN_GROUP] ? [PLAY_IN_GROUP] : []), ...QUALIFIER_GROUPS].map((group, groupIndex) => (
                                    <div
                                        key={group}
                                        className={groupIndex === 0 ? undefined : css.fade_in_delay}
                                        style={{ marginTop: groupIndex === 0 ? 0 : 22 }}
                                        data-intro-part
                                    >
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            {group === PLAY_IN_GROUP ? "Play-in" : `Group ${group}`}
                                        </div>

                                        <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "60%", margin: "0 auto" }}>
                                            {(qualifier?.[group]?.teams || []).map((t, i) => (t ? (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "48px", height: "48px" }}
                                                />
                                            ) : (
                                                <div key={`play-in-${i}`} className={css.placeholder_circle} style={{ width: 48, height: 48, fontSize: 20 }} title="Winner of the Play-in">?</div>
                                            )))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isCstPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {renderCstTitle(null)}
                                </div>
                            </div>

                            <div className={css.fade_in_delay} style={{ flexDirection: "row", alignItems: "flex-start", gap: 56, justifyContent: "center" }}>
                                {CST_GROUPS.map((group) => (
                                    <div data-intro-part key={group} data-intro-group style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            Group {group}
                                        </div>

                                        <div data-intro-teams style={{ display: "flex", flexDirection: "row", gap: 10, alignItems: "center" }}>
                                            {(cst?.[group]?.teams || []).map((t) => (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "48px", height: "48px" }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEclPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {eclLabel}
                                </div>
                            </div>

                            <div data-intro-part className={css.fade_in_delay}>
                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    All teams
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "60%", margin: "0 auto" }}>
                                    {(ecl?.teams || []).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPemMainPhase && isPemBigSeries && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {pemLabel}
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    {pemSeries?.type === FIVEFOLD_MASTERS_TYPE_ID ? "Auto-qualifiers to the Main Bracket" : "Auto-qualifiers to Stage II"}
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "36%", margin: "0 auto" }}>
                                    {(pemSeries?.seeds?.mainEvent || []).slice(0, PEM_BIG_STAGE2_AUTO_COUNT).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div data-intro-part className={css.fade_in_delay} style={{ marginTop: 22 }}>
                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    Qualifiers to Stage I
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", margin: "0 auto" }}>
                                    {buildPemStage1Teams(pemSeries).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{
                                                width: "48px",
                                                height: "48px",
                                                ...((pemSeries?.qualified || []).some((q) => q.id === t.id) ? PEM_QUALIFIED_HIGHLIGHT : {}),
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: 72, justifyContent: "center", marginTop: 22 }}>
                                {PEM_MAIN_GROUPS.map((group) => (
                                    <div data-intro-part key={group} data-intro-group style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            Group {group}
                                        </div>

                                        <div data-intro-teams style={{ display: "flex", flexDirection: "row", gap: 10, alignItems: "center" }}>
                                            {(pemStage1?.[group]?.teams || []).map((t) => (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "48px", height: "48px" }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPemMainPhase && !isPemBigSeries && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                        display: "inline-flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 10,
                                    }}
                                >
                                    <span>{pemLabel}</span>
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    All teams
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "100%", margin: "0 auto" }}>
                                    {buildPemMainEventTeams(pemSeries).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{
                                                width: "48px",
                                                height: "48px",
                                                ...((pemSeries?.qualified || []).some((q) => q.id === t.id) ? PEM_QUALIFIED_HIGHLIGHT : {}),
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className={css.fade_in_delay} style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: pemSeries?.type === NIGHTFALL_MASTERS_TYPE_ID ? 48 : 72, justifyContent: "center", marginTop: 22 }}>
                                {(pemSeries?.type === NIGHTFALL_MASTERS_TYPE_ID ? pemStage1GroupsOf(pemStage1) : PEM_MAIN_GROUPS).map((group) => (
                                    <div data-intro-part key={group} data-intro-group style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            Group {group}
                                        </div>

                                        <div data-intro-teams style={{ display: "flex", flexDirection: "row", gap: 10, alignItems: "center" }}>
                                            {((pemSeries?.type === NIGHTFALL_MASTERS_TYPE_ID ? pemStage1 : pemMain)?.[group]?.teams || []).map((t) => (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "48px", height: "48px" }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isGccPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {gccLabel}
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    All teams
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "60%", margin: "0 auto" }}>
                                    {(gcc?.teams || []).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className={css.fade_in_delay} style={{ flexDirection: "row", alignItems: "flex-start", gap: 56, justifyContent: "center", marginTop: 22 }}>
                                {(gcc?.pots || []).map((pot, potIndex) => (
                                    <div data-intro-part key={potIndex} data-intro-group style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            Pot {potIndex + 1}
                                        </div>

                                        <div data-intro-teams style={{ display: "flex", flexDirection: "row", gap: 10, alignItems: "center" }}>
                                            {pot.map((t) => (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "48px", height: "48px" }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isGplMainPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {tournamentLabel}
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    {pemSeries?.type === FIVEFOLD_MASTERS_TYPE_ID ? "Auto-qualifiers to the Main Bracket" : "Auto-qualifiers to Stage II"}
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "36%", margin: "0 auto" }}>
                                    {(gplSeries?.seeds?.stage2Auto || []).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div data-intro-part className={css.fade_in_delay} style={{ marginTop: 22 }}>
                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    Qualifiers to Stage I
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "60%", margin: "0 auto" }}>
                                    {(gplSeries?.seeds?.stage1 || []).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPbsPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                        textTransform: "none",
                                    }}
                                >
                                    {pbsLabel}
                                    {pbsStageTitle ? <> | {pbsStageTitle}</> : null}
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    {pbsStageTitle ? `All teams to ${pbsStageTitle}` : "All teams"}
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "100%", margin: "0 auto" }}>
                                    {[...pbsHigh, ...pbsLow].map(renderPbsCircle)}
                                </div>
                            </div>

                            <div className={`${css.fade_in_delay} ${css.pbs_intro_pots}`}>
                                {[["High-Seed Pot", pbsHigh], ["Low-Seed Pot", pbsLow]].map(([title, ids]) => (
                                    <div data-intro-part key={title} className={css.pbs_intro_pot}>
                                        <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                            {title}
                                        </div>
                                        <div data-intro-pot className={css.pbs_intro_row}>
                                            {ids.map((teamId) => (
                                                <div key={teamId} className={css.pbs_intro_team}>
                                                    {renderPbsCircle(teamId)}
                                                    <PbsTeamTags seed={pbsStatus[teamId]?.seed} bounty={pbsStatus[teamId]?.bounty ?? 0} vertical />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPgxCmPhase && renderTeamsIntro(
                    renderQualifierTitle({ badgeHeight: 40, label: pgxCmLabel }),
                    [
                        { title: "Group Stage", teams: pgxCm?.directTeams, width: "40%" },
                        { title: "Play-ins", teams: pgxCm?.playIn?.teams, width: "70%" },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPgxImPhase && renderTeamsIntro(
                    pgxImLabel,
                    [
                        { title: "Main Bracket", teams: pgxIm?.direct, width: "50%" },
                        { title: "Entry Round", teams: pgxIm?.entry?.teams, width: "50%" },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPgxMainPhase && renderTeamsIntro(
                    pgxGmLabel,
                    [
                        { title: "Invited via the Leaderboard", teams: pgxSeries?.seeds?.gm, width: "50%" },
                        { title: "Winner of PGX International Masters", teams: pgxSeries?.imChampion ? [pgxSeries.imChampion] : [], width: "50%" },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEssLqPhase && renderTeamsIntro(
                    renderQualifierTitle({ badgeHeight: 40, label: essLqLabel }),
                    ["A", "B", "C", "D"].map((group) => ({ title: `Ladder ${group}`, teams: essLq?.ladders?.[group]?.teams, width: "70%" }))
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEssChPhase && renderTeamsIntro(
                    essChLabel,
                    [
                        { title: "Invited via the Leaderboard", teams: essCh?.directTeams, width: "60%" },
                        { title: "Qualified via the Ladder Qualifier", teams: essCh?.ladderQualified, width: "50%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEssMainPhase && renderTeamsIntro(
                    essLabel,
                    [
                        { title: "Invited via the Leaderboard", teams: essSeries?.seeds?.finals, width: "50%" },
                        { title: "Qualified via the Challenger", teams: essFin?.teams?.slice(6), width: "50%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isSwcScPhase && renderTeamsIntro(
                    renderQualifierTitle({ badgeHeight: 40, label: swcScLabel }),
                    ["A", "B"].map((group) => ({ title: `Bracket ${group}`, teams: swcSc?.brackets?.[group]?.teams, width: "70%" }))
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isSwcMainPhase && renderTeamsIntro(
                    swcLabel,
                    [
                        { title: "Invited via the Leaderboard", teams: swcMain?.directTeams, width: "50%" },
                        { title: "Qualified via the Storm Chase", teams: swcMain?.chaseQualified, width: "50%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPmsGroupsPhase && renderTeamsIntro(
                    renderQualifierTitle({ badgeHeight: 40, label: premierLabel }),
                    ["A", "B", "C", "D"].map((group) => ({ title: `Group ${group}`, teams: premierEvent?.groups?.[group]?.teams, width: "25%" })),
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPmsShowdownPhase && renderTeamsIntro(
                    premierLabel,
                    [
                        { title: "Dropped from the Premier Season Groups", teams: premierEvent?.fromGroups, width: "60%" },
                        { title: "Invited via the Leaderboard", teams: premierEvent?.direct, width: "40%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPmsFinalPhase && renderTeamsIntro(
                    premierLabel,
                    [
                        { title: "Qualified via the Premier Season Groups", teams: premierEvent?.fromGroups, width: "70%" },
                        { title: "Qualified via the Premier Season Showdown", teams: premierEvent?.fromShowdown, width: "30%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isPmWorldPhase && renderTeamsIntro(
                    premierLabel,
                    [
                        { title: "Qualified as Season winners", teams: premierEvent?.qualified, width: "40%", highlighted: true },
                        { title: "Invited via the Leaderboard", teams: premierEvent?.fill, width: "60%" },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "sdClash" && renderTeamsIntro(
                    premierLabel,
                    [
                        { title: "Straight to the Upper Quarterfinals", teams: premierEvent?.teams?.slice(0, 4), width: "40%", highlighted: true },
                        { title: "Opening Round", teams: premierEvent?.teams?.slice(4), width: "60%" },
                    ],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "lotusCh" && renderTeamsIntro(
                    premierLabel,
                    [{ title: "Two spots in the Lotus Asia Championship", teams: premierEvent?.teams, width: "60%" }],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "lotusMain" && renderTeamsIntro(
                    premierLabel,
                    ["A", "B"].map((group) => ({ title: `Group ${group}`, teams: premierEvent?.groups?.[group]?.teams, width: "50%" })),
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "nlMain" && renderTeamsIntro(
                    premierLabel,
                    [{ title: "Three lives each", teams: premierEvent?.teams, width: "60%", highlighted: true }],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "eloMain" && renderTeamsIntro(
                    premierLabel,
                    [{ title: "Climb into the top 8 by Elo", teams: premierEvent?.teams, width: "60%" }],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "fortuneMain" && renderTeamsIntro(
                    premierLabel,
                    [{ title: "Every round is a new draw", teams: premierEvent?.teams, width: "60%" }],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "compassMain" && renderTeamsIntro(
                    premierLabel,
                    [
                        { title: "Starts as King", teams: premierEvent?.teams?.slice(0, 1), width: "40%", highlighted: true },
                        { title: "Challengers", teams: premierEvent?.teams?.slice(1), width: "60%" },
                    ],
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isOpsEventPhase && premierEvent?.kind === "islandMain" && renderTeamsIntro(
                    premierLabel,
                    (premierEvent?.rounds?.[0]?.pods ?? []).map((pod) => ({ title: `Pod ${pod.key}`, teams: pod.teams, width: "50%" })),
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEwcOqPhase && renderTeamsIntro(
                    renderQualifierTitle({ badgeHeight: 40, label: ewcOqLabel }),
                    [
                        { title: "Play-in", teams: ewcOq?.playIn?.teams, width: "40%" },
                        { title: "Group Stage", teams: (ewcOq?.teams || []).filter((team) => !(ewcOq?.playIn?.teams || []).some((p) => p.id === team.id)), width: "60%" },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isEwcMainPhase && renderTeamsIntro(
                    ewcLabel,
                    [
                        { title: "Invited via the Leaderboard", teams: ewcMain?.directTeams, width: "70%" },
                        { title: "Qualified via the Open Qualifier", teams: ewcMain?.oqQualified, width: "30%", highlighted: true },
                    ]
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && isSkylinesPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 8,
                                        textTransform: "none",
                                    }}
                                >
                                    {skylinesLabel}
                                </div>
                                <div data-intro-caption className={css.skylines_intro_caption}>
                                    Places {skylines?.firstPlace ?? 33}-{(skylines?.firstPlace ?? 33) + 31} of the Leaderboard move into the building. 1st on a Floor goes up 2 Floors, 2nd up 1, 3rd down 1 and 4th down 2.
                                </div>
                            </div>

                            <div data-intro-tower className={`${css.fade_in_delay} ${css.skylines_intro_tower}`}>
                                {(skylines?.startFloors || []).map((teams, i) => (
                                    <div
                                        key={i}
                                        data-intro-floor
                                        className={`${css.skylines_intro_floor} ${i === 0 ? css.skylines_intro_floor_penthouse : ""} ${i === SKYLINES_FLOOR_COUNT - 1 ? css.skylines_intro_floor_ground : ""}`}
                                    >
                                        <span data-intro-floor-name className={css.skylines_intro_floor_name}>{getSkylinesFloorName(i + 1)}</span>
                                        <div data-intro-floor-teams className={css.skylines_intro_floor_teams}>
                                            {teams.map((t) => (
                                                <TeamCircle
                                                    key={t.id}
                                                    team={t}
                                                    showRating
                                                    ratingValue={teamRatings[t.id] ?? 0}
                                                    specialStyle={{ width: "40px", height: "40px" }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={css.fade_in_delay_more} style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
                <FadeOut variant="overlay">{showTournamentIntro && !isQualifierPhase && !isCstPhase && !isEclPhase && !isPemMainPhase && !isGccPhase && !isGplMainPhase && !isPbsPhase && !isSkylinesPhase && !isPgxPhase && (
                    <div data-intro className={css.intro_overlay}>
                        <div className={css.intro_content}>
                            <div className={css.fade_in}>
                                <div
                                    data-intro-title
                                    className={css.game_title}
                                    style={{
                                        fontSize: "44px",
                                        fontStyle: "italic",
                                        marginBottom: 18,
                                    }}
                                >
                                    {tournamentLabel}
                                </div>

                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    Auto-qualifiers for Stage III
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "50%", margin: "0 auto" }}>
                                    {leaderboard.sorted.slice(0, OFFICIAL_STAGE3_AUTO_COUNT).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div data-intro-part className={css.fade_in_delay} style={{ marginTop: 22, width: "100%" }}>
                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    Auto-qualifiers for Stage II
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "50%", margin: "0 auto" }}>
                                    {leaderboard.sorted.slice(OFFICIAL_STAGE3_AUTO_COUNT, OFFICIAL_STAGE3_AUTO_COUNT + OFFICIAL_STAGE2_AUTO_COUNT).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div data-intro-part className={css.fade_in_delay_more} style={{ marginTop: 22, width: "100%" }}>
                                <div data-intro-head className={css.game_title} style={{ fontSize: "32px", marginBottom: 12 }}>
                                    Qualifiers for Stage I
                                </div>

                                <div data-intro-teams style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: "50%", margin: "0 auto" }}>
                                    {leaderboard.sorted.slice(OFFICIAL_STAGE3_AUTO_COUNT + OFFICIAL_STAGE2_AUTO_COUNT, OFFICIAL_TEAM_COUNT).map((t) => (
                                        <TeamCircle
                                            key={t.id}
                                            team={t}
                                            showRating
                                            ratingValue={teamRatings[t.id] ?? 0}
                                            specialStyle={{ width: "48px", height: "48px" }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
                                <button className={css.gamble_button} onClick={handleCloseTournamentIntro} data-proceed-button>
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}</FadeOut>
        </>
    );
}
