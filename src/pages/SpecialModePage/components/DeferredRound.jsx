import { useSyncExternalStore } from "react";

export function DeferredRound({ gate, order, children }) {
    const ready = useSyncExternalStore(gate.subscribe, () => gate.isReady(order));
    return ready ? children : null;
}
