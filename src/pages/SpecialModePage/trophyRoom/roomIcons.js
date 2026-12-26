import { PlantArt, SpiderArt, WebArt } from "./roomArt.jsx";
import { ViewArt } from "./ViewArt.jsx";

export const webIconOf = (web, count, thick) => [`room-web|${web.key}|${count}|${thick}`, () => WebArt({ web, count, thick })];

export const SPIDER_ICON = ["room-spider", () => SpiderArt()];

export const plantIconOf = (color) => [`room-plant|${color}`, () => PlantArt({ color })];

export const viewIconOf = (sky) => [`room-view|${sky}`, () => ViewArt({ sky })];

const speck = (i, k) => {
    const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return n - Math.floor(n);
};

export const paintDust = (context, width, height, strength = 1) => {
    context.save();
    context.filter = "none";
    context.globalCompositeOperation = "source-atop";
    const film = context.createLinearGradient(0, 0, 0, height);
    film.addColorStop(0, `rgba(196, 184, 160, ${0.6 * strength})`);
    film.addColorStop(0.45, `rgba(142, 128, 104, ${0.5 * strength})`);
    film.addColorStop(1, `rgba(112, 98, 76, ${0.62 * strength})`);
    context.fillStyle = film;
    context.fillRect(0, 0, width, height);
    const size = Math.max(0.5, height / 150);
    for (let i = 0; i < 170; i++) {
        context.fillStyle = i % 3 ? `rgba(240, 233, 219, ${0.2 + speck(i, 3) * 0.4})` : `rgba(110, 98, 80, ${0.15 + speck(i, 4) * 0.25})`;
        context.beginPath();
        context.arc(speck(i, 1) * width, speck(i, 2) * height, size * (0.4 + speck(i, 5)), 0, Math.PI * 2);
        context.fill();
    }
    context.restore();
};

export const DUST_FINISH = { name: "dust", paint: paintDust };
