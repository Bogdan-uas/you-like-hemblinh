import { useSyncExternalStore } from "react";

export function DeferredRound({ gate, order, room = null, children }) {
    const ready = useSyncExternalStore(gate.subscribe, () => gate.isReady(order));
    return ready ? children : room;
}
