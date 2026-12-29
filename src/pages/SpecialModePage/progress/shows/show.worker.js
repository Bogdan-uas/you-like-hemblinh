import { playShow } from "./stage.js";

let stop = null;

self.onmessage = ({ data }) => {
    stop?.();
    stop = playShow({
        ...data,
        onReady: () => self.postMessage("ready"),
        onDone: () => self.postMessage("done"),
    });
};
