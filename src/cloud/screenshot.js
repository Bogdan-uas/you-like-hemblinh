import { problem } from "./account.js";

const MOST_BYTES = 20 * 1024 * 1024;
const MOST_SENT_BYTES = 2 * 1024 * 1024;
const MOST_SIDE = 1920;
const QUALITIES = [0.88, 0.7, 0.45];

const toBlob = (canvas, quality) => new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));

export const openScreenshot = async (file) => {
    if (file.type && !file.type.startsWith("image/")) throw problem("bad-photo");
    if (file.size > MOST_BYTES) throw problem("bad-photo");
    const source = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = source;
        await image.decode();
        const scale = Math.min(1, MOST_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = "high";
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        for (const quality of QUALITIES) {
            const blob = await toBlob(canvas, quality);
            if (blob && blob.size <= MOST_SENT_BYTES) return { blob, url: URL.createObjectURL(blob) };
        }
        throw problem("bad-photo");
    } catch {
        throw problem("bad-photo");
    } finally {
        URL.revokeObjectURL(source);
    }
};

export const textOfScreenshot = ({ blob }) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
        reader.onerror = () => reject(problem("bad-photo"));
        reader.readAsDataURL(blob);
    });
