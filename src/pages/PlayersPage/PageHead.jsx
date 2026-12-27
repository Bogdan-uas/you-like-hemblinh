import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";
import { fromHere } from "../../cloud/ownPage.js";
import { pageScrollTo } from "../../components/PageScrollbar/scrollLock.js";

export function HeadLink({ to, children }) {
    return <Link to={to} state={fromHere(useLocation())} className={`${page.gamble_button} ${css.button_link}`}>{children}</Link>;
}

export function PageHead({ title = null, children = null }) {
    useEffect(() => {
        pageScrollTo(0);
    }, []);

    return (
        <div className={css.head}>
            {title ? <h1 className={css.head_title}>{title}</h1> : <span />}
            <div className={css.head_buttons}>{children}</div>
        </div>
    );
}
