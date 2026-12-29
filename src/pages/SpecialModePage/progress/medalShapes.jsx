import { mix } from "./shows/paint.js";

const SEGMENTS = 40;
export const LIGHT = (-118 * Math.PI) / 180;

export const at = (angle, far) => [Math.cos(angle) * far, Math.sin(angle) * far];
export const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

export const shadeOf = (metal, lit) => (lit > 0.5 ? mix(metal.mid, metal.light, (lit - 0.5) * 2) : mix(metal.dark, metal.mid, lit * 2));

export const bevel = (metal, outer, inner, side, shift = 0, segments = SEGMENTS) =>
    Array.from({ length: segments }, (_, i) => {
        const from = (i / segments) * Math.PI * 2;
        const to = ((i + 1) / segments) * Math.PI * 2 + 0.004;
        const face = Math.cos((from + to) / 2 - LIGHT) * side;
        const lit = 0.5 + face * 0.42 + (i % 2 ? 0.07 : -0.05) + shift;
        return <path key={`${outer}-${i}`} d={path([at(from, outer), at(to, outer), at(to, inner), at(from, inner)])} fill={shadeOf(metal, Math.max(0, Math.min(1, lit)))} />;
    });
