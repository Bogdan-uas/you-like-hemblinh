import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { errorText } from "../../cloud/messages.js";
import { useMySlug } from "../../cloud/mine.js";
import { OWN_PAGE } from "../../cloud/ownPage.js";
import { readPlayer } from "../../cloud/profile.js";
import { CopyLink } from "./CopyLink.jsx";
import { HeadLink, PageHead } from "./PageHead.jsx";
import { ReportButton } from "./ReportButton.jsx";
import { ProfileBody } from "./ProfileBody.jsx";
import { ProfileHeader } from "./ProfileHeader.jsx";
import { dayText } from "./format.js";
import { useScrollRest } from "./useScrollRest.js";
import { useTabTitle } from "../../components/TabTitle/tabTitle.js";

export default function PlayerPage() {
    const pageRef = useRef(null);
    useScrollRest(pageRef);
    const { slug } = useParams();
    const isMine = useMySlug() === slug;
    const [result, setResult] = useState({ slug: null });
    const [tries, setTries] = useState(0);

    useEffect(() => {
        let alive = true;
        readPlayer(slug).then(
            (profile) => alive && setResult({ slug, profile }),
            (error) => alive && setResult({ slug, error }),
        );
        return () => {
            alive = false;
        };
    }, [slug, tries]);

    const { profile, error } = result.slug === slug ? result : {};
    useTabTitle(profile?.name);

    return (
        <article ref={pageRef} className={css.page}>
            <PageHead>
                {isMine ? <HeadLink to={`${OWN_PAGE}/edit`}>Edit my profile</HeadLink> : null}
                {profile ? <CopyLink slug={slug} /> : null}
                {profile && !isMine ? <ReportButton slug={slug} name={profile.name} uploads={{ picture: profile.picture?.startsWith("photo:"), banner: profile.banner?.startsWith("photo:") }} /> : null}
                <HeadLink to="/players">All players</HeadLink>
            </PageHead>
            {profile ? (
                <>
                    <ProfileHeader profile={profile} />
                    <ProfileBody facts={profile.facts} team={profile.team} pins={profile.pins} />
                    <p className={css.updated}>Updated with the last cloud save on {dayText(profile.at)}</p>
                </>
            ) : error ? (
                <div className={css.notice}>
                    <p>{error.code === "no-player" ? "There's no public profile here. Maybe the player changed the name or made the profile private." : errorText(error)}</p>
                    {error.code === "no-player" ? null : <button type="button" className={page.gamble_button} onClick={() => setTries(tries + 1)}>Try again</button>}
                </div>
            ) : (
                <div className={css.header_waiting} aria-label="Loading the profile" />
            )}
        </article>
    );
}
