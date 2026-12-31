import React, { useEffect, useRef, useState } from "react";
import { FaXmark } from "react-icons/fa6";
import css from "../SpecialModePage.module.css";
import { TournamentTierInfo, TournamentTierBadge } from "../components/TournamentTypeInfo.jsx";
import { CHAIN_GROUPS, TOURNAMENT_CHAINS, chainById, chainPickOf, isStepPicked } from "../logic/tournamentChains.jsx";
import { openSeasonScreen } from "../logic/seasons.js";
import { HOST_CITIES, pgxHostOf } from "../logic/hostCities.js";
import { PGX_CITIES } from "../logic/pgx.jsx";
import { isPemSeriesType } from "../logic/pemConfig.js";
import { isOpsMainType } from "../logic/eventKinds.js";
import CountryFlag from "../worldMap/CountryFlag.jsx";
import { ScrollBox } from "../components/ScrollBox.jsx";
import { neededPickemRange } from "../logic/neededPickem.js";
import { NeededPerkTag } from "../progress/HudPerks.jsx";
import { applyNeededPerk } from "../progress/progressConfig.js";
import { useProgress } from "../progress/progressStore.js";
import { perksOf } from "../progress/skillTree.js";
import { useSpecialModeSettings } from "../logic/settings.js";
import { OfficialHostTrophy, OfficialTrophy, OpsEventTrophy, PemSeriesTrophy, GplTrophy, PbsTrophy, PgxTrophy, EssTrophy, SwcTrophy, EwcTrophy, PremierWorldTrophy } from "../components/Trophies.jsx";
import { OFFICIAL_CREATOR, OFFICIAL_HOST_BAN, officialHostBans, creatorEditionsLabel } from "../logic/officialHosts.js";
import { ACTIVE_TOURNAMENT_TYPE, GPL_TYPE_ID, PBS_TYPE_ID, PGX_GM_TYPE_ID, ESS_TYPE_ID, SWC_TYPE_ID, EWC_TYPE_ID, PREMIER_WORLD_TYPE_ID } from "../logic/tournamentTypes.jsx";

const TROPHIES = {
    [ACTIVE_TOURNAMENT_TYPE]: OfficialTrophy,
    [GPL_TYPE_ID]: GplTrophy,
    [PBS_TYPE_ID]: PbsTrophy,
    [PGX_GM_TYPE_ID]: PgxTrophy,
    [ESS_TYPE_ID]: EssTrophy,
    [SWC_TYPE_ID]: SwcTrophy,
    [EWC_TYPE_ID]: EwcTrophy,
    [PREMIER_WORLD_TYPE_ID]: PremierWorldTrophy,
};

const TOP_SPY = "seasons hosts";

const SEASON_ORDER = [
    { label: "Smaller Tier 1", tier: "tier1" },
    { label: "Bigger Tier 1", tier: "tier1" },
    { label: "Smaller Tier 1", tier: "tier1" },
    { label: "Global Pro League", tier: "tier1" },
    { label: "Bigger Tier 1", tier: "tier1" },
    { label: "Smaller Tier 1", tier: "tier1" },
    { label: "Bigger Tier 1", tier: "tier1" },
    { label: "Esports World Cup or Premier World Final", tier: "tier1" },
    { label: "The Official", tier: "official" },
];

const ChainTrophy = ({ type, size }) => {
    if (isPemSeriesType(type)) return <PemSeriesTrophy type={type} size={size} />;
    if (isOpsMainType(type)) return <OpsEventTrophy type={type} size={size} />;
    const Icon = TROPHIES[type] ?? OfficialTrophy;
    return <Icon size={size} />;
};

const onKeyActivate = (handler) => (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    handler();
};

const ChainHosts = ({ typeId }) => {
    const cities = typeId === PGX_GM_TYPE_ID ? PGX_CITIES.map((city) => pgxHostOf(city)) : HOST_CITIES[typeId] ?? [];
    if (cities.length === 0) return null;
    return (
        <span className={css.tm_hosts}>
            <span className={css.tm_hosts_label}>{cities.length === 1 ? "Host city" : "Host cities"}</span>
            {cities.map((city) => (
                <span key={city.city} className={css.tm_host_city}>
                    {city.code ? <CountryFlag code={city.code} size={12} /> : null}
                    {city.city}
                </span>
            ))}
        </span>
    );
};

