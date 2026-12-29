import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import css from "./Admin.module.css";
import players from "../PlayersPage/Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { levelInfo } from "../SpecialModePage/progress/progressConfig.js";
import { pageScrollTo } from "../../components/PageScrollbar/scrollLock.js";
import { ADMIN_PAGE } from "../../cloud/ownPage.js";
import { noteAdmin } from "../../cloud/account.js";
import { Picture } from "../PlayersPage/pictures.jsx";
import { useAdminAction, useAdminData } from "./adminApi.js";
import { AdminLink, BanRow, LogRow, Nothing, PlayerLink, ReportList, ShownTag, Trouble, Waiting } from "./AdminParts.jsx";
import { timeText } from "./adminTexts.js";

const TYPING_MS = 350;

const FILTERS = [
    { key: "all", label: "Everyone" },
    { key: "public", label: "Public" },
    { key: "hidden", label: "Hidden" },
    { key: "photo", label: "Own uploads" },
    { key: "corrected", label: "Corrected" },
    { key: "banned", label: "Banned" },
];

export function Pages({ data, onTurn }) {
    if (!(data?.pages > 1)) return null;
    const turn = (at) => {
        onTurn(at);
        pageScrollTo(0, true);
    };
    return (
        <div className={players.pages}>
            <button type="button" className={players.turn} disabled={data.page === 0} aria-label="Previous page" onClick={() => turn(data.page - 1)}><FaChevronLeft aria-hidden="true" /></button>
            <span>{data.page + 1} of {data.pages}</span>
            <button type="button" className={players.turn} disabled={data.page + 1 >= data.pages} aria-label="Next page" onClick={() => turn(data.page + 1)}><FaChevronRight aria-hidden="true" /></button>
        </div>
    );
}

