import { useEffect } from "react";
import { Link } from "react-router-dom";
import css from "./PrivacyPage.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";

const EMAIL = "youlikegamba@gmail.com";

const MailLink = () => <a className={css.link} href={`mailto:${EMAIL}`}>{EMAIL}</a>;

export default function PrivacyPage() {
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, []);

    return (
        <article className={css.privacy}>
            <header className={css.head}>
                <h1 className={css.title}>Privacy</h1>
                <Link to="/" className={`${page.gamble_button} ${css.back}`}>
                    Go back
                </Link>
            </header>
            <p className={css.date}>Last updated: 26 December 2026</p>

            <p className={css.lead}>
                &quot;You like gambling?&quot; is a free hobby website. You can play everything without an account, and no real money is ever involved. An account is only there to keep your progress in the cloud.
            </p>

            <h2 className={css.heading}>Without an account</h2>
            <p>Your progress and your settings stay in your own browser. They aren&apos;t sent to this website&apos;s database.</p>

            <h2 className={css.heading}>With an account</h2>
            <p>When you log in with Google and save to the cloud, this is stored:</p>
            <ul className={css.list}>
                <li><strong>From your Google account:</strong> your name, your email address and the link to your profile picture. This website never sees your password.</li>
                <li><strong>For the login:</strong> your Google account ID, the login keys Google gives this website (the access keys are encrypted), and the time, IP address and browser of each login.</li>
                <li><strong>Your saves:</strong> your progress in both games, both Halls of Fame, your settings, and the kind of browser and system you saved from.</li>
            </ul>
            <p>It&apos;s used only to log you in, to protect your account and to save and load your progress. You agree to it by logging in, and you can change your mind at any time.</p>

            <h2 className={css.heading}>Who can see it</h2>
            <p>Other players can&apos;t see your data. Only the owner of this website can access the database, for example to fix a problem or to delete your data. Nothing is sold, and there are no ads and no tracking.</p>
            <p>These services are needed to run the website and process data for it, possibly outside your country:</p>
            <ul className={css.list}>
                <li><strong>MongoDB Atlas</strong> stores the accounts and the saves.</li>
                <li><strong>Vercel</strong> runs the website and handles technical data of every visit, like your IP address.</li>
                <li><strong>Google</strong> handles the login. The fonts of this website come from Google too, so your browser sends Google your IP address when it loads them.</li>
            </ul>

            <h2 className={css.heading}>Cookies</h2>
            <p>There are only cookies for the login: one that keeps you logged in for up to 60 days after your last visit, and short-lived ones while you&apos;re logging in.</p>

            <h2 className={css.heading}>How long it&apos;s kept</h2>
            <p>Your account and your saves are kept until you delete them. The cloud keeps your current save and the three before it. The data of a login is deleted when you log out.</p>

            <h2 className={css.heading}>Your data, your choice</h2>
            <p>
                In the Account tab, you can download your save at any time, and <strong>Delete my account</strong> deletes your account and everything stored with it right away. For anything else, like seeing or correcting your data, write to <MailLink /> from the email address you log in with. You get an answer within one month at the latest.
            </p>
            <p>
                You can take back this website&apos;s access in the{" "}
                <a className={css.link} href="https://myaccount.google.com/connections" target="_blank" rel="noreferrer">connections of your Google account</a>. That alone doesn&apos;t delete what&apos;s stored here. If you think your data isn&apos;t handled properly, you can also complain to the data protection authority of your country.
            </p>

            <h2 className={css.heading}>Questions</h2>
            <p>Just write to <MailLink />. If something on this page changes, the date at the top changes too.</p>
        </article>
    );
}
