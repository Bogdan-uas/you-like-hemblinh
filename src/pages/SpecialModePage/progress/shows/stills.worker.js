import { paintStill } from "./stills.js";

self.onmessage = async ({ data }) => {
    const canvas = new OffscreenCanvas(1, 1);
    paintStill(canvas, data.type, data.kind, data.dpr, data.light);
    self.postMessage({ key: data.key, image: await canvas.convertToBlob() });
};
