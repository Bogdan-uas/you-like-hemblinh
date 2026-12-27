import { problem } from "../../cloud/account.js";
import { readAnimation } from "./animation.js";
import { drawCut } from "./drawCut.js";

const MOST_BYTES = 8 * 1024 * 1024;
const MOST_MOVING_BYTES = 4 * 1024 * 1024;
const MOST_MOVING_MS = 15000;
const MOST_FRAMES = 300;

export const SHAPES = {
    picture: { width: 512, height: 512, least: [48, 48], small: "small-photo" },
    banner: { width: 1536, height: 320, least: [400, 100], small: "small-banner" },
};

export const MOST_ZOOM = 5;
export const CENTER = { x: 0, y: 0, zoom: 1 };

const checkAnimation = ({ moves, frames, ms, other }, { size }) => {
    if (other) throw problem("other-animation");
    if (!moves) return;
    if (size > MOST_MOVING_BYTES) throw problem("big-animation");
    if (frames > MOST_FRAMES || ms > MOST_MOVING_MS) throw problem("long-animation");
};

export const openPhoto = async (file, shape) => {
    if (file.type && !file.type.startsWith("image/")) throw problem("bad-photo");
    if (file.size > MOST_BYTES) throw problem("big-photo");
    const animation = await readAnimation(file);
    checkAnimation(animation, file);
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
        await image.decode();
    } catch {
        URL.revokeObjectURL(url);
        throw problem("bad-photo");
    }
    const { naturalWidth: width, naturalHeight: height } = image;
    if (width < shape.least[0] || height < shape.least[1]) {
        URL.revokeObjectURL(url);
        throw problem(shape.small);
    }
    return { file, url, image, width, height, shape, moves: animation.moves };
};

export const sidesOf = ({ width, height, shape }) => {
    const across = width / shape.width;
    const down = height / shape.height;
    const least = Math.min(across, down);
    return { wide: across / least, tall: down / least };
};

const within = (value, most) => Math.min(most, Math.max(-most, value));

export const keepInside = (photo, { x, y, zoom }) => {
    const { wide, tall } = sidesOf(photo);
    const size = Math.min(MOST_ZOOM, Math.max(1, zoom));
    return { zoom: size, x: within(x, (wide * size - 1) / 2), y: within(y, (tall * size - 1) / 2) };
};

const cutInWorker = (job) =>
    new Promise((resolve) => {
        const worker = new Worker(new URL("./cut.worker.js", import.meta.url), { type: "module" });
        const finish = (blob) => {
            worker.terminate();
            resolve(blob);
        };
        worker.onmessage = ({ data }) => finish(data);
        worker.onerror = () => finish(null);
        worker.postMessage(job);
    });

const cutHere = ({ image, shape }, box) => {
    const canvas = document.createElement("canvas");
    canvas.width = shape.width;
    canvas.height = shape.height;
    drawCut(canvas, image, box);
    return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
};

export const cutPhoto = async (photo, { x, y, zoom }) => {
    const { wide, tall } = sidesOf(photo);
    const { file, shape } = photo;
    const natural = { width: photo.width, height: photo.height };
    const across = natural.width / (wide * zoom);
    const down = natural.height / (tall * zoom);
    const box = [natural.width / 2 - across / 2 - x * across, natural.height / 2 - down / 2 - y * down, across, down];
    if (photo.moves) return { body: file, box: [box[0] / natural.width, box[1] / natural.height, across / natural.width, down / natural.height] };
    const blob = (await cutInWorker({ file, natural, box, size: { width: shape.width, height: shape.height } })) ?? (await cutHere(photo, box));
    if (!blob) throw problem("bad-photo");
    return { body: blob, box: null };
};
