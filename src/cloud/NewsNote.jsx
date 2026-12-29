import { useEffect } from "react";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { lookForNews, useAccount } from "./account.js";

const EVERY_MS = 10 * 60000;
const TOLD = "bug_news_told";

const seriesRuns = () => document.documentElement.hasAttribute("data-series-on");

const isNew = (at) => {
    try {
        if (sessionStorage.getItem(TOLD) === at) return false;
        sessionStorage.setItem(TOLD, at);
    } catch {
        return true;
    }
    return true;
};

export function NewsNote() {
    const { news } = useAccount();
    const at = news?.count ? news.at : null;

    useEffect(() => {
        const look = () => {
            if (!document.hidden && !seriesRuns()) lookForNews();
        };
        look();
        const timer = setInterval(look, EVERY_MS);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!at || seriesRuns() || document.querySelector("[data-my-bugs]") || !isNew(at)) return;
        toast.always("There's news about your bug report! You find it in the menu of the round button.", { icon: "🐛", duration: 6000 });
    }, [at]);

    return null;
}
