import { FaBan } from "react-icons/fa6";
import css from "./Account.module.css";
import { CONTACT_EMAIL } from "./contact.js";

const untilText = (until) => (until ? `until ${new Date(until).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}` : "forever");

const TEXTS = {
    account: ["Your account is banned", "You can't use cloud saves or a profile with it. You can still play everything, and your progress in this browser stays."],
    profile: ["Your public profile is banned", "Nobody else can see your profile, and you can't upload pictures or report players. Your cloud saves keep working."],
};

export function BanNotice({ ban }) {
    const [title, text] = TEXTS[ban.kind];
    return (
        <div className={css.ban} role="note" data-ban={ban.kind}>
            <FaBan className={css.ban_icon} aria-hidden="true" />
            <div className={css.ban_text}>
                <p className={css.ban_title}>{title} {untilText(ban.until)}</p>
                <p><strong>Reason:</strong> {ban.reason}</p>
                <p>{text} If you think it&apos;s a mistake, write to <a className={css.link} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
            </div>
        </div>
    );
}
