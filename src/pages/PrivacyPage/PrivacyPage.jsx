import { useEffect } from "react";
import { Link } from "react-router-dom";
import css from "./PrivacyPage.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import { CONTACT_EMAIL } from "../../cloud/contact.js";
import { pageScrollTo } from "../../components/PageScrollbar/scrollLock.js";

const MailLink = () => <a className={css.link} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export default function PrivacyPage() {
    useGlobalTips();

    useEffect(() => {
        pageScrollTo(0);
    }, []);

    return (
        <article className={css.privacy}>
            <header className={css.head}>
                <h1 className={css.title}>Privacy</h1>
                <Link to="/" className={`${page.gamble_button} ${css.back}`}>
                    Go back
                </Link>
            </header>
            <p className={css.date}>Last updated: 29 December 2026</p>

            <p className={css.lead}>
                &quot;You like gambling?&quot; is a free hobby website. You can play everything without an account, and no real money is ever involved. An account is only there to keep your progress in the cloud and, if you want, to show it to other players.
            </p>

            <h2 className={css.heading}>Without an account</h2>
            <p>Your progress and your settings stay in your own browser. They aren&apos;t sent to this website&apos;s database.</p>

            <h2 className={css.heading}>With an account</h2>
            <p>You choose how you log in, and only the data of the ways you use is stored:</p>
            <ul className={css.list}>
                <li><strong>With a username and a password:</strong> your username, and your password and your recovery code only as fingerprints (hashes). Nobody can read them from those, not even the owner of this website. No email address is needed. If you add one for a forgotten password, it&apos;s stored too.</li>
                <li><strong>With Google:</strong> your name, your email address, the link to your profile picture, your Google account ID and the login keys Google gives this website (the access keys are encrypted). This website never sees your Google password.</li>
                <li><strong>With Discord:</strong> your Discord ID, your name there, the link to your profile picture and the login keys Discord gives this website (the access keys are encrypted). It doesn&apos;t ask for your email address.</li>
                <li><strong>With a passkey:</strong> only the public half of the key and its name. The secret half, your fingerprint, your face and your PIN never leave your device.</li>
            </ul>
            <p>This is stored for every account:</p>
            <ul className={css.list}>
                <li><strong>For each login:</strong> the time, the IP address, the browser and the way you logged in.</li>
                <li><strong>Against password guessing:</strong> how often a login was tried or a code was asked for, together with a fingerprint of the username, of the email address and of the IP address. It&apos;s deleted after a day at the latest.</li>
                <li><strong>Your saves:</strong> your progress in both games, both Halls of Fame, your settings, and the kind of browser and system you saved from.</li>
                <li><strong>Your profile:</strong> the name, picture, banner, favourite team and showcase you choose, and the numbers it shows. They&apos;re taken from your progress with every save to the cloud, even while your profile is private.</li>
                <li><strong>Your own picture and banner, if you upload them:</strong> only the part you chose, in a small size. Hidden data in the photo, like the place or the time it was taken, is removed before it&apos;s stored. The old one is deleted when you upload a new one.</li>
            </ul>
            <p>After your first save, the website also saves to the cloud by itself while you play. You can turn that off in the Account tab.</p>
            <p>It&apos;s used only to log you in, to protect your account, to save and load your progress and to show your profile if you make it public. You agree to it by logging in, and you can change your mind at any time.</p>

            <h2 className={css.heading}>Public profiles</h2>
            <p>Your profile is private until you make it public yourself. A public profile can be opened by everyone, also without an account, and it&apos;s listed on the Players page. It shows:</p>
            <ul className={css.list}>
                <li>the name, picture, banner, favourite team and showcase you chose, and since when your profile is there,</li>
                <li>your Level, your Showman look and your achievements,</li>
                <li>your results in Special Mode and on the Gambling Page, your last champions, your logo collection and the trophies of your favourite team,</li>
                <li>the date of your last save to the cloud.</li>
            </ul>
            <p>It never shows your username, your email address, or your name and picture from Google or Discord. Only upload pictures you&apos;re allowed to use, and no photos of other people without their permission. You can make it private again at any time, and it&apos;s gone from the website right away (an uploaded picture within a few minutes). Other people or search engines may have kept a copy by then.</p>

            <h2 className={css.heading}>Reports and bans</h2>
            <p>Logged-in players can report a public profile. The report is stored with who sent it, the reason, the text, and the name, picture and banner of the reported profile at that moment. The owner of this website uses it to check the profile. The reported player never finds out who sent it. If several players report a picture or a banner, it&apos;s hidden until it&apos;s checked.</p>
            <p>Someone who breaks the rules can lose the public profile or the account for a while or forever, and always sees the reason. For that, this is stored:</p>
            <ul className={css.list}>
                <li>the reason, the time and the length of the ban,</li>
                <li>a fingerprint of the email address, the username, the Discord ID and the passkeys, so the ban still counts after the account is deleted. They can&apos;t be read from it,</li>
                <li>in serious cases, a fingerprint and a shortened form of the IP address, to stop new logins from there for up to 30 days,</li>
                <li>a fingerprint of a removed picture or banner, so it can&apos;t be uploaded again.</li>
            </ul>
            <p>A ban never stops anyone from playing. If you think a decision was wrong, write to <MailLink />, and it&apos;s checked again.</p>

            <h2 className={css.heading}>Bug reports</h2>
            <p>Everyone can report a bug, also without an account. The report is stored with your text, the time, the page you were on, your language, your browser, the size of its window, the version of the website and its last error messages. If you&apos;re logged in, it&apos;s stored with your account too. The owner of this website uses it only to find and fix the bug. Please don&apos;t write any personal data into it.</p>
            <p>You can add a screenshot to it. It&apos;s made smaller, and hidden data in it, like the place or the time it was taken, is removed before it&apos;s stored. Only the owner of this website can see it. Please make sure it shows nothing private.</p>
            <p>If you&apos;re logged in, you and the owner of this website can write to each other about your report. These messages, and whether your report was reviewed or closed, are stored with the report. Only you and the owner can see them.</p>
            <p>So nobody can flood the website with bug reports, it also counts how many came from an account or an IP address, together with a fingerprint of it. That&apos;s deleted after a day at the latest.</p>

            <h2 className={css.heading}>Who can see it</h2>
            <p>Other players can&apos;t see anything except a public profile. Only the owner of this website can access the database, for example to fix a problem, to check a report or to delete your data. Nothing is sold, and there are no ads and no tracking.</p>
            <p>These services are needed to run the website and process data for it, possibly outside your country:</p>
            <ul className={css.list}>
                <li><strong>MongoDB Atlas</strong> stores the accounts, the profiles, the uploaded pictures and banners and the saves.</li>
                <li><strong>Vercel</strong> runs the website and handles technical data of every visit, like your IP address.</li>
                <li><strong>Google</strong> handles the login if you log in with Google. If you ask for a code by email, Gmail sends it, and a copy of the email stays in the mailbox of this website. The fonts of this website come from Google too, so your browser sends Google your IP address when it loads them.</li>
                <li><strong>Discord</strong> handles the login if you log in with Discord.</li>
            </ul>

            <h2 className={css.heading}>Cookies</h2>
            <p>There are only cookies for the login: one that keeps you logged in for up to 60 days after your last visit, and short-lived ones while you&apos;re logging in.</p>

            <h2 className={css.heading}>How long it&apos;s kept</h2>
            <p>Your account, your profile and your saves are kept until you delete them. The cloud keeps your current save and the three before it. The data of a login is deleted when you log out.</p>
            <p>Reports are deleted 90 days after they were checked, and bans 90 days after they ended. If you delete your account, reports about you and your checked reports are deleted right away, and your open ones stay without your name. A ban that&apos;s still running stays too, but without your name. The owner&apos;s notes about changed profiles and one-time links are deleted after a year, and what they say about you as soon as you delete your account. Fingerprints of removed pictures and banners are kept, but they don&apos;t say whose they were.</p>
            <p>Bug reports are deleted 90 days after they were closed. If you delete your account, your closed ones and all your screenshots are deleted right away, and your open ones stay without your name and without the messages.</p>

            <h2 className={css.heading}>Your data, your choice</h2>
            <p>
                In the Account tab, you can download your save at any time, and <strong>Delete my account</strong> deletes your account and everything stored with it right away. For anything else, like seeing or correcting your data, write to <MailLink />, from the email address you log in with if you have one there. You get an answer within one month at the latest.
            </p>
            <p>
                You can take back this website&apos;s access in the{" "}
                <a className={css.link} href="https://myaccount.google.com/connections" target="_blank" rel="noreferrer">connections of your Google account</a>{" "}
                or in the authorized apps of your Discord settings. That alone doesn&apos;t delete what&apos;s stored here. If you think your data isn&apos;t handled properly, you can also complain to the data protection authority of your country.
            </p>

            <h2 className={css.heading}>Questions</h2>
            <p>Just write to <MailLink />. If something on this page changes, the date at the top changes too.</p>
        </article>
    );
}
