import { useEffect } from "react";
import { progressUnlockSecret } from "../SpecialModePage/progress/progressStore.js";
import { TOUCH_GRASS_ID } from "../SpecialModePage/progress/progressConfig.js";
import { GRASS_MS, RETURN_EVENT, isLeaving, noteReturn } from "./leaving.js";

export default function ReturnWatch() {
    useEffect(() => {
        const check = () => {
            const away = noteReturn();
            if (away === null) return;
            if (away >= GRASS_MS) progressUnlockSecret(TOUCH_GRASS_ID, "home");
            window.dispatchEvent(new Event(RETURN_EVENT));
        };
        const restore = (event) => {
            if (event.persisted && isLeaving()) window.location.replace("/");
        };
        check();
        document.addEventListener("visibilitychange", check);
        window.addEventListener("pageshow", restore);
        return () => {
            document.removeEventListener("visibilitychange", check);
            window.removeEventListener("pageshow", restore);
        };
    }, []);
    return null;
}
