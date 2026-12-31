import { TAU } from "../../pages/SpecialModePage/progress/shows/paint.js";

const penOf = (g, { main, shade, ink }, isEdge) => {
    const stroke = (color, wide, paths) => {
        g.strokeStyle = color;
        g.lineWidth = wide;
        paths.forEach((path) => g.stroke(new Path2D(path)));
    };
    const fill = (color, paths) => {
        g.fillStyle = color;
        paths.forEach((path) => g.fill(new Path2D(path)));
    };
    const pen = {
        main: (...paths) => (isEdge ? stroke(ink, 6, paths) : fill(main, paths)),
        shade: (...paths) => !isEdge && fill(shade, paths),
        ink: (...paths) => !isEdge && fill(ink, paths),
        cut: (wide, ...paths) => !isEdge && stroke(ink, wide, paths),
        bar: (wide, ...paths) => stroke(isEdge ? ink : main, isEdge ? wide + 6 : wide, paths),
        dim: (wide, ...paths) => !isEdge && stroke(shade, wide, paths),
        at: (x, y, turn, draw, size = 1) => {
            g.save();
            g.translate(x, y);
            g.rotate(turn);
            g.scale(size, size);
            draw();
            g.restore();
        },
        both: (draw) => {
            draw(1);
            g.save();
            g.scale(-1, 1);
            draw(-1);
            g.restore();
        },
        spin: (count, draw, from = 0) => {
            for (let i = 0; i < count; i += 1) pen.at(0, 0, from + (i / count) * TAU, () => draw(i));
        },
    };
    return pen;
};

const ring = (r, x = 0, y = 0) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;

const LEAF = "M0 0 Q-9 -8 0 -22 Q9 -8 0 0 Z";
const HALF_LEAF = "M0 0 Q9 -8 0 -22 Z";
const HEX = "M0 -8.4 L7.3 -4.2 L7.3 4.2 L0 8.4 L-7.3 4.2 L-7.3 -4.2 Z";

const leaf = (p, x, y, turn, size = 1) =>
    p.at(x, y, turn, () => {
        p.main(LEAF);
        p.shade(HALF_LEAF);
        p.cut(1.4, "M0 -2 L0 -15");
    }, size);

