import { useEffect } from "react";

const REST_MS = 150;

export const useScrollRest = (ref) => {
    useEffect(() => {
        let timer = 0;
        let resting = [];

        const wake = () => {
            timer = 0;
            resting.forEach((animation) => animation.playState === "paused" && animation.play());
            resting = [];
        };

        const onScroll = () => {
            if (timer) clearTimeout(timer);
            else {
                resting = (ref.current?.getAnimations({ subtree: true }) ?? []).filter((animation) => animation.playState === "running" && animation.effect?.getTiming().iterations === Infinity);
                resting.forEach((animation) => animation.pause());
            }
            timer = setTimeout(wake, REST_MS);
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            clearTimeout(timer);
            wake();
        };
    }, [ref]);
};
