import { useEffect, useSyncExternalStore } from "react";
import { refreshAccount, useAccount } from "./account.js";
import { readMyProfile } from "./profile.js";

const EMPTY = { userId: null, profile: null, draft: {} };

let state = EMPTY;
let asking = null;
const listeners = new Set();

const setState = (next) => {
    state = next;
    listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const keepMine = (userId, profile, isSaved = false) => setState({ userId, profile, draft: state.userId === userId && !isSaved ? state.draft : {} });

export const keepPhoto = (userId, profile, kind) => {
    keepMine(userId, profile);
    setState({ ...state, draft: Object.fromEntries(Object.entries(state.draft).filter(([key]) => key !== kind)) });
};

export const keepDraft = (draft) => setState({ ...state, draft });

export const useMine = (userId) => {
    const current = useSyncExternalStore(subscribe, () => state);
    return current.userId === userId ? current : EMPTY;
};

export const readMine = async (userId) => {
    const profile = await readMyProfile();
    keepMine(userId, profile);
};

export const useMySlug = () => {
    const { phase, user, name } = useAccount();
    const userId = phase === "signed-in" ? user.id : null;
    const { profile } = useMine(userId);

    useEffect(() => {
        if (phase === "idle" && name) refreshAccount();
    }, [phase, name]);

    useEffect(() => {
        if (!userId || profile || asking === userId) return;
        asking = userId;
        readMine(userId)
            .catch(() => null)
            .finally(() => {
                asking = null;
            });
    }, [userId, profile]);

    return userId && profile?.public ? profile.slug : null;
};
