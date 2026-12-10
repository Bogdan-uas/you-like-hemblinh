import { useCallback, useEffect, useRef, useState } from "react";
import toast from "../logic/renderSafeToast.js";

export const QUICK_SIM_SCOPES = [
    { id: "stage", label: "Current stage", hint: "Plays every match until this stage is over, like Stage I or a Group Stage." },
    { id: "event", label: "Current event", hint: "Plays the rest of this event and stops at its Winners' Screen." },
    { id: "chain", label: "Whole tournament", hint: "Plays this event and every event after it, up to the Winners' Screen of the main event." },
];

const TICK_MS = 40;
const MAX_IDLE_TICKS = 200;

const scopeLabel = (id) => QUICK_SIM_SCOPES.find((scope) => scope.id === id)?.label ?? "Quick simulation";

export function useQuickSim(apiRef) {
    const [run, setRun] = useState(null);
    const runRef = useRef(null);
    const busyUntilRef = useRef(0);
    const idleRef = useRef({ ticks: 0, nav: 0 });

    const stop = useCallback((message = null, icon = "⏹️") => {
        if (!runRef.current) return;
        runRef.current = null;
        setRun(null);
        apiRef.current?.onStop?.();
        if (message) toast(message, { icon, duration: 4000 });
    }, [apiRef]);

    const start = useCallback((scope) => {
        const api = apiRef.current;
        if (!api || runRef.current) return;
        const next = { scope, startSig: api.stageSig, startedAt: Date.now() };
        runRef.current = next;
        busyUntilRef.current = 0;
        idleRef.current = { ticks: 0, nav: 0 };
        setRun(next);
        api.onStart?.();
    }, [apiRef]);

    useEffect(() => {
        if (!run) return undefined;

        const tick = () => {
            const api = apiRef.current;
            const current = runRef.current;
            if (!api || !current) return;
            const now = Date.now();
            if (now < busyUntilRef.current) return;
            const wait = (ms) => {
                busyUntilRef.current = now + ms;
            };
            const acted = (ms) => {
                idleRef.current.ticks = 0;
                wait(ms);
            };

            if (api.paused) return;

            if (api.progressSummaryOpen) {
                api.closeProgressSummary();
                acted(300);
                return;
            }

            const series = api.series;
            if (series?.active) {
                idleRef.current.ticks = 0;
                if (series.banner || series.pendingAction || api.introPlaying) return;
                if (series.tiebreakerPhase === "penalties") {
                    if (!api.buttonLocked && !series.penaltyResolved) {
                        api.penaltyShot();
                        wait(140);
                    }
                    return;
                }
                if (series.tiebreakerPhase && series.tiebreakerPhase !== "idle") {
                    if (!api.buttonLocked) {
                        api.gamble();
                        wait(140);
                    }
                    return;
                }
                if (!api.simulationRunning && !api.buttonLocked) {
                    api.startSimulation();
                    wait(90);
                }
                return;
            }

            if (api.matchModalOpen) {
                if (!api.hasChosen) {
                    if (Math.random() < 0.5) api.chooseLeft();
                    else api.chooseRight();
                    acted(70);
                    return;
                }
                api.startMatch();
                acted(160);
                return;
            }

            if (api.hostReveal) {
                api.finishHostReveal();
                acted(400);
                return;
            }

            if (api.tournamentIntro) {
                api.closeTournamentIntro();
                acted(500);
                return;
            }

            if (api.winnersScreen || api.pickemSummary) {
                if (current.scope !== "chain" || !api.hasNextEvent) {
                    stop(current.scope === "chain" ? "The whole tournament is simulated!" : current.scope === "event" ? "The event is simulated!" : "The stage is simulated!", "✅");
                    return;
                }
                if (api.winnersScreen) api.proceedFromWinners();
                else api.proceedToNextEvent();
                acted(700);
                return;
            }

            if (current.scope === "stage" && api.stageSig !== current.startSig) {
                stop("The stage is simulated!", "✅");
                return;
            }

            if (!api.bracketVisible) {
                idleRef.current.ticks += 1;
                if (idleRef.current.ticks > MAX_IDLE_TICKS) stop("The quick simulation stopped: there is no match to play right now.", "⏸️");
                return;
            }

            if (api.pbsDraftId) {
                idleRef.current.ticks = 0;
                if (api.alignView()) {
                    wait(450);
                    return;
                }
                if (api.pbsDraftLive && idleRef.current.skippedDraft !== api.pbsDraftId) {
                    idleRef.current.skippedDraft = api.pbsDraftId;
                    api.skipPbsDraft();
                    wait(400);
                }
                return;
            }

            if (api.alignView()) {
                acted(450);
                return;
            }

            const match = document.querySelector(api.currentMatchSelector);
            if (match) {
                idleRef.current.nav = 0;
                match.click();
                acted(130);
                return;
            }

            idleRef.current.ticks += 1;
            if (idleRef.current.ticks % 8 === 0) {
                const navs = [...document.querySelectorAll("[data-quick-nav]")].filter((button) => button.getAttribute("data-quick-nav") !== "active" && !button.disabled);
                if (navs.length) {
                    const target = navs[idleRef.current.nav % navs.length];
                    idleRef.current.nav += 1;
                    target.click();
                    wait(380);
                    return;
                }
            }
            if (idleRef.current.ticks > MAX_IDLE_TICKS) stop("The quick simulation stopped: there is no match to play right now.", "⏸️");
        };

        const timer = setInterval(tick, TICK_MS);
        return () => clearInterval(timer);
    }, [run, apiRef, stop]);

    return { running: run, runningLabel: run ? scopeLabel(run.scope) : null, start, stop };
}
