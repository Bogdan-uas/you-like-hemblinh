import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ProgressLayer } from "../SpecialModePage/progress/ProgressLayer.jsx";
import { progressUnlockSecret } from "../SpecialModePage/progress/progressStore.js";
import { DOOR_SLAMMER_ID } from "../SpecialModePage/progress/progressConfig.js";
import { takeSlammed } from "../GetOutPage/leaving.js";
import { useGlobalTips } from "../SpecialModePage/logic/useGlobalTips.js";
import SlotTitle from "./SlotTitle.jsx";
import DoorCards from "./DoorCards.jsx";
import ShyPass from "./ShyPass.jsx";
import LuckyCoin from "./LuckyCoin.jsx";
import WendelPeek from "./WendelPeek.jsx";
import HighlightsTicker from "./HighlightsTicker.jsx";
import HomeBackdrop from "./HomeBackdrop.jsx";
import { useHallRecords } from "./homeData.js";
import { WENDEL_BACK, pickLine } from "./homeLines.js";
import css from "./HomePage.module.css";

const LEAVE_MS = 900;

const greetingOf = (back) => (back && WENDEL_BACK[back] ? pickLine(WENDEL_BACK[back]) : null);

const HomePage = () => {
    const [isShrinking, setIsShrinking] = useState(false);
    const [puff, setPuff] = useState(false);
    const [greeting, setGreeting] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const records = useHallRecords();
    const leaveTimer = useRef(0);
    useGlobalTips();

    useEffect(() => {
        const slammed = takeSlammed();
        if (slammed) progressUnlockSecret(DOOR_SLAMMER_ID, "home");
        const back = slammed ? "slammed" : location.state?.back ?? null;
        if (back) {
            setGreeting(greetingOf(back));
            if (location.state?.back) navigate(location.pathname, { replace: true, state: null });
        }
        return () => clearTimeout(leaveTimer.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const leaveTo = (path) => (e) => {
        e.preventDefault();
        if (isShrinking) return;
        setIsShrinking(true);
        leaveTimer.current = setTimeout(() => navigate(path), LEAVE_MS);
    };

    return (
        <div className={css.home_page} data-home-page>
            <HomeBackdrop />
            <nav className={css.page_links}>
                <Link to="/players" className={css.page_link}>Players</Link>
                <Link to="/players/me" className={css.page_link}>My profile</Link>
                <Link to="/privacy" className={css.page_link}>Privacy</Link>
            </nav>
            <div className={`${css.home_container} ${isShrinking ? css.shrink : ""}`}>
                <SlotTitle />
                <DoorCards records={records} puff={puff} onLeave={leaveTo} />
                <ShyPass onNear={setPuff} />
                <LuckyCoin />
            </div>
            <WendelPeek greeting={greeting} />
            <HighlightsTicker records={records} />
            <ProgressLayer autoHide />
        </div>
    );
};

export default HomePage;
