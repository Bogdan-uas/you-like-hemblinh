import { poly, polar, r1 } from "./trophyShapes.js";

export const fan = (count, make, start = 0) => Array.from({ length: count }, (_, i) => make(start + (i * 360) / count, i));

export const at = (radius, degrees, cx = 50, cy = 50) => polar(cx, cy, radius, degrees - 90);

export const ray = (cx, cy, points) => poly(points.map(([radius, degrees]) => at(radius, degrees, cx, cy)));

export const disc = (cx, cy, r) => `M${r1(cx - r)} ${r1(cy)}A${r} ${r} 0 1 0 ${r1(cx + r)} ${r1(cy)}A${r} ${r} 0 1 0 ${r1(cx - r)} ${r1(cy)}Z`;

export const ring = (cx, cy, outer, inner) => `${disc(cx, cy, outer)}M${r1(cx - inner)} ${r1(cy)}A${inner} ${inner} 0 1 1 ${r1(cx + inner)} ${r1(cy)}A${inner} ${inner} 0 1 1 ${r1(cx - inner)} ${r1(cy)}Z`;

const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);

export const mixHex = (a, b, k) => `#${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * k).toString(16).padStart(2, "0")).join("")}`;