const NeededRange = ({ best, className = "" }) => {
    const { progress } = useProgress();
    const perks = perksOf(progress);
    const [min, max] = neededPickemRange(best);
    const top = applyNeededPerk({ points: max, min }, perks);
    return (
        <span className={`${css.tm_needed} ${className}`} data-no-fit="">
            <span className={css.tm_hosts_label}>Needed Pick&apos;em points</span>
            <span className={`${css.tm_needed_range} ${top < max ? css.tm_needed_cut : ""}`}>
                <span>{min}–{max}</span>
                <NeededPerkTag value={top} cut={{ before: max, after: top, min, pct: perks.needed }} fallback={false} />
            </span>
        </span>
    );
};

const StepCard = ({ chain, step, picked, adminPick, onToggle }) => {
    const target = step.sendsTo ? chain.steps.find((item) => item.id === step.sendsTo) : null;
    const Tag = adminPick ? "button" : "div";
    return (
        <Tag
            type={adminPick ? "button" : undefined}
            role={adminPick ? "checkbox" : undefined}
            aria-checked={adminPick ? picked : undefined}
            className={`${css.tm_step} ${picked ? css.tm_step_picked : ""} ${adminPick ? css.tm_step_clickable : ""}`}
            onClick={adminPick ? (event) => {
                event.stopPropagation();
                onToggle();
            } : undefined}
        >
            <span className={css.tm_step_top}>
                <TournamentTierBadge tier={step.tier} size={22} />
                <span className={css.tm_step_role}>{step.role}</span>
                <span className={css.tm_step_field}>{step.field}</span>
            </span>
            <span className={css.tm_step_name}>{step.name}</span>
            <span className={css.tm_step_text}>{step.text}</span>
            {target ? (
                <span className={css.tm_step_sends}>
                    {step.sends} → {target.name}
                </span>
            ) : null}
            <NeededRange best={step.best} className={css.tm_needed_step} />
        </Tag>
    );
};

const ChainCard = ({ chain, picker, adminPick, onToggleChain, onToggleStep }) => {
    const pick = chainPickOf(picker, chain.id);
    const whole = pick === "all";
    const partial = Array.isArray(pick);
    const single = chain.steps.length === 1;
    const step = chain.steps[0];
    const toggle = () => onToggleChain(chain.id);
    const pickedCount = whole ? chain.steps.length : partial ? pick.length : 0;

    return (
        <div
            role={adminPick ? "checkbox" : undefined}
            aria-checked={adminPick ? (whole ? true : partial ? "mixed" : false) : undefined}
            aria-label={adminPick ? `${chain.name}: play the whole chain` : undefined}
            tabIndex={adminPick ? 0 : undefined}
            className={`${css.tm_chain} ${single ? "" : css.tm_chain_wide} ${chain.circuit ? css.tm_chain_circuit : ""} ${adminPick ? css.tm_chain_clickable : ""} ${whole ? css.tm_chain_picked : ""} ${partial ? css.tm_chain_partial : ""}`}
            onClick={adminPick ? toggle : undefined}
            onKeyDown={adminPick ? onKeyActivate(toggle) : undefined}
        >
            <div className={css.tm_chain_head}>
                <span className={css.tm_chain_trophy}>
                    <ChainTrophy type={chain.trophyType} size={50} />
                </span>
                <span className={css.tm_chain_titles}>
                    <span className={css.tm_chain_name}>
                        {single ? <TournamentTierBadge tier={step.tier} size={20} /> : null}
                        {chain.name}
                    </span>
                    <span className={css.tm_chain_meta}>
                        {single ? step.field : chain.parallel ? "Two tournaments at the same time" : `${chain.steps.length} tournaments, played one after another`}
                    </span>
                </span>
                <span className={css.tm_chain_tags}>
                    {chain.circuit ? <span className={`${css.tm_tag} ${css.tm_tag_circuit}`}>Just a name, not an event</span> : null}
                    {chain.twin ? <span className={css.tm_tag}>Twin of the {chain.twin}</span> : null}
                    {adminPick && pickedCount > 0 ? (
                        <span className={`${css.tm_tag} ${css.tm_tag_pick}`}>
                            {whole ? (single ? "Picked" : "Whole chain") : `${pickedCount} of ${chain.steps.length}`}
                        </span>
                    ) : null}
                </span>
            </div>
            <p className={css.tm_chain_intro}>{chain.intro}</p>
            {single ? <p className={css.tm_chain_text}>{step.text}</p> : null}
            {chain.hostsType ? <ChainHosts typeId={chain.hostsType} /> : null}
            {single ? <NeededRange best={step.best} /> : (
                <div className={css.tm_steps}>
                    {chain.steps.map((item, index) => (
                        <React.Fragment key={item.id}>
                            {index > 0 ? (
                                <span className={css.tm_step_link} aria-hidden="true">
                                    {chain.parallel ? "&" : "›"}
                                </span>
                            ) : null}
                            <StepCard
                                chain={chain}
                                step={item}
                                picked={isStepPicked(picker, chain.id, item.id)}
                                adminPick={adminPick}
                                onToggle={() => onToggleStep(chain.id, item.id)}
                            />
                        </React.Fragment>
                    ))}
                </div>
            )}
        </div>
    );
};

