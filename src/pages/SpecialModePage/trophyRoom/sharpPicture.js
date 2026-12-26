import { svgOf } from "../../../components/EpicTrophyIcon/trophyImages.js";

const TILE_PIXELS = 260000;
const FRAME_MS = 7;
const MOST_PIXELS = 9000000;

const vectors = new Map();

const asDataUrl = (blob) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });

const holdsAny = (face, letters) => {
    const ranges = [...(/unicode-range:([^;}]*)/.exec(face)?.[1] ?? "U+0-10FFFF").matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/gi)].map(([, from, to]) => [parseInt(from, 16), parseInt(to ?? from, 16)]);
    return letters.some((letter) => ranges.some(([from, to]) => letter.codePointAt(0) >= from && letter.codePointAt(0) <= to));
};

const fontsOf = async (markup) => {
    const families = new Map([...markup.matchAll(/font-family="'([^']+)'[^"]*" font-weight="(\d+)"/g)].map(([, family, weight]) => [`${family}|${weight}`, [family, weight]]));
    if (!families.size) return "";
    const letters = [...new Set([...markup.matchAll(/>([^<]+)</g)].map(([, text]) => text).join(""))];
    const sheets = await Promise.all(
        [...families.values()].map(async ([family, weight]) => {
            const response = await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`);
            if (!response.ok) return "";
            let sheet = [...(await response.text()).matchAll(/@font-face\s*\{[^}]*\}/g)]
                .map(([face]) => face)
                .filter((face) => holdsAny(face, letters))
                .join("");
            const links = [...new Set([...sheet.matchAll(/url\((https:[^)]+)\)/g)].map(([, link]) => link))];
            const files = await Promise.all(links.map(async (link) => asDataUrl(await (await fetch(link)).blob())));
            links.forEach((link, i) => {
                sheet = sheet.replaceAll(link, files[i]);
            });
            return sheet;
        }),
    );
    return sheets.join("");
};

export const vectorPicture = ([name, draw]) => {
    if (!vectors.has(name)) {
        const { markup } = svgOf(draw);
        vectors.set(
            name,
            fontsOf(markup)
                .catch(() => "")
                .then(async (fonts) => {
                    const image = new Image();
                    image.src = URL.createObjectURL(new Blob([fonts ? markup.replace(">", `><style>${fonts.replace(/&/g, "&amp;")}</style>`) : markup], { type: "image/svg+xml" }));
                    await image.decode();
                    return image;
                }),
        );
    }
    return vectors.get(name);
};

export const paintSharp = (image, { width, height, left, top, right, bottom, density }) => {
    const wanted = (right - left) * (bottom - top) * density * density;
    const scale = wanted > MOST_PIXELS ? density * Math.sqrt(MOST_PIXELS / wanted) : density;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round((right - left) * scale));
    canvas.height = Math.max(1, Math.round((bottom - top) * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const rows = Math.max(32, Math.ceil(TILE_PIXELS / canvas.width));
    let frame = 0;
    let row = 0;
    const done = new Promise((resolve) => {
        const step = () => {
            const start = performance.now();
            while (row < canvas.height && performance.now() - start < FRAME_MS) {
                context.save();
                context.beginPath();
                context.rect(0, row, canvas.width, rows);
                context.clip();
                context.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
                context.drawImage(image, 0, 0, width, height);
                context.restore();
                row += rows;
            }
            if (row < canvas.height) frame = requestAnimationFrame(step);
            else resolve({ canvas, scale });
        };
        frame = requestAnimationFrame(step);
    });
    return { done, cancel: () => cancelAnimationFrame(frame) };
};
