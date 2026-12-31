import { useLayoutEffect, useRef } from "react";
import { mix } from "../pages/SpecialModePage/progress/shows/paint.js";
import { drawTeamLogo } from "./drawTeamLogo.js";
import { isOwnCloth, keyOf, lookOf } from "./teamLook.js";

const LOGO_ROOM = 1.24;

const lightOf = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
};

const usePainted = (paint) => {
    const ref = useRef(null);
    const paintRef = useRef(paint);

    useLayoutEffect(() => {
        paintRef.current = paint;
    });

    useLayoutEffect(() => {
        const canvas = ref.current;
        const draw = () => {
            const sharp = Math.min(3, window.devicePixelRatio || 1);
            const width = Math.round(canvas.clientWidth * sharp);
            const height = Math.round(canvas.clientHeight * sharp);
            if (!width || !height || (canvas.width === width && canvas.height === height)) return;
            canvas.width = width;
            canvas.height = height;
            paintRef.current(canvas.getContext("2d"), width, height, sharp);
        };
        draw();
        const watcher = new ResizeObserver(draw);
        watcher.observe(canvas);
        return () => watcher.disconnect();
    }, []);

    return ref;
};

export function TeamLogo({ team, className, ink = null }) {
    const name = keyOf(team);
    const ref = usePainted((g, width, height) => {
        g.translate(width / 2, height / 2);
        drawTeamLogo(g, name, Math.min(width, height) / LOGO_ROOM);
        if (!ink) return;
        g.globalCompositeOperation = "source-in";
        g.fillStyle = ink;
        g.fillRect(-width, -height, width * 2, height * 2);
    });
    return <canvas ref={ref} className={className} aria-hidden="true" />;
}

const paintCloth = (g, team, width, height, sharp, logos, calm) => {
    const name = keyOf(team);
    const { on } = lookOf(team);
    const color = team.color.slice(0, 7);
    const own = isOwnCloth(team);
    const dark = lightOf(on) < 90;
    const second = own ? mix(on, dark ? "#ffffff" : "#000000", 0.1) : mix(on, color, dark ? 0.16 : 0.12);
    g.fillStyle = on;
    g.fillRect(0, 0, width, height);
    g.fillStyle = second;
    const middle = width / 2;
    const slant = height * 0.55;
    [-2.9, -1.15, 0.6, 2.35].forEach((step) => {
        const x = middle + step * height;
        g.beginPath();
        g.moveTo(x + slant, 0);
        g.lineTo(x + slant + height * 0.8, 0);
        g.lineTo(x + height * 0.8, height);
        g.lineTo(x, height);
        g.fill();
    });

    const small = document.createElement("canvas");
    const cell = Math.round(height * 0.34);
    small.width = cell;
    small.height = cell;
    const s = small.getContext("2d");
    s.translate(cell / 2, cell / 2);
    drawTeamLogo(s, name, cell / LOGO_ROOM);
    const stepX = cell * 1.5;
    const stepY = height * 0.42;
    const free = height * 0.72;
    for (let row = 0; row < 3; row++) {
        for (let col = -Math.ceil(width / stepX / 2) - 1; col <= width / stepX / 2 + 1; col++) {
            const x = middle + (col + (row % 2 ? 0.5 : 0)) * stepX;
            const away = Math.min(...logos.map((logo) => Math.abs(x - logo.x) - logo.size / 2 + height * 0.37));
            if (away < free || (calm && x > calm[0] && x < calm[1])) continue;
            g.globalAlpha = 0.07 + 0.13 * Math.min(1, (away - free) / (height * 2));
            g.drawImage(small, Math.round(x - cell / 2), Math.round(height * 0.08 + row * stepY - cell / 2));
        }
    }
    g.globalAlpha = 1;

    const light = g.createLinearGradient(0, 0, 0, height);
    light.addColorStop(0, "rgba(255, 255, 255, 0.1)");
    light.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    light.addColorStop(1, "rgba(0, 0, 0, 0.12)");
    g.fillStyle = light;
    g.fillRect(0, 0, width, height);

    logos.forEach(({ x, y, size }) => {
        g.save();
        g.translate(x, y);
        drawTeamLogo(g, name, size);
        g.restore();
    });

    const line = Math.round(5 * sharp);
    g.fillStyle = own ? mix(color, dark ? "#ffffff" : "#000000", 0.3) : color;
    g.fillRect(0, height - line, width, line);
};

const HEAD_SCALE = 0.64;

const paintHead = (g, team, width, height, sharp) => {
    const phone = width < 600 * sharp;
    const room = (width > 1100 * sharp ? 80 : 32) * sharp;
    const head = (width - room) * HEAD_SCALE;
    const side = (width - head) / 2;
    const size = Math.min(height * 0.62, side * 0.74);
    paintCloth(g, team, width, height, sharp, phone ? [{ x: width - side / 2, y: height * 0.46, size }] : [{ x: width - side * 0.52, y: height * 0.5, size }], [side - height * 0.3, width - side + height * 0.2]);
};

export function TeamHeadCloth({ team, className }) {
    const ref = usePainted((g, width, height, sharp) => paintHead(g, team, width, height, sharp));
    return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export function TeamCover({ team, className }) {
    const ref = usePainted((g, width, height, sharp) => paintCloth(g, team, width, height, sharp, [{ x: width / 2, y: height * 0.485, size: height * 0.74 }]));
    return <canvas ref={ref} className={className} aria-hidden="true" />;
}
