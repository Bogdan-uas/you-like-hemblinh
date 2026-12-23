import { NeededPerkTag } from "../progress/HudPerks.jsx";
import CountUp from "react-countup";
import css from "../SpecialModePage.module.css";
import { NeededSpot } from "../components/NeededSpot.jsx";
import { useCompact } from "../../../components/FitBox/compact.js";

export function SwissTournamentView({ view, renderers }) {
    const {
        showPickemLine2,
        tournamentResults,
        neededPickemPoints,
        viewPhase,
        swissToRender,
        hasSkylinesSwitch,
    } = view;
    const { renderResultsNav, getStageTitleForView, renderPlayoffsBracket, renderSwissBracket, renderEndRow } = renderers;
    const compact = useCompact();
    const endRow = showPickemLine2 ? renderEndRow(tournamentResults?.winner) : null;

    return (
        <>
                        {compact ? null : renderResultsNav()}
                        <div className={css.bracket_container} style={{ alignItems: "flex-start" }}>
                            {compact ? renderResultsNav() : null}

                            {showPickemLine2 ? null : (
                                <NeededSpot>
                                    <span className={css.match_modal_prompt}>Needed Pick&apos;em points:</span>
                                    <span className={css.points}>
                                        <CountUp start={0} duration={1.2} end={neededPickemPoints} key={neededPickemPoints} />
                                        <NeededPerkTag value={neededPickemPoints} />
                                    </span>
                                </NeededSpot>
                            )}

                            <div className={css.swiss_area} style={{ marginTop: 64, transition: "none" }}>
                                <div className={css.stage_title} style={endRow ? { marginBottom: 0 } : undefined}>
                                    {getStageTitleForView()}
                                </div>
                                {endRow ? <div style={{ marginBottom: 16, transition: "none" }}>{endRow}</div> : null}

                                {viewPhase === "playoffs" && hasSkylinesSwitch ? (
                                    <div className={css.playoffs_area} style={{ height: 728, display: "flex", alignItems: "center", transition: "none" }}>{renderPlayoffsBracket()}</div>
                                ) : viewPhase === "playoffs" ? renderPlayoffsBracket() : renderSwissBracket(swissToRender)}
                            </div>
                        </div>
        </>
    );
}
