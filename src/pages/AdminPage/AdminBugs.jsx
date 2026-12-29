import { useEffect, useLayoutEffect, useRef, useState } from "react";
import css from "./Admin.module.css";
import players from "../PlayersPage/Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";
import { noteAdmin } from "../../cloud/account.js";
import { Pages } from "./AdminLists.jsx";
import { Nothing, PlayerLink, Trouble, Waiting } from "./AdminParts.jsx";
import { readAdmin, sendAdmin, useAdminAction, useAdminData } from "./adminApi.js";
import { BUG_KINDS } from "../../cloud/bugKinds.js";
import { timeText } from "./adminTexts.js";

const LABELS = Object.fromEntries(BUG_KINDS.map(({ key, label }) => [key, label]));

const OUTCOMES = { fixed: ": fixed", "no-bug": ": not a bug" };

const MOST_TEXT = 1000;
const EVERY_MS = 15000;

const detailsOf = ({ page: path, title, language, screen, version, browser }) =>
    [["Page", title ? `${path} (${title})` : path], ["Language", language], ["Window", screen], ["Version", version], ["Browser", browser]].filter(([, value]) => value);

const copyOf = (bug) =>
    [`Bug report: ${LABELS[bug.kind]}`, `Sent: ${timeText(bug.at)}`, "", bug.text, "", ...(bug.answers?.length ? [...bug.answers.map(({ text, mine }) => `${mine ? "Player" : "Me"}: ${text}`), ""] : []), ...detailsOf(bug).map(([label, value]) => `${label}: ${value}`), ...(bug.picture ? ["Screenshot: yes, on the admin page"] : []), ...(bug.errors.length ? ["Error messages:", ...bug.errors.map((error) => `- ${error}`)] : [])].join("\n");

const copy = async (bug) => {
    try {
        await navigator.clipboard.writeText(copyOf(bug));
        toast.always("The report is copied.", { icon: "📋", duration: 2500 });
    } catch {
        toast.error("The browser didn't allow copying.");
    }
};

function Talk({ bug }) {
    const boxRef = useRef(null);
    const count = bug.answers.length;

    useLayoutEffect(() => {
        boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }, [count]);

    return (
        <div ref={boxRef} className={css.talk} data-talk>
            {bug.answers.map(({ text, at, mine }, i) => (
                <div key={i} className={css.bug_answer} data-player={mine || undefined}>
                    <p className={css.small}><strong>{mine ? "The player" : "You"}</strong>, {timeText(at)}{!mine && bug.letter && at >= bug.letter ? " · not read yet" : ""}</p>
                    <p className={css.report_words}>{text}</p>
                </div>
            ))}
        </div>
    );
}

