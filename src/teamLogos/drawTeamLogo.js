import { bake } from "../pages/SpecialModePage/progress/shows/paint.js";
import { LOOKS } from "./looks.js";
import { MARKS } from "./marks.js";

const RAD = Math.PI / 180;
const MOVES = {
    mirror: (g) => g.transform(-1, 0, 0, 1, 100, 0),
    translate: (g, x, y) => g.translate(x, y),
    scale: (g, x, y) => g.scale(x, y),
    skewX: (g, turn) => g.transform(1, 0, Math.tan(turn * RAD), 1, 0, 0),
    rotate: (g, turn, x = 0, y = 0) => {
        g.translate(x, y);
        g.rotate(turn * RAD);
        g.translate(-x, -y);
    },
};

const ROOM = 12;
const BOX = 100 + ROOM * 2;
const EDGE = 7;

const paintMark = (g, name, color, edge = 0) => {
    g.fillStyle = color;
    g.strokeStyle = color;
    g.miterLimit = edge ? 3 : 8;
    MARKS[name].forEach((item) => {
        const part = typeof item === "string" ? { d: item } : item;
        if (part.cut && edge) return;
        g.save();
        g.globalCompositeOperation = part.cut ? "destination-out" : "source-over";
        part.move?.forEach(([kind, ...by]) => MOVES[kind](g, ...by));
        if (part.tone && !edge) {
            g.fillStyle = part.tone;
            g.strokeStyle = part.tone;
        }
        const path = new Path2D(part.d);
        if (!part.wide) g.fill(path, edge ? "nonzero" : "evenodd");
        if (part.wide || edge) {
            g.lineWidth = (part.wide ?? 0) + edge;
            g.stroke(path);
        }
        g.restore();
    });
};

const paintLogo = (scale, name) => {
    const { main, zones = [], back, fill } = LOOKS[name];
    const layer = (draw) =>
        bake(BOX, BOX, scale, (g) => {
            g.translate(ROOM, ROOM);
            draw(g);
        });
    const front = layer((g) => {
        paintMark(g, name, main);
        g.globalCompositeOperation = "source-atop";
        zones.forEach(([path, color]) => {
            g.fillStyle = color;
            g.fill(new Path2D(path));
        });
    });
    return layer((g) => {
        if (back || fill) paintMark(g, name, back ?? fill, back ? EDGE : 0.01);
        g.drawImage(front.image, -ROOM, -ROOM, BOX, BOX);
    });
};

export const drawTeamLogo = (g, name, size) => {
    const { a, b } = g.getTransform();
    const wide = (size * BOX) / 100;
    const sprite = paintLogo((wide / BOX) * Math.hypot(a, b), name);
    g.drawImage(sprite.image, -wide / 2, -wide / 2, wide, wide);
};