export const LOGOS = {
    red: (p) => {
        p.both(() => p.main("M0 -11 L9 -11 Q17 -12 16 -22 Q25 -12 17 -5 L11 -3 L9 8 L5 20 L0 22 Z", "M11 -6 L18 -3 L12 1 Z"));
        p.shade("M0 -11 L9 -11 Q17 -12 16 -22 Q25 -12 17 -5 L11 -3 L9 8 L5 20 L0 22 Z");
        p.both(() => p.ink("M3 -2 L10 -5 L8 1 Z", "M1.6 14 L5 12 L4 16 Z"));
        p.cut(1.8, "M-6 9 L0 11 L6 9");
    },
    lime: (p) => {
        p.main(ring(21));
        p.shade("M0 -21 A21 21 0 0 1 0 21 Z");
        p.ink(ring(17));
        p.spin(8, () => p.main("M-4.4 -14.4 Q0 -16.6 4.4 -14.4 L0.6 -3 L-0.6 -3 Z"));
    },
    yellow: (p) => {
        p.main("M5 -24 L-14 3 L-3 3 L-8 24 L15 -6 L3 -6 L12 -24 Z");
        p.shade("M12 -24 L3 -6 L15 -6 L-8 24 L0 -1 L-5 -1 L8 -24 Z");
    },
    blue: (p) => {
        p.main("M-22 -20 L-4 -17 L-16 -9 L2 -14 Q14 -14 17 -5 L25 3 L14 4 Q12 13 3 22 L1 14 L-6 20 L-6 11 L-15 13 Q-8 5 -9 -3 L-20 -5 Z");
        p.shade("M17 -5 L25 3 L14 4 L8 1 Z", "M-9 -3 Q0 2 6 10 L3 22 L1 14 L-6 20 L-6 11 L-15 13 Q-8 5 -9 -3 Z");
        p.ink("M3 -7 L12 -5 L7 -1 Z");
    },
    green: (p) => {
        p.bar(3.4, "M1 4 Q2 15 9 21");
        p.spin(4, () => {
            p.main("M0 0 L-9 -8 Q-12 -17 -6 -18 Q-2 -19 0 -14 Q2 -19 6 -18 Q12 -17 9 -8 Z");
            p.shade("M0 0 L0 -14 Q2 -19 6 -18 Q12 -17 9 -8 Z");
        }, Math.PI / 4);
        p.spin(4, () => p.cut(1.6, "M0 -1 L0 -9"), Math.PI / 4);
    },
    beige: (p) => {
        p.both(() => {
            p.main("M4 -12 Q9 -23 19 -18 Q27 -11 22 0 Q17 9 10 4 Q17 3 16 -5 Q14 -11 8 -5 Z", "M0 -13 L7 -10 L7 6 L3 21 L0 22 Z");
            p.cut(1.8, "M12 -19 L12 -10 M20 -16 L16 -9 M23 -6 L17 -4");
        });
        p.shade("M0 -13 L7 -10 L7 6 L3 21 L0 22 Z");
        p.both(() => p.ink("M2 -1 L7 -4 L6 1 Z"));
        p.cut(1.8, "M-3 14 L0 16 L3 14");
    },
    orange: (p) =>
        [[-13, -2], [0, 0], [13, 2]].forEach(([x, y]) =>
            p.at(x, y, 0.3, () => {
                p.main("M2 -25 Q9 0 -2 25 Q-8 0 2 -25 Z");
                p.shade("M2 -25 Q9 0 -2 25 Q1 0 2 -25 Z");
            }),
        ),
    brown: (p) => {
        p.both(() => p.main("M0 -14 L9 -15 Q10 -23 18 -21 Q24 -17 19 -9 L21 3 L12 14 L7 20 L0 21 Z"));
        p.shade("M0 -14 L9 -15 Q10 -23 18 -21 Q24 -17 19 -9 L21 3 L12 14 L7 20 L0 21 Z");
        p.both(() => p.ink("M4 -3 L14 -8 L11 0 Z", "M13 -17 L17 -17 L16 -12 Z"));
        p.ink("M-5 5 L5 5 L0 10 Z", "M-8 13 L-4 12 L0 14 L4 12 L8 13 L5 18 L-5 18 Z");
        p.both(() => p.main("M2.6 12.6 L5.4 12.6 L4 16 Z"));
    },
    cyan: (p) => {
        p.main("M-2.6 24 L-2.6 -9 L-5 -9 L0 -25 L5 -9 L2.6 -9 L2.6 24 Z", "M-9 8 L9 8 L9 12 L-9 12 Z");
        p.both(() => p.main("M0 3 Q12 3 12 -10 L8.4 -9 L15 -23 L20 -9 L16.6 -10 Q17 8 0 8 Z"));
        p.shade("M0 -25 L5 -9 L2.6 -9 L2.6 3 Q12 3 12 -10 L15 -23 L20 -9 L16.6 -10 Q17 8 2.6 8 L9 8 L9 12 L2.6 12 L2.6 24 L0 24 Z");
    },
    indigo: (p) => {
        p.main("M-24 0 Q0 -23 24 0 Q0 23 -24 0 Z", "M0 -26 L4 -15 L-4 -15 Z", "M0 26 L4 15 L-4 15 Z");
        p.both(() => p.main("M15 -20 L14 -10 L8 -14 Z", "M15 20 L14 10 L8 14 Z"));
        p.shade("M-24 0 Q0 23 24 0 Q0 8 -24 0 Z");
        p.ink(ring(9.4));
        p.main("M0 -7 L2.6 0 L0 7 L-2.6 0 Z");
    },
    violet: (p) => {
        p.spin(5, () => {
            p.main("M0 2 L-10 -10 L-7 -21 L0 -24 L7 -21 L10 -10 Z");
            p.shade("M0 2 L0 -24 L7 -21 L10 -10 Z");
        });
        p.spin(5, () => p.cut(1.6, "M0 0 L-9 -9 M0 -6 L0 -13"), 0);
        p.ink(ring(5));
        p.main(ring(2.6));
    },
    pink: (p) => {
        p.bar(2.4, "M-2 12 L-2 25 M4 12 L4 19 L-1 21");
        p.main("M-9 -23 Q4 -28 5 -16 Q5 -10 0 -5 Q-3 0 2 -1 Q14 -3 22 6 Q12 5 9 11 Q2 16 -6 11 Q-14 4 -7 -5 Q-1 -11 -1 -16 Q-2 -19 -5 -17 L-9 -11 L-14 -13 Z");
        p.shade("M2 -1 Q14 -3 22 6 Q12 5 9 11 Q2 16 -6 11 Q4 8 2 -1 Z");
        p.ink("M-9 -11 L-14 -13 L-11.6 -18 L-7 -14 Z");
    },
    black: (p) => {
        p.main("M0 -24 L17 -4 Q24 7 15 13 Q8 16 3 9 L8 23 L-8 23 L-3 9 Q-8 16 -15 13 Q-24 7 -17 -4 Z");
        p.shade("M0 -24 L17 -4 Q24 7 15 13 Q8 16 3 9 L8 23 L0 23 Z");
        p.ink("M0 -11 L6 -1 L0 7 L-6 -1 Z");
    },
    white: (p) => {
        p.both(() => {
            p.main("M3 4 L3 -6 Q10 -19 26 -20 L22 -13 L25 -12 L18 -5 L21 -3 L13 3 L15 5 Q9 12 3 11 Z");
            p.shade("M3 11 L3 4 Q12 0 21 -3 L13 3 L15 5 Q9 12 3 11 Z");
            p.cut(1.6, "M7 -2 Q14 -10 22 -13 M7 4 Q12 0 18 -5");
        });
        p.main("M0 -14 L4 -4 L2.6 18 L0 24 L-2.6 18 L-4 -4 Z");
    },
    gray: (p) => {
        p.both(() => p.main("M0 -12 L8 -13 L17 -25 L19 -5 L24 5 L16 6 L10 14 L5 21 L0 23 Z"));
        p.shade("M0 -12 L8 -13 L17 -25 L19 -5 L24 5 L16 6 L10 14 L5 21 L0 23 Z");
        p.both(() => {
            p.ink("M4 1 L14 -4 L10 3 Z", "M13 -13 L15.6 -18 L16 -9 Z");
            p.cut(1.8, "M3 5 L4 13");
        });
        p.ink("M-4 14 L4 14 L0 19 Z");
    },
    teal: (p) => {
        p.spin(4, () => {
            p.main("M0 0 L-4 -4 L-10 -10 L-3 -8 Z", "M0 0 L4 -4 L10 -10 L3 -8 Z");
        });
        p.spin(4, () => {
            p.main("M0 0 L-5 -5 L0 -25 L5 -5 Z");
            p.shade("M0 0 L0 -25 L5 -5 Z");
            p.cut(1, "M0 0 L-5 -5 M0 0 L5 -5");
        });
        p.ink(ring(3));
    },
    gold: (p) => {
        p.both(() => p.bar(3.4, "M12 -17 L21 -17 Q21 -4 9 -2"));
        p.main("M-13 -23 L13 -23 Q13 -2 3 3 L3 12 L10 16 L10 22 L-10 22 L-10 16 L-3 12 L-3 3 Q-13 -2 -13 -23 Z");
        p.shade("M4 -23 L13 -23 Q13 -2 3 3 L3 12 L10 16 L10 22 L2 22 L2 3 Q5 -6 4 -23 Z");
        p.ink("M-4 -18 L-1 -12.6 L5 -12 L0.6 -8 L2 -2 L-3 -5 Z");
    },
    silver: (p) => {
        p.main("M0 -14 Q-6 -26 -22 -22 Q-15 -17 -14 -10 Z", "M0 -18 Q18 -17 18 2 L15 17 L0 23 L-15 17 L-18 2 Q-18 -17 0 -18 Z");
        p.shade("M0 -18 Q18 -17 18 2 L15 17 L0 23 Z");
        p.ink("M-15 -3 L0 1 L15 -3 L14 3 L0 7 L-14 3 Z");
        p.cut(1.8, "M0 8 L0 20 M-9 9 L-9 15 M-5 10.6 L-5 17 M9 9 L9 15 M5 10.6 L5 17");
    },
    navy: (p) => {
        p.bar(4, "M0 -14 L0 19 M-9 -7 L9 -7");
        p.bar(3, "M-4 -19 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0");
        p.both(() => p.main("M0 23 L0 17 Q12 15 14 5 L9 7 L18 -3 L23 9 L18.6 7 Q15 22 0 23 Z"));
        p.shade("M0 23 L0 17 Q12 15 14 5 L9 7 L18 -3 L23 9 L18.6 7 Q15 22 0 23 Z");
    },
    olive: (p) => {
        p.bar(2.8, "M-16 22 Q-2 6 6 -20");
        [[-9, 13, -1.5, 0.8], [-3, 5, -1.2, 0.85], [2, -6, -1.05, 0.8], [6, -14, 0.1, 0.6], [-6, 11, 1.7, 0.8], [5, -9, 1.2, 0.75]].forEach(([x, y, turn, size]) => leaf(p, x, y, turn, size));
        p.main(ring(5.6, 11, 4));
        p.shade("M11 -1.6 A5.6 5.6 0 0 1 11 9.6 Z");
    },
    coral: (p) => {
        const branches = ["M0 23 L0 -21", "M0 11 Q-14 9 -15 -11", "M-12 1 Q-21 0 -22 -9", "M0 4 Q14 2 14 -18", "M12 -4 Q21 -5 22 -14", "M0 -6 Q-7 -9 -7 -20"];
        branches.forEach((path) => p.bar(4.6, path));
        p.dim(2, "M1 21 L1 -20 M1 5 Q15 3 15 -17 M12 -3 Q21 -4 22.6 -13");
    },
    magenta: (p) => {
        p.main("M-20 22 L-20 0 A20 20 0 0 1 20 0 L20 22 L8 22 L8 0 A8 8 0 0 0 -8 0 L-8 22 Z");
        p.shade("M0 -20 A20 20 0 0 1 20 0 L20 22 L8 22 L8 0 A8 8 0 0 0 0 -8 Z");
        p.ink("M-20 10 L-8 10 L-8 13 L-20 13 Z", "M20 10 L8 10 L8 13 L20 13 Z");
    },
    lavender: (p) => {
        p.bar(2.8, "M0 24 L0 0");
        leaf(p, 0, 22, -1, 0.72);
        leaf(p, 0, 22, 1, 0.72);
        for (let i = 0; i < 4; i += 1)
            p.both((side) => {
                const path = `M0 ${7 - i * 7} L10 ${1 - i * 7} L8 ${-6 - i * 7} L0 ${-1 - i * 7} Z`;
                p.main(path);
                if (side > 0) p.shade(path);
                p.cut(1.4, path);
            });
        p.main("M0 -27 L4.6 -20 L0 -15 L-4.6 -20 Z");
    },
    sky: (p) => {
        p.main("M0 -26 L4 -10 L24 8 L24 13 L4 8 L3 17 L10 22 L10 25 L0 22 L-10 25 L-10 22 L-3 17 L-4 8 L-24 13 L-24 8 L-4 -10 Z");
        p.shade("M0 -26 L4 -10 L24 8 L24 13 L4 8 L3 17 L10 22 L10 25 L0 22 Z");
        p.ink("M0 -17 L2 -8 L0 -5 L-2 -8 Z");
        p.both(() => p.cut(1.6, "M6 -3 L6 7 M14 4 L14 10"));
    },
    mint: (p) => {
        const mint = "M0 0 L-8 -5 L-7 -9 L-12 -13 L-10 -18 L-12 -23 L-6 -27 L0 -34 L6 -27 L12 -23 L10 -18 L12 -13 L7 -9 L8 -5 Z";
        const half = "M0 0 L0 -34 L6 -27 L12 -23 L10 -18 L12 -13 L7 -9 L8 -5 Z";
        [[-1, 0.8], [1, 0.8], [0, 1.1]].forEach(([turn, size]) =>
            p.at(0, 14, turn, () => {
                p.cut(5, mint);
                p.main(mint);
                p.shade(half);
                p.cut(1.6, "M0 -2 L0 -28 M0 -10 L-5 -14 M0 -10 L5 -14 M0 -19 L-5 -23 M0 -19 L5 -23");
            }, size),
        );
        p.bar(3, "M0 14 L0 24");
    },
    salmon: (p) => {
        p.at(0, 0, -0.6, () => {
            p.main("M-25 2 Q-12 -13 6 -9 L14 -3 L25 -13 L21 1 L26 13 L14 5 Q-6 16 -25 2 Z", "M-6 -9 L3 -18 L9 -8 Z");
            p.shade("M-25 2 Q-4 7 14 1 L21 1 L26 13 L14 5 Q-6 16 -25 2 Z");
            p.ink("M-18 -1 L-13 -4 L-13 0 Z");
            p.cut(1.8, "M-8 -8 Q-4 0 -8 8 M1 -5 L5 0 L1 5");
        });
    },
    plum: (p) => {
        p.main("M-1 -9 Q-20 -14 -20 5 Q-19 21 -1 23 Q18 22 20 5 Q19 -13 -1 -9 Z");
        p.shade("M-1 -9 Q12 4 -1 23 Q18 22 20 5 Q19 -13 -1 -9 Z");
        p.cut(1.8, "M-1 -9 Q11 4 0 18");
        p.bar(2.8, "M-1 -9 Q-1 -17 -6 -22");
        leaf(p, 0, -12, 1.05, 0.9);
    },
    khaki: (p) => {
        [2, 12, 22].forEach((y, i) => {
            const path = `M-20 ${y - 6} L0 ${y - 15} L20 ${y - 6} L20 ${y + 1} L0 ${y - 8} L-20 ${y + 1} Z`;
            p.main(path);
            p.shade(`M0 ${y - 15} L20 ${y - 6} L20 ${y + 1} L0 ${y - 8} Z`);
            if (i) p.cut(1.6, `M-20 ${y - 6} L0 ${y - 15} L20 ${y - 6}`);
        });
        p.main("M0 -26 L2.6 -20.6 L8 -20 L4 -16.4 L5 -11 L0 -14 L-5 -11 L-4 -16.4 L-8 -20 L-2.6 -20.6 Z");
    },
    crimson: (p) =>
        [-1, 1].forEach((side) =>
            p.at(0, 1, side * 0.75, () => {
                p.cut(8, "M0 14 L0 -22");
                p.main("M-3 10 L-3 -20 L0 -27 L3 -20 L3 10 Z", "M-8 9 L8 9 L8 13 L-8 13 Z", "M-2 13 L2 13 L2 22 L-2 22 Z");
                p.shade("M0 -27 L3 -20 L3 9 L8 9 L8 13 L2 13 L2 22 L0 22 Z");
            }),
        ),
    turquoise: (p) => {
        p.main("M0 -26 L6 -19 L4 -12 L-4 -12 L-6 -19 Z", "M0 24 L3 15 L-3 15 Z");
        p.both(() => p.main("M10 -11 L23 -19 Q24 -8 14 -3 Z", "M12 9 L20 19 L9 16 Z"));
        p.main("M0 -16 L13 -9 L17 2 L10 15 L0 19 L-10 15 L-17 2 L-13 -9 Z");
        p.shade("M0 -16 L13 -9 L17 2 L10 15 L0 19 Z");
        p.cut(1.8, "M0 -8 L7 -3 L6 6 L0 10 L-6 6 L-7 -3 Z", "M0 -8 L0 -16 M7 -3 L14 -7 M6 6 L11 13 M0 10 L0 19 M-6 6 L-11 13 M-7 -3 L-14 -7");
    },
    chartreuse: (p) => {
        p.both(() => p.main("M0 -24 Q20 -24 20 -5 Q18 10 0 24 Z"));
        p.shade("M0 -24 Q20 -24 20 -5 Q18 10 0 24 Z");
        p.both(() => p.ink("M2.6 6 Q3 -5 16 -8 Q17 5 2.6 6 Z"));
        p.cut(1.8, "M-4 15 L4 15");
    },
    steel: (p) => {
        p.spin(8, () => p.main("M-5 -14 L-3.6 -24 L3.6 -24 L5 -14 Z"));
        p.main(ring(17));
        p.shade("M0 -17 A17 17 0 0 1 0 17 Z");
        p.ink(ring(9.6));
        p.main("M-2.6 12 L-2.6 -2 L-8 -2 L-8 -8 L8 -8 L8 -2 L2.6 -2 L2.6 12 Z");
    },
    emerald: (p) => {
        p.main("M-10 -24 L10 -24 L19 -15 L19 15 L10 24 L-10 24 L-19 15 L-19 -15 Z");
        p.shade("M10 -24 L19 -15 L19 15 L10 24 L-10 24 L-19 15 L-10 11 L10 11 L10 -11 Z");
        p.cut(1.8, "M-10 -11 L10 -11 L10 11 L-10 11 Z M-10 -11 L-19 -15 M10 -11 L19 -15 M10 11 L19 15 M-10 11 L-19 15 M-10 -11 L-10 -24 M10 -11 L10 -24 M10 11 L10 24 M-10 11 L-10 24");
    },
    ruby: (p) => {
        p.main("M-14 -18 L14 -18 L25 -5 L0 23 L-25 -5 Z");
        p.shade("M5 -18 L14 -18 L25 -5 L0 23 L9 -5 Z", "M-25 -5 L-9 -5 L0 23 Z");
        p.cut(1.8, "M-25 -5 L25 -5 M-9 -5 L0 23 L9 -5 L4 -18 M-9 -5 L-4 -18 M-9 -5 L-15 -17 M9 -5 L15 -17");
    },
    sapphire: (p) => {
        p.main("M0 -26 L15 -1 L13 13 L0 24 L-13 13 L-15 -1 Z");
        p.shade("M0 -26 L15 -1 L13 13 L0 24 L0 13 L7 6 L6 -1 Z");
        p.cut(1.8, "M0 -26 L-6 -1 L-7 6 L0 13 L7 6 L6 -1 Z M-6 -1 L-15 -1 M6 -1 L15 -1 M-7 6 L-13 13 M7 6 L13 13 M0 13 L0 24");
    },
    amber: (p) => {
        p.both(() => p.bar(2.6, "M10 -5 L18 -11 L16 -20", "M11 4 L21 5", "M9 12 L18 17 L17 24"));
        p.both(() => p.main("M0 -7 L10 -9 Q15 4 9 17 L0 23 Z", "M0 -9 L8 -11 L7 -18 L3 -21 L2 -17 L0 -17 Z"));
        p.shade("M0 -7 L10 -9 Q15 4 9 17 L0 23 Z", "M0 -9 L8 -11 L7 -18 L3 -21 L2 -17 L0 -17 Z");
        p.cut(1.8, "M0 -6 L0 22 M-11 -8 L0 -6 L11 -8 M-12 4 L-5 7 M12 4 L5 7");
    },
    bronze: (p) => {
        p.main("M-20 -8 Q-19 -27 4 -26 Q21 -25 23 -4 Q14 -16 6 -17 L-8 -14 Z");
        p.main("M-12 -10 Q-1 -20 12 -12 L16 6 L13 23 L4 21 L3 6 L0 9 L-3 6 L-4 21 L-13 23 L-15 4 Z");
        p.shade("M1 -16 Q8 -15 12 -12 L16 6 L13 23 L4 21 L3 6 L0 9 Z", "M4 -26 Q21 -25 23 -4 Q14 -16 6 -17 Z");
        p.ink("M-12 -3 L-3 1 L-4 5 L-11 3 Z", "M12 -3 L3 1 L4 5 L11 3 Z");
        p.cut(1.8, "M-17 -12 Q-6 -19 6 -17 Q13 -15 18 -10");
    },
    copper: (p) => {
        p.spin(6, () => {
            p.main("M0 0 L-8 -11 L0 -21 L8 -11 Z", ring(3.4, 0, -21.6));
            p.shade("M0 0 L0 -21 L8 -11 Z");
        });
        p.ink(ring(9));
        p.main("M0 -7 L2 -2.4 L7 -2 L3 1.4 L4.4 6.4 L0 3.6 L-4.4 6.4 L-3 1.4 L-7 -2 L-2 -2.4 Z");
    },
    sand: (p) => {
        p.main("M-13 -19 L13 -19 Q13 -7 3 0 Q13 7 13 19 L-13 19 Q-13 7 -3 0 Q-13 -7 -13 -19 Z", "M-17 -25 L17 -25 L17 -19 L-17 -19 Z", "M-17 19 L17 19 L17 25 L-17 25 Z");
        p.ink("M-9 -16 L9 -16 Q9 -7 1.6 0 Q9 7 9 16 L-9 16 Q-9 7 -1.6 0 Q-9 -7 -9 -16 Z");
        p.main("M-7 -10 L7 -10 Q5 -5 0 -1 Q-5 -5 -7 -10 Z", "M-7.6 15 L0 7 L7.6 15 Z");
        p.shade("M0 -25 L17 -25 L17 -19 L0 -19 Z", "M0 19 L17 19 L17 25 L0 25 Z", "M0 -10 L7 -10 Q5 -5 0 -1 Z", "M0 7 L7.6 15 L0 15 Z");
        p.cut(1.4, "M0 -1 L0 8");
    },
    seafoam: (p) => {
        p.main("M-6 23 L6 23 L8 15 Q26 8 23 -6 L17 -8 L15 -17 L7 -17 L0 -24 L-7 -17 L-15 -17 L-17 -8 L-23 -6 Q-26 8 -8 15 Z");
        p.shade("M0 23 L6 23 L8 15 Q26 8 23 -6 L17 -8 L15 -17 L7 -17 L0 -24 Z");
        p.cut(1.8, "M0 15 L0 -16 M-3 14 L-10 -11 M3 14 L10 -11 M-6 14 L-17 -2 M6 14 L17 -2 M-7 16 L7 16");
    },
    forest: (p) => {
        p.main("M-3 16 L3 16 L3 25 L-3 25 Z", "M0 -27 L9 -13 L5 -13 L14 0 L9 0 L19 17 L-19 17 L-9 0 L-14 0 L-5 -13 L-9 -13 Z");
        p.shade("M0 -27 L9 -13 L5 -13 L14 0 L9 0 L19 17 L0 17 Z");
        p.cut(1.8, "M-8 -3 L0 1 L8 -3 M-5 -14 L0 -12 L5 -14 M-11 9 L0 13 L11 9");
    },
    midnight: (p) => {
        p.main("M4 -24 Q-22 -21 -21 3 Q-18 24 6 23 Q18 21 22 9 Q8 16 -2 7 Q-13 -7 4 -24 Z");
        p.shade("M-21 3 Q-18 24 6 23 Q18 21 22 9 Q8 20 -5 13 Q-15 7 -21 3 Z");
        p.main("M13 -19 L16 -11 L24 -8 L16 -5 L13 3 L10 -5 L2 -8 L10 -11 Z");
    },
    peach: (p) => {
        p.spin(5, () => {
            p.main("M0 0 Q-13 -7 -8 -19 L-3 -22 L0 -18 L3 -22 L8 -19 Q13 -7 0 0 Z");
            p.shade("M0 0 L0 -18 L3 -22 L8 -19 Q13 -7 0 0 Z");
        }, 0.2);
        p.spin(5, () => p.cut(1.6, "M0 0 L0 -9"), 0.2);
        p.spin(5, () => p.ink(ring(1.8, 0, -10)), 0.2);
        p.main(ring(2.4));
    },
    apricot: (p) => {
        p.main("M0 -17 Q21 -20 21 4 Q18 22 0 23 Q-18 22 -21 4 Q-21 -20 0 -17 Z");
        p.shade("M0 -17 Q21 -20 21 4 Q18 22 0 23 Z");
        p.ink("M0 -13 Q16 -14 16.6 4 Q14 18 0 19 Q-14 18 -16.6 4 Q-16 -14 0 -13 Z");
        p.main("M0 -10 Q13 -10 13.4 4 Q11 15 0 16 Q-11 15 -13.4 4 Q-13 -10 0 -10 Z");
        p.ink("M0 -7 Q9 1 0 13 Q-9 1 0 -7 Z");
        leaf(p, 1, -16, 0.9, 0.6);
    },
    periwinkle: (p) => {
        p.main("M4 -26 Q22 -20 21 1 Q18 23 -3 23 Q-22 21 -22 4 Q-20 -12 -4 -12 Q-3 -20 4 -26 Z");
        p.shade("M4 -26 Q22 -20 21 1 Q18 23 -3 23 Q14 14 12 -2 Q10 -16 4 -26 Z");
        p.cut(2.6, "M4 -20 Q14 -13 13 1 Q11 15 -3 15 Q-14 13 -14 3 Q-12 -6 -3 -5 Q5 -3 4 3 Q2 8 -4 6");
    },
    sunflower: (p) => {
        p.spin(12, (i) => {
            p.main("M-5 -10 L0 -25 L5 -10 Z");
            if (i % 2) p.shade("M-5 -10 L0 -25 L5 -10 Z");
        });
        p.ink(ring(13));
        p.main("M-9.6 -4 L-4 -9.6 L-1 -6.6 L-6.6 -1 Z", "M9.6 4 L4 9.6 L1 6.6 L6.6 1 Z", "M9.6 -4 L4 -9.6 L1 -6.6 L6.6 -1 Z", "M-9.6 4 L-4 9.6 L-1 6.6 L-6.6 1 Z", "M0 -3.4 L3.4 0 L0 3.4 L-3.4 0 Z");
    },
    raspberry: (p) => {
        const rows = [[-7, [-12, 0, 12]], [2, [-6, 6]], [2, [-17, 17]], [11, [-11, 0, 11]], [19, [-5, 5]]];
        rows.forEach(([y, list]) =>
            list.forEach((x) => {
                p.main(ring(6.2, x * 0.92, y));
                if (x > 0) p.shade(ring(6.2, x * 0.92, y));
                p.cut(1.6, ring(6.2, x * 0.92, y));
            }),
        );
        [-1.35, -0.55, 0.55, 1.35].forEach((turn) => leaf(p, 0, -10, turn, 0.72));
    },
    chocolate: (p) => {
        p.at(0, 0, 0.14, () => {
            p.main("M-16 25 L-16 -20 L-8 -25 L-4 -19 L3 -23 L16 -23 L16 25 Z");
            p.shade("M0 -21 L3 -23 L16 -23 L16 25 L0 25 Z");
            p.cut(2, "M0 -20 L0 24 M-16 -6 L16 -6 M-16 9 L16 9");
            p.cut(1.4, "M-12 -2 L-4 -2 M4 -2 L12 -2 M-12 13 L-4 13 M4 13 L12 13 M4 -18 L12 -18");
        });
    },
    ivory: (p) => {
        p.main("M-14 25 L-14 19 L-8 14 Q-7 6 1 0 L-7 2 L-14 6 L-19 0 L-9 -13 L-8 -22 L-2 -18 Q17 -18 17 4 Q17 11 13 15 L16 19 L16 25 Z");
        p.shade("M-2 -18 Q17 -18 17 4 Q17 11 13 15 L16 19 L16 25 L2 25 Q12 4 -2 -18 Z");
        p.ink("M-8 -9 L-3 -10 L-6 -5 Z");
        p.cut(1.8, "M-14 19 L16 19 M4 -14 L9 -8 M8 -11 L13 -4");
    },
    charcoal: (p) => {
        p.main("M-3 -27 Q14 -14 10 -5 L16 -10 Q24 8 13 20 L0 25 L-13 20 Q-25 6 -12 -9 L-9 -2 Q0 -12 -3 -27 Z");
        p.shade("M-3 -27 Q14 -14 10 -5 L16 -10 Q24 8 13 20 L0 25 Q14 8 5 -5 Q3 -16 -3 -27 Z");
        p.ink("M0 -3 Q10 7 7 15 L0 21 L-7 15 Q-9 9 -3 4 Q0 1 0 -3 Z");
        p.main("M0 8 L3.6 14 L0 18 L-3.6 14 Z");
    },
    denim: (p) => {
        p.main("M-18 -22 L18 -22 L18 12 L0 24 L-18 12 Z");
        p.shade("M0 -22 L18 -22 L18 12 L0 24 Z");
        p.cut(1.8, "M-18 -14 L18 -14");
        p.cut(2.4, "M-12 2 Q-6 -8 0 2 Q6 -8 12 2 M-12 8 Q-6 -2 0 8 Q6 -2 12 8");
        p.both(() => p.ink(ring(1.8, 14, -18)));
    },
    spring: (p) => {
        p.bar(4, "M-13 -23 L13 -23", "M-13 23 L13 23");
        [-15, -5, 5, 15].forEach((y) => {
            p.bar(4.6, `M-14 ${y + 3.4} L14 ${y - 3.4}`);
        });
        p.both(() => p.dim(2, "M3 -23 L13 -23 M3 23 L13 23"));
        [-15, -5, 5, 15].forEach((y) => p.dim(2.2, `M2 ${y} L14 ${y - 2.6}`));
    },
    ocean: (p) => {
        p.main("M-25 19 Q-22 -16 6 -21 Q22 -21 22 -7 Q14 -15 7 -9 Q0 0 9 9 Q17 15 25 13 L25 19 Z");
        p.shade("M-25 19 Q-14 -6 6 -21 Q-6 -2 2 11 L25 13 L25 19 Z");
        p.cut(2, "M-17 14 Q-14 -6 2 -13 M-9 15 Q-9 2 -3 -4");
    },
    lilac: (p) => {
        p.bar(2.8, "M0 24 L0 12");
        leaf(p, 0, 23, -1.1, 0.86);
        leaf(p, 0, 23, 1.1, 0.86);
        [[-12, 7], [0, 8], [12, 7], [-7, -2], [7, -2], [0, -10], [-10, -10.5], [10, -10.5], [-4.6, -18], [4.6, -18]].forEach(([x, y], i) =>
            p.at(x, y, i % 2 ? 0 : Math.PI / 4, () => {
                const path = "M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z";
                p.main(path);
                if (x > 0) p.shade(path);
            }),
        );
    },
    rose: (p) => {
        leaf(p, 0, 16, -1.25, 1.05);
        leaf(p, 0, 16, 1.25, 1.05);
        p.main("M0 -24 L14 -19 L20 -6 L13 11 L0 19 L-13 11 L-20 -6 L-14 -19 Z");
        p.shade("M0 -24 L14 -19 L20 -6 L13 11 L0 19 L6 2 Z");
        p.cut(2, "M-20 -6 L-3 11 L13 11 M20 -6 L6 6 L-12 0 L-14 -19 M-12 0 L-2 -15 L14 -19 M6 6 L9 -8 L-2 -15 M9 -8 L-2 -1 L-4 -8");
    },
    frost: (p) => {
        p.spin(6, () => {
            p.bar(3, "M0 0 L0 -24 M0 -11 L-7 -17 M0 -11 L7 -17");
            p.dim(1.4, "M0.7 0 L0.7 -24");
        });
        p.spin(6, () => p.main("M0 0 L-3.6 -6.2 L3.6 -6.2 Z"));
        p.ink("M0 -3.4 L3 -1.7 L3 1.7 L0 3.4 L-3 1.7 L-3 -1.7 Z");
    },
    slate: (p) => {
        p.main("M-26 20 L-9 -9 L-4 -2 L6 -23 L26 20 Z");
        p.shade("M6 -23 L26 20 L10 20 L12 4 L6 -4 Z", "M-9 -9 L-4 -2 L-9 6 L-6 20 L-12 20 Z");
        p.cut(1.8, "M-1 -8 L3 -4 L6 -9 L10 -4 L14 -7 M-4 -2 L-9 6");
    },
    moss: (p) => {
        p.main("M-7 4 L7 4 L9 20 L4 24 L-4 24 L-9 20 Z", "M-24 5 L-18 -11 L-6 -22 L6 -22 L18 -11 L24 5 L0 9 Z");
        p.shade("M0 4 L7 4 L9 20 L4 24 L0 24 Z", "M0 -22 L6 -22 L18 -11 L24 5 L0 9 Z");
        p.ink("M-11 -10 L-5 -13 L-3 -7 L-9 -3 Z", "M5 -15 L11 -12 L9 -7 L4 -9 Z", "M10 -2 L16 -3 L16 2 L11 3 Z", "M-3 0 L3 -1 L2 4 L-3 4 Z");
        p.cut(1.8, "M-7 9 L7 9");
    },
    wine: (p) => {
        p.main("M-13 -25 L13 -25 Q17 -4 2.4 1 L2.4 17 L11 21 L11 25 L-11 25 L-11 21 L-2.4 17 L-2.4 1 Q-17 -4 -13 -25 Z");
        p.shade("M4 -25 L13 -25 Q17 -4 2.4 1 L2.4 17 L11 21 L11 25 L0 25 L0 1 Q8 -6 4 -25 Z");
        p.ink("M-11 -15 L-4 -13 L4 -16 L11.4 -14 Q11 -5 0 -2.4 Q-11 -5 -11 -15 Z");
    },
    honey: (p) =>
        [[0, 0], [-16.4, 0], [16.4, 0], [-8.2, -14.2], [8.2, -14.2], [-8.2, 14.2], [8.2, 14.2]].forEach(([x, y], i) =>
            p.at(x, y, 0, () => {
                p.main(HEX);
                if (i === 2 || i === 4 || i === 6) p.shade(HEX);
                if (i === 0 || i === 5) p.at(0, 0, 0, () => p.ink(HEX), 0.58);
            }),
        ),
    azure: (p) => {
        p.spin(3, () => {
            p.main("M-3 -3 Q-14 -13 -8 -26 Q7 -22 4 -3 Z");
            p.shade("M4 -3 Q7 -22 -8 -26 Q0 -14 0 -3 Z");
        });
        p.main(ring(6.6));
        p.ink(ring(3));
    },
    blush: (p) => {
        p.both(() => p.main("M0 23 L-22 -1 L-21 -14 L-12 -21 L-5 -19 L0 -11 Z"));
        p.at(0, 0, 0, () => p.shade("M0 23 L22 -1 L21 -14 L12 -21 L5 -19 L0 -11 Z"));
        p.cut(1.8, "M0 -11 L-7 -3 L0 23 L7 -3 Z M-7 -3 L-22 -3 M7 -3 L22 -3 M-7 -3 L-12 -20 M7 -3 L12 -20");
    },
    jade: (p) => {
        [[-11, 0.1, 0.86], [11, -0.08, 0.92], [0, 0.02, 1.06]].forEach(([x, turn, size]) =>
            p.at(x, 0, turn, () => {
                p.main("M-4.4 24 L-4.4 -22 L4.4 -26 L4.4 24 Z");
                p.shade("M0.6 24 L0.6 -24 L4.4 -26 L4.4 24 Z");
                p.cut(2.2, "M-5 9 L5 9 M-5 -7 L5 -7");
            }, size),
        );
        leaf(p, 13, -8, 1.2, 0.7);
        leaf(p, -13, -2, -1.2, 0.7);
    },
    royal: (p) => {
        p.main("M-19 12 L-25 -13 L-11 -3 L0 -23 L11 -3 L25 -13 L19 12 Z", "M-19 15 L19 15 L18 22 L-18 22 Z");
        p.shade("M0 -23 L11 -3 L25 -13 L19 12 L0 12 Z", "M0 15 L19 15 L18 22 L0 22 Z");
        p.ink("M0 -7 L4 1 L0 8 L-4 1 Z", "M-13 1 L-10 5 L-12 9 L-15 5 Z", "M13 1 L15 5 L12 9 L10 5 Z");
    },
};

export const drawLogo = (g, name, colors) => {
    g.lineCap = "round";
    g.lineJoin = "round";
    LOGOS[name](penOf(g, colors, true));
    LOGOS[name](penOf(g, colors, false));
};
