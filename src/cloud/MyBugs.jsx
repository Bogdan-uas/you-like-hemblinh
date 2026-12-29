import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaArrowLeft } from "react-icons/fa6";
import account from "./Account.module.css";
import css from "../pages/PlayersPage/Players.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { Dialog } from "../pages/PlayersPage/Dialog.jsx";
import { dayText } from "../pages/PlayersPage/format.js";
import { askServer, noteNews } from "./account.js";
import { BUG_KINDS } from "./bugKinds.js";
import { errorText } from "./messages.js";

const LABELS = Object.fromEntries(BUG_KINDS.map(({ key, label }) => [key, label]));
const MOST_TEXT = 1000;
const EVERY_MS = 15000;
const NEAR_END = 60;

const drafts = new Map();

const stateOf = ({ open, reviewedAt, outcome }) => {
    if (open) return reviewedAt ? { key: "reviewed", label: "Reviewed" } : { key: "sent", label: "Sent" };
    if (outcome === "fixed") return { key: "fixed", label: "Fixed" };
    return outcome === "no-bug" ? { key: "closed", label: "Not a bug" } : { key: "closed", label: "Closed" };
};

const timeText = (at) => `${dayText(at)}, ${new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

const hasMouse = () => window.matchMedia("(pointer: fine)").matches;

const post = (path, body) => askServer(`cloud/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "x-cloud-save": "1" }, body: JSON.stringify(body) });

const noteSeen = (body) =>
    post("bugs", body)
        .then(({ news }) => noteNews(news))
        .catch(() => null);

const arrange = (before, found) => {
    if (!before) return [...found].sort((a, b) => !!b.news - !!a.news);
    const old = new Map(before.map((bug, i) => [bug.id, { i, fresh: bug.fresh }]));
    return found.map((bug) => ({ ...bug, fresh: old.get(bug.id)?.fresh })).sort((a, b) => (old.get(a.id)?.i ?? -1) - (old.get(b.id)?.i ?? -1));
};

const withFresh = (bugs) => bugs.map((bug) => ({ ...bug, fresh: bug.fresh || !!bug.news }));

function State({ bug }) {
    const { key, label } = stateOf(bug);
    return <span className={account.bug_state} data-state={key}>{label}</span>;
}

function Bug({ bug, onOpen }) {
    return (
        <li className={account.bug} data-news={bug.fresh || undefined}>
            <div className={account.bug_head}>
                <strong>{LABELS[bug.kind]}</strong>
                <span className={account.bug_date}>{dayText(bug.at)}</span>
                <State bug={bug} />
            </div>
            <p className={account.bug_words} translate="no">{bug.text}</p>
            <button type="button" className={`${page.gamble_button} ${account.bug_open}`} onClick={onOpen}>{bug.letter ? "Read the new message" : "Open the chat"}</button>
        </li>
    );
}

function Chat({ bug, onBack, onSent, onGone }) {
    const [text, setText] = useState(() => drafts.get(bug.id) ?? "");
    const [busy, setBusy] = useState(false);
    const boxRef = useRef(null);
    const fieldRef = useRef(null);
    const nearEnd = useRef(true);
    const canSend = !!text.trim() && !busy;
    const count = bug.answers.length;

    useLayoutEffect(() => {
        const box = boxRef.current;
        if (nearEnd.current) box.scrollTop = box.scrollHeight;
    }, [count]);

    useEffect(() => {
        if (hasMouse()) fieldRef.current?.focus({ preventScroll: true });
    }, []);

    const write = (next) => {
        setText(next);
        if (next) drafts.set(bug.id, next);
        else drafts.delete(bug.id);
    };

    const send = async () => {
        if (!canSend) return;
        setBusy(true);
        try {
            const { bug: next } = await post("bug-reply", { id: bug.id, text: text.trim() });
            nearEnd.current = true;
            write("");
            onSent(next);
        } catch (error) {
            toast.error(errorText(error), { duration: 6000 });
            if (["bug-closed", "no-bug"].includes(error.code)) onGone();
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <div className={account.chat_head}>
                <button type="button" className={account.chat_back} onClick={onBack}>
                    <FaArrowLeft aria-hidden="true" />
                    All my reports
                </button>
                <State bug={bug} />
            </div>
            <div
                ref={boxRef}
                className={account.bug_box}
                data-lenis-prevent
                data-bug-chat
                onScroll={({ currentTarget: box }) => {
                    nearEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_END;
                }}
            >
                <ul className={account.chat} aria-live="polite">
                    {[{ text: bug.text, at: bug.at, mine: true }, ...bug.answers].map(({ text: words, at, mine }, i) => (
                        <li key={i} className={account.chat_line} data-mine={mine || undefined}>
                            <p className={account.bug_date}><strong>{mine ? "You" : "Owner of the website"}</strong> · {timeText(at)}</p>
                            <p className={account.bug_words} translate="no">{words}</p>
                        </li>
                    ))}
                </ul>
            </div>
            {bug.open ? (
                <div className={account.chat_form}>
                    <textarea
                        ref={fieldRef}
                        className={css.textarea}
                        rows={2}
                        maxLength={MOST_TEXT}
                        value={text}
                        placeholder="Write a message"
                        aria-label="Write a message"
                        onChange={(event) => write(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || !hasMouse()) return;
                            event.preventDefault();
                            send();
                        }}
                    />
                    <button type="button" className={`${page.gamble_button} ${canSend ? "" : page.locked}`} disabled={!canSend} onClick={send}>Send</button>
                </div>
            ) : <p className={css.dialog_note}>This report is closed, so you can&apos;t write here anymore. If something is still wrong, send a new one.</p>}
        </>
    );
}