export function Inbox() {
    const { data, error, reload } = useAdminData("inbox");
    const { busy, run } = useAdminAction();
    const count = data?.groups.length;

    useEffect(() => {
        if (count !== undefined) noteAdmin({ reports: count });
    }, [count]);

    if (error) return <Trouble error={error} onRetry={reload} />;
    if (!data) return <Waiting />;
    if (!count) return <Nothing>There are no open reports. New ones show up here and as a number on your round button.</Nothing>;

    const close = async (target, outcome) => {
        if (await run(`players/${target}/reports`, { outcome }, outcome === "fine" ? "Closed. Everything stays as it is." : "Closed.")) reload();
    };

    return (
        <ul className={css.groups}>
            {data.groups.map(({ target, name, hidden, reports }) => (
                <li key={target} className={css.group} data-reported={target}>
                    <div className={css.group_head}>
                        <h2 className={css.group_name}><PlayerLink id={target} name={name} /></h2>
                        <span className={css.small}>{reports.length} {reports.length === 1 ? "report" : "reports"}{hidden.length ? ` · the ${hidden.join(" and the ")} ${hidden.length > 1 ? "are" : "is"} hidden until you decide` : ""}</span>
                    </div>
                    <ReportList reports={reports} />
                    <div className={css.actions}>
                        <AdminLink to={`${ADMIN_PAGE}/players/${target}`} className={`${page.gamble_button} ${players.button_link}`}>Open the player</AdminLink>
                        <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={() => close(target, "fine")}>All fine, close</button>
                        <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={() => close(target, "done")}>Taken care of, close</button>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function AdminPlayers() {
    const [params, setParams] = useSearchParams();
    const { state } = useLocation();
    const search = params.get("search") ?? "";
    const filter = params.get("filter") ?? "all";
    const at = Math.max(0, Math.floor(Number(params.get("page")) || 1) - 1);
    const [text, setText] = useState(search);
    const { data, error, waiting, reload } = useAdminData(`players?${new URLSearchParams({ search, filter, page: at })}`);

    const go = (next) => {
        const { search: q, filter: f, page: p } = { search, filter, page: 0, ...next };
        setParams({ ...(q ? { search: q } : {}), ...(f === "all" ? {} : { filter: f }), ...(p ? { page: p + 1 } : {}) }, { replace: true, state });
    };

    useEffect(() => {
        if (text.trim() === search) return undefined;
        const timer = setTimeout(() => go({ search: text.trim() }), TYPING_MS);
        return () => clearTimeout(timer);
    });

    return (
        <>
            <div className={players.tools}>
                <div className={players.sorts} role="group" aria-label="Filter">
                    {FILTERS.map(({ key, label }) => <button key={key} type="button" className={players.sort} aria-pressed={filter === key} onClick={() => go({ filter: key })}>{label}</button>)}
                </div>
                <input type="search" className={players.input} value={text} maxLength={60} placeholder="Name, username or email" aria-label="Name, username or email" onChange={(event) => setText(event.target.value)} />
            </div>
            {error ? <Trouble error={error} onRetry={reload} /> : !data ? <Waiting /> : (
                <>
                    <p className={css.small}>{data.total} {data.total === 1 ? "account" : "accounts"} · {data.shown} public · {data.total - data.shown} hidden</p>
                    <ul className={players.list} data-waiting={waiting || undefined}>
                        {data.players.map((player) => (
                            <li key={player.id}>
                                <AdminLink to={`${ADMIN_PAGE}/players/${player.id}`} className={css.player_row} data-shown={player.public ? "public" : "hidden"}>
                                    <span className={css.player_picture}><Picture picture={player.picture} still /></span>
                                    <span className={css.player_text}>
                                        <strong>{player.name ?? "No name yet"}</strong>
                                        <span className={css.small}>{player.email ?? player.account}</span>
                                    </span>
                                    <span className={css.tags}>
                                        {player.banned ? <span className={css.tag} data-bad>Banned</span> : null}
                                        {player.corrected ? <span className={css.tag}>Corrected</span> : null}
                                        <ShownTag isPublic={player.public} unlisted={player.unlisted} />
                                    </span>
                                    <span className={css.player_level}>
                                        <strong>Level {levelInfo(player.xp).level}</strong>
                                        <span className={css.small}>{player.at ? timeText(player.at) : "No save yet"}</span>
                                    </span>
                                </AdminLink>
                            </li>
                        ))}
                    </ul>
                    {data.players.length ? null : <Nothing>Nobody fits this.</Nothing>}
                    <Pages data={data} onTurn={(next) => go({ page: next })} />
                </>
            )}
        </>
    );
}

export function Bans() {
    const [past, setPast] = useState(false);
    const { data, error, waiting, reload } = useAdminData(`bans${past ? "?past=1" : ""}`);
    return (
        <>
            <div className={players.sorts} role="group" aria-label="Which bans">
                <button type="button" className={players.sort} aria-pressed={!past} onClick={() => setPast(false)}>Running</button>
                <button type="button" className={players.sort} aria-pressed={past} onClick={() => setPast(true)}>Over</button>
            </div>
            {error ? <Trouble error={error} onRetry={reload} /> : !data ? <Waiting /> : data.bans.length ? (
                <ul className={players.list} data-waiting={waiting || undefined}>
                    {data.bans.map((ban) => <BanRow key={ban.id} ban={ban} onChange={reload} withName />)}
                </ul>
            ) : <Nothing>{past ? "No old bans." : "Nobody is banned."}</Nothing>}
        </>
    );
}

export function AdminLog() {
    const [at, setAt] = useState(0);
    const { data, error, waiting, reload } = useAdminData(`log?page=${at}`);
    if (error) return <Trouble error={error} onRetry={reload} />;
    if (!data) return <Waiting />;
    if (!data.entries.length) return <Nothing>Nothing was changed yet.</Nothing>;
    return (
        <>
            <ul className={players.list} data-waiting={waiting || undefined}>
                {data.entries.map((entry) => <LogRow key={entry.id} entry={entry} onChange={reload} withName />)}
            </ul>
            <Pages data={data} onTurn={setAt} />
        </>
    );
}
