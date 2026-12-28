import { useDeferredValue, useEffect, useState } from "react";

let judge = null;

const loadJudge = () =>
    (judge ??= import("../../shared/passwordStrength.js").catch(() => {
        judge = null;
        return null;
    }));

const useJudge = (wanted) => {
    const [tools, setTools] = useState(null);
    useEffect(() => {
        if (!wanted || tools) return undefined;
        let alive = true;
        loadJudge().then((loaded) => alive && loaded && setTools(loaded));
        return () => {
            alive = false;
        };
    }, [wanted, tools]);
    return tools;
};

export const usePasswordStrength = (password, username) => {
    const tools = useJudge(!!password);
    const value = useDeferredValue(password);
    const name = useDeferredValue(username);
    if (!tools || !value) return null;
    return { ...tools.ratePassword(value, name.trim()), least: tools.MIN_LENGTH };
};
