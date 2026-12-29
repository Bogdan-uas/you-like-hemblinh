const RAD = Math.PI / 180;

const arc = (cx, cy, rx, ry, from, to) => Array.from({ length: 41 }, (_, i) => {
    const angle = (from + ((to - from) * i) / 40) * RAD;
    return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
});

const bend = ([ax, ay], [bx, by], [cx, cy]) => Array.from({ length: 21 }, (_, i) => {
    const p = i / 20;
    const q = 1 - p;
    return [q * q * ax + 2 * q * p * bx + p * p * cx, q * q * ay + 2 * q * p * by + p * p * cy];
});

const LINES = [
    arc(0.3, 0.5, 0.27, 0.47, -90, 270),
    [[0.1, 0.22], [0.36, 0.03], [0.36, 0.97]],
    [...arc(0.3, 0.3, 0.26, 0.27, -170, 38), [0.05, 0.97], [0.57, 0.97]],
    [...arc(0.28, 0.27, 0.24, 0.24, -150, 80), ...arc(0.28, 0.73, 0.28, 0.24, -80, 150)],
    [[0.43, 0.97], [0.43, 0.03], [0.03, 0.68], [0.59, 0.68]],
    [[0.52, 0.03], [0.13, 0.03], ...arc(0.29, 0.66, 0.27, 0.31, -132, 145)],
    [...bend([0.46, 0.03], [0.06, 0.26], [0.04, 0.68]), ...arc(0.3, 0.68, 0.26, 0.29, 180, -180)],
    [[0.04, 0.03], [0.56, 0.03], [0.2, 0.97]],
    [...arc(0.3, 0.27, 0.22, 0.24, 90, 450), ...arc(0.3, 0.74, 0.27, 0.23, -90, 270)],
    [...arc(0.3, 0.32, 0.26, 0.29, 0, -360), ...bend([0.56, 0.32], [0.54, 0.74], [0.14, 0.97])],
];

export const DIGIT_WIDTH = 0.6;
const GAP = 0.2;

const resample = (line, count) => {
    const lengths = [0];
    for (let i = 1; i < line.length; i += 1) lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const total = lengths[lengths.length - 1];
    let at = 1;
    return Array.from({ length: count }, (_, i) => {
        const want = (total * i) / (count - 1);
        while (at < lengths.length - 1 && lengths[at] < want) at += 1;
        const span = lengths[at] - lengths[at - 1] || 1;
        const part = Math.min(1, (want - lengths[at - 1]) / span);
        return [line[at - 1][0] + (line[at][0] - line[at - 1][0]) * part, line[at - 1][1] + (line[at][1] - line[at - 1][1]) * part];
    });
};

export const widthOf = (text) => text.length * DIGIT_WIDTH + (text.length - 1) * GAP;

export const strokesOf = (text, cx, cy, size, count) => {
    const left = cx - (widthOf(text) * size) / 2;
    return [...text].map((digit, i) => resample(LINES[Number(digit)], count).map(([x, y]) => [left + (i * (DIGIT_WIDTH + GAP) + x) * size, cy + (y - 0.5) * size]));
};
