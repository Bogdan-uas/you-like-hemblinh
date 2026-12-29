import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { levelInfo } from "../SpecialModePage/progress/progressConfig.js";
import { errorText } from "../../cloud/messages.js";
import { useMySlug } from "../../cloud/mine.js";
import { OWN_PAGE, fromHere } from "../../cloud/ownPage.js";
import { readPlayers } from "../../cloud/profile.js";
import { pageScrollTo } from "../../components/PageScrollbar/scrollLock.js";
import { Avatar } from "./Avatar.jsx";
import { Banner } from "./banners.jsx";
import { HeadLink, PageHead } from "./PageHead.jsx";
import { TitleRibbon } from "./TitleRibbon.jsx";
import { numberText, shareText, teamOf } from "./format.js";
import { lookNameOf, safeWorn } from "./worn.js";

const SORTS = [
    { key: "level", label: "Level" },
    { key: "season", label: "Seasons" },
    { key: "tournaments", label: "Tournaments" },
    { key: "correct", label: "Right picks" },
    { key: "gambling", label: "Runs won" },
];

const WAITING = [0, 1, 2, 3, 4, 5];
const TYPING_MS = 350;

function PlayerRow({ player, rank, sort, isMine, state }) {
    const worn = safeWorn(player.worn);
    const { level } = levelInfo(player.xp);
    const team = teamOf(player.team);
    const title = lookNameOf("title", worn.title);
    const facts = [
        ["level", "Level", numberText(level)],
        ["season", "Season", numberText(player.season)],
        ["tournaments", "Tournaments", numberText(player.tournaments)],
        ["correct", "Right picks", numberText(player.correct), shareText(player.correct, player.series)],
        ["gambling", "Runs won", numberText(player.gambling)],
    ];
    return (
        <li>
            <Link to={isMine ? OWN_PAGE : `/players/${encodeURIComponent(player.slug)}`} state={state} className={css.row} style={{ "--accent": team?.color ?? "#747bff" }}>
                <span className={css.row_banner}><Banner banner={player.banner} still /></span>
                <span className={css.row_rank}>{numberText(rank)}</span>
                <Avatar picture={player.picture} level={level} worn={worn} pantheon={player.pantheon} size="md" still />
                <span className={css.row_text}>
                    <span className={css.row_name}>
                        <span translate="no">{player.name}</span>
                        {isMine ? <span className={css.you}>You</span> : null}
                        {team ? <span className={`${page.team_circle} ${css.team_dot}`} style={{ background: team.color }} title={`Team ${team.name}`} /> : null}
                    </span>
                    {title ? <TitleRibbon name={title} level={level} /> : null}
                </span>
                <span className={css.row_facts}>
                    {facts.map(([key, label, value, share]) => (
                        <span key={key} className={css.row_fact} data-on={key === sort || undefined} data-main={key === "level" || undefined}>
                            <span>{label}</span>
                            <strong>{value}{share ? <small> {share}</small> : null}</strong>
                        </span>
                    ))}
                </span>
            </Link>
        </li>
    );
}

export default function PlayersPage() {
    const [params, setParams] = useSearchParams();
    const location = useLocation();
    const mySlug = useMySlug();
    const state = fromHere(location);
    const sort = SORTS.some(({ key }) => key === params.get("sort")) ? params.get("sort") : "level";
    const at = Math.max(0, Math.floor(Number(params.get("page")) || 1) - 1);
    const search = params.get("search") ?? "";
    const [text, setText] = useState(search);
    const [tries, setTries] = useState(0);
    const [result, setResult] = useState({ key: null, data: null, error: null });
    const key = JSON.stringify([sort, at, search, tries]);

    useEffect(() => {
        let alive = true;
        readPlayers({ sort, page: at, search }).then(
            (data) => alive && setResult({ key, data, error: null }),
            (error) => alive && setResult({ key, data: null, error }),
        );
        return () => {
            alive = false;
        };
    }, [key, sort, at, search]);

    const go = (next) => {
        const { sort: s, page: p, search: q } = { sort, page: 0, search, ...next };
        setParams({ ...(s === "level" ? {} : { sort: s }), ...(p ? { page: p + 1 } : {}), ...(q ? { search: q } : {}) }, { replace: true, state: location.state });
    };

    useEffect(() => {
        if (text.trim() === search) return undefined;
        const timer = setTimeout(() => go({ search: text.trim() }), TYPING_MS);
        return () => clearTimeout(timer);
    });

    const { data, error } = result;
    const turn = (page) => {
        go({ page });
        pageScrollTo(0, true);
    };

    return (
        <article className={css.page}>
            <PageHead title="Players">
                <HeadLink to={OWN_PAGE}>My profile</HeadLink>
            </PageHead>
            <p className={css.lead}>Everyone who made their profile public. There are no prizes for the first place, it&apos;s just for fun!</p>
            <div className={css.tools}>
                <div className={css.sorts} role="group" aria-label="Sort by">
                    {SORTS.map((item) => (
                        <button key={item.key} type="button" className={css.sort} aria-pressed={item.key === sort} onClick={() => go({ sort: item.key })}>{item.label}</button>
                    ))}
                </div>
                <input type="search" className={css.input} value={text} maxLength={20} placeholder="Find a player" aria-label="Find a player" onChange={(event) => setText(event.target.value)} />
            </div>
            {error ? (
                <div className={css.notice}>
                    <p>{errorText(error)}</p>
                    <button type="button" className={page.gamble_button} onClick={() => setTries(tries + 1)}>Try again</button>
                </div>
            ) : data?.players.length ? (
                <ol className={css.list} data-waiting={result.key !== key || undefined}>
                    {data.players.map((player, i) => <PlayerRow key={player.slug} player={player} rank={data.from + i} sort={sort} isMine={player.slug === mySlug} state={state} />)}
                </ol>
            ) : data ? (
                <div className={css.notice}>
                    <p>{search ? "Nobody has a name like this." : "Nobody is here yet. Make your profile public and be the first one!"}</p>
                </div>
            ) : (
                <ol className={css.list} aria-label="Loading the players">
                    {WAITING.map((i) => <li key={i} className={css.row_waiting} />)}
                </ol>
            )}
            {data?.pages > 1 ? (
                <div className={css.pages}>
                    <button type="button" className={css.turn} disabled={data.page === 0} aria-label="Previous page" onClick={() => turn(data.page - 1)}><FaChevronLeft aria-hidden="true" /></button>
                    <span>{data.page + 1} of {data.pages}</span>
                    <button type="button" className={css.turn} disabled={data.page + 1 >= data.pages} aria-label="Next page" onClick={() => turn(data.page + 1)}><FaChevronRight aria-hidden="true" /></button>
                </div>
            ) : null}
        </article>
    );
}