function BugCard({ bug, onChange }) {
    const { busy, run } = useAdminAction();
    const [text, setText] = useState("");
    const locked = busy ? page.locked : "";
    const words = text.trim();
    const canSend = !!words && !busy;
    const [isNew, setIsNew] = useState(false);
    if (bug.asked && !isNew) setIsNew(true);

    useEffect(() => {
        if (!bug.asked) return;
        sendAdmin(`bugs/${bug.id}/heard`, { until: bug.asked }).then(({ fresh }) => noteAdmin({ fresh }), () => null);
    }, [bug.id, bug.asked]);

    const act = async (action, body, done) => {
        if (!(await run(`bugs/${bug.id}/${action}`, body, done))) return;
        setText("");
        setIsNew(false);
        onChange();
    };
    const close = (outcome) => act("close", { ...(outcome ? { outcome } : {}), ...(words ? { text: words } : {}) }, words ? "Answered and closed." : "Closed.");

    return (
        <li className={css.group} data-bug={bug.id} data-new={isNew || undefined}>
            <div className={css.group_head}>
                <h2 className={css.group_name}>{LABELS[bug.kind]}</h2>
                <span className={css.small}>
                    {timeText(bug.at)} · from {bug.by ? <PlayerLink id={bug.by.id} name={bug.by.name} /> : "someone without an account"}
                    {bug.closedAt ? ` · closed ${timeText(bug.closedAt)}${OUTCOMES[bug.outcome] ?? ""}` : bug.reviewedAt ? " · reviewed" : ""}
                    {isNew ? <strong className={css.bug_new}> · new message</strong> : null}
                </span>
            </div>
            <p className={css.report_words}>{bug.text}</p>
            {bug.picture ? (
                <a className={css.bug_picture} href={`/api/admin/bugs/${bug.id}/picture`} target="_blank" rel="noreferrer" aria-label="Open the screenshot in full size">
                    <img src={`/api/admin/bugs/${bug.id}/picture`} width={bug.picture.width} height={bug.picture.height} alt="The screenshot of the bug" loading="lazy" />
                </a>
            ) : null}
            <div className={css.bug_details}>
                {detailsOf(bug).map(([label, value]) => <p key={label} className={css.small}><strong>{label}:</strong> {value}</p>)}
                {bug.errors.map((error, i) => <p key={i} className={css.small}><strong>Error:</strong> {error}</p>)}
            </div>
            {bug.answers?.length ? <Talk bug={bug} /> : null}
            {bug.by ? (
                <label className={players.report_more}>
                    <span>Write to the player</span>
                    <textarea className={players.textarea} rows={2} maxLength={MOST_TEXT} value={text} placeholder={bug.open ? "Ask or answer something. It's also sent when you close the report." : "The player can read it, but can only write back when the report is open."} onChange={(event) => setText(event.target.value)} />
                </label>
            ) : <p className={css.small}>Sent without an account, so there&apos;s nobody to answer.</p>}
            <div className={css.actions}>
                {bug.by ? <button type="button" className={`${page.gamble_button} ${canSend ? "" : page.locked}`} disabled={!canSend} onClick={() => act("answer", { text: words }, "Your message is sent.")}>Send the message</button> : null}
                <button type="button" className={page.gamble_button} onClick={() => copy(bug)}>Copy the report</button>
                {bug.open ? (
                    <>
                        {bug.reviewedAt ? null : <button type="button" className={`${page.gamble_button} ${locked}`} disabled={busy} onClick={() => act("review", {}, "Marked as reviewed.")}>Mark as reviewed</button>}
                        <button type="button" className={`${page.gamble_button} ${locked}`} disabled={busy} onClick={() => close("fixed")}>Fixed, close</button>
                        <button type="button" className={`${page.gamble_button} ${locked}`} disabled={busy} onClick={() => close("no-bug")}>Not a bug, close</button>
                        <button type="button" className={`${page.gamble_button} ${locked}`} disabled={busy} onClick={() => close()}>Just close</button>
                    </>
                ) : (
                    <>
                        <button type="button" className={`${page.gamble_button} ${locked}`} disabled={busy} onClick={() => act("reopen", {}, "It's open again.")}>Open it again</button>
                        <button type="button" className={`${page.confirm_button} ${locked}`} disabled={busy} onClick={() => act("delete", {}, "Deleted for good.")}>Delete for good</button>
                    </>
                )}
            </div>
        </li>
    );
}

export function AdminBugs() {
    const [past, setPast] = useState(false);
    const [at, setAt] = useState(0);
    const path = `bugs?${new URLSearchParams({ page: at, ...(past ? { past: 1 } : {}) })}`;
    const { data, error, waiting, reload, setData } = useAdminData(path);
    const { open, fresh } = data ?? {};

    useEffect(() => {
        if (open !== undefined) noteAdmin({ bugs: open, fresh });
    }, [open, fresh]);

    useEffect(() => {
        if (!data || waiting) return;
        let alive = true;
        const look = async () => {
            if (document.hidden) return;
            const found = await readAdmin(path).catch(() => null);
            if (!alive || !found) return;
            const news = new Map(found.bugs.map((bug) => [bug.id, bug]));
            setData((now) => (now.bugs.length ? { ...found, bugs: now.bugs.map((bug) => news.get(bug.id) ?? bug) } : found));
        };
        const timer = setInterval(look, EVERY_MS);
        return () => {
            alive = false;
            clearInterval(timer);
        };
    }, [path, data, waiting, setData]);

    if (data && !data.bugs.length && at > 0 && !waiting) setAt(at - 1);

    const show = (next) => {
        setPast(next);
        setAt(0);
    };

    return (
        <>
            <div className={players.sorts} role="group" aria-label="Which bug reports">
                <button type="button" className={players.sort} aria-pressed={!past} onClick={() => show(false)}>Open</button>
                <button type="button" className={players.sort} aria-pressed={past} onClick={() => show(true)}>Closed</button>
            </div>
            {error ? <Trouble error={error} onRetry={reload} /> : !data ? <Waiting /> : data.bugs.length ? (
                <>
                    <ul className={css.groups} data-waiting={waiting || undefined}>
                        {data.bugs.map((bug) => <BugCard key={bug.id} bug={bug} onChange={reload} />)}
                    </ul>
                    <Pages data={data} onTurn={setAt} />
                </>
            ) : <Nothing>{past ? "No closed bug reports. They're deleted by themselves after 90 days." : "There are no open bug reports. New ones show up here and as a number on your round button."}</Nothing>}
        </>
    );
}