const pickSummaryOf = (picker) => {
    const entries = Object.entries(picker?.chains ?? {})
        .map(([id, pick]) => {
            const chain = chainById(id);
            if (!chain) return null;
            const steps = pick === "all" ? chain.steps : chain.steps.filter((step) => pick.includes(step.id));
            return { chain, steps, whole: pick === "all" };
        })
        .filter(Boolean);
    return entries;
};

const PickFooter = ({ picker, onPickSeasons }) => {
    if (picker.random) {
        return (
            <footer className={css.tm_footer}>
                <span className={css.tm_footer_text}>
                    <b>Start Game</b> plays the next event of the Season. Click a chain to play it as an exhibition, or single tournaments inside of it.
                </span>
            </footer>
        );
    }
    const entries = pickSummaryOf(picker);
    const line = (entry) => `${entry.chain.name}${entry.whole && entry.steps.length > 1 ? " (whole chain)" : entry.whole ? "" : `: ${entry.steps.map((step) => step.name).join(", ")}`}`;
    return (
        <footer className={css.tm_footer}>
            <span className={css.tm_footer_text}>
                {entries.length === 1 ? (
                    <>
                        <b>Start Game</b> plays the exhibition of {line(entries[0])}.
                    </>
                ) : (
                    <>
                        <b>Start Game</b> draws one of {entries.length} chains and plays it as an exhibition: {entries.map(line).join(" · ")}.
                    </>
                )}
            </span>
            <button type="button" className={`${css.gamble_button} ${css.tm_footer_button}`} onClick={onPickSeasons}>
                Back to the Season
            </button>
        </footer>
    );
};

