import { hashOf } from "./trophyCare.js";

export const WEB_BOX = { side: 0.55, top: 0.1, bottom: 0.03 };

const H = 72;

const masks = new Map();
const webs = new Map();
const waiting = new Map();
let worker = null;

const readMask = async (src, pad, ratio) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const width = Math.max(4, Math.round(H * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = H;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, -pad * H, -pad * H, width + pad * 2 * H, H + pad * 2 * H);
    const { data } = context.getImageData(0, 0, width, H);
    return { width, alpha: Uint8Array.from({ length: width * H }, (_, i) => data[i * 4 + 3]) };
};

const maskOf = (look, src, pad, ratio) => {
    if (!masks.has(look)) masks.set(look, readMask(src, pad, ratio));
    return masks.get(look);
};

const askWorker = (job) =>
    new Promise((resolve) => {
        if (!worker) {
            worker = new Worker(new URL("./web.worker.js", import.meta.url), { type: "module" });
            worker.onmessage = ({ data }) => {
                waiting.get(data.key)?.(data);
                waiting.delete(data.key);
            };
        }
        waiting.set(job.key, resolve);
        worker.postMessage(job);
    });

export const weaveWebs = (id, { look, src, pad, ratio, hanging }) => {
    const hash = hashOf(id);
    const variant = hash % 4;
    const key = `${look}|${variant}`;
    if (!webs.has(key)) {
        webs.set(
            key,
            maskOf(look, src, pad, ratio).then((mask) => askWorker({ key, ...mask, hanging, variant, rightFirst: hash % 2 === 1 })),
        );
    }
    return webs.get(key);
};
