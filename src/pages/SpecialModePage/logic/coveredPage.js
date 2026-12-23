import { useEffect } from "react";

const COVER_MS = 320;

const coveredAnimations = (cover) =>
    document.getAnimations().filter((animation) => {
        const target = animation.effect?.target;
        if (!target || animation.playState !== "running") return false;
        if (animation.effect.getTiming().iterations !== Infinity) return false;
        return !cover.contains(target) && !target.contains(cover) && !target.closest("header");
    });

export const useCoveredPageRest = (coverRef, covering) => {
    useEffect(() => {
        if (!covering) return undefined;
        let resting = [];
        const timer = setTimeout(() => {
            if (!coverRef.current) return;
            resting = coveredAnimations(coverRef.current);
            resting.forEach((animation) => animation.pause());
        }, COVER_MS);
        return () => {
            clearTimeout(timer);
            resting.forEach((animation) => {
                if (animation.playState === "paused" && animation.effect?.target?.isConnected) animation.play();
            });
        };
    }, [coverRef, covering]);
};
