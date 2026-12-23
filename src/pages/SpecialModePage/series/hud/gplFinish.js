import { useEffect, useState } from "react";

const FINISH_AT = 480;
const FINISH_COVER = 860;
const FINISH_HOLD = 1460;

export const useGplFinish = (s, enabled) => {
    const [stage, setStage] = useState("wait");
    const over = enabled && !!s.banner && !s.banner.tie;

    useEffect(() => {
        if (!over) return undefined;
        const timers = [
            setTimeout(() => setStage("poster"), FINISH_AT),
            setTimeout(() => setStage("covered"), FINISH_AT + FINISH_COVER),
            setTimeout(() => setStage("open"), FINISH_AT + FINISH_HOLD),
        ];
        return () => {
            timers.forEach(clearTimeout);
            setStage("wait");
        };
    }, [over]);

    return { named: !over || stage !== "wait", held: over && (stage === "wait" || stage === "poster"), poster: over && (stage === "poster" || stage === "covered") };
};
