import { drawCut } from "./drawCut.js";

const cut = async ({ file, natural, box, size }) => {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    try {
        if (bitmap.width !== natural.width || bitmap.height !== natural.height) return null;
        const canvas = new OffscreenCanvas(size.width, size.height);
        drawCut(canvas, bitmap, box);
        return await canvas.convertToBlob({ type: "image/jpeg", quality: 0.92 });
    } finally {
        bitmap.close();
    }
};

self.onmessage = async ({ data }) => self.postMessage(await cut(data).catch(() => null));