function BugRoom({ onClose }) {
    const [{ bugs, error }, setResult] = useState({ bugs: null, error: null });
    const [tries, setTries] = useState(0);
    const [openId, setOpenId] = useState(null);
    const shown = openId && bugs?.find(({ id }) => id === openId);

    useEffect(() => {
        let alive = true;
        const take = ({ bugs: found }) => {
            if (!alive) return;
            const status = found.filter(({ news, letter }) => news && !letter).map(({ news }) => news).sort().at(-1);
            if (status) noteSeen({ until: status });
            setResult((now) => ({ bugs: withFresh(arrange(now.bugs, found)), error: null }));
        };
        const look = () => askServer("cloud/bugs").then(take);
        if (!bugs) look().catch((failed) => alive && setResult({ bugs: null, error: failed }));
        const timer = setInterval(() => {
            if (bugs && !document.hidden) look().catch(() => null);
        }, EVERY_MS);
        return () => {
            alive = false;
            clearInterval(timer);
        };
    }, [bugs, tries]);

    const unread = shown ? shown.news : null;
    useEffect(() => {
        if (openId && unread) noteSeen({ id: openId, until: unread });
    }, [openId, unread]);

    const change = (id, next) => setResult((now) => ({ ...now, bugs: now.bugs?.map((bug) => (bug.id === id ? { ...bug, ...next } : bug)) ?? null }));

    const retry = () => {
        setResult({ bugs: null, error: null });
        setTries((count) => count + 1);
    };

    const leave = () => {
        change(openId, { fresh: false, news: null, letter: null });
        setOpenId(null);
    };

    return (
        <div className={account.bug_room} data-settings-dialog data-my-bugs>
            {shown ? <Chat key={shown.id} bug={shown} onBack={leave} onSent={(next) => change(shown.id, next)} onGone={retry} /> : (
                <>
                    <div className={account.bug_box} data-lenis-prevent aria-busy={!bugs && !error}>
                        {error ? (
                            <div className={account.bug_nothing}>
                                <p>{errorText(error)}</p>
                                <button type="button" className={page.gamble_button} onClick={retry}>Try again</button>
                            </div>
                        ) : bugs?.length ? (
                            <ul className={account.bugs}>
                                {bugs.map((bug) => <Bug key={bug.id} bug={bug} onOpen={() => setOpenId(bug.id)} />)}
                            </ul>
                        ) : bugs ? (
                            <div className={account.bug_nothing}>
                                <p>There are no bug reports of yours. The ones you send while you&apos;re logged in show up here, together with the answers.</p>
                            </div>
                        ) : null}
                    </div>
                    <p className={css.dialog_note}>Closed reports disappear from here after 90 days.</p>
                </>
            )}
            <div className={css.dialog_buttons}>
                <button type="button" className={page.cancel_button} onClick={onClose}>Close</button>
            </div>
        </div>
    );
}

export function MyBugs({ open, onClose }) {
    return (
        <Dialog open={open} title="My bug reports" wide onClose={onClose}>
            <BugRoom onClose={onClose} />
        </Dialog>
    );
}
