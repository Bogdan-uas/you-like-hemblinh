import { useEffect, useLayoutEffect } from "react";

const COVER_MS = 320;

const coveredAnimations = (cover, whole) =>
    document.getAnimations().filter((animation) => {
        const target = animation.effect?.target;
        if (!target || animation.playState !== "running") return false;
        if (animation.effect.getTiming().iterations !== Infinity) return false;
        return !cover.contains(target) && !target.contains(cover) && (whole || !target.closest("header"));
    });

const layerOf = (node) => Number(getComputedStyle(node).zIndex) || 0;

const lowerAnimations = (cover) => {
    const stage = cover.parentElement;
    const level = layerOf(cover);
    const lower = new Map();
    return coveredAnimations(cover, true).filter((animation) => {
        let node = animation.effect.target;
        while (node && node.parentElement !== stage) node = node.parentElement;
        if (!node) return false;
        if (!lower.has(node)) lower.set(node, layerOf(node) < level);
        return lower.get(node);
    });
};

export const useCoveredPageRest = (coverRef, covering, whole = false, layered = false) => {
    useEffect(() => {
        if (!covering) return undefined;
        let resting = [];
        const timer = setTimeout(() => {
            if (!coverRef.current) return;
            resting = layered ? lowerAnimations(coverRef.current) : coveredAnimations(coverRef.current, whole);
            resting.forEach((animation) => animation.pause());
        }, COVER_MS);
        return () => {
            clearTimeout(timer);
            resting.forEach((animation) => {
                if (animation.playState === "paused" && animation.effect?.target?.isConnected) animation.play();
            });
        };
    }, [coverRef, covering, whole, layered]);
};

export const useHiddenBehind = (pageRef, hidden) => {
    useLayoutEffect(() => {
        const page = pageRef.current;
        if (!hidden || !page) return undefined;
        page.style.containIntrinsicSize = `${page.clientWidth}px ${page.clientHeight}px`;
        page.style.contentVisibility = "hidden";
        return () => {
            page.style.contentVisibility = "";
            page.style.containIntrinsicSize = "";
        };
    }, [pageRef, hidden]);
};
