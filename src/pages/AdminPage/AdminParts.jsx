import { Link, useLocation } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import css from "./Admin.module.css";
import players from "../PlayersPage/Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { ADMIN_PAGE } from "../../cloud/ownPage.js";
import { adminError, useAdminAction } from "./adminApi.js";
import { BAN_KINDS, REASONS, actionText, canUndo, changesOf, timeText, untilText } from "./adminTexts.js";

export const AdminLink = (props) => <Link state={useLocation().state} {...props} />;

export const ShownTag = ({ isPublic, unlisted = false }) => (
    <span className={`${css.tag} ${css.shown_tag}`} data-public={isPublic || undefined} title={isPublic ? (unlisted ? "The profile opens with its link, but it isn't on the Players page." : "Everyone can open this profile and find it on the Players page.") : "Other players can't see this profile. Only the player and you can."}>
        {isPublic ? <FaEye aria-hidden="true" /> : <FaEyeSlash aria-hidden="true" />}
        {isPublic ? (unlisted ? "Public, not listed" : "Public") : "Hidden"}
    </span>
);

export const PlayerLink = ({ id, name }) => (id ? <AdminLink className={css.link} to={`${ADMIN_PAGE}/players/${id}`}>{name || "No name yet"}</AdminLink> : <span>{name || "Deleted account"}</span>);

export const Waiting = () => <div className={css.waiting} aria-label="Loading" />;

export const Trouble = ({ error, onRetry }) => (
    <div className={players.notice}>
        <p>{adminError(error)}</p>
        <button type="button" className={page.gamble_button} onClick={onRetry}>Try again</button>
    </div>
);

export const Nothing = ({ children }) => <div className={players.notice}><p>{children}</p></div>;

export function ReportList({ reports, current = [], onRemove = null, busy = false }) {
    return (
        <ul className={css.reports}>
            {reports.map(({ id, reason, text, at, name, photo, cover, reporter, closedAt, outcome }) => (
                <li key={id} className={css.report} data-closed={closedAt ? "" : undefined}>
                    {photo ? <img className={css.report_photo} src={`/api/admin/photo/${photo}`} alt="The picture at that moment" loading="lazy" /> : null}
                    {cover ? <img className={`${css.report_photo} ${css.report_cover}`} src={`/api/admin/photo/${cover}`} alt="The banner at that moment" loading="lazy" /> : null}
                    <div className={css.report_text}>
                        <p><strong>{REASONS[reason]}</strong> · the name was {name}</p>
                        {text ? <p className={css.report_words}>{text}</p> : null}
                        <p className={css.small}>
                            {timeText(at)} · from {reporter ? <PlayerLink id={reporter.id} name={reporter.name} /> : "a deleted account"}
                            {closedAt ? ` · closed ${timeText(closedAt)}: ${outcome === "fine" ? "all fine" : "taken care of"}` : ""}
                        </p>
                    </div>
                    {onRemove ? [["picture", photo], ["banner", cover]].filter(([, upload]) => upload && !current.includes(upload)).map(([kind, upload]) => (
                        <button key={kind} type="button" className={`${page.confirm_button} ${css.report_remove} ${busy ? page.locked : ""}`} disabled={busy} onClick={() => onRemove(upload, kind)}>Remove the {kind} for good</button>
                    )) : null}
                </li>
            ))}
        </ul>
    );
}

export function BanRow({ ban, onChange, withName = false }) {
    const { busy, run } = useAdminAction();
    const lift = async () => {
        if (await run(`bans/${ban.id}/lift`, {}, "The ban is lifted.")) onChange();
    };
    return (
        <li className={css.entry} data-over={ban.active ? undefined : ""}>
            <div className={css.entry_text}>
                <p><strong>{BAN_KINDS[ban.kind]}{ban.kind === "network" ? ` ${ban.text}` : ""}</strong> {untilText(ban.until)}{withName ? <> · <PlayerLink id={ban.userId} name={ban.name} /></> : null}</p>
                <p className={css.report_words}>{ban.reason}</p>
                <p className={css.small}>Since {timeText(ban.at)}{ban.endedAt ? ` · lifted or replaced ${timeText(ban.endedAt)}` : ban.active ? "" : " · it's over"}</p>
            </div>
            {ban.active ? <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={lift}>Lift it</button> : null}
        </li>
    );
}

export function LogRow({ entry, onChange, withName = false }) {
    const { busy, run } = useAdminAction();
    const undo = async () => {
        if (await run(`log/${entry.id}/undo`, {}, "It's undone.")) onChange();
    };
    return (
        <li className={css.entry} data-over={entry.undoneAt ? "" : undefined}>
            <div className={css.entry_text}>
                <p><strong>{actionText(entry)}</strong>{withName && (entry.target || entry.name) ? <> · <PlayerLink id={entry.target} name={entry.name} /></> : null}</p>
                {changesOf(entry).map(([label, before, after]) => (
                    <p key={label} className={css.change}>{label}: {before === null ? after : <><span className={css.old}>{before}</span> → <strong>{after}</strong></>}</p>
                ))}
                <p className={css.small}>{timeText(entry.at)}{entry.undoneAt ? ` · undone ${timeText(entry.undoneAt)}` : ""}</p>
            </div>
            {canUndo(entry) ? <button type="button" className={`${page.gamble_button} ${busy ? page.locked : ""}`} disabled={busy} onClick={undo}>Undo</button> : null}
        </li>
    );
}