export function TournamentsModal({ picker, adminPick, officialNext, onPickSeasons, onToggleChain, onToggleStep, onClose }) {
    const scrollRef = useRef(null);
    const heldRef = useRef(null);
    const [activeIds, setActiveIds] = useState(TOP_SPY);
    const { smoothScroll } = useSpecialModeSettings();
    const hostBans = officialHostBans(officialNext);
    const creatorEditions = creatorEditionsLabel(officialNext);
    const seasonMode = !adminPick || picker.random;

    useEffect(() => {
        const box = scrollRef.current?.scroller;
        if (!box) return undefined;
        let frame = 0;
        const spy = () => {
            frame = 0;
            if (heldRef.current) {
                setActiveIds((prev) => (prev === heldRef.current ? prev : heldRef.current));
                return;
            }
            const view = box.getBoundingClientRect();
            let best = null;
            let bestSize = 0;
            box.querySelectorAll("[data-tm-spy]").forEach((element) => {
                const rect = element.getBoundingClientRect();
                const size = Math.min(rect.bottom, view.bottom) - Math.max(rect.top, view.top);
                if (size > bestSize) {
                    best = element.dataset.tmSpy;
                    bestSize = size;
                }
            });
            if (best) setActiveIds((prev) => (prev === best ? prev : best));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(spy);
        };
        const release = () => {
            if (!heldRef.current) return;
            heldRef.current = null;
            schedule();
        };
        const observer = new ResizeObserver(schedule);
        observer.observe(box);
        box.addEventListener("scroll", schedule, { passive: true });
        box.addEventListener("wheel", release, { passive: true });
        box.addEventListener("touchstart", release, { passive: true });
        box.parentElement.addEventListener("pointerdown", release);
        window.addEventListener("keydown", release);
        schedule();
        return () => {
            if (frame) cancelAnimationFrame(frame);
            observer.disconnect();
            box.removeEventListener("scroll", schedule);
            box.removeEventListener("wheel", release);
            box.removeEventListener("touchstart", release);
            box.parentElement.removeEventListener("pointerdown", release);
            window.removeEventListener("keydown", release);
        };
    }, []);

    const jumpTo = (id) => {
        const box = scrollRef.current?.scroller;
        const target = box?.querySelector(`[data-tm-anchor="${id}"]`);
        if (!box || !target) return;
        const spyId = target.closest("[data-tm-spy]")?.dataset.tmSpy ?? id;
        heldRef.current = spyId;
        setActiveIds(spyId);
        const top = box.scrollTop + target.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
        scrollRef.current.scrollTo(Math.max(0, top), { duration: 1.2 });
    };

    const isActive = (id) => activeIds.split(" ").includes(id);

    const navItems = [{ id: "seasons", title: "Seasons" }, { id: "hosts", title: "Official hosts" }, ...CHAIN_GROUPS];

    return (
        <div className={css.tm_modal} role="dialog" aria-modal="true" aria-label="Tournaments and Seasons" onClick={(event) => event.stopPropagation()}>
            <header className={css.tm_header}>
                <TournamentTierInfo />
                <button type="button" className={css.tm_close} aria-label="Close" onClick={onClose}>
                    <FaXmark aria-hidden="true" />
                </button>
                <h2 className={css.tm_title}>Tournaments and Seasons</h2>
                <nav className={css.tm_nav} aria-label="Sections">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            className={`${css.tm_nav_chip} ${isActive(item.id) ? css.tm_nav_chip_active : ""}`}
                            aria-current={isActive(item.id) ? "true" : undefined}
                            onClick={() => jumpTo(item.id)}
                        >
                            {item.title}
                        </button>
                    ))}
                </nav>
            </header>

            <ScrollBox ref={scrollRef} smooth={smoothScroll} contentClassName={css.tm_body}>
                <div className={css.tm_top_grid} data-tm-spy={TOP_SPY}>
                    <section
                        data-tm-anchor="seasons"
                        role={adminPick ? "checkbox" : undefined}
                        aria-checked={adminPick ? seasonMode : undefined}
                        tabIndex={adminPick ? 0 : undefined}
                        className={`${css.tm_card} ${adminPick ? css.tm_chain_clickable : ""} ${adminPick && seasonMode ? css.tm_chain_picked : ""}`}
                        onClick={adminPick ? onPickSeasons : undefined}
                        onKeyDown={adminPick ? onKeyActivate(onPickSeasons) : undefined}
                    >
                        <div className={css.tm_card_head}>
                            <h3 className={css.tm_card_title}>Seasons</h3>
                            {adminPick && seasonMode ? <span className={`${css.tm_tag} ${css.tm_tag_pick}`}>Picked</span> : null}
                            <button
                                type="button"
                                className={css.tm_link_button}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    openSeasonScreen();
                                }}
                            >
                                Open the Season
                            </button>
                        </div>
                        <p className={css.tm_card_text}>
                            The tournaments are played in Seasons of nine events, and no event is played twice in a Season. When a Season begins,
                            its events are drawn: three of the seven smaller Tier 1 events, one event of the big and one of the small PEM slot, one of
                            the four open Tier 1 events and the Global Pro League. Smaller and bigger events take turns, then comes the Esports World
                            Cup or the Premier World Final, and the Official always closes the Season.
                        </p>
                        <ol className={css.tm_season_order}>
                            {SEASON_ORDER.map((slot, index) => (
                                <li key={index} className={`${css.tm_season_slot} ${slot.tier === "official" ? css.tm_season_slot_final : ""}`}>
                                    <span className={css.tm_season_slot_number}>{index + 1}</span>
                                    <span className={css.tm_season_slot_label}>{slot.label}</span>
                                </li>
                            ))}
                        </ol>
                        <p className={css.tm_card_note}>
                            Every odd Season also plays the Premier stops: the Groups after the 3rd event, the Showdown after the 4th and the Season
                            Final after the 5th or the 6th. The teams of every event are invited one tournament ahead: when a tournament starts, the
                            field of the next one gets locked from the Leaderboard.
                        </p>
                    </section>

                    <section data-tm-anchor="hosts" className={css.tm_card}>
                        <div className={css.tm_card_head}>
                            <h3 className={css.tm_card_title}>Official hosts</h3>
                        </div>
                        <p className={css.tm_card_text}>
                            {OFFICIAL_CREATOR.fullName} hosted {creatorEditions} in Budapest. Every next Official gets a new host, which picks one of its
                            cities. A host can&apos;t host again for the next {OFFICIAL_HOST_BAN} Seasons after its Official.
                        </p>
                        <div className={css.official_hosts_row}>
                            <div className={css.official_host}>
                                <OfficialTrophy size={96} title={`${creatorEditions} trophy: ${OFFICIAL_CREATOR.trophyName}`} />
                                <span className={css.official_host_name}>{OFFICIAL_CREATOR.shortName}</span>
                                <span className={css.official_host_trophy}>{OFFICIAL_CREATOR.trophyName}</span>
                                <span className={css.official_host_status}>{creatorEditions}</span>
                            </div>
                            {hostBans.map(({ host, last, seasonsLeft, banned }) => (
                                <div key={host.id} className={css.official_host}>
                                    <OfficialHostTrophy host={host.id} size={96} title={`${host.longName ?? host.name} Official trophy: ${host.trophyName}`} />
                                    <span className={css.official_host_name}>{host.name}</span>
                                    <span className={css.official_host_trophy}>{host.trophyName}</span>
                                    <span
                                        className={`${css.official_host_status} ${banned ? css.official_host_status_banned : css.official_host_status_open}`}
                                        title={last ? `Last hosted Official #${last}` : "Hasn't hosted an Official yet"}
                                    >
                                        {banned ? "Banned" : "Available"}
                                    </span>
                                    {banned ? <span className={css.official_host_trophy}>{seasonsLeft} {seasonsLeft === 1 ? "Season" : "Seasons"} left</span> : null}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {CHAIN_GROUPS.map((group) => (
                    <section key={group.id} data-tm-anchor={group.id} data-tm-spy={group.id} className={css.tm_group}>
                        <div className={css.tm_group_head}>
                            <h3 className={css.tm_group_title}>{group.title}</h3>
                            <span className={css.tm_group_note}>{group.note}</span>
                        </div>
                        <div className={css.tm_chain_grid}>
                            {TOURNAMENT_CHAINS.filter((chain) => chain.group === group.id).map((chain) => (
                                <ChainCard key={chain.id} chain={chain} picker={picker} adminPick={adminPick} onToggleChain={onToggleChain} onToggleStep={onToggleStep} />
                            ))}
                        </div>
                    </section>
                ))}
            </ScrollBox>

            {adminPick ? <PickFooter picker={picker} onPickSeasons={onPickSeasons} /> : null}
        </div>
    );
}
